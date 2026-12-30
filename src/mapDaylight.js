// Visual-only day/night phases. The existing weather clock remains authoritative;
// loot, weather buffs, saved data, and combat timing are not modified.
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
const fixed={dawn:{phase:'dawn',label:'Bình minh',night:.45,warm:.85,roost:.45},day:{phase:'day',label:'Ban ngày',night:0,warm:0,roost:0},dusk:{phase:'dusk',label:'Hoàng hôn',night:.55,warm:1,roost:.7},night:{phase:'night',label:'Ban đêm',night:1,warm:0,roost:1}};
export const DAYLIGHT_PHASES=Object.freeze(Object.fromEntries(Object.entries(fixed).map(([k,v])=>[k,Object.freeze(v)])));
export const DAYLIGHT_TRANSITION=18;
const gloomy=new Set(['valley','ink','dragon','echo','mine','heart','swordTomb','huyen_tinh_dong','fungalVault','voidInkArchive','bronzeCourt','demonCity','ma_mon_quan','u_minh_ma_uyen']);
const inferno=new Set(['ember','huyet_sa_hoang','demonCity','ma_mon_quan','u_minh_ma_uyen','emberBellMonastery']);
const heavenly=new Set(['spiritCity','cloudTerrace','heavenIsle','starSanctum','nineHeavens','dawnSealTerrace','astralPalace','originPrismCourt','glassTideBasin','emeraldSea','frost']);
export function dayLightAt(z,{index=0,remaining=90,nightFlag,weather=null,preview='auto'}={}){
 const id=z?.studio?.terrainSource||z?.id,override=z?.studio?.dayNight;
 const i=((Math.trunc(index)||0)%4+4)%4,r=Math.min(90,Math.max(0,Number.isFinite(remaining)?remaining:90));
 let state;
 if(preview!=='auto'&&fixed[preview])state=fixed[preview];
 else if(override==='day'||override==='night')state=fixed[override];
 else if(nightFlag===true&&i<2)state=fixed.night;
 else if(i===0&&r>90-DAYLIGHT_TRANSITION){
  const p=smooth((90-r)/DAYLIGHT_TRANSITION);state={phase:'dawn',label:'Bình minh',night:1-p,warm:Math.sin(p*Math.PI),roost:1-p};
 }else if(i===1&&r<DAYLIGHT_TRANSITION){
  const p=smooth(1-r/DAYLIGHT_TRANSITION);state={phase:'dusk',label:'Hoàng hôn',night:p,warm:Math.sin(p*Math.PI),roost:smooth(p*1.22)};
 }else state=i>=2?fixed.night:fixed.day;
 // Existing gloomy locations keep their character in daylight, without wrongly
 // suppressing birds during the actual day. Weather buffs remain separate.
 const palette=inferno.has(id)?{night:'#30152c',warm:'#e6a064'}:heavenly.has(id)?{night:'#1a254d',warm:'#fbd9a1'}:{night:'#15284d',warm:'#f2b275'};
 const cloudCover=preview==='auto'&&override!=='day'&&weather?.night&&i<2?.09:0;
 return {...state,palette,shade:Math.min(.30,.25*state.night+(gloomy.has(id)?.07:0)+cloudCover),warmAlpha:.11*state.warm};
}
export function studioDayLight(z,t,preview='auto'){
 // Preview auto accelerates only the existing four weather phases (24s/day).
 const sec=((Number.isFinite(t)?t:0)%24+24)%24;
 return dayLightAt(z,{index:Math.floor(sec/6),remaining:90-(sec%6)*15,preview});
}
export function drawDaylightTint(g,z,light,view){
 if(!light||!z)return;
 const x=Math.max(0,view?.x??0),y=Math.max(0,view?.y??0),w=Math.min(z.w,(view?.x??0)+(view?.w??z.w))-x,h=Math.min(z.h,(view?.y??0)+(view?.h??z.h))-y;
 if(w<=0||h<=0)return;
 g.save();if(light.shade>.001){g.globalAlpha=light.shade;g.fillStyle=light.palette.night;g.fillRect(x,y,w,h);}
 if(light.warmAlpha>.001){g.globalAlpha=light.warmAlpha;g.fillStyle=light.palette.warm;g.fillRect(x,y,w,h);}g.restore();
}
const visible=(p,v,pad=0)=>!v||p.x+pad>=v.x&&p.x-pad<=v.x+v.w&&p.y+pad>=v.y&&p.y-pad<=v.y+v.h;
const seed=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v);};
export function createNightLife(z,obstacles=[],features=[],ecology){
 const fireflies=[];
 // No invented wildlife underground, in snow, lava or demon wastelands.
 if(!ecology?.profile?.includes('butterfly'))return {fireflies};
 const plants=[...features.filter(p=>['grove','flower','pine','bamboo'].includes(p.visual)),...obstacles.filter(o=>['tree','bush'].includes(o.kind))];
 const seen=[];for(const p of plants){
  if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||seen.some(a=>Math.hypot(a.x-p.x,a.y-p.y)<115))continue;
  if(p.x<50||p.y<55||p.x>z.w-50||p.y>z.h-50)continue;
  seen.push(p);for(let k=0;k<2;k++)fireflies.push({x:p.x+(k?24:-24),y:p.y-14,phase:seed(p.x+k,p.y)*Math.PI*2,rx:22+10*k,ry:16+6*k,variant:k});
  if(fireflies.length>=56)break;
 }
 return {fireflies};
}
// Three tiny gradient textures built once. No new gradients per frame.
const glows=new Map();
function glowTexture(v){
 if(glows.has(v))return glows.get(v);if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=96;c.height=96;const g=c.getContext('2d');if(!g||!g.createRadialGradient)return null;
 const color=['255,179,78','255,229,151','221,124,213'][v%3],gradient=g.createRadialGradient(48,48,4,48,48,47);
 gradient.addColorStop(0,'rgba('+color+',0.58)');gradient.addColorStop(.35,'rgba('+color+',0.25)');gradient.addColorStop(1,'rgba('+color+',0)');
 g.fillStyle=gradient;g.fillRect(0,0,96,96);glows.set(v,c);return c;
}
export const NIGHT_LIGHT_BUDGET=Object.freeze({lantern:5,firefly:12});
export function drawNightLights(g,scene,view,t,light,{wide=false,animate=true,only=null,enabled=true,shelter=0}={}){
 const stats={lantern:0,firefly:0};if(!scene||!enabled||!light||light.night<.025)return stats;
 const n=light.night;g.save();
 if(!only||only==='lantern')for(const p of scene.ecology?.byKind?.lantern||[]){
  if(stats.lantern>=NIGHT_LIGHT_BUDGET.lantern+(wide?2:0))break;if(!visible(p,view,100))continue;
  const a=animate?.10*Math.sin(t*1.9+p.phase):0,x=p.x-Math.sin(a)*15,y=p.y+Math.cos(a)*15;
  const img=glowTexture(p.variant);if(!img)continue;g.globalAlpha=n*(animate?.72+.08*Math.sin(t*2+p.phase):.78);g.globalCompositeOperation='screen';
  g.drawImage(img,x-54,y-54,108,108);stats.lantern++;
 }
 g.globalCompositeOperation='source-over';
 // Tiny pixel points with two soft halo squares; drift around the same vegetation.
 if(animate&&shelter<.98&&(!only||only==='firefly'))for(const p of scene.nightLife?.fireflies||[]){
  if(stats.firefly>=NIGHT_LIGHT_BUDGET.firefly+(wide?4:0))break;if(!visible(p,view,55))continue;
  const a=t*.75+p.phase,x=Math.round(p.x+Math.sin(a)*p.rx),y=Math.round(p.y+Math.cos(a*1.37)*p.ry);
  if(!visible({x,y},view,5))continue;
  const pulse=(.15+.85*Math.pow(.5+.5*Math.sin(t*2.65+p.phase),3))*(1-shelter);
  g.fillStyle=p.variant?'#f8dc82':'#b9f58e';g.globalAlpha=n*pulse*.12;g.fillRect(x-5,y-5,11,11);
  g.globalAlpha=n*pulse*.32;g.fillRect(x-2,y-2,5,5);g.globalAlpha=n*pulse;g.fillStyle='#f8ffe1';g.fillRect(x,y,2,2);stats.firefly++;
 }
 g.restore();return stats;
}
