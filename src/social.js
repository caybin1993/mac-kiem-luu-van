// World Chat Modal + Player Inspect Modal (View Gear, Add Friend, Create/Invite Party, Spar 1v1)
import { WEAPONS, GEAR_SLOTS } from './data.js';
import { formatNumber } from './progressionFeedback.js';
import { getGearIconUrl, getWeaponArtUrl } from './itemArt.js';
import { fetchWorldChatMessages, sendWorldChatMessage, addFriendDirect, invokeOnlineGame } from './firebaseService.js?v=20261229outfit1';
import { saveProfile } from './state.js?v=20261227guest1';
import { submitTicket } from './onlineFeatures.js?v=20261229secure1';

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
    const blocked = new Set(Array.isArray(world.profile?.blockedPlayers) ? world.profile.blockedPlayers : []);
    const visible = blocked.size
      ? list.filter((m) => !blocked.has(m.uid) && !blocked.has(m.name))
      : list;
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
    box.innerHTML = visible.length
      ? visible.map((m) => `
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
      <div class="ui-row"><button type="button" id="chat-online" class="ui-btn-sm red">Tiên Hội Online</button></div>
      <div id="chat-status-line" style="font-size:11px;color:#98b8ca"></div>
      <div id="chat-msg-list" class="chat-msg-list">Đang tải tin nhắn...</div>
      <div class="chat-input-row">
        <input id="chat-input" type="text" maxlength="140" placeholder="Nhập tin nhắn (Enter để gửi)..." />
        <button type="button" id="chat-send-btn" class="chat-send-btn">Gửi</button>
      </div>
    </div>
  `;

  const load = async () => {
    if (stopped || bodyEl.closest('.modal-backdrop')?.classList.contains('hidden') || !bodyEl.querySelector('#chat-msg-list')) { stopped = true; return; }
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

  bodyEl.querySelector('#chat-online')?.addEventListener('click',()=>world.onOpenModal('online'));
  bodyEl.querySelector('#chat-send-btn')?.addEventListener('click', send);
  bodyEl.querySelector('#chat-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); send(); }
  });

  load();
  const iv = setInterval(() => {
    if (stopped || bodyEl.closest('.modal-backdrop')?.classList.contains('hidden') || !bodyEl.querySelector('#chat-msg-list')) { clearInterval(iv); return; }
    load();
  }, 2600);
}

