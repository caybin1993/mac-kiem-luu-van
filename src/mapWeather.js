// Decorative weather, shared by GameWorld and Studio. No changes to combat
// weather ids, timers, buffs, loot, movement, online state or player saves.
const profiles={
 temperate:{label:'Ôn hòa',cycle:['clear','rain','thunder','mist']},
 wet:{label:'Sông hồ · đầm lầy',cycle:['mist','rain','thunder','mist']},
 cold:{label:'Hàn địa',cycle:['clear','snow','snow','mist']},
 sky:{label:'Tiên giới · tầng mây',cycle:['clear','mist','thunder','mist']},
 desert:{label:'Hoang mạc',cycle:['clear','dust','dust','mist']},
 inferno:{label:'Hỏa vực · ma giới',cycle:['ash','ash','thunder','mist']},
 cave:{label:'Hang động · kiến trúc kín',cycle:['clear','mist','mist','mist']}
};
const groups={
 temperate:'village town city trang_vien tea pine sakura valley lotus dewGrove bambooHollow van_moc_khe u_truc_tieu_canh frontierCity loi_dai dragon',
 wet:'marsh gorge moonLake emeraldSea glassTideBasin ngan_nguyet_do',
 cold:'frost nineHeavens heavenIsle',
 sky:'spiritCity cloudTerrace starSanctum astralPalace dawnSealTerrace originPrismCourt ancientSwords',
 desert:'saltDunes',
 inferno:'ember huyet_sa_hoang u_minh_ma_uyen emberBellMonastery demonCity ma_mon_quan',
 cave:'echo ink mine heart huyen_tinh_dong fungalVault bronzeCourt swordTomb voidInkArchive'
};
export const WEATHER_PROFILES=Object.freeze(Object.fromEntries(Object.entries(groups).flatMap(([key,maps])=>maps.split(' ').map(id=>[id,Object.freeze({...profiles[key],cycle:Object.freeze([...profiles[key].cycle]),key})]))));
export const VISUAL_WEATHER=Object.freeze({clear:'Trời quang',rain:'Mưa',thunder:'Giông sét',mist:'Sương mù',snow:'Tuyết rơi',ash:'Tro lửa',dust:'Bụi cát'});
export const WEATHER_ICON=Object.freeze({clear:'☀',rain:'🌧',thunder:'⚡',mist:'🌫',snow:'❄',ash:'🔥',dust:'💨'});
export const WEATHER_TRANSITION=8;
const WEATHER_KEYS=['clear','rain','thunder','mist'];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const fract=x=>x-Math.floor(x);
const mod=(x,r)=>((x%r)+r)%r;
export function weatherProfile(z){return WEATHER_PROFILES[z?.studio?.terrainSource||z?.terrainSource||z?.id]||profiles.temperate;}
export function weatherModes(z){return [...new Set(['clear',...weatherProfile(z).cycle])];}
export function isVisualWeather(v){return v==null||v==='auto'||Object.hasOwn(VISUAL_WEATHER,v);}
export function resolveVisualWeather(z,{index=0,remaining=90,weather=null,preview='auto'}={}){
 const profile=weatherProfile(z),cycle=profile.cycle,i=mod(Math.trunc(index)||0,4);
 const saved=z?.studio?.visualWeather??z?.visualWeather??'auto';
 const fixed=preview!=='auto'?preview:saved;
 const requested=weatherModes(z).includes(fixed)?fixed:null;
 // Existing fixed gameplay weather is converted to the same climate slot, not changed.
 const oldOverride=z?.studio?.weather??z?.weather;
 const slot=oldOverride&&oldOverride!=='auto'?WEATHER_KEYS.indexOf(oldOverride):-1;
 const current=requested||cycle[slot>=0?slot:i],previous=cycle[mod(i-1,4)];
 const r=clamp(Number.isFinite(remaining)?remaining:90,0,90);
 const blend=requested||slot>=0||current===previous?1:smooth((90-r)/WEATHER_TRANSITION);
 const layers=blend<1?[{kind:previous,weight:1-blend},{kind:current,weight:blend}].filter(p=>p.weight>.002):[{kind:current,weight:1}];
 const shelter=layers.reduce((n,p)=>n+p.weight*({rain:.55,thunder:.99,snow:.60,ash:.8,dust:.8,mist:.12}[p.kind]||0),0);
 return {kind:current,label:VISUAL_WEATHER[current],profile:profile.key||'temperate',layers,shelter:clamp(shelter),restricted:fixed!=='auto'&&!requested,weatherId:weather?.id||WEATHER_KEYS[i]};
}
export function studioVisualWeather(z,t,preview='auto'){
 const sec=mod(Number.isFinite(t)?t:0,24);
 return resolveVisualWeather(z,{index:Math.floor(sec/6),remaining:90-(sec%6)*15,preview});
}
const hash=(x,y,k=0)=>fract(Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453123);
function rectFor(z,v){
 const x=Math.max(0,v?.x??0),y=Math.max(0,v?.y??0),w=Math.min(z.w,(v?.x??0)+(v?.w??z.w))-x,h=Math.min(z.h,(v?.y??0)+(v?.h??z.h))-y;return w>0&&h>0?{x,y,w,h}:null;
}
export const WEATHER_BUDGET=Object.freeze({particles:44,mist:3,bolt:1,flash:.055});
const spriteCache=new Map();
function fogSprite(kind){
 if(spriteCache.has(kind))return spriteCache.get(kind);
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=160;c.height=48;const g=c.getContext('2d');
 if(!g||!g.createRadialGradient)return null;
 const color=kind==='dust'?'214,175,113':kind==='ash'?'176,118,117':'191,219,222';
 // One low-resolution stamp per color, shared and cached.
 for(let i=0;i<4;i++){
  const x=24+i*36,y=24+Math.sin(i*2)*4,r=24+i%2*3,grad=g.createRadialGradient(x,y,1,x,y,r);
  grad.addColorStop(0,'rgba('+color+',.32)');grad.addColorStop(.58,'rgba('+color+',.17)');grad.addColorStop(1,'rgba('+color+',0)');
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
 }
 spriteCache.set(kind,c);return c;
}
const palette={rain:'#a9d9eb',thunder:'#bacce9',snow:'#edf7ff',ash:'#f3ad85',dust:'#ddbd8c',mist:'#b5d6d1'};
function drawFog(g,z,r,t,kind,weight,light,budget){
 const img=fogSprite(kind);if(!img||!budget)return 0;
 const w=Math.max(140,r.w*.68),h=Math.max(44,r.h*.15);let count=0;
 for(let i=0;i<budget;i++){
  const p=fract(i*.381966+t*(kind==='dust'?.027:.012)),x=r.x+r.w*(p*1.5-.25),y=r.y+r.h*(.12+fract(i*.61+.23)*.78);
  g.globalAlpha=weight*(kind==='mist'?.46:.28)*(light?.night>.5?.78:1);g.drawImage(img,x-w/2,y-h/2,w,h);count++;
 }
 return count;
}
// Screen cells in world-space: no per-particle objects, no frame timers, no RNG mutation.
// Each cell has a deterministic path; camera panning reveals existing precipitation.
function precipitation(g,r,t,kind,weight,light,limit,wide){
 if(limit<=0)return 0;
 const cell=Math.max(45,Math.sqrt(r.w*r.h/Math.max(1,limit))*.82),startX=Math.floor(r.x/cell),startY=Math.floor(r.y/cell),endX=Math.ceil((r.x+r.w)/cell),endY=Math.ceil((r.y+r.h)/cell);
 const wet=kind==='rain'||kind==='thunder',snow=kind==='snow',v=wide?clamp(Math.min(r.w,r.h)/600,1,3):1;
 const speed=wet?380:snow?36:kind==='dust'?24:23,wind=wet?-95:snow?15:kind==='dust'?72:13;
 g.strokeStyle=palette[kind];g.fillStyle=palette[kind];g.lineWidth=(wet?1.15:1)*v;
 if(wet)g.beginPath();let n=0;g.globalAlpha=weight*(wet?.47:snow?.82:.60)*(light?.night>.5?1:.90);
 for(let yy=startY;yy<endY&&n<limit;yy++)for(let xx=startX;xx<endX&&n<limit;xx++){
  const p=hash(xx,yy,3),q=hash(xx,yy,4),f=fract(p+t*wind/cell),j=fract(q+t*speed/cell),x=xx*cell+f*cell,y=yy*cell+j*cell;
  if(x<r.x||x>r.x+r.w||y<r.y||y>r.y+r.h)continue;
  if(wet){const len=(kind==='thunder'?17:11)+p*9;g.moveTo(x,y);g.lineTo(x-len*.27*v,y+len*v);}
  else if(snow){const size=(1.4+p*2.2)*v,xx=x+Math.sin(t*1.5+p*6)*4*v;g.fillRect(Math.round(xx),Math.round(y),size,size);if(n%7===0){g.fillRect(xx-size,y+size*.4,size*3,size*.55);g.fillRect(xx+size*.4,y-size,size*.55,size*3);}}
  else{const size=(1.5+p*1.5)*v;g.fillRect(Math.round(x),Math.round(y),size*(kind==='dust'?2:1),size);}
  n++;
 }
 if(wet)g.stroke();return n;
}
export function stormPulse(t,weight=1){
 // At most one gentle, non-strobing bolt in an 11-second window.
 const phase=mod(t+2,11),p=phase/0.72;return p<1?Math.sin(p*Math.PI)*weight:0;
}
function drawBolt(g,r,t,weight,light,wide){
 const intensity=stormPulse(t,weight);if(intensity<.012)return 0;
 const cycle=Math.floor((t+2)/11),vx=r.x+r.w*(hash(cycle,5,.1)>.5?.78:.22),top=r.y+r.h*.025,bottom=r.y+r.h*.36,height=bottom-top;
 const pts=[[vx,top]];
 for(let i=1;i<7;i++)pts.push([vx+(hash(cycle,i,8)-.5)*r.w*.11,top+height*i/7]);
 pts.push([vx-r.w*.02,bottom]);
 g.save();g.globalAlpha=Math.min(WEATHER_BUDGET.flash,intensity*.055);g.fillStyle='#b5d8ff';g.fillRect(r.x,r.y,r.w,r.h);
 g.strokeStyle='#bcdbff';g.globalAlpha=intensity*.24;g.lineWidth=wide?5:4;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
 g.strokeStyle='#f3fbff';g.globalAlpha=intensity*.66;g.lineWidth=wide?2:1.5;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.moveTo(...pts[3]);g.lineTo(pts[3][0]+r.w*.065,pts[3][1]+height*.13);g.lineTo(pts[3][0]+r.w*.045,pts[3][1]+height*.23);g.stroke();g.restore();return 1;
}
export function drawWeatherField(g,z,state,view,t,light,{animate=true,wide=false}={}){
 const stats={rain:0,snow:0,ash:0,dust:0,mist:0,bolt:0};if(!z||!state)return stats;
 const r=rectFor(z,view);if(!r)return stats;
 const cap=WEATHER_BUDGET.particles+(wide?18:0),fogCap=WEATHER_BUDGET.mist+(wide?1:0);
 // Clip every sprite/bolt to world bounds and viewport. Weather goes below combat text.
 g.save();g.beginPath();g.rect(r.x,r.y,r.w,r.h);g.clip();
 let remaining=cap,fogLeft=fogCap;
 for(const {kind,weight} of state.layers){
  if(kind==='clear'||weight<=0)continue;
  g.globalAlpha=weight*(kind==='thunder'?.085:kind==='mist'?.046:kind==='snow'?.035:.028)*(light?.night>.5?.8:1);
  g.fillStyle=kind==='ash'?'#9b5551':kind==='dust'?'#b08a5a':kind==='snow'?'#92c8e0':'#718dba';g.fillRect(r.x,r.y,r.w,r.h);
  if((kind==='mist'||kind==='dust'||kind==='ash'||kind==='thunder')&&fogLeft){const n=drawFog(g,z,r,animate?t:0,kind==='thunder'?'mist':kind,weight,light,Math.min(fogLeft,Math.max(1,Math.ceil(fogCap*weight))));stats.mist+=n;fogLeft-=n;}
  if(!animate)continue;
  if(kind!=='mist'&&remaining&&!(kind==='thunder'&&state.indoorLightning)){const precip=kind==='thunder'&&state.profile==='inferno'?'ash':kind;const n=precipitation(g,r,t,precip,weight,light,Math.min(remaining,Math.max(1,Math.ceil(cap*weight))),wide);stats[precip==='thunder'?'rain':precip]+=n;remaining-=n;}
  if(kind==='thunder'&&!stats.bolt&&!state.suppressBolt)stats.bolt=drawBolt(g,r,t,weight,light,wide);
 }
 g.restore();return stats;
}
