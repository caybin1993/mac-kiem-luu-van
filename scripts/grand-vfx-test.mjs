import assert from 'node:assert/strict';
import {WEAPONS} from '../src/data.js';
import {makeSkillVfx,drawSkillVfx,enqueueSkillVfx} from '../src/skillVfx.js';
import {grandVfxPlan,drawGrandSkillVfx} from '../src/grandSkillVfx.js';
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
const world={effects:[]};for(let i=0;i<15;i++)enqueueSkillVfx(world,makeSkillVfx({weapon:'sword',skill:WEAPONS.sword.skills[1],slot:1,sourceX:0,sourceY:0,x:80,y:0}));
assert(world.effects.length<=10);assert(world.effects.filter(f=>!f.grandReduced).length<=3);assert(world.effects.filter(f=>f.grandReduced).every(f=>grandVfxPlan(f).count<=4));
console.log('PASS: 130 skills / 52 legends / 13 schools / '+shapes.size+' forms; 780 frames x two layers; finite coordinates, balanced canvas state, original data unchanged, 3 full-effect budget, '+calls+' draw calls.');
