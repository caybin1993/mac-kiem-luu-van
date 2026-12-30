import {gearEligible} from './state.js';
import {SLOT_NAMES} from './equipmentSystem.js';
import { WEAPONS, skillUnlocked, skillRequirement } from './data.js';
import {progressionFor,studySkills,studySkill} from './skillProgression.js';
import { ELEMENTS, GENERATES, PAIRS, rulesFor, weaponElement } from './elementSystem.js';
import { evolvedSkill } from './inheritance.js';
import { describeSkillDetail } from './skillDescriptions.js';
export const SLOT_COUNT=10;
export const slotKey=i=>i===9?'0':String(i+1);
export const isActiveSkill=s=>!!s&&s.type!=='passive'&&!s.passive&&s.active!==false;
const byWeapon=id=>WEAPONS[id]||WEAPONS.sword;
export function defaultSlots(weaponId){const sk=byWeapon(weaponId).skills.filter(isActiveSkill);return Array.from({length:SLOT_COUNT},(_,i)=>sk[i]?.id||null);}
export function normalizeSkillLoadouts(p){
 const old=p.skillLoadouts&&typeof p.skillLoadouts==='object'?p.skillLoadouts:{};const out={};
 for(const w of Object.values(WEAPONS)){
  if(!Array.isArray(old[w.id])){out[w.id]=defaultSlots(w.id);continue;}
  const ids=new Set(studySkills(p,w.id).filter(isActiveSkill).map(s=>s.id)),seen=new Set();
  out[w.id]=Array.from({length:SLOT_COUNT},(_,i)=>{const id=old[w.id][i];if(!ids.has(id)||seen.has(id))return null;seen.add(id);return id;});
 }p.skillLoadouts=out;return out;
}
export function skillSlots(p,wid=p.weaponId){if(!p.skillLoadouts||!Array.isArray(p.skillLoadouts[wid]))normalizeSkillLoadouts(p);return p.skillLoadouts[wid]||p.skillLoadouts.sword;}
export function skillAtSlot(p,i,wid=p.weaponId){if(!Number.isInteger(i)||i<0||i>=SLOT_COUNT)return null;if(progressionFor(p)&&arguments.length<3){const cfg=p.dualSkillConfig||normalizeDualSkillConfig(p),g=cfg.activeSlot===2?(i<5?2:1):(i<5?1:2),w=cfg.weapons[g===1?"slot1":"slot2"];return studySkill(p,w,cfg.skills[g===1?"group1":"group2"][i%5]);}const id=skillSlots(p,wid)[i];return studySkill(p,wid,id)||null;}
export function assignSkill(p,wid,skillId,slot){
 if(!WEAPONS[wid]||!Number.isInteger(slot)||slot<0||slot>=SLOT_COUNT)return false;
 const sk=studySkill(p,wid,skillId);
 if(!isActiveSkill(sk)||!skillUnlocked(p,sk,wid))return false;
 const slots=skillSlots(p,wid),old=slots.indexOf(skillId),displaced=slots[slot];
 if(old===slot)return true;if(old>=0)slots[old]=displaced||null;slots[slot]=skillId;return true;
}
export function removeSkill(p,wid,slot){if(!WEAPONS[wid]||!Number.isInteger(slot)||slot<0||slot>=SLOT_COUNT)return false;skillSlots(p,wid)[slot]=null;return true;}
export function restoreDefaultSlots(p,wid){if(!WEAPONS[wid])return false;skillSlots(p,wid);p.skillLoadouts[wid]=defaultSlots(wid);return true;}
export function skillControlBlocked(player){return (player.defeatTimer||0)>0||(player.castLock||0)>0||(player.stunTimer||0)>0||(player.silenceTimer||0)>0||(player.freezeTimer||0)>0;}

