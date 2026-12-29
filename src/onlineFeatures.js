// Hệ thống Online & Vận Hành cho Mặc Kiếm Lưu Vân:
//   - Hòm Thư (mails), Giftcode (giftcodes), Báo lỗi / Góp ý (tickets)
//   - Bảng Xếp Hạng Top 50 (publicProfiles: Lực Chiến / Cảnh Giới / Lôi Đài)
//   - World Chat thời gian thực (world_chat, cooldown 5s, [Thiên Đạo], [GM], ghim tin, mute)
//   - Phúc Lợi: Điểm danh 7 ngày & Quà Online (15 / 30 / 60 phút)
// Tự động chạy Mock Mode mượt ở local khi chưa cấu hình/đăng nhập Firebase.
import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebaseConfig.js?v=20261228fb2';
import { computeStats, saveProfile } from './state.js';
import { REALMS } from './data.js';
import { formatNumber } from './progressionFeedback.js';
import { invokeWelfare } from './firebaseService.js?v=20261229outfit1';

const FB_VER = '10.12.5';
const MOCK_MAILS_KEY = 'mklv_mock_mails_v1';
const MOCK_CODES_KEY = 'mklv_mock_giftcodes_v1';
const MOCK_TICKETS_KEY = 'mklv_mock_tickets_v1';
const MOCK_CHAT_KEY = 'mklv_mock_world_chat_v2';
const MOCK_CFG_KEY = 'mklv_mock_server_cfg_v1';

export const CHAT_COOLDOWN_MS = 5000;
export const CHAT_MAX_LEN = 120;

export const CHECKIN_REWARDS = [
  { day: 1, label: 'Ngày 1', jade: 46, enhStone: 8, pills: 3 },
  { day: 2, label: 'Ngày 2', jade: 68, enhStone: 12, pills: 4 },
  { day: 3, label: 'Ngày 3', jade: 99, enhStone: 16, pills: 5 },
  { day: 4, label: 'Ngày 4', jade: 133, enhStone: 20, pills: 6 },
  { day: 5, label: 'Ngày 5', jade: 182, enhStone: 26, pills: 8 },
  { day: 6, label: 'Ngày 6', jade: 247, enhStone: 35, pills: 10 },
  { day: 7, label: 'Ngày 7', jade: 380, enhStone: 50, pills: 15, gearBox: 1 }
];

export const ONLINE_GIFT_TIERS = [
  { mins: 15, label: '15 phút', jade: 57, enhStone: 10, pills: 3 },
  { mins: 30, label: '30 phút', jade: 114, enhStone: 20, pills: 5 },
  { mins: 60, label: '60 phút', jade: 228, enhStone: 40, pills: 10 }
];

let _sdk = null;
let _lastChatSentAt = 0;

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function readJson(key, fallback) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    return raw ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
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
    _sdk = { app, auth, db, dbMod };
    return _sdk;
  } catch {
    return null;
  }
}

export function ensureOnlineState(profile) {
  if (!profile) return;
  const t = todayKey();
  if (!profile.checkin || typeof profile.checkin !== 'object') {
    profile.checkin = { streak: 0, lastDay: '', claimedDays: [] };
  }
  if (!Array.isArray(profile.checkin.claimedDays)) profile.checkin.claimedDays = [];
  if (!profile.onlineGift || typeof profile.onlineGift !== 'object') {
    profile.onlineGift = { day: t, seconds: 0, claimed: [] };
  }
  if (profile.onlineGift.day !== t) {
    profile.onlineGift = { day: t, seconds: 0, claimed: [] };
  }
  if (!Array.isArray(profile.onlineGift.claimed)) profile.onlineGift.claimed = [];
  if (!Array.isArray(profile.redeemedCodes)) profile.redeemedCodes = [];
  if (!Array.isArray(profile.claimedMails)) profile.claimedMails = [];
  if (typeof profile.muted !== 'boolean') profile.muted = false;
}

