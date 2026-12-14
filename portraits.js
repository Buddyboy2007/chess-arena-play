// Coordinates refer to the supplied images at their original resolution.
const sheets = {
  'group.png':[141,180], 'selection.png':[330,110], 'portraits.png':[537,180], 'cards.png':[1425,812],
};
const tiles = [
  ['group.png',0,38,141],
  ...[4,40,77,114,150,186,222,257,294].map(x=>['selection.png',x,38,29]),
  ...[2,46,92,136,182,226,270,314,359,403,451,492].map(x=>['portraits.png',x,3,39]),
  ...[3,47,92,137,181,226,271,315,361,405,452,494].map(x=>['portraits.png',x,48,39]),
  ...[30,158,285,412,537,665,793,918,1046,1173,1297].map(x=>['cards.png',x,20,69]),
];
export const portraitCount = tiles.length;
export function portraitInfo(index) {
  if (!Number.isInteger(index) || !tiles[index]) return null;
  const [name,x,y,size] = tiles[index];
  const [width,height] = sheets[name];
  return {path:'roster/'+name,sizing:(100*width/size)+'% '+(100*height/size)+'%',
    position:(width===size?0:100*x/(width-size))+'% '+(height===size?0:100*y/(height-size))+'%'};
}
