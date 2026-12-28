// Server-authoritative welfare, mail, giftcode, checkin, daily, offline XP & leaderboard validation.
// Pure functions so both Cloud Functions (index.js) and `node --test` exercise identical logic.

export class WelfareError extends Error {
  constructor(message) {
    super(message);
    this.name = 'WelfareError';
  }
}

const check = (cond, msg) => {
  if (!cond) throw new WelfareError(msg);
};

export const DAILY_TASKS_SERVER = [
  { id: 'd_kill', name: 'Diệt Yêu Trừ Ma', stat: 'kills', goal: 20, rewardJade: 17, rewardXp: 320, rewardIron: 2 },
  { id: 'd_skill', name: 'Luyện Tập Chiêu Thức', stat: 'skills', goal: 10, rewardJade: 13, rewardXp: 240, rewardSand: 2 },
  { id: 'd_dash', name: 'Đạp Vân Thân Pháp', stat: 'dashes', goal: 3, rewardJade: 10, rewardXp: 180, rewardIron: 1 },
  { id: 'd_herb', name: 'Hái Thuốc Luyện Đan', stat: 'herbs', goal: 2, rewardJade: 11, rewardXp: 200, rewardSand: 2 },
  { id: 'd_tower', name: 'Thí Luyện Trấn Ma Tháp', stat: 'tower', goal: 1, rewardJade: 23, rewardXp: 500, rewardIron: 3 }
];

export const CHECKIN_REWARDS_SERVER = [
  { day: 1, label: 'Huyền Thiết x2 + 11 Ngọc', iron: 2, sand: 0, jade: 11 },
  { day: 2, label: 'Minh Văn Sa x2 + 13 Ngọc', iron: 0, sand: 2, jade: 13 },
  { day: 3, label: 'Huyền Thiết x3 + 17 Ngọc', iron: 3, sand: 0, jade: 17 },
  { day: 4, label: 'Minh Văn Sa x3 + 19 Ngọc', iron: 0, sand: 3, jade: 19 },
  { day: 5, label: 'Huyền Thiết x4 + 25 Ngọc', iron: 4, sand: 0, jade: 25 },
  { day: 6, label: 'Minh Văn Sa x4 + 30 Ngọc', iron: 0, sand: 4, jade: 30 },
  { day: 7, label: 'Đại Lễ Bao: 5 Thiết, 5 Sa, 46 Ngọc', iron: 5, sand: 5, jade: 46 }
];

// Vietnam time (UTC+7) day key YYYY-MM-DD computed strictly from server timestamp
export function vietnamDayServer(now = Date.now()) {
  return new Date(now + 7 * 3600000).toISOString().slice(0, 10);
}

function applyServerRewards(player, rewards = {}) {
  player.items ??= {};
  const got = [];
  const jade = Math.max(0, Math.floor(Number(rewards.jade) || 0));
  const nguyenBao = Math.max(0, Math.floor((Number(rewards.nguyenBao) || 0) + (Number(rewards.nganBao) || 0)));
  const enhStone = Math.max(0, Math.floor(Number(rewards.enhStone) || 0));
  const pills = Math.max(0, Math.floor(Number(rewards.pills) || 0));
  const iron = Math.max(0, Math.floor(Number(rewards.iron) || 0));
  const sand = Math.max(0, Math.floor(Number(rewards.sand) || 0));
  const xp = Math.max(0, Math.floor(Number(rewards.xp) || 0));

  if (jade > 0) {
    player.jade = (Number(player.jade) || 0) + jade;
    got.push(`+${jade} Linh Ngọc`);
  }
  if (nguyenBao > 0) {
    player.nguyenBao = (Number(player.nguyenBao) || 0) + nguyenBao;
    got.push(`+${nguyenBao} Nguyên Bảo`);
  }
  if (enhStone > 0) {
    player.items.enhStone = (Number(player.items.enhStone) || 0) + enhStone;
    got.push(`+${enhStone} Cường Hóa Thạch`);
  }
  if (pills > 0) {
    player.items.cultivatePill = (Number(player.items.cultivatePill) || 0) + pills;
    got.push(`+${pills} Tụ Khí Đan`);
  }
  if (iron > 0) {
    player.items.iron = (Number(player.items.iron) || 0) + iron;
    got.push(`+${iron} Huyền Thiết`);
  }
  if (sand > 0) {
    player.items.sand = (Number(player.items.sand) || 0) + sand;
    got.push(`+${sand} Minh Văn Sa`);
  }
  if (xp > 0) {
    player.xp = (Number(player.xp) || 0) + xp;
    got.push(`+${xp} Tu Vi`);
  }
  return got;
}

