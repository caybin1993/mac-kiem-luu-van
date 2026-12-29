import assert from 'node:assert/strict';
import {RELEASE35} from '../src/release35Data.js';
import {activateRelease} from '../src/releaseRuntime.js';
import {applyProject,getMap,allMapIds} from '../src/studioWorldModel.js';
import {createDefaultProfile,computeStats,saveProfile,loadProfile} from '../src/state.js';
import {ZONES,WEAPONS} from '../src/data.js';
import {studySkills} from '../src/skillProgression.js';
import {equipmentRules} from '../src/equipmentSystem.js';
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
applyProject(RELEASE35);activateRelease(RELEASE35);
const p=createDefaultProfile({weapon:'sword'});assert(!p._studioSandbox);assert.equal(computeStats(p).realm.xpCap,1700);
assert.equal(Object.keys(ZONES).length,48);assert.equal(Object.keys(WEAPONS).length,13);
for(const id of Object.keys(WEAPONS))assert.equal(studySkills(p,id).length,12);
assert.deepEqual(equipmentRules(p).weaponLoot.rates,RELEASE35.equipment.weaponLoot.rates);
for(const id of allMapIds(RELEASE35)){const m=getMap(RELEASE35,id);if(m.balance)for(const [mid,o] of Object.entries(m.balance.monsters)){const sp=ZONES[id].spawns.find(s=>s.catalogId===mid);assert.equal(sp.hp,o.hp);assert.equal(sp.atk,o.atk);}}
p.realmIdx=14;assert.equal(computeStats(p).realm.xpCap,22000000);assert.equal(computeStats(p).realmMult,1);saveProfile(p);assert(mem.size);assert.equal(loadProfile().realmIdx,14);
assert(!JSON.stringify(p).includes('_powerCurve'));console.log('PASS normal game: 48 maps, 156 skills, release stats/XP/loot, persistent save.');
