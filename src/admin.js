// Trang Quản Trị 2.0 (admin.html) cho Mặc Kiếm Lưu Vân
// Tính năng: Cảnh báo Anti-Cheat, Backup/Restore JSON & Snapshot, Tickets + Gửi thư đền bù,
//            World Chat GM (ghim/xóa/mute), Công tắc Boss Thế Giới thử nghiệm & Quản lý Giftcode.
// Tự động chạy Mock Mode an toàn khi chạy local chưa đăng nhập / chưa có Firebase.
import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebaseConfig.js';

const FB_VER = '10.12.5';
const MOCK_CFG_KEY = 'mklv_mock_server_cfg_v1';
const MOCK_TICKETS_KEY = 'mklv_mock_tickets_v1';
const MOCK_CHAT_KEY = 'mklv_mock_world_chat_v2';
const MOCK_MAILS_KEY = 'mklv_mock_mails_v1';
const MOCK_CODES_KEY = 'mklv_mock_giftcodes_v1';
const MOCK_PLAYERS_KEY = 'mklv_mock_admin_players_v1';
const MOCK_LOGS_KEY = 'mklv_mock_audit_logs_v1';

const $ = (s) => document.querySelector(s);
let _sdk = null;
let _activeTab = 'stats';

function readJson(k, fb) {
  try { return JSON.parse(localStorage.getItem(k) || 'null') ?? fb; } catch { return fb; }
}
function writeJson(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
}
function toast(msg, err = false) {
  const el = $('#adm-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('err', err);
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), 3800);
}
function fmtTime(ts) {
  return ts ? new Date(ts).toLocaleString('vi-VN') : '—';
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function getFs() {
  if (!isFirebaseConfigured()) return null;
  if (_sdk) return _sdk;
  try {
    const [appMod, authMod, dbMod] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore.js`)
    ]);
    const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    const auth = authMod.getAuth(app);
    const db = dbMod.getFirestore(app);
    _sdk = { auth, authMod, db, dbMod };
    return _sdk;
  } catch {
    return null;
  }
}

function getMockPlayers() {
  const seed = readJson(MOCK_PLAYERS_KEY, null);
  if (Array.isArray(seed) && seed.length) return seed;
  const fresh = [
    {
      uid: 'demo_suspect_1',
      name: 'Hắc Phong',
      realmName: 'Trúc Cơ · Tầng 3',
      jade: 98000,
      nguyenBao: 6600,
      exp: 640000,
      cp: 42000,
      banned: false,
      muted: false,
      flaggedOk: false,
      dailySnapshot: { jade: 2000, exp: 50000, cp: 8500 },
      lastBackup: null
    },
    {
      uid: 'demo_normal_2',
      name: 'Lăng Nhược Khê',
      realmName: 'Kim Đan · Tầng 1',
      jade: 3400,
      nguyenBao: 2750,
      exp: 82000,
      cp: 16200,
      banned: false,
      muted: false,
      flaggedOk: false,
      dailySnapshot: { jade: 2900, exp: 76000, cp: 15800 },
      lastBackup: null
    }
  ];
  writeJson(MOCK_PLAYERS_KEY, fresh);
  return fresh;
}

function getConfig() {
  return readJson(MOCK_CFG_KEY, {
    antiCheat: { jadeDelta: 20000, expDelta: 200000, cpDelta: 15000 },
    pinnedChat: '',
    bossTestOpen: false
  });
}

async function saveConfig(cfg) {
  writeJson(MOCK_CFG_KEY, cfg);
  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    try {
      await sdk.dbMod.setDoc(sdk.dbMod.doc(sdk.db, 'server_config', 'runtime'), {
        ...cfg,
        updatedAt: Date.now()
      }, { merge: true });
    } catch {}
  }
}

function logAudit(action, targetUid, detail) {
  const logs = readJson(MOCK_LOGS_KEY, []);
  logs.unshift({ action, targetUid, detail, ts: Date.now() });
  writeJson(MOCK_LOGS_KEY, logs.slice(0, 100));
}

async function sendMailToPlayer(toUid, title, body, rewards = {}) {
  const mail = {
    scope: toUid === 'all' ? 'all' : 'user',
    toUid: toUid === 'all' ? '' : toUid,
    sender: 'GM',
    title: title || 'Thư từ GM',
    body: body || '',
    rewards: {
      jade: Number(rewards.jade) || 0,
      nguyenBao: (Number(rewards.nguyenBao) || 0) + (Number(rewards.nganBao) || 0),
      enhStone: Number(rewards.enhStone) || 0,
      pills: Number(rewards.pills) || 0
    },
    createdAt: Date.now()
  };
  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    try {
      await sdk.dbMod.addDoc(sdk.dbMod.collection(sdk.db, 'mails'), mail);
      return true;
    } catch {}
  }
  const mails = readJson(MOCK_MAILS_KEY, []);
  mails.unshift({ id: `mail_${Date.now()}`, ...mail });
  writeJson(MOCK_MAILS_KEY, mails.slice(0, 100));
  return true;
}

function downloadJson(filename, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

// ===== RENDER TABS =====
async function renderTab(tab) {
  _activeTab = tab;
  document.querySelectorAll('.adm-nav button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  const view = $('#adm-view');
  const titleMap = {
    stats: ['Thống kê tài khoản hôm nay', 'Danh sách tài khoản mới tạo và tài khoản đã vào chơi hôm nay'],
    anticheat: ['Cảnh báo Anti-Cheat', 'Quét bất thường Linh Ngọc / Tu Vi / Lực Chiến so với đầu ngày'],
    backup: ['Người chơi & Backup JSON', 'Tải bản sao lưu, tạo snapshot tự động và khôi phục an toàn'],
    tickets: ['Báo lỗi & Góp ý (Tickets)', 'Xử lý phản hồi người chơi và gửi thư đền bù thẳng về Hòm Thư'],
    chat: ['World Chat & Thông báo GM', 'Ghim dòng thông báo, phát tin [GM], xóa tin và cấm chat (Mute)'],
    ops: ['Boss Thế Giới & Giftcode', 'Công tắc mở thử Boss 12:00/20:00 và quản lý mã thưởng']
  };
  $('#adm-title').textContent = titleMap[tab][0];
  $('#adm-subtitle').textContent = titleMap[tab][1];

  const sdk = await getFs();
  const isLive = Boolean(sdk && sdk.auth.currentUser);
  const badge = $('#adm-mode-badge');
  badge.textContent = isLive ? '🟢 Đã kết nối Firestore' : '🟡 Mock Mode (Local)';
  badge.classList.toggle('live', isLive);

  if (tab === 'stats') await renderDailyStats(view);
  else if (tab === 'anticheat') renderAntiCheat(view);
  else if (tab === 'backup') renderBackup(view);
  else if (tab === 'tickets') renderTickets(view);
  else if (tab === 'chat') renderChat(view);
  else if (tab === 'ops') renderOps(view);
}

async function renderDailyStats(view) {
  const today0 = startOfTodayMs();
  const now = Date.now();
  let rows = [];
  const onlineSet = new Set();
  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    try {
      const snap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'publicProfiles'));
      rows = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
    } catch {}
    try {
      const oSnap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'onlinePlayers'));
      oSnap.forEach((d) => {
        const x = d.data() || {};
        if ((x.updatedAt || 0) >= now - 60000) onlineSet.add(d.id);
      });
    } catch {}
  } else {
    rows = getMockPlayers().map((p) => ({
      uid: p.uid,
      name: p.name,
      accountName: p.accountName || p.email || p.uid,
      realmName: p.realmName,
      cp: p.cp,
      createdAt: p.createdAt || today0 + 3600000,
      lastActiveAt: p.lastActiveAt || now
    }));
    if (rows[0]) onlineSet.add(rows[0].uid);
  }

  const createdToday = rows.filter((r) => (r.createdAt || 0) >= today0).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const activeToday = rows.filter((r) => (r.lastActiveAt || r.updatedAt || 0) >= today0).sort((a, b) => (b.lastActiveAt || b.updatedAt || 0) - (a.lastActiveAt || a.updatedAt || 0));

  const fmtAcc = (r) => {
    if (r.accountName) return r.accountName;
    if (r.email) return r.email.endsWith('@mklv.game') ? r.email.slice(0, -'@mklv.game'.length) : r.email;
    return '—';
  };

  const renderRows = (list, timeField) => list.length ? `
    <table class="adm-table">
      <thead><tr><th>Tên tài khoản</th><th>Nhân vật</th><th>Cảnh giới / LC</th><th>Thời gian</th><th>Trạng thái</th></tr></thead>
      <tbody>
        ${list.map((r) => `
          <tr>
            <td><b style="color:var(--gold)">${esc(fmtAcc(r))}</b><br><small style="color:var(--muted)">${esc(r.uid)}</small></td>
            <td><b>${esc(r.name || 'Đạo Hữu')}</b></td>
            <td>${esc(r.realmName || '—')} · LC ${(Number(r.cp) || 0).toLocaleString('vi-VN')}</td>
            <td>${fmtTime(timeField === 'created' ? r.createdAt : (r.lastActiveAt || r.updatedAt))}</td>
            <td>${onlineSet.has(r.uid) ? '<span class="ok-pill">Đang online</span>' : '<small style="color:var(--muted)">Offline</small>'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : '<p style="color:var(--muted)">Chưa có tài khoản nào trong danh sách hôm nay.</p>';

  view.innerHTML = `
    <div class="adm-card">
      <div class="adm-row" style="justify-content:space-between;margin-bottom:8px">
        <h2 style="margin:0">🆕 Tài khoản đã tạo hôm nay (${createdToday.length})</h2>
        <button id="st-refresh-btn" class="adm-btn gold">↻ Làm mới dữ liệu</button>
      </div>
      ${renderRows(createdToday, 'created')}
    </div>
    <div class="adm-card">
      <h2>🎮 Tài khoản đã chơi hôm nay (${activeToday.length})</h2>
      ${renderRows(activeToday, 'active')}
    </div>
  `;

  $('#st-refresh-btn')?.addEventListener('click', async () => {
    await refreshStatsBar();
    await renderDailyStats(view);
    toast('Đã làm mới thống kê hôm nay!');
  });
}

function renderAntiCheat(view) {
  const cfg = getConfig();
  const players = getMockPlayers();
  const flagged = players.map((p) => {
    const snap = p.dailySnapshot || { jade: p.jade, exp: p.exp, cp: p.cp };
    const dJade = (p.jade || 0) - (snap.jade || 0);
    const dExp = (p.exp || 0) - (snap.exp || 0);
    const dCp = (p.cp || 0) - (snap.cp || 0);
    const reasons = [];
    if (dJade >= cfg.antiCheat.jadeDelta) reasons.push(`Ngọc +${dJade.toLocaleString('vi-VN')}`);
    if (dExp >= cfg.antiCheat.expDelta) reasons.push(`Tu Vi +${dExp.toLocaleString('vi-VN')}`);
    if (dCp >= cfg.antiCheat.cpDelta) reasons.push(`LC +${dCp.toLocaleString('vi-VN')}`);
    return { p, reasons, dJade, dExp, dCp };
  }).filter((r) => r.reasons.length > 0 && !r.p.flaggedOk);

  view.innerHTML = `
    <div class="adm-card">
      <h2>Ngưỡng Cảnh Báo Trong Ngày</h2>
      <div class="adm-grid-3">
        <label><small>Tăng Linh Ngọc đột biến</small><input id="ac-jade" class="adm-input" type="number" value="${cfg.antiCheat.jadeDelta}"></label>
        <label><small>Tăng Tu Vi đột biến</small><input id="ac-exp" class="adm-input" type="number" value="${cfg.antiCheat.expDelta}"></label>
        <label><small>Tăng Lực Chiến đột biến</small><input id="ac-cp" class="adm-input" type="number" value="${cfg.antiCheat.cpDelta}"></label>
      </div>
      <div class="adm-row" style="margin-top:10px">
        <button id="ac-save-cfg" class="adm-btn gold">Lưu ngưỡng & Quét lại</button>
      </div>
    </div>
    <div class="adm-card">
      <h2>Danh sách bị gắn cờ đỏ (${flagged.length})</h2>
      ${flagged.length ? `
        <table class="adm-table">
          <thead><tr><th>Nhân vật</th><th>Dấu hiệu bất thường</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${flagged.map(({ p, reasons }) => `
              <tr>
                <td><b>${esc(p.name)}</b><br><small style="color:var(--muted)">${esc(p.uid)}</small></td>
                <td><span class="flag-pill">${esc(reasons.join(' · '))}</span></td>
                <td>${p.banned ? '<span class="flag-pill">Đã khóa</span>' : '<span class="ok-pill">Đang hoạt động</span>'}</td>
                <td class="adm-row">
                  <button class="adm-btn ok" data-ac-ok="${esc(p.uid)}">Đánh dấu hợp lệ</button>
                  <button class="adm-btn danger" data-ac-ban="${esc(p.uid)}">${p.banned ? 'Mở khóa' : 'Khóa ngay'}</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<p style="color:var(--muted)">Không phát hiện tài khoản nào vượt ngưỡng cảnh báo.</p>'}
    </div>
  `;

  $('#ac-save-cfg')?.addEventListener('click', async () => {
    cfg.antiCheat = {
      jadeDelta: Math.max(100, Number($('#ac-jade').value) || 20000),
      expDelta: Math.max(100, Number($('#ac-exp').value) || 200000),
      cpDelta: Math.max(100, Number($('#ac-cp').value) || 15000)
    };
    await saveConfig(cfg);
    toast('Đã lưu ngưỡng Anti-Cheat và quét lại.');
    renderAntiCheat(view);
  });
  view.querySelectorAll('[data-ac-ok]').forEach((b) => b.addEventListener('click', () => {
    const list = getMockPlayers();
    const target = list.find((x) => x.uid === b.dataset.acOk);
    if (target) { target.flaggedOk = true; writeJson(MOCK_PLAYERS_KEY, list); logAudit('anticheat_ok', target.uid, 'Đánh dấu hợp lệ'); toast(`Đã đánh dấu ${target.name} hợp lệ.`); renderAntiCheat(view); }
  }));
  view.querySelectorAll('[data-ac-ban]').forEach((b) => b.addEventListener('click', () => {
    const list = getMockPlayers();
    const target = list.find((x) => x.uid === b.dataset.acBan);
    if (target) { target.banned = !target.banned; writeJson(MOCK_PLAYERS_KEY, list); logAudit('ban_toggle', target.uid, `banned=${target.banned}`); toast(target.banned ? `Đã khóa tài khoản ${target.name}!` : `Đã mở khóa ${target.name}.`); renderAntiCheat(view); }
  }));
}

function renderBackup(view) {
  const players = getMockPlayers();
  view.innerHTML = `
    <div class="adm-card">
      <h2>Quản lý Người chơi, Backup JSON & Snapshot</h2>
      <p style="color:var(--muted);font-size:13px;margin-top:0">Trước khi sửa Linh Ngọc / Nguyên Bảo / chỉ số, hệ thống tự lưu bản <b>Last Snapshot</b> để hoàn tác ngay nếu nhầm.</p>
      <table class="adm-table">
        <thead><tr><th>Nhân vật</th><th>2 Tiền tệ / LC</th><th>Snapshot gần nhất</th><th>Hành động</th></tr></thead>
        <tbody>
          ${players.map((p) => `
            <tr>
              <td><b>${esc(p.name)}</b><br><small style="color:var(--muted)">${esc(p.realmName)} · ${esc(p.uid)}</small></td>
              <td>
                <span style="color:#8fffe8">${(p.jade || 0).toLocaleString('vi-VN')} Ngọc</span> ·
                <span style="color:#ffe07c">${((p.nguyenBao || 0) + (p.nganBao || 0)).toLocaleString('vi-VN')} Nguyên Bảo</span><br>
                <small style="color:var(--muted)">LC ${(p.cp || 0).toLocaleString('vi-VN')}</small>
              </td>
              <td>${p.lastBackup ? fmtTime(p.lastBackup.savedAt) : 'Chưa có'}</td>
              <td class="adm-row">
                <button class="adm-btn gold" data-dl="${esc(p.uid)}">⬇ JSON</button>
                <button class="adm-btn" data-add-curr="jade" data-add-amt="100" data-uid="${esc(p.uid)}">+100 Ngọc</button>
                <button class="adm-btn" data-add-curr="nguyenBao" data-add-amt="1000" data-uid="${esc(p.uid)}">+1K Nguyên</button>
                <button class="adm-btn ok" data-restore="${esc(p.uid)}" ${p.lastBackup ? '' : 'disabled'}>↩ Khôi phục</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <div class="adm-card">
      <h2>Khôi phục trực tiếp từ file JSON</h2>
      <div class="adm-row">
        <input id="bk-file" type="file" accept=".json,application/json" class="adm-input" style="max-width:320px">
        <button id="bk-import" class="adm-btn gold">Nhập & Khôi phục</button>
      </div>
    </div>
  `;

  view.querySelectorAll('[data-dl]').forEach((b) => b.addEventListener('click', () => {
    const p = getMockPlayers().find((x) => x.uid === b.dataset.dl);
    if (!p) return;
    downloadJson(`backup_${p.uid}_${Date.now()}.json`, p);
    toast(`Đã tải JSON backup cho ${p.name}.`);
  }));
  view.querySelectorAll('[data-add-curr]').forEach((b) => b.addEventListener('click', () => {
    const list = getMockPlayers();
    const p = list.find((x) => x.uid === b.dataset.uid);
    if (!p) return;
    const key = b.dataset.addCurr;
    const amt = Number(b.dataset.addAmt) || 0;
    const labelMap = { jade: 'Linh Ngọc', nguyenBao: 'Nguyên Bảo' };
    // Tự động lưu Last Snapshot trước khi ghi đè
    p.lastBackup = { jade: p.jade || 0, nguyenBao: (p.nguyenBao || 0) + (p.nganBao || 0), exp: p.exp, cp: p.cp, savedAt: Date.now() };
    p[key] = (p[key] || 0) + amt;
    delete p.nganBao;
    writeJson(MOCK_PLAYERS_KEY, list);
    logAudit(`edit_${key}`, p.uid, `+${amt} ${labelMap[key] || key} (đã lưu snapshot)`);
    toast(`Đã cộng +${amt.toLocaleString('vi-VN')} ${labelMap[key] || key} cho ${p.name} (đã tự lưu Snapshot).`);
    renderBackup(view);
  }));
  view.querySelectorAll('[data-restore]').forEach((b) => b.addEventListener('click', () => {
    const list = getMockPlayers();
    const p = list.find((x) => x.uid === b.dataset.restore);
    if (!p || !p.lastBackup) return;
    p.jade = p.lastBackup.jade ?? p.jade;
    p.nguyenBao = p.lastBackup.nguyenBao ?? p.nguyenBao ?? 0;
    delete p.nganBao;
    p.exp = p.lastBackup.exp;
    p.cp = p.lastBackup.cp;
    p.lastBackup = null;
    writeJson(MOCK_PLAYERS_KEY, list);
    logAudit('restore_snapshot', p.uid, 'Khôi phục từ Last Snapshot');
    toast(`Đã khôi phục ${p.name} về bản Snapshot trước đó!`);
    renderBackup(view);
  }));
  $('#bk-import')?.addEventListener('click', async () => {
    const f = $('#bk-file')?.files?.[0];
    if (!f) return toast('Hãy chọn file .json trước.', true);
    try {
      const data = JSON.parse(await f.text());
      if (!data.uid) return toast('File JSON thiếu trường uid.', true);
      const list = getMockPlayers();
      const idx = list.findIndex((x) => x.uid === data.uid);
      if (idx >= 0) list[idx] = { ...list[idx], ...data };
      else list.push(data);
      writeJson(MOCK_PLAYERS_KEY, list);
      toast(`Đã khôi phục dữ liệu ${data.name || data.uid} từ file JSON!`);
      renderBackup(view);
    } catch {
      toast('File JSON không hợp lệ.', true);
    }
  });
}

async function renderTickets(view) {
  let tickets = readJson(MOCK_TICKETS_KEY, []);
  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    try {
      const snap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'tickets'));
      tickets = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } catch {}
  }
  view.innerHTML = `
    <div class="adm-card">
      <h2>Danh sách Báo lỗi & Góp ý (${tickets.length})</h2>
      ${tickets.length ? tickets.map((t) => `
        <div class="adm-card" style="background:var(--panel-2)">
          <div class="adm-row" style="justify-content:space-between">
            <b>${esc(t.name)} <small style="color:var(--muted)">(${esc(t.realmName)} · ${esc(t.uid)})</small></b>
            <span class="adm-badge">${esc(t.status || 'new')} · ${fmtTime(t.createdAt)}</span>
          </div>
          <p style="margin:8px 0">${esc(t.message)}</p>
          <small style="color:var(--muted)">Thiết bị: ${esc(t.device || '—')}</small>
          <div class="adm-row" style="margin-top:10px">
            <select class="adm-select" style="max-width:150px" data-tk-status="${esc(t.id)}">
              <option value="new" ${t.status === 'new' ? 'selected' : ''}>Mới</option>
              <option value="processing" ${t.status === 'processing' ? 'selected' : ''}>Đang xử lý</option>
              <option value="done" ${t.status === 'done' ? 'selected' : ''}>Đã xong</option>
            </select>
            <input class="adm-input" style="max-width:220px" placeholder="Lời nhắn phản hồi..." id="tk-reply-${esc(t.id)}" value="${esc(t.reply || '')}">
            <input class="adm-input" style="max-width:95px" type="number" placeholder="Linh Ngọc" id="tk-jade-${esc(t.id)}" value="80">
            <input class="adm-input" style="max-width:110px" type="number" placeholder="Nguyên Bảo" id="tk-nguyen-${esc(t.id)}" value="700">
            <button class="adm-btn gold" data-tk-send="${esc(t.id)}" data-tk-uid="${esc(t.uid)}">Gửi thư + đền bù</button>
          </div>
        </div>
      `).join('') : '<p style="color:var(--muted)">Chưa có phiếu báo lỗi nào.</p>'}
    </div>
  `;

  view.querySelectorAll('[data-tk-send]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.tkSend;
    const toUid = b.dataset.tkUid;
    const reply = $(`#tk-reply-${id}`)?.value || 'Cảm ơn đạo hữu đã báo lỗi!';
    const jade = Number($(`#tk-jade-${id}`)?.value) || 0;
    const nguyenBao = Number($(`#tk-nguyen-${id}`)?.value) || 0;
    const status = view.querySelector(`[data-tk-status="${id}"]`)?.value || 'done';
    await sendMailToPlayer(toUid, 'Phản hồi & Đền bù từ GM', reply, { jade, nguyenBao, enhStone: (jade || nguyenBao) ? 10 : 0 });
    const arr = readJson(MOCK_TICKETS_KEY, []);
    const row = arr.find((x) => x.id === id);
    if (row) { row.status = status; row.reply = reply; writeJson(MOCK_TICKETS_KEY, arr); }
    logAudit('ticket_reply', toUid, `jade=${jade},nguyen=${nguyenBao}`);
    toast(`Đã gửi thư: ${jade} Ngọc · ${nguyenBao} Nguyên Bảo!`);
    renderTickets(view);
  }));
}

function renderChat(view) {
  const cfg = getConfig();
  const msgs = readJson(MOCK_CHAT_KEY, []);
  view.innerHTML = `
    <div class="adm-card">
      <h2>Ghim Thông Báo Đầu Khung Chat</h2>
      <div class="adm-row">
        <input id="gm-pin" class="adm-input" style="flex:1" placeholder="Nội dung ghim cố định..." value="${esc(cfg.pinnedChat || '')}">
        <button id="gm-pin-save" class="adm-btn gold">Lưu dòng ghim</button>
      </div>
    </div>
    <div class="adm-card">
      <h2>Phát Thông Báo [GM] Toàn Server</h2>
      <div class="adm-row">
        <input id="gm-msg" class="adm-input" style="flex:1" placeholder="Nhập thông báo GM...">
        <button id="gm-msg-send" class="adm-btn gold">Phát [GM]</button>
      </div>
    </div>
    <div class="adm-card">
      <h2>Tin nhắn gần đây (${msgs.length})</h2>
      ${msgs.slice().reverse().map((m, i) => `
        <div class="chat-item ${m.kind === 'gm' ? 'is-gm' : ''}">
          <div><b>[${esc(m.kind === 'gm' ? 'GM' : m.kind === 'system' ? 'Thiên Đạo' : (m.realmName || 'Tu Sĩ'))}] ${esc(m.name)}:</b> ${esc(m.text)}</div>
          <div class="adm-row">
            <button class="adm-btn danger" data-del-msg="${esc(m.id)}">Xóa</button>
            ${m.kind === 'player' ? `<button class="adm-btn" data-mute="${esc(m.uid)}">Mute</button>` : ''}
          </div>
        </div>
      `).join('') || '<p style="color:var(--muted)">Chưa có tin nhắn.</p>'}
    </div>
  `;

  $('#gm-pin-save')?.addEventListener('click', async () => {
    cfg.pinnedChat = $('#gm-pin').value.trim();
    await saveConfig(cfg);
    toast('Đã cập nhật dòng ghim World Chat.');
  });
  $('#gm-msg-send')?.addEventListener('click', async () => {
    const text = $('#gm-msg').value.trim();
    if (!text) return;
    const arr = readJson(MOCK_CHAT_KEY, []);
    const payload = { id: `gm_${Date.now()}`, uid: 'gm', name: 'GM', realmName: '', kind: 'gm', channel:'world', text:text.slice(0,120), ts: Date.now(), deleted: false };
    arr.push(payload);
    writeJson(MOCK_CHAT_KEY, arr.slice(-50));
    const sdk = await getFs();
    if (sdk && sdk.auth.currentUser) {
      try { await sdk.dbMod.addDoc(sdk.dbMod.collection(sdk.db, 'world_chat_v3'), payload); } catch {}
    }
    toast('Đã phát thông báo [GM]!');
    renderChat(view);
  });
  view.querySelectorAll('[data-del-msg]').forEach((b) => b.addEventListener('click', () => {
    const arr = readJson(MOCK_CHAT_KEY, []).filter((m) => m.id !== b.dataset.delMsg);
    writeJson(MOCK_CHAT_KEY, arr);
    toast('Đã xóa tin nhắn.');
    renderChat(view);
  }));
  view.querySelectorAll('[data-mute]').forEach((b) => b.addEventListener('click', () => {
    const list = getMockPlayers();
    const p = list.find((x) => x.uid === b.dataset.mute);
    if (p) { p.muted = !p.muted; writeJson(MOCK_PLAYERS_KEY, list); }
    logAudit('mute_player', b.dataset.mute, 'Toggle mute');
    toast(`Đã cập nhật trạng thái Mute cho ${b.dataset.mute}.`);
  }));
}

function renderOps(view) {
  const cfg = getConfig();
  const codes = readJson(MOCK_CODES_KEY, {
    MACKIEM2026: { active: true, maxUses: 9999, usedCount: 0, rewards: { jade: 190, nguyenBao: 800, enhStone: 20, pills: 8 } }
  });
  view.innerHTML = `
    <div class="adm-card">
      <h2>Công Tắc Boss Thế Giới (Mở Thử Nghiệm)</h2>
      <p style="color:var(--muted);font-size:13px">Lịch tự động: <b>12:00</b> & <b>20:00</b> hằng ngày (kéo dài 30 phút).</p>
      <button id="ops-boss-toggle" class="adm-btn ${cfg.bossTestOpen ? 'danger' : 'ok'}">
        ${cfg.bossTestOpen ? '⏹ Tắt mở thử Boss Thế Giới' : '▶ Mở thử Boss Thế Giới NGAY'}
      </button>
    </div>
    <div class="adm-card">
      <h2>Tạo Giftcode Mới</h2>
      <div class="adm-grid-3">
        <input id="gc-code" class="adm-input" placeholder="Mã (VD: VIP999)">
        <input id="gc-jade" class="adm-input" type="number" placeholder="Linh Ngọc" value="150">
        <input id="gc-nguyen" class="adm-input" type="number" placeholder="Nguyên Bảo" value="800">
        <input id="gc-stone" class="adm-input" type="number" placeholder="Đá Cường Hóa" value="20">
      </div>
      <div class="adm-row" style="margin-top:10px">
        <button id="gc-add" class="adm-btn gold">+ Tạo / Cập nhật Giftcode</button>
      </div>
      <table class="adm-table" style="margin-top:12px">
        <thead><tr><th>Mã</th><th>Phần thưởng</th><th>Đã dùng</th><th>Trạng thái</th></tr></thead>
        <tbody>
          ${Object.entries(codes).map(([k, v]) => `
            <tr>
              <td><b>${esc(k)}</b></td>
              <td>${v.rewards?.jade || 0} Ngọc · ${((v.rewards?.nguyenBao || 0) + (v.rewards?.nganBao || 0))} Nguyên · ${v.rewards?.enhStone || 0} Đá · ${v.rewards?.pills || 0} Đan</td>
              <td>${v.usedCount || 0} / ${v.maxUses || '∞'}</td>
              <td><button class="adm-btn ${v.active ? 'ok' : 'danger'}" data-gc-toggle="${esc(k)}">${v.active ? 'Đang mở' : 'Đã đóng'}</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  $('#ops-boss-toggle')?.addEventListener('click', async () => {
    cfg.bossTestOpen = !cfg.bossTestOpen;
    await saveConfig(cfg);
    toast(cfg.bossTestOpen ? 'Đã MỞ THỬ Boss Thế Giới!' : 'Đã tắt mở thử Boss Thế Giới.');
    renderOps(view);
  });
  $('#gc-add')?.addEventListener('click', () => {
    const code = $('#gc-code').value.trim().toUpperCase();
    if (code.length < 3) return toast('Mã phải từ 3 ký tự trở lên.', true);
    codes[code] = {
      active: true,
      expiresAt: Date.now() + 86400000 * 90,
      maxUses: 9999,
      usedCount: codes[code]?.usedCount || 0,
      rewards: {
        jade: Number($('#gc-jade').value) || 0,
        nguyenBao: Number($('#gc-nguyen').value) || 0,
        enhStone: Number($('#gc-stone').value) || 0,
        pills: 5
      }
    };
    writeJson(MOCK_CODES_KEY, codes);
    toast(`Đã tạo Giftcode ${code}!`);
    renderOps(view);
  });
  view.querySelectorAll('[data-gc-toggle]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.gcToggle;
    if (codes[k]) { codes[k].active = !codes[k].active; writeJson(MOCK_CODES_KEY, codes); renderOps(view); }
  }));
}

