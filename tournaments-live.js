// The two 24/7 tournaments shown on the Tournaments page. The server job plays a ply every 10 s; this page
// fetches the recording and steps each board one ply every 3 s, updating in place (never re-rendering the page).
import {Chess} from './core.js?v=elo-13';
const SITE_FEED='https://buddyboy2007.github.io/chess-arena-play/data/tournaments.json';
const STEP=3000, FETCH=30000;
const esc=text=>String(text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let focus=null, opts={}, data=null, fetchedAt=0, timer=null, host=null, lookup=()=>null, assetOf=p=>'./assets/'+p;

async function load() {
  fetchedAt=Date.now();
  const stamp='?t='+Math.floor(Date.now()/30000), onSite=location.hostname.endsWith('github.io');
  let response=null;
  if (!onSite) try {response=await fetch(SITE_FEED+stamp,{cache:'no-store'});} catch {response=null;}
  if (!response?.ok) response=await fetch('./data/tournaments.json'+stamp,{cache:'no-store'});
  if (!response.ok) return;
  data=await response.json();
}
// The recording is stamped with when each ply should appear; show whatever the clock says is current.
function nowGame(t) {
  const now=Date.now(), list=t.timeline||(t.current?[t.current]:[]);
  let game=list[0];
  for (const g of list) if (g.moves.length && g.moves[0].at<=now) game=g;
  return game;
}
function position(t) {
  const g=nowGame(t), now=Date.now(), game=new Chess();
  if (!g) return {g:null};
  let last=null, count=0;
  for (const m of g.moves) { if (m.at>now) break; last=game.move({from:m.from,to:m.to,promotion:m.promotion}); count++; }
  return {game,last,count,g};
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
function standingsHTML(t,detail) {
  const rows=Object.entries(t.standings).sort((a,b)=>b[1].pts-a[1].pts).slice(0,detail?50:3);
  return rows.length?rows.map(([id,row],i)=>'<span>'+(i+1)+'. '+esc(name(id))+(detail?' <em class="muted">'+row.w+'W '+row.l+'L '+row.d+'D</em>':'')+'<b>'+row.pts+' pts</b></span>').join(''):'<span class="muted">Standings appear after the first game.</span>';
}
function recentHTML(t) {
  const rows=(t.recent||[]).slice().reverse().slice(0,30);
  return '<h4>Recent games</h4><div class="lt-table">'+(rows.length?rows.map(r=>'<span>'+esc(name(r.white))+' vs. '+esc(name(r.black))+'<b>'+esc(r.result)+' · '+esc(r.reason)+' · '+r.moves+' plies</b></span>').join(''):'<span class="muted">No finished games yet.</span>')+'</div>';
}
function card(t) {
  const detail=!!focus;
  return '<article class="card lt-card'+(detail?' lt-detail':'')+'" data-lt="'+esc(t.id)+'"><header><h3>'+(detail?esc(t.name):'<a href="#tournaments/live-'+esc(t.id)+'">'+esc(t.name)+'</a>')+'</h3><span class="lt-live"><b></b>LIVE · 24/7</span></header>'+
    '<div class="lt-stage"><div class="lt-w"></div><div class="lt-board" role="img" aria-label="Live board for '+esc(t.name)+'"></div><div class="lt-b"></div></div>'+
    '<p class="lt-info"></p>'+(detail?'':'<a class="lt-open" href="#tournaments/live-'+esc(t.id)+'">Open tournament →</a>')+
    '<div class="lt-table">'+standingsHTML(t,detail)+'</div>'+(detail?'<div class="lt-recent">'+recentHTML(t)+'</div>':'')+'</article>';
}
const cards=()=>focus&&opts.renderDetail?'':data.tournaments.filter(t=>!focus||t.id===focus).map(card).join('')||'<p class="muted">Tournament not found.</p>';
function paintDetail() {
  const t=data.tournaments.find(x=>x.id===focus);
  if (!t) {host.innerHTML='<p class="muted">Tournament not found.</p>';return;}
  const pos=position(t);if (!pos.g) return;
  const key=pos.g.white+pos.g.black+pos.g.start+':'+pos.count+':'+t.games;
  if (host.dataset.key===key) return;
  host.dataset.key=key;
  const scroll=host.querySelector('.move-list')?.scrollTop||0;
  host.innerHTML=opts.renderDetail(t,pos.g,pos.count)+'<section class="card lt-extra"><div><h4>Standings</h4><div class="lt-table">'+standingsHTML(t,true)+'</div></div>'+recentHTML(t)+'</section>';
  const ml=host.querySelector('.move-list');if (ml) ml.scrollTop=scroll||ml.scrollHeight;
}
function paint() {
  if (!data||!host?.isConnected) return;
  if (focus&&opts.renderDetail) return paintDetail();
  for (const t of data.tournaments) {
    if (focus&&t.id!==focus) continue;
    const el=host.querySelector('[data-lt="'+t.id+'"]');
    if (!el) continue;
    const pos=position(t);if (!pos.g) continue;const {game,last,count,g}=pos, total=g.moves.length, cur=g;
    el.querySelector('.lt-board').innerHTML=boardHTML(game,last);
    const w=el.querySelector('.lt-w'), b=el.querySelector('.lt-b'), key=cur.white+cur.black+cur.start;
    if (el.dataset.sides!==key) {el.dataset.sides=key;w.innerHTML=side(t,cur.white,'White');b.innerHTML=side(t,cur.black,'Black');}
    const tb=el.querySelector(':scope > .lt-table');if (tb) tb.innerHTML=standingsHTML(t,!!focus);
    const rc=el.querySelector('.lt-recent');if (rc) rc.innerHTML=recentHTML(t);
    el.querySelector('.lt-info').textContent='Move '+Math.ceil(count/2)+(last?' · '+last.san:'')+' · '+t.games+' games played'+(cur.result&&count>=total?' · '+cur.result+' '+cur.reason:'');
  }
}
async function tick() {
  if (!host?.isConnected) {clearInterval(timer);timer=null;return;}
  if (document.hidden) return;
  if (!data||Date.now()-fetchedAt>FETCH) {try {await load();} catch {}}
  paint();
}
// Fills the placeholder on the Tournaments page; safe to call after every render.
export function mountLiveTournaments(element,options) {
  host=element;opts=options;focus=options.focus||null;lookup=options.lookup;assetOf=options.asset;
  host.innerHTML=data?cards():'<p class="muted">Loading live tournaments…</p>';
  const start=async()=>{
    if (!data) {try {await load();} catch {}}
    if (!host?.isConnected) return;
    if (data) {host.innerHTML=cards();paint();}
    else host.innerHTML='<p class="muted">Live tournaments are not available yet.</p>';
  };
  if (data) {host.innerHTML=cards();paint();} else start();
  clearInterval(timer);timer=setInterval(tick,1000);
}
