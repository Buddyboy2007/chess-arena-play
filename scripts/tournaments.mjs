// Plays two tournaments around the clock, one ply every 3 seconds each. Plies are computed ahead of time and stamped
// with the moment they should appear, so the boards keep moving between commits.
// State lives in data/tournaments.json; the Tournaments page reads it. Run by .github/workflows/tournaments.yml.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {Chess, starterPlayers, claimable} from '../core.js';
import {chooseMove} from '../engine.js';

const FILE = new URL('../data/tournaments.json', import.meta.url);
const ARCHIVE = new URL('../data/tournament-archive.json', import.meta.url);
const RUN_MS = Number(process.env.RUN_SECONDS ?? 270) * 1000;
const PLY_MS = Number(process.env.PLY_SECONDS ?? 3) * 1000;
const MOVE_LIMIT = 160, LOOKAHEAD_MS = 12 * 60 * 1000, GAP_MS = 20000;
const roster = Object.fromEntries(starterPlayers.map(p => [p.id, p]));
const MELEE = ['fox','falco','marth','sheik','jigglypuff','peach','captainfalcon','iceclimbers','drmario','pikachu','samus','ganondorf','luigi','mario','younglink','link','donkeykong','yoshi','zelda','roy','gameandwatch','ness','bowser','kirby','pichu','mewtwo'].map(id => 'melee-' + id);
const RANKED = starterPlayers.filter(p => p.id.endsWith('-ranked') && !p.engine).map(p => p.id);
const ENGINES = starterPlayers.filter(p => p.engine && !p.melee).map(p => p.id);
const defs = [
  {id:'ranked-cup', name:'Ranked Cup', pool:RANKED},
  {id:'melee-invitational', name:'Melee Invitational', pool:MELEE},
  {id:'engine-open', name:'Engine Open', pool:ENGINES},
].map(d => ({...d, pool:d.pool.filter(id => roster[id] && !id.startsWith('evil-jordan'))})); // Evil Jordan is too strong for any tournament
const pick = a => a[Math.floor(Math.random() * a.length)];
const sleep = ms => new Promise(r => setTimeout(r, ms));

function pairing(def, last, at) {
  let a, b;
  do { a = pick(def.pool); b = pick(def.pool); } while (a === b || (last && a === last.white && b === last.black));
  return {white:a, black:b, moves:[], result:null, reason:'', start:at};
}
function load() {
  let saved = {};
  if (existsSync(FILE)) try { saved = JSON.parse(readFileSync(FILE, 'utf8')); } catch {}
  const tournaments = defs.map(def => {
    const old = (saved.tournaments || []).find(t => t.id === def.id);
    const timeline = (old?.timeline || []).filter(g => !g.white.startsWith('evil-jordan') && !g.black.startsWith('evil-jordan'));
    return {id:def.id, name:def.name, games:old?.games ?? 0, standings:old?.standings ?? {}, recent:old?.recent ?? [], timeline};
  });
  return {updated:null, tournaments};
}
// Every finished tournament game is kept in full (compact moves) so the Archive page can play it back.
function loadArchive() {
  if (existsSync(ARCHIVE)) try { return JSON.parse(readFileSync(ARCHIVE, 'utf8')); } catch {}
  return {games:[]};
}
const archive = loadArchive();
const archived = new Set(archive.games.map(a => a.id));
function archiveFinished(t, now) {
  for (const g of t.timeline) {
    const done = g.result && (g.moves.at(-1)?.at ?? g.start) <= now;
    const id = t.id + '-' + g.start;
    if (!done || archived.has(id)) continue;
    archived.add(id);
    archive.games.push({id, tournament:t.id, name:t.name, white:g.white, black:g.black, result:g.result, reason:g.reason,
      date:new Date(g.moves.at(-1)?.at ?? g.start).toISOString(),
      moves:g.moves.map(m => m.from + m.to + (m.promotion || '')).join(' ')});
  }
}
function settle(t, g, result, reason) {
  g.result = result; g.reason = reason;
  const row = id => (t.standings[id] ??= {w:0, d:0, l:0, pts:0});
  const w = row(g.white), b = row(g.black);
  if (result === '1-0') { w.w++; b.l++; w.pts += 3; }
  else if (result === '0-1') { b.w++; w.l++; b.pts += 3; }
  else { w.d++; b.d++; w.pts++; b.pts++; }
  t.games++;
  t.recent = [{white:g.white, black:g.black, result, reason, moves:g.moves.length}, ...t.recent].slice(0, 8);
}
function step(t, g, at) {
  const board = new Chess();
  for (const m of g.moves) board.move({from:m.from, to:m.to, promotion:m.promotion});
  const side = board.turn() === 'w' ? g.white : g.black;
  const choice = chooseMove(board.fen(), roster[side], g.moves.length, null);
  if (!choice) return settle(t, g, '1/2-1/2', 'No move available');
  const m = board.move({from:choice.from, to:choice.to, promotion:choice.promotion});
  g.moves.push({from:m.from, to:m.to, promotion:m.promotion, san:m.san, at});
  if (board.isCheckmate()) settle(t, g, m.color === 'w' ? '1-0' : '0-1', 'Checkmate');
  else if (board.isStalemate()) settle(t, g, '1/2-1/2', 'Stalemate');
  else if (board.isInsufficientMaterial()) settle(t, g, '1/2-1/2', 'Insufficient material');
  else if (claimable(board)) settle(t, g, '1/2-1/2', 'Draw claimed');
  else if (g.moves.length >= MOVE_LIMIT) settle(t, g, '1/2-1/2', 'Move limit');
}
// Extend each timeline until it covers the next LOOKAHEAD_MS.
function topUp(t, def, now) {
  archiveFinished(t, now);
  const horizon = now + LOOKAHEAD_MS;
  for (;;) {
    let g = t.timeline.at(-1);
    const lastAt = g ? (g.moves.at(-1)?.at ?? g.start) : now;
    if (lastAt >= horizon) break;
    if (!g || g.result) { g = pairing(def, g, Math.max(now, lastAt) + (g ? GAP_MS : 0)); t.timeline.push(g); continue; }
    step(t, g, lastAt + PLY_MS);
  }
  t.timeline = t.timeline.filter((g, i) => i >= t.timeline.length - 1 || (t.timeline[i + 1].start ?? 0) > now - 120000);
}

const data = load();
const end = Date.now() + RUN_MS;
const save = () => { data.tournaments.forEach(t => archiveFinished(t, Date.now())); writeFileSync(ARCHIVE, JSON.stringify(archive) + '\n'); data.updated = new Date().toISOString(); writeFileSync(FILE, JSON.stringify(data) + '\n'); };
do {
  data.tournaments.forEach((t, i) => topUp(t, defs[i], Date.now()));
  if (Date.now() + 30000 < end) await sleep(30000); else break;
} while (Date.now() < end);
save();
console.log(data.tournaments.map(t => { const g = t.timeline.at(-1); return `${t.name}: ${t.timeline.length} games queued, last ${g.white} v ${g.black}, ${g.moves.length} plies, ${t.games} finished`; }).join('\n'));
