// 4x2 Animated Sprite Sheet Loader for Thính Tùng Nguyên (`pine`)
// 3 sheets:
//   - pine_wolf_4x2.png   (Sương Lang / Bạch Lang Vương)
//   - pine_ape_4x2.png    (Linh Hầu)
//   - pine_bandit_4x2.png (Sơn Tặc Tùng Lâm)
// Layout: Row 0 (cols 0..3) = Walk/Idle, Row 1 (cols 0..3) = Attack

const VER = '20261227pine1';
const SHEETS = {
  wolf: `assets/monsters/pine_wolf_4x2.png?v=${VER}`,
  ape: `assets/monsters/pine_ape_4x2.png?v=${VER}`,
  bandit: `assets/monsters/pine_bandit_4x2.png?v=${VER}`
};

const state = {};

function ensureSheet(key) {
  if (!SHEETS[key]) return null;
  let st = state[key];
  if (!st) {
    st = { img: null, ready: false, loading: false, frames: new Map() };
    state[key] = st;
  }
  if (!st.ready && !st.loading && typeof Image === 'function') {
    st.loading = true;
    const img = new Image();
    img.onload = () => {
      st.img = img;
      st.ready = true;
      st.loading = false;
      st.frames.clear();
    };
    img.onerror = () => {
      st.loading = false;
    };
    img.src = SHEETS[key];
  }
  return st.ready ? st : null;
}

function sliceCell(key, col, row) {
  const st = ensureSheet(key);
  if (!st || typeof document === 'undefined') return null;
  const cacheKey = `${row}:${col}`;
  if (st.frames.has(cacheKey)) return st.frames.get(cacheKey);

  const cw = Math.floor(st.img.width / 4);
  const ch = Math.floor(st.img.height / 2);
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(st.img, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
  st.frames.set(cacheKey, c);
  return c;
}

export function preloadPineMonsterSheets() {
  ensureSheet('wolf');
  ensureSheet('ape');
  ensureSheet('bandit');
}

preloadPineMonsterSheets();

export function getPineMonsterSize(enemy, zoneId = '') {
  if (!enemy || zoneId !== 'pine') return 0;
  if (enemy.kind === 'wolfBoss') return 112;
  if (enemy.kind === 'wolf') return 84;
  if (enemy.kind === 'ape') return 80;
  if (enemy.customAssetKey === 'pine_son_tac_tung_lam' || enemy.visualKind === 'bandit') return 80;
  return 0;
}

export function getPineMonsterFrame(enemy, time = 0, zoneId = '') {
  if (!enemy || zoneId !== 'pine') return null;
  let key = null;
  if (enemy.kind === 'wolf' || enemy.kind === 'wolfBoss') key = 'wolf';
  else if (enemy.kind === 'ape') key = 'ape';
  else if (enemy.customAssetKey === 'pine_son_tac_tung_lam' || enemy.visualKind === 'bandit') key = 'bandit';
  if (!key) return null;

  if (!ensureSheet(key)) return null;

  // Row 1 (cols 0..3): Attack animation when striking
  if (enemy.attackAnim > 0) {
    const p = Math.max(0, Math.min(0.999, 1 - enemy.attackAnim / 0.30));
    const col = Math.floor(p * 4);
    return sliceCell(key, col, 1);
  }

  // Row 0 (cols 0..3): Walk cycle when moving, gentle stance cycle when idle
  if (enemy.moving && !enemy.dead) {
    const col = Math.floor((enemy.walkAnim || time * 6) * 6) % 4;
    return sliceCell(key, col, 0);
  }

  const idleCol = Math.floor(time * 2.5 + (enemy.id || 0) * 0.7) % 4;
  return sliceCell(key, idleCol, 0);
}
