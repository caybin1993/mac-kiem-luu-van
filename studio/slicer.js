import {
  MAX_SLICE_EXPORT,
  computeGridCells,
  clampManualRect,
  trimRectToAlpha,
  buildSliceName,
  parseSliceTags,
  guessGridFromName,
  safeSlicePrefix,
  validateExportBatch,
  computePackLayout
} from '/src/studioSlicerModel.js';
import { initQuickPalette } from '/studio/shared.js';
initQuickPalette(null);

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const state = {
  assets: [],
  assetId: '',
  img: null,
  offCanvas: document.createElement('canvas'),
  mode: 'grid',
  bg: 'checker',
  zoom: 1,
  showIndex: true,
  grid: { cols: 4, rows: 4, offsetX: 0, offsetY: 0, gapX: 0, gapY: 0, padRight: 0, padBottom: 0 },
  cells: [],
  cellError: '',
  selectedOrder: [],
  manualRect: { x: 0, y: 0, w: 64, h: 64 },
  manualList: [],
  activePreviewRect: null,
  trimAlpha: true,
  alphaThreshold: 1,
  dragging: null,
  busy: false
};

const stage = $('stage');
const ctx = stage.getContext('2d');
const previewCanvas = $('preview-canvas');
const previewCtx = previewCanvas.getContext('2d');
const packCanvas = $('pack-preview');
const packCtx = packCanvas ? packCanvas.getContext('2d') : null;
const offCtx = state.offCanvas.getContext('2d', { willReadFrequently: true });

function toast(msg, bad = false) {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { el.className = ''; }, 6000);
}

async function api(path, body) {
  const res = await fetch('/api/studio/' + path, body === undefined
    ? { cache: 'no-store' }
    : {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-MKLV-Studio': '1' },
        body: JSON.stringify(body)
      });
  const json = await res.json();
  if (!res.ok) throw Error(json.error || 'Yêu cầu thất bại: ' + res.status);
  return json;
}

async function loadAssets(selectId = '') {
  const data = await api('assets');
  state.assets = data.assets || [];
  renderAssetList();
  if (selectId && state.assets.some(a => a.id === selectId)) {
    await selectAsset(selectId);
  }
}

function filteredAssets() {
  const q = $('asset-search').value.trim().toLowerCase();
  const cat = $('asset-cat').value;
  return state.assets.filter(a => {
    if (cat !== 'all' && a.type !== cat) return false;
    if (!q) return true;
    return [a.name, a.id, ...(a.tags || [])].join(' ').toLowerCase().includes(q);
  });
}

function renderAssetList() {
  const list = filteredAssets();
  $('asset-count').textContent = `${list.length} ảnh`;
  $('asset-list').innerHTML = list.slice(0, 240).map(a =>
    `<button type="button" class="slicer-asset-item${a.id === state.assetId ? ' active' : ''}" data-id="${esc(a.id)}" title="${esc(a.id)}">` +
    `<img loading="lazy" src="/${esc(a.id)}" alt="">` +
    `<span>${esc(a.name)}</span></button>`
  ).join('') || '<div class="muted" style="grid-column:1/-1;font-size:12px">Không tìm thấy ảnh phù hợp.</div>';
}

function readImagePixels(rect) {
  if (!state.img || state.offCanvas.width < 1 || state.offCanvas.height < 1) return null;
  const r = clampManualRect(rect, state.offCanvas.width, state.offCanvas.height);
  try {
    const imgData = offCtx.getImageData(r.x, r.y, r.w, r.h);
    return { rect: r, data: imgData.data };
  } catch {
    return null;
  }
}

function effectiveRect(rawRect) {
  const clamped = clampManualRect(rawRect, state.img?.naturalWidth || 1, state.img?.naturalHeight || 1);
  if (!state.trimAlpha || !state.img) return { ...clamped, trimmed: false, empty: false };
  const px = readImagePixels(clamped);
  if (!px) return { ...clamped, trimmed: false, empty: false };
  const box = trimRectToAlpha(px.data, clamped.w, clamped.h, state.alphaThreshold);
  if (!box) return { ...clamped, trimmed: true, empty: true };
  const changed = box.x !== 0 || box.y !== 0 || box.w !== clamped.w || box.h !== clamped.h;
  return {
    x: clamped.x + box.x,
    y: clamped.y + box.y,
    w: box.w,
    h: box.h,
    trimmed: changed,
    empty: false
  };
}

