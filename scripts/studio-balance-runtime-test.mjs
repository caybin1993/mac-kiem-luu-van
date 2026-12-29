import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx=new Proxy({}, {get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map();
const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class {},setTimeout,clearTimeout});
const cache=new Map();
function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace;
const model=ns('studioWorldModel'),state=ns('state');
const p=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')).draft;
model.applyProject(p);
const profile=state.createDefaultProfile({name:'BalanceTest'});Object.defineProperty(profile,'_studioSandbox',{value:true});profile.realmIdx=14;
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
w.studioCombat=p.combat;w.studioContent=p.content;
let maps=0,entries=0;
for(const id of model.allMapIds(p)){
 const m=model.getMap(p,id);if(!m.balance)continue;
 w.loadZone(id,true);maps++;assert.equal(w.zone.id,id);
 for(const [mid,o] of Object.entries(m.balance.monsters)){
  const e=w.enemies.find(e=>e.catalogId===mid);assert(e,id+' '+mid);entries++;
  assert.equal(e.maxHp,o.hp);assert.equal(e.atk,o.atk);assert.equal(e.def,o.def);assert.equal(e.xp,o.xp);assert.equal(e.jade,o.jade);
 }
}
assert.equal(maps,38);assert.equal(entries,214);
state.saveProfile(profile);assert.equal(storage.size,0);
console.log('PASS actual GameWorld: 38 maps, 214 monster/boss templates spawned with exact balanced HP, ATK, DEF, XP and jade; no player save.');