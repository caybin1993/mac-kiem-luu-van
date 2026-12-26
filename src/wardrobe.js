import { GEAR_SLOTS, WEAPONS } from './data.js';
import { getGearIconUrl, getWeaponArtUrl, getUiIconUrl } from './itemArt.js';
import { getEnhanceVisualTier } from './enhanceSystem.js';
import { drawCharacterSprite } from './sprites.js';
import { getActiveWeaponLevel } from './weaponLevels.js';
import { formatNumber, formatCompactNumber } from './progressionFeedback.js';

export const escapeMarkup = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const number = n => formatNumber(n || 0);
const percent = n => `${Math.round(n*1000)/10}%`;

export function wardrobePanel(p,st,selectedKey,slotFilter){
 const slot = id => {
  const def = GEAR_SLOTS.find(s=>s.id===id),it=p.equipment[id];
  const active=selectedKey===`eq:${id}`||slotFilter===id;
  const slotLv = Math.max(0, Math.floor(Number(p.slotEnhance?.[id]) || 0));
  const tierCls = getEnhanceVisualTier(slotLv)?.cls || '';
  return `<button class="wardrobe-gear ${it?'filled rar-'+it.rarityIdx:'vacant'} ${tierCls} ${active?'is-selected':''}" ${it?`data-bkey="eq:${id}"`:`data-empty-slot="${id}"`} title="${escapeMarkup(it?it.name:def.name+' · Chưa mặc')}" aria-label="${escapeMarkup(it?def.name+': '+it.name:def.name+': Chưa mặc')}">
  <span class="wardrobe-gear-icon"><img src="${getGearIconUrl(id,it?it.rarityIdx:0)}" alt="" />${slotLv>0?`<b class="wardrobe-plus">+${slotLv}</b>`:''}${it?.locked?'<span class="wardrobe-lock" aria-label="Đã khóa">◆</span>':''}</span>
  <span class="wardrobe-gear-label">${def.name}</span></button>`;
 };
 const dual = Array.isArray(p.dualWeapons) && p.dualWeapons.length === 2 ? p.dualWeapons : [p.weaponId, p.weaponId === 'blade' ? 'sword' : 'blade'];
 const activeWepSlot = p.activeWeaponSlot === 'weapon2' ? 'weapon2' : 'weapon';
 const dualCard = (slotId, wId, idx) => {
  const it = p.equipment[slotId];
  const wInfo = WEAPONS[wId] || WEAPONS.sword;
  const slotLv = Math.max(0, Math.floor(Number(p.slotEnhance?.[slotId]) || 0));
  const tierCls = getEnhanceVisualTier(slotLv)?.cls || '';
  const isHeld = activeWepSlot === slotId;
  const isSel = selectedKey === `eq:${slotId}`;
  return `<button class="dual-wep-slot ${it?'filled rar-'+it.rarityIdx:'vacant'} ${tierCls} ${isHeld?'is-held':''} ${isSel?'is-selected':''}" data-bkey="${it?`eq:${slotId}`:''}" ${!it?`data-empty-slot="${slotId}"`:''} title="${escapeMarkup(wInfo.name + (it?' · '+it.name:' · Chưa đeo'))}">
    <span class="dual-wep-icon"><img src="${getWeaponArtUrl(wId)}" alt="" />${slotLv>0?`<b class="wardrobe-plus">+${slotLv}</b>`:''}</span>
    <span class="dual-wep-meta">
      <strong>${escapeMarkup(wInfo.name)}</strong>
      <small>${isHeld ? 'Đang cầm · 100%' : 'Phụ · +30% CH'}</small>
    </span>
    ${isHeld?'<em class="dual-held-pill">Đang cầm</em>':''}
  </button>`;
 };
 const stats=[
  ['Sinh lực',number(st.maxHp)],['Linh lực',number(st.maxMp)],
  ['Công kích',number(st.atk)],['Phòng thủ',number(st.def)],
  ['Bạo kích',`${st.crit}%`],['ST Bạo',`${Math.round((st.critMult||1.65)*100)}%`],
  ['Phá giáp',`${st.armorPen||0}%`],['ST Chiêu',`${Math.round((st.skillDmgMult||1)*100)}%`],
  ['Giảm ST',`${Math.round((1-(st.dmgTakenMult||1))*100)}%`],['Né tránh',`${st.dodge||0}%`],
  ['Hồi chiêu',percent(1-st.cdMult)],['Hút máu',percent(st.lifesteal)],
  ['Tốc chạy',number(st.moveSpd)],['Hồi HP',`+${number(st.hpRegen||0)}`]
 ];
 return `<section class="wardrobe-character" aria-label="Trang bị đang mặc">
   <div class="wardrobe-name"><strong>${escapeMarkup(p.name)}</strong><span>${st.realm.name}</span></div>
   <div class="wardrobe-doll">
    <div class="wardrobe-rail">${['head','body','boots'].map(slot).join('')}</div>
    <div class="wardrobe-portrait">
      <div class="wardrobe-array" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <canvas width="160" height="206" class="wardrobe-avatar" aria-label="Nhân vật hiện tại"></canvas>
      <span class="wardrobe-ground" aria-hidden="true"></span>
    </div>
    <div class="wardrobe-rail">${['treasure','back'].map(slot).join('')}</div>
   </div>
   <div class="dual-weapon-tray" aria-label="Khay Song Binh">
     ${dualCard('weapon', dual[0], 0)}
     ${dualCard('weapon2', dual[1], 1)}
   </div>
   <div class="wardrobe-cp"><span>Lực chiến</span><strong>${number(st.cp)}</strong></div>
   <dl class="wardrobe-stats">${stats.map(([l,v])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>
   <div class="wardrobe-links"><button data-bag-jump="cultivation">Tu hành</button><button data-bag-jump="mounts">Phi kiếm</button></div>
 </section>`;
}

