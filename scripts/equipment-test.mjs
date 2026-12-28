import assert from 'node:assert/strict';import fs from 'node:fs';
import {defaultEquipmentRules,validateEquipmentRules,rarityCap,balancedEnhance,pickEquipmentTemplate,SET_SLOTS} from '../src/equipmentSystem.js';
import {GEAR_SLOTS,RARITIES,rollGear} from '../src/data.js';
import {createDefaultProfile,computeStats,normalizeLoadedProfile,gearEligible,equipFromBag,unequipToBag,promoteGear,reforgeGear,craftEquipment} from '../src/state.js';
import {computeGearSetBonuses} from '../src/gameplayDepth.js';
import {validateProject} from '../src/studioWorldModel.js';
import {createLocalRunSession} from '../src/studioLocalRun.js';
import {seededRandom} from '../src/studioLabModel.js';
const cfg=defaultEquipmentRules();assert.equal(GEAR_SLOTS.length,10);assert.equal(RARITIES.length,9);assert.equal(Object.keys(cfg.items).length,36);assert.deepEqual(validateEquipmentRules(cfg),[]);
const save=createDefaultProfile({weapon:'sword'});for(const k of ['bracer','belt','ring']){delete save.equipment[k];delete save.slotEnhance[k];delete save.slotEnhanceLuck[k];}
save.slotEnhance.weapon=35;save.equipment.weapon.enhanceLuck=0;const before=computeStats(save),item=JSON.stringify(save.equipment.weapon),migrated=normalizeLoadedProfile(JSON.parse(JSON.stringify(save)));assert.equal(computeStats(migrated).cp,before.cp);assert.equal(JSON.stringify(migrated.equipment.weapon),item);for(const k of ['bracer','belt','ring']){assert.equal(migrated.equipment[k],null);assert.equal(migrated.slotEnhance[k],0);}
const p=createDefaultProfile({weapon:'sword'});p._studioSandbox=true;p._equipmentRules=cfg;p.realmIdx=14;p.items.iron=100;p.nguyenBao=50000;
for(const id of ['kim','moc','thuy','hoa','tho','di']){
 for(const t of Object.values(cfg.items).filter(t=>t.setId===id))p.equipment[t.slot]=rollGear(5,t.rarity,{template:t});
 const b=computeGearSetBonuses(p);assert.equal(b.active.find(x=>x.name===cfg.sets[id].name).tier,6);assert(computeStats(p).cp>0);
 p.equipment.ring=null;assert.equal(computeGearSetBonuses(p).active.find(x=>x.name===cfg.sets[id].name).tier,4);
 for(const slot of SET_SLOTS.slice(2))p.equipment[slot]=null;assert.equal(computeGearSetBonuses(p).active.find(x=>x.name===cfg.sets[id].name).tier,2);
 for(const slot of SET_SLOTS)p.equipment[slot]=null;
}
const g=craftEquipment(p,'kim_ring');assert(g.ok);assert(gearEligible(p,g.gear));assert(equipFromBag(p,g.gear.uid));p.slotEnhance.ring=20;const oldLevel=g.gear.level,rarity=g.gear.rarityIdx;
assert(reforgeGear(p,'ring').ok);assert.equal(g.gear.level,oldLevel);assert.equal(g.gear.rarityIdx,rarity);assert.equal(g.gear.setId,'kim');
assert(promoteGear(p,'ring').ok);assert.equal(g.gear.rarityIdx,rarity+1);assert(unequipToBag(p,'ring').ok);assert.equal(p.slotEnhance.ring,20);
p.realmIdx=0;assert(!gearEligible(p,g.gear));assert(!craftEquipment(p,'kim_ring').ok);
assert.equal(balancedEnhance(50,cfg),3.4);assert.equal(rarityCap(0),1);assert.equal(rarityCap(14),8);
const rng=seededRandom(882),hist={};for(let i=0;i<10000;i++){const t=pickEquipmentTemplate(cfg,{realm:14,boss:true},rng);if(t)hist[t.id]=(hist[t.id]||0)+1;}for(const t of Object.values(cfg.items))assert(Math.abs(hist[t.id]/100-t.rate)<.7,t.id);
assert.equal(pickEquipmentTemplate(cfg,{realm:0,boss:true},()=>0),null);assert.equal(pickEquipmentTemplate(cfg,{realm:14,safe:true,boss:true},()=>0),null);
const state=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')),project={...state.draft,equipment:cfg};assert.deepEqual(validateProject(project).errors,[]);assert(validateEquipmentRules({...cfg,items:{...cfg.items,bad:{}}}).length);
const session=createLocalRunSession({...state,draft:project},{source:'draft',revision:state.revision,map:'village',weapon:'sword',realm:8,mastery:1,display:'wide',character:''});assert(session.profile._equipmentRules.enabled);assert(!JSON.stringify(session.profile).includes('_equipmentRules'));
console.log('PASS: 10 slots, 9 rarities, legacy CP and item preserved, six sets 2/4/6, equip/craft/reforge/promote, 10k loot draws, local draft isolation.');