export function applyRewards(profile, rewards = {}) {
  const got = [];
  const jade = Math.max(0, Math.round(rewards.jade || 0));
  // Tự động gộp Ngân Bảo cũ (nếu có trong thư/giftcode cũ) vào Nguyên Bảo
  const nguyenBao = Math.max(0, Math.round((rewards.nguyenBao || 0) + (rewards.nganBao || 0)));
  const enhStone = Math.max(0, Math.round(rewards.enhStone || 0));
  const pills = Math.max(0, Math.round(rewards.pills || 0));
  if (jade > 0) {
    profile.jade = (profile.jade || 0) + jade;
    got.push(`+${formatNumber(jade)} Linh Ngọc`);
  }
  if (nguyenBao > 0) {
    profile.nguyenBao = (profile.nguyenBao || 0) + nguyenBao;
    got.push(`+${formatNumber(nguyenBao)} Nguyên Bảo`);
  }
  if (enhStone > 0) {
    profile.materials = profile.materials || {};
    profile.materials.enhStone = (profile.materials.enhStone || 0) + enhStone;
    profile.enhStones = (profile.enhStones || 0) + enhStone;
    got.push(`+${enhStone} Đá Cường Hóa`);
  }
  if (pills > 0) {
    profile.pills = (profile.pills || 0) + pills;
    profile.potions = profile.potions || {};
    profile.potions.hp = (profile.potions.hp || 0) + pills;
    got.push(`+${pills} Đan Dược`);
  }
  if (rewards.gearBox) {
    profile.jade = (profile.jade || 0) + 190;
    got.push('+1 Hộp Trang Bị (quy đổi +190 Linh Ngọc)');
  }
  saveProfile(profile);
  return got;
}

// ===== 1. HÒM THƯ (MAILS) =====
function getMockMails() {
  const existing = readJson(MOCK_MAILS_KEY, null);
  if (Array.isArray(existing)) return existing;
  const seed = [
    {
      id: 'welcome_all',
      scope: 'all',
      toUid: '',
      sender: 'Thiên Đạo',
      title: 'Thư Chào Mừng Đạo Hữu',
      body: 'Chào mừng đạo hữu gia nhập Mặc Kiếm Lưu Vân! Chúc đạo hữu sớm ngày Phi Thăng.',
      rewards: { jade: 114, nguyenBao: 450, enhStone: 15, pills: 5 },
      createdAt: Date.now() - 3600000
    }
  ];
  writeJson(MOCK_MAILS_KEY, seed);
  return seed;
}

export async function fetchMails(profile) {
  ensureOnlineState(profile);
  const sdk = await getFs();
  const uid = sdk?.auth?.currentUser?.uid || '';
  if (sdk && uid) {
    try {
      const snap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'mails'));
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((m) => m.scope === 'all' || m.toUid === uid);
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      return { mode: 'cloud', mails: list };
    } catch {}
  }
  const local = getMockMails().filter((m) => m.scope === 'all' || (uid && m.toUid === uid) || m.toUid === 'local');
  local.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return { mode: 'mock', mails: local };
}

export async function claimMail(profile, mail) {
  ensureOnlineState(profile);
  if (!mail || profile.claimedMails.includes(mail.id)) {
    return { ok: false, msg: 'Thư này đã nhận quà rồi.' };
  }
  const srv = await invokeWelfare(profile, 'claimMail', { mailId: mail.id });
  if (srv.mode === 'cloud') return { ok: Boolean(srv.ok), msg: srv.msg };
  profile.claimedMails.push(mail.id);
  const got = applyRewards(profile, mail.rewards || {});
  return { ok: true, msg: got.length ? `Đã nhận: ${got.join(', ')}` : 'Đã đánh dấu đã đọc.' };
}

