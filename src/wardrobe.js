import {characterSkinLook,costumeLookFromProfile} from './gearCostume.js';
import {baoArtUrl,baoCollection,baoItem,canBaoTest,equipBao,equippedCharacterSkin} from './baoCac.js';
import {setAuraFromProfile,drawGearSetAura} from './gearSetVisual.js';
import {renderSetBonusMarkup} from './gameplayDepth.js';
import {gearElementBadge,gearElementLabel,GEAR_ELEMENT_FILTERS} from './gearElementUI.js';
import { GEAR_SLOTS, WEAPONS } from './data.js';
import { getGearIconUrl, getWeaponArtUrl, getUiIconUrl } from './itemArt.js';
import { getEnhanceVisualTier } from './enhanceSystem.js';
import { drawCharacterSprite } from './sprites.js';
import {equippedWeaponAppearance} from './weaponAppearance.js';
import { getActiveWeaponLevel } from './weaponLevels.js';
import { formatNumber, formatCompactNumber } from './progressionFeedback.js';

export const escapeMarkup = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const number = n => formatNumber(n || 0);
const percent = n => `${Math.round(n*1000)/10}%`;

export function wardrobePanel(p,st,selectedKey,slotFilter,expanded=false){
 const slot = id => {
  const def = GEAR_SLOTS.find(s=>s.id===id),it=p.equipment[id];
  const active=selectedKey===`eq:${id}`||slotFilter===id;
  const slotLv = Math.max(0, Math.floor(Number(p.slotEnhance?.[id]) || 0));
  const tierCls = getEnhanceVisualTier(slotLv)?.cls || '';
  const elemTag = gearElementBadge(it,{profile:p});
  return `<button class="wardrobe-gear ${it?'filled rar-'+it.rarityIdx:'vacant'} ${tierCls} ${active?'is-selected':''}" ${it?`data-bkey="eq:${id}"`:`data-empty-slot="${id}"`} title="${escapeMarkup(it?it.name+' · '+gearElementLabel(it,{profile:p}):def.name+' · Chưa mặc')}" aria-label="${escapeMarkup(it?def.name+': '+it.name+' · '+gearElementLabel(it,{profile:p}):def.name+': Chưa mặc')}">
  <span class="wardrobe-gear-icon"><img src="${getGearIconUrl(id,it?it.rarityIdx:0,it,{profile:p})}" alt="" />${elemTag}${slotLv>0?`<b class="wardrobe-plus">+${slotLv}</b>`:''}${it?.locked?'<span class="wardrobe-lock" aria-label="Đã khóa">◆</span>':''}</span>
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
  return `<button class="dual-wep-slot ${it?'filled rar-'+it.rarityIdx:'vacant'} ${tierCls} ${isHeld?'is-held':''} ${isSel?'is-selected':''}" data-bkey="${it?`eq:${slotId}`:''}" ${!it?`data-empty-slot="${slotId}"`:''} title="${escapeMarkup(wInfo.name + (it?' / '+it.name+' / '+gearElementLabel(it,{profile:p}):' · Chưa đeo'))}">
    <span class="dual-wep-icon"><img src="${(it?.iconAsset?getGearIconUrl("weapon",it.rarityIdx,it):getWeaponArtUrl(wId))}" alt="" />${gearElementBadge(it,{profile:p})}${slotLv>0?`<b class="wardrobe-plus">+${slotLv}</b>`:''}</span>
    <span class="dual-wep-meta">
      <strong>${escapeMarkup(/^hunt_[a-z]+_[0-8]$/.test(it?.templateId||'')?it.name:wInfo.name)}</strong>
      <small>${/^hunt_[a-z]+_[0-8]$/.test(it?.templateId||'')?escapeMarkup(it.rarityName)+' · ':''}${isHeld ? 'Chính · 100%' : 'Phụ · 30%'}</small>
    </span>
    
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
   <div class="wardrobe-name"><strong>${escapeMarkup(p.name)}</strong><span>${escapeMarkup(st.realm.name)}</span></div>
   <div class="wardrobe-doll">
    <div class="wardrobe-rail">${['head','body','bracer','boots'].map(slot).join('')}</div>
    <div class="wardrobe-portrait">
      <div class="wardrobe-array" aria-hidden="true">
        <img src="assets/ui/wardrobe-bagua-array.png?v=20261228wardrobe3" alt="" class="wardrobe-array-img" />
      </div>
      <canvas width="160" height="206" class="wardrobe-avatar" aria-label="Nhân vật hiện tại"></canvas>
      <span class="wardrobe-ground" aria-hidden="true"></span>
    </div>
    <div class="wardrobe-rail">${['treasure','back','belt','ring'].map(slot).join('')}</div>
   </div>
   ${!p.cloudOwnerUid&&(canBaoTest(p)||baoCollection(p).owned.some(id=>baoItem(id)?.kind==='character'))?skinSlot(p):''}
   <div class="dual-weapon-tray" aria-label="Khay Song Binh">
     ${dualCard('weapon', dual[0], 0)}
     ${dualCard('weapon2', dual[1], 1)}
   </div>
   <div class="wardrobe-cp"><span>Lực chiến</span><strong>${number(st.cp)}</strong></div>
   <details class="wardrobe-stats-more" ${expanded?'open':''}>
     <summary>Chỉ số &amp; hiệu ứng bộ</summary>
     <dl class="wardrobe-stats">${stats.map(([l,v])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>
     ${renderSetBonusMarkup(p)}
     <div class="wardrobe-links"><button data-bag-jump="cultivation">Tu hành</button><button data-bag-jump="mounts">Phi kiếm</button></div>
   </details>
 </section>`;
}

function skinSlot(profile) {
 const active=equippedCharacterSkin(profile);
 return `<div class="wardrobe-skin-slot">
   <button type="button" id="skin-slot" class="wardrobe-gear ${active?'filled rar-4':'vacant'}"
     aria-expanded="false" aria-controls="skin-collection"
     aria-label="Ô ngoại trang · ${active?baoItem(active).name:'Trống'}">
     <span class="wardrobe-gear-icon"><img src="${active?baoArtUrl(active):'assets/gear/body_0.png'}" alt=""></span>
     <span class="wardrobe-gear-label">Ngoại trang</span>
   </button>
   <section id="skin-collection" class="wardrobe-skins" aria-label="Bộ sưu tập ngoại trang" hidden></section>
 </div>`;
}

export function bindWardrobeSkins(root, profile, persist, openShop, initiallyOpen=false, focusSkin=null) {
 const slot = root.querySelector('#skin-slot');
 if (!slot) return;
 const panel = root.querySelector('#skin-collection');
 const avatar = root.querySelector('.wardrobe-avatar');
 function render(message='') {
   const active=equippedCharacterSkin(profile);
   const owned=baoCollection(profile).owned.filter(id=>baoItem(id)?.kind==='character');
   slot.classList.toggle('vacant',!active);
   slot.classList.toggle('filled',!!active);
   slot.classList.toggle('rar-4',!!active);
   slot.querySelector('img').src=active?baoArtUrl(active):'assets/gear/body_0.png';
   slot.setAttribute('aria-label','Ô ngoại trang · '+(active?baoItem(active).name:'Trống'));
   panel.innerHTML=`<h3>Ngoại trang đã sở hữu</h3>
     ${owned.length?owned.map(id=>`<button class="skin-owned" type="button" data-skin-item="${id}" ${id===active?'disabled':''}>
       <img src="${baoArtUrl(id)}" alt=""><span>${baoItem(id).name}<small>${id===active?'Đang mặc':'Mặc vào ô'}</small></span>
     </button>`).join(''):'<p>Ô đang trống. Có thể mua ngoại trang ở Bảo Các.</p>'}
     <div class="wardrobe-skin-actions">
       ${active?'<button type="button" class="ui-btn-sm" data-skin-remove>Tháo</button>':''}
       <button type="button" class="ui-btn-sm" data-skin-shop>Đến Bảo Các</button>
     </div><p role="status">${message}</p>`;
   panel.querySelectorAll('[data-skin-item]').forEach(button=>button.onclick=()=>apply(button.dataset.skinItem));
   panel.querySelector('[data-skin-shop]').onclick=openShop;
   const remove=panel.querySelector('[data-skin-remove]');
   if(remove)remove.onclick=()=>apply(null);
 }
 function apply(id) {
   const result=equipBao(profile,id,'character',persist);
   if(result.ok)drawWardrobeAvatar(avatar,profile);
   render(result.msg);
 }
 const open=visible=>{
   panel.hidden=!visible;
   slot.setAttribute('aria-expanded',String(visible));
   if(visible)render();
 };
 slot.onclick=()=>open(panel.hidden);
 if(initiallyOpen){
   open(true);
   const item=Array.from(panel.querySelectorAll('[data-skin-item]'))
     .find(button=>button.dataset.skinItem===focusSkin);
   if(item){
     requestAnimationFrame(()=>{
       if(!item.isConnected||panel.hidden)return;
       item.scrollIntoView({block:'nearest',inline:'nearest'});
       (item.disabled?slot:item).focus({preventScroll:true});
     });
   }
 }
}

export function drawWardrobeAvatar(canvas,p,previewSkin){
 if(!canvas)return;
 const g=canvas.getContext('2d'); if(!g)return;
 g.clearRect(0,0,canvas.width,canvas.height);
 g.imageSmoothingEnabled=false;
 drawGearSetAura(g,80,169,setAuraFromProfile(p),0,{scale:1.4,quiet:true});
 const costumeLook=previewSkin?characterSkinLook(previewSkin):costumeLookFromProfile(p);
 drawCharacterSprite(g,80,159,{characterId:p.characterId||'',gender:p.gender,hat:p.hat,robe:p.robe,costumeLook,weapon:p.weaponId,weaponLevel:getActiveWeaponLevel(p,p.weaponId),weaponAppearance:equippedWeaponAppearance(p),dirMode:'down',aimAngle:Math.PI/2,showWeapon:true,wingId:p.wings?.equipped||null,wingLv:p.wings?.levels?.[p.wings?.equipped]||1,meditating:false,scale:3.7});
}

export function wardrobeMarkup({p,st,sel,slotFilter,cat,sortBy,elementFilter='*',filtered,cap,totalUsed,stackCount,emptyCellsCount,detailHtml,pf,statsExpanded=false,pickupExpanded=false,inlineDetail=true,view='inventory'}){
 return `<div class="wardrobe-status">
   <span class="curr-chip is-jade" title="Linh Ngọc: ${number(p.jade)}"><img class="curr-img-icon" src="assets/ui/linh-ngoc.png?v=20261227a" alt="" /><b>${formatCompactNumber(p.jade)}</b> Ngọc</span>
   <span class="curr-chip is-gold" title="Nguyên Bảo: ${number(p.nguyenBao || 0)}"><img class="curr-img-icon" src="assets/ui/nguyen-bao.png?v=20261227a" alt="" /><b>${formatCompactNumber(p.nguyenBao || 0)}</b> Nguyên</span>
   <span><b>${GEAR_SLOTS.filter(s=>p.equipment[s.id]).length}/${GEAR_SLOTS.length}</b> mặc</span>
 </div>
 <nav class="wardrobe-views" aria-label="Hành trang và trang bị">
   <button type="button" data-bag-view="inventory" aria-pressed="${view==='inventory'}">Túi đồ</button>
   <button type="button" data-bag-view="equipment" aria-pressed="${view==='equipment'}">Trang bị</button>
 </nav>
 <div class="wardrobe-layout">
   ${view==='equipment'?wardrobePanel(p,st,sel?.key,slotFilter,statsExpanded):`
   <section class="wardrobe-inventory" aria-label="Túi đồ">
     <div class="wardrobe-inventory-head"><strong>Hành trang</strong><span>${totalUsed}/${cap} trang bị</span></div>
     <div class="bag-cat-tabs">
       ${[['all','tab_all','Tất cả'],['equip','tab_equip','Trang bị'],['pill','hpPot','Đan'],['mat','herb1','Vật liệu'],['misc','chest','Khác']].map(([id,icon,label])=>`<button class="bag-cat-btn ${cat===id?'active':''}" data-bcat="${id}" aria-label="${label}"><img src="${getUiIconUrl(icon)}" alt="" /><span>${label}</span></button>`).join('')}
     </div>
     ${slotFilter?`<button class="wardrobe-filter" id="b-clear-slot">${GEAR_SLOTS.find(s=>s.id===slotFilter)?.name || 'Trang bị'} <b>×</b></button>`:''}
     <div class="bag-grid-frame">${!filtered.length&&(slotFilter||cat!=='all'||elementFilter!=='*')?'<div class="wardrobe-empty-note">Không có vật phẩm phù hợp.</div>':''}<div class="bag-grid">
       ${filtered.map(e=>{const elemTag=e.kind==='gear'?gearElementBadge(e.item,{profile:p}):'';return `<button class="bag-slot rar-${e.rar} ${sel?.key===e.key?'selected':''}" data-bkey="${e.key}" title="${escapeMarkup(e.name+(e.kind==='gear'?' · '+gearElementLabel(e.item,{profile:p}):''))}" aria-label="${escapeMarkup(e.name+(e.kind==='gear'?' · '+gearElementLabel(e.item,{profile:p}):''))}${e.kind==='stack'?', số lượng '+e.qty:''}">
        ${elemTag}
        ${e.item?.locked?'<span class="bag-badge-lock">◆</span>':''}
        ${e.cmpDir==='up'?'<span class="bag-badge-cmp up" aria-label="Mạnh hơn">▲</span>':e.cmpDir==='down'?'<span class="bag-badge-cmp down" aria-label="Yếu hơn">▼</span>':''}
        <img src="${e.icon}" alt="" />
        ${e.kind==='stack'?`<span class="bag-badge-cnt">×${e.qty}</span>`:''}
       </button>`;}).join('')}
       ${Array.from({length:emptyCellsCount},()=>'<div class="bag-slot empty" aria-hidden="true"></div>').join('')}
     </div></div>
     <div class="wardrobe-bag-footer"><span>${stackCount} chồng vật phẩm</span><div><button id="b-expand-bag" class="ui-btn-sm" title="Mở rộng 10 ô với 2.000 Linh Ngọc" ${cap>=120?'disabled':''}>+10 ô · 2.000 ngọc</button><button id="m-salvage-low" class="ui-btn-sm">Rã nhanh</button></div></div>
   </section>`}
 </div>
 ${inlineDetail&&sel?`<div class="wardrobe-detail ${sel?'has-selection':''}" id="wardrobe-detail">${sel?'<button id="b-close-detail" class="wardrobe-close-detail" aria-label="Đóng chi tiết">×</button>':''}${detailHtml}</div>`:''}
 ${view==='inventory'?`<details class="wardrobe-pickup-more" ${pickupExpanded?'open':''}><summary>Thiết lập nhặt đồ</summary><div class="bag-pickup-bar"><span>Nhặt đồ:</span><div class="bag-pickup-pills">${[['all','Tất cả'],['fine','Tinh lương+'],['rare','Hiếm+'],['none','Không nhặt']].map(([id,label])=>`<button class="bag-pickup-btn ${pf===id?'active':''}" data-pf="${id}">${label}</button>`).join('')}</div></div></details>`:''}`;
}
