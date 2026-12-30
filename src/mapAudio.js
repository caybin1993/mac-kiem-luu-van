/* Original procedural environmental sound design. No music, network, or save access.
 * Shared by game and Studio, with bounded mono sample cache and audio voices. */
import {stormPulse} from './mapWeather.js';
import {spatialAudioLevels,applySpatialAudio} from './spatialAudio.js';
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const definitions={
 village:['Suối làng · chim vườn','stream',.48,'village',.22,.56],
 town:['Phố trấn · gió mái ngói','village',.48,'wind',.18,.28],
 city:['Thành cổ · sân đá','village',.37,'wind',.32,.18],
 trang_vien:['Vườn linh điền · lá non','leaves',.52,'stream',.25,.74],
 tea:['Đồi trà · trúc reo','leaves',.46,'stream',.41,.62],
 pine:['Rừng tùng · gió rừng','leaves',.56,'wind',.34,.46],
 sakura:['Hoa anh đào · suối nhỏ','leaves',.39,'stream',.37,.68],
 valley:['Thung lũng · gió dội','wind',.52,'cave',.21,.16],
 lotus:['Hồ sen · nước vỗ','lake',.53,'leaves',.25,.56],
 dewGrove:['Linh lộ cốc · giọt sương','stream',.42,'leaves',.47,.82],
 bambooHollow:['Rừng trúc · lá xào xạc','leaves',.68,'wind',.25,.5],
 van_moc_khe:['Vân Mộc Khê · nước chảy','stream',.62,'leaves',.35,.66],
 u_truc_tieu_canh:['U trúc · gió kín','leaves',.41,'cave',.27,.29],
 frontierCity:['Vân Khê Thành · kênh nước','village',.38,'stream',.39,.24],
 loi_dai:['Lôi đài · sân gió','wind',.44,'village',.12,.08],
 dragon:['Long Miên Lĩnh · gió núi','wind',.64,'cave',.29,.12],
 marsh:['Đầm lầy · nước và côn trùng','lake',.54,'leaves',.29,.78],
 gorge:['Nghịch Lưu Hạp · thác nước','torrent',.65,'wind',.24,.12],
 moonLake:['Nguyệt Kính Hồ · sóng lặng','lake',.46,'wind',.18,.45],
 emeraldSea:['Bích Lạc Linh Hải · biển','surf',.66,'wind',.21,.05],
 glassTideBasin:['Hải Kính Lưu Ly · thủy triều','surf',.45,'lake',.36,.04],
 ngan_nguyet_do:['Ngân Nguyệt Độ · bến nước','lake',.58,'village',.19,.35],
 frost:['Hàn Nguyệt Cốc · gió tuyết','cold',.61,'cave',.14,0],
 nineHeavens:['Cửu Tiêu · cuồng phong lạnh','cold',.47,'wind',.46,0],
 heavenIsle:['Thiên đảo · không khí lạnh','wind',.49,'cold',.27,.12],
 spiritCity:['Tiên thành · gió thanh','wind',.35,'village',.2,.12],
 cloudTerrace:['Vân đài · mây gió','wind',.63,'cold',.16,0],
 starSanctum:['Tinh Lôi Thần Uyên · khí xoáy','wind',.48,'cave',.33,0],
 astralPalace:['Tinh thần cổ điện · vọng xa','cave',.34,'wind',.41,0],
 dawnSealTerrace:['Đài Ấn Tịch Dương · gió cao','wind',.58,'leaves',.11,.08],
 originPrismCourt:['Lưỡng nghi · tinh thạch','crystal',.43,'wind',.28,0],
 ancientSwords:['Kiếm mộ · gió qua đá','wind',.53,'crystal',.22,0],
 saltDunes:['Hoàng Sa · cát thổi','sand',.64,'wind',.31,0],
 ember:['Xích Viêm · dung nham','lava',.63,'fire',.33,0],
 huyet_sa_hoang:['Huyết Sa · gió nóng','sand',.47,'lava',.32,0],
 u_minh_ma_uyen:['Ma uyên · vực sâu','cave',.47,'lava',.35,0],
 emberBellMonastery:['Tịch Chung · lửa âm ỉ','fire',.62,'cave',.18,0],
 demonCity:['Ma thành · hỏa đăng','fire',.46,'wind',.24,0],
 ma_mon_quan:['Ma môn · gió qua cổng','wind',.39,'fire',.32,0],
 echo:['Hồi Thanh Động · nước nhỏ','cave',.49,'drips',.38,0],
 ink:['Trầm Mặc Quật · âm vọng','cave',.62,'drips',.18,0],
 mine:['Khoáng tỉnh · đá rỗng','cave',.45,'crystal',.31,0],
 heart:['Ngẫu Tâm Quật · nước ngầm','drips',.52,'stream',.28,0],
 huyen_tinh_dong:['Huyền Tinh · tinh thể','crystal',.63,'drips',.21,0],
 fungalVault:['Tử tinh u động · giọt ngầm','drips',.41,'cave',.36,0],
 bronzeCourt:['Thanh Đồng Bí Cung · vọng đá','cave',.54,'crystal',.19,0],
 swordTomb:['Cổ mộ · vực kín','cave',.66,'wind',.12,0],
 voidInkArchive:['Mặc Không · không gian kín','cave',.53,'crystal',.27,0]
};
export const AMBIENT_PROFILES=Object.freeze(Object.fromEntries(Object.entries(definitions).map(([id,[label,a,av,b,bv,wild]])=>[id,Object.freeze({label,a,av,b,bv,wild})])));
export const AMBIENT_TRACKS=Object.freeze({stream:'Suối chảy',torrent:'Thác nước',lake:'Nước hồ',surf:'Sóng biển',village:'Gió qua mái nhà',leaves:'Lá xào xạc',wind:'Gió núi',cold:'Gió lạnh',cave:'Âm vang hang',drips:'Nước nhỏ giọt',crystal:'Tinh thạch rung',sand:'Cát thổi',lava:'Dung nham',fire:'Lửa tí tách',birds:'Chim hót',insects:'Dế đêm',rain:'Mưa rơi',storm:'Mưa giông',mist:'Hơi sương',snow:'Gió tuyết',ash:'Tro lửa',dust:'Gió bụi',thunder:'Sấm xa'});
export const AMBIENT_BUDGET=Object.freeze({loops:7,targets:5,cache:12,rate:16000,seconds:8,update:.22});
export function validAmbientPreset(v){return v==null||v==="auto"||Object.hasOwn(AMBIENT_PROFILES,v);}
export function ambientProfile(z){const override=z?.studio?.ambientPreset??z?.ambientPreset;const id=z?.studio?.terrainSource||z?.terrainSource||z?.id;return Object.hasOwn(AMBIENT_PROFILES,override)?AMBIENT_PROFILES[override]:Object.hasOwn(AMBIENT_PROFILES,id)?AMBIENT_PROFILES[id]:AMBIENT_PROFILES.pine;}
export function ambientGain(z){const v=z?.studio?.ambientGain??z?.ambientGain??100;return Number.isFinite(v)?clamp(v/100):1;}
export function ambientFrame(z,weather,light,spatial=null){
 const p=ambientProfile(z),night=clamp(light?.night??0),shelter=clamp(weather?.shelter??0),gain=ambientGain(z),m={};
 const add=(k,v)=>{if(v>0)m[k]=(m[k]||0)+v;};
 add(p.a,p.av*(1-shelter*.25));add(p.b,p.bv*(1-shelter*.38));
 if(!z?.noWildlife){add('birds',p.wild*(1-night)*(1-shelter)*.58);
 add('insects',p.wild*night*(1-shelter*.85)*.48);}
 for(const l of weather?.layers||[]){
  const k=l.kind,track=k==='thunder'?(weather.profile==='inferno'?'ash':'storm'):k;
  if(k!=='clear')add(track,l.weight*({rain:.65,thunder:.7,mist:.16,snow:.34,ash:.35,dust:.43}[k]||0));
 }
 const local=spatialAudioLevels(spatial?.scene,spatial?.listener),adjusted=applySpatialAudio(m,local,night,shelter);
 const tracks=Object.entries(adjusted.gains).filter(([,v])=>v>.014).sort((a,b)=>b[1]-a[1]).slice(0,AMBIENT_BUDGET.targets);
 const sum=tracks.reduce((n,[,v])=>n+v,0);
 return {mix:Object.fromEntries(tracks.map(([k,v])=>[k,v/Math.max(1,sum)*gain])),pans:adjusted.pans,local};
}
export function ambientMix(z,weather,light,spatial=null){return ambientFrame(z,weather,light,spatial).mix;}
const tau=Math.PI*2;
// Periodic amplitude envelope and seeded noise, generated once at a low sample rate.
// Crossfade the loop boundaries using the last 80 ms of a continued signal.
export function synthAmbient(ctx,kind){
 const rate=AMBIENT_BUDGET.rate,sec=kind==='thunder'?3.4:AMBIENT_BUDGET.seconds,n=Math.floor(sec*rate),over=kind==='thunder'?0:Math.floor(rate*.08);
 const buffer=ctx.createBuffer(1,n,rate),out=buffer.getChannelData(0),raw=new Float32Array(n+over);
 let seed=2166136261;for(const c of kind)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 let low=0,slow=0,crackle=0,bubble=0,drop=0;
 for(let i=0;i<raw.length;i++){
  const t=i/rate,w=rng()*2-1;low+=.075*(w-low);slow+=.008*(w-slow);const high=w-low,mid=low-slow;
  const swell=.60+.22*Math.sin(tau*t/sec*2)+.14*Math.sin(tau*t/sec*5+1.3);
  if(rng()<.0013)crackle=(rng()*.8+.2);crackle*=.946;
  if(rng()<.0022)bubble=rng();bubble*=.989;
  const local=t%1.63;if(local<1/rate*1.01)drop=.4+rng()*.6;
  let v=0;
  switch(kind){
   case 'stream':v=(mid*.64+high*.10+Math.sin(tau*(620*t+8*Math.sin(t*3)))*bubble*.13)*(.76+.24*Math.sin(tau*t/sec*7));break;
   case 'torrent':v=low*.38+mid*.4+high*.14;break;
   case 'lake':v=(mid*.36+high*.10)*(.32+.68*Math.pow(.5+.5*Math.sin(tau*t/sec*3),3));break;
   case 'surf':v=(slow*1.6+mid*.49+high*.17)*Math.pow(.5+.5*Math.sin(tau*t/sec*2),2);break;
   case 'village':v=(mid*.48+slow*.39)*swell+Math.sin(tau*94*t)*crackle*.08;break;
   case 'leaves':v=(high*.2+mid*.36)*swell*(.4+.6*Math.sin(t*12)**2);break;
   case 'wind':v=(slow*1.6+mid*.45)*swell;break;
   case 'cold':v=(slow*.75+mid*.43+high*.08)*swell;break;
   case 'cave':v=slow*1.9+mid*.06;break;
   case 'drips':v=(Math.sin(tau*(1250*local-310*local*local))*.48+Math.sin(tau*780*local)*.16)*Math.exp(-local*22)*Math.min(1,local*200)*drop;break;
   case 'crystal':v=(Math.sin(tau*390*t+1.7*Math.sin(tau*.19*t))*mid*.45+slow*.8)*swell;break;
   case 'sand':case 'dust':v=(mid*.43+high*.25)*swell;break;
   case 'lava':v=slow*1.9+mid*.30+Math.sin(tau*(53*t+2*Math.sin(t*2)))*bubble*.18;break;
   case 'fire':case 'ash':v=mid*.22+high*.52*crackle+slow*.55;break;
   case 'rain':case 'storm':v=high*.21+mid*.44+crackle*high*.20+(kind==='storm'?slow*.75:0);break;
   case 'mist':v=mid*.12+slow*.7;break;
   case 'snow':v=(mid*.26+slow*.76)*swell;break;
   case 'birds':{
    const phrase=t%2.6,q=phrase%0.23;const gate=phrase<.68&&q<.13?Math.sin(Math.PI*q/.13)**2:0;
    const f=1900+380*Math.sin(phrase*8)+270*Math.sin(q*20);
    v=Math.sin(tau*(f*q+1100*q*q))*gate*.24;break;}
   case 'insects':{const q=t%.28,gate=q<.10?Math.sin(Math.PI*q/.10)**2:0;v=(Math.sin(tau*3150*t)+Math.sin(tau*3290*t)*.4)*gate*.12*(.65+.35*Math.sin(t*2)**2);break;}
   case 'thunder':{const e=Math.min(1,t*17)*Math.exp(-t*1.27)*Math.min(1,(sec-t)*3);v=(slow*4.3+low*.46+mid*.22+Math.sin(tau*44*t)*.08)*e;break;}
  }
  raw[i]=clamp(v,-.76,.76);
 }
 for(let i=0;i<n;i++){const w=i<over?.5-.5*Math.cos(Math.PI*i/over):1;out[i]=i<over?raw[i]*w+raw[n+i]*(1-w):raw[i];}
 return buffer;
}
export class AmbientEngine{
 constructor(ctx,destination=ctx.destination){this.ctx=ctx;this.bus=ctx.createGain();this.bus.gain.value=0;this.bus.connect(destination);this.voices=new Map();this.cache=new Map();this.last=-Infinity;this.volume=.32;this.enabled=true;this.lastStorm=null;this.bolt=null;}
 getBuffer(k){if(this.cache.has(k)){const b=this.cache.get(k);this.cache.delete(k);this.cache.set(k,b);return b;}const b=synthAmbient(this.ctx,k);this.cache.set(k,b);while(this.cache.size>AMBIENT_BUDGET.cache)this.cache.delete(this.cache.keys().next().value);return b;}
 setVolume(v){this.volume=clamp(Number(v)||0);this.bus.gain.setTargetAtTime(this.enabled?this.volume*.65:0,this.ctx.currentTime,.12);if(!this.volume)this.stop();}
 remove(k){const v=this.voices.get(k);if(!v)return;try{v.source.stop();}catch{}v.source.disconnect();v.gain.disconnect();v.panner?.disconnect();this.voices.delete(k);}
 stop(){for(const k of [...this.voices.keys()])this.remove(k);if(this.bolt){const old=this.bolt;this.bolt=null;try{old.stop();}catch{}old.disconnect();}this.last=-Infinity;this.lastStorm=null;this.bus.gain.setTargetAtTime(0,this.ctx.currentTime,.06);}
 close(){this.stop();this.bus.disconnect();this.cache.clear();}
 update(z,weather,light,time,{enabled=true,hidden=false,spatial=null}={}){
  this.enabled=enabled;
  if(!enabled||hidden||!this.volume){if(this.voices.size||this.bolt)this.stop();return;}
  if(this.ctx.state!=='running')return;
  const now=this.ctx.currentTime;if(now-this.last<AMBIENT_BUDGET.update)return;this.last=now;
  this.bus.gain.setTargetAtTime(this.volume*.65,now,.18);
  const frame=ambientFrame(z,weather,light,spatial),targets=frame.mix;this.lastFrame=frame;
  for(const [k,v] of this.voices){
   const target=targets[k]||0;
   if(!target&&v.idle==null)v.idle=now;
   if(target)v.idle=null;
   if(v.idle!=null&&now-v.idle>1.6){this.remove(k);continue;}
   if(Math.abs(target-v.target)>.009){v.target=target;v.gain.gain.setTargetAtTime(target,now,.32);}const pan=frame.pans[k]||0;if(v.panner&&Math.abs(pan-v.pan)>.025){v.pan=pan;v.panner.pan.setTargetAtTime(pan,now,.32);}
  }
  for(const [k,target] of Object.entries(targets)){
   if(!target||this.voices.has(k))continue;
   if(this.voices.size>=AMBIENT_BUDGET.loops){const idle=[...this.voices].filter(([,v])=>v.idle!=null).sort((a,b)=>a[1].idle-b[1].idle)[0];if(!idle)continue;this.remove(idle[0]);}
   const gain=this.ctx.createGain(),source=this.ctx.createBufferSource();source.buffer=this.getBuffer(k);source.loop=true;gain.gain.value=0;source.connect(gain);const panner=typeof this.ctx.createStereoPanner==='function'?this.ctx.createStereoPanner():null;const pan=frame.pans[k]||0;if(panner){panner.pan.value=pan;gain.connect(panner);panner.connect(this.bus);}else gain.connect(this.bus);source.start(now,((time||0)%AMBIENT_BUDGET.seconds+AMBIENT_BUDGET.seconds)%AMBIENT_BUDGET.seconds);gain.gain.setTargetAtTime(target,now,.32);this.voices.set(k,{source,gain,panner,pan,target,idle:null});
  }
  const storm=weather?.layers?.find(l=>l.kind==='thunder'&&l.weight>.18),cycle=Math.floor((time+2)/11),tag=z.id+':'+cycle;
  if(storm&&!weather?.suppressBolt&&stormPulse(time,storm.weight)>.05&&this.lastStorm!==tag&&ambientGain(z)>0){
   this.lastStorm=tag;
   if(this.bolt){const old=this.bolt;this.bolt=null;try{old.stop();}catch{}old.disconnect();}
   const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=this.getBuffer('thunder');g.gain.value=.45*storm.weight*ambientGain(z);s.connect(g);g.connect(this.bus);s.onended=()=>{s.disconnect();g.disconnect();if(this.bolt===s)this.bolt=null;};this.bolt=s;s.start(now+.22);
  }
 }
}
