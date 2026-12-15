import { chooseMove, gradeMove } from './engine.js';

self.onmessage = ({data}) => {
  if (data.grade) {
    let value=null;
    try {value=gradeMove(data.fen,data.move);} catch {}
    self.postMessage({gradeId:data.id,value});
    return;
  }
  const {token,fen,player,ply,time} = data;
  try {
    self.postMessage({token,move:chooseMove(fen,player,ply,time)});
  } catch (error) {
    self.postMessage({token,error:error.message});
  }
};