document.querySelectorAll('.adm-nav button').forEach((btn) => {
  btn.addEventListener('click', () => renderTab(btn.dataset.tab));
});

const ADMIN_SESSION_KEY = 'mklv_admin_auth';
function startOfTodayMs() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

async function refreshStatsBar() {
  const today0 = startOfTodayMs();
  const now = Date.now();
  let total = 0;
  let newToday = 0;
  let activeToday = 0;
  let online = 0;

  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    try {
      const snap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'publicProfiles'));
      total = snap.size;
      snap.forEach((d) => {
        const x = d.data() || {};
        const created = x.createdAt || 0;
        const active = x.lastActiveAt || x.updatedAt || 0;
        if (created >= today0) newToday++;
        if (active >= today0) activeToday++;
      });
    } catch {}
    try {
      const oSnap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'onlinePlayers'));
      oSnap.forEach((d) => {
        const x = d.data() || {};
        if ((x.updatedAt || 0) >= now - 60000) online++;
        if ((x.updatedAt || 0) >= today0 && activeToday < total) activeToday = Math.max(activeToday, online);
      });
    } catch {}
  } else {
    const list = getMockPlayers();
    total = list.length;
    newToday = list.filter((p) => (p.createdAt || today0) >= today0).length;
    activeToday = list.filter((p) => (p.lastActiveAt || today0) >= today0).length;
    online = list.length ? 1 : 0;
  }

  const set = (id, v) => { const el = $(id); if (el) el.textContent = Number(v || 0).toLocaleString('vi-VN'); };
  set('#st-total', total);
  set('#st-new-today', newToday);
  set('#st-active-today', activeToday);
  set('#st-online', online);
}

