// Exercise the real GameWorld.update and navigation in memory; no browser save is accessed.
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
const {CollisionField,PLAYER_RADIUS,isRect}=ns('collision');
const {Navigator}=ns('navigation');
const profile=ns('state').createDefaultProfile({name:'Collision Test'});
profile.mounts={unlocked:['fox'],equipped:'fox',mounted:false,levels:{fox:1}};
let opened='';
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile,onHudSync(){},onLootLog(){},onOpenModal(id){opened=id;},onAlert(){}});
const pos=()=>({x:w.player.x,y:w.player.y});
const place=p=>{Object.assign(w.player,{x:p.x,y:p.y,vx:0,vy:0,dashActive:0});w.moveTarget=null;w.keys.clear();w.joyVec={x:0,y:0};};
const mode=fly=>{if(w.isFlyingOnSword()!==fly)w.toggleMount();assert.equal(w.movementMode(),fly?'fly':'walk');};
function walkCross(kind,canFly){
 const ground=w.terrainField('walk'),air=w.terrainField('fly');
 // Select a real map obstacle with an accessible starting point and clear opposite side.
 for(const o of ground.obstacles.filter(o=>o.kind===kind)){
  const cx=isRect(o)?(o.x1+o.x2)/2:o.x,cy=isRect(o)?(o.y1+o.y2)/2:o.y;
  const rx=isRect(o)?(o.x2-o.x1)/2:o.r,ry=isRect(o)?(o.y2-o.y1)/2:o.r;
  for(const [axis,half,key] of [['x',rx,'KeyD'],['y',ry,'KeyS']]){
   if(half>150)continue;
   const a={x:cx,y:cy},b={x:cx,y:cy};a[axis]-=half+PLAYER_RADIUS+10;b[axis]+=half+PLAYER_RADIUS+10;
   if(!ground.free(a)||!ground.free(b)||ground.clear(a,b)||air.clear(a,b)!==canFly)continue;
   return {a,b,axis,key,o,center:{x:cx,y:cy}};
  }
 }
 throw Error('No valid real-map cross test for '+kind);
}
function drive(c,fly){
 mode(fly);place(c.a);w.keys.add(c.key);const field=w.terrainField();
 for(let i=0;i<120;i++){
  w.update(.05);assert.equal(w.zone.id,'village');assert(field.free(w.player),`invalid ${w.movementMode()} position ${JSON.stringify(pos())}`);
  if(w.player[c.axis]>=c.b[c.axis]-4)break;
 }
 w.keys.clear();return pos();
}
// Actual village house, water ring and tree; no synthetic substitution.
w.loadZone('village',true);
const house=walkCross('building',false),water=walkCross('water',true),tree=walkCross('tree',true);
for(const c of [house,water,tree]){
 const grounded=drive(c,false);assert(grounded[c.axis]<c.center[c.axis],`walk crossed ${c.o.kind}`);
 const flown=drive(c,true);
 if(c===house)assert(flown[c.axis]<c.center[c.axis],'flight crossed building');
 else assert(flown[c.axis]>=c.b[c.axis]-4,`flight did not cross ${c.o.kind}`);
}
console.log('PASS: real GameWorld keyboard movement blocks houses/water/trees on foot; flight crosses water/trees but not buildings');

// A wall contact allows motion along the wall, and a thin obstacle cannot be tunneled through.
mode(false);const ground=w.terrainField('walk');let slide=null;
for(const o of ground.obstacles.filter(o=>o.kind==='building'&&isRect(o)&&o.y2-o.y1>85)){
 const a={x:o.x1-PLAYER_RADIUS-2,y:o.y1+35},b={x:o.x1-PLAYER_RADIUS-2,y:o.y1+65};
 if(ground.clear(a,b)&&!ground.clear(a,{x:a.x+30,y:a.y})){slide={a,b,o};break;}
}
assert(slide,'no real wall slide sample');place(slide.a);w.keys.add('KeyD');w.keys.add('KeyS');for(let i=0;i<9;i++){w.update(.05);assert(ground.free(w.player));}w.keys.clear();
assert(w.player.y>slide.a.y+12,'must slide along wall');assert(w.player.x<=slide.o.x1-PLAYER_RADIUS+.1,'must not enter wall');
const z={w:600,h:600,spawn:{x:100,y:100}},thin={x1:300,y1:65,x2:304,y2:535,kind:'building'},f=new CollisionField(z,[thin]);
const fast=f.move({x:200,y:310},250,0);assert(fast.x<285.01&&f.free(fast),'swept dash crossed thin wall');
const edge=new CollisionField(z,[],'fly').move({x:300,y:300},1000,1000);assert.equal(edge.x,558);assert.equal(edge.y,550);
console.log('PASS: real diagonal wall slide, swept high-speed movement, map bounds');

