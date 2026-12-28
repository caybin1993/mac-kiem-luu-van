import {rootType} from './elementSystem.js';
import {equipmentRules,SET_SLOTS,STANDARD_ELEMENT_SETS} from './equipmentSystem.js';
// Gameplay Depth Systems:
// 1. Song Binh Switch-Combo & Hợp Kích (Dual Synergy Skill)
// 2. Gear Set Bonuses (Hiệu ứng Bộ Trang Bị)
// 3. Full-screen Enhancement Milestone VFX (+10/+20/+30/+40/+50)
// 4. Sect Disciple Companions (Đệ tử Pháp Trận đi theo đánh quái)
// 5. Active Flight Sword & Wing Skills

import { RARITIES, WEAPONS } from './data.js';
import { sound } from './audio.js';

export const DUAL_COMBO_WINDOW = 3.5;
export const DUAL_SYNERGY_CD = 12.0;
export const MOUNT_SKILL_CD = 14.0;
export const WING_SKILL_CD = 18.0;

// ===== 1. Gear Set Bonuses =====
export const GEAR_SET_TIERS = [
  ...[8,7,6,5].map(r=>({rarityIdx:r,name:RARITIES[r].name,color:'#f4c77e',bonus2:{atkPct:.06+(r-4)*.005},bonus4:{hpPct:.12+(r-4)*.01,critAdd:4},bonus6:{atkPct:.10+(r-4)*.005,skillDmgAdd:.18+(r-4)*.01}})),
  { rarityIdx: 4, name: 'Địa Giai Thần Bộ', color: '#fbbf24', bonus2: { atkPct: 0.06 }, bonus4: { hpPct: 0.12, critAdd: 4 }, bonus6: { atkPct: 0.10, skillDmgAdd: 0.18 } },
  { rarityIdx: 3, name: 'Huyền Giai Tiên Bộ', color: '#c084fc', bonus2: { atkPct: 0.04 }, bonus4: { hpPct: 0.08, critAdd: 2.5 }, bonus6: { atkPct: 0.07, skillDmgAdd: 0.12 } },
  { rarityIdx: 2, name: 'Hiếm · Linh Văn Bộ', color: '#38bdf8', bonus2: { atkPct: 0.025 }, bonus4: { hpPct: 0.05 }, bonus6: { atkPct: 0.05, critAdd: 2 } }
];