export function drawWardrobeAvatar(canvas,p){
 if(!canvas)return;
 const g=canvas.getContext('2d'); if(!g)return;
 g.clearRect(0,0,canvas.width,canvas.height);
 g.imageSmoothingEnabled=false;
 drawCharacterSprite(g,80,159,{gender:p.gender,hat:p.hat,robe:p.robe,weapon:p.weaponId,weaponLevel:getActiveWeaponLevel(p,p.weaponId),dirMode:'down',aimAngle:Math.PI/2,showWeapon:true,wingId:p.wings?.equipped||null,wingLv:p.wings?.levels?.[p.wings?.equipped]||1,meditating:false,scale:3.7});
}

export function wardrobeMarkup({p,st,sel,slotFilter,cat,sortBy,search,filtered,cap,totalUsed,stackCount,emptyCellsCount,detailHtml,pf}){
 return `<div class="wardrobe-status">
   <span class="curr-chip is-jade" title="Linh Ngọc: ${number(p.jade)}"><i class="curr-dot is-jade"></i><b>${formatCompactNumber(p.jade)}</b> Ngọc</span>
   <span class="curr-chip is-silver" title="Ngân Bảo: ${number(p.nganBao || 0)}"><i class="curr-dot is-silver"></i><b>${formatCompactNumber(p.nganBao || 0)}</b> Ngân</span>
   <span class="curr-chip is-gold" title="Nguyên Bảo: ${number(p.nguyenBao || 0)}"><i class="curr-dot is-gold"></i><b>${formatCompactNumber(p.nguyenBao || 0)}</b> Nguyên</span>
   <span><b>${GEAR_SLOTS.filter(s=>p.equipment[s.id]).length}/${GEAR_SLOTS.length}</b> mặc</span>
 </div>
 <div class="wardrobe-layout">
   ${wardrobePanel(p,st,sel?.key,slotFilter)}
   <section class="wardrobe-inventory" aria-label="Túi đồ">
     <div class="wardrobe-inventory-head"><strong>Hành trang</strong><span>${totalUsed}/${cap} trang bị</span></div>
     <div class="bag-cat-tabs">
       ${[['all','tab_all','Tất cả'],['equip','tab_equip','Trang bị'],['pill','hpPot','Đan'],['mat','herb1','Vật liệu'],['misc','chest','Khác']].map(([id,icon,label])=>`<button class="bag-cat-btn ${cat===id?'active':''}" data-bcat="${id}" aria-label="${label}"><img src="${getUiIconUrl(icon)}" alt="" /><span>${label}</span></button>`).join('')}
     </div>
     <div class="bag-toolbar">
       <input id="bag-search" class="bag-search-input" type="search" value="${escapeMarkup(search)}" placeholder="Tìm vật phẩm..." aria-label="Tìm vật phẩm" />
       <select id="bag-sort" class="bag-sort-select" aria-label="Sắp xếp"><option value="rarity" ${sortBy==='rarity'?'selected':''}>Phẩm chất</option><option value="level" ${sortBy==='level'?'selected':''}>Bậc cao</option></select>
     </div>
     ${slotFilter?`<button class="wardrobe-filter" id="b-clear-slot">${GEAR_SLOTS.find(s=>s.id===slotFilter)?.name || 'Trang bị'} <b>×</b></button>`:''}
     <div class="bag-grid-frame"><div class="bag-grid">
       ${filtered.map(e=>`<button class="bag-slot rar-${e.rar} ${sel?.key===e.key?'selected':''}" data-bkey="${e.key}" title="${escapeMarkup(e.name)}" aria-label="${escapeMarkup(e.name)}${e.kind==='stack'?', số lượng '+e.qty:''}">
        ${e.item?.locked?'<span class="bag-badge-lock">◆</span>':''}
        ${e.cmpDir==='up'?'<span class="bag-badge-cmp up" aria-label="Mạnh hơn">▲</span>':e.cmpDir==='down'?'<span class="bag-badge-cmp down" aria-label="Yếu hơn">▼</span>':''}
        <img src="${e.icon}" alt="" />
        ${e.kind==='stack'?`<span class="bag-badge-cnt">×${e.qty}</span>`:''}
       </button>`).join('')}
       ${Array.from({length:emptyCellsCount},()=>'<div class="bag-slot empty" aria-hidden="true"></div>').join('')}
     </div></div>
     <div class="wardrobe-bag-footer"><span>${stackCount} chồng vật phẩm</span><div><button id="b-expand-bag" class="ui-btn-sm" title="Mở rộng 10 ô với 100 Linh Ngọc" ${cap>=120?'disabled':''}>+10 ô · 100 ngọc</button><button id="m-salvage-low" class="ui-btn-sm">Rã nhanh</button></div></div>
   </section>
 </div>
 <div class="wardrobe-detail ${sel?'has-selection':''}" id="wardrobe-detail">${sel?'<button id="b-close-detail" class="wardrobe-close-detail" aria-label="Đóng chi tiết">×</button>':''}${detailHtml}</div>
 <div class="bag-pickup-bar"><span>Nhặt đồ:</span><div class="bag-pickup-pills">${[['all','Tất cả'],['fine','Tinh lương+'],['rare','Hiếm+'],['none','Không nhặt']].map(([id,label])=>`<button class="bag-pickup-btn ${pf===id?'active':''}" data-pf="${id}">${label}</button>`).join('')}</div></div>`;
}
