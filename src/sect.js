// Tông Môn & Pháp Trận Đồng Đội (Original Xianxia Sect & Team Formation System)
// Backward-compatible with existing saves via normalizeSect(); no external dependencies.

export const SECT_SWITCH_COST = 120;
export const SECT_DONATE_COST = 30;
export const SECT_MAX_LEVEL = 10;

export const SECT_RANKS = [
  { level: 1, title: 'Ngoại Môn Đệ Tử' },
  { level: 2, title: 'Nội Môn Đệ Tử' },
  { level: 4, title: 'Chấp Sự Tông Môn' },
  { level: 6, title: 'Chân Truyền Đệ Tử' },
  { level: 8, title: 'Trưởng Lão Tông Môn' },
  { level: 10, title: 'Thái Thượng Trưởng Lão' }
];

export const SECTS = [
  {
    id: 'thanh_van',
    name: 'Thanh Vân Kiếm Tông',
    elem: 'Kim',
    color: '#7ef9ff',
    motto: 'Nhất kiếm phá vạn pháp, tâm tĩnh như sương.',
    bonusLabel: '+Công kích · +Bạo kích',
    bonus: { atkPct: 0.06, crit: 2.5 },
    members: [
      { name: 'Lục Hành Chu', role: 'Kiếm Tu', realm: 'Kết Đan' },
      { name: 'Tô Minh Nguyệt', role: 'Kiếm Tu', realm: 'Trúc Cơ' },
      { name: 'Bạch Hạc Tử', role: 'Trận Tu', realm: 'Nguyên Anh' },
      { name: 'Ninh Thanh Sương', role: 'Phù Tu', realm: 'Kết Đan' }
    ]
  },
  {
    id: 'bich_lac',
    name: 'Bích Lạc Đan Cốc',
    elem: 'Mộc',
    color: '#7effb0',
    motto: 'Cứu thế luyện thần đan, trường sinh hộ đồng môn.',
    bonusLabel: '+Sinh lực · +Hồi HP',
    bonus: { hpPct: 0.08, hpRegen: 18 },
    members: [
      { name: 'Dược Lan Nhi', role: 'Đan Tu', realm: 'Kết Đan' },
      { name: 'Liễu Tùng Vân', role: 'Mộc Tu', realm: 'Trúc Cơ' },
      { name: 'Cổ Diệp Thanh', role: 'Đan Tu', realm: 'Nguyên Anh' },
      { name: 'An Thảo Vy', role: 'Linh Thực', realm: 'Trúc Cơ' }
    ]
  },
  {
    id: 'huyen_hai',
    name: 'Huyền Hải Thủy Cung',
    elem: 'Thủy',
    color: '#6ecfff',
    motto: 'Nước chảy không tranh, tích thế thành hải triều.',
    bonusLabel: '-Hồi chiêu · +Linh lực',
    bonus: { cdRed: 0.05, mpPct: 0.1 },
    members: [
      { name: 'Thủy Dao Quang', role: 'Thủy Tu', realm: 'Kết Đan' },
      { name: 'Lam Hải Sinh', role: 'Phù Tu', realm: 'Trúc Cơ' },
      { name: 'Hàn Bích Châu', role: 'Trận Tu', realm: 'Nguyên Anh' },
      { name: 'Triều Phong Tử', role: 'Kiếm Tu', realm: 'Kết Đan' }
    ]
  },
  {
    id: 'xich_viem',
    name: 'Xích Viêm Thần Điện',
    elem: 'Hỏa',
    color: '#ff9b6c',
    motto: 'Chân hỏa thiêu tà ma, ý chí không bao giờ tắt.',
    bonusLabel: '+ST Kỹ năng · +Phá giáp',
    bonus: { skillDmg: 0.07, armorPen: 3.0 },
    members: [
      { name: 'Viêm Chấn Thiên', role: 'Hỏa Tu', realm: 'Nguyên Anh' },
      { name: 'Chu Lệ Hoa', role: 'Đan Tu', realm: 'Kết Đan' },
      { name: 'Xích Diệm Nhi', role: 'Thể Tu', realm: 'Trúc Cơ' },
      { name: 'Hỏa Lân Công', role: 'Trận Tu', realm: 'Kết Đan' }
    ]
  },
  {
    id: 'tu_loi',
    name: 'Tử Lôi Thần Sơn',
    elem: 'Lôi',
    color: '#c99eff',
    motto: 'Mượn thiên lôi rèn đạo, một niệm động cửu tiêu.',
    bonusLabel: '+ST Bạo · +Tốc chạy',
    bonus: { critDmg: 8.0, spd: 12 },
    members: [
      { name: 'Lôi Vũ Hiên', role: 'Lôi Tu', realm: 'Nguyên Anh' },
      { name: 'Tử Điện Cơ', role: 'Kiếm Tu', realm: 'Kết Đan' },
      { name: 'Sấm Minh Khôi', role: 'Thể Tu', realm: 'Trúc Cơ' },
      { name: 'Vân Lôi Sư', role: 'Phù Tu', realm: 'Kết Đan' }
    ]
  },
  {
    id: 'huyen_vu',
    name: 'Huyền Vũ Trấn Nhạc',
    elem: 'Thổ',
    color: '#e6c57a',
    motto: 'Vững như sơn nhạc, bất động trước vạn kiếp.',
    bonusLabel: '+Phòng thủ · -ST nhận',
    bonus: { defPct: 0.1, dmgRed: 0.05 },
    members: [
      { name: 'Thạch Trọng Sơn', role: 'Thuẫn Tu', realm: 'Nguyên Anh' },
      { name: 'Địa Mộc Hậu', role: 'Trận Tu', realm: 'Kết Đan' },
      { name: 'Trầm Nhạc Sinh', role: 'Thể Tu', realm: 'Trúc Cơ' },
      { name: 'Hoàng Sa Sư', role: 'Phù Tu', realm: 'Kết Đan' }
    ]
  }
];

