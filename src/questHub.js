// Hệ thống Nhiệm Vụ Mở Rộng (lưu riêng trong profile.questHub, an toàn 100% với bản lưu cũ):
// 1) Chương Ma Giới (6 nhiệm vụ cốt truyện riêng cho Ma Môn Quan / Huyết Sa Hoang / U Minh Ma Uyên)
// 2) Điểm Năng Động Ngày (4 rương mốc 20 / 50 / 80 / 100 điểm)
// 3) Thử Thách Đạo Lộ (8 nhiệm vụ mốc dài hạn từ Tân Thủ → Cao Thủ)
import { saveProfile } from './state.js';
import { ZONES, REALMS } from './data.js';
import {ensureDailyProgress,vietnamDay} from './dailyProgress.js';
import { formatCompactNumber, formatNumber } from './progressionFeedback.js';

const todayKey = vietnamDay;
const firstRealm = name => REALMS.findIndex(r=>r.name.startsWith(name));

export const DEMON_CHAPTER_QUESTS = [
  {
    id: 'dm1',
    title: 'Đặt Chân Ma Môn Quan',
    desc: 'Tiến vào tiền đồn Ma Môn Quan qua Bắc Môn U Minh Ma Thành.',
    zoneId: 'ma_mon_quan',
    kind: 'visit',
    goal: 1,
    reward: { xp: 2500, jade: 20, nguyenBao: 500 }
  },
  {
    id: 'dm2',
    title: 'Diệt Hạt Huyết Sa',
    desc: 'Hạ 10 quái tại Huyết Sa Hoang.',
    zoneId: 'huyet_sa_hoang',
    kind: 'killZone',
    goal: 10,
    reward: { xp: 4200, jade: 25, nguyenBao: 1200, items: { iron: 2 } }
  },
  {
    id: 'dm3',
    title: 'Quét Sạch Huyết Vực',
    desc: 'Hạ tổng cộng 25 quái tại Huyết Sa Hoang.',
    zoneId: 'huyet_sa_hoang',
    kind: 'killZone',
    goal: 25,
    reward: { xp: 6000, jade: 35, nguyenBao: 1800, items: { iron: 3, sand: 2 } }
  },
  {
    id: 'dm4',
    title: 'Trảm Huyết Sa Ma Tướng',
    desc: 'Đánh bại Yêu Vương Huyết Sa Ma Tướng tại Huyết Sa Hoang.',
    zoneId: 'huyet_sa_hoang',
    kind: 'bossZone',
    goal: 1,
    reward: { xp: 9500, jade: 55, nguyenBao: 3000, items: { frontierSeal: 2 } }
  },
  {
    id: 'dm5',
    title: 'Thanh Trừ U Minh',
    desc: 'Hạ 15 quái tại U Minh Ma Uyên.',
    zoneId: 'u_minh_ma_uyen',
    kind: 'killZone',
    goal: 15,
    reward: { xp: 7500, jade: 40, nguyenBao: 2500, items: { sand: 3 } }
  },
  {
    id: 'dm6',
    title: 'Đại Chiến U Minh Ma Quân',
    desc: 'Đánh bại Yêu Vương U Minh Ma Quân tại U Minh Ma Uyên.',
    zoneId: 'u_minh_ma_uyen',
    kind: 'bossZone',
    goal: 1,
    reward: { xp: 16000, jade: 90, nguyenBao: 6000, items: { spiritCore: 2, chest: 1 } }
  }
];

export const DAILY_ACTIVITY_MILESTONES = [
  { pts: 20, id: 'act_20', label: '20', reward: { jade: 15, nguyenBao: 300, items: { iron: 2 } } },
  { pts: 50, id: 'act_50', label: '50', reward: { jade: 25, nguyenBao: 800, items: { sand: 2 } } },
  { pts: 80, id: 'act_80', label: '80', reward: { jade: 40, nguyenBao: 1500, items: { cultivatePill: 2 } } },
  { pts: 100, id: 'act_100', label: '100', reward: { jade: 70, nguyenBao: 3000, items: { chest: 1, feather: 2 } } }
];

