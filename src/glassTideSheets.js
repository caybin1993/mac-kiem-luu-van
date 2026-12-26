// 4x4 Sprite Sheet Animation Loader for Hải Kính Lưu Ly (glassTideBasin)
// Layout (4 rows x 4 cols = 16 RGBA frames, facing RIGHT; engine uses flipX for left):
//   Row 0: glassShellCrab     (Kính Xác Linh Giải)  | 0 Idle, 1-2 Scuttle, 3 Heavy Pinch
//   Row 1: mirrorFinRay       (Ngân Kính Linh Diêu)  | 0 Idle, 1-2 Glide, 3 Mirror-Wave Shot
//   Row 2: tideRibbonSnake    (Triều Văn Ngọc Xà)    | 0 Idle, 1-2 Slither/Lunge, 3 Snap-Bite
//   Row 3: mirrorSeaLeviathan (Kính Uyên Huyền Giao) | 0 Idle, 1 Swim, 2 Coil Charge, 3 Tidal Breath

const SHEET_URL = 'assets/monsters/glass_tide_basin_sheet.png';
const COLS = 4;
const ROWS = 4;

const KIND_ROW = {
  glassShellCrab: 0,
  mirrorFinRay: 1,
  tideRibbonSnake: 2,
  mirrorSeaLeviathan: 3
};

export const GLASS_TIDE_SHEET_KINDS = Object.keys(KIND_ROW);

let sheetImg = null;
let ready = false;
let loading = false;
const frameCache = new Map();

function sliceCell(col, row) {
  const key = `${row}:${col}`;
  const cached = frameCache.get(key);
  if (cached) return cached;
  if (!ready || !sheetImg || typeof document === 'undefined') return null;

  const x0 = Math.round((col * sheetImg.width) / COLS);
  const x1 = Math.round(((col + 1) * sheetImg.width) / COLS);
  const y0 = Math.round((row * sheetImg.height) / ROWS);
  const y1 = Math.round(((row + 1) * sheetImg.height) / ROWS);
  const sw = Math.max(1, x1 - x0);
  const sh = Math.max(1, y1 - y0);

  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(sheetImg, x0, y0, sw, sh, 0, 0, sw, sh);

  frameCache.set(key, c);
  return c;
}

export function preloadGlassTideSheet() {
  if (ready || loading || typeof Image !== 'function') return;
  loading = true;
  const img = new Image();
  img.onload = () => {
    sheetImg = img;
    ready = true;
    loading = false;
    frameCache.clear();
  };
  img.onerror = () => {
    loading = false;
  };
  img.src = SHEET_URL;
}

preloadGlassTideSheet();

export function getGlassTideFrame(enemy, time = 0) {
  if (!enemy || KIND_ROW[enemy.kind] === undefined) return null;
  if (!ready) {
    preloadGlassTideSheet();
    return null;
  }

  const row = KIND_ROW[enemy.kind];
  const isBoss = enemy.kind === 'mirrorSeaLeviathan';

  if (isBoss && enemy.cast) {
    const progress = Math.max(0, Math.min(0.999, 1 - enemy.cast.left / Math.max(0.01, enemy.cast.total)));
    return sliceCell(progress < 0.55 ? 2 : 3, row);
  }

  if (enemy.attackAnim > 0) {
    return sliceCell(3, row);
  }

  if (enemy.moving && !enemy.dead) {
    const step = Math.floor((enemy.walkAnim || time * 5.5) * 4) % 2;
    return sliceCell(1 + step, row);
  }

  return sliceCell(0, row);
}

export function isGlassTideReady() {
  return ready;
}
