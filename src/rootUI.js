import {ELEMENTS,FIVE,ROOT_INFO,VARIANT_ROOTS,advancedRules,rulesFor,normalizeRoot,rootType,rootBonus,rootActionQuote,variantFor} from './elementSystem.js';
import {REALMS} from './data.js';
import {formatNumber} from './progressionFeedback.js';
const pct=n=>Math.round(n*1000)/10;
const options=(ids)=>ids.map(id=>`<option value="${id}">${ROOT_INFO[id].name}</option>`).join('');
const statText=(s,n)=>{const label=Object.values(ROOT_INFO).find(r=>r.stat===s)?.label||s;return `${label} +${s.endsWith('Pct')?pct(n)+'%':Math.round(n*100)/100+' điểm'}`;};
export function renderRootPanel(p,safe){
 const rules=rulesFor(p),a=advancedRules(rules),base=normalizeRoot(p.lingGen),type=rootType(p);
 if(!rules.enabled)return '<p>Ngũ Hành đang tắt trong cấu hình thử.</p>';
 if(type==='none')return `<p>Chọn một Linh Căn lần đầu. Không giới hạn binh khí.</p><div class="root-choice-list">${FIVE.map(id=>`<button class="ui-btn-sm" data-ling-gen="${id}" style="color:${ELEMENTS[id].color}">${ROOT_INFO[id].name} · ${statText(ROOT_INFO[id].stat,rules.roots[id])}</button>`).join('')}</div>`;
 const v=VARIANT_ROOTS[p.lingGenVariant],heading=type==='variant'?v.name:type==='dual'?`${ELEMENTS[base].name} – ${ELEMENTS[p.lingGenSecondary].name} Song Linh Căn`:ROOT_INFO[base].name;
 const available=FIVE.filter(id=>id!==base),variant=variantFor(base),bonus=Object.entries(rootBonus(p)).map(([id,n])=>`<span>${statText(id,n)}</span>`).join('');
 const realm=(key)=>REALMS[a[key+'Realm']]?.name||'Cảnh giới yêu cầu';
 const cost=(key)=>`${formatNumber(a[key+'Cost'])} Nguyên Bảo · ${realm(key)}`;
 const ready=(Number(p.lingGenWashAt)||0)+a.washHours*3600000,remaining=p.lingGenWashAt>0?Math.max(0,ready-Date.now()):0;
 const gate=(action,target)=>rootActionQuote(p,action,target,{safe});
 const dualTarget=available.find(id=>id!==p.lingGenSecondary)||available[0];
 const note=(q)=>q.ok?'':`<small class="root-unavailable">${q.reason}</small>`;
 const barred=!safe?'Chỉ thay đổi Linh Căn tại khu vực an toàn.':'';
 return `<section class="root-panel"><div class="root-current"><strong style="color:${type==='variant'?v.color:ELEMENTS[base].color}">${heading}</strong><div class="root-bonuses">${bonus}</div></div>${!a.enabled?'<p>Linh Căn nâng cao đang tắt.</p>':`<p class="root-tip">${barred||'Chọn hướng tu luyện. Song và Dị Linh Căn không cộng dồn.'}</p>
 <div class="root-option"><b>Song Linh Căn</b><small>${cost('dual')} · ${pct(a.dualPrimary)}% chính / ${pct(a.dualSecondary)}% phụ</small><div class="root-action"><select id="root-secondary" aria-label="Hành phụ">${options(available.filter(id=>type!=='dual'||id!==p.lingGenSecondary))}</select><button class="ui-btn-sm" data-root-action="dual" ${gate('dual',dualTarget).ok?'':'disabled'}>Khai mở</button></div>${note(gate('dual',dualTarget))}</div>
 <div class="root-option"><b style="color:${VARIANT_ROOTS[variant].color}">Dị Linh Căn · ${VARIANT_ROOTS[variant].name}</b><small>${cost('variant')} · ${pct(a.variantPrimary)}% hành chính + ${statText(VARIANT_ROOTS[variant].stat,a.variantBonuses[variant])}</small><button class="ui-btn-sm" data-root-action="variant" data-target="${variant}" ${gate('variant',variant).ok?'':'disabled'}>Tiến hóa</button>${note(gate('variant',variant))}</div>
 <div class="root-option"><b>Tẩy Linh Căn</b><small>${cost('wash')} · hồi ${a.washHours} giờ · giữ cấp loại Linh Căn</small>${remaining?`<small class="root-unavailable">Còn ${Math.ceil(remaining/60000)} phút hồi</small>`:''}<div class="root-action"><select id="root-wash" aria-label="Hành chính mới">${options(available)}</select><button class="ui-btn-sm" data-root-action="wash" ${gate('wash',available[0]).ok?'':'disabled'}>Tẩy căn</button></div>${note(gate('wash',available[0]))}</div>`}</section>`;
}