export function computeGearSetBonuses(profile) {
  const eq = profile?.equipment || {};
  const rules=equipmentRules(profile),activeSets=rules?.sets||STANDARD_ELEMENT_SETS,setCounts={};
  const counts = Array(9).fill(0);
  let highCount = 0;
  for (const [slot,item] of Object.entries(eq)) {
    if (!item) continue;
    if(activeSets&&item.setId&&Object.hasOwn(activeSets,item.setId)&&SET_SLOTS.includes(slot)){setCounts[item.setId]=(setCounts[item.setId]||0)+1;continue;}
    const r = Number(item.rarityIdx);
    if (Number.isInteger(r) && r >= 0 && r <= 8) {
      counts[r] += 1;
      if (r >= 2) highCount += 1;
    }
  }
  const active = [];
  let atkPct = 0, hpPct = 0, defPct = 0, critAdd = 0, skillDmgAdd = 0;

  for (const set of GEAR_SET_TIERS) {
    const c = counts[set.rarityIdx] || 0;
    if (c < 2) continue;
    const pieces = c >= 6 ? 6 : c >= 4 ? 4 : 2;
    const apply = (b) => {
      if (!b) return;
      atkPct += b.atkPct || 0;
      hpPct += b.hpPct || 0;
      defPct += b.defPct || 0;
      critAdd += b.critAdd || 0;
      skillDmgAdd += b.skillDmgAdd || 0;
    };
    if (c >= 2) apply(set.bonus2);
    if (c >= 4) apply(set.bonus4);
    if (c >= 6) apply(set.bonus6);
    active.push({
      name: set.name,
      color: set.color,
      count: c,
      tier: pieces,
      desc: `${pieces}/6 · Công +${Math.round(atkPct * 100)}%` + (hpPct ? `, HP +${Math.round(hpPct * 100)}%` : '') + (critAdd ? `, Bạo +${critAdd}%` : '')
    });
  }

  // Synergy for wearing 4+ pieces of Rare+ mixed gear
  if (highCount >= 4 && active.length === 0) {
    defPct += 0.08;
    hpPct += 0.05;
    active.push({ name: 'Hộ Thân Linh Bộ', color: '#7ef0be', count: highCount, tier: 4, desc: `${highCount}/${Object.keys(eq).length} · Thủ +8%, HP +5%` });
  }

  if(activeSets)for(const [id,count] of Object.entries(setCounts)){const set=activeSets[id],elem=set.element||id,affinity=elem==='di'?rootType(profile)==='variant':elem===profile.lingGen||rootType(profile)==='dual'&&elem===profile.lingGenSecondary,tier=count>=6?6:count>=4?4:count>=2?2:0;const total={atkPct:0,hpPct:0,defPct:0,critAdd:0,skillDmgAdd:0};for(const n of [2,4,6])if(count>=n)for(const [k,v] of Object.entries(set['bonus'+n]))total[k]+=v*(affinity?1.1:1);atkPct+=total.atkPct;hpPct+=total.hpPct;defPct+=total.defPct;critAdd+=total.critAdd;skillDmgAdd+=total.skillDmgAdd;const labels={atkPct:'Công',hpPct:'HP',defPct:'Thủ',critAdd:'Bạo',skillDmgAdd:'ST chiêu'};active.push({name:(set.elementLabel?`${set.elementLabel} · `:'')+set.name,color:set.color,count,tier,desc:count+'/6 · '+(affinity&&tier?'Hợp Linh Căn · ':'')+(tier?Object.entries(total).filter(([,v])=>v).map(([k,v])=>labels[k]+' +'+Math.round(v*(k==='critAdd'?1:100)*10)/10+'%').join(', '):'Cần thêm 1 món')});}
  return { atkPct, hpPct, defPct, critAdd, skillDmgAdd, active };
}

export function renderSetBonusMarkup(profile) {
  const sb = computeGearSetBonuses(profile);
  if (!sb.active.length) {
    return `<div class="set-bonus-strip is-empty">Hiệu ứng Bộ: Mặc 2/4/6 món cùng bộ Ngũ Hành hoặc phẩm cấp cũ để cộng hưởng.</div>`;
  }
  return `<div class="set-bonus-strip">${sb.active.map((s) => `<span class="set-bonus-chip" style="border-color:${s.color};color:${s.color}"><b>${s.name}</b> · ${s.desc}</span>`).join('')}</div>`;
}

// ===== 2. Full-Screen Milestone Enhancement VFX (+10/+20/+30/+40/+50) =====
export function playEnhanceMilestoneFx(level, slotName = 'Trang bị') {
  if (typeof document === 'undefined' || !level || level < 10 || level % 10 !== 0) return;
  const old = document.getElementById('enh-milestone-fx');
  if (old) old.remove();

  const colorMap = {
    10: '#67e8f9',
    20: '#c084fc',
    30: '#fbbf24',
    40: '#fb7185',
    50: '#fde047'
  };
  const titleMap = {
    10: 'LINH PHONG SƠ THÀNH',
    20: 'HUYỀN QUANG XUẤT THẾ',
    30: 'ĐỊA SÁT THẦN BINH',
    40: 'THIÊN ĐẠO CHÍ TÔN',
    50: 'VÔ THƯỢNG THẦN KHÍ'
  };
  const col = colorMap[level] || '#fbbf24';
  const wrap = document.createElement('div');
  wrap.id = 'enh-milestone-fx';
  wrap.className = `enh-milestone-fx tier-${level}`;
  wrap.style.setProperty('--m-col', col);

  const sparks = Array.from({ length: level >= 30 ? 22 : 14 }, (_, i) => {
    const ang = (i / (level >= 30 ? 22 : 14)) * 360;
    const dist = 90 + (i % 4) * 35;
    return `<i class="m-spark" style="--ang:${ang}deg;--dist:${dist}px"></i>`;
  }).join('');

  wrap.innerHTML = `
    <div class="m-flash"></div>
    <div class="m-sparks">${sparks}</div>
    <div class="m-banner">
      <div class="m-hammer">⚒</div>
      <b>+${level} · ${titleMap[level] || 'ĐỘT PHÁ MỐC LỚN'}</b>
      <span>${slotName} thăng hoa lực chiến!</span>
    </div>
  `;
  document.body.appendChild(wrap);
  sound.playBreakthrough?.();
  setTimeout(() => { if (wrap.parentNode) wrap.remove(); }, 2200);
}