export const TEAM_FORMATIONS = [
  {
    id: 'tu_tuong',
    name: 'Tứ Tượng Hộ Pháp',
    reqLevel: 1,
    slots: 3,
    desc: 'Đồng môn trấn giữ bốn phương, tăng Sinh lực & Phòng thủ.',
    bonus: { hpPct: 0.05, defPct: 0.06, dmgRed: 0.03 }
  },
  {
    id: 'that_tinh',
    name: 'Thất Tinh Kiếm Trận',
    reqLevel: 3,
    slots: 4,
    desc: 'Tụ kiếm quang bảy sao, tăng mạnh Công kích & ST Kỹ năng.',
    bonus: { atkPct: 0.06, skillDmg: 0.06, crit: 2.0 }
  },
  {
    id: 'bat_quai',
    name: 'Bát Quái Lưỡng Nghi',
    reqLevel: 6,
    slots: 4,
    desc: 'Luân chuyển âm dương, giảm Hồi chiêu & tăng Né tránh.',
    bonus: { cdRed: 0.06, dodge: 3.5, mpPct: 0.08 }
  },
  {
    id: 'cuu_thien',
    name: 'Cửu Thiên Hỗn Nguyên',
    reqLevel: 9,
    slots: 4,
    desc: 'Đại trận đỉnh phong tông môn, cường hóa toàn diện công thủ.',
    bonus: { atkPct: 0.08, hpPct: 0.08, skillDmg: 0.08, dmgRed: 0.05, critDmg: 10.0 }
  }
];

export function contributionForLevel(level) {
  return Math.round(60 + (level - 1) * 55 + Math.pow(level - 1, 1.6) * 28);
}

export function normalizeSect(raw) {
  const validIds = new Set(SECTS.map((s) => s.id));
  const validFormations = new Set(TEAM_FORMATIONS.map((f) => f.id));
  const id = raw && validIds.has(raw.id) ? raw.id : null;
  const level = Math.max(1, Math.min(SECT_MAX_LEVEL, Number(raw?.level) || 1));
  const contribution = Math.max(0, Number(raw?.contribution) || 0);
  const formationId = raw && validFormations.has(raw.formationId) ? raw.formationId : 'tu_tuong';
  return {
    id,
    level,
    contribution,
    formationId,
    joinedAt: raw?.joinedAt || null
  };
}

export function getSect(profile) {
  const sectState = normalizeSect(profile?.sect);
  return sectState.id ? SECTS.find((s) => s.id === sectState.id) || null : null;
}

export function getSectRank(level) {
  let title = SECT_RANKS[0].title;
  for (const r of SECT_RANKS) {
    if (level >= r.level) title = r.title;
  }
  return title;
}

