import { CHRONICLE_CATALOG, WEEKLY_TASKS, ACHIEVEMENTS, ensureChronicle, codexGoals, codexReward, bountyGoal, bountyReward, achievementProgress, claimChronicle, equipChronicleTitle, getChronicleTitle } from './chronicle.js';
import { computeStats, saveProfile } from './state.js';
import { formatNumber } from './progressionFeedback.js';
import { getUiIconUrl } from './itemArt.js';

const escape = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=formatNumber;
const icons={jade:'Ngọc',xp:'Tu Vi',iron:'Huyền Thiết',sand:'Minh Vân Sa',feather:'Linh Vũ',herb2:'Linh Thảo bậc 2'};
const rewardText = r => Object.entries(r).map(([id,n])=>`+${fmt(n)} ${icons[id]||id}`).join(' · ');
const tabs=[['codex','Yêu Phổ'],['daily','Truy Nã'],['weekly','Tuần Lịch'],['achievement','Thành Tựu']];
const catalogMaps=()=>[...new Map(CHRONICLE_CATALOG.map(e=>[e.zoneId,e.zoneName])).entries()];
const roleNames={normal:'Yêu thú',ranged:'Viễn công',agile:'Linh hoạt',elite:'Tinh anh',boss:'Yêu vương'};
function taskCard({title,detail,progress,goal,reward,claimed,type,id,extra=''}) {
  const ready=progress>=goal&&!claimed;
  const percent=Math.min(100,100*Math.max(0,progress)/Math.max(1,goal));
  return `<article class="chronicle-entry ${claimed?'chronicle-complete':''}">
    <div class="chronicle-row"><strong>${escape(title)}</strong><span class="chronicle-progress-value">${fmt(Math.min(goal,progress))}/${fmt(goal)}</span></div>
    <div class="chronicle-detail">${escape(detail)}</div>
    <div class="chronicle-track" role="progressbar" aria-label="${escape(title)}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(goal,progress)}"><span style="width:${percent}%"></span></div>
    <div class="chronicle-row chronicle-reward"><span>${reward?escape(rewardText(reward)):'Đã hoàn thành tất cả các mốc'}</span>
    <button type="button" class="ui-btn-sm ${ready?'red':''}" data-chronicle-claim="${escape(type)}" data-chronicle-id="${escape(id)}" ${ready?'':'disabled'}>${claimed?'Đã nhận':ready?'Nhận thưởng':'Chưa đủ'}</button></div>${extra}</article>`;
}

