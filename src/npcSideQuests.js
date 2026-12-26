// 6 NPC Side Quest Chains (Nhiệm vụ phụ chuỗi) for Làng Thê Hà
import { computeStats, saveProfile } from './state.js';
import { formatNumber } from './progressionFeedback.js';
import { VILLAGE_NPCS_META } from './arena.js';
import { sound } from './audio.js';

export const NPC_SIDE_QUESTS = {
  elder: {
    npcName: 'Tiểu Tuệ',
    role: '[Dẫn Đường]',
    greeting: 'Đạo hữu sơ nhập tiên đồ, giữ vững bản tâm thì vạn pháp tự thông. Để ta dìu dắt đạo hữu từng bước!',
    serviceLabel: 'Mở Tu Hành · Cảnh Giới',
    serviceModal: 'cultivation',
    chain: [
      { id: 'sq_elder_1', title: 'Sơ Thí Linh Kỹ', desc: 'Thi triển kỹ năng 5 lần (tính cả Nhật Khóa hôm nay).', goal: 5, metric: 'skills', rewardXp: 160, rewardJade: 20 },
      { id: 'sq_elder_2', title: 'Thân Pháp Phiêu Miểu', desc: 'Dùng Đạp Vân né đòn 6 lần để rèn phản xạ.', goal: 6, metric: 'dashes', rewardXp: 240, rewardJade: 30 },
      { id: 'sq_elder_3', title: 'Vững Bước Tu Vi', desc: 'Đạt Lực Chiến 2.500 hoặc đột phá cảnh giới.', goal: 2500, metric: 'cp', rewardXp: 420, rewardJade: 55 }
    ]
  },
  smith: {
    npcName: 'Lão Thạch',
    role: '[Thợ Rèn]',
    greeting: 'Thần binh lợi khí không tự nhiên mà có! Chịu khó rèn giũa, lò lửa nhà họ Thạch luôn rực cháy chờ đạo hữu.',
    serviceLabel: 'Mở Rèn · Cường Hóa',
    serviceModal: 'bag',
    chain: [
      { id: 'sq_smith_1', title: 'Thử Lửa Lò Rèn', desc: 'Cường hóa bất kỳ ô trang bị nào lên +1.', goal: 1, metric: 'maxEnh', rewardXp: 140, rewardJade: 25, rewardItems: { iron: 2 } },
      { id: 'sq_smith_2', title: 'Bách Luyện Thành Cương', desc: 'Nâng cấp 1 ô trang bị đạt mốc +5.', goal: 5, metric: 'maxEnh', rewardXp: 300, rewardJade: 40, rewardItems: { iron: 4 } },
      { id: 'sq_smith_3', title: 'Tông Sư Đoạn Tạo', desc: 'Chạm mốc cường hóa +10 an toàn đầu tiên.', goal: 10, metric: 'maxEnh', rewardXp: 520, rewardJade: 70, rewardItems: { sand: 3 } }
    ]
  },
  alchemist: {
    npcName: 'Tô Đường',
    role: '[Dược Sư]',
    greeting: 'Trong gió thoảng mùi linh thảo mới nở. Có dược liệu tươi thì lò đan của ta mới luyện ra thượng phẩm!',
    serviceLabel: 'Mở Luyện Đan · Dược Các',
    serviceModal: 'workshop',
    chain: [
      { id: 'sq_alch_1', title: 'Thu Thập Thanh Thảo', desc: 'Hái linh thảo 3 lần ngoài làng hoặc trong rừng.', goal: 3, metric: 'herbs', rewardXp: 150, rewardJade: 20, rewardItems: { hpPot: 3 } },
      { id: 'sq_alch_2', title: 'Mùi Hương Đan Dược', desc: 'Hái thêm linh thảo đạt mốc 6 lần.', goal: 6, metric: 'herbs', rewardXp: 260, rewardJade: 35, rewardItems: { mpPot: 3 } },
      { id: 'sq_alch_3', title: 'Dược Viên Hưng Thịnh', desc: 'Tích lũy 5 Hồi Xuân Đan hoặc thu hoạch tổng 10 lần.', goal: 10, metric: 'herbs', rewardXp: 460, rewardJade: 60, rewardItems: { hpPotMid: 2 } }
    ]
  },
  merchant: {
    npcName: 'Trương Chưởng Quỹ',
    role: '[Thương Nhân]',
    greeting: 'Khách quý quang lâm! Buôn bán trong giang hồ cốt ở chữ tín — tích lũy Linh Ngọc càng nhiều, đường tu càng thuận!',
    serviceLabel: 'Mở Hành Trang · Phân Giải',
    serviceModal: 'bag',
    chain: [
      { id: 'sq_merc_1', title: 'Vốn Liếng Đầu Tay', desc: 'Sở hữu từ 60 Linh Ngọc trở lên.', goal: 60, metric: 'jade', rewardXp: 150, rewardJade: 30 },
      { id: 'sq_merc_2', title: 'Phú Giáp Nhất Phương', desc: 'Tích lũy đủ 200 Linh Ngọc.', goal: 200, metric: 'jade', rewardXp: 280, rewardJade: 50 },
      { id: 'sq_merc_3', title: 'Vạn Kim Tụ Bảo', desc: 'Sở hữu 500 Linh Ngọc để trở thành thượng khách.', goal: 500, metric: 'jade', rewardXp: 500, rewardJade: 90 }
    ]
  },
  swordmaster: {
    npcName: 'Kiếm Sư',
    role: '[Vạn Binh Các]',
    greeting: 'Vạn binh quy tông, Song Binh hợp nhất! Đạo hữu muốn chứng đạo hãy bước lên Võ Trường luận kiếm.',
    serviceLabel: 'Mở Vạn Binh Các · Song Binh',
    serviceModal: 'weapons',
    chain: [
      { id: 'sq_swd_1', title: 'Mở Màn Luận Kiếm', desc: 'Thi triển 10 chiêu thức của Song Binh đang đeo.', goal: 10, metric: 'skills', rewardXp: 180, rewardJade: 25 },
      { id: 'sq_swd_2', title: 'Thắng Trận Đầu Tiên', desc: 'Giành 1 trận thắng tại Đấu Lôi Đài 1v1.', goal: 1, metric: 'arenaWins', rewardXp: 360, rewardJade: 50 },
      { id: 'sq_swd_3', title: 'Danh Chấn Võ Trường', desc: 'Đạt tổng 3 trận thắng Lôi Đài 1v1.', goal: 3, metric: 'arenaWins', rewardXp: 600, rewardJade: 85 }
    ]
  },
  chief: {
    npcName: 'Thôn Trưởng',
    role: '[Trưởng Làng]',
    greeting: 'Làng Thê Hà yên bình là nhờ các bậc tu sĩ trừ ma vệ đạo. Mong đạo hữu giúp dân dẹp yên yêu thú quanh làng!',
    serviceLabel: 'Mở Bảng Nhiệm Vụ',
    serviceModal: 'quests',
    chain: [
      { id: 'sq_chief_1', title: 'Tuần Tra Hộ Thôn', desc: 'Đánh bại 5 yêu thú quanh khu vực dã ngoại.', goal: 5, metric: 'kills', rewardXp: 170, rewardJade: 25 },
      { id: 'sq_chief_2', title: 'Bình Định Biên Giới', desc: 'Đánh bại 15 yêu thú để giữ vững an ninh thôn.', goal: 15, metric: 'kills', rewardXp: 320, rewardJade: 45 },
      { id: 'sq_chief_3', title: 'Ân Nhân Thê Hà', desc: 'Hoàn thành 1 nhiệm vụ Nhật Khóa bất kỳ.', goal: 1, metric: 'dailyClaimed', rewardXp: 540, rewardJade: 80 }
    ]
  }
};

