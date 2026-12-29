import fs from 'node:fs';
import assert from 'node:assert/strict';
import {REALMS,WEAPONS} from '../src/data.js';
import {createDefaultProfile,computeStats} from '../src/state.js';
import {attachPowerCurve,softPower,validatePowerCurve} from '../src/powerCurve.js';
import {auditPowerCurve,proposeWorldBalance} from '../src/studioBalanceModel.js';
import {validateProject,getMap,allMapIds,LOCKED_MAPS} from '../src/studioWorldModel.js';
import {createLocalRunSession} from '../src/studioLocalRun.js';
const st=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')),p=st.draft,prior=st.history.find(h=>h.revision===34).project;
assert(validatePowerCurve(p.powerCurve));assert(!st.released.powerCurve);assert.deepEqual(p.realmProgression,prior.realmProgression);
assert.deepEqual(p.equipment,prior.equipment);assert.deepEqual(p.skillProgression,prior.skillProgression);assert.deepEqual(p.combat,prior.combat);assert.deepEqual(p.content,prior.content);
for(const id of allMapIds(p)){const a=getMap(prior,id),b=getMap(p,id);if(LOCKED_MAPS.has(id)||b.isSafeZone||!b.balance)assert.deepEqual(b,a);else{for(const k of ['portals','colliders','spawnRules','loot','resources','background'])assert.deepEqual(a[k],b[k]);for(const mid of Object.keys(b.balance.monsters)){assert.equal(b.balance.monsters[mid].xp,a.balance.monsters[mid].xp);assert.equal(b.balance.monsters[mid].jade,a.balance.monsters[mid].jade);}}}
assert.deepEqual(proposeWorldBalance(p,'steady'),p);
const invalid=structuredClone(p);invalid.powerCurve.hpKnee=-1;assert(validateProject(invalid).errors.length);
for(const w of Object.keys(WEAPONS)){const rows=auditPowerCurve(p,w);assert.equal(rows.length,15);assert(rows.every((r,i)=>!i||r.after>rows[i-1].after),w+' CP');assert(rows.at(-1).after<rows.at(-1).before*.15);console.log(w,rows[0].after,rows.at(-1).after);}
const config={source:'draft',revision:st.revision,map:'village',realm:14,weapon:'sword',mastery:1,display:'wide',character:''};
const player=createLocalRunSession(st,config).profile,old=createDefaultProfile({weapon:'sword'});old.realmIdx=14;
const before=computeStats(old);attachPowerCurve(old,p.powerCurve);assert.deepEqual(computeStats(old),before);assert(!JSON.stringify(player).includes('_powerCurve'));
const baseline=computeStats(player);player.temper.swordBone+=1;assert(computeStats(player).atk>=baseline.atk);player.temper.swordBone+=1000;const high=computeStats(player);assert(high.atk>baseline.atk&&high.atk-baseline.atk<9000);
assert(softPower(10000,70,450)<10000);assert(softPower(10001,70,450)>softPower(10000,70,450));assert.equal(softPower(70,70,450),70);
console.log('PASS: 13 monotonic CP curves, legacy safety, gear/skills/XP/loot/protected maps, draft runtime and soft cap.');