function showAdminShell(show) {
  $('#adm-login-gate')?.classList.toggle('hidden', show);
  $('#adm-shell')?.classList.toggle('hidden', !show);
  if (show) {
    renderTab(_activeTab);
    refreshStatsBar();
  }
}

function normalizeEmail(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return '';
  if (s.includes('@')) return s;
  const safe = s.replace(/[^a-z0-9._-]/g, '');
  return safe.length >= 3 ? `${safe}@mklv.game` : '';
}

// Xác minh quyền Admin trực tiếp từ Firestore (admins/{uid} hoặc gameAdmins/{uid} có enabled: true)
async function checkIsAdminDoc(sdk, uid) {
  if (!sdk || !uid) return { ok: false, reason: 'no-session' };
  let sawPermDenied = false;
  for (const col of ['admins', 'gameAdmins']) {
    try {
      const snap = await sdk.dbMod.getDoc(sdk.dbMod.doc(sdk.db, col, uid));
      if (snap.exists() && snap.data()?.enabled === true) return { ok: true, col };
    } catch (err) {
      if (String(err?.code || '').includes('permission-denied')) sawPermDenied = true;
    }
  }
  return { ok: false, reason: sawPermDenied ? 'permission-denied' : 'missing-admin-doc' };
}

function friendlyAdminLoginErr(err, email) {
  const code = String(err?.code || err?.message || '');
  if (code.includes('invalid-credential') || code.includes('user-not-found') || code.includes('wrong-password')) {
    return `Sai mật khẩu hoặc chưa tạo tài khoản "${email}" trong Firebase Authentication → Users.`;
  }
  if (code.includes('too-many-requests')) {
    return 'Thử sai quá nhiều lần, vui lòng đợi vài phút rồi thử lại.';
  }
  if (code.includes('network-request-failed')) {
    return 'Lỗi mạng, không kết nối được Firebase.';
  }
  if (code.includes('unauthorized-domain')) {
    return 'Domain hiện tại chưa có trong Firebase Authentication → Settings → Authorized domains.';
  }
  return `Lỗi đăng nhập Firebase: ${code || 'không rõ'}`;
}