export async function claimAllMails(profile, mails) {
  ensureOnlineState(profile);
  const srv = await invokeWelfare(profile, 'claimAllMails', {});
  if (srv.mode === 'cloud') return { ok: Boolean(srv.ok), msg: srv.msg };
  let count = 0;
  const total = { jade: 0, nguyenBao: 0, enhStone: 0, pills: 0, gearBox: 0 };
  for (const m of mails || []) {
    if (!m || profile.claimedMails.includes(m.id)) continue;
    profile.claimedMails.push(m.id);
    const r = m.rewards || {};
    total.jade += r.jade || 0;
    total.nguyenBao += (r.nguyenBao || 0) + (r.nganBao || 0);
    total.enhStone += r.enhStone || 0;
    total.pills += r.pills || 0;
    total.gearBox += r.gearBox || 0;
    count++;
  }
  if (count === 0) return { ok: false, msg: 'Không có thư mới để nhận.' };
  const got = applyRewards(profile, total);
  return { ok: true, msg: `Đã nhận ${count} thư: ${got.join(', ')}` };
}

// ===== 2. GIFTCODE =====
function getMockCodes() {
  const existing = readJson(MOCK_CODES_KEY, null);
  if (existing && typeof existing === 'object') return existing;
  const seed = {
    MACKIEM2026: { active: true, expiresAt: Date.now() + 86400000 * 365, maxUses: 9999, usedCount: 0, rewards: { jade: 190, nguyenBao: 800, enhStone: 20, pills: 8 } },
    TANTHU888: { active: true, expiresAt: Date.now() + 86400000 * 365, maxUses: 9999, usedCount: 0, rewards: { jade: 338, nguyenBao: 1388, enhStone: 30, pills: 10 } }
  };
  writeJson(MOCK_CODES_KEY, seed);
  return seed;
}

export async function redeemGiftcode(profile, rawCode) {
  ensureOnlineState(profile);
  const code = String(rawCode || '').trim().toUpperCase();
  if (code.length < 3) return { ok: false, msg: 'Vui lòng nhập mã Giftcode hợp lệ.' };
  if (profile.redeemedCodes.includes(code)) return { ok: false, msg: `Bạn đã sử dụng mã ${code} rồi.` };

  const srv = await invokeWelfare(profile, 'redeemGiftcode', { code });
  if (srv.mode === 'cloud') return { ok: Boolean(srv.ok), msg: srv.msg };

  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    try {
      const ref = sdk.dbMod.doc(sdk.db, 'giftcodes', code);
      const snap = await sdk.dbMod.getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        if (!data.active) return { ok: false, msg: 'Mã Giftcode đã bị vô hiệu hóa.' };
        if (data.expiresAt && Date.now() > data.expiresAt) return { ok: false, msg: 'Mã Giftcode đã hết hạn.' };
        if (data.maxUses && (data.usedCount || 0) >= data.maxUses) return { ok: false, msg: 'Mã Giftcode đã hết lượt nhập.' };
        const uid = sdk.auth.currentUser.uid;
        if (data.usedBy?.[uid]) return { ok: false, msg: 'Tài khoản này đã dùng mã rồi.' };
        await sdk.dbMod.updateDoc(ref, {
          usedCount: (data.usedCount || 0) + 1,
          [`usedBy.${uid}`]: Date.now()
        }).catch(() => {});
        profile.redeemedCodes.push(code);
        const got = applyRewards(profile, data.rewards || {});
        return { ok: true, msg: `Đổi mã ${code} thành công! ${got.join(', ')}` };
      }
    } catch {}
  }

  // Mock fallback (hoạt động cả local)
  const codes = getMockCodes();
  const c = codes[code];
  if (!c) return { ok: false, msg: `Không tìm thấy mã ${code}. (Thử: MACKIEM2026 hoặc TANTHU888)` };
  if (!c.active) return { ok: false, msg: 'Mã Giftcode đã đóng.' };
  if (c.expiresAt && Date.now() > c.expiresAt) return { ok: false, msg: 'Mã Giftcode đã hết hạn.' };
  c.usedCount = (c.usedCount || 0) + 1;
  writeJson(MOCK_CODES_KEY, codes);
  profile.redeemedCodes.push(code);
  const got = applyRewards(profile, c.rewards || {});
  return { ok: true, msg: `Đổi mã ${code} thành công! ${got.join(', ')}` };
}

