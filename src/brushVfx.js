// Mặc – Hoàng Kim – Phù Văn: Hiệu ứng hình ảnh cho hệ kỹ năng vũ khí Bút (Lưu Vân Bút · Văn Tu).
// Kết hợp 8 sprite strip 7 frame (2016x320 trong assets/vfx/brush/) + hiệu ứng thư pháp Canvas 2D.
// Tuyệt đối giữ nguyên Thiên Văn Hộ Thể (brush-study-8) theo chỉnh sửa riêng của người chơi.

const TAU = Math.PI * 2;
const FRAME_W = 288;
const FRAME_H = 320;
const FRAME_COUNT = 7;

export const BRUSH_PALETTE = Object.freeze({
  ink: '#121622',
  inkSoft: '#272f45',
  gold: '#ffd24d',
  amber: '#f59e0b',
  ivory: '#fff6d6',
  paleViolet: '#c7c9ff',
  vermilion: '#f87171'
});

export const BRUSH_VFX_ASSETS = Object.freeze([
  'ink_dragon_beam',
  'golden_seal_dome',
  'heavenly_book_dragons',
  'chain_bagua_seal',
  'coiled_ink_dragon',
  'brush_yinyang_twindragon',
  'ink_vortex_dragons',
  'bagua_pillars_tornado'
]);

const _sprites = {};
let _manifestLoaded = false;
let _goldGlow = null;
let _inkHalo = null;

function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOutCubic(t) { const x = 1 - clamp(t); return 1 - x * x * x; }
function hash(i, s = 1) {
  const n = Math.sin(i * 127.1 + s * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function isCustomBrushSkill(skill) {
  if (!skill) return false;
  // Giữ nguyên hoàn toàn Thiên Văn Hộ Thể (brush-study-8)
  if (skill.id === 'brush-study-8') return false;
  return true;
}

export function initBrushVfxSprites() {
  if (_manifestLoaded || typeof window === 'undefined' || typeof fetch !== 'function' || typeof Image === 'undefined') return;
  _manifestLoaded = true;
  fetch('assets/vfx/brush/manifest.json?v=20261229brush1')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const map = data?.sprites;
      if (!map || typeof map !== 'object') return;
      for (const key of BRUSH_VFX_ASSETS) {
        const rel = map[key];
        if (!rel) continue;
        const img = new Image();
        img.onload = () => { _sprites[key] = img; };
        img.src = `assets/vfx/brush/${rel}?v=20261229brush1`;
      }
    })
    .catch(() => {});
}

function getSprite(key) {
  const img = _sprites[key];
  return img && img.complete && img.naturalWidth >= FRAME_W * FRAME_COUNT ? img : null;
}

function makeRadialCache(stops) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const gctx = c.getContext('2d');
  if (gctx) {
    const g = gctx.createRadialGradient(32, 32, 1, 32, 32, 31);
    for (const [offset, rgba] of stops) g.addColorStop(offset, rgba);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, 64, 64);
  }
  return c;
}