export function applyClaimMail(player, uid, mailId, mail, now = Date.now()) {
  check(mail && mailId, 'Không tìm thấy thư.');
  check(mail.scope === 'all' || mail.toUid === uid, 'Thư không thuộc tài khoản này.');
  player.claimedMails ??= [];
  check(!player.claimedMails.includes(mailId), 'Thư này đã nhận quà rồi.');
  player.claimedMails.push(mailId);
  const got = applyServerRewards(player, mail.rewards || {});
  return {
    ok: true,
    msg: got.length ? `Đã nhận (Server): ${got.join(', ')}` : 'Đã đánh dấu đã đọc.',
    patch: {
      jade: player.jade || 0,
      nguyenBao: player.nguyenBao || 0,
      xp: player.xp || 0,
      items: player.items || {},
      claimedMails: player.claimedMails
    },
    audit: { type: 'claim_mail', uid, mailId, at: now }
  };
}

export function applyClaimAllMails(player, uid, mails = [], now = Date.now()) {
  player.claimedMails ??= [];
  let count = 0;
  const total = { jade: 0, nguyenBao: 0, enhStone: 0, pills: 0, iron: 0, sand: 0, xp: 0 };
  for (const m of mails) {
    if (!m || !m.id || player.claimedMails.includes(m.id)) continue;
    if (m.scope !== 'all' && m.toUid !== uid) continue;
    player.claimedMails.push(m.id);
    const r = m.rewards || {};
    total.jade += Number(r.jade) || 0;
    total.nguyenBao += (Number(r.nguyenBao) || 0) + (Number(r.nganBao) || 0);
    total.enhStone += Number(r.enhStone) || 0;
    total.pills += Number(r.pills) || 0;
    total.iron += Number(r.iron) || 0;
    total.sand += Number(r.sand) || 0;
    total.xp += Number(r.xp) || 0;
    count++;
  }
  check(count > 0, 'Không có thư mới để nhận.');
  const got = applyServerRewards(player, total);
  return {
    ok: true,
    msg: `Đã nhận ${count} thư (Server): ${got.join(', ')}`,
    patch: {
      jade: player.jade || 0,
      nguyenBao: player.nguyenBao || 0,
      xp: player.xp || 0,
      items: player.items || {},
      claimedMails: player.claimedMails
    },
    audit: { type: 'claim_all_mails', uid, count, at: now }
  };
}

export function applyRedeemGiftcode(player, uid, rawCode, giftcodeDoc, now = Date.now()) {
  const code = String(rawCode || '').trim().toUpperCase();
  check(code.length >= 3 && code.length <= 32, 'Mã Giftcode không hợp lệ.');
  check(giftcodeDoc, `Không tìm thấy mã ${code}.`);
  check(giftcodeDoc.active !== false, 'Mã Giftcode đã bị vô hiệu hóa.');
  if (giftcodeDoc.expiresAt) {
    check(now <= Number(giftcodeDoc.expiresAt), 'Mã Giftcode đã hết hạn.');
  }
  const usedCount = Number(giftcodeDoc.usedCount) || 0;
  if (giftcodeDoc.maxUses) {
    check(usedCount < Number(giftcodeDoc.maxUses), 'Mã Giftcode đã hết lượt nhập.');
  }
  player.redeemedCodes ??= [];
  check(!player.redeemedCodes.includes(code) && !giftcodeDoc.usedBy?.[uid], `Tài khoản đã sử dụng mã ${code} rồi.`);

  giftcodeDoc.usedCount = usedCount + 1;
  giftcodeDoc.usedBy ??= {};
  giftcodeDoc.usedBy[uid] = now;
  player.redeemedCodes.push(code);
  const got = applyServerRewards(player, giftcodeDoc.rewards || {});
  return {
    ok: true,
    msg: `Đổi mã ${code} thành công (Server)! ${got.join(', ')}`,
    patch: {
      jade: player.jade || 0,
      nguyenBao: player.nguyenBao || 0,
      xp: player.xp || 0,
      items: player.items || {},
      redeemedCodes: player.redeemedCodes
    },
    giftcodeUpdate: {
      usedCount: giftcodeDoc.usedCount,
      usedByUidAt: now
    },
    audit: { type: 'redeem_giftcode', uid, code, at: now }
  };
}

