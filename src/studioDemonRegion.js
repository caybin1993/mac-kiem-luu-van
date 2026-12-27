// Independent Ma Giới branch. Reuse shipped art and scaled templates. Do not
// change existing portal records or overwrite any draft map/monster.
import {BASE,copy,getMap,allMapIds,newMapFromTerrain} from './studioWorldModel.js';
import {getCombat,makeMonster,makeSkill} from './studioCombatModel.js';
import {REALMS} from './data.js';
export const DEMON_MAP_IDS=['ma_mon_quan','huyet_sa_hoang','u_minh_ma_uyen'];
const [HUB,BLOOD,ABYSS]=DEMON_MAP_IDS;
const ANCHOR='ink';
const west={x:133,y:1470},east={x:2387,y:1470},westIn={x:308,y:1470},eastIn={x:2212,y:1470};
const south={x:1260,y:2520},southIn={x:1260,y:2330};
const anchorGate={x:353,y:1680},anchorArrival={x:353,y:1850};
const gate=(editorId,target,label,at,dest)=>({editorId,target,label,...at,tx:dest.x,ty:dest.y});
const table=rows=>rows.map(([itemId,chance,min,max])=>({itemId,chance,min,max}));
const districts=[
 {id:BLOOD,name:'Huyết Sa Hoang',source:'saltDunes',realm:7,description:'Sa mạc huyết nguyệt, nơi yêu linh kết giáp bằng huyết tinh. Huyết Sa Ma Tướng trấn giữ pháp trận phía bắc.',
  names:['Huyết Sa Độc Hạt','Xích Giáp Ma Trùng','Huyết Vũ Yêu Ưng','Huyết Sa Ma Tướng'],factor:2.3,level:19,skill:'Huyết Sa Phong Bạo',shape:'ring',effect:'blood',color:'#e96b75',counts:[10,9,8,1],bossAt:{x:1260,y:650},loot:[['sand',18,1,2],['iron',12,1,2],['hpPot',5,1,1],['gear',5,1,1]],bossLoot:[['sand',100,2,4],['iron',75,2,3],['gear',48,1,1],['frontierSeal',18,1,1],['chest',6,1,1]]},
 {id:ABYSS,name:'U Minh Ma Uyên',source:'fungalVault',realm:8,description:'Hố sâu u minh, tinh thể tím hấp thu linh khí. U Minh Ma Quân điều khiển ma trận, chuyển sang giai đoạn cuồng nộ khi thấp máu.',
  names:['U Minh Cô Hồn','Huyền Dực Ma Bức','Ma Tinh Giáp Thú','U Minh Ma Quân'],factor:1.45,level:24,skill:'U Minh Đoạt Hồn',shape:'circle',effect:'ink',color:'#bf9af2',counts:[12,10,8,1],bossAt:{x:1260,y:650},loot:[['sand',15,1,2],['herb3',8,1,1],['mpPot',5,1,1],['gear',6,1,1]],bossLoot:[['spiritCore',25,1,1],['sand',100,2,4],['gear',55,1,1],['frontierSeal',20,1,1],['chest',8,1,1]]}
];
export function addDemonRegion(project){
 const next=copy(project),ids=new Set(allMapIds(next)),combat=getCombat(next);
 if(DEMON_MAP_IDS.every(id=>ids.has(id)))return next;
 if(DEMON_MAP_IDS.some(id=>ids.has(id)))throw Error('Ma Giới đã tồn tại; không ghi đè.');
 next.combat=combat;
 const sc=(id,x,y,bx=2520,by=2940)=>{const b=BASE[id];return {x:Math.round(x*(b.w/bx)),y:Math.round(y*(b.h/by))};};
 const hub=newMapFromTerrain(HUB,'Ma Môn Quan','bronzeCourt');
 Object.assign(hub,{chapter:'Ma Giới · Ma Môn',realmTier:7,recommendedCp:0,isSafeZone:true,weather:'mist',dayNight:'night',description:'Cửa ải trung lập dưới Ma Giới. Nghỉ chân trước khi tiến vào Huyết Vực hoặc U Minh; không có yêu quái.',spawn:sc('bronzeCourt',1260,1470),
  portals:[gate('ma-return',ANCHOR,'Trầm Mặc Quật',sc('bronzeCourt',south.x,south.y),sc(ANCHOR,anchorArrival.x,anchorArrival.y,2940,3360)),gate('ma-west',BLOOD,'Huyết Sa Hoang',sc('bronzeCourt',west.x,west.y),sc('saltDunes',eastIn.x,eastIn.y)),gate('ma-east',ABYSS,'U Minh Ma Uyên',sc('bronzeCourt',east.x,east.y),sc('fungalVault',westIn.x,westIn.y))]});
 hub.drops=[];next.maps[HUB]=hub;
 for(const [i,d] of districts.entries()){
  const m=newMapFromTerrain(d.id,d.name,d.source),source=BASE[d.source];
  const kx=source.w/2520,ky=source.h/2940;
  Object.assign(m,{chapter:'Ma Giới · '+(i?'U Minh':'Huyết Vực'),realmTier:d.realm,recommendedCp:BASE[i?'bronzeCourt':'fungalVault'].recommendedCp,weather:'mist',dayNight:'night',description:d.description,spawn:sc(d.source,(i?westIn:eastIn).x,(i?westIn:eastIn).y)});
  m.portals=[gate('ma-back',HUB,'Ma Môn Quan',sc(d.source,(i?west:east).x,(i?west:east).y),sc('bronzeCourt',(i?eastIn:westIn).x,(i?eastIn:westIn).y))];
  const skillId='studio_ma_skill_'+i,phaseId='studio_ma_phase_'+i;
  for(const [id,name,power,radius,windup] of [[skillId,d.skill,1.25,125,.85],[phaseId,d.skill+' · Cuồng Nộ',1.6,165,1.1]]){
   if(combat.skills[id])throw Error('Trùng ID kỹ năng Ma Giới.');
   combat.skills[id]={...makeSkill(id),name,owner:'monster',target:'target',shape:d.shape,effect:d.effect,color:d.color,range:260,radius,innerRadius:45,power,windup,cooldown:5,recovery:.55};
  }
  const coreSpawns=source.spawns.filter(s=>!s.extraVariety).slice(0,4);
  m.spawnRules=(coreSpawns.length===4?coreSpawns:source.spawns.slice(0,4)).map((s,k)=>{
   const id='studio_ma_'+i+'_'+k,boss=k===3;
   if(combat.monsters[id])throw Error('Trùng ID yêu quái Ma Giới.');
   const model=makeMonster(id,s.catalogId);
   Object.assign(model,{name:d.names[k],level:d.level+k,hp:Math.round(s.hp*d.factor),atk:Math.round(s.atk*d.factor*.82),def:Math.round((s.def||0)*d.factor),xp:Math.round(s.xp*d.factor*.85),jade:Math.round(s.jade*d.factor*.85),
    skillIds:boss?[skillId]:[],phase2SkillIds:boss?[phaseId]:[],phase2At:.5,phase2Power:1.2});
   combat.monsters[id]=model;
   const at=boss?sc(d.source,d.bossAt.x,d.bossAt.y):sc(d.source,[{x:780,y:1000},{x:1730,y:1100},{x:1260,y:2050}][k].x,[{x:780,y:1000},{x:1730,y:1100},{x:1260,y:2050}][k].y);
   return {editorId:'ma-spawn-'+k,monsterId:id,count:d.counts[k],...at,radius:boss?0:Math.round(110*kx)};
  });
  const bossId=m.spawnRules.at(-1).monsterId;
  m.loot={map:table(d.loot),monsters:{[bossId]:table(d.bossLoot)},modes:{map:'independent',monsters:{[bossId]:'independent'}}};
  m.decorations=[{editorId:'ma-shrine',asset:'assets/props/shrine.png',x:Math.round(1460*kx),y:Math.round(680*ky),width:112,height:140,layer:'object',rotation:0,opacity:1,flipX:false,anchorX:.5,anchorY:1,tint:null},{editorId:'ma-crystal',asset:'assets/props/crystal.png',x:Math.round(825*kx),y:Math.round(1820*ky),width:96,height:112,layer:'object',rotation:0,opacity:1,flipX:true,anchorX:.5,anchorY:1,tint:null}];
  m.colliders=[{editorId:'ma-shrine-wall',shape:'circle',x:Math.round(1460*kx),y:Math.round(670*ky),r:24,kind:'building',flyPassable:false},{editorId:'ma-crystal-wall',shape:'circle',x:Math.round(825*kx),y:Math.round(1810*ky),r:20,kind:'rock',flyPassable:true}];
  next.maps[m.id]=m;
 }
 const anchor=copy(getMap(next,ANCHOR));
 if(anchor.portals.some(p=>p.target===HUB))throw Error('Cổng Ma Môn đã tồn tại.');
 anchor.portals.push(gate('ma-entry',HUB,'Ma Giới → Ma Môn Quan',sc(ANCHOR,anchorGate.x,anchorGate.y,2940,3360),sc('bronzeCourt',southIn.x,southIn.y)));
 next.maps[ANCHOR]=anchor;
 return next;
}
