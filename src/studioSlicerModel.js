// Pure model for Mặc Kiếm Studio Atlas / Sprite Slicer (Giai đoạn 4.3).
// All coordinates are source image pixels. Safe to test in Node.js without DOM.
export const MAX_GRID_DIM = 32;
export const MAX_SLICE_EXPORT = 64;
export const MAX_CANVAS_PX = 4096;

const int = (v, min, max, fallback) => {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

/**
 * Normalize grid slicing settings against image dimensions.
 */
export function normalizeGridConfig(raw = {}, imgW = 1, imgH = 1) {
  const w = Math.max(1, Math.floor(Number(imgW) || 1));
  const h = Math.max(1, Math.floor(Number(imgH) || 1));
  const cols = int(raw.cols, 1, MAX_GRID_DIM, 1);
  const rows = int(raw.rows, 1, MAX_GRID_DIM, 1);
  const offsetX = int(raw.offsetX, 0, Math.max(0, w - 1), 0);
  const offsetY = int(raw.offsetY, 0, Math.max(0, h - 1), 0);
  const gapX = int(raw.gapX, 0, Math.max(0, w - 1), 0);
  const gapY = int(raw.gapY, 0, Math.max(0, h - 1), 0);
  const padRight = int(raw.padRight, 0, Math.max(0, w - 1), 0);
  const padBottom = int(raw.padBottom, 0, Math.max(0, h - 1), 0);
  return { cols, rows, offsetX, offsetY, gapX, gapY, padRight, padBottom };
}

/**
 * Compute pixel-accurate grid cell rectangles covering the image region.
 * Returns { config, cells, cellW, cellH, error }.
 */
export function computeGridCells(imgW, imgH, raw = {}) {
  const w = Math.floor(Number(imgW) || 0);
  const h = Math.floor(Number(imgH) || 0);
  if (w < 1 || h < 1) {
    return { config: normalizeGridConfig(raw, 1, 1), cells: [], cellW: 0, cellH: 0, error: 'Kích thước ảnh không hợp lệ.' };
  }
  const cfg = normalizeGridConfig(raw, w, h);
  const usableW = w - cfg.offsetX - cfg.padRight - cfg.gapX * (cfg.cols - 1);
  const usableH = h - cfg.offsetY - cfg.padBottom - cfg.gapY * (cfg.rows - 1);
  if (usableW < cfg.cols || usableH < cfg.rows) {
    return {
      config: cfg,
      cells: [],
      cellW: 0,
      cellH: 0,
      error: 'Lề, khoảng cách hoặc số cột/hàng vượt quá kích thước ảnh.'
    };
  }
  const cellW = Math.floor(usableW / cfg.cols);
  const cellH = Math.floor(usableH / cfg.rows);
  const cells = [];
  let index = 0;
  for (let row = 0; row < cfg.rows; row++) {
    for (let col = 0; col < cfg.cols; col++) {
      // Distribute integer remainder smoothly only when there is no margin/gap ambiguity,
      // matching combat model slicing expectations when offset/gap/pad are zero.
      const x = cfg.gapX === 0 && cfg.offsetX === 0 && cfg.padRight === 0
        ? Math.floor((col * w) / cfg.cols)
        : cfg.offsetX + col * (cellW + cfg.gapX);
      const y = cfg.gapY === 0 && cfg.offsetY === 0 && cfg.padBottom === 0
        ? Math.floor((row * h) / cfg.rows)
        : cfg.offsetY + row * (cellH + cfg.gapY);
      const cw = cfg.gapX === 0 && cfg.offsetX === 0 && cfg.padRight === 0
        ? Math.floor(((col + 1) * w) / cfg.cols) - x
        : cellW;
      const ch = cfg.gapY === 0 && cfg.offsetY === 0 && cfg.padBottom === 0
        ? Math.floor(((row + 1) * h) / cfg.rows) - y
        : cellH;
      cells.push({ index, row, col, x, y, w: cw, h: ch });
      index++;
    }
  }
  return { config: cfg, cells, cellW, cellH, error: '' };
}

/**
 * Clamp and validate a manual rectangular selection inside image bounds.
 */
export function clampManualRect(rect = {}, imgW = 1, imgH = 1) {
  const maxW = Math.max(1, Math.floor(Number(imgW) || 1));
  const maxH = Math.max(1, Math.floor(Number(imgH) || 1));
  let x = Math.round(Number(rect.x) || 0);
  let y = Math.round(Number(rect.y) || 0);
  let w = Math.round(Number(rect.w) || 1);
  let h = Math.round(Number(rect.h) || 1);
  if (w < 0) { x += w; w = -w; }
  if (h < 0) { y += h; h = -h; }
  x = Math.max(0, Math.min(maxW - 1, x));
  y = Math.max(0, Math.min(maxH - 1, y));
  w = Math.max(1, Math.min(maxW - x, Math.min(MAX_CANVAS_PX, w)));
  h = Math.max(1, Math.min(maxH - y, Math.min(MAX_CANVAS_PX, h)));
  return { x, y, w, h };
}

/**
 * Compute tight bounding box of pixels whose alpha >= threshold in RGBA buffer.
 * Returns null if all pixels are transparent.
 */
export function trimRectToAlpha(rgba, width, height, threshold = 1) {
  const w = Math.floor(width);
  const h = Math.floor(height);
  if (!rgba || w < 1 || h < 1 || rgba.length < w * h * 4) return null;
  const minAlpha = Math.max(1, Math.min(255, Math.floor(threshold)));
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    const rowOff = y * w * 4;
    for (let x = 0; x < w; x++) {
      if (rgba[rowOff + x * 4 + 3] >= minAlpha) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

export function isCellEmpty(rgba, width, height, threshold = 1) {
  return trimRectToAlpha(rgba, width, height, threshold) === null;
}

/**
 * Sanitize base prefix for sliced sprite names (keeps Vietnamese letters cleanly).
 */
export function safeSlicePrefix(raw, fallback = 'sprite') {
  const cleaned = String(raw ?? '')
    .replace(/[\\/\x00-\x1f:*?"<>|]/g, '')
    .replace(/\.[^.]+$/, '')
    .trim()
    .slice(0, 64);
  return cleaned || fallback;
}

/**
 * Build display name for an exported slice.
 */
export function buildSliceName(prefix, cell, totalCells = 1, mode = 'grid') {
  const base = safeSlicePrefix(prefix, 'sprite');
  if (mode === 'manual') {
    return `${base} ${cell.x}x${cell.y}_${cell.w}x${cell.h}`.slice(0, 100);
  }
  const pad = Math.max(2, String(Math.max(1, totalCells)).length);
  const num = String((cell.index ?? 0) + 1).padStart(pad, '0');
  const coord = `r${(cell.row ?? 0) + 1}c${(cell.col ?? 0) + 1}`;
  return `${base}_${num}_${coord}`.slice(0, 100);
}

/**
 * Parse comma-separated tags matching studio-api.mjs limits.
 */
export function parseSliceTags(raw) {
  return [...new Set(
    String(raw ?? '')
      .split(',')
      .map(s => s.trim().slice(0, 32))
      .filter(Boolean)
  )].slice(0, 12);
}

/**
 * Guess sensible default grid dimensions from known filenames (e.g. *_4x3.png, *_2x3.png).
 */
export function guessGridFromName(assetId = '') {
  const m = String(assetId).match(/(\d{1,2})x(\d{1,2})\.(?:png|webp|jpe?g)$/i);
  if (!m) return null;
  const cols = Number(m[1]);
  const rows = Number(m[2]);
  if (cols >= 1 && cols <= MAX_GRID_DIM && rows >= 1 && rows <= MAX_GRID_DIM) {
    return { cols, rows };
  }
  return null;
}

/**
 * Validate a batch of export requests before uploading.
 */
export function validateExportBatch(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: 'Chưa chọn ô sprite nào để lưu.' };
  }
  if (items.length > MAX_SLICE_EXPORT) {
    return { ok: false, error: `Mỗi lượt chỉ lưu tối đa ${MAX_SLICE_EXPORT} ảnh để đảm bảo an toàn trình duyệt.` };
  }
  for (const it of items) {
    if (!it || it.w < 1 || it.h < 1 || it.w > MAX_CANVAS_PX || it.h > MAX_CANVAS_PX) {
      return { ok: false, error: 'Kích thước ô cắt vượt giới hạn cho phép (1–4096 px).' };
    }
  }
  return { ok: true, error: '' };
}

/**
 * Compute packed sprite-sheet layout preserving exact item order (#1, #2, #3...).
 * cols = 0 means a single horizontal row (auto = items.length).
 * uniform = true centers every item inside equal cellW x cellH slots (ideal for animations & 4x2 VFX sheets).
 */
export function computePackLayout(items, rawOpts = {}) {
  if (!Array.isArray(items) || items.length === 0) {
    return { width: 0, height: 0, cols: 0, rows: 0, cellW: 0, cellH: 0, placements: [], error: 'Chưa có ô nào để gộp.' };
  }
  if (items.length > MAX_SLICE_EXPORT) {
    return { width: 0, height: 0, cols: 0, rows: 0, cellW: 0, cellH: 0, placements: [], error: `Tối đa ${MAX_SLICE_EXPORT} ô trong một sheet gộp.` };
  }
  const pad = int(rawOpts.pad, 0, 64, 0);
  const uniform = rawOpts.uniform !== false;
  const reqCols = int(rawOpts.cols, 0, MAX_GRID_DIM, 0);
  const cols = reqCols === 0 ? Math.min(MAX_SLICE_EXPORT, items.length) : Math.min(reqCols, items.length);
  const rows = Math.ceil(items.length / cols);
  const cellW = Math.max(1, ...items.map(it => Math.max(1, Math.floor(Number(it?.w) || 1))));
  const cellH = Math.max(1, ...items.map(it => Math.max(1, Math.floor(Number(it?.h) || 1))));
  const placements = [];
  let width = 0;
  let height = 0;

  if (uniform) {
    width = cols * cellW + Math.max(0, cols - 1) * pad;
    height = rows * cellH + Math.max(0, rows - 1) * pad;
    items.forEach((it, idx) => {
      const sw = Math.max(1, Math.floor(Number(it?.w) || 1));
      const sh = Math.max(1, Math.floor(Number(it?.h) || 1));
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const x = c * (cellW + pad);
      const y = r * (cellH + pad);
      placements.push({
        index: idx,
        x, y, w: cellW, h: cellH,
        srcW: sw, srcH: sh,
        drawX: x + Math.floor((cellW - sw) / 2),
        drawY: y + Math.floor((cellH - sh) / 2)
      });
    });
  } else {
    let curY = 0;
    for (let r = 0; r < rows; r++) {
      const rowItems = items.slice(r * cols, (r + 1) * cols);
      const rowH = Math.max(1, ...rowItems.map(it => Math.max(1, Math.floor(Number(it?.h) || 1))));
      let curX = 0;
      rowItems.forEach((it, c) => {
        const sw = Math.max(1, Math.floor(Number(it?.w) || 1));
        const sh = Math.max(1, Math.floor(Number(it?.h) || 1));
        placements.push({
          index: r * cols + c,
          x: curX, y: curY, w: sw, h: rowH,
          srcW: sw, srcH: sh,
          drawX: curX,
          drawY: curY + Math.floor((rowH - sh) / 2)
        });
        curX += sw + (c < rowItems.length - 1 ? pad : 0);
      });
      if (curX > width) width = curX;
      curY += rowH + (r < rows - 1 ? pad : 0);
    }
    height = curY;
  }

  if (width > MAX_CANVAS_PX || height > MAX_CANVAS_PX) {
    return {
      width, height, cols, rows, cellW, cellH, placements: [],
      error: `Ảnh sheet gộp quá lớn (${width}×${height} px, tối đa ${MAX_CANVAS_PX} px). Hãy giảm số cột/ô hoặc bật Trim alpha.`
    };
  }
  return { width, height, cols, rows, cellW, cellH, placements, error: '' };
}