$('#adm-login-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const userRaw = $('#adm-login-user').value.trim();
  const pass = $('#adm-login-pass').value;
  const errEl = $('#adm-login-err');
  errEl.classList.add('hidden');

  const sdk = await getFs();
  const email = normalizeEmail(userRaw);
  if (!sdk) {
    errEl.textContent = 'Chưa kết nối được Firebase Auth.';
    errEl.classList.remove('hidden');
    return;
  }
  if (!email || !pass) {
    errEl.textContent = 'Vui lòng nhập tài khoản và mật khẩu Firebase!';
    errEl.classList.remove('hidden');
    return;
  }

  try {
    const cred = await sdk.authMod.signInWithEmailAndPassword(sdk.auth, email, pass);
    const check = await checkIsAdminDoc(sdk, cred.user.uid);
    if (!check.ok) {
      try { await sdk.authMod.signOut(sdk.auth); } catch {}
      try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch {}
      errEl.textContent = check.reason === 'permission-denied'
        ? `Firestore Rules đang chặn đọc admins/${cred.user.uid}. Hãy cập nhật & Publish tab Rules theo file firestore.rules.`
        : `Tài khoản chưa được cấp quyền Admin (cần tạo admins/${cred.user.uid} với enabled: true trong Firestore).`;
      errEl.classList.remove('hidden');
      return;
    }
    try { sessionStorage.setItem(ADMIN_SESSION_KEY, '1'); } catch {}
    showAdminShell(true);
  } catch (err) {
    try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch {}
    errEl.textContent = friendlyAdminLoginErr(err, email);
    errEl.classList.remove('hidden');
  }
});

$('#adm-logout-btn')?.addEventListener('click', async () => {
  try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch {}
  const sdk = await getFs();
  if (sdk) {
    try { await sdk.authMod.signOut(sdk.auth); } catch {}
  }
  showAdminShell(false);
});

// Luôn xác thực lại phiên Firebase & quyền admins/{uid} khi mở trang (không tin sessionStorage một mình)
(async () => {
  const sdk = await getFs();
  if (!sdk) {
    try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch {}
    showAdminShell(false);
    return;
  }
  const waitUser = () => new Promise((resolve) => {
    if (sdk.auth.currentUser) return resolve(sdk.auth.currentUser);
    const unsub = sdk.auth.onAuthStateChanged((u) => {
      unsub();
      resolve(u || null);
    });
    setTimeout(() => { try { unsub(); } catch {} resolve(sdk.auth.currentUser || null); }, 2500);
  });
  const user = await waitUser();
  const check = user ? await checkIsAdminDoc(sdk, user.uid) : { ok: false };
  if (!check.ok) {
    try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch {}
    showAdminShell(false);
    return;
  }
  try { sessionStorage.setItem(ADMIN_SESSION_KEY, '1'); } catch {}
  showAdminShell(true);
})();
