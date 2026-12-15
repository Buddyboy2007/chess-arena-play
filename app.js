import { Chess, DEFAULT_POSITION, colors, styles, presets, uid, loadGame, initialState, appendMove, remaining, pauseGame,
  terminal, starterPlayers, withRandomFrames, claimable, timeoutResult, recordGame, pgnFor, roundRobin, opposite, ratingStats, rankedEloLocked, rankedEloOverride, tier, poolFor} from './core.js?v=cat-1-s-a-x-t-e-h-d-k-b-p-q-r-s-u-w-i-c-b';
import { evaluate, chooseMove, gradeMove } from './engine.js';
import { fmt, esc, asset, avatar, flag, countryName, countryCodes, option, controlOptions, playerOptions, empty, btn, iconBtn, clockText,
  shell, matchPage, homePage, playersPage, profilePage, creatorForm, creatorPage, rankingsPage, countriesPage, historyPage, archivePage, tournamentsPage, settingsPage, rivalPage, watchRoomView, liveCardHtml, followPanelHtml } from './views.js?v=cat-1-s-a-x-t-e-h-d-k-b-p-q-r-s-u-w-i-c-b';
import { newGame } from './core.js?v=cat-1-s-a-x-t-e-h-d-k-b-p-q-r-s-u-w-i-c-b';
import {starterImages} from './starter-images.js?v=1';
import {boardPalettes,applyForestRelease} from './board-theme.js?v=forest-3';
import { armBoardAudio, playBoardSound } from './board-audio.js?v=live-5';
import {createWatchRoom} from './watch.js?v=live-14';
import {attributesForStyle,styleMeters} from './playstyles.js?v=styles-2';
import {mountLiveTournaments} from './tournaments-live.js?v=tour-6';
import {storeImage, externalize, imageData, inlineImages} from './images.js?v=img-2';
import {canPublish, communityPlayers, makePublishKey, publishCharacter, unpublishCharacter} from './community.js?v=rank-2';

const root = document.querySelector('#shell');
const dialog = document.querySelector('#dialog');
const toastEl = document.querySelector('#toast');
const storageKey = 'chess-arena-v1';
const playerById = id => state.players.find(player=>player.id===id);
// Junk characters (names like 1111111…) and their Ranked twins are hidden everywhere and dropped from any live match.
const isJunk = player => /^\s*1{6,}/.test(player.name||'');
// Every chess bot (starter, created or community) has a Fixed version and a Ranked twin that share one picture.
function ensureBotTwins(list) {
  let changed=false;
  const byId=new Map(list.map(p=>[p.id,p]));
  for (const base of [...list]) {
    if (base.type!=='bot'||base.engine||base.rankedOf) continue;
    if (!base.fixed) {base.fixed=true;changed=true;}
    let twin=byId.get(base.id+'-ranked');
    if (!twin) {
      twin={...structuredClone(base),id:base.id+'-ranked',name:base.name+' (Ranked)',rankedOf:base.id,fixed:false,public:false,publishKey:undefined,sharedOnly:false,version:1};
      list.push(twin); byId.set(twin.id,twin); changed=true;
    }
    if (!!twin.archived!==!!base.archived) {twin.archived=base.archived;changed=true;}
    const image=base.image||twin.image;
    if (image && (base.image!==image||twin.image!==image)) {base.image=image;twin.image=image;changed=true;}
  }
  return changed;
}
function hideJunk() {
  ensureBotTwins(state.players);
  let hit=false;
  for (const player of state.players) if (isJunk(player) && !player.archived) {player.archived=true;hit=true;}
  const live=state.live;
  if (live && !live.result && (isJunk(live.white)||isJunk(live.black)||state.players.some(p=>p.archived&&(p.id===live.white.id||p.id===live.black.id)&&isJunk(p)))) {
    stopPending();
    live.result='1/2-1/2';live.reason='Removed';
    state.job=null;hit=true;
    setTimeout(keepRunning,300);
  }
  if (hit) save();
}
const visiblePlayers = () => state.players.filter(player=>!player.archived);
const getRoute = () => location.hash.slice(1).split('?')[0] || 'arena';
const allowedPages = ['arena','rival','play','home','players','create','rankings','countries','tournaments','history','archive','settings'];
let route = getRoute();
let state;
const SPEEDUP=3;
// Speedrun: bot-vs-bot arena matches play at 1000x until switched off.
let speedOn=localStorage.getItem('chess-arena-speedrun')==='on';
const SPEEDRUN=1000;
const speedrunning=game=>speedOn && game.white.type==='bot' && game.black.type==='bot';
const autoControl=()=>{const c=localStorage.getItem('chess-arena-control');return c&&presets[c]?c:'unlimited';};
let autoMain=localStorage.getItem('chess-arena-auto')!=='off';
const autoModes=['players','ai','both'];
const autoMode=()=>'both';
let pending = 0;
let timer = 0;
let worker;
let replayTimer;
let toastTimer;
let rules;
let renderRoute;
let watchRoom;
let watchIndex=0;
let pieceDrag;
let blockDragClick = false;
let droppedMove = false;
const ui = {compact:false,mobile:false,zoom:false,flip:false,selected:null,focusSquare:'e2',tab:'Moves',ply:null,replay:false,suggestion:'',
  playerSearch:'',rankSearch:'',board:'ranked',countrySearch:'',historySearch:'',control:'rapid',kind:'bot',rankCountry:'',pool:'bot-bot',sort:'rating'};

function restoreState() {
  try {
    const raw = window.chessbrawlDisk?.get('state') || localStorage.getItem(storageKey);
    if (raw) {
      const saved = JSON.parse(raw);
      loadGame(saved.live);
      if (Array.isArray(saved.players) && Array.isArray(saved.games) && Array.isArray(saved.events)) {
        const known = new Set(saved.players.map(player=>player.id));
        const added = withRandomFrames(starterPlayers).filter(player=>!known.has(player.id));
        for (const player of added) {
          const base = player.rankedOf && saved.players.find(entry=>entry.id===player.rankedOf);
          if (base) {player.portrait=base.portrait; player.color=base.color;}
        }
        saved.players.unshift(...added);
        // Starter characters always wear the same portrait and colour on every device.
        const canon=new Map(withRandomFrames(starterPlayers).map(player=>[player.id,player]));
        for (const player of saved.players) { const frame=canon.get(player.id); if (frame) {player.portrait=frame.portrait; player.color=frame.color;} }
        // Characters named after a known engine (e.g. "Stockfish 19") are AIs: fixed, CPU-marked, no Ranked twin.
        const engineWords=new Set(starterPlayers.filter(p=>p.engine&&!p.melee).map(p=>p.name.toLowerCase().split(/[\s-]/)[0]));
        for (const player of saved.players) if (player.type==='bot' && !player.rankedOf && !player.engine && engineWords.has(player.name.toLowerCase().split(/[\s-]/)[0])) {player.engine=true; player.fixed=true;}
        for (const player of saved.players) { const s=starterPlayers.find(p=>p.id===player.id&&p.engine); if (s) player.country=s.country; }
        // Repair Ranked twins that lost their link (an old profile-edit bug) and drop any twin of a twin.
        const byId=new Map(saved.players.map(p=>[p.id,p]));
        for (const player of saved.players) {
          const baseId=player.id.endsWith('-ranked')?player.id.slice(0,-7):null;
          if (baseId && byId.has(baseId) && !player.rankedOf) player.rankedOf=baseId;
        }
        saved.players=saved.players.filter(p=>!/\(Ranked\)\s*\(Ranked\)/.test(p.name) && !(p.rankedOf && byId.get(p.rankedOf)?.rankedOf));
        for (const player of saved.players) if (player.rankedOf) {
          const base=byId.get(player.rankedOf); if (!base) continue;
          player.name=base.name+' (Ranked)'; player.fixed=false; player.portrait=base.portrait; player.color=base.color;
        }
        const engineIds=new Set(saved.players.filter(p=>p.engine).map(p=>p.id));
        saved.players=saved.players.filter(p=>!(p.rankedOf && engineIds.has(p.rankedOf)));
        for (const player of [...saved.players]) {
          if (player.type!=='bot') continue;
          if (!player.engine && !player.attrs) player.attrs=attributesForStyle(player.style);
          if (player.engine) continue;
        }
        ensureBotTwins(saved.players);
        for (const seat of [saved.live?.white,saved.live?.black]) if (seat?.type==='bot' && !seat.engine && !seat.attrs) seat.attrs=attributesForStyle(seat.style);
        if (saved.live.id==='arena-demo' && saved.live.white.id!=='lancero') saved.live=initialState().live;
        return saved;
      }
    }
  } catch {}
  return initialState();
}
const forestLink = new URLSearchParams(location.search).get('board')==='forest';
state = applyForestRelease(restoreState(),forestLink);
// Once per device, give the starter Ranked twins their pictures, so the website and the app match. A later upload replaces it.
if (!state.starterImages2) {
  for (const player of state.players) { const key=player.id.endsWith('-ranked')?player.id:player.id+'-ranked'; if (starterImages[key]) player.image=starterImages[key]; }
  state.starterImages2=true;
}
rules = loadGame(state.live);
externalize(state.players);
function save() {
  try {
    externalize(state.players);
    const text=JSON.stringify(state);
    // The desktop app keeps a real save file too, so nothing is lost when it closes.
    if (window.chessbrawlDisk && !window.chessbrawlDisk.set('state',text)) throw new Error('disk');
    try {localStorage.setItem(storageKey,text);} catch (error) {if (!window.chessbrawlDisk) throw error;}
  } catch {
    toast('Browser storage is full or unavailable. Export a backup in Settings.');
  }
}
save();