// ===== 3. Song Binh Switch-Combo & Hợp Kích =====
export function triggerDualSwitchCombo(world) {
  if (!world || (world._dualComboCd || 0) > 0) return false;
  world._dualComboTimer = DUAL_COMBO_WINDOW;
  world._dualComboCd = 4.0;
  world.effects.push({
    type: 'arrayRing',
    x: world.player.x,
    y: world.player.y,
    radius: 56,
    color: '#ffe07d',
    life: 0.55,
    maxLife: 0.55
  });
  world.spawnText?.(world.player.x, world.player.y - 44, 'Song Binh Cộng Minh +18%', '#ffe07d', true);
  return true;
}

export function castDualSynergySkill(world, st) {
  if (!world || world.zone?.safe && !world.zone?.arena) {
    world?.onAlert?.('Không thể dùng Hợp Kích trong khu an toàn.');
    return false;
  }
  if ((world._dualSynergyCd || 0) > 0) return false;
  const dual = world.profile?.dualWeapons || [world.profile?.weaponId, 'blade'];
  const w1 = WEAPONS[dual[0]];
  const w2 = WEAPONS[dual[1]];
  const c1 = w1?.color || '#7df5e8';
  const c2 = w2?.color || '#ff9f68';
  world._dualSynergyCd = DUAL_SYNERGY_CD;

  world.effects.push({ type: 'arrayRing', x: world.player.x, y: world.player.y, radius: 135, color: c1, life: 0.75, maxLife: 0.75, bagua: true });
  world.effects.push({ type: 'arrayRing', x: world.player.x, y: world.player.y, radius: 95, color: c2, life: 0.65, maxLife: 0.65 });
  world.shake = Math.max(world.shake || 0, 8);
  sound.playBreakthrough?.();

  let hits = 0;
  const dmgBase = Math.round(st.atk * 2.8 * (st.skillDmgMult || 1));
  for (const e of world.enemies) {
    if (e.dead) continue;
    const d = Math.hypot(e.x - world.player.x, e.y - world.player.y);
    if (d <= 185) {
      if (typeof world.damageEnemy === 'function') world.damageEnemy(e, dmgBase, st, true);
      else { e.hp = Math.max(0, e.hp - dmgBase); e.hitFlash = 0.25; }
      world.spawnText?.(e.x, e.y - 26, `Hợp Kích`, '#ffe082', true);
      hits++;
    }
  }
  world.spawnText?.(world.player.x, world.player.y - 48, hits ? `SONG BINH HỢP KÍCH ×${hits}!` : 'SONG BINH HỢP KÍCH!', '#ffefaa', true);
  return true;
}

// ===== 4. Active Flight Sword & Wing Skills =====
export function castMountActiveSkill(world, st) {
  if (!world?.profile?.mounts?.equipped) {
    world?.onAlert?.('Hãy trang bị Phi Kiếm trước khi dùng chiêu.');
    return false;
  }
  if ((world._mountSkillCd || 0) > 0) return false;
  world._mountSkillCd = MOUNT_SKILL_CD;
  world.effects.push({ type: 'arrayRing', x: world.player.x, y: world.player.y, radius: 145, color: '#6ee7ff', life: 0.65, maxLife: 0.65 });
  world.shake = Math.max(world.shake || 0, 5);
  sound.playWeaponAttack?.(world.profile.weaponId, 1.2);
  const dmg = Math.round(st.atk * 2.2 * (st.skillDmgMult || 1));
  for (const e of world.enemies) {
    if (e.dead) continue;
    if (Math.hypot(e.x - world.player.x, e.y - world.player.y) <= 170) {
      if (typeof world.damageEnemy === 'function') world.damageEnemy(e, dmg, st, true);
      else { e.hp = Math.max(0, e.hp - dmg); e.hitFlash = 0.2; }
      world.spawnText?.(e.x, e.y - 22, `Vạn Kiếm`, '#88f2ff', true);
    }
  }
  world.spawnText?.(world.player.x, world.player.y - 42, 'Vạn Kiếm Trảm!', '#88f2ff', true);
  return true;
}

