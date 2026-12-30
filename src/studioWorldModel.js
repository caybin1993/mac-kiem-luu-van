import {validatePowerCurve} from './powerCurve.js';
import {isVisualWeather} from './mapWeather.js';
import {validAmbientPreset} from './mapAudio.js';
import {validRealmProgression} from './realmProgression.js';
import {validateWeaponLoot} from './weaponLoot.js';
import {validateEquipmentRules} from './equipmentSystem.js';
// World Studio schema v1. Values are WORLD PIXELS; existing spawn stats are already scaled.
import {ZONES, REALMS, WEAPONS, WORLD_MONSTERS, WEATHER_CYCLE} from './data.js';
import {runtimeMonster,validateCombat,getCombat,baseMonsterEditId,baseAnimEditId} from './studioCombatModel.js';
import {validateContent,lootItems,getContent,STOCK_ITEMS} from './studioContentModel.js';
import {CollisionField} from './collision.js';
import {refreshChronicleCatalog} from './chronicle.js';
import {validateElementRules} from './elementSystem.js';
import {validateWeaponBalance} from './weaponBalance.js';
import {validateSkillProgression} from './skillProgression.js';
import {MAP_REPAINTS} from './mapRepaint.js';
import {LANDSCAPES} from './seamlessTerrain.js';
export const VERSION=1;
export const copy=v=>JSON.parse(JSON.stringify(v));
export const BASE=copy(ZONES);
export const MONSTERS=new Map(WORLD_MONSTERS.map(m=>[m.id,m]));
const templates=new Map(Object.values(BASE).flatMap(z=>z.spawns.map(s=>[s.catalogId,s])));
export const LOCKED_MAPS=new Set(['trang_vien','swordTomb','loi_dai']);
export const LAYERS=['ground','object','foreground'];
export const HERBS=['herb1','herb2','herb3'];
export const STUDIO_LOOT_ITEMS=STOCK_ITEMS;
export function lootMode(loot,monsterId){
 const m=loot?.modes?.monsters;
 if(m&&Object.hasOwn(m,monsterId))return m[monsterId]==='weighted'?'weighted':'independent';
 return loot?.modes?.map==='weighted'?'weighted':'independent';
}
export function isLootRowEligible(r,ctx=null){
 if(!r)return false;
 if(!ctx)return true;
 if(r.minRealm>0&&(ctx.realmIdx??0)<r.minRealm)return false;
 if(r.weather&&ctx.weatherId&&ctx.weatherId!==r.weather)return false;
 if(r.timeOfDay==='day'&&ctx.isNight===true)return false;
 if(r.timeOfDay==='night'&&ctx.isNight===false)return false;
 if(r.firstKillOnly&&ctx.isFirstKill===false)return false;
 if(r.dailyCap>0&&ctx.state?.daily){
  const dk=(ctx.dayKey||'local')+'|'+(ctx.scopeKey||'map')+'|'+r.itemId;
  if((ctx.state.daily[dk]||0)>=r.dailyCap)return false;
 }
 return true;
}
export function rollStudioLoot(loot,monsterId,rng=Math.random,multiplier=1,ctx=null){
 const own=loot?.monsters&&Object.hasOwn(loot.monsters,monsterId);
 const table=own?loot.monsters[monsterId]:loot?.map;
 if(!Array.isArray(table))return null;
 const mode=lootMode(loot,monsterId);
 const scopeKey=own?'m:'+monsterId:'map';
 const state=ctx?.state||null;
 if(state){state.pity||={};state.daily||={};}
 const dayKey=ctx?.dayKey||'local';
 const pityKey=id=>scopeKey+'|'+id;
 const dailyKey=id=>dayKey+'|'+scopeKey+'|'+id;
 const rollQty=r=>r.min+Math.floor(rng()*(r.max-r.min+1));
 const emit=r=>{
  const amount=rollQty(r);
  if(state){
   state.pity[pityKey(r.itemId)]=0;
   if(r.dailyCap>0)state.daily[dailyKey(r.itemId)]=(state.daily[dailyKey(r.itemId)]||0)+amount;
  }
  return {kind:r.itemId==='gear'?'gear':'item',itemId:r.itemId,amount,pityTriggered:Boolean(r._pity),...(r.rarityMin!=null?{rarity:r.rarityMin+Math.floor(rng()*(r.rarityMax-r.rarityMin+1))}:{})};
 };
 const rowCtx=ctx?{...ctx,scopeKey}:null;
 const eligible=table.filter(r=>isLootRowEligible(r,rowCtx));
 const out=[];
 if(mode==='weighted'){
  const forced=eligible.filter(r=>r.pity>0&&state&&((state.pity[pityKey(r.itemId)]||0)+1)>=r.pity);
  if(forced.length){
   const chosen=forced[0];
   out.push(emit({...chosen,_pity:true}));
   if(state)for(const r of eligible)if(r.itemId!==chosen.itemId&&r.pity>0)state.pity[pityKey(r.itemId)]=(state.pity[pityKey(r.itemId)]||0)+1;
   return out;
  }
  const weights=eligible.map(r=>Math.max(0,Number(r.weight??r.chance??0)));
  const total=weights.reduce((s,w)=>s+w,0);
  if(total<=0){
   if(state)for(const r of eligible)if(r.pity>0)state.pity[pityKey(r.itemId)]=(state.pity[pityKey(r.itemId)]||0)+1;
   return out;
  }
  let pick=rng()*total,chosen=eligible[eligible.length-1];
  for(let i=0;i<eligible.length;i++){pick-=weights[i];if(pick<0){chosen=eligible[i];break;}}
  if(chosen){
   out.push(emit(chosen));
   if(state)for(const r of eligible)if(r.itemId!==chosen.itemId&&r.pity>0)state.pity[pityKey(r.itemId)]=(state.pity[pityKey(r.itemId)]||0)+1;
  }
  return out;
 }
 // Independent mode (supports pity + conditions + daily cap)
 for(const r of eligible){
  const forced=r.pity>0&&state&&((state.pity[pityKey(r.itemId)]||0)+1)>=r.pity;
  if(forced||rng()*100<Math.min(100,(r.chance+(r.weatherBonus?(ctx?.dropBonus||0)*100:0))*multiplier)){
   out.push(emit({...r,_pity:forced}));
  }else if(state&&r.pity>0){
   state.pity[pityKey(r.itemId)]=(state.pity[pityKey(r.itemId)]||0)+1;
  }
 }
 return out;
}
export const NPC_MODALS=['cultivation','bag','workshop','weapons','quests','region'];
export const ASSET_RE=/^assets\/[A-Za-z0-9_./-]+\.(png|webp|jpe?g)$/i;
export const assetValid=id=>typeof id==='string'&&ASSET_RE.test(id)&&!id.includes('..')&&!id.includes('//');
export const newId=()=>globalThis.crypto?.randomUUID?.()||('e'+Date.now().toString(36)+Math.random().toString(36).slice(2,9));
const withIds=(arr,prefix)=>arr.map((v,i)=>({...copy(v),editorId:prefix+'-'+i}));
export function fromBase(id){
 const z=BASE[id]; if(!z)throw Error('Không tìm thấy bản đồ');
 return {id,name:z.name,chapter:z.chapter,realmTier:z.realmTier,recommendedCp:z.recommendedCp,isSafeZone:z.safe,
  w:z.w,h:z.h,ground:z.ground,spawn:copy(z.spawn),background:null,collisionMode:'inherit',decorations:[],colliders:[],
  portals:withIds(z.portals,'portal'),npcs:withIds(z.npcs,'npc'),resources:withIds(z.props,'resource'),
  spawnRules:z.spawns.map((s,i)=>({editorId:'mob-'+i,monsterId:s.catalogId,count:s.boss?1:s.count,x:null,y:null,radius:90})),
  weather:'auto',visualWeather:'auto',ambientGain:100,ambientPreset:'auto',dayNight:'auto',description:z.ambience?.description||z.desc||MAP_REPAINTS[id]?.desc||LANDSCAPES[id]?.[2]||'',drops:copy(z.drops||[])};
}
export function newMap(id,name,w=1600,h=1800){
 return {id,name,chapter:'Nhân Giới · Tân Cảnh',realmTier:0,recommendedCp:0,isSafeZone:true,w,h,ground:'#435a40',spawn:{x:Math.round(w/2),y:Math.round(h/2)},background:null,collisionMode:'replace',decorations:[],colliders:[],portals:[],npcs:[],resources:[],spawnRules:[],weather:'auto',visualWeather:'auto',ambientGain:100,ambientPreset:'auto',dayNight:'auto',description:'',drops:[]};
}
// Terrain references are restricted to existing, ordinary combat maps. Preserve
// the original art footprint and independent map/portal/spawn identity.
export const TERRAIN_TEMPLATES=Object.keys(BASE).filter(id=>!BASE[id].safe&&!LOCKED_MAPS.has(id));
export function newMapFromTerrain(id,name,sourceId){
 if(!TERRAIN_TEMPLATES.includes(sourceId)||Object.hasOwn(BASE,id))throw Error('Không thể kế thừa địa hình này.');
 const source=fromBase(sourceId);
 return {...newMap(id,name,source.w,source.h),terrainSource:sourceId,chapter:source.chapter,
  realmTier:source.realmTier,recommendedCp:source.recommendedCp,isSafeZone:false,
  ground:source.ground,spawn:copy(source.spawn),collisionMode:'inherit',drops:copy(source.drops)};
}
export const terrainBase=zone=>zone.studio?.terrainSource?BASE[zone.studio.terrainSource]||zone:zone;
export const emptyProject=()=>({schemaVersion:VERSION,maps:{}});
const finite=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const string=(s,max=160)=>typeof s==='string'&&s.length<=max;
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
const xy=(p,z)=>plain(p)&&finite(p.x,0,z.w)&&finite(p.y,0,z.h);
const center=(p,z)=>xy(p,z)&&p.x>=42&&p.x<=z.w-42&&p.y>=50&&p.y<=z.h-50;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function getMap(project,id){return Object.hasOwn(project.maps,id)?project.maps[id]:(Object.hasOwn(BASE,id)?fromBase(id):null);}
export function allMapIds(project){return [...new Set([...Object.keys(BASE),...Object.keys(project.maps)])];}
// Non-destructive migration for Studio drafts saved before the 3x hunting-map expansion
// (legacy 2940x3360 -> 5092x5820, 2520x2940 -> 4365x5092). Keeps all user edits intact.
export function upgradeLegacyDraftScale(project){
 if(!plain(project)||!plain(project.maps))return project;
 const sideScale=Math.sqrt(3);
 const ratios=new Map();
 for(const [id,m] of Object.entries(project.maps)){
  if(!plain(m))continue;
  const ref=(Object.hasOwn(BASE,id)?BASE[id]:null)||(m.terrainSource&&BASE[m.terrainSource]?BASE[m.terrainSource]:null);
  if(!ref||ref.safe||ref.instance)continue;
  const kx=ref.w/m.w,ky=ref.h/m.h;
  if(Math.abs(kx-sideScale)<0.02&&Math.abs(ky-sideScale)<0.02){
   ratios.set(id,{kx,ky});
   m.w=ref.w;m.h=ref.h;
   if(m.spawn){m.spawn.x=Math.round(m.spawn.x*kx);m.spawn.y=Math.round(m.spawn.y*ky);}
   for(const pt of m.portals||[]){pt.x=Math.round(pt.x*kx);pt.y=Math.round(pt.y*ky);}
   for(const pr of m.resources||[]){pr.x=Math.round(pr.x*kx);pr.y=Math.round(pr.y*ky);}
   for(const d of m.decorations||[]){d.x=Math.round(d.x*kx);d.y=Math.round(d.y*ky);}
   for(const c of m.colliders||[]){
    if(c.shape==='rect'){c.x1=Math.round(c.x1*kx);c.y1=Math.round(c.y1*ky);c.x2=Math.round(c.x2*kx);c.y2=Math.round(c.y2*ky);}
    else{c.x=Math.round(c.x*kx);c.y=Math.round(c.y*ky);}
   }
   for(const s of m.spawnRules||[]){
    if(typeof s.x==='number')s.x=Math.round(s.x*kx);
    if(typeof s.y==='number')s.y=Math.round(s.y*ky);
    if(typeof s.radius==='number')s.radius=Math.round(s.radius*kx);
   }
  }
 }
 if(ratios.size){
  for(const m of Object.values(project.maps)){
   if(!plain(m))continue;
   for(const pt of m.portals||[]){
    const r=ratios.get(pt.target);
    if(r){pt.tx=Math.round(pt.tx*r.kx);pt.ty=Math.round(pt.ty*r.ky);}
   }
  }
 }
 return project;
}
export function validateProject(project,assetIds=null){
 const errors=[],warnings=[];const err=(id,t)=>errors.push(id+': '+t);const warn=(id,t)=>warnings.push(id+': '+t);
 if(!plain(project)||project.schemaVersion!==VERSION||!plain(project.maps)){return {errors:['Phiên bản cấu hình không hợp lệ.'],warnings};}
 if(project.realmProgression!==undefined&&!validRealmProgression(project.realmProgression))errors.push('Ngưỡng Tu Vi không hợp lệ.');
 if(project.powerCurve!==undefined&&!validatePowerCurve(project.powerCurve))errors.push('Cấu hình lực chiến không hợp lệ.');
 errors.push(...validateElementRules(project.elements));
 errors.push(...validateWeaponBalance(project.weaponBalance));
 errors.push(...validateSkillProgression(project.skillProgression,project));
 if(project.skillProgression&&!errors.length){
   const c=project.skillProgression,validMaps=new Set(allMapIds(project)),validMonsters=new Set([...MONSTERS.keys(),...Object.keys(getCombat(project).monsters||{})]);
   for(const [id,r] of [...Object.entries(c.stockRules),...Object.entries(c.extras).map(([id,s])=>[id,s.rule])]){
     if(r.mapId&&!validMaps.has(r.mapId))errors.push(id+': bản đồ rơi bí tịch không tồn tại.');
     if(r.monsterId&&!validMonsters.has(r.monsterId))errors.push(id+': quái/boss rơi bí tịch không tồn tại.');
   }
   if(assetIds)for(const s of Object.values(c.extras))for(const a of [s.iconAsset,s.vfxAsset])if(a&&!assetIds.has(a))errors.push(s.id+': tài nguyên ảnh không tồn tại.');
 }
 errors.push(...validateEquipmentRules(project.equipment,{maps:new Set(allMapIds(project).filter(id=>!getMap(project,id)?.isSafeZone)),monsters:new Set([...MONSTERS.keys(),...Object.keys(getCombat(project).monsters||{})]),assets:assetIds}));
 errors.push(...validateWeaponLoot(project.equipment?.weaponLoot,{maps:new Set(allMapIds(project).filter(id=>!getMap(project,id)?.isSafeZone)),monsters:new Set([...MONSTERS.keys(),...Object.keys(getCombat(project).monsters||{})]),assets:assetIds}));
 const combat=validateCombat(project,assetIds);errors.push(...combat.errors);warnings.push(...combat.warnings);
 if(combat.errors.length)return {errors,warnings};
 if(project.elements&&!errors.length){
  const validSkills=new Set([...Object.values(WEAPONS).flatMap(w=>w.skills.map(s=>s.id)),...Object.keys(getCombat(project).skills||{})]);
  const validMonsters=new Set([...WORLD_MONSTERS.map(m=>m.id),...Object.keys(getCombat(project).monsters||{})]);
  for(const id of Object.keys(project.elements.skillElements))if(!validSkills.has(id))err('Ngũ Hành','Chiêu không tồn tại: '+id);
  for(const id of Object.keys(project.elements.monsterElements))if(!validMonsters.has(id))err('Ngũ Hành','Quái không tồn tại: '+id);
 }
 const content=validateContent(project,assetIds);errors.push(...content.errors);warnings.push(...content.warnings);if(content.errors.length)return {errors,warnings};
 const ids=Object.keys(project.maps);
 if(ids.length>150){return {errors:['Tối đa 150 bản đồ chỉnh sửa.'],warnings};}
 const exists=id=>assetValid(id)&&(!assetIds||assetIds.has(id));
 for(const id of ids){
  const z=project.maps[id],b=Object.hasOwn(BASE,id)?BASE[id]:null,fail=t=>err(id,t);
  if(!plain(z)||z.id!==id||!/^([a-zA-Z][a-zA-Z0-9_]{1,63})$/.test(id)||['constructor','prototype','__proto__'].includes(id)){fail('ID không hợp lệ.');continue;}
  if(!string(z.name,100)||!z.name.trim()||!string(z.chapter,100)||!string(z.description,1000))fail('Tên, chương hoặc mô tả không hợp lệ.');
  if(!Number.isInteger(z.w)||!Number.isInteger(z.h)||!finite(z.w,480,6000)||!finite(z.h,480,6000))fail('Kích thước 480–6000 px, số nguyên.');
  const template=z.terrainSource&&TERRAIN_TEMPLATES.includes(z.terrainSource)?BASE[z.terrainSource]:null;
  if(z.terrainSource!==undefined&&(!template||b))fail('Nguồn địa hình kế thừa không hợp lệ.');
  if((b||template)&&!b?.tiledBiome&&(z.w!==(b||template).w||z.h!==(b||template).h))fail('Không đổi kích thước bản đồ kế thừa địa hình.');
  if(!center(z.spawn,z))fail('Điểm xuất hiện ngoài giới hạn di chuyển.');
  if(!Number.isInteger(z.realmTier)||!finite(z.realmTier,0,REALMS.length-1)||!finite(z.recommendedCp,0,1e12)||typeof z.isSafeZone!=='boolean')fail('Cảnh giới, lực chiến hoặc loại vùng không hợp lệ.');
  if(z.isSafeZone&&z.recommendedCp!==0)warn(id,'Vùng an toàn nên có lực chiến đề xuất bằng 0.');
  if(!/^#[0-9a-f]{6}$/i.test(z.ground)||!['inherit','replace'].includes(z.collisionMode)||(!b&&!template&&z.collisionMode==='inherit'))fail('Màu nền hoặc chế độ va chạm không hợp lệ.');
  if(z.background!==null&&!exists(z.background))fail('Ảnh nền không tồn tại.');
  if(z.background!==null&&z.collisionMode!=='replace')fail('Ảnh nền thay mới cần chế độ va chạm tự vẽ.');
  if((b||template)&&z.collisionMode==='replace'&&z.background===null)fail('Giữ nền cũ phải giữ collider gốc.');
  if(!['auto',...WEATHER_CYCLE.map(w=>w.id)].includes(z.weather)||!['auto','day','night'].includes(z.dayNight)||!isVisualWeather(z.visualWeather)||!validAmbientPreset(z.ambientPreset)||(z.ambientGain!=null&&(!Number.isFinite(z.ambientGain)||z.ambientGain<0||z.ambientGain>100)))fail('Thiên tượng không hợp lệ.');
  const fields=['decorations','colliders','portals','npcs','resources','spawnRules','drops'];
  if(fields.some(k=>!Array.isArray(z[k]))){fail('Thiếu danh sách lớp dữ liệu.');continue;}
  if(z.decorations.length>600||z.colliders.length>400||z.portals.length>40||z.npcs.length>80||z.resources.length>120||z.spawnRules.length>100){fail('Vượt số lượng tối đa đối tượng.');continue;}
  const objectIds=new Set();
  for(const k of fields.filter(k=>k!=='drops'))for(const e of z[k]){
   if(!plain(e)||!string(e.editorId,100)||!e.editorId||objectIds.has(e.editorId)){fail('Thiếu hoặc trùng ID đối tượng.');continue;}
   objectIds.add(e.editorId);
  }
  for(const d of z.decorations){if(!plain(d)||!xy(d,z)||!exists(d.asset)||!finite(d.width,8,2000)||!finite(d.height,8,2000)||!finite(d.rotation,-180,180)||!finite(d.opacity,0,1)||typeof d.flipX!=='boolean'||!LAYERS.includes(d.layer)||!finite(d.anchorX,0,1)||!finite(d.anchorY,0,1)||!(d.tint==null||/^#[0-9a-f]{6}$/i.test(d.tint)))fail('Cảnh vật có ảnh, vị trí hoặc thuộc tính không hợp lệ.');}
  const validColliders=[];
  for(const c of z.colliders){if(!plain(c)||!['rect','circle'].includes(c.shape)||typeof c.flyPassable!=='boolean'||!string(c.kind,40)){fail('Vùng va chạm không hợp lệ.');continue;}
   const ok=c.shape==='rect'?finite(c.x1,0,z.w)&&finite(c.y1,0,z.h)&&finite(c.x2,c.x1+1,z.w)&&finite(c.y2,c.y1+1,z.h):xy(c,z)&&finite(c.r,4,1200)&&c.x-c.r>=0&&c.y-c.r>=0&&c.x+c.r<=z.w&&c.y+c.r<=z.h;
   if(!ok)fail('Vùng va chạm vượt biên hoặc có kích thước sai.');else validColliders.push(c);
  }
  for(const p of z.portals){
   if(!plain(p)||!center(p,z)||!string(p.label,100)||!p.label.trim()||typeof p.target!=='string'||!allMapIds(project).includes(p.target)){fail('Cổng thiếu đích, nhãn hoặc tọa độ hợp lệ.');continue;}
   const destination=getMap(project,p.target);if(!destination||!center({x:p.tx,y:p.ty},destination))fail('Điểm đến của cổng ngoài giới hạn bản đồ '+p.target+'.');
   else if(!Array.isArray(destination.portals)||!destination.portals.some(q=>q?.target===id))warn(id,'Cổng đến '+destination.name+' chưa có đường về.');
  }
  const npcIds=new Set(); for(const n of z.npcs){if(!plain(n)||!xy(n,z)||!string(n.id,80)||!n.id||npcIds.has(n.id)||!string(n.name,100)||!NPC_MODALS.includes(n.modal)&&!b?.npcs.some(v=>v.id===n.id&&v.modal===n.modal))fail('NPC thiếu ID, tên, vị trí hoặc chức năng hợp lệ.');else {npcIds.add(n.id);if(n.dialogueId&&!getContent(project).dialogues?.[n.dialogueId])fail('NPC tham chiếu hội thoại không tồn tại.');}}
  for(const r of z.resources){if(!plain(r)||!xy(r,z)||!(r.kind==='herb'&&HERBS.includes(r.herbId)||r.kind==='portal'&&string(r.label,100)||b?.props.some((v,i)=>same(r,{...v,editorId:'resource-'+i}))))fail('Tài nguyên không hợp lệ.');}
  let total=0; for(const s of z.spawnRules){const t=plain(s)&&runtimeMonster(project,s.monsterId);if(!t||!Number.isInteger(s.count)||!finite(s.count,1,220)||t.boss&&s.count!==1||!(s.x===null&&s.y===null||center(s,z))||!finite(s.radius,0,400)){fail('Điểm sinh quái có mẫu, số lượng hoặc vị trí sai.');continue;}total+=s.count;}
  if(total>500)fail('Tối đa 500 quái trên một bản đồ.');
  if(z.isSafeZone&&total>0)fail('Không được có quái trong vùng an toàn.');
  if(z.balance!==undefined){const v=z.balance;if(z.isSafeZone||LOCKED_MAPS.has(id)||!plain(v)||v.version!==1||!["gentle","standard","hard","journey","ascension","steady"].includes(v.preset)||!plain(v.monsters))fail('Cấu hình cân bằng địa vực không hợp lệ.');else for(const [mid,o] of Object.entries(v.monsters)){if(!z.spawnRules.some(s=>s.monsterId===mid)||!plain(o)||Object.keys(o).some(k=>!['hp','atk','def','xp','jade'].includes(k))||!['hp','atk','def','xp','jade'].every(k=>Number.isInteger(o[k])&&finite(o[k],k==='hp'||k==='atk'?1:0,k==='hp'?1e12:k==='jade'?1e9:1e10)))fail('Chỉ số cân bằng quái sai: '+mid);}}
  if(z.drops.some(d=>typeof d!=='string'))fail('ID bảng rơi không hợp lệ.');
  if(z.loot!==undefined){
   const l=z.loot;
   if(!plain(l)||!plain(l.monsters)||!(l.map===null||Array.isArray(l.map))){fail('Cấu hình bảng rơi sai.');}
   else{
    if(l.modes!==undefined){
     if(!plain(l.modes)||l.modes.map!==undefined&&!['independent','weighted'].includes(l.modes.map)||l.modes.monsters!==undefined&&(!plain(l.modes.monsters)||Object.values(l.modes.monsters).some(v=>!['independent','weighted'].includes(v))))fail('Chế độ bảng rơi phải là independent hoặc weighted.');
    }
    const entries=[['map',l.map],...Object.entries(l.monsters)];
    const wIds=new Set(WEATHER_CYCLE.map(w=>w.id));
    for(const [key,table] of entries){
     if(key!=='map'&&!z.spawnRules.some(r=>r?.monsterId===key))fail('Bảng rơi tham chiếu quái không có trên bản đồ.');
     if(table===null&&key==='map')continue;
     if(!Array.isArray(table)||table.length>30){fail('Bảng rơi tối đa 30 mục.');continue;}
     if(z.isSafeZone)fail('Không đặt bảng rơi cho vùng an toàn.');
     const seen=new Set();
     for(const r of table){
      if(!plain(r)||!Object.hasOwn(lootItems(project),r.itemId)||seen.has(r.itemId)||!finite(r.chance,0,100)||!Number.isInteger(r.min)||!Number.isInteger(r.max)||!finite(r.min,1,99)||!finite(r.max,r.min,99)||(r.itemId==='gear'||getContent(project).items[r.itemId]?.type==='equipment')&&(r.min!==1||r.max!==1)){fail('Mục rơi sai ID, trùng, tỷ lệ hoặc số lượng.');continue;}
      if(r.rarityMin!==undefined&&(!Number.isInteger(r.rarityMin)||!Number.isInteger(r.rarityMax)||r.itemId!=='gear'||!finite(r.rarityMin,0,4)||!finite(r.rarityMax,r.rarityMin,4)))fail('Phẩm chất trang bị rơi không hợp lệ.');
      if(r.weatherBonus!==undefined&&typeof r.weatherBonus!=='boolean')fail('Cờ thưởng thời tiết không hợp lệ.');
      if(r.weight!==undefined&&!finite(r.weight,0,10000))fail('Trọng số rơi phải từ 0–10000.');
      if(r.pity!==undefined&&(!Number.isInteger(r.pity)||!finite(r.pity,0,10000)))fail('Ngưỡng pity phải là số nguyên 0–10000.');
      if(r.dailyCap!==undefined&&(!Number.isInteger(r.dailyCap)||!finite(r.dailyCap,0,9999)))fail('Giới hạn ngày phải là số nguyên 0–9999.');
      if(r.minRealm!==undefined&&(!Number.isInteger(r.minRealm)||!finite(r.minRealm,0,REALMS.length-1)))fail('Cảnh giới điều kiện rơi không hợp lệ.');
      if(r.weather!==undefined&&r.weather!==''&&!wIds.has(r.weather))fail('Điều kiện thời tiết rơi không hợp lệ.');
      if(r.timeOfDay!==undefined&&!['','day','night'].includes(r.timeOfDay))fail('Điều kiện ngày/đêm không hợp lệ.');
      if(r.firstKillOnly!==undefined&&typeof r.firstKillOnly!=='boolean')fail('Cờ lần đầu rơi phải là boolean.');
      seen.add(r.itemId);
     }
    }
   }
  }
  if(LOCKED_MAPS.has(id)&&b){const original=fromBase(id);for(const k of ['isSafeZone','spawn','background','collisionMode','portals','npcs','resources','spawnRules','colliders'])if(!same(z[k],original[k]))fail('Bản đồ đặc biệt được bảo vệ: '+k+'.');}
  if(id==='village'&&!z.portals.some(p=>p?.target==='trang_vien'&&same(p,fromBase('village').portals.find(q=>q.target==='trang_vien'))))fail('Phải giữ cổng Trang Viên nguyên vẹn.');
  if(z.w<=6000&&z.h<=6000&&validColliders.length===z.colliders.length){
   const f=new CollisionField(z,validColliders,'walk');if(!f.free(z.spawn))fail('Điểm xuất hiện bị chặn bởi collider mới.');
   for(const p of z.portals)if(plain(p)&&center(p,z)&&!f.free(p))fail('Cổng '+p.label+' bị chặn bởi collider mới.');
   for(const n of z.npcs)if(plain(n)&&center(n,z)&&!f.free(n))warn(id,'NPC '+n.name+' nằm trong collider mới.');
  }
  if(!b&&!z.portals.length)warn(id,'Bản đồ mới chưa có cổng kết nối.');
  if(!b&&!template&&!z.background)warn(id,'Bản đồ mới đang dùng nền màu trơn.');
  if(z.background&&z.colliders.length===0)warn(id,'Ảnh nền mới chưa có vùng va chạm tự vẽ.');
 }
 return {errors,warnings};
}
// Map-specific runtime stat overlay: values already use the same scale as spawned enemies.
export function effectiveMapMonster(project,m,id){const s=runtimeMonster(project,id),o=m?.balance?.monsters?.[id];return s&&o?{...s,...o,studioBalanced:true,scaleWithStatScale:false}:s;}
export function buildRuntimeMap(m,project=null){
 const b=Object.hasOwn(BASE,m.id)?BASE[m.id]:null;
 const template=m.terrainSource&&TERRAIN_TEMPLATES.includes(m.terrainSource)?BASE[m.terrainSource]:null;
 const z=b?copy(b):template?{...copy(template),id:m.id,tier:'Tân Cảnh',mapPos:{x:50,y:50}}:{id:m.id,tier:'Tân Cảnh',baseMap:'studio',mapPos:{x:50,y:50},filter:'',ground:m.ground,pathColor:'#a19068'};
 const baseTiledProps=(b?.tiledBiome&&!m.resources.some(r=>r.propId))?b.props.filter(p=>p.propId):[];
 const scaledTiled=Boolean(b?.tiledBiome&&(b.w!==m.w||b.h!==m.h));
 const sx=scaledTiled?b.w/m.w:1,sy=scaledTiled?b.h/m.h:1;
 const portals=copy(m.portals).map(p=>{
  const bp=scaledTiled?b.portals.find(q=>q.target===p.target):null;
  return bp?{...p,x:bp.x,y:bp.y}:scaledTiled?{...p,x:Math.round(p.x*sx),y:Math.round(p.y*sy)}:p;
 });
 const npcs=copy(m.npcs).map(n=>scaledTiled?{...n,x:Math.round(n.x*sx),y:Math.round(n.y*sy)}:n);
 const resources=copy(m.resources).map(r=>scaledTiled?{...r,x:Math.round(r.x*sx),y:Math.round(r.y*sy)}:r);
 Object.assign(z,{name:m.name,chapter:m.chapter,realm:m.realmTier,realmTier:m.realmTier,recommendedCp:m.recommendedCp,safe:m.isSafeZone,isSafeZone:m.isSafeZone,w:scaledTiled?b.w:m.w,h:scaledTiled?b.h:m.h,ground:scaledTiled?b.ground:m.ground,spawn:scaledTiled?copy(b.spawn):copy(m.spawn),
  portals,links:[...new Set(portals.map(p=>p.target))],npcs,props:[...copy(baseTiledProps),...resources],
  ambience:{...z.ambience,description:m.description,ground:m.ground},drops:copy(m.drops),
  studio:{background:m.background,blank:!b&&!template&&!m.background,terrainSource:template?m.terrainSource:null,collisionMode:m.collisionMode,decorations:copy(m.decorations),colliders:copy(m.colliders),weather:m.weather,visualWeather:m.visualWeather||'auto',ambientGain:m.ambientGain??100,ambientPreset:m.ambientPreset||"auto",dayNight:m.dayNight,loot:copy(m.loot||{map:null,monsters:{}})}});
 z.spawns=m.spawnRules.map(r=>({...copy(effectiveMapMonster(project,m,r.monsterId)),count:r.count,...(r.x===null?{}:{studioHome:{x:r.x,y:r.y,radius:r.radius}})}));
 z.spawnRules=m.spawnRules.map(r=>({monsterId:r.monsterId,count:r.count}));
 return z;
}
export function applyProject(project){
 const result=validateProject(project);if(result.errors.length)throw Error(result.errors.join('\n'));
 for(const z of Object.values(project.maps))ZONES[z.id]=buildRuntimeMap(z,project);
 // Sync incoming portal arrival coordinates when a tiledBiome base map was expanded beyond the release snapshot.
 for(const [id,z] of Object.entries(ZONES)){
  for(const p of z.portals||[]){
   const t=ZONES[p.target],bt=BASE[p.target],mt=project.maps[p.target];
   if(!t?.tiledBiome||!bt||!mt||(bt.w===mt.w&&bt.h===mt.h))continue;
   const bp=BASE[id]?.portals?.find(q=>q.target===p.target);
   if(bp){p.tx=bp.tx;p.ty=bp.ty;}
   else{p.tx=Math.round((p.tx/mt.w)*t.w);p.ty=Math.round((p.ty/mt.h)*t.h);}
  }
 }
 const c=getCombat(project),monMap=c.monsters||{},animMap=c.animations||{};
 if(Object.keys(monMap).length||Object.keys(animMap).length){
  for(const [id,base] of Object.entries(BASE)){
   if(Object.hasOwn(project.maps,id))continue;
   const touched=base.spawns.some(s=>Object.hasOwn(monMap,baseMonsterEditId(s.catalogId))||Object.hasOwn(animMap,baseAnimEditId(s.kind)));
   if(touched)ZONES[id]=buildRuntimeMap(fromBase(id),project);
  }
 }
 refreshChronicleCatalog();
}
export function runtimeColliders(z){return (z.studio?.colliders||[]).map(c=>c.shape==='circle'?{x:c.x,y:c.y,r:c.r,kind:c.kind,flyPassable:c.flyPassable}:{x1:c.x1,y1:c.y1,x2:c.x2,y2:c.y2,kind:c.kind,flyPassable:c.flyPassable});}

