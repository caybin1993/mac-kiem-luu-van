import {editedCastGeometry,editedHitCast,editedHitTargets,supportsVfxTimeline} from './studioVfxModel.js';
import {emitStudioCast} from './studioCombatRuntime.js';
import {makeSkillVfx,enqueueSkillVfx} from './skillVfx.js';
export function makeLayeredVfx(c,weapon,slot,seed=1,points=[],facing=1){
 const s=c.skill,advanced=s.type==='advanced';
 const fx=makeSkillVfx({weapon,skill:{...s,width:c.form==='line'?s.width/2:s.width},slot,sourceX:c.sourceX,sourceY:c.sourceY,x:c.x,y:c.y,angle:c.angle,facing,points,seed,advanced});
 if(s.timeline?.length){fx.phaseTimes=s.timeline.map(h=>h.at).sort((a,b)=>a-b);fx.life=fx.maxLife=Math.max(fx.maxLife,Math.min(12,fx.phaseTimes.at(-1)+(s.vfxDuration||.45)+.3));}
 return fx;
}
export function emitEditedVfx(w,c,weapon,slot,main=true){
 const s=c.skill;
 if(s.vfxLayered){
  if(main)enqueueSkillVfx(w,makeLayeredVfx(c,weapon,slot,Math.floor(w.time*911)+53,[],w.player.facing));
  if(s.vfxAsset||s.vfxAnimationId)emitStudioCast(w,{...c,accentOnly:true});
  return;
 }
 if(s.vfxAsset||s.vfxAnimationId||s.effect||s.vfxScale!==undefined&&s.vfxScale!==1||s.vfxDuration!==undefined){
  emitStudioCast(w,c);return;
 }
 const advanced=s.type==='advanced',fx=makeSkillVfx({weapon,skill:{...s,legend:0,radius:s.radius,width:c.form==='line'?s.width/2:s.width},slot,sourceX:c.sourceX,sourceY:c.sourceY,x:c.x,y:c.y,angle:c.angle,facing:w.player.facing,points:[],seed:Math.floor(w.time*911)+53,advanced});
 enqueueSkillVfx(w,fx);
}function applyHit(w,h){
 if(h.zone!==w.zone||w.player.defeatTimer>0)return;
 const c=editedHitCast(h.cast,h.hit),s=c.skill;
 const hits=editedHitTargets(c,w.enemies,h.target);
 const primary=hits.includes(h.target)?h.target:hits.reduce((best,e)=>!best||Math.hypot(e.x-c.sourceX,e.y-c.sourceY)<Math.hypot(best.x-c.sourceX,best.y-c.sourceY)?e:best,null);
 emitEditedVfx(w,c,h.weapon,h.slot,false);
 if(h.mainFx&&h.mainFx.form==='chain')h.mainFx.points=hits.slice(0,12).map(e=>({x:e.x,y:e.y-10}));
 let drain=0;
 for(const [i,e] of hits.entries()){
  if(h.zone!==w.zone)break;
  if(s.slow)e.slowTimer=Math.max(e.slowTimer||0,s.slow);
  const before=e.hp, factor=c.form==='chain'?Math.max(.58,1-i*.1):1;
  w.damageEnemy(e,h.stats.atk*h.stats.skillDmgMult*s.power*factor*(e===primary?1+(s.primaryBonus||0):1),h.stats,true);
  drain+=Math.max(0,before-e.hp)*(s.leech||0);
 }
 // Leech follows actual damage; fixed healing and guard only happen at cast time.
 if(drain>0){const heal=Math.max(0,Math.min(h.stats.maxHp-w.player.hp,Math.round(Math.min(h.stats.maxHp*.28,drain))));if(heal){w.player.hp+=heal;w.spawnText(w.player.x,w.player.y-35,'+'+heal,'#79ffd3');}}
}
export function castEditedVfxTimeline(w,st,s,slot,target,position,angle,aimed){
 if(!w.profile._studioSandbox||!s.vfxEditor||!supportsVfxTimeline(s)||!Array.isArray(s.timeline)||!s.timeline.length)return false;
 const cast=editedCastGeometry({...s,schoolId:st.weapon.id},w.player,position,angle,slot,aimed);
 w.studioVfxHits??=[];
 const phases=[...s.timeline].sort((a,b)=>a.at-b.at);
 const mainFx=s.vfxLayered?makeLayeredVfx(cast,st.weapon.id,slot,Math.floor(w.time*911)+53,editedHitTargets(cast,w.enemies,target).slice(0,12).map(e=>({x:e.x,y:e.y-10})),w.player.facing):null;
 if(mainFx)enqueueSkillVfx(w,mainFx);
 for(const hit of phases){
  const h={zone:w.zone,cast,hit,stats:{...st},target,weapon:st.weapon.id,slot,delay:hit.at,mainFx};
  if(hit.at<=0)applyHit(w,h);else if(w.studioVfxHits.length<64)w.studioVfxHits.push(h);
 }
 if(s.guard)w.player.invuln=Math.max(w.player.invuln||0,s.guard);
 if(s.healPct){const heal=Math.max(0,Math.min(st.maxHp-w.player.hp,Math.round(st.maxHp*s.healPct)));if(heal){w.player.hp+=heal;w.spawnText(w.player.x,w.player.y-35,'+'+heal,'#79ffd3');}}
 w.spawnText(w.player.x,w.player.y-54,s.name,s.color,true);
 return true;
}
export function tickEditedVfxHits(w,dt){
 if(!w.studioVfxHits?.length)return;
 if(w.player.defeatTimer>0){w.studioVfxHits=[];return;}
 const due=[];w.studioVfxHits=w.studioVfxHits.filter(h=>{if(h.zone!==w.zone)return false;h.delay-=dt;if(h.delay<=0){due.push(h);return false;}return true;});
 for(const h of due)applyHit(w,h);
}