async function selectAsset(id) {
  const asset = state.assets.find(a => a.id === id);
  if (!asset) return;
  $('status-top').textContent = 'Đang nạp ảnh…';
  try {
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(Error('Không nạp được ảnh: ' + id));
      im.src = '/' + id;
    });
    state.assetId = id;
    state.img = img;
    state.offCanvas.width = img.naturalWidth;
    state.offCanvas.height = img.naturalHeight;
    offCtx.clearRect(0, 0, img.naturalWidth, img.naturalHeight);
    offCtx.imageSmoothingEnabled = false;
    offCtx.drawImage(img, 0, 0);

    const guess = guessGridFromName(id);
    if (guess) {
      state.grid.cols = guess.cols;
      state.grid.rows = guess.rows;
      state.grid.offsetX = 0;
      state.grid.offsetY = 0;
      state.grid.gapX = 0;
      state.grid.gapY = 0;
      state.grid.padRight = 0;
      state.grid.padBottom = 0;
      syncGridInputs();
    }

    state.selectedOrder = [];
    state.manualList = [];
    state.manualRect = clampManualRect({ x: 0, y: 0, w: Math.min(64, img.naturalWidth), h: Math.min(64, img.naturalHeight) }, img.naturalWidth, img.naturalHeight);
    syncManualInputs();
    $('export-prefix').value = safeSlicePrefix(asset.name, 'sprite');
    $('empty-hint').hidden = true;
    $('source-info').textContent = `${asset.name} · ${img.naturalWidth} × ${img.naturalHeight} px · ${(asset.bytes / 1024).toFixed(1)} KB`;
    $('saved-results').hidden = true;

    recomputeGrid();
    fitZoom();
    renderAssetList();
    renderSelectedList();
    $('status-top').textContent = 'Sẵn sàng';
  } catch (e) {
    $('status-top').textContent = 'Lỗi nạp ảnh';
    toast(e.message, true);
  }
}

function syncGridInputs() {
  $('g-cols').value = state.grid.cols;
  $('g-rows').value = state.grid.rows;
  $('g-ox').value = state.grid.offsetX;
  $('g-oy').value = state.grid.offsetY;
  $('g-gx').value = state.grid.gapX;
  $('g-gy').value = state.grid.gapY;
  $('g-pr').value = state.grid.padRight;
  $('g-pb').value = state.grid.padBottom;
}

function readGridInputs() {
  state.grid = {
    cols: Number($('g-cols').value),
    rows: Number($('g-rows').value),
    offsetX: Number($('g-ox').value),
    offsetY: Number($('g-oy').value),
    gapX: Number($('g-gx').value),
    gapY: Number($('g-gy').value),
    padRight: Number($('g-pr').value),
    padBottom: Number($('g-pb').value)
  };
  recomputeGrid();
  state.selectedOrder = state.selectedOrder.filter(i => i < state.cells.length);
  drawStage();
  renderSelectedList();
}

function syncManualInputs() {
  $('m-x').value = state.manualRect.x;
  $('m-y').value = state.manualRect.y;
  $('m-w').value = state.manualRect.w;
  $('m-h').value = state.manualRect.h;
}

function recomputeGrid() {
  if (!state.img) {
    state.cells = [];
    state.cellError = '';
    $('grid-info').textContent = 'Chọn một ảnh nguồn để bắt đầu cắt.';
    return;
  }
  const res = computeGridCells(state.img.naturalWidth, state.img.naturalHeight, state.grid);
  state.grid = res.config;
  state.cells = res.cells;
  state.cellError = res.error;
  if (res.error) {
    $('grid-info').textContent = res.error;
  } else {
    $('grid-info').textContent = `${res.config.cols} × ${res.config.rows} = ${res.cells.length} ô (khoảng ${res.cellW} × ${res.cellH} px/ô)`;
  }
}

function fitZoom() {
  if (!state.img) return;
  const wrap = $('canvas-wrap');
  const maxW = Math.max(120, wrap.clientWidth - 30);
  const maxH = Math.max(120, wrap.clientHeight - 30);
  const z = Math.min(maxW / state.img.naturalWidth, maxH / state.img.naturalHeight, 4);
  state.zoom = Math.max(0.15, Math.round(z * 100) / 100);
  drawStage();
}

