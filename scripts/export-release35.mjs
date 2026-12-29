import fs from 'node:fs';
import {validateProject} from '../src/studioWorldModel.js';
import {validateRuntimeTerrain} from '../src/studioTerrainValidation.js';
const s=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8'));
if(s.revision!==35)throw Error('Chọn lại revision cần phát hành.');
const p=s.draft;
const errors=[...validateProject(p).errors,...validateRuntimeTerrain(p,{server:true})];if(errors.length)throw Error(errors.join('\n'));
const missing=new Set();function check(o){if(typeof o==='string'&&o.startsWith('assets/')&&!fs.existsSync(o))missing.add(o);else if(o&&typeof o==='object')Object.values(o).forEach(check);}
check(p);if(missing.size)throw Error([...missing].join('\n'));
fs.writeFileSync('src/release35Data.js','// Generated from validated Studio revision 35. No account or save data.\nexport const RELEASE35='+JSON.stringify(p)+';\n');
console.log('Exported revision',s.revision);
