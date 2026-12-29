import fs from 'node:fs';
import assert from 'node:assert/strict';
import {proposeWorldBalance,auditWorldBalance,benchmarkProfile} from '../src/studioBalanceModel.js';
import {allMapIds,getMap,effectiveMapMonster,buildRuntimeMap,validateProject,LOCKED_MAPS} from '../src/studioWorldModel.js';
import {runtimeMonster} from '../src/studioCombatModel.js';
import {validateRuntimeTerrain} from '../src/studioTerrainValidation.js';
const old=JSON.parse(fs.readFileSync('.studio-data/antigravity-repair-rev19/world.json')).draft;
const s=JSON.parse(fs.readFileSync('.studio-data/world.json')),p=s.draft;
assert(s.releaseRevision<=s.revision);assert.equal(allMapIds(p).length,48);
assert.deepEqual(validateProject(p).errors,[]);assert.deepEqual(validateRuntimeTerrain(p,{server:true}),[]);
assert.deepEqual(p.combat,old.combat);assert.deepEqual(p.content.dialogues,old.content.dialogues);
let count=0,bosses=0;
for(const id of allMapIds(p)){
 const a=getMap(old,id),b=getMap(p,id);
 // Balance calculations must not overwrite current geography; historical terrain is editable.
 for(const k of ['resources','colliders','decorations','background','spawnRules','w','h'])assert.deepEqual(b[k],a[k],id+' '+k);
 if(b.isSafeZone||LOCKED_MAPS.has(id)||!b.spawnRules.length){assert(!b.balance);continue;}
 const zone=buildRuntimeMap(b,p);const ids=[...new Set(b.spawnRules.map(r=>r.monsterId))];
 for(const mid of ids){
  const base=runtimeMonster(p,mid),e=effectiveMapMonster(p,b,mid),o=b.balance.monsters[mid];
  assert(o);count++;if(e.boss)bosses++;
  for(const k of ['hp','atk','def','xp','jade']){assert.equal(e[k],o[k]);assert(zone.spawns.some(sp=>sp.catalogId===mid&&sp[k]===o[k]&&sp.studioBalanced));}
  for(const k of ['name','role','spriteKey','lv','boss','studioMonster'])assert.deepEqual(e[k],base[k]);
  assert.equal(e.scaleWithStatScale,false);
 }
 assert.equal(b.recommendedCp,benchmarkProfile(p,b).stats.cp);
}
assert.equal(count,214);assert.equal(bosses,38);
for(const [id,q] of Object.entries(p.content.quests)){
 const {rewardXp,rewardGold,...rest}=q,{rewardXp:oldXp,rewardGold:oldGold,...prior}=old.content.quests[id];
 assert.deepEqual(rest,prior);assert(rewardXp>0&&rewardGold>0);
}
const actualPreset=allMapIds(p).map(id=>getMap(p,id)).find(m=>m.balance)?.balance.preset||'standard';
assert.deepEqual(proposeWorldBalance(p,actualPreset),p);
const g=proposeWorldBalance(p,'gentle',0),h=proposeWorldBalance(p,'hard',0);
const m=allMapIds(p).map(id=>getMap(p,id)).find(m=>m.realmTier===0&&m.balance);
const mid=Object.keys(m.balance.monsters)[0];assert(getMap(g,m.id).balance.monsters[mid].hp<getMap(h,m.id).balance.monsters[mid].hp);
const a=auditWorldBalance(p),b=auditWorldBalance(p);assert.deepEqual(a,b);assert.equal(a.passingMaps,38);assert.equal(a.monsters,214);assert.equal(a.lootRolls,76000);assert.deepEqual(a.issues,[]);assert.deepEqual(auditWorldBalance(p,{kills:10000}).issues,[]);
const invalid=structuredClone(p);getMap(invalid,m.id).balance.monsters[mid].hp=-1;assert(validateProject(invalid).errors.length);
console.log('PASS: 48 maps; 214 balanced entries / 38 bosses; runtime overlay, protected maps, original combat and terrain, quests, CP, presets, determinism, 76k + 760k loot rolls, invalid data rejection.');