function drawStage() {
  if (!state.img) {
    stage.width = 0;
    stage.height = 0;
    $('zoom-label').textContent = '100%';
    return;
  }
  const w = Math.max(1, Math.round(state.img.naturalWidth * state.zoom));
  const h = Math.max(1, Math.round(state.img.naturalHeight * state.zoom));
  stage.width = w;
  stage.height = h;
  $('zoom-label').textContent = Math.round(state.zoom * 100) + '%';

  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(state.img, 0, 0, w, h);

  if (state.mode === 'grid') {
    for (const c of state.cells) {
      const x = c.x * state.zoom;
      const y = c.y * state.zoom;
      const cw = c.w * state.zoom;
      const ch = c.h * state.zoom;
      const orderPos = state.selectedOrder.indexOf(c.index);
      const selected = orderPos >= 0;
      if (selected) {
        ctx.fillStyle = 'rgba(146, 201, 177, 0.22)';
        ctx.fillRect(x, y, cw, ch);
      }
      ctx.strokeStyle = selected ? '#f4d27d' : 'rgba(146, 201, 177, 0.55)';
      ctx.lineWidth = selected ? 2 : 1;
      ctx.strokeRect(x + 0.5, y + 0.5, Math.max(1, cw - 1), Math.max(1, ch - 1));
      if (state.showIndex && cw >= 20 && ch >= 16) {
        const badgeText = selected ? `#${orderPos + 1}` : String(c.index + 1);
        ctx.font = 'bold 11px ui-monospace, monospace';
        ctx.fillStyle = selected ? 'rgba(92, 62, 16, 0.92)' : 'rgba(12, 20, 21, 0.78)';
        ctx.fillRect(x + 2, y + 2, Math.min(cw - 4, badgeText.length * 7 + 8), 14);
        ctx.fillStyle = selected ? '#ffe99e' : '#cfe3d8';
        ctx.fillText(badgeText, x + 5, y + 13);
      }
    }
  } else {
    // Saved manual rects
    state.manualList.forEach((r, idx) => {
      ctx.fillStyle = 'rgba(146, 201, 177, 0.16)';
      ctx.fillRect(r.x * state.zoom, r.y * state.zoom, r.w * state.zoom, r.h * state.zoom);
      ctx.strokeStyle = '#92c9b1';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(r.x * state.zoom + 0.5, r.y * state.zoom + 0.5, r.w * state.zoom, r.h * state.zoom);
      if (state.showIndex) {
        ctx.fillStyle = '#0f1c1d';
        ctx.fillRect(r.x * state.zoom + 2, r.y * state.zoom + 2, 20, 14);
        ctx.fillStyle = '#a6e0c5';
        ctx.font = 'bold 11px ui-monospace, monospace';
        ctx.fillText(String(idx + 1), r.x * state.zoom + 5, r.y * state.zoom + 13);
      }
    });
    // Current manual rect
    const r = state.manualRect;
    ctx.fillStyle = 'rgba(244, 210, 125, 0.18)';
    ctx.fillRect(r.x * state.zoom, r.y * state.zoom, r.w * state.zoom, r.h * state.zoom);
    ctx.strokeStyle = '#f4d27d';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x * state.zoom + 0.5, r.y * state.zoom + 0.5, Math.max(1, r.w * state.zoom - 1), Math.max(1, r.h * state.zoom - 1));
  }
}

function getExportQueue() {
  if (!state.img) return [];
  const prefix = $('export-prefix').value;
  if (state.mode === 'grid') {
    return state.selectedOrder
      .map(i => state.cells[i])
      .filter(Boolean)
      .map(cell => ({
        key: 'g-' + cell.index,
        name: buildSliceName(prefix, cell, state.cells.length, 'grid'),
        raw: cell,
        eff: effectiveRect(cell)
      }));
  }
  return state.manualList.map((r, i) => ({
    key: 'm-' + i,
    name: buildSliceName(prefix, r, state.manualList.length, 'manual'),
    raw: r,
    eff: effectiveRect(r)
  }));
}

function getPackOpts() {
  return {
    cols: Math.max(0, Math.min(32, Math.floor(Number($('pack-cols')?.value) || 0))),
    pad: Math.max(0, Math.min(64, Math.floor(Number($('pack-pad')?.value) || 0))),
    uniform: $('pack-uniform') ? $('pack-uniform').checked : true
  };
}