// ===== 3. BÁO LỖI / GÓP Ý (TICKETS) =====
export async function submitTicket(profile, message) {
  const clean = String(message || '').trim().slice(0, 500);
  if (clean.length < 5) return { ok: false, msg: 'Vui lòng mô tả tối thiểu 5 ký tự.' };
  const st = computeStats(profile);
  const sdk = await getFs();
  const uid = sdk?.auth?.currentUser?.uid || 'local';
  const device = typeof navigator !== 'undefined' ? (navigator.userAgent || '').slice(0, 120) : 'unknown';
  const payload = {
    uid,
    name: profile?.name || 'Đạo Hữu',
    realmName: st.realm?.name || REALMS[0]?.name || '',
    device,
    message: clean,
    status: 'new',
    reply: '',
    createdAt: Date.now()
  };
  if (sdk && sdk.auth.currentUser) {
    try {
      await sdk.dbMod.addDoc(sdk.dbMod.collection(sdk.db, 'tickets'), payload);
      return { ok: true, msg: 'Đã gửi báo lỗi / góp ý tới GM thành công!' };
    } catch {}
  }
  const arr = readJson(MOCK_TICKETS_KEY, []);
  arr.unshift({ id: `tk_${Date.now()}`, ...payload });
  writeJson(MOCK_TICKETS_KEY, arr.slice(0, 100));
  return { ok: true, msg: 'Đã ghi nhận phiếu góp ý (chế độ local mock).' };
}

// ===== 4. BẢNG XẾP HẠNG TOP 50 (LEADERBOARD) =====
export async function fetchLeaderboard(profile, mode = 'cp') {
  const st = computeStats(profile);
  const me = {
    uid: 'me',
    name: profile?.name || 'Bạn',
    realmIdx: profile?.realmIdx || 0,
    realmName: st.realm?.name || '',
    cp: st.cp || 0,
    arenaRank: profile?.arena?.arenaRank || 100,
    weaponId: profile?.weaponId || 'sword',
    weapon2: profile?.dualWeapons?.[1] || 'blade',
    eqSummary: {}
  };
  let rows = [];
  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    me.uid = sdk.auth.currentUser.uid;
    try {
      const snap = await sdk.dbMod.getDocs(sdk.dbMod.collection(sdk.db, 'publicProfiles'));
      rows = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
    } catch {}
  }
  if (!rows.length) {
    rows = [
      { uid: 'npc_1', name: 'Mặc Vân Tiêu', realmIdx: 12, realmName: 'Kim Đan · Tầng 3', cp: Math.max(st.cp * 1.8, 52000), arenaRank: 1, weaponId: 'sword', weapon2: 'blade' },
      { uid: 'npc_2', name: 'Lăng Nhược Khê', realmIdx: 10, realmName: 'Trúc Cơ · Tầng 9', cp: Math.max(st.cp * 1.4, 34000), arenaRank: 2, weaponId: 'staff', weapon2: 'umbrella' },
      { uid: 'npc_3', name: 'Tạ Thiên Hành', realmIdx: 9, realmName: 'Trúc Cơ · Tầng 7', cp: Math.max(st.cp * 1.2, 26000), arenaRank: 3, weaponId: 'spear', weapon2: 'bow' },
      me
    ];
  } else if (!rows.some((r) => r.uid === me.uid)) {
    rows.push(me);
  }
  rows.sort((a, b) => {
    if (mode === 'realm') return (b.realmIdx || 0) - (a.realmIdx || 0) || (b.cp || 0) - (a.cp || 0);
    if (mode === 'arena') return (a.arenaRank || 999) - (b.arenaRank || 999);
    return (b.cp || 0) - (a.cp || 0);
  });
  const top50 = rows.slice(0, 50);
  const myIndex = rows.findIndex((r) => r.uid === me.uid);
  return { rows: top50, myRank: myIndex >= 0 ? myIndex + 1 : rows.length, me };
}