// Dismount at an actual water coordinate; no overlap, route reset, old save fields intact.
mode(true);place(water.center);assert(w.terrainField('fly').free(w.player));assert(!w.terrainField('walk').free(w.player));
const overWater={x:w.player.x,y:w.player.y};
const landingPreview=w.mountLandingPoint(true);
assert(w.terrainField('walk').free(landingPreview));
assert.deepEqual({x:w.player.x,y:w.player.y},overWater,'preview must not move the flying player');
assert(w.isFlyingOnSword());
const savedMounts=JSON.stringify(profile.mounts),source=w.obstacles;w.toggleMount();
assert.deepEqual([w.player.x,w.player.y],[landingPreview.x,landingPreview.y],'stationary preview agrees with actual landing');
assert(!w.isFlyingOnSword());assert(w.terrainField('walk').free(w.player));assert(w.obstacles===source,'colliders must not be globally disabled');
assert(Math.hypot(w.player.x-water.center.x,w.player.y-water.center.y)<155,'landing should stay near water');
assert.deepEqual(JSON.parse(JSON.stringify(profile.mounts)),{...JSON.parse(savedMounts),mounted:false});
mode(true);place(water.a);
w._landingGuideTap={x:120,y:150,point:water.b,zone:w.zone};
assert.equal(w.tapLandingGuide(160,150),false);
assert.equal(w.tapLandingGuide(120,150),true);
assert.ok(w.moveTarget?.landingGuide);
for(let i=0;i<120&&w.moveTarget;i++)w.update(.05);
assert.equal(w.moveTarget,null);
assert.ok(Math.hypot(w.player.x-water.b.x,w.player.y-water.b.y)<.01);
assert(w.isFlyingOnSword(),'guided flight must leave the sword mounted');
w.toggleMount();
assert(!w.isFlyingOnSword());
console.log('PASS: điểm chạm mũi tên, tự bay qua nước đến đúng đích và thu kiếm bằng tay');
const overlap=new CollisionField(z,[{x1:220,y1:180,x2:310,y2:350,flyPassable:true},{x:300,y:320,r:55,flyPassable:true}]);
const landing=overlap.nearest({x:285,y:320});assert(landing&&overlap.free(landing));
const cap=new Navigator(z,[{x1:280,y1:150,x2:320,y2:450,flyPassable:true}]);const capAir=new Navigator(z,cap.obstacles,'fly');
const start={x:150,y:300},end={x:450,y:300},route=cap.plan(start,end);assert(route.length>1);let prev=start;for(const point of route){assert(cap.clear(prev,point));prev=point;}assert.equal(capAir.plan(start,end).length,1);
console.log('PASS: nearest legal landing, overlapping terrain, unchanged mount save schema, walk/fly A* rectangle routing');

// Walk both gates through the real world.update (not teleport calls).
mode(false);w.loadZone('village',true);const v=w.zone.portals.find(p=>p.target==='trang_vien');
assert(w.terrainField().free(v));assert(new Navigator(w.zone,w.obstacles).plan(w.player,v).length);
function walkPortal(portal,expected){w.moveTarget={x:portal.x,y:portal.y};for(let i=0;i<1200&&w.zone.id!==expected;i++){w.update(.05);assert(w.terrainField().free(w.player));}assert.equal(w.zone.id,expected);}
walkPortal(v,'trang_vien');const garden=ns('garden'),gfield=w.terrainField();assert.equal(garden.GARDEN_PLOT_COORDS.length,12);
for(let i=0;i<12;i++){
 const p=garden.GARDEN_PLOT_COORDS[i];assert(gfield.free(p));assert(new Navigator(w.zone,w.obstacles).plan(w.player,p).length);assert(garden.handleGardenClick(w,p.x,p.y));assert.equal(w._gardenModalState.plotIdx,i);assert.equal(opened,'garden');
}
// Cross the actual wooden bridge eastward, with pond water blocking immediately north/south.
const bridgeStart={x:180,y:495},bridgeEnd={x:565,y:495};assert(gfield.clear(bridgeStart,bridgeEnd));
place(bridgeStart);w.keys.add('KeyD');for(let i=0;i<180&&w.player.x<bridgeEnd.x;i++){w.update(.05);assert(gfield.free(w.player));}w.keys.clear();assert(w.player.x>=bridgeEnd.x,'bridge movement failed');
assert(gfield.free({x:1590,y:355}),'pavilion stairs are walkable');
walkPortal(w.zone.portals.find(p=>p.target==='village'),'village');assert(w.terrainField().free(w.player));assert(Math.hypot(w.player.x-v.x,w.player.y-v.y)>28,'return must not immediately re-enter gate');
console.log('PASS: actual walk through both village/garden gates, all 12 plots clickable/reachable, bridge & pavilion stairs, safe return');

// New village illustration is 1800x1800, not the old tiled 864x1152 art.
w.loadZone('village',true);const vf=w.terrainField();
for(const [a,b] of [[{x:110,y:900},{x:300,y:900}],[{x:1500,y:900},{x:1690,y:900}],[{x:900,y:115},{x:900,y:700}],[{x:900,y:1170},{x:900,y:1680}]]){
 assert(vf.clear(a,b),'village bridge or central approach blocked');
}
// Existing map routes remain possible from their initial spawn to every portal.
const allZones=Object.values(ns('data').ZONES);let count=0,portals=0;
for(const z of allZones){
 if(!z.portals.length)continue;
 w.loadZone(z.id,true);const n=new Navigator(w.zone,w.obstacles),field=w.terrainField();assert(field.free(w.player));count++;
 for(const p of w.zone.portals){assert(field.free(p),`${z.id} blocked portal ${p.target}`);assert(n.plan(w.player,p).length,`${z.id} inaccessible portal ${p.target}`);portals++;}
 for(const origin of allZones)for(const p of origin.portals)if(p.target===z.id){const arrival=field.nearest({x:p.tx,y:p.ty});assert(arrival&&field.free(arrival),`invalid arrival ${origin.id} -> ${z.id}`);}
}
console.log(`PASS: both village bridges and central approaches, legal arrival points and ${portals} portal routes in ${count} maps`);
