// Offline-only test: the game modules run in a VM with no fetch or network API.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
let calls=[],reduced=false;
const ctx=new Proxy({}, {get(o,k){if(k==='measureText')return s=>({width:String(s).length*6});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});return k in o?o[k]:(...args)=>{if(['fillRect','drawImage','transform'].includes(k))calls.push([k,...args]);};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map();
const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class{},matchMedia:()=>({get matches(){return reduced;}}),setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,D=ns('data'),S=ns('state'),T=ns('seamlessTerrain'),M=ns('studioWorldModel'),A=ns('mapMotion'),P=ns('mapSignatureArt');
const art={complete:true,naturalWidth:768,naturalHeight:768};ns('landscapeMaterials').primeLandscapeMaterials(art,art);
const local='.studio-data/world.json';const project=fs.existsSync(local)?JSON.parse(fs.readFileSync(local,'utf8')).draft:null;if(project)M.applyProject(project);
assert.equal(Object.keys(A.MAP_MOTION_PROFILES).length,48);
const player=S.createDefaultProfile({name:'Motion QA'});Object.defineProperty(player,'_studioSandbox',{value:true});
const world=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:player,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
let zones=0,props=0,waterMaps=0,falls=0,treeMaps=0,crystalMaps=0,maxParticles=0;
for(const z of Object.values(D.ZONES)){
 assert(A.mapMotionProfile(z),z.id+' missing motion profile');
 P.primeMapSignature(z.id,{complete:true,naturalWidth:192,naturalHeight:192});
 const snapshot=JSON.stringify(z);world.loadZone(z.id,true);
 calls=[];world.resize();world.render();assert(world._mapMotion?.scene,z.id+' runtime scene missing');const live=world._mapMotion;world.render();assert.equal(world._mapMotion,live,z.id+' rebuilt motion scene every frame');
 const obstacles=JSON.stringify(world.obstacles),layout=T.hasLandscape(z)?T.landscapeLayout(z,D.ZONES):null;
 const points=layout?P.signatureLandmarks(z,layout):P.floorSignaturePoints(z,world.obstacles);
 const scene=A.createMapMotionScene(z,world.obstacles,layout?.features,points);assert(scene&&scene.sources.length);
 let stats=A.drawMapMotion(ctx,scene,{x:0,y:0,w:z.w,h:z.h},1,{wide:true});assert(stats.particles<=28&&stats.water<=4&&stats.falls<=1);maxParticles=Math.max(maxParticles,stats.particles);
 if(scene.water.length){waterMaps++;for(const o of scene.water)assert(o.w>0&&o.h>0);}
 if(scene.falls.length){falls++;assert(scene.water.includes(scene.falls[0]));}
 calls=[];const off=A.drawMapMotion(ctx,scene,{x:-10000,y:-10000,w:10,h:10},2);assert.equal(off.water+off.falls+off.particles,0);assert.equal(calls.length,0);
 reduced=true;const stopped=A.drawMapMotion(ctx,scene,null,3);assert.equal(stopped.water+stopped.falls+stopped.particles,0);reduced=false;
 if(layout){const bg=T.buildLandscapeBackground(z,layout);assert(bg.motionProps);props+=bg.motionProps.length;if(bg.motionProps.some(p=>p.visual!=='crystal'))treeMaps++;if(bg.motionProps.some(p=>p.visual==='crystal'))crystalMaps++;
 const list=[];const max=A.pushMotionProps(ctx,z,bg.motionProps,list,{x:0,y:0,w:z.w,h:z.h},3);assert(max<=22);assert.equal(list.length,bg.motionProps.length);calls=[];list.forEach(o=>o.fn());assert.equal(calls.filter(c=>c[0]==='drawImage').length,list.length);
 const staticList=[];A.pushMotionProps(ctx,z,bg.motionProps,staticList,null,0,false);calls=[];staticList.forEach(o=>o.fn());assert.equal(calls.filter(c=>c[0]==='transform').length,0);
 }
 assert.equal(JSON.stringify(world.obstacles),obstacles);assert.equal(JSON.stringify(z),snapshot);zones++;
}
assert.equal(zones,48);assert(props>100&&treeMaps>0&&crystalMaps>0&&waterMaps>0&&falls>0);
assert.equal(A.mapMotionProfile({id:'tea',studio:{background:'custom.png'}}),null);
assert.equal(A.motionTick(1.049),1);assert.equal(A.motionTick(1.051),1.05);
calls=[];A.withMapSway(ctx,12,34,2,()=>{});const skew=calls.find(c=>c[0]==='transform');assert(skew&&Math.abs(skew[3])<.055);
assert.equal(storage.size,0);
console.log(`PASS: ${zones} maps / ${Object.keys(A.MAP_MOTION_PROFILES).length} profiles; ${props} dynamic material props, ${treeMaps} tree maps, ${crystalMaps} crystal maps, ${waterMaps} water maps, ${falls} waterfall maps; max ${maxParticles} preview particles; culling, reduced motion, static pause, unchanged collision/save`);
