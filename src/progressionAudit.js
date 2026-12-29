import {realmCapFromConfig} from './realmProgression.js';
import {REALMS,WEAPONS} from './data.js';
import {allMapIds,getMap,effectiveMapMonster,LOCKED_MAPS} from './studioWorldModel.js';
import {estimateFarm} from './farmBalanceAudit.js';
import {tribulationSpec} from './forgeTribulation.js';
import {FORGE_RECIPES} from './weaponLevels.js';
import {getEnhanceConfig,getEffectiveEnhanceRate,SLOT_ENHANCE_KEYS} from './enhanceSystem.js';
import {seededRandom} from './studioLabModel.js';

const sum=rows=>rows.reduce((a,b)=>a+b,0);
const round=n=>Math.round(n*10)/10;
const quantile=(xs,q)=>xs[Math.floor((xs.length-1)*q)];
const normal=s=>s&&!s.boss&&!['elite','heavy'].includes(s.catalogRole||s.role);
export function auditProgression(project,wid='sword'){
 if(!WEAPONS[wid])throw Error('Binh khí không hợp lệ');
 const maps=allMapIds(project).map(id=>getMap(project,id));
 const hunts=maps.filter(m=>!m.isSafeZone&&!LOCKED_MAPS.has(m.id)&&m.spawnRules.length);
 const rows=REALMS.map(r=>{
  const map=hunts.find(m=>m.realmTier===r.id);
  if(!map)return {realm:r.id,name:r.name,cap:realmCapFromConfig(project.realmProgression,r.id),missing:true};
  const mobs=[...new Set(map.spawnRules.map(s=>s.monsterId))].map(id=>effectiveMapMonster(project,map,id)).filter(normal);
  if(!mobs.length)return {realm:r.id,name:r.name,cap:realmCapFromConfig(project.realmProgression,r.id),missing:true};
  const xp=sum(mobs.map(s=>s.xp))/mobs.length;
  const e=estimateFarm(project,map.id,wid,1),rate=e?.cycleSeconds>0?60/e.cycleSeconds:0;
  const kills=Math.ceil(realmCapFromConfig(project.realmProgression,r.id)/xp),minutes=rate>0?round(kills/rate):null;
  return {realm:r.id,name:r.name,mapId:map.id,mapName:map.name,cap:realmCapFromConfig(project.realmProgression,r.id),xp:round(xp),kills,rate:round(rate),minutes,retreatIn60s:!!e?.retreat,tribulation:tribulationSpec(r.id)?.duration||0};
 });
 const levels=rows.slice(0,-1),valid=levels.every(r=>Number.isFinite(r.minutes));
 const farmMinutes=valid?round(sum(levels.map(r=>r.minutes))):null;
 const tribulationSeconds=sum(levels.map(r=>r.tribulation||0));
 const skillRows=Object.entries(WEAPONS).map(([id,w])=>{
  const c=project.skillProgression;
  const rules=c?.enabled?[...w.skills.map(s=>c.stockRules[s.id]).filter(Boolean),...Object.values(c.extras||{}).filter(s=>s.weaponId===id).map(s=>s.rule)]:[];
  const manuals=rules.filter(r=>['manual','lineage'].includes(r.method)&&r.pages>0);
  const constrained=manuals.some(r=>r.mapId||r.monsterId||r.root!=='none'||r.dropRate<=0);
  let boss=null;
  if(manuals.length&&!constrained){
   const rng=seededRandom(20261229),samples=[];
   for(let i=0;i<1000;i++){
    const remain=manuals.map(r=>r.pages);let n=0;
    while(remain.some(Boolean)&&n<10000){n++;let gained=0;for(let j=0;j<remain.length;j++)if(remain[j]>0&&rng()*100<manuals[j].dropRate){remain[j]--;if(++gained>=2)break;}}
    samples.push(n);
   }
   samples.sort((a,b)=>a-b);boss={p50:quantile(samples,.5),p90:quantile(samples,.9)};
  }
  return {wid:id,name:w.name,skills:w.skills.length+Object.values(c?.enabled?c.extras||{}:{}).filter(s=>s.weaponId===id).length,pages:sum(manuals.map(r=>r.pages)),manuals:manuals.length,boss,constrained,masteryHits:25*66};
 });
 const forge=Object.values(FORGE_RECIPES),materials={};for(const r of forge)for(const [k,n] of Object.entries(r.items))materials[k]=(materials[k]||0)+n;
 const quests=Object.values(project.content?.quests||{});
 return {rows,valid,farmMinutes,tribulationSeconds,xpToMax:sum(levels.map(r=>r.cap)),xpAtMax:rows.at(-1).cap,killsToMax:sum(levels.map(r=>r.kills||0)),mapCount:maps.length,huntCount:hunts.length,quests:quests.length,skillRows,skillCount:sum(skillRows.map(r=>r.skills)),masteryHits:sum(skillRows.map(r=>r.masteryHits)),forgeCost:sum(forge.map(r=>r.jade)),forgeMaterials:materials,slots:SLOT_ENHANCE_KEYS.length,enhanceMinCost:sum(Array.from({length:50},(_,i)=>getEnhanceConfig(i).jadeCost||0))*SLOT_ENHANCE_KEYS.length};
}

export function estimateEnhancementCost(protect=true, trials=300){
 const rng=seededRandom(protect?20261230:20261231),configs=Array.from({length:50},(_,i)=>getEnhanceConfig(i)),samples=[];
 for(let t=0;t<trials;t++){
  let currency=0,attempts=0;
  for(const slot of SLOT_ENHANCE_KEYS){
   let level=0,luck=0;
   while(level<50){
    const cfg=configs[level];currency+=cfg.jadeCost+(protect&&cfg.canDowngrade?cfg.protectExtraJade:0);attempts++;
    if(rng()*100<getEffectiveEnhanceRate(level,luck,cfg)){level++;luck=0;}
    else {luck=Math.min(100,luck+8);if(cfg.canDowngrade&&!protect)level=Math.max(cfg.safeFloor,level-1);}
   }
  }
  samples.push({currency,attempts});
 }
 const amounts=samples.map(s=>s.currency).sort((a,b)=>a-b),attempts=samples.map(s=>s.attempts).sort((a,b)=>a-b);
 return {protect,trials,p50:quantile(amounts,.5),p90:quantile(amounts,.9),attempts50:quantile(attempts,.5)};
}