function drawGoldGlow(ctx, x, y, r, alpha) {
  if (r <= 1 || alpha <= 0.01) return;
  if (!_goldGlow) {
    _goldGlow = makeRadialCache([
      [0, 'rgba(255, 246, 214, 0.94)'],
      [0.35, 'rgba(255, 210, 77, 0.56)'],
      [0.72, 'rgba(245, 158, 11, 0.18)'],
      [1, 'rgba(245, 158, 11, 0)']
    ]);
  }
  if (!_goldGlow) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.drawImage(_goldGlow, x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function drawInkHalo(ctx, x, y, rx, ry, alpha) {
  if (rx <= 1 || alpha <= 0.01) return;
  if (!_inkHalo) {
    _inkHalo = makeRadialCache([
      [0, 'rgba(18, 22, 34, 0.72)'],
      [0.55, 'rgba(39, 47, 69, 0.36)'],
      [1, 'rgba(18, 22, 34, 0)']
    ]);
  }
  if (!_inkHalo) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.drawImage(_inkHalo, x - rx, y - ry, rx * 2, ry * 2);
  ctx.restore();
}

function drawStripFrame(ctx, key, t, x, y, drawW, drawH, opts = {}) {
  const img = getSprite(key);
  if (!img) return false;
  const fMin = opts.frameMin ?? 0;
  const fMax = opts.frameMax ?? (FRAME_COUNT - 1);
  const span = Math.max(1, fMax - fMin + 1);
  const idx = clamp(Math.floor(fMin + clamp(t, 0, 0.9999) * span), 0, FRAME_COUNT - 1);
  const alpha = opts.alpha ?? 1;
  if (alpha <= 0.01) return false;

  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  if (opts.rotation) ctx.rotate(opts.rotation);
  if (opts.flipX) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    img,
    idx * FRAME_W, 0, FRAME_W, FRAME_H,
    -drawW * (opts.anchorX ?? 0.5),
    -drawH * (opts.anchorY ?? 0.52),
    drawW,
    drawH
  );
  ctx.restore();
  return true;
}

function drawTaijiBaguaRing(ctx, x, y, r, rot, alpha, showOctagon = true) {
  if (alpha <= 0.01 || r <= 4) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.62);
  ctx.globalAlpha = clamp(alpha);

  // Outer ink rim + glowing gold double circle
  ctx.strokeStyle = BRUSH_PALETTE.ink;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = BRUSH_PALETTE.gold;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.97, 0, TAU);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, TAU);
  ctx.stroke();

  if (showOctagon) {
    ctx.save();
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255, 226, 128, 0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const a = (i * TAU) / 8;
      const px = Math.cos(a) * r * 0.88;
      const py = Math.sin(a) * r * 0.88;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // 8 trigrams bars around the octagon
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + TAU / 16;
      ctx.save();
      ctx.rotate(a);
      ctx.strokeStyle = i % 2 ? BRUSH_PALETTE.gold : BRUSH_PALETTE.ivory;
      ctx.lineWidth = 2;
      for (let b = 0; b < 3; b++) {
        const yOff = -r * (0.76 + b * 0.045);
        ctx.beginPath();
        if ((i + b) % 2 === 0) {
          ctx.moveTo(-10, yOff);
          ctx.lineTo(10, yOff);
        } else {
          ctx.moveTo(-10, yOff);
          ctx.lineTo(-2, yOff);
          ctx.moveTo(2, yOff);
          ctx.lineTo(10, yOff);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawInkBrushArc(ctx, x, y, angle, r, sweepProg, alpha, width = 18) {
  if (alpha <= 0.01) return;
  const start = angle - 0.92;
  const end = start + Math.max(0.15, sweepProg * 1.92);
  ctx.save();
  ctx.translate(x, y - 10);
  ctx.lineCap = 'round';
  // Bold dark calligraphy ink sweep
  ctx.globalAlpha = clamp(alpha * 0.9);
  ctx.strokeStyle = BRUSH_PALETTE.ink;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.66, start, end);
  ctx.stroke();

  // Golden calligraphy highlight edge
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp(alpha * 0.95);
  ctx.strokeStyle = BRUSH_PALETTE.gold;
  ctx.lineWidth = Math.max(2, width * 0.22);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.69, start + 0.06, end);
  ctx.stroke();

  ctx.strokeStyle = BRUSH_PALETTE.ivory;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.63, end - 0.45, end);
  ctx.stroke();
  ctx.restore();
}

