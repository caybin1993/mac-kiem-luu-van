import assert from 'node:assert/strict';
import {DUNGEON_ATMOSPHERES as presets,DUNGEON_STAGES as stages,DUNGEON_ATMOSPHERE_BUDGET as budget,DungeonAtmosphereDirector,dungeonFrameForPreset,blendDungeonWeather,blendDungeonDaylight,drawDungeonGround,startTrialPreview,trialAtmosphereStage} from '../src/dungeonAtmosphere.js';
import {ZONES} from '../src/data.js';
import {AMBIENT_PROFILES,AMBIENT_BUDGET,ambientFrame} from '../src/mapAudio.js';
import {MUSIC_BUDGET,musicPlan,musicMode} from '../src/adaptiveMusic.js';
import {resolveVisualWeather,drawWeatherField,WEATHER_BUDGET} from '../src/mapWeather.js';
import {dayLightAt} from '../src/mapDaylight.js';
const snapshot=JSON.stringify(presets),keys=new Set(),p={hp:100,defeatTimer:0};
const z=ZONES.swordTomb,trial={mode:'dungeon',difficulty:'elite',timer:100,wave:0},boss={boss:true,hp:100,phase:1};
const d=new DungeonAtmosphereDirector();
assert.equal(d.update(z,trial,[],p,0).stage,'arrival');
const arrival=d.update(z,trial,[],p,1).values.strength;
assert.equal(d.update(z,trial,[],p,1.2).stage,'wave');
assert.equal(d.update(z,trial,[],p,1.2).values.strength,arrival);
assert(d.update(z,trial,[],p,1.8).values.strength>arrival);
trial.waveDelay=1.8;assert.equal(d.update(z,trial,[],p,2).stage,'rest');
trial.waveDelay=0;trial.wave=2;assert.equal(d.update(z,trial,[boss],p,4).stage,'boss');
boss.hp=30;assert.equal(d.update(z,trial,[boss],p,5).stage,'boss'); // actual phase, not HP assumption
boss.phase=2;assert.equal(d.update(z,trial,[boss],p,6).stage,'rage');
d.finish(trial,7);assert.equal(d.update(z,null,[],p,7).stage,'victory');assert.equal(d.update(z,null,[],p,11.9).stage,'victory');assert.equal(d.update(z,null,[],p,12),null);
assert.equal(d.update(z,trial,[boss],{hp:0,defeatTimer:2},13).stage,'failure');
assert.equal(d.update(ZONES.village,null,[],p,13.5),null);assert.equal(d.key,null);
assert.equal(trialAtmosphereStage({mode:'thunder',clearDelay:2,timer:1},[],p,1),'victory');
assert.equal(trialAtmosphereStage({mode:'tower',timer:0},[],p,1),'failure');
assert.equal(musicMode({trialMode:'rage',tribulation:true}),'tribulation');
assert.equal(musicMode({trialMode:'not-a-mode'}),'explore');
const invalid=dungeonFrameForPreset('invalid');assert.equal(invalid,null);
let depth=0,max=0;
const g=new Proxy({save(){depth++;max=Math.max(depth,max);},restore(){depth--;assert(depth>=0);}}, {get(t,k){return k in t?t[k]:(()=>{});},set(t,k,v){t[k]=v;return true;}});
let count=0,combos=0;
for(const profile of Object.values(presets)){
 const zone=ZONES[profile.map];assert(zone);assert(AMBIENT_PROFILES[profile.ambientPreset]);assert.equal(profile.anchors.length,4);
 for(const a of profile.anchors){assert(a.x>=0&&a.y>=0&&a.x<=zone.w&&a.y<=zone.h);}
 for(const [stage,def] of Object.entries(stages)){
  const f=dungeonFrameForPreset(profile.id,stage);
  assert.equal(f.musicMode,def.music);assert.equal(musicMode({trialMode:f.musicMode,now:999}),def.music);
  const plan=musicPlan(f.musicZone,f.musicMode,14);assert(plan.seconds<=MUSIC_BUDGET.maxSeconds);
  keys.add(plan.id);
  for(const tod of ['day','night'])for(const fraction of [0,.5,1]){
   const frame=dungeonFrameForPreset(profile.id,stage,fraction,'arrival',zone),base=resolveVisualWeather(zone,{index:1,remaining:60}),w=blendDungeonWeather(base,frame),light=blendDungeonDaylight(dayLightAt(zone,{preview:tod}),frame);
   assert.equal(w.weatherId,base.weatherId);assert(w.suppressBolt);assert(w.layers.reduce((n,v)=>n+v.weight,0)<=1);assert(light.shade<=.30);assert(light.roost===1);
   if(profile.indoor)assert(w.indoorLightning);
   const mix=ambientFrame(frame.audioZone,w,light,{scene:frame.audioScene,listener:{x:profile.x,y:profile.y}}).mix;assert(Object.keys(mix).length<=AMBIENT_BUDGET.targets);assert(!mix.birds&&!mix.insects);assert(Object.values(mix).every(x=>Number.isFinite(x)&&x>=0&&x<=1));
   const view={x:profile.x-360,y:profile.y-240,w:720,h:480},s=drawDungeonGround(g,frame,view,3,{animate:true});assert(s.anchors<=budget.anchors&&s.particles<=budget.particles);
   assert.equal(drawDungeonGround(g,frame,view,3,{animate:false}).particles,0);assert.equal(drawDungeonGround(g,frame,{x:-1000,y:-1000,w:10,h:10},3).anchors,0);assert.equal(depth,0);
   const weatherStats=drawWeatherField(g,zone,w,view,3,light,{animate:true});assert.equal(weatherStats.bolt,0);assert(weatherStats.rain+weatherStats.ash+weatherStats.dust+weatherStats.snow<=WEATHER_BUDGET.particles);if(profile.indoor)assert.equal(weatherStats.rain,0);assert.equal(depth,0);
   combos++;
  }
  count++;
 }
}
assert.equal(keys.size,6);assert.equal(count,42);assert.equal(JSON.stringify(presets),snapshot);assert(max<=2);
const mock={profile:{},startDungeon(mode){this.trial={mode:'dungeon',difficulty:mode}},startTowerChallenge(){this.trial={mode:'tower'}},startWorldBossChallenge(){this.trial={mode:'worldboss'}},startThunderBoss(preview){assert.equal(preview,true);this.trial={mode:'thunder'}}};
assert.equal(startTrialPreview(mock,'normal'),false);assert(!mock.trial);mock.profile._studioSandbox=true;for(const k of Object.keys(presets))assert(startTrialPreview(mock,k,{floor:999}));assert.equal(mock.profile.towerFloor,100);
console.log('PASS dungeon atmosphere: '+count+' preset/stage pairs, '+combos+' day/night/transition combinations; actual boss phase, wave/rest, victory/failure/reset, sound/visual budgets, sandbox guard.');
