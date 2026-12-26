import {GEAR_SLOTS,REALMS} from './data.js';
import {RUNES,forgeState,runeBonus,runeStatus,dustValue,extractGear,upgradeRune,changeRune,tribulationSpec} from './forgeTribulation.js';
import {saveProfile} from './state.js';
import {formatNumber as fmt} from './progressionFeedback.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=n=>(n*100).toFixed(1)+'%';

export function tribulationMarkup(p){
 const spec=tribulationSpec(p.realmIdx),records=p.tribulationHistory?.records||{};
 const rows=Object.entries(records).filter(([id])=>tribulationSpec(+id)).map(([id,r])=>`<div class="chronicle-row"><span>${esc(REALMS[+id+1].name)}</span><small>${r.clears?'★'.repeat(r.best):'Chưa vượt'} · ${fmt(r.attempts)} lượt / ${fmt(r.fails)} thất bại</small></div>`).join('');
 return `<div class="ui-card"><div class="chronicle-section-head"><div><b>Thiên Kiếp · Lôi Kiếp Lục</b><p>${spec?`${spec.name} · ${Math.ceil(spec.duration)} giây · 3 đợt. Né vùng cảnh báo, vượt kiếp để đột phá.`:'Thiên Kiếp xuất hiện ở các mốc đại cảnh giới.'}</p></div></div><div class="chronicle-detail">Không trừ Tu Vi nếu thất bại. Trúc Cơ Đan giảm 45% sát thương lôi kiếp, tự dùng khi bắt đầu. Vượt lần đầu nhận Linh Tinh theo hạng sao. Rời bản đồ sẽ hủy kiếp.</div>${rows?`<div class="chronicle-count">Lịch sử độ kiếp</div>${rows}`:''}</div>`;
}

export function forgeMarkup(p,slot='weapon'){
 if(!GEAR_SLOTS.some(s=>s.id===slot))slot='weapon';
 const f=forgeState(p),b=runeBonus(p),r=f.runes[slot],gear=p.equipment[slot];
 const used=new Set(Object.values(p.equipment||{}).filter(Boolean).map(x=>x.uid));
 const candidates=(p.bag||[]).filter(x=>!x.locked&&!used.has(x.uid));
 const card=RUNES.map(x=>{const st=runeStatus(p,slot,x.id),same=r?.type===x.id,change=r&&!same;
  return `<div class="chronicle-entry"><div class="chronicle-row"><strong>${x.name}</strong><span>${same?`Bậc ${r.level}/5`:x.stat}</span></div><div class="chronicle-detail">+0,4% ${x.stat.toLowerCase()} mỗi bậc · tối đa 5 bậc/ô</div>${change?`<button type="button" class="ui-btn-sm" data-rune-change="${x.id}" ${gear&&p.jade>=20*r.level?'':'disabled'}>Đổi loại · ${fmt(20*r.level)} Ngọc</button>`:st.level>5?'<div class="chronicle-count">Đã đạt bậc tối đa</div>':`<div class="chronicle-reward"><span>${fmt(st.cost.dust)} Linh Tinh · ${st.cost.iron} Thiết · ${st.cost.sand} Sa · ${fmt(st.cost.jade)} Ngọc</span></div><div class="chronicle-row"><small>${esc(st.reason||'Đủ nguyên liệu')}</small><button type="button" class="ui-btn-sm ${st.ok?'red':''}" data-rune-up="${x.id}" ${st.ok?'':'disabled'}>${r?'Nâng bậc':'Khảm'}</button></div>`}</div>`;
 }).join('');
 return `<div class="chronicle-panel"><div class="chronicle-hero"><div><b>LUYỆN KHÍ CÁC</b><small>Khảm linh văn vĩnh viễn theo ô, chỉ có hiệu lực khi mặc trang bị.</small></div><button class="ui-btn-sm" id="forge-back">Bách Công</button></div><div class="chronicle-entry"><div class="chronicle-row"><strong>${fmt(f.dust)} Linh Tinh</strong><span>${fmt(p.jade)} Ngọc</span></div><div class="chronicle-detail">Huyền Thiết ${fmt(p.items.iron||0)} · Minh Vân Sa ${fmt(p.items.sand||0)}</div><div class="chronicle-count">Công +${pct(b.atk)} · Sinh lực +${pct(b.hp)} · Thủ +${pct(b.def)}</div></div><div class="chronicle-entry"><b>Tinh luyện trang bị thừa</b><div class="chronicle-detail">Mất vĩnh viễn món được chọn, đổi thành Linh Tinh thay vì nhận Ngọc. Đồ khóa/đang mặc không xuất hiện.</div><label class="chronicle-select"><select id="forge-extract-item"><option value="">Chọn trang bị trong túi</option>${candidates.map(x=>`<option value="${esc(x.uid)}">${esc(x.name)} · +${dustValue(x)} Linh Tinh</option>`).join('')}</select></label><button class="ui-btn-sm" type="button" id="forge-extract" disabled>Tinh luyện món đã chọn</button><div id="forge-confirm" hidden><div class="chronicle-detail">Xác nhận phá hủy món đồ đã chọn?</div><button class="ui-btn-sm red" type="button" id="forge-extract-confirm">Xác nhận tinh luyện</button></div></div><label class="chronicle-select">Ô khảm <select id="forge-slot">${GEAR_SLOTS.map(s=>`<option value="${s.id}" ${slot===s.id?'selected':''}>${esc(s.name)}${f.runes[s.id]?' · Bậc '+f.runes[s.id].level:''}</option>`).join('')}</select></label><div class="chronicle-detail">${gear?esc(gear.name):'Ô chưa có trang bị'} · Mỗi ô chỉ khảm 1 loại, có thể đổi loại bằng Ngọc.</div>${card}</div>`;
}
export function renderForgeModal({world,bodyEl,titleEl,onRefreshHud}){
 titleEl.textContent='Luyện Khí Các';const p=world.profile;
 const draw=()=>{const slot=world._forgeSlot||'weapon';bodyEl.innerHTML=forgeMarkup(p,slot);
  const act=res=>{if(res.ok){saveProfile(p);onRefreshHud?.();}world.onLootLog?.(res.msg);draw();};
  bodyEl.querySelector('#forge-back').onclick=()=>world.onOpenModal('workshop');
  bodyEl.querySelector('#forge-slot').onchange=e=>{world._forgeSlot=e.target.value;draw();};
  const select=bodyEl.querySelector('#forge-extract-item'),button=bodyEl.querySelector('#forge-extract'),confirm=bodyEl.querySelector('#forge-confirm');
  select.onchange=()=>{button.disabled=!select.value;confirm.hidden=true;};button.onclick=()=>{confirm.hidden=false;};
  bodyEl.querySelector('#forge-extract-confirm').onclick=()=>{if(select.value)act(extractGear(p,select.value));};
  bodyEl.querySelectorAll('[data-rune-up]').forEach(x=>x.onclick=()=>act(upgradeRune(p,slot,x.dataset.runeUp)));
  bodyEl.querySelectorAll('[data-rune-change]').forEach(x=>x.onclick=()=>act(changeRune(p,slot,x.dataset.runeChange)));
 };draw();
}