export function skillLoadoutMarkup(p,icon){
 const w=byWeapon(p.weaponId);return `<section class="loadout-card" id="skill-loadout-card"><div class="loadout-heading"><div><h3>Gán kỹ năng</h3><small>${w.name} · 10 ô · Phím 1–0</small></div><button class="ui-btn-sm" data-loadout-default>Khôi phục</button></div>
 <p class="loadout-hint">Chọn chiêu đã học rồi chạm ô muốn gán, hoặc kéo thả. Hai ô sẽ đổi chỗ nếu chiêu đã được gán.</p>
 <div class="loadout-slots">${skillSlots(p).map((id,i)=>{const sk=skillAtSlot(p,i);return `<div class="loadout-cell"><button type="button" class="loadout-slot ${sk?'':'empty'} ${sk&&!skillUnlocked(p,sk)?'locked':''}" data-loadout-slot="${i}" ${sk&&skillUnlocked(p,sk)?'draggable="true"':''} title="${sk?sk.name:'Ô trống'}"><span class="loadout-key">${slotKey(i)}</span>${sk?`<img src="${icon(sk,w.id)}" alt=""><b>${sk.name}</b>`:'<span class="loadout-plus">+</span><b>Trống</b>'}</button>${sk?`<button type="button" class="loadout-remove" data-loadout-remove="${i}" title="Gỡ ô ${slotKey(i)}" aria-label="Gỡ ô ${slotKey(i)}">×</button>`:''}</div>`;}).join('')}</div>
 <div class="loadout-learned"><h4>Chiêu thức của binh khí</h4><div class="loadout-skill-list">${studySkills(p,w.id).filter(isActiveSkill).map(sk=>{const unlocked=skillUnlocked(p,sk,w.id),idx=skillSlots(p).indexOf(sk.id);return `<button type="button" class="loadout-choice ${unlocked?'':'locked'}" data-loadout-skill="${sk.id}" ${unlocked?'draggable="true"':'disabled'}><img src="${icon(sk,w.id)}" alt=""><span><b>${sk.name}</b><small>${unlocked?`${sk.mp} MP · ${sk.cd}s${idx>=0?' · Ô '+slotKey(idx):''}`:skillRequirement(sk,p,w.id)}</small></span>${unlocked?'':'<span>🔒</span>'}</button>`;}).join('')}</div></div>
 <div class="loadout-status" role="status">Chọn một chiêu để gán.</div></section>`;
}
export function bindSkillLoadout(root,p,{icon,save,onChange}){
 const card=root.querySelector('#skill-loadout-card');if(!card)return;let selected=null;
 const rerender=(message)=>{const html=skillLoadoutMarkup(p,icon);card.outerHTML=html;bindSkillLoadout(root,p,{icon,save,onChange});root.querySelector('.loadout-status').textContent=message;save(p);onChange?.();};
 const status=card.querySelector('.loadout-status');
 const pick=id=>{selected=id;card.querySelectorAll('[data-loadout-skill]').forEach(b=>b.classList.toggle('selected',b.dataset.loadoutSkill===id));status.textContent='Đang chọn '+(byWeapon(p.weaponId).skills.find(s=>s.id===id)?.name||'chiêu')+' · Chạm ô để gán.';};
 const set=(id,i)=>{if(assignSkill(p,p.weaponId,id,i))rerender('Đã gán vào ô '+slotKey(i)+'.');else status.textContent='Chiêu chưa học hoặc không hợp lệ.';};
 card.querySelectorAll('[data-loadout-skill]').forEach(btn=>{btn.onclick=()=>pick(btn.dataset.loadoutSkill);btn.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',btn.dataset.loadoutSkill);e.dataTransfer.effectAllowed='move';pick(btn.dataset.loadoutSkill);});});
 card.querySelectorAll('[data-loadout-slot]').forEach(btn=>{const i=Number(btn.dataset.loadoutSlot);btn.onclick=()=>{if(selected)set(selected,i);else {const sk=skillAtSlot(p,i);if(sk&&skillUnlocked(p,sk))pick(sk.id);else status.textContent='Hãy chọn một chiêu đã học trước.';}};btn.addEventListener('dragstart',e=>{const sk=skillAtSlot(p,i);if(!sk||!skillUnlocked(p,sk)){e.preventDefault();return;}e.dataTransfer.setData('text/plain',sk.id);e.dataTransfer.effectAllowed='move';pick(sk.id);});btn.addEventListener('dragover',e=>{e.preventDefault();btn.classList.add('drop-target');});btn.addEventListener('dragleave',()=>btn.classList.remove('drop-target'));btn.addEventListener('drop',e=>{e.preventDefault();btn.classList.remove('drop-target');set(e.dataTransfer.getData('text/plain'),i);});});
 card.querySelectorAll('[data-loadout-remove]').forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.loadoutRemove);if(removeSkill(p,p.weaponId,i))rerender('Đã gỡ ô '+slotKey(i)+'.');});
 card.querySelector('[data-loadout-default]').onclick=()=>{restoreDefaultSlots(p,p.weaponId);rerender('Đã khôi phục thứ tự mặc định.');};
}

