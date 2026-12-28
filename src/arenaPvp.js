// Lôi Đài PvP Người-Với-Người Realtime qua Firebase RTDB (nhánh pvpRooms/{roomCode})
// Hỗ trợ Tạo phòng (mã 4 ký tự), Nhập mã vào phòng, Danh sách phòng mở,
// đánh realtime (Đánh Thường / Tuyệt Kỹ / Hộ Thể), đồng hồ 90s và phát thưởng tự động.
// Có chế độ Mock Mode an toàn khi chưa kết nối Firebase.
import { FIREBASE_CONFIG, isRtdbConfigured } from './firebaseConfig.js?v=20261228fb2';
import { computeStats, saveProfile } from './state.js';
import { formatNumber } from './progressionFeedback.js';

const FB_VER = '10.12.5';
const PVP_MATCH_SEC = 90;

let _sdk = null;
let _unsubs = [];
let _activeRoomCode = null;

async function initRtdb() {
  if (!isRtdbConfigured()) return null;
  if (_sdk) return _sdk;
  try {
    const [appMod, authMod, rtdbMod] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-database.js`)
    ]);
    const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    _sdk = { auth: authMod.getAuth(app), db: rtdbMod.getDatabase(app, FIREBASE_CONFIG.databaseURL), rtdbMod };
    return _sdk;
  } catch {
    return null;
  }
}

function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function cleanupRoomListeners() {
  for (const fn of _unsubs) {
    try { fn(); } catch {}
  }
  _unsubs = [];
}

function rewardMatch(profile, won) {
  profile.arena = profile.arena || {};
  const pts = won ? 35 : 12;
  const jade = won ? 120 : 40;
  const xp = won ? 1800 : 600;
  profile.arena.arenaPoints = (profile.arena.arenaPoints || 0) + pts;
  if (won) profile.arena.arenaWins = (profile.arena.arenaWins || 0) + 1;
  profile.jade = (profile.jade || 0) + jade;
  profile.xp = (profile.xp || 0) + xp;
  saveProfile(profile);
  return `+${pts} Điểm Lôi Đài · +${jade} Ngọc · +${formatNumber(xp)} Tu Vi`;
}

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function renderRealtimePvpPanel({ world, container, onRefreshHud }) {
  const p = world.profile;
  const st = computeStats(p);
  let room = null;
  let myRole = null; // 'host' | 'guest'
  let myUid = 'local_me';
  let statusMsg = '';
  let lastActionAt = 0;
  let settled = false;
  let mockTimer = null;

  const leave = async () => {
    cleanupRoomListeners();
    clearInterval(mockTimer);
    mockTimer = null;
    if (_activeRoomCode && _sdk) {
      try { await _sdk.rtdbMod.remove(_sdk.rtdbMod.ref(_sdk.db, `pvpRooms/${_activeRoomCode}`)); } catch {}
    }
    _activeRoomCode = null;
    room = null;
    myRole = null;
    settled = false;
    drawLobby();
  };

  const drawMatch = () => {
    if (!room) return drawLobby();
    const me = myRole === 'host' ? room.host : room.guest;
    const op = myRole === 'host' ? room.guest : room.host;
    const waiting = !room.guest;
    const myPct = me ? Math.max(0, Math.min(100, (me.hp / Math.max(1, me.maxHp)) * 100)) : 100;
    const opPct = op ? Math.max(0, Math.min(100, (op.hp / Math.max(1, op.maxHp)) * 100)) : 100;
    const remain = room.startedAt ? Math.max(0, PVP_MATCH_SEC - Math.floor((Date.now() - room.startedAt) / 1000)) : PVP_MATCH_SEC;

    // Kiểm tra thắng/thua
    if (!waiting && !settled && (me.hp <= 0 || op.hp <= 0 || remain <= 0)) {
      settled = true;
      const won = op.hp <= 0 || (remain <= 0 && me.hp >= op.hp);
      statusMsg = `${won ? '🏆 CHIẾN THẮNG!' : '💀 THẤT BẠI!'} ${rewardMatch(p, won)}`;
      onRefreshHud?.();
    }

    container.innerHTML = `
      <div class="ol-card" style="display:grid;gap:10px">
        <div class="ol-bar">
          <b>⚡ Phòng PvP: <span style="color:#ffd966">${esc(room.code)}</span></b>
          <small>${waiting ? 'Đang chờ đối thủ...' : `⏱ ${remain}s`}</small>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div style="padding:8px;border:1px solid #35607d;border-radius:8px;background:#0a1c28">
            <b style="color:#7ef0ff">${esc(me?.name || p.name)}</b>
            <div class="ol-hp-track"><i style="width:${myPct}%;background:linear-gradient(90deg,#1e9e6d,#5be09d)"></i></div>
            <small>${formatNumber(Math.max(0, me?.hp || 0))} / ${formatNumber(me?.maxHp || 1)}${me?.guard ? ' · 🛡 Hộ Thể' : ''}</small>
          </div>
          <div style="padding:8px;border:1px solid #7d3535;border-radius:8px;background:#241114">
            <b style="color:#ff9e9e">${esc(op?.name || 'Đang chờ...')}</b>
            <div class="ol-hp-track"><i style="width:${opPct}%"></i></div>
            <small>${op ? `${formatNumber(Math.max(0, op.hp || 0))} / ${formatNumber(op.maxHp || 1)}${op.guard ? ' · 🛡' : ''}` : 'Gửi mã phòng cho bạn bè'}</small>
          </div>
        </div>
        ${room.lastLog ? `<div class="ol-note">${esc(room.lastLog)}</div>` : ''}
        ${statusMsg ? `<div class="ol-note" style="border-color:#5be09d;color:#d6ffea">${esc(statusMsg)}</div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
          <button type="button" class="ui-btn-sm gold" data-pvp-act="basic" ${waiting || settled ? 'disabled' : ''}>⚔ Đánh Thường</button>
          <button type="button" class="ui-btn-sm red" data-pvp-act="skill" ${waiting || settled ? 'disabled' : ''}>✦ Tuyệt Kỹ</button>
          <button type="button" class="ui-btn-sm" data-pvp-act="guard" ${waiting || settled ? 'disabled' : ''}>🛡 Hộ Thể</button>
        </div>
        <button type="button" class="ui-btn-sm" id="pvp-leave">${settled ? 'Về sảnh PvP' : 'Rời phòng'}</button>
      </div>
    `;

    container.querySelector('#pvp-leave')?.addEventListener('click', leave);
    container.querySelectorAll('[data-pvp-act]').forEach((btn) => {
      btn.addEventListener('click', () => performAction(btn.dataset.pvpAct));
    });
  };

  const performAction = async (act) => {
    if (!room || !room.guest || settled) return;
    const now = Date.now();
    if (now - lastActionAt < 900) return;
    lastActionAt = now;

    const opKey = myRole === 'host' ? 'guest' : 'host';
    const meKey = myRole === 'host' ? 'host' : 'guest';
    const me = { ...room[meKey] };
    const op = { ...room[opKey] };

    if (act === 'guard') {
      me.guard = true;
      room.lastLog = `${me.name} kích hoạt Hộ Thể Kim Chung (-65% sát thương đòn kế)!`;
    } else {
      const mult = act === 'skill' ? 1.85 : 1.0;
      let dmg = Math.max(120, Math.round((me.atk * 2.4 * mult) * (0.9 + Math.random() * 0.25)));
      if (op.guard) {
        dmg = Math.round(dmg * 0.35);
        op.guard = false;
      }
      op.hp = Math.max(0, op.hp - dmg);
      me.guard = false;
      room.lastLog = `${me.name} tung ${act === 'skill' ? 'Tuyệt Kỹ' : 'Đánh Thường'} gây ${formatNumber(dmg)} sát thương!`;
    }

    room[meKey] = me;
    room[opKey] = op;
    if (_sdk && _activeRoomCode && !room._mock) {
      await _sdk.rtdbMod.set(_sdk.rtdbMod.ref(_sdk.db, `pvpRooms/${_activeRoomCode}`), room).catch(() => {});
    } else {
      drawMatch();
    }
  };

  const subscribeRoom = (code) => {
    cleanupRoomListeners();
    if (!_sdk) return;
    const rRef = _sdk.rtdbMod.ref(_sdk.db, `pvpRooms/${code}`);
    const unsub = _sdk.rtdbMod.onValue(rRef, (snap) => {
      const val = snap.val();
      if (!val) {
        statusMsg = 'Phòng đã đóng.';
        drawLobby();
        return;
      }
      room = val;
      drawMatch();
    });
    _unsubs.push(unsub);
  };

  const createRoom = async (mock = false) => {
    settled = false;
    statusMsg = '';
    const code = makeRoomCode();
    const maxHp = Math.max(3000, Math.round(st.maxHp * 3.2));
    const sdk = mock ? null : await initRtdb();
    if (sdk && sdk.auth.currentUser) {
      myUid = sdk.auth.currentUser.uid;
      myRole = 'host';
      _activeRoomCode = code;
      room = {
        code,
        host: { uid: myUid, name: p.name || 'Chủ Phòng', hp: maxHp, maxHp, atk: st.atk || 200, guard: false },
        guest: null,
        startedAt: 0,
        lastLog: 'Đã tạo phòng PvP realtime. Chia sẻ mã cho bạn bè!',
        createdAt: Date.now()
      };
      const rRef = sdk.rtdbMod.ref(sdk.db, `pvpRooms/${code}`);
      try { await sdk.rtdbMod.onDisconnect(rRef).remove(); } catch {}
      await sdk.rtdbMod.set(rRef, room).catch(() => {});
      subscribeRoom(code);
      drawMatch();
      return;
    }
    // Chế độ Mock local để thử ngay khi chưa có bạn cùng phòng
    myRole = 'host';
    room = {
      _mock: true,
      code,
      host: { uid: 'me', name: p.name || 'Bạn', hp: maxHp, maxHp, atk: st.atk || 200, guard: false },
      guest: { uid: 'bot', name: 'Kiếm Khách Thử Nghiệm', hp: Math.round(maxHp * 0.92), maxHp: Math.round(maxHp * 0.92), atk: Math.round((st.atk || 200) * 0.9), guard: false },
      startedAt: Date.now(),
      lastLog: 'Đang đấu thử PvP (Mock Mode — đăng nhập Firebase để đấu người thật).'
    };
    mockTimer = setInterval(() => {
      if (!room || settled) { clearInterval(mockTimer); return; }
      const raw = Math.max(100, Math.round(room.guest.atk * 1.9 * (0.85 + Math.random() * 0.3)));
      let dmg = raw;
      if (room.host.guard) { dmg = Math.round(raw * 0.35); room.host.guard = false; }
      room.host.hp = Math.max(0, room.host.hp - dmg);
      room.lastLog = `${room.guest.name} phản công gây ${formatNumber(dmg)} sát thương!`;
      drawMatch();
    }, 2400);
    drawMatch();
  };

  const joinRoomByCode = async (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (code.length < 3) { statusMsg = 'Nhập mã phòng hợp lệ (4 ký tự).'; return drawLobby(); }
    const sdk = await initRtdb();
    if (!sdk || !sdk.auth.currentUser) {
      statusMsg = 'Chưa đăng nhập Firebase — dùng nút Đấu thử PvP để trải nghiệm.';
      return drawLobby();
    }
    myUid = sdk.auth.currentUser.uid;
    const rRef = sdk.rtdbMod.ref(sdk.db, `pvpRooms/${code}`);
    const snap = await sdk.rtdbMod.get(rRef).catch(() => null);
    const val = snap?.val();
    if (!val) { statusMsg = `Không tìm thấy phòng ${code}.`; return drawLobby(); }
    if (val.guest && val.guest.uid !== myUid) { statusMsg = `Phòng ${code} đã đủ 2 người.`; return drawLobby(); }
    const maxHp = Math.max(3000, Math.round(st.maxHp * 3.2));
    val.guest = { uid: myUid, name: p.name || 'Khách', hp: maxHp, maxHp, atk: st.atk || 200, guard: false };
    val.startedAt = Date.now();
    val.lastLog = `${p.name || 'Đạo Hữu'} đã vào đài — KHAI CHIẾN!`;
    await sdk.rtdbMod.set(rRef, val).catch(() => {});
    _activeRoomCode = code;
    myRole = 'guest';
    settled = false;
    room = val;
    subscribeRoom(code);
    drawMatch();
  };

  const drawLobby = () => {
    container.innerHTML = `
      <div class="ol-card" style="display:grid;gap:10px">
        <b style="color:#ffe28a">⚡ Lôi Đài PvP Người-Với-Người Realtime</b>
        <small style="color:#a9c4d6">Đồng bộ trực tiếp qua Firebase RTDB · Thắng nhận +35 Điểm Lôi Đài, +120 Ngọc & Tu Vi.</small>
        ${statusMsg ? `<div class="ol-note">${esc(statusMsg)}</div>` : ''}
        <div class="ol-bar" style="gap:6px">
          <button type="button" class="ui-btn-sm gold" id="pvp-create">+ Tạo Phòng Realtime</button>
          <button type="button" class="ui-btn-sm" id="pvp-mock">⚔ Đấu thử (Local)</button>
        </div>
        <div class="ol-bar" style="gap:6px">
          <input id="pvp-code-in" class="ol-input" maxlength="6" placeholder="Nhập mã phòng (VD: MK4P)...">
          <button type="button" class="ui-btn-sm red" id="pvp-join">Vào Phòng</button>
        </div>
      </div>
    `;
    container.querySelector('#pvp-create')?.addEventListener('click', () => createRoom(false));
    container.querySelector('#pvp-mock')?.addEventListener('click', () => createRoom(true));
    container.querySelector('#pvp-join')?.addEventListener('click', () => joinRoomByCode(container.querySelector('#pvp-code-in').value));
  };

  drawLobby();
}
