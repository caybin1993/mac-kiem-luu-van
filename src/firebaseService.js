import {encodeAppearance} from './appearanceSync.js';
// Firebase Auth + Firestore Cloud Save + Friends Service
// Uses dynamic CDN ES module imports so local/offline play & Node smoke tests stay zero-dependency.
import { sparkOnlineGame } from './sparkOnline.js?v=20261228duel1';
import { FIREBASE_CONFIG, isFirebaseConfigured, enterGuestOfflineMode, exitGuestOfflineMode } from './firebaseConfig.js?v=20261228fb2';
import { computeStats, saveProfile, loadAccountLocalProfile, normalizeLoadedProfile, listCharacterSlots, hydrateAccountRoster, isAdminTestMode, isAdminPanelAllowed } from './state.js';
import { formatNumber } from './progressionFeedback.js';
import { WEAPONS, REALMS } from './data.js';
import { normalizeOps } from './gameOps.js';
import { withConnectionTimeout, isConnectionFailure, isQuotaFailure, sessionFailureMessage, createWriteGate, CLOUD_PRESENCE_MS, CLOUD_PRESENCE_TTL_MS, CLOUD_AUTOSAVE_MS } from './connectionGuard.js?v=20261227a';

const FB_VER = '10.12.5';
const LOCAL_FRIENDS_KEY = 'mklv_local_friends_v1';
const LOCAL_ACC_KEY = 'mklv_local_account_v1';

let _sdk = null;
let _currentUser = null;
let _sessionId = null;
let _unsubSession = null;
let _claimedUid = null;
let _sessionError = null;
const presenceGate = createWriteGate(CLOUD_PRESENCE_MS);
const autosaveGate = createWriteGate(CLOUD_AUTOSAVE_MS);
export function getSessionClaimFailure(){return sessionFailureMessage(_sessionError);}

