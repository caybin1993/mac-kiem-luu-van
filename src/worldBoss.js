// Hệ thống Boss Thế Giới (mở 12:00 & 20:00 mỗi ngày, kéo dài 30 phút)
// Hỗ trợ công tắc mở thử nghiệm từ trang Admin (server_config/runtime.bossTestOpen)
// và tự động phát thưởng theo Top Sát Thương về Hòm Thư.
import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebaseConfig.js?v=20261228fb2';
import { computeStats } from './state.js';
import { formatNumber } from './progressionFeedback.js';

const FB_VER = '10.12.5';
const MOCK_BOSS_KEY = 'mklv_mock_world_boss_v1';
const MOCK_CFG_KEY = 'mklv_mock_server_cfg_v1';
const MOCK_MAILS_KEY = 'mklv_mock_mails_v1';

export const WORLD_BOSS_HOURS = [12, 20];
export const WORLD_BOSS_DURATION_MIN = 30;
const DEFAULT_MAX_HP = 5000000;

let _sdk = null;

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
    _sdk = { auth: authMod.getAuth(app), db: dbMod.getFirestore(app), dbMod };
    return _sdk;
  } catch {
    return null;
  }
}

export function getBossSessionKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = date.getHours();
  return `${y}-${m}-${d}_${h >= 12 && h < 20 ? '12' : '20'}`;
}

export function isScheduledBossTime(date = new Date()) {
  const h = date.getHours();
  const min = date.getMinutes();
  return WORLD_BOSS_HOURS.includes(h) && min < WORLD_BOSS_DURATION_MIN;
}

export async function isBossTestOpen() {
  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    try {
      const snap = await sdk.dbMod.getDoc(sdk.dbMod.doc(sdk.db, 'server_config', 'runtime'));
      if (snap.exists() && snap.data()?.bossTestOpen) return true;
    } catch {}
  }
  return Boolean(readJson(MOCK_CFG_KEY, {}).bossTestOpen);
}

export async function getWorldBossState() {
  const open = isScheduledBossTime() || await isBossTestOpen();
  const sessionId = getBossSessionKey();
  const sdk = await getFs();
  if (sdk && sdk.auth.currentUser) {
    try {
      const ref = sdk.dbMod.doc(sdk.db, 'world_boss', sessionId);
      const snap = await sdk.dbMod.getDoc(ref);
      if (snap.exists()) {
        return { open, mode: 'cloud', sessionId, ...snap.data() };
      }
      if (open) {
        const fresh = {
          active: true,
          name: 'Cửu U Ma Long · Thế Giới',
          hp: DEFAULT_MAX_HP,
          maxHp: DEFAULT_MAX_HP,
          startsAt: Date.now(),
          endsAt: Date.now() + WORLD_BOSS_DURATION_MIN * 60000,
          dmgByUid: {},
          rewarded: false
        };
        await sdk.dbMod.setDoc(ref, fresh).catch(() => {});
        return { open: true, mode: 'cloud', sessionId, ...fresh };
      }
    } catch {}
  }
  let local = readJson(MOCK_BOSS_KEY, null);
  if (!local || local.sessionId !== sessionId) {
    local = {
      sessionId,
      active: open,
      name: 'Cửu U Ma Long · Thế Giới',
      hp: DEFAULT_MAX_HP,
      maxHp: DEFAULT_MAX_HP,
      startsAt: Date.now(),
      endsAt: Date.now() + WORLD_BOSS_DURATION_MIN * 60000,
      dmgByUid: {},
      rewarded: false
    };
    writeJson(MOCK_BOSS_KEY, local);
  }
  return { open, mode: 'mock', ...local };
}

export function getSortedDamageBoard(boss) {
  const entries = Object.entries(boss?.dmgByUid || {}).map(([uid, v]) => ({
    uid,
    name: v.name || 'Đạo Hữu',
    dmg: Math.max(0, Math.round(v.dmg || 0))
  }));
  entries.sort((a, b) => b.dmg - a.dmg);
  return entries.slice(0, 10);
}

