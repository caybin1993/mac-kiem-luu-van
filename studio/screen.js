import { defaultPresentation, getContent, emptyContent, HUD_BLOCKS } from '/src/studioContentModel.js';
import { mergePresentation } from '/src/studioScreenRuntime.js';
import { copy, validateProject } from '/src/studioWorldModel.js';
import { validateRuntimeTerrain } from '/src/studioTerrainValidation.js';
import { confirmModal, openAssetPicker, attachOverflowMenu, createStudioSync, initQuickPalette } from '/studio/shared.js';

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let project = null;
let revision = 0;
let assets = [];
let dirty = false;
let undo = [];
let redo = [];
let mode = new URLSearchParams(location.search).get('mode') === 'title' ? 'title' : 'hud';
let selectedBlock = 'charCard';
let uploadKey = '';

const content = () => (project.content ||= emptyContent());
const pres = () => {
  const c = content();
  c.presentation = mergePresentation(c.presentation);
  return c.presentation;
};

const toast = (s, bad = false) => {
  const el = $('toast');
  el.textContent = s;
  el.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.className = ''; }, 4200);
};
const safe = fn => async (...args) => { try { await fn(...args); } catch (e) { toast(e.message, true); } };
const dialog = (t, body) => { $('dialog-title').textContent = t; $('dialog-body').innerHTML = body; $('dialog').showModal(); };
const checkpoint = () => { undo.push(copy(project)); if (undo.length > 60) undo.shift(); redo = []; dirty = true; status(); };
const status = () => {
  $('save-state').textContent = 'Bản nháp ' + revision + (dirty ? ' · Chưa lưu' : ' · Đã lưu');
  $('undo').disabled = !undo.length;
  $('redo').disabled = !redo.length;
};
const change = fn => { checkpoint(); fn(); render(); };
const restoreStack = (from, to) => { if (!from.length) return; to.push(copy(project)); project = from.pop(); dirty = true; render(); };

async function api(path, body) {
  const r = await fetch('/api/studio/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-mklv-studio': '1' }, body: JSON.stringify(body) } : { cache: 'no-store' });
  const j = await r.json();
  if (!r.ok) throw Error(j.error || j.errors?.join('\n') || 'Lỗi yêu cầu ' + r.status);
  return j;
}

function validate() {
  const result = validateProject(project, new Set(assets.map(a => a.id)));
  if (!result.errors.length) result.errors.push(...validateRuntimeTerrain(project, { server: true }));
  return result;
}
function showValidation() {
  const v = validate();
  dialog('Kiểm tra dữ liệu', `<div class="notice">${v.errors.length ? 'Cần sửa ' + v.errors.length + ' lỗi' : 'Không phát hiện lỗi'}</div>` + [...v.errors.map(x => '<p class="error">' + esc(x) + '</p>'), ...v.warnings.map(x => '<p class="warn">' + esc(x) + '</p>')].join(''));
  return v;
}

const studioSync = createStudioSync('screen');
const palette = initQuickPalette(() => project);

async function save(publish = false) {
  if (publish) {
    const v = showValidation();
    if (v.errors.length) return false;
    $('dialog').close();
    if (!await confirmModal({ title: 'Xuất bản local', message: 'Xuất bản bố cục màn hình game cùng bản nháp Studio ra bản phát hành local?', confirmLabel: 'Xuất bản' })) return false;
  }
  const s = await api(publish ? 'publish' : 'draft', { revision, project });
  revision = s.revision;
  dirty = false;
  status();
  studioSync.notify(publish ? 'publish' : 'draft', s.revision, s.releaseRevision);
  toast(publish ? 'Đã xuất bản local.' : 'Đã lưu bản nháp màn hình game.');
  return true;
}

