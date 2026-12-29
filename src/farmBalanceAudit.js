import {WEAPONS,REALMS} from './data.js';
import {allMapIds,getMap,effectiveMapMonster,LOCKED_MAPS} from './studioWorldModel.js';
import {benchmarkProfile,evaluateMonster,auditWorldBalance} from './studioBalanceModel.js';
import {recommendedFarmZone,farmZoneRating,farmTargetAllowed,FARM_RETREAT_HP} from './autoFarm.js';
import {simulatePve} from './weaponBalanceLab.js';

const mapsFor=p=>allMapIds(p).map(id=>({...getMap(p,id),instance:LOCKED_MAPS.has(id)}));
const num=n=>Math.round(n*10)/10;
const range=xs=>[num(Math.min(...xs)),num(Math.max(...xs))];
export function auditFarmMatrix(p){
 const maps=mapsFor(p),hunts=maps.filter(m=>!m.instance&&!m.isSafeZone&&m.spawnRules.length);
 const issues=[],weapons=[],routes=[];
 for(const wid of Object.keys(WEAPONS)){
  const a=auditWorldBalance(p,{weapon:wid,kills:1000}),normal=[],boss=[],peaks=[],cp=[];
  for(const m of a.maps.filter(m=>!m.protected)){
   cp.push(m.referenceCp);
   for(const s of m.monsters){(s.role==='boss'?boss:normal).push(s.ttk);peaks.push(s.peakPct);}
  }
  weapons.push({wid,name:WEAPONS[wid].name,passing:a.passingMaps,total:a.huntMaps,normal:range(normal),boss:range(boss),peak:Math.max(...peaks),cp:range(cp),issues:a.issues.length});
  for(const issue of a.issues)issues.push(wid+': '+issue);
  for(let tier=0;tier<REALMS.length;tier++){
   const m=hunts.find(m=>m.realmTier===tier);
   if(!m){issues.push('Thiếu khu săn cảnh giới '+tier);continue;}
   const {profile,stats}=benchmarkProfile(p,m,wid),id=recommendedFarmZone(profile,maps,'village',stats),target=hunts.find(z=>z.id===id),rating=farmZoneRating(profile,target,stats);
   routes.push({wid,tier,id,cp:stats.cp,ratio:rating?.ratio??0,valid:!!rating});
   if(!rating)issues.push(wid+': không có bản đồ phù hợp cảnh giới '+tier);
  }
 }
 return {maps:maps.length,hunts:hunts.length,protected:maps.length-hunts.length,weapons,routes,issues,checks:weapons.length*hunts.length};
}
// Lightweight sustained-farm scenario, not a physics/pathfinding test.
// The 60-second skill model supplies actual MP use and estimated DPS with current
// progression and element config; scale its DPS relative to basic-only damage on
// the requested map. Assume one enemy, modest travel overhead, no potions/pet.
export function estimateFarm(p,mapId,wid,minutes){
 if(![1,5,30].includes(minutes))throw Error('Chọn 1, 5 hoặc 30 phút.');
 const m=getMap(p,mapId),b=benchmarkProfile(p,m,wid),st=b.stats;
 const mobs=[...new Set(m.spawnRules.map(s=>s.monsterId))].map(id=>effectiveMapMonster(p,m,id)).filter(s=>s&&farmTargetAllowed({targetMode:'normal'},s)&&s.catalogRole!=='elite');
 if(!mobs.length)return null;
 const samples=mobs.map(s=>evaluateMonster(st,s));
 const mean=key=>samples.reduce((n,v)=>n+v[key],0)/samples.length;
 const skill=simulatePve(p,wid,{realm:m.realmTier,mastery:b.mastery,rootKind:'none',seconds:60,gear:{equipment:b.profile.equipment,slotEnhance:b.profile.slotEnhance}});
 // Conservative repeat cycle: basic fallback after the initial MP reserve.
 const boost=Math.max(1,Math.min(1.8,skill.dps/Math.max(1,mean('dps'))));
 const duration=minutes*60,cycle=Math.max(1,mean('ttk')/boost+2.5),incoming=mean('peak')/2.2;
 const regen=Math.max(0,st.hpRegen||0),net=Math.max(0,incoming-regen);
 const time=net?Math.min(duration,(1-FARM_RETREAT_HP)*st.maxHp/net):duration;
 const kills=Math.floor(time/cycle);
 return {minutes,kills,cycleSeconds:cycle,elapsed:num(time),minHp:num(Math.max(FARM_RETREAT_HP,1-net*time/st.maxHp)*100),mpAfter60:skill.mpPct,casts60:skill.casts,retreat:time<duration,damagePerSec:num(incoming)};
}
