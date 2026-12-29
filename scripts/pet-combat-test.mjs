import assert from 'node:assert/strict';
import {CollisionField,WALK} from '../src/collision.js';
import {PET_COMBAT,petMaxHp,normalizePetLife} from '../src/petCombatConfig.js';
import {tickPetCombat,damagePet,petThreatTarget,petCombatStatus} from '../src/petCombat.js';
import {petPose,updatePetMotion} from '../src/petMotion.js';
import {drawPetCombatVfx} from '../src/petCombatVfx.js';
import {petExperience} from '../src/cultivationDepth.js';
import {renderDepthPanel,syncPetCombatUi} from '../src/cultivationDepthUI.js';

const st={maxHp:10000,atk:1200,def:400,crit:12};
const ctx=new Proxy({}, {get(o,k){return k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
let wall=Date.now();
const make=(id,profile=null)=>{
 const zone={id:'combat-test',w:640,h:520,safe:false,spawn:{x:300,y:250}},field=new CollisionField(zone,[],WALK);
 const enemies=[0,1,2,3,4].map(i=>({id:'mob'+i,x:247+i*5,y:251+i*4,hp:1e7,maxHp:1e7,atk:500}));
 const w={zone,player:{x:300,y:250,facing:1,isMoving:false,atkTimer:1},time:0,petClock:()=>wall,
  profile:profile||{depth:{activePet:id,pets:Object.fromEntries(Object.keys(PET_COMBAT).map(id=>[id,{level:5,xp:0,hpRatio:1,reviveAt:0}]))}},
  enemies,targetEnemyId:enemies[0].id,effects:[],hits:[],saves:[],terrainField:()=>field,
  damageEnemy(e,raw,s,skill,source){const v=this._petCombat.visual;this.hits.push({id:v.skill.id,start:v.started,t:this.time,hitAt:v.hitAt,target:e.id,source,raw,element:s.attackElement,skill});e.hp-=raw;},
  spawnText(){},spawnRing(){},persistPetCombat(){this.saves.push(structuredClone(this.profile));}};
 return w;
};
function step(w,n=1){
 for(let i=0;i<n;i++){
  w.time+=.05;wall+=50;
  tickPetCombat(w,st,.05);updatePetMotion(w,.05);
  for(const fx of w.effects){drawPetCombatVfx(ctx,fx,'ground');drawPetCombatVfx(ctx,fx,'front');fx.life-=.05;}
  w.effects=w.effects.filter(fx=>fx.life>0);
 }
}
for(const [id,cfg] of Object.entries(PET_COMBAT)){
 wall=Date.now()-32000; // đồng hồ mô phỏng không vượt đồng hồ thật khi kiểm tra migration
 const w=make(id),entry=w.profile.depth.pets[id];
 step(w);assert(w._petCombat.cast);assert.equal(w.hits.length,0,'Không gây sát thương khi tụ lực');
 step(w,600);
 assert.deepEqual(new Set(w.hits.map(h=>h.id)),new Set(cfg.skills.map(k=>k.id)),id+' phải dùng cả ba chiêu');
 const casts=new Map();
 for(const h of w.hits){
  assert(h.t>=h.hitAt);assert(h.raw>0&&h.source==='pet'&&h.skill&&h.element===cfg.element);
  const key=h.id+'@'+h.start,set=casts.get(key)||new Set();assert(!set.has(h.target));set.add(h.target);casts.set(key,set);
  assert(set.size<=(cfg.skills.find(k=>k.id===h.id).maxTargets||1));
 }
 if(id==='frostCrane')assert(w.enemies.some(e=>e.slowTimer>0));
 assert(petThreatTarget(w));assert(damagePet(w,500,st,w.enemies[0]));assert(entry.hpRatio>0&&entry.hpRatio<1);
 const max=petMaxHp(id,entry.level,st.maxHp);assert.equal(petCombatStatus(w).maxHp,max);
 const hits=w.hits.length;
 assert(damagePet(w,max*10,st,w.enemies[0]));
 const deadAt=entry.reviveAt;
 assert.equal(deadAt,wall+cfg.revive*1000);assert.equal(entry.hpRatio,0);assert.equal(petPose(w),null);
 assert.equal(petThreatTarget(w),null);assert(!damagePet(w,500,st));assert(w.saves.at(-1).depth.pets[id].reviveAt===deadAt);
 const xp=entry.xp;petExperience(w.profile);assert.equal(entry.xp,xp);
 step(w,20);assert.equal(w.hits.length,hits);
 // Chuyển thú rồi triệu hồi lại không xóa mốc chờ.
 w.profile.depth.activePet=Object.keys(PET_COMBAT).find(x=>x!==id);step(w,4);w.profile.depth.activePet=id;step(w,4);
 assert.equal(entry.reviveAt,deadAt);assert(!petPose(w));
 const reloaded=make(id,structuredClone(w.profile));
 wall=deadAt-100;step(reloaded);assert.equal(petCombatStatus(reloaded).seconds,1);assert(!petPose(reloaded));
 step(reloaded);assert(petPose(reloaded));assert.equal(petCombatStatus(reloaded).hp,max);assert.equal(reloaded.profile.depth.pets[id].reviveAt,0);
 assert(reloaded.saves.length===1);
}
const old={level:3,xp:4};normalizePetLife(old,'jadeFox',wall);assert.equal(old.hpRatio,1);assert.equal(old.reviveAt,0);
const w=make('jadeFox');step(w);assert(w._petCombat.cast);const previous=w._petCombat.cast.fx;
w.zone={...w.zone,safe:true};step(w,60);assert.equal(w.hits.length,0);assert(previous.cancelled);assert.equal(petThreatTarget(w),null);
w.zone={...w.zone,safe:false};w.arenaMatch={};step(w,100);assert.equal(w.hits.length,0);assert(!petThreatTarget(w));
// Dùng chính hàm dựng bảng và cập nhật HUD của game, không DOM/net/save.
wall=Date.now();const uiWorld=make('jadeFox');step(uiWorld);uiWorld.profile.realmIdx=10;
const body={innerHTML:'',querySelectorAll:()=>[]};
renderDepthPanel(body,uiWorld.profile,'pets',uiWorld,()=>{},()=>{});
for(const cfg of Object.values(PET_COMBAT))for(const k of cfg.skills)assert(body.innerHTML.includes(k.name));
assert(body.innerHTML.includes('data-pet-hp-fill'));
const hiddenClasses=new Set();
const el=()=>({style:{},textContent:'',classList:{toggle(){},add(c){hiddenClasses.add(c);}},getAttribute(){},setAttribute(){}});
const cardNodes=new Map();
const card={dataset:{petLive:'jadeFox'},querySelector(sel){if(!cardNodes.has(sel))cardNodes.set(sel,el());return cardNodes.get(sel);}};
const hud={...el(),querySelector(){return el();}};
const root={querySelector:()=>hud,querySelectorAll:()=>[card]};
syncPetCombatUi(uiWorld,root);assert(hiddenClasses.has('hidden'));assert(cardNodes.get('[data-pet-hp-label]').textContent.includes('HP'));
damagePet(uiWorld,st.maxHp*100,st);syncPetCombatUi(uiWorld,root);
assert(hiddenClasses.has('hidden'));assert(cardNodes.get('[data-pet-hp-label]').textContent.includes('Hồi sinh'));
assert.equal(cardNodes.get('[data-pet-hp-fill]').style.width,'0%');
console.log('PASS: đủ 9 kỹ năng và VFX, sát thương đúng mốc, giới hạn AoE, làm chậm, HP, tử trận, đổi thú/tải lại, hồi sinh đủ thời hạn, cấm đánh khu an toàn/PvP.');
