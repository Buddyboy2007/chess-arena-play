import { Chess, DEFAULT_POSITION } from './vendor/chess.js';
import {portraitCount} from './portraits.js';

export { Chess, DEFAULT_POSITION };
export const presets = {
  ultra: ['Ultra Bullet', 15, 0], bullet: ['Bullet', 60, 0],
  blitz: ['Blitz', 180, 2], rapid: ['Rapid', 600, 5],
  classical: ['Classical', 1800, 0], unlimited: ['Unlimited', null, 0],
};
const tiers = [[3000,'X'],[2800,'S+'],[2600,'S'],[2500,'S−'],[2400,'A+'],[2300,'A'],[2200,'A−'],[2000,'B+'],[1800,'B'],[1600,'B−'],[1400,'C+'],[1200,'C'],[1000,'C−'],[800,'D+'],[600,'D'],[400,'D−'],[300,'F+'],[100,'F']];
export const tier = rating => tiers.find(([min]) => rating >= min)?.[1] || 'F';
export const colors = ['#754bec','#16817b','#b35546','#345fcb','#ae4d8a','#676cc2','#468142','#9b601c','#5a319d','#216080','#667631','#b73969'];
export const attributes = {
  aggression:'Aggression', defense:'Defense', tactics:'Tactics', positional:'Positional play',
  opening:'Opening knowledge', endgame:'Endgame', calculation:'Calculation',
  consistency:'Consistency', creativity:'Creativity', risk:'Risk tolerance',
  time:'Time management', adaptability:'Adaptability', resistance:'Mistake resistance',
};
export const simpleAttributes = {aggression:'Aggression', defense:'King safety', calculation:'Calculation', consistency:'Consistency'};
export const styles = ['Balanced','Aggressive','Defensive','Tactical','Positional','Counterattacker','Gambit specialist','Endgame specialist','Unorthodox','Blitz specialist','Classical specialist','Adaptive'];
export const defaultAttributes = Object.fromEntries(Object.keys(attributes).map(key => [key, 55]));
export const stylePresets = {
  Balanced: {},
  Aggressive: {aggression:88,defense:40,calculation:66,consistency:58,tactics:78,risk:74},
  Defensive: {aggression:34,defense:90,calculation:64,consistency:84,positional:76,risk:30},
  Tactical: {aggression:76,defense:50,calculation:88,consistency:69,tactics:92},
  Positional: {aggression:47,defense:76,calculation:75,consistency:86,positional:91},
  Counterattacker: {aggression:67,defense:82,calculation:80,consistency:76,tactics:79,adaptability:73},
  'Gambit specialist': {aggression:94,defense:30,calculation:70,consistency:48,opening:87,risk:94},
  'Endgame specialist': {aggression:38,defense:77,calculation:84,consistency:91,endgame:94},
  Unorthodox: {aggression:70,defense:40,calculation:58,consistency:42,creativity:94,risk:84},
  'Blitz specialist': {aggression:72,defense:57,calculation:51,consistency:73,time:89},
  'Classical specialist': {aggression:53,defense:81,calculation:93,consistency:89,positional:85,time:66},
  Adaptive: {aggression:62,defense:69,calculation:78,consistency:79,adaptability:96},
};
export function attributesForStyle(style) {
  return {...defaultAttributes,...(Object.hasOwn(stylePresets,style)?stylePresets[style]:stylePresets.Balanced)};
}
const bot = (id, name, country, color, start, style, description, additions) => ({
  id, name, country, color, start, style, bio: description, type:'bot', version:1,
  attrs:attributesForStyle(style)
});
const fixedRoster = [
  ['lancero','Lancero','CL',1289,'Tactical',{tactics:78,aggression:68}],
  ['mark','Mark','US',1862,'Positional',{positional:81,calculation:72}],
  ['tamia','Tamia','US',305,'Adaptive',{adaptability:69}],
  ['greenimp','GreenImp','US',250,'Unorthodox',{creativity:84,risk:70}],
  ['emily','Emily','MX',150,'Balanced',{}],
  ['hunter','Hunter','US',900,'Aggressive',{aggression:84}],
  ['jordan','Jordan','US',350,'Defensive',{defense:76}],
  ['evil-jordan','Evil Jordan','CA',3500,'Counterattacker',{calculation:99,tactics:88,resistance:94,consistency:90}],
  ['haiden','Haiden','US',234,'Gambit specialist',{risk:77,opening:48}],
  ['daniel','Daniel','DE',383,'Endgame specialist',{endgame:75}],
];
// AI engines: fixed scores, they only play in the Engine Championship.
const engineRoster = [
  ['stockfish','Stockfish','NO',3650],
  ['leela','Leela Chess Zero','BE',3640],
  ['alphazero','AlphaZero','GB',3600],
  ['plentychess','PlentyChess','XX',3642],
  ['pawnocchio','pawnocchio','XX',3641],
  ['torch','Torch','US',3640],
  ['coda','Coda','XX',3638],
  ['integral','Integral','XX',3638],
  ['cinder','Cinder','XX',3637],
  ['obsidian','Obsidian','XX',3636],
  ['alexandria','Alexandria','XX',3635],
  ['hobbes','Hobbes','XX',3634],
  ['stormphrax','Stormphrax','XX',3634],
  ['caissa','Caissa','PL',3633],
  ['viridithas','Viridithas','GB',3632],
  ['astra','Astra','XX',3629],
  ['berserk','Berserk','US',3628],
  ['dragon','Dragon by Komodo','US',3626],
  ['tarnished','Tarnished','XX',3626],
  ['halogen','Halogen','XX',3625],
  ['komodo','Komodo','US',3580],
  ['houdini','Houdini','BE',3560],
  ['rybka','Rybka','SK',3250],
  ['deepblue','Deep Blue','US',2850],
  ['maia1900','Maia 1900','CA',1900],
  ['maia1500','Maia 1500','CA',1500],
  ['maia1100','Maia 1100','CA',1100]
];
export const starterPlayers = [
  ...engineRoster.map(([id,name,country,start])=>({
    ...bot(id,name,country,colors[id.length%colors.length],start,'Tactical','',{}),fixed:true,engine:true,
    attrs:{...attributesForStyle('Tactical'),calculation:99,consistency:96,tactics:95,positional:95,resistance:99}
  })),
  ...fixedRoster.map(([id,name,country,start,style,attrs], index)=>({
    ...bot(id,name,country,colors[index%colors.length],start,style,'',attrs),fixed:true
  })),
  // Each character also has a Ranked twin that starts at the same Elo but gains and loses points in rated matches.
  ...fixedRoster.map(([id,name,country,start,style,attrs], index)=>({
    ...bot(id+'-ranked',name+' (Ranked)',country,colors[index%colors.length],start,style,'',attrs),rankedOf:id
  })),
  {id:'local',name:'Local Player',country:'XX',color:colors[10],start:1200,type:'human',style:'Human',version:1},
  {id:'guest',name:'Guest Player',country:'XX',color:colors[11],start:1200,type:'human',style:'Human',version:1},
];
export function withRandomFrames(players) {
  const hues = [...colors];
  const portraits = Array.from({length:portraitCount},(_,id)=>id);
  const draw = array=>array.splice(Math.floor(Math.random()*array.length),1)[0];
  const framed = players.map(player=>({...structuredClone(player),color:player.rankedOf?player.color:draw(hues)||player.color,
    portrait:player.fixed?draw(portraits):undefined}));
  for (const player of framed) {
    const base = player.rankedOf && framed.find(entry=>entry.id===player.rankedOf);
    if (base) {player.portrait=base.portrait; player.color=base.color;}
  }
  return framed;
}
export const uid = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)+Date.now().toString(36);
export const opposite = color => color === 'w' ? 'b' : 'w';
export const scoreOf = (result, color) => result === '1/2-1/2' ? 0.5 : (result === '1-0') === (color === 'w') ? 1 : 0;
export const poolFor = game => [game.white.type, game.black.type].sort().join('-');
export function newGame(white, black, options = {}) {
  const {control = 'rapid', rated = true, fen = DEFAULT_POSITION, id = uid(), event = '', pairing = ''} = options;
  const rules = new Chess(fen);
  const seconds = presets[control][1];
  const snapshot = player => ({...player, attrs:player.attrs ? {...player.attrs} : undefined});
  return {id,white:snapshot(white),black:snapshot(black),control,rated,fen:rules.fen(),moves:[],
    clocks:{w:seconds === null ? null : seconds*1000,b:seconds === null ? null : seconds*1000},
    turnStarted:null, date:new Date().toISOString(), result:null, reason:'',event,pairing};
}
export function loadGame(game) {
  const board = new Chess(game.fen);
  for (const move of game.moves) board.move({from:move.from,to:move.to,promotion:move.promotion});
  return board;
}
export function initialState() {
  const players = withRandomFrames(starterPlayers);
  const live = newGame(players[0], players[1], {id:'arena-demo'});
  const board = new Chess();
  const opening = ['d4','Nf6','c4','g6','Nc3','Bg7','e4','d6','Nf3','O-O','Be2','e5'];
  const grades=['best','best','best','good','best','good','mistake','good','inaccuracy','best','good','mistake'];
  opening.forEach((san, index) => {
    const mover = board.turn();
    live.clocks[mover] -= [4000,6000,6000,7000,9000,6000,6000,10000,8000,9000,8000,10000][index];
    appendMove(live, board, san, null, 0);
    live.moves.at(-1).grade=grades[index];
  });
  return {players,live,games:[],events:[],job:null,theme:'light',palette:'forest',speed:650};
}
export function terminal(board) {
  if (board.isCheckmate()) return [board.turn() === 'w' ? '0-1' : '1-0','Checkmate'];
  if (board.isStalemate()) return ['1/2-1/2','Stalemate'];
  if (board.isInsufficientMaterial()) return ['1/2-1/2','Insufficient material'];
  // The rule is automatic at five occurrences. Chess.js tracks counts by position hash.
  if (board.isThreefoldRepetition()) {
    const position = board.fen().split(' ').slice(0,4).join(' ');
    const history = board.history({verbose:true});
    const positions = [history[0]?.before, ...history.map(move => move.after)];
    if (positions.filter(fen => fen?.split(' ').slice(0,4).join(' ') === position).length >= 5)
      return ['1/2-1/2','Fivefold repetition'];
  }
  if (Number(board.fen().split(' ')[4]) >= 150) return ['1/2-1/2','75-move rule'];
  return null;
}
export function claimable(board) {
  return board.isThreefoldRepetition() || board.isDrawByFiftyMoves();
}
export function remaining(game, turn, now = Date.now()) {
  const original = game.clocks[turn];
  if (original === null || game.turnStarted === null || game.result) return original;
  return Math.max(0, original - Math.max(0, now - game.turnStarted));
}
export function pauseGame(game, turn, now = Date.now()) {
  game.clocks[turn] = remaining(game, turn, now);
  game.turnStarted = null;
}
export function appendMove(game, board, input, evaluation, elapsed, now = Date.now()) {
  const move = board.move(input);
  const beforeClock = game.clocks[move.color];
  if (beforeClock !== null && game.turnStarted !== null) {
    const delta = Math.max(0, now - game.turnStarted);
    game.clocks[move.color] = Math.max(0, beforeClock - delta) + presets[game.control][2]*1000;
  }
  game.moves.push({from:move.from,to:move.to,promotion:move.promotion,san:move.san,
    color:move.color,captured:move.captured,fen:move.after,eval:evaluation,ms:elapsed});
  if (game.turnStarted !== null) game.turnStarted = now;
  return terminal(board);
}
export function timeoutResult(board) {
  const winner = opposite(board.turn());
  const boardPieces = board.board().flat().filter(Boolean);
  const pieces = boardPieces.filter(piece => piece.color === winner);
  return pieces.every(piece => piece.type === 'k') ||
    (boardPieces.filter(piece => piece.color !== winner).length === 1 && pieces.length === 2 && pieces.some(piece => ['b','n'].includes(piece.type)))
      ? ['1/2-1/2','Timeout with insufficient mating material']
      : [winner === 'w' ? '1-0' : '0-1','Timeout'];
}
export function ratingStats(state, player, control, pool) {
  const games = state.games.filter(game => game.white.id === player.id || game.black.id === player.id);
  const matching = games.filter(game => (!control || game.control === control) && (!pool || poolFor(game) === pool));
  const matchingRated = player.fixed ? [] : matching.filter(game => game.changes?.[player.id]);
  const live = player.rankedOf ? state.liveRatings?.[player.id] : null;
  const progress = matchingRated.map(game => game.changes[player.id].after);
  const wins = matching.filter(game => scoreOf(game.result, game.white.id === player.id ? 'w' : 'b') === 1).length;
  const draws = matching.filter(game => game.result === '1/2-1/2').length;
  return {games:matching.length,wins,draws,losses:matching.length-wins-draws,rated:progress.length,
    rating:progress.at(-1) ?? live?.elo ?? player.start, peak:Math.max(player.start,live?.elo ?? 0,...progress),progress};
}
export function recordGame(state, game, result, reason, now = Date.now()) {
  if (game.result || state.games.some(entry => entry.id === game.id)) return false;
  pauseGame(game, loadGame(game).turn(), now);
  game.result = result;
  game.reason = reason;
  game.finished = new Date(now).toISOString();
  game.changes = {};
  if (game.rated && game.white.id !== game.black.id && !(game.white.fixed && game.black.fixed)) {
    const w = ratingStats(state, game.white, game.control, poolFor(game));
    const b = ratingStats(state, game.black, game.control, poolFor(game));
    const expected = 1 / (1 + 10**((b.rating-w.rating)/400));
    const diff = scoreOf(result, 'w')-expected;
    const k = stat => stat.rated < 10 ? 40 : stat.rated < 30 ? 32 : stat.rating >= 2400 ? 16 : 20;
    game.changes = {
      [game.white.id]:{before:w.rating,after:Math.max(100,Math.round(w.rating+k(w)*diff))},
      [game.black.id]:{before:b.rating,after:Math.max(100,Math.round(b.rating-k(b)*diff))},
    };
    if (game.white.fixed) delete game.changes[game.white.id];
    if (game.black.fixed) delete game.changes[game.black.id];
  }
  state.games.push(structuredClone(game));
  return true;
}
export function pgnFor(game) {
  const board = loadGame(game);
  const safe = name => name.replace(/["\\\r\n]/g,' ');
  board.setHeader('White',safe(game.white.name));
  board.setHeader('Black',safe(game.black.name));
  board.setHeader('Event','ChessBrawl');
  board.setHeader('Date',game.date.slice(0,10).replaceAll('-','.'));
  board.setHeader('Result',game.result ?? '*');
  return board.pgn({maxWidth:78});
}
const openings = [
  ['d4 Nf6 c4 g6 Nc3 Bg7 e4 d6','King’s Indian Defense','E90'],
  ['e4 c5','Sicilian Defense','B20'],['e4 e6','French Defense','C00'],
  ['e4 c6','Caro–Kann Defense','B10'],['e4 e5 Nf3 Nc6 Bb5','Ruy López','C60'],
  ['e4 e5 Nf3 Nc6 Bc4','Italian Game','C50'],['d4 d5 c4','Queen’s Gambit','D06'],
  ['d4 Nf6 c4 g6','King’s Indian setup','E60'],['e4 e5','Open Game','C20'],
  ['d4 d5','Closed Game','D00'],['c4','English Opening','A10'],['Nf3','Réti Opening','A04'],
];
export function openingFor(game, ply = game.moves.length) {
  if (game.fen !== DEFAULT_POSITION) return ['Custom position',''];
  const moves = game.moves.slice(0,ply).map(move => move.san).join(' ');
  const match = openings.find(([sequence]) => moves === sequence || moves.startsWith(sequence+' '));
  return match?.slice(1) ?? [ply ? 'Unclassified opening' : 'Starting position',''];
}
export function roundRobin(ids, double = false) {
  const roster = [...ids];
  if (roster.length % 2) roster.push(null);
  const schedule = [];
  for (let round = 0; round < roster.length-1; round++) {
    for (let i = 0; i < roster.length/2; i++) {
      const a = roster[i], b = roster[roster.length-1-i];
      if (a && b) {
        const [white,black] = (round+i)%2 ? [b,a] : [a,b];
        schedule.push({id:uid(),white,black,round:round+1});
        if (double) schedule.push({id:uid(),white:black,black:white,round:round+roster.length});
      }
    }
    roster.splice(1,0,roster.pop());
  }
  return schedule.sort((a,b) => a.round-b.round);
}

export const engineBios = {
 "stockfish": "The open-source engine that has dominated computer chess for over a decade. Stockfish searches tens of millions of positions per second with alpha-beta pruning, aggressive late-move reductions and a large opening-to-endgame tuned search, and since 2020 evaluates positions with NNUE, a small neural network that updates incrementally as moves are made. Developed by a worldwide volunteer community and tuned through the Fishtest distributed testing framework, it wins the Top Chess Engine Championship regularly. Plays relentlessly accurate, tactically perfect chess with no weaknesses a human can find.",
 "leela": "Leela Chess Zero (Lc0) is the open-source recreation of DeepMind's AlphaZero ideas, trained purely by self-play reinforcement learning from the rules alone. Instead of searching tens of millions of nodes, it runs a deep neural network with Monte-Carlo tree search, looking at far fewer positions but judging each with remarkable intuition. Famous for long-term strategic sacrifices, pawn storms and a deep understanding of piece activity and initiative. The only engine that has regularly matched Stockfish at the very top.",
 "alphazero": "DeepMind's 2017 landmark: a neural network that taught itself chess in about nine hours of self-play with no human games or opening books, then beat Stockfish 8 in a famous 100-game match. It popularised dynamic, positional play: sacrificing material for lasting activity, restricting the opponent's pieces and valuing space over pawns. Never released publicly, so its rating here is an estimate from the published match, and it stands for the whole idea of learning chess from scratch.",
 "plentychess": "A modern open-source UCI engine written in C++ with an NNUE network trained from self-play data, descended from the new wave of engines that pair Stockfish-style alpha-beta search with their own evaluation nets. Strong at converting small advantages, with a solid, well-tuned search that keeps it among the highest-rated independent engines on the rating lists.",
 "pawnocchio": "A strong independent open-source engine with an NNUE evaluation trained on its own self-play games. Its name is a play on 'pawn' and 'Pinocchio'. Known for efficient search and tuned pruning that lets it climb rating lists quickly, playing precise, patient chess that grinds out endgames.",
 "torch": "A top-tier engine developed by the Chess.com team, combining Stockfish-style search technology with extra neural-network evaluation work and heavy self-play testing. It is the engine behind much of Chess.com's analysis and has finished near the top of engine tournaments. Plays sharp, accurate chess with a good feel for dynamic imbalances.",
 "coda": "A modern, highly rated open-source engine in the new generation of NNUE programs, with a lean, aggressively tested search. Its play is dependable and exact: it rarely drops material and punishes small inaccuracies in the middlegame.",
 "integral": "An open-source UCI engine whose strength comes from a carefully tuned NNUE network and a search refined through enormous numbers of fast test games. Positional and resilient, it tends to keep pieces coordinated and win by slow improvement rather than flashy attacks.",
 "cinder": "A strong independent engine from the community of NNUE-era programs. It leans on a deep, selective search with a network trained on self-play positions, and is regarded as an excellent defender that holds difficult positions.",
 "obsidian": "An open-source engine written for strength and clarity, built around an NNUE evaluation and a modern pruned alpha-beta search. Solid in all phases, with particularly clean endgame technique.",
 "alexandria": "A community-developed UCI engine with a strong NNUE evaluation and a search tuned for speed. Rated near the top of the independent lists, it plays steady positional chess and seldom overextends.",
 "hobbes": "A newer open-source engine that rose quickly through the rating lists thanks to a well-trained neural network and carefully tested search ideas. Compact, efficient and hard to beat with simple plans.",
 "stormphrax": "An open-source engine with a distinctive self-trained NNUE network and an aggressively tuned search. Comfortable in sharp, tactical positions, where its depth in forcing lines gives it an edge.",
 "caissa": "Named after the mythical goddess of chess, this open-source engine uses an NNUE evaluation trained entirely on its own data and a heavily optimised search. Strong across every phase and especially good at winning long endgames.",
 "viridithas": "An open-source Rust engine, one of the strongest programs written in that language. Its NNUE evaluation and refined search keep it near the top of the independent ratings, with accurate, unglamorous chess that avoids risk.",
 "astra": "A strong engine from the NNUE generation, built on a fast alpha-beta search with an evaluation network trained from self-play. Balanced and reliable, it rarely makes the kind of positional mistakes that lose games.",
 "berserk": "An open-source engine whose name fits its style: assertive, attacking and willing to take risks for the initiative. Backed by a strong NNUE network, it is among the most aggressive of the top engines.",
 "dragon": "The commercial Komodo Dragon, the first Komodo version to use NNUE evaluation. It blends Komodo's strong positional heritage with a modern neural net and a long record in engine championships, including multiple Top Chess Engine Championship titles. Known for deep positional understanding and measured, strategic play.",
 "tarnished": "An independent open-source engine whose rating has climbed steadily with each release. Uses an NNUE network and a modern search; plays tough, stubborn chess that is difficult to break down.",
 "halogen": "A long-running open-source engine written by a single developer, rebuilt around NNUE as the technology matured. Clean, readable design, strong tactics and a dependable defence.",
 "komodo": "The classic Komodo, written by Don Dailey and Larry Kaufman, a former grandmaster-level player and chess theorist. Before neural networks it was famous for its sophisticated hand-crafted evaluation, with a deep understanding of king safety, pawn structure and long-term plans, and won several world computer chess titles. Plays human-like, strategic chess.",
 "houdini": "Created by Belgian programmer Robert Houdart, Houdini ruled computer chess in the early 2010s with a very efficient search built on open-source foundations and a hand-tuned evaluation. Brutally tactical and fast, it won multiple world computer chess championships and set the standard before Stockfish and neural networks overtook it.",
 "rybka": "Vasik Rajlich's Rybka transformed computer chess in 2005-2010, with a brilliant evaluation function and bitboard design that crushed every rival, and was widely considered the strongest engine in the world for years. Its dominance ended after controversy over code similarity with other engines and the rise of Stockfish. Strong tactically, with a strong sense of piece placement.",
 "deepblue": "IBM's chess supercomputer, which in 1997 became the first machine to defeat a reigning world champion, Garry Kasparov, in a match. Built from custom chips, it searched roughly 200 million positions per second using a hand-written evaluation tuned with grandmaster input. Powerful by 1997 standards but far below modern engines, which run on ordinary laptops.",
 "maia1900": "Maia is a family of neural networks trained on millions of human games from Lichess rather than on perfect play, to predict what a human of a given rating would actually play. Maia 1900 mimics a strong club player, with realistic mistakes and plans, a useful opponent for practising against human-like errors rather than engine perfection.",
 "maia1500": "A Maia network trained on games between players rated around 1500 on Lichess. It plays like an improving intermediate human: solid basics, occasional tactical oversights, and imperfect conversion of advantages. Designed to be beatable in the way a real opponent is.",
 "maia1100": "A Maia network modelled on beginner-level games around 1100 on Lichess. It develops pieces sensibly but misses threats, leaves pieces undefended and blunders in the way new players do, making it a gentle sparring partner."
};

export const engineOrigins = {"stockfish": "Original author Tord Romstad (Norway); now a worldwide volunteer community", "leela": "Grew from Gian-Carlo Pascutto's Leela Zero (Belgium); Lc0 is an international community project", "alphazero": "DeepMind, London", "caissa": "Michal Witanowski (Poland)", "torch": "Chess.com", "dragon": "Komodo Chess (Don Dailey and Larry Kaufman, USA)", "komodo": "Don Dailey and Larry Kaufman (USA)", "houdini": "Robert Houdart (Belgium)", "rybka": "Vasik Rajlich (Slovakia-born)", "deepblue": "IBM", "maia1900": "University of Toronto", "maia1500": "University of Toronto", "maia1100": "University of Toronto", "viridithas": "Cosmo Bobak (UK)", "berserk": "Jay Honnold (USA)"};
