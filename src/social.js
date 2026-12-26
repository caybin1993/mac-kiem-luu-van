// World Chat Modal + Player Inspect Modal (View Gear, Add Friend, Create/Invite Party, Spar 1v1)
import { WEAPONS, GEAR_SLOTS } from './data.js';
import { formatNumber } from './progressionFeedback.js';
import { getGearIconUrl, getWeaponArtUrl } from './itemArt.js';
import { fetchWorldChatMessages, sendWorldChatMessage, addFriendDirect } from './firebaseService.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmtTime = (ts) => {
  try {
    const d = new Date(ts || Date.now());
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch { return ''; }
};

export function renderWorldChatModal({ world, bodyEl, titleEl }) {
  titleEl.textContent = '💬 Kênh Chat Thế Giới';
  let stopped = false;

  const renderMsgs = (list) => {
    const box = bodyEl.querySelector('#chat-msg-list');
    if (!box) return;
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
    box.innerHTML = list.length
      ? list.map((m) => `
          <div class="chat-msg-row ${m.name === world.profile.name ? 'is-me' : ''}">
            <div class="chat-msg-meta">
              <b>${esc(m.name)}</b>
              ${m.realmName ? `<span class="chat-realm">${esc(m.realmName)}</span>` : ''}
              <small>${fmtTime(m.ts)}</small>
            </div>
            <div class="chat-msg-text">${esc(m.text)}</div>
          </div>
        `).join('')
      : '<div class="chat-empty">Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên!</div>';
    if (atBottom) box.scrollTop = box.scrollHeight;
  };

  bodyEl.innerHTML = `
    <div class="world-chat-modal">
      <div id="chat-status-line" style="font-size:11px;color:#98b8ca"></div>
      <div id="chat-msg-list" class="chat-msg-list">Đang tải tin nhắn...</div>
      <div class="chat-input-row">
        <input id="chat-input" type="text" maxlength="140" placeholder="Nhập tin nhắn (Enter để gửi)..." />
        <button type="button" id="chat-send-btn" class="chat-send-btn">Gửi</button>
      </div>
    </div>
  `;

  const load = async () => {
    if (stopped || !bodyEl.querySelector('#chat-msg-list')) { stopped = true; return; }
    const msgs = await fetchWorldChatMessages(40);
    renderMsgs(msgs);
  };

  const send = async () => {
    const inp = bodyEl.querySelector('#chat-input');
    const stLine = bodyEl.querySelector('#chat-status-line');
    const txt = inp?.value || '';
    if (!txt.trim()) return;
    inp.value = '';
    const res = await sendWorldChatMessage(world.profile, txt);
    if (stLine) {
      stLine.style.color = res.warn ? '#ffd466' : '#7ef0be';
      stLine.textContent = res.warn ? `⚠ ${res.warn}` : (res.mode === 'cloud' ? '🟢 Đã gửi lên Kênh Thế Giới' : '');
    }
    if (!res.ok) world.onAlert?.(res.msg || 'Gửi tin thất bại.');
    await load();
  };

  bodyEl.querySelector('#chat-send-btn')?.addEventListener('click', send);
  bodyEl.querySelector('#chat-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); send(); }
  });

  load();
  const iv = setInterval(() => {
    if (stopped || !bodyEl.querySelector('#chat-msg-list')) { clearInterval(iv); return; }
    load();
  }, 2600);
}