// ===== 5. WORLD CHAT (world_chat) =====
export async function fetchPinnedChat() {
  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    try {
      const snap = await sdk.dbMod.getDoc(sdk.dbMod.doc(sdk.db, 'server_config', 'runtime'));
      if (snap.exists()) return snap.data()?.pinnedChat || '';
    } catch {}
  }
  return readJson(MOCK_CFG_KEY, {}).pinnedChat || '';
}

export const CHAT_CHANNELS = [
  { id: 'world', label: 'Thế giới', short: 'TG', placeholder: 'Thế giới · Nhập tin nhắn' },
  { id: 'nearby', label: 'Lân cận', short: 'Lân', placeholder: 'Lân cận · Nhập tin nhắn' },
  { id: 'party', label: 'Đội', short: 'Đội', placeholder: 'Đội · Nhập tin nhắn' },
  { id: 'sect', label: 'Tông môn', short: 'Môn', placeholder: 'Tông môn · Nhập tin nhắn' },
  { id: 'whisper', label: 'Riêng', short: 'Riêng', placeholder: 'Riêng · Nhập tin nhắn' }
];
export const CHAT_EMOJIS = ['😊', '😂', '👍', '⚔', '🔥', '💎', '🙏', '🎉', '😭', '😎', '❤', '✨', '⚡', '🐉', '🍵', '🛡'];

const CHAT_CHANNEL_SET = new Set(CHAT_CHANNELS.map((c) => c.id));
const normalizeChatChannel = (ch) => CHAT_CHANNEL_SET.has(ch) ? ch : 'world';

function defaultMockChatMessages(now = Date.now()) {
  return [
    { id: 'sys_world', channel: 'world', kind: 'system', name: 'Thiên Đạo', realmName: '', text: 'Chào mừng đạo hữu đến với Mặc Kiếm Lưu Vân!', ts: now - 90000 },
    { id: 'sys_nearby', channel: 'nearby', kind: 'system', name: 'Lân Cận', realmName: '', text: 'Bạn đang trò chuyện với đạo hữu quanh khu vực hiện tại.', ts: now - 70000 },
    { id: 'sys_party', channel: 'party', kind: 'system', name: 'Tổ Đội', realmName: '', text: 'Lập tổ đội Tiên Hội để trò chuyện riêng và cùng săn Boss.', ts: now - 50000 },
    { id: 'sys_sect', channel: 'sect', kind: 'system', name: 'Tông Môn', realmName: '', text: 'Chưa vào tông môn hoặc đang ở chế độ thử cục bộ.', ts: now - 35000 },
    { id: 'sys_whisper', channel: 'whisper', kind: 'system', name: 'Mật Đàm', realmName: '', text: 'Nhập tên đạo hữu rồi gửi lời nhắn riêng tư.', ts: now - 20000 }
  ];
}


