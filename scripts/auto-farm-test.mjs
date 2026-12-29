import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx=new Proxy({}, {get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map();
let seed=20261229;const math=Object.create(Math);math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const env=vm.createContext({console,Math:math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class {},setTimeout,clearTimeout});
const cache=new Map();
function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace;

const model=ns('studioWorldModel'),state=ns('state'),farm=ns('autoFarm'),data=ns('data');
const project=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')).draft;
// Add the model to the same VM so calculations and the runtime share identities.
const balance=mod('src/studioBalanceModel.js');await balance.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await balance.evaluate();
const bench=balance.namespace.benchmarkProfile;
model.applyProject(project);
const make=(id,wid='sword')=>{
 const m=model.getMap(project,id),{profile}=bench(project,m,wid);
 profile._skillProgression=project.skillProgression;
 profile.zoneId='village';profile.bagCapacity=200;
 const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
 w.studioCombat=project.combat;w.studioContent=project.content;w.resize();w.loadZone(id,true);
 const st=state.computeStats(profile);w.player.hp=st.maxHp;w.player.mp=st.maxMp;
 return {w,profile,st};
};
{
 const {w,profile,st}=make('pine');
 const cfg=farm.ensureAutoFarm(profile);
 assert.equal(farm.ensureAutoFarm(profile),cfg);
 cfg.targetMode='normal';cfg.zoneId='auto';assert.equal(profile.autoFarm.targetMode,'normal');
 assert(!farm.farmable(data.ZONES.trang_vien));assert(!farm.farmable(data.ZONES.swordTomb));
 assert.equal(w.startAutoFarm('originPrismCourt'),false);
 assert(w.startAutoFarm('pine'));assert(w.autoHunt&&w.autoFarmMode);
 w.player.hp=st.maxHp*.30;w.update(.05);
 assert(w.zone.safe&&!w.autoHunt&&!w.autoFarmMode&&w.player.defeatTimer===0);
 assert(w.startAutoFarm('pine'));if(w.autoTravel){w.toggleAutoHunt(false);assert(!w.autoTravel);}
 w.loadZone('pine',true);w.player.hp=st.maxHp;assert(w.startAutoFarm('pine'));
 const bag=profile.bag;profile.bagCapacity=1;bag.push({uid:'keep',rarityIdx:8,locked:true});
 const d={kind:'gear',age:1,gear:{uid:'new',rarityIdx:8,name:'Quý hiếm'},x:w.player.x,y:w.player.y};
 assert.equal(w.collectDrop(d),false);assert(d.farmBlocked);assert.equal(profile.bag[0].uid,'keep');assert(!w.autoHunt);
 assert.equal(farm.salvageFarmJunk(profile).count,0);
 profile.bag.length=0;assert.notEqual(w.collectDrop(d),false);assert.equal(profile.bag[0].uid,'new');
}
{
 const {w}=make('originPrismCourt','sword');
 w.loadZone('village',true);
 assert(w.startAutoFarm('originPrismCourt'));
 assert(w.autoTravel?.autoFarm||w.autoFarmMode,'farm flag survives cross-realm route');
 if(w.autoTravel){w.toggleAutoHunt(false);assert(!w.autoTravel);}
 w.loadZone('village',true);
 assert(w.beginQuestFlight('originPrismCourt',{autoQuest:false,autoFarm:true}));
 assert(w.autoHunt&&w.autoFarmMode&&!w.autoQuestMode);
}
let actual=[];
const prepared=process.argv.includes('--prepared');
for(const [id,wid] of [['pine','sword'],['tea','bow'],['marsh','staff'],['valley','claw'],['moonLake','spear'],['bronzeCourt','fist'],['cloudTerrace','fan'],['ancientSwords','scythe'],['astralPalace','umbrella'],['nineHeavens','brush'],['dawnSealTerrace','zither'],['glassTideBasin','banner'],['originPrismCourt','blade']]){
 const {w,profile,st}=make(id,wid);
 const cfg=farm.ensureAutoFarm(profile);cfg.targetMode='normal';cfg.useSkills=true;
 if(prepared){profile.autoHeal??={};profile.autoHeal.hp={enabled:true,threshold:65,tier:0,autoBuy:false};profile.autoHeal.mp={enabled:true,threshold:35,tier:0,autoBuy:false};profile.items.hpPot=20;profile.items.mpPot=20;}
 assert(w.startAutoFarm(id),id+' '+wid+' CP '+st.cp);
 let min=1,death=false,seconds=0;
 for(let i=0;i<1200;i++){
  w.update(.05);seconds+=.05;min=Math.min(min,w.player.hp/state.computeStats(profile).maxHp);
  if(w.player.defeatTimer>0){death=true;break;}
  if(!w.autoHunt&&!w.autoTravel)break;
 }
 assert(!death,id+' '+wid+' defeated');
 actual.push({id,wid,kills:w._farmKills||0,hp:Math.round(min*100),seconds:Math.round(seconds),retreat:w.zone.safe,hpPillsRemaining:prepared?(profile.items.hpPot||0):0});
}
assert(actual.every(r=>r.kills>0),'every tested weapon must kill during farm');
assert.equal(storage.size,0,'sandbox writes no save');
console.log(JSON.stringify(actual,null,2));
console.log('PASS actual GameWorld 13 weapons: farm start, CP gate, protected zones, cancellation, low HP, rare loot, no writes.');
