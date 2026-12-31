import {studyVfxSlot} from './skillProgression.js';
import { makeSkillVfx, enqueueSkillVfx } from './skillVfx.js?v=20261230-clear-matte';
import {hasSteelSkillArtwork} from './steelSkillVfx.js?v=20261230-steel-art';
import { createFistSkillVfx, createBowSkillVfx, createBrushSkillVfx, isCustomBrushSkill } from './weaponVfx.js';
import { shouldSpawnWideSkillVfx, createWideSkillVfx } from './wideSkillVfx.js';
import { emitEditedVfx } from './studioVfxRuntime.js';
import { editedCastGeometry } from './studioVfxModel.js';
import {hasFlowerFanVisual} from './flowerFanVfx.js?v=20261230-fan-petals';
const TAU=Math.PI*2;

// New techniques are original gameplay patterns. Damage uses the existing combat pipeline.
export function castAdvanced(world, st, skill, target, angle, aimed=null) {
  const p=world.player, form=skill.form, r=skill.radius;
  const cx=p.x,cy=p.y;
  const candidates=world.enemies.filter(e=>!e.dead);
  const dist=e=>Math.hypot(e.x-cx,e.y-cy);
  const validTarget=target&&dist(target)<=r?target:null;
  const tx=form==='field'?(aimed?.x??validTarget?.x??cx+Math.cos(angle)*Math.min(70,r)):cx;
  const ty=form==='field'?(aimed?.y??validTarget?.y??cy+Math.sin(angle)*Math.min(70,r)):cy;
  const ux=Math.cos(angle),uy=Math.sin(angle);
  let hits;
  if(form==='line') {
    hits=candidates.filter(e=>{
      const dx=e.x-cx,dy=e.y-cy,along=dx*ux+dy*uy,side=Math.abs(dx*uy-dy*ux);
      return along>=-12&&along<=r&&side<=(skill.width||44);
    });
  } else if(form==='fan') {
    hits=candidates.filter(e=>dist(e)<=r&&((e.x-cx)*ux+(e.y-cy)*uy)>=dist(e)*.42);
  } else if(form==='chain') {
    hits=candidates.filter(e=>dist(e)<=r).sort((a,b)=>aimed?Math.hypot(a.x-aimed.x,a.y-aimed.y)-Math.hypot(b.x-aimed.x,b.y-aimed.y):dist(a)-dist(b));
    if(validTarget)hits=[validTarget,...hits.filter(e=>e!==validTarget)];
    hits=hits.slice(0,skill.maxTargets||4);
  } else {
    hits=candidates.filter(e=>Math.hypot(e.x-tx,e.y-ty)<=r);
    if(validTarget&&hits.includes(validTarget))hits=[validTarget,...hits.filter(e=>e!==validTarget)];
  }
  if(skill.weaponId&&Number.isInteger(skill.maxTargets))hits=hits.slice(0,skill.maxTargets);
  const points=hits.map(e=>({x:e.x,y:e.y-10}));
  const primary=hits.includes(validTarget)?validTarget:hits.reduce((best,e)=>!best||dist(e)<dist(best)?e:best,null);
  const phases=skill.legend===4?[[0,.52],[.85,.26],[1.55,.22]]:skill.legend===2?[[0,.67],[.70,.33]]:[[0,1]];
  const customVisual=world.profile?._studioSandbox&&(skill.vfxAsset||skill.vfxAnimationId||skill.vfxEditor&&(skill.vfxScale!==undefined||skill.vfxDuration!==undefined));
  const slot=studyVfxSlot(world.profile,skill,st.weapon.id);
  const visual=customVisual?{cast:editedCastGeometry({...skill,schoolId:st.weapon.id},p,{x:tx,y:ty},angle,slot,aimed),weapon:st.weapon.id,slot}:null;
  const pending=[];
  let drain=0;
  for(const [i,e] of hits.entries()) {
    if(e.dead)continue;
    if(skill.slow)e.slowTimer=Math.max(e.slowTimer||0,skill.slow);
    const before=e.hp, factor=form==='chain'?Math.max(.58,1-i*.1):1;
    const raw=st.atk*st.skillDmgMult*skill.power*factor*(e===primary?1+(skill.primaryBonus||0):1);
    world.damageEnemy(e,raw*phases[0][1],st,true);
    if(!e.dead)pending.push({enemy:e,raw});
    drain+=Math.max(0,before-e.hp)*(skill.leech||0);
  }
  if((pending.length||visual)&&phases.length>1){
    world.legendHits??=[];
    for(const [phaseIdx,[delay,share]] of phases.slice(1).entries())world.legendHits.push({delay,share,targets:pending,stats:st,slow:skill.slow||0,zone:world.zone,visual,weaponId:st.weapon.id,legend:skill.legend||0,phase:phaseIdx+2});
  }
  if(skill.guard)p.invuln=Math.max(p.invuln||0,skill.guard);
  const heal=Math.min(st.maxHp-p.hp,Math.round(st.maxHp*(skill.healPct||0)+Math.min(st.maxHp*.28,drain)));
  if(heal>0){p.hp+=heal;world.spawnText(cx,cy-35,'+'+heal,'#79ffd3');}
  if(visual)emitEditedVfx(world,visual.cast,visual.weapon,visual.slot);
  else {
    const useCustomBrush=st.weapon.id==='brush'&&isCustomBrushSkill(skill);
    if(st.weapon.id==='fist'){world.effects.push(createFistSkillVfx(world,skill,{x:tx,y:ty,sx:cx,sy:cy,angle,radius:r}));}
    else if(st.weapon.id==='bow'){world.effects.push(createBowSkillVfx(world,skill,{x:tx,y:ty,sx:cx,sy:cy,angle,radius:r,points,bowFlight:world.weaponFlight}));}
    else if(useCustomBrush){world.effects.push(createBrushSkillVfx(world,skill,{x:tx,y:ty,sx:cx,sy:cy,angle,radius:r,points}));}
    else if(!(st.weapon.id==='fan'&&hasFlowerFanVisual(skill.id))&&!hasSteelSkillArtwork(st.weapon.id,skill.id)&&shouldSpawnWideSkillVfx(st.weapon.id,skill,slot)){world.effects.push(createWideSkillVfx(world,st.weapon.id,skill,{x:tx,y:ty,sx:cx,sy:cy,angle,radius:r,points}));}
    const advFx=makeSkillVfx({weapon:st.weapon.id,skill,slot,sourceX:cx,sourceY:cy,x:tx,y:ty,angle,facing:p.facing,points,seed:Math.floor(world.time*911)+53,advanced:true});
    if((st.weapon.id==='fist'||st.weapon.id==='bow'||useCustomBrush)&&advFx)advFx.suppressedByCustom=true;
    enqueueSkillVfx(world,advFx);
  }
  world.spawnText(cx,cy-54,skill.manualName?`${skill.name} · ${skill.manualName}`:skill.name,skill.color,true);
  const fistShake=st.weapon.id==='fist'?(skill.legend===4?9:skill.form==='guard'&&skill.legend?7:skill.form==='field'?7:skill.form==='fan'?6:skill.form==='orbit'?5:4):0;
  const bowShake=st.weapon.id==='bow'?(skill.legend===4?8:skill.legend===1?6:skill.legend===3?6:skill.id==='bow-asc-2'?5:skill.legend===2?4:3):0;
  const brushShake=(st.weapon.id==='brush'&&isCustomBrushSkill(skill))?(skill.legend===4?8:skill.legend?6:5):0;
  world.shake=Math.max(world.shake,fistShake||bowShake||brushShake||(skill.legend?Math.min(10,5+skill.legend):form==='guard'?2:5));
  return hits.length;
}