export const PROGRESSION_CHALLENGES = [
  { id: 'ch_kill_50', title: 'Sơ Thành Diệt Yêu', desc: 'Tiêu diệt tổng cộng 50 quái.', goal: 50, progress: (p) => p.kills || 0, reward: { jade: 20, nguyenBao: 500, items: { hpPot: 5 } } },
  { id: 'ch_kill_200', title: 'Bách Yêu Khai Đạo', desc: 'Tiêu diệt tổng cộng 200 quái.', goal: 200, progress: (p) => p.kills || 0, reward: { jade: 40, nguyenBao: 1500, items: { iron: 4 } } },
  { id: 'ch_realm_3', title: 'Trúc Cơ Vấn Đạo', desc: 'Đột phá đạt cảnh giới Trúc Cơ.', goal: firstRealm('Trúc Cơ'), progress: (p) => p.realmIdx || 0, reward: { jade: 35, nguyenBao: 1200, items: { cultivatePill: 2 } } },
  { id: 'ch_realm_6', title: 'Kết Đan Đại Thành', desc: 'Đột phá đạt cảnh giới Kết Đan.', goal: firstRealm('Kết Đan'), progress: (p) => p.realmIdx || 0, reward: { jade: 60, nguyenBao: 2500, items: { breakthroughPill: 1 } } },
  { id: 'ch_enh_5', title: 'Bách Luyện Chi Binh', desc: 'Cường hóa bất kỳ ô trang bị lên +5.', goal: 5, progress: (p) => Math.max(0, ...Object.values(p.slotEnhance || {}).map(Number)), reward: { jade: 30, nguyenBao: 1000, items: { sand: 3 } } },
  { id: 'ch_maps_10', title: 'Vân Du Thập Cảnh', desc: 'Khám phá 10 bản đồ khác nhau.', goal: 10, progress: (p) => new Set(p.unlockedMaps || []).size, reward: { jade: 30, nguyenBao: 800, items: { herb2: 3 } } },
  { id: 'ch_maps_20', title: 'Bát Phương Chu Du', desc: 'Khám phá 20 bản đồ khác nhau.', goal: 20, progress: (p) => new Set(p.unlockedMaps || []).size, reward: { jade: 55, nguyenBao: 2000, items: { frontierSeal: 2 } } },
  { id: 'ch_tower_5', title: 'Chinh Phục Trấn Ma', desc: 'Vượt qua tầng 5 Trấn Ma Tháp.', goal: 5, progress: (p) => Math.max(0, (p.towerFloor || 1) - 1), reward: { jade: 50, nguyenBao: 2000, items: { chest: 1 } } }
];

const ITEM_NAMES = {
  iron: 'Huyền Thiết',
  sand: 'Minh Văn Sa',
  feather: 'Vũ Dực Linh',
  chest: 'Rương Báu',
  hpPot: 'Hồi Xuân Đan',
  mpPot: 'Hồi Linh Đan',
  herb2: 'Thanh Ngọc Thảo',
  cultivatePill: 'Bồi Nguyên Đan',
  breakthroughPill: 'Đột Phá Đan',
  frontierSeal: 'Linh Ấn Ngoại Vực',
  spiritCore: 'Linh Hạch'
};