export function castWingActiveSkill(world, st) {
  if (!world?.profile?.wings?.equipped) {
    world?.onAlert?.('Hãy trang bị Vũ Dực trước khi dùng chiêu.');
    return false;
  }
  if ((world._wingSkillCd || 0) > 0) return false;
  world._wingSkillCd = WING_SKILL_CD;
  world._wingBuffTimer = 5.0;
  world.player.invuln = Math.max(world.player.invuln || 0, 1.1);
  const heal = Math.round(st.maxHp * 0.12);
  world.player.hp = Math.min(st.maxHp, world.player.hp + heal);
  world.effects.push({ type: 'arrayRing', x: world.player.x, y: world.player.y, radius: 85, color: '#f0abfc', life: 0.65, maxLife: 0.65 });
  sound.playPotion?.();
  world.spawnText?.(world.player.x, world.player.y - 44, `Lưu Quang Dực! +${heal} HP`, '#f5b8ff', true);
  return true;
}

// ===== 5. Sect Disciple Companions on Map =====
const SECT_COLORS = {
  thanh_van: '#67e8f9',
  kiem_tong: '#fbbf24',
  huyet_sat: '#fb7185',
  dan_cac: '#6ee7b7',
  tinh_nguyet: '#c4b5fd',
  van_phap: '#93c5fd'
};

export function tickSectCompanions(world, st, dt) {
  const sectId = world.profile?.sect?.id || world.profile?.sect?.sectId;
  if (!sectId) {
    world._companions = [];
    return;
  }
  const formationLv = world.profile.sect.formationId ? 2 : 1;
  const count = Math.min(2, formationLv);
  if (!Array.isArray(world._companions) || world._companions.length !== count) {
    world._companions = Array.from({ length: count }, (_, i) => ({
      x: world.player.x - 38 * (i + 1),
      y: world.player.y + (i === 0 ? -18 : 22),
      cd: 1.0 + i * 0.6,
      color: SECT_COLORS[sectId] || '#7ef0be',
      label: i === 0 ? 'Đệ Tử Hộ Pháp' : 'Đồng Môn Trợ Trận'
    }));
  }
  world._companions.forEach((c, i) => {
    const offAngle = world.time * 1.15 + i * Math.PI;
    const tx = world.player.x + Math.cos(offAngle) * 44;
    const ty = world.player.y + Math.sin(offAngle) * 28 - 10;
    c.x += (tx - c.x) * Math.min(1, dt * 5.2);
    c.y += (ty - c.y) * Math.min(1, dt * 5.2);
    c.cd = Math.max(0, c.cd - dt);
    if (world.zone?.safe && !world.zone?.arena) return;
    if (c.cd <= 0) {
      let target = null, bd = 210;
      for (const e of world.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - c.x, e.y - c.y);
        if (d < bd) { bd = d; target = e; }
      }
      if (target) {
        c.cd = 1.9;
        const dmg = Math.max(6, Math.round(st.atk * 0.25));
        if (typeof world.damageEnemy === 'function') world.damageEnemy(target, dmg, st, false);
        else { target.hp = Math.max(0, target.hp - dmg); target.hitFlash = 0.12; }
        world.effects.push({
          type: 'proj',
          x: c.x, y: c.y,
          tx: target.x, ty: target.y,
          vx: (target.x - c.x) * 4, vy: (target.y - c.y) * 4,
          color: c.color, life: 0.22, maxLife: 0.22
        });
      }
    }
  });
}

export function drawSectCompanions(ctx, world) {
  const list = world._companions;
  if (!Array.isArray(list) || !list.length) return;
  list.forEach((c, i) => {
    const hover = Math.sin(world.time * 4 + i * 2) * 3;
    const x = Math.round(c.x);
    const y = Math.round(c.y + hover);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(x, Math.round(c.y) + 14, 9, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing spirit disciple orb & miniature silhouette
    ctx.fillStyle = c.color;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.arc(x, y - 4, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0f1f2b';
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y - 15);
    ctx.lineTo(x + 8, y + 6);
    ctx.lineTo(x - 8, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(x, y - 13, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}
