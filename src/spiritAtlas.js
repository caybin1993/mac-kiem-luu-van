const roles={swift:'Cơ động',ranged:'Tầm xa',heavy:'Trọng kích',boss:'Yêu vương',normal:'Thường',elite:'Tinh anh'};
const num=v=>Number(v||0).toLocaleString('vi-VN');
const compact=v=>{const n=Number(v||0);if(n>=1e6)return (n/1e6).toFixed(2).replace(/\.?0+$/,'')+'M';if(n>=1e3)return (n/1e3).toFixed(1).replace(/\.0$/,'')+'K';return String(Math.round(n));};
export function spiritAtlasMarkup(zones,p,world){
 const seen=zones.filter(z=>p.unlockedMaps?.includes(z.id)).length;
 const totalBeasts=zones.reduce((sum,z)=>sum+z.spawns.length,0);
 const defeated=zones.reduce((sum,z)=>sum+z.spawns.filter(s=>(p.beastKills?.[s.kind]||0)>0).length,0);
 const bosses=zones.filter(z=>(p.beastKills?.[z.spawns.find(s=>s.boss)?.kind]||0)>0).length;
 return `<div class="spirit-overview">
   <div class="spirit-overview-title"><div><h3>Linh Giới & Tiên Lộ</h3><p>Ngũ cảnh Linh Giới (Lv.36–64) → Ngũ cảnh Tiên Lộ · Hỗn Nguyên (Lv.65–89)</p></div><div class="spirit-crest" aria-hidden="true">✧</div></div>
   <div class="spirit-progress"><div><strong>${seen}/${zones.length}</strong><span>Đã khám phá</span></div><div><strong>${defeated}/${totalBeasts}</strong><span>Yêu thú đã hạ</span></div><div><strong>${bosses}/${zones.length}</strong><span>Yêu vương</span></div></div>
   <div class="spirit-route-line" aria-label="Tuyến Linh Giới">${zones.map(z=>`<button data-spirit-focus="${z.id}" class="${world.zone.id===z.id?'current':''} ${p.unlockedMaps?.includes(z.id)?'visited':''}" title="${z.name} (Lv.${z.lv}–${z.lv+4})"><i></i><span>${z.name.split(' ').slice(0,2).join(' ')}</span></button>`).join('')}</div>
   <p class="spirit-note">Cổng vào từ Tinh Lôi Thần Uyên. Hoàn tất Cửu Tiêu Lăng Vân Đài (Lv.60–64) sẽ mở tuyến 5 cảnh Tiên Lộ · Hỗn Nguyên (Đài Ấn Tịch Dương → Lưỡng Nghi Hỗn Khư).</p>
 </div>
 <div class="frontier-grid spirit-grid">${zones.map(z=>{
   const boss=z.spawns.find(s=>s.boss),kills=p.beastKills||{},seen=z.spawns.filter(s=>kills[s.kind]>0).length;
   const reqRealm=z.realm ?? z.realmTier ?? 10;
   const tooLow=(p.realmIdx||0)<reqRealm;
   const isXianlu=Boolean(z.recommendedCp);
   const diffLabel=tooLow?'Nguy hiểm':isXianlu?'Tiên Lộ':'Linh Giới';
   const diffColor=tooLow?'#ff8b8b':isXianlu?'#ffd466':'#7ef0be';
   return `<article id="spirit-card-${z.id}" class="frontier-card spirit-card ${world.zone.id===z.id?'here':''}" style="--region-accent:${z.accent};--region-ground:${z.ground}">
    <div class="frontier-region-art spirit-region-art"><canvas width="360" height="190" data-region-preview="${z.id}" aria-label="${z.name}"></canvas><span class="frontier-region-level">Lv. ${z.lv}–${z.lv+4}</span></div>
    <div class="frontier-card-head"><div><b>${z.name}</b><small>${z.chapter||z.tier}${z.recommendedCp?` · CP ~${compact(z.recommendedCp)}`:''} · <span style="color:${diffColor};font-weight:700">${diffLabel}</span></small></div><button class="ui-btn-sm red" data-tp="${z.id}">${world.zone.id===z.id?'Đang ở':'Đến vùng'}</button></div>
    <p class="spirit-desc">${z.desc}</p>
    <div class="spirit-boss-preview"><canvas width="84" height="84" data-beast-preview="${boss.kind}" aria-label="${boss.name}"></canvas><div><small>YÊU VƯƠNG · Lv.${boss.lv}</small><strong>${boss.name}</strong><span>${compact(boss.hp)} HP · ${compact(boss.atk)} Công · ${kills[boss.kind]?'Đã chinh phục':'Chưa hạ'}</span></div></div>
    <details class="frontier-beast-details" ${world.zone.id===z.id?'open':''}><summary>Yêu thú đồ giám · ${seen}/${z.spawns.length} đã hạ</summary><div class="frontier-beasts">${z.spawns.map(s=>`<div class="frontier-beast"><canvas width="72" height="72" data-beast-preview="${s.kind}" aria-label="${s.name}"></canvas><div><b>${s.name}</b><small>${roles[s.role]||'Thường'} · Lv.${s.lv} · Hạ ${kills[s.kind]||0}</small><small>${compact(s.hp)} HP · ${compact(s.atk)} công</small></div>${s.boss?'<span class="frontier-boss">BOSS</span>':''}</div>`).join('')}</div></details>
   </article>`;
 }).join('')}</div>`;
}
