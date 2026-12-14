import {Chess, appendMove, claimable, newGame} from './core.js';
import {chooseMove, evaluate} from './engine.js';

const schedules = [
  {ids:['lancero','evil-jordan'],opening:['e4','e5','Nf3','Nc6','Bc4']},
  {ids:['mark','hunter'],opening:['d4','d5','c4','e6']},
  {ids:['daniel','jordan'],opening:['e4','c5','Nf3','d6','d4','cxd4']},
];

export function createWatchRoom(getPlayer, onChange) {
  const matches=schedules.map((setup,index)=>({setup,index,round:0}));
  let worker;
  let next=0;
  let pending=null;
  let serial=0;

  function startMatch(match) {
    let [white,black]=match.setup.ids.map(getPlayer);
    if (!white || !black) return false;
    if (match.round%2) [white,black]=[black,white];
    match.round++;
    match.game=newGame(white,black,{control:'unlimited',rated:false});
    match.board=new Chess();
    match.finished=0;
    for (const san of match.setup.opening) {
      appendMove(match.game,match.board,san,null,0);
      match.game.moves.at(-1).eval=evaluate(match.board);
    }
    return true;
  }
  function receive({token,move}) {
    if (pending?.token!==token) return;
    const match=pending.match;
    pending=null;
    if (!move) return;
    try {
      let result=appendMove(match.game,match.board,move,null,0);
      match.game.moves.at(-1).eval=evaluate(match.board);
      if (!result && claimable(match.board)) result=['1/2-1/2','Draw claimed'];
      if (!result && match.game.moves.length>=180) result=['1/2-1/2','Exhibition move limit'];
      if (result) {
        [match.game.result,match.game.reason]=result;
        match.finished=Date.now();
      }
      onChange();
    } catch {
      // A rejected move leaves the position intact for the next turn.
    }
  }
  function engine() {
    if (worker || globalThis.ARENA_PORTABLE) return worker;
    try {
      worker=new Worker('./worker.js',{type:'module'});
      worker.onmessage=({data})=>receive(data);
      worker.onerror=()=>{worker?.terminate();worker=null;pending=null;};
    } catch {worker=null;}
    return worker;
  }
  function tick() {
    if (pending && Date.now()-pending.started<5000) return;
    if (pending) {worker?.terminate(); worker=null; pending=null;}
    const match=matches[next];
    next=(next+1)%matches.length;
    if (match.finished && Date.now()-match.finished<5500) return;
    if (!match.game || match.finished) {
      if (startMatch(match)) onChange();
      return;
    }
    const {board,game}=match;
    const token=++serial;
    const request={token,fen:board.fen(),player:board.turn()==='w'?game.white:game.black,ply:game.moves.length,time:null};
    pending={token,match,started:Date.now()};
    const computer=engine();
    if (computer) computer.postMessage(request);
    else setTimeout(()=>{
      try {receive({token,move:chooseMove(request.fen,request.player,request.ply)});}
      catch {receive({token,move:null});}
    },0);
  }
  matches.forEach(startMatch);
  return {matches,tick};
}
