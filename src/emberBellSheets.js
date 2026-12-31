import {trackSceneImage} from './sceneArtLoading.js';
// 4x4 Sprite Sheet Animation Loader for Tịch Chung Hỏa Lư (emberBellMonastery)
const SHEET_URL = 'assets/monsters/ember_bell_monastery_sheet.png';
const COLS = 4;
const ROWS = 4;
const KIND_ROW = {
  cinderBellWolf: 0,
  incenseWingMoth: 1,
  furnaceSparrowhawk: 2,
  redBellPhoenix: 3
};

let sheetImg = null;
let ready = false;
let loading = false;
let pendingImage=null;
const frameCache = new Map();

function sliceCell(col, row) {
  const key = `${row}:${col}`;
  if (frameCache.has(key)) return frameCache.get(key);
  if (!ready || !sheetImg || typeof document === 'undefined') return null;
  const x0 = Math.round((col * sheetImg.width) / COLS);
  const x1 = Math.round(((col + 1) * sheetImg.width) / COLS);
  const y0 = Math.round((row * sheetImg.height) / ROWS);
  const y1 = Math.round(((row + 1) * sheetImg.height) / ROWS);
  const c = document.createElement('canvas');
  c.width = Math.max(1, x1 - x0);
  c.height = Math.max(1, y1 - y0);
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(sheetImg, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
  frameCache.set(key, c);
  return c;
}

export function preloadEmberBellSheet() {
  if(loading){trackSceneImage(pendingImage);return;}
  if (ready || typeof Image !== 'function') return;
  loading = true;
  const img = new Image();
  pendingImage=trackSceneImage(img);
  img.onload = () => { sheetImg = img; ready = true; loading = false; frameCache.clear(); };
  img.onerror = () => { loading = false; };
  img.src = SHEET_URL;
}

preloadEmberBellSheet();

export function getEmberBellFrame(enemy, time = 0) {
  if (!enemy || KIND_ROW[enemy.kind] === undefined) return null;
  if (!ready) { preloadEmberBellSheet(); return null; }
  const row = KIND_ROW[enemy.kind];
  if (enemy.kind === 'redBellPhoenix' && enemy.cast) {
    const p = Math.max(0, Math.min(0.999, 1 - enemy.cast.left / Math.max(0.01, enemy.cast.total)));
    return sliceCell(p < 0.55 ? 2 : 3, row);
  }
  if (enemy.attackAnim > 0) return sliceCell(3, row);
  if (enemy.moving && !enemy.dead) return sliceCell(1 + (Math.floor((enemy.walkAnim || time * 5.5) * 4) % 2), row);
  return sliceCell(0, row);
}
