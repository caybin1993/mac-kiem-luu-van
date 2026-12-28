import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
const grad={addColorStop(){}};
const ctx=new Proxy({}, {get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createRadialGradient'||k==='createLinearGradient'?()=>grad:k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),math=Object.create(Math);math.random=()=>.5;
const env=vm.createContext({console,Math:math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class {},setTimeout,clearTimeout});
const cache=new Map();
function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const get=f=>cache.get(path.resolve('src/'+f+'.js')).namespace;
const draft=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')).draft;
const cfg=get('weaponLoot').defaultWeaponLoot();for(const source of get('weaponLoot').WEAPON_DROP_SOURCES)cfg.rates[source]=100;
const S=get('state'),p=S.createDefaultProfile({weapon:'sword'});
Object.defineProperties(p,{_studioSandbox:{value:true},_equipmentRules:{value:{...draft.equipment,weaponLoot:cfg}}});
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
w.resize();w.loadZone('tea',true);
let kills=0;for(const boss of [false,true]){
 const e=w.enemies.find(e=>!e.dead);assert(e);e.boss=boss;e.hp=1;
 const before=w.drops.length;w.damageEnemy(e,999999,S.computeStats(p));
 const loot=w.drops.slice(before).filter(d=>d.gear&&d.gear.templateId?.startsWith('hunt_'));
 assert.equal(loot.length,1);assert.equal(loot[0].gear.slot,'weapon');assert.equal(loot[0].gear.weaponType,cfg.templates[loot[0].gear.templateId].weaponType);
 assert.equal(w.drops.slice(before).filter(d=>d.gear?.slot==='weapon').length,1);
 const count=w.drops.length;w.damageEnemy(e,999999,S.computeStats(p));assert.equal(w.drops.length,count);
 kills++;
}
assert.equal(kills,2);assert.equal(storage.size,0);
console.log('PASS GameWorld normal + boss actual kills: one physical named weapon each, no generic duplicate or repeat death loot, sandbox save isolated.');