function graph(canvas) {
  const points = JSON.parse(canvas.dataset.points);
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height || !points.length) return;
  const dpr = Math.min(devicePixelRatio || 1,2);
  canvas.width = Math.round(bounds.width*dpr);
  canvas.height = Math.round(bounds.height*dpr);
  const ctx = canvas.getContext('2d');
  const width = bounds.width, height = bounds.height, pad = 12;
  ctx.scale(dpr,dpr);
  const theme = getComputedStyle(document.documentElement);
  ctx.strokeStyle = theme.getPropertyValue('--line');
  for (const ratio of [.25,.5,.75]) {
    ctx.beginPath(); ctx.moveTo(0,height*ratio); ctx.lineTo(width,height*ratio); ctx.stroke();
  }
  const low = Math.min(...points), hi = Math.max(...points), range = Math.max(hi-low,.1);
  const left = points.length>1?pad:width/2;
  const xy = (v,i) => [left+(width-2*pad)*i/Math.max(points.length-1,1),
    hi===low ? height/2 : height-pad-(height-2*pad)*(v-low)/range];
  ctx.strokeStyle = theme.getPropertyValue('--accent');
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach((p,i) => { const [x,y]=xy(p,i); if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); });
  ctx.stroke();
  const [endX,endY]=xy(points.at(-1),points.length-1);
  ctx.beginPath();ctx.arc(endX,endY,3,0,Math.PI*2);ctx.fill();
}
// The 24/7 tournaments run on the server: their finished games come from data/tournament-archive.json and play back here like any other.
let serverGames=[], serverArchiveAt=0;
const gameById = id => state.games.find(game=>game.id===id) || serverGames.find(game=>game.id===id);
function serverGame(entry) {
  const sides=[entry.white,entry.black].map(id=>{
    const p=playerById(id);
    return p?{...p}:{id,name:id.replace(/^melee-/,'').replace(/-ranked$/,''),type:'bot',color:'#754bec'};
  });
  const board=new Chess(), moves=[];
  for (const code of entry.moves.split(' ').filter(Boolean)) {
    let move;
    try {move=board.move({from:code.slice(0,2),to:code.slice(2,4),promotion:code[4]});} catch {break;}
    moves.push({from:move.from,to:move.to,promotion:move.promotion,san:move.san,color:move.color,captured:move.captured,fen:move.after,eval:null,ms:0});
  }
  return {id:entry.id,white:sides[0],black:sides[1],control:'unlimited',rated:false,fen:DEFAULT_POSITION,moves,clocks:{w:null,b:null},turnStarted:null,
    date:entry.date,finished:entry.date,result:entry.result,reason:entry.reason,event:entry.tournament,pairing:'',changes:{},tournamentName:entry.name,fromServer:true};
}
async function loadServerArchive() {
  if (Date.now()-serverArchiveAt<60000) return;
  serverArchiveAt=Date.now();
  try {
    const stamp='?t='+Math.floor(Date.now()/60000);
    let response=null;
    if (!location.hostname.endsWith('github.io')) try {response=await fetch('https://buddyboy2007.github.io/chess-arena-play/data/tournament-archive.json'+stamp,{cache:'no-store'});} catch {response=null;}
    if (!response?.ok) response=await fetch('./data/tournament-archive.json'+stamp,{cache:'no-store'});
    if (!response.ok) return;
    const data=await response.json();
    const had=serverGames.length;
    serverGames=(data.games||[]).map(serverGame);
    if (serverGames.length!==had && /^archive|^history/.test(route)) render();
  } catch {}
}
let tourGame=null;
const tourGrades=new Map();
// The server-side tournament match as an ordinary game object, so it renders and replays like an Arena match.
function buildTourGame(t,cur,count) {
  const mk=id=>{const p=playerById(id);return p||{id,name:id,type:'bot',engine:true,style:'Balanced',country:'',start:1200};};
  const game=newGame(mk(cur.white),mk(cur.black),{control:'unlimited',rated:false,id:'live-'+t.id});
  game.liveFeed=true;game.event=t.id;
  const board=new Chess();
  for (const m of cur.moves.slice(0,count)) {
    const before=board.fen(), input={from:m.from,to:m.to,promotion:m.promotion};
    const mv=board.move(input);
    const key=cur.white+cur.black+cur.start+':'+game.moves.length;
    if (!tourGrades.has(key)) {let g=null;try {g=gradeMove(before,{...input,san:mv.san});} catch {}tourGrades.set(key,g);}
    game.moves.push({from:mv.from,to:mv.to,promotion:mv.promotion,san:mv.san,color:mv.color,captured:mv.captured,fen:mv.after,grade:tourGrades.get(key)||undefined});
  }
  if (cur.result&&count>=cur.moves.length) {game.result=cur.result;game.reason=cur.reason||'';}
  return game;
}
function findViewGame() {
  const [page,id] = route.split('/');
  if (page==='tournaments'&&id?.startsWith('live-')&&tourGame) return tourGame;
  return page==='history' && id ? gameById(id) : state.live;
}
function resetBoardUI() {
  ui.ply = null;
  ui.zoom = false;
  ui.selected = null;
  ui.suggestion = '';
  ui.tab = 'Moves';
  ui.replay = false;
  clearInterval(replayTimer);
}
function render() {
  document.documentElement.dataset.theme = state.theme;
  const [page,id] = route.split('/');
  const currentFocus = root.contains(document.activeElement) ? document.activeElement : null;
  const {filter,square,tab,action} = currentFocus?.dataset || {};
  const cursor = currentFocus?.type === 'search' ? currentFocus.selectionStart : null;
  const pastScroll = root.querySelector('.move-list')?.scrollTop || 0;
  let main;
  if (page==='arena' && state.live.event) main = pageHeadNote();
  else if (page==='arena'||page==='play') main = matchPage(state,ui,state.live,rules,page);
  else if (page==='home') main = homePage(state);
  else if (page==='players') main = id&&playerById(id)?profilePage(state,playerById(id)):playersPage(state,ui);
  else if (page==='rival') main = rivalPage(state,ui);
  else if (page==='create') main = creatorPage();
  else if (page==='rankings') main = rankingsPage(state,ui);
  else if (page==='countries') main = countriesPage(state,ui,countryCodes.includes(id)?id:null);
  else if (page==='tournaments') {
    const event=state.events.find(entry=>entry.id===id);
    main = tournamentsPage(state,event,id);
    if (event && state.live.event===event.id) main += '<h2 class="tour-live-title">Live tournament match</h2>'+matchPage(state,ui,state.live,rules,'tournaments');
  }
  else if (page==='archive') {loadServerArchive();main = archivePage(state,ui,id||'all',serverGames);}
  else if (page==='history') {
    const game = gameById(id);
    main = game ? matchPage(state,ui,game,loadGame(game),page) : historyPage(state,ui);
  } else if (page==='settings') main = settingsPage(state);
  else main = empty('circle-help','Page unavailable','Browse your workspace from the navigation.');
  const preservedCreator = page==='create' && renderRoute===route ? root.querySelector('form[data-form=player]') : null;
  root.innerHTML = shell(route,state,ui,main);
  if (preservedCreator) {root.querySelector('form[data-form=player]')?.replaceWith(preservedCreator);updatePreview(preservedCreator);}
  renderRoute = route;
  const newFocus = filter ? root.querySelector('[data-filter="'+filter+'"]') :
    square ? root.querySelector('[data-square="'+square+'"]') :
    tab ? root.querySelector('[data-tab="'+tab+'"]') : action ? root.querySelector('[data-action="'+action+'"]') : null;
  newFocus?.focus({preventScroll:true});
  if (cursor!==null && filter && newFocus?.type==='search') newFocus.setSelectionRange(cursor,cursor);
  const moves = root.querySelector('.move-list');
  if (moves) {
    moves.scrollTop = ui.ply === null ? moves.scrollHeight : pastScroll;
    const current = moves.querySelector('.current');
    if (current && (current.offsetTop<moves.offsetTop+moves.scrollTop || current.offsetTop>moves.offsetTop+moves.scrollTop+moves.clientHeight-25))
      current.scrollIntoView({block:'nearest'});
  }
  root.querySelectorAll('canvas[data-points]').forEach(graph);
  if (page==='arena') renderWatchRoom();
  const liveTours=root.querySelector('#live-tours');
  if (liveTours) mountLiveTournaments(liveTours,{focus:liveTours.dataset.focus||null,renderDetail:(t,cur,count)=>{tourGame=buildTourGame(t,cur,count);return matchPage(state,ui,tourGame,loadGame(tourGame),'tournaments-live');},lookup:playerById,asset,avatar,meters:styleMeters,tier,rating:p=>rankedEloOverride(p)??state.liveRatings?.[p.id]?.elo??ratingStats(state,p,null,null).rating});
  const creator = root.querySelector('form[data-form=player]');
  if (creator && !creator.elements.color.dataset.initialized) {
    creator.elements.color.value = randomColor();
    creator.elements.color.dataset.initialized='true';
    updatePreview(creator);
  }
}
function toast(message) {
  clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.classList.add('visible');
  toastTimer = setTimeout(()=>toastEl.classList.remove('visible'),4400);
}
function pageHeadNote() {
  return '<div class="page-head"><div><h1>AI Arena</h1><p>Watch your chess bots compete in real time.</p></div></div>'+
    '<section class="card section-card"><h2>A tournament match is being played</h2><p class="note">Tournament games are watched from Tournaments and never run on the Arena board.</p>'+
    '<div class="form-actions">'+btn('new-match','New AI match',null,'primary')+'</div></section>'+
    '<div id="watch-room"></div>';
}
function go(page) {
  if (location.hash.slice(1)===page) render();
  else location.hash=page;
}
window.addEventListener('hashchange',()=>{
  route = getRoute();
  if (!allowedPages.includes(route.split('/')[0])) route='arena';
  ui.mobile=false;
  resetBoardUI();
  render();
  if (/^(players|rankings|countries)(?:\/|$)/.test(route)) refreshCommunity();
  window.scrollTo({top:0});
});
window.addEventListener('resize',()=>root.querySelectorAll('canvas[data-points]').forEach(graph));
const mode = game => game.white.type==='bot' && game.black.type==='bot';
const seat = (game,color) => color==='w'?game.white:game.black;
const activeSeat = () => seat(state.live,rules.turn());
const viewingMatch = () => route==='arena' || route==='play';
const canPlay = () => viewingMatch() && !state.live.result && activeSeat().type==='human' && (ui.ply===null||ui.ply===state.live.moves.length);

