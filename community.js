// The desktop app reaches the roster through its own protocol (see desktop/main.js), which presents the website's origin.
const rosterURL = location.protocol === 'chessbrawl:' ? 'chessbrawl://roster' : 'https://chessbrawl-roster-4644hk.claywaffle4.chatgpt.site';
export const canPublish = player => player.type==='bot' && !player.rankedOf && !player.engine && !player.sharedOnly &&
  /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(player.id);

export function makePublishKey() {
  const bytes=crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
}

async function request(path,options) {
  const response=await fetch(rosterURL+path,{...options,credentials:'omit',signal:AbortSignal.timeout(10000)});
  const data=await response.json();
  if (!response.ok) throw Error(data.error||'The community roster is unavailable.');
  return data;
}

export async function communityPlayers() {
  let after='';
  const players=[];
  do {
    const data=await request('/players?after='+encodeURIComponent(after));
    players.push(...data.players);
    after=data.next;
  } while (after);
  return players;
}

export function publishCharacter(player,key) {
  const {name,nickname,bio,country,color,start,style,attrs,image,version}=player;
  return request('/players/'+player.id,{method:'PUT',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({key,player:{name,nickname,bio,country,color,start,style,attrs,image,version}})});
}

export function unpublishCharacter(player,key) {
  return request('/players/'+player.id,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({key})});
}