function buildPackedSheet() {
  const items = getExportQueue().filter(q => !q.eff.empty);
  const opts = getPackOpts();
  const layout = computePackLayout(items.map(q => ({ w: q.eff.w, h: q.eff.h })), opts);
  return { items, opts, layout };
}

function renderPackPreview() {
  if (!packCanvas || !packCtx) return;
  const { items, layout } = buildPackedSheet();
  const meta = $('pack-meta');
  const dlBtn = $('pack-download');
  const saveBtn = $('pack-save');
  const animBtn = $('pack-to-anim');

  if (!state.img || items.length < 1 || layout.error) {
    packCanvas.width = 240;
    packCanvas.height = 90;
    packCtx.clearRect(0, 0, packCanvas.width, packCanvas.height);
    if (meta) meta.textContent = items.length === 0 ? 'Chọn ô để gộp theo thứ tự #1, #2…' : layout.error;
    if (dlBtn) dlBtn.disabled = true;
    if (saveBtn) saveBtn.disabled = true;
    if (animBtn) animBtn.disabled = true;
    return;
  }

  const maxW = 240, maxH = 110;
  const sc = Math.min(maxW / layout.width, maxH / layout.height, 4);
  packCanvas.width = Math.max(1, Math.round(layout.width * sc));
  packCanvas.height = Math.max(1, Math.round(layout.height * sc));
  packCtx.clearRect(0, 0, packCanvas.width, packCanvas.height);
  packCtx.imageSmoothingEnabled = false;
  layout.placements.forEach((pl, idx) => {
    const src = items[idx].eff;
    packCtx.drawImage(
      state.img,
      src.x, src.y, src.w, src.h,
      Math.round(pl.drawX * sc), Math.round(pl.drawY * sc),
      Math.max(1, Math.round(pl.srcW * sc)), Math.max(1, Math.round(pl.srcH * sc))
    );
  });
  if (meta) meta.textContent = `${layout.width} × ${layout.height} px · ${layout.cols} × ${layout.rows} ô (${items.length} hình theo thứ tự #1→#${items.length})`;
  const dis = state.busy;
  if (dlBtn) dlBtn.disabled = dis;
  if (saveBtn) saveBtn.disabled = dis;
  if (animBtn) animBtn.disabled = dis || !getPackOpts().uniform;
}

function renderPackedPngData() {
  const { items, opts, layout } = buildPackedSheet();
  if (!state.img || !items.length || layout.error) throw Error(layout.error || 'Chưa có ô nào để gộp.');
  const c = document.createElement('canvas');
  c.width = layout.width;
  c.height = layout.height;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  layout.placements.forEach((pl, idx) => {
    const src = items[idx].eff;
    g.drawImage(state.img, src.x, src.y, src.w, src.h, pl.drawX, pl.drawY, pl.srcW, pl.srcH);
  });
  const dataUrl = c.toDataURL('image/png');
  return {
    items, opts, layout, dataUrl,
    base64: dataUrl.split(',')[1],
    name: `${safeSlicePrefix($('export-prefix').value, 'sheet')}_${layout.cols}x${layout.rows}`
  };
}

function renderPreview() {
  previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
  const target = state.mode === 'manual' ? state.manualRect : state.activePreviewRect;
  if (!state.img || !target) {
    $('preview-meta').textContent = 'Chưa có ô nào được chọn.';
    $('download-one').disabled = true;
    return;
  }
  const eff = effectiveRect(target);
  if (eff.empty) {
    $('preview-meta').textContent = `Ô gốc ${target.w} × ${target.h} px — Trong suốt hoàn toàn.`;
    $('download-one').disabled = true;
    return;
  }
  const scale = Math.min(152 / eff.w, 152 / eff.h, 8);
  const dw = Math.max(1, Math.round(eff.w * scale));
  const dh = Math.max(1, Math.round(eff.h * scale));
  const dx = Math.floor((previewCanvas.width - dw) / 2);
  const dy = Math.floor((previewCanvas.height - dh) / 2);
  previewCtx.imageSmoothingEnabled = false;
  previewCtx.drawImage(state.img, eff.x, eff.y, eff.w, eff.h, dx, dy, dw, dh);
  $('preview-meta').textContent = eff.trimmed
    ? `Gốc ${target.w}×${target.h} → Sau trim ${eff.w}×${eff.h} px (x:${eff.x}, y:${eff.y})`
    : `${eff.w} × ${eff.h} px (x:${eff.x}, y:${eff.y})`;
  $('download-one').disabled = false;
}

