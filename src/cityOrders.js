// Lệnh địa phương: nhận tại NPC, chỉ tính sự kiện sau khi nhận và đúng bản đồ.
import {saveProfile} from './state.js';
import {cityNpcRole} from './cityNpcArt.js';
const q=(id,city,npc,title,target,type,goal,xp,jade)=>Object.freeze({id,city,npc,title,target,type,goal,xp,jade});
export const CITY_ORDERS=Object.freeze([
 q('ct_village_guide','village','guide','Dấu chân Thính Tùng','pine','visit',1,100,12),
 q('ct_village_chief','village','chief','Yêu thú bên rìa làng','pine','kill',6,180,20),
 q('ct_village_alch','village','alchemist','Trà thuốc đầu mùa','tea','herb',4,180,18),
 q('ct_town_guide','town','guide','Qua bến Thoa Y','marsh','visit',1,220,20),
 q('ct_town_chief','town','chief','Dẹp loạn Đoạn Bi','valley','kill',12,520,45),
 q('ct_town_alch','town','alchemist','Dược liệu ven trạch','marsh','herb',5,340,30),
 q('ct_city_guide','city','guide','Thăm Long Miên','dragon','visit',1,380,35),
 q('ct_city_sword','city','swordmaster','Trấn áp Long Miên','dragon','boss',1,1000,95),
 q('ct_city_alch','city','alchemist','Linh dược Phong Sa','mine','herb',5,650,55),
 q('ct_frontier_guide','frontierCity','guide','Đường vào Trúc Ảnh','bambooHollow','visit',1,500,40),
 q('ct_frontier_chief','frontierCity','chief','Hộ vệ Nguyệt Kính','moonLake','kill',15,1500,100),
 q('ct_frontier_alch','frontierCity','alchemist','Linh Lộ hồi xuân','dewGrove','herb',8,1000,70),
 q('ct_spirit_guide','spiritCity','guide','Dấu ấn Tiên Đảo','heavenIsle','visit',1,900,65),
 q('ct_spirit_sword','spiritCity','swordmaster','Tinh Thần hàng yêu','astralPalace','boss',1,3200,190),
 q('ct_spirit_alch','spiritCity','alchemist','Tiên thảo Cửu Tiêu','nineHeavens','herb',10,2000,135),
 q('ct_demon_guide','demonCity','guide','Qua màn hắc vụ','ink','visit',1,500,40),
 q('ct_demon_chief','demonCity','chief','Bình định Tử Tinh','fungalVault','kill',18,1700,120),
 q('ct_demon_alch','demonCity','alchemist','Độc thảo U Minh','ink','herb',6,1100,80),
 q('ct_gate_guide','ma_mon_quan','guide','Dò đường Huyết Sa','huyet_sa_hoang','visit',1,600,45),
 q('ct_gate_chief','ma_mon_quan','chief','Trấn thủ Ma Môn','u_minh_ma_uyen','boss',1,2400,155),
 q('ct_gate_merchant','ma_mon_quan','merchant','Đoàn lữ Huyết Sa','huyet_sa_hoang','kill',15,1400,95)
]);
const byId=new Map(CITY_ORDERS.map(o=>[o.id,o]));
export const CITY_ORDER_HUBS=Object.freeze([...new Set(CITY_ORDERS.map(o=>o.city))]);
export const isCityOrderHub=id=>CITY_ORDER_HUBS.includes(id);
function journal(p,create=false){
 if(!p)return {};
 if(create){
  if(!p.npcSideQuests||typeof p.npcSideQuests!=='object')p.npcSideQuests={claimed:{}};
  if(!p.npcSideQuests.localOrders||typeof p.npcSideQuests.localOrders!=='object'||Array.isArray(p.npcSideQuests.localOrders))p.npcSideQuests.localOrders={};
 }
 return p.npcSideQuests?.localOrders||{};
}
export function cityOrderState(p,id){
 const o=byId.get(id),s=journal(p)[id];if(!o)return null;
 const progress=Math.max(0,Math.min(o.goal,Math.floor(Number(s?.progress)||0)));
 return {order:o,progress,status:s?.claimed===true?'claimed':!s?'available':progress>=o.goal?'ready':'active'};
}
export function cityOrdersFor(p,city,npcId=null){
 return CITY_ORDERS.filter(q=>q.city===city&&(!npcId||q.npc===cityNpcRole(npcId))).map(q=>cityOrderState(p,q.id));
}
export function hasReadyCityOrder(p){return CITY_ORDERS.some(q=>cityOrderState(p,q.id).status==='ready');}
export function cityOrderBadge(p,city,npcId){
 const rows=cityOrdersFor(p,city,npcId);
 return rows.some(s=>s.status==='ready')?'?':rows.some(s=>s.status==='available')?'!':rows.some(s=>s.status==='active')?'…':'';
}
const persist=p=>p._studioSandbox===true||saveProfile(p)===true;
const sameNpc=(p,o,city,npcId)=>o&&p?.zoneId===city&&o.city===city&&o.npc===cityNpcRole(npcId);
export function acceptCityOrder(p,id,city,npcId){
 const s=cityOrderState(p,id);if(!sameNpc(p,s?.order,city,npcId)||s.status!=='available')return {ok:false,msg:'Hãy gặp đúng NPC giao nhiệm vụ.'};
 const j=journal(p,true);j[id]={progress:0,claimed:false};
 if(!persist(p)){delete j[id];return {ok:false,msg:'Không lưu được nhiệm vụ, hãy thử lại.'};}
 return {ok:true,msg:'Đã nhận: '+s.order.title};
}
export function recordCityOrder(p,kind,zoneId){
 const j=journal(p),completed=[];
 for(const o of CITY_ORDERS){
  const s=j[o.id];if(!s||s.claimed||o.target!==zoneId||o.type!==kind||s.progress>=o.goal)continue;
  s.progress=Math.min(o.goal,Math.max(0,Math.floor(Number(s.progress)||0))+1);
  if(s.progress===o.goal)completed.push(o.title);
 }
 return completed;
}
export function claimCityOrder(p,id,city,npcId){
 const s=cityOrderState(p,id);
 if(!sameNpc(p,s?.order,city,npcId)||s.status!=='ready')return {ok:false,msg:'Chưa đủ mục tiêu hoặc chưa gặp đúng NPC trả nhiệm vụ.'};
 const j=journal(p),old={xp:p.xp,jade:p.jade,claimed:j[id].claimed};
 j[id].claimed=true;p.xp=(p.xp||0)+s.order.xp;p.jade=(p.jade||0)+s.order.jade;
 if(!persist(p)){j[id].claimed=old.claimed;p.xp=old.xp;p.jade=old.jade;return {ok:false,msg:'Không lưu được phần thưởng, hãy thử lại.'};}
 return {ok:true,msg:'Hoàn thành '+s.order.title+'! +'+s.order.xp+' Tu Vi, +'+s.order.jade+' Linh Ngọc'};
}
