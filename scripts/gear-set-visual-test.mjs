import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {SET_VISUALS,gearSetIconPath,setAuraFromProfile,drawGearSetAura} from '../src/gearSetVisual.js';
import {SET_SLOTS,defaultEquipmentRules} from '../src/equipmentSystem.js';
import {getGearIconUrl} from '../src/itemArt.js';
import {createDefaultProfile,computeStats} from '../src/state.js';
import {rollGear} from '../src/data.js';
const hashes=new Set();
for(const element of Object.keys(SET_VISUALS))for(const slot of SET_SLOTS)for(let rank=0;rank<9;rank++){
 const path=gearSetIconPath(slot,rank,{setId:element});assert.equal(path,`assets/gear/sets/${element}/${slot}_${rank}.png`);assert.equal(getGearIconUrl(slot,rank,{setId:element}),path);
 const bytes=fs.readFileSync(new URL('../'+path,import.meta.url));
 assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(bytes.readUInt32BE(16),48);assert.equal(bytes.readUInt32BE(20),48);assert.equal(bytes[25],6);hashes.add(createHash('sha256').update(bytes).digest('hex'));
}
assert.equal(hashes.size,324);
assert.equal(gearSetIconPath('body',3,{}),null);
assert.equal(gearSetIconPath('weapon',3,{setId:'kim'}),null);
assert.equal(getGearIconUrl('body',5,{setId:'kim',iconAsset:'assets/custom.png'}),'assets/custom.png');
const rules=defaultEquipmentRules();rules.sets.custom={...rules.sets.hoa,id:'custom'};
assert.equal(gearSetIconPath('body',5,{setId:'custom'},{equipment:rules}),'assets/gear/sets/hoa/body_5.png');
for(const element of Object.keys(SET_VISUALS)){
 const p=createDefaultProfile({weapon:'sword'});p.realmIdx=14;
 for(let i=0;i<6;i++){
  const slot=SET_SLOTS[i];p.equipment[slot]=rollGear(15,8,{slot,setId:element});
  const aura=setAuraFromProfile(p);
  if(i===0){assert.equal(aura,null);continue;}
  assert.equal(aura.element,element);assert.equal(aura.rank,8);assert.equal(aura.tier,i===5?6:i>=3?4:2);
  const stats=computeStats(p).cp,before=JSON.stringify(p);
  let fills=0;const ctx={save(){},restore(){},fillRect(){fills++;}};
  assert.ok(drawGearSetAura(ctx,100,100,aura,2)<=12);
  assert.ok(drawGearSetAura(ctx,100,100,aura,2,{quiet:true})<=4);
  assert.ok(fills>0);assert.equal(JSON.stringify(p),before);assert.equal(computeStats(p).cp,stats);
 }
}
console.log('PASS: 324 unique RGBA sprites, 6 elements, 9 ranks, 2/4/6 aura levels, bounded particles, custom assets, unchanged save and CP');
