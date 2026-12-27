import {allMapIds,getMap,copy,LOCKED_MAPS,buildRuntimeMap,effectiveMapMonster} from './studioWorldModel.js';
import {emptyContent,makeContent} from './studioContentModel.js';
import {getCombat,emptyCombat,runtimeMonster,makeMonster,makeSkill} from './studioCombatModel.js';
import {NEXT_LOOT_TABLES} from './worldCatalog.js';
import {forgeBossRewards} from './weaponLevels.js';
const key=id=>id.toLowerCase();
const row=(itemId,chance,min=1,max=min,extra={})=>({itemId,chance,min,max,...extra});
export const regionQuestId=(map,kind)=>'studio_region_'+key(map)+'_'+kind;
export const regionDialogueId=map=>'studio_region_'+key(map)+'_dialogue';
export function regionSummary(p){
 const c=p.content||{};
 return allMapIds(p).map(id=>{
  const m=getMap(p,id),monsters=[...new Set(m.spawnRules.map(s=>s.monsterId))].map(mid=>({id:mid,...effectiveMapMonster(p,m,mid)}));
  return {id,name:m.name,chapter:m.chapter,safe:m.isSafeZone,special:LOCKED_MAPS.has(id),realm:m.realmTier,cp:m.recommendedCp,
   npcs:m.npcs,monsters,quests:Object.values(c.quests||{}).filter(q=>q.mapId===id),loot:m.loot||null};
 });
}
const extraBosses={tea:['Trà Sơn Thanh Viên Vương','wind','#8adf99'],sakura:['Hồng Anh Hoa Linh Vương','spirit','#f6a0cc']};
const round=n=>Math.max(1,Math.round(n));
function addBoss(p,m){
 const spec=extraBosses[m.id];if(!spec||m.spawnRules.some(s=>runtimeMonster(p,s.monsterId)?.boss))return;
 const source=m.spawnRules.slice().sort((a,b)=>runtimeMonster(p,b.monsterId).lv-runtimeMonster(p,a.monsterId).lv)[0];
 const t=runtimeMonster(p,source.monsterId),id=regionQuestId(m.id,'boss_mon'),sid=regionQuestId(m.id,'boss_skill'),sid2=regionQuestId(m.id,'boss_rage');
 const c=getCombat(p);
 c.skills[sid]||={...makeSkill(sid),name:spec[0]+' · Linh Vực',owner:'monster',shape:'circle',target:'target',range:190,radius:100,power:1.1,windup:.85,cooldown:6,mp:0,effect:spec[1],color:spec[2]};
 c.skills[sid2]||={...makeSkill(sid2),name:spec[0]+' · Cuồng Phong',owner:'monster',shape:'ring',target:'self',range:190,radius:145,innerRadius:38,power:1.25,windup:1.1,cooldown:7,mp:0,effect:spec[1],color:spec[2]};
 c.monsters[id]||={...makeMonster(id,m.id==='tea'?'legacy:tea:ape:0':'legacy:sakura:flowerSpirit:2'),name:spec[0],role:'boss',level:t.lv+2,hp:round(t.hp*2.8),atk:round(t.atk*1.2),xp:round(t.xp*4),jade:round(t.jade*3),size:82,respawn:20,skillIds:[sid],phase2SkillIds:[sid2],phase2At:.5,phase2Power:1.15};
 m.spawnRules.push({editorId:'region-boss',monsterId:id,count:1,x:null,y:null,radius:90});
}
function lootFor(p,m){
 const rt=buildRuntimeMap(m,p),tier=m.realmTier,herb=m.resources.find(r=>r.kind==='herb')?.herbId,material=tier>=5?'sand':'iron';
 const normal=[row('gear',45),row('hpPot',24.5),row('feather',10.5),row(material,12+tier*.7),row('mpPot',8)];
 if(herb)normal.push(row(herb,7+tier*.35));
 const normalSource=rt.spawns.find(s=>!s.boss&&NEXT_LOOT_TABLES[s.lootTableId]);
 const fromNext=s=>NEXT_LOOT_TABLES[s.lootTableId]?.entries.map(e=>row(e.kind==='gear'?'gear':e.itemId,Math.round(e.chance*10000)/100,e.min||1,e.max||1,{...(e.firstKill?{firstKillOnly:true}:{}),...(e.rarityMin!=null?{rarityMin:e.rarityMin,rarityMax:e.rarityMax}:{}),...(e.kind==='gear'&&e.chance<1?{weatherBonus:true}:{})}));
 const loot={map:normalSource?fromNext(normalSource):normal.map(r=>r.itemId==='gear'?{...r,weatherBonus:true}:r),monsters:{},modes:{map:'independent',monsters:{}}};
 for(const s of rt.spawns.filter(s=>s.boss)){
  let rules=fromNext(s);
  if(!rules){
   rules=[row('gear',100,1,1,{rarityMin:rt.spirit?3:2,rarityMax:rt.spirit?4:3}),row('feather',100),row('iron',rt.spirit?100:45,rt.spirit?3:1,rt.spirit?3:2),row('sand',rt.spirit?100:25,rt.spirit?2:1,rt.spirit?2:1),row('chest',rt.spirit?100:4,1,1,rt.spirit?{firstKillOnly:true}:{}),row('hpPotMid',20)];
   for(const [itemId,n] of Object.entries(forgeBossRewards(rt)))rules.push(row(itemId,100,n));
  }
  loot.monsters[s.catalogId]=rules;
 }
 return loot;
}
export function expandRegions(input,placeNpc){
 const p=copy(input);p.content||=emptyContent();p.content.dialogues||={};p.combat||=emptyCombat();
 for(const id of allMapIds(p)){
  const m=getMap(p,id),locked=LOCKED_MAPS.has(id);
  if(!locked){p.maps[id]=m;addBoss(p,m);if(!m.isSafeZone&&m.spawnRules.length&&!m.loot)m.loot=lootFor(p,m);}
  const specs=m.spawnRules.map(s=>({s,t:runtimeMonster(p,s.monsterId)})),normal=specs.find(x=>!x.t.boss),boss=specs.find(x=>x.t.boss);
  const qs=[],add=(kind,values)=>{const qid=regionQuestId(id,kind);p.content.quests[qid]||={...makeContent('quests',qid),mapId:id,realm:m.realmTier,...values};qs.push(p.content.quests[qid]);return qid;};
  const reward=normal?round(normal.t.xp*2):200+80*m.realmTier;
  if(!normal||locked||m.isSafeZone){
   add('visit',{name:'Vấn Lộ · '+m.name,description:locked?'Ghé thăm '+m.name+' và tìm hiểu chức năng đặc biệt tại đây.':'Đến '+m.name+' để ghi danh với người dẫn đường và tìm hiểu các dịch vụ địa phương.',objective:'visit',targetId:'',goal:1,rewardXp:reward,rewardGold:round(reward*.06),rewards:[]});
  }else{
   const target=normal.t.name,goal=Math.min(10,4+Math.floor(m.realmTier/3));
   const first=add('hunt',{name:'Trừ Yêu · '+target,description:'Đường qua '+m.name+' đang bị '+target+' quấy nhiễu. Hãy tiêu diệt '+goal+' con để mở đường cho những người qua lại.',objective:'kill',targetId:normal.s.monsterId,goal,rewardXp:round(normal.t.xp*goal*.65),rewardGold:round(normal.t.jade*goal*.65),rewards:[{itemId:'hpPot',amount:2}]});
   const herb=m.resources.find(r=>r.kind==='herb')?.herbId;
   if(herb)add('herb',{name:'Dược Lộ · '+m.name,description:'Thu thập linh thảo tại '+m.name+' để bổ sung dược liệu cho lữ nhân bị thương.',objective:'collect',targetId:herb,goal:3,rewardXp:reward,rewardGold:round(reward*.04),rewards:[{itemId:'hpPotMid',amount:1}]});
   if(boss)add('boss',{name:'Trấn Yêu · '+boss.t.name,description:'Sau khi dẹp yêu thú, hãy thách đấu '+boss.t.name+' tại '+m.name+'. Chuẩn bị đủ sinh lực, né vùng chiêu của thủ lĩnh.',objective:'kill',targetId:boss.s.monsterId,goal:1,prerequisite:first,rewardXp:round(boss.t.xp*.55),rewardGold:round(boss.t.jade*.6),rewards:[{itemId:'iron',amount:2}]});
  }
  if(locked)continue;
  const did=regionDialogueId(id),npcId='region_guide_'+key(id);
  if(!m.npcs.some(n=>n.id===npcId)){
   const pos=placeNpc?.(m,p);if(!pos)throw Error('Không có vị trí NPC hợp lệ: '+id);
   const npcName=m.isSafeZone?'Tiếp Dẫn Sứ':'Tuần Du Đạo Nhân';
   m.npcs.push({editorId:'region-guide',id:npcId,name:npcName,modal:'region',dialogueId:did,...pos});
  }
  p.content.dialogues[did]||={id:did,name:'Dẫn đường · '+m.name,npcName:m.npcs.find(n=>n.id===npcId).name,startNodeId:'start',nodes:{
   start:{id:'start',text:m.isSafeZone?'Hoan nghênh đạo hữu đến '+m.name+'. Nơi đây là chốn nghỉ chân, hãy ghi danh trước khi lên đường.':'Đạo hữu đã đến '+m.name+'. Ta đang theo dõi yêu thú nơi này. Hãy chọn việc phù hợp cảnh giới; đừng vội đối đầu thủ lĩnh.',choices:qs.map((q,i)=>({label:q.name,next:'q'+i,questId:'',action:''}))},
   ...Object.fromEntries(qs.map((q,i)=>['q'+i,{id:'q'+i,text:q.description,choices:[{label:'Nhận nhiệm vụ',next:'q'+i,questId:q.id,action:'acceptQuest'},{label:'Nhận thưởng',next:'q'+i,questId:q.id,action:'claimQuest'},{label:'Quay lại',next:'start',questId:'',action:''}]}]))
  }};
 }
 return p;
}