function rewardTierForRank(rank) {
  // Boss Thế Giới tuyệt đối KHÔNG rơi Linh Ngọc — trả thưởng Nguyên Bảo lớn + Đá + Đan
  if (rank === 1) return { label: 'Top 1', nguyenBao: 15000, enhStone: 60, pills: 20 };
  if (rank <= 3) return { label: 'Top 2–3', nguyenBao: 9000, enhStone: 40, pills: 12 };
  if (rank <= 10) return { label: 'Top 4–10', nguyenBao: 5000, enhStone: 25, pills: 8 };
  return { label: 'Tham gia', nguyenBao: 2500, enhStone: 10, pills: 5 };
}

async function dispatchBossRewards(boss) {
  if (!boss || boss.rewarded) return;
  const board = Object.entries(boss.dmgByUid || {})
    .map(([uid, v]) => ({ uid, name: v.name || 'Đạo Hữu', dmg: v.dmg || 0 }))
    .sort((a, b) => b.dmg - a.dmg);
  const mails = readJson(MOCK_MAILS_KEY, []);
  const sdk = await getFs();
  for (let i = 0; i < board.length; i++) {
    const entry = board[i];
    const rw = rewardTierForRank(i + 1);
    const mail = {
      scope: 'user',
      toUid: entry.uid,
      sender: 'Thiên Đạo',
      title: `Thưởng Boss Thế Giới (${rw.label})`,
      body: `Chúc mừng ${entry.name} đạt Hạng #${i + 1} (${formatNumber(entry.dmg)} sát thương) khi tiêu diệt ${boss.name}!`,
      rewards: { nguyenBao: rw.nguyenBao, enhStone: rw.enhStone, pills: rw.pills },
      createdAt: Date.now()
    };
    if (sdk && sdk.auth.currentUser) {
      try { await sdk.dbMod.addDoc(sdk.dbMod.collection(sdk.db, 'mails'), mail); } catch {}
    } else {
      mails.unshift({ id: `boss_${boss.sessionId}_${entry.uid}`, ...mail });
    }
  }
  if (!sdk || !sdk.auth.currentUser) writeJson(MOCK_MAILS_KEY, mails.slice(0, 60));
}

export async function attackWorldBoss(profile) {
  const boss = await getWorldBossState();
  if (!boss.open) return { ok: false, msg: 'Boss Thế Giới chưa mở (12:00 & 20:00 mỗi ngày).' };
  if ((boss.hp || 0) <= 0) return { ok: false, msg: 'Boss Thế Giới đã bị tiêu diệt!' };
  const st = computeStats(profile);
  const dmg = Math.round((st.atk * 18 + st.cp * 1.4) * (0.9 + Math.random() * 0.28));
  const sdk = await getFs();
  const uid = sdk?.auth?.currentUser?.uid || 'local';
  const nextHp = Math.max(0, (boss.hp || DEFAULT_MAX_HP) - dmg);
  const prevDmg = boss.dmgByUid?.[uid]?.dmg || 0;
  boss.hp = nextHp;
  boss.dmgByUid = boss.dmgByUid || {};
  boss.dmgByUid[uid] = { name: profile?.name || 'Đạo Hữu', dmg: prevDmg + dmg };

  if (nextHp <= 0 && !boss.rewarded) {
    await dispatchBossRewards(boss);
    boss.rewarded = true;
    boss.active = false;
  }

  if (sdk && sdk.auth.currentUser) {
    try {
      await sdk.dbMod.setDoc(sdk.dbMod.doc(sdk.db, 'world_boss', boss.sessionId), {
        active: boss.active,
        name: boss.name,
        hp: boss.hp,
        maxHp: boss.maxHp,
        startsAt: boss.startsAt,
        endsAt: boss.endsAt,
        dmgByUid: boss.dmgByUid,
        rewarded: Boolean(boss.rewarded)
      }, { merge: true });
    } catch {}
  } else {
    writeJson(MOCK_BOSS_KEY, boss);
  }

  return {
    ok: true,
    dmg,
    boss,
    killed: nextHp <= 0,
    msg: nextHp <= 0
      ? `Đòn kết liễu ${formatNumber(dmg)}! Thưởng Boss đã gửi về Hòm Thư!`
      : `Gây ${formatNumber(dmg)} sát thương lên ${boss.name}!`
  };
}
