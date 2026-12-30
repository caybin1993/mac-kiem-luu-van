import {sound} from './audio.js';
import {animationFrame,frameRect,makeCast,castHits,makeSkill,timelineHits,castForHit} from './studioCombatModel.js';
import {studioImage} from './studioWorldRender.js';
import {bossAnimationFrame} from './bossAnimationSheets.js';
import {computeStats} from './state.js';
import {rulesFor,skillElement} from './elementSystem.js';
import {petThreatTarget,damagePet} from './petCombat.js';
import {applyFrontierTargetHit,emitFrontierRelease} from './frontierSkillVfx.js';
import {mayStartLocalMonsterCast,noteLocalMonsterCast} from './localMapDifficulty.js';
import {drawRealisticFlameBurst,drawRealisticIceBurst,drawRealisticLightning,drawRealisticSwordQi,drawRealisticBloodSlash,drawRealisticWindVortex,drawRealisticSpiritBurst,drawRealisticInkSeal} from './elementalVfxArt.js';
export function drawAnimation(ctx,a,clip,t,x,y,height,facing=1,layers=null){
 const i=studioImage(a?.asset);if(!i||!a.clips[clip])return false;
 const [sx,sy,sw,sh]=frameRect(a,i,animationFrame(a.clips[clip],t));if(!sw||!sh)return false;
 const w=height*sw/sh;layers?.before?.();ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y));ctx.scale((a.facing==='left'?-1:1)*facing,1);ctx.drawImage(i,sx,sy,sw,sh,-w*a.anchorX,-height*a.anchorY,w,height);ctx.restore();layers?.after?.();return true;
}
export function drawStudioMonster(ctx,e){const a=e.studioMonster?.animation;if(!a)return false;const k=e.dead?'death':e.hitFlash>0?'hurt':e.cast?'cast':e.attackAnim>0?'attack':e.moving?'move':(e._studioAge||0)<a.clips.spawn.frames.length/a.clips.spawn.fps?'spawn':'idle';return drawAnimation(ctx,a,k,e.dead?Math.max(0,a.clips.death.frames.length/a.clips.death.fps-e.deathAnim):e._studioAnimTime||0,0,0,e.studioMonster.size,e.facing||1);}
export function drawBossStudioOverride(ctx,e,time,height){const a=e.bossAnimationOverride;if(!a)return false;const {clip,progress}=bossAnimationFrame(e,time),c=a.clips[clip];if(!c?.frames.length)return false;return drawAnimation(ctx,a,clip,progress*c.frames.length/c.fps,0,0,height,e.facing||1);}
export function drawStudioCast(ctx,c,impact=false,progress=0,animations=null,showArea=true){
 const s=c.skill;if(showArea){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.angle);ctx.beginPath();
 if(s.shape==='line')ctx.rect(c.form==='line'?-12:0,-s.width/2,s.length+(c.form==='line'?12:0),s.width);
 else if(s.shape==='cone'){ctx.moveTo(0,0);ctx.arc(0,0,s.radius,-s.angle*Math.PI/360,s.angle*Math.PI/360);ctx.closePath();}
 else {ctx.arc(0,0,s.radius,0,Math.PI*2);if(s.shape==='ring'){ctx.moveTo(s.innerRadius,0);ctx.arc(0,0,s.innerRadius,0,Math.PI*2,true);}}
 ctx.fillStyle=s.color;ctx.strokeStyle=s.color;ctx.globalAlpha=impact?.28:.12+.15*(1-c.left/c.total);if(c.form!=='chain')ctx.fill('evenodd');else ctx.setLineDash?.([5,8]);ctx.globalAlpha=impact?.8:.9;ctx.lineWidth=2;ctx.stroke();ctx.restore();}
 if(impact){
  const vfxScale=(Number.isFinite(s.vfxScale)&&s.vfxScale>0)?s.vfxScale:1;
  const dur=(Number.isFinite(s.vfxDuration)&&s.vfxDuration>0)?s.vfxDuration:.45;
  const baseR=s.shape==='line'?Math.max(s.width,s.length*.45):s.radius;
  const r=Math.min(640,Math.max(12,baseR*vfxScale));
  const x=c.x+(s.shape==='line'?Math.cos(c.angle)*s.length/2:0);
  const y=c.y+(s.shape==='line'?Math.sin(c.angle)*s.length/2:0);
  const cx=c.x+(s.shape==='line'?Math.cos(c.angle)*s.length/2:s.shape==='cone'?Math.cos(c.angle)*s.radius*.35:0);
  const cy=c.y+(s.shape==='line'?Math.sin(c.angle)*s.length/2:s.shape==='cone'?Math.sin(c.angle)*s.radius*.35:0);
  const alpha=Math.max(0,Math.min(1,1-progress));
  const t=Math.max(0,Math.min(1,progress));
  const vfxAnim=c.vfxAnimation||(s.vfxAnimationId&&animations?.[s.vfxAnimationId])||null;
  const vfxImg=s.vfxAsset?studioImage(s.vfxAsset):null;
  const blend=s.vfxBlend==='lighter'?'lighter':'source-over';
  if(vfxAnim&&studioImage(vfxAnim.asset)){
   const img=studioImage(vfxAnim.asset);
   const clipKey=vfxAnim.clips?.attack?'attack':vfxAnim.clips?.cast?'cast':'idle';
   const clipObj=vfxAnim.clips?.[clipKey];
   if(clipObj?.frames?.length){
    const elapsed=t*dur;
    const frameIdx=clipObj.loop?clipObj.frames[Math.floor(elapsed*clipObj.fps)%clipObj.frames.length]:clipObj.frames[Math.min(clipObj.frames.length-1,Math.floor(elapsed*clipObj.fps))];
    const [sx,sy,sw,sh]=frameRect(vfxAnim,img,frameIdx);
    if(sw&&sh){
     const h=Math.min(720,Math.max(24,baseR*2*vfxScale));
     const w=h*sw/sh;
     const fade=t>.7?Math.max(0,(1-t)/.3):1;
     ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=blend;ctx.globalAlpha=fade;
     ctx.translate(Math.round(cx),Math.round(cy));
     if(s.shape==='line'||s.shape==='cone')ctx.rotate(c.angle);
     ctx.drawImage(img,sx,sy,sw,sh,-w/2,-h/2,w,h);
     ctx.restore();
     return;
    }
   }
  }
  if(vfxImg&&vfxImg.naturalWidth&&vfxImg.naturalHeight){
   const pop=t<.2?(.78+.32*(t/.2)):(1.1-.1*((t-.2)/.8));
   const fade=t>.65?Math.max(0,(1-t)/.35):1;
   const h=Math.min(720,Math.max(24,baseR*2*vfxScale*pop));
   const w=h*vfxImg.naturalWidth/vfxImg.naturalHeight;
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=blend;ctx.globalAlpha=fade;
   ctx.translate(Math.round(cx),Math.round(cy));
   if(s.shape==='line'||s.shape==='cone')ctx.rotate(c.angle);
   ctx.drawImage(vfxImg,-w/2,-h/2,w,h);
   ctx.restore();
   return;
  }
  ctx.save();if(blend==='lighter')ctx.globalCompositeOperation=blend;
  switch(s.effect){case 'fire':drawRealisticFlameBurst(ctx,x,y,r,t,alpha);break;case 'ice':drawRealisticIceBurst(ctx,x,y,r,t,alpha);break;case 'lightning':drawRealisticLightning(ctx,x,y,r,t,alpha);break;case 'wind':drawRealisticWindVortex(ctx,x,y,r,t,alpha);break;case 'ink':drawRealisticInkSeal(ctx,x,y,r,t,alpha);break;case 'spirit':drawRealisticSpiritBurst(ctx,x,y,r,t,alpha);break;case 'blood':drawRealisticBloodSlash(ctx,x,y,c.angle,r,t,alpha);break;default:drawRealisticSwordQi(ctx,x,y,c.angle,r,t,alpha);}
  ctx.restore();
 }
}
export const emitStudioCast=(w,c)=>{if(w.effects.filter(f=>f.type==='studioImpact').length<10){const dur=Math.max(.15,Math.min(3,Number(c.skill?.vfxDuration)||.45));const vfxAnimation=c.skill?.vfxAnimationId?w.studioCombat?.animations?.[c.skill.vfxAnimationId]||null:null;w.effects.push({type:'studioImpact',cast:vfxAnimation?{...c,vfxAnimation}:c,x:c.x,y:c.y,life:dur,maxLife:dur});}};
const emit=emitStudioCast;
const basic={...makeSkill('studio_basic'),name:'Đòn thường',range:52,radius:43,target:'target',power:1,cooldown:1.15,windup:.45};
const defaultAttack={ranged:{...basic,range:155,radius:35,windup:.7,effect:'spirit'},agile:{...basic,cooldown:.85,windup:.3},elite:{...basic,range:72,radius:58,power:1.2,windup:.75},boss:{...basic,range:105,radius:85,power:1.4,windup:.85}};
export function tickStudioMonster(w,e,dt,st){
 const m=e.studioMonster,p=w.player;e._studioAge=(e._studioAge||0)+dt;e._studioCd||={};
 if(e.boss&&e.phase!==2&&e.hp/e.maxHp<=m.phase2At){e.phase=2;sound.playBoss?.(e,'rage',p);w.spawnRing(e.x,e.y,'#ffad66',70);w.spawnText(e.x,e.y-75,'CUỒNG NỘ','#ffad66',true);}
 if(e.cast){
  e.cast.elapsed=(e.cast.elapsed||0)+dt;
  e.cast.left-=dt;
  const tl=timelineHits(e.cast.skill);
  if(tl){
   e.cast.fired=e.cast.fired||0;
   while(e.cast.fired<tl.length&&e.cast.elapsed>=e.cast.total+tl[e.cast.fired].at){
    const hit=tl[e.cast.fired++],hc=castForHit(e.cast,hit);
    emit(w,hc);
    emitFrontierRelease(w,e,hc);
    if(e.boss)sound.playBoss?.(e,'impact',p);
    const raw=e.atk*hit.power*(e.phase===2?m.phase2Power:1),pet=petThreatTarget(w);
    if(pet&&castHits(hc,pet.x,pet.y))damagePet(w,raw,st,e);
    if(castHits(hc,p.x,p.y))applyFrontierTargetHit(w,e,hc,raw,st,e.cast.skill.name+' ');
   }
   if(e.cast.fired>=tl.length){const rec=e.cast.skill.recovery;e.cast=null;e.attackAnim=rec;e.atkCd=rec;}
  }else if(e.cast.left<=0){
   const c=e.cast;
   e.cast=null;e.attackAnim=c.skill.recovery;e.atkCd=c.skill.recovery;
   emit(w,c);emitFrontierRelease(w,e,c);
   if(e.boss)sound.playBoss?.(e,'impact',p);
   const raw=e.atk*c.skill.power*(e.phase===2?m.phase2Power:1),pet=petThreatTarget(w);
   if(pet&&castHits(c,pet.x,pet.y))damagePet(w,raw,st,e);
   if(castHits(c,p.x,p.y))applyFrontierTargetHit(w,e,c,raw,st,c.skill.name+' ');
  }
 }
 else {
  const pet=petThreatTarget(w),pd=Math.hypot(p.x-e.x,p.y-e.y),local=pet&&Math.hypot(pet.x-e.x,pet.y-e.y)<pd*.94?pet:p;
  const aggro=!e.boss&&w.localMapDifficulty?Math.min(m.aggro,w.localMapDifficulty.aggro):m.aggro;
  const d=Math.hypot(local.x-e.x,local.y-e.y),home=Math.hypot(e.homeX-e.x,e.homeY-e.y),skills=e.phase===2&&m.phase2Skills.length?m.phase2Skills:m.skills.length?m.skills:[defaultAttack[m.role]||basic],inRange=home<=m.leash&&d<=aggro&&!(p.defeatTimer>0);
  const s=inRange&&e.atkCd<=0&&mayStartLocalMonsterCast(w,e,w.time)&&skills.find(s=>d<=s.range&&(e._studioCd[s.id]||0)<=w.time);
  if(s){e.facing=local.x>=e.x?1:-1;e.cast=makeCast(s,e,local);noteLocalMonsterCast(w,e);if(e.boss){w.noteMusicCombat?.(e);sound.playBoss?.(e,'cast',p);}e._studioCd[s.id]=w.time+s.cooldown;}
  else if(inRange&&d>Math.min(...skills.map(s=>s.range))&&e.atkCd<=0||!inRange&&home>12){
   const t=inRange?local:{x:e.homeX,y:e.homeY},dx=t.x-e.x,dy=t.y-e.y,dist=Math.hypot(dx,dy),speed=m.speed*(e.slowTimer>0?.45:1);if(dist>0){const q=w.terrainField('walk').move(e,dx/dist*Math.min(dist,speed*dt),dy/dist*Math.min(dist,speed*dt),Math.min(22,m.size*.22));e.moving=Math.hypot(q.x-e.x,q.y-e.y)>.01;e.facing=dx>=0?1:-1;e.x=q.x;e.y=q.y;}
  }
 }
 const k=e.hitFlash>0?'hurt':e.cast?'cast':e.attackAnim>0?'attack':e.moving?'move':e._studioAge<(m.animation?.clips.spawn.frames.length||1)/(m.animation?.clips.spawn.fps||8)?'spawn':'idle';e._studioAnimTime=e._studioAnimState===k?(e._studioAnimTime||0)+dt:0;e._studioAnimState=k;e.walkAnim=(e.walkAnim||0)+dt*(e.moving?2.5:.8);
}
export function castStudioPlayerSkill(w,id){if(!w.profile._studioSandbox||w.zone.safe||w._studioPlayerCast||w.player.defeatTimer>0||(w._studioPlayerRecoveryUntil||0)>w.time)return false;const s=w.studioCombat?.skills[id];if(!s||!w.studioCombat.playerSkillIds.includes(id)||w.player.mp<s.mp)return false;w._studioPlayerCd||={};if((w._studioPlayerCd[id]||0)>w.time)return false;const p=w.player,e=w.enemies.filter(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<=s.range).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];const angle=p.aimAngle||0,t=e||{x:p.x+Math.cos(angle)*s.range,y:p.y+Math.sin(angle)*s.range},tl=timelineHits(s),tail=tl?tl[tl.length-1].at:0;w._studioPlayerCast=makeCast(s,p,t);const st=computeStats(w.profile);st.attackElement=skillElement(st.weapon.id,id,rulesFor(w.profile));st.elementCastSerial=w._elementCastSerial=(w._elementCastSerial||0)+1;w._studioPlayerCast.attackStats=st;w._studioPlayerCast.elapsed=0;w._studioPlayerCast.fired=0;w._studioPlayerCd[id]=w.time+Math.max(s.cooldown,s.windup+tail+s.recovery);w._studioPlayerRecoveryUntil=w.time+s.windup+tail+s.recovery;w.player.mp-=s.mp;sound.playSkill(st.weapon.elem,st.weapon.id,s,4);return true;}
export function castReplacedStudioSkill(w,studioSkill,target,angle,attackStats=null){
 const p=w.player,s=studioSkill;if(!s)return false;
 const pt=target||{x:p.x+Math.cos(angle)*Math.min(s.range||140,180),y:p.y+Math.sin(angle)*Math.min(s.range||140,180)};
 w._studioPlayerCast=makeCast(s,p,pt);
 w._studioPlayerCast.attackStats=attackStats;
 w._studioPlayerCast.elapsed=0;
 w._studioPlayerCast.fired=0;
 return true;
}
export function emitLegacySkillVfx(w,skill,target,angle){
 const p=w.player,pt=target||{x:p.x+Math.cos(angle)*Math.min(120,skill.radius||100),y:p.y+Math.sin(angle)*Math.min(120,skill.radius||100)};
 const shape=skill.type==='cone'?'cone':'circle';
 const syn={...skill,shape,target:shape==='cone'?'self':'target',range:Math.max(80,skill.radius||120),radius:Math.max(10,skill.radius||100),innerRadius:0,length:Math.max(40,skill.radius||120),width:Math.max(20,skill.width||70),angle:90,windup:0.05,recovery:0.2,cooldown:skill.cd||1,maxTargets:skill.maxTargets||12,effect:skill.effect||'sword',color:skill.color||'#77ead5'};
 emit(w,makeCast(syn,p,pt));
}
export function castLegacySkillTimeline(w,skill,target,angle,attackStats=null){
 const tl=timelineHits(skill);if(!tl)return false;
 const p=w.player,pt=target||{x:p.x+Math.cos(angle)*Math.min(120,skill.radius||100),y:p.y+Math.sin(angle)*Math.min(120,skill.radius||100)};
 const shape=skill.type==='cone'?'cone':'circle';
 const syn={...skill,shape,target:shape==='cone'?'self':'target',range:Math.max(80,skill.radius||120),radius:Math.max(10,skill.radius||100),innerRadius:0,length:Math.max(40,skill.radius||120),width:Math.max(20,skill.width||70),angle:90,windup:0.05,recovery:0.2,cooldown:skill.cd||1,maxTargets:skill.maxTargets||12,effect:skill.effect||'sword',color:skill.color||'#77ead5',timeline:tl};
 w._studioPlayerCast=makeCast(syn,p,pt);
 w._studioPlayerCast.attackStats=attackStats;
 w._studioPlayerCast.elapsed=0;
 w._studioPlayerCast.fired=0;
 return true;
}
export function tickStudioPlayer(w,dt,st){
 const c=w._studioPlayerCast;if(!c)return;
 st=c.attackStats||st;
 if(w.player.defeatTimer>0){w._studioPlayerCast=null;return;}
 c.elapsed=(c.elapsed||0)+dt;
 c.left-=dt;
 const tl=timelineHits(c.skill);
 if(tl){
  c.fired=c.fired||0;
  while(c.fired<tl.length&&c.elapsed>=c.total+tl[c.fired].at){
   const hit=tl[c.fired++],hc=castForHit(c,hit);
   emit(w,hc);
   for(const e of w.enemies.filter(e=>!e.dead&&castHits(hc,e.x,e.y)).slice(0,c.skill.maxTargets))w.damageEnemy(e,st.atk*hit.power*st.skillDmgMult,st,true);
  }
  if(c.fired>=tl.length)w._studioPlayerCast=null;
  return;
 }
 if(c.left>0)return;
 w._studioPlayerCast=null;emit(w,c);
 for(const e of w.enemies.filter(e=>!e.dead&&castHits(c,e.x,e.y)).slice(0,c.skill.maxTargets))w.damageEnemy(e,st.atk*c.skill.power*st.skillDmgMult,st,true);
}

