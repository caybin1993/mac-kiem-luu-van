import fs from 'node:fs';import assert from 'node:assert/strict';import {auditProgression} from '../src/progressionAudit.js';import {WEAPONS} from '../src/data.js';
const p=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')).draft;
const rows=Object.keys(WEAPONS).map(w=>({wid:w,...auditProgression(p,w)}));
for(const r of rows){assert.equal(r.rows.length,15);assert.equal(r.mapCount,48);assert.equal(r.skillCount,156);assert(r.valid);assert(r.farmMinutes>0);assert(r.skillRows.every(s=>s.masteryHits===1650));}
const r=rows[0];console.log(JSON.stringify({xpToMax:r.xpToMax,xpAtMax:r.xpAtMax,killsToMax:r.killsToMax,tribulationSeconds:r.tribulationSeconds,quests:r.quests,skills:r.skillCount,masteryHits:r.masteryHits,forgeCost:r.forgeCost,forgeMaterials:r.forgeMaterials,enhanceMinCost:r.enhanceMinCost,schools:rows.map(x=>({wid:x.wid,minutes:x.farmMinutes,boss:x.skillRows.find(s=>s.wid===x.wid).boss})),stages:r.rows},null,2));
