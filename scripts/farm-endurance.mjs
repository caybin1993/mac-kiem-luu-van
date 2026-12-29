import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {isMainThread,Worker,parentPort,workerData} from 'node:worker_threads';
import {createHash} from 'node:crypto';
import {availableParallelism} from 'node:os';
const weapons=['sword','blade','staff','bow','spear','umbrella','brush','scythe','fist','fan','zither','banner','claw'];
const file='.studio-data/farm-endurance.json';
const read=()=>JSON.parse(fs.readFileSync('.studio-data/world.json','utf8'));
const hash=p=>createHash('sha256').update(JSON.stringify(p)).digest('hex');
const duration=1800,step=.05,seedBase=20261229;
if(isMainThread){
 const st=read(),mapId=process.argv.find(a=>a.startsWith('--map='))?.slice(6)||'bronzeCourt',variant=process.argv.includes('--practical')?'practical':process.argv.includes('--tuned')?'tuned':'baseline';
 const practical=variant==='practical',stock=practical?20:600,capacity=practical?60:2400;
 const project=st.draft;let report={schema:1,revision:st.revision,projectHash:hash(project),mapId,duration,step,variant,seed:seedBase,startedAt:new Date().toISOString(),status:'running',rows:[],progress:{},settings:{hpInitial:stock,mpInitial:stock,hpThreshold:65,mpThreshold:35,autoBuy:false,bagCapacity:capacity,normalBagCapacity:60,pickupFilter:practical?'rarity>=3':'all',useOwnedPills:practical,autoSalvage:false,autoSwitchDual:false,mode:'normal'},errors:[]};
 const output=practical?'.studio-data/farm-endurance-practical.json':variant==='tuned'?file:'.studio-data/farm-endurance-baseline.json';
 if(process.argv.includes('--resume')&&fs.existsSync(output)){const old=JSON.parse(fs.readFileSync(output));assert.equal(old.projectHash,report.projectHash);assert.equal(old.mapId,mapId);assert.equal(old.variant,variant);report={...old,status:'running',errors:[]};}
 const pending=weapons.filter(wid=>!report.rows.some(r=>r.wid===wid));
 const save=()=>{const tmp=output+'.tmp';fs.writeFileSync(tmp,JSON.stringify(report,null,2));fs.renameSync(tmp,output);};
 save();let next=0,active=0;
 await new Promise(resolve=>{
  const slots=Math.min(8,Math.max(1,availableParallelism()-2));
  function launch(){
   while(active<slots&&next<pending.length){
    const wid=pending[next++];active++;
    const w=new Worker(new URL(import.meta.url),{workerData:{project,mapId,wid,variant,seed:seedBase}});
    w.on('message',m=>{
     if(m.type==='progress'){report.progress[wid]=m.seconds;save();}
     else if(m.type==='row'){report.rows.push(m.row);report.progress[wid]=duration;save();console.log(wid,m.row.kills,'kills',m.row.activeSeconds,'s active',m.row.hpUsed,m.row.mpUsed,'pills',m.row.gearCount,'gear');}
    });
    w.on('error',e=>{report.errors.push({wid,message:e.message});save();});
    w.on('exit',code=>{if(code&&!report.errors.some(e=>e.wid===wid))report.errors.push({wid,message:'Worker exit '+code});active--;launch();if(!active&&next===pending.length)resolve();});
   }
  }
  if(!pending.length)resolve();else launch();
 });
 report.status=report.errors.length||report.rows.length!==13?'failed':'complete';report.finishedAt=new Date().toISOString();report.rows.sort((a,b)=>weapons.indexOf(a.wid)-weapons.indexOf(b.wid));save();
 console.log(report.status,report.rows.length,report.errors,output);
 if(report.status!=='complete')process.exitCode=1;
}else{
 const {project,mapId,wid,variant,seed:initialSeed}=workerData;
 const ctx=new Proxy({}, {get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
 const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
 const storage=new Map();let seed=initialSeed,clock=Date.UTC(2026,11,29,2,0,0);
 const math=Object.create(Math);math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 class SimDate extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
 const env=vm.createContext({console,Math:math,Date:SimDate,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class {},setTimeout,clearTimeout});
 const cache=new Map();
 function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file,importModuleDynamically(){throw Error('Network/dynamic import disabled in endurance sandbox');}});cache.set(file,m);return m;}
 const entry=mod('src/world.js');await entry.link((s,p)=>{assert(/^\.\.?\//.test(s),'Only local modules allowed');return mod(path.resolve(path.dirname(p.identifier),s.split('?')[0]));});await entry.evaluate();
 const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,model=ns('studioWorldModel'),state=ns('state'),farm=ns('autoFarm');
 const offline=ns('firebaseConfig');assert(offline.enterLocalOfflineMode({hostname:'127.0.0.1'}));assert(!offline.isFirebaseConfigured()&&!offline.isRtdbConfigured());
 assert.equal(vm.runInContext('typeof fetch+":"+typeof WebSocket+":"+typeof process',env),'undefined:undefined:undefined');
 const balance=mod('src/studioBalanceModel.js');await balance.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await balance.evaluate();
 model.applyProject(project);
 const m=model.getMap(project,mapId);assert(m?.balance&&!m.isSafeZone,'map must be a balanced combat zone');
 const {profile,stats}=balance.namespace.benchmarkProfile(project,m,wid);
 profile._skillProgression=project.skillProgression;
 const practical=variant==='practical';profile.zoneId='village';profile.bagCapacity=practical?60:2400;profile.bag=[];profile.pickupFilter='all';
 profile.autoHeal={hp:{enabled:true,threshold:65,tier:0,autoBuy:false},mp:{enabled:true,threshold:35,tier:0,autoBuy:false}};
 profile.items={hpPot:practical?20:600,mpPot:practical?20:600};const initialItems={...profile.items};
 const cfg=farm.ensureAutoFarm(profile);Object.assign(cfg,{targetMode:'normal',useSkills:true,autoSwitchDual:false,autoSalvage:false,...(practical?{lootMin:3,useOwnedPills:true}:{})});
 // No external storage, rendering, server sync, or player save. GameWorld.update
 // is the actual game loop (50ms cap shared by main.js); every tick is executed.
 const warnings=[];
 const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(t){warnings.push(String(t));}});
 w.studioCombat=project.combat;w.studioContent=project.content;w.resize();w.loadZone(mapId,true);
 w.player.hp=stats.maxHp;w.player.mp=stats.maxMp;
 const start={kills:profile.kills||0,xp:profile.xp||0,gold:profile.nguyenBao||0,jade:profile.jade||0,cp:stats.cp};
 const dropped={},picked={},rarities={},weaponRarities={};let firstBag60=null,firstBag200=null,gearCount=0,goldPicked=0,bossKills=0,eliteKills=0,activeSeconds=0,stopReason='',death=false,minHp=100,minMp=100,castCount=0;
 const inc=(o,k,v=1)=>o[k]=(o[k]||0)+v;
 function key(d){return d.kind==='gear'?'gear':d.kind==='jade'||d.kind==='nguyenBao'?'nguyenBao':d.itemId||d.kind;}
 const originalSpawn=w.spawnDrop;w.spawnDrop=function(d){inc(dropped,key(d),d.kind==='gear'?1:d.amount||1);return originalSpawn.call(this,d);};
 const originalCollect=w.collectDrop;w.collectDrop=function(d){const before=profile.bag.length,res=originalCollect.call(this,d);if(res!==false){inc(picked,key(d),d.kind==='gear'?1:d.amount||1);if(d.kind==='gear'&&profile.bag.length>before){gearCount++;inc(rarities,d.gear.rarityIdx);if(d.gear.slot==='weapon'||d.gear.weaponType)inc(weaponRarities,d.gear.rarityIdx);if(gearCount===60)firstBag60=Math.round(this.time);if(gearCount===200)firstBag200=Math.round(this.time);}if(key(d)==='nguyenBao')goldPicked+=d.amount||1;}return res;};
 const originalDamage=w.damageEnemy;w.damageEnemy=function(e,...args){const before=e.dead,r=originalDamage.call(this,e,...args);if(!before&&e.dead){if(e.boss)bossKills++;else if(e.role==='elite'||e.role==='heavy'||e.catalogRole==='elite')eliteKills++;}return r;};
 assert(w.startAutoFarm(mapId),'farm start '+wid);
 const snapshots=[];
 for(let i=0;i<duration/step;i++){
  clock+=50;const beforeActive=w.autoHunt&&w.autoFarmMode;
  w.update(step);
  if(beforeActive)activeSeconds+=step;
  const st=w.lastStats||stats;minHp=Math.min(minHp,100*w.player.hp/st.maxHp);minMp=Math.min(minMp,100*w.player.mp/st.maxMp);
  if(w.player.defeatTimer>0){death=true;stopReason||='defeat';}
  if(beforeActive&&!w.autoHunt&&!w.autoTravel)stopReason||=w.zone.safe?'retreat':w._farmBagPaused?'bag-full':'stopped';
  if((i+1)%6000===0){const seconds=Math.round((i+1)*step);snapshots.push({seconds,kills:(profile.kills||0)-start.kills,hp:Math.round(100*w.player.hp/st.maxHp),mp:Math.round(100*w.player.mp/st.maxMp),gearCount,hpRemaining:profile.items.hpPot||0,mpRemaining:profile.items.mpPot||0});parentPort.postMessage({type:'progress',seconds});}
 }
 const consumption={};for(const k of ['hpPot','hpPotMid','hpPotBig','mpPot','mpPotMid','mpPotBig'])consumption[k]=(initialItems[k]||0)+(picked[k]||0)-(profile.items[k]||0);
 const hpUsed=consumption.hpPot+consumption.hpPotMid+consumption.hpPotBig,mpUsed=consumption.mpPot+consumption.mpPotMid+consumption.mpPotBig;
 assert(Object.values(consumption).every(v=>v>=0),'unexpected potion creation/consumption');assert.equal(storage.size,0,'sandbox wrote save');
 const row={wid,mapId,realm:m.realmTier,cp:start.cp,kills:(profile.kills||0)-start.kills,bossKills,eliteKills,activeSeconds:Math.round(activeSeconds),duration,minHp:Math.round(minHp),minMp:Math.round(minMp),death,stopReason:stopReason||'completed',gearCount,rarities,weaponRarities,firstBag60,firstBag200,consumption,hpUsed,mpUsed,itemsPicked:picked,itemsDropped:dropped,goldPicked,goldNet:(profile.nguyenBao||0)-start.gold,jadeNet:(profile.jade||0)-start.jade,xp:(profile.xp||0)-start.xp,potionCost:consumption.hpPot*4+consumption.mpPot*4+consumption.hpPotMid*10+consumption.mpPotMid*10+consumption.hpPotBig*22+consumption.mpPotBig*22,warnings:warnings.slice(0,12),snapshots};
 parentPort.postMessage({type:'row',row});
}
