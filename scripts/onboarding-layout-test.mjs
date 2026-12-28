import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {resolveDisplayLayout} from '../src/displayLayout.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mklv-entry-'));
const source=fs.readFileSync(path.join(root,'index.html'),'utf8')
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
  .replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?\s*>/g,(_,f)=>'<style>'+fs.readFileSync(path.join(root,f.split('?')[0]),'utf8')+'</style>')
  .replace('<head>','<head><base href="'+pathToFileURL(root+path.sep).href+'">');
const cases=[[640,200],[667,260],[844,390],[932,430],[1280,720],[360,640],[390,844]].flatMap(([w,h])=>['login','auth','register','change','create','select'].map(screen=>({w,h,screen,...resolveDisplayLayout(w>h&&h>600?'landscape':'wide',w,h)})));
function check(frame,c){
 const d=frame.contentDocument,$=s=>d.querySelector(s),shell=$('#phone-shell'),title=$('#title-screen');
 const ids={login:'login-card',auth:'auth-card',register:'auth-card',change:'auth-card',create:'create-card',select:'char-select-card'};
 const card=$('#'+ids[c.screen]); const errors=[];
 shell.dataset.display=c.effective;shell.dataset.mobileLandscape=String(c.mobileLandscape);
 $('#game-loading-overlay').style.display='none';
 for(const id of new Set(Object.values(ids)))$('#'+id).classList.toggle('hidden',id!==card.id);
 title.classList.toggle('creating-mode',c.screen!=='login');
 if(c.screen==='register')$('#auth-confirm-wrap').classList.remove('hidden');
 if(c.screen==='change')$('#auth-newpass-wrap').classList.remove('hidden');
 if(c.screen==='create'){
  for(let i=0;i<6;i++)$('#starter-char-grid').insertAdjacentHTML('beforeend','<button class="starter-char-card"><img src="assets/ui/chibi-female.png"><b>Nhân vật</b></button>');
  for(let i=0;i<13;i++)$('#starter-weapon-group').insertAdjacentHTML('beforeend','<button class="mklv-wep-chip"><img src="assets/ui/hud-v392/fly.png"><span>Binh khí</span></button>');
 }
 if(c.screen==='select')$('#char-slot-grid').innerHTML='<button>Nhân vật đã lưu</button>';
 const r=e=>e.getBoundingClientRect(),s=r(shell),a=r(card),t=r($('.title-top-bar'));
 if(c.mobileLandscape&&(Math.abs(s.width-c.w)>2||Math.abs(s.height-c.h)>2))errors.push('shell not full viewport');
 if(c.effective==='landscape'){
  if(a.width<Math.min(240,c.w*.36))errors.push('panel too narrow');
  if(a.top<t.bottom-1||a.bottom>s.bottom+1||a.right>s.right+1||a.left<s.left-1)errors.push('panel outside viewport');
  if($('.version-pill').scrollHeight>$('.version-pill').clientHeight+1)errors.push('version wraps');
  if(!title.classList.contains('creating-mode')&&r($('.title-logo-wrap')).right>a.left+1)errors.push('hero overlaps panel');
  if(card.scrollWidth>card.clientWidth+2)errors.push('horizontal overflow');
  const buttons=[...card.querySelectorAll('button')].filter(e=>e.getClientRects().length);
  for(const b of buttons){if(b.closest('.parchment-2col')||b.closest('.auth-form')||b.closest('.char-slot-grid'))continue;if(r(b).width<20||r(b).height<25)errors.push('button too small: '+b.id);}
  const footer=card.querySelector('.create-footer,.parchment-create-footer');
  if(footer&&r(footer).bottom>a.bottom+1)errors.push('footer clipped');
  const scroll=card.querySelector('.auth-form,.parchment-2col');
  if(scroll&&scroll.clientHeight<24)errors.push('form body unusable');
  if(scroll&&scroll.scrollWidth>scroll.clientWidth+2)errors.push('form horizontal overflow');
  if(c.screen==='create'&&d.defaultView.getComputedStyle($('.parchment-2col')).gridTemplateColumns.split(' ').length!==2)errors.push('not two columns');
 } else if(s.width>c.w+1||a.width>c.w+1)errors.push('portrait overflow');
 return {...c,panel:[Math.round(a.width),Math.round(a.height)],errors};
}
const html='<!doctype html><meta charset="utf-8"><pre id="results">PENDING</pre><script>const source='+JSON.stringify(source).replace(/<\/script/gi,'<\\/script')+';const cases='+JSON.stringify(cases)+';const check='+check.toString()+';const result=[];for(const c of cases){const f=document.createElement("iframe");f.style.cssText="border:0;width:"+c.w+"px;height:"+c.h+"px";f.onload=()=>{try{result.push(check(f,c))}catch(e){result.push({...c,errors:[String(e)]})}if(result.length===cases.length)document.getElementById("results").textContent=JSON.stringify(result)};f.srcdoc=source;document.body.append(f)}</script>';
const file=path.join(tmp,'fixture.html');fs.writeFileSync(file,html);
if(process.argv.includes('--fixture')){console.log(pathToFileURL(file).href);process.exit(0)}
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const run=spawnSync(chrome,['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-extensions','--user-data-dir='+path.join(tmp,'profile'),'--window-size=1600,1000','--virtual-time-budget=6000','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:60000,maxBuffer:20*1024*1024,windowsHide:true});
const match=run.stdout?.match(/<pre id="results">([^<]+)<\/pre>/);
if(!match||match[1]==='PENDING'){console.error('Browser fixture did not finish:',run.error?.message||run.stderr?.slice(-1500)||'no result',file);process.exit(1)}
const result=JSON.parse(match[1]);for(const r of result)console.log(JSON.stringify(r));
if(result.length!==cases.length||result.some(r=>r.errors.length))process.exit(1);
console.log('PASS: '+result.length+' onboarding browser layout cases.');
