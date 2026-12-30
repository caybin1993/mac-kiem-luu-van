import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import assert from 'node:assert/strict';
let calls=[],reduced=false,gradients=0;
function context(){return new Proxy({}, {get(o,k){if(k==='measureText')return s=>({width:String(s).length*6});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>{gradients++;return{addColorStop(){}}};return k in o?o[k]:(...args)=>calls.push([k,...args]);},set(o,k,v){o[k]=v;return true;}});}
const ctx=context(),canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>({width:0,height:0,getContext:()=>context()})},localStorage:{getItem:()=>null,setItem(){throw Error('save not allowed')}},Image:class{},matchMedia:()=>({get matches(){return reduced;}}),setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,D=ns('data'),S=ns('state'),T=ns('seamlessTerrain'),M=ns('studioWorldModel'),A=ns('mapMotion'),E=ns('mapEcology'),L=ns('mapDaylight');
const local='.studio-data/world.json';if(fs.existsSync(local))M.applyProject(JSON.parse(fs.readFileSync(local,'utf8')).draft);
const z0={id:'village',w:1800,h:1800,spawn:{x:900,y:950}};
assert.equal(L.dayLightAt(z0,{index:0,remaining:90}).phase,'dawn');
assert.equal(L.dayLightAt(z0,{index:0,remaining:60}).phase,'day');
assert.equal(L.dayLightAt(z0,{index:1,remaining:9}).phase,'dusk');
assert.equal(L.dayLightAt(z0,{index:2,remaining:90}).phase,'night');
assert.equal(L.dayLightAt(z0,{index:1,remaining:0}).night,L.dayLightAt(z0,{index:2,remaining:90}).night);
assert.equal(L.dayLightAt(z0,{index:3,remaining:0}).night,L.dayLightAt(z0,{index:0,remaining:90}).night);
assert.equal(L.dayLightAt({...z0,studio:{dayNight:'day'}},{index:2}).night,0);
assert.equal(L.dayLightAt({...z0,studio:{dayNight:'night'}},{index:0}).night,1);
assert.equal(L.studioDayLight({...z0,studio:{dayNight:'day'}},0,'night').night,1);
assert.equal(L.studioDayLight(z0,6,'auto').phase,'day');
let last=1;for(let t=0;t<=18;t+=.25){const v=L.dayLightAt(z0,{index:0,remaining:90-t}).night;assert(v<=last+1e-8);last=v;}
last=0;for(let t=18;t>=0;t-=.25){const v=L.dayLightAt(z0,{index:1,remaining:t}).night;assert(v>=last-1e-8);last=v;}
let maps=0,fireflyMaps=0,lanternMaps=0,roosts=0,fireflies=0,maxLights=0;
const art={complete:true,naturalWidth:768,naturalHeight:768};ns('landscapeMaterials').primeLandscapeMaterials(art,art);
const player=S.createDefaultProfile({name:'Daylight QA'});Object.defineProperty(player,'_studioSandbox',{value:true});
const world=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:player,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
for(const z of Object.values(D.ZONES)){
 const holder={};entry.namespace.GameWorld.prototype.buildObstacles.call(holder,z,D.ZONES);const obstacles=holder.obstacles,layout=T.hasLandscape(z)?T.landscapeLayout(z,D.ZONES):null;
 const snapshot=JSON.stringify(z),before=JSON.stringify(obstacles);
 const scene=A.createMapMotionScene(z,obstacles,layout?.features||[]);assert(scene.nightLife);
 const day=L.dayLightAt(z,{preview:'day'}),dusk=L.dayLightAt(z,{preview:'dusk'}),night=L.dayLightAt(z,{preview:'night'});
 assert(night.shade>=day.shade&&night.shade<=.30&&dusk.warmAlpha>0);assert.equal(night.night,1);
 const view={x:0,y:0,w:z.w,h:z.h};
 const nightStats=E.drawEcology(ctx,scene.ecology,view,3,{light:night});assert.equal(nightStats.bird,0);assert.equal(nightStats.butterfly,0);
 for(const p of scene.ecology.byKind.bird){if(!p.roost)continue;roosts++;const q=E.ecologyPose(p,2,night);assert.equal(q.alpha,0);assert(Math.hypot(q.x-p.roost.x,q.y-p.roost.y)<1e-6);}
 if(scene.nightLife.fireflies.length){fireflyMaps++;fireflies+=scene.nightLife.fireflies.length;assert(scene.ecology.profile.includes('butterfly'));}
 if(scene.ecology.byKind.lantern.length)lanternMaps++;
 const stats=L.drawNightLights(ctx,scene,view,3,night);assert(stats.lantern<=L.NIGHT_LIGHT_BUDGET.lantern&&stats.firefly<=L.NIGHT_LIGHT_BUDGET.firefly);maxLights=Math.max(maxLights,stats.lantern+stats.firefly);
 const daytime=L.drawNightLights(ctx,scene,view,3,day);assert.equal(daytime.lantern+daytime.firefly,0);
 const still=L.drawNightLights(ctx,scene,view,3,night,{animate:false});assert.equal(still.firefly,0);
 const isolated=L.drawNightLights(ctx,scene,view,3,night,{only:'firefly'});assert.equal(isolated.lantern,0);
 const outside=L.drawNightLights(ctx,scene,{x:-10000,y:-10000,w:10,h:10},3,night);assert.equal(outside.lantern+outside.firefly,0);
 calls=[];L.drawDaylightTint(ctx,z,night,{x:0,y:0,w:100,h:100});assert(calls.some(c=>c[0]==='fillRect'));
 assert.equal(JSON.stringify(z),snapshot);assert.equal(JSON.stringify(obstacles),before);
 // Execute actual GameWorld.render with forced visual clock at dusk/night; the
 // isolated context has no external network or save API.
 world.loadZone(z.id,true);world.weatherIdx=1;world.weatherTimer=9;world.isNight=false;world.resize();calls=[];world.render();
 world.weatherIdx=2;world.weatherTimer=90;world.isNight=true;calls=[];world.render();
 assert.equal(JSON.stringify(z),snapshot);maps++;
}
assert.equal(maps,48);assert(roosts>0&&fireflyMaps>0&&lanternMaps>0&&maxLights>0);
const g=gradients;L.drawNightLights(ctx,A.createMapMotionScene(z0,[{kind:'building',x1:300,y1:250,x2:600,y2:420},{kind:'tree',x:690,y:745,r:34}]),null,3,L.dayLightAt(z0,{preview:'night'}));assert.equal(gradients,g,'glow gradients rebuilt in frame');
console.log('PASS: '+maps+' runtime maps at dusk/night; fireflies '+fireflies+' anchors / '+fireflyMaps+' maps; '+lanternMaps+' lantern maps; '+roosts+' bird resting anchors; max '+maxLights+' light groups; phases, overrides, culling, pause, unchanged data.');
