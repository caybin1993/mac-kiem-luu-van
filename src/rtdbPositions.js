// Module đồng bộ vị trí người chơi realtime bằng Firebase Realtime Database (RTDB)
// Thiết kế tách biệt khỏi Firestore:
//   - RTDB chỉ gửi gói tin siêu nhẹ { x, y, dir, anim } qua nhánh rooms/{roomId}/positions/{playerId}
//   - Firestore giữ lại dữ liệu ít thay đổi (túi đồ, trang bị, Vạn Binh Các, chỉ số, chat, đăng nhập 1 máy)
//   - Dùng dynamic import CDN Firebase Web SDK v10.12.5 để giữ zero-dependency và tương thích smoke-test Node.
import { FIREBASE_CONFIG, isRtdbConfigured } from './firebaseConfig.js';

const FB_VER = '10.12.5';
const SEND_INTERVAL_MS = 80; // Throttle 80ms (~12.5 lần/giây, nằm trong ngưỡng 66–100ms)
const SMOOTH_SPEED = 13;     // Hệ số mượt cho hàm mũ 1 - Math.exp(-SMOOTH_SPEED * dt)
const SNAP_DISTANCE = 150;   // Nếu lệch > 150px (dịch chuyển/mới vào map) thì gán thẳng, không kéo trượt
const MAX_DT = 0.05;         // Chặn dt tối đa 0.05s để tránh nhân vật nhảy vọt khi đổi tab
const TAB_PID_KEY = 'mklv_tab_pid';

let _rtdbSdk = null;
let _rtdbInitPromise = null;
let _currentRoomId = null;
let _currentPlayerId = null;
let _myPosRef = null;
let _roomPosRef = null;
let _unsubs = [];

// Bảng trạng thái người chơi khác trong phòng hiện tại:
// playerId -> { id, x, y, targetX, targetY, dir, anim, walkPhase, updatedAt }
const _remotes = new Map();

// Bộ nhớ đệm lần gửi cuối cùng để tránh gửi lại dữ liệu trùng lặp
let _lastSendAt = 0;
let _lastSentKey = '';

