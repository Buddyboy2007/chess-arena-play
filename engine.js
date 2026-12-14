import { Chess, defaultAttributes } from './core.js';

const material = {p:100,n:318,b:335,r:510,q:935,k:0};
const center = (file,rank) => 7-Math.abs(file-3.5)-Math.abs(rank-3.5);
const sign = color => color === 'w' ? 1 : -1;
export function evaluate(board, config = defaultAttributes) {
  let score = 0;
  const pieces = board.board().flat().filter(Boolean);
  const endgame = pieces.reduce((sum,piece) => sum+material[piece.type],0) < 3300;
  const pawnFiles = {w:Array(8).fill(0),b:Array(8).fill(0)};
  const bishops = {w:0,b:0};
  for (const piece of pieces) {
    if (piece.type === 'p') pawnFiles[piece.color][piece.square.charCodeAt(0)-97]++;
    if (piece.type === 'b') bishops[piece.color]++;
  }
  for (const {type,color,square} of pieces) {
    const file = square.charCodeAt(0)-97;
    const rank = Number(square[1])-1;
    const advance = color === 'w' ? rank : 7-rank;
    const control = center(file,rank);
    const positional = 0.55+config.positional/100;
    let bonus = 0;
    switch (type) {
      case 'p':
        bonus = 6*advance + control*3*positional;
        if (pawnFiles[color][file] > 1) bonus -= 13*positional;
        if (!pawnFiles[color][file-1] && !pawnFiles[color][file+1]) bonus -= 10*positional;
        if (endgame) bonus += advance*advance*(.8+config.endgame/100);
        break;
      case 'n': bonus = control*10*positional; break;
      case 'b': bonus = control*5*positional+(bishops[color]>1 ? 14 : 0); break;
      case 'r': bonus = advance === 6 ? 20 : 0; break;
      case 'q': bonus = control*2 + (advance < 2 || pieces.length < 28 ? 0 : -14); break;
      case 'k':
        bonus = endgame ? control*(5+config.endgame/16) : -control*(7+config.defense/15);
        if (!endgame && advance === 0 && [2,6].includes(file)) bonus += config.defense*.28;
        break;
    }
    score += sign(color)*(material[type]+bonus);
  }
  return score;
}
function order(move) {
  const attack = move.captured ? material[move.captured]*12-material[move.piece] : 0;
  return attack + (move.promotion ? material[move.promotion]*12 : 0)
    + (/[+#]/.test(move.san) ? 140 : 0) + center(move.to.charCodeAt(0)-97,Number(move.to[1])-1);
}
function search(board, depth, alpha, beta, cfg, budget) {
  if (performance.now() >= budget.deadline) { budget.expired = true; return 0; }
  if (depth === 0) return evaluate(board,cfg)*sign(board.turn());
  const moves = board.moves({verbose:true}).sort((a,b) => order(b)-order(a));
  if (!moves.length) return board.isCheck() ? -100000-depth : 0;
  if (board.isInsufficientMaterial() || board.isThreefoldRepetition()) return 0;
  let best = -Infinity;
  for (const move of moves) {
    board.move(move);
    const value = -search(board,depth-1,-beta,-alpha,cfg,budget);
    board.undo();
    if (budget.expired) return 0;
    best = Math.max(best,value);
    alpha = Math.max(alpha,value);
    if (alpha >= beta) break;
  }
  return best;
}
export function chooseMove(fen, player, elapsedPly = 0, timeLeft = null) {
  const board = new Chess(fen);
  const config = {...defaultAttributes,...player.attrs};
  const style = {Aggressive:[16,0,0],Defensive:[0,20,0],Tactical:[9,0,16],Positional:[0,9,0],
    Counterattacker:[8,10,8],'Gambit specialist':[18,0,6],'Endgame specialist':[0,13,0],
    Unorthodox:[5,0,3],'Blitz specialist':[10,0,8],'Classical specialist':[0,12,6],
    Adaptive:[8,8,8]}[player.style] || [0,0,0];
  const legal = board.moves({verbose:true}).sort((a,b) => order(b)-order(a));
  if (!legal.length) return null;
  const starting = player.start ?? 1200;
  const strength = Math.max(0,Math.min(1,(starting-400)/1850));
  const prefer = (move) => {
    let bonus = 0;
    const forward = sign(move.color)*(Number(move.to[1])-Number(move.from[1]));
    if (move.captured || move.san.includes('+')) bonus += (config.aggression+style[0]-55)*.26;
    if (move.captured) bonus += (config.tactics+style[2]-55)*.18;
    if (move.san.startsWith('O-O')) bonus += (config.defense+style[1])*.28;
    if (elapsedPly < 18 && (move.piece === 'n' || move.piece === 'b') && forward > 0)
      bonus += config.opening*.25;
    if (elapsedPly < 18 && move.piece === 'p' && /^[de]/.test(move.to)) bonus += config.opening*.25;
    if (config.adaptability > 55 && board.isCheck()) bonus += (move.captured ? 1 : 0)*(config.adaptability-55)*.22;
    return bonus;
  };
  const timeLimit = Math.min(520, Math.max(45, timeLeft === null ? 110+config.time*3 :
    Math.min(100+config.time*3, timeLeft*(.025+config.time*.0003))));
  const deadline = performance.now()+timeLimit;
  const rated = legal.map(move => {
    const preference = prefer(move);
    board.move(move);
    const staticScore = (move.san.endsWith('#') ? 100000 : evaluate(board,config)*sign(move.color));
    board.undo();
    return {move,score:staticScore,preference};
  });
  const maxDepth = strength > .73 && config.calculation >= 60 ? 3 : 2;
  if (strength > .13) {
    for (let depth = 2; depth <= maxDepth; depth++) {
      const budget = {deadline,expired:false};
      const attempt = [];
      for (const entry of rated) {
        board.move(entry.move);
        const value = -search(board,depth-1,-Infinity,Infinity,config,budget);
        board.undo();
        if (budget.expired) break;
        attempt.push(value);
      }
      if (attempt.length !== rated.length) break;
      rated.forEach((entry,index) => { entry.score = attempt[index]; });
    }
  }
  const variation = 10+(1-strength)*110 + config.creativity*.6+config.risk*.26-config.consistency*.45;
  rated.forEach(entry => {
    entry.rank = entry.score+entry.preference+Math.random()*Math.max(0,variation);
  });
  rated.sort((a,b) => b.rank-a.rank);
  const slipChance = (.39*(1-strength))*(1-config.consistency/125);
  const choice = rated[0].score >= 90000 || Math.random() >= slipChance
    ? rated[0] : rated[Math.min(rated.length-1,Math.floor(1+Math.random()*5))];
  const {from,to,promotion} = choice.move;
  return {from,to,promotion,san:choice.move.san};
}

export const gradeLabels = {
  brilliant:['Brilliant','!!','Sound piece sacrifice with a concrete tactical point.'],
  great:['Great','!','Found the strongest move when the alternatives were much worse.'],
  best:['Best','★','Among the strongest moves found by the Arena engine.'],
  good:['Good','✓','Kept most of the position’s value.'],
  inaccuracy:['Inaccuracy','?!','Missed a modest improvement.'],
  mistake:['Mistake','?','Gave the opponent a significant advantage.'],
  blunder:['Blunder','??','Lost substantial material, a winning chance, or allowed mate.'],
};

function fastPosition(board, color) {
  return evaluate(board)*sign(color);
}
function assessMove(board, move) {
  board.move(move);
  const perspective = move.color;
  const prior = fastPosition(board,perspective);
  if (move.san.endsWith('#')) {
    board.undo();
    return {move,score:10000,prior};
  }
  const replies=board.moves({verbose:true});
  if (!replies.length || board.isInsufficientMaterial()) {
    board.undo();
    return {move,score:0,prior};
  }
  let score=Infinity, sacrifice=false;
  for (const reply of replies) {
    board.move(reply);
    const outcome=reply.san.endsWith('#')?-10000:fastPosition(board,perspective);
    if (outcome<score) {
      score=outcome;
      sacrifice=reply.to===move.to && reply.captured && material[reply.captured] >= 300 &&
        (!move.captured || material[reply.captured]-material[move.captured]>=200);
    }
    board.undo();
  }
  if (sacrifice && score<prior-130 && (/[+#]/.test(move.san) || move.captured)) {
    // Confirm a tactical recovery with the opponent's strongest reply.
    const orderOfReplies=replies.sort((a,b)=>order(b)-order(a));
    score=Infinity;
    for (const reply of orderOfReplies.slice(0,8)) {
      board.move(reply);
      const answers=board.moves({verbose:true});
      let recovery=answers.length?-Infinity:board.isCheck()?-10000:0;
      for (const answer of answers) {
        board.move(answer);
        recovery=Math.max(recovery,answer.san.endsWith('#')?10000:fastPosition(board,perspective));
        board.undo();
      }
      score=Math.min(score,recovery);
      board.undo();
    }
  }
  board.undo();
  return {move,score,prior,sacrifice};
}
export function gradeMove(fen, played) {
  const board=new Chess(fen);
  const candidates=board.moves({verbose:true});
  const chosen=candidates.find(move=>move.from===played.from && move.to===played.to && move.promotion===played.promotion);
  if (!chosen) return null;
  if (candidates.length===1) return 'best';
  const ranked=candidates.map(move=>assessMove(board,move)).sort((a,b)=>b.score-a.score);
  const actual=ranked.find(entry=>entry.move===chosen);
  const best=ranked[0].score;
  const loss=best-actual.score;
  if (loss<=20) {
    if (actual.sacrifice && actual.score>=-45 && best<450 && actual.prior-actual.score<170) return 'brilliant';
    if (best-ranked[1].score>=100 || chosen.san.endsWith('#')) return 'great';
    return 'best';
  }
  if (loss<=65) return 'good';
  if (loss<=120) return 'inaccuracy';
  if (loss<=205) return 'mistake';
  return 'blunder';
}
