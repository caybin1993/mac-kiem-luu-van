import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import assert from 'node:assert/strict';
let calls=[],reduced=false;
function context(){return new Proxy({}, {get(o,k){if(k==='measureText')return s=>({width:String(s).length*6});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});return k in o?o[k]:(...args)=>{calls.push([k,...args]);};},set(o,k,v){o[k]=v;return true;}});}
const ctx=context(),canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>({width:0,height:0,getContext:()=>context()})},localStorage:{getItem:()=>null,setItem(){throw Error('save not allowed')}},Image:class{},matchMedia:()=>({get matches(){return reduced;}}),setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,D=ns('data'),S=ns('state'),T=ns('seamlessTerrain'),M=ns('studioWorldModel'),A=ns('mapMotion'),E=ns('mapEcology');
const local='.studio-data/world.json';if(fs.existsSync(local))M.applyProject(JSON.parse(fs.readFileSync(local,'utf8')).draft);
const total=Object.fromEntries(Object.keys(E.ECOLOGY_LABELS).map(k=>[k,0])),maps={...total};
const bounds=(o,x,y)=>Number.isFinite(o.r)&&Number.isFinite(o.x)?Math.hypot(x-o.x,y-o.y)<=o.r:Number.isFinite(o.x1)&&x>=o.x1&&x<=o.x2&&y>=o.y1&&y<=o.y2;
let zones=0,activeZones=0,max=0;
for(const z of Object.values(D.ZONES)){
 assert(E.ecologyProfile(z).length,'missing profile '+z.id);
 const holder={};entry.namespace.GameWorld.prototype.buildObstacles.call(holder,z,D.ZONES);const obstacles=holder.obstacles,layout=T.hasLandscape(z)?T.landscapeLayout(z,D.ZONES):null;
 const snapshot=JSON.stringify(z),before=JSON.stringify(obstacles);
 const scene=A.createMapMotionScene(z,obstacles,layout?.features||[]).ecology;assert(scene);
 const counts=E.ecologyCounts(scene);if(Object.values(counts).some(n=>n>0))activeZones++;
 for(const [k,n] of Object.entries(counts)){total[k]+=n;if(n)maps[k]++;}
 assert.equal(JSON.stringify(scene),JSON.stringify(A.createMapMotionScene(z,obstacles,layout?.features||[]).ecology),'deterministic');
 // Whole 40-second cycle at 0.5s intervals: fish remain inside actual water, not land/bridges.
 for(const p of scene.byKind.fish)for(let t=0;t<40;t+=.5){const q=E.ecologyPose(p,t);assert(obstacles.some(o=>o.kind==='water'&&bounds(o,q.x,q.y)),z.id+' fish on land');}
 for(const p of scene.byKind.lantern.concat(scene.byKind.smoke))assert(obstacles.some(o=>o.kind==='building'&&bounds(o,p.x,p.y)),z.id+' floating roof prop');
 if(['demonCity','ember','huyet_sa_hoang','u_minh_ma_uyen','ma_mon_quan'].includes(z.id))assert.equal(counts.fish,0);
 calls=[];const d=E.drawEcology(ctx,scene,{x:0,y:0,w:z.w,h:z.h},3);
 for(const [k,n] of Object.entries(d))assert(n<=E.ECOLOGY_BUDGET[k]);
 max=Math.max(max,Object.values(d).reduce((a,b)=>a+b,0));
 calls=[];E.drawEcology(ctx,scene,{x:-9000,y:-9000,w:20,h:20},3);assert.equal(calls.length,0);
 calls=[];E.drawEcology(ctx,scene,null,3,{enabled:false});assert.equal(calls.length,0); const isolated=E.drawEcology(ctx,scene,null,3,{only:'fish'});assert(Object.entries(isolated).every(([k,n])=>k==='fish'||n===0));
 reduced=true;calls=[];A.drawMapMotion(ctx,{profile:{},water:[],falls:[],sources:[],ecology:scene},null,3);assert.equal(calls.length,0);reduced=false;
 assert.equal(JSON.stringify(z),snapshot);assert.equal(JSON.stringify(obstacles),before);zones++;
}
assert.equal(zones,48);assert.equal(Object.keys(E.ECOLOGY_PROFILES).length,48);
assert(Object.values(total).every(n=>n>0),'all six types active');
assert.equal(E.ecologyProfile({id:'village',studio:{background:'test.png'}}).length,0);
assert.equal(E.ecologyProfile({id:'village',studio:{collisionMode:'replace'}}).length,0);
console.log('PASS ecology: '+zones+' profiles; '+activeZones+' maps with actual anchors; total '+JSON.stringify(total)+' map counts '+JSON.stringify(maps)+'; max '+max+' simultaneous groups; water/roof anchors, culling, pause, unchanged map and collision.');