export function joinSect(profile, sectId) {
  const sect = SECTS.find((s) => s.id === sectId);
  if (!sect) return { ok: false, msg: 'Tông môn không tồn tại' };
  profile.sect = normalizeSect(profile.sect);
  if (profile.sect.id === sectId) return { ok: false, msg: 'Bạn đã ở trong tông môn này' };
  const switching = Boolean(profile.sect.id);
  if (switching && profile.jade < SECT_SWITCH_COST) {
    return { ok: false, msg: `Cần ${SECT_SWITCH_COST} Linh Ngọc để chuyển tông môn` };
  }
  if (switching) profile.jade -= SECT_SWITCH_COST;
  profile.sect.id = sectId;
  profile.sect.joinedAt = Date.now();
  return {
    ok: true,
    msg: switching ? `Đã chuyển sang ${sect.name}!` : `Đã gia nhập ${sect.name}!`
  };
}

export function addSectContribution(profile, amount) {
  if (!profile?.sect?.id || amount <= 0) return { leveled: false };
  profile.sect = normalizeSect(profile.sect);
  if (profile.sect.level >= SECT_MAX_LEVEL) {
    profile.sect.contribution += amount;
    return { leveled: false };
  }
  profile.sect.contribution += amount;
  let leveled = false;
  while (profile.sect.level < SECT_MAX_LEVEL) {
    const need = contributionForLevel(profile.sect.level);
    if (profile.sect.contribution < need) break;
    profile.sect.contribution -= need;
    profile.sect.level += 1;
    leveled = true;
  }
  return { leveled, level: profile.sect.level };
}

export function donateSect(profile, jadeCost = SECT_DONATE_COST) {
  profile.sect = normalizeSect(profile.sect);
  if (!profile.sect.id) return { ok: false, msg: 'Hãy gia nhập một tông môn trước' };
  if (profile.jade < jadeCost) return { ok: false, msg: `Cần ${jadeCost} Linh Ngọc` };
  profile.jade -= jadeCost;
  const gain = Math.round(jadeCost * 1.5);
  const res = addSectContribution(profile, gain);
  return {
    ok: true,
    leveled: res.leveled,
    msg: res.leveled
      ? `Cống hiến +${gain} · Thăng cấp Tông Môn Lv.${profile.sect.level}!`
      : `Cống hiến +${gain} cho tông môn`
  };
}

export function equipFormation(profile, formationId) {
  profile.sect = normalizeSect(profile.sect);
  if (!profile.sect.id) return { ok: false, msg: 'Hãy gia nhập một tông môn trước' };
  const f = TEAM_FORMATIONS.find((x) => x.id === formationId);
  if (!f) return { ok: false, msg: 'Pháp trận không tồn tại' };
  if (profile.sect.level < f.reqLevel) {
    return { ok: false, msg: `Cần Tông Môn Lv.${f.reqLevel} để khai mở` };
  }
  profile.sect.formationId = f.id;
  return { ok: true, msg: `Đã kích hoạt ${f.name}` };
}

// Compute aggregated bonuses from sect passive aura + active team formation.
// Scaled cleanly with sect level (1.0x at Lv.1 -> 1.9x at Lv.10).
export function getSectStatBonus(profile) {
  const s = normalizeSect(profile?.sect);
  const out = {
    atkPct: 0, hpPct: 0, mpPct: 0, defPct: 0,
    crit: 0, critDmg: 0, armorPen: 0, skillDmg: 0,
    dmgRed: 0, dodge: 0, cdRed: 0, spd: 0, hpRegen: 0
  };
  if (!s.id) return out;
  const sect = SECTS.find((x) => x.id === s.id);
  const form = TEAM_FORMATIONS.find((x) => x.id === s.formationId) || TEAM_FORMATIONS[0];
  const lvScale = 1 + (s.level - 1) * 0.1;
  const activeMembers = s.level >= form.reqLevel ? form.slots : 0;
  const teamScale = activeMembers > 0 ? 0.75 + activeMembers * 0.12 : 0;

  const merge = (bonus, mult) => {
    if (!bonus || mult <= 0) return;
    for (const [k, v] of Object.entries(bonus)) {
      if (k in out) out[k] += v * mult;
    }
  };
  merge(sect?.bonus, lvScale);
  merge(form?.bonus, teamScale);
  return out;
}