// === Song Binh Khí (Dual-Weapon 5–5 Skill Layout matching Vạn Binh Các mockup) ===
const schoolShort = (w) => {
  const s = String(w?.school || '');
  return s.split('·')[0]?.trim().replace(/ Tu$/i, '') || w?.elem || w?.name || '';
};

function defaultGroup5(weaponId,p) {
  const sk = studySkills(p,weaponId).filter(s=>isActiveSkill(s)&&(!progressionFor(p)||skillUnlocked(p,s,weaponId))).slice(0,progressionFor(p)?3:5);
  return Array.from({ length: 5 }, (_, i) => sk[i]?.id || null);
}

function cleanGroup5(weaponId, raw,p) {
  if (!Array.isArray(raw)) return defaultGroup5(weaponId,p);
  const valid = new Set(studySkills(p,weaponId).filter(isActiveSkill).map((s) => s.id));
  const seen = new Set();
  return Array.from({ length: 5 }, (_, i) => {
    const id = raw[i];
    if (!id || !valid.has(id) || seen.has(id)) return null;
    seen.add(id);
    return id;
  });
}

export function normalizeDualSkillConfig(p) {
  if (!p) return null;
  const allIds = Object.keys(WEAPONS);
  const raw = p.dualSkillConfig;
  const d1 = Array.isArray(p.dualWeapons) && WEAPONS[p.dualWeapons[0]] ? p.dualWeapons[0] : (WEAPONS[p.weaponId] ? p.weaponId : 'sword');
  let d2 = Array.isArray(p.dualWeapons) && WEAPONS[p.dualWeapons[1]] && p.dualWeapons[1] !== d1
    ? p.dualWeapons[1]
    : (d1 === 'zither' ? 'sword' : 'zither');
  const w1 = d1;
  let w2 = d2;
  if (w2 === w1) w2 = allIds.find((id) => id !== w1) || 'blade';

  const activeSlot = p.activeWeaponSlot ? (p.activeWeaponSlot==='weapon2'?2:1) : (raw?.activeSlot===2?2:1);
  const priorGroup=id=>raw?.weapons?.slot1===id?raw.skills?.group1:raw?.weapons?.slot2===id?raw.skills?.group2:undefined;
  const cfg = {
    activeSlot,
    weapons: { slot1: w1, slot2: w2 },
    skills: {
      group1: cleanGroup5(w1, priorGroup(w1),p),
      group2: cleanGroup5(w2, priorGroup(w2),p)
    }
  };
  p.dualSkillConfig = cfg;
  p.dualWeapons = [w1, w2];
  p.activeWeaponSlot = activeSlot === 2 ? 'weapon2' : 'weapon';
  p.weaponId = activeSlot === 2 ? w2 : w1;
  return cfg;
}

export function swapDualWeaponsConfig(p) {
  const cfg = normalizeDualSkillConfig(p);
  const tmpW = cfg.weapons.slot1;
  cfg.weapons.slot1 = cfg.weapons.slot2;
  cfg.weapons.slot2 = tmpW;
  const tmpG = cfg.skills.group1;
  cfg.skills.group1 = cfg.skills.group2;
  cfg.skills.group2 = tmpG;
  p.dualWeapons = [cfg.weapons.slot1, cfg.weapons.slot2];
  if(p.equipment){
    [p.equipment.weapon,p.equipment.weapon2]=[p.equipment.weapon2,p.equipment.weapon];
    for(const slot of ['weapon','weapon2'])if(p.equipment[slot])Object.assign(p.equipment[slot],{slot,slotName:SLOT_NAMES[slot]});
  }
  // Keep activeSlot pointing to the newly promoted weapon on slot1/slot2
  p.weaponId = cfg.activeSlot === 2 ? cfg.weapons.slot2 : cfg.weapons.slot1;
  return cfg;
}