// Tạo hoặc lấy playerId: ưu tiên authUser.uid, nếu chưa đăng nhập (hoặc test 2 tab) thì dùng ID riêng theo tab
export function getPlayerId(authUser = null) {
  if (authUser && authUser.uid) return String(authUser.uid);
  try {
    if (typeof sessionStorage !== 'undefined') {
      let tid = sessionStorage.getItem(TAB_PID_KEY);
      if (!tid) {
        tid = (typeof crypto !== 'undefined' && crypto.randomUUID)
          ? crypto.randomUUID()
          : `tab_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem(TAB_PID_KEY, tid);
      }
      return tid;
    }
  } catch {}
  if (!_currentPlayerId) {
    _currentPlayerId = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
  return _currentPlayerId;
}

// Khởi tạo Firebase Realtime Database SDK theo cấu hình databaseURL (không hardcode vùng khác)
async function initRtdb() {
  if (!isRtdbConfigured()) return null;
  if (_rtdbSdk) return _rtdbSdk;
  if (_rtdbInitPromise) return _rtdbInitPromise;

  _rtdbInitPromise = (async () => {
    try {
      const [appMod, authMod, rtdbMod] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-auth.js`),
        import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-database.js`)
      ]);
      const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
      const auth = authMod.getAuth(app);
      // getDatabase(app, databaseURL) trỏ đúng URL RTDB vùng Singapore (asia-southeast1) đọc từ config
      const db = rtdbMod.getDatabase(app, FIREBASE_CONFIG.databaseURL);
      _rtdbSdk = { app, auth, db, rtdbMod };
      return _rtdbSdk;
    } catch {
      _rtdbInitPromise = null;
      return null;
    }
  })();

  return _rtdbInitPromise;
}

// Hàm nội bộ: cập nhật hoặc thêm một người chơi khác từ gói tin RTDB
function upsertRemote(playerId, data) {
  if (!playerId || playerId === _currentPlayerId || !data) return;
  const tx = Number.isFinite(data.x) ? Math.round(data.x) : 0;
  const ty = Number.isFinite(data.y) ? Math.round(data.y) : 0;
  const dir = typeof data.dir === 'string' ? data.dir : 'down';
  const anim = typeof data.anim === 'string' ? data.anim : 'idle';

  const existing = _remotes.get(playerId);
  if (!existing) {
    // Mới vào map: gán thẳng tọa độ đích để tránh nhân vật trượt từ (0, 0)
    _remotes.set(playerId, {
      id: playerId,
      x: tx,
      y: ty,
      targetX: tx,
      targetY: ty,
      dir,
      anim,
      walkPhase: 0,
      updatedAt: Date.now()
    });
    return;
  }

  existing.targetX = tx;
  existing.targetY = ty;
  existing.dir = dir;
  existing.anim = anim;
  existing.updatedAt = Date.now();
}

// Dọn dẹp toàn bộ listener và xóa vị trí của bản thân khi rời phòng / đổi map / đăng xuất
export async function leaveRoom() {
  for (const unsub of _unsubs) {
    try { unsub(); } catch {}
  }
  _unsubs = [];

  const oldMyRef = _myPosRef;
  _myPosRef = null;
  _roomPosRef = null;
  _currentRoomId = null;
  _lastSentKey = '';
  _lastSendAt = 0;
  _remotes.clear();

  if (oldMyRef && _rtdbSdk) {
    try { await _rtdbSdk.rtdbMod.remove(oldMyRef); } catch {}
  }
}

// Tham gia phòng theo roomId (mỗi map = 1 roomId). Tự động dọn phòng cũ trước khi đăng ký phòng mới.
export async function joinRoom(roomId, initialPos = null) {
  if (!roomId || !isRtdbConfigured()) return false;
  if (_currentRoomId === roomId && _roomPosRef) return true;

  // Rời phòng cũ, hủy listener cũ và xóa node vị trí cũ
  await leaveRoom();

  const sdk = await initRtdb();
  if (!sdk) return false;

  const { db, auth, rtdbMod } = sdk;
  const { ref, set, remove, onChildAdded, onChildChanged, onChildRemoved, onDisconnect } = rtdbMod;

  _currentRoomId = String(roomId);
  _currentPlayerId = getPlayerId(auth.currentUser);
  _roomPosRef = ref(db, `rooms/${_currentRoomId}/positions`);
  _myPosRef = ref(db, `rooms/${_currentRoomId}/positions/${_currentPlayerId}`);

  // Đăng ký tự xóa vị trí khi đóng tab hoặc rớt mạng đột ngột
  try {
    await onDisconnect(_myPosRef).remove();
  } catch {}

  // Chỉ lắng nghe đúng nhánh positions của phòng hiện tại (onChildAdded / Changed / Removed)
  const unsubAdd = onChildAdded(_roomPosRef, (snap) => {
    upsertRemote(snap.key, snap.val());
  });
  const unsubChg = onChildChanged(_roomPosRef, (snap) => {
    upsertRemote(snap.key, snap.val());
  });
  const unsubRem = onChildRemoved(_roomPosRef, (snap) => {
    if (snap.key) _remotes.delete(snap.key);
  });
  _unsubs.push(unsubAdd, unsubChg, unsubRem);

  // Gửi vị trí khởi tạo ngay nếu có
  if (initialPos && Number.isFinite(initialPos.x) && Number.isFinite(initialPos.y)) {
    const pkt = {
      x: Math.round(initialPos.x),
      y: Math.round(initialPos.y),
      dir: String(initialPos.dir || 'down'),
      anim: String(initialPos.anim || 'idle')
    };
    _lastSentKey = `${pkt.x}|${pkt.y}|${pkt.dir}|${pkt.anim}`;
    _lastSendAt = Date.now();
    try { await set(_myPosRef, pkt); } catch {}
  }

  return true;
}

// Gửi vị trí bản thân lên RTDB (đã throttle 80ms và bỏ qua nếu không thay đổi)
export function sendPosition(x, y, dir = 'down', anim = 'idle', force = false) {
  if (!_myPosRef || !_rtdbSdk) return false;
  const now = Date.now();
  if (!force && now - _lastSendAt < SEND_INTERVAL_MS) return false;

  const rx = Math.round(x);
  const ry = Math.round(y);
  const d = String(dir || 'down');
  const a = String(anim || 'idle');
  const key = `${rx}|${ry}|${d}|${a}`;

  // Chỉ gửi khi tọa độ (sau khi làm tròn) hoặc hướng/trạng thái thực sự thay đổi
  if (!force && key === _lastSentKey) return false;

  _lastSendAt = now;
  _lastSentKey = key;

  // Gói tin tối thiểu tuyệt đối: { x, y, dir, anim }
  _rtdbSdk.rtdbMod.set(_myPosRef, { x: rx, y: ry, dir: d, anim: a }).catch(() => {});
  return true;
}

// Nội suy mượt (Lerp) vị trí tất cả người chơi khác theo delta time dt (giây)
export function updateRemotePositions(dt) {
  if (_remotes.size === 0) return;
  const safeDt = Math.min(MAX_DT, Math.max(0, Number(dt) || 0));
  const factor = 1 - Math.exp(-SMOOTH_SPEED * safeDt);

  for (const r of _remotes.values()) {
    const dx = r.targetX - r.x;
    const dy = r.targetY - r.y;
    const dist = Math.hypot(dx, dy);

    if (dist > SNAP_DISTANCE) {
      // Dịch chuyển tức thời hoặc khoảng cách quá xa -> gán thẳng
      r.x = r.targetX;
      r.y = r.targetY;
    } else if (dist > 0.01) {
      r.x += dx * factor;
      r.y += dy * factor;
    } else {
      r.x = r.targetX;
      r.y = r.targetY;
    }

    const moving = r.anim === 'walk' || dist > 2.5;
    r.walkPhase += safeDt * (moving ? 8.5 : 1.4);
  }
}

// Trả về danh sách người chơi khác kèm tọa độ vẽ đã làm tròn cho pixel-art 16-bit sắc nét
export function getRemotePlayers() {
  if (_remotes.size === 0) return [];
  const out = [];
  for (const r of _remotes.values()) {
    out.push({
      uid: r.id,
      x: r.x,
      y: r.y,
      drawX: Math.round(r.x),
      drawY: Math.round(r.y),
      dirMode: r.dir,
      anim: r.anim,
      walkPhase: r.walkPhase,
      facing: r.dir === 'left' ? -1 : 1,
      updatedAt: r.updatedAt
    });
  }
  return out;
}

export function isRtdbActiveInRoom() {
  return Boolean(_currentRoomId && _myPosRef && _rtdbSdk);
}

// Gắn sự kiện đóng tab để xóa vị trí sạch sẽ (dự phòng thêm cho onDisconnect)
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('beforeunload', () => {
    if (_myPosRef && _rtdbSdk) {
      try { _rtdbSdk.rtdbMod.remove(_myPosRef); } catch {}
    }
  });
}
