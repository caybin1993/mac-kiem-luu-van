import assert from 'node:assert/strict';
import {FRONTIER_MOTION_KEYS} from '../src/frontierMotion.js';
import {FRONTIER_SKILL_KEYS,emitFrontierRelease,applyFrontierTargetHit,drawFrontierTell,drawFrontierSkill} from '../src/frontierSkillVfx.js';

assert.deepEqual([...FRONTIER_SKILL_KEYS].sort(),[...FRONTIER_MOTION_KEYS].sort());
const signatures=new Set();
for(const key of FRONTIER_SKILL_KEYS){
 const parts=key.split(':');
 const zoneId=parts.length>1?parts[0]:'frontier';
 const enemy={kind:parts[1]||parts[0],boss:parts[2]==='boss',x:75,y:95};
 const cast={x:160,y:170,radius:56,total:1,left:.4};
 const player={x:157,y:167};
 const world={zone:{id:zoneId},player,effects:[],playerDamage:()=>false};
 const strokes=[];
 const ctx=new Proxy({globalAlpha:1},{get(o,k){return k in o?o[k]:(...args)=>strokes.push([k,...args]);},set(o,k,v){o[k]=v;return true;}});
 drawFrontierTell(ctx,{...enemy,cast},zoneId,1);
 assert.ok(strokes.some(([name])=>name==='stroke'));
 assert.equal(world.effects.length,0);
 assert.equal(emitFrontierRelease(world,enemy,cast),true);
 assert.equal(world.effects[0].stage,'release');
 assert.deepEqual([world.effects[0].x,world.effects[0].y],[160,170]);
 assert.equal(applyFrontierTargetHit(world,enemy,cast,1,{},''),false);
 assert.equal(world.effects.length,1);
 world.playerDamage=()=>true;
 assert.equal(applyFrontierTargetHit(world,enemy,cast,1,{},''),true);
 assert.equal(world.effects[1].stage,'hit');
 assert.deepEqual([world.effects[1].x,world.effects[1].y],[157,167]);
 signatures.add(world.effects[0].style.join(':'));
 for(const fx of world.effects){fx.life*=.58;drawFrontierSkill(ctx,fx);}
 assert.ok(strokes.some(([name])=>name==='fillRect'));
}
assert.equal(signatures.size,49);
console.log('Đạt: 49 hiệu ứng có cấu hình riêng, cảnh báo, tung đòn và va chạm đúng điều kiện.');
