import assert from 'node:assert/strict';
import {WEAPONS} from '../src/data.js';
import {drawSchoolAftermath,drawSchoolProjectileTrace} from '../src/schoolAftermathVfx.js';
import {drawSkillVfx,makeSkillVfx,skillVfxForCast} from '../src/skillVfx.js';

function capture(){
  const operations=[];
  const ctx={depth:0,fillRect(...args){operations.push(['pixel',...args]);},ellipse(...args){operations.push(['ellipse',...args]);},
    rotate(){},translate(...args){operations.push(['translate',...args]);},beginPath(){},stroke(){},
    save(){this.depth++;},restore(){assert(this.depth>0);this.depth--;}};
  return {ctx,operations};
}

const preserved=['sword','blade','fan','brush'];
const updated=Object.keys(WEAPONS).filter(weapon=>!preserved.includes(weapon));
const outlines=new Set();
for(const weapon of updated){
  const skills=WEAPONS[weapon].skills;
  for(const [slot,skill] of skills.entries()){
    const fx=makeSkillVfx({weapon,skill,slot,sourceX:240,sourceY:300,x:330,y:300,advanced:skill.type==='advanced'});
    fx.life=fx.maxLife-.21;
    const front=capture();
    drawSchoolAftermath(front.ctx,fx,'front');
    assert(front.operations.some(op=>op[0]==='pixel'),skill.id);
    assert.equal(front.ctx.depth,0,skill.id);
    if(slot===0)outlines.add(JSON.stringify(front.operations.filter(op=>op[0]==='pixel').slice(0,12)));

    const ground=capture();
    drawSchoolAftermath(ground.ctx,fx,'ground');
    assert.equal(ground.ctx.depth,0,skill.id);
    assert.equal(ground.operations.length>0,!['proj','line','cone','fan'].includes(fx.form),skill.id);

    fx.life=0;
    const done=capture();
    drawSchoolAftermath(done.ctx,fx,'front');
    assert.equal(done.operations.length,0,skill.id);
  }

  const flight=capture();
  const shot={weaponId:weapon,isSkill:true,age:.1,releaseDelay:.17,x:100,y:80,angle:0};
  const style=makeSkillVfx({weapon,skill:skills[0]}).style;
  drawSchoolProjectileTrace(flight.ctx,shot,style);
  assert.equal(flight.operations.length,0,weapon);
  shot.age=.20;
  drawSchoolProjectileTrace(flight.ctx,shot,style);
  const positions=flight.operations.filter(op=>op[0]==='translate');
  assert.equal(positions.length,3,weapon);
  assert(positions.every(([,x])=>x<shot.x),weapon);
  assert.equal(flight.ctx.depth,0,weapon);
}
assert.equal(outlines.size,9);
for(const weapon of preserved){
  const skill=WEAPONS[weapon].skills[0];
  const fx=makeSkillVfx({weapon,skill,sourceX:240,sourceY:300,x:330,y:300});
  fx.life-=.21;
  const front=capture();
  drawSchoolAftermath(front.ctx,fx,'front');
  drawSchoolProjectileTrace(front.ctx,{weaponId:weapon,isSkill:true,age:.20,x:100,y:80,angle:0},fx.style);
  assert.equal(front.operations.length,0,weapon);
}

const bow=WEAPONS.bow, skill=bow.skills[0];
const world={profile:{_studioSandbox:true},time:1,player:{x:240,y:300,facing:1}};
const stock=skillVfxForCast(world,bow,skill,0,null,0);
const timeline=skillVfxForCast(world,bow,{...skill,timeline:[{at:.3,power:1}]},0,null,0);
for(const [fx,expected] of [[stock,true],[timeline,false]]){
  fx.life-=.20;
  fx.suppressedByCustom=true;
  const front=capture();
  drawSkillVfx(front.ctx,fx,'front');
  assert.equal(front.operations.length>0,expected);
}
console.log('PASS 90 skills across 9 schools, distinct silhouettes, fade, projectile trails and preserved Brush, Fan, Sword and Blade effects.');