export function visibleChatMessages(list,profile) {
  const blocked=new Set(profile?.blockedPlayers||[]);
  return (list||[]).filter(m=>!m.deleted&&!blocked.has(m.uid)&&!blocked.has(m.name));
}
export async function chatCollection(sdk,ch,extra={}) {
  const {db,dbMod:m,auth}=sdk, uid=auth.currentUser.uid;
  if(ch==='world')return m.collection(db,'world_chat_v3');
  if(ch==='whisper')return m.collection(db,'chatInbox',uid,'messages');
  if(ch==='nearby'){
    const p=await m.getDoc(m.doc(db,'onlinePlayers',uid));
    const zone=p.data()?.zoneId;
    if(!zone||zone!==extra.zoneId)throw Error('Chưa xác nhận khu vực hiện tại.');
    return m.collection(db,'zoneChat',zone,'messages');
  }
  const c=ch==='party'?'sparkParties':'sparkGuilds';
  const members=await m.getDocs(m.query(m.collection(db,c),m.where('members','array-contains',uid),m.limit(2)));
  if(members.docs.length!==1)throw Error(ch==='party'?'Bạn chưa có tổ đội.':'Bạn chưa có tông môn.');
  return m.collection(db,c,members.docs[0].id,'chat');
}
export async function fetchWorldChatV2(limitCount=50,channel='world',extra={}) {
  const ch=normalizeChatChannel(channel),sdk=await getFs(),count=Math.max(1,Math.min(100,Math.floor(Number(limitCount)||50)));
  if(sdk?.auth.currentUser){
    if(extra.profile?.cloudOwnerUid&&extra.profile.cloudOwnerUid!==sdk.auth.currentUser.uid)return [];
    try{
      const c=await chatCollection(sdk,ch,extra),m=sdk.dbMod;
      const s=await m.getDocs(m.query(c,m.orderBy('ts','desc'),m.limit(count)));
      return visibleChatMessages(s.docs.map(d=>({id:d.id,...d.data()})).reverse(),extra.profile);
    }catch{return [];}
  }
  if(extra.profile?.cloudOwnerUid)return [];
  const stored=readJson(MOCK_CHAT_KEY,null),base=Array.isArray(stored)&&stored.length?stored:defaultMockChatMessages();
  return visibleChatMessages(base.filter(m=>normalizeChatChannel(m.channel)===ch&&(ch==='world'||m.id?.startsWith('sys_')||(ch==='nearby'&&m.zoneId===extra.zoneId))),extra.profile).slice(-count);
}
export async function sendWorldChatV2(profile,rawText,kind='player',channel='world',extra={}){
  const ch=normalizeChatChannel(channel), now=Date.now(),clean=String(rawText||'').trim().slice(0,CHAT_MAX_LEN);
  if(!clean)return {ok:false,msg:'Chưa nhập nội dung.'};
  if(kind==='player'&&profile?.muted)return {ok:false,msg:'Tài khoản đang bị cấm chat.'};
  if(kind==='player'&&now-_lastChatSentAt<CHAT_COOLDOWN_MS)return {ok:false,msg:'Vui lòng chờ trước khi gửi tiếp.'};
  const sdk=await getFs(),uid=sdk?.auth.currentUser?.uid;
  const payload={uid:uid||'local',name:profile?.name||'Đạo Hữu',realmName:profile?computeStats(profile).realm?.name||'':'',kind,channel:ch,text:clean,ts:now,deleted:false};
  if(uid){
    if(kind!=='player')return {ok:false,msg:'Thông báo hệ thống online phải do máy chủ gửi.'};
    if(!profile||profile.cloudOwnerUid&&profile.cloudOwnerUid!==uid)return {ok:false,msg:'Phiên chơi không hợp lệ.'};
    try{
      const m=sdk.dbMod,db=sdk.db;
      if(ch==='whisper'){
        const targetName=String(extra.targetName||'').trim();
        if(!targetName)throw Error('Nhập tên người nhận.');
        const matches=await m.getDocs(m.query(m.collection(db,'publicProfiles'),m.where('name','==',targetName),m.limit(2)));
        if(matches.docs.length!==1)throw Error('Không tìm thấy tên duy nhất. Hãy kiểm tra tên người nhận.');
        const targetUid=matches.docs[0].id;
        if(targetUid===uid)throw Error('Không thể mật đàm với chính mình.');
        payload.targetUid=targetUid;payload.targetName=targetName;
        const out=m.doc(m.collection(db,'chatInbox',uid,'messages'));
        const incoming=m.doc(db,'chatInbox',targetUid,'messages',out.id);
        const batch=m.writeBatch(db);batch.set(out,payload);batch.set(incoming,payload);await batch.commit();
      }else{
        const c=await chatCollection(sdk,ch,extra);
        await m.addDoc(c,payload);
      }
      _lastChatSentAt=now;
      return {ok:true,mode:'cloud',message:payload};
    }catch(e){return {ok:false,msg:e?.message||'Không gửi được tin nhắn online.'};}
  }
  if(profile?.cloudOwnerUid)return {ok:false,msg:'Chưa xác nhận phiên chơi online.'};
  if(ch!=='world'&&ch!=='nearby')return {ok:false,msg:'Kênh này cần kết nối máy chủ.'};
  if(ch==='nearby')payload.zoneId=extra.zoneId||'';
  if(kind==='system')payload.name='Thiên Đạo';
  if(kind==='gm')payload.name='GM';
  const existing=readJson(MOCK_CHAT_KEY,null),arr=Array.isArray(existing)&&existing.length?existing:defaultMockChatMessages(now);
  arr.push({id:'wc_'+now,...payload});writeJson(MOCK_CHAT_KEY,arr.slice(-120));
  if(kind==='player')_lastChatSentAt=now;
  return {ok:true,mode:'mock',message:payload};
}
export function broadcastSystemEvent(text){return sendWorldChatV2(null,text,'system').catch(()=>{});}
// No client-generated party system messages: membership changes are shown by party HUD.
export function pushPartyChatEvent(){return Promise.resolve({ok:false});}
// ===== 6. PHÚC LỢI: ĐIỂM DANH 7 NGÀY & QUÀ ONLINE =====
export function canClaimCheckin(profile) {
  ensureOnlineState(profile);
  const t = todayKey();
  return profile.checkin.lastDay !== t;
}

