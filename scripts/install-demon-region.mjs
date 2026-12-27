import {addDemonRegion,DEMON_MAP_IDS} from '../src/studioDemonRegion.js';
import {validateProject} from '../src/studioWorldModel.js';
import {validateRuntimeTerrain} from '../src/studioTerrainValidation.js';
const base='http://127.0.0.1:5280/api/studio/';
const read=async path=>{const r=await fetch(base+path);if(!r.ok)throw Error('Studio API: HTTP '+r.status);return r.json();};
const state=await read('state'),assets=await read('assets');
const project=addDemonRegion(state.draft);
const check=validateProject(project,new Set(assets.assets.map(a=>a.id)));
check.errors.push(...validateRuntimeTerrain(project,{server:true}));
if(check.errors.length)throw Error(check.errors.join('\n'));
console.log('Kiểm tra Ma Giới:',check);
if(process.argv.includes('--apply')){
 const r=await fetch(base+'draft',{method:'POST',headers:{'Content-Type':'application/json','X-MKLV-Studio':'1'},body:JSON.stringify({revision:state.revision,project})});
 const result=await r.json();if(!r.ok)throw Error(result.error||JSON.stringify(result));
 const saved=await read('state');
 if(saved.revision!==result.revision||saved.releaseRevision!==state.releaseRevision||DEMON_MAP_IDS.some(id=>!saved.draft.maps[id]))throw Error('Chưa xác nhận được bản nháp mới.');
 console.log('Đã lưu Ma Giới:',saved.revision,'· released',saved.releaseRevision);
}else console.log('Chỉ kiểm tra, không ghi. Dùng --apply để lưu bản nháp.');
