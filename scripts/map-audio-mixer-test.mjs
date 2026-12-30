import assert from 'node:assert/strict';
import {AMBIENT_PROFILES,AMBIENT_TRACKS,AmbientEngine,ambientMix,synthAmbient,validAmbientPreset,ambientProfile} from '../src/mapAudio.js';
import {resolveVisualWeather} from '../src/mapWeather.js';
import {dayLightAt} from '../src/mapDaylight.js';
// Pure mixer only: no game runtime, network, files, telemetry or storage.
let voices=0,max=0,events=0;
const ctx={state:'running',currentTime:0,destination:{},createGain(){return {gain:{value:0,setTargetAtTime(v){assert(Number.isFinite(v));this.value=v;}},connect(){},disconnect(){}}},createBuffer(c,n){let a=new Float32Array(n);return{getChannelData:()=>a}},createBufferSource(){return {connect(){},disconnect(){},start(){this.playing=true;if(this.loop){voices++;max=Math.max(max,voices);}else events++;},stop(){if(!this.playing)return;this.playing=false;if(this.loop)voices--;this.onended?.();}}}};
assert.equal(Object.keys(AMBIENT_PROFILES).length,48);
assert(validAmbientPreset('frost')&&!validAmbientPreset('toString'));
assert.equal(ambientProfile({id:'village',studio:{ambientPreset:'frost'}}).label,AMBIENT_PROFILES.frost.label);
for(const k of Object.keys(AMBIENT_TRACKS)){let a=synthAmbient(ctx,k).getChannelData(0),p=0;for(const v of a){assert(Number.isFinite(v));p+=v*v;}assert(p/a.length>1e-8);}
const engine=new AmbientEngine(ctx);engine.setVolume(.32);let cases=0;
for(const id of Object.keys(AMBIENT_PROFILES)){
 const zone={id};for(let index=0;index<4;index++)for(const remaining of [90,86,60]){
  const weather=resolveVisualWeather(zone,{index,remaining}),light=dayLightAt(zone,{index,remaining}),mix=ambientMix(zone,weather,light);assert(Object.values(mix).reduce((a,b)=>a+b,0)<=1.000001);assert(Object.keys(mix).length<=5);ctx.currentTime+=.3;engine.update(zone,weather,light,ctx.currentTime);assert(engine.voices.size<=7&&engine.cache.size<=12);cases++;
 }
}
engine.stop();assert.equal(voices,0);
const zone={id:'village'},storm=resolveVisualWeather(zone,{preview:'thunder'}),night=dayLightAt(zone,{preview:'night'}),before=events;
ctx.currentTime+=1;engine.update(zone,storm,night,9.36);
ctx.currentTime+=.3;engine.update(zone,storm,night,9.6);assert.equal(events,before+1);
engine.update(zone,storm,night,9.6,{hidden:true});assert.equal(voices,0);engine.close();
console.log('PASS isolated mixer: '+cases+' combinations, 48 profiles, '+Object.keys(AMBIENT_TRACKS).length+' sound textures, '+max+'/7 looping voices, thunder dedup and hidden mute.');
