import assert from 'node:assert/strict';
import {createSpatialAudioScene,spatialAudioLevels,POSITIONAL_AUDIO_BUDGET} from '../src/spatialAudio.js';
import {AMBIENT_PROFILES,AmbientEngine,ambientFrame,ambientMix} from '../src/mapAudio.js';
import {resolveVisualWeather} from '../src/mapWeather.js';
import {dayLightAt} from '../src/mapDaylight.js';
const z={id:'village',w:1800,h:1800,spawn:{x:900,y:900}};
const obs=[{kind:'water',x1:200,y1:300,x2:470,y2:700},{kind:'tree',x:1000,y:500,r:35},{kind:'crystal',x:1250,y:1400,r:24}];
const motion={water:[{x:335,y:500,w:270,h:400}],falls:[{x:335,y:400,w:70,h:160}],profile:{},ecology:{byKind:{bird:[{x:1000,y:500}],butterfly:[{x:1000,y:500}]}}};
const scene=createSpatialAudioScene(z,motion,obs,[],AMBIENT_PROFILES.village),snapshot=JSON.stringify(scene);
const near=spatialAudioLevels(scene,{x:185,y:500}),far=spatialAudioLevels(scene,{x:1600,y:1600});
assert(near.stream.level>.9);assert.equal(far.stream.level,0);assert(near.stream.pan>0);
const left=spatialAudioLevels(scene,{x:520,y:500});assert(left.stream.pan<0);
const clear=resolveVisualWeather(z,{preview:'clear'}),day=dayLightAt(z,{preview:'day'}),night=dayLightAt(z,{preview:'night'});
const mix=(p,l=day,w=clear)=>ambientFrame(z,w,l,{scene,listener:p});
assert(mix({x:185,y:500}).mix.stream>mix({x:1600,y:1600}).mix.stream);
assert(mix({x:1000,y:500}).mix.birds>0);assert(!mix({x:1000,y:500},night).mix.birds);
assert(mix({x:1000,y:500},night).mix.insects>0);
assert(mix({x:1000,y:500},day,resolveVisualWeather(z,{preview:'rain'})).mix.birds < mix({x:1000,y:500},day).mix.birds);
assert.equal(JSON.stringify(scene),snapshot);
let count=0,maxSources=0;
for(const [id,profile] of Object.entries(AMBIENT_PROFILES)){
 const map={...z,id},isLava=id==='ember'||id==='huyet_sa_hoang',m={...motion,profile:{lava:isLava}},features=Array.from({length:300},(_,i)=>({visual:'pine',x:60+(i%15)*110,y:60+Math.floor(i/15)*82,r:20})),s=createSpatialAudioScene(map,m,obs,features,profile);
 assert(s.sources.length<=POSITIONAL_AUDIO_BUDGET.total);maxSources=Math.max(maxSources,s.sources.length);
 if(isLava)assert(!s.sources.some(a=>a.track==='stream'||a.track==='torrent'||a.track==='lake'||a.track==='surf'));
 for(const phase of ['day','night'])for(const pos of [{x:100,y:500},{x:900,y:900},{x:1700,y:1700}]){
 const weather=resolveVisualWeather(map,{index:2,remaining:60}),light=dayLightAt(map,{preview:phase}),frame=ambientFrame(map,weather,light,{scene:s,listener:pos});
 assert(Object.keys(frame.mix).length<=5);assert(Object.values(frame.mix).reduce((a,b)=>a+b,0)<=1.000001);for(const p of Object.values(frame.pans))assert(Math.abs(p)<=.78);count++;
 }
}
let active=0,panners=0;
const param=()=>({value:0,setTargetAtTime(v){assert(Number.isFinite(v));this.value=v;}});
const ctx={state:'running',currentTime:0,destination:{},createGain:()=>({gain:param(),connect(){},disconnect(){}}),createStereoPanner(){panners++;return{pan:param(),connect(){},disconnect(){panners--;}}},createBuffer(c,n){const a=new Float32Array(n);return{getChannelData:()=>a}},createBufferSource(){return {connect(){},disconnect(){},start(){this.active=true;if(this.loop)active++;},stop(){if(this.active&&this.loop)active--;this.active=false;this.onended?.();}}}};
const engine=new AmbientEngine(ctx);engine.setVolume(.32);
for(let i=0;i<30;i++){ctx.currentTime+=.3;engine.update(z,clear,day,i*.3,{spatial:{scene,listener:{x:100+i*50,y:500}}});assert(active<=7&&panners<=7);}
engine.stop();assert.equal(active,0);assert.equal(panners,0);
console.log('PASS positional audio: 48 presets, '+count+' location/day/night cases; max '+maxSources+' anchors, pan/distance, mono-compatible engine, <=7 voices, clean stop.');