export function replaceDualWeapon(p, slotNum, newWeaponId) {
  if (!WEAPONS[newWeaponId]) return { ok: false, msg: 'Binh khí không hợp lệ' };
  const cfg = normalizeDualSkillConfig(p);
  const other = slotNum === 2 ? cfg.weapons.slot1 : cfg.weapons.slot2;
  if (newWeaponId === other) {
    return { ok: false, msg: 'Không thể trang bị trùng cùng 1 binh khí ở cả 2 ô!' };
  }
  if(![1,2].includes(slotNum))return {ok:false,msg:'\u00d4 kh\u00f4ng h\u1ee3p l\u1ec7'};
  const slot=slotNum===2?'weapon2':'weapon';
  if(cfg.weapons[slotNum===2?'slot2':'slot1']===newWeaponId)return {ok:true};
  const dual=[...p.dualWeapons];dual[slotNum-1]=newWeaponId;
  const sim={...p,dualWeapons:dual};if(p._elementRules)sim._elementRules=p._elementRules;if(p._studioSandbox)sim._studioSandbox=true;
  const idx=p.bag?.findIndex(i=>['weapon','weapon2'].includes(i.slot)&&i.weaponType===newWeaponId&&gearEligible(sim,i))??-1;
  if(idx<0)return {ok:false,msg:'C\u1ea7n binh kh\u00ed h\u1ee3p l\u1ec7 trong t\u00fai'};
  const item=p.bag.splice(idx,1)[0],old=p.equipment[slot];
  if(old)p.bag.push(old);
  p.equipment[slot]=Object.assign(item,{slot,slotName:SLOT_NAMES[slot],enhance:0,enhanceLuck:0});
  if (slotNum === 2) {
    cfg.weapons.slot2 = newWeaponId;
    cfg.skills.group2 = defaultGroup5(newWeaponId,p);
  } else {
    cfg.weapons.slot1 = newWeaponId;
    cfg.skills.group1 = defaultGroup5(newWeaponId,p);
  }
  p.dualWeapons = [cfg.weapons.slot1, cfg.weapons.slot2];
  p.weaponId = cfg.activeSlot === 2 ? cfg.weapons.slot2 : cfg.weapons.slot1;
  return { ok: true, msg: `Đã trang bị ${WEAPONS[newWeaponId].name} vào Vũ khí ${slotNum}` };
}

export function assignDualSkill(p, groupIdx, skillId, slotInGroup) {
  const cfg = normalizeDualSkillConfig(p);
  const isG2 = groupIdx === 2;
  const wid = isG2 ? cfg.weapons.slot2 : cfg.weapons.slot1;
  if (!Number.isInteger(slotInGroup) || slotInGroup < 0 || slotInGroup >= 5) return false;
  const sk = studySkill(p,wid,skillId);
  if (!isActiveSkill(sk) || !skillUnlocked(p, sk, wid)) return false;
  const arr = isG2 ? cfg.skills.group2 : cfg.skills.group1;
  const old = arr.indexOf(skillId);
  const displaced = arr[slotInGroup];
  if (old === slotInGroup) return true;
  if (old >= 0) arr[old] = displaced || null;
  arr[slotInGroup] = skillId;
  return true;
}

export function removeDualSkill(p, groupIdx, slotInGroup) {
  const cfg = normalizeDualSkillConfig(p);
  if (!Number.isInteger(slotInGroup) || slotInGroup < 0 || slotInGroup >= 5) return false;
  const arr = groupIdx === 2 ? cfg.skills.group2 : cfg.skills.group1;
  arr[slotInGroup] = null;
  return true;
}

export function restoreDualSkillDefaults(p) {
  const cfg = normalizeDualSkillConfig(p);
  cfg.skills.group1 = defaultGroup5(cfg.weapons.slot1,p);
  cfg.skills.group2 = defaultGroup5(cfg.weapons.slot2,p);
  return cfg;
}