// Apply later strikes with the stats captured at cast time. Cancel on defeat or map change.
export function tickLegendHits(world,dt){
 if(!world.legendHits?.length)return;
 if(world.player.defeatTimer>0){world.legendHits=[];return;}
 const due=world.legendHits.filter(h=>{h.delay-=dt;return h.delay<=0;});
 world.legendHits=world.legendHits.filter(h=>h.delay>0);
 for(const hit of due){
  if(hit.zone!==world.zone)continue;
  if(hit.weaponId==='bow'||hit.weaponId==='brush'){
   const beatShake=hit.legend===4?(hit.phase>=3?9:7):hit.legend===2?(hit.weaponId==='brush'?7:5):4;
   world.shake=Math.max(world.shake||0,beatShake);
   if(hit.legend===4&&hit.phase>=3)world._visualHitstop=Math.max(world._visualHitstop||0,0.038);
  }
  if(hit.visual&&world.profile?._studioSandbox)emitEditedVfx(world,hit.visual.cast,hit.visual.weapon,hit.visual.slot,false);
  for(const target of hit.targets){
   if(hit.zone!==world.zone)break;
   if(target.enemy.dead||!world.enemies.includes(target.enemy))continue;
   if(hit.slow)target.enemy.slowTimer=Math.max(target.enemy.slowTimer||0,hit.slow*.65);
   world.damageEnemy(target.enemy,target.raw*hit.share,hit.stats,true);
  }
 }
}

