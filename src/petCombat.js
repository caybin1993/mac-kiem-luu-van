import {PET_COMBAT,PET_SHARED_GAP,PET_LEASH,normalizePetLife,petIsDown,petLife,petMaxHp} from './petCombatConfig.js';
import {petPose,petDirection} from './petMotion.js';
import {emitPetSkill,emitPetSoul,cancelPetSkill} from './petCombatVfx.js';
import {formatNumber} from './progressionFeedback.js';

const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const nowOf=w=>typeof w.petClock==='function'?w.petClock():Date.now();
const sec=w=>Number(w.time)||0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const entryOf=(w,id=w.profile?.depth?.activePet)=>w.profile?.depth?.pets?.[id];
function persist(w){w.persistPetCombat?.();}
function allowed(w){return !w.zone?.safe&&!w.arenaMatch&&!w.player?.defeatTimer&&!w._spiritArrival&&!w._questFlight;}
function los(w,a,b){const field=typeof w.terrainField==='function'?w.terrainField():null;return !field||typeof field.clear!=='function'||field.clear(a,b,2);}
function clearCast(s){if(s?.cast){cancelPetSkill(s.cast.fx);s.cast=null;}if(s){s.intent=null;s.visual=null;}}
function runtime(w,id){
 let state=w._petCombat;
 if(!state||state.id!==id||state.zone!==w.zone){
  clearCast(state);
  const cds=w._petSkillCds??={},cd=cds[id]??=(Object.create(null));
  state=w._petCombat={id,zone:w.zone,cd,index:0,cast:null,visual:null,intent:null,pose:null,lastDamage:-999,lastHp:0,maxHp:0,retaliateId:null,retaliateUntil:0,hitUntil:0};
 }
 return state;
}
export function cancelPetCombat(w){clearCast(w._petCombat);if(w._petCombat)w._petCombat.pose=null;}
function enemyValid(w,e){return !!e&&!e.dead&&e.hp>0&&!e.isArenaRival&&d(w.player,e)<=PET_LEASH;}
function targetFor(w,s,pose){
 const enemies=w.enemies||[],valid=e=>enemyValid(w,e);
 const selected=enemies.find(e=>e.id===w.targetEnemyId&&valid(e));
 if(selected)return selected;
 const retaliate=sec(w)<s.retaliateUntil&&enemies.find(e=>e.id===s.retaliateId&&valid(e));
 if(retaliate)return retaliate;
 let best=null,dist=Infinity;
 for(const e of enemies){
  if(!valid(e))continue;
  const ownerD=d(w.player,e),petD=d(pose,e);
  // Chỉ bảo vệ chủ hoặc mục tiêu đang tham chiến; không kéo cả bản đồ.
  if(!w.autoHunt&&!(w.player.atkTimer>0)&&ownerD>105&&!(e.cast&&petD<115))continue;
  if(ownerD<dist){best=e;dist=ownerD;}
 }
 return best;
}
function readySkill(config,s,t){
 for(let j=0;j<config.skills.length;j++){
  const i=(s.index+j)%config.skills.length,k=config.skills[i];
  if((s.cd[k.id]||0)<=t)return {k,i};
 }
 return null;
}
function begin(w,s,config,k,i,e,pose){
 const t=sec(w);
 const origin={x:pose.x,y:pose.y},aim=k.style==='quake'?{x:pose.x,y:pose.y}:{x:e.x,y:e.y};
 const fx=emitPetSkill(w,config,k,origin,aim);
 s.cast={skill:k,origin,aim,targetId:e.id,started:t,hitAt:t+k.wind,end:t+k.wind+.42,fx};
 s.visual=s.cast;s.intent=null;s.index=(i+1)%3;
 s.cd[k.id]=t+k.cd;w._petAttackUntil=t+PET_SHARED_GAP;
 pose.direction=petDirection(e.x-pose.x,e.y-pose.y,pose.direction);
 w.spawnText?.(pose.x,pose.y-80,k.name,config.color);
}
function impact(w,s,st,config,cast,pose){
 const k=cast.skill,target=(w.enemies||[]).find(e=>e.id===cast.targetId);
 let enemies=[];
 if(k.radius){
  const center=k.style==='quake'?cast.origin:cast.aim;
  // Sát thương vùng chỉ ở đúng vị trí đã biểu thị, cùng map và nhìn thẳng không xuyên tường.
  enemies=(w.enemies||[]).filter(e=>enemyValid(w,e)&&d(e,center)<=k.radius&&los(w,cast.origin,e))
   .sort((a,b)=>(a===target?-1:b===target?1:d(a,center)-d(b,center))).slice(0,k.maxTargets||3);
 }else if(enemyValid(w,target)&&d(pose,target)<=k.range+12&&d(target,cast.aim)<=44&&los(w,pose,target)){
  enemies=[target];
 }
 const level=clamp(Number(entryOf(w,s.id)?.level)||1,1,10);
 // Không nhập nhằng với kỹ năng/hiệu ứng vũ khí của người chơi.
 const attackStats={...st,attackElement:config.element,crit:Math.min(38,(st.crit||0)*.55+(s.id==='frostCrane'?5:0)),elementCastSerial:0,studySkillId:null};
 const raw=st.atk*(k.power+k.scale*level);
 enemies.forEach((e,i)=>{
  if(e.dead)return;
  if(k.slow)e.slowTimer=Math.max(e.slowTimer||0,e.boss?k.slow*.45:k.slow);
  w.damageEnemy(e,raw*(i===0?1:.60),attackStats,true,'pet');
 });
 if(enemies.length)w.spawnRing?.(cast.aim.x,cast.aim.y,config.color,k.radius?Math.min(k.radius,48):22);
}
// Chạy sau bước di chuyển của chủ, trước AI quái. HP & thời hạn hồi sinh thuộc save,
// còn pose, đòn đang thi triển và cooldown nằm trong phiên GameWorld.
export function tickPetCombat(w,st,dt,{suppress=false}={}){
 const id=w.profile?.depth?.activePet,entry=entryOf(w,id),config=PET_COMBAT[id];
 if(!entry||!config){cancelPetCombat(w);w._petCombat=null;return null;}
 const now=nowOf(w);normalizePetLife(entry,id,now);
 const s=runtime(w,id),t=sec(w);
 if(st?.maxHp){w._petOwnerMaxHp=st.maxHp;s.maxHp=petMaxHp(id,entry.level,st.maxHp);}
 if(entry.reviveAt>0){
  clearCast(s);s.pose=null;
  if(entry.reviveAt>now)return s;
  entry.reviveAt=0;entry.hpRatio=1;s.lastDamage=t;s.hitUntil=0;
  w._petAttackUntil=Math.max(w._petAttackUntil||0,t+.8);
  persist(w);w.onLootLog?.(config.name+' đã hồi sinh.');
  const pos=petPose(w);if(pos)emitPetSoul(w,config,pos,true);
 }
 if(suppress||!st||!allowed(w)){clearCast(s);s.pose=null;
  // Ở nơi an toàn, linh sủng sống được hồi phục dần (không rút ngắn hồi sinh).
  if(w.zone?.safe&&st&&entry.hpRatio<1)entry.hpRatio=Math.min(1,entry.hpRatio+dt*.08);
  return s;
 }
 const pose=petPose(w);s.pose=pose;
 if(!pose){clearCast(s);return s;}
 if(s.visual&&t>=s.visual.end)s.visual=null;
 if(s.cast){
  const cast=s.cast;
  if(d(w.player,pose)>PET_LEASH||!enemyValid(w,(w.enemies||[]).find(e=>e.id===cast.targetId))){clearCast(s);return s;}
  if(t>=cast.hitAt){s.cast=null;impact(w,s,st,config,cast,pose);}
  return s;
 }
 const target=targetFor(w,s,pose);
 if(!target){
  s.intent=null;if(t-s.lastDamage>=5&&entry.hpRatio<1)entry.hpRatio=Math.min(1,entry.hpRatio+dt*.025);
  return s;
 }
 const ready=readySkill(config,s,t);
 if(!ready||t<(w._petAttackUntil||0)){
  s.intent={x:target.x,y:target.y,stop:64,targetId:target.id};return s;
 }
 const {k,i}=ready;
 if(d(pose,target)>k.range-8||!los(w,pose,target)){
  s.intent={x:target.x,y:target.y,stop:Math.max(26,Math.min(k.range-17,75)),targetId:target.id};return s;
 }
 begin(w,s,config,k,i,target,pose);return s;
}
// Quái dùng chính vị trí của linh sủng đang sống. Không có mục tiêu ảo khi chết/ẩn.
export function petThreatTarget(w){
 const s=w._petCombat,pose=s?.pose;
 return s&&s.id===w.profile?.depth?.activePet&&s.zone===w.zone&&pose?.visible&&!petIsDown(w.profile,s.id)&&allowed(w)&&d(w.player,pose)<=PET_LEASH?pose:null;
}
export function damagePet(w,raw,st,enemy=null){
 const pose=petThreatTarget(w),s=w._petCombat,entry=entryOf(w);
 if(!pose||!entry||!st||!Number.isFinite(raw)||raw<=0)return false;
 const cfg=PET_COMBAT[s.id],max=petMaxHp(s.id,entry.level,st.maxHp);
 s.maxHp=max; // mọi giá trị đã được scale cùng chủ nhân
 const damage=Math.max(1,Math.round(Math.max(raw*.12,raw-(st.def||0)*.24)*cfg.guard));
 const taken=Math.min(Math.ceil(entry.hpRatio*max),damage);
 entry.hpRatio=Math.max(0,entry.hpRatio-damage/max);s.lastDamage=sec(w);s.hitUntil=sec(w)+.20;
 if(enemy){s.retaliateId=enemy.id;s.retaliateUntil=sec(w)+5;}
 w.spawnText?.(pose.x,pose.y-58,'−'+formatNumber(taken),'#ff9b9b');
 if(entry.hpRatio<=0){
  entry.hpRatio=0;entry.reviveAt=nowOf(w)+cfg.revive*1000;
  emitPetSoul(w,cfg,pose,false);clearCast(s);s.pose=null;
  persist(w);w.onLootLog?.(cfg.name+' tử trận · hồi sinh sau '+cfg.revive+' giây.');
 }
 return true;
}
export function petCombatStatus(w,id=w?.profile?.depth?.activePet,ownerHp=w?._petOwnerMaxHp||0){
 const state=w?._petCombat,p=w?.profile;
 const info=petLife(p,id,nowOf(w||{}),ownerHp);
 if(!info)return null;
 const maxHp=info.maxHp||(state?.id===id?state.maxHp:0);
 const cfg=PET_COMBAT[id],cds=w?._petSkillCds?.[id]||{};
 return {...info,maxHp,hp:Math.round(maxHp*info.ratio),skills:cfg.skills.map(k=>({...k,remaining:Math.max(0,Math.ceil((cds[k.id]||0)-sec(w||{})))})),casting:state?.id===id&&state.visual&&sec(w)<state.visual.end?state.visual.skill.name:''};
}
