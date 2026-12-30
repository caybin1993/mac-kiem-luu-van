// Kiểm tra tải và xếp lớp ảnh thật trong trình duyệt, không dùng save hay máy chủ online.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {realmAtlasMap,realmMaps,REALM_ART} from '../src/realmAtlas.js';
import {emptyProject,applyProject} from '../src/studioWorldModel.js';
import {addVanduRegion} from '../src/studioRegionPack.js';
import {addDemonRegion} from '../src/studioDemonRegion.js';
import {addRealmRoutes} from '../src/studioRealmRoutes.js';
import {ZONES} from '../src/data.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mklv-realm-art-'));
const browser=process.env.CHROME_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
applyProject(addRealmRoutes(addDemonRegion(addVanduRegion(emptyProject()))));
const maps=Object.values(ZONES),realms=Object.keys(REALM_ART);
const markup=realms.map(realm=>{
  const id=realmMaps(maps,realm)[0].id;
  return `<section class="atlas-fixture realm-direct-atlas" data-realm="${realm}">${realmAtlasMap(maps,realm,id,id,[],null,{direct:true})}</section>`;
}).join('');
const legacy='<div class="legacy-probe" style="--realm-art:url(assets/realm-atlas/mortal.png)"></div>';
const check=String.raw`
window.addEventListener('load',()=>{
  const results=[...document.querySelectorAll('.atlas-fixture')].map(el=>{
    const frame=el.querySelector('.realm-landscape'),img=frame.querySelector('img'),line=frame.querySelector('svg'),pin=frame.querySelector('button');
    const r=img.getBoundingClientRect(),f=frame.getBoundingClientRect(),p=pin.getBoundingClientRect();
    const clicked=document.elementFromPoint(p.left+p.width/2,p.top+Math.min(p.height/2,12));
    return {realm:el.dataset.realm,loaded:img.complete&&img.naturalWidth===1024&&img.naturalHeight===1536,
      width:Math.round(r.width),height:Math.round(r.height),aligned:Math.abs(r.width-frame.clientWidth)<2&&Math.abs(r.height-frame.clientHeight)<2,
      layering:Number(getComputedStyle(img).zIndex)<Number(getComputedStyle(line).zIndex)&&Number(getComputedStyle(line).zIndex)<Number(getComputedStyle(pin).zIndex),
      visible:getComputedStyle(img).display!=='none'&&getComputedStyle(img).visibility==='visible',
      clickable:!!clicked&&pin.contains(clicked),path:new URL(img.src).pathname};
  });
  document.getElementById('results').textContent=JSON.stringify({results,legacy:getComputedStyle(document.querySelector('.legacy-probe')).backgroundImage});
});
`;
const page=`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/styles/realm-atlas.css"><link rel="stylesheet" href="/styles/legacy-probe.css"><style>*{box-sizing:border-box}body{margin:0;display:grid;grid-template-columns:repeat(4, minmax(0,1fr));gap:8px;padding:8px}.atlas-fixture{max-width:100%;margin:0}.legacy-probe,#results{grid-column:1/-1}</style>${markup}${legacy}<pre id="results">PENDING</pre><script>${check}</script>`;
const files=new Set(['/styles/realm-atlas.css',...Object.values(REALM_ART)]);
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost').pathname;
  // Lớp đối chứng dùng custom property URL tương đối như mã cũ.
  if(url==='/styles/legacy-probe.css'){res.setHeader('Content-Type','text/css');return res.end('.legacy-probe{background-image:var(--realm-art)}');}
  if(url==='/'||url==='/studio/realm.html'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(page);}
  if(!files.has(url)){res.writeHead(404);return res.end();}
  res.setHeader('Content-Type',url.endsWith('.png')?'image/png':'text/css; charset=utf-8');
  res.end(fs.readFileSync(path.join(root,url.slice(1))));
});
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const address='http://127.0.0.1:'+server.address().port;
 for(const route of ['/','/studio/realm.html']){
   const args=['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-extensions','--user-data-dir='+path.join(tmp,route==='/'?'game':'studio'),'--window-size=1600,1000','--virtual-time-budget=6000','--dump-dom',address+route];
   const output=await new Promise((resolve,reject)=>{
     const p=spawn(browser,args,{windowsHide:true});let stdout='',stderr='';
     const timer=setTimeout(()=>{p.kill();reject(Error('Trình duyệt kiểm thử hết thời gian'));},30000);
     p.stdout.setEncoding('utf8').on('data',v=>stdout+=v);p.stderr.setEncoding('utf8').on('data',v=>stderr+=v);
     p.on('error',err=>{clearTimeout(timer);reject(err);});p.on('close',()=>{clearTimeout(timer);resolve({stdout,stderr});});
   });
   const match=output.stdout.match(/<pre id="results">([^<]+)<\/pre>/);
   assert(match&&match[1]!=='PENDING','Trình duyệt chưa trả kết quả: '+output.stderr.slice(-700));
   const {results,legacy:resolved}=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&'));
   console.log(route,JSON.stringify(results),'URL nền cũ:',resolved);
   assert(resolved.includes('/styles/assets/realm-atlas/mortal.png'),'Đối chứng: URL cũ được trình duyệt tính từ thư mục CSS');
   assert.equal(results.length,4);
   for(const r of results){
     assert(r.loaded&&r.visible&&r.aligned&&r.layering&&r.clickable&&r.width>0&&r.height>0,JSON.stringify(r));
     assert.equal(r.path,REALM_ART[r.realm]);
   }
 }
 console.log('PASS: 4 ảnh nền tải và hiện đúng lớp trên cả game và Studio, địa danh vẫn bấm được.');
}finally{server.close();}