export function ensureNpcSideQuests(profile) {
  if (!profile) return { claimed: {} };
  if (!profile.npcSideQuests || typeof profile.npcSideQuests !== 'object') {
    profile.npcSideQuests = { claimed: {} };
  }
  if (!profile.npcSideQuests.claimed || typeof profile.npcSideQuests.claimed !== 'object') {
    profile.npcSideQuests.claimed = {};
  }
  return profile.npcSideQuests;
}

export function getSideQuestProgress(profile, quest) {
  const st = computeStats(profile);
  const dp = profile.dailies?.progress || {};
  switch (quest.metric) {
    case 'kills': return Math.max(dp.kills || 0, profile.questProgress || 0);
    case 'skills': return dp.skills || 0;
    case 'dashes': return dp.dashes || 0;
    case 'herbs': return dp.herbs || 0;
    case 'jade': return profile.jade || 0;
    case 'cp': return st.cp || 0;
    case 'maxEnh': {
      const enh = profile.slotEnhance || {};
      return Math.max(0, ...Object.values(enh).map((v) => Number(v) || 0));
    }
    case 'arenaWins': return profile.arena?.arenaWins || 0;
    case 'dailyClaimed': return (profile.dailies?.claimed || []).length;
    default: return 0;
  }
}

export function getActiveNpcSideQuest(profile, npcId) {
  const def = NPC_SIDE_QUESTS[npcId];
  if (!def) return null;
  const store = ensureNpcSideQuests(profile);
  const idx = def.chain.findIndex((q) => !store.claimed[q.id]);
  if (idx === -1) return { doneAll: true, total: def.chain.length, index: def.chain.length, def };
  const quest = def.chain[idx];
  const prog = Math.min(quest.goal, getSideQuestProgress(profile, quest));
  return { doneAll: false, index: idx + 1, total: def.chain.length, quest, progress: prog, ready: prog >= quest.goal, def };
}

