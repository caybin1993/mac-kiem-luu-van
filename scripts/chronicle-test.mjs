import assert from 'node:assert/strict';
import { ZONES } from '../src/data.js';
import { createDefaultProfile, normalizeLoadedProfile, computeStats } from '../src/state.js';
import { CHRONICLE_CATALOG, WEEKLY_TASKS, ACHIEVEMENTS, chroniclePeriods, ensureChronicle, normalizeChronicle, recordChronicleKill, recordChronicleActivity, claimChronicle, equipChronicleTitle, getChronicleTitle, codexGoals, codexReward, bountyGoal, bountyReward } from '../src/chronicle.js';

const at=Date.parse('2026-12-27T16:59:00Z'); // Sunday 23:59 in Vietnam
const next=at+120000;
assert.deepEqual(chroniclePeriods(at),{day:'2026-12-27',week:'2026-12-21'});
assert.deepEqual(chroniclePeriods(next),{day:'2026-12-28',week:'2026-12-28'});
assert.equal(CHRONICLE_CATALOG.length,Object.values(ZONES).filter(z=>!z.safe&&!z.isSafeZone&&!z.instance).reduce((n,z)=>n+z.spawns.length,0)); assert(CHRONICLE_CATALOG.length>=112);
assert.equal(new Set(CHRONICLE_CATALOG.map(e=>e.id)).size,CHRONICLE_CATALOG.length);
assert(CHRONICLE_CATALOG.every(e=>!ZONES[e.zoneId].safe&&!ZONES[e.zoneId].instance));
const p=createDefaultProfile({name:'Chronicle tester'});
delete p.chronicle;p.kills=500;p.realmIdx=2;p.beastKills={wolf:60};p.jade=1234;
const old=JSON.parse(JSON.stringify(p)),oldCp=computeStats(p).cp;
assert(normalizeLoadedProfile(p));assert.deepEqual(p.beastKills,old.beastKills);assert.equal(p.jade,old.jade);assert.equal(p.kills,old.kills);assert.equal(p.realmIdx,old.realmIdx);assert.equal(computeStats(p).cp,oldCp);assert.deepEqual(p.chronicle.codex,{});
const c=ensureChronicle(p,at,oldCp);
assert.equal(c.daily.entries.length,3);assert(c.daily.entries.every(r=>r.id.startsWith('pine|')));
const ids=c.daily.entries.map(r=>r.id);
p.unlockedMaps.push('originPrismCourt');assert.deepEqual(ensureChronicle(p,at,oldCp).daily.entries.map(r=>r.id),ids);
const sp=ZONES.pine.spawns[0],enemy={...sp,boss:false};const entry=CHRONICLE_CATALOG.find(e=>e.catalogId===sp.catalogId);
assert.equal(recordChronicleKill(p,ZONES.village,enemy,at),null);
assert.equal(recordChronicleKill(p,ZONES.swordTomb,enemy,at),null);
assert.equal(recordChronicleKill(p,ZONES.pine,{...enemy,catalogId:'bad'},at),null);
assert.equal(recordChronicleKill(p,ZONES.pine,{...enemy,boss:true},at),null);
assert.equal(recordChronicleKill(p,ZONES.pine,enemy,at).first,true);
assert.equal(recordChronicleKill(p,ZONES.pine,enemy,at).first,false);
const before=p.jade;assert(claimChronicle(p,'codex',entry.id,at).ok);assert.equal(p.jade,before+codexReward(entry,0).jade);assert(!claimChronicle(p,'codex',entry.id,at).ok);
for(let i=2;i<30;i++)recordChronicleKill(p,ZONES.pine,enemy,at);
assert(claimChronicle(p,'codex',entry.id,at).ok);assert(claimChronicle(p,'codex',entry.id,at).ok);assert(!claimChronicle(p,'codex',entry.id,at).ok);assert.equal(c.codex[entry.id].claimed,codexGoals(entry).length);
for(const t of c.daily.entries) {
  const target=CHRONICLE_CATALOG.find(e=>e.id===t.id),spawn=ZONES[target.zoneId].spawns.find(s=>s.catalogId===target.catalogId);
  for(let i=0;i<bountyGoal(target);i++)recordChronicleKill(p,ZONES[target.zoneId],spawn,at);
  const jade=p.jade;assert(claimChronicle(p,'daily',t.id,at).ok);assert.equal(p.jade,jade+bountyReward(target).jade);assert(!claimChronicle(p,'daily',t.id,at).ok);
}
for(const t of WEEKLY_TASKS){recordChronicleActivity(p,t.id,t.goal+100,at);assert.equal(c.weekly.progress[t.id],t.goal);assert(claimChronicle(p,'weekly',t.id,at).ok);assert(!claimChronicle(p,'weekly',t.id,at).ok);}
assert.equal(recordChronicleActivity(p,'bad',99,at),false);
assert(claimChronicle(p,'achievement','slayer',at).ok);assert(!claimChronicle(p,'achievement','slayer',at).ok);assert(equipChronicleTitle(p,'slayer'));assert.equal(getChronicleTitle(p),ACHIEVEMENTS.find(t=>t.id==='slayer').title);assert(!equipChronicleTitle(p,'wings'));assert.equal(computeStats(p).cp,oldCp);
const loaded=normalizeLoadedProfile(JSON.parse(JSON.stringify(p)));
assert.equal(loaded.chronicle.codex[entry.id].claimed,3);assert.equal(loaded.chronicle.daily.entries.filter(t=>t.claimed).length,3);assert.equal(loaded.chronicle.weekly.claimed.length,WEEKLY_TASKS.length);assert.equal(getChronicleTitle(loaded),getChronicleTitle(p));
const rolled=ensureChronicle(loaded,next,oldCp);assert.equal(rolled.weekly.claimed.length,0);assert.equal(rolled.daily.entries.filter(r=>r.claimed).length,0);assert(rolled.daily.entries.every(t=>t.id.startsWith('pine|')));assert.equal(rolled.weekly.progress.kills,0);assert.equal(rolled.codex[entry.id].claimed,3);assert.equal(getChronicleTitle(loaded),getChronicleTitle(p));
assert.equal(ensureChronicle(loaded,at,oldCp).daily.day,'2026-12-28');assert.equal(loaded.chronicle.weekly.key,'2026-12-28');
// Invalid loaded record cannot grant arbitrary rewards or unearned titles.
loaded.chronicle.codex[entry.id]={kills:1,claimed:99};loaded.chronicle.title='invalid';loaded.chronicle.achievements.push('invalid','slayer');normalizeChronicle(loaded);
assert.equal(loaded.chronicle.codex[entry.id].claimed,1);assert.equal(getChronicleTitle(loaded),'');assert.deepEqual(loaded.chronicle.achievements,['slayer']);
console.log('PASS: complete stable entries, old saves & CP, distinct targets, three milestones, daily/weekly Vietnam rollover, capped progress, no double claims, achievement titles, reload & invalid records');
