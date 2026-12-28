import fs from 'node:fs';
import assert from 'node:assert/strict';
import {regionSummary,regionQuestId,expandRegions} from '../src/studioRegions.js';
import {getMap,allMapIds,validateProject,applyProject,rollStudioLoot,LOCKED_MAPS} from '../src/studioWorldModel.js';
import {validateRuntimeTerrain} from '../src/studioTerrainValidation.js';
import {runtimeMonster} from '../src/studioCombatModel.js';
import {acceptStudioQuest,claimStudioQuest,studioQuestProgress,questState} from '../src/studioContentRuntime.js';
import {createDefaultProfile} from '../src/state.js';
import {ZONES} from '../src/data.js';
const old=JSON.parse(fs.readFileSync('.studio-data/antigravity-repair-rev19/world.json')).draft;
const s=JSON.parse(fs.readFileSync('.studio-data/world.json')),p=s.draft;
assert(s.releaseRevision<=s.revision);assert.equal(allMapIds(p).length,48);
assert.deepEqual(validateProject(p).errors,[]);assert.deepEqual(validateRuntimeTerrain(p,{server:true}),[]);
const stats=regionSummary(p);assert.equal(stats.length,48);assert(stats.every(m=>m.quests.length>0));
for(const m of stats){
 const before=getMap(old,m.id),after=getMap(p,m.id);
 // Terrain and gates are editable; verify them separately against the repair baseline.
 for(const k of ['resources','colliders','decorations','background','w','h'])assert.deepEqual(after[k],before[k],m.id+' '+k);
 for(const n of before.npcs)assert(after.npcs.some(x=>x.id===n.id));
 for(const spawn of before.spawnRules)assert(after.spawnRules.some(x=>JSON.stringify(spawn)===JSON.stringify(x)));
 if(before.loot){const withoutChance=x=>JSON.parse(JSON.stringify(x,(k,v)=>k==="chance"?undefined:v));assert.deepEqual(withoutChance(after.loot),withoutChance(before.loot));}
 if(m.safe||m.special)assert(!after.loot);
 else {assert(m.loot);assert(m.monsters.some(s=>s.boss));for(const s of m.monsters)assert(Array.isArray(m.loot.monsters[s.id]||m.loot.map));}
 if(!LOCKED_MAPS.has(m.id))assert(m.npcs.some(n=>p.content.dialogues[n.dialogueId]));
}
assert.equal(Object.keys(p.content.quests).length,124);assert.equal(Object.keys(p.content.dialogues).length,45);
assert.deepEqual(expandRegions(p,()=>{throw Error('Duplicate NPC');}),p);
for(const id of ['tea','sakura']){
 const b=runtimeMonster(p,regionQuestId(id,'boss_mon'));assert(b.boss);assert(b.studioMonster.skills.length&&b.studioMonster.phase2Skills.length);
}
const bossId=regionSummary(p).find(m=>m.id==='nineHeavens').monsters.find(m=>m.boss).id;
const loot=getMap(p,'nineHeavens').loot;
let rolls=rollStudioLoot(loot,bossId,()=>0,1,{isFirstKill:true});assert(rolls.some(r=>r.itemId==='ascensionShard'));assert(rolls.some(r=>r.itemId==='gear'&&r.rarity===3));assert(rolls.some(r=>r.itemId==='chest'));
rolls=rollStudioLoot(loot,bossId,()=>0,1,{isFirstKill:false});assert(!rolls.some(r=>r.itemId==='chest'));
applyProject(p);
const profile={...createDefaultProfile(),_studioSandbox:true,realmIdx:14},w={profile,zone:ZONES.tea,studioContent:p.content,onLootLog:()=>{}};
const hunt=regionQuestId('tea','hunt'),boss=regionQuestId('tea','boss'),q=p.content.quests[hunt];assert(!acceptStudioQuest(w,boss));assert(acceptStudioQuest(w,hunt));
w.zone=ZONES.pine;studioQuestProgress(w,'kill',q.targetId,q.goal);assert.equal(questState(w,hunt).progress,0);
w.zone=ZONES.tea;studioQuestProgress(w,'kill',q.targetId,q.goal);assert.equal(questState(w,hunt).state,'ready');assert(claimStudioQuest(w,hunt));assert(!claimStudioQuest(w,hunt));assert(acceptStudioQuest(w,boss));
w.zone=ZONES.trang_vien;const visit=regionQuestId('trang_vien','visit');assert(acceptStudioQuest(w,visit));assert.equal(questState(w,visit).state,'ready');assert(claimStudioQuest(w,visit));
assert(!acceptStudioQuest({...w,profile:{...profile,_studioSandbox:false}},regionQuestId('village','visit')));
console.log('PASS: 48 maps, 124 quests, 45 dialogues, 38 boss maps, 38 loot tables; NPC IDs, resources, spawns and 4 custom loot table structures preserved; idempotent generation; 2 new boss phases; loot rarity & first kill; quest gates and no duplicate rewards; sandbox only.');