export function chronicleMarkup(p,{tab='codex',zoneId='pine',cp=0,now=Date.now()}={}) {
  const maps=catalogMaps(),catalogById=new Map(CHRONICLE_CATALOG.map(e=>[e.id,e]));
  const c=ensureChronicle(p,now,cp);
  if(!tabs.some(t=>t[0]===tab))tab='codex';
  if(!maps.some(m=>m[0]===zoneId))zoneId='pine';
  const discovered=CHRONICLE_CATALOG.filter(e=>c.codex[e.id]?.kills>0);
  let content='';
  if(tab==='codex') {
    const entries=CHRONICLE_CATALOG.filter(e=>e.zoneId===zoneId);
    content=`<div class="chronicle-section-head"><div><b>Sơn Hải Yêu Phổ</b><p>Ghi nhận yêu thú khi hạ gục tại đúng địa vực. Mỗi loại có 3 mốc thưởng.</p></div><button class="ui-btn-sm" data-chronicle-map>Mở bản đồ</button></div>
      <label class="chronicle-select">Địa vực <select id="chronicle-zone">${maps.map(([id,name])=>`<option value="${escape(id)}" ${id===zoneId?'selected':''}>${escape(name)}</option>`).join('')}</select></label>
      <div class="chronicle-count">Đã ghi nhận ${fmt(entries.filter(e=>c.codex[e.id]?.kills).length)}/${entries.length} loại tại địa vực này</div>`;
    content+=entries.map(e=>{
      const r=c.codex[e.id]||{kills:0,claimed:0},goals=codexGoals(e),completed=r.claimed>=goals.length;
      const goal=completed?goals.at(-1):goals[r.claimed];
      return taskCard({title:e.name,detail:`Lv.${e.lv} · ${roleNames[e.role]||roleNames.normal} · Mốc ${completed?3:r.claimed+1}/3 · ${r.kills?'Đã ghi nhận':'Chưa gặp'}`,progress:r.kills,goal,reward:completed?null:codexReward(e,r.claimed),claimed:completed,type:'codex',id:e.id});
    }).join('');
  } else if(tab==='daily') {
    content=`<div class="chronicle-section-head"><div><b>Truy Nã Yêu Thú</b><p>Lệnh truy nã theo địa vực đã mở, làm mới lúc 00:00 giờ Việt Nam.</p></div><button class="ui-btn-sm" data-chronicle-map>Mở bản đồ</button></div><div class="chronicle-count">Ngày ${escape(c.daily.day.split('-').reverse().join('/'))} · ${c.daily.entries.filter(t=>t.claimed).length}/${c.daily.entries.length} đã nhận</div>`;
    content+=c.daily.entries.map(r=>{const e=catalogById.get(r.id);return e?taskCard({title:e.name,detail:`${e.zoneName} · Lv.${e.lv} · ${e.boss?'Yêu vương':'Yêu thú'}`,progress:r.progress,goal:bountyGoal(e),reward:bountyReward(e),claimed:r.claimed,type:'daily',id:e.id}):'';}).join('');
  } else if(tab==='weekly') {
    content=`<div class="chronicle-section-head"><div><b>Tuần Lịch Tu Tiên</b><p>Hoàn thành các hoạt động trong tuần. Làm mới vào thứ Hai, giờ Việt Nam.</p></div></div><div class="chronicle-count">Tuần từ ${escape(c.weekly.key.split('-').reverse().join('/'))} · ${c.weekly.claimed.length}/${WEEKLY_TASKS.length} đã nhận</div>`;
    content+=WEEKLY_TASKS.map(t=>taskCard({title:t.name,detail:t.desc,progress:c.weekly.progress[t.id],goal:t.goal,reward:t.reward,claimed:c.weekly.claimed.includes(t.id),type:'weekly',id:t.id})).join('');
  } else {
    const title=getChronicleTitle(p);
    content=`<div class="chronicle-section-head"><div><b>Thành Tựu &amp; Danh Hiệu</b><p>Danh hiệu chỉ trang trí, không thay đổi lực chiến.</p></div></div><div class="chronicle-title-current"><div><small>Đang sử dụng</small><strong>${escape(title||'Chưa trang bị')}</strong></div>${title?'<button class="ui-btn-sm" data-chronicle-title="">Gỡ danh hiệu</button>':''}</div>`;
    content+=ACHIEVEMENTS.map(t=>{
      const claimed=c.achievements.includes(t.id),equipped=c.title===t.id;
      const extra=claimed?`<div class="chronicle-row chronicle-title-row"><span>${escape(t.title)}</span><button type="button" class="ui-btn-sm" data-chronicle-title="${escape(t.id)}" ${equipped?'disabled':''}>${equipped?'Đang dùng':'Trang bị'}</button></div>`:'';
      return taskCard({title:t.name,detail:`${t.desc} · Danh hiệu: ${t.title}`,progress:achievementProgress(p,t),goal:t.goal,reward:t.reward,claimed,type:'achievement',id:t.id,extra});
    }).join('');
  }
  return `<div class="chronicle-panel"><div class="chronicle-hero"><img src="${escape(getUiIconUrl('jade'))}" alt=""><div><b>THIÊN ĐẠO KÝ</b><small>${discovered.length}/${CHRONICLE_CATALOG.length} yêu phổ · ${c.achievements.length}/${ACHIEVEMENTS.length} thành tựu</small></div><button class="ui-btn-sm" data-chronicle-back>Quay lại</button></div>
    <nav class="chronicle-tabs" aria-label="Sổ Thiên Đạo">${tabs.map(([id,name])=>`<button type="button" data-chronicle-tab="${id}" aria-pressed="${id===tab}" class="${id===tab?'active':''}">${name}</button>`).join('')}</nav><section class="chronicle-section">${content}</section></div>`;
}

export function renderChronicleModal({world,bodyEl,titleEl,onRefreshHud}) {
  titleEl.textContent='Sổ Thiên Đạo';
  const p=world.profile;
  if(!world._chronicleZone)world._chronicleZone=catalogMaps().some(m=>m[0]===world.zone?.id)?world.zone.id:'pine';
  const draw=()=>{
    const cp=computeStats(p).cp;
    const before=[p.chronicle?.daily?.day,p.chronicle?.daily?.entries?.length,p.chronicle?.weekly?.key].join('|');
    bodyEl.innerHTML=chronicleMarkup(p,{tab:world._chronicleTab,zoneId:world._chronicleZone,cp});
    // Persist newly assigned targets, even before the first kill.
    const after=[p.chronicle?.daily?.day,p.chronicle?.daily?.entries?.length,p.chronicle?.weekly?.key].join('|');
    if(before!==after)saveProfile(p);
    bodyEl.querySelectorAll('[data-chronicle-tab]').forEach(b=>b.addEventListener('click',()=>{world._chronicleTab=b.dataset.chronicleTab;draw();bodyEl.scrollTop=0;}));
    bodyEl.querySelector('#chronicle-zone')?.addEventListener('change',e=>{world._chronicleZone=e.target.value;draw();});
    bodyEl.querySelector('[data-chronicle-map]')?.addEventListener('click',()=>world.onOpenModal('map'));
    bodyEl.querySelector('[data-chronicle-back]')?.addEventListener('click',()=>world.onOpenModal('quests'));
    bodyEl.querySelectorAll('[data-chronicle-claim]').forEach(b=>b.addEventListener('click',()=>{
      const r=claimChronicle(p,b.dataset.chronicleClaim,b.dataset.chronicleId,Date.now(),computeStats(p).cp);
      if(r.ok){saveProfile(p);onRefreshHud?.();world.onLootLog?.(`${r.msg} ${rewardText(r.reward)}`);}
      else world.onAlert?.(r.msg);
      draw();
    }));
    bodyEl.querySelectorAll('[data-chronicle-title]').forEach(b=>b.addEventListener('click',()=>{
      if(equipChronicleTitle(p,b.dataset.chronicleTitle||null)){saveProfile(p);onRefreshHud?.();}draw();
    }));
  };draw();
}