function renderSelectedList() {
  const queue = getExportQueue();
  const validCount = queue.filter(q => !q.eff.empty).length;
  $('selected-count').textContent = String(queue.length);
  const saveBtn = $('save-slices');
  saveBtn.textContent = `Lưu ${validCount} ảnh vào kho`;
  saveBtn.disabled = state.busy || validCount === 0 || queue.length > MAX_SLICE_EXPORT;
  const animBtn = $('to-anim');
  if (animBtn) {
    animBtn.disabled = state.busy || !state.img || state.mode !== 'grid' || !!state.cellError || state.selectedOrder.length === 0;
  }

  $('selected-list').innerHTML = queue.map((q, idx) =>
    `<div class="sel-item">` +
    `<span title="${esc(q.name)}"><b>#${idx + 1}</b> ${esc(q.name)} (${q.eff.empty ? 'trống' : `${q.eff.w}×${q.eff.h}`})</span>` +
    `<span class="ord-btns">` +
    `<button type="button" data-move-up="${idx}" title="Đẩy lên"${idx === 0 ? ' disabled' : ''}>↑</button>` +
    `<button type="button" data-move-down="${idx}" title="Đẩy xuống"${idx === queue.length - 1 ? ' disabled' : ''}>↓</button>` +
    `<button type="button" data-remove="${esc(q.key)}" title="Bỏ chọn">×</button>` +
    `</span></div>`
  ).join('') || '<div class="muted" style="font-size:12px">Chưa chọn ô nào. Bấm vào ô theo đúng thứ tự mong muốn (#1, #2…).</div>';

  renderPreview();
  renderPackPreview();
}

function sliceToPngBase64(rect) {
  const c = document.createElement('canvas');
  c.width = rect.w;
  c.height = rect.h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(state.img, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
  return {
    dataUrl: c.toDataURL('image/png'),
    base64: c.toDataURL('image/png').split(',')[1]
  };
}

function canvasPoint(e) {
  const box = stage.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(state.img.naturalWidth - 1, Math.floor((e.clientX - box.left) / state.zoom))),
    y: Math.max(0, Math.min(state.img.naturalHeight - 1, Math.floor((e.clientY - box.top) / state.zoom)))
  };
}

stage.addEventListener('pointermove', e => {
  if (!state.img) return;
  const p = canvasPoint(e);
  $('cursor-info').textContent = `X: ${p.x} · Y: ${p.y}`;
  if (state.mode === 'manual' && state.dragging) {
    state.manualRect = clampManualRect({
      x: Math.min(state.dragging.x, p.x),
      y: Math.min(state.dragging.y, p.y),
      w: Math.abs(p.x - state.dragging.x) + 1,
      h: Math.abs(p.y - state.dragging.y) + 1
    }, state.img.naturalWidth, state.img.naturalHeight);
    syncManualInputs();
    drawStage();
    renderPreview();
  }
});

stage.addEventListener('pointerdown', e => {
  if (!state.img) return;
  const p = canvasPoint(e);
  if (state.mode === 'grid') {
    const cell = state.cells.find(c => p.x >= c.x && p.x < c.x + c.w && p.y >= c.y && p.y < c.y + c.h);
    if (!cell) return;
    const pos = state.selectedOrder.indexOf(cell.index);
    if (pos >= 0) {
      state.selectedOrder.splice(pos, 1);
    } else {
      if (state.selectedOrder.length >= MAX_SLICE_EXPORT) {
        toast(`Mỗi lượt chỉ chọn tối đa ${MAX_SLICE_EXPORT} ô.`, true);
        return;
      }
      state.selectedOrder.push(cell.index);
    }
    state.activePreviewRect = cell;
    drawStage();
    renderSelectedList();
  } else {
    state.dragging = p;
    state.manualRect = clampManualRect({ x: p.x, y: p.y, w: 1, h: 1 }, state.img.naturalWidth, state.img.naturalHeight);
    stage.setPointerCapture(e.pointerId);
    syncManualInputs();
    drawStage();
    renderPreview();
  }
});

stage.addEventListener('pointerup', () => {
  state.dragging = null;
});

