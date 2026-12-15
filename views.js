import {styleMeters,attributesForStyle} from './playstyles.js?v=styles-2';
import {imageSrc} from './images.js?v=img-2';
import {sideIntents} from './intents.js?v=intent-1';
import {boardPalettes} from './board-theme.js?v=forest-3';
import {icons} from './icons.js';
import {engineBios, engineOrigins, engineLogos, smashIds, Chess, styles, presets, remaining, openingFor, tier, poolFor, ratingStats, rankedEloLocked, claimable, scoreOf, ARCHIVE_TABS, archiveCategory, matchDiff, scoutReport} from './core.js?v=cat-1-s-a-x-t-e-h-d-k-b-p-q-r-s-u-w-i-c-b';
import {evaluate, gradeLabels} from './engine.js';
import {portraitInfo} from './portraits.js';
import {canPublish} from './community.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[char]));
export const symbol = name => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name] || icons.square)+'</svg>';
export const asset = path => (globalThis.ARENA_ASSETS?.[path] || './assets/'+path+(path.startsWith('pieces/')?'?set=forest':''));
export const fmt = value => new Intl.NumberFormat('en-US').format(value);
export const btn = (action, name, icon, cls = '', extra = '') => '<button type="button" class="button '+cls+'" data-action="'+action+'" '+extra+'>'+ (icon ? symbol(icon) : '') + esc(name)+'</button>';
export const iconBtn = (action, name, icon, extra = '') => '<button type="button" class="icon-btn" data-action="'+action+'" aria-label="'+esc(name)+'" title="'+esc(name)+'" '+extra+'>'+symbol(icon)+'</button>';
export const flag = code => !code || code === 'XX' ? '🌐' : Array.from(code).map(c => String.fromCodePoint(127397+c.charCodeAt(0))).join('');
const displayNames = new Intl.DisplayNames(['en'],{type:'region'});
export const countryName = code => !code || code === 'XX' ? 'International' : displayNames.of(code);
const isoCodes = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
export const countryCodes = ['XX', ...isoCodes.sort((a,b) => countryName(a).localeCompare(countryName(b)))];
export const countryOptions = selected => countryCodes.map(code=>option(code,flag(code)+' '+countryName(code),selected)).join('');
export const initials = name => name.replace(/\s*\(.*\)\s*$/,'').trim().split(/\s+/).slice(0,2).map(word => Array.from(word)[0]).join('').toUpperCase().slice(0,3);
// AI engines get a generated emblem (chip with the engine's initials) and a CPU mark.
function engineLogo(player) {
  let hash=0; for (const ch of player.name) hash=(hash*31+ch.charCodeAt(0))>>>0;
  const hue=hash%360, text=esc(engineInitials(player.name));
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl('+hue+',62%,38%)"/><stop offset="1" stop-color="hsl('+((hue+40)%360)+',70%,22%)"/></linearGradient></defs>'+
    '<rect width="64" height="64" rx="10" fill="url(#g)"/><g stroke="#ffffffcc" stroke-width="3" stroke-linecap="round">'+[14,25,36,47].map(n=>'<path d="M'+n+' 4v7M'+n+' 53v7M4 '+n+'h7M53 '+n+'h7"/>').join('')+'</g>'+
    '<rect x="13" y="13" width="38" height="38" rx="6" fill="#0d1220" stroke="#ffffff99" stroke-width="2"/><text x="32" y="39" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="'+(text.length>2?15:19)+'" fill="#fff">'+text+'</text></svg>';
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
}
const engineInitials = name => { const words=name.replace(/[^A-Za-z0-9 ]/g,'').trim().split(/\s+/); return (words.length>1?words.map(w=>w[0]).join(''):name.slice(0,2)).slice(0,3); };
const logoIds = new Set([...engineLogos,...smashIds]);
// Every character without a picture gets a generated portrait badge (cached, so it is built once).
const badgeCache = new Map();
function badgeArt(player,color) {
  const key=player.id+'|'+player.name+'|'+color;
  let url=badgeCache.get(key);
  if (url) return url;
  let hash=0; for (const ch of player.name) hash=(hash*31+ch.charCodeAt(0))>>>0;
  const shape=hash%3, text=esc(initials(player.name));
  const star=shape===0?'<path d="M32 6l6 14 15 1-11 10 4 15-14-8-14 8 4-15-11-10 15-1z" fill="#ffffff22"/>':shape===1?'<circle cx="32" cy="32" r="24" fill="none" stroke="#ffffff30" stroke-width="5"/>':'<path d="M32 4l26 28-26 28L6 32z" fill="#ffffff22"/>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx=".3" cy=".25" r="1"><stop offset="0" stop-color="'+color+'"/><stop offset="1" stop-color="#0d1220"/></radialGradient></defs><rect width="64" height="64" fill="url(#g)"/>'+star+
    '<text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="'+(text.length>2?21:26)+'" fill="#fff" stroke="#00000055" stroke-width="1">'+text+'</text></svg>';
  url='data:image/svg+xml;utf8,'+encodeURIComponent(svg);
  badgeCache.set(key,url);
  return url;
}
export function avatar(player, classes = '') {
  const color = /^#[0-9a-f]{6}$/i.test(player.color) ? player.color : '#754bec';
  const image = imageSrc(player.image);
  const portrait = portraitInfo(player.portrait);
  const provided = portrait ? '<span class="art" style="background-image:url(\''+asset(portrait.path)+'\');background-size:'+portrait.sizing+';background-position:'+portrait.position+'"></span>' : esc(initials(player.name));
  if (player.engine && !image) return '<span class="avatar cpu '+classes+'" aria-hidden="true" style="--avatar:'+color+'"><img src="'+(logoIds.has(player.id)?asset('ai/'+player.id+'.png'):engineLogo(player))+'" alt="" onerror="this.onerror=null;this.src=this.dataset.f" data-f="'+engineLogo(player)+'"><i class="cpu-mark">'+(player.llm?'LLM':'CPU')+'</i></span>';
  return '<span class="avatar '+(player.engine?'cpu ':'')+classes+'" aria-hidden="true" style="--avatar:'+color+'">'+(image ? '<img src="'+image+'" alt="" decoding="async">' : portrait ? provided : '<img src="'+badgeArt(player,color)+'" alt="" decoding="async">')+(player.engine?'<i class="cpu-mark">'+(player.llm?'LLM':'CPU')+'</i>':'')+'</span>';
}
export const option = (value,label,selected) => '<option value="'+esc(value)+'"'+(value === selected?' selected':'')+'>'+esc(label)+'</option>';
export const controlOptions = selected => Object.entries(presets).map(([id,[name,sec,inc]])=>option(id,name+(sec === null ? '' : ' · '+(sec>=60?sec/60+'m':sec+'s')+(inc?' + '+inc+'s':'')),selected)).join('');
export const playerOptions = (players, selected) => players.map(player=>option(player.id,flag(player.country)+' '+player.name,selected)).join('');
export const pageHead = (title,subtitle,action = '') => '<div class="page-head"><div><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></div>'+action+'</div>';
// Every tier has its own colour (X gold, S reds, A oranges, B greens, C blues, D purples, F greys).
const tierHue = {X:['#f5c518','#2b2200'],'S+':['#e11d48','#fff'],S:['#ef4444','#fff'],'S−':['#f87171','#3a0a0a'],'A+':['#ea580c','#fff'],A:['#f97316','#fff'],'A−':['#fb923c','#3a1a00'],
  'B+':['#15803d','#fff'],B:['#22c55e','#052e12'],'B−':['#86efac','#052e12'],'C+':['#0e7490','#fff'],C:['#06b6d4','#032a33'],'C−':['#67e8f9','#032a33'],
  'D+':['#6d28d9','#fff'],D:['#8b5cf6','#fff'],'D−':['#c4b5fd','#2a1760'],'F+':['#6b7280','#fff'],F:['#9ca3af','#1f2937']};
