// Shared UI & sync utilities for Mặc Kiếm Studio Pro v1.
import { allMapIds, getMap } from '/src/studioWorldModel.js';
import { combatMonsterCatalog, getCombat, STOCK_SKILLS } from '/src/studioCombatModel.js';
import { getContent } from '/src/studioContentModel.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

/**
 * Styled Vietnamese confirmation dialog replacing native window.confirm().
 */
export function confirmModal({
  title = 'Xác nhận thao tác',
  message = '',
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  danger = false
} = {}) {
  return new Promise(resolve => {
    const dlg = document.createElement('dialog');
    dlg.className = 'st-dialog';
    dlg.innerHTML =
      `<div class="st-dialog-head"><h3>${esc(title)}</h3><button type="button" class="st-dialog-close" data-val="cancel" aria-label="Đóng">×</button></div>` +
      `<div class="st-dialog-body"><p>${esc(message)}</p></div>` +
      `<div class="st-dialog-foot"><button type="button" data-val="cancel">${esc(cancelLabel)}</button><button type="button" data-val="ok" class="${danger ? 'danger' : 'primary'}">${esc(confirmLabel)}</button></div>`;
    document.body.appendChild(dlg);
    let settled = false;
    const finish = ok => {
      if (settled) return;
      settled = true;
      dlg.close();
      dlg.remove();
      resolve(ok);
    };
    dlg.addEventListener('click', e => {
      const btn = e.target.closest('[data-val]');
      if (btn) finish(btn.dataset.val === 'ok');
    });
    dlg.addEventListener('cancel', e => { e.preventDefault(); finish(false); });
    dlg.showModal();
    dlg.querySelector('[data-val="ok"]')?.focus();
  });
}

/**
 * Visual thumbnail Asset Picker modal shared across World, Combat, and Content editors.
 */
