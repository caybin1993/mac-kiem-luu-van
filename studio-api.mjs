import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {MAX_BACKUP,makeBackupZip,readBackupZip} from './studio-backup.mjs';
import {validContentShape} from './src/studioContentModel.js';
import {validCombatShape} from './src/studioCombatModel.js';
import {emptyProject,validateProject} from './src/studioWorldModel.js';
import {validateRuntimeTerrain} from './src/studioTerrainValidation.js';
const MAX_JSON=5*1024*1024,MAX_IMAGE=8*1024*1024;
const fail=(status,message)=>Object.assign(Error(message),{status});
const json=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body));};
async function readBuffer(req,limit){const chunks=[];let n=0;for await(const chunk of req){n+=chunk.length;if(n>limit)throw fail(413,'Dữ liệu quá lớn.');chunks.push(chunk);}return Buffer.concat(chunks);}
async function readJson(req,limit=MAX_JSON){const data=await readBuffer(req,limit);try{return JSON.parse(data.toString('utf8'));}catch{throw fail(400,'JSON không hợp lệ.');}}
function imageType(buf){
 if(buf.length>=33&&buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&buf.toString('ascii',12,16)==='IHDR'){
  const w=buf.readUInt32BE(16),h=buf.readUInt32BE(20);if(w>0&&h>0&&w<=8192&&h<=8192&&w*h<=24000000)return 'png';
 }
 if(buf.length>=30&&buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP'&&buf.readUInt32LE(4)+8===buf.length){
  const type=buf.toString('ascii',12,16);let w=0,h=0;
  if(type==='VP8X'){w=buf.readUIntLE(24,3)+1;h=buf.readUIntLE(27,3)+1;}
  if(type==='VP8L'&&buf[20]===47){const bits=buf.readUInt32LE(21);w=(bits&16383)+1;h=((bits>>>14)&16383)+1;}
  if(type==='VP8 '&&buf[23]===157&&buf[24]===1&&buf[25]===42){w=buf.readUInt16LE(26)&16383;h=buf.readUInt16LE(28)&16383;}
  if(w>0&&h>0&&w<=8192&&h<=8192&&w*h<=24000000)return 'webp';
 }
 throw fail(400,'Chỉ nhận PNG/WebP hợp lệ, tối đa 8 MB và 24 triệu pixel.');
}
export function makeStudioApi(root){
 const base=path.join(root,'.studio-data'),file=path.join(base,'world.json'),assetFile=path.join(base,'assets.json'),tagsFile=path.join(base,'asset-tags.json');
 async function readAssetNames(){try{return JSON.parse(await fs.readFile(assetFile,'utf8'));}catch(e){if(e.code==='ENOENT')return {};throw e;}}
 async function readAssetTags(){try{return JSON.parse(await fs.readFile(tagsFile,'utf8'));}catch(e){if(e.code==='ENOENT')return {};throw e;}}
 async function writeMetadata(file,data){await fs.mkdir(base,{recursive:true});const tmp=path.join(base,randomUUID()+'.tmp');await fs.writeFile(tmp,JSON.stringify(data));await fs.rename(tmp,file);}
 const safeName=(v)=>typeof v==='string'?v.replace(/[\\/\x00-\x1f]/g,'').trim().slice(0,100):'';
 const safeTags=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string').map(x=>x.trim().slice(0,32)).filter(Boolean))].slice(0,12):[];
 let tail=Promise.resolve();
 const serial=fn=>{const op=tail.then(fn,fn);tail=op.catch(()=>{});return op;};
 async function readState(){try{return JSON.parse(await fs.readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;return {draft:emptyProject(),released:emptyProject(),revision:0,releaseRevision:0,history:[]};}}
 async function writeState(state){await fs.mkdir(base,{recursive:true});const tmp=path.join(base,randomUUID()+'.tmp');await fs.writeFile(tmp,JSON.stringify(state));await fs.rename(tmp,file);}
 async function listAssets(){
  const result=[],names=await readAssetNames(),tags=await readAssetTags();async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){
    if(e.isSymbolicLink())continue;const p=path.join(dir,e.name);
    if(e.isDirectory())await walk(p);else if(/\.(png|webp|jpe?g)$/i.test(e.name)){const id=path.relative(root,p).replaceAll('\\','/');if(!/^assets\/[A-Za-z0-9_./-]+$/i.test(id))continue;
      const type=id.startsWith('assets/props/')?'prop':id.startsWith('assets/studio/')?'import':id.startsWith('assets/maps/')||id.startsWith('assets/terrain/')||/^assets\/(map-|lang-the-ha-map|trang-vien-map|world-map)/.test(id)||/^assets\/frontier\/[^/]+\.png$/.test(id)?'map':id.startsWith('assets/monsters/')||id.includes('/beasts/')?'monster':'other';
      result.push({id,name:names[id]||e.name.replace(/\.[^.]+$/,''),type,tags:tags[id]||[],bytes:(await fs.stat(p)).size});
    }
  }}await walk(path.join(root,'assets'));return result.sort((a,b)=>a.id.localeCompare(b.id));
 }
 const publicState=s=>({...s,history:s.history.map(({project,...h})=>h)});
 const record=(s,kind,project)=>{s.history.unshift({id:randomUUID(),kind,at:new Date().toISOString(),revision:s.revision,project});s.history=s.history.slice(0,12);};
 return async(req,res,pathname)=>{
  if(!pathname.startsWith('/api/studio/'))return false;
  try{
   if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress))throw fail(403,'Studio chỉ chạy trên máy cục bộ.');
   const host=req.headers.host;if(!/^((127\.0\.0\.1)|(localhost)):\d+$/.test(host||''))throw fail(403,'Chỉ chấp nhận tên máy cục bộ.');
   const action=pathname.slice('/api/studio/'.length);
   if(req.method==='GET'){
    if(action==='assets'){json(res,200,{assets:await listAssets()});return true;}
    if(action==='farm-endurance'){const st=await readState(),reports={};for(const [key,name] of Object.entries({baseline:'farm-endurance-baseline.json',tuned:'farm-endurance.json',practical:'farm-endurance-practical.json'})){try{reports[key]=JSON.parse(await fs.readFile(path.join(base,name),'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;reports[key]=null;}}json(res,200,{revision:st.revision,...reports});return true;}
    if(action==='state'){json(res,200,publicState(await readState()));return true;}
    if(action==='audit'){const st=await readState(),a=new Set((await listAssets()).map(x=>x.id)),v=validateProject(st.draft,a);if(!v.errors.length)v.errors.push(...validateRuntimeTerrain(st.draft,{server:true}));json(res,200,{revision:st.revision,...v});return true;}
    if(action.startsWith('version/')){const st=await readState(),id=action.slice(8),v=st.history.find(h=>h.id===id);if(!v)throw fail(404,'Không tìm thấy bản lịch sử.');json(res,200,{id:v.id,revision:v.revision,kind:v.kind,at:v.at,project:v.project});return true;}
    if(action==='backup'){const bundle=await serial(async()=>{const state=await readState(),names=await readAssetNames(),tags=await readAssetTags(),images=(await listAssets()).filter(a=>/^assets\/studio\/[a-f0-9]{64}\.(png|webp)$/.test(a.id));let total=0;const entries=[];for(const a of images){total+=a.bytes;if(total>MAX_BACKUP-1024)throw fail(413,'Ảnh nhập vượt dung lượng sao lưu 128 MB.');const data=await fs.readFile(path.join(root,a.id));entries.push([a.id,data]);}const manifest={format:'mklv-studio-backup',version:1,createdAt:new Date().toISOString(),state,names,tags};return makeBackupZip([['backup.json',Buffer.from(JSON.stringify(manifest))],...entries]);});res.writeHead(200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="mac-kiem-studio-backup.zip"','Content-Length':bundle.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(bundle);return true;}
    throw fail(404,'Không tìm thấy API.');
   }
   if(req.method!=='POST'||req.headers['x-mklv-studio']!=='1'||req.headers['content-type']?.split(';')[0]!== (action==='import-backup'?'application/zip':'application/json'))throw fail(403,'Yêu cầu Studio không hợp lệ.');
   const origin=req.headers.origin;
   if(origin&&origin!=='http://'+host||!/^((127\.0\.0\.1)|(localhost)):\d+$/.test(host||''))throw fail(403,'Nguồn yêu cầu không hợp lệ.');
   if(action==='import-backup'){
    const data=await readBuffer(req,MAX_BACKUP);let entries,manifest;try{entries=readBackupZip(data);manifest=JSON.parse(entries.get('backup.json').toString('utf8'));}catch(e){throw fail(400,e.message||'ZIP không hợp lệ.');}
    if(manifest?.format!=='mklv-studio-backup'||manifest.version!==1||!manifest.state?.draft)throw fail(400,'Không đúng gói sao lưu Studio.');
    await serial(async()=>{const state=await readState();if(String(state.revision)!==req.headers['x-mklv-revision'])throw fail(409,'Bản nháp đã được cập nhật từ cửa sổ khác.');const project=manifest.state.draft,ids=new Set((await listAssets()).map(a=>a.id)),incoming=[];
      for(const [id,b] of entries){if(id==='backup.json')continue;const ext=imageType(b),hash=createHash('sha256').update(b).digest('hex');if(id!=='assets/studio/'+hash+'.'+ext)throw fail(400,'Ảnh trong gói không khớp SHA-256.');ids.add(id);incoming.push([id,b]);}
      const v=validateProject(project,ids);if(!v.errors.length)v.errors.push(...validateRuntimeTerrain(project,{server:true}));if(v.errors.length){json(res,422,v);return;}
      const names=await readAssetNames(),tags=await readAssetTags();await fs.mkdir(path.join(root,'assets','studio'),{recursive:true});
      // Preflight every existing hash before writing any new files. Never replace stock images.
      for(const [id,b] of incoming){try{const old=await fs.readFile(path.join(root,id));if(!old.equals(b))throw fail(409,'Tệp ảnh nhập hiện có không khớp hash: '+id);}catch(e){if(e.code!=='ENOENT')throw e;}}
      for(const [id,b] of incoming){try{await fs.writeFile(path.join(root,id),b,{flag:'wx'});}catch(e){if(e.code!=='EEXIST')throw e;}if(!names[id]){const n=safeName(manifest.names?.[id]);if(n)names[id]=n;}if(!tags[id])tags[id]=safeTags(manifest.tags?.[id]);}
      await writeMetadata(assetFile,names);await writeMetadata(tagsFile,tags);record(state,'before-import-backup',state.draft);state.draft=project;state.revision++;await writeState(state);json(res,200,publicState(state));});return true;
   }
   const body=await readJson(req,action==='upload'?12*1024*1024:MAX_JSON);
   if(action==='asset-meta'){
     const id=body.id,name=safeName(body.name);if(!name||!(await listAssets()).some(a=>a.id===id))throw fail(400,'Không tìm thấy ảnh hoặc tên hiển thị không hợp lệ.');await serial(async()=>{const names=await readAssetNames(),tags=await readAssetTags();names[id]=name;tags[id]=safeTags(body.tags);await writeMetadata(assetFile,names);await writeMetadata(tagsFile,tags);});json(res,200,{id,name,tags:safeTags(body.tags)});return true;
   }
   if(action==='upload'){
    if(typeof body?.data!=='string'||!/^([A-Za-z0-9+/]+={0,2})$/.test(body.data))throw fail(400,'Ảnh không hợp lệ.');
    const buf=Buffer.from(body.data,'base64');if(buf.length>MAX_IMAGE)throw fail(413,'Ảnh lớn hơn 8 MB.');const ext=imageType(buf);
    const hash=createHash('sha256').update(buf).digest('hex');const folder=path.join(root,'assets','studio');await fs.mkdir(folder,{recursive:true});
    const fileName=hash+'.'+ext;try{await fs.writeFile(path.join(folder,fileName),buf,{flag:'wx'});}catch(e){if(e.code!=='EEXIST')throw e;}
    const id='assets/studio/'+fileName;
    if(typeof body.name==='string'){const name=body.name.replace(/[\\/\x00-\x1f]/g,'').replace(/\.[^.]+$/,'').slice(0,100).trim();if(name)await serial(async()=>{const names=await readAssetNames();if(!names[id]){names[id]=name;await fs.mkdir(base,{recursive:true});const tmp=path.join(base,randomUUID()+'.tmp');await fs.writeFile(tmp,JSON.stringify(names));await fs.rename(tmp,assetFile);}});}
    json(res,200,{id});return true;
   }
   if(!['draft','publish','restore'].includes(action))throw fail(404,'Không tìm thấy API.');
   await serial(async()=>{
    const state=await readState();
    if(body.revision!==state.revision)throw fail(409,'Có bản lưu mới từ cửa sổ khác. Hãy xuất JSON bản đang sửa rồi tải lại.');
    if(action==='restore'){const old=state.history.find(h=>h.id===body.id);if(!old)throw fail(404,'Không tìm thấy bản lịch sử.');record(state,'before-restore',state.draft);state.draft=old.project;}
    else{
     const project=body.project;const assets=new Set((await listAssets()).map(a=>a.id));const result=validateProject(project,assets);
     // Drafts may have semantic errors, but must retain the top-level schema.
     if(!project||!validContentShape(project.content)||!validCombatShape(project.combat)||project.schemaVersion!==1||!project.maps||typeof project.maps!=='object'||Array.isArray(project.maps)||Object.keys(project.maps).length>150||Object.entries(project.maps).some(([id,z])=>!z||z.id!==id||typeof z.name!=='string'||typeof z.chapter!=='string'||!z.spawn||!Number.isFinite(z.w)||!Number.isFinite(z.h)||['decorations','colliders','portals','npcs','resources','spawnRules','drops'].some(k=>!Array.isArray(z[k])||z[k].some(e=>e===null))) )throw fail(400,'Cấu hình bản nháp không đúng schema.');
     if(action==='publish'&&!result.errors.length)result.errors.push(...validateRuntimeTerrain(project,{server:true}));
     if(action==='publish'&&result.errors.length){json(res,422,result);return;}
     record(state,'draft',state.draft);state.draft=project;
     if(action==='publish'){record(state,'release',state.released);state.released=project;state.releaseRevision=state.revision+1;}
    }
    state.revision++;await writeState(state);json(res,200,publicState(state));
   });
  }catch(e){json(res,e.status||500,{error:e.status?e.message:'Không lưu được dữ liệu Studio: '+e.message});}
  return true;
 };
}

