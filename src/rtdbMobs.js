// Module đồng bộ Quái vật dùng chung & Chia EXP/Loot Tổ Đội khi hạ Boss qua Firebase RTDB
//   - Nhánh quái vật:  rooms/{roomId}/enemies/{enemyId}
//   - Nhánh chia Boss: rooms/{roomId}/bossDrops/{dropId}
// Tách riêng hoàn toàn khỏi rtdbPositions.js để gói vị trí người chơi luôn siêu nhẹ.
import { FIREBASE_CONFIG, isRtdbConfigured } from './firebaseConfig.js?v=20261228fb2';

const FB_VER = '10.12.5';
const ENEMY_SYNC_INTERVAL_MS = 120; // Throttle 120ms khi quái còn sống; gửi tức thì khi chết/hồi sinh
const STALE_EVENT_MS = 30000;       // Bỏ qua trạng thái quái/Boss cũ hơn 30s khi mới vào map

let _sdk = null;
let _initPromise = null;
let _roomId = null;
let _myUid = null;
let _unsubs = [];
const _lastEnemySend = new Map();
const _claimedBossDrops = new Set();
let _activePartyUids = [];

export function setActivePartyUids(uids) {
  _activePartyUids = Array.isArray(uids) ? [...new Set(uids.filter(Boolean).map(String))] : [];
}

export function getActivePartyUids() {
  return _activePartyUids;
}

async function initRtdb() {
  if (!isRtdbConfigured()) return null;
  if (_sdk) return _sdk;
  if (_initPromise) return _initPromise;

  _initPromise = (async () => {
    try {
      const [appMod, authMod, rtdbMod] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-auth.js`),
        import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-database.js`)
      ]);
      const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
      const auth = authMod.getAuth(app);
      const db = rtdbMod.getDatabase(app, FIREBASE_CONFIG.databaseURL);
      _sdk = { app, auth, db, rtdbMod };
      return _sdk;
    } catch {
      _initPromise = null;
      return null;
    }
  })();

  return _initPromise;
}

export function leaveMobRoom() {
  for (const unsub of _unsubs) {
    try { unsub(); } catch {}
  }
  _unsubs = [];
  _roomId = null;
  _lastEnemySend.clear();
}

export async function joinMobRoom(roomId, { onEnemyUpdate, onBossDrop } = {}) {
  if (!roomId || !isRtdbConfigured()) return false;
  if (_roomId === roomId && _unsubs.length > 0) return true;

  leaveMobRoom();
  const sdk = await initRtdb();
  if (!sdk) return false;
  const user = sdk.auth.currentUser;
  if (!user) return false;

  _roomId = String(roomId);
  _myUid = user.uid;
  const { ref, onChildAdded, onChildChanged } = sdk.rtdbMod;

  const enemiesRef = ref(sdk.db, `rooms/${_roomId}/enemies`);
  const dropsRef = ref(sdk.db, `rooms/${_roomId}/bossDrops`);

  const handleEnemy = (snap) => {
    const val = snap.val();
    if (!val || val.by === _myUid) return;
    if (Date.now() - (val.at || 0) > STALE_EVENT_MS) return;
    onEnemyUpdate?.({ id: snap.key, ...val });
  };

  const handleDrop = (snap) => {
    const id = snap.key;
    const val = snap.val();
    if (!id || !val || _claimedBossDrops.has(id)) return;
    if (val.byUid === _myUid) return;
    if (Date.now() - (val.at || 0) > STALE_EVENT_MS) return;
    const party = Array.isArray(val.partyUids) ? val.partyUids : [];
    // Chỉ thành viên trong cùng tổ đội (hoặc chính người chơi cùng đội) mới nhận chia thưởng
    if (!party.includes(_myUid)) return;
    _claimedBossDrops.add(id);
    onBossDrop?.({ id, ...val });
  };

  _unsubs.push(
    onChildAdded(enemiesRef, handleEnemy),
    onChildChanged(enemiesRef, handleEnemy),
    onChildAdded(dropsRef, handleDrop)
  );
  return true;
}

// Đồng bộ HP / vị trí / hướng / trạng thái tấn công & chết/hồi sinh của quái vật trong map
export function syncEnemyState(enemy, { force = false, targetX = null, targetY = null, atk = false } = {}) {
  if (!_roomId || !_sdk || !_myUid || !enemy || enemy.id == null) return false;
  const now = Date.now();
  const key = String(enemy.id);
  const last = _lastEnemySend.get(key) || 0;
  if (!force && now - last < ENEMY_SYNC_INTERVAL_MS) return false;

  _lastEnemySend.set(key, now);
  const enemyRef = _sdk.rtdbMod.ref(_sdk.db, `rooms/${_roomId}/enemies/${key}`);
  const payload = {
    hp: Math.max(0, Math.round(enemy.hp || 0)),
    maxHp: Math.max(1, Math.round(enemy.maxHp || 1)),
    dead: Boolean(enemy.dead),
    x: Math.round(enemy.x || 0),
    y: Math.round(enemy.y || 0),
    f: (enemy.facing || 1) >= 0 ? 1 : -1,
    by: _myUid,
    at: now
  };
  if (Number.isFinite(targetX) && Number.isFinite(targetY)) {
    payload.tx = Math.round(targetX);
    payload.ty = Math.round(targetY);
  }
  if (atk) payload.atk = 1;
  _sdk.rtdbMod.set(enemyRef, payload).catch(() => {});
  return true;
}

// Phát sự kiện chia EXP / Nguyên Bảo / Nguyên liệu Boss cho toàn bộ thành viên Tổ Đội cùng map
export function publishBossDrop({ bossName, xp, nguyenBao = 0, jade = 0, itemId = '', amount = 0, byName = 'Đạo Hữu' }) {
  if (!_roomId || !_sdk || !_myUid) return false;
  const party = _activePartyUids.length ? [...new Set([..._activePartyUids, _myUid])] : [];
  if (party.length < 2) return false; // Đi solo không cần phát chia tổ đội

  const now = Date.now();
  const dropId = `${now}_${_myUid.slice(0, 6)}`;
  const dropRef = _sdk.rtdbMod.ref(_sdk.db, `rooms/${_roomId}/bossDrops/${dropId}`);
  const gold = Math.max(0, Math.round((nguyenBao || jade || 0) * 0.8));
  _sdk.rtdbMod.set(dropRef, {
    bossName: String(bossName || 'Yêu Vương').slice(0, 48),
    xp: Math.max(0, Math.round((xp || 0) * 0.8)), // Tổ đội nhận 80% EXP Boss
    nguyenBao: gold,                               // Tổ đội nhận 80% Nguyên Bảo Boss (không rơi Linh Ngọc)
    jade: 0,
    itemId: String(itemId || ''),
    amount: Math.max(0, Math.round(amount || 0)),
    byUid: _myUid,
    byName: String(byName || 'Đạo Hữu').slice(0, 32),
    partyUids: party,
    at: now
  }).catch(() => {});
  return true;
}
