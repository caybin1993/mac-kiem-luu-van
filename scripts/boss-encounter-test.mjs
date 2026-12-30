import assert from 'node:assert/strict';
import {BOSS_ENCOUNTERS as specs,ENCOUNTER_LIMITS as limits,ensureEncounter,encounterDamage,advanceEncounter,encounterAddDefeated,clearEncounterAdds,encounterCast,encounterReport,enableEncounterParty,encounterPartyOrder,encounterTaunt,resolveEncounterPartyHit,tickEncounterParty} from '../src/bossEncounter.js';
import {threatHits} from '../src/spiritCombat.js';
const fixture=(p)=>{const boss={id:17,name:p.name,boss:true,hp:1000,maxHp:1000,atk:100,lv:6,x:600,y:600,phase:1};const w={trial:{mode:['normal','elite','nightmare'].includes(p.id)?'dungeon':p.id,difficulty:p.id},profile:{},time:0,zone:{w:1500,h:1600},player:{x:600,y:760,hp:1000},enemies:[boss]};w.damageEnemy=(e,n,st,skill,source)=>{e.hp-=encounterDamage(w,e,n,{isSkill:skill,source});advanceEncounter(w,e);if(e.hp<=0){e.dead=true;encounterAddDefeated(w,e);clearEncounterAdds(w,e);}};return {w,boss,s:ensureEncounter(w,boss)};};
let configurations=0;
for(const p of Object.values(specs)){
 const {w,boss,s}=fixture(p);
 assert.equal(s.phase,1);w.damageEnemy(boss,999999,{},true);assert.equal(boss.hp,700);assert.equal(s.phase,2);assert.equal(s.guard,100);assert.equal(s.liveAdds,p.adds);
 assert(w.enemies.slice(1).every(e=>e.encounterAdd===boss.id&&!e.boss&&e.xp===0&&e.jade===0&&e.respawn===Infinity));
 w.damageEnemy(boss,999999,{},false);assert.equal(boss.hp,351);assert(s.guard>0&&s.phase===2);
 for(const e of w.enemies.slice(1)){e.dead=true;assert(encounterAddDefeated(w,e));}
 assert.equal(s.guard,0);assert.equal(s.breaks,1);assert.equal(s.brokenUntil,6);assert.equal(s.liveAdds,0);
 w.damageEnemy(boss,999999,{},true);assert.equal(boss.hp,350);assert.equal(s.phase,3);assert.equal(boss.phase,2);
 const cast=encounterCast(w,boss,{x:680,y:600},{total:1,left:1,power:1});assert(cast.encounter);assert(cast.zones.length<=limits.areas&&cast.total>=1.4);assert(threatHits(cast,cast.zones[0].x,cast.zones[0].y));assert(!threatHits(cast,1400,1500));assert.equal(cast.power,1.5);
 if(p.reinforce){w.damageEnemy(boss,999999,{},true);assert(boss.hp>0&&s.guard>0);}
 for(let i=0;i<20&&!boss.dead;i++)w.damageEnemy(boss,999999,{},true);
 assert(boss.dead);assert(w.enemies.slice(1).every(a=>a.dead&&a.respawn===Infinity));
 configurations++;
}
const {w,boss,s}=fixture(specs.normal),st={maxHp:1000,atk:100};
assert(!enableEncounterParty(w,st));w.profile._studioSandbox=true;assert(enableEncounterParty(w,st));const team=w.trial.encounterParty;assert.equal(team.members.length,3);
assert(encounterPartyOrder(w,'guard'));assert(!encounterPartyOrder(w,'invalid'));const tank=team.members[0];assert.equal(encounterTaunt(w,boss,w.player),tank);
tank.x=600;tank.y=600;team.members[1].x=1200;team.members[1].y=1300;
const old=tank.hp,far=team.members[1].hp;resolveEncounterPartyHit(w,boss,{x:600,y:600,radius:45,power:1});assert(tank.hp<old);assert.equal(team.members[1].hp,far);
// Healing, actual ally damage, and order changes.
w.player.hp=400;team.members[2].x=w.player.x;team.members[2].y=w.player.y;team.members.forEach(m=>m.cd=0);const before=boss.hp;tickEncounterParty(w,st,.05);assert(w.player.hp>400);assert.equal(team.heals,1);assert(boss.hp<before);
assert(encounterPartyOrder(w,'retreat'));const hold=boss.hp;for(let i=0;i<10;i++)tickEncounterParty(w,st,.05);assert.equal(boss.hp,hold);
w.trial=null;assert.equal(encounterReport(w),null);assert(!encounterPartyOrder(w,'focus'));
console.log('PASS: '+configurations+' encounter profiles, phase gates, armor, break, adds, signature cast safety, no add rewards, 3 sandbox allies: taunt, heal, damage, retreat.');
