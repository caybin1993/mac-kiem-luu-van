import assert from 'node:assert/strict';
import fs from 'node:fs';
import {defaultWeaponLoot,validateWeaponLoot,weaponDropContext,rollWeaponLoot,eligibleWeaponTemplates,WEAPON_DROP_SOURCES} from '../src/weaponLoot.js';
import {WEAPONS,rollGear} from '../src/data.js';
import {createDefaultProfile,normalizeLoadedProfile,equipFromBag,gearEligible,reforgeGear,promoteGear,computeStats} from '../src/state.js';
import {seededRandom} from '../src/studioLabModel.js';
import {validateProject,allMapIds,getMap} from '../src/studioWorldModel.js';
const cfg=defaultWeaponLoot(),state=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8'));
assert.equal(Object.keys(cfg.templates).length,117);assert.equal(new Set(Object.values(cfg.templates).map(t=>t.name)).size,117);
for(const school of Object.keys(WEAPONS))assert.equal(Object.values(cfg.templates).filter(t=>t.weaponType===school).length,9);
assert.deepEqual(validateWeaponLoot(cfg),[]);assert(Object.values(cfg.templates).every(t=>fs.existsSync(t.asset)));
assert.deepEqual(validateProject({...state.draft,equipment:{...state.draft.equipment,weaponLoot:cfg}}).errors,[]);
assert.equal(weaponDropContext({safe:true},{boss:true}),null);assert.equal(weaponDropContext({realm:14},{boss:true},null,true),null);
assert.equal(weaponDropContext({realm:14},{boss:true}).source,'apex');assert.equal(weaponDropContext({realm:2},{role:'elite'}).source,'elite');
assert.equal(weaponDropContext({realm:5,instance:true},{boss:true},{mode:'dungeon'},false,8).realm,8);
assert.equal(weaponDropContext({realm:5},{boss:true},{mode:'tower'}),null);
const reachable=new Set();for(const id of allMapIds(state.draft)){const z=getMap(state.draft,id);if(z.isSafeZone)continue;for(const source of ['normal','elite','boss','apex'])for(const t of eligibleWeaponTemplates(cfg,{realm:z.realmTier,mapId:id,source}))reachable.add(t.id);}
assert.equal(reachable.size,117);
const rng=seededRandom(117),stats={};
for(const source of WEAPON_DROP_SOURCES){let total=0,fav=0;const pity={};for(let n=0;n<10000;n++){const t=rollWeaponLoot(cfg,{source,realm:14},['sword','bow'],pity,rng);if(t){total++;if(['sword','bow'].includes(t.weaponType))fav++;assert(t.minRealm<=14);}}assert(total/100>=cfg.rates[source]-2);assert(fav/total>.6);stats[source]=total/100;}
const pity={};for(let i=0;i<69;i++)assert.equal(rollWeaponLoot(cfg,{source:'normal',realm:0},[],pity,()=>.999),null);assert(rollWeaponLoot(cfg,{source:'normal',realm:0},[],pity,()=>.999));assert.equal(pity['normal|0'],0);
const t=cfg.templates.hunt_sword_8;t.mapId='map_a';t.monsterId='boss_a';t.source='apex';assert(!eligibleWeaponTemplates(cfg,{realm:14,source:'apex',mapId:'map_b',monsterId:'boss_a'}).includes(t));assert(eligibleWeaponTemplates(cfg,{realm:14,source:'apex',mapId:'map_a',monsterId:'boss_a'}).includes(t));
const p=createDefaultProfile({weapon:'sword'});const legacy=JSON.parse(JSON.stringify(p));assert.equal(computeStats(p).cp,computeStats(normalizeLoadedProfile(legacy)).cp);
p._studioSandbox=true;p._equipmentRules={...state.draft.equipment,weaponLoot:cfg};p.realmIdx=14;p.slotEnhance.weapon=42;p.slotEnhance.weapon2=27;p.items.iron=99;p.nguyenBao=99999;
for(const [idx,school] of p.dualWeapons.entries()){const g=rollGear(8,8,{template:cfg.templates['hunt_'+school+'_8'],rng});assert.equal(g.weaponType,school);p.bag.push(g);assert(gearEligible(p,g));assert(equipFromBag(p,g.uid));const slot=idx?'weapon2':'weapon';assert.equal(p.equipment[slot].uid,g.uid);assert(reforgeGear(p,slot).ok);assert(!promoteGear(p,slot).ok);}
assert.equal(p.slotEnhance.weapon,42);assert.equal(p.slotEnhance.weapon2,27);
for(let n=0;n<1000;n++)assert.notEqual(rollGear(5,null,{excludeWeapon:true,rng}).slot,'weapon');
console.log('PASS 117 named models, assets, all reachable, sources, pity, affinity, both equipment slots, legacy CP, no generic duplicates.',stats);