export function getNpcBadge(profile, npcId) {
  const state = getActiveNpcSideQuest(profile, npcId);
  if (!state || state.doneAll) return '';
  return state.ready ? '?' : '!';
}

export function claimNpcSideQuest(profile, npcId) {
  const state = getActiveNpcSideQuest(profile, npcId);
  if (!state || state.doneAll || !state.ready) {
    return { ok: false, msg: 'Chưa đủ điều kiện nhận thưởng.' };
  }
  const store = ensureNpcSideQuests(profile);
  const q = state.quest;
  store.claimed[q.id] = true;
  profile.xp = (profile.xp || 0) + (q.rewardXp || 0);
  profile.jade = (profile.jade || 0) + (q.rewardJade || 0);
  if (q.rewardItems) {
    profile.items ??= {};
    for (const [k, v] of Object.entries(q.rewardItems)) {
      profile.items[k] = (profile.items[k] || 0) + v;
    }
  }
  saveProfile(profile);
  sound.playPickup?.();
  return { ok: true, msg: `Hoàn thành "${q.title}"! +${q.rewardXp} Tu Vi, +${q.rewardJade} Linh Ngọc` };
}

function rewardChips(q) {
  const chips = [`+${formatNumber(q.rewardXp)} Tu Vi`, `+${formatNumber(q.rewardJade)} Ngọc`];
  if (q.rewardItems) {
    const names = { iron: 'Huyền Thiết', sand: 'Minh Văn Sa', hpPot: 'Hồi Xuân Đan', mpPot: 'Hồi Linh Đan', hpPotMid: 'Trung Hoàn Đan' };
    for (const [k, v] of Object.entries(q.rewardItems)) {
      chips.push(`+${v} ${names[k] || k}`);
    }
  }
  return chips.map((c) => `<span class="sq-chip">${c}</span>`).join('');
}