export function renderPlayerInspectModal({ world, target, bodyEl, titleEl, closeModal, onRefreshHud }) {
  if (!target) return;
  titleEl.textContent = `Hồ Sơ Đạo Hữu`;
  const eq = target.eqSummary || {};
  const slotKeys = ['head', 'body', 'boots', 'treasure', 'back', 'weapon', 'weapon2'];
  world.party ??= [{ uid: 'me', name: world.profile.name, realmName: '', leader: true }];
  const inParty = world.party.some((m) => m.uid === target.uid);

  bodyEl.innerHTML = `
    <div class="inspect-modal">
      <div class="inspect-head">
        <div class="inspect-avatar">👤</div>
        <div class="inspect-meta">
          <h3>${esc(target.name || 'Đạo Hữu')}</h3>
          <div class="inspect-sub">${esc(target.realmName || 'Tu Sĩ')} · Lực Chiến <b>${formatNumber(target.cp || 0)}</b></div>
          <div class="inspect-weps">
            <img src="${getWeaponArtUrl(target.weaponId || 'sword')}" alt="" />
            <span>${esc(WEAPONS[target.weaponId]?.name || target.weaponId || 'Binh khí')}</span>
          </div>
        </div>
      </div>

      <div class="inspect-gear-grid">
        ${slotKeys.map((slot) => {
          const item = eq[slot];
          const label = GEAR_SLOTS[slot]?.name || slot;
          if (!item) {
            return `<div class="inspect-slot is-empty"><small>${esc(label)}</small><span>Trống</span></div>`;
          }
          return `<div class="inspect-slot rar-${item.rarityIdx ?? 0}">
            <img src="${getGearIconUrl(slot, item.rarityIdx ?? 0)}" alt="" />
            <div>
              <b>${esc(item.name)}${item.enh ? ` +${item.enh}` : ''}</b>
              <small>${esc(label)} · ${esc(item.rarityName || '')}</small>
            </div>
          </div>`;
        }).join('')}
      </div>

      <div class="inspect-actions">
        <button type="button" class="ins-btn is-jade" id="ins-add-friend">+ Kết Bạn</button>
        <button type="button" class="ins-btn is-gold" id="ins-party">${inParty ? '✓ Đã Trong Tổ Đội' : '🛡 Mời Tổ Đội'}</button>
        <button type="button" class="ins-btn is-red" id="ins-spar">⚔ So Tài 1v1</button>
      </div>

      <div class="inspect-party-box">
        <b>Tổ Đội Hiện Tại (${world.party.length}/4):</b>
        <span>${world.party.map((m) => esc(m.name)).join(' · ')}</span>
      </div>
    </div>
  `;

  bodyEl.querySelector('#ins-add-friend')?.addEventListener('click', async () => {
    const res = await addFriendDirect(target);
    world.onAlert?.(res.msg);
    world.onLootLog?.(res.msg);
  });

  bodyEl.querySelector('#ins-party')?.addEventListener('click', () => {
    if (inParty) {
      world.party = world.party.filter((m) => m.uid !== target.uid);
      world.onAlert?.(`Đã mời ${target.name} rời tổ đội.`);
    } else if (world.party.length >= 4) {
      world.onAlert?.('Tổ đội đã đủ tối đa 4 thành viên!');
    } else {
      world.party.push({ uid: target.uid, name: target.name, realmName: target.realmName || '' });
      world.onAlert?.(`Đã tạo/mời ${target.name} vào Tổ Đội (${world.party.length}/4)!`);
    }
    renderPlayerInspectModal({ world, target, bodyEl, titleEl, closeModal, onRefreshHud });
  });

  bodyEl.querySelector('#ins-spar')?.addEventListener('click', () => {
    const ok = world.startArenaMatch({
      id: `pvp_${target.uid}`,
      name: target.name || 'Đạo Hữu',
      rank: target.arenaRank || 50,
      realmName: target.realmName || 'Tu Sĩ',
      cp: target.cp || 1000,
      maxHp: target.maxHp || 3000,
      atk: target.atk || 250,
      def: target.def || 100,
      gender: target.gender || 'male',
      hat: target.hat || 'topknot',
      robe: target.robe || 'jade',
      weapon: target.weaponId || 'sword',
      weapon2: target.weapon2 || 'blade',
      rewardPoints: 15,
      rewardJade: 10
    });
    if (ok) {
      closeModal();
      onRefreshHud?.();
    }
  });
}
