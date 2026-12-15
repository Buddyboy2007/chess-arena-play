const SITE_FEED='https://buddyboy2007.github.io/chess-arena-play/data/live-matches.json';
import {Chess, appendMove, claimable, newGame, presets} from './core.js';
import {chooseMove, evaluate, gradeMove} from './engine.js';

const schedules = [
  {ids:['lancero-ranked','evil-jordan-ranked'],opening:['e4','e5','Nf3','Nc6','Bc4']},
  {ids:['mark-ranked','hunter-ranked'],opening:['d4','d5','c4','e6']},
  {ids:['daniel-ranked','jordan-ranked'],opening:['e4','c5','Nf3','d6','d4','cxd4']},
];

export function createWatchRoom(getPlayer, onChange) {
  const matches=schedules.map((setup,index)=>({setup,index,round:0}));
  let worker;
  let serial=0;

  function startMatch(match) {
    let [white,black]=match.setup.ids.map(getPlayer);
    if (!white || !black) return false;
    if (match.round%2) [white,black]=[black,white];
    match.round++;
    match.game=newGame(white,black,{control:(()=>{try{const c=localStorage.getItem('chess-arena-control');return c&&presets[c]?c:'unlimited';}catch{return 'unlimited';}})(),rated:false});
    match.board=new Chess();
    match.finished=0;
    for (const san of match.setup.opening) {
      appendMove(match.game,match.board,san,null,0);
      match.game.moves.at(-1).eval=evaluate(match.board);
    }
    return true;
  }
  const thinkMs=()=>Math.round(5000+Math.random()*5000);
  function receive({token,move}) {
    const match=matches.find(entry=>entry.pending?.token===token);
    if (!match) return;
    if (!move) {match.pending=null;return;}
    if (match.held && !match.game?.result) {
      // The followed match thinks for 1–10 s per move, so it never races or freezes.
      const think=thinkMs(), game=match.game;
      match.pending.started=Date.now()+think;
      setTimeout(()=>{
        if (match.pending?.token!==token || match.game!==game) return;
        match.pending=null;
        play(match,move,think);
        if (!match.game.result) step(match);
      },think);
      return;
    }
    match.pending=null;
    play(match,move,0);
  }
  function play(match,move,think) {
    try {
      const before=match.board.fen();
      let result=appendMove(match.game,match.board,move,null,think);
      match.game.moves.at(-1).eval=evaluate(match.board);
      try {match.game.moves.at(-1).grade=gradeMove(before,match.game.moves.at(-1));} catch {}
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
      worker=new Worker('./worker.js?v=grade-1',{type:'module'});
      worker.onmessage=({data})=>receive(data);
      worker.onerror=()=>{worker?.terminate();worker=null;matches.forEach(entry=>{entry.pending=null;});};
    } catch {worker=null;}
    return worker;
  }
  // Plays one move of a slot's own exhibition game; finished games restart after a short pause.
  function step(match) {
    if (match.pending && Date.now()-match.pending.started<5000) return;
    if (match.pending) {match.pending=null;}
    if (match.finished && Date.now()-match.finished<6000) return;
    if (!match.game || match.finished) {
      if (startMatch(match)) onChange();
      return;
    }
    const {board,game}=match;
    const token=++serial;
    const request={token,fen:board.fen(),player:board.turn()==='w'?game.white:game.black,ply:game.moves.length,time:null};
    match.pending={token,started:Date.now()};
    const computer=engine();
    if (computer) computer.postMessage(request);
    else setTimeout(()=>{
      try {receive({token,move:chooseMove(request.fen,request.player,request.ply)});}
      catch {receive({token,move:null});}
    },0);
  }
  let remote=false;
  let loadedAt=0;
  let lag=null;
  const playhead=()=>Date.now()-lag;
  function reveal(match,move) {
    const before=match.board.fen();
    appendMove(match.game,match.board,{from:move.from,to:move.to,promotion:move.promotion},null,0);
    const last=match.game.moves.at(-1);
    try {last.eval=evaluate(match.board);} catch {}
    if (move.grade) last.grade=move.grade;
  }
  function advance(match) {
    const saved=match.saved;
    if (!saved || !match.game) return false;
    let changed=false;
    while (match.game.moves.length<saved.moves.length && (saved.moves[match.game.moves.length].at??0)<=playhead()) {
      const n=match.game.moves.length;
      // Grades are computed by the runner; searching here would freeze the page for ~100 ms a move.
      reveal(match,saved.moves[n]);
      changed=true;
      match.moved=Date.now();
    }
    if (saved.result && !match.game.result && match.game.moves.length===saved.moves.length) {
      [match.game.result,match.game.reason]=[saved.result,saved.reason];
      match.finished=Date.now();
      changed=true;
    }
    return changed;
  }
  function applyRemote(data) {
    if (lag===null) lag=Date.now()-(data.from||Date.parse(data.updated)-270000);
    data.matches.forEach((saved,i)=>{
      const white=getPlayer(saved.white), black=getPlayer(saved.black);
      if (!white || !black) return;
      const current=matches[i];
      if (current.held || (current.local && current.consumed===data.updated)) return;
      const same=current.game && current.game.white.id===saved.white && current.game.black.id===saved.black
        && current.game.moves.length<=saved.moves.length
        && current.game.moves.every((m,n)=>m.from===saved.moves[n].from && m.to===saved.moves[n].to);
      if (same) current.saved=saved;
      else {
        const game=newGame(white,black,{control:(()=>{try{const c=localStorage.getItem('chess-arena-control');return c&&presets[c]?c:'unlimited';}catch{return 'unlimited';}})(),rated:false});
        matches[i]={...current,game,board:new Chess(),saved,finished:0,local:false,pending:null};
      }
      if (!matches[i].moved) matches[i].moved=Date.now();
      advance(matches[i]);
    });
    matches.records=data.records||{};
    matches.ratings=data.ratings||{};
    matches.updated=data.updated;
    remote=true;
  }
  async function refresh() {
    loadedAt=Date.now();
    try {
      // Off the website (desktop app, local copy) read the website's live file so every copy shows the same arena.
      const stamp='?t='+Math.floor(Date.now()/30000), onSite=location.hostname.endsWith('github.io');
      let response=null;
      if (!onSite) try {response=await fetch(SITE_FEED+stamp,{cache:'no-store'});} catch {response=null;}
      if (!response?.ok) response=await fetch('./data/live-matches.json'+stamp,{cache:'no-store'});
      if (!response.ok) return;
      applyRemote(await response.json());
      onChange();
    } catch {
      // Without the shared file the browser falls back to its local exhibition games.
    }
  }
  matches.forEach(startMatch);
  refresh();
  return {matches,
  // Take a slot over from the shared recording so the followed game keeps moving on its own.
  hold:slot=>{
    matches.forEach(match=>{match.held=false;});
    const match=matches[+slot];
    if (!match||!match.game) return;
    match.held=true;
    if (match.saved && !match.local) {match.local=true;match.consumed=matches.updated;match.saved=null;match.finished=match.game.result?match.finished:0;}
    if (!match.game.result) step(match);
  },
  release:()=>matches.forEach(match=>{match.held=false;}),
  tick:()=>{
    if (remote && Date.now()-loadedAt>30000) refresh();
    let changed=false;
    for (const match of matches) {
      if (match.saved && !match.local) {
        if (advance(match)) changed=true;
        // The shared recording ran out (the runner is behind): carry on locally instead of freezing.
        if (match.game && !match.game.result && match.game.moves.length>=match.saved.moves.length && !match.saved.result && Date.now()-(match.moved||0)>12000) {
          match.local=true; match.consumed=matches.updated; match.saved=null; match.finished=0;
        }
        // When the shared run has ended, this slot carries on with its own game until new data arrives.
        if (match.finished && Date.now()-match.finished>8000) {
          match.local=true; match.consumed=matches.updated; match.saved=null; match.finished=0; match.game=null;
        }
      }
      if (!match.saved) step(match);
    }
    if (changed) onChange();
  }};
}