export function renderNpcSideQuestList(profile) {
  return `
    <div class="ui-card side-quest-wrap">
      <div class="sq-section-head">📜 Phụ Tuyến · 6 NPC Làng Thê Hà</div>
      <div class="side-quest-list">
        ${Object.keys(NPC_SIDE_QUESTS).map((npcId) => {
          const s = getActiveNpcSideQuest(profile, npcId);
          const meta = VILLAGE_NPCS_META[npcId] || { roleColor: '#ffe3a0' };
          if (s.doneAll) {
            return `<div class="side-quest-card is-done">
              <div class="sq-top"><b style="color:${meta.roleColor}">${s.def.role} ${s.def.npcName}</b><span class="sq-step">Hoàn tất ${s.total}/${s.total}</span></div>
              <small>Đã hoàn thành toàn bộ chuỗi nhiệm vụ phụ của ${s.def.npcName}.</small>
            </div>`;
          }
          const pct = Math.max(0, Math.min(100, Math.round((s.progress / s.quest.goal) * 100)));
          return `<div class="side-quest-card ${s.ready ? 'is-ready' : ''}">
            <div class="sq-top">
              <b style="color:${meta.roleColor}">${s.def.role} ${s.def.npcName}</b>
              <span class="sq-step">Bước ${s.index}/${s.total}</span>
            </div>
            <div class="sq-title">${s.quest.title} (${formatNumber(s.progress)}/${formatNumber(s.quest.goal)})</div>
            <small>${s.quest.desc}</small>
            <div class="sq-bar"><i style="width:${pct}%"></i></div>
            <div class="sq-foot">
              <div class="sq-rewards">${rewardChips(s.quest)}</div>
              <button type="button" class="sq-claim-btn" data-sq-claim="${npcId}" ${s.ready ? '' : 'disabled'}>${s.ready ? 'Nhận Thưởng' : 'Đang làm'}</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderNpcDialogModal({ world, npcId, bodyEl, titleEl, closeModal, onRefreshHud, openModalType }) {
  const p = world.profile;
  const def = NPC_SIDE_QUESTS[npcId];
  const meta = VILLAGE_NPCS_META[npcId] || { role: '', roleColor: '#ffe3a0', title: npcId, modal: 'cultivation' };
  if (!def) {
    openModalType(meta.modal || 'cultivation');
    return;
  }
  titleEl.textContent = `${def.npcName} · ${def.role.replace(/[[\]]/g, '')}`;
  const s = getActiveNpcSideQuest(p, npcId);
  const pct = s.doneAll ? 100 : Math.max(0, Math.min(100, Math.round((s.progress / s.quest.goal) * 100)));

  bodyEl.innerHTML = `
    <div class="npc-dialog-card">
      <div class="npc-dialog-head">
        <span class="npc-role-pill" style="color:${meta.roleColor};border-color:${meta.roleColor}">${def.role}</span>
        <h3>${def.npcName}</h3>
      </div>
      <p class="npc-greeting">“${def.greeting}”</p>
      <div class="side-quest-card ${s.ready ? 'is-ready' : ''} ${s.doneAll ? 'is-done' : ''}">
        <div class="sq-top">
          <b>Nhiệm Vụ Phụ Chuỗi</b>
          <span class="sq-step">${s.doneAll ? `Hoàn tất ${s.total}/${s.total}` : `Bước ${s.index}/${s.total}`}</span>
        </div>
        ${s.doneAll
          ? `<small>Bạn đã hoàn thành toàn bộ chuỗi nhiệm vụ phụ từ ${def.npcName}!</small>`
          : `
            <div class="sq-title">${s.quest.title} (${formatNumber(s.progress)}/${formatNumber(s.quest.goal)})</div>
            <small>${s.quest.desc}</small>
            <div class="sq-bar"><i style="width:${pct}%"></i></div>
            <div class="sq-foot">
              <div class="sq-rewards">${rewardChips(s.quest)}</div>
              <button type="button" class="sq-claim-btn" id="npc-sq-claim" ${s.ready ? '' : 'disabled'}>${s.ready ? 'Nhận Thưởng' : 'Đang làm'}</button>
            </div>
          `}
      </div>
      <div class="npc-dialog-actions">
        <button type="button" class="npc-service-btn" id="npc-open-service">${def.serviceLabel}</button>
        ${npcId === 'swordmaster' ? `<button type="button" class="npc-service-btn is-gold" id="npc-open-arena">⚔️ Đấu Lôi Đài 1v1</button>` : ''}
      </div>
    </div>
  `;

  bodyEl.querySelector('#npc-sq-claim')?.addEventListener('click', () => {
    const res = claimNpcSideQuest(p, npcId);
    world.onAlert?.(res.msg);
    onRefreshHud?.();
    renderNpcDialogModal({ world, npcId, bodyEl, titleEl, closeModal, onRefreshHud, openModalType });
  });
  bodyEl.querySelector('#npc-open-service')?.addEventListener('click', () => {
    openModalType(def.serviceModal || meta.modal || 'cultivation');
  });
  bodyEl.querySelector('#npc-open-arena')?.addEventListener('click', () => {
    openModalType('arena');
  });
}