function drawFloatingTalismans(ctx, cx, cy, r, elapsed, alpha, count = 8, seed = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + elapsed * 1.15 + hash(i, seed) * 0.4;
    const dist = r * (0.34 + 0.56 * hash(i + 3, seed));
    const lift = Math.sin(elapsed * 3.4 + i) * 14 + elapsed * 24;
    const px = cx + Math.cos(a) * dist;
    const py = cy - 16 + Math.sin(a) * dist * 0.6 - (lift % 48);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.sin(elapsed * 4 + i) * 0.45);
    ctx.globalAlpha = clamp(alpha * 0.9);
    // Golden paper talisman with red-ink seal glyph
    ctx.fillStyle = '#ffe8a3';
    ctx.fillRect(-4.5, -7.5, 9, 15);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.1;
    ctx.strokeRect(-4.5, -7.5, 9, 15);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2, -4);
    ctx.lineTo(2, -4);
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 5);
    ctx.moveTo(-2.2, 2);
    ctx.lineTo(2.2, 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawInkDroplets(ctx, cx, cy, r, elapsed, alpha, count = 10, seed = 7) {
  if (alpha <= 0.01) return;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const a = hash(i, seed) * TAU;
    const dist = r * (0.18 + 0.78 * easeOutCubic(clamp(elapsed * 1.4))) * hash(i + 11, seed);
    const px = cx + Math.cos(a) * dist;
    const py = cy - 10 + Math.sin(a) * dist * 0.62 - elapsed * (18 + hash(i + 5, seed) * 26);
    const sz = (2.5 + hash(i + 19, seed) * 3.5) * (1 - clamp(elapsed * 0.4));
    ctx.globalAlpha = clamp(alpha * 0.85);
    ctx.fillStyle = i % 3 === 0 ? BRUSH_PALETTE.gold : BRUSH_PALETTE.ink;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1, sz), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawGoldStarburst(ctx, x, y, size, rot, alpha) {
  if (alpha <= 0.01 || size <= 2) return;
  drawGoldGlow(ctx, x, y, size * 0.95, alpha * 0.75);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = BRUSH_PALETTE.ivory;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    const len = i % 2 === 0 ? size : size * 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(len * 0.14, 0);
    ctx.lineTo(0, len);
    ctx.lineTo(-len * 0.14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function createBrushSkillVfx(world, skill, opts = {}) {
  initBrushVfxSprites();
  const sid = skill?.id || 'br1';
  const sx = opts.sx ?? world?.player?.x ?? 0;
  const sy = opts.sy ?? world?.player?.y ?? 0;
  const x = opts.x ?? sx;
  const y = opts.y ?? sy;
  const angle = Number.isFinite(opts.angle) ? opts.angle : (world?.player?.aimAngle || 0);
  const radius = Math.max(60, Number(opts.radius ?? skill?.radius ?? 140));
  const width = Math.max(36, Number(opts.width ?? skill?.width ?? 48));
  const points = Array.isArray(opts.points) ? opts.points.map((pt) => ({ x: pt.x, y: pt.y })) : [];

  const durations = {
    br1: 0.72,
    br2: 1.05,
    br3: 0.95,
    br4: 1.35,
    'brush-asc-1': 1.55,
    'brush-asc-2': 1.45,
    'brush-legend-1': 1.75,
    'brush-legend-2': 2.25,
    'brush-legend-3': 2.35,
    'brush-legend-4': 2.95,
    'brush-study-1': 1.25
  };
  const maxLife = durations[sid] || 1.25;
  return {
    type: 'brushSkillVfx',
    skillId: sid,
    sx,
    sy,
    x,
    y,
    angle,
    radius,
    width,
    points,
    seed: Math.floor(((world?.time || 0) * 911 + sx + sy) % 10000),
    life: maxLife,
    maxLife
  };
}

export function drawBrushProjectileOverride(ctx, pr) {
  initBrushVfxSprites();
  const isSkill = Boolean(pr.isSkill);
  const ang = pr.angle || 0;
  const age = pr.age || 0;

  // Tail ink-gold brush streak
  ctx.save();
  ctx.translate(pr.x, pr.y);
  ctx.rotate(ang);
  const tailLen = isSkill ? 56 : 36;
  ctx.fillStyle = BRUSH_PALETTE.ink;
  ctx.globalAlpha = 0.86;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-tailLen, -5.5);
  ctx.lineTo(-tailLen * 0.68, 0);
  ctx.lineTo(-tailLen, 5.5);
  ctx.closePath();
  ctx.fill();

  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = BRUSH_PALETTE.gold;
  ctx.lineWidth = isSkill ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.moveTo(-tailLen * 0.85, 0);
  ctx.lineTo(12, 0);
  ctx.stroke();
  ctx.restore();

  // Sprite ink dragon head when available
  const drawn = drawStripFrame(
    ctx,
    'ink_dragon_beam',
    (age * 4) % 0.55,
    pr.x,
    pr.y,
    isSkill ? 116 : 82,
    isSkill ? 96 : 68,
    {
      rotation: ang,
      anchorX: 0.62,
      anchorY: 0.52,
      frameMin: 1,
      frameMax: 3,
      alpha: 0.96
    }
  );
  if (!drawn) {
    drawGoldGlow(ctx, pr.x, pr.y, isSkill ? 20 : 13, 0.82);
  }
}

export function emitBrushProjectileImpact(world, x, y, angle, pr) {
  if (!world?.effects) return;
  const isSkill = Boolean(pr?.isSkill);
  world.effects.push({
    type: 'brushImpactVfx',
    x,
    y,
    angle: Number.isFinite(angle) ? angle : 0,
    isSkill,
    life: isSkill ? 0.58 : 0.34,
    maxLife: isSkill ? 0.58 : 0.34
  });
  if (isSkill) world.shake = Math.max(world.shake || 0, 2.5);
}

export function drawBrushSkillVfx(ctx, fx, layer = 'front', player = null) {
  if (!fx) return;
  initBrushVfxSprites();
  const p = clamp(1 - fx.life / Math.max(0.001, fx.maxLife));
  const elapsed = Math.max(0, fx.maxLife - fx.life);
  const fade = p < 0.08 ? p / 0.08 : p > 0.78 ? (1 - p) / 0.22 : 1;

  if (fx.type === 'brushImpactVfx') {
    if (layer !== 'front') return;
    const sz = fx.isSkill ? 150 : 96;
    const drawn = drawStripFrame(ctx, 'ink_dragon_beam', clamp(0.5 + p * 0.5), fx.x, fx.y, sz, sz * 1.1, {
      frameMin: 4,
      frameMax: 6,
      alpha: fade * 0.95
    });
    if (!drawn) drawGoldStarburst(ctx, fx.x, fx.y, fx.isSkill ? 28 : 18, fx.angle, fade);
    drawInkDroplets(ctx, fx.x, fx.y, fx.isSkill ? 55 : 32, elapsed, fade, fx.isSkill ? 8 : 4, 13);
    return;
  }

  const sid = fx.skillId;
  const cx = sid === 'brush-legend-3' && player ? player.x : fx.x;
  const cy = sid === 'brush-legend-3' && player ? player.y : fx.y;
  const sx = fx.sx;
  const sy = fx.sy;
  const r = fx.radius;

  // ===== GROUND LAYER =====
  if (layer === 'ground') {
    if (sid === 'br2' || sid === 'br4' || sid === 'brush-asc-1' || sid === 'brush-legend-2' || sid === 'brush-legend-3' || sid === 'brush-legend-4') {
      const groundScale = sid === 'brush-legend-3' ? 0.65 : 0.92;
      drawInkHalo(ctx, cx, cy + 4, r * groundScale, r * groundScale * 0.6, fade * 0.52);
      drawTaijiBaguaRing(
        ctx,
        cx,
        cy + 4,
        r * groundScale * (0.45 + 0.55 * easeOutCubic(Math.min(1, p * 3))),
        elapsed * (sid === 'brush-legend-4' ? 0.75 : 1.05),
        fade * 0.85,
        true
      );
    } else if (sid === 'brush-legend-1' || sid === 'brush-study-1') {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(fx.angle);
      ctx.globalAlpha = fade * 0.48;
      ctx.fillStyle = BRUSH_PALETTE.ink;
      const w = sid === 'brush-legend-1' ? fx.width : 38;
      ctx.fillRect(0, -w * 0.55, r * Math.min(1, p * 3.5), w * 1.1);
      ctx.strokeStyle = BRUSH_PALETTE.gold;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(0, -w * 0.55, r * Math.min(1, p * 3.5), w * 1.1);
      ctx.restore();
    } else if (sid === 'br3') {
      drawInkHalo(ctx, sx + Math.cos(fx.angle) * r * 0.45, sy + Math.sin(fx.angle) * r * 0.45, r * 0.58, r * 0.42, fade * 0.45);
    }
    return;
  }

  // ===== FRONT LAYER =====
  if (sid === 'br1') {
    const dir = Math.cos(fx.angle) < 0;
    drawInkBrushArc(ctx, sx, sy, fx.angle, 56, clamp(p * 2.2), fade * 0.9, 12);
    const drawn = drawStripFrame(ctx, 'coiled_ink_dragon', p, sx + Math.cos(fx.angle) * 28, sy - 14 + Math.sin(fx.angle) * 18, 128, 142, {
      flipX: dir,
      alpha: fade * 0.88
    });
    if (!drawn) drawGoldGlow(ctx, sx + Math.cos(fx.angle) * 24, sy - 14, 34, fade);
  } else if (sid === 'br2') {
    const sz = Math.max(190, r * 1.85);
    const drawn = drawStripFrame(ctx, 'golden_seal_dome', p, cx, cy - 16, sz, sz * 1.08, { alpha: fade });
    if (!drawn) drawGoldGlow(ctx, cx, cy - 16, r * 0.72, fade);
    drawFloatingTalismans(ctx, cx, cy, r * 0.72, elapsed, fade * 0.85, 6, fx.seed);
    drawInkDroplets(ctx, cx, cy, r * 0.78, elapsed, fade * 0.75, 8, fx.seed + 3);
  } else if (sid === 'br3') {
    const tx = sx + Math.cos(fx.angle) * (r * 0.52);
    const ty = sy - 16 + Math.sin(fx.angle) * (r * 0.52);
    drawInkBrushArc(ctx, sx, sy, fx.angle, r * 0.95, clamp(p * 2.1), fade * 0.95, 19);
    const drawn = drawStripFrame(ctx, 'ink_vortex_dragons', p, tx, ty, r * 1.48, r * 1.62, {
      flipX: Math.cos(fx.angle) < 0,
      alpha: fade * 0.95
    });
    if (!drawn) drawGoldGlow(ctx, tx, ty, r * 0.58, fade);
    drawInkDroplets(ctx, tx, ty, r * 0.75, elapsed, fade * 0.8, 9, fx.seed + 5);
  } else if (sid === 'br4') {
    const sz = Math.max(245, r * 1.72);
    const mainDrawn = drawStripFrame(ctx, 'ink_vortex_dragons', p, cx, cy - 20, sz, sz * 1.1, { alpha: fade });
    const orbAngle = elapsed * 2.6;
    drawStripFrame(ctx, 'coiled_ink_dragon', (p * 1.2) % 1, cx + Math.cos(orbAngle) * r * 0.52, cy - 28 + Math.sin(orbAngle) * r * 0.28, sz * 0.52, sz * 0.58, {
      flipX: Math.sin(orbAngle) > 0,
      alpha: fade * 0.78
    });
    if (!mainDrawn) drawGoldGlow(ctx, cx, cy - 18, r * 0.8, fade);
    drawFloatingTalismans(ctx, cx, cy, r * 0.85, elapsed, fade, 11, fx.seed + 9);
    drawInkDroplets(ctx, cx, cy, r * 0.88, elapsed, fade * 0.82, 12, fx.seed + 12);
  } else if (sid === 'brush-asc-1') {
    const sz = Math.max(240, r * 1.85);
    const drawn = drawStripFrame(ctx, 'chain_bagua_seal', p, cx, cy - 14, sz, sz * 1.12, { alpha: fade });
    if (!drawn) drawGoldGlow(ctx, cx, cy - 12, r * 0.78, fade);
    drawFloatingTalismans(ctx, cx, cy, r * 0.82, elapsed, fade * 0.75, 8, fx.seed + 2);
    drawInkDroplets(ctx, cx, cy, r * 0.82, elapsed, fade * 0.85, 10, fx.seed + 4);
  } else if (sid === 'brush-asc-2') {
    const dirLeft = Math.cos(fx.angle) < 0;
    const targets = fx.points.length ? fx.points : [{ x: sx + Math.cos(fx.angle) * (r * 0.65), y: sy - 10 + Math.sin(fx.angle) * (r * 0.65) }];
    const bookX = sx + Math.cos(fx.angle) * 28;
    const bookY = sy - 24 + Math.sin(fx.angle) * 16;
    drawStripFrame(ctx, 'heavenly_book_dragons', p, bookX, bookY, 240, 268, { flipX: dirLeft, alpha: fade * 0.96 });

    // Chain calligraphic ink-gold dragon ribbons across up to 6 targets
    const chainProg = easeOutCubic(clamp(p * 1.85));
    ctx.save();
    for (let i = 0; i < targets.length; i++) {
      const a = i === 0 ? { x: bookX, y: bookY } : targets[i - 1];
      const b = targets[i];
      const segP = clamp(chainProg * targets.length - i);
      if (segP <= 0) continue;
      const ex = lerp(a.x, b.x, segP);
      const ey = lerp(a.y, b.y, segP);
      const mx = (a.x + ex) * 0.5;
      const my = (a.y + ey) * 0.5 - 24;

      ctx.globalAlpha = fade * 0.85;
      ctx.strokeStyle = BRUSH_PALETTE.ink;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = BRUSH_PALETTE.gold;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';

      if (segP > 0.75) {
        drawGoldStarburst(ctx, b.x, b.y, 26 * fade, elapsed * 3 + i, fade * 0.92);
        drawFloatingTalismans(ctx, b.x, b.y, 28, elapsed + i * 0.2, fade * 0.85, 2, fx.seed + i);
      }
    }
    ctx.restore();
  } else if (sid === 'brush-legend-1') {
    // Line pierce 310x80: roaring dragon vanguard + surging ink dragon beam
    const rush = easeOutCubic(clamp(p * 1.8));
    const headX = sx + Math.cos(fx.angle) * (r * rush);
    const headY = sy - 14 + Math.sin(fx.angle) * (r * rush);
    const midX = sx + Math.cos(fx.angle) * (r * 0.52);
    const midY = sy - 14 + Math.sin(fx.angle) * (r * 0.52);

    // Sweeping calligraphic corridor flash
    ctx.save();
    ctx.translate(sx, sy - 14);
    ctx.rotate(fx.angle);
    ctx.fillStyle = BRUSH_PALETTE.ink;
    ctx.globalAlpha = fade * 0.72;
    ctx.fillRect(0, -14, r * rush, 28);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = BRUSH_PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * rush, 0);
    ctx.stroke();
    ctx.restore();

    drawStripFrame(ctx, 'ink_dragon_beam', clamp(p * 1.15), midX, midY, Math.max(260, r * 1.05), 220, {
      rotation: fx.angle,
      alpha: fade
    });
    drawStripFrame(ctx, 'coiled_ink_dragon', clamp((p - 0.15) * 1.25), headX, headY - 8, 220, 240, {
      flipX: Math.cos(fx.angle) < 0,
      alpha: fade * 0.94
    });
    drawFloatingTalismans(ctx, midX, midY, r * 0.45, elapsed, fade, 10, fx.seed + 11);
  } else if (sid === 'brush-legend-2') {
    // 2 beats: 0s & 0.70s
    const sz = Math.max(280, r * 1.62);
    const beat2 = elapsed >= 0.70;
    const tNorm = beat2 ? clamp((elapsed - 0.70) / Math.max(0.4, fx.maxLife - 0.70)) : clamp(elapsed / 0.70);
    const frameT = beat2 ? 0.52 + tNorm * 0.48 : tNorm * 0.56;
    const drawn = drawStripFrame(ctx, 'bagua_pillars_tornado', frameT, cx, cy - 24, sz, sz * 1.12, { alpha: fade });
    if (!drawn) drawGoldGlow(ctx, cx, cy - 22, r * 0.86, fade);
    if (beat2 && elapsed < 1.18) {
      const b2p = (elapsed - 0.70) / 0.48;
      drawTaijiBaguaRing(ctx, cx, cy + 2, r * lerp(0.25, 1.0, easeOutCubic(b2p)), elapsed * 2.2, (1 - b2p) * fade, false);
      drawGoldStarburst(ctx, cx, cy - 30, lerp(18, 66, b2p), elapsed * 2, (1 - b2p) * fade);
    }
    drawFloatingTalismans(ctx, cx, cy, r * 0.88, elapsed, fade, 12, fx.seed + 21);
  } else if (sid === 'brush-legend-3') {
    // Guard barrier (2.3s): sustained Golden Scripture Dome + orbiting talismans around moving player + opening dual dragon pulse
    const loopT = elapsed < 0.35
      ? (elapsed / 0.35) * 0.32
      : elapsed < fx.maxLife - 0.55
        ? 0.32 + Math.sin((elapsed - 0.35) * 4.5) * 0.14 + 0.14
        : 0.62 + clamp((elapsed - (fx.maxLife - 0.55)) / 0.55) * 0.38;
    const domeSz = 164;
    const drawn = drawStripFrame(ctx, 'golden_seal_dome', loopT, cx, cy - 16, domeSz, domeSz * 1.08, { alpha: fade * 0.92 });
    if (!drawn) drawGoldGlow(ctx, cx, cy - 16, 62, fade * 0.8);
    if (elapsed < 1.15) {
      drawStripFrame(ctx, 'ink_vortex_dragons', elapsed / 1.15, cx, cy - 18, Math.max(230, r * 1.3), Math.max(250, r * 1.42), {
        alpha: fade * (1 - elapsed / 1.15) * 0.85
      });
    }
    drawFloatingTalismans(ctx, cx, cy, 82, elapsed * 1.4, fade, 8, fx.seed + 33);
  } else if (sid === 'brush-legend-4') {
    // Nhất Bút Định Càn Khôn (Vô Thượng, r=290, 3 beats: 0s / 0.85s / 1.55s)
    const sz = Math.max(320, r * 1.55);
    // Beat 1 (0s .. 0.85s): Giant Brush plunges into Yin-Yang Ink Vortex + Twin Dragons
    const p1 = clamp(elapsed / 0.95);
    if (elapsed < 1.15) {
      const drawn1 = drawStripFrame(ctx, 'brush_yinyang_twindragon', p1 * 0.72, cx, cy - 26, sz, sz * 1.12, {
        alpha: fade * (elapsed > 0.85 ? 1 - (elapsed - 0.85) / 0.30 : 1)
      });
      if (!drawn1) drawGoldGlow(ctx, cx, cy - 26, r * 0.85, fade);
    }
    // Beat 2 (0.85s .. 1.65s): 8-Chain + Bagua Pillars slam down onto the vortex
    if (elapsed >= 0.82 && elapsed < 1.75) {
      const b2 = clamp((elapsed - 0.82) / 0.88);
      drawStripFrame(ctx, 'chain_bagua_seal', 0.25 + b2 * 0.65, cx, cy - 18, sz * 0.98, sz * 1.08, {
        alpha: fade * (elapsed > 1.50 ? 1 - (elapsed - 1.50) / 0.25 : 1) * 0.92
      });
      drawStripFrame(ctx, 'bagua_pillars_tornado', 0.28 + b2 * 0.55, cx, cy - 28, sz * 1.05, sz * 1.15, {
        alpha: fade * (elapsed > 1.50 ? 1 - (elapsed - 1.50) / 0.25 : 1) * 0.88
      });
    }
    // Beat 3 (1.55s .. end): Ultimate Brush + Yin-Yang Twin-Dragon golden explosion sweeping to r=290
    if (elapsed >= 1.52) {
      const b3 = clamp((elapsed - 1.52) / Math.max(0.45, fx.maxLife - 1.52));
      drawStripFrame(ctx, 'brush_yinyang_twindragon', 0.52 + b3 * 0.48, cx, cy - 28, sz * 1.16, sz * 1.24, {
        alpha: fade * 0.98
      });
      if (b3 < 0.55) {
        const ringP = b3 / 0.55;
        drawTaijiBaguaRing(ctx, cx, cy + 2, r * lerp(0.28, 1.04, easeOutCubic(ringP)), elapsed * 2.5, (1 - ringP) * fade, false);
        drawGoldStarburst(ctx, cx, cy - 32, lerp(28, 86, easeOutCubic(ringP)), elapsed * 2.4, (1 - ringP) * fade);
      }
    }
    drawFloatingTalismans(ctx, cx, cy, r * 0.92, elapsed * 1.2, fade, 14, fx.seed + 41);
    drawInkDroplets(ctx, cx, cy, r * 0.95, elapsed, fade * 0.85, 16, fx.seed + 42);
  } else if (sid === 'brush-study-1') {
    // Mặc Long Khai Quyển (line 189x44)
    const rush = easeOutCubic(clamp(p * 1.8));
    const headX = sx + Math.cos(fx.angle) * (r * rush);
    const headY = sy - 14 + Math.sin(fx.angle) * (r * rush);
    const midX = sx + Math.cos(fx.angle) * (r * 0.48);
    const midY = sy - 14 + Math.sin(fx.angle) * (r * 0.48);
    drawInkBrushArc(ctx, sx, sy, fx.angle, 72, clamp(p * 2.2), fade, 15);
    const drawn = drawStripFrame(ctx, 'ink_dragon_beam', p, midX, midY, Math.max(210, r * 1.12), 175, {
      rotation: fx.angle,
      alpha: fade
    });
    drawStripFrame(ctx, 'coiled_ink_dragon', p, headX, headY - 6, 175, 195, {
      flipX: Math.cos(fx.angle) < 0,
      alpha: fade * 0.9
    });
    if (!drawn) drawGoldGlow(ctx, midX, midY, 54, fade);
    drawInkDroplets(ctx, midX, midY, r * 0.55, elapsed, fade * 0.8, 10, fx.seed + 51);
  }
}
