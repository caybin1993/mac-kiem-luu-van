import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import assert from 'node:assert/strict';
let calls=[];function context(){return new Proxy({}, {get(o,k){if(k==='measureText')return s=>({width:String(s).length*6});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});return k in o?o[k]:(...args)=>calls.push([k,...args]);},set(o,k,v){o[k]=v;return true;}});}
const ctx=context(),canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>({width:0,height:0,getContext:()=>context()})},localStorage:{getItem:()=>JSON.stringify({enabled:true,bgmVolume:.4,sfxVolume:.7}),setItem(){throw Error('save not allowed')}},Image:class{},matchMedia:()=>({matches:false}),setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,D=ns('data'),S=ns('state'),M=ns('studioWorldModel'),W=ns('mapWeather'),L=ns('mapDaylight'),A=ns('mapAudio'),Audio=ns('audio');
const local='.studio-data/world.json';if(fs.existsSync(local))M.applyProject(JSON.parse(fs.readFileSync(local,'utf8')).draft);
assert.equal(Object.keys(A.AMBIENT_PROFILES).length,48);assert.equal(new Set(Object.values(A.AMBIENT_PROFILES).map(p=>p.label)).size,48);
assert.equal(Audio.sound.ambientVolume,.32);assert.equal(Audio.sound.bgmVolume,.4);assert.equal(Audio.sound.sfxVolume,.7);
assert(Audio.audioSettingsMarkup().includes('audio-ambient-range'));
assert.equal(M.buildRuntimeMap({...M.fromBase('frost'),ambientGain:45}).studio.ambientGain,45);
let active=0,high=0,created=0,oneShots=0,stopped=0;
const param=()=>({value:0,setTargetAtTime(v){assert(Number.isFinite(v));this.value=v;}});
const ac={currentTime:0,state:'running',destination:{},createGain:()=>({gain:param(),connect(){},disconnect(){}}),createBuffer(ch,n,r){assert.equal(ch,1);assert.equal(r,16000);created++;const a=new Float32Array(n);return {getChannelData:()=>a,length:n,sampleRate:r};},createBufferSource(){return {loop:false,connect(){},disconnect(){},start(){if(this.loop){active++;high=Math.max(high,active);}else oneShots++;this.started=true;},stop(){if(this.started){if(this.loop)active--;this.started=false;stopped++;this.onended?.();}}};}};
for(const k of Object.keys(A.AMBIENT_TRACKS)){const b=A.synthAmbient(ac,k),a=b.getChannelData(0);let peak=0,power=0;for(const v of a){assert(Number.isFinite(v));peak=Math.max(peak,Math.abs(v));power+=v*v;}assert(peak<=.761&&power/a.length>1e-8,k+' sample quality');if(k!=='thunder')assert(Math.abs(a[0]-a[a.length-1])<.45,k+' loop seam');}
const engine=new A.AmbientEngine(ac);engine.setVolume(.32);
const village={id:'village'},day=L.dayLightAt(village,{preview:'day'}),night=L.dayLightAt(village,{preview:'night'});
const clear=W.resolveVisualWeather(village,{preview:'clear'}),rain=W.resolveVisualWeather(village,{preview:'rain'}),storm=W.resolveVisualWeather(village,{preview:'thunder'});
assert(A.ambientMix(village,clear,day).birds>0);assert(!A.ambientMix(village,clear,day).insects);assert(!A.ambientMix(village,clear,night).birds);assert(A.ambientMix(village,clear,night).insects>0);assert(A.ambientMix(village,rain,day).birds<A.ambientMix(village,clear,day).birds);
assert(A.ambientMix(village,storm,day).storm>0);assert.equal(Object.values(A.ambientMix({...village,studio:{ambientGain:0}},clear,day)).reduce((a,b)=>a+b,0),0);
let maps=0,checks=0,maxCache=0;
const snapshot=JSON.stringify(D.WEATHER_CYCLE);
for(const z of Object.values(D.ZONES)){assert(A.AMBIENT_PROFILES[z.id],z.id);
 for(let index=0;index<4;index++)for(const remaining of [90,86,60]){
  const weather=W.resolveVisualWeather(z,{index,remaining}),light=L.dayLightAt(z,{index,remaining}),mix=A.ambientMix(z,weather,light);
  assert(Object.keys(mix).length<=5);assert(Object.values(mix).reduce((a,b)=>a+b,0)<=1.000001);
  if(['cave','cold','inferno'].includes(weather.profile))assert(!mix.rain&&!mix.storm);
  ac.currentTime+=.26;engine.update(z,weather,light,ac.currentTime);assert(engine.voices.size<=7);assert(engine.cache.size<=12);maxCache=Math.max(maxCache,engine.cache.size);checks++;
 }maps++;
}
assert.equal(maps,48);engine.stop();assert.equal(active,0);assert.equal(engine.voices.size,0);
ac.currentTime+=1;const before=oneShots;engine.update(village,storm,night,9.36);assert.equal(oneShots,before+1);ac.currentTime+=.3;engine.update(village,storm,night,9.6);assert.equal(oneShots,before+1);
engine.update(village,storm,night,9.6,{hidden:true});assert.equal(active,0);
ac.currentTime+=1;engine.setVolume(0);engine.update(village,clear,day,12);assert.equal(active,0);
engine.setVolume(.32);ac.currentTime+=1;engine.update(village,clear,day,12);assert(active>0);engine.update(village,clear,day,12,{enabled:false});assert.equal(active,0);engine.close();
const art={complete:true,naturalWidth:768,naturalHeight:768};ns('landscapeMaterials').primeLandscapeMaterials(art,art);
const profile=S.createDefaultProfile({name:'Audio QA'});Object.defineProperty(profile,'_studioSandbox',{value:true});
const world=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
Audio.sound.ambient=new A.AmbientEngine(ac);Audio.sound.ambient.setVolume(.32);
for(const z of Object.values(D.ZONES)){const before=JSON.stringify(z);world.loadZone(z.id,true);world.weatherIdx=2;world.weatherTimer=60;world.isNight=true;world.resize();ac.currentTime+=.5;calls=[];world.render();assert(Audio.sound.ambient.voices.size<=7);assert.equal(JSON.stringify(z),before);}
Audio.sound.ambient.close();assert.equal(active,0);assert.equal(JSON.stringify(D.WEATHER_CYCLE),snapshot);
console.log('PASS: 48 distinct map profiles & real renders; '+checks+' weather/daylight mixes; '+Object.keys(A.AMBIENT_TRACKS).length+' synthesized tracks; max '+high+'/7 loop voices, '+maxCache+'/12 buffers; legacy volume, mute, visibility, thunder dedup, unchanged data.');
