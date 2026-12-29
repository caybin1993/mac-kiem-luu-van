import fs from 'node:fs';
import assert from 'node:assert/strict';
import {auditFarmMatrix,estimateFarm} from '../src/farmBalanceAudit.js';
const p=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')).draft;
const report=auditFarmMatrix(p);
assert.equal(report.maps,48);assert.equal(report.hunts,38);assert.equal(report.protected,10);
assert.equal(report.checks,494);assert.equal(report.routes.length,195);assert(report.routes.every(r=>r.valid));assert.deepEqual(report.issues,[]);
for(const wid of report.weapons.map(w=>w.wid))for(const min of [1,5,30]){const r=estimateFarm(p,'pine',wid,min);assert(r.kills>=0&&r.minHp>=40&&r.elapsed<=min*60);}
console.log('PASS: 494 world/weapon matrix, 195 realm/weapon suggestions, 39 farm model estimates; zero audit warnings.');
