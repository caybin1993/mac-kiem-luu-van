import assert from 'node:assert/strict';
import fs from 'node:fs';
import {WEAPONS} from '../src/data.js';
import {createDefaultProfile,computeStats} from '../src/state.js';
import {defaultElementRules,rootType} from '../src/elementSystem.js';
import {defaultWeaponBalance,validateWeaponBalance,balanceFor,basicFactor,balancedSkill,skillDamageFactor,pvpRules,duelAffinity,hitDamage} from '../src/weaponBalance.js';
import {makeBalanceFighter,runBalanceSuite,simulateDuel,inspectBalanceSkills} from '../src/weaponBalanceLab.js';
import {validateProject} from '../src/studioWorldModel.js';
const original=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')).draft;
const cfg=defaultWeaponBalance(),project={...original,weaponBalance:cfg,skillProgression:undefined};
assert.equal(Object.keys(cfg.weapons).length,13);assert.equal(Object.keys(cfg.skills).length,130);
assert.deepEqual(validateWeaponBalance(undefined),[]);assert.deepEqual(validateWeaponBalance(cfg),[]);
assert.deepEqual(validateProject(project).errors,[]);
assert(validateWeaponBalance({...cfg,skills:{}}).length);
assert(validateWeaponBalance({...cfg,pvp:{...cfg.pvp,maxHit:2}}).length);
const p=createDefaultProfile({name:'Balance test',weapon:'sword'}),before=JSON.stringify(computeStats(p));
Object.defineProperty(p,'_weaponBalance',{value:cfg});
assert.equal(balanceFor(p),null);assert.equal(basicFactor(p,'sword'),1);
Object.defineProperty(p,'_studioSandbox',{value:true});
const beforeStats=JSON.parse(before),afterStats=computeStats(p);
delete beforeStats.cp;const afterNoCp={...afterStats};delete afterNoCp.cp;
assert.deepEqual(afterNoCp,beforeStats);
assert(afterStats.cp>=JSON.parse(before).cp);
assert(!JSON.stringify(p).includes('_weaponBalance'));
for(const [id,w] of Object.entries(WEAPONS)){
 assert.equal(basicFactor(p,id),cfg.weapons[id].basic);
 for(const s of w.skills){const sk=balancedSkill(p,s),row=cfg.skills[s.id];assert.equal(sk.cd,Math.max(.15,s.cd*row.cd));assert.equal(sk.mp,Math.round(s.mp*row.mp));assert.equal(skillDamageFactor(p,s.id),row.power);assert.equal(skillDamageFactor(p,s.id,true),row.power*cfg.pvp.skill);}
}
const rules=defaultElementRules(),v=pvpRules(p,true);
assert.equal(duelAffinity('kim',['moc'],rules,v),1.05);
assert.equal(duelAffinity('kim',['hoa'],rules,v),.97);
assert.equal(duelAffinity('kim',['moc','hoa'],rules,v),1.01);
assert.equal(hitDamage(1e9,{},{maxHp:10000},{pvp:v}),1400);
assert.equal(rootType(makeBalanceFighter(project,'sword',0,1,'dual').p),'single');
assert.equal(rootType(makeBalanceFighter(project,'sword',8,12,'dual').p),'dual');
assert.equal(rootType(makeBalanceFighter(project,'sword',8,12,'variant').p),'variant');
for(const realm of [0,5,8,14])assert.equal(inspectBalanceSkills(project,{realm,mastery:12}).length,130);
for(const rootKind of ['single','dual','variant']){
 const options={realm:8,mastery:12,seconds:30,rootKind},r=runBalanceSuite(project,options);
 assert.equal(r.pve.length*4,52);assert.equal(r.duels.length,182);assert.equal(r.ranking.length,13);
 assert.equal(r.skills.length,130);
 for(const row of r.ranking)assert.equal(row.wins+row.losses+row.draws,24);
 for(const row of r.duels.filter(d=>d.a===d.b))assert.equal(row.winner,'draw');
 assert.deepEqual(simulateDuel(project,'sword','bow',options),simulateDuel(project,'sword','bow',options));
 console.log('PASS',rootKind, '52 PvE, 182 PvP, 130 skills,',r.warnings.length,'balance warnings');
}
console.log('PASS: legacy stats, sandbox-only coefficients, root gates, cap, validation and deterministic simulation');
