/* Positional scene audio: cache anchors at map build, no new entities or saved state. */
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const waterTracks=new Set(['stream','torrent','lake','surf','lava','drips']);
const plants=new Set(['tree','bush','grove','flower','pine','bamboo','plum']);
export const POSITIONAL_AUDIO_BUDGET=Object.freeze({total:112,perTrack:24});
function bounds(p){
 if([p.x1,p.x2,p.y1,p.y2].every(Number.isFinite))return{x:(p.x1+p.x2)/2,y:(p.y1+p.y2)/2,rx:Math.abs(p.x2-p.x1)/2,ry:Math.abs(p.y2-p.y1)/2};
 if(!Number.isFinite(p.x)||!Number.isFinite(p.y))return null;
 return{x:p.x,y:p.y,rx:Math.max(0,p.rx??(p.w?p.w/2:p.r??0)),ry:Math.max(0,p.ry??(p.h?p.h/2:p.r??0))};
}
export function createSpatialAudioScene(z,motion,obstacles=[],features=[],profile={}){
 const groups={};
 const isLava=Boolean(motion?.profile?.lava||profile.a==='lava'||profile.b==='lava');
 const water=isLava?'lava':[profile.a,profile.b].find(k=>waterTracks.has(k)&&k!=='lava'&&k!=='drips')||'stream';
 function add(k,p,range,scale=1){
  const b=bounds(p);if(!b||b.x<0||b.y<0||b.x>z.w||b.y>z.h)return;
  const arr=groups[k]??=([]);
  if(arr.some(q=>Math.hypot(q.x-b.x,q.y-b.y)<42))return;
  arr.push({...b,track:k,range,scale});
 }
 // Real extent rather than center distance for ponds and rivers.
 for(const p of motion?.water?.length?motion.water:obstacles.filter(o=>o.kind==='water'))add(water,p,water==='surf'?570:440);
 for(const p of motion?.falls||[])if(!isLava)add('torrent',p,520);
 for(const p of [...obstacles,...features]){
  const k=p.visual||p.kind;
  if(plants.has(k)||plants.has(p.kind))add('leaves',p,310,.85);
  if(k==='crystal'||p.kind==='crystal')add('crystal',p,270,.8);
  if(['lava','fire','flame','brazier'].includes(k))add(k==='lava'?'lava':'fire',p,350);
 }
 for(const p of motion?.ecology?.byKind?.bird||[])if(profile.wild>0)add('birds',p,430,.9);
 for(const p of motion?.ecology?.byKind?.butterfly||[])if(profile.wild>0)add('insects',p,290,.8);
 if(isLava||profile.a==='fire'||profile.b==='fire')for(const p of motion?.ecology?.byKind?.lantern||[])add('fire',p,240,.75);
 // Evenly sample across coordinate-sorted anchors; bounded irrespective of map size.
 const sources=[];
 for(const arr of Object.values(groups)){
  arr.sort((a,b)=>a.y-b.y||a.x-b.x);
  const n=Math.min(arr.length,POSITIONAL_AUDIO_BUDGET.perTrack);
  for(let i=0;i<n&&sources.length<POSITIONAL_AUDIO_BUDGET.total;i++)sources.push(arr[Math.floor(i*arr.length/n)]);
 }
 return {id:z.id,sources};
}
export function spatialAudioLevels(scene,listener){
 if(!scene?.sources?.length||!Number.isFinite(listener?.x)||!Number.isFinite(listener?.y))return {};
 const out={};
 for(const a of scene.sources){
  const dx=a.x-listener.x,dy=a.y-listener.y;
  const edgeX=Math.max(0,Math.abs(dx)-a.rx),edgeY=Math.max(0,Math.abs(dy)-a.ry);
  const distance=Math.hypot(edgeX,edgeY),n=clamp(1-distance/a.range);
  const level=n*n*(3-2*n)*a.scale,pan=clamp(Math.sign(dx)*edgeX/Math.max(80,a.range*.65),-.78,.78);
  if(!out[a.track]||level>out[a.track].level)out[a.track]={level,pan,anchor:a,distance};
 }
 return out;
}
export function applySpatialAudio(m,levels,night,shelter){
 const gains={...m},pans={};
 for(const [k,v] of Object.entries(levels)){
  const activity=k==='birds'?(1-night)*(1-shelter):k==='insects'?night*(1-shelter*.85):1-shelter*.25;
  if(k==='birds'||k==='insects'){
   if(gains[k])gains[k]*=.18+.82*v.level;
  }else if(gains[k]){
   gains[k]*=.25+.75*v.level;
  }else if(v.level>.06){
   gains[k]=v.level*activity*({torrent:.38,stream:.25,lake:.26,surf:.3,lava:.3,leaves:.18,crystal:.17,fire:.22}[k]||0);
  }
  pans[k]=v.pan*v.level;
 }
 return {gains,pans};
}
