// Same-origin, save-free Studio peer lab. Never opens a cloud connection.
// Motion packets and appearance packets are independent, as in the online adapter.
import {encodeAppearance,decodeAppearance} from './appearanceSync.js';
const dirs=['up','down','left','right'],anims=['idle','walk','attack','meditate','hurt','defeat'];
export function createLocalPeerRoom({channel,id,clock=()=>Date.now()}){
 const peers=new Map();let zone='',lastPos=null,lastMeta=null,lastToken='',lastKey='',lastSend=0,lastHeartbeat=0,closed=false;
 const send=(kind,data={})=>{if(!closed&&zone)channel.postMessage({v:1,id,zone,kind,...data});};
 function snapshot(){if(lastPos&&lastMeta){send('position',{...lastPos,meta:lastMeta});send('appearance',{token:lastToken});}}
 channel.onmessage=event=>{
  const m=event.data;if(closed||!m||m.v!==1||typeof m.id!=='string'||m.id===id||m.id.length>80||m.zone!==zone||!zone)return;
  if(m.kind==='bye'){peers.delete(m.id);return;}
  if(m.kind==='hello'){snapshot();return;}
  if(m.kind==='appearance'){
   if(!decodeAppearance(m.token))return;
   const q=peers.get(m.id)||{uid:m.id,updatedAt:clock()};q.appearanceToken=m.token;peers.set(m.id,q);return;
  }
  if(m.kind!=='position'||!Number.isFinite(m.x)||!Number.isFinite(m.y)||!dirs.includes(m.dir)||!anims.includes(m.anim))return;
  const now=clock(),q=peers.get(m.id)||{uid:m.id},newPeer=!Number.isFinite(q.x);
  if(newPeer||Math.hypot(m.x-q.x,m.y-q.y)>150){q.x=m.x;q.y=m.y;q.walkPhase=0;}
  q.tx=m.x;q.ty=m.y;q.dirMode=m.dir;q.anim=m.anim;q.updatedAt=now;
  q.meta={...(m.meta||{}),uid:m.id,name:String(m.meta?.name||'Kiểm thử').slice(0,60)};
  peers.set(m.id,q);
 };
 function tick(world,dt){
  const next=world.zone&&!world.zone.instance?world.zone.id:'',now=clock(),p=world.player,profile=world.profile;
  if(next!==zone){send('bye');zone=next;peers.clear();lastPos=null;lastMeta=null;lastToken='';lastKey='';lastSend=0;lastHeartbeat=0;send('hello');}
  if(!zone)return {metadata:[],positions:[]};
  const attacking=(p._lastAtkAt||0)>now-350,anim=p.defeatTimer>0?'defeat':p.hitTimer>0?'hurt':attacking?'attack':p.meditating?'meditate':Math.hypot(p.vx||0,p.vy||0)>8?'walk':'idle';
  const token=encodeAppearance(profile),meta={name:(profile.name||'Đạo hữu')+' · '+id.slice(-4),characterId:profile.characterId,gender:profile.gender,hat:profile.hat,robe:profile.robe,weaponId:profile.weaponId,mountId:profile.mounts?.equipped||null,mountLv:profile.mounts?.levels?.[profile.mounts?.equipped]||1,mounted:!!(profile.mounts?.equipped&&profile.mounts?.mounted),wingId:profile.wings?.equipped||null,wingLv:profile.wings?.levels?.[profile.wings?.equipped]||1};
  const pos={x:Math.round(p.x),y:Math.round(p.y),dir:dirs.includes(p.dirMode)?p.dirMode:'down',anim};
  const key=JSON.stringify([pos,meta]);
  if(token!==lastToken){lastToken=token;send('appearance',{token});}
  lastPos=pos;lastMeta=meta;
  if((now-lastSend>=66&&key!==lastKey)||now-lastHeartbeat>=1500){send('position',{...pos,meta});lastKey=key;lastSend=now;lastHeartbeat=now;}
  const metadata=[],positions=[],factor=1-Math.exp(-11*Math.max(0,Math.min(.05,dt)));
  for(const [uid,q] of peers){
   if(now-q.updatedAt>7000){peers.delete(uid);continue;}
   if(!Number.isFinite(q.x))continue;
   q.x+=(q.tx-q.x)*factor;q.y+=(q.ty-q.y)*factor;q.walkPhase+=(q.anim==='walk'?8.5:1.4)*Math.min(.05,dt);
   metadata.push({...q.meta,x:q.x,y:q.y,updatedAt:q.updatedAt});
   positions.push({uid,x:q.x,y:q.y,drawX:Math.round(q.x),drawY:Math.round(q.y),dirMode:q.dirMode,facing:q.dirMode==='left'?-1:1,anim:q.anim,walkPhase:q.walkPhase,updatedAt:q.updatedAt,appearanceToken:q.appearanceToken||''});
  }
  return {metadata,positions};
 }
 return {tick,close(){send('bye');closed=true;channel.close();peers.clear();}};
}
export function openStudioPeerLab(world,loc=globalThis.location){
 if(!world?.profile?._studioLocalRun||!['127.0.0.1','localhost','[::1]'].includes(loc?.hostname)||!new URLSearchParams(loc.search).has('peerTest')||typeof BroadcastChannel==='undefined')return null;
 const rev=new URLSearchParams(loc.search).get('rev')||'0',id='studio_'+(globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2));
 return createLocalPeerRoom({channel:new BroadcastChannel('mklv-studio-peer-v1-'+rev),id});
}

export function updateStudioPeerStatus(peers){
 const doc=globalThis.document;if(!doc)return;
 let badge=doc.getElementById('studio-peer-status');
 if(!badge){
  badge=doc.createElement('div');badge.id='studio-peer-status';badge.setAttribute('role','status');badge.style.cssText='position:absolute;bottom:17%;left:8px;max-width:46%;padding:4px 7px;background:#132329ee;color:#d9e9d8;border:1px solid #819a72;border-radius:3px;font:11px sans-serif;z-index:18;pointer-events:none';
  (doc.getElementById('phone-shell')||doc.body).append(badge);
 }
 const labels={kim:'Bạch Hổ',moc:'Thanh Long',thuy:'Huyền Băng',hoa:'Xích Phượng',tho:'Huyền Vũ',di:'Hỗn Nguyên'};
 const list=peers.positions.map(p=>{const look=decodeAppearance(p.appearanceToken)?.costumeLook;return look?labels[look.element]+' · P'+(look.rank+1):'Áo gốc';});
 const value='Local · '+list.length+' đạo hữu'+(list.length?' · '+list.join(', '):' · Mở thêm tab kiểm thử');
 if(badge.textContent!==value)badge.textContent=value;
}
