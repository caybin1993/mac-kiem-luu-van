// High-detail volumetric elemental VFX + automatic Gemini flipbook sprite-sheet loader.
// If assets/vfx/<element>_sheet.png (4x2 flipbook RGBA) is installed, draws the Gemini frames automatically;
// otherwise renders crisp multi-layer additive volumetric flames, frost crystals, crackling lightning, wind blades & spirit wisps.

const TAU = Math.PI * 2;
export const DEFAULT_VFX_SHEETS = {
  flame: 'assets/vfx/fire_sheet.png',
  crystal: 'assets/vfx/frost_sheet.png',
  lightning: 'assets/vfx/lightning_sheet.png',
  crescent: 'assets/vfx/blood_sheet.png',
  blade: 'assets/vfx/sword_sheet.png',
  leaf: 'assets/vfx/wind_sheet.png',
  wisp: 'assets/vfx/spirit_sheet.png',
  seal: 'assets/vfx/ink_sheet.png'
};
export const EFFECT_TO_VFX_KIND = {
  sword: 'blade',
  fire: 'flame',
  ice: 'crystal',
  lightning: 'lightning',
  wind: 'leaf',
  ink: 'seal',
  spirit: 'wisp',
  blood: 'crescent'
};
const _overrides = new Map();
const _loaded = new Map();
const _tried = new Set();

export function setVfxSheetOverrides(overrides = null) {
  const next = new Map();
  if (overrides && typeof overrides === 'object') {
    for (const [eff, spec] of Object.entries(overrides)) {
      const kind = EFFECT_TO_VFX_KIND[eff];
      if (!kind || !spec) continue;
      const asset = typeof spec === 'string' ? spec : spec.asset;
      if (typeof asset !== 'string' || !/^assets\/[A-Za-z0-9_./-]+\.(png|webp|jpe?g)$/i.test(asset) || asset.includes('..') || asset.includes('//')) continue;
      const cols = typeof spec === 'object' && Number.isInteger(spec.cols) && spec.cols >= 1 && spec.cols <= 32 ? spec.cols : 4;
      const rows = typeof spec === 'object' && Number.isInteger(spec.rows) && spec.rows >= 1 && spec.rows <= 32 ? spec.rows : 2;
      next.set(kind, { asset, cols, rows });
    }
  }
  const allKinds = new Set([..._overrides.keys(), ...next.keys()]);
  for (const kind of allKinds) {
    const prev = _overrides.get(kind);
    const cur = next.get(kind);
    if (prev?.asset !== cur?.asset || prev?.cols !== cur?.cols || prev?.rows !== cur?.rows) {
      _tried.delete(kind);
      _loaded.delete(kind);
      if (cur) _overrides.set(kind, cur);
      else _overrides.delete(kind);
    }
  }
}

export function getVfxSheetSpec(effectKey) {
  const kind = EFFECT_TO_VFX_KIND[effectKey] || effectKey;
  const ov = _overrides.get(kind);
  return ov || (DEFAULT_VFX_SHEETS[kind] ? { asset: DEFAULT_VFX_SHEETS[kind], cols: 4, rows: 2 } : null);
}

function getVfxSheetFrame(kind, phase) {
  const ov = _overrides.get(kind);
  const url = ov?.asset || DEFAULT_VFX_SHEETS[kind];
  if (!url || typeof Image === 'undefined') return null;
  if (!_tried.has(kind)) {
    _tried.add(kind);
    const img = new Image();
    img.onload = () => {
      if ((_overrides.get(kind)?.asset || DEFAULT_VFX_SHEETS[kind]) === url) _loaded.set(kind, img);
    };
    img.onerror = () => {
      if ((_overrides.get(kind)?.asset || DEFAULT_VFX_SHEETS[kind]) === url) _loaded.set(kind, null);
    };
    img.src = url;
  }
  const img = _loaded.get(kind);
  if (!img || !img.width || !img.height) return null;
  const cols = ov?.cols || 4, rows = ov?.rows || 2, total = cols * rows;
  const idx = Math.floor(((phase % 1) + 1) % 1 * total);
  const col = idx % cols, row = Math.floor(idx / cols);
  const cw = img.width / cols, ch = img.height / rows;
  return { img, sx: col * cw, sy: row * ch, sw: cw, sh: ch };
}

