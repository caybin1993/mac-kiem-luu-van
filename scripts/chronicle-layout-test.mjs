// Isolated, real Chromium geometry check. Never opens a live account or Firebase.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {createDefaultProfile,computeStats} from '../src/state.js';
import {chronicleMarkup} from '../src/chronicleUI.js';
import {CHRONICLE_CATALOG,WEEKLY_TASKS,ACHIEVEMENTS,ensureChronicle,recordChronicleKill,claimChronicle} from '../src/chronicle.js';
import {ZONES} from '../src/data.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vbd-chronicle-test-'));
global.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true}),toDataURL:()=> 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'})};
const p=createDefaultProfile();p.kills=500;
const now=Date.parse('2026-12-26T12:00:00Z'),cp=computeStats(p).cp;
ensureChronicle(p,now,cp);recordChronicleKill(p,ZONES.pine,ZONES.pine.spawns[0],now,cp);claimChronicle(p,'achievement','firstBlood',now,cp);
const css=['theme.css','hud-classic.css','hud-ornate.css'].map(f=>fs.readFileSync(path.join(root,'styles',f),'utf8')).join('\n');
const cases=[{w:320,h:568},{w:360,h:640},{w:390,h:844},{w:720,h:1280},{w:1440,h:900}].flatMap(size=>['codex','daily','weekly','achievement'].map(tab=>({...size,tab,markup:chronicleMarkup(p,{tab,zoneId:'originPrismCourt',now,cp})})));
for(const c of cases){
  assert(c.markup.includes('class="chronicle-panel"'));
  assert(c.markup.includes(`data-chronicle-tab="${c.tab}" aria-pressed="true"`));
  assert.equal((c.markup.match(/data-chronicle-claim=/g)||[]).length,{codex:CHRONICLE_CATALOG.filter(e=>e.zoneId==='originPrismCourt').length,daily:p.chronicle.daily.entries.length,weekly:WEEKLY_TASKS.length,achievement:ACHIEVEMENTS.length}[c.tab]);
  assert(!c.markup.includes('undefined'));
}
if(process.argv.includes('--markup-only')){console.log('PASS: markup for all four tabs, controls, 20 viewport/tab fixtures (geometry not measured).');process.exit(0);}
// Place the real markup inside the actual game's modal shell and stylesheet.
let source=fs.readFileSync(path.join(root,'index.html'),'utf8')
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
  .replace(/<link\s+rel="stylesheet"[^>]*>/g,'')
  .replace('<head>','<head><style>'+css+'</style>')
  .replace('id="title-screen" class="overlay-screen active"','id="title-screen" class="overlay-screen hidden"')
  .replace('id="game-screen" class="game-viewport hidden"','id="game-screen" class="game-viewport"')
  .replace('id="phone-shell"','id="phone-shell" data-display="wide"')
  .replace('id="modal-backdrop" class="modal-backdrop hidden"','id="modal-backdrop" class="modal-backdrop"');
const json=v=>JSON.stringify(v).replaceAll('</script','<\\/script');
const html=`<!doctype html><meta charset="UTF-8"><title>Chronicle geometry</title><pre id="results">PENDING</pre><script>
const source=${json(source)},cases=${json(cases)},result=[];
function check(f,c){const d=f.contentDocument,b=d.querySelector('#modal-body'),panel=d.querySelector('.chronicle-panel'),sheet=d.querySelector('#modal-sheet'),shell=d.querySelector('#phone-shell');const errors=[];const sr=sheet.getBoundingClientRect(),sh=shell.getBoundingClientRect(),pr=panel.getBoundingClientRect(),br=b.getBoundingClientRect();
if(pr.width<200||pr.width>br.width+1)errors.push('panel width');if(panel.scrollWidth>panel.clientWidth+1||b.scrollWidth>b.clientWidth+2)errors.push('horizontal overflow');
if(sr.left<sh.left-1||sr.right>sh.right+1||sr.bottom>sh.bottom+1)errors.push('modal out of shell');
for(const e of panel.querySelectorAll('.chronicle-tabs button,.chronicle-entry button,.chronicle-section-head button,.chronicle-select select')){const r=e.getBoundingClientRect();if(r.left<pr.left-1||r.right>pr.right+1||e.scrollWidth>e.clientWidth+2)errors.push('control clipping');}
if(c.tab==='achievement'&&b.scrollHeight<=b.clientHeight&&c.h<=640)errors.push('expected scroll');result.push({w:c.w,h:c.h,tab:c.tab,width:Math.round(pr.width),errors});if(result.length===cases.length)document.getElementById('results').textContent=JSON.stringify(result);}
for(const c of cases){const f=document.createElement('iframe');f.style.cssText='display:block;border:0;width:'+c.w+'px;height:'+c.h+'px';f.onload=()=>check(f,c);f.srcdoc=source.replace('id="modal-body" class="modal-body"></div>','id="modal-body" class="modal-body">'+c.markup+'</div>');document.body.append(f);}
</script>`;
const file=path.join(tmp,'fixture.html');fs.writeFileSync(file,html);
const run=spawnSync(chrome,['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-extensions','--user-data-dir='+path.join(tmp,'profile'),'--window-size=1600,1000','--virtual-time-budget=6000','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:35000,maxBuffer:12*1024*1024,windowsHide:true});
const match=run.stdout?.match(/<pre id="results">([^<]+)<\/pre>/);
if(!match||match[1]==='PENDING'){console.error('Chronicle browser fixture did not finish:',run.error?.message||run.stderr?.slice(-1500)||'no result');process.exit(1);}
const result=JSON.parse(match[1]);for(const r of result)console.log(JSON.stringify(r));
if(result.length!==cases.length||result.some(r=>r.errors.length))process.exit(1);
console.log('PASS: '+cases.length+' real browser Chronicle layouts, no horizontal clipping.');
