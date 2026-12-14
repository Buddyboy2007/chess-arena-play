import { chooseMove } from './engine.js';

self.onmessage = ({data}) => {
  const {token,fen,player,ply,time} = data;
  try {
    self.postMessage({token,move:chooseMove(fen,player,ply,time)});
  } catch (error) {
    self.postMessage({token,error:error.message});
  }
};