export function dualLoadoutMarkup(p, icon, filterMode = 'all', weaponArt = null) {
  const cfg = normalizeDualSkillConfig(p);
  const w1 = byWeapon(cfg.weapons.slot1);
  const w2 = byWeapon(cfg.weapons.slot2);
  const t1 = schoolShort(w1);
  const t2 = schoolShort(w2);

  const renderGroupRow = (groupNum, w, arr, cls, keys) => `
    <div class="dual-group-wrap ${cls}">
      <div class="dual-group-title">Vũ khí ${groupNum} · ${w.name} <span>(Phím ${keys[0]}–${keys[4]})</span></div>
      <div class="dual-group-grid">
        ${arr.map((skId, i) => {
          const sk = skId ? studySkill(p,w.id,skId) : null;
          const locked = sk && !skillUnlocked(p, sk, w.id);
          return `<div class="dual-sk-cell">
            <button type="button" class="dual-sk-slot ${sk ? '' : 'empty'} ${locked ? 'is-locked' : ''}" data-dslot-g="${groupNum}" data-dslot-i="${i}" ${sk && !locked ? 'draggable="true"' : ''} title="${sk ? sk.name : 'Ô trống'}">
              <span class="dual-sk-key">${keys[i]}</span>
              ${sk ? `<img src="${icon(sk, w.id)}" alt="" /><b>${sk.name}</b>` : `<span class="loadout-plus">+</span><b>Trống</b>`}
            </button>
            ${sk ? `<button type="button" class="dual-sk-x" data-drem-g="${groupNum}" data-drem-i="${i}" aria-label="Gỡ ô ${keys[i]}">×</button>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;

  const learnedPool = [];
  const pushLearned = (w, groupNum, arr, keys) => {
    for (const sk of studySkills(p,w.id).filter(isActiveSkill)) {
      if (filterMode === 'w1' && groupNum !== 1) continue;
      if (filterMode === 'w2' && groupNum !== 2) continue;
      const unlocked = skillUnlocked(p, sk, w.id);
      const idx = arr.indexOf(sk.id);
      learnedPool.push({ w, groupNum, sk, unlocked, keyLabel: idx >= 0 ? `Ô ${keys[idx]}` : 'Chưa gán' });
    }
  };
  pushLearned(w1, 1, cfg.skills.group1, ['1','2','3','4','5']);
  pushLearned(w2, 2, cfg.skills.group2, ['6','7','8','9','0']);

  return `
  <section class="dual-hall" id="dual-hall-root">
    <div class="dual-panel">
      <div class="dual-panel-head">
        <h3>Bộ Song Binh Khí</h3>
        <button type="button" class="dual-gold-btn" id="dual-save-btn">Lưu Bộ</button>
      </div>
      <div class="dual-pair-row">
        <div class="dual-wep-card ${cfg.activeSlot===1?'is-primary':'is-secondary'}" id="dual-card-1">
          <div class="dual-card-top">
            <span class="dual-card-cap">Binh khí I</span>
            <span class="dual-card-pill ${cfg.activeSlot===1?'is-on':''}">${cfg.activeSlot===1?'Đang cầm':'Dự trữ'}</span>
          </div>
          <div class="dual-card-body">
            <span class="dual-card-icon">${weaponArt ? `<img src="${weaponArt(w1.id)}" alt="" />` : ''}</span>
            <div class="dual-card-text"><strong>${w1.name}</strong><em class="dual-elem-tag is-g1">${t1} · ${(()=>{const r=rulesFor(p),n=ELEMENTS[weaponElement(w1.id,r)]?.name;return r.enabled&&n&&n!==w1.elem?`${w1.elem} (${n})`:w1.elem;})()}</em></div>
          </div>
        </div>
        <button type="button" class="dual-swap-orb" id="dual-swap-btn" title="Hoán đổi vị trí hai binh khí">⇄</button>
        <div class="dual-wep-card ${cfg.activeSlot===2?'is-primary':'is-secondary'}" id="dual-card-2">
          <div class="dual-card-top">
            <span class="dual-card-cap">Binh khí II</span>
            <span class="dual-card-pill ${cfg.activeSlot===2?'is-on':''}">${cfg.activeSlot===2?'Đang cầm':'Dự trữ'}</span>
          </div>
          <div class="dual-card-body">
            <span class="dual-card-icon">${weaponArt ? `<img src="${weaponArt(w2.id)}" alt="" />` : ''}</span>
            <div class="dual-card-text"><strong>${w2.name}</strong><em class="dual-elem-tag is-g2">${t2} · ${(()=>{const r=rulesFor(p),n=ELEMENTS[weaponElement(w2.id,r)]?.name;return r.enabled&&n&&n!==w2.elem?`${w2.elem} (${n})`:w2.elem;})()}</em></div>
          </div>
        </div>
      </div>
      <p class="dual-pair-note">${(()=>{const r=rulesFor(p),e1=weaponElement(w1.id,r),e2=weaponElement(w2.id,r),pair=r.enabled&&(GENERATES[e1]===e2?PAIRS[`${e1}-${e2}`]:GENERATES[e2]===e1?PAIRS[`${e2}-${e1}`]:null);return pair?`Cộng hưởng Song Binh: <b style="color:#f5d58c">${pair.name}</b> · 10 ô kỹ năng chia đều 5–5`:'Trang bị cùng lúc 2 binh khí · 10 ô kỹ năng chia đều 5–5';})()}</p>
    </div>

    <div class="dual-panel">
      <div class="dual-panel-head">
        <div><h3>Gán kỹ năng</h3><small>Phím 1–0 · Chia theo 2 vũ khí</small></div>
        <button type="button" class="dual-gold-btn" id="dual-restore-btn">Khôi phục</button>
      </div>
      ${renderGroupRow(1, w1, cfg.skills.group1, 'is-g1', ['1','2','3','4','5'])}
      ${renderGroupRow(2, w2, cfg.skills.group2, 'is-g2', ['6','7','8','9','0'])}
    </div>

    <div class="dual-panel">
      <div class="dual-panel-head">
        <h3>Chiêu thức đã học</h3>
        <div class="dual-filter-tabs">
          <button type="button" class="${filterMode === 'all' ? 'active' : ''}" data-dfilter="all">Tất cả</button>
          <button type="button" class="${filterMode === 'w1' ? 'active' : ''}" data-dfilter="w1">${t1}</button>
          <button type="button" class="${filterMode === 'w2' ? 'active' : ''}" data-dfilter="w2">${t2}</button>
        </div>
      </div>
      <div class="dual-learned-grid">
        ${learnedPool.map((item) => {
          const ev = evolvedSkill(p, item.sk, item.w.id);
          const dInfo = describeSkillDetail(ev, item.w.id, p);
          return `
          <button type="button" class="dual-learned-card ${item.groupNum === 2 ? 'is-g2' : 'is-g1'} ${item.unlocked ? '' : 'is-locked'}" data-dskill-g="${item.groupNum}" data-dskill-id="${item.sk.id}" ${item.unlocked ? 'draggable="true"' : 'disabled'}>
            <img src="${icon(item.sk, item.w.id)}" alt="" />
            <div>
              <b>${item.sk.name}</b>
              <small>${item.unlocked ? `${dInfo.shortDmg} · ${dInfo.shortTarget} · ${item.keyLabel}` : skillRequirement(item.sk,p,item.w.id)}</small>
            </div>
          </button>`;
        }).join('')}
      </div>
      <div class="dual-skill-detail" id="dual-skill-detail">Chạm vào một chiêu thức ở trên để xem sát thương, mục tiêu và mô tả chi tiết.</div>
      <div class="dual-hall-status" role="status">Chọn chiêu đã học rồi chạm ô tương ứng (hoặc kéo thả).</div>
    </div>
  </section>`;
}

export function bindDualLoadout(root, p, { icon, weaponArt, save, onChange, onAlert }) {
  let filterMode = root._dualFilterMode || 'all';
  let selected = null;
  const rerender = (msg) => {
    const host = root.querySelector('#dual-hall-root');
    if (!host) return;
    root._dualFilterMode = filterMode;
    host.outerHTML = dualLoadoutMarkup(p, icon, filterMode, weaponArt);
    bindDualLoadout(root, p, { icon, weaponArt, save, onChange, onAlert });
    const stEl = root.querySelector('.dual-hall-status');
    if (stEl && msg) stEl.textContent = msg;
    save?.(p);
    onChange?.();
  };
  const host = root.querySelector('#dual-hall-root');
  if (!host) return;
  const setStatus = (msg) => {
    const stEl = host.querySelector('.dual-hall-status');
    if (stEl) stEl.textContent = msg;
  };
  const pick = (g, id) => {
    selected = { g, id };
    host.querySelectorAll('[data-dskill-id]').forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.dskillId === id && Number(b.dataset.dskillG) === g);
    });
    const wid = g === 2 ? p.dualSkillConfig.weapons.slot2 : p.dualSkillConfig.weapons.slot1;
    const rawSk = studySkill(p,wid,id);
    const nm = rawSk?.name || 'chiêu';
    const detEl = host.querySelector('#dual-skill-detail');
    if (detEl && rawSk) {
      const info = describeSkillDetail(evolvedSkill(p, rawSk, wid), wid, p);
      detEl.innerHTML = `<b>${nm}</b> (${info.costLine})<div class="arsenal-skill-summary">${info.summary}</div><div class="arsenal-skill-specs"><div class="arsenal-skill-spec-row"><span>Sát thương:</span><b>${info.damageLine}</b></div><div class="arsenal-skill-spec-row"><span>Mục tiêu:</span><b>${info.targetLabel}</b></div><div class="arsenal-skill-spec-row"><span>Phạm vi:</span><b>${info.areaLabel}</b></div><div class="arsenal-skill-spec-row"><span>Hiệu ứng:</span><b>${info.effectLine}</b></div></div>`;
    }
    setStatus(`Đang chọn ${nm} · Chạm vào ô ${g === 2 ? '6–0' : '1–5'} để gán.`);
  };
  const assign = (srcG, skId, dstG, slotIdx) => {
    if (srcG !== dstG) {
      setStatus(`Chỉ gán chiêu của Vũ khí ${srcG} vào hàng phím ${srcG === 2 ? '6–0' : '1–5'}!`);
      return;
    }
    if (assignDualSkill(p, dstG, skId, slotIdx)) {
      rerender(`Đã gán vào ô ${dstG === 2 ? ['6','7','8','9','0'][slotIdx] : ['1','2','3','4','5'][slotIdx]}.`);
    } else {
      setStatus('Chiêu chưa học hoặc không hợp lệ.');
    }
  };

  host.querySelector('#dual-swap-btn')?.addEventListener('click', () => {
    swapDualWeaponsConfig(p);
    rerender('Đã hoán đổi vai trò Chính ↔ Phụ!');
  });
  host.querySelector('#dual-save-btn')?.addEventListener('click', () => {
    save?.(p);
    onAlert?.('Đã lưu Bộ Song Binh Khí & 10 ô kỹ năng!');
    setStatus('Đã lưu Bộ Song Binh Khí thành công.');
  });
  host.querySelector('#dual-restore-btn')?.addEventListener('click', () => {
    restoreDualSkillDefaults(p);
    rerender('Đã khôi phục bố cục mặc định 5–5.');
  });
  host.querySelectorAll('[data-dfilter]').forEach((b) => {
    b.addEventListener('click', () => {
      filterMode = b.dataset.dfilter;
      rerender();
    });
  });
  host.querySelectorAll('[data-dskill-id]').forEach((b) => {
    const g = Number(b.dataset.dskillG), id = b.dataset.dskillId;
    b.addEventListener('click', () => pick(g, id));
    b.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('application/json', JSON.stringify({ g, id }));
      pick(g, id);
    });
  });
  host.querySelectorAll('[data-dslot-i]').forEach((b) => {
    const g = Number(b.dataset.dslotG), i = Number(b.dataset.dslotI);
    b.addEventListener('click', () => {
      if (selected) assign(selected.g, selected.id, g, i);
      else setStatus('Hãy chọn một chiêu đã học bên dưới trước.');
    });
    b.addEventListener('dragstart', (e) => {
      const arr = g === 2 ? p.dualSkillConfig.skills.group2 : p.dualSkillConfig.skills.group1;
      if (!arr[i]) { e.preventDefault(); return; }
      e.dataTransfer.setData('application/json', JSON.stringify({ g, id: arr[i] }));
      pick(g, arr[i]);
    });
    b.addEventListener('dragover', (e) => { e.preventDefault(); b.classList.add('drop-target'); });
    b.addEventListener('dragleave', () => b.classList.remove('drop-target'));
    b.addEventListener('drop', (e) => {
      e.preventDefault(); b.classList.remove('drop-target');
      try {
        const data = JSON.parse(e.dataTransfer.getData('application/json'));
        assign(Number(data.g), data.id, g, i);
      } catch { /* ignore invalid drop */ }
    });
  });
  host.querySelectorAll('[data-drem-i]').forEach((b) => {
    b.addEventListener('click', () => {
      removeDualSkill(p, Number(b.dataset.dremG), Number(b.dataset.dremI));
      rerender('Đã gỡ kỹ năng khỏi ô.');
    });
  });
}
