// The two 24/7 tournaments shown on the Tournaments page. The server job plays a ply every 10 s; this page
// fetches the recording and steps each board one ply every 10 s, updating in place (never re-rendering the page).
import {Chess} from './core.js?v=elo-11';
const SITE_FEED='https://buddyboy2007.github.io/chess-arena-play/data/tournaments.json';
const STEP=10000, FETCH=30000;
const esc=text=>String(text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let opts={}, data=null, shown={}, fetchedAt=0, timer=null, host=null, lookup=()=>null, assetOf=p=>'./assets/'+p;

async function load() {
  fetchedAt=Date.now();
  const stamp='?t='+Math.floor(Date.now()/30000), onSite=location.hostname.endsWith('github.io');
  let response=null;
  if (!onSite) try {response=await fetch(SITE_FEED+stamp,{cache:'no-store'});} catch {response=null;}
  if (!response?.ok) response=await fetch('./data/tournaments.json'+stamp,{cache:'no-store'});
  if (!response.ok) return;
  const next=await response.json();
  for (const t of next.tournaments) {
    const key=t.current.white+'|'+t.current.black+'|'+t.current.started, was=shown[t.id];
    if (!was || was.key!==key) shown[t.id]={key,ply:was?0:Math.max(0,t.current.moves.length-1)};
  }
  data=next;
}
function position(t) {
  const game=new Chess(), count=Math.min(shown[t.id].ply,t.current.moves.length);
  let last=null;
  for (let i=0;i<count;i++) { const m=t.current.moves[i]; last=game.move({from:m.from,to:m.to,promotion:m.promotion}); }
  return {game,last,count};
}
function name(id) { return lookup(id)?.name||id; }
function side(t,id,color) {
  const p=lookup(id);
  if (!p) return '<div class="lt-side"><strong>'+esc(id)+'</strong></div>';
  const attrs=p.attrs||{}, meters=opts.meters?opts.meters(p.style).map(({key,label,value})=>{const n=Math.round(attrs[key]??value);return '<span class="lt-stat"><em>'+esc(label)+'</em><i><b style="width:'+n+'%"></b></i><u>'+n+'</u></span>';}).join(''):'';
  const elo=Math.round(opts.rating?.(p)??p.start??1200), row=t.standings[id]||{w:0,d:0,l:0,pts:0};
  return '<div class="lt-side"><div class="lt-chip">'+(opts.avatar?opts.avatar(p,'big'):'')+'</div><strong>'+esc(p.name)+'</strong><span class="lt-sub">'+color+' · '+esc(p.style||'Balanced')+'</span>'+
    '<span class="lt-sub">'+elo+' Elo'+(opts.tier?' · '+esc(opts.tier(elo)):'')+'</span><span class="lt-rec">'+row.w+'W – '+row.l+'L – '+row.d+'D</span><div class="lt-stats">'+meters+'</div></div>';
}
function boardHTML(game,last) {
  let out='';
  game.board().forEach((row,r)=>row.forEach((piece,c)=>{
    const sq='abcdefgh'[c]+(8-r), mark=last&&(last.from===sq||last.to===sq)?' hit':'';
    out+='<i class="lt-sq '+((r+c)%2?'dk':'lt')+mark+'">'+(piece?'<img src="'+assetOf('pieces/'+piece.color+piece.type.toUpperCase()+'.png')+'" alt="">':'')+'</i>';
  }));
  return out;
}
function card(t) {
  const standings=Object.entries(t.standings).sort((a,b)=>b[1].pts-a[1].pts).slice(0,3);
  return '<article class="card lt-card" data-lt="'+esc(t.id)+'"><header><h3>'+esc(t.name)+'</h3><span class="lt-live"><b></b>LIVE · 24/7</span></header>'+
    '<div class="lt-stage"><div class="lt-w"></div><div class="lt-board" role="img" aria-label="Live board for '+esc(t.name)+'"></div><div class="lt-b"></div></div>'+
    '<p class="lt-info"></p>'+
    '<div class="lt-table">'+(standings.length?standings.map(([id,row],i)=>'<span>'+(i+1)+'. '+esc(name(id))+'<b>'+row.pts+' pts</b></span>').join(''):'<span class="muted">Standings appear after the first game.</span>')+'</div></article>';
}
function paint() {
  if (!data||!host?.isConnected) return;
  for (const t of data.tournaments) {
    const el=host.querySelector('[data-lt="'+t.id+'"]');
    if (!el) continue;
    const {game,last,count}=position(t), total=t.current.moves.length;
    el.querySelector('.lt-board').innerHTML=boardHTML(game,last);
    const w=el.querySelector('.lt-w'), b=el.querySelector('.lt-b'), key=t.current.white+t.current.black+t.games;
    if (el.dataset.sides!==key) {el.dataset.sides=key;w.innerHTML=side(t,t.current.white,'White');b.innerHTML=side(t,t.current.black,'Black');}
    el.querySelector('.lt-info').textContent='Move '+Math.ceil(count/2)+(last?' · '+last.san:'')+' · '+t.games+' games played'+(t.current.result&&count>=total?' · '+t.current.result+' '+t.current.reason:'');
  }
}
async function tick() {
  if (!host?.isConnected) {clearInterval(timer);timer=null;return;}
  if (document.hidden) return;
  if (!data||Date.now()-fetchedAt>FETCH) {try {await load();} catch {}}
  if (!data) return;
  for (const t of data.tournaments) {
    const s=shown[t.id];
    if (s.ply<t.current.moves.length) s.ply++;
  }
  paint();
}
// Fills the placeholder on the Tournaments page; safe to call after every render.
export function mountLiveTournaments(element,options) {
  host=element;opts=options;lookup=options.lookup;assetOf=options.asset;
  host.innerHTML=data?data.tournaments.map(card).join(''):'<p class="muted">Loading live tournaments…</p>';
  const start=async()=>{
    if (!data) {try {await load();} catch {}}
    if (!host?.isConnected) return;
    if (data) {host.innerHTML=data.tournaments.map(card).join('');paint();}
    else host.innerHTML='<p class="muted">Live tournaments are not available yet.</p>';
  };
  if (data) {host.innerHTML=data.tournaments.map(card).join('');paint();} else start();
  clearInterval(timer);timer=setInterval(tick,STEP);
}
