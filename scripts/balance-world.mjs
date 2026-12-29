import fs from 'node:fs';
import assert from 'node:assert/strict';
import {proposeWorldBalance,auditWorldBalance} from '../src/studioBalanceModel.js';
import {validateRuntimeTerrain} from '../src/studioTerrainValidation.js';
const p=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')).draft;
const preset=process.argv.find(a=>a.startsWith('--preset='))?.slice(9)||'standard';
const q=proposeWorldBalance(p,preset);
const a=auditWorldBalance(p),b=auditWorldBalance(q);
assert.deepEqual(b.validation.errors,[]);assert.deepEqual(validateRuntimeTerrain(q,{server:true}),[]);assert.equal(b.huntMaps,38);assert.equal(b.passingMaps,38);assert.equal(b.monsters,214);
console.log(JSON.stringify({before:a.passingMaps,after:b.passingMaps,huntMaps:b.huntMaps,monsters:b.monsters,checks:b.checks,lootRolls:b.lootRolls,warnings:b.validation.warnings},null,2));
if(process.argv.includes('--save')){
 const base='http://127.0.0.1:5280/api/studio/';
 const state=await (await fetch(base+'state')).json();
 assert.deepEqual(state.draft,p,'Bản nháp đã bị thay đổi, hãy tải lại.');
 const res=await fetch(base+'draft',{method:'POST',headers:{'Content-Type':'application/json','x-mklv-studio':'1'},body:JSON.stringify({project:q,revision:state.revision})});
 if(!res.ok)throw Error(await res.text());
 const s=await res.json();console.log('Saved revision',s.revision,'release',s.releaseRevision);
}