export function claimCheckin(profile) {
  ensureOnlineState(profile);
  const t = todayKey();
  if (profile.checkin.lastDay === t) {
    return { ok: false, msg: 'Hôm nay đạo hữu đã điểm danh rồi!' };
  }
  const nextDay = (profile.checkin.streak % 7) + 1;
  const reward = CHECKIN_REWARDS[nextDay - 1] || CHECKIN_REWARDS[0];
  profile.checkin.lastDay = t;
  profile.checkin.streak = nextDay;
  if (!profile.checkin.claimedDays.includes(nextDay)) profile.checkin.claimedDays.push(nextDay);
  const got = applyRewards(profile, reward);
  return { ok: true, msg: `Điểm danh ${reward.label}: ${got.join(', ')}` };
}

export function tickOnlineGiftSeconds(profile, dt) {
  ensureOnlineState(profile);
  profile.onlineGift.seconds = (profile.onlineGift.seconds || 0) + Math.max(0, dt || 0);
}

export function canClaimAnyOnlineGift(profile) {
  ensureOnlineState(profile);
  const mins = Math.floor((profile.onlineGift.seconds || 0) / 60);
  return ONLINE_GIFT_TIERS.some((t) => mins >= t.mins && !profile.onlineGift.claimed.includes(t.mins));
}

export function claimOnlineGift(profile, tierMins) {
  ensureOnlineState(profile);
  const tier = ONLINE_GIFT_TIERS.find((t) => t.mins === tierMins);
  if (!tier) return { ok: false, msg: 'Mốc quà không hợp lệ.' };
  const mins = Math.floor((profile.onlineGift.seconds || 0) / 60);
  if (mins < tier.mins) return { ok: false, msg: `Cần online thêm ${tier.mins - mins} phút nữa.` };
  if (profile.onlineGift.claimed.includes(tier.mins)) return { ok: false, msg: 'Đã nhận mốc quà này rồi.' };
  profile.onlineGift.claimed.push(tier.mins);
  const got = applyRewards(profile, tier);
  return { ok: true, msg: `Quà Online ${tier.label}: ${got.join(', ')}` };
}

export function hasWelfareDot(profile) {
  return canClaimCheckin(profile) || canClaimAnyOnlineGift(profile);
}