function setMode(mode) {
  state.mode = mode;
  $('mode-grid').classList.toggle('active', mode === 'grid');
  $('mode-manual').classList.toggle('active', mode === 'manual');
  $('grid-controls').hidden = mode !== 'grid';
  $('grid-actions').hidden = mode !== 'grid';
  $('manual-controls').hidden = mode !== 'manual';
  drawStage();
  renderSelectedList();
}

$('mode-grid').onclick = () => setMode('grid');
$('mode-manual').onclick = () => setMode('manual');

document.querySelectorAll('[data-bg]').forEach(btn => {
  btn.onclick = () => {
    state.bg = btn.dataset.bg;
    document.querySelectorAll('[data-bg]').forEach(b => b.classList.toggle('active', b === btn));
    const cls = 'bg-' + state.bg;
    $('canvas-wrap').className = 'slicer-canvas-wrap ' + cls;
    document.querySelector('.preview-box').className = 'preview-box ' + cls;
  };
});

$('zoom-in').onclick = () => { state.zoom = Math.min(8, Math.round((state.zoom * 1.25) * 100) / 100); drawStage(); };
$('zoom-out').onclick = () => { state.zoom = Math.max(0.1, Math.round((state.zoom / 1.25) * 100) / 100); drawStage(); };
$('zoom-fit').onclick = fitZoom;
$('show-index').onchange = e => { state.showIndex = e.target.checked; drawStage(); };

for (const id of ['g-cols', 'g-rows', 'g-ox', 'g-oy', 'g-gx', 'g-gy', 'g-pr', 'g-pb']) {
  $(id).addEventListener('change', readGridInputs);
}

for (const id of ['m-x', 'm-y', 'm-w', 'm-h']) {
  $(id).addEventListener('change', () => {
    if (!state.img) return;
    state.manualRect = clampManualRect({
      x: $('m-x').value,
      y: $('m-y').value,
      w: $('m-w').value,
      h: $('m-h').value
    }, state.img.naturalWidth, state.img.naturalHeight);
    syncManualInputs();
    drawStage();
    renderPreview();
  });
}

$('m-add').onclick = () => {
  if (!state.img) return;
  if (state.manualList.length >= MAX_SLICE_EXPORT) {
    toast(`Mỗi lượt tối đa ${MAX_SLICE_EXPORT} vùng.`, true);
    return;
  }
  state.manualList.push({ ...state.manualRect });
  drawStage();
  renderSelectedList();
};

$('sel-all').onclick = () => {
  if (!state.img || state.cellError) return;
  state.selectedOrder = state.cells.slice(0, MAX_SLICE_EXPORT).map(c => c.index);
  if (state.cells.length > MAX_SLICE_EXPORT) toast(`Đã chọn ${MAX_SLICE_EXPORT} ô đầu tiên (giới hạn mỗi lượt).`);
  state.activePreviewRect = state.cells[0] || null;
  drawStage();
  renderSelectedList();
};

$('sel-none').onclick = () => {
  state.selectedOrder = [];
  state.activePreviewRect = null;
  drawStage();
  renderSelectedList();
};

$('sel-nonempty').onclick = () => {
  if (!state.img || state.cellError) return;
  const picked = [];
  for (const c of state.cells) {
    const px = readImagePixels(c);
    if (!px) continue;
    if (trimRectToAlpha(px.data, c.w, c.h, state.alphaThreshold)) {
      picked.push(c.index);
      if (picked.length >= MAX_SLICE_EXPORT) break;
    }
  }
  state.selectedOrder = picked;
  state.activePreviewRect = picked.length ? state.cells[picked[0]] : null;
  drawStage();
  renderSelectedList();
  toast(`Đã chọn ${picked.length} ô có nội dung hiển thị.`);
};

$('trim-alpha').onchange = e => {
  state.trimAlpha = e.target.checked;
  renderSelectedList();
};
$('alpha-threshold').onchange = e => {
  const n = Math.max(1, Math.min(255, Math.floor(Number(e.target.value) || 1)));
  state.alphaThreshold = n;
  e.target.value = String(n);
  renderSelectedList();
};