let watchPaint=0, watchTimer=null, watchHtml='';
let followChanged=Date.now(), followSlot=null, followSig='', followRef=null, followAuto=false, followDone=0;
const slotGame=slot=>slot==='live'?state.live:(slot==null?null:watchRoom?.matches[+slot]?.game||null);
const followedGame=()=>followRef;
const eloOf=game=>[game.white,game.black].reduce((sum,p)=>sum+(rankedEloOverride(p)??watchRoom?.matches.ratings?.[p.id]?.elo??p.start??1200),0)/2;
// Keeps followRef on the live game of the followed slot. Finished: stop here (Auto off) or hop to a similarly rated match (Auto on).
function syncFollow() {
  if (followSlot==null) {followRef=null;return;}
  const cur=slotGame(followSlot);
  if (!followRef || (!followRef.result && cur && cur!==followRef)) {followRef=cur;followDone=0;return;}
  if (!followRef.result) return;
  if (!followAuto) return;
  if (!followDone) followDone=Date.now();
  if (Date.now()-followDone<5000) return;
  const base=eloOf(followRef);
  const options=['0','1','2','live'].filter(s=>s!==String(followSlot)).map(s=>({s,g:slotGame(s)}))
    .filter(o=>o.g&&!o.g.result&&o.g.white.type==='bot'&&o.g.black.type==='bot')
    .sort((x,y)=>Math.abs(eloOf(x.g)-base)-Math.abs(eloOf(y.g)-base));
  const pick=options[Math.floor(Math.random()*Math.min(2,options.length))];
  if (pick) {followSlot=pick.s;if (pick.s!=='live') watchRoom.hold(pick.s); else watchRoom.release();followRef=pick.g;followDone=0;followSig='';watchPaint=0;renderWatchRoom();}
  else {const cur2=slotGame(followSlot); if (cur2&&cur2!==followRef&&!cur2.result){followRef=cur2;followDone=0;}}
}
document.addEventListener('click',event=>{
  const stop=event.target.closest('[data-action="unfollow"]');
  const auto=event.target.closest('[data-action="toggle-auto"]');
  const card=event.target.closest('.watch-card[data-slot]');
  if (auto) {followAuto=!followAuto;followDone=0;followSig='';const box=root.querySelector('#watch-follow-box');if (box) box.innerHTML=followPanelHtml(followRef,state.palette,followAuto);return;}
  if (!stop && !card) return;
  followSlot=stop?null:card.dataset.slot; followSig=''; followRef=null; watchPaint=0;
  if (followSlot!=null && followSlot!=='live') watchRoom.hold(followSlot); else watchRoom.release();
  syncFollow();
  renderWatchRoom();
  if (followSlot!=null) root.querySelector('#watch-follow-box')?.scrollIntoView({block:'nearest',behavior:'smooth'});
});
document.addEventListener('keydown',event=>{if (event.key==='Enter'&&event.target.matches?.('.watch-card[data-slot]')) event.target.click();});
setInterval(()=>{
  if (route!=='arena'||document.hidden||followSlot==null) return;
  if (followSlot!=='live') watchRoom.tick();
  syncFollow();
  const g=followedGame(), box=root.querySelector('#watch-follow-box');
  if (!box) return;
  const sig=g?(g.white.id+g.black.id+':'+g.moves.length+':'+(g.result||'')+followSlot+followAuto):'none';
  if (sig===followSig) return;
  followSig=sig;
  followChanged=Date.now();
  box.innerHTML=followPanelHtml(g,state.palette,followAuto);
},1000);
// Clock of the side to move runs down between moves.
setInterval(()=>{
  const el=root.querySelector('.follow-clock.ticking');
  if (el) el.textContent=clockText(Math.max(0,+el.dataset.base-(Date.now()-followChanged)*(followSlot==='live'&&autoMain?SPEEDUP:1)));
},250);
function renderWatchRoom() {
  // The three live boards repaint at most once every 5 seconds.
  const wait=5000-(Date.now()-watchPaint);
  if (wait>0 && watchPaint) {
    // A page re-render wipes the area; put the last picture back at once.
    const shell=root.querySelector('#watch-room');
    if (shell && !shell.firstElementChild && watchHtml) shell.innerHTML=watchHtml;
    if (!watchTimer) watchTimer=setTimeout(()=>{watchTimer=null;renderWatchRoom();},wait);
    return;
  }
  watchPaint=Date.now();
  syncLive();
  const area=root.querySelector('#watch-room');
  if (!area || !watchRoom) return;
  const activeTab=area.contains(document.activeElement)?document.activeElement.dataset.index:null;
  watchHtml=watchRoomView(watchRoom.matches,watchIndex,state.palette,state.live,followSlot,followSlot==null?null:followedGame(),followAuto);
  area.innerHTML=watchHtml;
  if (activeTab!=null) area.querySelector('[data-index="'+activeTab+'"]')?.focus({preventScroll:true});
}

// Custom characters are published automatically so they look the same everywhere (website and app).
// One that was published and then removed on purpose (it has a key but is not public) stays private.
async function autoPublish() {
  for (const player of state.players) {
    if (!canPublish(player) || player.public || player.publishKey || player.archived) continue;
    try {await syncCharacter(player,true);} catch {}
  }
}
let loadingCommunity;
function refreshCommunity() {
  if (loadingCommunity) return loadingCommunity;
  loadingCommunity=communityPlayers().then(players=>{
    const seen=new Set();
    for (const remote of players) {
      const player=playerById(remote.id);
      seen.add(remote.id);
      if (player && !player.sharedOnly) continue;
      const community={...remote,country:countryCodes.includes(remote.country)?remote.country:'XX',fixed:false,sharedOnly:true};
      if (player) Object.assign(player,community,{archived:false});
      else state.players.push(community);
    }
    for (const player of state.players) {
      if (player.sharedOnly && !seen.has(player.id)) player.archived=true;
    }
    hideJunk();
    save();
    autoPublish();
    if (/^(players|rankings|countries)(?:\/|$)/.test(route)) render();
  }).catch(()=>{}).finally(()=>{loadingCommunity=null;});
  return loadingCommunity;
}
async function syncCharacter(player,shouldPublish) {
  if (!canPublish(player)) return;
  if (shouldPublish) {
    player.publishKey ||= makePublishKey();
    save();
    await publishCharacter({...player,image:imageData(player.image)},player.publishKey);
    player.public=true;
  } else {
    if (!player.publishKey) return;
    await unpublishCharacter(player,player.publishKey);
    player.public=false;
  }
  save();
}
async function publishProfile(element,publish) {
  const player=playerById(element.dataset.id);
  if (!player || !canPublish(player)) return;
  element.disabled=true;
  try {
    await syncCharacter(player,publish);
    render();
    toast(publish?'Character is now visible in the community roster.':'Character removed from the community roster.');
  } catch (error) {
    toast('Could not update the community roster. '+error.message);
  } finally {element.disabled=false;}
}

