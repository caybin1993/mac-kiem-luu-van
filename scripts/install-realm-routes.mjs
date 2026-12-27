import {addRealmRoutes} from '../src/studioRealmRoutes.js';
import {validateProject} from '../src/studioWorldModel.js';
import {validateRuntimeTerrain} from '../src/studioTerrainValidation.js';
const base='http://127.0.0.1:5280/api/studio/';
const r=await fetch(base+'state');if(!r.ok)throw Error('Không kết nối Studio');
const state=await r.json(),project=addRealmRoutes(state.draft);
const v=validateProject(project);v.errors.push(...validateRuntimeTerrain(project,{server:true}));
if(v.errors.length)throw Error(v.errors.join('\n'));
console.log(v);
if(process.argv.includes('--apply')){
 const response=await fetch(base+'draft',{method:'POST',headers:{'Content-Type':'application/json','X-MKLV-Studio':'1'},body:JSON.stringify({revision:state.revision,project})});
 const saved=await response.json();if(!response.ok)throw Error(saved.error||'Lưu thất bại.');
 console.log('Đã lưu hai tuyến Thiên Môn:',saved.revision);
}
