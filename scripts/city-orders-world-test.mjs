// Chạy GameWorld thật với dữ liệu và storage cô lập.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const draws=[],ctx=new Proxy({globalAlpha:1},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='drawImage'?im=>draws.push(im?.src):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',pathname:'/',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class{constructor(){this.complete=true;this.width=this.naturalWidth=80;this.height=this.naturalHeight=96;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),Q=ns('cityOrders');
const p=S.createDefaultProfile({name:'Kiểm thử NPC'}),w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
assert(Q.acceptCityOrder(p,'ct_village_guide','village','region_guide_village').ok);
assert(Q.acceptCityOrder(p,'ct_village_chief','village','chief').ok);
assert(Q.acceptCityOrder(p,'ct_village_alch','village','alchemist').ok);
w.loadZone('pine',true);
assert.equal(Q.cityOrderState(p,'ct_village_guide').status,'ready');
const mobs=w.enemies.filter(e=>!e.boss);
assert(mobs.length>=6);
for(const mob of mobs.slice(0,6))w.damageEnemy(mob,1e10,S.computeStats(p),true);
assert.equal(Q.cityOrderState(p,'ct_village_chief').progress,6);
assert.equal(Q.cityOrderState(p,'ct_village_alch').progress,0);
w.loadZone('tea',true);const herb=w.herbs.find(h=>h.respawn<=0);assert(herb);
w.player.x=herb.x;w.player.y=herb.y;w.update(.05);
assert(Q.cityOrderState(p,'ct_village_alch').progress>=1);
w.loadZone('village',true);assert(Q.claimCityOrder(p,'ct_village_chief','village','chief').ok);
assert(!Q.claimCityOrder(p,'ct_village_chief','village','chief').ok);
for(const city of ['town','city','frontierCity','spiritCity']){
 w.loadZone(city,true);draws.length=0;w.render();
 assert(draws.some(src=>src?.includes('/assets/npcs-city/'+city+'-')),city+' thiếu ảnh NPC trong render');
}
console.log('PASS GameWorld: nhận nhiệm vụ, vào đúng map, tiêu diệt 6 quái thật, hái thảo thật, trả thưởng, render NPC riêng tại 4 thành.');
