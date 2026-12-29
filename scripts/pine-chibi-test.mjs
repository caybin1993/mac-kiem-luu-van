import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const draws=[], scales=[];
const ctx=new Proxy({globalAlpha:1},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='drawImage'?(im)=>draws.push(im?.src):k==='scale'?(x,y)=>scales.push([x,y]):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map();
const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class{constructor(){this.complete=true;this.width=this.height=this.naturalWidth=this.naturalHeight=256;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace;
const P=ns('pineMonsterSheets'),S=ns('state'),D=ns('data');
const p=S.createDefaultProfile({name:'Pine test'});
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
w.loadZone('pine',true);
const kinds=['wolf','ape','wolfBoss','bandit','golem'];
assert.equal(new Set(w.enemies.map(e=>e.kind)).size,5);
for(const kind of kinds){
 const e=w.enemies.find(e=>e.kind===kind);assert(e,kind);
 const old=D.ZONES.pine.spawns.find(s=>s.kind===kind);assert.equal(e.maxHp,old.hp);assert.equal(e.atk,old.atk);assert.equal(e.xp,old.xp);assert.equal(e.jade,old.jade);
 for(let i=0;i<3;i++){
  const filename='assets/monsters/pine-chibi/'+kind+'-'+i+'.png',b=fs.readFileSync(filename);
  assert.equal(b.readUInt32BE(16),256);assert.equal(b.readUInt32BE(20),256);assert.equal(b[25],6);
 }
 assert(P.getPineChibiFrame({...e,moving:false,attackAnim:0},0,'pine').src.includes(kind+'-0.png'));
 assert(P.getPineChibiFrame({...e,moving:true,walkAnim:.125},0,'pine').src.includes(kind+'-1.png'));
 assert(P.getPineChibiFrame({...e,attackAnim:.25},0,'pine').src.includes(kind+'-2.png'));
 assert.equal(P.getPineChibiFrame(e,0,'tea'),null);
 assert.equal(P.getPineChibiFrame({...e,studioMonster:{animation:{}}},0,'pine'),null);
 w.player.x=e.x;w.player.y=e.y;w.camera.x=e.x-200;w.camera.y=e.y-400;e.attackAnim=.25;e.facing=-1;
 draws.length=0;w.render();assert(draws.some(x=>x?.includes(kind+'-2.png')),kind);
}
assert(P.PINE_CHIBI_SIZES.wolfBoss>P.PINE_CHIBI_SIZES.wolf);
assert(scales.some(([x,y])=>x<0&&y>0));assert(!scales.some(([x,y])=>y<0));
assert(D.QUEST_CHAIN.some(q=>q.id==='q1'&&q.targetKind==='wolf'));
assert(D.QUEST_CHAIN.some(q=>q.id==='q3'&&q.targetKind==='wolfBoss'));
console.log('PASS: 5 loài, 15 sprite RGBA, 3 trạng thái, render thực tế, lật ngang, giới hạn map, giữ chỉ số và nhiệm vụ.');