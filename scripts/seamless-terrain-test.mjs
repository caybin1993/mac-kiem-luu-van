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
const materials=ns('landscapeMaterials');for(const file of Object.values(materials.MATERIAL_ASSETS)){const png=fs.readFileSync(file);assert.equal(png.toString('ascii',1,4),'PNG');assert.equal(png.readUInt32BE(16),768);assert.equal(png.readUInt32BE(20),768);}
const fakeArt={complete:true,naturalWidth:768,naturalHeight:768};materials.primeLandscapeMaterials(fakeArt,fakeArt);assert.equal(materials.landscapeMaterialRevision(),3);
for(const spec of Object.values(T.LANDSCAPES)){const s=materials.landscapeMaterialSpec(spec);for(const index of Object.values(s))assert(index>=0&&index<16);assert(materials.drawMaterialProp(ctx,spec,'pillar',100,100,40));}
assert.equal(materials.landscapeMaterialSpec(T.LANDSCAPES.dawnSealTerrace).ground,9);
assert.equal(fs.readdirSync('assets/terrain/realm-materials').filter(f=>f.endsWith('.png')).length,16);assert.equal(fs.readdirSync('assets/props/realm-materials').filter(f=>f.endsWith('.png')).length,16);
const atlas=fs.readFileSync(T.REALM_ARENA_ASSET);assert.equal(atlas.toString('ascii',1,4),'PNG');assert.equal(atlas.readUInt32BE(16),768);assert.equal(atlas.readUInt32BE(20),768);
T.primeRealmArena({complete:true,naturalWidth:768,naturalHeight:768});
for(const [id,cell] of [['pine',0],['dewGrove',1],['heavenIsle',2],['u_minh_ma_uyen',3]]){const z=D.ZONES[id];assert.equal(T.realmArenaCell(z),cell);let args;const painter={save(){},restore(){},drawImage(...a){args=a;}};assert(T.drawRealmArena(painter,z));assert.equal(args[1],cell%2*384);assert.equal(args[2],Math.floor(cell/2)*384);assert(!T.drawRealmArena(painter,z,{x:-5000,y:-5000,w:100,h:100}));}
const local='.studio-data/world.json';const project=!process.argv.includes('--base')&&fs.existsSync(local)?JSON.parse(fs.readFileSync(local,'utf8')).draft:null;if(project)M.applyProject(project);
const p=S.createDefaultProfile({name:'Terrain QA'});Object.defineProperty(p,'_studioSandbox',{value:true});p.realmIdx=14;
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
const layouts=new Set();let zones=0,arenas=0,portals=0,drawn=0,npcs=0,roadGates=0,roadNpcs=0,roadArenas=0;
function touchesRoad(layout,point){
 return layout.paths.some((line,i)=>line.slice(1).some((b,j)=>{
  const a=line[j],dx=b.x-a.x,dy=b.y-a.y,length2=dx*dx+dy*dy;
  const t=length2?Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/length2)):0;
  return Math.hypot(point.x-a.x-dx*t,point.y-a.y-dy*t)<=layout.roadWidths[i]/2;
 }));
}
const signatures=ns('mapSignatureArt');let tallCount=0,floorCount=0,decorCount=0;const artFiles=new Set();
for(const z of Object.values(D.ZONES)){
 const entry=signatures.MAP_SIGNATURES[z.id];assert(entry,`No signature catalog for ${z.id}`);assert(!artFiles.has(entry.asset));artFiles.add(entry.asset);
 const png=fs.readFileSync(entry.asset);assert.equal(png.toString('ascii',1,4),'PNG');assert.equal(png.readUInt32BE(16),192);assert.equal(png.readUInt32BE(20),192);assert.equal(png[25],6,'RGBA '+z.id);
 signatures.primeMapSignature(z.id,{complete:true,naturalWidth:192,naturalHeight:192});w.loadZone(z.id,true);
 const points=T.hasLandscape(z)?signatures.signatureLandmarks(z,T.landscapeLayout(z,D.ZONES)):signatures.floorSignaturePoints(z,w.obstacles);assert(points.length,`No signature placement in ${z.id}`);
 for(const point of points){assert(signatures.drawMapSignature(ctx,z,point));assert(!signatures.drawMapSignature(ctx,z,point,{x:-8000,y:-8000,w:5,h:5}));if(entry.kind==='tall')assert(!w.terrainField().free(point),z.id+' tall signature must occupy obstacle');else assert(w.terrainField().free(point,point.size*.5+15),z.id+' decorative floor inaccessible');decorCount++;}
 if(entry.kind==='tall')tallCount++;else floorCount++;
}
console.log(`PASS: ${artFiles.size} distinct RGBA landmarks, ${tallCount} obstacle-backed maps, ${floorCount} floor-ornament maps, ${decorCount} clear placements`);
for(const z of Object.values(D.ZONES)){
 if(!T.hasLandscape(z)&&!T.bossArena(z)&&!z.npcs?.length)continue;
 w.loadZone(z.id,true);const f=w.terrainField(),air=w.terrainField('fly'),nav=new N.Navigator(w.zone,w.obstacles,'walk',f),a=T.bossArena(z);
 if(T.hasLandscape(z)){
  const l=T.landscapeLayout(z,D.ZONES),l2=T.landscapeLayout(z,D.ZONES),key=JSON.stringify(l.obstacles);assert.equal(key,JSON.stringify(l2.obstacles));assert(!layouts.has(key),z.id+' repeated layout');layouts.add(key);zones++;
  assert(l.paths.length>0&&l.features.length>20);assert.equal(JSON.stringify(w.obstacles.slice(0,l.obstacles.length)),key);
  assert(touchesRoad(l,z.spawn),z.id+' road misses spawn');
  for(const g of z.portals){assert(touchesRoad(l,g),z.id+' road misses gate '+g.label);roadGates++;}
  for(const npc of z.npcs){assert(touchesRoad(l,npc),z.id+' road misses NPC '+npc.name);roadNpcs++;}
  if(a){assert(touchesRoad(l,a),z.id+' road misses arena');roadArenas++;}
  const first=l.features.find(o=>o.flyPassable&&air.free(o));if(first){assert(!f.free(first));assert(air.free(first));}
  w.render();assert.equal(w.zoneBgArt,'landscape');assert(w.zoneBgCanvas.width<=2048&&w.zoneBgCanvas.height<=2048);assert.equal(w.zoneBgCanvas.landscapeMaterialRevision,3);const before=w.zoneBgCanvas;w.render();assert.equal(w.zoneBgCanvas,before);drawn++;
 }
 for(const g of z.portals){
  assert(f.free(g),z.id+' blocked gate');
  const end=nav.plan(w.player,g).at(-1);
  assert(end&&Math.hypot(end.x-g.x,end.y-g.y)<20,z.id+' route stops before gate');
  portals++;
 }
 for(const npc of z.npcs){
  const end=nav.plan(w.player,npc).at(-1);
  assert(end&&Math.hypot(end.x-npc.x,end.y-npc.y)<36,z.id+' route stops outside NPC reach '+npc.name);
  npcs++;
 }
 if(a){arenas++;assert(f.free(a,22),z.id+' boss arena blocked');assert(nav.plan(w.player,a).length,z.id+' no boss path');const e=w.enemies.find(e=>e.boss);assert(e&&Math.hypot(e.x-a.x,e.y-a.y)<2,z.id+' wrong boss home');if(T.hasLandscape(z)){for(let j=0;j<8;j++){const v={x:a.x+Math.cos(j*Math.PI/4)*a.r*.7,y:a.y+Math.sin(j*Math.PI/4)*a.r*.7};assert(f.free(v),z.id+' boss floor obstructed');}for(const mob of w.enemies.filter(e=>!e.boss&&!z.spawns.find(s=>s.catalogId===e.catalogId)?.studioHome))assert(Math.hypot(mob.homeX-a.x,mob.homeY-a.y)>=a.r,z.id+' auto mob spawned inside boss arena');} }
}
assert.equal(zones,Object.values(D.ZONES).filter(T.hasLandscape).length);
assert.equal(arenas,Object.values(D.ZONES).filter(z=>T.bossArena(z)).length);
assert(drawn===zones);assert.equal(storage.size,0);
console.log(`PASS: ${Object.keys(D.ZONES).length} maps, ${zones} unique non-repeated layouts, ${arenas} boss areas/actual home and walk routes, ${portals} gate routes, stable background cache, no save writes`);
console.log(`Đạt: đến vùng tương tác của ${npcs} NPC. Mặt đường sinh tự động nối ${roadGates} cổng, ${roadNpcs} NPC và ${roadArenas} đài boss.`);
