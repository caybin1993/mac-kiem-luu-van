import assert from 'node:assert/strict';
import {WEAPONS} from '../src/data.js';
import {makeSkillVfx,drawSkillVfx,enqueueSkillVfx} from '../src/skillVfx.js';
import {grandVfxPlan,grandMotionSample,SCHOOL_MOTION} from '../src/grandSkillVfx.js';
import {defaultSkillProgression,studySkills,studyVfxSlot} from '../src/skillProgression.js';
let depth=0,calls=0;
const g=new Proxy({}, {get(o,k){if(k==='save')return()=>{depth++};if(k==='restore')return()=>{depth--;assert(depth>=0)};if(k==='measureText')return()=>({width:12});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});return k in o?o[k]:(...args)=>{calls++;for(const x of args)if(typeof x==='number')assert(Number.isFinite(x),String(k));};},set(o,k,v){if(typeof v==='number')assert(Number.isFinite(v),String(k));o[k]=v;return true;}});
let skills=0,legends=0;const schools=new Set(),shapes=new Set();
for(const w of Object.values(WEAPONS))for(const [slot,s] of w.skills.entries()){
 const before=JSON.stringify(s),fx=makeSkillVfx({weapon:w.id,skill:s,slot,sourceX:5,sourceY:20,x:88,y:45,angle:.7,points:[{x:88,y:45}],advanced:s.type==='advanced'});
 const p=grandVfxPlan(fx);assert.equal(p.radius,s.radius||110);assert(p.count<=20);schools.add(p.school);shapes.add(p.shape);
 if(s.legend){legends++;assert.deepEqual(p.pulses,s.legend===4?[0,.85,1.55]:s.legend===2?[0,.70]:[0]);}
 for(const t of [.08,.21,.43,.63,.82,.95]){fx.life=fx.maxLife*(1-t);drawSkillVfx(g,fx,'ground');drawSkillVfx(g,fx,'front');assert.equal(depth,0);}
 assert.equal(JSON.stringify(s),before);skills++;
}
assert.equal(skills,130);assert.equal(legends,52);assert.equal(schools.size,13);
assert.equal(new Set(Object.values(SCHOOL_MOTION)).size,13);
const profile={_studioSandbox:true,_skillProgression:defaultSkillProgression()};
let total=0;
for(const w of Object.values(WEAPONS)){
 const list=studySkills(profile,w.id);assert.equal(list.length,12);
 for(const s of list){
  const before=JSON.stringify(s),fx=makeSkillVfx({weapon:w.id,skill:s,slot:studyVfxSlot(profile,s,w.id),sourceX:5,sourceY:20,x:88,y:45,angle:.7,points:[{x:88,y:45}],seed:83,advanced:s.type==='advanced'}),p=grandVfxPlan(fx);
  for(let i=0;i<p.count;i++)for(const q of [0,.2,.5,.9,1]){
   const m=grandMotionSample(p,i,83,q);assert.deepEqual(m,grandMotionSample(p,i,83,q));assert(Object.values(m).every(Number.isFinite));
   if(p.shape==='line'){assert(m.x>=0&&m.x<=p.radius);assert(Math.abs(m.y)<=p.width);}
   else {assert(Math.hypot(m.x,m.y)<=p.radius+.001);if(p.shape==='fan')assert(m.x>=Math.hypot(m.x,m.y)*.42-.001);}
  }
  for(const t of [.04,.15,.28,.46,.68,.88]){fx.life=fx.maxLife*(1-t);drawSkillVfx(g,fx,'ground');drawSkillVfx(g,fx,'front');assert.equal(depth,0);}
  assert.equal(JSON.stringify(s),before);total++;
 }
}
assert.equal(total,156);
const world={effects:[]};for(let i=0;i<15;i++)enqueueSkillVfx(world,makeSkillVfx({weapon:'sword',skill:WEAPONS.sword.skills[1],slot:1,sourceX:0,sourceY:0,x:80,y:0}));
assert(world.effects.length<=10);assert(world.effects.filter(f=>!f.grandReduced).length<=3);assert(world.effects.filter(f=>f.grandReduced).every(f=>grandVfxPlan(f).count<=4));
console.log('PASS: 130 original + 26 study skills, 13 distinct motions, '+shapes.size+' forms; deterministic bounded motion, finite coordinates, balanced canvas state, original data unchanged, 3 full-effect budget, '+calls+' draw calls.');