export function openAssetPicker({
  assets = [],
  currentId = '',
  title = 'Chọn ảnh từ kho tài nguyên',
  defaultCategory = 'all',
  onSelect,
  onUploadClick
} = {}) {
  const dlg = document.createElement('dialog');
  dlg.className = 'st-dialog wide';
  const cats = [
    ['all', 'Tất cả'],
    ['import', 'Ảnh đã nhập'],
    ['monster', 'Yêu quái'],
    ['prop', 'Cảnh vật'],
    ['map', 'Bản đồ'],
    ['other', 'Khác']
  ];
  dlg.innerHTML =
    `<div class="st-dialog-head"><h3>${esc(title)}</h3><button type="button" class="st-dialog-close" aria-label="Đóng">×</button></div>` +
    `<div class="st-dialog-body">` +
    `<div class="st-picker-bar">` +
    `<input id="st-pk-q" placeholder="Tìm tên, đường dẫn hoặc thẻ…">` +
    `<select id="st-pk-cat">${cats.map(([v, l]) => `<option value="${v}"${v === defaultCategory ? ' selected' : ''}>${l}</option>`).join('')}</select>` +
    (onUploadClick ? `<button type="button" id="st-pk-up" class="filled">＋ Tải PNG/WebP</button>` : '') +
    `<a class="button" href="/studio/slicer.html" target="_blank">◫ Cắt Atlas</a>` +
    `</div>` +
    `<p class="compact" id="st-pk-count" style="margin-bottom:8px"></p>` +
    `<div class="st-picker-grid" id="st-pk-grid"></div>` +
    `</div>` +
    `<div class="st-dialog-foot"><button type="button" id="st-pk-close">Đóng</button></div>`;
  document.body.appendChild(dlg);

  const qEl = dlg.querySelector('#st-pk-q');
  const catEl = dlg.querySelector('#st-pk-cat');
  const grid = dlg.querySelector('#st-pk-grid');
  const countEl = dlg.querySelector('#st-pk-count');
  const close = () => { dlg.close(); dlg.remove(); };

  const render = () => {
    const q = qEl.value.trim().toLowerCase();
    const cat = catEl.value;
    const filtered = assets.filter(a => {
      if (cat !== 'all' && a.type !== cat) return false;
      if (!q) return true;
      return [a.name, a.id, ...(a.tags || [])].join(' ').toLowerCase().includes(q);
    });
    countEl.textContent = `${filtered.length} ảnh phù hợp` + (filtered.length > 180 ? ' (hiển thị 180 đầu)' : '');
    grid.innerHTML = filtered.slice(0, 180).map(a =>
      `<button type="button" class="st-picker-tile${a.id === currentId ? ' active' : ''}" data-asset="${esc(a.id)}" title="${esc(a.id)}">` +
      `<img loading="lazy" src="/${esc(a.id)}" alt=""><span>${esc(a.name)}</span></button>`
    ).join('') || '<div class="compact" style="grid-column:1/-1;padding:18px;text-align:center">Không tìm thấy ảnh phù hợp.</div>';
  };

  qEl.oninput = render;
  catEl.onchange = render;
  grid.onclick = e => {
    const tile = e.target.closest('[data-asset]');
    if (!tile) return;
    const id = tile.dataset.asset;
    close();
    if (typeof onSelect === 'function') onSelect(id);
  };
  dlg.querySelector('.st-dialog-close').onclick = close;
  dlg.querySelector('#st-pk-close').onclick = close;
  const upBtn = dlg.querySelector('#st-pk-up');
  if (upBtn) upBtn.onclick = () => { close(); onUploadClick(); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  render();
  dlg.showModal();
  qEl.focus();
}

/**
 * Clean overflow menu dropdown anchored to a "⋯" button.
 */
export function attachOverflowMenu(button, getItems) {
  if (!button) return;
  let openMenu = null;
  const close = () => {
    if (openMenu) { openMenu.remove(); openMenu = null; }
  };
  document.addEventListener('click', e => {
    if (openMenu && !openMenu.contains(e.target) && e.target !== button) close();
  });
  window.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  window.addEventListener('resize', close);
  button.addEventListener('click', e => {
    e.stopPropagation();
    if (openMenu) { close(); return; }
    const items = getItems();
    const menu = document.createElement('div');
    menu.className = 'st-menu';
    items.forEach(item => {
      if (item.sep) {
        const d = document.createElement('div');
        d.className = 'st-menu-sep';
        menu.appendChild(d);
        return;
      }
      if (item.href) {
        const a = document.createElement('a');
        a.href = item.href;
        if (item.target) a.target = item.target;
        a.textContent = item.label;
        a.onclick = close;
        menu.appendChild(a);
      } else {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = item.label;
        if (item.disabled) b.disabled = true;
        b.onclick = () => { close(); item.onClick?.(); };
        menu.appendChild(b);
      }
    });
    document.body.appendChild(menu);
    const rect = button.getBoundingClientRect();
    const mRect = menu.getBoundingClientRect();
    menu.style.top = Math.min(window.innerHeight - mRect.height - 8, rect.bottom + 6) + 'px';
    menu.style.left = Math.max(8, Math.min(window.innerWidth - mRect.width - 8, rect.right - mRect.width)) + 'px';
    openMenu = menu;
  });
}

/**
 * Multi-tab synchronization using BroadcastChannel('mklv-studio').
 */
export function createStudioSync(source = 'studio', onRemoteChange) {
  const tabId = Math.random().toString(36).slice(2, 10);
  const bc = typeof BroadcastChannel === 'function' ? new BroadcastChannel('mklv-studio') : null;
  let banner = null;

  const dismiss = () => { if (banner) { banner.remove(); banner = null; } };
  const showBanner = msg => {
    dismiss();
    const el = document.createElement('div');
    el.className = 'st-sync-banner';
    el.innerHTML =
      `<span>${esc(msg)}</span>` +
      `<button type="button" class="primary" data-act="reload">Tải lại</button>` +
      `<button type="button" data-act="close">Đóng</button>`;
    el.onclick = e => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'reload') location.reload();
      if (act === 'close') dismiss();
    };
    document.body.appendChild(el);
    banner = el;
  };

  if (bc) {
    bc.addEventListener('message', e => {
      const d = e.data;
      if (!d || d.tabId === tabId) return;
      if (typeof onRemoteChange === 'function') onRemoteChange(d);
      const label = d.kind === 'publish' ? `bản phát hành ${d.releaseRevision ?? d.revision}` : `bản nháp ${d.revision ?? ''}`;
      showBanner(`Tab khác vừa lưu ${label}. Tải lại để tránh ghi đè xung đột.`);
    });
  }

  return {
    notify(kind, revision, releaseRevision = null) {
      if (!bc) return;
      try { bc.postMessage({ tabId, source, kind, revision, releaseRevision, at: Date.now() }); } catch {}
    },
    dismiss
  };
}

/**
 * Global Ctrl+K (or Cmd+K) command & quick-jump palette across all Studio pages.
 */
