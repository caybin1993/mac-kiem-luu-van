import assert from 'node:assert/strict';
import { WEAPONS, ZONES } from '../src/data.js';
import { createDefaultProfile, computeStats, normalizeLoadedProfile } from '../src/state.js';
import { MANUALS, LINEAGES, ensureInheritance, recordManualBoss, recordLineageClear, combineManual, learnManual, upgradeManual, changeManualBranch, evolvedSkill, unlockLineage, equipLineage, lineageBonus } from '../src/inheritance.js';
import { inheritanceMarkup } from '../src/inheritanceUI.js';

const p=createDefaultProfile(),baseline=computeStats(p).cp;delete p.inheritance;
assert.equal(computeStats(p).cp,baseline);const saved=normalizeLoadedProfile(JSON.parse(JSON.stringify(p)));assert(saved?.inheritance);assert.equal(computeStats(saved).cp,baseline);
assert.equal(Object.keys(MANUALS).length,13);assert.equal(LINEAGES.length,6);
const t=Date.now(),boss={boss:true};
assert.equal(recordManualBoss(p,ZONES.village,boss,t),0);assert.equal(recordManualBoss(p,{id:'testInstance',instance:true},boss,t),0);
assert.equal(recordManualBoss(p,ZONES.pine,{boss:false},t),0);
for(let i=0;i<6;i++)assert.equal(recordManualBoss(p,{id:'boss'+i},boss,t),i<5?2:0);
assert.equal(recordManualBoss(p,{id:'boss0'},boss,t),0);assert.equal(p.inheritance.fragments.sword,10);
assert.equal(recordLineageClear(p,'dungeon',t),1);assert.equal(recordLineageClear(p,'dungeon',t),0);assert.equal(recordLineageClear(p,'worldboss',t),1);
assert(combineManual(p,'sword').ok);assert(!combineManual(p,'sword').ok);assert(!learnManual(p,'sword','slayer').ok);
p.realmIdx=8;assert(learnManual(p,'sword','slayer').ok);assert(!learnManual(p,'sword','wave').ok);
const base=WEAPONS.sword.skills[6],s=ensureInheritance(p);assert.equal(evolvedSkill(p,base).primaryBonus,.05);assert.equal(base.primaryBonus,undefined);assert.equal(evolvedSkill(p,WEAPONS.sword.skills[0]),WEAPONS.sword.skills[0]);
s.fragments.sword=40;p.nguyenBao=20000;
for(let i=2;i<=5;i++)assert(upgradeManual(p,'sword').ok);assert(!upgradeManual(p,'sword').ok);assert.equal(s.learned[base.id].level,5);assert.equal(s.fragments.sword,12);assert.equal(p.nguyenBao,6000);
assert(changeManualBranch(p,'sword','wave').ok);assert.equal(evolvedSkill(p,base).radius,Math.round(base.radius*1.3));assert.equal(s.learned[base.id].level,5);
assert(changeManualBranch(p,'sword','frost').ok);assert.equal(evolvedSkill(p,base).slow,base.slow+2.5);assert.equal(p.nguyenBao,2000);
assert(!unlockLineage(p,'swordImmortal').ok);s.seals=50;assert(unlockLineage(p,'swordImmortal').ok);assert(!unlockLineage(p,'swordImmortal').ok);assert(!unlockLineage(p,'dragonGod').ok);
const before=computeStats(p);assert(equipLineage(p,'swordImmortal').ok);const after=computeStats(p);assert.equal(after.atk,Math.round(before.atk*1.03));assert(after.cp>before.cp);
assert(unlockLineage(p,'thunderEmperor').ok);assert(equipLineage(p,'thunderEmperor').ok);assert.equal(lineageBonus(p).atk,undefined);assert.equal(lineageBonus(p).crit,2);assert(equipLineage(p,null).ok);assert.equal(computeStats(p).cp,before.cp);
const normalized=normalizeLoadedProfile(JSON.parse(JSON.stringify(p)));assert.equal(normalized.inheritance.learned[base.id].branch,'frost');assert.equal(normalized.inheritance.learned[base.id].level,5);
assert.equal(recordManualBoss(p,{id:'boss0'},boss,t+86400000),2);assert.equal(recordLineageClear(p,'dungeon',t+86400000),1);
assert(inheritanceMarkup(p,{weapon:'sword'}).includes('Phong Hồn'));assert(inheritanceMarkup(p,{tab:'lineages'}).includes('Thái Cổ Long Thần'));
for(const [id,w] of Object.entries(WEAPONS)){
  const q=createDefaultProfile({weapon:id});q.realmIdx=8;const x=ensureInheritance(q);x.fragments[id]=10;assert(combineManual(q,id).ok);assert(learnManual(q,id,'wave').ok);const basic=w.skills[6],effective=evolvedSkill(q,basic,id);assert(effective.radius>basic.radius);assert.equal(effective.id,basic.id);assert.equal(effective.mp,basic.mp);assert.equal(effective.cd,basic.cd);if(basic.form==='chain')assert(effective.maxTargets>basic.maxTargets);
}
console.log('PASS: old save/CP, 13 manuals, reward caps, learning gates, costs, three branches, six lineages and UI markup');
