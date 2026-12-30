// Presentation only. No changes to dungeon timers, enemies, rewards or saves.
import {VISUAL_WEATHER} from './mapWeather.js';
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
const stageDefs={
 arrival:['Bước vào trận địa','explore',.30,.09,0.65],
 wave:['Giao tranh','combat',.68,.16,.84],
 rest:['Tạm lắng · chuẩn bị đợt mới','explore',.24,.08,.68],
 boss:['Boss xuất hiện','boss',.78,.19,.85],
 rage:['Boss cuồng nộ','rage',.95,.23,.88],
 victory:['Thí luyện hoàn thành','success',.18,.06,.55],
 failure:['Thí luyện thất bại','fail',.44,.24,.55]
};
export const DUNGEON_STAGES=Object.freeze(Object.fromEntries(Object.entries(stageDefs).map(([id,[label,music,strength,shade,gain]])=>[id,Object.freeze({label,music,strength,shade,gain})])));
const specs=[
 ['normal','Cổ Mộ · Thường','dungeon','swordTomb','swordTomb','swordTomb','#87d9ba','#183d3d','mist','dust','crystal','seal',true,600,660,0],
 ['elite','Cổ Mộ · Tinh Anh','dungeon','swordTomb','voidInkArchive','ancientSwords','#cfbb83','#30253c','dust','mist','crystal','blades',true,600,660,5],
 ['nightmare','Cổ Mộ · Ác Mộng','dungeon','swordTomb','u_minh_ma_uyen','u_minh_ma_uyen','#e4a7db','#321b42','mist','ash','fire','runes',true,600,660,10],
 ['tower','Trấn Ma Tháp','tower','dragon','bronzeCourt','bronzeCourt','#e8c58c','#332c31','dust','dust','crystal','square',false,1050,1120,0],
 ['worldboss','Yêu Vương · Phụ Giang','worldboss','dragon','glassTideBasin','glassTideBasin','#7bdfe9','#12374b','mist','rain','lake','tide',false,1050,1120,0],
 ['thunder','Thiên Lôi Yêu Vương','thunder','swordTomb','starSanctum','starSanctum','#bdc5ff','#25204e','mist','thunder','crystal','lightning',true,600,560,0]
];
export const DUNGEON_ATMOSPHERES=Object.freeze(Object.fromEntries(specs.map(([id,label,mode,map,ambientPreset,musicSource,color,tint,calm,storm,track,motif,indoor,x,y,realm])=>{
 const anchors=Object.freeze(Array.from({length:4},(_,i)=>Object.freeze({x:x+Math.cos(Math.PI/4+i*Math.PI/2)*235,y:y+Math.sin(Math.PI/4+i*Math.PI/2)*150,rx:0,ry:0,track,range:360,scale:.67})));
 return [id,Object.freeze({id,label,mode,map,ambientPreset,musicSource,color,tint,calm,storm,track,motif,indoor,x,y,realm,anchors,audioScene:Object.freeze({id:'trial_'+id,sources:anchors}),musicZone:Object.freeze({id:'trial_'+id,terrainSource:musicSource,safe:false})})];
})));
export const DUNGEON_ATMOSPHERE_BUDGET=Object.freeze({anchors:4,particles:12,fade:1.35,resultSeconds:5,arrivalSeconds:1.1});
export function trialAtmosphereKey(trial){if(!trial)return null;const key=trial.mode==='dungeon'?(trial.difficulty||'normal'):trial.mode;return Object.hasOwn(DUNGEON_ATMOSPHERES,key)?key:null;}
export function trialAtmosphereStage(trial,enemies=[],player={},elapsed=0){
 if(trial?.clearDelay>0)return 'victory';
 if(player.defeatTimer>0||player.hp<=0||trial?.timer<=0)return 'failure';
 if(trial?.waveDelay>0)return 'rest';
 const boss=enemies.find(e=>e.boss&&!e.dead);
 if(boss?.phase===2)return 'rage';
 if(elapsed<DUNGEON_ATMOSPHERE_BUDGET.arrivalSeconds)return 'arrival';
 return boss?'boss':'wave';
}
function values(p,stage){const d=DUNGEON_STAGES[stage];return {strength:d.strength,shade:d.shade,gain:d.gain,storm:stage==='rage'?1:stage==='boss'?.55:stage==='wave'?.38:0};}
export function dungeonFrameForPreset(key,stage='arrival',mix=1,previous=stage,zone=null,fromValues=null){
 const p=DUNGEON_ATMOSPHERES[key];if(!p)return null;
 stage=Object.hasOwn(DUNGEON_STAGES,stage)?stage:'arrival';previous=Object.hasOwn(DUNGEON_STAGES,previous)?previous:stage;
 const a=fromValues||values(p,previous),b=values(p,stage),t=smooth(mix),v=Object.fromEntries(Object.keys(b).map(k=>[k,lerp(a[k],b[k],t)]));
 const weather=p.storm===p.calm?[{kind:p.calm,weight:v.strength}]:[{kind:p.calm,weight:(1-v.storm)*v.strength},{kind:p.storm,weight:v.storm*v.strength}].filter(l=>l.weight>.002);
 const gain=clamp(Number(zone?.studio?.ambientGain??zone?.ambientGain??100)||0,0,100)*v.gain;
 return {preset:p,stage,stageLabel:DUNGEON_STAGES[stage].label,musicMode:DUNGEON_STAGES[stage].music,musicZone:p.musicZone,audioZone:{id:'trial_'+key,ambientPreset:p.ambientPreset,ambientGain:gain,noWildlife:true},audioScene:p.audioScene,weather,values:v,blend:t};
}
export class DungeonAtmosphereDirector{
 constructor(){this.reset();}
 reset(){this.trial=null;this.key=null;this.stage='arrival';this.entered=0;this.changed=0;this.resultUntil=0;this.from=null;}
 finish(trial,now,outcome='victory'){const key=trialAtmosphereKey(trial);if(!key)return;this.begin(trial,key,now);if(this.stage!==outcome){this.from=this.currentValues(now);this.stage=outcome;this.changed=now;}this.resultUntil=now+DUNGEON_ATMOSPHERE_BUDGET.resultSeconds;}
 begin(trial,key,now){if(trial===this.trial&&key===this.key)return;this.reset();this.trial=trial;this.key=key;this.entered=now;this.changed=now;this.from=values(DUNGEON_ATMOSPHERES[key],'arrival');}
 currentValues(now){return dungeonFrameForPreset(this.key,this.stage,(now-this.changed)/DUNGEON_ATMOSPHERE_BUDGET.fade,this.stage,null,this.from)?.values;}
 update(zone,trial,enemies,player,now){
  const key=trialAtmosphereKey(trial);
  if(key){this.begin(trial,key,now);const stage=trialAtmosphereStage(trial,enemies,player,now-this.entered);if(this.stage!==stage){this.from=this.currentValues(now);this.stage=stage;this.changed=now;}}
  else if(!this.key||now>=this.resultUntil){this.reset();return null;}
  if(DUNGEON_ATMOSPHERES[this.key]?.map!==zone?.id){this.reset();return null;}
  return dungeonFrameForPreset(this.key,this.stage,(now-this.changed)/DUNGEON_ATMOSPHERE_BUDGET.fade,this.stage,zone,this.from);
 }
}
export function blendDungeonWeather(base,frame){
 if(!frame)return base;const {preset:p,weather}=frame,kind=weather.reduce((a,b)=>b.weight>a.weight?b:a,{kind:p.calm,weight:0}).kind;
 const shelter=clamp((p.indoor?.45:.05)+weather.reduce((n,l)=>n+l.weight*({rain:.55,thunder:.85,mist:.12,ash:.35,dust:.30}[l.kind]||0),0));
 return {...base,kind,label:VISUAL_WEATHER[kind],profile:'trial',layers:weather,shelter,suppressBolt:true,indoorLightning:p.indoor};
}
export function blendDungeonDaylight(base,frame){
 if(!frame)return base;const p=frame.preset,v=frame.values,n=p.indoor?.78:base.night;
 return {...base,phase:p.indoor?'trial':base.phase,label:p.indoor?'Linh quang trận địa':base.label,night:n,roost:1,palette:{night:p.tint,warm:base.palette.warm},shade:clamp(v.shade+(p.indoor?.035:base.shade*.35),0,.30),warmAlpha:p.indoor?0:base.warmAlpha*.35};
}
const visible=(x,y,v,pad=0)=>!v||x+pad>=v.x&&x-pad<=v.x+v.w&&y+pad>=v.y&&y-pad<=v.y+v.h;
// Low-contrast decorative floor inscriptions; never warning circles or projectile shapes.
export function drawDungeonGround(g,frame,view,time,{animate=true}={}){
 const stats={anchors:0,particles:0};if(!frame)return stats;const p=frame.preset,v=frame.values;
 g.save();g.strokeStyle=p.color;g.fillStyle=p.color;g.lineWidth=2;g.globalAlpha=.10+.14*v.strength;
 for(const a of p.anchors){if(!visible(a.x,a.y,view,48))continue;stats.anchors++;g.save();g.translate(a.x,a.y);
  if(p.motif==='tide'){for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(-32,i*7);g.quadraticCurveTo(0,i*7-15,32,i*7);g.stroke();}}
  else if(p.motif==='square'){g.strokeRect(-25,-13,50,26);g.strokeRect(-19,-8,38,16);g.fillRect(-3,-3,6,6);}
  else if(p.motif==='lightning'){g.beginPath();g.moveTo(-25,10);g.lineTo(-8,-12);g.lineTo(3,-1);g.lineTo(25,-13);g.stroke();g.fillRect(20,-16,6,6);}
  else if(p.motif==='blades'){for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(i*12-7,10);g.lineTo(i*12+7,-11);g.stroke();g.fillRect(i*12-8,9,7,3);}}
  else {g.beginPath();g.moveTo(-24,0);g.lineTo(0,-13);g.lineTo(24,0);g.lineTo(0,13);g.closePath();g.stroke();g.fillRect(-3,-3,6,6);if(p.motif==='runes'){g.strokeRect(-14,-5,28,10);g.fillRect(-29,-2,4,4);g.fillRect(25,-2,4,4);}}
   // Projected pixel-art ornaments, not solid obstacles. Motion is small and anchored.
  const hover=animate?Math.round(Math.sin(time*1.45+stats.anchors)*2):0;g.globalAlpha=.10+.13*v.strength;
  if(p.motif==='seal'){g.fillRect(-3,-34+hover,6,16);g.fillRect(-7,-30+hover,14,3);g.fillRect(-5,-19+hover,10,3);}
  else if(p.motif==='blades'){g.fillRect(-2,-39+hover,4,22);g.fillRect(-6,-23+hover,12,3);g.fillRect(-1,-16+hover,2,6);}
  else if(p.motif==='runes'){g.fillRect(-6,-31+hover,12,3);g.fillRect(-6,-27+hover,3,8);g.fillRect(3,-27+hover,3,8);g.fillRect(-6,-18+hover,12,3);}
  else if(p.motif==='square'){g.fillRect(-10,-29+hover,20,3);g.fillRect(-7,-26+hover,14,10);g.fillRect(-3,-23+hover,6,5);}
  else if(p.motif==='tide'){g.fillRect(-9,-14+hover,18,2);g.fillRect(-5,-19+hover,10,2);g.fillRect(-2,-24+hover,4,3);}
  else {g.fillRect(-3,-35+hover,6,10);g.fillRect(-6,-25+hover,12,4);g.fillRect(-3,-21+hover,6,8);}
  g.restore();
 }
 if(animate)for(let i=0;i<DUNGEON_ATMOSPHERE_BUDGET.particles;i++){const a=p.anchors[i%p.anchors.length],u=(time*.17+i*.173)%1,x=a.x+Math.sin(time*.6+i*2.7)*28,y=a.y-6-u*48;if(!visible(x,y,view,3))continue;g.globalAlpha=(.06+.20*v.strength)*Math.sin(Math.PI*u);g.fillRect(Math.round(x),Math.round(y),2+i%2,2);stats.particles++;}
 g.restore();return stats;
}
export function startTrialPreview(world,key,{floor=3}={}){
 const p=DUNGEON_ATMOSPHERES[key];if(!p||world.profile?._studioSandbox!==true)return false;
 if(p.mode==='dungeon')world.startDungeon(key);
 else if(p.mode==='tower'){world.profile.towerFloor=clamp(Math.floor(Number(floor)||3),1,100);world.startTowerChallenge();}
 else if(p.mode==='worldboss')world.startWorldBossChallenge();
 else if(p.mode==='thunder')world.startThunderBoss(true);
 return trialAtmosphereKey(world.trial)===key;
}
