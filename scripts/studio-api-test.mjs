import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {readBackupZip} from '../studio-backup.mjs';
import {makeStudioApi} from '../studio-api.mjs';
import {emptyContent,makeContent} from '../src/studioContentModel.js';
import {emptyCombat,makeMonster,makeSkill,makeAnimation,STOCK_MONSTERS} from '../src/studioCombatModel.js';
import {emptyProject,newMap} from '../src/studioWorldModel.js';
const root=await fs.mkdtemp(path.join(os.tmpdir(),'mklv-studio-test-'));const assets=path.join(root,'assets','props');await fs.mkdir(assets,{recursive:true});await fs.copyFile('assets/props/pine.png',path.join(assets,'pine.png'));
const handler=makeStudioApi(root);const server=http.createServer(async(req,res)=>{if(!await handler(req,res,req.url))res.end('unknown')});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
async function call(k,body){const r=await fetch(base+'/api/studio/'+k,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json','X-MKLV-Studio':'1'},body:JSON.stringify(body)});return {status:r.status,data:await r.json()};}
try{
 assert.equal((await call('assets')).data.assets.length,1);
 assert.equal((await call('state')).data.revision,0);
 const png=await fs.readFile(path.join(assets,'pine.png'));const up=await call('upload',{data:png.toString('base64')});assert.equal(up.status,200);assert(up.data.id.startsWith('assets/studio/'));const repeated=await call('upload',{data:png.toString('base64')});assert.equal(repeated.data.id,up.data.id);
 assert.equal((await call('upload',{data:Buffer.from('not png').toString('base64')})).status,400);
 const p=emptyProject();p.maps.studio_test=newMap('studio_test','Vân Mộc Cốc',1000,1000);
 p.combat=emptyCombat();const a=makeAnimation('studio_test_anim',up.data.id);p.combat.animations[a.id]=a;const skill=makeSkill('studio_test_skill');p.combat.skills[skill.id]=skill;p.combat.playerSkillIds=[skill.id];const m=makeMonster('studio_test_monster',STOCK_MONSTERS.keys().next().value);m.animationId=a.id;m.skillIds=[skill.id];p.combat.monsters[m.id]=m;p.maps.studio_test.isSafeZone=false;p.maps.studio_test.spawnRules.push({editorId:'test',monsterId:m.id,count:1,x:700,y:700,radius:0});
 p.content=emptyContent();const mat=makeContent('items','studio_api_material');p.content.items[mat.id]=mat;const r=makeContent('recipes','studio_api_recipe');r.ingredients=[{itemId:mat.id,amount:2}];p.content.recipes[r.id]=r;p.maps.studio_test.loot={map:[{itemId:mat.id,chance:33.33,min:1,max:2}],monsters:{}};
 const saved=await call('draft',{project:p,revision:0});assert.equal(saved.status,200);assert.equal(saved.data.revision,1);assert.equal((await call('draft',{project:p,revision:0})).status,409);
 const invalid=JSON.parse(JSON.stringify(p));invalid.maps.studio_test.spawn={x:-2,y:0};assert.equal((await call('publish',{project:invalid,revision:1})).status,422);
 const published=await call('publish',{project:p,revision:1});assert.equal(published.status,200);assert.equal(published.data.releaseRevision,2);assert.equal(published.data.released.content.items[mat.id].name,mat.name);assert.equal(published.data.released.content.recipes[r.id].ingredients[0].itemId,mat.id);const badItem=JSON.parse(JSON.stringify(p));delete badItem.content.items[mat.id];assert.equal((await call('publish',{project:badItem,revision:2})).status,422);assert.equal(published.data.released.combat.monsters[m.id].hp,m.hp);assert.equal(published.data.released.combat.skills[skill.id].name,skill.name);assert.equal(published.data.released.combat.animations[a.id].asset,up.data.id);const invalidCombat=JSON.parse(JSON.stringify(p));invalidCombat.combat.monsters[m.id].skillIds=['studio_missing'];assert.equal((await call('publish',{project:invalidCombat,revision:2})).status,422);
 const meta=await call('asset-meta',{id:up.data.id,name:'Pine demo',tags:['tree','test','tree']});assert.equal(meta.status,200);assert.deepEqual((await call('assets')).data.assets.find(x=>x.id===up.data.id).tags,['tree','test']);
 const audit=await call('audit');assert.equal(audit.status,200);assert.equal(audit.data.revision,2);assert.equal(audit.data.errors.length,0);
 const version=await call('version/'+published.data.history[0].id);assert.equal(version.status,200);assert(version.data.project);
 const zipResponse=await fetch(base+'/api/studio/backup');assert.equal(zipResponse.status,200);const zip=Buffer.from(await zipResponse.arrayBuffer());const entries=readBackupZip(zip);assert(entries.get(up.data.id).equals(png));assert.equal(JSON.parse(entries.get('backup.json')).state.revision,2);
 async function importZip(data,revision){const q=await fetch(base+'/api/studio/import-backup',{method:'POST',headers:{'Content-Type':'application/zip','X-MKLV-Studio':'1','X-MKLV-Revision':String(revision)},body:data});return {status:q.status,data:await q.json()};}
 assert.equal((await importZip(zip,1)).status,409);assert.equal((await importZip(Buffer.from('bad zip'),2)).status,400);
 const old=published.data.history.find(h=>h.kind==='release');const restored=await call('restore',{revision:2,id:old.id});assert.equal(restored.status,200);assert.equal(Object.keys(restored.data.draft.maps).length,0);assert.equal(restored.data.released.maps.studio_test.name,'Vân Mộc Cốc');assert.equal(restored.data.releaseRevision,2);
 await fs.unlink(path.join(root,up.data.id));const imported=await importZip(zip,3);assert.equal(imported.status,200);assert.equal(imported.data.revision,4);assert.equal(imported.data.releaseRevision,2);assert.equal(imported.data.draft.combat.animations[a.id].asset,up.data.id);assert((await fs.readFile(path.join(root,up.data.id))).equals(png));assert.equal((await call('assets')).data.assets.find(x=>x.id===up.data.id).name,'Pine demo');
 console.log('PASS Studio API: audit/version/meta/ZIP restore,  asset upload/hash dedup, reject invalid image, durable draft, revision conflict, validate publish, distinct release and restore');
}finally{await new Promise(resolve=>server.close(resolve));const resolved=path.resolve(root),parent=path.resolve(os.tmpdir());if(resolved.startsWith(parent+path.sep+'mklv-studio-test-'))await fs.rm(resolved,{recursive:true,force:true});}

