// Local-only installation into the current Studio draft. No release or cloud write.
import {addVanduRegion,REGION_MAP_IDS} from '../src/studioRegionPack.js';
import {validateProject} from '../src/studioWorldModel.js';
import {validateRuntimeTerrain} from '../src/studioTerrainValidation.js';
const base='http://127.0.0.1:5280/api/studio/';
const read=async path=>{const r=await fetch(base+path);if(!r.ok)throw Error('Studio API: HTTP '+r.status);return r.json();};
const state=await read('state'),assets=await read('assets');
const project=addVanduRegion(state.draft);
const check=validateProject(project,new Set(assets.assets.map(a=>a.id)));
check.errors.push(...validateRuntimeTerrain(project,{server:true}));
if(check.errors.length)throw Error(check.errors.join('\n'));
console.log('Kiểm tra 4 bản đồ mới:',check);
if(!process.argv.includes('--apply')){
 console.log('Chỉ kiểm tra. Dùng --apply để lưu vào bản nháp; không xuất bản.');
}else{
 const response=await fetch(base+'draft',{method:'POST',headers:{'Content-Type':'application/json','X-MKLV-Studio':'1'},body:JSON.stringify({revision:state.revision,project})});
 const result=await response.json();
 if(!response.ok)throw Error(result.error||JSON.stringify(result));
 const saved=await read('state');
 if(saved.revision!==result.revision||saved.releaseRevision!==state.releaseRevision||REGION_MAP_IDS.some(id=>!saved.draft.maps[id]))throw Error('Không xác nhận được bản nháp mới.');
 console.log('Đã lưu Vân Du Tứ Cảnh: revision',saved.revision,'· released',saved.releaseRevision);
}
