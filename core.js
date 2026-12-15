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
const engineLlms = new Set(["chatgpt", "codex", "claude", "gemini", "grok", "deepseek", "qwen", "llama", "mistral", "copilot", "kimi", "glm", "ernie", "commandr", "jamba", "falcon", "exaone", "gigachat", "krutrim"]);
const engineRoster = [
  ['stockfish','Stockfish','IT',3650],
  ['plentychess','PlentyChess','DE',3642],
  ['pawnocchio','pawnocchio','SE',3641],
  ['leela','Leela Chess Zero','XX',3640],
  ['torch','Torch','US',3640],
  ['reckless','Reckless','XX',3640],
  ['coda','Coda','XX',3638],
  ['integral','Integral','XX',3638],
  ['cinder','Cinder','XX',3637],
  ['obsidian','Obsidian','IT',3636],
  ['alexandria','Alexandria','XX',3635],
  ['hobbes','Hobbes','GB',3634],
  ['stormphrax','Stormphrax','GB',3634],
  ['caissa','Caissa','PL',3633],
  ['viridithas','Viridithas','GB',3632],
  ['astra','Astra','XX',3629],
  ['berserk','Berserk','US',3628],
  ['dragon','Dragon by Komodo','US',3626],
  ['tarnished','Tarnished','XX',3626],
  ['halogen','Halogen','AU',3625],
  ['alphazero','AlphaZero','GB',3600],
  ['ethereal','Ethereal','US',3600],
  ['seer','Seer','US',3600],
  ['clover','Clover','RO',3600],
  ['weiss','Weiss','NO',3600],
  ['altair','Altair','CN',3600],
  ['quanticade','Quanticade Cronus','XX',3600],
  ['koivisto','Koivisto','DE',3590],
  ['komodo','Komodo','US',3580],
  ['houdini','Houdini','BE',3560],
  ['triumviratus','Triumviratus','XX',3550],
  ['velvet','Velvet','DE',3500],
  ['andscacs','Andscacs','AD',3500],
  ['texel','Texel','SE',3500],
  ['decodechess','DecodeChess','IL',3500],
  ['fatfritz','Fat Fritz','DE',3480],
  ['arasan','Arasan','US',3450],
  ['critter','Critter','SK',3400],
  ['xiphos','Xiphos','TR',3400],
  ['chiron','Chiron','IT',3400],
  ['fabchess','FabChess','DE',3350],
  ['jonny','Jonny','DE',3350],
  ['ginkgo','Ginkgo','DE',3350],
  ['naum','Naum','CA',3300],
  ['hiarcs','HIARCS','GB',3300],
  ['shredder','Shredder','DE',3300],
  ['deepfritz','Deep Fritz','DE',3300],
  ['booot','Booot','UA',3300],
  ['scorpio','Scorpio','ET',3300],
  ['rybka','Rybka','CZ',3250],
  ['sjeng','Sjeng','BE',3250],
  ['ikarus','Ikarus','DE',3250],
  ['smarthink','SmarThink','RU',3200],
  ['crafty','Crafty','US',3200],
  ['junior','Junior','IL',3200],
  ['glaurung','Glaurung','NO',3200],
  ['toga','Toga II','NZ',3150],
  ['zappa','Zappa','US',3100],
  ['delfi','Delfi','IT',3000],
  ['fruit','Fruit','FR',3000],
  ['chesstiger','Chess Tiger','FR',3000],
  ['rebel','Rebel','NL',3000],
  ['gnuchess','GNU Chess','US',2900],
  ['nosearch','DeepMind No-Search NN','GB',2900],
  ['deepblue','Deep Blue','US',2850],
  ['cuckoochess','CuckooChess','SE',2800],
  ['mchesspro','MChess Pro','US',2750],
  ['deepthought','Deep Thought','US',2550],
  ['knightcap','KnightCap','AU',2500],
  ['allie','Allie','US',2400],
  ['chessigma','Chessigma','XX',2200],
  ['noctie','Noctie','SE',2000],
  ['dala','Dala','XX',2000],
  ['maia1900','Maia 1900','CA',1900],
  ['nanochess','Toledo Nanochess','MX',1800],
  ['maia3','Maia-3','CA',1800],
  ['chatgpt','ChatGPT','US',1800],
  ['maia2','Maia-2','CA',1700],
  ['gemini','Gemini','US',1700],
  ['chessvia','Chessvia','XX',1600],
  ['claude','Claude','US',1600],
  ['maia1500','Maia 1500','CA',1500],
  ['chessmind','ChessMind AI','XX',1500],
  ['chessiverse','Chessiverse','SE',1500],
  ['chessgpt','Chess-GPT','US',1500],
  ['codex','Codex','US',1500],
  ['grok','Grok','US',1500],
  ['deepseek','DeepSeek','CN',1500],
  ['copilot','Copilot','US',1400],
  ['kimi','Kimi','CN',1400],
  ['turochamp','Turochamp','GB',1300],
  ['qwen','Qwen','CN',1300],
  ['glm','GLM','CN',1300],
  ['lazybot','LazyBot','XX',1200],
  ['ernie','ERNIE','CN',1200],
  ['maia1100','Maia 1100','CA',1100],
  ['llama','Llama','US',1100],
  ['mistral','Mistral','FR',1100],
  ['commandr','Command R','CA',1000],
  ['exaone','EXAONE','KR',1000],
  ['jamba','Jamba','IL',900],
  ['falcon','Falcon','AE',900],
  ['gigachat','GigaChat','RU',900],
  ['krutrim','Krutrim','IN',800],
  ['mittens','Mittens','US',250]
];
const smashRoster = [
  ['melee-fox','Fox',2850,'Tactical','Hyper-aggressive tactician. Wins by lightning-fast combinations and punishes every slip.'],
  ['melee-falco','Falco',2780,'Aggressive','Sharp attacker who builds pressure from range, then converts with a lethal shot.'],
  ['melee-marth','Marth',2720,'Positional','Precise positional fencer. Controls space and wins by exact calculation.'],
  ['melee-sheik','Sheik',2690,'Adaptive','Patient, safe, versatile all-rounder who grinds opponents down with few errors.'],
  ['melee-jigglypuff','Jigglypuff',2610,'Counterattacker','Evasive counterpuncher who sets traps, dodges threats and ends the game with one blow.'],
  ['melee-peach','Peach',2560,'Unorthodox','Slippery long-game manoeuvrer who wins by cunning and surprise tricks.'],
  ['melee-captainfalcon','Captain Falcon',2520,'Gambit specialist','All-in attacker who sacrifices material for a fast, decisive strike.'],
  ['melee-iceclimbers','Ice Climbers',2480,'Blitz specialist','Coordinated duo play. Wins by working both pieces as one forceful pair.'],
  ['melee-drmario','Dr. Mario',2300,'Classical specialist','Solid, heavy-handed classical player who trades simply and strongly.'],
  ['melee-pikachu','Pikachu',2280,'Blitz specialist','Quick, tricky tactician who relies on unusual angles and fast combinations.'],
  ['melee-samus','Samus',2260,'Defensive','Defensive zoner. Keeps a safe structure, controls space and strikes from range.'],
  ['melee-ganondorf','Ganondorf',2200,'Aggressive','Slow, brutal bruiser. Wins when one heavy blow lands and tends to lose in complications.'],
  ['melee-luigi','Luigi',2180,'Gambit specialist','Erratic, high-variance gambler with a deadly combo or a glaring flaw.'],
  ['melee-mario','Mario',2150,'Balanced','Dependable, balanced fundamentalist with no big weakness and no big flair.'],
  ['melee-younglink','Young Link',2100,'Counterattacker','Annoying projectile-based harasser who wears opponents out with small pokes.'],
  ['melee-link','Link',2030,'Endgame specialist','Methodical, defensive builder who relies on layered threats and endgame patience.'],
  ['melee-donkeykong','Donkey Kong',1980,'Positional','Powerful grappler who wins by forcing awkward, cramped positions.'],
  ['melee-yoshi','Yoshi',1950,'Defensive','Defensive and tricky, with a slippery shell-and-egg style that frustrates.'],
  ['melee-zelda','Zelda',1880,'Tactical','Tactical, magical and slow, relying on a few precise strikes.'],
  ['melee-roy','Roy',1860,'Aggressive','Raw, committed attacker whose strength comes with little room for error.'],
  ['melee-gameandwatch','Mr. Game & Watch',1820,'Unorthodox','Quirky, unorthodox tricks and odd rhythms that are hard to read.'],
  ['melee-ness','Ness',1780,'Unorthodox','Creative, unusual and risky, with tricks that surprise but often backfire.'],
  ['melee-bowser','Bowser',1720,'Defensive','Heavyweight fortress. Hard to break but slow to attack.'],
  ['melee-kirby','Kirby',1650,'Adaptive','Flexible and defensive, hard to put away but lacking killer power.'],
  ['melee-pichu','Pichu',1500,'Gambit specialist','Fragile gambler who takes damage as often as he deals it.'],
  ['melee-mewtwo','Mewtwo',1450,'Positional','Floaty and slow, with strong ideas that are easy to pressure and punish.']
];
export const smashIds = smashRoster.map(row=>row[0]);
export const smashBios = Object.fromEntries(smashRoster.map(([id,,,,text])=>[id,text+' Super Smash Bros. Melee character; Elo is an estimate scaled from the competitive tier list.']));
export const starterPlayers = [
  ...engineRoster.map(([id,name,country,start])=>{
    const q=Math.max(0,Math.min(1,(start-800)/2800)), lift=base=>Math.round(40+(base-40)*q);
    return {...bot(id,name,country,colors[id.length%colors.length],start,'Tactical','',{}),fixed:true,engine:true,llm:engineLlms.has(id),
      attrs:{...attributesForStyle('Tactical'),calculation:lift(99),consistency:lift(96),tactics:lift(95),positional:lift(95),resistance:lift(99)}};
  }),
  ...smashRoster.map(([id,name,start,style,text],index)=>{
    const q=Math.max(0,Math.min(1,(start-800)/2800)), base=attributesForStyle(style);
    return {...bot(id,name,'JP',colors[index%colors.length],start,style,text+' Super Smash Bros. Melee character; Elo is an estimate scaled from the competitive tier list.',{}),
      fixed:true,engine:true,melee:true,attrs:Object.fromEntries(Object.entries(base).map(([key,value])=>[key,Math.min(99,Math.round(value*(.55+q*.6)))]))};
  }),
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
// Portraits and colours are the same on every device (website and app): assigned by a stable hash of the id, not at random.
const stableHash = text => { let h = 2166136261; for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
export function withRandomFrames(players) {
  const fixed = players.filter(player=>player.fixed).sort((a,b)=>stableHash(a.id)-stableHash(b.id)||a.id.localeCompare(b.id));
  const hued = players.filter(player=>!player.rankedOf).sort((a,b)=>stableHash('c'+a.id)-stableHash('c'+b.id)||a.id.localeCompare(b.id));
  const portraitOf = new Map(fixed.slice(0,portraitCount).map((player,index)=>[player.id,index]));
  const colorOf = new Map(hued.map((player,index)=>[player.id,colors[index%colors.length]]));
  const framed = players.map(player=>({...structuredClone(player),color:colorOf.get(player.id)||player.color,
    portrait:portraitOf.has(player.id)?portraitOf.get(player.id):undefined}));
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
const lockedRankedRatings = new Map([
  ['14ac9a3c-080f-4037-b4bf-6153104f3595-ranked', 2630], // Cristóbal Henríquez Villagra
  ['14c68bf5-0579-4766-9ea9-bbc8c7c57bdf-ranked', null], // The Magnus Carlson
  ['3b7a887a-1a36-4e8d-992d-2a7fd768948c-ranked', 2561], // Rodrigo Vásquez Schroeder
  ['dbe6e214-1049-464f-9bee-7a568c35e1fa-ranked', null], // Daniel Dardha
]);
export const rankedEloLocked = player => lockedRankedRatings.has(player?.id);
export const rankedEloOverride = player => lockedRankedRatings.get(player?.id) ?? undefined;

const rankedRatingResets = new Map([['greenimp-ranked',{elo:781,revision:1}]]);

// Preserve the rating displayed for games recorded under the previous floor rule.
const usesHistoricRatingFloor = player => /magnus|cristobal|rodrigo/i.test(player.name);
export function ratingStats(state, player, control, pool) {
  const games = state.games.filter(game => game.white.id === player.id || game.black.id === player.id);
  // Bots play the Arena at classical but are shown at rapid: one rating and record per bot, whatever the time control.
  const matching = games.filter(game => (!control || player.type === 'bot' || game.control === control) && (!pool || poolFor(game) === pool));
  const matchingRated = player.fixed ? [] : matching.filter(game => game.changes?.[player.id]);
  const live = player.rankedOf ? state.liveRatings?.[player.id] : null;
  const changes=matchingRated.map(game=>game.changes[player.id]);
  const reset=rankedRatingResets.get(player.id);
  const progress=reset
    ? [...changes.filter(change=>change.ratingRevision!==reset.revision).map(change=>change.after),
      reset.elo,...changes.filter(change=>change.ratingRevision===reset.revision).map(change=>change.after)]
    : changes.map(change=>change.after);
  const wins = matching.filter(game => scoreOf(game.result, game.white.id === player.id ? 'w' : 'b') === 1).length;
  const draws = matching.filter(game => game.result === '1/2-1/2').length;
  // The shared 24/7 record (from the repository's live-matches.json) counts toward the ranked twins everywhere.
  const rec = player.rankedOf ? state.liveRecords?.[player.id] : null;
  const extra = rec ? {g:rec.games||0, w:rec.wins||0, d:rec.draws||0, l:rec.losses||0} : {g:0,w:0,d:0,l:0};
  const rating=rankedEloOverride(player) ?? (usesHistoricRatingFloor(player)
    ? Math.max(player.start,live?.elo ?? 0,...progress)
    : progress.at(-1) ?? live?.elo ?? player.start);
  return {games:matching.length+extra.g,wins:wins+extra.w,draws:draws+extra.d,losses:matching.length-wins-draws+extra.l,rated:matchingRated.length,
    rating,peak:Math.max(rating,player.start,live?.peak ?? 0,live?.elo ?? 0,...progress),progress};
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
    for (const player of [game.white,game.black]) {
      if (player.fixed || rankedEloLocked(player)) delete game.changes[player.id];
      else {
        const reset=rankedRatingResets.get(player.id);
        if (reset) game.changes[player.id].ratingRevision=reset.revision;
      }
    }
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
 "komodo": "The classic Komodo, written by Don Dailey and Larry Kaufman, a chess master and theorist. Before neural networks it was famous for its sophisticated hand-crafted evaluation, with a deep understanding of king safety, pawn structure and long-term plans, and won several world computer chess titles. Plays human-like, strategic chess.",
 "houdini": "Created by Belgian programmer Robert Houdart, Houdini ruled computer chess in the early 2010s with a very efficient search built on open-source foundations and a hand-tuned evaluation. Brutally tactical and fast, it won multiple world computer chess championships and set the standard before Stockfish and neural networks overtook it.",
 "rybka": "Vasik Rajlich's Rybka transformed computer chess in 2005-2010, with a brilliant evaluation function and bitboard design that crushed every rival, and was widely considered the strongest engine in the world for years. Its dominance ended after controversy over code similarity with other engines and the rise of Stockfish. Strong tactically, with a strong sense of piece placement.",
 "deepblue": "IBM's chess supercomputer, which in 1997 became the first machine to defeat a reigning world champion, Garry Kasparov, in a match. Built from custom chips, it searched roughly 200 million positions per second using a hand-written evaluation tuned with grandmaster input. Powerful by 1997 standards but far below modern engines, which run on ordinary laptops.",
 "maia1900": "Maia is a family of neural networks trained on millions of human games from Lichess rather than on perfect play, to predict what a human of a given rating would actually play. Maia 1900 mimics a strong club player, with realistic mistakes and plans, a useful opponent for practising against human-like errors rather than engine perfection.",
 "maia1500": "A Maia network trained on games between players rated around 1500 on Lichess. It plays like an improving intermediate human: solid basics, occasional tactical oversights, and imperfect conversion of advantages. Designed to be beatable in the way a real opponent is.",
 "maia1100": "A Maia network modelled on beginner-level games around 1100 on Lichess. It develops pieces sensibly but misses threats, leaves pieces undefended and blunders in the way new players do, making it a gentle sparring partner.",
 "fatfritz": "ChessBase's neural-network engine, introduced as a Leela-style net paired with an alpha-beta search; Fat Fritz 2 later moved to a Stockfish-based NNUE design. Strong, positional and trained on large amounts of self-play data. Rating is an estimate.",
 "deepthought": "The custom-hardware chess machine built at Carnegie Mellon that became the ancestor of Deep Blue. It won the 1989 World Computer Chess Championship and was the first engine to beat a grandmaster in tournament play, using special move-generation chips. Rating is an estimate.",
 "reckless": "A very strong open-source engine written in Rust, using an NNUE evaluation and a modern search. It has risen near the top of the engine rating lists in recent years. Rating is an estimate.",
 "triumviratus": "A competitive independent UCI engine with a compact, efficient search and a trained neural evaluation. Rating is an estimate.",
 "ethereal": "A top open-source engine written in C by Andrew Grant, known for its clean code and for being a testbed of ideas that later spread to other engines. Its NNUE evaluation made it a consistent top-ten programme.",
 "seer": "A strong open-source C++ engine by Connor McMonigle. It was one of the first engines to train its network entirely from its own self-play, with no help from other engines' evaluations.",
 "koivisto": "A well-regarded open-source engine from Germany with an NNUE network and a strong, pruned search. It became known for its quick rise through the rating lists.",
 "clover": "A strong open-source UCI engine from Romania, with an NNUE network trained on its own self-play data. Reliable and balanced across all phases.",
 "arasan": "One of the longest-running open-source engines, developed since 1994 by Jon Dart. It has evolved from a classical evaluation into an NNUE engine and remains a steady, strong competitor.",
 "weiss": "A strong open-source engine from Norway, built for clean, fast play with an NNUE evaluation. Famed for its efficient code and consistent results.",
 "fabchess": "An open-source engine written in Rust, with a compact, well-tested search. Solid and fast rather than flashy.",
 "velvet": "An open-source engine written in Rust that joined the neural-network generation. Careful, positional chess with a tidy search.",
 "altair": "A strong, modern open-source engine from China with an NNUE network trained on self-play data, noted for rapid improvement between releases.",
 "quanticade": "A modern engine in the Quanticade line, using an NNUE evaluation and a fast search. Rating is an estimate.",
 "naum": "A classic-era open-source engine from Canada, known for its strong, fast search and for being a popular sparring partner in analysis GUIs.",
 "sjeng": "An engine by Gian-Carlo Pascutto, who also created Sjeng's chess variants and later Leela Zero. A solid classical engine of the 2000s.",
 "zappa": "Anthony Cozzie's Zappa won the 2005 World Computer Chess Championship, famous for its aggressive, dynamic style and its brisk search. Rating is an estimate.",
 "cuckoochess": "A Swedish open-source engine by Peter Österlund, later the basis of Texel. Simple, readable and surprisingly strong for its size.",
 "ikarus": "A German engine that climbed the rating lists in the 2010s with a tuned classical evaluation and a modern search.",
 "jonny": "A German engine by Johannes Zwanzger, a professional-grade programme that was popular in engine tournaments of the 2000s.",
 "delfi": "An Italian engine best known for its appearances in computer-chess tournaments and for its strong tactical play.",
 "ginkgo": "A German open-source engine, written to be easy to read and study while still playing strong chess.",
 "mchesspro": "A commercial chess engine by Marty Hirsch, one of the strongest programmes of the early 1990s on a PC. Rating is an estimate.",
 "smarthink": "A Russian engine and long-running chess programme known for unusual, human-like ideas about evaluation.",
 "crafty": "Robert Hyatt's Crafty, a descendant of Cray Blitz, was one of the most popular open-source engines of the 1990s and 2000s and a teaching standard for programmers.",
 "fruit": "Fabien Letouzey's Fruit 2.1 shocked the field in 2005 and its clean ideas strongly influenced later engines including Stockfish and Rybka's open descendants.",
 "gnuchess": "The long-standing open-source chess programme of the GNU project, maintained by volunteers over decades. A historic baseline for free software chess.",
 "hiarcs": "Mark Uniacke's HIARCS, a commercial engine famous for its human-like, positional style and its place in coaching software for decades.",
 "junior": "An Israeli engine that won several world computer championships. It was famous for its aggressive, attacking style, which sacrificed material for initiative.",
 "shredder": "Stefan Meyer-Kahlen's Shredder won multiple world computer chess titles and is known for its elegant, balanced strategic play.",
 "deepfritz": "ChessBase's multi-processor Fritz, which beat world champion Vladimir Kramnik in a 2006 match. A mainstay of commercial chess software.",
 "knightcap": "A famous research engine by Jonathan Baxter that learned to evaluate positions by playing online games using temporal-difference learning, a precursor of modern self-play methods.",
 "chesstiger": "Christophe Théron's Tiger, a strong, tactical engine that won tournaments in the late 1990s and later powered ChessBase and other products.",
 "turochamp": "The 1948 chess algorithm co-designed by Alan Turing, first run by hand as a paper machine and later implemented on computers. It plays at beginner strength but is a landmark in the history of computer chess. Rating is an estimate.",
 "glaurung": "Tord Romstad's open-source engine, the direct ancestor of Stockfish. Its clean design shaped the next generation of engines.",
 "critter": "Richard Vida's strong engine of the early 2010s, known for fast, tactical play, with a hand-tuned evaluation.",
 "rebel": "Ed Schröder's Rebel was a leading engine of the 1980s and 1990s and won the World Microcomputer Championship multiple times.",
 "booot": "A Ukrainian engine known for strong play with simple, efficient code, popular in engine tournaments.",
 "andscacs": "An engine from Andorra that surprised the field by reaching the top ten of the rating lists with a purely hand-written evaluation.",
 "texel": "Peter Österlund's open-source engine, famous for the Texel tuning method that optimises evaluation parameters from game results, now widely used.",
 "xiphos": "An open-source engine with a strong, aggressive search that has featured in the top levels of the independent lists.",
 "chiron": "A strong Italian open-source engine, built for fast, accurate play.",
 "scorpio": "Daniel Shawul's Scorpio, an open-source engine that pioneered the use of neural-network evaluation on GPUs and in Linux clusters.",
 "nanochess": "A famous tiny engine of about 1,250 bytes of source code that still plays recognisable chess. Rating is an estimate.",
 "toga": "A derivative of Fruit, developed by Thomas Gaksch and others, with improvements in evaluation and search that made it a strong free engine.",
 "maia2": "A newer version of Maia that predicts human moves across a wide range of ratings with one unified model rather than separate networks. Rating is an estimate.",
 "maia3": "The next generation of the Maia human-like family, aiming to reproduce how people at different skill levels actually play, including their mistakes. Rating is an estimate.",
 "noctie": "A human-like chess AI built for realistic practice: it makes the kinds of mistakes players actually make. Rating is an estimate.",
 "chessigma": "A modern chess AI and analysis platform. Rating is an estimate.",
 "decodechess": "A coaching tool that uses a strong engine to explain moves in plain language: why a move is good, what it threatens and what it prevents. Rating reflects its underlying engine and is an estimate.",
 "chessmind": "An AI chess coach and opponent. Rating is an estimate.",
 "chessiverse": "A platform of AI chess characters with distinct personalities and strengths. Rating is an estimate.",
 "chessvia": "An AI chess platform with bots at many strengths. Rating is an estimate.",
 "mittens": "Chess.com's famously weak kitten bot, designed to be beaten by beginners and to teach by losing. Rating is an estimate.",
 "allie": "A human-like chess AI trained on large numbers of human games to play and talk like a real opponent. Rating is an estimate.",
 "dala": "A chess AI opponent. Rating is an estimate.",
 "lazybot": "A relaxed, low-effort bot: plays quickly and makes plenty of mistakes. Rating is an estimate.",
 "chessgpt": "A language model trained specifically to play chess by predicting moves in PGN text, showing that a model can learn the rules from text alone. Rating is an estimate.",
 "nosearch": "A DeepMind transformer trained to play grandmaster-level chess with no search at all, directly predicting the best move from the board. It reached about 2,900 Elo on Lichess blitz.",
 "chatgpt": "OpenAI's general-purpose language model. It plays chess by predicting moves in text, so it can produce illegal moves and positional errors, but handles openings well. Rating is an estimate.",
 "codex": "OpenAI's coding-focused AI. It plays chess as a language model: decent opening knowledge, unreliable calculation. Rating is an estimate.",
 "claude": "Anthropic's AI assistant. As a language model it plays by pattern, with good opening knowledge and occasional lapses of board tracking. Rating is an estimate.",
 "gemini": "Google DeepMind's multimodal language model. Plays chess from text with decent understanding but can lose track of the position. Rating is an estimate.",
 "grok": "xAI's language model. Plays as a text predictor, with uneven calculation. Rating is an estimate.",
 "deepseek": "The Chinese open-weight language model. A reasoning model that thinks before moving; chess strength is moderate. Rating is an estimate.",
 "qwen": "Alibaba's family of open language models. Plays chess as a text predictor; modest strength. Rating is an estimate.",
 "llama": "Meta's open-weight language models. Plays plausible openings, then drifts into illegal or weak moves. Rating is an estimate.",
 "mistral": "The French language-model maker's open models. Plays chess as a text predictor with limited strength. Rating is an estimate.",
 "copilot": "Microsoft's AI assistant, built on large language models. Rating is an estimate.",
 "kimi": "Moonshot AI's long-context language model. Rating is an estimate.",
 "glm": "Zhipu AI's general language model family. Rating is an estimate.",
 "ernie": "Baidu's large language model. Rating is an estimate.",
 "commandr": "Cohere's retrieval-focused language model. Rating is an estimate.",
 "jamba": "AI21 Labs' hybrid state-space and transformer language model. Rating is an estimate.",
 "falcon": "The Technology Innovation Institute's open language models. Rating is an estimate.",
 "exaone": "LG's bilingual language model. Rating is an estimate.",
 "gigachat": "Sber's Russian-language assistant. Rating is an estimate.",
 "krutrim": "India's Krutrim language model. Rating is an estimate."
};
export const engineOrigins = {"stockfish": "Marco Costalba (Italy), Tord Romstad (Norway), Joona Kiiski (Finland)", "leela": "International", "alphazero": "DeepMind (United Kingdom)", "caissa": "Poland", "torch": "Chess.com (USA)", "dragon": "Komodo Chess (USA)", "komodo": "Don Dailey and Larry Kaufman (USA)", "houdini": "Robert Houdart (Belgium)", "rybka": "Vasik Rajlich (Czech Republic / USA)", "deepblue": "IBM (USA)", "maia1900": "Canada / USA", "maia1500": "Canada / USA", "maia1100": "Canada / USA", "viridithas": "United Kingdom", "berserk": "United States", "plentychess": "Germany", "pawnocchio": "Sweden", "coda": "Unconfirmed", "integral": "Unconfirmed", "cinder": "Unconfirmed", "obsidian": "Italy", "alexandria": "Unconfirmed", "hobbes": "United Kingdom", "stormphrax": "United Kingdom", "astra": "Unconfirmed", "tarnished": "Unconfirmed", "halogen": "Australia", "fatfritz": "ChessBase (Germany)", "deepthought": "Carnegie Mellon University / IBM (USA)", "reckless": "Unconfirmed", "triumviratus": "Unconfirmed", "ethereal": "Andrew Grant (USA)", "seer": "Connor McMonigle (USA)", "koivisto": "Kim Kåhre and Finn Eggers (Germany)", "clover": "Romania", "arasan": "Jon Dart (USA)", "weiss": "Norway", "fabchess": "Germany", "velvet": "Germany", "altair": "China", "quanticade": "Unconfirmed", "naum": "Canada", "sjeng": "Gian-Carlo Pascutto (Belgium)", "zappa": "Anthony Cozzie (USA)", "cuckoochess": "Peter Österlund (Sweden)", "ikarus": "Germany", "jonny": "Johannes Zwanzger (Germany)", "delfi": "Italy", "ginkgo": "Frank Schneider (Germany)", "mchesspro": "Marty Hirsch (USA)", "smarthink": "Russia", "crafty": "Robert Hyatt (USA)", "fruit": "Fabien Letouzey (France)", "gnuchess": "Free Software Foundation (USA / international)", "hiarcs": "Mark Uniacke (United Kingdom)", "junior": "Amir Ban and Shay Bushinsky (Israel)", "shredder": "Stefan Meyer-Kahlen (Germany)", "deepfritz": "ChessBase (Germany / Netherlands)", "knightcap": "Jonathan Baxter (Australia)", "chesstiger": "Christophe Théron (France)", "turochamp": "Alan Turing and David Champernowne (United Kingdom)", "glaurung": "Tord Romstad (Norway)", "critter": "Richard Vida (Slovakia)", "rebel": "Ed Schröder (Netherlands)", "booot": "Alex Kornilov (Ukraine)", "andscacs": "Daniel José Queraltó (Andorra)", "texel": "Peter Österlund (Sweden)", "xiphos": "Milos Tatarevic (Turkey)", "chiron": "Ulrich Tuerke and Marco Belli (Italy)", "scorpio": "Daniel Shawul (Ethiopia)", "nanochess": "Óscar Toledo Gutiérrez (Mexico)", "toga": "Thomas Gaksch and Fabien Letouzey (New Zealand / Germany)", "maia2": "University of Toronto and collaborators (Canada / USA)", "maia3": "University of Toronto and collaborators (Canada / USA)", "noctie": "Sweden", "chessigma": "Unconfirmed", "decodechess": "Israel", "chessmind": "Unconfirmed", "chessiverse": "Sweden", "chessvia": "Unconfirmed", "mittens": "Chess.com (USA)", "allie": "Carnegie Mellon University and collaborators (USA)", "dala": "Unconfirmed", "lazybot": "Unconfirmed", "chessgpt": "USA", "nosearch": "DeepMind (United Kingdom)", "chatgpt": "OpenAI (USA)", "codex": "OpenAI (USA)", "claude": "Anthropic (USA)", "gemini": "Google DeepMind (USA / United Kingdom)", "grok": "xAI (USA)", "deepseek": "DeepSeek (China)", "qwen": "Alibaba (China)", "llama": "Meta (USA)", "mistral": "Mistral AI (France)", "copilot": "Microsoft (USA)", "kimi": "Moonshot AI (China)", "glm": "Zhipu AI (China)", "ernie": "Baidu (China)", "commandr": "Cohere (Canada)", "jamba": "AI21 Labs (Israel)", "falcon": "TII (United Arab Emirates)", "exaone": "LG AI Research (South Korea)", "gigachat": "Sber (Russia)", "krutrim": "Krutrim (India)"};
export const engineLogos = ["alexandria", "allie", "alphazero", "altair", "arasan", "astra", "berserk", "chatgpt", "chessigma", "chessiverse", "chessmind", "chesstiger", "chessvia", "cinder", "claude", "clover", "coda", "codex", "commandr", "copilot", "crafty", "cuckoochess", "decodechess", "deepblue", "deepfritz", "deepseek", "deepthought", "delfi", "dragon", "ethereal", "exaone", "fabchess", "falcon", "fatfritz", "fruit", "gemini", "ginkgo", "glm", "gnuchess", "grok", "halogen", "hiarcs", "hobbes", "houdini", "ikarus", "integral", "jamba", "jonny", "junior", "kimi", "knightcap", "koivisto", "komodo", "krutrim", "leela", "llama", "maia1100", "maia1500", "maia1900", "mchesspro", "mistral", "mittens", "naum", "noctie", "obsidian", "pawnocchio", "plentychess", "quanticade", "qwen", "reckless", "rybka", "seer", "shredder", "sjeng", "smarthink", "stockfish", "stormphrax", "tarnished", "torch", "triumviratus", "turochamp", "velvet", "viridithas", "weiss", "zappa"];

// Archive categories: every finished game belongs to one, or is a cross fight when its two sides come from different categories.
export const ARCHIVE_TABS = [['all','All fights'],['melee','Melee Fights'],['players','Player Fights'],['grandmaster','GrandMaster Fights'],['engine','AI Engine Fights'],['cross','Cross Fights']];
export function archiveSide(state, side) {
  const base = String(side.rankedOf || side.id);
  const name = String(side.name || '').replace(/ \(Ranked\)$/, '');
  const known = state.players.find(player => player.id === base);
  if (side.melee || base.startsWith('melee-') || known?.melee) return 'melee';
  if (/magnus|dardha|rodrigo|cristobal|cristóbal/i.test(name)) return 'grandmaster';
  if (side.engine || known?.engine) return 'engine';
  return 'players';
}
export function archiveCategory(state, game) {
  const a = archiveSide(state, game.white), b = archiveSide(state, game.black);
  return a === b ? a : 'cross';
}

// How lopsided a decisive game was: chess pieces the winner lost (pawns count as one unit like any other).
export function matchDiff(game) {
  if (game.result !== '1-0' && game.result !== '0-1') return {label:'Draw', lost:0, winner:null};
  const winner = game.result === '1-0' ? 'w' : 'b';
  const lost = (game.moves || []).filter(move => move.captured && move.color !== winner).length;
  const label = lost <= 1 ? 'No-Diff' : lost <= 4 ? 'Low-Diff' : lost <= 8 ? 'Mid-Diff' : lost <= 12 ? 'High-Diff' : 'Extreme-Diff';
  return {label, lost, winner};
}

// ---- Scouting report: a long-form profile written from the character's style, Elo and every game on record. ----
const STYLE_VOICE = {
  Balanced:'does not lean on any one weapon; it reads the position and picks the plan that fits, which makes it hard to prepare against and easy to underestimate',
  Aggressive:'wants the initiative at all costs, pushing pawns at the king, trading calm for threats and trusting that pressure forces errors before its own king is tested',
  Defensive:'builds a fortress first and asks questions later, absorbing pressure, trading off attackers and waiting for an overextended opponent to hand over the game',
  Tactical:'lives for combinations: it keeps pieces active and loose positions open, hunting forks, pins and discovered attacks the moment they appear',
  Positional:'plays the long game, improving its worst piece, fixing pawn structure and squeezing space until the opponent runs out of useful moves',
  Counterattacker:'invites the first blow, then hits back where the opponent has left holes; it is happiest when the other side thinks it is winning',
  'Gambit specialist':'throws material away for time and open lines on purpose, accepting a worse count of pieces for a ferocious initiative',
  'Endgame specialist':'steers every game toward the final phase, where its king activity and technique grind out half-points others would give up',
  Unorthodox:'avoids book lines and standard ideas, producing odd structures and unfamiliar piece placements that drag opponents out of their preparation',
  'Blitz specialist':'plays fast and trusts instinct, prioritising momentum and clock pressure over perfect accuracy',
  'Classical specialist':'is at its best when it can think deeply: patient, precise and very rarely beaten by a single mistake',
  Adaptive:'adjusts to the opponent mid-game, switching between attack and control depending on what the position and the rival allow',
};
function band(n, low, mid, high) { return n >= 80 ? high : n >= 62 ? mid : low; }
export function scoutReport(state, player) {
  const ids = new Set([player.id, player.rankedOf, player.type === 'bot' ? player.id + '-ranked' : null].filter(Boolean));
  const games = state.games.filter(g => ids.has(g.white.id) || ids.has(g.black.id));
  const attrs = player.attrs || attributesForStyle(player.style);
  const style = player.style || 'Balanced';
  const stat = ratingStats(state, player, null, null);
  const elo = Math.round(stat.rating), tr = tier(elo);
  const out = [];
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const top = Object.entries(attrs).sort((a, b) => b[1] - a[1]);
  const strengths = top.slice(0, 3).map(([k, v]) => attributes[k].toLowerCase() + ' (' + Math.round(v) + ')');
  const weak = top.slice(-2).map(([k, v]) => attributes[k].toLowerCase() + ' (' + Math.round(v) + ')');
  out.push(['Playing identity',
    player.name + ' is a ' + style.toLowerCase() + ' ' + (player.engine ? (player.llm ? 'language-model' : 'engine') : 'player') + ' rated ' + elo + ' Elo (' + tr + ' tier, peak ' + Math.round(stat.peak) + '). It ' + (STYLE_VOICE[style] || STYLE_VOICE.Balanced) + '. '
    + 'Its profile is built on ' + strengths.join(', ') + '; the soft spots are ' + weak.join(' and ') + '. '
    + (elo >= 2400 ? 'At this level a single inaccuracy is usually fatal, so games are decided by who calculates deeper.' : elo >= 1800 ? 'It is strong enough to punish ordinary mistakes but still beatable by a well-prepared opponent.' : elo >= 1200 ? 'It plays recognisable chess and finds tactics, but leaves pieces loose often enough that games swing late.' : 'It is still learning the basics, so hanging pieces and missed threats decide most of its games.')]);
  if (!games.length) { out.push(['Match record', 'No completed games on record yet. This profile is built from style and rating alone; it will fill in with openings, habits and rivalries as matches are played.']); return out; }
  const rows = games.map(g => {
    const color = ids.has(g.white.id) ? 'w' : 'b';
    const s = color === 'w' ? g.result === '1-0' ? 1 : g.result === '0-1' ? 0 : .5 : g.result === '0-1' ? 1 : g.result === '1-0' ? 0 : .5;
    const own = (g.moves || []).filter(m => m.color === color), their = (g.moves || []).filter(m => m.color !== color);
    return {g, color, s, own, their, opp: color === 'w' ? g.black : g.white, plies: (g.moves || []).length};
  });
  const w = rows.filter(r => r.s === 1), l = rows.filter(r => r.s === 0), d = rows.filter(r => r.s === .5);
  const avgLen = Math.round(rows.reduce((t, r) => t + r.plies, 0) / rows.length / 2);
  const wins = (arr, f) => arr.filter(f).length;
  const mates = wins(w, r => /mate/i.test(r.g.reason)), time = wins(w, r => /time/i.test(r.g.reason)), resign = wins(w, r => /resign/i.test(r.g.reason));
  const lostMate = wins(l, r => /mate/i.test(r.g.reason)), lostTime = wins(l, r => /time/i.test(r.g.reason));
  let streak = 0, best = 0, cur = 0;
  for (const r of rows) { cur = r.s === 1 ? cur + 1 : 0; best = Math.max(best, cur); }
  streak = cur;
  out.push(['Record and results',
    'Across ' + rows.length + ' recorded game' + (rows.length === 1 ? '' : 's') + (rows.length < 5 ? ' (a small sample, so treat this as early impressions)' : '') + ' it has ' + w.length + ' wins, ' + l.length + ' losses and ' + d.length + ' draws (' + pct(w.length, rows.length) + '% wins, ' + pct(d.length, rows.length) + '% draws). '
    + (w.length ? mates + ' of its wins ended in checkmate' + (time ? ', ' + time + ' on the clock' : '') + (resign ? ', ' + resign + ' by resignation' : '') + '. ' : '')
    + (l.length ? 'Its losses came ' + lostMate + ' by checkmate' + (lostTime ? ' and ' + lostTime + ' on time' : '') + '. ' : 'It has not lost a recorded game. ')
    + 'Games last ' + avgLen + ' moves on average. Longest winning run: ' + best + (streak ? '; currently on a ' + streak + '-game streak.' : '.')]);
  const asW = rows.filter(r => r.color === 'w'), asB = rows.filter(r => r.color === 'b');
  const sc = a => a.reduce((t, r) => t + r.s, 0), wr = a => pct(sc(a), a.length);
  out.push(['With each colour',
    'As White it scores ' + wr(asW) + '% over ' + asW.length + ' games; as Black ' + wr(asB) + '% over ' + asB.length + '. '
    + (asW.length > 2 && asB.length > 2 ? (Math.abs(wr(asW) - wr(asB)) < 8 ? 'The gap is small: it is comfortable defending or attacking.' : wr(asW) > wr(asB) ? 'It converts the first-move advantage well but is less sure when it has to equalise.' : 'It is unusually dangerous with Black, happier reacting than leading.') : 'Too few games to say which side it prefers.')]);
  // Habits from the moves themselves.
  const caps = rows.reduce((t, r) => t + r.own.filter(m => m.captured).length, 0), lost = rows.reduce((t, r) => t + r.their.filter(m => m.captured).length, 0);
  const total = rows.reduce((t, r) => t + r.own.length, 0) || 1;
  const castled = rows.filter(r => r.own.some(m => /^O-O/.test(m.san))).length;
  const early = rows.filter(r => r.own.slice(0, 8).some(m => /^Q/.test(m.san))).length;
  const checks = rows.reduce((t, r) => t + r.own.filter(m => /[+#]/.test(m.san)).length, 0);
  const promos = rows.reduce((t, r) => t + r.own.filter(m => m.promotion).length, 0);
  const pawnMoves = rows.reduce((t, r) => t + r.own.filter(m => /^[a-h]/.test(m.san)).length, 0);
  const ownDiffs = w.map(r => r.their.filter(m => m.captured).length);
  const avgLossInWins = ownDiffs.length ? (ownDiffs.reduce((a, b) => a + b, 0) / ownDiffs.length).toFixed(1) : null;
  out.push(['How it actually plays',
    'It captures on ' + pct(caps, total) + '% of its moves and gives checks on ' + pct(checks, total) + '%; ' + pct(pawnMoves, total) + '% of its moves are pawn moves. '
    + (pct(caps, total) > 24 ? 'That is a trade-happy, tactical rhythm: it likes to simplify by force. ' : pct(caps, total) < 14 ? 'That is a slow, manoeuvring rhythm: tension is kept on the board for a long time. ' : 'That is a middle-of-the-road rhythm of trades and build-up. ')
    + (pct(checks, total) > 9 ? 'It checks a lot, a mark of a king-hunter. ' : '')
    + 'It castles in ' + pct(castled, rows.length) + '% of games' + (rows.length >= 3 && pct(castled, rows.length) < 50 ? ', so its king is often left in the centre' : '') + ', and brings the queen out in the first eight moves in ' + pct(early, rows.length) + '%. '
    + (promos ? 'It has promoted ' + promos + ' pawn' + (promos === 1 ? '' : 's') + ', so it knows how to push endgames home. ' : '')
    + (avgLossInWins !== null ? 'In its wins it loses ' + avgLossInWins + ' pieces on average (' + (avgLossInWins < 2 ? 'clean, one-sided victories' : avgLossInWins < 5 ? 'a normal amount of trading' : 'bloody wins where it survives by a thread') + '). ' : '')
    + 'Pieces taken per game: ' + (caps / rows.length).toFixed(1) + ' won, ' + (lost / rows.length).toFixed(1) + ' lost.']);
  // Openings by first move choices.
  const first = (arr, color) => { const m = new Map(); for (const r of arr.filter(x => x.color === color)) { const k = r.own.slice(0, color === 'w' ? 2 : 2).map(x => x.san).join(' '); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]).slice(0, 3); };
  const ow = first(rows, 'w'), ob = first(rows, 'b');
  const fmtOpen = list => list.map(([k, n]) => k + ' (' + n + '×)').join(', ');
  out.push(['Opening habits',
    (ow.length ? 'With White it most often starts ' + fmtOpen(ow) + '. ' : '') + (ob.length ? 'With Black its favourite first moves are ' + fmtOpen(ob) + '. ' : '')
    + (asW.length >= 4 && ow[0][1] / asW.length > .6 ? 'It is predictable as White: opponents can prepare for it. ' : asW.length >= 4 && ow.length > 2 ? 'It varies its opening as White, so it is hard to prepare against. ' : '')
    + 'Opening knowledge rating: ' + Math.round(attrs.opening) + ' – ' + band(attrs.opening, 'it leaves book early and improvises', 'it knows the main lines', 'it plays deep theory') + '.']);
  // Opponents.
  const byOpp = new Map();
  for (const r of rows) { const k = r.opp.name; const e = byOpp.get(k) || {n: 0, s: 0}; e.n++; e.s += r.s; byOpp.set(k, e); }
  const opps = [...byOpp].filter(([, e]) => e.n >= 2);
  const nemesis = opps.slice().sort((a, b) => a[1].s / a[1].n - b[1].s / b[1].n || b[1].n - a[1].n)[0];
  const victim = opps.slice().sort((a, b) => b[1].s / b[1].n - a[1].s / a[1].n || b[1].n - a[1].n)[0];
  const upset = w.map(r => ({r, d: (r.opp.start || 1200) - (player.start || 1200)})).sort((a, b) => b.d - a.d)[0];
  out.push(['Rivals and upsets',
    (nemesis && nemesis[1].s / nemesis[1].n < .5 ? 'Its toughest opponent is ' + nemesis[0] + ': ' + nemesis[1].s + ' points from ' + nemesis[1].n + ' games. ' : 'No opponent has clearly got its number. ')
    + (victim && victim[0] !== nemesis?.[0] && victim[1].s / victim[1].n > .5 ? 'It has the best record against ' + victim[0] + ' (' + victim[1].s + '/' + victim[1].n + '). ' : '')
    + (upset && upset.d > 100 ? 'Its biggest upset was beating ' + upset.r.opp.name + ', who started ' + Math.round(upset.d) + ' Elo higher. ' : '')
    + 'It has met ' + byOpp.size + ' different opponents.']);
  // Form.
  const recent = rows.slice(-10), rs = sc(recent) / recent.length;
  const older = rows.slice(-20, -10);
  const trend = older.length >= 5 ? (sc(recent) / recent.length - sc(older) / older.length) : 0;
  const swing = stat.progress.length > 4 ? stat.progress.at(-1) - stat.progress[Math.max(0, stat.progress.length - 11)] : 0;
  out.push(['Current form',
    'Over its last ' + recent.length + ' games it scored ' + Math.round(rs * 100) + '%. '
    + (recent.length < 4 ? 'Too few games to call a trend yet. ' : trend > .15 ? 'That is a clear step up from its previous run, so it is trending upward. ' : trend < -.15 ? 'That is a clear drop from its previous run, so it is in a slump. ' : older.length < 5 ? '' : 'That is in line with its earlier form. ')
    + (swing ? 'Its rating has moved ' + (swing > 0 ? '+' : '') + Math.round(swing) + ' over those games. ' : '')
    + 'Consistency ' + Math.round(attrs.consistency) + ' – ' + band(attrs.consistency, 'results are volatile; it can beat anyone or lose to anyone', 'it rarely has a bad day', 'it almost never beats itself') + '.']);
  return out;
}