function getOrCreateSessionId() {
  if (!_sessionId) {
    _sessionId = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
  return _sessionId;
}

export async function claimActiveSession() {
  _sessionError = null;
  if (!isFirebaseConfigured() || isAdminTestMode()) return null;
  const sdk = await initFirebase();
  const u = sdk?.auth?.currentUser;
  if (!sdk || !u) return null;
  const sid = getOrCreateSessionId();
  if(_claimedUid===u.uid)return sid;
  try {
    // A transaction requires a live server; unlike setDoc it won't queue a new
    // session claim while offline and later kick an unrelated live session.
    const ref=sdk.dbMod.doc(sdk.db,'players',u.uid);
    await withConnectionTimeout(sdk.dbMod.runTransaction(sdk.db,async tx=>{
      await tx.get(ref);if(sdk.auth.currentUser?.uid!==u.uid)throw Error('Phiên đăng nhập đã thay đổi.');
      tx.set(ref,{activeSessionId:sid,activeSessionAt:Date.now()},{merge:true});
    },{maxAttempts:1}),7000,'Máy chủ phiên đăng nhập');
    _claimedUid=u.uid;
    return sid;
  } catch (err) {
    _sessionError = err;
    return null;
  }
}

export async function watchActiveSession(onKicked) {
  if (typeof _unsubSession === 'function') {
    try { _unsubSession(); } catch {}
    _unsubSession = null;
  }
  if (!isFirebaseConfigured() || typeof onKicked !== 'function') return;
  const sdk = await initFirebase();
  const u = sdk?.auth?.currentUser;
  if (!sdk || !u || typeof sdk.dbMod.onSnapshot !== 'function') return;
  const mySid = getOrCreateSessionId();
  _unsubSession = sdk.dbMod.onSnapshot(sdk.dbMod.doc(sdk.db, 'players', u.uid), (snap) => {
    if (!snap.exists()) return;
    const remoteSid = snap.data()?.activeSessionId;
    if (remoteSid && remoteSid !== mySid) {
      if (typeof _unsubSession === 'function') {
        try { _unsubSession(); } catch {}
        _unsubSession = null;
      }
      if (typeof _unsubPresence === 'function') {
        try { _unsubPresence(); } catch {}
        _unsubPresence = null;
      }
      onKicked();
    }
  }, () => {});
}

function makeFriendCode(seed = '') {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
  h = Math.abs(h) || Math.floor(Math.random() * 1e9);
  for (let i = 0; i < 6; i++) {
    out += chars[(h + i * 7) % chars.length];
    h = Math.floor(h / 7) + 131 * (i + 1);
  }
  return out;
}

export function ensureLocalFriendCode(profile) {
  if (!profile) return 'MK0000';
  if (!profile.friendCode) {
    profile.friendCode = makeFriendCode(`${profile.name || 'dao'}_${Date.now()}`);
  }
  return profile.friendCode;
}

async function initFirebase() {
  if (!isFirebaseConfigured()) return null;
  if (_sdk) return _sdk;
  const [appMod, authMod, dbMod] = await withConnectionTimeout(Promise.all([
    import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore.js`)
  ]),10000,'Firebase SDK');
  const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
  const auth = authMod.getAuth(app);
  const db = dbMod.getFirestore(app);
  _sdk = { app, auth, db, authMod, dbMod };
  authMod.onAuthStateChanged(auth, (u) => { _currentUser = u || null; });
  return _sdk;
}

export function getFirebaseStatus() {
  if (isFirebaseConfigured()) {
    return { mode: 'firebase', connected: true, user: _currentUser };
  }
  let localAcc = null;
  try { localAcc = JSON.parse(localStorage.getItem(LOCAL_ACC_KEY) || 'null'); } catch {}
  return { mode: 'local', connected: false, user: localAcc };
}
// Read only published operations settings. If deployment/permissions are absent, game stays at default rates.
export async function fetchPublishedGameOps(){
  if(isAdminTestMode()||!isFirebaseConfigured())return null;
  const sdk=await initFirebase();const u=sdk?.auth?.currentUser;if(!u)return null;
  const {dbMod:d,db}=sdk;
  const [config,events]=await Promise.all([d.getDocFromServer(d.doc(db,'gameControl','public')),d.getDocsFromServer(d.query(d.collection(db,'gameEvents'),d.where('enabled','==',true),d.limit(100)))]);
  return normalizeOps({settings:config.data(),events:events.docs.map(x=>({...x.data(),id:x.id}))});
}

function normalizeAuthEmail(input) {
  const raw = String(input || '').trim().toLowerCase();
  if (!raw) return '';
  if (raw.includes('@')) return raw;
  const safe = raw.replace(/[^a-z0-9._-]/g, '');
  return safe.length >= 3 ? `${safe}@mklv.game` : '';
}

function friendlyAuthError(err) {
  const code = err?.code || '';
  const msg = String(err?.message || '');
  if (code.includes('invalid-email') || msg.includes('invalid-email')) return 'Tài khoản hoặc Email chưa hợp lệ (nhập tối thiểu 3 ký tự hoặc email đầy đủ).';
  if (code.includes('email-already-in-use') || msg.includes('email-already-in-use')) return 'Tài khoản/Email này đã được đăng ký rồi!';
  if (code.includes('weak-password') || msg.includes('weak-password')) return 'Mật khẩu quá yếu (cần tối thiểu 6 ký tự).';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'Sai tài khoản/email hoặc mật khẩu!';
  if (code.includes('too-many-requests')) return 'Thử quá nhiều lần, vui lòng đợi ít phút.';
  if (code.includes('network-request-failed')) return 'Mất kết nối mạng, vui lòng kiểm tra Internet.';
  if (code.includes('operation-not-allowed')) return 'Chưa bật Email/Password trong Firebase Authentication.';
  return msg || 'Thao tác thất bại, vui lòng thử lại.';
}

export async function registerAccount(email, password, profile) {
  const normalized = normalizeAuthEmail(email);
  if (!normalized || !password || password.length < 6) {
    return { ok: false, msg: 'Nhập tài khoản (≥ 3 ký tự) hoặc email hợp lệ và mật khẩu ≥ 6 ký tự.' };
  }
  const sdk = await initFirebase();
  if (sdk) {
    try {
      const cred = await sdk.authMod.createUserWithEmailAndPassword(sdk.auth, normalized, password);
      _currentUser = cred.user;
      if (profile) {
        profile.friendCode = makeFriendCode(cred.user.uid);
        profile.createdAt = profile.createdAt || Date.now();
        saveProfile(profile);
        await saveCloudProfile(profile);
        return { ok: true, msg: `Đăng ký thành công! Mã đạo hữu: ${profile.friendCode}`, user: cred.user };
      }
      return { ok: true, msg: 'Đăng ký thành công! Mời tạo nhân vật mới.', user: cred.user };
    } catch (err) {
      return { ok: false, msg: friendlyAuthError(err) };
    }
  }
  // Clean local preview fallback when Firebase config isn't filled in yet
  if (!profile) return { ok: false, msg: "Không thể tạo tài khoản thật khi Firebase chưa kết nối." };
  const acc = { uid: `local_${Date.now()}`, email: normalized, displayName: profile.name };
  try { localStorage.setItem(LOCAL_ACC_KEY, JSON.stringify(acc)); } catch {}
  ensureLocalFriendCode(profile);
  saveProfile(profile);
  return { ok: true, msg: 'Đã tạo tài khoản cục bộ (dán config Firebase để đồng bộ Cloud thật).', user: acc };
}

export async function upgradeGuestToAccount(email, password, profile) {
  const normalized = normalizeAuthEmail(email);
  if (!normalized || !password || password.length < 6) {
    return { ok: false, msg: 'Nhập tài khoản (≥ 3 ký tự) hoặc email hợp lệ và mật khẩu ≥ 6 ký tự.' };
  }
  if (!profile) return { ok: false, msg: 'Không tìm thấy dữ liệu nhân vật hiện tại.' };
  const wasGuest = profile._guestLocal === true;
  exitGuestOfflineMode();
  const sdk = await initFirebase();
  if (!sdk) {
    if (wasGuest) enterGuestOfflineMode();
    return { ok: false, msg: 'Máy chủ Cloud chưa sẵn sàng. Bạn vẫn đang chơi ở chế độ Khách.' };
  }
  try {
    const cred = await withConnectionTimeout(
      sdk.authMod.createUserWithEmailAndPassword(sdk.auth, normalized, password),
      15000,
      'Tạo tài khoản Firebase'
    );
    _currentUser = cred.user;
    _claimedUid = null;
    delete profile._guestLocal;
    profile.cloudOwnerUid = cred.user.uid;
    profile.friendCode = profile.friendCode || makeFriendCode(cred.user.uid);
    profile.createdAt = profile.createdAt || Date.now();
    saveProfile(profile);
    await saveCloudProfile(profile);
    await claimActiveSession();
    return { ok: true, msg: `Tạo tài khoản thành công! Đã lưu nhân vật lên Cloud (Mã: ${profile.friendCode}).`, user: cred.user };
  } catch (err) {
    if (wasGuest) enterGuestOfflineMode();
    return { ok: false, msg: friendlyAuthError(err) };
  }
}

// Xác thực quyền Admin trực tiếp từ Firestore (admins/{uid} hoặc gameAdmins/{uid} có enabled: true)
export async function checkFirebaseAdminStatus(uid) {
  if (!isFirebaseConfigured() || !uid) return { ok: false, reason: 'not-configured' };
  const sdk = await initFirebase();
  if (!sdk || !sdk.auth?.currentUser || sdk.auth.currentUser.uid !== uid) {
    return { ok: false, reason: 'no-session' };
  }
  const results=await Promise.all(['admins','gameAdmins'].map(async col=>{
    try {
      const snap = await withConnectionTimeout(sdk.dbMod.getDocFromServer(sdk.dbMod.doc(sdk.db,col,uid)),5000,'Kiểm tra quyền Admin');
      if (snap.exists() && snap.data()?.enabled === true) return { ok: true, col };
      return {ok:false,reason:'missing-admin-doc'};
    } catch (err) {
      return {ok:false,reason:isConnectionFailure(err)?'unavailable':String(err?.code||'').includes('permission-denied')?'permission-denied':'error'};
    }
  }));
  return results.find(r=>r.ok)||results.find(r=>r.reason==='unavailable')||results.find(r=>r.reason==='permission-denied')||results[0];
}

// Only an existing Firebase Auth identity may open its own local account save.
// This never grants admin and never falls back to another account's global save.
export async function getAuthenticatedLocalProfile(){
  if(!globalThis.location||!['localhost','127.0.0.1','[::1]','::1'].includes(location.hostname))return null;
  try{
    const sdk=await initFirebase();if(!sdk)return null;
    if(typeof sdk.auth.authStateReady==='function')await withConnectionTimeout(sdk.auth.authStateReady(),5000,'Phiên đăng nhập');
    const uid=sdk.auth.currentUser?.uid;if(!uid)return null;
    const raw=loadAccountLocalProfile(uid);if(!raw||raw.cloudOwnerUid!==uid)return null;
    return normalizeLoadedProfile(raw);
  }catch{return null;}
}

export async function verifyFirebaseAdmin(uid) {
  const res = await checkFirebaseAdminStatus(uid);
  return res.ok;
}

export async function loginAccount(email, password) {
  exitGuestOfflineMode();
  const normalized = normalizeAuthEmail(email);
  if (!normalized || !password) return { ok: false, msg: 'Vui lòng nhập đủ tài khoản/email và mật khẩu.' };
  const sdk = await initFirebase();
  if (sdk) {
    try {
      const cred = await withConnectionTimeout(sdk.authMod.signInWithEmailAndPassword(sdk.auth, normalized, password),12000,'Đăng nhập Firebase');
      _currentUser = cred.user;
      _claimedUid=null;
      presenceGate.reset(); autosaveGate.reset();
      return { ok: true, msg: 'Đăng nhập thành công!', user: cred.user };
    } catch (err) {
      return { ok: false, msg: friendlyAuthError(err) };
    }
  }
  return { ok: false, msg: "Firebase chưa kết nối. Hãy dùng chế độ khách để chơi cục bộ." };
}

export async function changeAccountPassword(email, currentPassword, newPassword) {
  exitGuestOfflineMode();
  const normalized = normalizeAuthEmail(email);
  if (!normalized || !currentPassword) {
    return { ok: false, msg: 'Vui lòng nhập đầy đủ tài khoản/email và mật khẩu hiện tại.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, msg: 'Mật khẩu mới cần tối thiểu 6 ký tự.' };
  }
  if (newPassword === currentPassword) {
    return { ok: false, msg: 'Mật khẩu mới phải khác mật khẩu hiện tại.' };
  }
  const sdk = await initFirebase();
  if (!sdk) {
    return { ok: false, msg: 'Firebase chưa kết nối. Không thể đổi mật khẩu trực tuyến.' };
  }
  try {
    const cred = await withConnectionTimeout(
      sdk.authMod.signInWithEmailAndPassword(sdk.auth, normalized, currentPassword),
      12000,
      'Xác thực tài khoản'
    );
    await withConnectionTimeout(
      sdk.authMod.updatePassword(cred.user, newPassword),
      12000,
      'Đổi mật khẩu Firebase'
    );
    _currentUser = cred.user;
    return { ok: true, msg: 'Đổi mật khẩu thành công! Mời đăng nhập bằng mật khẩu mới.' };
  } catch (err) {
    return { ok: false, msg: friendlyAuthError(err) };
  }
}

export async function logoutAccount() {
  const sdk = await initFirebase();
  if (sdk) {
    try { await sdk.authMod.signOut(sdk.auth); } catch {}
  }
  if (typeof _unsubSession === 'function') {
    try { _unsubSession(); } catch {}
    _unsubSession = null;
  }
  if (typeof _unsubPresence === 'function') {
    try { _unsubPresence(); } catch {}
    _unsubPresence = null;
  }
  _currentUser = null;
  _claimedUid = null;
  presenceGate.reset(); autosaveGate.reset();
  try { localStorage.removeItem(LOCAL_ACC_KEY); sessionStorage.removeItem('mklv_is_admin'); } catch {}
  return { ok: true, msg: 'Đã đăng xuất.' };
}

// Revision-checked saves prevent stale devices from overwriting newer progress.
let cloudBusy = false;
export async function saveCloudProfile(profile, { auto = false } = {}) {
  if(profile?._guestLocal===true)return {ok:false,msg:'Nhân vật khách chỉ lưu trên máy.'};
  if (!profile || isAdminPanelAllowed()) return { ok: false, msg: 'Bản thử nghiệm Admin không được ghi Cloud.' };
  if (cloudBusy) return { ok: false, msg: 'Đang đồng bộ, vui lòng chờ.' };
  if (auto && !autosaveGate.begin()) return {ok:true,skipped:true,msg:'Đã lưu cục bộ, chờ chu kỳ đồng bộ Cloud.'};
  cloudBusy = true;
  let cloudError;
  try {
    const sdk = await initFirebase();
    const uid = sdk?.auth?.currentUser?.uid;
    if (!uid) return { ok: false, msg: 'Chưa đăng nhập Firebase.' };
    if (profile.cloudOwnerUid && profile.cloudOwnerUid !== uid) return { ok: false, msg: 'Nhân vật thuộc tài khoản khác.' };
    if (auto && profile.cloudOwnerUid !== uid) return { ok: false, msg: 'Chưa liên kết nhân vật với tài khoản.' };
    const ref = sdk.dbMod.doc(sdk.db, 'players', uid);
    const card = sdk.dbMod.doc(sdk.db, 'publicProfiles', uid);
    const st = computeStats(profile), code = ensureLocalFriendCode(profile);
    const expected = Math.max(0, Number(profile.cloudRevision) || 0);
    const next = await sdk.dbMod.runTransaction(sdk.db, async tx => {
      const snap = await tx.get(ref), remote = snap.data() || {};
      if (remote.activeSessionId && remote.activeSessionId !== getOrCreateSessionId()) throw Error('Phiên đăng nhập đã thay đổi. Không ghi đè Cloud.');
      const rev = Math.max(0, Number(remote.revision) || 0);
      if (remote.profile && (!profile.cloudOwnerUid || rev !== expected)) throw Error('Cloud có bản lưu mới hơn. Hãy tải Cloud trước khi lưu.');
      const next = rev + 1, now = Date.now();
      const data = JSON.parse(JSON.stringify({...profile, cloudOwnerUid: uid, cloudRevision:next, lastSeenAt:now}));
      const roster = listCharacterSlots(uid);
      const slotIdx = Math.max(0, Math.min(3, Number.isInteger(profile.slotIndex) ? profile.slotIndex : roster.activeSlot));
      const syncedSlots = roster.slots.map((s, i) => (i === slotIdx ? data : (s ? JSON.parse(JSON.stringify({ ...s, cloudOwnerUid: uid, slotIndex: i })) : null)));
      tx.set(ref,{profile:data,characterSlots:syncedSlots,revision:next,updatedAt:sdk.dbMod.serverTimestamp(),activeSessionId:getOrCreateSessionId()},{merge:true});
      const rawEmail = sdk?.auth?.currentUser?.email || '';
      const accountName = rawEmail.endsWith('@mklv.game') ? rawEmail.slice(0, -'@mklv.game'.length) : rawEmail;
      tx.set(card,{uid,friendCode:code,name:profile.name,email:rawEmail,accountName,characterId:profile.characterId||'',gender:profile.gender||'female',realmIdx:profile.realmIdx||0,realmName:st.realm?.name||REALMS[0]?.name,cp:st.cp||0,weaponId:profile.weaponId||'sword',weapon2:profile.dualWeapons?.[1]||'blade',arenaRank:profile.arena?.arenaRank||100,towerFloor:profile.towerFloor||1,maxHp:st.maxHp||1000,atk:st.atk||50,def:st.def||20,createdAt:profile.createdAt||now,lastActiveAt:now,updatedAt:now},{merge:true});
      return next;
    });
    profile.cloudOwnerUid=uid; profile.cloudRevision=next; saveProfile(profile);
    profile.cloudLastSyncedAt=Date.now();saveProfile(profile);
    return { ok:true, msg:'Đã đồng bộ save lên Cloud.' };
  } catch(err){cloudError=err;return {ok:false,msg:isQuotaFailure(err)?sessionFailureMessage(err):(err?.message||'Lưu Cloud thất bại.')};}
  finally{cloudBusy=false;if(auto)autosaveGate.end(cloudError);}
}
export async function loadCloudProfile() {
  if (isAdminPanelAllowed()) return {ok:false,msg:'Chế độ Admin cục bộ không tải Cloud.'};
  try {
    const sdk=await initFirebase(),uid=sdk?.auth?.currentUser?.uid;
    if(!uid)return {ok:false,msg:'Chưa đăng nhập Firebase.'};
    const snap=await withConnectionTimeout(sdk.dbMod.getDocFromServer(sdk.dbMod.doc(sdk.db,'players',uid)),7000,'Tải nhân vật Cloud'),remote=snap.data();
    if(!remote?.profile)return {ok:false,missing:true,msg:'Chưa có nhân vật trên Cloud.'};
    const revision=Number(remote.revision)||0;
    const local=loadAccountLocalProfile(uid);
    // Recover unsent progress only for the same account and base revision.
    const recover=local?.cloudOwnerUid===uid && Number(local.cloudRevision||0)===revision && (Number(local.lastSeenAt)||0)>(Number(remote.profile.lastSeenAt)||0);
    const p=normalizeLoadedProfile(recover?local:{...remote.profile,cloudOwnerUid:uid,cloudRevision:revision});
    if(!p)return {ok:false,msg:'Dữ liệu Cloud không hợp lệ.'};
    hydrateAccountRoster(uid, remote.characterSlots, p);
    saveProfile(p);
    return {ok:true,profile:p,msg:recover?'Đã khôi phục tiến trình cục bộ chưa đồng bộ.':'Đã tải bản lưu từ Cloud!'};
  }catch(err){return {ok:false,unavailable:isConnectionFailure(err),msg:err?.message||'Tải Cloud thất bại.'};}
}
// ===== Friends Helpers (Firestore + Local Demo Fallback) =====
function readLocalFriends() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_FRIENDS_KEY) || 'null');
    if (Array.isArray(raw)) return raw;
  } catch {}
  return [
    { uid: 'demo_1', friendCode: 'TV9K2M', name: 'Mặc Vân Tiêu', realmName: 'Trúc Cơ · Tầng 5', cp: 14800, weaponId: 'sword', weapon2: 'blade', arenaRank: 28, maxHp: 4200, atk: 420, def: 180 },
    { uid: 'demo_2', friendCode: 'LN5R8Q', name: 'Lăng Nhược Khê', realmName: 'Kim Đan · Tầng 2', cp: 32500, weaponId: 'staff', weapon2: 'fan', arenaRank: 14, maxHp: 6800, atk: 650, def: 260 }
  ];
}

function writeLocalFriends(list) {
  try { localStorage.setItem(LOCAL_FRIENDS_KEY, JSON.stringify(list)); } catch {}
}

export async function listFriends() {
  const sdk = await initFirebase();
  if (sdk && sdk.auth.currentUser) {
    const uid = sdk.auth.currentUser.uid;
    try {
      const qSnap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'players', uid, 'friends'));
      const friends = qSnap.docs.map((d) => ({ uid: d.id, ...d.data() }));
      return { mode: 'firebase', friends };
    } catch {
      return { mode: 'firebase', friends: [] };
    }
  }
  return { mode: 'local', friends: readLocalFriends() };
}

export async function addFriendByCode(codeRaw, profile) {
  const code = String(codeRaw || '').trim().toUpperCase();
  if (code.length < 4) return { ok: false, msg: 'Nhập Mã Đạo Hữu hợp lệ (6 ký tự).' };
  const myCode = ensureLocalFriendCode(profile);
  if (code === myCode) return { ok: false, msg: 'Không thể tự kết bạn với chính mình.' };

  const sdk = await initFirebase();
  if (sdk && sdk.auth.currentUser) {
    try {
      const q = sdk.dbMod.query(sdk.dbMod.collection(sdk.db, 'publicProfiles'), sdk.dbMod.where('friendCode', '==', code));
      const snap = await sdk.dbMod.getDocs(q);
      if (snap.empty) return { ok: false, msg: `Không tìm thấy đạo hữu có mã ${code}.` };
      const target = snap.docs[0].data();
      const myUid = sdk.auth.currentUser.uid;
      await sdk.dbMod.setDoc(sdk.dbMod.doc(sdk.db, 'players', myUid, 'friends', target.uid), { ...target, addedAt: Date.now() });
      return { ok: true, msg: `Đã kết bạn với ${target.name}!` };
    } catch (err) {
      return { ok: false, msg: err?.message || 'Kết bạn thất bại.' };
    }
  }

  // Local fallback preview
  const list = readLocalFriends();
  if (list.some((f) => f.friendCode === code)) return { ok: false, msg: `Đã có ${code} trong danh sách bạn bè.` };
  const st = computeStats(profile);
  const wIds = Object.keys(WEAPONS);
  const w1 = wIds[code.charCodeAt(0) % wIds.length];
  const w2 = wIds[code.charCodeAt(1) % wIds.length];
  list.push({
    uid: `local_${code}`,
    friendCode: code,
    name: `Đạo Hữu ${code.slice(0, 4)}`,
    realmName: st.realm?.name || 'Luyện Khí',
    cp: Math.round(st.cp * 1.05),
    weaponId: w1,
    weapon2: w2 === w1 ? 'sword' : w2,
    arenaRank: Math.max(1, (profile.arena?.arenaRank || 100) - 8),
    maxHp: Math.round(st.maxHp * 1.05),
    atk: Math.round(st.atk * 0.92),
    def: Math.round(st.def * 0.85)
  });
  writeLocalFriends(list);
  return { ok: true, msg: `Đã thêm bạn cục bộ (${code}). Dán config Firebase để kết bạn online thật!` };
}

export async function removeFriendByUid(friendUid) {
  const sdk = await initFirebase();
  if (sdk && sdk.auth.currentUser) {
    try {
      await sdk.dbMod.deleteDoc(sdk.dbMod.doc(sdk.db, 'players', sdk.auth.currentUser.uid, 'friends', friendUid));
      return { ok: true, msg: 'Đã xóa bạn.' };
    } catch (err) {
      return { ok: false, msg: err?.message || 'Xóa bạn thất bại.' };
    }
  }
  const next = readLocalFriends().filter((f) => f.uid !== friendUid);
  writeLocalFriends(next);
  return { ok: true, msg: 'Đã xóa khỏi danh sách bạn bè.' };
}

// ===== Live Online Presence (see other players in the same map!) =====
export async function syncOnlinePresence(world) {
  if (isAdminTestMode() || !isFirebaseConfigured() || !world?.profile || !world?.zone || world.zone.instance) return false;
  const sdk = await initFirebase();
  const u = sdk?.auth?.currentUser;
  if (!sdk || !u) return false;
  const p = world.profile;
  if(p.cloudOwnerUid!==u.uid || _claimedUid!==u.uid)return false;
  const st = computeStats(p);
  const code = ensureLocalFriendCode(p);
  const eqSummary = {};
  for (const [slot, item] of Object.entries(p.equipment || {})) {
    if (!item) continue;
    eqSummary[slot] = {
      name: item.name,
      slotName: item.slotName || slot,
      rarityIdx: item.rarityIdx ?? 0,
      rarityName: item.rarityName || 'Phàm Phẩm',
      enh: p.slotEnhance?.[slot] || 0
    };
  }
  if(!presenceGate.begin())return false;
  let presenceError;
  try {
    await sdk.dbMod.setDoc(sdk.dbMod.doc(sdk.db, 'onlinePlayers', u.uid), {
      uid: u.uid,
      friendCode: code,
      name: p.name || 'Đạo Hữu',
      zoneId: world.zone.id,
      x: Math.round(world.player.x),
      y: Math.round(world.player.y),
      vx: Math.round(world.player.vx || 0),
      vy: Math.round(world.player.vy || 0),
      facing: world.player.facing || 1,
      dirMode: world.player.dirMode || 'down',
      characterId: p.characterId || '',
      appearanceToken: encodeAppearance(p),
      gender: p.gender || 'female',
      hat: p.hat || 'bamboo',
      robe: p.robe || 'jade',
      weaponId: p.weaponId || 'sword',
      weapon2: p.dualWeapons?.[1] || 'blade',
      weaponLevel: p.weaponLevels?.[p.weaponId]?.active || 1,
      enhanceLv: p.slotEnhance?.[p.activeWeaponSlot === 'weapon2' ? 'weapon2' : 'weapon'] || 0,
      mountId: p.mounts?.equipped || null,
      mountLv: p.mounts?.equipped ? (p.mounts.levels?.[p.mounts.equipped] || 1) : 1,
      mounted: Boolean(p.mounts?.equipped && p.mounts?.mounted),
      wingId: p.wings?.equipped || null,
      wingLv: p.wings?.equipped ? (p.wings.levels?.[p.wings.equipped] || 1) : 1,
      realmName: st.realm?.name || '',
      cp: st.cp || 0,
      maxHp: st.maxHp || 1000,
      atk: st.atk || 50,
      def: st.def || 20,
      lastAttackAt: world.player._lastAtkAt || 0,
      atkColor: world.player._lastAtkColor || '#79e8ff',
      lastAtkAngle: Number.isFinite(world.player._lastAtkAngle) ? world.player._lastAtkAngle : (world.player.aimAngle || 0),
      lastAtkKind: world.player._lastAtkKind || 'basic',
      lastSkillName: world.player._lastSkillName || '',
      lastSkillRadius: world.player._lastSkillRadius || 72,
      lastSkillElem: world.player._lastSkillElem || '',
      lastSkillId: world.player._lastSkillId || '',
      lastSkillSlot: Number.isFinite(world.player._lastSkillSlot) ? world.player._lastSkillSlot : 0,
      eqSummary,
      updatedAt: Date.now()
    }, { merge: true });
    return true;
  } catch (err) {
    presenceError=err;
    return false;
  } finally { presenceGate.end(presenceError); }
}

// ===== World Chat & Direct Friend Helpers =====
const LOCAL_CHAT_KEY = 'mklv_local_chat_v1';

function readLocalChat() {
  try {
    const arr = JSON.parse(localStorage.getItem(LOCAL_CHAT_KEY) || 'null');
    if (Array.isArray(arr)) return arr;
  } catch {}
  return [
    { id: 'sys_1', name: 'Tiểu Tuệ', realmName: 'Dẫn Đường', text: 'Chào mừng đạo hữu đến với Mặc Kiếm Lưu Vân! Hãy giao lưu và tổ đội tại đây.', ts: Date.now() - 60000 }
  ];
}

export async function fetchWorldChatMessages(limitCount = 40) {
  const sdk = await initFirebase();
  if (sdk && sdk.auth.currentUser) {
    try {
      const snap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'worldChat'));
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      rows.sort((a, b) => (a.ts || 0) - (b.ts || 0));
      return rows.slice(-limitCount);
    } catch {
      return readLocalChat();
    }
  }
  return readLocalChat();
}

export async function sendWorldChatMessage(profile, text) {
  const clean = String(text || '').trim().slice(0, 140);
  if (!clean) return { ok: false, msg: 'Chưa nhập nội dung.' };
  const st = computeStats(profile);
  const sdk = await initFirebase();
  const uid = sdk?.auth?.currentUser?.uid || _currentUser?.uid || 'local';
  const payload = {
    uid,
    name: profile?.name || 'Đạo Hữu',
    realmName: st.realm?.name || '',
    text: clean,
    ts: Date.now()
  };
  if (sdk && sdk.auth.currentUser) {
    try {
      await sdk.dbMod.addDoc(sdk.dbMod.collection(sdk.db, 'worldChat'), payload);
      return { ok: true, mode: 'cloud' };
    } catch (err) {
      // Fallback to local so chat still responds immediately, while reporting exact reason
      const arr = readLocalChat();
      arr.push({ id: `loc_${Date.now()}`, ...payload });
      try { localStorage.setItem(LOCAL_CHAT_KEY, JSON.stringify(arr.slice(-40))); } catch {}
      const code = err?.code || '';
      return {
        ok: true,
        mode: 'local',
        warn: code.includes('permission')
          ? 'Chưa Publish quyền worldChat trên Firestore Rules (tạm gửi cục bộ).'
          : (err?.message || 'Lỗi gửi Cloud (tạm gửi cục bộ).')
      };
    }
  }
  const arr = readLocalChat();
  arr.push({ id: `loc_${Date.now()}`, ...payload });
  try { localStorage.setItem(LOCAL_CHAT_KEY, JSON.stringify(arr.slice(-40))); } catch {}
  return { ok: true, mode: 'local', warn: 'Chưa đăng nhập Firebase — đang gửi chế độ cục bộ.' };
}

export async function addFriendDirect(target) {
  if (!target?.uid) return { ok: false, msg: 'Không tìm thấy thông tin đạo hữu.' };
  const sdk = await initFirebase();
  if (sdk && sdk.auth.currentUser) {
    const myUid = sdk.auth.currentUser.uid;
    if (target.uid === myUid) return { ok: false, msg: 'Không thể tự kết bạn với chính mình.' };
    try {
      await sdk.dbMod.setDoc(sdk.dbMod.doc(sdk.db, 'players', myUid, 'friends', target.uid), {
        uid: target.uid,
        friendCode: target.friendCode || '',
        name: target.name || 'Đạo Hữu',
        realmName: target.realmName || '',
        cp: target.cp || 0,
        weaponId: target.weaponId || 'sword',
        weapon2: target.weapon2 || 'blade',
        maxHp: target.maxHp || 1000,
        atk: target.atk || 50,
        def: target.def || 20,
        addedAt: Date.now()
      });
      return { ok: true, msg: `Đã kết bạn với ${target.name}!` };
    } catch (err) {
      return { ok: false, msg: err?.message || 'Kết bạn thất bại.' };
    }
  }
  const list = readLocalFriends();
  if (list.some((f) => f.uid === target.uid)) return { ok: false, msg: `Đã là bạn với ${target.name}.` };
  list.push(target);
  writeLocalFriends(list);
  return { ok: true, msg: `Đã thêm ${target.name} vào danh sách bạn bè!` };
}

export async function isCharacterNameTaken(name) {
  const clean = String(name || '').trim().toLowerCase();
  if (!clean) return false;
  if (!isFirebaseConfigured()) return false;
  const sdk = await initFirebase();
  const u = sdk?.auth?.currentUser;
  if (!sdk || !u) return false;
  try {
    const snap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'publicProfiles'));
    return snap.docs.some((d) => {
      const data = d.data();
      return data && data.uid !== u.uid && String(data.name || '').trim().toLowerCase() === clean;
    });
  } catch {
    return false;
  }
}

export async function fetchOnlinePlayersInZone(zoneId) {
  if (!isFirebaseConfigured() || !zoneId) return [];
  const sdk = await initFirebase();
  const u = sdk?.auth?.currentUser;
  if (!sdk || !u) return [];
  try {
    const q = sdk.dbMod.query(
      sdk.dbMod.collection(sdk.db, 'onlinePlayers'),
      sdk.dbMod.where('zoneId', '==', zoneId)
    );
    const snap = await sdk.dbMod.getDocs(q);
    const cutoff = Date.now() - CLOUD_PRESENCE_TTL_MS;
    return snap.docs
      .map((d) => d.data())
      .filter((row) => row && row.uid !== u.uid && (row.updatedAt || 0) >= cutoff);
  } catch {
    return [];
  }
}

let _unsubPresence = null;
export async function subscribeOnlinePlayersInZone(zoneId, onUpdate) {
  if (typeof _unsubPresence === 'function') {
    try { _unsubPresence(); } catch {}
    _unsubPresence = null;
  }
  if (!isFirebaseConfigured() || !zoneId || typeof onUpdate !== 'function') return;
  const sdk = await initFirebase();
  const u = sdk?.auth?.currentUser;
  if (!sdk || !u || typeof sdk.dbMod.onSnapshot !== 'function') return;
  const q = sdk.dbMod.query(
    sdk.dbMod.collection(sdk.db, 'onlinePlayers'),
    sdk.dbMod.where('zoneId', '==', zoneId)
  );
  _unsubPresence = sdk.dbMod.onSnapshot(q, (snap) => {
    const cutoff = Date.now() - CLOUD_PRESENCE_TTL_MS;
    const list = snap.docs
      .map((d) => d.data())
      .filter((row) => row && row.uid !== u.uid && (row.updatedAt || 0) >= cutoff);
    onUpdate(list);
  }, () => {});
}

export function renderFriendsModal({ world, bodyEl, titleEl, closeModal, onRefreshHud }) {
  const p = world.profile;
  const code = ensureLocalFriendCode(p);
  titleEl.textContent = 'Tài Khoản & Bạn Bè';

  const draw = async (statusMsg = '') => {
    const status = getFirebaseStatus();
    const { friends } = await listFriends();
    bodyEl.innerHTML = `
      <div class="social-modal">
        <div class="social-mode-badge ${status.mode === 'firebase' ? 'is-live' : ''}">
          ${status.mode === 'firebase'
            ? '🟢 Đã kết nối Firebase Cloud'
            : '🟡 Chế độ cục bộ · Dán key vào src/firebaseConfig.js để bật Online'}
        </div>
        ${statusMsg ? `<div class="social-msg">${statusMsg}</div>` : ''}

        <section class="social-card">
          <div class="social-card-head">
            <b>Tài Khoản Đạo Lộ</b>
            <span class="friend-code-pill" title="Mã kết bạn của bạn">Mã: <b>${code}</b></span>
          </div>
          ${status.user ? `
            <div class="social-logged">
              <div>Đang đăng nhập: <b>${status.user.email || status.user.displayName || 'Đạo hữu'}</b></div>
              <div class="social-btn-row">
                <small style="display:block">Tự lưu mỗi 20 giây khi nhân vật đã liên kết. Phiên bản: ${p.cloudRevision||0} ${p.cloudLastSyncedAt?'· Lần cuối: '+new Date(p.cloudLastSyncedAt).toLocaleTimeString('vi-VN'): ''}</small>
                <button type="button" class="soc-btn" id="soc-cloud-save">☁ Lưu Cloud</button>
                <button type="button" class="soc-btn" id="soc-cloud-load">⬇ Tải Cloud</button>
                <button type="button" class="soc-btn is-danger" id="soc-logout">Đăng Xuất</button>
              </div>
            </div>
          ` : `
            <div class="social-auth-form">
              <input id="soc-email" type="email" placeholder="Email đăng nhập..." />
              <input id="soc-pass" type="password" placeholder="Mật khẩu (≥ 6 ký tự)..." />
              <div class="social-btn-row">
                <button type="button" class="soc-btn is-gold" id="soc-login">Đăng Nhập</button>
                <button type="button" class="soc-btn" id="soc-register">Đăng Ký Mới</button>
              </div>
            </div>
          `}
        </section>

        <section class="social-card">
          <div class="social-card-head"><b>Kết Bạn Theo Mã Đạo Hữu</b></div>
          <div class="social-add-row">
            <input id="soc-friend-code" type="text" maxlength="8" placeholder="VD: TV9K2M" />
            <button type="button" class="soc-btn is-gold" id="soc-add-friend">+ Kết Bạn</button>
          </div>
        </section>

        <section class="social-card">
          <div class="social-card-head"><b>Danh Sách Đạo Hữu (${friends.length})</b></div>
          <div class="social-friend-list">
            ${friends.length ? friends.map((f, i) => `
              <div class="social-friend-row">
                <div class="sf-info">
                  <b>${f.name}</b>
                  <small>${f.realmName} · LC ${formatNumber(f.cp || 0)} · Mã ${f.friendCode || '—'}</small>
                </div>
                <div class="sf-actions">
                  <button type="button" class="soc-btn-mini is-gold" data-spar="${i}">⚔ So Tài</button>
                  <button type="button" class="soc-btn-mini is-danger" data-del="${f.uid}">✕</button>
                </div>
              </div>
            `).join('') : '<small style="color:#8ca5b8">Chưa có bạn bè. Hãy nhập Mã Đạo Hữu để kết giao!</small>'}
          </div>
        </section>
      </div>
    `;

    bodyEl.querySelector('#soc-login')?.addEventListener('click', async () => {
      const res = await loginAccount(bodyEl.querySelector('#soc-email').value, bodyEl.querySelector('#soc-pass').value);
      if(res.ok)await claimActiveSession();
      draw(res.msg);
    });
    bodyEl.querySelector('#soc-register')?.addEventListener('click', async () => {
      const res = await registerAccount(bodyEl.querySelector('#soc-email').value, bodyEl.querySelector('#soc-pass').value, p);
      draw(res.msg);
    });
    bodyEl.querySelector('#soc-logout')?.addEventListener('click', async () => {
      const res = await logoutAccount();
      draw(res.msg);
    });
    bodyEl.querySelector('#soc-cloud-save')?.addEventListener('click', async () => {
      const res = await saveCloudProfile(p);
      draw(res.msg);
    });
    bodyEl.querySelector('#soc-cloud-load')?.addEventListener('click', async () => {
      const res = await loadCloudProfile();
      if (res.ok && res.profile) {
        Object.assign(world.profile, res.profile);
        onRefreshHud?.();
      }
      draw(res.msg);
    });
    bodyEl.querySelector('#soc-add-friend')?.addEventListener('click', async () => {
      const res = await addFriendByCode(bodyEl.querySelector('#soc-friend-code').value, p);
      draw(res.msg);
    });
    bodyEl.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const res = await removeFriendByUid(btn.dataset.del);
        draw(res.msg);
      });
    });
    bodyEl.querySelectorAll('[data-spar]').forEach(btn=>btn.addEventListener('click',async()=>{
      const f=friends[Number(btn.dataset.spar)];if(!f)return;
      try{await invokeOnlineGame(p,'invite',{target:f.uid,kind:'duel'});world._onlineTab='duel';world.onOpenModal('online');}
      catch(e){world.onAlert(e.message||'Tiên Hội chưa kết nối.');}
    }));

  };
  draw();
}

function applyServerPatch(profile, patch) {
  if (!profile || !patch || typeof patch !== 'object') return;
  if (patch.jade !== undefined) profile.jade = Number(patch.jade) || 0;
  if (patch.nguyenBao !== undefined) profile.nguyenBao = Number(patch.nguyenBao) || 0;
  if (patch.xp !== undefined) profile.xp = Number(patch.xp) || 0;
  if (patch.offlinePendingSec !== undefined) profile.offlinePendingSec = Number(patch.offlinePendingSec) || 0;
  if (patch.lastSeenAt !== undefined) profile.lastSeenAt = Number(patch.lastSeenAt) || profile.lastSeenAt;
  if (patch.lastServerSeenAt !== undefined) profile.lastServerSeenAt = Number(patch.lastServerSeenAt) || profile.lastServerSeenAt;
  if (patch.items && typeof patch.items === 'object') profile.items = { ...(profile.items || {}), ...patch.items };
  if (Array.isArray(patch.bag)) profile.bag = patch.bag;
  if (patch.inheritance && typeof patch.inheritance === 'object') profile.inheritance = patch.inheritance;
  if (Array.isArray(patch.claimedMails)) profile.claimedMails = patch.claimedMails;
  if (Array.isArray(patch.redeemedCodes)) profile.redeemedCodes = patch.redeemedCodes;
  if (patch.checkin && typeof patch.checkin === 'object') profile.checkin = patch.checkin;
  if (patch.dailies && typeof patch.dailies === 'object') profile.dailies = patch.dailies;
  if (patch.questTotals && typeof patch.questTotals === 'object') profile.questTotals = { ...(profile.questTotals || {}), ...patch.questTotals };
  saveProfile(profile);
}

async function getCallable(name) {
  const sdk = await initFirebase();
  if (!sdk || !sdk.auth?.currentUser) return null;
  if (!sdk.fnMod) {
    const fnMod = await withConnectionTimeout(
      import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-functions.js`),
      10000,
      'Firebase Functions SDK'
    );
    sdk.fnMod = fnMod;
    sdk.functions = fnMod.getFunctions(sdk.app, 'asia-southeast1');
  }
  return sdk.fnMod.httpsCallable(sdk.functions, name);
}

function isFnUnavailableError(err) {
  const c = String(err?.code || '').toLowerCase();
  const m = String(err?.message || '').toLowerCase();
  return c.includes('not-found') || c.includes('unimplemented') || c.includes('unavailable') || m.includes('cors') || m.includes('failed to fetch');
}

// Server-authoritative Cloud Function calls for Mail, Giftcode, Check-in, Daily, Offline XP & Leaderboard
export async function invokeWelfare(profile, action, args = {}) {
  if (isAdminTestMode() || !isFirebaseConfigured()) return { mode: 'local', unavailable: true };
  try {
    const fn = await getCallable('welfareAction');
    if (!fn) return { mode: 'local', unavailable: true };
    const resp = await withConnectionTimeout(fn({ action, ...args }), 10000, 'Máy chủ phúc lợi');
    const data = resp?.data || {};
    if (data.patch) applyServerPatch(profile, data.patch);
    return { mode: 'cloud', ...data };
  } catch (err) {
    if (isFnUnavailableError(err)) return { mode: 'fallback', unavailable: true };
    return { mode: 'cloud', ok: false, msg: err?.message || 'Thao tác máy chủ thất bại.' };
  }
}

// Cloud Functions Escrow Market (Tiên Thị) + fallback to Spark mode for Party/Duel/Guild
export async function invokeMarket(profile, action, args = {}) {
  if (isAdminTestMode()) throw Error('Chế độ Admin cục bộ không kết nối Tiên Thị.');
  const sdk = await initFirebase();
  if (!sdk?.auth?.currentUser) throw Error('Đăng nhập tài khoản Firebase trước khi vào Tiên Thị.');
  if (profile?.cloudOwnerUid && profile.cloudOwnerUid !== sdk.auth.currentUser.uid) throw Error('Nhân vật thuộc tài khoản khác.');
  try {
    const fn = await getCallable('onlineGame');
    if (!fn) throw Error('Chưa kết nối được Cloud Functions.');
    const resp = await withConnectionTimeout(fn({ action, name: profile?.name || 'Đạo Hữu', ...args }), 12000, 'Tiên Thị');
    const data = resp?.data || {};
    if (data.profilePatch) applyServerPatch(profile, data.profilePatch);
    return data;
  } catch (err) {
    if (isFnUnavailableError(err)) {
      throw Error('Tiên Thị cần triển khai Cloud Functions (`firebase deploy --only functions`) trên dự án Firebase.');
    }
    throw err;
  }
}

// Spark mode: Firestore transactions with explicit security rules. No billing upgrade.
export async function invokeOnlineGame(profile,action,args={}){
  if(isAdminTestMode())throw Error('Chế độ Admin cục bộ không kết nối Tiên Hội.');
  const sdk=await initFirebase();
  if(!sdk?.auth?.currentUser)throw Error('Đăng nhập tài khoản Firebase trước khi sử dụng Tiên Hội.');
  if(profile?.cloudOwnerUid && profile.cloudOwnerUid!==sdk.auth.currentUser.uid)throw Error('Nhân vật thuộc tài khoản khác.');
  return sparkOnlineGame(sdk,profile,action,args);
}