export function drawAdvancedEffect(ctx,fx){
  const progress=1-fx.life/fx.maxLife, fade=Math.max(0,1-progress);
  const r=fx.radius,c=fx.color;
  const arc=(x,y,rad,a=0,b=TAU)=>{ctx.beginPath();ctx.arc(x,y,Math.max(1,rad),a,b);ctx.stroke();};
  const line=(x,y,x2,y2)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();};
  ctx.save();
  ctx.globalAlpha=Math.min(1,fade*1.45);
  ctx.strokeStyle=c;ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=9*fade;
  ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=3;
  if(fx.form==='line'){
    ctx.translate(fx.sourceX,fx.sourceY+10);ctx.rotate(fx.angle);
    const length=r*Math.min(1,.25+progress*4);
    for(let i=-2;i<=2;i++){
      ctx.strokeStyle=i===0?'#fffde7':c;
      ctx.lineWidth=i===0?5:2;
      const y=i*8*(.5+progress);
      line(0,y,length,y*.25);
      ctx.beginPath();ctx.moveTo(length-19,y-6);ctx.lineTo(length+4,y*.25);ctx.lineTo(length-19,y+6);ctx.stroke();
    }
  }else if(fx.form==='fan'){
    ctx.translate(fx.x,fx.y);ctx.rotate(fx.angle);
    for(let i=0;i<5;i++){
      ctx.strokeStyle=i===2?'#fffde7':c;
      ctx.lineWidth=3+i*.5;arc(0,0,r*(.42+i*.1+progress*.13),-.99+progress*.1,.99-progress*.1);
    }
    for(let i=-3;i<=3;i++){const a=i*.29;line(Math.cos(a)*r*.48,Math.sin(a)*r*.48,Math.cos(a)*r*.96,Math.sin(a)*r*.96);}
  }else if(fx.form==='chain'){
    const pts=[{x:fx.sourceX,y:fx.sourceY},...fx.points];
    if(pts.length===1)pts.push({x:fx.sourceX+Math.cos(fx.angle)*r*.65,y:fx.sourceY+Math.sin(fx.angle)*r*.65});
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];ctx.strokeStyle=c;ctx.lineWidth=7;line(a.x,a.y,b.x,b.y);
      ctx.strokeStyle='#fffde7';ctx.lineWidth=2;line(a.x,a.y,b.x,b.y);
      ctx.strokeStyle=c;arc(b.x,b.y,10+progress*24);arc(b.x,b.y,5+progress*12);
    }
  }else{
    ctx.translate(fx.x,fx.y);
    const ringR=r*(.5+progress*.5);
    const g=ctx.createRadialGradient(0,0,0,0,0,ringR);
    g.addColorStop(0,c+'42');g.addColorStop(1,c+'00');
    ctx.fillStyle=g;ctx.fillRect(-ringR,-ringR,ringR*2,ringR*2);
    ctx.strokeStyle=c;
    for(let i=0;i<3;i++){ctx.lineWidth=i===2?3:1.5;arc(0,0,ringR*(.45+i*.27));}
    const n=fx.form==='orbit'?12:fx.form==='guard'?8:10;
    for(let i=0;i<n;i++){
      const a=i*TAU/n+progress*(fx.form==='orbit'?2.8:.7);
      ctx.save();ctx.translate(Math.cos(a)*ringR*.86,Math.sin(a)*ringR*.86);ctx.rotate(a);
      if(fx.form==='field'){
        ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(0,-22*fade);ctx.lineTo(7,0);ctx.lineTo(0,10);ctx.closePath();ctx.stroke();
      }else if(fx.form==='orbit'){
        ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(6,-9);ctx.lineTo(18,0);ctx.lineTo(6,9);ctx.closePath();ctx.stroke();
      }else{
        ctx.beginPath();ctx.moveTo(-8,-12);ctx.lineTo(8,-12);ctx.lineTo(10,0);ctx.lineTo(0,12);ctx.lineTo(-10,0);ctx.closePath();ctx.stroke();
      }
      ctx.restore();
    }
    if(fx.form==='guard'){ctx.lineWidth=5;ctx.strokeStyle='#fffde7';arc(0,-15,28+progress*10);}
  }
  ctx.restore();
}