const field = (key, label, value, type = 'text', extra = '') =>
  `<label class="field">${esc(label)}<input data-field="${key}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const checkField = (key, label, checked) =>
  `<label class="check" style="margin:4px 0"><input data-field="${key}" type="checkbox" ${checked ? 'checked' : ''}> ${esc(label)}</label>`;
const rangeRow = (key, label, val, min, max, step, unit) =>
  `<div class="field"><span>${esc(label)} (<b id="lbl-${key}" style="display:inline;color:#ffe1a0">${esc(val)}${unit}</b>)</span><div class="inline-form" style="flex-wrap:nowrap;align-items:center"><input data-range="${key}" data-unit="${unit}" type="range" min="${min}" max="${max}" step="${step}" value="${esc(val)}" style="flex:1"><input data-field="${key}" type="number" min="${min}" max="${max}" step="${step}" value="${esc(val)}" style="width:68px"></div></div>`;
const group = (title, body) => `<section class="group"><h3>${esc(title)}</h3>${body}</section>`;

function blockVisible(p, id) {
  const k = id === 'leftUtils' ? 'controls' : id;
  return p[k] !== false;
}
function blockOffset(p, id) {
  const pos = p.layout?.[id];
  return pos && Number.isFinite(pos.x) && Number.isFinite(pos.y) ? pos : { x: 0, y: 0 };
}

function renderSidebar(p) {
  document.querySelectorAll('#mode-switch [data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  if (mode === 'title') {
    $('sidebar-hint').textContent = 'Đang chỉnh Màn hình đăng nhập / Title Screen. Đổi ảnh nền, logo, dòng chữ và cánh hoa ở cột bên phải.';
    $('block-list').innerHTML = '';
    $('snap-grid').closest('label').hidden = true;
    $('reset-layout').hidden = true;
    return;
  }
  $('sidebar-hint').textContent = 'Bấm chọn hoặc kéo thả trực tiếp từng cụm HUD trên khung 9:16 để dời vị trí.';
  $('snap-grid').closest('label').hidden = false;
  $('reset-layout').hidden = false;
  $('block-list').innerHTML = Object.entries(HUD_BLOCKS).map(([id, meta]) => {
    const off = blockOffset(p, id);
    const vis = blockVisible(p, id);
    return `<button type="button" class="block-row${id === selectedBlock ? ' active' : ''}${vis ? '' : ' hidden-block'}" data-select-block="${id}"><span>${esc(meta.label)}</span><small>${vis ? (off.x || off.y ? `${off.x},${off.y}` : 'Mặc định') : 'Đang ẩn'}</small></button>`;
  }).join('');
}

function renderHudPreview(p) {
  const frame = $('phone-frame');
  frame.style.setProperty('--accent', /^#[0-9a-f]{6}$/i.test(p.accentColor) ? p.accentColor : '#d8be85');
  frame.style.setProperty('--hud-opacity', String((p.hudOpacity ?? 100) / 100));
  const scale = (p.hudScale || 100) / 100;
  const zoom = Number.isFinite(p.cameraZoom) ? p.cameraZoom : 1;

  const blk = (id, inner) => {
    const off = blockOffset(p, id);
    const vis = blockVisible(p, id);
    const cls = `hud-block blk-${id}${id === selectedBlock ? ' selected' : ''}${vis ? '' : ' is-hidden'}`;
    return `<div class="${cls}" data-block="${id}" style="transform:translate(${Math.round(off.x)}px,${Math.round(off.y)}px) scale(${id === 'navDock' ? 1 : scale});transform-origin:${id.includes('Right') || id === 'minimap' || id === 'skillBar' ? 'top right' : id === 'leftUtils' ? 'bottom left' : 'top left'}"><span class="blk-tag">${esc(HUD_BLOCKS[id].label)}</span>${inner}</div>`;
  };

  $('hud-preview').innerHTML =
    `<div class="hud-bg" style="background-image:url('/assets/maps/trang-vien.png');transform:scale(${zoom})"></div>` +
    `<div class="hud-grid-overlay"></div>` +
    `<div class="hud-player-dot" style="transform:translate(-50%,-50%) scale(${zoom})">Nhân vật</div>` +
    blk('charCard', `<div style="display:flex;justify-content:space-between;align-items:center"><b>Lăng Nhược Khê</b><span class="mock-pill">Luyện Khí · 1</span></div><div style="font-size:9px;color:#ffe59d;margin-top:2px">CP 128 · Ngọc 35 · NB 0</div><div class="mock-bar mock-hp"><i></i></div><div class="mock-bar mock-mp"><i></i></div><div class="mock-bar mock-xp"><i></i></div>`) +
    blk('minimap', `<div style="font-size:9px;color:#d6eee2;display:flex;justify-content:space-between"><span>☀ Thanh Minh</span><span>110×62</span></div><div style="flex:1;margin:3px 0;border-radius:4px;background:rgba(44,92,74,.65);border:1px solid #4f7d6e"></div><div style="text-align:center;font-size:9px;color:#ffe5a8">Làng Thê Hà</div>`) +
    blk('questBar', `<b style="color:#ffe29b">◆ Chính Tuyến</b><br>Xua Đuổi Sương Lang (0/5)`) +
    blk('topRightTools', `<span class="mock-pill">Tự Động</span><span class="mock-pill">💬</span><span class="mock-pill">⚙</span>`) +
    blk('log', `<div>+ Huyền Thiết ×2</div><div style="color:#9adbb8">+120 Tu Vi · +18 NB</div>`) +
    blk('leftUtils', `${p.miniChat !== false ? `<div style="font-size:8px;background:rgba(0,0,0,.35);padding:3px 5px;border-radius:4px;margin-bottom:4px">💬 [Thiên Đạo] Chào đạo hữu</div>` : ''}<div style="display:flex;gap:3px;margin-bottom:4px"><span class="mock-pill">Kiếm</span><span class="mock-pill">Đao</span></div><div style="display:flex;gap:3px"><span class="mock-pill">Đả Tọa</span><span class="mock-pill">Ngự Kiếm</span></div>`) +
    blk('skillBar', `<div class="mock-skills"><div class="mock-sk">1</div><div class="mock-sk">2</div><div class="mock-sk">3</div><div class="mock-sk">4</div></div><div class="mock-atk-row"><div class="mock-btn">Đạp Vân</div><div class="mock-btn atk">Công</div></div>`) +
    blk('navDock', `<div class="mock-nav-item">Binh Khí</div><div class="mock-nav-item">Tu Hành</div><div class="mock-nav-item">Túi Đồ</div><div class="mock-nav-item">Phi Kiếm</div><div class="mock-nav-item">Bách Công</div><div class="mock-nav-item">Nhiệm Vụ</div><div class="mock-nav-item">Bản Đồ</div>`);
}

function renderTitlePreview(p) {
  const bgUrl = p.titleBgAsset ? '/' + p.titleBgAsset : '/assets/title-bg.jpg';
  const logoUrl = p.titleLogoAsset ? '/' + p.titleLogoAsset : '/assets/ui/mklv-title-logo.png';
  const petals = p.titlePetals === false ? '' : [
    [12, 18], [78, 12], [35, 30], [88, 36], [18, 52], [65, 48], [46, 65], [82, 70]
  ].map(([l, t]) => `<span class="tp-petal" style="left:${l}%;top:${t}%"></span>`).join('');

  $('title-preview').innerHTML =
    `<div class="tp-bg" style="background-image:url('${esc(bgUrl)}')"></div>` +
    `<div class="tp-vignette"></div>` +
    `<div class="tp-petals">${petals}</div>` +
    `<div class="tp-content">` +
    `<div class="tp-ver">${esc(p.titleVersion)}</div>` +
    `<div class="tp-seal-row"><span class="tp-seal">${esc(p.titleSeal)}</span><span class="tp-tagline">${esc(p.titleTagline)}</span></div>` +
    `<img class="tp-logo" src="${esc(logoUrl)}" alt="${esc(p.titleText)}">` +
    `<div class="tp-divider">── ✦ ──</div>` +
    `<p class="tp-sub">${esc(p.titleSubtitle)}</p>` +
    `<div class="tp-login"><h4>ĐĂNG NHẬP ĐẠO LỘ</h4><span class="tp-btn main">Đăng Nhập</span><span class="tp-btn sub">Đăng Ký</span></div>` +
    `</div>`;
}

function assetControl(key, label, current, fallbackLabel) {
  const thumb = current ? '/' + current : (key === 'titleLogoAsset' ? '/assets/ui/mklv-title-logo.png' : '/assets/title-bg.jpg');
  return group(label,
    `<div class="inline-form" style="margin-bottom:8px;align-items:center"><img src="${esc(thumb)}" alt="" style="width:62px;height:42px;object-fit:contain;border:1px solid #496058;border-radius:4px;background:#091111;flex-shrink:0"><div style="flex:1;min-width:0"><label class="field" style="margin:0">Đường dẫn (assets/...)<div class="inline-form" style="flex-wrap:nowrap"><input id="inp-${key}" value="${esc(current)}" placeholder="assets/studio/..."><button type="button" class="small" data-apply-asset="${key}">Áp dụng</button></div></label></div></div>` +
    `<div class="inline-form"><button type="button" class="small" data-pick-asset="${key}">▦ Chọn từ kho</button><button type="button" class="small filled" data-upload-asset="${key}">＋ Tải PNG/WebP</button>${current ? `<button type="button" class="small" data-reset-asset="${key}">× ${esc(fallbackLabel)}</button>` : ''}</div>`
  );
}

function renderInspector(p) {
  if (mode === 'title') {
    $('props').innerHTML =
      assetControl('titleLogoAsset', 'Logo tên game', p.titleLogoAsset, 'Logo gốc') +
      assetControl('titleBgAsset', 'Ảnh nền màn đăng nhập', p.titleBgAsset, 'Nền gốc') +
      group('Nội dung chữ & hiệu ứng',
        field('titleSeal', 'Chữ ấn triện (tối đa 6 ký tự)', p.titleSeal, 'text', 'maxlength="6"') +
        field('titleText', 'Tên game (aria / tiêu đề)', p.titleText, 'text', 'maxlength="60"') +
        field('titleTagline', 'Dòng khẩu hiệu nhỏ', p.titleTagline, 'text', 'maxlength="100"') +
        field('titleSubtitle', 'Phụ đề dưới logo', p.titleSubtitle, 'text', 'maxlength="120"') +
        field('titleVersion', 'Nhãn phiên bản góc trên', p.titleVersion, 'text', 'maxlength="80"') +
        checkField('titlePetals', 'Bật hiệu ứng cánh hoa rơi', p.titlePetals !== false)
      );
    return;
  }

  const off = blockOffset(p, selectedBlock);
  const selMeta = HUD_BLOCKS[selectedBlock];
  $('props').innerHTML =
    group('Khung đang chọn: ' + (selMeta?.label || selectedBlock),
      `<div class="form-grid"><label class="field">Dịch ngang X (px)<input data-layout="x" type="number" min="-300" max="300" step="1" value="${Math.round(off.x)}"></label><label class="field">Dịch dọc Y (px)<input data-layout="y" type="number" min="-500" max="500" step="1" value="${Math.round(off.y)}"></label></div>` +
      `<button id="reset-one-block" type="button" class="small" style="margin-top:6px">↺ Đặt lại vị trí khung này</button>`
    ) +
    group('Bật / Tắt các cụm HUD',
      checkField('charCard', 'Thẻ nhân vật (HP/MP/Tu Vi)', p.charCard !== false) +
      checkField('minimap', 'Bản đồ nhỏ & Thời tiết', p.minimap !== false) +
      checkField('questBar', 'Thanh nhiệm vụ chính tuyến', p.questBar !== false) +
      checkField('topRightTools', 'Cụm Tự Động / Chat / Cài đặt', p.topRightTools !== false) +
      checkField('log', 'Nhật ký rơi đồ & thông báo', p.log !== false) +
      checkField('miniChat', 'Thanh chat nhỏ', p.miniChat !== false) +
      checkField('controls', 'Cụm nút điều khiển dưới (Song Binh / Ngự Kiếm)', p.controls !== false) +
      checkField('skillBar', 'Cụm kỹ năng & Tấn công', p.skillBar !== false) +
      checkField('navDock', 'Thanh menu dưới (7 nút)', p.navDock !== false)
    ) +
    group('Kích thước, độ mờ & màu sắc',
      rangeRow('hudScale', 'Cỡ cụm HUD', p.hudScale, 80, 130, 1, '%') +
      rangeRow('hudOpacity', 'Độ mờ HUD', p.hudOpacity ?? 100, 40, 100, 1, '%') +
      rangeRow('cameraZoom', 'Zoom camera màn chơi', p.cameraZoom ?? 1, 0.7, 1.6, 0.05, '×') +
      field('accentColor', 'Màu viền chủ đạo HUD', /^#[0-9a-f]{6}$/i.test(p.accentColor) ? p.accentColor : '#d8be85', 'color')
    ) +
    group('Âm thanh mặc định',
      rangeRow('bgm', 'Nhạc nền (BGM)', p.bgm, 0, 100, 1, '%') +
      rangeRow('sfx', 'Hiệu ứng (SFX)', p.sfx, 0, 100, 1, '%')
    );
}

function updateReadout(p) {
  if (mode === 'title') {
    $('drag-readout').textContent = 'Đang chỉnh: Màn hình đăng nhập';
    return;
  }
  const off = blockOffset(p, selectedBlock);
  $('drag-readout').textContent = `${HUD_BLOCKS[selectedBlock]?.label || ''} · X: ${Math.round(off.x)}, Y: ${Math.round(off.y)}`;
}

function render() {
  if (!project) return;
  const p = pres();
  status();
  $('hud-preview').hidden = mode !== 'hud';
  $('title-preview').hidden = mode !== 'title';
  $('stage-crumb').textContent = mode === 'title' ? 'MÀN HÌNH ĐĂNG NHẬP · DỌC 9:16' : 'MÀN HÌNH CHƠI · DỌC 9:16';
  $('stage-title').textContent = mode === 'title' ? 'Logo, nền & chữ màn Title' : 'Bố cục HUD & điều khiển';
  renderSidebar(p);
  if (mode === 'hud') renderHudPreview(p);
  else renderTitlePreview(p);
  renderInspector(p);
  updateReadout(p);
}

async function applyAsset(key, raw) {
  const clean = String(raw || '').trim().replace(/^\/+/, '').split('?')[0];
  if (!clean) { toast('Nhập đường dẫn assets/... hoặc bấm Tải PNG/WebP.', true); return; }
  if (/^https?:\/\//i.test(clean)) { toast('Studio chỉ dùng ảnh cục bộ trong assets/. Hãy tải ảnh về máy rồi bấm Tải PNG/WebP.', true); return; }
  if (!assets.some(a => a.id === clean)) { toast('Không tìm thấy ảnh trong kho: ' + clean, true); return; }
  change(() => { pres()[key] = clean; });
  toast('Đã cập nhật ảnh màn hình đăng nhập.');
}

// Drag & Drop HUD blocks inside #hud-preview
let drag = null;
$('hud-preview').addEventListener('pointerdown', e => {
  const blockEl = e.target.closest('[data-block]');
  if (!blockEl) return;
  e.preventDefault();
  const id = blockEl.dataset.block;
  selectedBlock = id;
  const off = blockOffset(pres(), id);
  drag = { id, startX: e.clientX, startY: e.clientY, origX: off.x, origY: off.y, moved: false, el: blockEl };
  blockEl.setPointerCapture(e.pointerId);
  $('hud-preview').querySelectorAll('.hud-block').forEach(x => x.classList.toggle('selected', x.dataset.block === id));
  updateReadout(pres());
});
$('hud-preview').addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.startX;
  const dy = e.clientY - drag.startY;
  if (!drag.moved && Math.hypot(dx, dy) > 2) { drag.moved = true; checkpoint(); }
  if (!drag.moved) return;
  const snap = $('snap-grid').checked ? 8 : 1;
  const nx = Math.max(-300, Math.min(300, Math.round((drag.origX + dx) / snap) * snap));
  const ny = Math.max(-500, Math.min(500, Math.round((drag.origY + dy) / snap) * snap));
  pres().layout[drag.id] = { x: nx, y: ny };
  const scale = (pres().hudScale || 100) / 100;
  drag.el.style.transform = `translate(${nx}px,${ny}px) scale(${drag.id === 'navDock' ? 1 : scale})`;
  $('drag-readout').textContent = `${HUD_BLOCKS[drag.id]?.label || ''} · X: ${nx}, Y: ${ny}`;
});
const endDrag = () => {
  if (!drag) return;
  const moved = drag.moved;
  drag = null;
  if (moved) render();
  else { renderSidebar(pres()); renderInspector(pres()); }
};
$('hud-preview').addEventListener('pointerup', endDrag);
$('hud-preview').addEventListener('pointercancel', endDrag);

// Inspector live events
$('props').addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.range) {
    const k = el.dataset.range;
    const val = Number(el.value);
    const lbl = $('lbl-' + k);
    if (lbl) lbl.textContent = val + (el.dataset.unit || '');
    const numEl = $('props').querySelector(`[data-field="${k}"]`);
    if (numEl) numEl.value = val;
    pres()[k] = val;
    if (mode === 'hud') renderHudPreview(pres());
  }
});
$('props').addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.range) {
    const k = el.dataset.range;
    const val = Number(el.value);
    if (!Number.isFinite(val)) return;
    change(() => { pres()[k] = val; });
    return;
  }
  if (el.dataset.layout) {
    const axis = el.dataset.layout;
    const val = Number(el.value);
    if (!Number.isFinite(val)) return;
    const min = axis === 'x' ? -300 : -500, max = axis === 'x' ? 300 : 500;
    const clamped = Math.max(min, Math.min(max, Math.round(val)));
    change(() => {
      const cur = blockOffset(pres(), selectedBlock);
      pres().layout[selectedBlock] = { x: axis === 'x' ? clamped : cur.x, y: axis === 'y' ? clamped : cur.y };
    });
    return;
  }
  const k = el.dataset.field;
  if (!k) return;
  if (el.type === 'number') {
    const val = Number(el.value);
    if (!Number.isFinite(val) || (el.min !== '' && val < Number(el.min)) || (el.max !== '' && val > Number(el.max))) {
      toast('Giá trị ngoài giới hạn.', true);
      render();
      return;
    }
    change(() => { pres()[k] = val; });
    return;
  }
  const v = el.type === 'checkbox' ? el.checked : el.value;
  change(() => { pres()[k] = v; });
});
$('props').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.id === 'reset-one-block') {
    change(() => { delete pres().layout[selectedBlock]; });
    toast('Đã đặt lại vị trí khung.');
  } else if (btn.dataset.applyAsset) {
    const k = btn.dataset.applyAsset;
    safe(() => applyAsset(k, $('inp-' + k).value))();
  } else if (btn.dataset.resetAsset) {
    const k = btn.dataset.resetAsset;
    change(() => { pres()[k] = ''; });
  } else if (btn.dataset.uploadAsset) {
    uploadKey = btn.dataset.uploadAsset;
    $('asset-file').click();
  } else if (btn.dataset.pickAsset) {
    const k = btn.dataset.pickAsset;
    openAssetPicker({
      assets,
      currentId: pres()[k],
      title: k === 'titleLogoAsset' ? 'Chọn logo game' : 'Chọn ảnh nền màn đăng nhập',
      defaultCategory: 'all',
      onUploadClick: () => { uploadKey = k; $('asset-file').click(); },
      onSelect: id => safe(() => applyAsset(k, id))()
    });
  }
});

$('mode-switch').onclick = e => {
  const b = e.target.closest('[data-mode]');
  if (!b) return;
  mode = b.dataset.mode;
  window.history.replaceState(null, '', '/studio/screen.html?mode=' + mode);
  render();
};
$('block-list').onclick = e => {
  const b = e.target.closest('[data-select-block]');
  if (!b) return;
  selectedBlock = b.dataset.selectBlock;
  render();
};
$('reset-layout').onclick = safe(async () => {
  if (!await confirmModal({ title: 'Đặt lại vị trí HUD', message: 'Đưa toàn bộ vị trí các cụm HUD về mặc định?', confirmLabel: 'Đặt lại' })) return;
  change(() => { pres().layout = {}; });
  toast('Đã đặt lại toàn bộ vị trí HUD.');
});
$('reset-all').onclick = safe(async () => {
  if (!await confirmModal({ title: 'Khôi phục mặc định', message: 'Khôi phục toàn bộ cài đặt màn hình game & Title Screen về mặc định gốc?', confirmLabel: 'Khôi phục' })) return;
  change(() => { content().presentation = defaultPresentation(); });
  toast('Đã khôi phục cấu hình màn hình mặc định.');
});

$('undo').onclick = () => restoreStack(undo, redo);
$('redo').onclick = () => restoreStack(redo, undo);
$('validate').onclick = safe(showValidation);
$('save').onclick = safe(() => save());
$('publish').onclick = safe(() => save(true));

const doExport = () => {
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }));
  a.href = url; a.download = 'mac-kiem-studio-draft.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
};
attachOverflowMenu($('more'), () => [
  { label: '⌕ Tìm nhanh (Ctrl+K)', onClick: () => palette.open() },
  { sep: true },
  { label: '↓ Xuất JSON bản nháp', onClick: doExport },
  { label: '↑ Nhập JSON', onClick: () => $('json-file').click() },
  { sep: true },
  { label: '↗ Game Test bản xuất bản', href: '/?admin=1&studio=released', target: '_blank' }
]);

$('json-file').onchange = safe(async e => {
  const f = e.target.files[0]; if (!f) return;
  if (f.size > 5 * 1024 * 1024) throw Error('JSON tối đa 5 MB.');
  const p = JSON.parse(await f.text());
  const v = validateProject(p, new Set(assets.map(a => a.id)));
  if (v.errors.length) throw Error(v.errors.slice(0, 6).join('\n'));
  if (await confirmModal({ title: 'Nhập JSON bản nháp', message: 'Thay bản nháp đang mở bằng JSON đã nhập?', confirmLabel: 'Thay thế' })) change(() => { project = p; });
  e.target.value = '';
});

$('asset-file').onchange = safe(async e => {
  const f = e.target.files[0]; if (!f) return;
  if (f.size > 8 * 1024 * 1024) throw Error('Ảnh tối đa 8 MB.');
  const reader = new FileReader();
  const encoded = await new Promise((res, rej) => { reader.onload = () => res(reader.result.split(',')[1]); reader.onerror = rej; reader.readAsDataURL(f); });
  const { id } = await api('upload', { name: f.name, data: encoded });
  assets = (await api('assets')).assets;
  const k = uploadKey; uploadKey = '';
  if (k) change(() => { pres()[k] = id; });
  toast('Đã tải và áp dụng ảnh mới.');
  e.target.value = '';
});

window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && ['s', 'z', 'y'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    if (e.key.toLowerCase() === 's') safe(() => save())();
    else if (e.key.toLowerCase() === 'z') restoreStack(undo, redo);
    else restoreStack(redo, undo);
  }
});

async function start() {
  const [s, a] = await Promise.all([api('state'), api('assets')]);
  project = s.draft;
  revision = s.revision;
  assets = a.assets;
  content();
  pres();
  render();
}
start().catch(e => { $('stage-title').textContent = 'Không mở được trình chỉnh màn hình'; toast(e.message, true); });