export function ensureQuestHub(profile) {
  if (!profile) return null;
  ensureDailyProgress(profile);
  const day = todayKey();
  if (!profile.questHub || typeof profile.questHub !== 'object') {
    profile.questHub = {
      activityDay: day,
      bonusPts: 0,
      claimedMilestones: [],
      demonProgress: {}, // zoneId -> { visited, kills, bossKills }
      claimedDemon: [],
      claimedChallenges: []
    };
  }
  const qh = profile.questHub;
  if (qh.activityDay !== day) {
    qh.activityDay = day;
    qh.bonusPts = 0;
    qh.claimedMilestones = [];
  }
  qh.claimedMilestones = Array.isArray(qh.claimedMilestones) ? qh.claimedMilestones : [];
  qh.demonProgress = qh.demonProgress && typeof qh.demonProgress === 'object' ? qh.demonProgress : {};
  qh.claimedDemon = Array.isArray(qh.claimedDemon) ? qh.claimedDemon : [];
  qh.claimedChallenges = Array.isArray(qh.claimedChallenges) ? qh.claimedChallenges : [];
  return qh;
}

export function getDailyActivityPoints(profile) {
  const qh = ensureQuestHub(profile);
  const dailyDone = (profile?.dailies?.claimed || []).length;
  return Math.min(100, dailyDone * 20 + (Number(qh?.bonusPts) || 0));
}

export function recordQuestHubEvent(profile, event, zoneId) {
  if (!profile || !zoneId) return;
  const qh = ensureQuestHub(profile);
  if (!['ma_mon_quan', 'huyet_sa_hoang', 'u_minh_ma_uyen'].includes(zoneId)) return;
  const slot = (qh.demonProgress[zoneId] ||= { visited: 0, kills: 0, bossKills: 0 });
  if (event === 'visit') {
    slot.visited = 1;
  } else if (event === 'kill') {
    slot.kills = (slot.kills || 0) + 1;
  } else if (event === 'boss') {
    slot.bossKills = (slot.bossKills || 0) + 1;
    slot.kills = (slot.kills || 0) + 1;
  }
}

export function getDemonQuestProgress(profile, q) {
  const qh = ensureQuestHub(profile);
  const slot = qh?.demonProgress?.[q.zoneId] || {};
  if (q.kind === 'visit') return (slot.visited || (profile?.unlockedMaps || []).includes(q.zoneId)) ? 1 : 0;
  if (q.kind === 'bossZone') return Math.min(q.goal, slot.bossKills || 0);
  return Math.min(q.goal, slot.kills || 0);
}

function grantReward(profile, reward) {
  if (!reward) return;
  if (reward.xp) profile.xp = (profile.xp || 0) + reward.xp;
  if (reward.jade) profile.jade = (profile.jade || 0) + reward.jade;
  if (reward.nguyenBao) profile.nguyenBao = (profile.nguyenBao || 0) + reward.nguyenBao;
  if (reward.items) {
    profile.items ||= {};
    for (const [k, v] of Object.entries(reward.items)) {
      profile.items[k] = (profile.items[k] || 0) + v;
    }
  }
}

export function formatRewardLine(reward) {
  const parts = [];
  if (reward.xp) parts.push(`+${formatCompactNumber(reward.xp)} Tu Vi`);
  if (reward.jade) parts.push(`+${formatNumber(reward.jade)} Ngọc`);
  if (reward.nguyenBao) parts.push(`+${formatCompactNumber(reward.nguyenBao)} Nguyên`);
  if (reward.items) {
    for (const [k, v] of Object.entries(reward.items)) {
      parts.push(`+${v} ${ITEM_NAMES[k] || k}`);
    }
  }
  return parts.join(' · ');
}

export function claimDailyMilestone(profile, milestoneId) {
  const qh = ensureQuestHub(profile);
  const m = DAILY_ACTIVITY_MILESTONES.find((x) => x.id === milestoneId);
  if (!m) return { ok: false, msg: 'Không tìm thấy mốc năng động.' };
  if (qh.claimedMilestones.includes(milestoneId)) return { ok: false, msg: 'Đã nhận rương mốc này.' };
  if (getDailyActivityPoints(profile) < m.pts) return { ok: false, msg: `Cần đạt ${m.pts} điểm năng động.` };
  qh.claimedMilestones.push(milestoneId);
  grantReward(profile, m.reward);
  saveProfile(profile);
  return { ok: true, msg: `Nhận Rương Năng Động ${m.pts}: ${formatRewardLine(m.reward)}` };
}

