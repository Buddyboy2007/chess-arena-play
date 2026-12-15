import {Chess} from './core.js?v=elo-13';
// Plain-language read of what each side is doing: setup, advancement, defence, goal, idea and way (style).
const value={p:1,n:3,b:3,r:5,q:9,k:0};
const names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const files='abcdefgh';
function pieces(board){
  const out=[];
  board.board().forEach((row,r)=>row.forEach((piece,f)=>{if (piece) out.push({...piece,file:f,rank:7-r});}));
  return out;
}
function sideRead(game,ply,color){
  const fen=ply?game.moves[ply-1].fen:game.fen;
  const board=new Chess(fen);
  const enemy=color==='w'?'b':'w';
  const all=pieces(board);
  const mine=all.filter(p=>p.color===color), theirs=all.filter(p=>p.color===enemy);
  const forward=piece=>color==='w'?piece.rank:7-piece.rank;
  const home=color==='w'?0:7;
  const sq=p=>files[p.file]+(p.rank+1);
  const history=game.moves.slice(0,ply).filter((_,i)=>(i%2===0)===(color==='w'));
  const castled=history.find(m=>/^O-O/.test(m.san));
  // Setup
  const minors=mine.filter(p=>p.type==='n'||p.type==='b');
  const developed=minors.filter(p=>p.rank!==home).length;
  const king=mine.find(p=>p.type==='k');
  const setup=(castled?(castled.san==='O-O'?'Castled kingside':'Castled queenside'):'King still in the centre')+' · '+developed+'/'+minors.length+' minor pieces developed'+
    (mine.some(p=>p.type==='r'&&p.file>=3&&p.file<=4&&forward(p)>0&&!all.some(o=>o.type==='p'&&o.file===p.file))?' · rook on an open file':'');
  // Advancement
  const recent=history.slice(-6);
  const wing=file=>file<=2?'queenside':file>=5?'kingside':'centre';
  const pawnPushes={};
  recent.filter(m=>m.san&&/^[a-h]/.test(m.san)).forEach(m=>{const k=wing(files.indexOf(m.san[0]));pawnPushes[k]=(pawnPushes[k]||0)+1;});
  const topWing=Object.entries(pawnPushes).sort((x,y)=>y[1]-x[1])[0];
  const deep=mine.filter(p=>p.type!=='p'&&p.type!=='k'&&forward(p)>=4).sort((x,y)=>forward(y)-forward(x))[0];
  const advance=(topWing?'Pushing pawns on the '+topWing[0]:'Holding the pawn structure')+(deep?' · '+names[deep.type]+' advanced to '+sq(deep):'');
  // Defence
  const attackedBy=(square,by)=>board.isAttacked(square,by);
  const loose=mine.filter(p=>p.type!=='k'&&attackedBy(sq(p),enemy)&&!attackedBy(sq(p),color)&&true);
  const shield=king?mine.filter(p=>p.type==='p'&&Math.abs(p.file-king.file)<=1&&forward(p)>forward(king)&&forward(p)-forward(king)<=2).length:0;
  const defence=(board.turn()===color&&board.isCheck()?'King is in check · ':'')+(loose.length?'Defending '+loose.length+' loose piece'+(loose.length>1?'s':'')+' ('+loose.slice(0,2).map(p=>names[p.type]+' '+sq(p)).join(', ')+')':'Nothing hanging')+' · '+shield+' pawn'+(shield===1?'':'s')+' shield the king';
  // Goal
  const targets=theirs.filter(p=>p.type!=='k'&&attackedBy(sq(p),color)).sort((x,y)=>value[y.type]-value[x.type]);
  const ek=theirs.find(p=>p.type==='k');
  const nearK=ek?mine.filter(p=>p.type!=='k'&&p.type!=='p'&&Math.max(Math.abs(p.file-ek.file),Math.abs(p.rank-ek.rank))<=3).length:0;
  const goal=targets.length?'Targeting the '+names[targets[0].type]+' on '+sq(targets[0])+(targets.length>1?' and '+(targets.length-1)+' more':''):nearK>=3?'Building an attack on the enemy king':'Winning space and improving piece activity';
  // Idea
  const diff=mine.reduce((s,p)=>s+value[p.type],0)-theirs.reduce((s,p)=>s+value[p.type],0);
  const last=history.at(-1);
  const what=!last?'Waiting to begin':/x/.test(last.san)?'Capturing ('+last.san+')':/\+|#/.test(last.san)?'Forcing play with a check ('+last.san+')':/^O-O/.test(last.san)?'Tucking the king away':/^[a-h]/.test(last.san)?'Gaining space ('+last.san+')':'Improving the '+(names[(last.piece||'').toLowerCase()]||'piece')+' ('+last.san+')';
  const idea=what+' · '+(diff>=2?'ahead by '+diff+', so trade down':diff<=-2?'down '+Math.abs(diff)+', so seeking complications':'material level, play for position');
  return {Setup:setup,Advancement:advance,Defence:defence,Goal:goal,Idea:idea};
}
export function sideIntents(game,ply){
  return {w:sideRead(game,ply,'w'),b:sideRead(game,ply,'b')};
}
