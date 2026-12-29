import fs from 'node:fs';
import assert from 'node:assert/strict';
import {allMapIds,getMap,LOCKED_MAPS} from '../src/studioWorldModel.js';
import {proposeWorldBalance} from '../src/studioBalanceModel.js';
import {auditProgression} from '../src/progressionAudit.js';
import {WEAPONS} from '../src/data.js';
import {rollWeaponLoot,WEAPON_DROP_SOURCES} from '../src/weaponLoot.js';
import {seededRandom} from '../src/studioLabModel.js';
const st=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8'));
const prior=st.history.find(h=>h.revision===31)?.project;
assert(prior,'Missing previous draft snapshot');
const p=st.draft.realmProgression?st.history.find(h=>h.revision===33)?.project:st.draft,q=proposeWorldBalance(prior,'journey');
assert(p,'Missing journey snapshot');
assert.deepEqual(p,q);assert.deepEqual(proposeWorldBalance(p,'journey'),p);
assert.deepEqual(p.combat,prior.combat);assert.deepEqual(p.skillProgression,prior.skillProgression);assert.deepEqual(p.content,prior.content);
let maps=0,monsters=0,protectedCount=0;
for(const id of allMapIds(p)){
 const a=getMap(prior,id),b=getMap(p,id);
 if(!b.balance||LOCKED_MAPS.has(id)){assert.deepEqual(a,b);protectedCount++;continue;}
 maps++;
 for(const [mid,m] of Object.entries(b.balance.monsters)){const old=a.balance.monsters[mid];assert(m.hp>old.hp);assert(m.xp<old.xp);assert(m.atk<=old.atk);assert.equal(m.def,old.def);assert.equal(m.jade,old.jade);monsters++;}
 const check=(old,now)=>{assert.equal(now.length,old.length);now.forEach((r,i)=>{const o=old[i];if(r.itemId==='gear'&&!r.firstKillOnly&&!r.pity&&!r.dailyCap&&!r.minRealm&&!r.weather&&!r.timeOfDay&&r.weight===undefined){assert(r.chance<o.chance);assert.deepEqual({...r,chance:o.chance},o);}else if(r.itemId==='chest'&&r.chance!==o.chance){assert(r.chance<=o.chance);assert.deepEqual({...r,chance:o.chance},o);}else assert.deepEqual(r,o);});};
 check(a.loot.map,b.loot.map);for(const [mid,rows] of Object.entries(b.loot.monsters))check(a.loot.monsters[mid],rows);
}
assert.equal(maps,38);assert.equal(monsters,214);assert.equal(protectedCount,10);
const loot=p.equipment.weaponLoot,old=prior.equipment.weaponLoot;assert.deepEqual(loot.templates,old.templates);assert.equal(loot.affinity,old.affinity);
const testLoot=(c,source)=>{const rng=seededRandom(123),pity={},ctx={realm:14,mapId:'originPrismCourt',monsterId:'originDualMonarch',source};let n=0,best=0;for(let i=0;i<10000;i++){const r=rollWeaponLoot(c,ctx,['sword','blade'],pity,rng);if(r){n++;best+=r.rarity===8;}}return {rate:n/100,top:best};};
for(const source of WEAPON_DROP_SOURCES){const a=testLoot(old,source),b=testLoot(loot,source);assert(b.rate<a.rate,source);assert(b.top<=a.top,source);console.log(source,a.rate,b.rate);}
const rates=Object.keys(WEAPONS).map(w=>{const a=auditProgression(prior,w),b=auditProgression(p,w);assert(b.farmMinutes>a.farmMinutes*3);return {wid:w,before:a.farmMinutes,after:b.farmMinutes};});
console.log('PASS journey: 38 maps, 214 monsters, protected zones, skills, quests, materials, ATK not increased; DEF and currency unchanged; 60k+60k actual weapon loot rolls; 13 progression estimates.',JSON.stringify(rates));