export const pill = (text,type = '') => {
  const c = type==='violet' && tierHue[text];
  return '<span class="pill '+type+'"'+(c?' style="background:'+c[0]+';color:'+c[1]+';border-color:transparent"':'')+'>'+esc(text)+'</span>';
};
export const empty = (icon,heading,description,button = '') => '<div class="empty">'+symbol(icon)+'<h3>'+esc(heading)+'</h3><p>'+esc(description)+'</p>'+button+'</div>';
const repository = 'https://github.com/Buddyboy2007/chess-arena-play';

const nav = [
  ['Play & watch', [['home','Overview','house'],['play','Play','swords'],['arena','AI Arena','radio'],['rival','Closest match','target'],['history','Match history','archive'],['archive','Archive','book-open']]],
  ['Competition', [['players','Players','users'],['create','Create player','wand-sparkles'],['rankings','Rankings','chart-no-axes-column'],['tournaments','Tournaments','trophy'],['countries','Countries','globe']]]
];
export function shell(route, state, ui, view) {
  const active = route.split('/')[0];
  const heading = nav.flatMap(group => group[1]).find(section=>section[0]===active)?.[1] || 'Settings';
  const navLink = ([page,label,icon]) => '<a class="nav-link '+(page===active?'active':'')+'" href="#'+page+'" title="'+label+'" '+(page===active?'aria-current="page"':'')+'>'+symbol(icon)+'<span class="nav-label">'+label+'</span></a>';
  return '<div class="layout '+(ui.compact?'compact ':'')+(ui.mobile?'mobile-open':'')+'">'+
    '<aside class="sidebar"><a class="brand" href="#home"><span class="brand-mark"><img src="'+asset('crown.png')+'" alt=""></span><span class="brand-name">ChessBrawl</span></a>'+
    nav.map(([title,links])=>'<div class="nav-group"><div class="nav-caption">'+title+'</div>'+links.map(navLink).join('')+'</div>').join('')+
    '<div class="sidebar-end">'+navLink(['settings','Settings','settings'])+'<div class="sidebar-foot"><span class="status-dot"></span><span>Local workspace</span></div></div></aside>'+
    '<div class="content"><header class="topbar"><div class="topgroup">'+iconBtn('sidebar','Toggle navigation','panel-left','aria-expanded="'+(!ui.compact || ui.mobile)+'"')+'<span class="topdiv"></span><span class="crumb">'+heading+'</span></div>'+
    '<div class="topgroup right"><a class="dl-btn" href="'+repository+'/releases/latest/download/ChessBrawl-1.0.0-win.exe" title="Download for Windows">'+symbol('download')+'<span>Windows</span></a><a class="dl-btn" href="'+repository+'/releases/latest/download/ChessBrawl-1.0.0-linux.AppImage" title="Download for Linux">'+symbol('download')+'<span>Linux</span></a><a class="icon-btn" href="'+repository+'" target="_blank" rel="noopener noreferrer" aria-label="GitHub repository" title="GitHub repository">'+symbol('github')+'</a>'+
    iconBtn('theme',state.theme==='light'?'Switch to dark theme':'Switch to light theme',state.theme==='light'?'moon':'sun')+'<span class="topdiv"></span><a href="#settings" aria-label="Local workspace settings" title="Local workspace settings">'+avatar(state.players.find(player=>player.id==='local'),'tiny')+'</a></div></header>'+
    '<main id="main" tabindex="-1">'+view+'</main></div></div>';
}
function shownGame(game, ui) {
  const ply = Math.max(0,Math.min(game.moves.length,ui.ply ?? game.moves.length));
  const pos = ply ? game.moves[ply-1].fen : game.fen;
  const board = new Chess(pos);
  return {board,ply,move:game.moves[ply-1],score:(game.moves[ply-1]?.eval ?? evaluate(board))/100};
}
export const scoreText = number => (number > .005 ? '+' : '')+(Math.abs(number) < .005 ? 0 : number).toFixed(2);
const evalPercent = number => Math.max(7,Math.min(93,50+number*7));