export function drawRealisticFlame(g, x, y, size, time, alpha = 1) {
  const frame = getVfxSheetFrame('flame', time * 1.4);
  g.save();
  g.translate(x, y);
  g.globalCompositeOperation = 'lighter';
  if (frame) {
    g.globalAlpha = Math.min(1, alpha);
    const s = size * 2.1;
    g.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, -s / 2, -s * 0.72, s, s);
    g.restore();
    return;
  }
  const flicker = 0.88 + 0.16 * Math.sin(time * 24 + x * 0.17);
  const sway = Math.sin(time * 16 + y * 0.13) * size * 0.14;
  const h = size * 1.45 * flicker;
  const w = size * 0.72;

  // Outer heat glow halo
  const halo = g.createRadialGradient(0, -h * 0.25, 0, 0, -h * 0.25, size * 1.55);
  halo.addColorStop(0, `rgba(255, 110, 25, ${0.42 * alpha})`);
  halo.addColorStop(0.55, `rgba(210, 42, 10, ${0.18 * alpha})`);
  halo.addColorStop(1, 'rgba(200, 20, 0, 0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(0, -h * 0.25, size * 1.55, 0, TAU);
  g.fill();

  // Outer crimson-orange tongue
  const outer = g.createLinearGradient(0, size * 0.35, sway, -h);
  outer.addColorStop(0, `rgba(255, 85, 18, ${0.9 * alpha})`);
  outer.addColorStop(0.5, `rgba(255, 152, 32, ${0.78 * alpha})`);
  outer.addColorStop(1, 'rgba(180, 24, 6, 0)');
  g.fillStyle = outer;
  g.beginPath();
  g.moveTo(-w, size * 0.22);
  g.bezierCurveTo(-w * 1.25, -h * 0.35, -w * 0.25 + sway, -h * 0.85, sway, -h);
  g.bezierCurveTo(w * 0.45 + sway, -h * 0.75, w * 1.22, -h * 0.3, w, size * 0.22);
  g.quadraticCurveTo(0, size * 0.55, -w, size * 0.22);
  g.closePath();
  g.fill();

  // Secondary licking side flame
  g.fillStyle = `rgba(255, 175, 45, ${0.72 * alpha})`;
  g.beginPath();
  g.moveTo(-w * 0.55, size * 0.16);
  g.quadraticCurveTo(-w * 0.95 - sway, -h * 0.48, -w * 0.18 + sway * 0.5, -h * 0.82);
  g.quadraticCurveTo(w * 0.55, -h * 0.35, w * 0.45, size * 0.16);
  g.closePath();
  g.fill();

  // White-hot inner flame core
  const core = g.createRadialGradient(0, -size * 0.05, 0, 0, -size * 0.15, size * 0.65);
  core.addColorStop(0, `rgba(255, 255, 224, ${0.95 * alpha})`);
  core.addColorStop(0.45, `rgba(255, 220, 96, ${0.72 * alpha})`);
  core.addColorStop(1, 'rgba(255, 120, 20, 0)');
  g.fillStyle = core;
  g.beginPath();
  g.ellipse(sway * 0.18, -size * 0.12, w * 0.45, h * 0.46, 0, 0, TAU);
  g.fill();

  // Rising ember sparks
  for (let i = 0; i < 3; i++) {
    const p = ((time * 1.8 + i * 0.37 + x * 0.01) % 1);
    const ex = Math.sin(time * 9 + i * 2.3) * w * 0.85;
    const ey = size * 0.1 - p * h * 1.35;
    g.fillStyle = `rgba(255, 226, 128, ${(1 - p) * alpha})`;
    g.beginPath();
    g.arc(ex, ey, Math.max(0.8, size * 0.075 * (1 - p)), 0, TAU);
    g.fill();
  }
  g.restore();
}