function modal(title,body) {
  dialog.classList.remove('game-over');
  dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2>'+iconBtn('close-dialog','Close','x')+'</div>'+body;
  if (!dialog.open) dialog.showModal();
}
function confirmAction(title,description,action,label,detail='') {
  modal(title,'<p class="dialog-desc">'+esc(description)+'</p><div class="form-actions">'+btn('close-dialog','Cancel')+btn(action,label,null,'primary',detail)+'</div>');
}
function formError(form,message) {
  const status=form.querySelector('.form-error');
  if (status) status.textContent=message;
  else toast(message);
}
const boardSound = () => state.boardSound !== false;
function cueFor(move) {
  if (boardSound() && !document.hidden) {
    const type = /[+#]$/.test(move.san) ? 'check' : move.captured ? 'capture' :
      move.san.startsWith('O-O') ? 'castle' : 'move';
    playBoardSound(type);
    if (move.grade==='brilliant'||move.grade==='great'||move.grade==='mistake'||move.grade==='blunder') playBoardSound(move.grade);
  }
}
function animateMove(move) {
  if (!move || droppedMove || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = root.querySelector('[data-square="'+move.from+'"]');
  const end = root.querySelector('[data-square="'+move.to+'"]');
  const piece = end?.querySelector('img');
  if (!start || !piece) return;
  const from = start.getBoundingClientRect();
  const to = end.getBoundingClientRect();
  end.classList.add('in-flight');
  const animation = piece.animate(
    [{transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale(1.04)'},
      {transform:'translate(0,0) scale(1)'}],
    {duration: Math.min(180, state.speed === 40 ? 100 : 180), easing:'cubic-bezier(.2,.78,.3,1)'}
  );
  animation.onfinish = () => end.classList.remove('in-flight');
}
function finish(result, reason, move = null) {
  const game=state.live;
  if (!recordGame(state,game,result,reason)) return;
  stopPending();
  if (state.job?.pairs[state.job.index]?.gameId === game.id) {
    state.job.index++;
    if (state.job.index===state.job.pairs.length) {
      state.job.running=false;
      if (state.job.arena) setTimeout(keepRunning,1500);
    }
  }
  save();
  if (viewingMatch() || route.startsWith('tournaments') || route==='home') render();
  if (viewingMatch() && ui.ply===null) {
    animateMove(move);
    if (boardSound() && !document.hidden) playBoardSound('finish');
  }
  toast(result+' · '+reason);
  if (state.job?.running) timer=setTimeout(advanceJob,650);
  else if (viewingMatch()) setTimeout(()=>gameOver(game),700);
}
let overTimer=0;
function overRow(game,player,color,index) {
  const draw=game.result==='1/2-1/2';
  const reason=game.reason||'';
  const locked=rankedEloLocked(player);
  let change=game.changes?.[player.id];
  const won=!draw && game.result===(color==='w'?'1-0':'0-1');
  let estimated=false;
  if (!locked && !change && game.rated===false) {
    // Exhibition boards: estimate the swing from the Elo gap with the same expected-score formula as ranked games.
    const mine=ratingStats(state,player,game.control,poolFor(game)).rating;
    const other=ratingStats(state,color==='w'?game.black:game.white,game.control,poolFor(game)).rating;
    const k=mine>=2400?16:20, score=draw?.5:won?1:0;
    const gain=Math.round(k*(score-1/(1+10**((other-mine)/400))));
    change={before:mine,after:Math.max(100,mine+gain)};
    estimated=true;
  }
  const delta=change?change.after-change.before:null;
  const rating=change?change.after:ratingStats(state,player,game.control,poolFor(game)).rating;
  const shown=Math.round(rating);
  const pct=Math.max(4,Math.min(100,shown/3000*100));
  const col=/^#[0-9a-f]{6}$/i.test(player.color)?player.color:'#754bec';
  const end=draw?'<span class="over-end draw" title="Draw">&#189;</span>':won?'<span class="over-end flag" title="Winner">&#127937;</span>':'<span class="over-end skull" title="Defeated">&#128128;</span>';
  const why=draw?'Drew by '+reason.toLowerCase():won?'Won by '+reason.toLowerCase():'Lost by '+reason.toLowerCase();
  const none=locked?'Locked':player.fixed?'Fixed':'\u2014';
  return '<div class="over-card'+(won?' winner':'')+'" style="--pc:'+col+'">'+
    '<div class="over-top">'+avatar(player,'big')+'<div class="over-who"><strong>'+esc(player.name)+'</strong><span>'+esc(why)+'</span></div>'+
    '<b class="over-tier">'+esc(tier(shown))+'</b></div>'+
    '<div class="over-track" style="--w:'+pct.toFixed(1)+'%;--d:'+(index*.25)+'s"><i class="over-bar"></i>'+end+'</div>'+
    '<div class="over-nums"><span>'+fmt(shown)+' Elo'+(player.fixed?' \u00b7 Fixed':estimated?' \u00b7 est.':'')+'</span>'+
    (delta===null?'<b class="elo-change none">'+none+'</b>':'<b class="elo-change '+(delta>0?'up':delta<0?'down':'none')+'">'+(delta>0?'+':delta<0?'\u2212':'\u00b1')+Math.abs(delta)+'</b>')+'</div></div>';
}
// Small end cards for the live boards slide in at the lower corners and vanish after 5-8 seconds.
const announced=new WeakSet();
function cornerToasts() {
  if (!watchRoom) return;
  watchRoom.matches.forEach((match,slot)=>{
    const game=match.game;
    if (!game?.result || announced.has(game)) return;
    announced.add(game);
    let host=document.querySelector('.corner-cards');
    if (!host) {host=document.createElement('div');host.className='corner-cards';document.body.append(host);}
    const side=slot%2?'right':'left';
    const draw=game.result==='1/2-1/2';
    const title=draw?'Draw':(game.result==='1-0'?game.white.name:game.black.name)+' won';
    const el=document.createElement('div');
    el.className='corner-card '+side;
    el.innerHTML='<div class="corner-head"><b>'+esc(title)+'</b><span>Board '+(slot+1)+' \u00b7 '+esc((game.reason||'').toLowerCase())+'</span></div>'+overRow(game,game.white,'w',0)+overRow(game,game.black,'b',1);
    host.append(el);
    setTimeout(()=>{el.classList.add('leaving');setTimeout(()=>el.remove(),400);},5000+Math.random()*3000);
  });
}
setInterval(cornerToasts,500);
function gameOver(game) {
  if (state.live!==game || dialog.open) return;
  clearTimeout(overTimer);
  const draw=game.result==='1/2-1/2';
  const score=draw?'Draw':game.result==='1-0'?game.white.name+' won':game.black.name+' won';
  const reason=game.reason||'';
  const row=(player,color,index)=>overRow(game,player,color,index);
  modal(score,'<p class="over-reason">'+esc(reason)+' · '+(game.rated?'Ranked':'Casual')+'</p><div class="over-players">'+row(game.white,'w',0)+row(game.black,'b',1)+'</div>'+
    '<div class="form-actions over-actions">'+btn('close-dialog','Review')+btn('rematch','Rematch',null,'primary')+btn('new-play','New match')+'</div>');
  dialog.classList.add('game-over');
  overTimer=setTimeout(()=>{ if (dialog.open && dialog.classList.contains('game-over')) dialog.close(); },5000+Math.random()*3000);
}
let gradeWorker=null;
const gradeJobs=new Map();
let gradeSerial=0;
function gradeDone(job,value) {
  if (!value) return;
  job.move.grade=value;
  save();
  if (state.live===job.game && viewingMatch() && ui.ply===null && job.move===job.game.moves.at(-1)) {
    render();
    if (boardSound() && !document.hidden && ['brilliant','great','mistake','blunder'].includes(value)) playBoardSound(value);
  }
}
// Grading searches every reply (~0.1-0.3 s), so it runs in a worker instead of freezing the page.
function gradeLater(game,move,fen) {
  const job={game,move};
  try {
    if (!gradeWorker && !globalThis.ARENA_PORTABLE) {
      gradeWorker=new Worker('./worker.js?v=grade-1',{type:'module'});
      gradeWorker.onmessage=({data})=>{const entry=gradeJobs.get(data.gradeId);gradeJobs.delete(data.gradeId);if (entry) gradeDone(entry,data.value);};
      gradeWorker.onerror=()=>{gradeWorker?.terminate();gradeWorker=null;gradeJobs.clear();};
    }
    if (gradeWorker) {
      gradeJobs.set(++gradeSerial,job);
      gradeWorker.postMessage({grade:true,id:gradeSerial,fen,move:{from:move.from,to:move.to,san:move.san,promotion:move.promotion}});
      return;
    }
  } catch {gradeWorker=null;}
  setTimeout(()=>{try {gradeDone(job,gradeMove(fen,move));} catch {}},0);
}
function afterMove(input, elapsed = 0, before = Date.now()) {
  if (state.live.result) return;
  if (remaining(state.live,rules.turn(),before) === 0) {finish(...timeoutResult(rules));return;}
  try {
    const position = rules.fen();
    const data = appendMove(state.live,rules,input,null,elapsed,before);
    const move = state.live.moves.at(-1);
    move.eval=evaluate(rules);
    gradeLater(state.live,move,position);
    if (state.live.turnStarted!==null) state.live.turnStarted=Date.now();
    ui.selected=null;
    ui.suggestion='';
    if (ui.ply===state.live.moves.length-1) ui.ply=null;
    if (data) {finish(...data,move);return;}
    if (mode(state.live) && state.live.turnStarted===null) {
      // A single stepped move leaves the exhibition paused.
      save();
    } else {
      if (state.live.turnStarted===null) state.live.turnStarted=before;
      save();
      scheduleAI();
    }
    if (viewingMatch()) {
      render();
      if (ui.ply===null) {
        animateMove(move);
        cueFor(move);
      }
    }
  } catch (error) {
    toast('Move rejected: '+error.message);
  }
}
function stopPending() {
  pending++;
  clearTimeout(timer);
  if (worker) worker.terminate();
  worker=null;
}
function pause() {
  stopPending();
  pauseGame(state.live,rules.turn());
  save();
}
function ensureWorker() {
  if (worker || globalThis.ARENA_PORTABLE) return;
  try {
    worker = new Worker('./worker.js?v=grade-1',{type:'module'});
    worker.onmessage = ({data}) => aiResponse(data);
    worker.onerror = () => {
      pause();
      if (state.job) state.job.running=false;
      save();
      if (viewingMatch()) render();
      toast('The chess engine stopped. Resume to restart it.');
    };
  } catch {
    worker=null;
  }
}
let requestStarted;
function askAI() {
  if (state.live.result || activeSeat().type!=='bot') return;
  const game=state.live;
  const data={token:++pending,fen:rules.fen(),ply:game.moves.length,player:activeSeat(),time:remaining(game,rules.turn())};
  requestStarted=Date.now();
  ensureWorker();
  if (worker) worker.postMessage(data);
  else {
    setTimeout(()=>{
      if (data.token!==pending) return;
      try { aiResponse({token:data.token,move:chooseMove(data.fen,data.player,data.ply,data.time)}); }
      catch (error) { aiResponse({token:data.token,error:error.message}); }
    },0);
  }
}
function aiResponse({token,move,error}) {
  if (token!==pending || state.live.result || activeSeat().type!=='bot') return;
  if (!move) {
    const ruling=terminal(rules);
    if (ruling) finish(...ruling);
    else {
      pause();
      if (state.job) state.job.running=false;
      save();
      if (viewingMatch()) render();
      toast(error?'Engine paused after a calculation error.':'Engine returned no move.');
    }
    return;
  }
  // The engine answers in milliseconds, so hold the move until a human-like thinking time has passed.
  const wait=thinkTime()-(Date.now()-requestStarted);
  const play=()=>{
    if (token!==pending || state.live.result || activeSeat().type!=='bot' || state.live.turnStarted===null) return;
    const now=Date.now();
    // Auto speed-up: a move lands every 5–10 s, but the clock is charged the longer "real" thinking time.
    const run=speedrunning(state.live);
    const sped=run || (autoMain && state.live.white.type==='bot' && state.live.black.type==='bot');
    const real=sped?Math.round((now-requestStarted)*(run?SPEEDRUN:SPEEDUP)):now-requestStarted;
    const mover=rules.turn();
    afterMove({from:move.from,to:move.to,promotion:move.promotion},real,now);
    if (sped && state.live.clocks[mover]!==null && state.live.clocks[mover]!==undefined) state.live.clocks[mover]=Math.max(1000,state.live.clocks[mover]-(real-(now-requestStarted)));
    if (!state.live.result && claimable(rules) && activeSeat().type==='bot' && state.live.turnStarted!==null)
      finish('1/2-1/2','Draw claimed by '+activeSeat().name);
  };
  clearTimeout(timer);
  if (wait>30) timer=setTimeout(play,wait); else play();
}
// Simulated thinking time for bot moves.
function thinkTime() {
  const game=state.live;
  // User-run simulation queues stay instant; every other bot move: under 10 min on the clock = 1–2 s, otherwise 5–10 s.
  const queued=state.job?.running && !state.job.arena;
  if (queued) return 0;
  if (speedrunning(game)) return 0;
  const seconds=(presets[game.control]||[])[1];
  const quick=seconds!==null && seconds!==undefined && seconds<600;
  return Math.round(quick?1000+Math.random()*1000:5000+Math.random()*5000);
}
function scheduleAI() {
  clearTimeout(timer);
  if (state.live.result || state.live.turnStarted===null || activeSeat().type!=='bot') return;
  const speed=speedrunning(state.live)?0:state.job?.running?Math.min(state.speed,55):state.speed;
  timer=setTimeout(askAI,speed);
}
function tick() {
  if (state.live.result || state.live.turnStarted===null) return;
  const turn=rules.turn(), ms=remaining(state.live,turn);
  if (ms===0) { finish(...timeoutResult(rules));return; }
  if (!viewingMatch()) return;
  const clock=root.querySelector('[data-clock="'+turn+'"]');
  if (clock) {clock.textContent=clockText(ms);clock.classList.toggle('low',ms!==null&&ms<15000);}
}
setInterval(tick,250);
function tryMoveTo(square) {
  if (!ui.selected || !canPlay()) return false;
  const moves=rules.moves({square:ui.selected,verbose:true}).filter(move=>move.to===square);
  if (!moves.length) return false;
  if (moves[0].promotion) {
    modal('Promote pawn','<div class="promotion">'+moves.map(move=>'<button type="button" data-action="promote" data-to="'+square+'" data-piece="'+move.promotion+'" title="Promote to '+({q:'queen',r:'rook',b:'bishop',n:'knight'}[move.promotion])+'"><img src="'+asset('pieces/'+move.color+move.promotion.toUpperCase()+'.png')+'" alt="'+({q:'Queen',r:'Rook',b:'Bishop',n:'Knight'}[move.promotion])+'"></button>').join('')+'</div>');
  } else {
    ui.focusSquare=square;
    afterMove({from:ui.selected,to:square},state.live.turnStarted===null?0:Date.now()-state.live.turnStarted);
    root.querySelector('[data-square="'+square+'"]')?.focus({preventScroll:true});
  }
  return true;
}
function moveSquare(square) {
  if (!canPlay()) return;
  ui.focusSquare=square;
  if (ui.selected!==square && tryMoveTo(square)) return;
  ui.selected=ui.selected!==square && rules.get(square)?.color===rules.turn()?square:null;
  render();
  root.querySelector('[data-square="'+square+'"]')?.focus({preventScroll:true});
}
function dragSquare(event) {
  return document.elementFromPoint(event.clientX,event.clientY)?.closest('.board .square-cell');
}
function clearPieceDrag() {
  const drag=pieceDrag;
  pieceDrag=null;
  if (!drag) return;
  drag.preview?.remove();
  drag.origin?.classList.remove('drag-origin');
  drag.board?.classList.remove('dragging');
  drag.target?.classList.remove('drop-target');
  if (root.hasPointerCapture(drag.id)) root.releasePointerCapture(drag.id);
}
document.addEventListener('pointerdown',event=>{
  blockDragClick=false;
  if (!root.contains(event.target)) return;
  if (!event.isPrimary || event.button!==0 || pieceDrag || !canPlay() || dialog.open) return;
  const origin=event.target.closest('[data-draggable=true]');
  if (!origin) return;
  pieceDrag={id:event.pointerId,from:origin.dataset.square,x:event.clientX,y:event.clientY,game:state.live.id,position:rules.fen()};
  if (boardSound()) armBoardAudio();
});
document.addEventListener('pointermove',event=>{
  const drag=pieceDrag;
  if (!drag || drag.id!==event.pointerId) return;
  if (!canPlay() || state.live.id!==drag.game || rules.fen()!==drag.position) {
    clearPieceDrag();
    return;
  }
  if (!drag.preview) {
    if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<5) return;
    root.setPointerCapture(drag.id);
    ui.selected=drag.from;
    ui.focusSquare=drag.from;
    render();
    drag.origin=root.querySelector('[data-square="'+drag.from+'"]');
    drag.board=drag.origin.closest('.board');
    drag.preview=drag.origin.querySelector('img').cloneNode();
    drag.preview.className='piece-drag-preview';
    const size=drag.origin.getBoundingClientRect().width*1.13;
    drag.preview.style.width=drag.preview.style.height=size+'px';
    drag.origin.classList.add('drag-origin');
    drag.board.classList.add('dragging');
    document.body.append(drag.preview);
  }
  drag.preview.style.transform='translate('+event.clientX+'px,'+event.clientY+'px) translate(-50%,-50%)';
  const square=dragSquare(event);
  const next=square?.classList.contains('legal')?square:null;
  if (drag.target!==next) {
    drag.target?.classList.remove('drop-target');
    next?.classList.add('drop-target');
    drag.target=next;
  }
});
document.addEventListener('pointerup',event=>{
  const drag=pieceDrag;
  if (!drag || drag.id!==event.pointerId) return;
  const square=drag.preview?dragSquare(event)?.dataset.square:null;
  blockDragClick=Boolean(drag.preview);
  clearPieceDrag();
  if (!blockDragClick) return;
  if (square && square!==drag.from && state.live.id===drag.game && rules.fen()===drag.position) {
    droppedMove=true;
    try { if (tryMoveTo(square)) return; }
    finally { droppedMove=false; }
  }
  ui.selected=null;
  render();
});
document.addEventListener('pointercancel',event=>{
  if (pieceDrag?.id!==event.pointerId) return;
  clearPieceDrag();
  ui.selected=null;
  render();
});
root.addEventListener('lostpointercapture',event=>{
  if (pieceDrag?.id!==event.pointerId) return;
  clearPieceDrag();
  ui.selected=null;
  render();
});
document.addEventListener('click',event=>{
  if (!blockDragClick || event.detail===0) return;
  blockDragClick=false;
  event.stopImmediatePropagation();
  event.preventDefault();
},true);

function seek(ply) {
  const game=findViewGame();
  const end=game?.moves.length || 0;
  const next=Math.max(0,Math.min(end,ply));
  const previous=ui.ply ?? end;
  ui.ply=next===end?null:next;
  ui.selected=null;
  ui.suggestion='';
  render();
  if (next===previous+1 && game?.moves[next-1]) {
    animateMove(game.moves[next-1]);
    cueFor(game.moves[next-1]);
  }
}
function replay() {
  if (ui.replay) {
    clearInterval(replayTimer);
    ui.replay=false;
    render();
    return;
  }
  const game=findViewGame();
  if (!game?.moves.length) return;
  ui.replay=true;
  if (ui.ply===null) seek(0);
  else render();
  const delayFor=(g,ply)=>{
    const m=g.moves[ply], p=g.moves[ply-1];
    const real=m?.at&&p?.at?m.at-p.at:m?.ms;
    return Math.min(12000,Math.max(400,Number.isFinite(real)&&real>0?real:1500));
  };
  const stepReplay=()=>{
    const g=findViewGame();
    if (ui.ply===null || !g || ui.ply+1>=g.moves.length) {
      ui.replay=false;
      seek(g?.moves.length || 0);
      return;
    }
    seek(ui.ply+1);
    replayTimer=setTimeout(stepReplay,delayFor(g,ui.ply));
  };
  replayTimer=setTimeout(stepReplay,delayFor(game,ui.ply??0));
}
function swapGame(game, start, page) {
  stopPending();
  state.live=game;
  rules=loadGame(game);
  resetBoardUI();
  ui.flip=game.black.id==='local' && game.white.type==='bot';
  if (start) game.turnStarted=Date.now();
  save();
  if (page) go(page);
  if (start) scheduleAI();
  const ruling=terminal(rules);
  if (ruling) finish(...ruling);
  if (!page) render();
}
const cancelFooter = (submit) => '<p class="form-error" role="alert"></p><div class="form-actions">'+btn('close-dialog','Cancel')+'<button class="button primary" type="submit">'+esc(submit)+'</button></div>';
// Ranked matches list the Ranked versions of characters; unranked ones list the Fixed versions.
const matchPlayers = ranked => visiblePlayers().filter(player=>ranked?!player.fixed:!player.rankedOf);
function syncRankedTwin(base) {
  const id=base.id+'-ranked';
  const old=state.players.find(player=>player.id===id);
  const twin={...structuredClone(base),id,name:base.name+' (Ranked)',rankedOf:base.id,fixed:false,public:false,publishKey:undefined,sharedOnly:false,archived:base.archived||false,
    version:old?.version??1};
  if (old) state.players[state.players.indexOf(old)]=twin; else state.players.push(twin);
}
function newMatch(isPlay) {
  const players=matchPlayers(!isPlay);
  const bots=players.filter(player=>player.type==='bot');
  const page=isPlay?'play':'arena';
  modal(isPlay?'Start a chess match':'New AI match',
    '<form data-form="match" data-page="'+page+'"><div class="form-row"><label>'+(isPlay?'White':'Player 1')+'<select name="white">'+playerOptions(players,isPlay?'local':bots[0]?.id)+'</select></label>'+
    '<label>'+(isPlay?'Black':'Player 2')+'<select name="black">'+playerOptions(players,isPlay?bots[0]?.id:bots[1]?.id)+'</select></label></div>'+
    '<div class="pick-previews"><div data-pick="white"></div><div data-pick="black"></div></div>'+
    '<div class="form-row"><label>Time control<select name="control">'+controlOptions('rapid')+'</select></label><label class="check-row"><input name="rated" type="checkbox" '+(isPlay?'':'checked')+'> Ranked match</label></div>'+
    '<label>Starting position <span class="small muted">Optional FEN</span><input name="fen" spellcheck="false" placeholder="Standard starting position"></label>'+
    (!state.live.result && state.live.moves.length && state.live.id!=='arena-demo'?'<p class="note">Starting a match replaces the unfinished board.</p>':'')+cancelFooter('Start match')+'</form>');
  const form=dialog.querySelector('form[data-form=match]');
  if (form) {if (!isPlay) restrictOpponents(form,players);updatePicks(form);}
}
// Engines only meet engines, Melee characters only meet Melee characters, everyone else meets everyone else.
const categoryOf=player=>!player?'':(player.melee||String(player.rankedOf||player.id).startsWith('melee-'))?'melee':(player.engine||state.players.find(base=>base.id===player.rankedOf)?.engine)?'engine':'players';
function restrictOpponents(form,players) {
  const kind=categoryOf(playerById(form.white.value));
  const same=players.filter(player=>categoryOf(player)===kind&&player.id!==form.white.value);
  const keep=same.find(player=>player.id===form.black.value)||same[0];
  form.black.innerHTML=playerOptions(same,keep?.id);
}
function pickCard(player) {
  if (!player) return '';
  const stats=ratingStats(state,player,null,null);
  const col=/^#[0-9a-f]{6}$/i.test(player.color)?player.color:'#754bec';
  const attrs=player.attrs||attributesForStyle(player.style);
  const meters=styleMeters(player.style).map(({key,label,value})=>{
    const v=Math.round(attrs[key]??value);
    return '<div class="pick-stat"><span>'+esc(label)+'</span><i><b style="width:'+v+'%"></b></i><em>'+v+'</em></div>';
  }).join('');
  const rating=Math.round(stats.rating);
  return '<div class="pick-card" style="--pc:'+col+'"><div class="pick-art">'+avatar(player,'big')+'</div><div class="pick-info"><strong>'+esc(player.name)+'</strong>'+
    '<span class="pick-style">'+esc(player.style||'Balanced')+' \u00b7 '+esc(tier(rating))+' \u00b7 '+fmt(rating)+' Elo</span>'+
    '<span class="pick-record">'+stats.wins+'W \u2013 '+stats.losses+'L \u2013 '+stats.draws+'D \u00b7 '+stats.games+' games</span>'+meters+'</div></div>';
}
function updatePicks(form) {
  for (const side of ['white','black']) {
    const slot=form.querySelector('[data-pick="'+side+'"]');
    if (slot) slot.innerHTML=pickCard(playerById(form[side].value));
  }
}
function randomColor() {return colors[Math.floor(Math.random()*colors.length)];}
function updatePreview(form) {
  const box=root.querySelector('#profile-preview');
  if (!box) return;
  const fields=form.elements;
  const player={name:fields.name.value.trim()||'New player',country:fields.country.value,color:fields.color.value,image:form.previewImage};
  box.innerHTML=avatar(player,'big')+'<div><h3>'+esc(player.name)+'</h3><p>'+flag(player.country)+' '+esc(countryName(player.country))+' · '+esc(fields.start.value)+' Elo</p></div>';
}
async function resizeImage(file) {
  if (!file) return '';
  if (!/image\/(png|jpeg|webp)/.test(file.type)) throw Error('Choose a PNG, JPEG, or WebP image.');
  if (file.size>10_000_000) throw Error('Use an image smaller than 10 MB.');
  const bitmap=await createImageBitmap(file);
  const canvas=document.createElement('canvas');
  canvas.width=128;
  canvas.height=128;
  const side=Math.min(bitmap.width,bitmap.height);
  canvas.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,128,128);
  bitmap.close();
  return canvas.toDataURL('image/webp',.84);
}
function buildQueue(count, selected, method) {
  const pairs=[];
  let ids=[...selected];
  const available=ids.map(playerById);
  for (let n=0;n<count;n++) {
    if (n%2===1) {
      pairs.push({white:pairs[n-1].black,black:pairs[n-1].white});
      continue;
    }
    const white=available[Math.floor(Math.random()*available.length)];
    let opponents=available.filter(player=>player.id!==white.id);
    if (method==='similar') {
      opponents.sort((a,b)=>Math.abs(a.start-white.start)-Math.abs(b.start-white.start));
      opponents=opponents.slice(0,Math.min(2,opponents.length));
    }
    const black=opponents[Math.floor(Math.random()*opponents.length)];
    pairs.push({white:white.id,black:black.id});
  }
  return pairs;
}
function simulationDialog() {
  const bots=visiblePlayers().filter(player=>player.type==='bot');
  modal('Simulation queue','<p class="dialog-desc">Queue AI matches in this browser. Each pairing swaps colors on the return game.</p>'+
    '<form data-form="simulation"><div class="form-row"><label>Matches<input name="count" type="number" min="1" max="100" value="6" required></label>'+
    '<label>Matchmaking<select name="method"><option value="similar">Similar starting Elo</option><option value="random">Random opponents</option></select></label></div>'+
    '<label>Time control<select name="control">'+controlOptions('classical')+'</select></label>'+
    '<fieldset><legend>Select bots</legend>'+bots.map(player=>'<label class="check-row"><input type="checkbox" name="bots" value="'+esc(player.id)+'" checked> '+flag(player.country)+' '+esc(player.name)+'</label>').join('')+'</fieldset>'+
    '<label class="check-row"><input type="checkbox" name="rated" checked> Ranked games</label>'+cancelFooter('Run queue')+'</form>');
}
let jobWait=0;
function advanceJob() {
  const job=state.job;
  if (!job?.running) return;
  const pair=job.pairs[job.index];
  if (!pair) {job.running=false;save();return;}
  // Never cut off a match that is being played: the queue waits for the board to be free.
  const busy=!state.live.result && state.live.turnStarted!==null && (state.live.moves.length>0||state.live.manual) && pair.gameId!==state.live.id;
  clearTimeout(jobWait);
  if (busy) {
    if (!job.waitingToast) {job.waitingToast=true;toast('Queued \u2014 starts when the current match ends');}
    jobWait=setTimeout(advanceJob,2000);
    return;
  }
  job.waitingToast=false;
  if (pair.gameId===state.live.id && !state.live.result) {
    if (state.live.turnStarted===null) state.live.turnStarted=Date.now();
    save();
    scheduleAI();
    if (viewingMatch()) render();
    return;
  }
  const white=playerById(pair.white), black=playerById(pair.black);
  if (!white || !black) {
    // A removed competitor never blocks the schedule: drop their pairings and carry on.
    const event=state.events.find(entry=>entry.id===job.event);
    if (event) pruneEvent(event);
    job.index++;
    if (job.index>=job.pairs.length) job.running=false;
    save();
    if (job.running) timer=setTimeout(advanceJob,0);
    return;
  }
  const game=newGame(white,black,{control:job.control,rated:job.rated,event:job.event,pairing:pair.id});
  pair.gameId=game.id;
  swapGame(game,true);
}
function beginJob(name, pairs, control, rated, event='') {
  if (state.live.result || state.live.turnStarted===null || !state.live.moves.length) stopPending();
  state.job={name,pairs:pairs.map(pair=>({...pair,gameId:null})),index:0,control,rated,event,running:true};
  advanceJob();
  go(event?'tournaments/'+event:'arena');
}
// Two championships always exist: Ranked characters (Elo moves) and AI engines (fixed scores).
const standing = [
  {key:'ranked',title:'Ranked Championship',rated:true,pool:()=>state.players.filter(p=>p.rankedOf&&!state.players.find(b=>b.id===p.rankedOf)?.engine&&!p.archived)},
  {key:'engines',title:'Engine Championship',rated:false,pool:()=>state.players.filter(p=>p.engine&&!p.melee&&!p.archived).sort((x,y)=>y.start-x.start)}
];
const eventDone = event => event.pairings.every(pair=>state.games.some(game=>game.event===event.id&&game.pairing===pair.id));
// Pairings that name a character who no longer exists can never be played; remove them so the event can finish.
function pruneEvent(event) {
  const alive=id=>state.players.some(player=>player.id===id);
  const before=event.pairings.length;
  event.players=event.players.filter(alive);
  event.pairings=event.pairings.filter(pair=>alive(pair.white)&&alive(pair.black));
  return event.pairings.length!==before;
}
function ensureStanding() {
  let added=false;
  for (const event of state.events) if (pruneEvent(event)) added=true;
  for (const def of standing) {
    const seasons=state.events.filter(event=>event.standing===def.key);
    const latest=seasons.at(-1);
    if (latest && !eventDone(latest)) continue;
    const ids=def.pool().slice(0,24).map(player=>player.id);
    if (ids.length<2) continue;
    state.events.push({id:uid(),name:def.title+' · Season '+(seasons.length+1),format:'Round robin',players:ids,pairings:roundRobin(ids,false),
      control:autoControl(),rated:def.rated,standing:def.key});
    added=true;
  }
  if (added) save();
}
// Keep one championship game playing whenever nothing else is.
let manualPause=false, dogPly=-1, dogGame=null, dogAt=Date.now();
// Watchdog: if the bot-vs-bot main match goes quiet for 12 s (lost timer, dead engine, stray pause), restart its thinking.
setInterval(()=>{
  const game=state.live;
  if (!(autoMain||speedOn) || manualPause || !game || game.result || route==='play') return;
  if (game.white.type!=='bot' || game.black.type!=='bot') return;
  if (game!==dogGame || game.moves.length!==dogPly) {dogGame=game;dogPly=game.moves.length;dogAt=Date.now();return;}
  if (Date.now()-dogAt<12000) return;
  dogAt=Date.now();
  stopPending();
  if (game.turnStarted===null) game.turnStarted=Date.now();
  if (state.job && !state.job.running && state.job.pairs[state.job.index]?.gameId===game.id) state.job.running=true;
  save();
  scheduleAI();
  if (viewingMatch()) render();
},3000);
// Locked fixed-match roster: the 26 Melee characters as they stand today. New or other fixed characters are never picked.
const FIXED_ROSTER=['melee-fox','melee-falco','melee-marth','melee-sheik','melee-jigglypuff','melee-peach','melee-captainfalcon','melee-iceclimbers','melee-drmario','melee-pikachu','melee-samus','melee-ganondorf','melee-luigi','melee-mario','melee-younglink','melee-link','melee-donkeykong','melee-yoshi','melee-zelda','melee-roy','melee-gameandwatch','melee-ness','melee-bowser','melee-kirby','melee-pichu','melee-mewtwo'];
function keepRunning() {
  hideJunk();
  ensureStanding();
  if (route==='play') return;
  // A match the user picked plays through; the auto arena only carries on once it has finished.
  if (state.live?.manual && !state.live.result) return;
  if (state.job?.running || (state.job && state.job.index<state.job.pairs.length && state.job.event && !state.events.some(e=>e.id===state.job.event))) return;
  if (state.live && !state.live.result && state.live.moves.length && (state.live.white.type==='human'||state.live.black.type==='human')) return;
  // Auto off: once the main match is finished, nothing new starts. Auto on: carry on with a ranked pairing of similar Elo.
  if (!autoMain && !speedOn && state.live?.result) return;
  const elo=id=>{const p=playerById(id);return p?ratingStats(state,p,null,null).rating:1200;};
  const last=state.live?.result?(elo(state.live.white.id)+elo(state.live.black.id))/2:null;
  // Arena matches are their own ranked pairings; championships and tournaments never play on this board.
  // Alternate forever: one ranked match (Elo moves, never engines), then one fixed match (Melee characters only).
  // Choose Auto: Players (ranked chessbots + created characters), AI (engines), or Both (alternate, with the Melee roster).
  const mode=autoMode();
  const players=()=>state.players.filter(player=>player.type==='bot'&&!player.archived&&!player.engine&&!player.fixed&&!player.melee&&!state.players.find(base=>base.id===player.rankedOf)?.engine);
  const engines=()=>state.players.filter(player=>player.engine&&!player.melee&&!player.archived);
  const fixedTurn=mode==='ai'||(mode==='both'&&localStorage.getItem('chess-arena-next')==='fixed');
  const pool=mode==='ai' ? engines()
    : fixedTurn ? state.players.filter(player=>FIXED_ROSTER.includes(player.id)&&!player.archived)
    : players();
  if (pool.length<2) return;
  if (mode==='both') localStorage.setItem('chess-arena-next',fixedTurn?'ranked':'fixed');
  const target=last===null?elo(pool[Math.floor(Math.random()*pool.length)].id):last;
  const first=pool[Math.floor(Math.random()*pool.length)];
  if (fixedTurn) {
    // Fixed matches shuffle the locked roster: any two characters, no Elo matching.
    const others=pool.filter(player=>player.id!==first.id);
    const rival=others[Math.floor(Math.random()*others.length)];
    const [w,b]=Math.random()<.5?[first,rival]:[rival,first];
    stopPending();
    state.job={name:mode==='ai'?'AI match':'Fixed match',pairs:[{id:uid(),white:w.id,black:b.id,gameId:null}],index:0,control:autoControl(),rated:false,event:'',arena:true,running:true};
    advanceJob();
    render();
    return;
  }
  const rivals=pool.filter(player=>player.id!==first.id&&player.id.replace(/-ranked$/,'')!==first.id.replace(/-ranked$/,''))
    .sort((x,y)=>Math.abs(elo(x.id)-elo(first.id))-Math.abs(elo(y.id)-elo(first.id)));
  const second=rivals[Math.floor(Math.random()*Math.min(3,rivals.length))];
  if (!second) return;
  const [white,black]=Math.random()<.5?[first,second]:[second,first];
  stopPending();
  state.job={name:fixedTurn?'Fixed match':'Ranked match',pairs:[{id:uid(),white:white.id,black:black.id,gameId:null}],index:0,control:autoControl(),rated:!fixedTurn,event:'',arena:true,running:true};
  advanceJob();
  render();
}
function eventModal() {
  const available=visiblePlayers().filter(player=>player.type==='bot');
  modal('Create tournament','<form data-form="event"><label>Tournament name<input name="name" maxlength="65" required placeholder="Arena Championship"></label>'+
    '<div class="form-row"><label>Format<select name="format"><option>Round robin</option><option>Double round robin</option></select></label>'+
    '<label>Time control<select name="control">'+controlOptions('classical')+'</select></label></div><fieldset><legend>Competitors</legend>'+
    available.filter(player=>!player.id.startsWith('evil-jordan')).map(player=>'<label class="check-row"><input type="checkbox" name="bots" value="'+player.id+'" checked> '+flag(player.country)+' '+esc(player.name)+'</label>').join('')+'</fieldset>'+
    '<label class="check-row"><input type="checkbox" name="rated" checked> Ranked tournament</label>'+cancelFooter('Create tournament')+'</form>');
}
function download(name,data,type) {
  const url=URL.createObjectURL(new Blob([data],{type}));
  const anchor=document.createElement('a');
  anchor.href=url;
  anchor.download=name;
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
}
function suggest() {
  const game=findViewGame();
  if (!game) return;
  const ply=ui.ply ?? game.moves.length;
  const fen=ply?game.moves[ply-1].fen:game.fen;
  const hint=document.querySelector('#suggestion');
  if (hint) hint.textContent='Calculating…';
  const work=()=>{
    if (route.startsWith('arena')||route.startsWith('play')||route.startsWith('history/')) {
      const candidate=chooseMove(fen,{start:2300,style:'Balanced',attrs:{calculation:70,consistency:90,resistance:100}},ply);
      ui.suggestion=candidate?'Candidate: '+candidate.san+' ('+candidate.from+'–'+candidate.to+')':'This position has no legal move.';
      const current=document.querySelector('#suggestion');
      if (current) current.textContent=ui.suggestion;
    }
  };
  setTimeout(work,18);
}
const actions = {
  'board-sound':()=>{
    state.boardSound=!boardSound();
    if (state.boardSound) {
      armBoardAudio().then(()=>{if (boardSound()) playBoardSound('move');});
    }
    save();
    render();
  },
  'watch-game':el=>{watchIndex=Number(el.dataset.index);renderWatchRoom();},
  'sidebar':()=>{if (matchMedia('(max-width:690px)').matches) ui.mobile=!ui.mobile; else ui.compact=!ui.compact;render();},
  'theme':()=>{state.theme=state.theme==='light'?'dark':'light';save();render();},
  'palette':()=>{const list=Object.keys(boardPalettes);state.palette=list[(list.indexOf(state.palette)+1)%list.length];save();render();},
  'fullscreen':()=>{ui.zoom=!ui.zoom;render();},
  'square':el=>moveSquare(el.dataset.square),
  'promote':el=>{dialog.close();if (canPlay()&&ui.selected) afterMove({from:ui.selected,to:el.dataset.to,promotion:el.dataset.piece});},
  'flip':()=>{ui.flip=!ui.flip;render();},
  'tab':el=>{ui.tab=el.dataset.tab;render();},
  'seek':el=>seek(Number(el.dataset.ply)),
  'first':()=>seek(0),
  'last':()=>seek(findViewGame()?.moves.length||0),
  'back':()=>seek((ui.ply ?? findViewGame()?.moves.length ?? 0)-1),
  'forward':()=>seek((ui.ply ?? findViewGame()?.moves.length ?? 0)+1),
  'autoplay':replay,
  'run':()=>{
    if (!viewingMatch()||!mode(state.live)||state.live.result) return;
    if (state.live.turnStarted!==null) {
      manualPause=true;
      pause();
      if (state.job?.running) state.job.running=false;
    } else {
      manualPause=false;
      const job=state.job;
      if (job?.pairs[job.index]?.gameId===state.live.id) job.running=true;
      state.live.turnStarted=Date.now();
      scheduleAI();
    }
    save();
    render();
  },
  'step':()=>{if (!state.live.result && mode(state.live) && state.live.turnStarted===null) askAI();},
  'resign':()=>confirmAction('Resign match?',activeSeat().name+' will forfeit the game.','resign-yes','Resign'),
  'resign-yes':()=>{dialog.close();if (!state.live.result) finish(rules.turn()==='w'?'0-1':'1-0','Resignation');},
  'draw-offer':()=>{
    const other=seat(state.live,opposite(rules.turn()));
    if (other.type==='human') confirmAction('Draw offer',other.name+' can accept and end the match as a draw.','draw-yes','Accept draw');
    else if (rules.history().length>=24 && Math.abs(evaluate(rules))<65) confirmAction('Draw offer',other.name+' accepts the offer in this balanced position.','draw-yes','Confirm draw');
    else toast(other.name+' declined the draw offer.');
  },
  'draw-yes':()=>{dialog.close();finish('1/2-1/2','Draw by agreement');},
  'draw-claim':()=>{if (claimable(rules)) finish('1/2-1/2','Draw claimed');},
  'rematch':()=>{
    const old=state.live;
    const white=playerById(old.black.id),black=playerById(old.white.id);
    if (!white||!black) return;
    dialog.close();
    swapGame(newGame(white,black,{control:old.control,rated:old.rated}),true,route==='arena'?'arena':'play');
  },
  'new-play':()=>newMatch(true),
  'new-match':()=>newMatch(false),
  'auto-mode':el=>{if (autoModes.includes(el.dataset.mode)) {localStorage.setItem('chess-arena-mode',el.dataset.mode);state.autoMode=el.dataset.mode;render();if (autoMain&&state.live?.result) keepRunning();}},
  'toggle-speedrun':()=>{speedOn=!speedOn;localStorage.setItem('chess-arena-speedrun',speedOn?'on':'off');state.speedrun=speedOn;render();if (speedOn) {if (state.live?.result) keepRunning(); else {stopPending();scheduleAI();}}},
  'toggle-auto-main':()=>{autoMain=!autoMain;localStorage.setItem('chess-arena-auto',autoMain?'on':'off');state.autoMain=autoMain;state.autoMode=autoMode();render();if (autoMain) keepRunning();},
  'start-rival':el=>{
    const white=playerById(el.dataset.a),black=playerById(el.dataset.b);
    if (!white||!black) return;
    const rated=!white.engine&&!black.engine&&!white.fixed&&!black.fixed;
    const [w,b]=Math.random()<.5?[white,black]:[black,white];
    const game=newGame(w,b,{control:autoControl(),rated});
    game.manual=true;
    if (state.job) state.job.running=false;
    swapGame(game,true,'arena');
  },
  'go-create':()=>go('create'),
  'go-arena':()=>go('arena'),
  'go-history':()=>go('history'),
  'close-dialog':()=>dialog.close(),
  'edit-player':el=>{const player=playerById(el.dataset.id);if (player && !player.sharedOnly) modal('Edit '+player.name,creatorForm(player));},
  'publish-player':el=>publishProfile(el,true),
  'delete-player':el=>{
    const player=playerById(el.dataset.id);
    if (!player || player.sharedOnly || player.public) return;
    const base=player.rankedOf?playerById(player.rankedOf):player;
    if (base?.public) return toast('Remove it from the community first.');
    if (!confirm('Delete '+(base||player).name+' and its Ranked version? Past games stay in the history.')) return;
    for (const entry of state.players) if (entry.id===(base||player).id || entry.rankedOf===(base||player).id) entry.archived=true;
    save();
    toast('Character deleted');
    go('players');
  },
  'unpublish-player':el=>publishProfile(el,false),
  'random-color':el=>{const form=el.closest('form');form.elements.color.value=randomColor();updatePreview(form);},
  'suggest':suggest,
  'pgn':()=>{const game=findViewGame();if (game) download('chessbrawl-'+game.id+'.pgn',pgnFor(game),'application/x-chess-pgn');},
  'fen':async()=>{
    const game=findViewGame();if (!game) return;
    const ply=ui.ply ?? game.moves.length;
    const fen=ply?game.moves[ply-1].fen:game.fen;
    try {await navigator.clipboard.writeText(fen);toast('FEN copied');}
    catch {modal('Position FEN','<textarea readonly aria-label="Position FEN">'+esc(fen)+'</textarea>');}
  },
  'simulate':simulationDialog,
  'stop-job':()=>{if (state.job) {state.job.running=false;pause();save();render();}},
  'resume-job':()=>{
    if (state.job && state.job.index<state.job.pairs.length) {state.job.running=true;advanceJob();go(state.job.event?'tournaments/'+state.job.event:'arena');}
    else toast('This queue has finished.');
  },
  'new-event':eventModal,
  'run-event':el=>{
    const event=state.events.find(entry=>entry.id===el.dataset.id);
    if (!event) return;
    const pairs=event.pairings.filter(pair=>!state.games.some(game=>game.event===event.id && game.pairing===pair.id));
    if (!pairs.length) return;
    if (state.job?.event===event.id && state.job.index<state.job.pairs.length) {
      state.job.running=true;advanceJob();go('tournaments/'+event.id);
    } else beginJob(event.name,pairs,event.control,event.rated,event.id);
  },
  'import-pgn':()=>modal('Import a PGN','<form data-form="pgn"><label>Paste one completed or partial game<textarea name="text" required rows="6" spellcheck="false"></textarea></label>'+cancelFooter('Import replay')+'</form>'),
  'backup':()=>download('chessbrawl-backup.json',JSON.stringify(inlineImages(state),null,2),'application/json'),
  'restore':()=>modal('Import a backup','<p class="dialog-desc">Importing replaces this browser’s workspace. Export a copy first if you want to keep it.</p><form data-form="restore"><label>Backup file<input name="file" type="file" accept="application/json,.json" required></label>'+cancelFooter('Replace workspace')+'</form>'),
};
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]');
  if (!target || target.disabled) return;
  if (boardSound() && ['square','step','run','promote','autoplay','forward','seek','resign-yes','draw-yes','draw-claim'].includes(target.dataset.action)) {
    armBoardAudio();
  }
  actions[target.dataset.action]?.(target);
});
document.addEventListener('input',event=>{
  const target=event.target;
  if (target.matches('input[data-filter]')) {ui[target.dataset.filter]=target.value;render();return;}
  const form=target.closest('form[data-form=player]');
  if (!form) return;
  if (target.type!=='file') updatePreview(form);
});
document.addEventListener('change',async event=>{
  const target=event.target;
  if (target.matches('form[data-form=match] select[name=white], form[data-form=match] select[name=black]')) {
    if (target.form.dataset.page==='arena' && target.name==='white') restrictOpponents(target.form,matchPlayers(target.form.rated.checked));
    updatePicks(target.form);
  }
  if (target.matches('select[data-auto-control]')) {localStorage.setItem('chess-arena-control',target.value);state.autoControl=target.value;render();return;}
  if (target.matches('input[data-attr]')) target.parentElement.querySelector('output').textContent=target.value;
  if (target.matches('select[data-rival]')) {ui.rivalId=target.value;render();return;}
  if (target.matches('form[data-form=match] input[name=rated]')) {
    const form=target.form, players=matchPlayers(target.checked), bots=players.filter(player=>player.type==='bot');
    const pick=(select,fallback)=>{
      const old=select.value.replace(/-ranked$/,'');
      const match=players.find(player=>player.id.replace(/-ranked$/,'')===old)||players.find(player=>player.id===fallback);
      select.innerHTML=playerOptions(players,match?.id);
    };
    pick(form.white,bots[0]?.id); pick(form.black,bots[1]?.id); if (form.dataset.page==='arena') restrictOpponents(form,players); updatePicks(form);
  }
  if (target.matches('select[data-filter]')) {ui[target.dataset.filter]=target.value;render();}
  if (target.matches('select[data-setting]')) {state[target.dataset.setting]=target.dataset.setting==='speed'?Number(target.value):target.value;save();render();}
  if (target.matches('select[name=style]') && target.form?.dataset.form==='player') {
    for (const {key,value} of styleMeters(target.value)) {
      const slider=target.form.querySelector('[data-attr="'+key+'"]');
      if (!slider) continue;
      slider.value=value;
      slider.parentElement.querySelector('output').textContent=value;
    }
  }
  if (target.type==='file' && target.name==='image') {
    const form=target.closest('form');
    try {form.previewImage=await resizeImage(target.files[0]);updatePreview(form);formError(form,'');}
    catch (error) {form.previewImage='';formError(form,error.message);}
  }
});
document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && ui.zoom && !dialog.open) {ui.zoom=false;render();return;}
  const el=event.target.closest('.square-cell');
  if (!el || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const squares=[...el.closest('.board').querySelectorAll('.square-cell')];
  const current=squares.indexOf(el);
  const offset={ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1}[event.key];
  if ((event.key==='ArrowLeft'&&current%8===0)||(event.key==='ArrowRight'&&current%8===7)) return;
  const next=squares[current+offset];
  if (!next) return;
  el.tabIndex=-1;next.tabIndex=0;
  ui.focusSquare=next.dataset.square;
  next.focus();
});