export function claimDemonQuest(profile, questId) {
  const qh = ensureQuestHub(profile);
  const q = DEMON_CHAPTER_QUESTS.find((x) => x.id === questId);
  if (!q) return { ok: false, msg: 'Không tìm thấy nhiệm vụ.' };
  if (qh.claimedDemon.includes(questId)) return { ok: false, msg: 'Đã nhận thưởng.' };
  if (getDemonQuestProgress(profile, q) < q.goal) return { ok: false, msg: 'Chưa hoàn thành mục tiêu.' };
  qh.claimedDemon.push(questId);
  qh.bonusPts = Math.min(100, (qh.bonusPts || 0) + 10);
  grantReward(profile, q.reward);
  saveProfile(profile);
  return { ok: true, msg: `Hoàn thành "${q.title}"! ${formatRewardLine(q.reward)}` };
}

export function claimChallengeQuest(profile, chId) {
  const qh = ensureQuestHub(profile);
  const ch = PROGRESSION_CHALLENGES.find((x) => x.id === chId);
  if (!ch) return { ok: false, msg: 'Không tìm thấy thử thách.' };
  if (qh.claimedChallenges.includes(chId)) return { ok: false, msg: 'Đã nhận thưởng.' };
  if ((ch.progress(profile) || 0) < ch.goal) return { ok: false, msg: 'Chưa đạt mốc thử thách.' };
  qh.claimedChallenges.push(chId);
  grantReward(profile, ch.reward);
  saveProfile(profile);
  return { ok: true, msg: `Hoàn thành "${ch.title}"! ${formatRewardLine(ch.reward)}` };
}

export function getQuestHubAlertFlags(profile) {
  const qh = ensureQuestHub(profile);
  const pts = getDailyActivityPoints(profile);
  const milestoneReady = DAILY_ACTIVITY_MILESTONES.some((m) => pts >= m.pts && !qh.claimedMilestones.includes(m.id));
  const demonReady = DEMON_CHAPTER_QUESTS.some((q) => !qh.claimedDemon.includes(q.id) && getDemonQuestProgress(profile, q) >= q.goal);
  const challengeReady = PROGRESSION_CHALLENGES.some((c) => !qh.claimedChallenges.includes(c.id) && (c.progress(profile) || 0) >= c.goal);
  return { milestoneReady, demonReady, challengeReady, any: milestoneReady || demonReady || challengeReady };
}

