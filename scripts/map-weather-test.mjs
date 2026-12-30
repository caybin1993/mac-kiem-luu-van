import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import assert from 'node:assert/strict';
let calls=[],gradients=0;
function context(){return new Proxy({}, {get(o,k){if(k==='measureText')return s=>({width:String(s).length*6});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>{gradients++;return{addColorStop(){}}};return k in o?o[k]:(...args)=>calls.push([k,...args]);},set(o,k,v){o[k]=v;return true;}});}
const ctx=context(),canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>({width:0,height:0,getContext:()=>context()})},localStorage:{getItem:()=>null,setItem(){throw Error('save not allowed')}},Image:class{},matchMedia:()=>({matches:false}),setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,D=ns('data'),S=ns('state'),M=ns('studioWorldModel'),W=ns('mapWeather'),L=ns('mapDaylight');
const local='.studio-data/world.json';if(fs.existsSync(local))M.applyProject(JSON.parse(fs.readFileSync(local,'utf8')).draft);
assert.equal(Object.keys(W.WEATHER_PROFILES).length,48);
assert.equal(M.buildRuntimeMap({...M.fromBase('frost'),visualWeather:'snow'}).studio.visualWeather,'snow');
assert.equal(W.resolveVisualWeather({id:'frost'},{preview:'rain'}).restricted,true);
assert.equal(W.resolveVisualWeather({id:'frost'},{preview:'snow'}).kind,'snow');
assert.equal(W.resolveVisualWeather({id:'village',studio:{visualWeather:'rain'}},{preview:'mist'}).kind,'mist');
assert.equal(W.resolveVisualWeather({id:'village',studio:{weather:'rain'}},{index:0}).kind,'rain');
const art={complete:true,naturalWidth:768,naturalHeight:768};ns('landscapeMaterials').primeLandscapeMaterials(art,art);
const profile=S.createDefaultProfile({name:'Weather QA'});Object.defineProperty(profile,'_studioSandbox',{value:true});
const world=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
const kinds=new Set(),weatherBefore=JSON.stringify(D.WEATHER_CYCLE);let maps=0,checks=0,maxMobile=0,maxWide=0,bolts=0;
const count=s=>s.rain+s.snow+s.ash+s.dust;
for(const z of Object.values(D.ZONES)){
 assert(W.WEATHER_PROFILES[z.id],z.id);
 const snapshot=JSON.stringify(z),view={x:z.w/4,y:z.h/4,w:z.w/2,h:z.h/2};
 for(let index=0;index<4;index++)for(const remaining of [90,86,60]){
  const state=W.resolveVisualWeather(z,{index,remaining});kinds.add(state.kind);
  assert(Math.abs(state.layers.reduce((n,l)=>n+l.weight,0)-1)<.003);
  const light=L.dayLightAt(z,{index,remaining});calls=[];
  const s=W.drawWeatherField(ctx,z,state,view,9.36,light);maxMobile=Math.max(maxMobile,count(s));
  assert(count(s)<=W.WEATHER_BUDGET.particles&&s.mist<=3&&s.bolt<=1);bolts+=s.bolt;
  if(state.profile==='cave'||state.profile==='cold'||state.profile==='inferno')assert.equal(s.rain,0);
  const wide=W.drawWeatherField(ctx,z,state,{x:0,y:0,w:z.w,h:z.h},9.36,light,{wide:true});maxWide=Math.max(maxWide,count(wide));assert(count(wide)<=62&&wide.mist<=4);
  const still=W.drawWeatherField(ctx,z,state,view,9.36,light,{animate:false});assert.equal(count(still)+still.bolt,0);
  const outside=W.drawWeatherField(ctx,z,state,{x:-10000,y:-10000,w:10,h:10},9.36,light);assert.equal(count(outside)+outside.mist+outside.bolt,0);checks++;
 }
 world.loadZone(z.id,true);world.weatherIdx=2;world.weatherTimer=60;world.isNight=true;world.resize();calls=[];world.render();assert.equal(world.getCurrentWeather().id,z.studio?.weather&&z.studio.weather!=='auto'?z.studio.weather:D.WEATHER_CYCLE[2].id);
 assert.equal(JSON.stringify(z),snapshot);maps++;
}
assert.equal(maps,48);assert.equal(kinds.size,7);assert(bolts>0);assert.equal(JSON.stringify(D.WEATHER_CYCLE),weatherBefore);
let pulses=0;for(let i=0;i<1100;i++)if(W.stormPulse(i/100)>0)pulses++;assert(pulses<=74);
const g=gradients;W.drawWeatherField(ctx,{id:'village',w:1000,h:1000},W.resolveVisualWeather({id:'village'},{preview:'mist'}),null,1,{night:0});assert.equal(gradients,g);
console.log('PASS: '+maps+' runtime map renders; '+checks+' climate/transitions; '+kinds.size+' weather types; max mobile '+maxMobile+'/44, Studio '+maxWide+'/62; '+bolts+' lightning checks; no weather rules or map data changed.');
