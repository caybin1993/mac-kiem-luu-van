import assert from 'node:assert/strict';
globalThis.Image=class {set src(v){this.url=v;this.naturalWidth=v.includes('mythic-atlas')?1774:v.includes('-sheet.png')?768:320;this.naturalHeight=v.includes('mythic-atlas')?887:v.includes('-sheet.png')?192:320;this.onload?.();}};
function context(){const calls=[];let depth=0;const g=new Proxy({}, {get(o,k){if(k==='save')return()=>depth++;if(k==='restore')return()=>{assert(depth>0);depth--;};if(k==='createRadialGradient'||k==='createLinearGradient')return()=>({addColorStop(){}});return k in o?o[k]:(...a)=>{for(const v of a)if(typeof v==='number')assert(Number.isFinite(v),String(k));calls.push([k,...a]);};}});return {g,calls,depth:()=>depth};}
globalThis.document={createElement:()=>({getContext:()=>context().g})};
const {WEAPONS}=await import('../src/data.js');
const {defaultSkillProgression,studySkills,studyVfxSlot}=await import('../src/skillProgression.js');
const {makeSkillVfx}=await import('../src/skillVfx.js');
const {spiritSpec,spiritFlightPlan,spiritFlightPose,drawMythicVfx}=await import('../src/mythicVfx.js');
const {celestialPlan,celestialPose,drawCelestialVfx,isCelestialCreature}=await import('../src/celestialVfx.js');
const profile={_studioSandbox:true,_skillProgression:defaultSkillProgression()};let skills=0,casts=0,creatures=0;
for(const w of Object.values(WEAPONS))for(const skill of studySkills(profile,w.id)){
 skills++;
 for(let i=0;i<8;i++){
  const angle=i*Math.PI/4,dx=Math.cos(angle)*90,dy=Math.sin(angle)*90;
  const fx=makeSkillVfx({weapon:w.id,skill,slot:studyVfxSlot(profile,skill,w.id),sourceX:10,sourceY:20,x:10+dx,y:20+dy,angle,facing:-1,points:[{x:10+dx,y:20+dy},{x:10-dx,y:20-dy}],advanced:skill.type==='advanced'});
  const p=celestialPlan(fx),spec=spiritSpec(fx);if(isCelestialCreature(p.main))for(const t of [.1,.3,.6,.9]){const pose=celestialPose(p,t);assert.equal(pose.rotation,0);assert.equal(pose.mirror,p.facing===-1);assert.equal(pose.squash,1);}
  if(!spec)continue;casts++;
  const plan=spiritFlightPlan(fx,spec),first=spiritFlightPose(plan,0),last=spiritFlightPose(plan,1);
  assert.equal(first.facing,plan.facing);assert.equal(last.facing,plan.facing);
  let prior=first;for(let step=0;step<=50;step++){const pose=spiritFlightPose(plan,step/50);assert(Object.values(pose).every(Number.isFinite));assert.equal(pose.angle,plan.facing<0?Math.PI:0);assert.equal(pose.facing,plan.facing);assert((pose.x-prior.x)*(last.x-first.x)>=-1e-7);prior=pose;}
  if(spec.mode==='guardian')assert(Math.hypot(plan.target.x-10,plan.target.y-20)<80);
  if(skill.id==='brush-legend-3')continue; // distinct brush and zither animation, intentionally untouched
  for(const disabled of [true,false]){
   fx.celestialDisabled=disabled;const {g,calls,depth}=context();const handled=drawMythicVfx(g,fx,.44);assert(handled);const images=()=>calls.filter(c=>c[0]==='drawImage');assert.equal(images().length,1,'one primary creature');assert(!calls.some(c=>c[0]==='rotate'),'no body rotation');assert(!calls.some(c=>c[0]==='scale'&&c[2]<0),'no vertical flip');
   if(isCelestialCreature(p.main)){drawCelestialVfx(g,fx,.44,'front',handled);assert.equal(images().length,1,'old and new layers must not stack');creatures++;}assert.equal(depth(),0);
  }
 }
}
assert.equal(skills,156);assert(casts>500);assert(creatures>0);
console.log(`PASS ${skills} skills; ${casts} advanced directional casts; ${creatures} old/new sprite cases; stable heading, no rotation/flipY, single creature.`);