export function initQuickPalette(getProject) {
  const tools = [
    { kind: 'Công cụ', name: 'Tổng quan dự án', id: 'dashboard', href: '/studio/' },
    { kind: 'Công cụ', name: 'World Editor (Bản đồ)', id: 'map world', href: '/studio/index.html' },
    { kind: 'Công cụ', name: 'Yêu quái & Boss', id: 'monster boss', href: '/studio/combat.html?view=monster' },
    { kind: 'Công cụ', name: 'Ngũ Hành, Linh Căn và Song Binh', id: 'element roots resonance ngu hanh linh can', href: '/studio/elements.html' },
    { kind: 'Công cụ', name: 'Cân bằng 13 binh khí · PvE / PvP', id: 'weapon balance pve pvp can bang', href: '/studio/weapon-balance.html' },
    { kind: 'Công cụ', name: 'VFX Editor (Hiệu ứng kỹ năng)', id: 'vfx timeline sprite', href: '/studio/vfx-editor.html' },
    { kind: 'Công cụ', name: 'Hoạt ảnh & Sprite sheet', id: 'animation', href: '/studio/combat.html?view=animation' },
    { kind: 'Công cụ', name: 'Kỹ năng (130 chiêu gốc + mới)', id: 'skill', href: '/studio/combat.html?view=skill' },
    { kind: 'Công cụ', name: 'Nội dung & kinh tế', id: 'content items loot quest', href: '/studio/content.html' },
    { kind: 'Công cụ', name: 'Màn hình game & HUD 9:16', id: 'screen hud title layout ui', href: '/studio/screen.html' },
    { kind: 'Công cụ', name: 'Cắt Atlas / Sprite', id: 'slicer atlas', href: '/studio/slicer.html' },
    { kind: 'Công cụ', name: 'Phòng kiểm thử 4.2', id: 'lab route arena', href: '/studio/lab.html' },
    { kind: 'Công cụ', name: 'Chạy thử bản nháp (Sandbox)', id: 'preview', href: '/studio/preview.html' }
  ];

  const buildPool = () => {
    const out = [...tools];
    const p = typeof getProject === 'function' ? getProject() : null;
    if (!p) return out;
    const c = getCombat(p), ct = getContent(p);
    for (const id of allMapIds(p)) {
      const z = getMap(p, id);
      if (z) out.push({ kind: 'Bản đồ', name: z.name, id, href: '/studio/index.html?map=' + encodeURIComponent(id) });
    }
    for (const m of combatMonsterCatalog(p).values()) {
      out.push({ kind: 'Yêu quái', name: m.name, id: m.id, href: '/studio/combat.html?view=monster&id=' + encodeURIComponent(m.id) });
    }
    for (const s of Object.values(c.skills || {})) {
      out.push({ kind: 'Kỹ năng mới', name: s.name, id: s.id, href: '/studio/combat.html?view=skill&id=' + encodeURIComponent(s.id) });
    }
    for (const s of STOCK_SKILLS) {
      const ov = c.skillOverrides?.[s.sourceId];
      out.push({ kind: ov ? 'Kỹ năng (đã sửa)' : 'Kỹ năng', name: ov?.name || s.name, id: s.sourceId + ' ' + s.school, href: '/studio/combat.html?view=skill&id=' + encodeURIComponent(s.sourceId) });
    }
    for (const a of Object.values(c.animations || {})) {
      out.push({ kind: 'Hoạt ảnh', name: a.name, id: a.id, href: '/studio/combat.html?view=animation&id=' + encodeURIComponent(a.id) });
    }
    for (const [k, label] of [['items', 'Vật phẩm'], ['recipes', 'Công thức'], ['quests', 'Nhiệm vụ'], ['dialogues', 'Hội thoại NPC'], ['costumes', 'Trang phục'], ['characters', 'Nhân vật'], ['events', 'Sự kiện']]) {
      for (const o of Object.values(ct[k] || {})) {
        out.push({ kind: label, name: o.name, id: o.id, href: '/studio/content.html?view=' + k + '&id=' + encodeURIComponent(o.id) });
      }
    }
    return out;
  };

  let active = null;
  const open = () => {
    if (active) return;
    const pool = buildPool();
    const dlg = document.createElement('dialog');
    dlg.className = 'st-dialog wide';
    dlg.innerHTML =
      `<div class="st-dialog-head"><h3>Tìm nhanh trong Studio <small style="color:#9bb0a7;font-weight:400">(Ctrl+K)</small></h3><button type="button" class="st-dialog-close" aria-label="Đóng">×</button></div>` +
      `<div class="st-dialog-body">` +
      `<input class="st-palette-input" placeholder="Gõ tên bản đồ, yêu quái, kỹ năng, vật phẩm hoặc công cụ…" autocomplete="off">` +
      `<div class="st-palette-list"></div>` +
      `</div>`;
    document.body.appendChild(dlg);
    active = dlg;

    const input = dlg.querySelector('.st-palette-input');
    const list = dlg.querySelector('.st-palette-list');
    let hits = [], idx = 0;

    const close = () => { dlg.close(); dlg.remove(); active = null; };
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      hits = q
        ? pool.filter(x => (x.name + ' ' + x.id + ' ' + x.kind).toLowerCase().includes(q)).slice(0, 24)
        : pool.slice(0, 14);
      idx = Math.min(idx, Math.max(0, hits.length - 1));
      list.innerHTML = hits.map((x, i) =>
        `<a class="st-palette-item${i === idx ? ' selected' : ''}" href="${x.href}"><span>${esc(x.name)}</span><small>${esc(x.kind)}</small></a>`
      ).join('') || '<div class="compact" style="padding:12px">Không tìm thấy mục phù hợp.</div>';
    };
    input.oninput = () => { idx = 0; draw(); };
    input.onkeydown = e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (hits.length) { idx = (idx + 1) % hits.length; draw(); list.children[idx]?.scrollIntoView({ block: 'nearest' }); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { idx = (idx - 1 + hits.length) % hits.length; draw(); list.children[idx]?.scrollIntoView({ block: 'nearest' }); } }
      else if (e.key === 'Enter' && hits[idx]) { e.preventDefault(); location.href = hits[idx].href; }
    };
    dlg.querySelector('.st-dialog-close').onclick = close;
    dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
    draw();
    dlg.showModal();
    input.focus();
  };

  window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      open();
    }
  });

  return { open };
}
