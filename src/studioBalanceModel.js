import {STEADY_POWER} from './powerCurve.js';
import {ASCENSION_PROGRESSION,realmCapFromConfig} from './realmProgression.js';
import {allMapIds,getMap,copy,LOCKED_MAPS,validateProject,effectiveMapMonster,rollStudioLoot,lootMode,isLootRowEligible} from './studioWorldModel.js';
import {runtimeMonster} from './studioCombatModel.js';
import {buildLabProfile,seededRandom} from './studioLabModel.js';
import {REALMS,RARITIES} from './data.js';
import {computeStats} from './state.js';
import {rollGearAffixes,STAT_SCALE} from './gearStats.js';
import {ROLE_STATS} from './frontier.js';

export const BALANCE_PRESETS={gentle:{label:'Dễ tiếp cận',difficulty:.82},standard:{label:'Cân bằng',difficulty:1},hard:{label:'Thử thách',difficulty:1.2},steady:{label:'Tu tiên bền vững · Lực chiến chậm',difficulty:1},ascension:{label:'Phi Thăng 80–100 giờ',difficulty:1},journey:{label:'Tu tiên dài hạn',difficulty:1}};
const lateIds=['dawnSealTerrace','glassTideBasin','emberBellMonastery','voidInkArchive','originPrismCourt'];
const slots=['weapon','body','head','boots','back','treasure'];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const round=v=>Math.max(1,Math.round(v));
const pct=v=>Math.round(v*100)/100;
const monsterIds=m=>[...new Set(m.spawnRules.map(s=>s.monsterId))];
const hunt=m=>!m.isSafeZone&&!LOCKED_MAPS.has(m.id)&&m.spawnRules.length>0;
const roleOf=s=>s.boss?'boss':({swift:'agile',heavy:'elite',ranged:'ranged',agile:'agile',elite:'elite'})[s.catalogRole||s.role]||'normal';
const stage=m=>Math.max(0,lateIds.indexOf(m.id)+1);
const roleTime={normal:1,agile:.85,ranged:.92,elite:1.35,boss:1};
const roleHit={normal:1,agile:.76,ranged:1.05,elite:1.22,boss:1};
export function benchmarkProfile(p,m,weapon='sword'){
 const realm=m.realmTier,late=stage(m),ids=monsterIds(m),levels=ids.map(id=>runtimeMonster(p,id)?.lv||1).sort((a,b)=>a-b);
 const gearLevel=p.powerCurve?Math.max(1,Math.round(1+realm*2.25)+late):Math.max(1,Math.floor((levels[Math.floor(levels.length/2)]||1)/2));
 const rarity=realm===0?0:realm<=3?1:realm<=7?2:realm<=11?3:4;
 const mastery=Math.min(12,1+Math.floor(realm*.82)+Math.floor(late/2));
 const profile=buildLabProfile(p,{realm,weapon,mastery});
 profile._elementRules=p.elements;profile._equipmentRules=p.equipment;profile._weaponBalance=p.weaponBalance;
 const gearCount=realm===0?0:realm<=2?2:realm<=4?4:6;
 const rng=seededRandom(20261227+(p.powerCurve?0:realm*103+gearLevel));
 const enhance=Math.min(10,Math.max(0,Math.floor((realm-2)/2)+late));
 for(const slot of slots.slice(0,gearCount)){
  profile.equipment[slot]={uid:'balance_'+slot,slot,weaponType:slot==='weapon'?weapon:undefined,level:gearLevel,rarityIdx:rarity,stats:rollGearAffixes(slot,gearLevel,rarity,RARITIES[rarity].mult,rng)};
  profile.slotEnhance[slot]=enhance;
 }
 const stats=computeStats(profile);stats.basicRating=p.weaponBalance?.enabled?p.weaponBalance.weapons[weapon]?.basic||1:1;
 return {profile,stats,gearLevel,rarity,gearCount,enhance,mastery,realm,late};
}
function maxAttackPower(s){
 if(s.studioMonster){
  const m=s.studioMonster;return Math.max(1,...(m.skills||[]).map(k=>k.power),...(m.phase2Skills||[]).map(k=>k.power*(m.phase2Power||1)));
 }
 const role=ROLE_STATS[s.role];return role?role.power*(s.boss?1.3:1):s.boss?1.6:1;
}
// Same damage terms as GameWorld.damageEnemy/playerDamage, at average variance,
// combo=0, without buffs, MP, dodge timing or multi-target skills.
function hitExpected(st,s){
 const def=s.boss||s.studioMonster||s.studioBalanced?s.def||0:0;
 const mit=Math.max(0,def*(1-(st.armorPen||0)/100))*.25;
 const crit=Math.max(1.15,(st.critMult||1.65)-(s.critResist||0)*((st.critMult||1.65)-1));
 const raw=Math.max(1,st.atk*(st.basicRating||1)-mit)*(1+(st.armorPen||0)*.008)*(1-Math.min(.65,s.dmgRed||0));
 const regular=Math.max(8*STAT_SCALE,Math.round(raw)),critical=Math.max(8*STAT_SCALE,Math.round(raw*crit));
 return regular*(1-st.crit/100)+critical*st.crit/100;
}
export function evaluateMonster(st,s){
 const hit=hitExpected(st,s),dps=hit/Math.max(.05,st.weapon.atkCd||1);
 const peak=Math.max(4*STAT_SCALE,Math.round((s.atk*maxAttackPower(s)-st.def*.42)*st.dmgTakenMult));
 return {ttk:s.hp/dps,dps,peak,peakPct:100*peak/st.maxHp};
}
export function targets(m,s,preset='standard'){
 const r=m.realmTier,late=stage(m),d=BALANCE_PRESETS[preset]?.difficulty||1,role=roleOf(s);
 const journey=(preset==='journey'||(preset==='ascension'||preset==='steady')),hpFactor=journey?(s.boss?1.4+r*.065+late*.035:1.55+r*.19+late*.12):1;
 // Extend encounters and reduce late normal-monster peak damage to limit potion drain; boss attack stays unchanged.
 const xpFactor=journey?Math.max(.20,.85-r*.047):1;
 const peakFactor=journey&&!s.boss?Math.max(.5,1-Math.max(0,r-5)*.045-late*.025):1;
 return {ttk:hpFactor*(s.boss?34+r*1.45+late*3: (5+r*.16+late*.35)*roleTime[role])*d,
  peakPct:peakFactor*(s.boss?10+r*.25+late*.5:(r<3?1.65+r*.35:2.7+r*.10+late*.10)*roleHit[role])*d,
  xpRatio:(s.boss?.08:.028-Math.min(r,14)*.0008)*xpFactor,role};
}
function balanceMob(st,m,s,preset){
 const t=targets(m,s,preset),cap=REALMS[m.realmTier].xpCap;
 const def=Math.round(st.atk*(s.boss?.45:t.role==='elite'?.32:t.role==='agile'?.12:.2));
 const hit=hitExpected(st,{...s,def,studioBalanced:true});
 const hp=round(hit/Math.max(.05,st.weapon.atkCd||1)*t.ttk);
 const atk=round((st.maxHp*t.peakPct/100/st.dmgTakenMult+st.def*.42)/maxAttackPower(s));
 const xp=round(cap*t.xpRatio*(s.boss?1:t.role==='elite'?1.25:t.role==='agile'?.9:1));
 // currency keeps a moderate per-level slope, not pegged to enormous HP.
 const jade=round((5+m.realmTier*2+stage(m)*3)*(s.boss?4.4:t.role==='elite'?1.25:1));
 return {hp,atk,def,xp,jade};
}
function tuneLoot(rows,realm,boss,late,preset){
 if(!Array.isArray(rows))return rows;
 return rows.map(r=>{
  // Retain tuned gates, guaranteed forge materials, caps, pity and first-kill rows.
  if(r.firstKillOnly||r.pity||r.dailyCap||r.minRealm||r.weather||r.timeOfDay||r.weight!==undefined)return r;
  let chance=r.chance;
  if(r.itemId==='gear')chance=(preset==='journey'||(preset==='ascension'||preset==='steady'))?(boss?70-Math.min(realm,14)*1.5:Math.max(4,11-realm*.5)):boss?100:20+realm*.5;
  else if((preset==='journey'||(preset==='ascension'||preset==='steady'))&&r.itemId==='chest')chance=Math.min(chance,2);
  else if(!boss){
   if(r.itemId==='hpPot')chance=22-realm*.6;
   if(r.itemId==='mpPot')chance=9+realm*.35;
   if(r.itemId==='hpPotMid')chance=6+realm*.35;
   if(['iron','sand'].includes(r.itemId))chance=12+realm*.55;
   if(r.itemId==='feather')chance=10+realm*.25;
   if(/^herb[123]$/.test(r.itemId))chance=Math.min(25,8+realm*.55);
  }else if(r.itemId==='hpPotMid')chance=18+realm*.65;
  return {...r,chance:pct(clamp(chance,0,100))};
 });
}
export function proposeWorldBalance(input,preset='standard',realmFilter=null){
 if(!Object.hasOwn(BALANCE_PRESETS,preset))throw Error('Mức độ khó không hợp lệ.');
 const p=copy(input);
 if(realmFilter===null){if((preset==='ascension'||preset==='steady'))p.realmProgression=copy(ASCENSION_PROGRESSION);else delete p.realmProgression;if(preset==='steady')p.powerCurve=copy(STEADY_POWER);else delete p.powerCurve;}
 for(const id of allMapIds(p)){
  const m=getMap(p,id);if(!hunt(m)||realmFilter!==null&&m.realmTier!==realmFilter)continue;
  const {stats}=benchmarkProfile(p,m),monsters={};
  for(const mid of monsterIds(m))monsters[mid]=balanceMob(stats,m,runtimeMonster(p,mid),preset);
  m.balance={version:1,preset,monsters};m.recommendedCp=stats.cp;
  if(m.loot&&lootMode(m.loot,'__map__')==='independent')m.loot.map=tuneLoot(m.loot.map,m.realmTier,false,stage(m),preset);
  if(m.loot)for(const [mid,rows] of Object.entries(m.loot.monsters))if(lootMode(m.loot,mid)==='independent')m.loot.monsters[mid]=tuneLoot(rows,m.realmTier,!!runtimeMonster(p,mid)?.boss,stage(m),preset);
  p.maps[id]=m;
 }
 // Global binh khí policy is only changed in a full-world proposal. Scoped map edits cannot change other zones.
 if((preset==='journey'||(preset==='ascension'||preset==='steady'))&&realmFilter===null&&p.equipment?.weaponLoot?.enabled){
  const w=p.equipment.weaponLoot;
  w.rates={normal:1.5,elite:6,boss:18,dungeon:35,worldboss:50,apex:55};
  w.pity={normal:100,elite:20,boss:8,dungeon:5,worldboss:3,apex:3};
  w.rarityWeights=[35,45,20];
 }
 for(const q of Object.values(p.content?.quests||{})){
  if(!q.id.startsWith('studio_region_'))continue;const m=getMap(p,q.mapId);if(!m||realmFilter!==null&&m.realmTier!==realmFilter)continue;
  const cap=REALMS[q.realm]?.xpCap||REALMS[m.realmTier].xpCap,enemy=q.objective==='kill'?effectiveMapMonster(p,m,q.targetId):null;
  const ratio=q.objective==='visit'?.08:q.objective==='collect'?.045:enemy?.boss?.10:.075;
  q.rewardXp=round(cap*ratio);q.rewardGold=round((5+m.realmTier*2+stage(m)*3)*(q.objective==='visit'?2:q.objective==='collect'?3:enemy?.boss?8:5));
 }
 return p;
}
function lootCheck(m,s,seed,kills){
 const own=Object.hasOwn(m.loot?.monsters||{},s.catalogId),rows=own?m.loot.monsters[s.catalogId]:m.loot?.map;
 if(!Array.isArray(rows))return {source:'legacy',checks:0,issues:['Chưa có bảng rơi tùy chỉnh'],mean:0};
 const rng=seededRandom(seed),state={daily:{},pity:{}},hits={},qty={},ctx={realmIdx:m.realmTier,isFirstKill:false,isNight:false,weatherId:'clear',dayKey:'balance',state};
 let count=0;
 for(let i=0;i<kills;i++){
  for(const d of rollStudioLoot(m.loot,s.catalogId,rng,1,ctx)||[]){hits[d.itemId]=(hits[d.itemId]||0)+1;qty[d.itemId]=(qty[d.itemId]||0)+d.amount;count+=d.amount;}
 }
 const mode=lootMode(m.loot,s.catalogId),issues=[],observations=[];
 for(const r of rows){
  const repeatable=!r.firstKillOnly&&!r.pity&&!r.dailyCap&&!r.minRealm&&!r.weather&&!r.timeOfDay;
  const observed=(hits[r.itemId]||0)/kills,p=r.chance/100;
  const tolerance=Math.max(.015,5*Math.sqrt(p*(1-p)/kills));
  if(mode==='independent'&&repeatable&&Math.abs(observed-p)>tolerance)issues.push(r.itemId+': tỷ lệ mô phỏng lệch');
  if(r.firstKillOnly&&hits[r.itemId])issues.push(r.itemId+': rơi lại sau lần đầu');
  observations.push({itemId:r.itemId,chance:r.chance,observed:pct(observed*100),quantity:qty[r.itemId]||0,conditional:!repeatable});
 }
 return {source:own?'monster':'map',mode,checks:rows.length,issues,mean:pct(count/kills),observations};
}
export function auditWorldBalance(p,{kills=1000,seed=20261227,weapon='sword',realmFilter=null}={}){
 if(!Number.isInteger(kills)||kills<100||kills>10000)throw Error('Số lượt mô phỏng phải từ 100 đến 10.000.');
 const validation=validateProject(p),maps=[], issues=[];
 let checks=0,lootRolls=0;
 for(const id of allMapIds(p)){
  const m=getMap(p,id);if(realmFilter!==null&&m.realmTier!==realmFilter)continue;
  const qs=Object.values(p.content?.quests||{}).filter(q=>q.mapId===id&&q.id.startsWith('studio_region_'));
  if(!hunt(m)){maps.push({id,name:m.name,realm:m.realmTier,protected:true,quests:qs.length,issues:[]});continue;}
  const b=benchmarkProfile(p,m,weapon),st=b.stats,preset=m.balance?.preset||'standard',ms=[],mapIssues=[];
  const testedLoot=new Map();
  for(const mid of monsterIds(m)){
   const s=effectiveMapMonster(p,m,mid),t=targets(m,s,preset),v=evaluateMonster(st,s),warnings=[];
   // Alternate weapons are stress tests rather than exact target fitting.
   const tt=weapon==='sword'?.20:.55,pt=weapon==='sword'?.28:.55;
   if(v.ttk<t.ttk*(1-tt)||v.ttk>t.ttk*(1+tt))warnings.push('Thời gian hạ ngoài mục tiêu');
   if(v.peakPct<t.peakPct*(1-pt)||v.peakPct>t.peakPct*(1+pt))warnings.push('Sát thương nhận ngoài mục tiêu');
   const scope=Object.hasOwn(m.loot?.monsters||{},mid)?mid:'map';
   if(!testedLoot.has(scope)){const result=lootCheck(m,s,seed+maps.length*1009+testedLoot.size*101,kills);testedLoot.set(scope,result);lootRolls+=kills;checks+=result.checks;}
   const loot=testedLoot.get(scope);
   warnings.push(...loot.issues);checks+=2;
   ms.push({id:mid,name:s.name,role:t.role,lv:s.lv,hp:s.hp,atk:s.atk,def:s.def||0,xp:s.xp,gold:s.jade,ttk:pct(v.ttk),targetTtk:pct(t.ttk),peakPct:pct(v.peakPct),targetPeak:pct(t.peakPct),loot,warnings});
   if(warnings.length)mapIssues.push(...warnings.map(w=>s.name+': '+w));
  }
  const cap=realmCapFromConfig(p.realmProgression,m.realmTier),questXp=qs.reduce((n,q)=>n+q.rewardXp,0),questRatio=100*questXp/cap;
  checks+=2;
  if(qs.length&&questRatio>35)mapIssues.push('Thưởng nhiệm vụ vượt 35% Tu Vi cảnh giới');
  if(qs.some(q=>q.realm!==m.realmTier||q.rewardXp<0||q.rewardGold<0))mapIssues.push('Điều kiện hoặc thưởng nhiệm vụ không hợp lệ');
  const normal=ms.filter(s=>s.role!=='boss'),boss=ms.find(s=>s.role==='boss');
  const avg=xs=>xs.length?xs.reduce((n,x)=>n+x.ttk,0)/xs.length:0;
  maps.push({id,name:m.name,realm:m.realmTier,cp:m.recommendedCp,referenceCp:st.cp,gearLevel:b.gearLevel,rarity:b.rarity,gearCount:b.gearCount,enhance:b.enhance,mastery:b.mastery,playerHp:st.maxHp,playerAtk:st.atk,playerDef:st.def,preset,normalTtk:pct(avg(normal)),bossTtk:boss?.ttk??0,questXp,questRatio:pct(questRatio),quests:qs.length,monsters:ms,issues:[...new Set(mapIssues)]});
  issues.push(...mapIssues.map(x=>m.name+': '+x));
 }
 return {maps,checks,lootRolls,seed,kills,weapon,validation,issues,huntMaps:maps.filter(m=>!m.protected).length,monsters:maps.reduce((n,m)=>n+(m.monsters?.length||0),0),passingMaps:maps.filter(m=>!m.protected&&!m.issues.length).length};
}

// Compare the same character/loadout with and without the optional curve.
export function auditPowerCurve(project,weapon='sword'){
 if(!project.powerCurve)return [];
 const maps=allMapIds(project).map(id=>getMap(project,id)).filter(hunt);
 return REALMS.flatMap(r=>{const m=maps.find(m=>m.realmTier===r.id);if(!m)return [];const b=benchmarkProfile(project,m,weapon),raw=Object.create(b.profile);Object.defineProperty(raw,'_powerCurve',{value:null});const before=computeStats(raw),after=b.stats;return [{realm:r.id,name:r.name,gearLevel:b.gearLevel,before:before.cp,after:after.cp,hp:after.maxHp,atk:after.atk,def:after.def,mp:after.maxMp}];});
}