export function drawRealisticIceCrystal(g, x, y, size, time, alpha = 1) {
  const frame = getVfxSheetFrame('crystal', time * 1.1);
  g.save();
  g.translate(x, y);
  g.globalCompositeOperation = 'lighter';
  if (frame) {
    g.globalAlpha = Math.min(1, alpha);
    const s = size * 2.0;
    g.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, -s / 2, -s / 2, s, s);
    g.restore();
    return;
  }
  // Glacial aura
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, size * 1.45);
  glow.addColorStop(0, `rgba(200, 252, 255, ${0.46 * alpha})`);
  glow.addColorStop(0.55, `rgba(56, 189, 248, ${0.22 * alpha})`);
  glow.addColorStop(1, 'rgba(14, 116, 144, 0)');
  g.fillStyle = glow;
  g.beginPath(); g.arc(0, 0, size * 1.45, 0, TAU); g.fill();

  // Central multifaceted ice spire
  const h = size * 1.25, w = size * 0.56;
  const grad = g.createLinearGradient(-w, -h, w, size * 0.5);
  grad.addColorStop(0, `rgba(240, 255, 255, ${0.95 * alpha})`);
  grad.addColorStop(0.45, `rgba(103, 232, 249, ${0.86 * alpha})`);
  grad.addColorStop(1, `rgba(29, 78, 216, ${0.72 * alpha})`);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, -h); g.lineTo(w, -h * 0.2); g.lineTo(w * 0.65, size * 0.45);
  g.lineTo(-w * 0.65, size * 0.45); g.lineTo(-w, -h * 0.2);
  g.closePath(); g.fill();

  // Specular facet edge
  g.strokeStyle = `rgba(255, 255, 255, ${0.9 * alpha})`;
  g.lineWidth = Math.max(1, size * 0.06);
  g.beginPath(); g.moveTo(0, -h); g.lineTo(0, size * 0.42); g.stroke();
  g.beginPath(); g.moveTo(-w * 0.45, -h * 0.35); g.lineTo(w * 0.45, -h * 0.12); g.stroke();

  // Orbiting frost glint
  const glint = 0.5 + 0.5 * Math.sin(time * 8 + x);
  g.fillStyle = `rgba(255, 255, 255, ${0.85 * glint * alpha})`;
  g.beginPath(); g.arc(w * 0.35, -h * 0.55, Math.max(1.2, size * 0.1), 0, TAU); g.fill();
  g.restore();
}

export function drawRealisticFlameBurst(g, x, y, r, t, alpha = 1) {
  const count = 9;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * TAU + t * 1.1;
    const dist = r * (0.28 + 0.58 * t) * (0.72 + 0.28 * Math.sin(i * 3.1));
    const fx = x + Math.cos(ang) * dist;
    const fy = y + Math.sin(ang) * dist * 0.68 - t * 18;
    const sz = Math.max(10, (1 - t * 0.45) * (18 + (i % 3) * 7));
    drawRealisticFlame(g, fx, fy, sz, t * 4 + i, alpha * (1 - t * 0.65));
  }
}

export function drawRealisticIceBurst(g, x, y, r, t, alpha = 1) {
  const count = 8;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * TAU - t * 0.7;
    const dist = r * (0.3 + 0.55 * t);
    const ix = x + Math.cos(ang) * dist;
    const iy = y + Math.sin(ang) * dist * 0.68;
    const sz = Math.max(9, (1 - t * 0.4) * (15 + (i % 3) * 6));
    drawRealisticIceCrystal(g, ix, iy, sz, t * 4 + i, alpha * (1 - t * 0.6));
  }
}

export function drawRealisticLightning(g, x, y, size, phase, alpha = 1) {
  const frame = getVfxSheetFrame('lightning', phase);
  if (!frame) return false;
  g.save();
  g.translate(x, y);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.min(1, alpha);
  const s = size * 2.2;
  g.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, -s / 2, -s * 0.58, s, s);
  g.restore();
  return true;
}

// Kiếm khí đa lớp (tự ưu tiên assets/vfx/sword_sheet.png nếu đã cài)
export function drawRealisticSwordQi(g, x, y, angle, size, phase, alpha = 1) {
  const frame = getVfxSheetFrame('blade', phase);
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.globalCompositeOperation = 'lighter';
  if (frame) {
    g.globalAlpha = Math.min(1, alpha);
    const s = size * 2.2;
    g.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, -s / 2, -s / 2, s, s);
    g.restore();
    return;
  }
  const r = size;
  const glow = g.createRadialGradient(r * 0.15, 0, r * 0.1, 0, 0, r * 1.2);
  glow.addColorStop(0, `rgba(255, 250, 210, ${0.55 * alpha})`);
  glow.addColorStop(0.5, `rgba(110, 231, 255, ${0.28 * alpha})`);
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  g.fillStyle = glow;
  g.beginPath(); g.arc(0, 0, r * 1.2, 0, TAU); g.fill();
  g.strokeStyle = `rgba(160, 244, 255, ${0.85 * alpha})`;
  g.lineWidth = Math.max(2, r * 0.14);
  g.beginPath(); g.arc(-r * 0.25, 0, r * 0.92, -0.95, 0.95); g.stroke();
  g.strokeStyle = `rgba(255, 255, 235, ${0.95 * alpha})`;
  g.lineWidth = Math.max(1.2, r * 0.06);
  g.beginPath(); g.arc(-r * 0.2, 0, r * 0.95, -0.78, 0.78); g.stroke();
  g.restore();
}

