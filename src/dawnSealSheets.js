import {trackSceneImage} from './sceneArtLoading.js';
// 4x4 Sprite Sheet Animation Loader for Đài Ấn Tịch Dương (dawnSealTerrace)
// Layout (4 rows x 4 cols = 16 RGBA frames, facing RIGHT; engine uses flipX for left):
//   Row 0: sunScriptDeer   (Nhật Văn Linh Lộc)   | 0 Idle, 1-2 Stride, 3 Antler Lunge
//   Row 1: sealBladeSprite (Xích Ấn Kiếm Linh)   | 0 Idle, 1-2 Tilt/Drift, 3 Rune-Bolt Cast
//   Row 2: amberMistFox    (Hổ Phách Vân Hồ)     | 0 Idle, 1-2 Dash/Leap, 3 Tail-Lash Lunge
//   Row 3: settingSunQilin (Tịch Nhật Ấn Lân)    | 0 Idle, 1 Stride, 2 Charge, 3 Solar-Stamp Roar

const SHEET_URL = 'assets/monsters/dawn_seal_terrace_sheet.png';
const COLS = 4;
const ROWS = 4;

const KIND_ROW = {
  sunScriptDeer: 0,
  sealBladeSprite: 1,
  amberMistFox: 2,
  settingSunQilin: 3
};

export const DAWN_SEAL_SHEET_KINDS = Object.keys(KIND_ROW);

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

  frameCache.set(key, c);
  return c;
}

export function preloadDawnSealSheet() {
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

preloadDawnSealSheet();

export function getDawnSealFrame(enemy, time = 0) {
  if (!enemy || KIND_ROW[enemy.kind] === undefined) return null;
  if (!ready) {
    preloadDawnSealSheet();
    return null;
  }

  const row = KIND_ROW[enemy.kind];
  const isBoss = enemy.kind === 'settingSunQilin';

  // Boss casting uses Charge (col 2) -> Roar (col 3)
  if (isBoss && enemy.cast) {
    const progress = Math.max(0, Math.min(0.999, 1 - enemy.cast.left / Math.max(0.01, enemy.cast.total)));
    return sliceCell(progress < 0.55 ? 2 : 3, row);
  }

  // Attack pose (col 3)
  if (enemy.attackAnim > 0) {
    return sliceCell(3, row);
  }

  // Move / glide poses (alternate cols 1 & 2, with idle col 0 for rhythm)
  if (enemy.moving && !enemy.dead) {
    const step = Math.floor((enemy.walkAnim || time * 5.5) * 4) % 2;
    return sliceCell(1 + step, row);
  }

  // Idle pose (col 0)
  return sliceCell(0, row);
}

export function isDawnSealReady() {
  return ready;
}
