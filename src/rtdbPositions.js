import {decodeAppearance} from './appearanceSync.js';
// Module đồng bộ vị trí người chơi realtime bằng Firebase Realtime Database (RTDB)
// Thiết kế tách biệt khỏi Firestore:
//   - RTDB chỉ gửi gói tin siêu nhẹ { x, y, dir, anim } qua nhánh rooms/{roomId}/positions/{playerId}
//   - Firestore giữ lại dữ liệu ít thay đổi (túi đồ, trang bị, Vạn Binh Các, chỉ số, chat, đăng nhập 1 máy)
//   - Dùng dynamic import CDN Firebase Web SDK v10.12.5 để giữ zero-dependency và tương thích smoke-test Node.
import { FIREBASE_CONFIG, isRtdbConfigured } from './firebaseConfig.js?v=20261228fb2';

const FB_VER = '10.12.5';
const SEND_INTERVAL_MS = 66; // Throttle 66ms (~15 lần/giây, đầu dải 66–100ms cho chuyển động mượt nhất)
const SMOOTH_SPEED = 11;     // Hệ số mượt cho hàm mũ 1 - Math.exp(-SMOOTH_SPEED * dt)
const SNAP_DISTANCE = 150;   // Nếu lệch > 150px (dịch chuyển/mới vào map) thì gán thẳng, không kéo trượt
const MAX_EXTRAP_SEC = 0.11; // Bù trễ nhẹ tối đa 110ms theo vận tốc thực để không bị khựng giữa 2 gói tin
const MAX_DT = 0.05;         // Chặn dt tối đa 0.05s để tránh nhân vật nhảy vọt khi đổi tab
const TAB_PID_KEY = 'mklv_tab_pid';

let _rtdbSdk = null;
let _rtdbInitPromise = null;
let _currentRoomId = null;
let _currentPlayerId = null;
let _myPosRef = null;
let _roomPosRef = null;
let _myFxRef = null;
let _roomFxRef = null;
let _myAppearanceRef=null,_appearanceRoomRef=null,_appearanceWanted='',_appearanceSent='',_appearancePending=false,_appearanceRetryAt=0,_appearanceConnected=false,_appearanceEpoch=0;
const _remoteAppearances=new Map();
let _unsubs = [];

// Bảng trạng thái người chơi khác trong phòng hiện tại:
// playerId -> { id, x, y, targetX, targetY, vx, vy, dir, anim, walkPhase, updatedAt, fx }
const _remotes = new Map();
// Bộ đệm tạm khi sự kiện fx đến trước gói positions (tránh rơi mất chiêu đầu tiên)
const _pendingFx = new Map();

// Bộ nhớ đệm lần gửi cuối cùng để tránh gửi lại dữ liệu trùng lặp
let _lastSendAt = 0;
let _lastSentKey = '';
let _lastSentFxAt = 0;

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
  const now = Date.now();
  const tx = Number.isFinite(data.x) ? Math.round(data.x) : 0;
  const ty = Number.isFinite(data.y) ? Math.round(data.y) : 0;
  const dir = typeof data.dir === 'string' ? data.dir : 'down';
  const anim = typeof data.anim === 'string' ? data.anim : 'idle';

  const existing = _remotes.get(playerId);
  if (!existing) {
    // Mới vào map: gán thẳng tọa độ đích để tránh nhân vật trượt từ (0, 0)
    const pending = _pendingFx.get(playerId) || null;
    if (pending) _pendingFx.delete(playerId);
    _remotes.set(playerId, {
      id: playerId,
      x: tx,
      y: ty,
      targetX: tx,
      targetY: ty,
      vx: 0,
      vy: 0,
      dir,
      anim,
      walkPhase: 0,
      updatedAt: now,
      fx: pending
    });
    return;
  }

  // Ước lượng vận tốc thực tế giữa 2 gói tin RTDB để nội suy đều (không bị nhanh-chậm-dừng giữa mỗi 66ms)
  const packetDt = Math.max(0.03, Math.min(0.4, (now - existing.updatedAt) / 1000));
  const rawDx = tx - existing.targetX;
  const rawDy = ty - existing.targetY;
  const rawDist = Math.hypot(rawDx, rawDy);
  if (rawDist > SNAP_DISTANCE || anim === 'idle' && rawDist < 1) {
    existing.vx = 0;
    existing.vy = 0;
  } else {
    const newVx = rawDx / packetDt;
    const newVy = rawDy / packetDt;
    const spd = Math.hypot(newVx, newVy);
    const maxSpd = 520;
    const clampScale = spd > maxSpd ? maxSpd / spd : 1;
    // Làm mượt vận tốc (low-pass filter) để loại bỏ rung nhỏ do jitter mạng
    existing.vx = existing.vx * 0.35 + (newVx * clampScale) * 0.65;
    existing.vy = existing.vy * 0.35 + (newVy * clampScale) * 0.65;
  }

  existing.targetX = tx;
  existing.targetY = ty;
  existing.dir = dir;
  existing.anim = anim;
  existing.updatedAt = now;
}