export function renderPlayerInspectModal({ world, target, bodyEl, titleEl, closeModal, onRefreshHud }) {
  if (!target) return;
  titleEl.textContent = `Hồ Sơ Đạo Hữu`;
  const eq = target.eqSummary || {};
  const slotKeys = ['head', 'body', 'boots', 'treasure', 'back', 'weapon', 'weapon2'];
  const inParty = false;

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
          const label = GEAR_SLOTS.find(s => s.id === slot)?.name || slot;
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

      <div class="inspect-party-box"><b>Tiên Hội trực tuyến</b><span>Lời mời cần được đạo hữu chấp nhận.</span></div>
    </div>
  `;

  bodyEl.querySelector('#ins-add-friend')?.addEventListener('click', async () => {
    const res = await addFriendDirect(target);
    world.onAlert?.(res.msg);
    world.onLootLog?.(res.msg);
  });

  const invite = async kind => {
    try {await invokeOnlineGame(world.profile,'invite',{target:target.uid,kind});world.onAlert('Đã gửi lời mời trực tuyến.');world._onlineTab=kind==='duel'?'duel':'party';world.onOpenModal('online');}
    catch(e){world.onAlert(e.message||'Tiên Hội chưa kết nối.');}
  };
  bodyEl.querySelector('#ins-party')?.addEventListener('click',()=>invite('party'));
  bodyEl.querySelector('#ins-spar')?.addEventListener('click',()=>invite('duel'));

}

let _activeCtxCleanup = null;

export function closePlayerContextMenu() {
  if (_activeCtxCleanup) {
    _activeCtxCleanup();
    _activeCtxCleanup = null;
  }
}

export function openPlayerContextMenu({ world, target, clientX, clientY } = {}) {
  closePlayerContextMenu();
  if (!world || !target) return;

  const host = document.querySelector('#phone-shell') || document.body;
  const hostRect = host.getBoundingClientRect();
  const blockKey = String(target.uid || target.name || '').trim();
  const blockedList = Array.isArray(world.profile?.blockedPlayers) ? world.profile.blockedPlayers : [];
  const isBlocked = blockKey ? blockedList.includes(blockKey) : false;

  const backdrop = document.createElement('div');
  backdrop.className = 'player-ctx-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-label', `Tùy chọn ${target.name || 'Đạo Hữu'}`);

  backdrop.innerHTML = `
    <div class="player-ctx-card">
      <div class="player-ctx-head">
        <b>${esc(target.name || 'Đạo Hữu')}</b>
        <small>${esc(target.realmName || '???')}</small>
      </div>
      <div class="player-ctx-list">
        <button type="button" class="player-ctx-btn" data-pctx="info">Xem thông tin</button>
        <button type="button" class="player-ctx-btn" data-pctx="party">Mời tổ đội</button>
        <button type="button" class="player-ctx-btn" data-pctx="friend">Kết bạn</button>
        <button type="button" class="player-ctx-btn" data-pctx="duel">Tỷ thí</button>
        <button type="button" class="player-ctx-btn" data-pctx="trade">Giao dịch</button>
        <button type="button" class="player-ctx-btn is-disabled" data-pctx="bounty" disabled title="Tính năng đang phát triển">Treo thưởng truy sát</button>
        <button type="button" class="player-ctx-btn" data-pctx="whisper">Nói riêng</button>
        <button type="button" class="player-ctx-btn" data-pctx="block">${isBlocked ? 'Bỏ chặn' : 'Chặn'}</button>
        <button type="button" class="player-ctx-btn" data-pctx="report">Báo cáo</button>
      </div>
    </div>
  `;

  host.appendChild(backdrop);
  const card = backdrop.querySelector('.player-ctx-card');
  const cardW = 196;
  const cardH = card?.offsetHeight || 348;
  const pad = 8;
  const relX = (Number.isFinite(clientX) ? clientX - hostRect.left : hostRect.width / 2) + 8;
  const relY = (Number.isFinite(clientY) ? clientY - hostRect.top : hostRect.height / 2) - 24;
  const left = Math.max(pad, Math.min(hostRect.width - cardW - pad, relX));
  const top = Math.max(pad, Math.min(hostRect.height - cardH - pad, relY));
  if (card) {
    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
  }

  const onKey = (e) => {
    if (e.key === 'Escape') closePlayerContextMenu();
  };
  document.addEventListener('keydown', onKey);
  _activeCtxCleanup = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closePlayerContextMenu();
  });

  const invite = async (kind) => {
    try {
      await invokeOnlineGame(world.profile, 'invite', { target: target.uid, kind });
      world.onAlert?.(kind === 'duel' ? `Đã gửi lời mời tỷ thí tới ${target.name || 'đạo hữu'}.` : `Đã gửi lời mời tổ đội tới ${target.name || 'đạo hữu'}.`);
      world._onlineTab = kind === 'duel' ? 'duel' : 'party';
      world.onOpenModal?.('online');
    } catch (err) {
      world.onAlert?.(err?.message || 'Tiên Hội chưa kết nối.');
    }
  };

  backdrop.querySelectorAll('[data-pctx]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const act = btn.dataset.pctx;
      closePlayerContextMenu();
      if (act === 'info') {
        world._inspectPlayer = target;
        world.onOpenModal?.('inspectPlayer');
      } else if (act === 'party') {
        await invite('party');
      } else if (act === 'friend') {
        const res = await addFriendDirect(target);
        world.onAlert?.(res.msg);
        world.onLootLog?.(res.msg);
      } else if (act === 'duel') {
        await invite('duel');
      } else if (act === 'trade') {
        world._onlineTab = 'market';
        world.onOpenModal?.('online');
        world.onLootLog?.(`Mở Tiên Thị để giao dịch cùng ${target.name || 'đạo hữu'}.`);
      } else if (act === 'whisper') {
        world._activeChatChannel = 'whisper';
        world._whisperTargetName = target.name || '';
        world.onOpenModal?.('chat');
      } else if (act === 'block') {
        if (!blockKey) return;
        world.profile.blockedPlayers = Array.isArray(world.profile.blockedPlayers) ? world.profile.blockedPlayers : [];
        if (isBlocked) {
          world.profile.blockedPlayers = world.profile.blockedPlayers.filter((x) => x !== blockKey);
          saveProfile(world.profile);
          world.onAlert?.(`Đã bỏ chặn ${target.name || 'đạo hữu'}.`);
        } else {
          world.profile.blockedPlayers.push(blockKey);
          saveProfile(world.profile);
          world.onAlert?.(`Đã chặn ${target.name || 'đạo hữu'}.`);
        }
      } else if (act === 'report') {
        const res = await submitTicket(world.profile, `[Báo cáo người chơi] ${target.name || 'Đạo Hữu'} (UID: ${target.uid || 'N/A'})`);
        world.onAlert?.(res?.msg || `Đã gửi báo cáo ${target.name || 'đạo hữu'} tới GM.`);
      }
    });
  });
}

export function renderPartyHud({ el, world, state, onOpenParty, onOpenPartyChat, onAction }) {
  if (!el || !world) return;
  const party = state?.party || null;
  const meUid = state?.me?.uid || '';
  const people = Array.isArray(state?.people) ? state.people : [];
  const incomingInvites = (Array.isArray(state?.invites) ? state.invites : []).filter(
    (i) => i.to === meUid && (i.kind === 'party' || i.kind === 'duel')
  );

  const memberName = (uid) => {
    if (uid === meUid) return world.profile?.name || state?.me?.name || 'Bạn';
    return people.find((x) => x.uid === uid)?.name || 'Đạo hữu';
  };
  const memberOnline = (uid) => {
    if (uid === meUid) return true;
    return Boolean(people.find((x) => x.uid === uid)?.online);
  };

  const count = party ? party.members.length : 0;
  const hasInvites = incomingInvites.length > 0;
  const collapsed = Boolean(world._partyHudCollapsed);

  if (!party && !hasInvites) {
    el.innerHTML = '';
    el.classList.add('hidden');
    return;
  }
  el.classList.remove('hidden');

  el.innerHTML = `
    <div class="party-hud-card ${collapsed ? 'is-collapsed' : ''}">
      <div class="party-hud-head">
        <button type="button" class="party-hud-title" data-phud="open" title="Mở bảng Tổ Đội">
          <span>🛡 Tổ Đội <b>${count}/4</b></span>
          ${hasInvites ? `<i class="party-hud-dot" title="${incomingInvites.length} lời mời"></i>` : ''}
        </button>
        <button type="button" class="party-hud-toggle" data-phud="toggle" title="${collapsed ? 'Mở rộng' : 'Thu gọn'}">${collapsed ? '▸' : '▾'}</button>
      </div>
      ${collapsed ? '' : `
        ${party ? `
          <div class="party-hud-members">
            ${party.members.map((uid) => `
              <div class="party-hud-member">
                <i class="party-dot ${memberOnline(uid) ? 'is-on' : ''}"></i>
                <span class="party-m-name">${uid === party.leader ? '👑 ' : ''}${esc(memberName(uid))}</span>
              </div>
            `).join('')}
          </div>
          <div class="party-hud-foot">
            <button type="button" class="party-hud-mini-btn" data-phud="chat" title="Mở kênh Chat Đội">💬 Đội</button>
            <button type="button" class="party-hud-mini-btn" data-phud="open">Quản lý</button>
            <button type="button" class="party-hud-mini-btn is-red" data-phud="leave">Rời</button>
          </div>
        ` : ''}
        ${incomingInvites.slice(0, 2).map((inv) => `
          <div class="party-hud-inv">
            <small>${inv.kind === 'duel' ? '⚔ Tỷ thí:' : '🛡 Tổ đội:'} <b>${esc(memberName(inv.from))}</b></small>
            <div class="party-hud-inv-btns">
              <button type="button" class="party-hud-mini-btn is-jade" data-phud-accept="${esc(inv.id)}" data-phud-kind="${esc(inv.kind)}">Nhận</button>
              <button type="button" class="party-hud-mini-btn" data-phud-decline="${esc(inv.id)}">Từ chối</button>
            </div>
          </div>
        `).join('')}
      `}
    </div>
  `;

  el.querySelectorAll('[data-phud="open"]').forEach((b) => b.addEventListener('click', () => onOpenParty?.()));
  el.querySelector('[data-phud="chat"]')?.addEventListener('click', () => onOpenPartyChat?.());
  el.querySelector('[data-phud="toggle"]')?.addEventListener('click', () => {
    world._partyHudCollapsed = !world._partyHudCollapsed;
    renderPartyHud({ el, world, state, onOpenParty, onOpenPartyChat, onAction });
  });
  el.querySelector('[data-phud="leave"]')?.addEventListener('click', () => onAction?.('partyLeave', {}));
  el.querySelectorAll('[data-phud-accept]').forEach((b) => {
    b.addEventListener('click', () => onAction?.('accept', { id: b.dataset.phudAccept, kind: b.dataset.phudKind }));
  });
  el.querySelectorAll('[data-phud-decline]').forEach((b) => {
    b.addEventListener('click', () => onAction?.('decline', { id: b.dataset.phudDecline }));
  });
}
