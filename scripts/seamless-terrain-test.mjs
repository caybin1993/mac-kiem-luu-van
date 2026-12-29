import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
const draws=[];const ctx=new Proxy({},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='drawImage'?()=>draws.push(1):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},Image:class{},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,D=ns('data'),S=ns('state'),T=ns('seamlessTerrain'),M=ns('studioWorldModel'),N=ns('navigation');
const atlas=fs.readFileSync(T.REALM_ARENA_ASSET);assert.equal(atlas.toString('ascii',1,4),'PNG');assert.equal(atlas.readUInt32BE(16),768);assert.equal(atlas.readUInt32BE(20),768);
T.primeRealmArena({complete:true,naturalWidth:768,naturalHeight:768});
for(const [id,cell] of [['pine',0],['dewGrove',1],['heavenIsle',2],['u_minh_ma_uyen',3]]){const z=D.ZONES[id];assert.equal(T.realmArenaCell(z),cell);let args;const painter={save(){},restore(){},drawImage(...a){args=a;}};assert(T.drawRealmArena(painter,z));assert.equal(args[1],cell%2*384);assert.equal(args[2],Math.floor(cell/2)*384);assert(!T.drawRealmArena(painter,z,{x:-5000,y:-5000,w:100,h:100}));}
const local='.studio-data/world.json';const project=fs.existsSync(local)?JSON.parse(fs.readFileSync(local,'utf8')).draft:null;if(project)M.applyProject(project);
const p=S.createDefaultProfile({name:'Terrain QA'});Object.defineProperty(p,'_studioSandbox',{value:true});p.realmIdx=14;
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
const layouts=new Set();let zones=0,arenas=0,portals=0,drawn=0;
for(const z of Object.values(D.ZONES)){
 if(!T.hasLandscape(z)&&!T.bossArena(z))continue;
 w.loadZone(z.id,true);const f=w.terrainField(),air=w.terrainField('fly'),nav=new N.Navigator(w.zone,w.obstacles,'walk',f),a=T.bossArena(z);
 if(T.hasLandscape(z)){
  const l=T.landscapeLayout(z,D.ZONES),l2=T.landscapeLayout(z,D.ZONES),key=JSON.stringify(l.obstacles);assert.equal(key,JSON.stringify(l2.obstacles));assert(!layouts.has(key),z.id+' repeated layout');layouts.add(key);zones++;
  assert(l.paths.length>0&&l.features.length>20);assert.equal(JSON.stringify(w.obstacles.slice(0,l.obstacles.length)),key);
  const first=l.features.find(o=>o.flyPassable&&air.free(o));if(first){assert(!f.free(first));assert(air.free(first));}
  w.render();assert.equal(w.zoneBgArt,'landscape');assert(w.zoneBgCanvas.width<=2048&&w.zoneBgCanvas.height<=2048);const before=w.zoneBgCanvas;w.render();assert.equal(w.zoneBgCanvas,before);drawn++;
 }
 for(const g of z.portals){assert(f.free(g),z.id+' blocked gate');assert(nav.plan(w.player,g).length,z.id+' no gate route');portals++;}
 if(a){arenas++;assert(f.free(a,22),z.id+' boss arena blocked');assert(nav.plan(w.player,a).length,z.id+' no boss path');const e=w.enemies.find(e=>e.boss);assert(e&&Math.hypot(e.x-a.x,e.y-a.y)<2,z.id+' wrong boss home');if(T.hasLandscape(z)){for(let j=0;j<8;j++){const v={x:a.x+Math.cos(j*Math.PI/4)*a.r*.7,y:a.y+Math.sin(j*Math.PI/4)*a.r*.7};assert(f.free(v),z.id+' boss floor obstructed');}for(const mob of w.enemies.filter(e=>!e.boss&&!z.spawns.find(s=>s.catalogId===e.catalogId)?.studioHome))assert(Math.hypot(mob.homeX-a.x,mob.homeY-a.y)>=a.r,z.id+' auto mob spawned inside boss arena');} }
}
assert(zones>=29);assert(arenas>=33);assert(drawn===zones);assert.equal(storage.size,0);
console.log(`PASS: ${Object.keys(D.ZONES).length} maps, ${zones} unique non-repeated layouts, ${arenas} boss areas/actual home and walk routes, ${portals} gate routes, stable background cache, no save writes`);
