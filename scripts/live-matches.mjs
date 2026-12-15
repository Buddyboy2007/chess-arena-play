// Plays the three "Live AI matches" server-side so they continue when no one has the site open.
// State lives in data/live-matches.json; the site reads it. Run by .github/workflows/live-matches.yml.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {Chess, starterPlayers, claimable, rankedEloLocked, rankedEloOverride} from '../core.js';
import {chooseMove, gradeMove} from '../engine.js';

const FILE = new URL('../data/live-matches.json', import.meta.url);
const RUN_MS = Number(process.env.RUN_SECONDS ?? 270) * 1000;
const PLY_MS = Number(process.env.PLY_SECONDS ?? 6) * 1000;
const MOVE_LIMIT = 180;
const schedules = [
  {ids:['lancero-ranked','evil-jordan-ranked'],opening:['e4','e5','Nf3','Nc6','Bc4']},
  {ids:['mark-ranked','hunter-ranked'],opening:['d4','d5','c4','e6']},
  {ids:['daniel-ranked','jordan-ranked'],opening:['e4','c5','Nf3','d6','d4','cxd4']},
];
const roster = Object.fromEntries(starterPlayers.map(p => [p.id, p]));
const sleep = ms => new Promise(r => setTimeout(r, ms));

function fresh(setup, index, round) {
  let [white, black] = setup.ids;
  if (round % 2) [white, black] = [black, white];
  const board = new Chess();
  const moves = setup.opening.map(san => {
    const m = board.move(san);
    return {from:m.from,to:m.to,promotion:m.promotion,san:m.san};
  });
  return {index, white, black, round, moves, result:null, reason:'', finished:null};
}
function load() {
  if (existsSync(FILE)) {
    try {
      const saved = JSON.parse(readFileSync(FILE, 'utf8'));
      // Older state used the fixed characters; start over once for the ranked twins.
      if (saved.matches?.every((m, i) => schedules[i].ids.includes(m.white) && schedules[i].ids.includes(m.black))) {
        saved.ratings ??= {};
        return saved;
      }
    } catch {}
  }
  return {updated:null, matches:schedules.map((s, i) => fresh(s, i, 0)), records:{}, ratings:{}};
}
const record = (data, id) => (data.records[id] ??= {wins:0, draws:0, losses:0, games:0});
const rating = (data, id) => (data.ratings[id] ??= {elo:roster[id].start, peak:roster[id].start, games:0});
// Same Elo maths as the site's rated matches: K 40 while provisional, then 32, then 20 (16 above 2400).
function rate(data, whiteId, blackId, result) {
  const w = rating(data, whiteId), b = rating(data, blackId);
  w.elo = rankedEloOverride(roster[whiteId]) ?? w.elo;
  b.elo = rankedEloOverride(roster[blackId]) ?? b.elo;
  const expected = 1 / (1 + 10 ** ((b.elo - w.elo) / 400));
  const score = result === '1/2-1/2' ? .5 : result === '1-0' ? 1 : 0;
  const k = r => r.games < 10 ? 40 : r.games < 30 ? 32 : r.elo >= 2400 ? 16 : 20;
  const wk = k(w), bk = k(b);
  if (!rankedEloLocked(roster[whiteId])) w.elo = Math.max(100, Math.round(w.elo + wk * (score - expected)));
  if (!rankedEloLocked(roster[blackId])) b.elo = Math.max(100, Math.round(b.elo - bk * (score - expected)));
  w.games++; b.games++;
  w.peak = Math.max(w.peak, w.elo); b.peak = Math.max(b.peak, b.elo);
}
function settle(data, match, result, reason) {
  match.result = result; match.reason = reason; match.finished = new Date().toISOString();
  const w = record(data, match.white), b = record(data, match.black);
  w.games++; b.games++;
  rate(data, match.white, match.black, result);
  if (result === '1/2-1/2') { w.draws++; b.draws++; }
  else if (result === '1-0') { w.wins++; b.losses++; }
  else { b.wins++; w.losses++; }
}
function step(data, match) {
  const board = new Chess();
  for (const m of match.moves) board.move({from:m.from, to:m.to, promotion:m.promotion});
  const side = board.turn() === 'w' ? match.white : match.black;
  const player = roster[side];
  const choice = player && chooseMove(board.fen(), player, match.moves.length, null);
  if (!choice) return settle(data, match, '1/2-1/2', 'No move available');
  const before = board.fen();
  const m = board.move({from:choice.from, to:choice.to, promotion:choice.promotion});
  let grade;
  try { grade = gradeMove(before, {from:m.from, to:m.to, promotion:m.promotion, san:m.san}); } catch {}
  match.moves.push({from:m.from, to:m.to, promotion:m.promotion, san:m.san, at:Date.now(), ...(grade ? {grade} : {})});
  if (board.isCheckmate()) settle(data, match, m.color === 'w' ? '1-0' : '0-1', 'Checkmate');
  else if (board.isStalemate()) settle(data, match, '1/2-1/2', 'Stalemate');
  else if (board.isInsufficientMaterial()) settle(data, match, '1/2-1/2', 'Insufficient material');
  else if (claimable(board)) settle(data, match, '1/2-1/2', 'Draw claimed');
  else if (match.moves.length >= MOVE_LIMIT) settle(data, match, '1/2-1/2', 'Move limit');
}

const data = load();
data.from = Date.now();
const end = Date.now() + RUN_MS;
const save = () => { data.updated = new Date().toISOString(); writeFileSync(FILE, JSON.stringify(data) + '\n'); };
while (Date.now() < end) {
  const started = Date.now();
  data.matches.forEach((match, i) => {
    if (match.result) {
      // Show a finished game for one cycle, then begin the next round with colors swapped.
      data.matches[i] = fresh(schedules[i], i, match.round + 1);
    } else step(data, match);
  });
  await sleep(Math.max(0, PLY_MS - (Date.now() - started)));
}
save();
console.log(data.matches.map(m => `${m.white} v ${m.black}: ${m.moves.length} plies ${m.result ?? 'live'}`).join('\n'));