const names = {p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
function boardView(ui, display, palette, humanTurn, watch = false, boardLabel = watch ? 'Spectator chess board' : 'Chess board') {
  const {board,move,score} = display;
  const files = ui.flip ? 'hgfedcba' : 'abcdefgh';
  const ranks = ui.flip ? '12345678' : '87654321';
  const destinations = new Set(ui.selected ? board.moves({square:ui.selected,verbose:true}).map(m=>m.to) : []);
  const cells = [];
  for (const [y,rank] of [...ranks].entries()) {
    for (const [x,file] of [...files].entries()) {
      const square = file+rank;
      const piece = board.get(square);
      const draggable = humanTurn && piece?.color===board.turn();
      const cls = ['square-cell'];
      if ((x+y)%2) cls.push('dark');
      if (piece) cls.push('occupied');
      if (move && (move.from===square || move.to===square)) cls.push('last');
      if (move?.to===square && move.grade) cls.push('g-'+move.grade);
      if (destinations.has(square)) cls.push('legal');
      if (piece?.type==='k' && piece?.color===board.turn() && board.isCheck()) cls.push('check');
      const label = square+(piece?' '+(piece.color==='w'?'White':'Black')+' '+names[piece.type]:'');
      const marker = move?.to===square && move.grade ? gradeTag(move.grade,true)+'<span class="pword pw-'+move.grade+'">'+esc(gradeLabels[move.grade][0])+'</span>' : '';
      const contents=(piece?'<img src="'+asset('pieces/'+piece.color+piece.type.toUpperCase()+'.png')+'" alt="" draggable="false">':'')+
        marker+(x===0?'<b class="coord-rank">'+rank+'</b>':'')+(y===7?'<b class="coord-file">'+file+'</b>':'');
      cells.push(watch?'<div class="'+cls.join(' ')+'" title="'+label+'">'+contents+'</div>':
        '<button type="button" data-action="square" data-square="'+square+'" data-draggable="'+draggable+'" class="'+cls.join(' ')+'" aria-label="'+label+'" aria-pressed="'+(ui.selected===square)+'" tabindex="'+((ui.focusSquare || 'e2')===square?'0':'-1')+'">'+contents+'</button>');
    }
  }
  return '<div class="board-area"><div class="eval-rail" role="img" aria-label="White evaluation '+scoreText(score)+'"><span style="height:'+evalPercent(score)+'%"></span><b>'+scoreText(score)+'</b></div>'+
    '<div class="board-frame"><div class="board" role="group" aria-label="'+esc(boardLabel)+'" data-palette="'+palette+'">'+cells.join('')+'</div></div></div>';
}
export function clockText(time) {
  if (time === null) return '∞';
  const seconds = Math.ceil(time/1000);
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
function seatBar(state, game, color, board, bottom = false) {
  const seat = color==='w' ? game.white : game.black;
  // The seat is a copy taken when the match began; show the player's current picture, portrait and colour.
  const known = state.players.find(entry=>entry.id===seat.id);
  const player = known ? {...seat,image:known.image,portrait:known.portrait,color:known.color} : seat;
  const rating = game.changes?.[player.id]?.before ?? ratingStats(state,player,game.control,poolFor(game)).rating;
  const turn = !game.result && board.turn()===color;
  const time = turn ? remaining(game,color) : game.clocks[color];
  const col = /^#[0-9a-f]{6}$/i.test(player.color) ? player.color : '#754bec';
  const stats = ratingStats(state,player,null,null);
  const attrs = player.attrs || attributesForStyle(player.style);
  const mini = styleMeters(player.style).map(({key,label,value})=>{const n=Math.round(attrs[key]??value);return '<span class="seat-stat" title="'+esc(label)+' '+n+'"><em>'+esc(label.split(' ')[0].slice(0,3))+'</em><i><b style="width:'+n+'%"></b></i></span>';}).join('');
  return '<div class="player-bar seat-preview '+(bottom?'bottom':'')+'" style="--pc:'+col+'"><span class="seat-art">'+avatar(player,'big')+'</span><div class="player-copy"><strong>'+
    '<span class="name">'+esc(player.name)+'</span><span class="flag" title="'+esc(countryName(player.country))+'">'+flag(player.country)+'</span></strong>'+
    '<div class="player-meta">'+(player.engine?(player.llm?'AI · LLM':'AI · CPU'):'Player')+' <span aria-hidden="true">·</span> '+esc(player.style||'Balanced')+' · '+esc(tier(Math.round(rating)))+' · '+fmt(rating)+' Elo'+(player.fixed?' · Fixed':rankedEloLocked(player)?' · Ranked · Locked':player.rankedOf?' · Ranked':'')+'</div>'+
    '<div class="seat-record">'+stats.wins+'W \u2013 '+stats.losses+'L \u2013 '+stats.draws+'D</div><div class="seat-stats">'+mini+'</div></div>'+
    '<time data-clock="'+color+'" class="clock '+(turn?'active ':'')+(time!==null&&time<15000?'low':'')+'">'+clockText(time)+'</time></div>';
}
function gradeTag(grade, compact = false) {
  if (!gradeLabels[grade]) return '';
  const [label, glyph] = gradeLabels[grade];
  return '<span class="grade '+grade+'" title="'+label+'" aria-label="'+label+'">'+esc(glyph)+(compact?'':' '+label)+'</span>';
}
function moveRows(game, ply) {
  if (!game.moves.length) return '<p class="move-empty">Moves will appear here once the game starts.</p>';
  const rows = [];
  let row;
  let number = Number(game.fen.split(' ')[5]);
  for (const [index,move] of game.moves.entries()) {
    if (move.color === 'w' || !row) {
      row = [number,'',''];
      rows.push(row);
    }
    row[move.color==='w'?1:2] = '<button type="button" data-action="seek" data-ply="'+(index+1)+'" class="'+(index+1===ply?'current':'')+'">'+esc(move.san)+gradeTag(move.grade,true)+'</button>';
    if (move.color==='b') number++;
  }
  return rows.map(([turn,w,b])=>'<div class="move-row"><span>'+turn+'.</span><span>'+w+'</span><span>'+b+'</span></div>').join('');
}
export function ratingGraph(points, id, label) {
  return '<canvas class="graph" id="'+id+'" data-points="'+esc(JSON.stringify(points))+'" role="img" aria-label="'+esc(label)+'"></canvas>';
}
function intentCard(game, display) {
  if (!game.moves.length && !game.result) return '';
  const read = sideIntents(game,display.ply);
  const side = (color,player) => {
    const col = /^#[0-9a-f]{6}$/i.test(player.color) ? player.color : '#754bec';
    return '<div class="intent-side" style="--pc:'+col+'"><h3><i></i>'+esc(player.name)+'<small>'+(color==='w'?'White':'Black')+' \u00b7 '+esc(player.style||'Balanced')+' way</small></h3>'+
      Object.entries(read[color]).map(([label,text])=>'<p><b>'+label+'</b>'+esc(text)+'</p>').join('')+'</div>';
  };
  return '<section class="card intent-card"><div class="panel-title"><h2>'+symbol('swords')+' What they\u2019re doing</h2></div><div class="intent-grid">'+side('w',game.white)+side('b',game.black)+'</div></section>';
}
function matchDetails(game, ui, display, currentBoard, readOnly) {
  const {ply,score} = display;
  const [opening,eco] = openingFor(game,ply);
  const tabs = ['Moves','Analysis','Details'];
  const latest = game.moves.length;
  const result = game.result;
  const isBots = [game.white,game.black].every(player=>player.type==='bot');
  const enabled = game.turnStarted!==null;
  const delta = player => {
    const change = game.changes?.[player.id];
    return change ? esc(player.name)+' '+(change.after-change.before>=0?'+':'')+(change.after-change.before) : '';
  };
  const changes = [delta(game.white),delta(game.black)].filter(Boolean).join(' · ');
  const latestMove = game.moves[ply-1];
  const moveQuality = latestMove?.grade ?
    '<div class="review-strip" aria-live="polite"><div>'+gradeTag(latestMove.grade)+' <strong>'+esc(latestMove.san)+'</strong></div><span>'+esc(gradeLabels[latestMove.grade][2])+'</span></div>' :
    '<div class="review-strip idle">Move grades appear here as you play.</div>';
  const footer = result ? '<p class="note"><strong>'+esc(result)+' · '+esc(game.reason)+'</strong>'+(changes?'<br>'+changes+' Elo':'')+'</p>' :
    readOnly||game.liveFeed ? '' : isBots ? '<div class="match-actions">'+btn('run',enabled?'Pause match':'Run match',enabled?'pause':'play','primary')+
      btn('step','', 'skip-forward','btn-square','aria-label="Play one AI move" title="Play one AI move"')+'</div>' :
    '<div class="match-actions">'+(claimable(currentBoard)?btn('draw-claim','Claim draw',null,'soft'):'')+btn('draw-offer','Offer draw',null,'')+
      btn('resign','Resign','flag','danger')+'</div>';
  let tabBody = '';
  if (ui.tab==='Moves') tabBody =
    '<div class="opening-box">'+symbol('layers-3')+'<div><strong>'+esc(opening)+'</strong><small>Opening</small></div>'+(eco?pill(eco):'')+'</div>'+
    '<div class="move-head"><span>#</span><span>White</span><span>Black</span></div><div class="move-list">'+moveRows(game,ply)+'</div>';
  if (ui.tab==='Analysis') {
    const points = [evaluate(new Chess(game.fen))/100,...game.moves.map(move=>(move.eval ?? evaluate(new Chess(move.fen)))/100)].slice(0,ply+1);
    tabBody = '<div class="opening-box">'+symbol('activity')+'<div><strong>Position evaluation</strong><small>White’s perspective · '+scoreText(score)+'</small></div></div>'+
      '<div style="margin-top:11px">'+ratingGraph(points,'move-chart','Evaluation by half-move')+'</div>'+
      '<p class="note">Estimated from material, piece placement, pawn structure, and king safety.</p>'+
      '<div class="match-actions">'+btn('suggest','Find a candidate move','target','soft')+'</div><p id="suggestion" class="note" aria-live="polite">'+esc(ui.suggestion || '')+'</p>';
  }
  if (ui.tab==='Details') tabBody =
    '<dl class="detail-list"><div><dt>Time control</dt><dd>'+presets[game.control][0]+'</dd></div><div><dt>Rating</dt><dd>'+(game.white.fixed&&game.black.fixed?'Fixed Elo':game.rated?'Ranked · local':'Casual')+'</dd></div>'+
    '<div><dt>White configuration</dt><dd>'+esc(game.white.type==='bot'?game.white.style+' · v'+game.white.version:'Human')+'</dd></div>'+
    '<div><dt>Black configuration</dt><dd>'+esc(game.black.type==='bot'?game.black.style+' · v'+game.black.version:'Human')+'</dd></div></dl>'+
    '<div class="match-actions">'+btn('pgn','Download PGN','download','soft')+btn('fen','Copy FEN',null)+'</div>';
  return '<section class="card"><div class="panel-title"><h2>'+symbol('list')+' Match room</h2>'+pill(readOnly?'Replay':game.white.fixed&&game.black.fixed?'Fixed Elo':game.rated?'Ranked match':'Casual match','violet')+'</div>'+
    '<div class="tabs" role="tablist" aria-label="Match information">'+tabs.map(tab=>'<button type="button" role="tab" aria-selected="'+(ui.tab===tab)+'" aria-controls="match-tabpanel" data-action="tab" data-tab="'+tab+'">'+tab+'</button>').join('')+'</div>'+
    '<div class="match-panel"><div role="tabpanel" id="match-tabpanel">'+tabBody+'</div>'+moveQuality+
    '<div class="replay">'+iconBtn('first','Starting position','skip-back',ply?'':'disabled')+iconBtn('back','Previous move','chevron-left',ply?'':'disabled')+
    iconBtn('autoplay',ui.replay?'Pause replay':'Play move replay',ui.replay?'pause':'play',latest?'':'disabled')+
    iconBtn('forward','Next move','chevron-right',ply<latest?'':'disabled')+iconBtn('last','Latest position','skip-forward',ply<latest?'':'disabled')+'</div>'+
    '<div class="eval-summary"><strong>'+scoreText(score)+'</strong><div class="evaluation-line"><span style="width:'+evalPercent(score)+'%"></span></div><span>'+(Math.abs(score)<.12?'Equal position':score>0?'White edge':'Black edge')+'</span></div>'+footer+'</div></section>';
}
const listRank = (state, control, kind, country, pool, sort) => state.players
  .filter(player=>!player.archived)
  .filter(player=>(!kind||player.type===kind)&&(!country||player.country===country))
  .map(player=>({player,stat:ratingStats(state,player,control,pool)}))
  .sort((a,b)=>(b.stat[sort] || 0)-(a.stat[sort] || 0) || b.stat.rating-a.stat.rating || a.player.name.localeCompare(b.player.name));
function miniRank(state, control) {
  const data = listRank(state,control,'bot','', 'bot-bot','rating').slice(0,3);
  return '<section class="card quick-card"><div class="quick-head"><h3>'+symbol('trophy')+' Arena standings</h3><a class="text-button" href="#rankings">View rankings</a></div>'+
    data.map(({player,stat},index)=>'<a class="mini-player" href="#players/'+esc(player.id)+'"><span class="rank-no">'+(index+1)+'</span>'+avatar(player,'tiny')+'<strong>'+esc(player.name)+'</strong><span class="flag" title="'+esc(countryName(player.country))+'">'+flag(player.country)+'</span><span class="rating">'+fmt(stat.rating)+'</span>'+pill(tier(stat.rating),'violet')+'</a>').join('')+'</section>';
}
function jump(title,desc,icon,action) {
  return '<button type="button" class="card jump" data-action="'+action+'"><span class="tile-icon">'+symbol(icon)+'</span><span><strong>'+title+'</strong><span class="sub">'+desc+'</span></span></button>';
}
export function matchPage(state, ui, game, rules, page) {
  const readOnly = page==='history';
  const feed = !!game.liveFeed;
  const display = shownGame(game,ui);
  const side = rules.turn()==='w'?game.white:game.black;
  const humanTurn = !readOnly && !game.result && display.ply===game.moves.length && side.type==='human';
  const running = game.turnStarted!==null && !game.result;
  const isBots = game.white.type==='bot' && game.black.type==='bot';
  const title = (readOnly||feed)?game.white.name+' vs. '+game.black.name:page==='play'?'Play chess':'AI Arena';
  const subtitle = feed?'Live on the server, 24/7. Use the replay controls to look back.':readOnly?'Replay every move and review the position.':page==='play'?'Play locally with a friend or face a Chess Bot or an AI.':'Watch your chess bots compete in real time.';
  const topAction = feed?'':readOnly?btn('pgn','Download PGN','download','soft'):btn(page==='play'?'new-play':'new-match','New match','plus','primary');
  const status = game.result?'Completed':running?'In progress':game.moves.length?'Paused':'Ready';
  return pageHead(title,subtitle,topAction)+'<div class="match-grid"><section class="card board-card '+(ui.zoom?'zoomed':'')+'">'+
    '<div class="board-meta"><strong>'+symbol(isBots?'swords':'user')+' '+(isBots?'AI vs AI':game.white.type===game.black.type?'Local two-player':'Human vs AI')+'</strong><div>'+
    ((page==='arena'||(isBots&&!readOnly&&!feed))?'<button type="button" class="button '+(state.speedrun?'primary':'soft')+' auto-toggle" data-action="toggle-speedrun" aria-pressed="'+!!state.speedrun+'" title="Bot matches play at 1000x speed until you switch this off.">Speedrun: '+(state.speedrun?'On':'Off')+'</button> <label class="auto-control" title="Time control for the next auto matches"><select data-auto-control aria-label="Time control for next matches">'+controlOptions(state.autoControl||'unlimited')+'</select></label> <button type="button" class="button '+(state.autoMain!==false?'primary':'soft')+' auto-toggle" data-action="toggle-auto-main" aria-pressed="'+(state.autoMain!==false)+'" title="On: when this match ends, another ranked match with a similar Elo starts, forever. Off: stop after this match.">Auto: '+(state.autoMain!==false?'On':'Off')+'</button> ':'')+
    (running?'<span class="pill live"><span class="status-dot"></span>Live</span>':pill(status))+
    pill(presets[game.control][0]+(presets[game.control][1]===null?'':' '+(presets[game.control][1]<60?presets[game.control][1]+'s':presets[game.control][1]/60+'+'+presets[game.control][2])))+
    '</div></div>'+seatBar(state,game,ui.flip?'w':'b',rules)+boardView(ui,display,state.palette,humanTurn)+seatBar(state,game,ui.flip?'b':'w',rules,true)+
    '<div class="board-foot"><span>'+(game.result ? esc(game.reason) : (rules.turn()==='w'?'White':'Black')+' to move')+(ui.ply!==null&&display.ply<game.moves.length?' · Replay':'')+'</span><div>'+
    iconBtn('board-sound',state.boardSound===false?'Unmute board sounds':'Mute board sounds',state.boardSound===false?'volume-x':'volume-2','aria-pressed="'+(state.boardSound!==false)+'"')+
    iconBtn('flip','Flip board','shuffle')+iconBtn('palette','Change board colors','sliders-horizontal')+iconBtn('fullscreen',ui.zoom?'Exit enlarged board':'Enlarge board',ui.zoom?'x':'expand')+'</div></div></section>'+
    '<div class="side-stack">'+matchDetails(game,ui,display,rules,readOnly)+intentCard(game,display)+(readOnly||feed?'':state.job?.running?simulationCard(state):miniRank(state,game.control))+'</div></div>'+
    (page==='arena'?'<section id="watch-room" class="card section-card watch-room" aria-label="Live AI matches"></section>':'')+
    (readOnly||feed?'':'<div class="dashboard-row">'+jump('Simulation queue','Run a series of AI matches','zap','simulate')+jump('Create a player','Design an AI personality','wand-sparkles','go-create')+jump('Match history','Replay completed games','archive','go-history')+'</div>');
}
export function watchRoomView(matches, active, palette, live, follow = null, followGame = null, auto = false) {
  if (!matches.some(match=>match.game)) return '<h2>Live AI matches</h2><p>Preparing matches…</p>';
  const records=matches.records||{};
  const recordText=id=>{const r=records[id];return r?' · '+r.wins+'W '+r.losses+'L '+r.draws+'D live':'';};
  const playerLine=(player,side)=>'<div class="watch-player">'+avatar(player)+'<div><strong>'+esc(player.name)+' '+flag(player.country)+'</strong><p>'+side+' · '+fmt(matches.ratings?.[player.id]?.elo ?? player.start)+' Elo · '+(player.fixed?'Fixed':'Ranked')+recordText(player.id)+'</p></div></div>';
  const card=(game,index,label,attrs='')=>{
    if (!game) return '<article class="watch-card"><p>Preparing match…</p></article>';
    const position=shownGame(game,{});
    return '<article class="watch-card'+(follow!=null&&attrs.includes('data-slot="'+follow+'"')?' following':'')+'" tabindex="0" '+attrs+' aria-label="'+label+' — click to watch"><div class="watch-card-head"><span class="watch-status">'+(game.result?'Finished':'● Live')+'</span><strong>'+esc(game.white.name+' vs. '+game.black.name)+'</strong></div>'+
      '<div class="watch-board">'+boardView({},position,palette,false,true)+'</div>'+
      '<div class="watch-info">'+playerLine(game.black,'Player 2')+playerLine(game.white,'Player 1')+
      '<p class="watch-last">'+(game.result?esc(game.result+' · '+game.reason):
        (position.board.turn()==='w'?'White':'Black')+' to move · '+esc(game.moves.at(-1)?.san||'Starting position'))+'</p></div></article>';
  };
  const liveOk=live&&live.white.type==='bot'&&live.black.type==='bot';
  const cards=matches.map(({game,index})=>card(game,index,'Live match '+(index+1),'data-slot="'+index+'"')).join('')+(liveOk?card(live,3,'Championship match','id="watch-live" data-slot="live"'):'');
  return '<div class="watch-heading"><h2>Live AI matches</h2><p>Three ranked games play around the clock, plus the current championship match in real time.</p></div><div id="watch-follow-box">'+(followGame?followPanelHtml(followGame,palette,auto):'')+'</div><div class="watch-grid">'+cards+'</div>';
}
function simulationCard(state) {
  const job = state.job;
  const total = job.pairs.length;
  return '<section class="card quick-card simulation-info"><div class="quick-head"><h3>'+symbol('zap')+' '+esc(job.name)+'</h3>'+pill(job.running?'Running':'Paused',job.running?'live':'')+'</div>'+
    '<p class="muted">'+job.index+' of '+total+' matches completed</p><progress value="'+job.index+'" max="'+total+'"></progress>'+
    btn(job.running?'stop-job':'resume-job',job.running?'Pause queue':'Resume queue',job.running?'pause':'play','soft')+'</section>';
}
export function homePage(state) {
  const game=state.live;
  const players=state.players.filter(player=>!player.archived);
  const countries=new Set(players.filter(player=>player.country!=='XX').map(player=>player.country)).size;
  const figure='<figure class="home-preview">'+
    boardView({},shownGame(game,{}),state.palette,false,true,'Current ChessBrawl position')+
    '<figcaption><strong>'+esc(game.white.name)+' <span>vs.</span> '+esc(game.black.name)+'</strong><span>'+
    (game.result?esc(game.result):esc(presets[game.control][0]))+'</span></figcaption></figure>';
  return '<section class="home-hero" aria-labelledby="home-title"><div class="home-intro">'+
    '<h1 id="home-title">ChessBrawl</h1><p>Play a game, create your own competitor, or watch three AI matches in the Arena.</p>'+
    '<div class="home-actions">'+btn('new-play','Play chess','swords','primary')+btn('go-arena','Open AI Arena','radio')+'</div>'+
    '</div>'+figure+'</section>'+
    '<div class="home-summary"><section class="card section-card"><h2>Your workspace</h2>'+
    '<div class="stat-set"><div>Competitors<strong>'+players.length+'</strong></div><div>Completed matches<strong>'+state.games.length+'</strong></div><div>Countries represented<strong>'+countries+'</strong></div><div>Tournaments<strong>'+state.events.length+'</strong></div></div></section>'+
    miniRank(state,'rapid')+'</div>'+
    '<div class="dashboard-row">'+jump('Create a player','Design an AI personality','wand-sparkles','go-create')+
    jump('Simulation queue','Run a series of AI matches','zap','simulate')+
    jump('Match history','Replay completed games','archive','go-history')+'</div>'+
    (state.job?'<div class="home-queue">'+simulationCard(state)+'</div>':'');
}
export function playersPage(state, ui) {
  const q = ui.playerSearch.trim().toLowerCase();
  const players = state.players.filter(player=>!player.archived&&!player.rankedOf&&[player.name,countryName(player.country),player.style].join(' ').toLowerCase().includes(q));
  return pageHead('Players','Browse your competitors and characters shared by the community.',btn('go-create','Create player','plus','primary'))+
    '<div class="filters"><input data-filter="playerSearch" type="search" aria-label="Search players" placeholder="Search name, country or style" value="'+esc(ui.playerSearch)+'"></div>'+
    (players.length?'<div class="grid-cards">'+players.map(player=>{
      const stat = ratingStats(state,player,'rapid',player.type==='bot'?'bot-bot':'human-human');
      return '<a href="#players/'+esc(player.id)+'" class="card person-card"><div class="player-bar">'+avatar(player,'big')+'<div class="player-copy"><strong>'+esc(player.name)+'</strong><div class="player-meta">'+flag(player.country)+' '+esc(countryName(player.country))+' · '+fmt(stat.rating)+' Elo</div></div></div><p>'+esc(player.bio || player.style)+'</p><div>'+pill(player.fixed?'Fixed Elo':player.rankedOf?'Ranked':player.public?'Community':'Rapid pool','violet')+' '+pill(tier(stat.rating))+'</div></a>';
    }).join('')+'</div>':empty('search','No matching players','Try another name, country, or style.'));
}
export function profilePage(state,player) {
  const stat = ratingStats(state,player,'rapid',player.type==='bot'?'bot-bot':'human-human');
  const fixedPlayer=player.rankedOf?state.players.find(entry=>entry.id===player.rankedOf):player.fixed?player:null;
  const rankedPlayer=player.rankedOf?player:player.type==='human'?player:state.players.find(entry=>entry.rankedOf===player.id);
  const statOf=entry=>entry?ratingStats(state,entry,'rapid',entry.type==='bot'?'bot-bot':'human-human'):null;
  const fixedStat=statOf(fixedPlayer), rankedStat=statOf(rankedPlayer);
  const eloBox=(label,s,p)=>s?'<div class="elo-box'+(p.id===player.id?' current':'')+'"><span>'+label+'</span><strong>'+fmt(s.rating)+'</strong>'+pill(tier(s.rating),'violet')+'<small>Peak '+fmt(s.peak)+'</small></div>':'';
  const mine = new Set([player.id,player.rankedOf,player.type==='bot'?player.id+'-ranked':null].filter(Boolean));
  const recent = state.games.filter(game=>mine.has(game.white.id)||mine.has(game.black.id)).slice(-60).reverse();
  return pageHead(player.name,flag(player.country)+' '+countryName(player.country)+' · '+(player.engine?'AI':'Player'),player.sharedOnly?'':btn('edit-player','Edit profile','settings','soft','data-id="'+esc(player.id)+'"')+(player.public?'':btn('delete-player','Delete character','trash-2','soft','data-id="'+esc(player.id)+'"')))+
    (canPublish(player)?'<section class="card section-card"><h2>Community roster</h2><p>'+
      (player.public?'This character is visible to other players.':'Publish this character so other players can see and use it.')+'</p>'+
      btn(player.public?'unpublish-player':'publish-player',player.public?'Remove from community':'Publish character',player.public?null:'upload','soft','data-id="'+esc(player.id)+'"')+'</section>':'')+
    '<section class="card section-card"><div class="profile-line">'+avatar(player,'big')+'<div><h2>'+esc(player.nickname || player.name)+'</h2><p>'+esc(player.bio || engineBios[player.id] || player.style)+'</p>'+(engineOrigins[player.id]?'<p class="muted"><strong>Origin:</strong> '+esc(engineOrigins[player.id])+'</p>':'')+'</div>'+pill(tier(stat.rating),'violet')+'</div>'+
    '<div class="elo-pair">'+eloBox('Fixed Elo',fixedStat,fixedPlayer)+eloBox(rankedEloLocked(rankedPlayer)?'Ranked Elo (Locked)':'Ranked Elo',rankedStat,rankedPlayer)+'</div>'+
    '<div class="stat-set"><div>Rapid wins<strong>'+stat.wins+'</strong></div><div>Rapid losses<strong>'+stat.losses+'</strong></div><div>Rapid draws<strong>'+stat.draws+'</strong></div><div>Rapid games<strong>'+stat.games+'</strong></div></div><p class="note">'+(player.fixed?'Viewing the Fixed version · ':player.rankedOf?'Viewing the Ranked version · ':stat.rated<10?'Provisional rating · ':'')+'W–L–D in this pool'+(player.type==='bot'?' · Configuration v'+player.version:'')+'</p></section>'+
    '<section class="card section-card scout"><h2>Scouting report</h2>'+scoutReport(state,player).map(([h,t])=>'<h3>'+esc(h)+'</h3><p>'+esc(t)+'</p>').join('')+'</section>'+
    (rankedStat?'<section class="card section-card"><h2>Ranked rating history</h2>'+ratingGraph([rankedPlayer.start,...rankedStat.progress],'rating-chart','Ranked rating changes')+'</section>':'')+
    '<section class="card section-card"><h2>Match History</h2>'+(recent.length?'<div class="match-history-list">'+historyRows(recent,mine)+'</div>':empty('archive','No games yet','Completed matches for this player will appear here.'))+'</section>';
}
export function creatorForm(player = null) {
  const fields = player || {name:'',nickname:'',country:'XX',start:1200,style:'Balanced',bio:'',color:'#754bec',attrs:{}};
  const own=fields.attrs||{};
  const meters=styleMeters(fields.style).map(({key,label,value})=>{
    const n=Math.round(own[key]??value);
    return '<div class="style-stat"><div class="range-label"><span>'+esc(label)+'</span><output>'+n+'</output></div>'+
    '<input type="range" min="1" max="100" step="1" name="attr_'+key+'" value="'+n+'" data-attr="'+key+'" aria-label="'+esc(label)+'"></div>';}).join('');
  return '<form data-form="player" data-id="'+esc(player?.id || '')+'">'+
    '<div class="form-row"><label>Player name<input name="name" required maxlength="40" value="'+esc(fields.name)+'" autocomplete="off"></label><label>Nickname <span class="small muted">Optional</span><input name="nickname" maxlength="30" value="'+esc(fields.nickname || '')+'"></label></div>'+
    (player?'':'<label>Character type<select name="kind"><option value="bot">Chess Bot (gets a Ranked version)</option><option value="player">Player</option><option value="ai">AI (fixed score, Engine Championship)</option></select></label>')+'<div class="form-row"><label>Country<select name="country">'+countryOptions(fields.country)+'</select></label>'+
    '<label>Starting Elo<input name="start" type="number" min="100" max="5000" value="'+fields.start+'" required '+(player?'readonly':'')+'></label></div>'+
    '<div class="form-row"><label>Frame color<div class="color-picker"><input name="color" aria-label="Frame color" type="color" value="'+esc(fields.color)+'">'+btn('random-color','Random','shuffle')+'</div></label>'+
    '<label>Your profile image <span class="small muted">Optional</span><input name="image" type="file" accept="image/png,image/jpeg,image/webp">'+(player?.image?'<span class="check-row"><input type="checkbox" name="removeImage"> Remove current image</span>':Number.isInteger(player?.portrait)?'<span class="check-row"><input type="checkbox" name="removeImage"> Remove roster image</span>':'')+'</label></div>'+
    '<label>Biography<textarea name="bio" maxlength="450">'+esc(fields.bio || '')+'</textarea></label>'+
    (player?.type==='human'?'':'<label>Playstyle<select name="style">'+styles.map(style=>option(style,style,fields.style)).join('')+'</select></label>'+
      '<h3>Bot behavior</h3><p class="small muted">Picking a playstyle sets these; drag any slider to tune the bot yourself.</p><div class="slider-grid">'+meters+'</div>')+
    (!player?'<label class="check-row"><input type="checkbox" name="publish" checked> Publish to the community roster</label>':'')+
    '<p class="form-error" role="alert"></p><div class="form-actions"><button type="submit" class="button primary">'+(player?'Save profile':'Create player')+'</button></div></form>';
}
export function creatorPage() {
  return pageHead('Create a player','Give a Chess Bot, Player or AI its own identity and playing style.')+
    '<div class="profile-edit-grid"><section class="card section-card">'+creatorForm()+'</section><aside class="card section-card"><h2>Profile preview</h2>'+
    '<div id="profile-preview" class="profile-line"></div><p>Choose a frame color and optionally upload an image. Each match saves the bot configuration used for that game.</p></aside></div>';
}
function table(rows, columns) {
  return '<div class="card table-wrap"><table><thead><tr>'+columns.map(value=>'<th scope="col">'+value+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
}
export function rankingsPage(state,ui) {
  const q = ui.rankSearch.trim().toLowerCase();
  const rows = listRank(state,ui.control,ui.kind==='ai'?'bot':ui.kind,ui.rankCountry,ui.pool,ui.sort).filter(({player})=>player.name.toLowerCase().includes(q)&&(ui.kind==='ai'?player.engine:ui.kind==='bot'?!player.engine:true)&&(ui.board==='fixed'?player.fixed:!player.fixed));
  const actions = '<div class="filters"><select data-filter="board" aria-label="Ranking board">'+[['ranked','Ranked Elo'],['fixed','Fixed Elo']].map(a=>option(...a,ui.board||'ranked')).join('')+'</select><input data-filter="rankSearch" type="search" placeholder="Search competitors" aria-label="Search competitors" value="'+esc(ui.rankSearch)+'">'+
    '<select data-filter="control" aria-label="Time control">'+controlOptions(ui.control)+'</select>'+
    '<select data-filter="kind" aria-label="Competitor type">'+[['','All competitors'],['bot','Chess Bots'],['ai','AIs'],['human','Humans']].map(a=>option(...a,ui.kind)).join('')+'</select>'+
    '<select data-filter="pool" aria-label="Rating pool">'+[['bot-bot','AI vs AI pool'],['bot-human','Human vs AI pool'],['human-human','Human vs human pool']].map(a=>option(...a,ui.pool)).join('')+'</select>'+
    '<select data-filter="rankCountry" aria-label="Country">'+option('','All countries',ui.rankCountry)+countryOptions(ui.rankCountry)+'</select>'+
    '<select data-filter="sort" aria-label="Sort rankings">'+[['rating','Current Elo'],['peak','Peak Elo'],['games','Most games'],['wins','Most wins']].map(a=>option(...a,ui.sort)).join('')+'</select></div>';
  return pageHead('Rankings','Compare local competitors across rating pools and time controls.')+actions+
    (rows.length?table(rows.map(({player,stat},index)=>'<tr><td>'+fmt(index+1)+'</td><td><a class="table-player" href="#players/'+esc(player.id)+'">'+avatar(player,'tiny')+esc(player.name)+'</a></td>'+
      '<td>'+flag(player.country)+' '+esc(countryName(player.country))+'</td><td><strong>'+fmt(stat.rating)+'</strong>'+(player.fixed?' <span class="small muted" title="Fixed Elo">Fixed</span>':rankedEloLocked(player)?' <span class="small muted" title="Ranked Elo is locked">Locked</span>':player.rankedOf?' <span class="small muted" title="Ranked: moves with rated matches">Ranked</span>':stat.rated<10?' <span class="small muted" title="Provisional rating">P</span>':'')+(player.public?' <span class="small muted">Community</span>':'')+'</td><td>'+fmt(stat.peak)+'</td><td>'+pill(tier(stat.rating),'violet')+'</td><td>'+stat.wins+'–'+stat.losses+'–'+stat.draws+'</td></tr>'),['Rank','Player','Country','Current Elo','Peak Elo','Tier','W–L–D']):empty('search','No matching competitors','Choose different filters or clear the search.'));
}
export function countriesPage(state,ui,code) {
  if (code) {
    const rows = listRank(state,'rapid','',''+code,'bot-bot','rating');
    const established = rows.filter(row=>row.stat.rated>=10).slice(0,10);
    return pageHead(flag(code)+' '+countryName(code),'National standings in the Rapid AI pool.')+
      '<section class="card section-card"><div class="stat-set"><div>Competitors<strong>'+rows.length+'</strong></div><div>Established<strong>'+established.length+'</strong></div><div>National Elo<strong>'+
      (established.length>=3?fmt(Math.round(established.reduce((sum,{stat})=>sum+stat.rating,0)/established.length)):'—')+'</strong></div></div>'+
      '<p class="note">National Elo uses up to 10 established competitors and requires at least three.</p></section>'+
      (rows.length?table(rows.map(({player,stat},i)=>'<tr><td>'+(i+1)+'</td><td><a class="table-player" href="#players/'+esc(player.id)+'">'+avatar(player,'tiny')+esc(player.name)+'</a></td><td>'+fmt(stat.rating)+'</td><td>'+stat.games+'</td></tr>'),['Rank','Player','Elo','Games']):empty('globe','No competitors yet','Create a player to represent this country.'));
  }
  const codes = [...new Set(state.players.filter(player=>!player.archived).map(player=>player.country))].filter(code=>countryName(code).toLowerCase().includes(ui.countrySearch.toLowerCase()));
  return pageHead('Countries','Explore the national rosters represented in your Arena.')+
    '<div class="filters"><input data-filter="countrySearch" type="search" placeholder="Search represented countries" aria-label="Search countries" value="'+esc(ui.countrySearch)+'"></div><div class="grid-cards">'+
    codes.map(code=>'<a class="card person-card" href="#countries/'+code+'"><div class="player-bar"><span class="avatar big" style="--avatar:#7463a8;font-size:28px">'+flag(code)+'</span><div><h3>'+esc(countryName(code))+'</h3><p class="note">'+state.players.filter(player=>player.country===code).length+' competitors</p></div></div></a>').join('')+'</div>';
}
// Won matches are green, lost ones red (from the viewed character's side); lists with no viewpoint stay neutral.
function resultTag(game, mine) {
  const diff = matchDiff(game);
  let side = '';
  if (mine && diff.winner) side = mine.has(game[diff.winner === 'w' ? 'white' : 'black'].id) ? ' won' : ' lost';
  else if (mine) side = ' drawn';
  const text = diff.winner ? diff.label+' ('+diff.lost+' lost)' : 'Draw';
  return '<span class="diff-tag'+side+'" title="'+esc(game.result)+' · winner lost '+diff.lost+' piece'+(diff.lost===1?'':'s')+'">'+esc(game.result)+' · '+esc(text)+'</span>';
}
function historyRows(games, mine = null) {
  return games.map(game=>{
    const diff = matchDiff(game);
    const cls = mine && diff.winner ? (mine.has(game[diff.winner==='w'?'white':'black'].id)?' won':' lost') : '';
    return '<div class="result-line'+cls+'"><a class="table-player" href="#history/'+esc(game.id)+'">'+avatar(game.white,'tiny')+' '+esc(game.white.name)+' vs. '+esc(game.black.name)+'</a>'+resultTag(game,mine)+
    '<span class="small muted">'+esc(game.reason)+'</span><span class="small muted">'+esc(game.date.slice(0,10))+'</span></div>';
  }).join('');
}
export function historyPage(state, ui) {
  const query = ui.historySearch.trim().toLowerCase();
  const rows = state.games.filter(game=>[game.white.name,game.black.name,game.reason].join(' ').toLowerCase().includes(query)).slice().reverse();
  return pageHead('Match history','Review completed games, results, and rating changes.',btn('import-pgn','Import PGN','upload','soft'))+
    '<div class="filters"><input data-filter="historySearch" type="search" placeholder="Find a match" aria-label="Search match history" value="'+esc(ui.historySearch)+'"></div><section class="card">'+
    (rows.length?historyRows(rows):empty('archive',state.games.length?'No matching games':'No games in your archive',state.games.length?'Try a different search.':'Finish a game or import a PGN to start your match archive.',state.games.length?'':btn('go-arena','Open AI Arena','radio','primary')))+'</section>';
}
export function archivePage(state, ui, tab = 'all', extra = []) {
  const query = ui.historySearch.trim().toLowerCase();
  const tagged = [...state.games, ...extra].sort((x, y) => String(x.finished || x.date).localeCompare(String(y.finished || y.date))).map(game => ({game, cat: archiveCategory(state, game)}));
  const count = key => key === 'all' ? tagged.length : tagged.filter(entry => entry.cat === key).length;
  const names = Object.fromEntries(ARCHIVE_TABS);
  const rows = tagged.filter(entry => (tab === 'all' || entry.cat === tab) &&
    [entry.game.white.name, entry.game.black.name, entry.game.reason, state.events.find(item => item.id === entry.game.event)?.name || entry.game.tournamentName || ''].join(' ').toLowerCase().includes(query)).reverse();
  const line = ({game, cat}) => {
    const event = game.event ? (state.events.find(item => item.id === game.event) || (game.tournamentName ? {name: game.tournamentName} : null)) : null;
    return '<div class="result-line"><a class="table-player" href="#history/'+esc(game.id)+'">'+avatar(game.white,'tiny')+' '+esc(game.white.name)+' vs. '+avatar(game.black,'tiny')+' '+esc(game.black.name)+'</a>'+
      resultTag(game,null)+'<span class="small muted">'+esc(names[cat])+(event?' \u00b7 '+esc(event.name):'')+'</span>'+
      '<span class="small muted">'+esc(game.reason)+'</span><span class="small muted">'+esc(game.date.slice(0,10))+'</span></div>';
  };
  return pageHead('Archive','Every finished fight, sorted by who fought. Open any one to play it back.')+
    '<div class="filters archive-tabs">'+ARCHIVE_TABS.map(([key,label]) => '<a class="button '+(key===tab?'primary':'soft')+'" href="#archive/'+key+'">'+esc(label)+' ('+count(key)+')</a>').join('')+'</div>'+
    '<div class="filters"><input data-filter="historySearch" type="search" placeholder="Find a fight, fighter or tournament" aria-label="Search archive" value="'+esc(ui.historySearch)+'"></div><section class="card">'+
    (rows.length ? rows.slice(0,400).map(line).join('') + (rows.length>400?'<p class="small muted" style="padding:10px">Showing the latest 400 of '+rows.length+'. Search to narrow it down.</p>':'') : empty('archive','No fights here yet','Finished fights in this category will appear here.'))+'</section>';
}
export function tournamentsPage(state, event, id) {
  if (!event && id && id.startsWith('live-')) return pageHead('Live tournament','Running 24/7 on the server. Boards step every few seconds.','<a class="button soft" href="#tournaments">← All tournaments</a>')+'<div class="lt-wrap lt-single" id="live-tours" data-focus="'+esc(id.slice(5))+'"></div>';
  if (!event) return '<h2 class="tour-live-title">Live tournaments · running 24/7</h2><div class="lt-wrap" id="live-tours"></div>'+pageHead('Tournaments','Create local AI events and track pairings and standings.',btn('new-event','New tournament','plus','primary'))+
    (state.events.length?'<div class="grid-cards">'+state.events.map(item=>'<a class="card person-card" href="#tournaments/'+esc(item.id)+'"><h3>'+esc(item.name)+'</h3><p style="margin-top:7px">'+esc(item.format)+' · '+item.players.length+' competitors</p>'+
      pill(state.games.filter(game=>game.event===item.id).length+' / '+item.pairings.length+' matches','violet')+'</a>').join('')+'</div>':'<section class="card">'+empty('trophy','No tournaments yet','Pick your competitors and start a round-robin event.',btn('new-event','Create a tournament','plus','soft'))+'</section>');
  const results = state.games.filter(game=>game.event===event.id);
  const standings = event.players.filter(id=>state.players.some(entry=>entry.id===id)).map(id=>{
    const player = state.players.find(entry=>entry.id===id);
    const games = results.filter(game=>game.white.id===id||game.black.id===id);
    return {player,games:games.length,points:games.reduce((sum,game)=>sum+scoreOf(game.result,game.white.id===id?'w':'b'),0)};
  }).sort((a,b)=>b.points-a.points||a.player.name.localeCompare(b.player.name));
  const remaining = event.pairings.filter(pair=>!results.some(game=>game.pairing===pair.id));
  return pageHead(event.name,event.format+' · '+results.length+' of '+event.pairings.length+' matches completed',remaining.length?btn('run-event','Run remaining games','play','primary','data-id="'+esc(event.id)+'"'):'')+
    '<section class="card section-card"><h2>Standings</h2>'+table(standings.map((entry,index)=>'<tr><td>'+(index+1)+'</td><td><a class="table-player" href="#players/'+esc(entry.player.id)+'">'+avatar(entry.player,'tiny')+esc(entry.player.name)+'</a></td><td>'+entry.games+'</td><td>'+entry.points+'</td></tr>'),['Rank','Player','Played','Points'])+'</section>'+
    '<section class="card section-card"><h2>Pairings</h2>'+table(event.pairings.map(pair=>{
      const game = results.find(entry=>entry.pairing===pair.id);
      return '<tr><td>'+pair.round+'</td><td>'+esc((state.players.find(player=>player.id===pair.white)?.name||'Removed'))+'</td><td>'+esc((state.players.find(player=>player.id===pair.black)?.name||'Removed'))+'</td><td>'+(game?'<a class="text-button" href="#history/'+esc(game.id)+'">'+esc(game.result)+'</a>':'Pending')+'</td></tr>';
    }),['Round','White','Black','Result'])+'</section>';
}
export function settingsPage(state) {
  return pageHead('Settings','Customize your board and manage this workspace.')+
    '<section class="card section-card"><h2>Appearance</h2><div class="filters"><label>Theme<select data-setting="theme">'+option('light','Light',state.theme)+option('dark','Dark',state.theme)+'</select></label>'+
    '<label>Board colors<select data-setting="palette">'+Object.entries(boardPalettes).map(a=>option(...a,state.palette)).join('')+'</select></label>'+
    '<label>AI spectator speed<select data-setting="speed">'+[[650,'Standard'],[260,'Fast'],[40,'Turbo']].map(a=>option(String(a[0]),a[1],String(state.speed))).join('')+'</select></label></div></section>'+
    (state.job?'<div style="margin-top:16px">'+simulationCard(state)+'</div>':'')+
    '<section class="card section-card"><h2>Workspace data</h2><p>Players, game archives, and tournament results are stored in this browser. Export a backup to move them to another device.</p><div class="match-actions">'+btn('backup','Export backup','download','soft')+btn('restore','Import backup','upload')+'</div></section>'+
    '<section class="card section-card"><h2>Source code</h2><p>Open the project repository for the source files and hosting instructions.</p><a class="button" style="margin-top:9px" href="'+repository+'" target="_blank" rel="noopener noreferrer">'+symbol('github')+' GitHub repository</a></section>';
}
export {repository};

export function liveCardHtml(live, palette) { return watchRoomView([{game:live,index:0}],0,palette,null).match(/<article class="watch-card".*?<\/article>/s)?.[0].replace('aria-label="Live match 1"','id="watch-live" aria-label="Championship match"')||''; }

// Big board for the match being followed; the slot (not the game) is what stays selected, so it carries on into each new match.
export function followPanelHtml(game, palette, auto = false) {
  const autoBtn='<button type="button" class="button '+(auto?'primary':'soft')+' auto-toggle" data-action="toggle-auto" aria-pressed="'+auto+'" title="When on, a finished match hands over to another ranked match with a similar Elo, forever">Auto: '+(auto?'On':'Off')+'</button>';
  if (!game) return '<section class="watch-follow"><p>Waiting for the next match…</p>'+autoBtn+'<button class="button soft" data-action="unfollow">Stop watching</button></section>';
  const position=shownGame(game,{});
  const used=color=>game.moves.filter(move=>move.color===color).reduce((sum,move)=>sum+(move.ms||0),0);
  const base=color=>Math.max(0,600000-used(color));
  const turn=position.board.turn();
  const clock=(color)=>'<time class="follow-clock'+(!game.result&&turn===color?' ticking':'')+'" data-fclock="'+color+'" data-base="'+base(color)+'">'+clockText(base(color))+'</time>';
  const line=(player,color)=>'<div class="watch-player">'+avatar(player)+'<div><strong>'+esc(player.name)+' '+flag(player.country)+'</strong><p>'+fmt(player.start)+' Elo'+(player.fixed?' · Fixed':' · Ranked')+'</p></div>'+clock(color)+'</div>';
  const last=game.moves.at(-1);
  const thought=last&&last.ms>0?'<p class="follow-thought">'+esc(last.san)+' — thought for '+(last.ms/1000).toFixed(1)+' s</p>':'';
  const moves=game.moves.slice(-16).map(move=>esc(move.san)+(move.ms>0?'<small> '+(move.ms/1000).toFixed(1)+'s</small>':'')).join(' ');
  return '<section class="watch-follow" aria-label="Watching match"><div class="watch-card-head"><span class="watch-status">'+(game.result?(auto?'Finished — finding a similar match…':'Finished'):'● Live')+'</span><strong>Watching: '+esc(game.white.name+' vs. '+game.black.name)+'</strong>'+autoBtn+'<button class="button soft" data-action="unfollow">Stop watching</button></div>'+
    '<div class="follow-body"><div class="follow-board">'+boardView({},position,palette,false,true)+'</div><div class="follow-info">'+line(game.black,'b')+line(game.white,'w')+thought+
    '<p class="watch-last">'+(game.result?esc(game.result+' · '+game.reason):(position.board.turn()==='w'?'White':'Black')+' to move')+'</p><p class="follow-moves">'+(moves||'Starting position')+'</p></div></div></section>';
}

// Pick a character; it is matched against whoever is closest to it in Elo, from every bot, engine and character.
export function rivalPage(state, ui) {
  const eloOf = player => ratingStats(state,player,null,null).rating;
  const pool = state.players.filter(player=>!player.archived && player.type==='bot' && !(player.fixed && state.players.some(twin=>twin.rankedOf===player.id && !twin.archived)));
  const list = pool.map(player=>({player,elo:eloOf(player)})).sort((x,y)=>y.elo-x.elo);
  const chosen = list.find(entry=>entry.player.id===ui.rivalId) || list[0];
  const baseOf = player => player.rankedOf || player.id;
  const near = chosen ? list.filter(entry=>baseOf(entry.player)!==baseOf(chosen.player)).sort((x,y)=>Math.abs(x.elo-chosen.elo)-Math.abs(y.elo-chosen.elo)).slice(0,6) : [];
  const kind = player => player.engine?'AI engine':player.rankedOf?'Ranked':player.fixed?'Fixed':'Player';
  const row = (entry,index) => '<li class="rival-row"><span>'+(index===0?'<strong>Closest</strong> · ':'')+avatar(entry.player)+' '+esc(entry.player.name)+' <span class="muted">('+kind(entry.player)+')</span></span><span>'+entry.elo+' Elo · '+Math.abs(entry.elo-chosen.elo)+' apart</span>'+
    btn('start-rival',index===0?'Play':'Play',null,index===0?'primary':'soft','data-a="'+esc(chosen.player.id)+'" data-b="'+esc(entry.player.id)+'"')+'</li>';
  return pageHead('Closest match','Choose a character and it plays whoever is closest to it in Elo.')+
    '<section class="card section-card"><label>Character<select name="rival" data-rival>'+list.map(entry=>'<option value="'+esc(entry.player.id)+'"'+(entry.player.id===chosen?.player.id?' selected':'')+'>'+esc(entry.player.name)+' · '+entry.elo+' ('+kind(entry.player)+')</option>').join('')+'</select></label></section>'+
    (chosen?'<section class="card section-card"><h2>Closest opponents to '+esc(chosen.player.name)+' ('+chosen.elo+')</h2><ul class="rival-list">'+near.map(row).join('')+'</ul></section>':'');
}
