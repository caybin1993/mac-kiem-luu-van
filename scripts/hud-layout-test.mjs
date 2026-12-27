import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vbd-hud-test-'));
let source=fs.readFileSync(path.join(root,'index.html'),'utf8')
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
  .replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?\s*>/g,(_,file)=>'<style>'+fs.readFileSync(path.join(root,file.split('?')[0]),'utf8')+'</style>')
  .replace('<head>','<head><base href="'+pathToFileURL(root+path.sep).href+'">')
  .replace('id="title-screen" class="overlay-screen active"','id="title-screen" class="overlay-screen hidden"')
  .replace('id="game-screen" class="game-viewport hidden"','id="game-screen" class="game-viewport"');
const cases=[
  {w:1440,h:900,mode:'wide'}, {w:1280,h:720,mode:'wide'},
  {w:720,h:1280,mode:'wide'}, {w:390,h:844,mode:'wide'},
  {w:360,h:640,mode:'wide'}, {w:320,h:568,mode:'near'},
  {w:1280,h:720,mode:'landscape'}, {w:667,h:375,mode:'landscape'}
];
const sourceJson=JSON.stringify(source).replaceAll('</script','<\\/script');
const html='<!doctype html><meta charset="UTF-8"><title>HUD geometry regression</title><pre id="results">PENDING</pre><script>const source='+sourceJson+';const cases='+JSON.stringify(cases)+';const result=[];function check(f,c){const d=f.contentDocument;const $=s=>d.querySelector(s);const rect=s=>{const r=$(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};const shell=rect("#phone-shell"),top=rect(".hud-top-row.hud-top-v4"),header=rect("#hud-top"),foot=rect("#hud-bottom"),mini=rect(".minimap-frame"),nav=rect(".bottom-nav-dock"),canvas=rect("#world-canvas");const errors=[];if(c.mode!=="landscape"&&c.w>=520&&Math.abs(shell.w/shell.h-9/16)>.025)errors.push("portrait ratio");if(c.mode!=="landscape"&&top.h>123)errors.push("oversized portrait HUD");if(c.mode==="landscape"&&top.h>125)errors.push("oversized landscape HUD");if(foot.y<header.bottom+75)errors.push("insufficient playable area");if(mini.bottom>top.bottom+1||mini.right>top.right+1)errors.push("minimap overflow");if(nav.right>shell.right+1||nav.x<shell.x-1||nav.bottom>shell.bottom+1)errors.push("navigation overflow");if(Math.abs(canvas.w-shell.w)>5||Math.abs(canvas.h-shell.h)>5)errors.push("canvas size mismatch");for(const e of d.querySelectorAll(".bottom-nav-dock .nav-tab-btn,.left-mini-row .util-pill,.combat-cluster .skill-btn")){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.left<shell.x-1||r.right>shell.right+1||r.bottom>shell.bottom+1)errors.push("control overflow");}result.push({...c,shell:[Math.round(shell.w),Math.round(shell.h)],hud:Math.round(top.h),field:Math.round(foot.y-header.bottom),errors});if(result.length===cases.length)document.getElementById("results").textContent=JSON.stringify(result);}for(const c of cases){const f=document.createElement("iframe");f.style.cssText="display:block;border:0;width:"+c.w+"px;height:"+c.h+"px";f.onload=()=>check(f,c);f.srcdoc=source.replace("id=\\"phone-shell\\"", "id=\\"phone-shell\\" data-display=\\""+c.mode+"\\"");document.body.append(f);}</script>';
const file=path.join(tmp,'fixture.html');fs.writeFileSync(file,html);
if(process.argv.includes('--fixture')) {console.log(pathToFileURL(file).href);process.exit(0);}
const run=spawnSync(chrome,['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-extensions','--user-data-dir='+path.join(tmp,'profile'),'--window-size=1600,1000','--virtual-time-budget=6000','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:35000,maxBuffer:10*1024*1024,windowsHide:true});
const match=run.stdout?.match(/<pre id="results">([^<]+)<\/pre>/);
if(!match||match[1]==='PENDING'){console.error('Browser fixture did not finish:',run.error?.message||run.stderr?.slice(-1500)||'no result');process.exit(1);}
const result=JSON.parse(match[1]);for(const r of result)console.log(JSON.stringify(r));
if(result.length!==cases.length||result.some(r=>r.errors.length))process.exit(1);
console.log('PASS: all '+cases.length+' real browser layout cases.');
