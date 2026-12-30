// Illustrated realm atlas. Coordinates are normalized and independent from the
// actual map spawn, walk/fly collision, and portal coordinates.
import {WORLD_REALMS,worldGroup,portalRoute} from './worldHierarchy.js';
import {hierarchyDetail} from './worldHierarchyUI.js';
import {formatNumber} from './progressionFeedback.js';
export const REALM_ART={
 mortal:'/assets/realm-atlas/mortal.png',
 frontier:'/assets/realm-atlas/frontier.png',
 spirit:'/assets/realm-atlas/spirit.png',
 demon:'/assets/realm-atlas/demon.png'
};
export const REALM_PIN_LAYOUT={
 village:[13,48,'Làng Thê Hà'],tea:[13,10,'Vụ Trà'],frost:[39,8,'Hàn Nguyệt'],sakura:[64,14,'Lạc Anh'],echo:[86,9,'Hồi Thanh'],
 pine:[14,29,'Thính Tùng'],city:[39,31,'Hà Lĩnh'],mine:[64,29,'Phong Sa'],dragon:[86,32,'Long Miên'],
 valley:[39,49,'Đoạn Bi'],ink:[64,47,'Trầm Mặc'],ember:[86,53,'Xích Viêm'],
 marsh:[13,67,'Thoa Y'],town:[39,68,'Chiếu Xuyên'],gorge:[64,67,'Nghịch Lưu'],heart:[86,72,'Ngẫu Tâm'],
 trang_vien:[13,87,'Trang Viên'],loi_dai:[39,89,'Lôi Đài'],swordTomb:[64,88,'Cổ Mộ'],lotus:[86,90,'Hồng Liên'],
 cloudTerrace:[49,13,'Bạch Vân'],starSanctum:[83,12,'Tinh Lôi'],bambooHollow:[17,13,'Trúc Ảnh'],
 dewGrove:[17,35,'Linh Lộ'],frontierCity:[49,24,'Vân Khê Thành'],moonLake:[49,36,'Nguyệt Kính'],bronzeCourt:[83,35,'Thanh Đồng'],
 van_moc_khe:[17,57,'Vân Mộc'],u_truc_tieu_canh:[49,58,'U Trúc'],fungalVault:[83,57,'Tử Tinh'],
 saltDunes:[17,80,'Hoàng Sa'],ngan_nguyet_do:[49,80,'Ngân Nguyệt'],huyen_tinh_dong:[83,81,'Huyền Tinh'],
 heavenIsle:[17,82,'Thiên Khuyết'],emeraldSea:[50,83,'Bích Lạc'],ancientSwords:[83,80,'Thái Cổ'],
 astralPalace:[83,59,'Tinh Thần'],spiritCity:[50,71,'Thiên Khuyết Thành'],nineHeavens:[50,51,'Cửu Tiêu'],dawnSealTerrace:[17,58,'Tịch Dương'],
 glassTideBasin:[17,34,'Hải Kính'],emberBellMonastery:[50,29,'Tịch Chung'],voidInkArchive:[83,32,'Mặc Không'],originPrismCourt:[50,9,'Lưỡng Nghi'],
 ma_mon_quan:[50,35,'Ma Môn Quan'],demonCity:[50,50,'U Minh Ma Thành'],huyet_sa_hoang:[19,62,'Huyết Sa Hoang'],u_minh_ma_uyen:[81,62,'U Minh Ma Uyên']
};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const realmMaps=(maps,realm)=>maps.filter(m=>worldGroup(m).realm===realm);
// Additional Studio maps get deterministic nonoverlapping rows. Extend the
// scrollable atlas beneath the illustrated region rather than hiding map IDs.
export function realmPinPositions(maps,realm){
 const list=realmMaps(maps,realm),extras=list.filter(m=>!REALM_PIN_LAYOUT[m.id]).sort((a,b)=>a.id.localeCompare(b.id)),extraRows=Math.ceil(extras.length/3),scale=100/(100+extraRows*15);
 const result={};
 for(const m of list){const pos=REALM_PIN_LAYOUT[m.id];if(pos)result[m.id]={x:pos[0],y:pos[1]*scale,label:pos[2]};}
 for(const [i,m] of extras.entries())result[m.id]={x:17+(i%3)*33,y:(106+Math.floor(i/3)*15)*scale,label:m.name};
 return {positions:result,extraRows,artPercent:scale*100};
}
export function realmAtlasEdges(maps,realm){
 const ids=new Set(realmMaps(maps,realm).map(m=>m.id)),pairs=new Map();
 for(const m of maps)if(ids.has(m.id))for(const p of m.portals||[])if(ids.has(p.target)){
  const key=[m.id,p.target].sort().join('|');if(!pairs.has(key))pairs.set(key,{a:m.id,b:p.target});
 }
 return [...pairs.values()];
}
const realmName=id=>WORLD_REALMS.find(r=>r.id===id)?.name||id;
const edgeKey=(a,b)=>[a,b].sort().join('|');
export function realmAtlasMap(maps,realm,selected,current,visited=[],quest=null,{showRoutes=true,direct=false}={}){
 const list=realmMaps(maps,realm),seen=new Set(visited),{positions,extraRows,artPercent}=realmPinPositions(maps,realm);
 const route=portalRoute(maps,current,selected),activeEdges=new Set(route.slice(1).map((v,i)=>edgeKey(route[i],v)));
 const edges=realmAtlasEdges(maps,realm);
 const lines=edges.map(({a,b})=>{const p=positions[a],q=positions[b],active=activeEdges.has(edgeKey(a,b)),adjacent=a===selected||b===selected;
  return `<path class="realm-atlas-line ${active?'active':adjacent?'adjacent':''}" d="M ${p.x} ${p.y} L ${q.x} ${q.y}"/>`;
 }).join('');
 const pins=list.map(z=>{
  const c=positions[z.id],here=z.id===current,isSelected=z.id===selected,boss=z.spawns?.some(s=>s.boss),safe=z.safe||z.isSafeZone,task=z.id===quest?.targetZone,visited=seen.has(z.id),special=Boolean(z.instance);
  return `<button type="button" class="realm-atlas-pin ${here?'here':''} ${isSelected?'selected':''} ${safe?'safe':''} ${visited?'visited':''} ${special?'special':''}" style="--pin-x:${c.x}%;--pin-y:${c.y}%" data-realm-map="${esc(z.id)}" ${direct?'':`aria-pressed="${isSelected}"`} aria-label="${esc(z.name)}${here?' · Vị trí hiện tại':''}${boss?' · Yêu vương':''}" title="${esc(z.name)}${direct?(here?' · Đang ở':z.id==='loi_dai'?' · Chọn đối thủ':z.id==='swordTomb'?' · Vào phụ bản':' · Dịch chuyển'):''}">
    <span class="realm-atlas-seal">${here?'◆':safe?'◇':special?'▣':'•'}${boss?'<i class="realm-atlas-boss" title="Có yêu vương"></i>':''}${task?'<i class="realm-atlas-quest"></i>':''}</span>
    <span class="realm-atlas-name">${esc(c.label)}</span>
  </button>`;
 }).join('');
 return `<div class="realm-art-frame"><i class="realm-frame-corner nw" aria-hidden="true"></i><i class="realm-frame-corner ne" aria-hidden="true"></i><i class="realm-frame-corner sw" aria-hidden="true"></i><i class="realm-frame-corner se" aria-hidden="true"></i><div class="realm-landscape realm-art-${realm}" style="--atlas-rows:${extraRows};--art-percent:${artPercent}%" aria-label="Bản đồ ${realmName(realm)}">
   ${REALM_ART[realm]?`<img class="realm-landscape-art" src="${REALM_ART[realm]}" alt="" aria-hidden="true" draggable="false">`:''}
   <svg class="realm-atlas-lines ${showRoutes?'':'routes-hidden'}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
   ${pins||'<div class="realm-no-maps">Chưa có bản đồ trong phiên bản này.</div>'}
 </div></div>`;
}
export function realmAtlasSelection(maps,realm,selected,current,visited=[],{studio=false}={}){
 const list=realmMaps(maps,realm),map=list.find(z=>z.id===selected)||list[0],seen=new Set(visited);
 return `<div class="realm-atlas-selection">${hierarchyDetail(maps,map,current,{studio})}
 <details class="realm-destinations"><summary>Danh sách ${list.length} địa danh</summary><div class="realm-map-list">${list.map(z=>`<button type="button" class="realm-map-row ${z.id===map?.id?'selected':''}" data-realm-map="${esc(z.id)}"><span class="realm-map-mark">${z.id===current?'◆':z.safe||z.isSafeZone?'◇':'·'}</span><span><b>${esc(z.name)}</b><small>${z.safe||z.isSafeZone?'An toàn':'CP '+formatNumber(z.recommendedCp||0)}${seen.has(z.id)?' · Đã khám phá':''}</small></span><span>›</span></button>`).join('')}</div></details></div>`;
}
export function realmAtlasQuick(maps,realm,selected,current,{studio=false}={}){
 const z=realmMaps(maps,realm).find(m=>m.id===selected);if(!z)return '';
 const special=['swordTomb','loi_dai'].includes(z.id),boss=z.spawns?.some(s=>s.boss);
 return `<div class="realm-atlas-quick"><div><b>${esc(z.name)}</b><small>${z.safe||z.isSafeZone?'An toàn':(boss?'Có yêu vương · ':'')+'CP '+formatNumber(z.recommendedCp||0)}</small></div>
 ${studio?`<a class="realm-travel" href="/studio/index.html?map=${encodeURIComponent(z.id)}">Chỉnh map</a>`:special?'<span class="realm-atlas-travel-note">Vào từ chức năng riêng</span>':`<button type="button" class="realm-travel" data-world-travel="${esc(z.id)}" ${current===z.id?'disabled':''}>${current===z.id?'Đang ở':'Đi tới'}</button>`}</div>`;
}
// Direct atlas navigation delegates special maps to existing gameplay entry points.
export function activateRealmDestination(world,map,closeModal){
 if(!map)return false;
 if(map.id===world.zone?.id){closeModal();return true;}
 if(map.id==='loi_dai'||map.arena){world.onOpenModal('arena');return true;}
 if(map.id==='swordTomb'){
  if(world.startDungeon()===false)return false;
  closeModal();return true;
 }
 if(map.instance&&!map.garden){world.onAlert?.('Địa danh này cần vào từ chức năng riêng.');return false;}
 if(typeof world.startAutoTravel==='function'){
  if(world.startAutoTravel(map.id,{autoQuest:false})===false){world.onAlert?.('Chưa thể di chuyển lúc này.');return false;}
 }else{world.toggleAutoHunt(false);world.loadZone(map.id,true);}
 closeModal();return true;
}
export function realmAtlasMarkup(maps,realm,selected,current,visited=[],quest=null,{studio=false,showRoutes=true}={}){
 const list=realmMaps(maps,realm),seen=new Set(visited);
 const chosen=list.find(m=>m.id===selected)||list.find(m=>m.id===current)||list[0];
 if(!studio){
  const here=maps.find(m=>m.id===current);
  return `<section class="realm-illustrated-atlas realm-direct-atlas" data-realm-atlas="${realm}">
   <div class="realm-atlas-map-container">${realmAtlasMap(maps,realm,current,current,visited,quest,{showRoutes,direct:true})}</div>
   <div class="realm-atlas-footer"><span class="realm-location-indicator"><i aria-hidden="true"></i>${here?'Đang ở: '+esc(here.name):'Chọn địa danh'}</span><span class="realm-legend-mini"><i class="boss" aria-hidden="true"></i>Yêu vương <i class="quest" aria-hidden="true"></i>Nhiệm vụ</span></div>
  </section>`;
 }
 return `<section class="realm-illustrated-atlas" data-realm-atlas="${realm}">
 <header class="realm-atlas-head"><div><h3>${realmName(realm)}</h3><p>${studio?list.length+' địa danh':list.filter(z=>seen.has(z.id)).length+'/'+list.length+' địa danh đã khám phá'}</p></div><button type="button" data-realm-toggle-routes aria-pressed="${showRoutes}">${showRoutes?'Ẩn tuyến':'Hiện tuyến'}</button></header>
 <div class="realm-atlas-quick-container">${realmAtlasQuick(maps,realm,chosen?.id,current,{studio})}</div>
 <div class="realm-atlas-map-container">${realmAtlasMap(maps,realm,chosen?.id,current,visited,quest,{showRoutes})}</div>
 <div class="realm-atlas-legend"><span><i class="current"></i> Vị trí</span><span><i class="safe"></i> An toàn</span><span><i class="boss"></i> Yêu vương</span><span><i class="quest"></i> Nhiệm vụ</span></div>
 <div class="realm-atlas-selection-container">${realmAtlasSelection(maps,realm,chosen?.id,current,visited,{studio})}</div></section>`;
}