export function applyServerCheckin(player, uid, now = Date.now()) {
  const today = vietnamDayServer(now);
  player.checkin ??= { count: 0, streak: 0, lastDay: '', claimedDays: [] };
  check(player.checkin.lastDay !== today, 'Hôm nay đã điểm danh rồi!');
  const idx = (Number(player.checkin.count) || 0) % 7;
  const rew = CHECKIN_REWARDS_SERVER[idx];
  player.checkin.lastDay = today;
  player.checkin.count = (Number(player.checkin.count) || 0) + 1;
  player.checkin.streak = (Number(player.checkin.streak) || 0) + 1;
  player.checkin.claimedDays ??= [];
  if (!player.checkin.claimedDays.includes(today)) player.checkin.claimedDays.push(today);
  applyServerRewards(player, rew);
  return {
    ok: true,
    msg: `Điểm danh Ngày ${idx + 1} (Server): ${rew.label}`,
    patch: {
      jade: player.jade || 0,
      items: player.items || {},
      checkin: player.checkin
    },
    audit: { type: 'checkin', uid, day: today, index: idx + 1, at: now }
  };
}

export function applyServerDailyTask(player, uid, taskId, clientProgress = {}, now = Date.now()) {
  const task = DAILY_TASKS_SERVER.find((t) => t.id === taskId);
  check(task, 'Không tìm thấy nhiệm vụ.');
  const today = vietnamDayServer(now);
  player.dailies ??= { dayKey: today, progress: {}, claimed: [] };
  if (player.dailies.dayKey !== today) {
    player.dailies = { dayKey: today, progress: {}, claimed: [] };
  }
  player.dailies.claimed ??= [];
  player.dailies.progress ??= {};
  check(!player.dailies.claimed.includes(taskId), 'Đã nhận thưởng nhiệm vụ này hôm nay.');

  const serverProg = Number(player.dailies.progress[task.stat]) || 0;
  const reportedProg = Math.min(task.goal, Math.max(0, Math.floor(Number(clientProgress?.[task.stat]) || 0)));
  const effectiveProg = Math.max(serverProg, reportedProg);
  check(effectiveProg >= task.goal, 'Chưa hoàn thành mục tiêu.');

  player.dailies.progress[task.stat] = effectiveProg;
  player.dailies.claimed.push(taskId);
  player.questTotals ??= {};
  player.questTotals.dailyClaimed = (Number(player.questTotals.dailyClaimed) || 0) + 1;
  applyServerRewards(player, {
    jade: task.rewardJade,
    xp: task.rewardXp,
    iron: task.rewardIron || 0,
    sand: task.rewardSand || 0
  });
  return {
    ok: true,
    msg: `Nhận thưởng ${task.name} (Server)!`,
    patch: {
      jade: player.jade || 0,
      xp: player.xp || 0,
      items: player.items || {},
      dailies: player.dailies,
      questTotals: player.questTotals
    },
    audit: { type: 'daily_task', uid, taskId, day: today, at: now }
  };
}

export function applyServerOfflineXp(player, uid, now = Date.now()) {
  const prev = Number(player.lastServerSeenAt || player.lastSeenAt || now);
  const elapsedSec = Math.max(0, Math.floor((now - prev) / 1000));
  const pendingSec = Math.min(8 * 3600, Math.max(0, Number(player.offlinePendingSec) || 0) + elapsedSec);
  const xp = Math.floor((pendingSec / 3600) * 1440);
  check(xp >= 10, 'Thời gian bế quan chưa đủ (tối thiểu 1 phút).');
  player.xp = (Number(player.xp) || 0) + xp;
  player.offlinePendingSec = 0;
  player.lastSeenAt = now;
  player.lastServerSeenAt = now;
  return {
    ok: true,
    msg: `Thu hoạch Bế Quan (Server): +${xp} Tu Vi!`,
    patch: {
      xp: player.xp,
      offlinePendingSec: 0,
      lastSeenAt: now,
      lastServerSeenAt: now
    },
    audit: { type: 'offline_xp', uid, xp, elapsedSec, at: now }
  };
}

// Sanity ceiling for leaderboard CP by realm index to block obvious memory/save tampering
export function validateLeaderboardEntry(entry = {}, now = Date.now()) {
  const realmIdx = Math.max(0, Math.min(14, Math.floor(Number(entry.realmIdx) || 0)));
  const maxAllowedCp = Math.round(50000 * Math.pow(1.65, realmIdx));
  const rawCp = Math.max(0, Math.floor(Number(entry.cp) || 0));
  const clampedCp = Math.min(rawCp, maxAllowedCp);
  return {
    cp: clampedCp,
    realmIdx,
    flagged: rawCp > maxAllowedCp,
    serverVerifiedAt: now
  };
}