$('selected-list').onclick = e => {
  const up = e.target.closest('[data-move-up]');
  const down = e.target.closest('[data-move-down]');
  const btn = e.target.closest('[data-remove]');
  const arr = state.mode === 'grid' ? state.selectedOrder : state.manualList;
  if (up) {
    const i = Number(up.dataset.moveUp);
    if (i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
  } else if (down) {
    const i = Number(down.dataset.moveDown);
    if (i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
  } else if (btn) {
    const key = btn.dataset.remove;
    if (key.startsWith('g-')) {
      const idx = state.selectedOrder.indexOf(Number(key.slice(2)));
      if (idx >= 0) state.selectedOrder.splice(idx, 1);
    } else if (key.startsWith('m-')) {
      state.manualList.splice(Number(key.slice(2)), 1);
    }
  } else return;
  drawStage();
  renderSelectedList();
};

if ($('order-sort')) $('order-sort').onclick = () => {
  if (state.mode === 'grid') state.selectedOrder.sort((a, b) => a - b);
  drawStage();
  renderSelectedList();
};
if ($('order-rev')) $('order-rev').onclick = () => {
  const arr = state.mode === 'grid' ? state.selectedOrder : state.manualList;
  arr.reverse();
  drawStage();
  renderSelectedList();
};
for (const id of ['pack-cols', 'pack-pad', 'pack-uniform']) {
  if ($(id)) $(id).addEventListener('change', renderPackPreview);
  if ($(id)) $(id).addEventListener('input', renderPackPreview);
}
if ($('pack-download')) $('pack-download').onclick = () => {
  try {
    const out = renderPackedPngData();
    const a = document.createElement('a');
    a.href = out.dataUrl;
    a.download = out.name + '.png';
    a.click();
    toast(`Đã tải sheet gộp ${out.layout.width}×${out.layout.height} px (${out.layout.cols}×${out.layout.rows} ô).`);
  } catch (e) { toast(e.message, true); }
};
const savePackedToVault = async (openAnim = false) => {
  if (state.busy) return;
  let out;
  try { out = renderPackedPngData(); } catch (e) { toast(e.message, true); return; }
  state.busy = true;
  renderSelectedList();
  try {
    const tags = [...new Set([...parseSliceTags($('export-tags').value), 'sheet', 'merged'])].slice(0, 12);
    const up = await api('upload', { name: out.name, data: out.base64 });
    await api('asset-meta', { id: up.id, name: out.name, tags });
    if (openAnim) {
      const frames = Array.from({ length: out.items.length }, (_, i) => i).join(',');
      const q = new URLSearchParams({
        view: 'animation',
        fromSlicer: '1',
        asset: up.id,
        cols: String(out.layout.cols),
        rows: String(out.layout.rows),
        frames,
        name: out.name
      });
      location.href = '/studio/combat.html?' + q.toString();
      return;
    }
    const savedDiv = $('saved-results');
    savedDiv.hidden = false;
    savedDiv.innerHTML =
      `<b>Đã lưu sheet gộp ${out.layout.cols}×${out.layout.rows} (${out.layout.width}×${out.layout.height} px)</b>` +
      `<a href="/studio/combat.html?view=skill">↗ Dùng làm VFX ở Kỹ năng</a>` +
      `<a href="/studio/combat.html?view=animation&fromSlicer=1&asset=${encodeURIComponent(up.id)}&cols=${out.layout.cols}&rows=${out.layout.rows}&frames=${Array.from({ length: out.items.length }, (_, i) => i).join(',')}&name=${encodeURIComponent(out.name)}">✦ Tạo hoạt ảnh từ sheet này</a>` +
      `<a href="/studio/index.html?asset=${encodeURIComponent(up.id)}">↗ Mở trong World Editor</a>`;
    await loadAssets('');
    toast(`Đã lưu sheet gộp "${out.name}" vào kho (${up.id}).`);
  } catch (e) {
    toast(e.message, true);
  } finally {
    state.busy = false;
    renderSelectedList();
  }
};
if ($('pack-save')) $('pack-save').onclick = () => savePackedToVault(false);
if ($('pack-to-anim')) $('pack-to-anim').onclick = () => savePackedToVault(true);

$('download-one').onclick = () => {
  const target = state.mode === 'manual' ? state.manualRect : state.activePreviewRect;
  if (!state.img || !target) return;
  const eff = effectiveRect(target);
  if (eff.empty) return;
  const out = sliceToPngBase64(eff);
  const a = document.createElement('a');
  a.href = out.dataUrl;
  a.download = safeSlicePrefix($('export-prefix').value, 'sprite') + `_${eff.x}_${eff.y}.png`;
  a.click();
};

$('save-slices').onclick = async () => {
  if (state.busy || !state.img) return;
  const queue = getExportQueue().filter(q => !q.eff.empty);
  const check = validateExportBatch(queue.map(q => ({ w: q.eff.w, h: q.eff.h })));
  if (!check.ok) {
    toast(check.error, true);
    return;
  }
  const tags = parseSliceTags($('export-tags').value);
  state.busy = true;
  renderSelectedList();
  const prog = $('export-progress');
  const savedDiv = $('saved-results');
  prog.hidden = false;
  savedDiv.hidden = true;
  const created = [];
  const errors = [];
  try {
    for (let i = 0; i < queue.length; i++) {
      const q = queue[i];
      prog.textContent = `Đang lưu ${i + 1}/${queue.length}: ${q.name}…`;
      try {
        const png = sliceToPngBase64(q.eff);
        const up = await api('upload', { name: q.name, data: png.base64 });
        await api('asset-meta', { id: up.id, name: q.name, tags });
        created.push({ id: up.id, name: q.name });
      } catch (e) {
        errors.push(`${q.name}: ${e.message}`);
      }
    }
    prog.textContent = `Hoàn tất: đã lưu ${created.length}/${queue.length} ảnh vào kho.` + (errors.length ? ` (${errors.length} lỗi)` : '');
    const uniqueIds = new Set(created.map(c => c.id));
    savedDiv.hidden = false;
    savedDiv.innerHTML =
      `<b>Đã lưu ${uniqueIds.size} tệp ảnh duy nhất (SHA-256)</b>` +
      (errors.length ? `<div style="color:var(--red)">${errors.map(esc).join('<br>')}</div>` : '') +
      created.slice(0, 6).map(c => `<a href="/studio/index.html?asset=${encodeURIComponent(c.id)}">↗ Đặt "${esc(c.name)}" vào World Editor</a>`).join('') +
      `<a href="/studio/">Xem trong Tổng quan / Kho tài nguyên</a>`;
    await loadAssets('');
    toast(`Đã lưu ${created.length}/${queue.length} sprite vào assets/studio/.`, errors.length > 0);
  } finally {
    state.busy = false;
    renderSelectedList();
  }
};

$('asset-search').oninput = renderAssetList;
$('asset-cat').onchange = renderAssetList;
$('asset-list').onclick = e => {
  const btn = e.target.closest('[data-id]');
  if (btn) selectAsset(btn.dataset.id);
};

$('upload-btn').onclick = () => $('upload-file').click();
$('upload-file').onchange = async e => {
  const files = [...e.target.files];
  e.target.value = '';
  if (!files.length) return;
  let lastId = '';
  let count = 0;
  for (const f of files) {
    try {
      if (!['image/png', 'image/webp'].includes(f.type) || f.size > 8 * 1024 * 1024) {
        throw Error('Chỉ nhận PNG/WebP tối đa 8 MB.');
      }
      const data = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result.split(',')[1]);
        r.onerror = rej;
        r.readAsDataURL(f);
      });
      const out = await api('upload', { name: f.name, data });
      lastId = out.id;
      count++;
    } catch (err) {
      toast(`${f.name}: ${err.message}`, true);
    }
  }
  if (count > 0) {
    $('asset-cat').value = 'import';
    await loadAssets(lastId);
    toast(`Đã nhập ${count} ảnh mới.`);
  }
};

const toAnimBtn = $('to-anim');
if (toAnimBtn) {
  toAnimBtn.onclick = () => {
    if (!state.img || state.mode !== 'grid' || state.cellError || state.selectedOrder.length === 0) return;
    const frames = state.selectedOrder.slice(0, MAX_SLICE_EXPORT);
    const q = new URLSearchParams({
      view: 'animation',
      fromSlicer: '1',
      asset: state.assetId,
      cols: String(state.grid.cols),
      rows: String(state.grid.rows),
      frames: frames.join(','),
      name: safeSlicePrefix($('export-prefix').value, 'Hoạt ảnh')
    });
    location.href = '/studio/combat.html?' + q.toString();
  };
}

const params = new URLSearchParams(location.search);
loadAssets(params.get('asset') || '').catch(e => {
  $('status-top').textContent = 'Lỗi kết nối';
  toast(e.message, true);
});
