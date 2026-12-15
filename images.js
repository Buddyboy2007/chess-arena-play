// Local picture database: profile pictures live in IndexedDB (not in the saved game state), so saving stays fast
// and every picture shows up everywhere. State only holds a short "img:<key>" reference.
const DB='chessbrawl-images', STORE='images';
const dataURLs=new Map(), blobURLs=new Map();
let db=null;

function open() {
  return new Promise(resolve=>{
    try {
      const req=indexedDB.open(DB,1);
      req.onupgradeneeded=()=>req.result.createObjectStore(STORE);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>resolve(null);
    } catch {resolve(null);}
  });
}
function remember(key,dataURL) {
  dataURLs.set(key,dataURL);
  try {
    const bytes=atob(dataURL.split(',')[1]), array=new Uint8Array(bytes.length);
    for (let i=0;i<bytes.length;i++) array[i]=bytes.charCodeAt(i);
    blobURLs.set(key,URL.createObjectURL(new Blob([array],{type:dataURL.slice(5,dataURL.indexOf(';'))})));
  } catch {blobURLs.set(key,dataURL);}
}
function hash(text) {
  let a=2166136261,b=5381;
  for (let i=0;i<text.length;i++) {a=Math.imul(a^text.charCodeAt(i),16777619);b=(b*33)^text.charCodeAt(i);}
  return (a>>>0).toString(36)+(b>>>0).toString(36)+text.length.toString(36);
}
const valid=text=>/^data:image\/(?:png|webp|jpeg);base64,[a-z0-9+/=]+$/i.test(text||'');

db=await open();
if (db) await new Promise(resolve=>{
  const request=db.transaction(STORE).objectStore(STORE).openCursor();
  request.onsuccess=()=>{const cursor=request.result;if (cursor) {remember(cursor.key,cursor.value);cursor.continue();} else resolve();};
  request.onerror=()=>resolve();
});

// Desktop app: pictures are also files in its save folder, which survive anything the browser storage does not.
const disk=globalThis.chessbrawlDisk;
const diskName=key=>'img-'+key.slice(4);
if (disk) {
  const files=disk.all('img-');
  for (const [name,value] of Object.entries(files)) if (valid(value)) {
    const key='img:'+name.slice(4);
    if (!dataURLs.has(key)) {remember(key,value); if (db) try {db.transaction(STORE,'readwrite').objectStore(STORE).put(value,key);} catch {}}
  }
  for (const [key,value] of dataURLs) if (!files[diskName(key)]) disk.set(diskName(key),value);
}

// Saves a data URL once and returns its "img:<key>" reference (existing references pass through).
export function storeImage(value) {
  if (!value || value.startsWith('img:')) return value||'';
  if (!valid(value)) return '';
  const key='img:'+hash(value);
  if (!dataURLs.has(key)) {
    remember(key,value);
    if (db) try {db.transaction(STORE,'readwrite').objectStore(STORE).put(value,key);} catch {}
    disk?.set(diskName(key),value);
  }
  return key;
}
// A URL the browser can show for a reference (or a legacy data URL).
export function imageSrc(value) {
  if (!value) return '';
  if (value.startsWith('img:')) return blobURLs.get(value)||'';
  return valid(value)?storeImageSrc(value):'';
}
function storeImageSrc(value) {const key=storeImage(value);return blobURLs.get(key)||value;}
// The full data URL (for publishing and backups).
export const imageData = value => !value ? '' : value.startsWith('img:') ? dataURLs.get(value)||'' : value;
// Moves every picture still embedded in a list of players into the database.
export function externalize(players) {
  for (const player of players) if (player.image && !player.image.startsWith('img:')) player.image=storeImage(player.image);
}
// Backup copy of the state with pictures put back inline.
export function inlineImages(state) {
  return {...state,players:state.players.map(player=>player.image?{...player,image:imageData(player.image)}:player)};
}
