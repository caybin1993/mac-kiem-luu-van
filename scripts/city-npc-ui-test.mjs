// Browser fixture: cảnh thoại thật và thao tác nhận/trả nhiệm vụ, không sửa save game.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mklv-city-ui-'));
const browser=process.env.CHROME_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const script=String.raw`
import {createDefaultProfile} from '/src/state.js';
import {renderNpcDialogModal} from '/src/npcSideQuests.js';
import {recordCityOrder,cityOrderState} from '/src/cityOrders.js';
const p=createDefaultProfile();p._studioSandbox=true;p.zoneId='town';
const world={profile:p,zone:{id:'town'},onAlert(){},onLootLog(){}};
const bodyEl=document.querySelector('#body'),titleEl=document.querySelector('#heading');
const args={world,npcId:'chief',zoneId:'town',bodyEl,titleEl,closeModal(){},onRefreshHud(){},openModalType(){}};
try {
 renderNpcDialogModal(args);
 const img=bodyEl.querySelector('.city-npc-portrait');await img.decode();
 const picture=img.naturalHeight===96&&img.naturalWidth===80&&img.getBoundingClientRect().height>0;
 const service=bodyEl.querySelector(".npc-service-btn");const serviceCss=getComputedStyle(service);const serviceStyle=serviceCss.borderRadius==="0px" && serviceCss.borderImageSource.includes("btn-xianxia-jade") && service.getBoundingClientRect().height>=29;const cardCss=getComputedStyle(bodyEl.querySelector(".npc-dialog-card"));const cardStyle=cardCss.borderTopWidth==="1px" && cardCss.borderImageSource==="none";
 const accept=bodyEl.querySelector('[data-city-act="accept"]');accept.click();
 const active=cityOrderState(p,'ct_town_chief').status==='active'&&!!bodyEl.querySelector('[data-city-act="travel"]');
 for(let i=0;i<12;i++)recordCityOrder(p,'kill','valley');
 renderNpcDialogModal(args);
 const before=p.jade,claim=bodyEl.querySelector('[data-city-act="claim"]');const claimCss=getComputedStyle(claim);const claimStyle=claimCss.borderRadius==="0px" && claimCss.borderImageSource.includes("btn-xianxia-gold");claim.click();
 const claimed=cityOrderState(p,'ct_town_chief').status==='claimed'&&p.jade===before+45&&!bodyEl.querySelector('[data-city-act="claim"]');
 const fit=bodyEl.scrollWidth<=bodyEl.clientWidth+1;
 const testPanel=document.createElement('div');testPanel.className='modal-sheet';testPanel.style.cssText='position:relative!important;display:block!important;width:min(100%,420px)!important;height:auto!important;max-height:none!important;';
 document.body.append(testPanel);
 const samples=[['ui-btn-sm','jade','Mở Hành Trang'],['ui-btn-sm gold','gold','Nhận Thưởng'],['ui-btn-sm red','red','Hủy'],['settings-action-btn','jade','Cài Đặt'],['arena-fight-btn','red','Khiêu Chiến'],['atlas-travel','jade','Đi tới'],['bc-buy','gold','Xác Nhận Mua'],['ev-action','jade','Tham Gia'],['sq-claim-btn','gold','Nhận Thưởng']];
 const failures=[];
 for(const [cls,variant,label] of samples){
   const btn=document.createElement('button');btn.className=cls;btn.textContent=label;testPanel.append(btn);
   const cs=getComputedStyle(btn),src=cs.borderImageSource;
   if(cs.borderRadius!=='0px'||!src.includes('btn-xianxia-'+variant)||btn.scrollWidth>btn.clientWidth+1||btn.getBoundingClientRect().height<29)failures.push([cls,src,cs.borderRadius]);
   const art=new Image();art.src=src.slice(5,-2);try{await art.decode();}catch{failures.push([cls,'art not loaded']);}
   btn.disabled=true;if(getComputedStyle(btn).cursor!=='not-allowed')failures.push([cls,'disabled']);
 }
 testPanel.remove();
 const merchantProfile=createDefaultProfile();merchantProfile._studioSandbox=true;merchantProfile.zoneId='village';merchantProfile.jade=200;
 let opened='';const merchantArgs={...args,world:{...world,profile:merchantProfile,zone:{id:'village'}},zoneId:'village',npcId:'merchant',openModalType(id){opened=id;}};
 renderNpcDialogModal(merchantArgs);
 bodyEl.querySelector('#npc-sq-claim').click();
 const merchantClaim=bodyEl.querySelector('#npc-sq-claim'),merchantService=bodyEl.querySelector('#npc-open-service');
 const merchantStyle=getComputedStyle(merchantClaim).borderImageSource.includes('btn-xianxia-gold')&&getComputedStyle(merchantService).borderImageSource.includes('btn-xianxia-jade')&&getComputedStyle(bodyEl.querySelector('.side-quest-card')).borderRadius==='0px'&&bodyEl.scrollWidth<=bodyEl.clientWidth+1;
 merchantService.click();
 if(!merchantStyle||opened!=='bag')failures.push(['merchant',merchantStyle,opened]);
 document.querySelector('#results').textContent=JSON.stringify({picture,active,claimed,fit,serviceStyle,cardStyle,claimStyle,failures,title:titleEl.textContent});
}catch(e){document.querySelector('#results').textContent=JSON.stringify({error:e.message});}
`;
const css=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<link\s+rel="stylesheet"\s+href="([^\"]+)"/g)].map(m=>'<link rel="stylesheet" href="/'+m[1]+'">').join('');
const page=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${css}<style>body{margin:0;background:#17262c;padding:8px}#body{box-sizing:border-box;width:min(100%,420px);margin:auto;padding:8px;overflow:auto;color:#fff}#results{color:white}</style><h3 id="heading"></h3><div id="body"></div><pre id="results">PENDING</pre><script type="module">${script}</script>`;
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname;
 if(p==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(page);}
 if(!/^\/(?:src|styles|assets)\/[\w./-]+$/.test(p)||p.includes('..')){res.writeHead(404);return res.end();}
 const f=path.join(root,p.slice(1));if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',({'.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'})[path.extname(f)]||'application/octet-stream');
 res.end(fs.readFileSync(f));
});
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 for(const [width,height] of [[390,844],[844,390]]){
  const args=['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--user-data-dir='+path.join(tmp,''+width),'--window-size='+width+','+height,'--virtual-time-budget=6000','--dump-dom','http://127.0.0.1:'+server.address().port+'/'];
  const output=await new Promise((resolve,reject)=>{
   const p=spawn(browser,args,{windowsHide:true});let out='',err='';const timer=setTimeout(()=>{p.kill();reject(Error('Hết thời gian Edge'));},30000);
   p.stdout.setEncoding('utf8').on('data',s=>out+=s);p.stderr.setEncoding('utf8').on('data',s=>err+=s);
   p.on('error',e=>{clearTimeout(timer);reject(e);});p.on('close',()=>{clearTimeout(timer);resolve({out,err});});
  });
  const m=output.out.match(/<pre id="results">([^<]+)<\/pre>/);
  assert(m&&m[1]!=='PENDING',output.err.slice(-500));const r=JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&'));
  console.log(width+'x'+height,JSON.stringify(r));assert(r.picture&&r.active&&r.claimed&&r.fit&&r.serviceStyle&&r.cardStyle&&r.claimStyle&&r.failures.length===0,JSON.stringify(r));
 }
 console.log('PASS: sprite thật, thoại NPC, thao tác nhận/trả, màn dọc/ngang.');
}finally{server.close();}