export function sectMarkup(profile) {
  const s = normalizeSect(profile?.sect);
  const cur = s.id ? SECTS.find((x) => x.id === s.id) : null;
  const form = TEAM_FORMATIONS.find((x) => x.id === s.formationId) || TEAM_FORMATIONS[0];
  const need = s.level >= SECT_MAX_LEVEL ? 0 : contributionForLevel(s.level);
  const pct = need > 0 ? Math.min(100, Math.round((s.contribution / need) * 100)) : 100;

  const currentCard = cur
    ? `<div class="cult-card" style="border-color:${cur.color}66">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <b style="color:${cur.color};font-size:14px">${cur.name}</b>
            <small style="display:block;color:#a9c4d6">${cur.elem} · ${getSectRank(s.level)} · Lv.${s.level}/${SECT_MAX_LEVEL}</small>
          </div>
          <button class="ui-btn-sm gold" data-sect-donate="1">Cống hiến (${SECT_DONATE_COST} Ngọc)</button>
        </div>
        <p style="margin:6px 0;font-size:11px;color:#b8d1e0;font-style:italic">“${cur.motto}”</p>
        <div style="font-size:11px;color:#8ee7b8;margin-bottom:6px">Nội tại tông môn: ${cur.bonusLabel} (hệ số ×${(1 + (s.level - 1) * 0.1).toFixed(1)})</div>
        <div style="height:6px;background:#101b2c;border-radius:3px;overflow:hidden;border:1px solid #35506d">
          <div style="height:100%;width:${pct}%;background:${cur.color}"></div>
        </div>
        <small style="display:block;margin-top:3px;color:#9eb5c7">${s.level >= SECT_MAX_LEVEL ? 'Đã đạt cấp tối đa' : `Cống hiến: ${s.contribution}/${need}`}</small>
      </div>
      <div class="cult-card">
        <b style="font-size:13px;color:#ffe28a">Pháp Trận Đồng Đội</b>
        <div style="display:grid;gap:6px;margin-top:8px">
          ${TEAM_FORMATIONS.map((f) => {
            const unlocked = s.level >= f.reqLevel;
            const active = f.id === form.id && unlocked;
            return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;border:1px solid ${active ? '#f0c869' : '#2d445d'};border-radius:4px;background:${active ? 'rgba(240,200,105,0.1)' : 'rgba(13,22,36,0.6)'}">
              <div>
                <b style="font-size:12px;color:${active ? '#ffe79e' : unlocked ? '#dcecf5' : '#73889a'}">${f.name} (${f.slots} đồng môn)</b>
                <small style="display:block;color:#9ab2c4">${f.desc}${unlocked ? '' : ` · Mở ở Lv.${f.reqLevel}`}</small>
              </div>
              <button class="ui-btn-sm ${active ? '' : 'red'}" data-sect-form="${f.id}" ${!unlocked || active ? 'disabled' : ''}>${active ? 'Đang bật' : unlocked ? 'Kích hoạt' : `Lv.${f.reqLevel}`}</button>
            </div>`;
          }).join('')}
        </div>
      </div>
      <div class="cult-card">
        <b style="font-size:13px;color:#8fe9ff">Đồng Môn Hộ Trận (${Math.min(form.slots, cur.members.length)} người)</b>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px">
          ${cur.members.slice(0, form.slots).map((m) => `<div style="padding:6px 8px;border:1px solid #2b455f;border-radius:4px;background:#0e1a2b">
            <b style="font-size:12px;color:${cur.color}">${m.name}</b>
            <small style="display:block;color:#9eb5c7">${m.role} · ${m.realm}</small>
          </div>`).join('')}
        </div>
      </div>`
    : `<div class="cult-card"><b style="color:#ffe28a">Chưa gia nhập Tông Môn</b><small style="display:block;color:#9eb5c7;margin-top:4px">Chọn một tông môn bên dưới (miễn phí lần đầu) để mở nội tại & Pháp Trận Đồng Đội.</small></div>`;

  const sectList = `<div class="cult-card">
    <b style="font-size:13px;color:#dcecf5">${cur ? `Chuyển Tông Môn (phí ${SECT_SWITCH_COST} Linh Ngọc)` : 'Danh Sách Lục Đại Tông Môn'}</b>
    <div style="display:grid;gap:6px;margin-top:8px">
      ${SECTS.map((x) => {
        const isCur = cur && cur.id === x.id;
        return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;border:1px solid ${isCur ? x.color : '#2c445c'};border-radius:4px;background:#0f1b2c">
          <div>
            <b style="font-size:12px;color:${x.color}">${x.name} <small style="color:#9eb5c7">(${x.elem})</small></b>
            <small style="display:block;color:#a5bfd1">${x.bonusLabel}</small>
          </div>
          <button class="ui-btn-sm ${isCur ? '' : 'red'}" data-sect-join="${x.id}" ${isCur ? 'disabled' : ''}>${isCur ? 'Hiện tại' : cur ? 'Chuyển' : 'Gia nhập'}</button>
        </div>`;
      }).join('')}
    </div>
  </div>`;

  return `${currentCard}${sectList}`;
}
