import {trackSceneImage} from './sceneArtLoading.js';
// 5x12 Sprite Sheet Animation Loader for Linh Lộ Cốc (dewGrove)
// Layout (1344x756, 5 rows x 12 cols = 60 RGBA frames):
//   Row 0: dewHare    (Linh Thỏ Tai Lá)     | 0-3 Idle, 4-7 Move, 8-11 Attack
//   Row 1: amberBee   (Kim Văn Linh Phong)  | 0-3 Idle, 4-7 Move, 8-11 Attack
//   Row 2: woodTotem  (Mộc Nha Yêu)         | 0-3 Idle, 4-7 Move, 8-11 Attack
//   Row 3: flowerStag (Hương Mộc Lộc Vương) | 0-3 Idle, 4-7 Move, 8-11 Attack
//   Row 4: flowerStag Special Skills        | 0-2 Charge, 3-5 Vines, 6-8 Dash, 9-11 Burst

const SHEET_URL = 'assets/monsters/linh_lo_coc_sheet.png';
const COLS = 12;
const ROWS = 5;

const KIND_ROW = {
  dewHare: 0,
  amberBee: 1,
  woodTotem: 2,
  flowerStag: 3
};

export const LINH_LO_COC_KINDS = Object.keys(KIND_ROW);

let sheetImg = null;
let ready = false;
let loading = false;
let pendingImage=null;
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

  // Softly strip any stray white/pure-black corner artifacts only if non-transparent
  try {
    const id = g.getImageData(0, 0, sw, sh);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a > 0 && d[i] > 246 && d[i + 1] > 246 && d[i + 2] > 246) {
        d[i + 3] = 0;
      }
    }
    g.putImageData(id, 0, 0);
  } catch {
    // Ignore getImageData errors in restricted environments
  }

  frameCache.set(key, c);
  return c;
}

export function preloadLinhLoCocSheet() {
  if(loading){trackSceneImage(pendingImage);return;}
  if (ready || typeof Image !== 'function') return;
  loading = true;
  const img = new Image();
  pendingImage=trackSceneImage(img);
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

preloadLinhLoCocSheet();

export function getLinhLoCocFrame(enemy, time = 0) {
  if (!enemy || KIND_ROW[enemy.kind] === undefined) return null;
  if (!ready) {
    preloadLinhLoCocSheet();
    return null;
  }

  const row = KIND_ROW[enemy.kind];
  const isBoss = enemy.kind === 'flowerStag';

  // Special Boss Skill Animations (Row 4: 0-2 Charge, 3-5 Vines, 6-8 Dash, 9-11 Burst)
  if (isBoss && enemy.cast) {
    const progress = Math.max(0, Math.min(0.999, 1 - enemy.cast.left / Math.max(0.01, enemy.cast.total)));
    const skillCycle = Math.floor((enemy.id + Math.floor(time * 0.25)) % 4);
    const groupOffset = enemy.phase === 2 && skillCycle === 0 ? 6 : skillCycle * 3;
    const subFrame = Math.min(2, Math.floor(progress * 3));
    return sliceCell(groupOffset + subFrame, 4);
  }

  // Normal Attack Animation (Cols 8-11)
  if (enemy.attackAnim > 0) {
    const p = Math.max(0, Math.min(0.999, 1 - enemy.attackAnim / 0.28));
    const col = 8 + Math.floor(p * 4);
    return sliceCell(col, row);
  }

  // Move / Run / Hover Animation (Cols 4-7)
  if (enemy.moving && !enemy.dead) {
    const col = 4 + (Math.floor((enemy.walkAnim || time * 6) * 6) % 4);
    return sliceCell(col, row);
  }

  // Idle Animation (Cols 0-3)
  const col = Math.floor(time * 5 + (enemy.id || 0) * 0.7) % 4;
  return sliceCell(col, row);
}

export function isLinhLoCocReady() {
  return ready;
}