export function renderDailyActivityBar(profile) {
  const qh = ensureQuestHub(profile);
  const pts = getDailyActivityPoints(profile);
  return `
    <div class="ui-card qh-activity-card">
      <div class="qh-act-head">
        <b>🔥 Điểm Năng Động Hôm Nay</b>
        <span class="qh-act-pts">${pts}/100</span>
      </div>
      <div class="qh-act-track"><i style="width:${pts}%"></i></div>
      <div class="qh-milestone-row">
        ${DAILY_ACTIVITY_MILESTONES.map((m) => {
          const claimed = qh.claimedMilestones.includes(m.id);
          const ready = pts >= m.pts && !claimed;
          return `<button type="button" class="qh-chest-btn ${claimed ? 'is-claimed' : ready ? 'is-ready' : ''}" data-qh-milestone="${m.id}" ${ready ? '' : 'disabled'} title="${formatRewardLine(m.reward)}">
            <span>${claimed ? '✓' : '🎁'}</span>
            <b>${m.pts}đ</b>
            ${ready ? '<i class="qh-mini-dot"></i>' : ''}
          </button>`;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderDemonQuestsPanel(profile) {
  const qh = ensureQuestHub(profile);
  return `
    <div class="ui-card qh-demon-banner">
      <div>
        <b>⚔ Chiến Dịch Ma Giới (${qh.claimedDemon.length}/${DEMON_CHAPTER_QUESTS.length})</b>
        <small>Vượt U Minh Ma Thành → Ma Môn Quan để chinh phạt Huyết Sa Hoang &amp; U Minh Ma Uyên. Mỗi nhiệm vụ +10đ Năng Động.</small>
      </div>
    </div>
    ${DEMON_CHAPTER_QUESTS.map((q) => {
      const prog = getDemonQuestProgress(profile, q);
      const claimed = qh.claimedDemon.includes(q.id);
      const ready = prog >= q.goal && !claimed;
      return { q, prog, claimed, ready, rank: ready ? 0 : claimed ? 2 : 1 };
    }).sort((a, b) => a.rank - b.rank).map(({ q, prog, claimed, ready }) => {
      const zName = ZONES[q.zoneId]?.name || q.zoneId;
      return `
        <div class="ui-card qh-quest-row ${claimed ? 'is-done' : ready ? 'is-ready' : ''}">
          <div class="qh-q-info">
            <b>${claimed ? '✓ ' : ready ? '★ ' : ''}${q.title} <small>(${Math.min(prog, q.goal)}/${q.goal})</small></b>
            <div class="qh-q-desc">${q.desc} · <span>${zName}</span></div>
            <div class="qh-q-reward">${formatRewardLine(q.reward)}</div>
            <div class="quest-track"><span style="width:${Math.min(100, (prog / q.goal) * 100)}%"></span></div>
          </div>
          <div class="qh-q-actions">
            ${claimed
              ? '<button type="button" class="ui-btn-sm" disabled>Đã Nhận</button>'
              : ready
                ? `<button type="button" class="ui-btn-sm red" data-qh-demon="${q.id}">Nhận</button>`
                : `<button type="button" class="ui-btn-sm gold" data-qh-go="${q.zoneId}">Đi Làm</button>`}
          </div>
        </div>
      `;
    }).join('')}
  `;
}

export function renderChallengesPanel(profile) {
  const qh = ensureQuestHub(profile);
  const doneCount = qh.claimedChallenges.length;
  return `
    <div class="ui-card qh-challenge-banner">
      <b>🏆 Thử Thách Đạo Lộ (${doneCount}/${PROGRESSION_CHALLENGES.length})</b>
      <small>Mốc thưởng lớn vĩnh viễn theo tiến trình tu luyện &amp; khám phá.</small>
    </div>
    ${PROGRESSION_CHALLENGES.map((ch) => {
      const prog = Math.min(ch.goal, Math.floor(ch.progress(profile) || 0));
      const claimed = qh.claimedChallenges.includes(ch.id);
      const ready = prog >= ch.goal && !claimed;
      return { ch, prog, claimed, ready, rank: ready ? 0 : claimed ? 2 : 1 };
    }).sort((a, b) => a.rank - b.rank).map(({ ch, prog, claimed, ready }) => {
      return `
        <div class="ui-card qh-quest-row ${claimed ? 'is-done' : ready ? 'is-ready' : ''}">
          <div class="qh-q-info">
            <b>${claimed ? '✓ ' : ready ? '★ ' : ''}${ch.title} <small>(${prog}/${ch.goal})</small></b>
            <div class="qh-q-desc">${ch.desc}</div>
            <div class="qh-q-reward">${formatRewardLine(ch.reward)}</div>
            <div class="quest-track"><span style="width:${Math.min(100, (prog / ch.goal) * 100)}%"></span></div>
          </div>
          <div class="qh-q-actions">
            <button type="button" class="ui-btn-sm ${ready ? 'red' : ''}" data-qh-challenge="${ch.id}" ${ready ? '' : 'disabled'}>
              ${claimed ? 'Đã Nhận' : ready ? 'Nhận' : 'Chưa Đủ'}
            </button>
          </div>
        </div>
      `;
    }).join('')}
  `;
}