// Hàm nội bộ: nhận sự kiện tung chiêu tức thời qua WebSocket RTDB
function upsertRemoteFx(playerId, data) {
  if (!playerId || playerId === _currentPlayerId || !data) return;
  const fx = {
    at: Number(data.at) || Date.now(),
    color: typeof data.c === 'string' ? data.c : '#79e8ff',
    angle: Number.isFinite(data.a) ? data.a : 0,
    kind: data.k === 's' ? 'skill' : 'basic',
    name: typeof data.n === 'string' ? data.n : '',
    radius: Number.isFinite(data.r) ? data.r : 72,
    weaponId: typeof data.w === 'string' ? data.w : '',
    slotIdx: Number.isFinite(data.s) ? data.s : 0,
    skillId: typeof data.sk === 'string' ? data.sk : ''
  };
  const r = _remotes.get(playerId);
  if (!r) {
    _pendingFx.set(playerId, fx);
    return;
  }
  r.fx = fx;
}

// Dọn dẹp toàn bộ listener và xóa vị trí của bản thân khi rời phòng / đổi map / đăng xuất
export async function leaveRoom() {
  for (const unsub of _unsubs) {
    try { unsub(); } catch {}
  }
  _unsubs = [];

  const oldMyRef = _myPosRef;
  const oldFxRef = _myFxRef;
  const oldAppearanceRef=_myAppearanceRef;_myAppearanceRef=null;_appearanceRoomRef=null;_appearanceWanted='';_appearanceSent='';_appearancePending=false;_appearanceRetryAt=0;_appearanceConnected=false;_appearanceEpoch++;_remoteAppearances.clear();
  _myPosRef = null;
  _roomPosRef = null;
  _myFxRef = null;
  _roomFxRef = null;
  _currentRoomId = null;
  _lastSentKey = '';
  _lastSendAt = 0;
  _lastSentFxAt = 0;
  _remotes.clear();
  _pendingFx.clear();

  if (_rtdbSdk) {
    if (oldMyRef) try { await _rtdbSdk.rtdbMod.remove(oldMyRef); } catch {}
    if (oldFxRef) try { await _rtdbSdk.rtdbMod.remove(oldFxRef); } catch {}
    if(oldAppearanceRef)try{await _rtdbSdk.rtdbMod.remove(oldAppearanceRef);}catch{}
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
  _roomFxRef = ref(db, `rooms/${_currentRoomId}/fx`);
  _myFxRef = ref(db, `rooms/${_currentRoomId}/fx/${_currentPlayerId}`);
  _appearanceRoomRef=ref(db,`rooms/${_currentRoomId}/appearance`);
  _myAppearanceRef=ref(db,`rooms/${_currentRoomId}/appearance/${_currentPlayerId}`);
  const epoch=_appearanceEpoch,myAppearanceRef=_myAppearanceRef;
  const received=snap=>{if(epoch!==_appearanceEpoch||snap.key===_currentPlayerId)return;const v=snap.val();if(decodeAppearance(v))_remoteAppearances.set(snap.key,v);else _remoteAppearances.delete(snap.key);};
  _unsubs.push(onChildAdded(_appearanceRoomRef,received),onChildChanged(_appearanceRoomRef,received),onChildRemoved(_appearanceRoomRef,snap=>{if(epoch===_appearanceEpoch)_remoteAppearances.delete(snap.key);}));
  _unsubs.push(rtdbMod.onValue(ref(db,'.info/connected'),snap=>{if(epoch!==_appearanceEpoch)return;_appearanceConnected=snap.val()===true;if(!_appearanceConnected){_appearanceSent='';return;}
    _appearanceSent='';_appearanceRetryAt=0;onDisconnect(myAppearanceRef).remove().then(()=>{if(epoch===_appearanceEpoch)flushAppearance();}).catch(()=>{});
  }));

  // Đăng ký tự xóa vị trí khi đóng tab hoặc rớt mạng đột ngột
  try {
    await onDisconnect(_myPosRef).remove();
    await onDisconnect(_myFxRef).remove();
  } catch {}

  // Chỉ lắng nghe đúng nhánh positions của phòng hiện tại (onChildAdded / Changed / Removed)
  const unsubAdd = onChildAdded(_roomPosRef, (snap) => {
    upsertRemote(snap.key, snap.val());
  });
  const unsubChg = onChildChanged(_roomPosRef, (snap) => {
    upsertRemote(snap.key, snap.val());
  });
  const unsubRem = onChildRemoved(_roomPosRef, (snap) => {
    if (snap.key) {
      _remotes.delete(snap.key);
      _pendingFx.delete(snap.key);
      _remoteAppearances.delete(snap.key);
    }
  });
  // Lắng nghe sự kiện tung chiêu tức thời (tách khỏi gói vị trí để positions luôn gọn nhẹ)
  const unsubFxAdd = onChildAdded(_roomFxRef, (snap) => {
    upsertRemoteFx(snap.key, snap.val());
  });
  const unsubFxChg = onChildChanged(_roomFxRef, (snap) => {
    upsertRemoteFx(snap.key, snap.val());
  });
  _unsubs.push(unsubAdd, unsubChg, unsubRem, unsubFxAdd, unsubFxChg);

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

// Gửi hiệu ứng tung chiêu tức thời qua nhánh riêng rooms/{roomId}/fx/{playerId} (không làm nặng gói vị trí)
export function sendSkillFx(fx) {
  if (!_myFxRef || !_rtdbSdk || !fx) return false;
  const at = Number(fx.at) || 0;
  if (!at || at <= _lastSentFxAt) return false;
  _lastSentFxAt = at;
  _rtdbSdk.rtdbMod.set(_myFxRef, {
    at,
    c: String(fx.color || '#79e8ff'),
    a: Number.isFinite(fx.angle) ? Number(fx.angle.toFixed(2)) : 0,
    k: fx.kind === 'skill' ? 's' : 'b',
    n: String(fx.name || '').slice(0, 32),
    r: Math.round(fx.radius || 72),
    w: String(fx.weaponId || ''),
    s: Number.isFinite(fx.slotIdx) ? fx.slotIdx : 0,
    sk: String(fx.skillId || '')
  }).catch(() => {});
  return true;
}

// Nội suy mượt (Velocity-predicted Lerp) vị trí tất cả người chơi khác theo delta time dt (giây)
export function updateRemotePositions(dt) {
  if (_remotes.size === 0) return;
  const safeDt = Math.min(MAX_DT, Math.max(0, Number(dt) || 0));
  const now = Date.now();
  const factor = 1 - Math.exp(-SMOOTH_SPEED * safeDt);

  for (const r of _remotes.values()) {
    // Bù trễ nhẹ tối đa 110ms theo vận tốc thực khi đang di chuyển để chuyển động đều như lụa
    const ageSec = r.anim === 'idle' ? 0 : Math.min(MAX_EXTRAP_SEC, Math.max(0, (now - r.updatedAt) / 1000));
    const goalX = r.targetX + r.vx * ageSec;
    const goalY = r.targetY + r.vy * ageSec;

    const dx = goalX - r.x;
    const dy = goalY - r.y;
    const dist = Math.hypot(dx, dy);

    if (dist > SNAP_DISTANCE) {
      // Dịch chuyển tức thời hoặc khoảng cách quá xa -> gán thẳng
      r.x = r.targetX;
      r.y = r.targetY;
      r.vx = 0;
      r.vy = 0;
    } else if (dist > 0.05) {
      r.x += dx * factor;
      r.y += dy * factor;
    } else {
      r.x = goalX;
      r.y = goalY;
    }

    const moving = r.anim === 'walk' || Math.hypot(r.vx, r.vy) > 12 || dist > 2.5;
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
      appearanceToken:_remoteAppearances.get(r.id)||'',
      x: r.x,
      y: r.y,
      drawX: Math.round(r.x),
      drawY: Math.round(r.y),
      dirMode: r.dir,
      anim: r.anim,
      walkPhase: r.walkPhase,
      facing: r.dir === 'left' ? -1 : 1,
      updatedAt: r.updatedAt,
      _fxAt: r.fx?.at || 0,
      _fxColor: r.fx?.color || '',
      _fxAngle: r.fx?.angle,
      _fxKind: r.fx?.kind || '',
      _fxName: r.fx?.name || '',
      _fxRadius: r.fx?.radius || 0,
      _fxWeapon: r.fx?.weaponId || '',
      _fxSlot: r.fx?.slotIdx ?? 0,
      _fxSkillId: r.fx?.skillId || ''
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

// Change-only appearance channel. Kept separate from the 66 ms movement packets.
// Explicit 'none' tokens clear the previous outfit; reconnect republishes desired look.
export function sendAppearance(token){
 if(!decodeAppearance(token)||!_myAppearanceRef)return false;
 _appearanceWanted=token;return flushAppearance();
}
function flushAppearance(){
 if(!_myAppearanceRef||!_rtdbSdk||!_appearanceConnected||!_appearanceWanted||_appearanceWanted===_appearanceSent||_appearancePending||Date.now()<_appearanceRetryAt)return false;
 const epoch=_appearanceEpoch,desired=_appearanceWanted,ref=_myAppearanceRef;
 _appearancePending=true;
 _rtdbSdk.rtdbMod.set(ref,desired).then(()=>{if(epoch===_appearanceEpoch&&_appearanceConnected)_appearanceSent=desired;}).catch(()=>{if(epoch===_appearanceEpoch)_appearanceRetryAt=Date.now()+1800;}).finally(()=>{if(epoch===_appearanceEpoch){_appearancePending=false;flushAppearance();}});
 return true;
}
