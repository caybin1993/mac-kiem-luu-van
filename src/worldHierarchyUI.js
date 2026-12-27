import {groupWorldMaps,worldGroup,hierarchyEdges,portalRoute} from './worldHierarchy.js';
import {formatNumber} from './progressionFeedback.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const connectorLabels={'spirit|frontier':'Phi thăng','frontier|mortal':'Vượt giới','mortal|demon':'Ma môn · Nhánh bí cảnh'};
export function hierarchyDiagram(maps,selected,current,visited=[]){
 const tree=groupWorldMaps(maps),edges=hierarchyEdges(maps),seen=new Set(visited),pos=[17,50,83];
 return '<div class="realm-diagram">'+tree.map((r,i)=>{
  const next=tree[i+1],between=next?edges.filter(e=>e.fromRealm===r.id&&e.toRealm===next.id||e.fromRealm===next.id&&e.toRealm===r.id):[];
  const lines=[];
  r.groups.forEach((g,a)=>r.groups.forEach((h,b)=>{
   if(a>=b||!edges.some(e=>e.fromGroup===g.id&&e.toGroup===h.id||e.fromGroup===h.id&&e.toGroup===g.id))return;
   lines.push('<path d="M '+pos[a]+' 50 '+(b-a===2?'Q 50 5 ':'L ')+pos[b]+' 50"/>');
  }));
  const count=r.groups.reduce((n,g)=>n+g.maps.length,0);
  return `<section class="realm-band realm-${r.id}"><header><h3>${r.name}</h3><small>${r.subtitle} · ${count} vùng</small></header>
  <div class="realm-nodes"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines.join('')}</svg>${r.groups.map(g=>{
   const here=g.maps.some(m=>m.id===current),visitedCount=g.maps.filter(m=>seen.has(m.id)).length;
   return `<button type="button" data-world-group="${g.id}" aria-pressed="${selected===g.id}" class="realm-node ${here?'here':''} ${selected===g.id?'selected':''}" ${g.maps.length?'':'disabled'}><span class="realm-medallion">${g.icon}</span><b>${g.name}</b><small>${g.maps.length?here?'Đang ở · '+g.maps.length+' vùng':visitedCount?visitedCount+'/'+g.maps.length+' vùng':g.maps.length+' vùng':'Chưa mở'}</small></button>`;
  }).join('')}</div></section>${next?`<div class="realm-connector ${between.length?'':'unlinked'}"><i></i><span>${between.length?connectorLabels[r.id+'|'+next.id]:'Chưa có cổng'}</span></div>`:''}`;
 }).join('')+'</div>';
}
export function hierarchyDistrict(maps,groupId,current,visited=[],selected=null){
 const g=groupWorldMaps(maps).flatMap(r=>r.groups).find(g=>g.id===groupId);
 const seen=new Set(visited);if(!g)return '';
 return `<section class="realm-district"><h3>${g.name} <span>${g.maps.length} bản đồ</span></h3><div class="realm-map-list">${g.maps.map(m=>`<button type="button" class="realm-map-row ${selected===m.id?'selected':''}" data-world-map="${esc(m.id)}" aria-pressed="${selected===m.id}"><span class="realm-map-mark">${m.safe||m.isSafeZone?'◆':m.spawns?.some(s=>s.boss)||m.spawnRules?.length?'◇':'·'}</span><span><b>${esc(m.name)}</b><small>${m.safe||m.isSafeZone?'An toàn':'CP đề xuất '+formatNumber(m.recommendedCp||0)}${m.id===current?' · Đang ở':seen.has(m.id)?' · Đã khám phá':''}</small></span><span>›</span></button>`).join('')||'<p>Chưa có bản đồ ở khu vực này.</p>'}</div></section>`;
}
export function hierarchyDetail(maps,map,current,{studio=false}={}){
 if(!map)return '';
 const lookup=new Map(maps.map(m=>[m.id,m])),special=['swordTomb','loi_dai'].includes(map.id);
 const route=portalRoute(maps,current,map.id),portals=(map.portals||[]).filter(p=>lookup.has(p.target));
 const boss=map.spawns?.filter(s=>s.boss)||[];
 return `<section class="realm-detail"><div class="realm-detail-head"><div><small>${esc(worldGroup(map).realmName)} · ${esc(map.tier||map.chapter||'')}</small><h3>${esc(map.name)}</h3><span>${map.safe||map.isSafeZone?'Vùng an toàn':'CP đề xuất: '+formatNumber(map.recommendedCp||0)}</span></div>
 ${studio?`<a class="realm-travel" href="/studio/index.html?map=${encodeURIComponent(map.id)}">Chỉnh sửa</a><a class="realm-travel secondary" href="/studio/run.html?map=${encodeURIComponent(map.id)}">Chạy thử</a>`:special?'<span>Vào từ chức năng riêng</span>':`<button class="realm-travel" data-world-travel="${esc(map.id)}" ${map.id===current?'disabled':''}>${map.id===current?'Đang ở':'Dịch chuyển'}</button>`}</div>
 ${boss.length?`<p><b>Yêu vương:</b> ${boss.map(s=>esc(s.name)+' · Lv.'+s.lv).join(' / ')}</p>`:''}
 <p><b>Cổng thực tế:</b> ${portals.map(p=>`<button type="button" class="realm-portal" data-world-map="${esc(p.target)}">${esc(lookup.get(p.target).name)}</button>`).join(' ')||'Không có cổng thường'}</p>
 ${current&&current!==map.id&&route.length>1?`<p class="realm-route"><b>Tuyến cổng (${route.length-1} chặng):</b> ${route.map(id=>esc(lookup.get(id).name)).join(' → ')}</p>`:''}
 </section>`;
}
