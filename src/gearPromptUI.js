import {RARITIES} from './data.js';
import {gearElementInfo,gearElementPill} from './gearElementUI.js';
import {getGearIconUrl} from './itemArt.js';
import {GEAR_PROMPT_SECONDS,formatNumber} from './progressionFeedback.js';
import {landscapeNoticeBounds} from './landscapeHudLayout.js';

const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const exact=n=>Number(n||0).toLocaleString('vi-VN',{maximumFractionDigits:1});
const value=n=>Math.abs(Number(n))>=1_000_000?formatNumber(n):exact(n);
const delta=n=>(Number(n)>=0?'+':'−')+value(Math.abs(Number(n)||0));
const rarityOf=item=>RARITIES[Math.max(0,Math.min(RARITIES.length-1,Math.floor(Number(item?.rarityIdx)||0)))];
const itemName=(item,level)=>esc(item?.name||'Trang bị')+(level>0?' +'+Math.floor(level):'');
const picture=(item,profile)=>esc(getGearIconUrl(item.slot,item.rarityIdx,item,{profile}));

// Markup duy nhất dùng trong game lẫn sân xem thử; không thay đổi trang bị/chỉ số.
export function gearPromptMarkup(q,{level=0,auto=true,profile=null}={}){
 if(!q?.item)return '';
 const rarity=rarityOf(q.item),r=rarity.id,old=q.old,stats=q.stats||[],element=gearElementInfo(q.item,{profile});
 const setMarkup=element.id==='none'?'':' '+gearElementPill(q.item,{profile});
 const oldMarkup=old?`<img src="${picture(old,profile)}" alt="" width="20" height="20"><b title="${itemName(old,level)}">${itemName(old,level)}</b>`:'<b>Ô trống</b>';
 const rows=stats.map(s=>`<div class="equip-stat"><span>${esc(s.label)}</span><small title="${exact(s.from)} → ${exact(s.to)}"><span>${value(s.from)}</span><i aria-hidden="true">→</i><span class="equip-stat-after">${value(s.to)}</span></small><b class="${s.delta<0?'loss':'gain'}" title="${exact(s.delta)}">${delta(s.delta)}</b></div>`).join('');
 return `<div class="equip-prompt-head"><span>${old?'Trang bị tốt hơn':'Trang bị mới'}</span><span class="equip-queue" id="equip-queue" hidden></span></div>
 <div class="equip-prompt-body">
  <div class="equip-new" data-rarity="${r}">
   <div class="equip-new-art"><img src="${picture(q.item,profile)}" alt="" width="48" height="48" class="equip-new-icon"></div>
   <div class="equip-new-info"><b class="equip-new-name">${itemName(q.item,level)}</b><small>${esc(q.item.slotName||q.item.slot)} <span aria-hidden="true">·</span> <span class="equip-rarity">${esc(q.item.rarityName||rarity.name)}</span>${setMarkup}</small>
   <div class="equip-power ${q.cpDiff<0?'loss':q.cpDiff===0?'neutral':''}" title="${exact(q.cpDiff)} Lực Chiến"><strong>${delta(q.cpDiff)}</strong><span>LC</span></div></div>
  </div>
  <div class="equip-old"><span>Đang mặc</span><div class="equip-old-item">${oldMarkup}</div></div>
  <div class="equip-deltas">${rows||'<small class="equip-stat-empty">Không thay đổi chỉ số</small>'}</div>
 </div>
 <div class="equip-prompt-footer">
  <div class="equip-buttons"><button id="equip-prompt-wear" type="button">Mặc ngay</button><button id="equip-prompt-skip" type="button">Bỏ qua</button></div>
  <label class="equip-auto"><input type="checkbox" id="equip-auto-dismiss" ${auto?'checked':''}><span class="equip-auto-label">Tự đóng sau ${GEAR_PROMPT_SECONDS} giây</span><span id="equip-time-left"></span></label>
  <div class="equip-timer" aria-hidden="true"><i id="equip-timer-fill"></i></div>
 </div>`;
}

