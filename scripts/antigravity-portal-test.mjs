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

const before=JSON.parse(fs.readFileSync('.studio-data/antigravity-repair-rev19/world.json','utf8'));
const current=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8'));
const canonical=o=>JSON.stringify(o);
assert.equal(canonical(current.released),canonical(before.released));
assert.equal(canonical(p.combat),canonical(before.draft.combat));
assert.equal(canonical(p.content),canonical(before.draft.content));
const assets=ns('assets').gameAssets;
assets.ready=true;assets.maps={city:{},town:{}};
let maps=0,gates=0,transitions=0;
for(const id of model.allMapIds(p)){
 const m=model.getMap(p,id),prior=model.getMap(before.draft,id);
 for(const k of ['spawnRules','loot','balance','resources','colliders','decorations','w','h','background']){
  assert.equal(canonical(m[k]),canonical(prior[k]),id+' '+k);
 }
 w.autoHunt=false;w.loadZone(id,true);maps++;
 assert(w.terrainField('walk').free(m.spawn),id+' spawn obstructed');
 for(const g of m.portals){
  w.autoHunt=false;w.loadZone(id,true);assert(w.terrainField('walk').free(g),id+' gate blocked');gates++;
  const old=prior.portals.find(q=>q.editorId===g.editorId);
  if(old&&old.tx===g.tx&&old.ty===g.ty)continue;
  // Trigger the real update loop rather than just calling loadZone.
  Object.assign(w.player,{x:g.x,y:g.y,vx:0,vy:0,dashActive:0});
  w._arrivalPortalLock=null;w.moveTarget=null;w.autoTravel=null;w.keys.clear();w.joyVec={x:0,y:0};
  w.update(.016);
  assert.equal(w.zone.id,g.target,id+' -> '+g.target);
  assert(Math.hypot(w.player.x-g.tx,w.player.y-g.ty)<.01,'Arrival unexpectedly snapped: '+id);
  assert(w.terrainField('walk').free(w.player),id+' blocked arrival');
  assert(w.terrainField('fly').free(w.player),id+' blocked flying arrival');
  w.update(.016);assert.equal(w.zone.id,g.target,'Immediate portal bounce');
  transitions++;
 }
}
assert.equal(maps,48);assert.equal(gates,132);assert.equal(transitions,28);
assert.equal(storage.size,0);
console.log('PASS: '+maps+' maps, '+gates+' gates, '+transitions+' real corrected transitions; no collision snap, bounce or save; release and all combat/content preserved.');
