import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {makeStudioApi} from '../studio-api.mjs';
import {emptyProject} from '../src/studioWorldModel.js';
import {emptyCombat,makeAnimation} from '../src/studioCombatModel.js';
import {WEAPONS} from '../src/data.js';
import {equalVfxTimeline} from '../src/studioVfxModel.js';
const root=await fs.mkdtemp(path.join(os.tmpdir(),'mklv-vfx-api-')),handler=makeStudioApi(root);
const server=http.createServer(async(req,res)=>{if(!await handler(req,res,req.url))res.end();});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port;
async function api(k,b){const r=await fetch(url+'/api/studio/'+k,b?{method:'POST',headers:{'Content-Type':'application/json','X-MKLV-Studio':'1'},body:JSON.stringify(b)}:{});return {status:r.status,data:await r.json()};}
try{
 const png=await fs.readFile('assets/vfx/sword_sheet.png'),up=await api('upload',{name:'test-vfx.png',data:png.toString('base64')});assert.equal(up.status,200);
 const p=emptyProject();p.combat=emptyCombat();const a=makeAnimation('studio_vfx_api',up.data.id);a.cols=4;a.rows=2;a.clips.attack.frames=[0,1,2,3,4,5,6,7];p.combat.animations[a.id]=a;
 const sk=WEAPONS.sword.skills[9],key='sword:'+sk.id;p.combat.skillOverrides[key]={vfxEditor:true,radius:300,timeline:equalVfxTimeline(sk,4,.3),vfxAnimationId:a.id,vfxDuration:.8};
 const saved=await api('draft',{revision:0,project:p});assert.equal(saved.status,200);assert.equal(saved.data.revision,1);assert.equal(saved.data.releaseRevision,0);
 const state=await api('state');assert.equal(state.data.draft.combat.skillOverrides[key].timeline.length,4);assert.equal(state.data.draft.combat.skillOverrides[key].radius,300);assert.equal(state.data.draft.combat.animations[a.id].asset,up.data.id);
 const audit=await api('audit');assert.equal(audit.data.errors.length,0);assert.equal((await api('draft',{revision:0,project:p})).status,409);
 console.log('PASS VFX editor API: PNG upload, sprite animation, saved radius and four-hit timeline, audit valid, revision conflict, release untouched.');
}finally{await new Promise(ok=>server.close(ok));if(path.resolve(root).startsWith(path.resolve(os.tmpdir())+path.sep+'mklv-vfx-api-'))await fs.rm(root,{recursive:true,force:true});}