export function renderGearPrompt(el,q,opts,handlers={}){
 if(!el||!q?.item)return false;
 el.innerHTML=gearPromptMarkup(q,opts);
 el.querySelector('#equip-prompt-wear').onclick=()=>handlers.wear?.(q.uid);
 el.querySelector('#equip-prompt-skip').onclick=()=>handlers.skip?.(q.uid);
 el.querySelector('#equip-auto-dismiss').onchange=e=>handlers.auto?.(e.target.checked);
 updateGearPromptStatus(el,q,opts?.auto!==false);
 return true;
}
export function updateGearPromptStatus(el,q,auto){
 const count=el.querySelector('#equip-queue'),remaining=el.querySelector('#equip-time-left'),fill=el.querySelector('#equip-timer-fill');
 if(!count||!remaining||!fill)return;
 count.hidden=!q.queued;count.textContent=q.queued?'+'+q.queued+' ô chờ':'';
 const seconds=Math.max(0,Math.min(GEAR_PROMPT_SECONDS,Number(q.remaining)||0));
 remaining.textContent=auto?Math.ceil(seconds)+'s':'';
 el.dataset.autoDismiss=String(auto);
 fill.style.transform='scaleX('+(auto?seconds/GEAR_PROMPT_SECONDS:1)+')';
 el.classList.remove('hidden');
}
// Đặt dưới HUD ở màn dọc. Ngang ưu tiên giữa màn hình, tránh góc radar.
// Giới hạn thân cuộn để hai nút vẫn luôn sờ được kể cả khi có nhiều dòng so sánh.
export function positionGearPrompt(el){
 const area=el?.closest?.('#game-screen'),header=area?.querySelector?.('#hud-top'),footer=area?.querySelector?.('#hud-bottom');
 if(!area||!header)return;
 const rect=area.getBoundingClientRect(),height=area.clientHeight||rect.height,scale=rect.height/Math.max(1,height);
 const landscape=area.closest?.('#phone-shell')?.dataset.display==='landscape';
 if(landscape){
  const bounds=landscapeNoticeBounds(area);
  let top=bounds.top;
  const toast=area.querySelector?.('#power-gain-toast');
  const toastRect=toast?.getBoundingClientRect?.();
  // Khi còn chỗ, không để bảng trang bị che thông báo lực chiến đang chạy.
  if(toastRect?.height>0){const below=Math.ceil((toastRect.bottom-rect.top)/Math.max(.01,scale)+4);if(bounds.bottom-below>=140)top=Math.max(top,below);}
  const values=[['--equip-top',top+'px'],['--equip-max-height',Math.max(88,Math.min(238,bounds.bottom-top))+'px']];
  if(bounds.width>0){
   const lane=Math.max(165,bounds.width-8),card=Math.min(234,lane);
   // Lệch sang mép phải vùng giữa để không che nhân vật ở tâm camera.
   const x=bounds.x+Math.max(0,(bounds.width-card)/2-4);
   values.push(['--equip-x',Math.round(x)+'px'],['--equip-lane',lane+'px']);
  }
  for(const [key,val] of values)if(el.style.getPropertyValue?.(key)!==val)el.style.setProperty(key,val);
  return;
 }
 const headerBottom=(header.getBoundingClientRect().bottom-rect.top)/Math.max(.01,scale);
 const footerTop=footer?(footer.getBoundingClientRect().top-rect.top)/Math.max(.01,scale):height-10;
 const top=landscape?8:Math.max(8,Math.min(headerBottom+7,height*.40));
 const room=landscape?height-top-10:Math.max(100,footerTop-top-7);
 const maxH=Math.max(100,Math.min(238,room,height-top-7));
 for(const [key,val] of [['--equip-top',Math.round(top)+'px'],['--equip-max-height',Math.floor(maxH)+'px']]){
  if(el.style.getPropertyValue?.(key)!==val)el.style.setProperty(key,val);
 }
}
