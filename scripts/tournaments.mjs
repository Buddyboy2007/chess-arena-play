// Plays two tournaments around the clock, one ply every 10 seconds each.
// State lives in data/tournaments.json; the Tournaments page reads it. Run by .github/workflows/tournaments.yml.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {Chess, starterPlayers, claimable} from '../core.js';
import {chooseMove} from '../engine.js';

const FILE = new URL('../data/tournaments.json', import.meta.url);
const RUN_MS = Number(process.env.RUN_SECONDS ?? 270) * 1000;
const PLY_MS = Number(process.env.PLY_SECONDS ?? 10) * 1000;
const MOVE_LIMIT = 160;
const roster = Object.fromEntries(starterPlayers.map(p => [p.id, p]));
const MELEE = ['fox','falco','marth','sheik','jigglypuff','peach','captainfalcon','iceclimbers','drmario','pikachu','samus','ganondorf','luigi','mario','younglink','link','donkeykong','yoshi','zelda','roy','gameandwatch','ness','bowser','kirby','pichu','mewtwo'].map(id => 'melee-' + id);
const RANKED = starterPlayers.filter(p => p.id.endsWith('-ranked') && !p.engine).map(p => p.id);
const defs = [
  {id:'ranked-cup', name:'Ranked Cup', pool:RANKED},
  {id:'melee-invitational', name:'Melee Invitational', pool:MELEE},
].map(d => ({...d, pool:d.pool.filter(id => roster[id] && !id.startsWith('evil-jordan'))})); // Evil Jordan is too strong for any tournament
const pick = a => a[Math.floor(Math.random() * a.length)];
const sleep = ms => new Promise(r => setTimeout(r, ms));

function pairing(def, last) {
  let a, b;
  do { a = pick(def.pool); b = pick(def.pool); } while (a === b || (last && a === last.white && b === last.black));
  return {white:a, black:b, moves:[], result:null, reason:'', started:Date.now()};
}
function load() {
  let saved = {};
  if (existsSync(FILE)) try { saved = JSON.parse(readFileSync(FILE, 'utf8')); } catch {}
  const tournaments = defs.map(def => {
    const old = (saved.tournaments || []).find(t => t.id === def.id);
    return {id:def.id, name:def.name, games:old?.games ?? 0, standings:old?.standings ?? {}, recent:old?.recent ?? [],
      current:old?.current && !old.current.result ? old.current : pairing(def, old?.current)};
  });
  return {updated:null, tournaments};
}
function settle(t, result, reason) {
  const c = t.current;
  c.result = result; c.reason = reason; c.finished = Date.now();
  const row = id => (t.standings[id] ??= {w:0, d:0, l:0, pts:0});
  const w = row(c.white), b = row(c.black);
  if (result === '1-0') { w.w++; b.l++; w.pts += 3; }
  else if (result === '0-1') { b.w++; w.l++; b.pts += 3; }
  else { w.d++; b.d++; w.pts++; b.pts++; }
  t.games++;
  t.recent = [{white:c.white, black:c.black, result, reason, moves:c.moves.length}, ...t.recent].slice(0, 8);
}
function step(t) {
  const c = t.current, board = new Chess();
  for (const m of c.moves) board.move({from:m.from, to:m.to, promotion:m.promotion});
  const side = board.turn() === 'w' ? c.white : c.black;
  const choice = chooseMove(board.fen(), roster[side], c.moves.length, null);
  if (!choice) return settle(t, '1/2-1/2', 'No move available');
  const m = board.move({from:choice.from, to:choice.to, promotion:choice.promotion});
  c.moves.push({from:m.from, to:m.to, promotion:m.promotion, san:m.san, at:Date.now()});
  c.fen = board.fen();
  if (board.isCheckmate()) settle(t, m.color === 'w' ? '1-0' : '0-1', 'Checkmate');
  else if (board.isStalemate()) settle(t, '1/2-1/2', 'Stalemate');
  else if (board.isInsufficientMaterial()) settle(t, '1/2-1/2', 'Insufficient material');
  else if (claimable(board)) settle(t, '1/2-1/2', 'Draw claimed');
  else if (c.moves.length >= MOVE_LIMIT) settle(t, '1/2-1/2', 'Move limit');
}

const data = load();
const end = Date.now() + RUN_MS;
const save = () => { data.updated = new Date().toISOString(); writeFileSync(FILE, JSON.stringify(data) + '\n'); };
while (Date.now() < end) {
  const started = Date.now();
  data.tournaments.forEach((t, i) => {
    if (t.current.result) t.current = pairing(defs[i], t.current);
    else step(t);
  });
  await sleep(Math.max(0, PLY_MS - (Date.now() - started)));
}
save();
console.log(data.tournaments.map(t => `${t.name}: ${t.current.white} v ${t.current.black}, ${t.current.moves.length} plies, ${t.games} games`).join('\n'));