// Huyết trảm đa lớp (tự ưu tiên assets/vfx/blood_sheet.png nếu đã cài)
export function drawRealisticBloodSlash(g, x, y, angle, size, phase, alpha = 1) {
  const frame = getVfxSheetFrame('crescent', phase);
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.globalCompositeOperation = 'lighter';
  if (frame) {
    g.globalAlpha = Math.min(1, alpha);
    const s = size * 2.2;
    g.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, -s / 2, -s / 2, s, s);
    g.restore();
    return;
  }
  const r = size;
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.25);
  glow.addColorStop(0, `rgba(255, 92, 92, ${0.52 * alpha})`);
  glow.addColorStop(0.55, `rgba(185, 28, 28, ${0.26 * alpha})`);
  glow.addColorStop(1, 'rgba(127, 29, 29, 0)');
  g.fillStyle = glow;
  g.beginPath(); g.arc(0, 0, r * 1.25, 0, TAU); g.fill();
  g.strokeStyle = `rgba(255, 80, 100, ${0.9 * alpha})`;
  g.lineWidth = Math.max(2.5, r * 0.16);
  g.beginPath(); g.arc(-r * 0.3, 0, r * 0.96, -1.05, 1.05); g.stroke();
  g.strokeStyle = `rgba(255, 224, 178, ${0.9 * alpha})`;
  g.lineWidth = Math.max(1.2, r * 0.05);
  g.beginPath(); g.arc(-r * 0.25, 0, r * 0.98, -0.75, 0.75); g.stroke();
  g.restore();
}

// Phong lốc đa lớp (tự ưu tiên assets/vfx/wind_sheet.png nếu đã cài)
export function drawRealisticWindVortex(g, x, y, size, phase, alpha = 1) {
  const frame = getVfxSheetFrame('leaf', phase);
  g.save();
  g.translate(x, y);
  g.globalCompositeOperation = 'lighter';
  if (frame) {
    g.globalAlpha = Math.min(1, alpha);
    const s = size * 2.2;
    g.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, -s / 2, -s / 2, s, s);
    g.restore();
    return;
  }
  const r = size;
  const spin = phase * TAU * 1.5;
  for (let i = 0; i < 3; i++) {
    const a0 = spin + (i * TAU) / 3;
    g.strokeStyle = i === 0 ? `rgba(190, 255, 232, ${0.85 * alpha})` : `rgba(52, 211, 153, ${0.65 * alpha})`;
    g.lineWidth = Math.max(1.5, r * (0.09 - i * 0.02));
    g.beginPath();
    g.ellipse(0, 0, r * (0.55 + i * 0.2), r * (0.36 + i * 0.13), 0, a0, a0 + 2.3);
    g.stroke();
  }
  g.restore();
}


// Linh hồn / hoa sen đa lớp (ưu tiên assets/vfx/spirit_sheet.png)
export function drawRealisticSpiritBurst(g, x, y, size, phase, alpha = 1) {
  const frame = getVfxSheetFrame('wisp', phase);
  if (!frame) return false;
  g.save();
  g.translate(x, y);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.min(1, alpha);
  const s = size * 2.15;
  g.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, -s / 2, -s / 2, s, s);
  g.restore();
  return true;
}

// Mặc Ấn / Bút khí (ưu tiên assets/vfx/ink_sheet.png)
export function drawRealisticInkSeal(g, x, y, size, phase, alpha = 1) {
  const frame = getVfxSheetFrame('seal', phase);
  if (!frame) return false;
  g.save();
  g.translate(x, y);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.min(1, alpha);
  const s = size * 2.15;
  g.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, -s / 2, -s / 2, s, s);
  g.restore();
  return true;
}
