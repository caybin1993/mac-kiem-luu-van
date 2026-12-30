import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const draws=[],scales=[],ctx=new Proxy({globalAlpha:1},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='drawImage'?(im)=>draws.push(im?.src):k==='scale'?(x,y)=>scales.push([x,y]):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',pathname:'/',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class{constructor(){this.complete=true;this.width=this.height=this.naturalWidth=this.naturalHeight=384;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),T=ns('tombDungeon'),C=ns('spiritCombat'),D=ns('cultivationDepth');
const p=S.createDefaultProfile({name:'Tomb test'});p.realmIdx=10;
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
const s=S.computeStats(p);

const {ZONES}=ns('data'),styles=ns('legacyBossSkills').BOSS_SKILL_STYLES;
p.realmIdx=14;let count=0;
for(const z of Object.values(ZONES)){
 const spawn=z.spawns?.find(s=>styles[s.customAssetKey]);if(!spawn)continue;
 w.loadZone(z.id,true);const e=w.enemies.find(e=>e.customAssetKey===spawn.customAssetKey);assert(e);
 w.enemies=[e];w.player.x=e.x+50;w.player.y=e.y;w.player.defeatTimer=0;w.player.hp=S.computeStats(p).maxHp;w.player.invuln=100;
 e.atkCd=0;w.update(.05);assert(e.cast?.legacyBoss,z.id+' missing cast');const name=e.cast.name;
 e.cast.left=.01;w.update(.05);assert(w.effects.some(f=>f.bossPattern));
 e.atkCd=0;w.update(.05);assert(e.cast?.legacyBoss&&e.cast.name!==name);
 w.camera.x=e.x-(w.viewW||400)/2;w.camera.y=e.y-(w.viewH||700)/2;
 draws.length=0;w.render();assert(draws.some(src=>src?.includes('/boss-anim/'+spawn.customAssetKey+'.png')),z.id+' missing animated sheet render');count++;
}
assert.equal(count,10);console.log('PASS: 10 actual GameWorld bosses cast alternating skills and render impacts');