const formActions = {
  match(form,data) {
    const white=playerById(data.get('white')),black=playerById(data.get('black'));
    if (!white||!black||white.id===black.id) throw Error('Select two different competitors.');
    const fen=data.get('fen').trim()||DEFAULT_POSITION;
    if (fen!==DEFAULT_POSITION&&data.has('rated')) throw Error('Uncheck Ranked match to play from a custom FEN.');
    const game=newGame(white,black,{control:data.get('control'),rated:data.has('rated'),fen});
    game.manual=true;
    if (state.job) state.job.running=false;
    dialog.close();
    swapGame(game,true,form.dataset.page);
  },
  async player(form,data) {
    const name=data.get('name').trim();
    if (!name) throw Error('Enter a player name.');
    const existing=playerById(form.dataset.id);
    if (state.players.some(entry=>entry.id!==existing?.id&&entry.name.toLowerCase()===name.toLowerCase()))
      throw Error('That player name is already in use.');
    const start=existing?.start ?? Number(data.get('start'));
    if (!Number.isInteger(start)||start<100||start>5000) throw Error('Starting Elo must be between 100 and 5000.');
    const upload=data.get('image');
    const image=upload?.size ? storeImage(await resizeImage(upload)) : data.has('removeImage')?'':existing?.image||'';
    const kind=existing?null:data.get('kind');
    const type=existing?.type||(kind==='player'?'human':'bot');
    const engine=existing?!!existing.engine:kind==='ai';
    const requestedStyle=data.get('style');
    const style=type==='bot'?(styles.includes(requestedStyle)?requestedStyle:'Balanced'):'Human';
    const tuned={};
    for (const [key,val] of data.entries()) if (key.startsWith('attr_')) {const n=Math.round(Number(val)); if (n>=1&&n<=100) tuned[key.slice(5)]=n;}
    const attrs=type!=='bot'?null:engine?{...attributesForStyle(style),calculation:99,consistency:96,tactics:95,positional:95,resistance:99}:{...attributesForStyle(style),...tuned};
    const changed=existing && (existing.style!==style||JSON.stringify(existing.attrs)!==JSON.stringify(attrs));
    const id=existing?.id||uid();
    // Keep every field the form does not edit (Ranked link, community flags, archive state...).
    const player={...(existing||{}),id,name,public:existing?.public||false,publishKey:existing?.publishKey,country:data.get('country'),color:data.get('color'),fixed:existing?(existing.fixed||false):type==='bot',engine:engine||undefined,portrait:data.has('removeImage')?undefined:existing?.portrait,bio:data.get('bio').trim(),nickname:data.get('nickname').trim(),
      start,image,type,style,attrs,version:existing?existing.version+Number(!!changed):1};
    if (existing) state.players[state.players.indexOf(existing)]=player;
    else state.players.push(player);
    if (type==='bot' && !engine && !player.rankedOf) syncRankedTwin(player);
    save();
    if (dialog.open) dialog.close();
    go('players/'+id);
    if (!existing || data.has('publish') || player.public) {
      try {
        await syncCharacter(player,true);
        if (route==='players/'+id) render();
        toast('Player saved and published to the community roster.');
      } catch (error) {
        toast('Player saved here. Publishing failed. '+error.message);
      }
    } else toast(existing?'Player profile saved':'Player created');
  },
  simulation(form,data) {
    const selection=data.getAll('bots');
    const count=Number(data.get('count'));
    if (selection.length<2) throw Error('Choose at least two bots.');
    if (!Number.isInteger(count)||count<1||count>100) throw Error('Choose between 1 and 100 matches.');
    const pairs=buildQueue(count,selection,data.get('method'));
    dialog.close();
    beginJob('Simulation queue',pairs,data.get('control'),data.has('rated'));
  },
  event(form,data) {
    const selected=data.getAll('bots').filter(id=>!id.startsWith('evil-jordan'));
    const name=data.get('name').trim();
    if (selected.length<2||!name) throw Error('Enter a name and select at least two competitors.');
    if (selected.length>24) throw Error('Choose up to 24 competitors.');
    const format=data.get('format');
    const event={id:uid(),name,format,players:selected,pairings:roundRobin(selected,format==='Double round robin'),
      control:data.get('control'),rated:data.has('rated')};
    state.events.push(event);
    save();dialog.close();go('tournaments/'+event.id);
  },
  pgn(form,data) {
    const text=data.get('text').trim();
    if (!text||text.length>150000) throw Error('Paste one PGN of up to 150,000 characters.');
    const imported=new Chess();
    imported.loadPgn(text);
    const history=imported.history({verbose:true});
    if (!history.length) throw Error('No legal moves were found in the PGN.');
    const tags=imported.getHeaders();
    const white={id:uid(),name:(tags.White||'White').slice(0,48),country:'XX',color:randomColor(),start:1200,type:'human',version:1};
    const black={...white,id:uid(),name:(tags.Black||'Black').slice(0,48),color:randomColor()};
    const game=newGame(white,black,{fen:history[0].before,control:'unlimited',rated:false});
    const board=new Chess(game.fen);
    for (const move of history) {appendMove(game,board,move,null,0);game.moves.at(-1).eval=evaluate(board);}
    const result=['0-1','1-0','1/2-1/2'].includes(tags.Result)?tags.Result:'*';
    game.result=result;game.reason='Imported PGN';game.changes={};game.finished=new Date().toISOString();
    state.games.push(game);save();dialog.close();go('history/'+game.id);
  },
  async restore(form,data) {
    const file=data.get('file');
    if (!file?.size||file.size>12_000_000) throw Error('Choose an Arena backup smaller than 12 MB.');
    const backup=JSON.parse(await file.text());
    if (!Array.isArray(backup.players)||!Array.isArray(backup.games)||!Array.isArray(backup.events)||!backup.live||
        !['light','dark'].includes(backup.theme)||!(backup.palette==='iris'||Object.hasOwn(boardPalettes,backup.palette))) throw Error('This is not a ChessBrawl backup.');
    if (!backup.players.some(player=>player.id==='local') || !backup.players.every(player=>typeof player.id==='string' &&
      typeof player.name==='string' && countryCodes.includes(player.country) && ['bot','human'].includes(player.type) && Number.isInteger(player.start)))
      throw Error('This backup has invalid player records.');
    const imported=loadGame(backup.live);
    for (const game of backup.games) loadGame(game);
    stopPending();
    state=applyForestRelease(backup,forestLink);rules=imported;
    pauseGame(state.live,rules.turn());
    if (state.job) state.job.running=false;
    save();dialog.close();go('settings');toast('Workspace restored');
  },
};
document.addEventListener('submit',async event=>{
  const form=event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  const submit=form.querySelector('[type=submit]');
  if (submit?.disabled) return;
  if (boardSound() && ['match','simulation'].includes(form.dataset.form)) armBoardAudio();
  const data=new FormData(form);
  if (submit) submit.disabled=true;
  try { await formActions[form.dataset.form](form,data); }
  catch (error) {formError(form,error.message);}
  finally {if (submit) submit.disabled=false;}
});
window.addEventListener('pagehide',()=>{
  if (!state.live.result && mode(state.live)) {
    pauseGame(state.live,rules.turn());
    if (state.job) state.job.running=false;
    save();
  }
});
state.autoMain=autoMain;state.autoMode=autoMode();state.speedrun=speedOn;state.autoControl=autoControl();
const syncLive=()=>{
  if (!watchRoom) return;
  if (watchRoom.matches.ratings) state.liveRatings=watchRoom.matches.ratings;
  if (watchRoom.matches.records) state.liveRecords=watchRoom.matches.records;
};
watchRoom=createWatchRoom(playerById,()=>{syncLive();renderWatchRoom();if (/^(rankings|players|home|countries)/.test(route)) render();});
render();
setInterval(()=>{if (route==='arena'&&!document.hidden) watchRoom.tick();},5000);
refreshCommunity();
let lastCommunity=Date.now();
const refreshSoon=()=>{if (Date.now()-lastCommunity<90000) return;lastCommunity=Date.now();refreshCommunity();};
window.addEventListener('focus',refreshSoon);
setInterval(()=>{if (!document.hidden) refreshSoon();},60000);
if (!state.live.result && state.live.turnStarted!==null) {tick();scheduleAI();}
else if (state.job?.running) advanceJob();
hideJunk();
setTimeout(keepRunning,2500);
setInterval(()=>{if (!document.hidden) keepRunning();},15000);
// Speedrun finishes matches in seconds, so check for the next one every second.
setInterval(()=>{if (speedOn && state.live?.result && !document.hidden) keepRunning();},1000);

// The championship card repaints the moment its game changes (not on the 5 s cadence).
let liveSig='';
setInterval(()=>{
  if (route!=='arena'||document.hidden) return;
  const el=root.querySelector('#watch-live'), g=state.live;
  if (!el||!g) return;
  const sig=g.id+':'+g.moves.length+':'+(g.result||'');
  if (sig===liveSig) return;
  liveSig=sig;
  el.outerHTML=liveCardHtml(g,state.palette);
},500);

// Browsers keep audio locked until a gesture: arm the main match's board sounds on the first click, tap or key press.
for (const type of ['pointerdown','keydown','touchstart']) {
  document.addEventListener(type,()=>{if (boardSound()) armBoardAudio();},{passive:true});
}
// The desktop app allows autoplay, so arm the sounds at once (and keep trying until the context is running).
{
  const tryArm=()=>{if (boardSound() && globalThis.chessAudio?.state()!=='running') armBoardAudio();};
  tryArm();
  const armTimer=setInterval(()=>{tryArm();if (globalThis.chessAudio?.state()==='running') clearInterval(armTimer);},2000);
}
