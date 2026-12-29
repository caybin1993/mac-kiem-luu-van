import {attachPowerCurve} from './powerCurve.js';
import {attachRealmProgression} from './realmProgression.js';
import {allMapIds,getMap,rollStudioLoot,lootMode,isLootRowEligible} from './studioWorldModel.js';
import {combatMonsterCatalog,getCombat} from './studioCombatModel.js';
import {getContent,contentRates,lootItems} from './studioContentModel.js';
import {WEAPONS,REALMS} from './data.js';
import {createDefaultProfile} from './state.js';
import {studioGear} from './studioContentRuntime.js';

// Directed portal graph. A one-way gate is valid, never silently add its reverse.
export function portalGraph(p){
 const maps=new Map(allMapIds(p).map(id=>[id,getMap(p,id)])),edges=new Map(),missing=[],oneWay=[];
 for(const [id,z] of maps){const a=[];for(const q of z?.portals||[]){if(!q||!maps.has(q.target)){missing.push({from:id,to:q?.target||'',label:q?.label||''});continue;}a.push({from:id,to:q.target,label:q.label||maps.get(q.target).name,x:q.x,y:q.y,tx:q.tx,ty:q.ty});}edges.set(id,a);}
 for(const [id,a] of edges)for(const e of a)if(!edges.get(e.to).some(r=>r.to===id))oneWay.push(e);
 return {maps,edges,missing,oneWay};
}
export function routeBetween(graph,from,to,{realm=Infinity,cp=Infinity,limit=false}={}){
 if(!graph.maps.has(from)||!graph.maps.has(to))return null;
 const queue=[from],seen=new Map([[from,null]]);
 for(let i=0;i<queue.length;i++){const id=queue[i];if(id===to)break;for(const e of graph.edges.get(id)||[]){const z=graph.maps.get(e.to);if(seen.has(e.to)||limit&&((z.realmTier||0)>realm||(z.recommendedCp||0)>cp))continue;seen.set(e.to,e);queue.push(e.to);}}
 if(!seen.has(to))return null;const steps=[];for(let id=to;id!==from;){const e=seen.get(id);steps.unshift(e);id=e.from;}return {steps,ids:[from,...steps.map(s=>s.to)],warnings:steps.filter(s=>{const z=graph.maps.get(s.to);return (z.realmTier||0)>realm||(z.recommendedCp||0)>cp;}).map(s=>s.to)};
}
export function reachableFrom(graph,from){const found=new Set();if(!graph.maps.has(from))return found;const queue=[from];found.add(from);for(let i=0;i<queue.length;i++)for(const e of graph.edges.get(queue[i])||[]){if(!found.has(e.to)){found.add(e.to);queue.push(e.to);}}return found;}
export function questChain(p,id){const qs=getContent(p).quests,chain=[],seen=new Set();while(id){if(seen.has(id))return {chain,issue:'Chu trình nhiệm vụ: '+id};seen.add(id);const q=qs[id];if(!q)return {chain,issue:'Thiếu nhiệm vụ: '+id};chain.unshift(q);id=q.prerequisite;}return {chain,issue:''};}
export function effectiveLoot(p,mapId,monsterId,now=Date.now()){
 if(!Number.isFinite(now))throw Error('Thời điểm sự kiện không hợp lệ.');
 const z=getMap(p,mapId);if(!z)throw Error('Không tìm thấy bản đồ.');
 if(z.isSafeZone)return {source:'safe',rows:[],rate:1,events:[]};
 if(!(z.spawnRules||[]).some(r=>r.monsterId===monsterId))throw Error('Yêu quái không xuất hiện tại bản đồ này.');
 const l=z.loot,own=l?.monsters&&Object.hasOwn(l.monsters,monsterId),table=own?l.monsters[monsterId]:l?.map,rates=contentRates(getContent(p),now);
 if(!Array.isArray(table))return {source:'legacy',rows:[],rate:rates.loot,events:rates.active};
 const seen=new Set(),known=lootItems(p);for(const r of table){if(!r||!Object.hasOwn(known,r.itemId)||seen.has(r.itemId)||!Number.isFinite(r.chance)||r.chance<0||r.chance>100||!Number.isInteger(r.min)||!Number.isInteger(r.max)||r.min<1||r.max<r.min||r.max>99)throw Error('Bảng rơi đang có lỗi dữ liệu. Hãy sửa và lưu trước khi mô phỏng.');seen.add(r.itemId);}
 return {source:own?'monster':'map',rows:table.map(r=>({...r,effective:Math.min(100,r.chance*rates.loot)})),rate:rates.loot,events:rates.active};
}
export function seededRandom(seed){let a=Number(seed)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
export function lootExperiment(p,mapId,monsterId,{kills=1000,seed=2026,now=Date.now(),realmIdx=Infinity,weatherId='',isNight=null,firstKill=false}={}){
 if(!Number.isInteger(kills)||kills<1||kills>100000||!Number.isInteger(seed)||seed<0||seed>4294967295||!Number.isFinite(now))throw Error('Số lượt từ 1–100.000, seed từ 0–4.294.967.295.');
 const v=effectiveLoot(p,mapId,monsterId,now);if(!['monster','map'].includes(v.source))return {...v,kills,seed,mode:'independent',rows:[]};
 const loot=getMap(p,mapId).loot,mode=lootMode(loot,monsterId),rng=seededRandom(seed),state={pity:{},daily:{}};
 const counts=new Map(v.rows.map(r=>[r.itemId,{hits:0,quantity:0,pityHits:0}]));let empty=0;
 const ctx={realmIdx,weatherId,isNight,dayKey:'sim',state};
 for(let i=0;i<kills;i++){
  ctx.isFirstKill=firstKill&&i===0;
  const drops=rollStudioLoot(loot,monsterId,rng,v.rate,ctx);
  if(!drops.length)empty++;
  for(const d of drops){const c=counts.get(d.itemId);c.hits++;c.quantity+=d.amount;if(d.pityTriggered)c.pityHits++;}
 }
 const eligWeights=v.rows.map(r=>isLootRowEligible(r,{realmIdx,weatherId,isNight,isFirstKill:true})?Math.max(0,Number(r.weight??r.chance??0)):0);
 const totalW=eligWeights.reduce((s,w)=>s+w,0);
 const rows=v.rows.map((r,idx)=>{
  const c=counts.get(r.itemId);
  const prob=mode==='weighted'?(totalW>0?eligWeights[idx]/totalW:0):r.effective/100;
  return {...r,...c,name:lootItems(p)[r.itemId]||r.itemId,expected:kills*prob*(r.min+r.max)/2,probOne:prob===0?0:prob===1?1:-Math.expm1(kills*Math.log1p(-prob)),avgWait:prob?1/prob:null,effectiveWeight:mode==='weighted'?(totalW>0?eligWeights[idx]/totalW*100:0):r.effective};
 });
 return {...v,mode,rows,kills,seed,empty,expectedEmpty:mode==='weighted'?(totalW>0?0:kills):kills*v.rows.reduce((n,r)=>n*(1-r.effective/100),1)};
}
export function labConfig(p,params={}){
 const realm=Number(params.realm??0),weapon=params.weapon||'sword',mastery=Number(params.mastery??1),gearId=params.gearId||'',skillId=params.skillId||'',monsterId=params.monsterId||'',seconds=Number(params.seconds??60),mode=params.mode||'manual';
 if(!Number.isInteger(realm)||realm<0||realm>=REALMS.length||!Object.hasOwn(WEAPONS,weapon)||!Number.isInteger(mastery)||mastery<1||mastery>12||!Number.isInteger(seconds)||seconds<10||seconds>180||!['manual','auto'].includes(mode))throw Error('Thiết lập đấu trường không hợp lệ.');
 if(monsterId&&!combatMonsterCatalog(p).has(monsterId))throw Error('Yêu quái kiểm thử không tồn tại.');
 const c=getContent(p),gear=c.items[gearId],skill=getCombat(p).skills[skillId],secondary=weapon==='blade'?'sword':'blade';
 if(gearId&&(!gear||gear.type!=='equipment'||(gear.slot==='weapon'&&gear.weapon!==weapon)||(gear.slot==='weapon2'&&gear.weapon!==secondary)))throw Error('Trang bị không phù hợp với hai binh khí thử.');
 if(skillId&&(!skill||skill.owner==='monster'))throw Error('Kỹ năng không dành cho người chơi.');
 return {realm,weapon,mastery,gearId,skillId,monsterId,seconds,mode};
}
export function buildLabProfile(p,params={},character={}){
 const cfg=labConfig(p,params),profile=createDefaultProfile({...character,weapon:cfg.weapon,name:character?.name||'Đạo Hữu Kiểm Thử'});
 profile.realmIdx=cfg.realm;profile.mastery[cfg.weapon].level=cfg.mastery;
 // The runtime hit counter is progress within the current mastery tier.
 profile.mastery[cfg.weapon].hits=0;
 for(const k of Object.keys(profile.equipment))profile.equipment[k]=null;
 const gear=getContent(p).items[cfg.gearId];if(gear)profile.equipment[gear.slot]=studioGear(gear,'lab');
 profile.bag=[];profile.mounts={unlocked:["fox"],equipped:"fox",mounted:false,levels:{fox:1}};profile.autoPotion=false;for(const k of ["hp","mp"])if(profile.autoHeal?.[k])profile.autoHeal[k].enabled=false;Object.defineProperty(profile,'_studioSandbox',{value:true});attachRealmProgression(profile,p.realmProgression);attachPowerCurve(profile,p.powerCurve);
 return profile;
}
export function labQuery(c){return new URLSearchParams({lab:'1',monster:c.monsterId,realm:String(c.realm),weapon:c.weapon,mastery:String(c.mastery),gear:c.gearId,skill:c.skillId,seconds:String(c.seconds),mode:c.mode}).toString();}
export function battleReport(run){const elapsed=Math.max(0,run.elapsed||0),damage=Math.max(0,run.damage||0);return {elapsed,damage,dps:elapsed>0?damage/elapsed:0,hits:run.hits||0,kills:run.kills||0,skillHits:run.skillHits||0,minHp:run.minHp,firstKill:run.firstKill??null,fps:run.frames&&run.wallMs>0?run.frames*1000/run.wallMs:0,slowFrames:run.slowFrames||0,end:run.end||'running'};}

