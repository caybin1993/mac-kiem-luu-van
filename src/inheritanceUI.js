import { WEAPONS, skillRequirement } from './data.js';
import { saveProfile } from './state.js';
import { formatNumber } from './progressionFeedback.js';
import {progressionFor,studySkills,studyStatus,studyTraining,studyRequirement,learnStudy,upgradeStudy} from './skillProgression.js';
import {getSkillIconUrl} from './skillIcons.js';
import { MANUALS, MANUAL_BRANCHES, LINEAGES, MANUAL_FRAGMENT_COST, MANUAL_MAX_LEVEL, DAILY_FRAGMENT_CAP, BRANCH_RESET_COST, ensureInheritance, manualStatus, combineManual, learnManual, upgradeManual, changeManualBranch, branchDetail, lineageStatus, lineageRequirement, unlockLineage, equipLineage } from './inheritance.js';

const fmt=formatNumber;
const art=id=>`assets/weapons/${id}/lv1.png`;
const skillArt=id=>id==='banner'?art(id):`assets/skills/${id}/7.png`;
const school={sword:'Kiếm',blade:'Đao',staff:'Trượng',bow:'Cung',spear:'Thương',umbrella:'Tán',brush:'Bút',scythe:'Liêm',fist:'Quyền',fan:'Phiến',zither:'Cầm',banner:'Phiên',claw:'Trảo'};
const branchArt={slayer:'assets/skills/blade/7.png',wave:'assets/skills/sword/4.png',frost:'assets/skills/staff/7.png'};
const lineageArt={swordImmortal:'assets/skills/sword/10.png',thunderEmperor:'assets/skills/sword/3.png',demonLord:'assets/skills/scythe/10.png',phoenix:'assets/skills/blade/4.png',blackTortoise:'assets/skills/fist/7.png',dragonGod:'assets/skills/spear/10.png'};
const btn=(label,action,id,enabled=true,extra='')=>`<button type="button" class="ui-btn-sm library-action ${enabled?'is-ready':''}" data-inh-action="${action}" data-inh-id="${id}" ${extra} ${enabled?'':'disabled'}>${label}</button>`;
const track=(n,max)=>`<div class="library-track" role="progressbar" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(n,max)}"><i style="width:${Math.min(100,100*n/max)}%"></i></div>`;
export function inheritanceMarkup(p,{tab='manuals',weapon=p.weaponId}={}){
  const s=ensureInheritance(p),w=Object.hasOwn(MANUALS,weapon)?weapon:Object.keys(MANUALS)[0],t=manualStatus(p,w);
  if(tab==='study'&&progressionFor(p)){
    const skills=studySkills(p,w);
    return `<div class="chronicle-panel library-screen"><nav class="mklv-tabs library-tabs"><button data-inh-tab="manuals">Bí Tịch tiến hóa</button><button data-inh-tab="lineages">Truyền Thừa</button><button class="is-current" data-inh-tab="study">Học chiêu</button></nav><div id="inh-message" class="library-message"></div><div class="library-section-title"><h3>Chiêu thức & tu luyện</h3><small>${skills.filter(sk=>studyStatus(p,sk,w).unlocked).length}/${skills.length} đã mở</small></div><div class="library-weapon-grid">${Object.values(WEAPONS).map(x=>`<button class="library-weapon ${x.id===w?'is-current':''}" data-inh-weapon="${x.id}"><img src="${art(x.id)}" alt=""><span>${school[x.id]}</span></button>`).join('')}</div><div class="arsenal-skill-list">${skills.map(sk=>{const a=studyStatus(p,sk,w),tr=studyTraining(p,sk,w);return `<details class="arsenal-skill ${a.unlocked?'':'is-locked'}"><summary><span class="arsenal-skill-icon"><img src="${getSkillIconUrl(sk,w)}" alt=""></span><span class="arsenal-skill-meta"><b>${sk.name}</b><small>${a.unlocked?'Tầng '+tr.level+'/5':'Chưa lĩnh ngộ'}</small></span></summary><div class="arsenal-skill-info">${a.unlocked?`Thực chiến ${tr.practice}/${tr.need} · ${tr.cost} Nguyên Bảo ${tr.level<5?btn('Tu luyện','study-upgrade',sk.id,tr.canUpgrade):'Đã đạt tối đa'}`:`${studyRequirement(p,sk,w)} ${a.manual?btn('Lĩnh ngộ','study-learn',sk.id,a.canLearn):''}`}</div></details>`;}).join('')}</div><p class="library-guide">Tàn trang riêng của chiêu nhận khi hạ Boss đúng điều kiện. Kỹ năng đã học có thể gán trong Binh Khí.</p></div>`;
  }
  const progress=Object.keys(s.learned).length, isLineage=tab==='lineages';
  let content='';
  if(isLineage){
    content=`<section class="library-resources"><div><small>Ấn truyền thừa</small><strong>${fmt(s.seals)}</strong></div><div><small>Đã tiếp nhận</small><strong>${s.lineages.length}/${LINEAGES.length}</strong></div><div><small>Đang kích hoạt</small><strong>${LINEAGES.find(l=>l.id===s.activeLineage)?.name||'Chưa có'}</strong></div></section>
    <div class="library-section-title"><h3>Truyền thừa thượng cổ</h3><small>Chỉ kích hoạt 1</small></div><div class="library-lineage-grid">${LINEAGES.map(l=>{const a=lineageStatus(p,l.id);return `<article class="library-lineage ${a.active?'is-active':a.owned?'is-owned':''}"><div class="library-lineage-art"><img src="${lineageArt[l.id]}" alt=""/><span>${a.active?'Đang dùng':a.owned?'Đã nhận':'Chưa nhận'}</span></div><h4>${l.name}</h4><p class="library-bonus">${l.description}</p><div class="library-lineage-req"><span class="${a.eligible?'met':''}">${lineageRequirement(l)}</span><span class="${s.seals>=l.cost?'met':''}">${l.cost} ấn</span></div>${a.active?btn('Thu hồi','unequip',l.id):a.owned?btn('Kích hoạt','equip',l.id,a.eligible):btn('Tiếp nhận','unlock',l.id,a.canUnlock)}</article>`;}).join('')}</div>
    <details class="library-guide"><summary>Nguồn Ấn Truyền Thừa</summary><div><p>Vượt Cổ Mộ Tàng Kiếm hoặc khiêu chiến Yêu Vương: mỗi hoạt động tối đa 1 ấn/ngày. Cần lĩnh ngộ ít nhất một bí tịch.</p><p>Cổ Mộ: ${s.daily.sources.includes('dungeon')?'Đã nhận':'Chưa nhận'} · Yêu Vương: ${s.daily.sources.includes('worldboss')?'Đã nhận':'Chưa nhận'}</p></div></details>`;
  }else{
    const phase=t.learned?3:t.book?2:1;
    const status=t.learned?`Tầng ${t.level}/${MANUAL_MAX_LEVEL}`:t.book?'Đã hợp thành':'Chưa lĩnh ngộ';
    const branch=t.learned?MANUAL_BRANCHES[t.learned.branch]:null;
    const canUpgrade=t.level<MANUAL_MAX_LEVEL&&t.unlocked&&t.fragments>=t.upgradeFragments&&(p.nguyenBao||0)>=t.upgradeGold;
    content=`<section class="library-resources"><div><small>Đã lĩnh ngộ</small><strong>${progress}/${Object.keys(MANUALS).length}</strong></div><div><small>Tàn trang hôm nay</small><strong>${s.daily.fragments}/${DAILY_FRAGMENT_CAP}</strong></div><div><small>Nguyên Bảo</small><strong>${fmt(p.nguyenBao||0)}</strong></div></section>
      <div class="library-section-title"><h3>Kho bí quyển</h3><small>Chọn binh khí</small></div><div class="library-weapon-grid">${Object.values(WEAPONS).map(x=>{const m=MANUALS[x.id],learned=s.learned[m.skillId],n=s.fragments[x.id]||0,ready=!!s.books[x.id]||n>=MANUAL_FRAGMENT_COST;return `<button type="button" class="library-weapon ${x.id===w?'is-current':''} ${learned?'is-learned':''}" data-inh-weapon="${x.id}" aria-pressed="${x.id===w}" title="${x.name}"><img src="${art(x.id)}" alt=""/><span>${school[x.id]}</span>${learned?`<i class="learned-mark">${learned.level}</i>`:ready?'<i class="ready-mark"></i>':''}</button>`;}).join('')}</div>
      <article class="library-manual" style="--manual-accent:${WEAPONS[w].color}"><div class="library-manual-head"><div class="library-scroll-art"><img src="${skillArt(w)}" alt=""/></div><div class="library-manual-copy"><small>${WEAPONS[w].name} · Chiêu thứ 7</small><h3>${t.m.name}</h3><span class="library-manual-rank">${status}</span></div></div>
      <div class="library-steps" aria-label="Tiến độ bí tịch">${[['Tàn trang',1],['Hợp thành',2],['Lĩnh ngộ',3]].map(([label,i])=>`<span class="${phase>i?'done':phase===i?'current':''}">${phase>i?'✓ ':''}${label}</span>`).join('')}</div>
      <div class="library-manual-body"><div class="library-gate ${t.unlocked?'met':''}">${t.unlocked?'✓ Chiêu thức đã mở':'Yêu cầu: '+skillRequirement(t.skill,p,w)}</div>
      ${!t.book&&!t.learned?`<div class="library-cost"><b>Tàn trang</b><strong>${fmt(t.fragments)}/${MANUAL_FRAGMENT_COST}</strong></div>${track(t.fragments,MANUAL_FRAGMENT_COST)}${btn('Hợp thành bí tịch','combine',w,t.fragments>=MANUAL_FRAGMENT_COST)}`:t.learned?`<div class="library-current-branch" style="--branch-accent:${branch.color}"><img src="${branchArt[t.learned.branch]}" alt=""/><div><b>${branch.name}</b><span>${branchDetail(t.learned.branch,t.level)}</span></div><strong>Tầng ${t.level}</strong></div>${t.level<MANUAL_MAX_LEVEL?`<div class="library-cost"><span>Tàn trang ${fmt(t.fragments)}/${t.upgradeFragments}</span><span>${fmt(t.upgradeGold)} NB</span></div>${track(t.fragments,t.upgradeFragments)}${btn('Thăng tầng bí tịch','upgrade',w,canUpgrade)}`:'<div class="library-gate met">Đã tu luyện tối đa</div>'}`:'<div class="library-gate met">Bí quyển đã hoàn thành. Chọn nhánh để lĩnh ngộ.</div>'}</div></article>
      <div class="library-section-title"><h3>Nhánh lĩnh ngộ</h3><small>${t.learned?`Đổi: ${fmt(BRANCH_RESET_COST)} NB`:'Chọn 1 nhánh'}</small></div><div class="library-branch-grid">${Object.entries(MANUAL_BRANCHES).map(([id,b])=>{const current=t.learned?.branch===id;return `<article class="library-branch ${current?'is-active':''}" style="--branch-accent:${b.color}"><div class="library-branch-art"><img src="${branchArt[id]}" alt=""/></div><h4>${b.name}</h4><p>${branchDetail(id,t.level||1)}</p><small>${id==='slayer'?'Săn Boss':id==='wave'?'Quần chiến':'Khống chế'}</small>${current?'<span class="library-active-label">Đang dùng</span>':t.learned?btn('Đổi nhánh','change',w,t.unlocked&&(p.nguyenBao||0)>=BRANCH_RESET_COST,`data-inh-branch="${id}"`):btn('Lĩnh ngộ','learn',w,t.book&&t.unlocked,`data-inh-branch="${id}"`)}</article>`;}).join('')}</div>
      <details class="library-guide"><summary>Cách kiếm tàn trang & sử dụng bí tịch</summary><div>Boss ngoài bản đồ: 2 tàn trang theo binh khí dùng khi hạ gục, mỗi bản đồ một lần/ngày; tối đa ${DAILY_FRAGMENT_CAP}/ngày. Làm mới 00:00 giờ Việt Nam. Bí tịch chỉ cải tiến chiêu 7. Đổi nhánh giữ nguyên tầng.</div></details>`;
  }
  return `<div class="chronicle-panel library-screen"><nav class="mklv-tabs library-tabs" aria-label="Tàng Kinh Các"><button type="button" class="${!isLineage?'is-current':''}" data-inh-tab="manuals" aria-pressed="${!isLineage}">Bí Tịch</button><button type="button" class="${isLineage?'is-current':''}" data-inh-tab="lineages" aria-pressed="${isLineage}">Truyền Thừa</button>${progressionFor(p)?'<button data-inh-tab="study">Học chiêu</button>':''}</nav><div aria-live="polite" id="inh-message" class="library-message"></div>${content}</div>`;
}
export function renderInheritancePanel(root,p,world,onRefreshHud){
  const render=(message='')=>{
    root.innerHTML=inheritanceMarkup(p,{tab:world._inheritanceTab,weapon:world._inheritanceWeapon||p.weaponId});
    root.querySelector('#inh-message').textContent=message;
    root.querySelectorAll('[data-inh-tab]').forEach(b=>b.onclick=()=>{world._inheritanceTab=b.dataset.inhTab;render();});
    root.querySelectorAll('[data-inh-weapon]').forEach(b=>b.onclick=()=>{world._inheritanceWeapon=b.dataset.inhWeapon;render();});
    root.querySelectorAll('[data-inh-action]').forEach(b=>b.onclick=()=>{
      const {inhAction:a,inhId:id,inhBranch:branch}=b.dataset;
      if(a==='change'&&!confirm(`Đổi nhánh với ${fmt(BRANCH_RESET_COST)} Nguyên Bảo?`))return;
      const actions={"study-learn":()=>learnStudy(p,world._inheritanceWeapon||p.weaponId,id),"study-upgrade":()=>upgradeStudy(p,world._inheritanceWeapon||p.weaponId,id),combine:()=>combineManual(p,id),learn:()=>learnManual(p,id,branch),change:()=>changeManualBranch(p,id,branch),upgrade:()=>upgradeManual(p,id),unlock:()=>unlockLineage(p,id),equip:()=>equipLineage(p,id),unequip:()=>equipLineage(p,null)};
      const r=actions[a]?.();if(!r)return;
      if(r.ok){saveProfile(p);world.onLootLog?.(r.msg);onRefreshHud?.();}
      render(r.msg);
    });
  };render();
}
