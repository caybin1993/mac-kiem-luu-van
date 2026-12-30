// Mộc – Ngọc – Độc: Toàn bộ VFX hệ kỹ năng vũ khí Cung (Thanh Kinh Cung · Xạ Tu)
// Kết hợp sprite Gemini (tách nền phát quang trong assets/vfx/bow/) + Canvas 2D additive glow ('lighter'),
// tuyệt đối không viền đen dày, tối ưu mobile bằng offscreen cache & giới hạn hạt.

import { gameAssets } from './assets.js';
import { getWeaponLevelSprite } from './weaponLevels.js';
import { getAppearanceImage, drawWeaponRarityAura } from './weaponAppearance.js';

const TAU = Math.PI * 2;
const MAX_RAIN_ARROWS = 28;
const MAX_PARTICLES = 26;

// Bù góc xoay mặc định cho ảnh cung có mũi tên hướng chéo lên-phải (-45° -> +Math.PI/4 để về 0°).
// Các cấp tiến hóa Lv.5–10 đã vẽ mũi tên nằm ngang sang phải (0 rad).
export const BOW_SPRITE_ANGLE_OFFSET = Math.PI / 4;

// Thông số đánh thường của Cung (neo cố định ngang ngực/vai, kéo dây & giật lùi nhẹ)
export const BOW_BASIC_ANCHOR_DIST = 19;
export const BOW_BASIC_HEIGHT_OFFSET = -17;
export const BOW_BASIC_DRAW_SEC = 0.075;
export const BOW_BASIC_RECOIL_SEC = 0.09;
export const BOW_BASIC_HOLD_SEC = 0.25;
export const BOW_BASIC_RECOIL_PX = 4;
export const BOW_BASIC_ARROW_SPEED = 760;

export const BOW_PALETTE = Object.freeze({
  white: '#ffffff',
  jadeWhite: '#ecfdf5',
  mint: '#6ee7b7',
  brightGreen: '#34d399',
  emerald: '#22c55e',
  deepEmerald: '#10b981',
  venom: '#059669',
  lime: '#a3e635'
});

export const BOW_VFX_ASSET_SPEC = Object.freeze([
  { key: 'bow_crescent', file: 'bow_crescent.png', size: '192x192', grid: '1x1', desc: 'Cung khí bán nguyệt lõi trắng viền xanh ngọc' },
  { key: 'bow_arrows', file: 'bow_arrows.png', size: '512x128', grid: '4x1 (128x128/cell)', desc: '4 mẫu mũi tên linh mộc: đơn, độc, tinh tiễn, đại tiễn' },
  { key: 'bow_dragon', file: 'bow_dragon.png', size: '384x192', grid: '1x1', desc: 'Thanh Long năng lượng bán trong suốt (Chiêu 7)' },
  { key: 'bow_formation', file: 'bow_formation.png', size: '256x256', grid: '1x1', desc: 'Pháp trận Mộc Thần bát giác nét mảnh' }
]);

const _sprites = {};
let _manifestLoaded = false;
let _emeraldGlow = null;
let _whiteGlow = null;
let _venomMist = null;
let _diamondCache = null;

function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOutCubic(t) { const x = 1 - clamp(t); return 1 - x * x * x; }
function easeInQuad(t) { const x = clamp(t); return x * x; }
function hash(i, s = 1) {
  const n = Math.sin(i * 127.1 + s * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function initBowVfxSprites() {
  if (_manifestLoaded || typeof window === 'undefined' || typeof fetch !== 'function' || typeof Image === 'undefined') return;
  _manifestLoaded = true;
  fetch('assets/vfx/bow/manifest.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const map = data?.sprites;
      if (!map || typeof map !== 'object') return;
      for (const spec of BOW_VFX_ASSET_SPEC) {
        const rel = map[spec.key];
        if (!rel) continue;
        const img = new Image();
        img.onload = () => { _sprites[spec.key] = img; };
        img.src = `assets/vfx/bow/${rel}`;
      }
    })
    .catch(() => {});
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

function drawEmeraldGlow(ctx, x, y, r, alpha) {
  if (r <= 1 || alpha <= 0.01) return;
  if (!_emeraldGlow) {
    _emeraldGlow = makeRadialCache([
      [0, 'rgba(236, 253, 245, 0.92)'],
      [0.34, 'rgba(110, 231, 183, 0.56)'],
      [0.7, 'rgba(16, 185, 129, 0.18)'],
      [1, 'rgba(16, 185, 129, 0)']
    ]);
  }
  if (!_emeraldGlow) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.drawImage(_emeraldGlow, x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function drawWhiteGlow(ctx, x, y, r, alpha) {
  if (r <= 1 || alpha <= 0.01) return;
  if (!_whiteGlow) {
    _whiteGlow = makeRadialCache([
      [0, 'rgba(255, 255, 255, 0.98)'],
      [0.35, 'rgba(236, 253, 245, 0.55)'],
      [0.75, 'rgba(52, 211, 153, 0.14)'],
      [1, 'rgba(52, 211, 153, 0)']
    ]);
  }
  if (!_whiteGlow) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.drawImage(_whiteGlow, x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function drawVenomMist(ctx, x, y, rx, ry, alpha) {
  if (rx <= 1 || alpha <= 0.01) return;
  if (!_venomMist) {
    _venomMist = makeRadialCache([
      [0, 'rgba(163, 230, 53, 0.42)'],
      [0.45, 'rgba(16, 185, 129, 0.28)'],
      [0.82, 'rgba(5, 150, 105, 0.08)'],
      [1, 'rgba(5, 150, 105, 0)']
    ]);
  }
  if (!_venomMist) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.drawImage(_venomMist, x - rx, y - ry, rx * 2, ry * 2);
  ctx.restore();
}

function drawDiamond(ctx, x, y, size, rot, color, alpha) {
  if (size <= 0.5 || alpha <= 0.01) return;
  if (!_diamondCache && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 24;
    c.height = 24;
    const g = c.getContext('2d');
    if (g) {
      g.translate(12, 12);
      const gr = g.createRadialGradient(0, 0, 1, 0, 0, 11);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.45, 'rgba(110,231,183,0.75)');
      gr.addColorStop(1, 'rgba(16,185,129,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(0, -11);
      g.lineTo(5, 0);
      g.lineTo(0, 11);
      g.lineTo(-5, 0);
      g.closePath();
      g.fill();
    }
    _diamondCache = c;
  }
  if (_diamondCache && (color === BOW_PALETTE.white || color === BOW_PALETTE.mint || color === BOW_PALETTE.jadeWhite)) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.drawImage(_diamondCache, -size, -size, size * 2, size * 2);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.45, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.45, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSprite(ctx, key, x, y, angle, w, h, alpha, cell = 0, cells = 1) {
  const img = _sprites[key];
  if (!img || !img.complete || img.naturalWidth <= 0 || alpha <= 0.01) return false;
  const cw = img.naturalWidth / Math.max(1, cells);
  const ch = img.naturalHeight;
  const ci = ((cell % cells) + cells) % cells;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(img, ci * cw, 0, cw, ch, -w * 0.5, -h * 0.5, w, h);
  ctx.restore();
  return true;
}

function drawStarburst(ctx, x, y, radius, alpha, rot = 0, accent = BOW_PALETTE.mint) {
  if (radius <= 1 || alpha <= 0.01) return;
  drawWhiteGlow(ctx, x, y, radius * 0.9, alpha * 0.75);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.rotate(rot);
  for (let pass = 0; pass < 2; pass++) {
    const s = pass === 0 ? radius : radius * 0.62;
    const t = pass === 0 ? radius * 0.12 : radius * 0.07;
    ctx.fillStyle = pass === 0 ? accent : BOW_PALETTE.white;
    for (let k = 0; k < 4; k++) {
      ctx.save();
      ctx.rotate(k * Math.PI * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(t, -t);
      ctx.lineTo(0, 0);
      ctx.lineTo(-t, -t);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawRippleRing(ctx, x, y, rx, ry, color, lineW, alpha) {
  if (rx <= 1 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp(alpha);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineW;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawDomeShockwave(ctx, x, y, r, prog, alpha) {
  const p = clamp(prog);
  if (p <= 0 || p >= 1 || alpha <= 0.01) return;
  const curR = r * (0.22 + easeOutCubic(p) * 0.88);
  const fade = (1 - p) * alpha;
  drawEmeraldGlow(ctx, x, y - 10, curR * 0.85, fade * 0.42);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp(fade * 0.52);
  const grad = ctx.createRadialGradient(x, y - curR * 0.25, curR * 0.25, x, y, curR);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.68, 'rgba(110, 231, 183, 0.34)');
  grad.addColorStop(0.92, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y, curR, curR * 0.68, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = BOW_PALETTE.white;
  ctx.lineWidth = lerp(3.4, 0.8, p);
  ctx.beginPath();
  ctx.ellipse(x, y, curR, curR * 0.66, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawEnergyArrow(ctx, x, y, angle, length, thickness, alpha, cell = 0, glowColor = BOW_PALETTE.mint) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Soft outer trail gradient
  const grad = ctx.createLinearGradient(-length, 0, 6, 0);
  grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
  grad.addColorStop(0.55, 'rgba(110, 231, 183, 0.72)');
  grad.addColorStop(1, '#ffffff');
  ctx.strokeStyle = grad;
  ctx.lineWidth = thickness * 1.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-length, 0);
  ctx.lineTo(4, 0);
  ctx.stroke();

  // Pure white inner laser core
  ctx.strokeStyle = BOW_PALETTE.white;
  ctx.lineWidth = Math.max(1.2, thickness * 0.78);
  ctx.beginPath();
  ctx.moveTo(-length * 0.78, 0);
  ctx.lineTo(8, 0);
  ctx.stroke();

  // Sleek spear-tip arrowhead (no dark outline)
  ctx.fillStyle = BOW_PALETTE.white;
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(-4, -thickness * 1.45);
  ctx.lineTo(-1, 0);
  ctx.lineTo(-4, thickness * 1.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawSprite(ctx, 'bow_arrows', x - Math.cos(angle) * (length * 0.25), y - Math.sin(angle) * (length * 0.25), angle, length * 0.95, Math.max(22, thickness * 8), alpha * 0.78, cell, 4);
  drawEmeraldGlow(ctx, x + Math.cos(angle) * 6, y + Math.sin(angle) * 6, thickness * 4.5, alpha * 0.35);
}

function drawCrescentArc(ctx, x, y, angle, radius, thickness, alpha, spriteAlpha = 0.85) {
  if (radius <= 2 || alpha <= 0.01) return;
  drawSprite(ctx, 'bow_crescent', x, y, angle, radius * 1.95, radius * 1.95, alpha * spriteAlpha);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  ctx.globalAlpha = clamp(alpha * 0.65);
  ctx.strokeStyle = BOW_PALETTE.mint;
  ctx.lineWidth = thickness * 2.2;
  ctx.beginPath();
  ctx.arc(-radius * 0.22, 0, radius, -1.05, 1.05);
  ctx.stroke();

  ctx.globalAlpha = clamp(alpha * 0.95);
  ctx.strokeStyle = BOW_PALETTE.white;
  ctx.lineWidth = Math.max(1.4, thickness * 0.75);
  ctx.beginPath();
  ctx.arc(-radius * 0.2, 0, radius, -0.92, 0.92);
  ctx.stroke();
  ctx.restore();
}

function drawWoodArray(ctx, x, y, radius, rot, alpha) {
  if (radius <= 4 || alpha <= 0.01) return;
  drawSprite(ctx, 'bow_formation', x, y, rot, radius * 2.1, radius * 1.38, alpha * 0.72);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x, y);
  ctx.scale(1, 0.65);
  ctx.globalAlpha = clamp(alpha * 0.68);
  ctx.strokeStyle = BOW_PALETTE.mint;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.94, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = clamp(alpha * 0.45);
  ctx.strokeStyle = BOW_PALETTE.jadeWhite;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const a = rot + (i / 8) * TAU;
    const px = Math.cos(a) * radius * 0.88;
    const py = Math.sin(a) * radius * 0.88;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function makeFallingArrows(count, cx, cy, r, seed, startDelay = 0.06, span = 0.55) {
  const n = Math.min(MAX_RAIN_ARROWS, Math.max(1, count));
  const out = [];
  for (let i = 0; i < n; i++) {
    const ang = hash(i, seed) * TAU;
    const dist = Math.sqrt(hash(i + 17, seed)) * r * 0.92;
    out.push({
      tx: cx + Math.cos(ang) * dist,
      ty: cy + Math.sin(ang) * dist * 0.66,
      delay: startDelay + hash(i + 31, seed) * span,
      len: 36 + hash(i + 47, seed) * 24,
      cell: i % 4 === 0 ? 2 : i % 2 === 0 ? 1 : 0,
      tilt: -Math.PI * 0.36 + (hash(i + 59, seed) - 0.5) * 0.14
    });
  }
  return out;
}

function makeFloatParticles(count, cx, cy, r, seed, kind = 'leaf') {
  const n = Math.min(MAX_PARTICLES, Math.max(1, count));
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed + 3) * TAU;
    const dist = (0.1 + hash(i + 11, seed) * 0.9) * r;
    out.push({
      sx: cx + Math.cos(a) * dist * 0.72,
      sy: cy + Math.sin(a) * dist * 0.45,
      vx: Math.cos(a) * (18 + hash(i + 23, seed) * 42) + 12,
      vy: -28 - hash(i + 29, seed) * 58,
      size: 2.8 + hash(i + 41, seed) * 3.8,
      rot: hash(i + 53, seed) * TAU,
      spin: (hash(i + 61, seed) - 0.5) * 5.2,
      kind: i % 3 === 0 ? 'diamond' : kind,
      color: i % 4 === 0 ? BOW_PALETTE.white : i % 3 === 0 ? BOW_PALETTE.lime : BOW_PALETTE.mint
    });
  }
  return out;
}

function drawFloatParticles(ctx, list, elapsed, alpha) {
  if (!list?.length || alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < list.length; i++) {
    const pt = list[i];
    const x = pt.sx + pt.vx * elapsed;
    const y = pt.sy + pt.vy * elapsed + 22 * elapsed * elapsed;
    if (pt.kind === 'diamond') {
      drawDiamond(ctx, x, y, pt.size, pt.rot + pt.spin * elapsed, pt.color, alpha * 0.85);
    } else {
      ctx.save();
      ctx.globalAlpha = clamp(alpha * 0.78);
      ctx.translate(x, y);
      ctx.rotate(pt.rot + pt.spin * elapsed);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size * 1.1, pt.size * 0.48, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function resolveBranch(world, skill) {
  return skill?.manualBranch
    || world?.profile?.inheritance?.learned?.[skill?.id]?.branch
    || null;
}

function isLowFx(world) {
  return Boolean(world?.profile?.lowFx || world?.lowFx);
}

function lerpAngle(a, b, t) {
  let d = ((b - a + Math.PI) % TAU) - Math.PI;
  if (d < -Math.PI) d += TAU;
  return a + d * clamp(t);
}

function resolveEquippedBowVisual(level = 1, look = null) {
  const appImg = getAppearanceImage(look);
  if (appImg && (appImg.complete === undefined || appImg.naturalWidth > 0)) {
    return { img: appImg, offset: (look?.level || level) >= 5 ? 0 : BOW_SPRITE_ANGLE_OFFSET };
  }
  const lv = look?.level || level || 1;
  const lvSprite = getWeaponLevelSprite('bow', lv);
  if (lvSprite && (lvSprite.complete === undefined || lvSprite.naturalWidth > 0)) {
    return { img: lvSprite, offset: lv >= 5 ? 0 : BOW_SPRITE_ANGLE_OFFSET };
  }
  const uiBow = gameAssets?.weaponSprites?.bow || null;
  return { img: uiBow, offset: BOW_SPRITE_ANGLE_OFFSET };
}

export function getBowFlightMuzzle(flight, fallback = null) {
  if (!flight || flight.mode !== 'bowAscend') return fallback;
  const baseX = flight.muzzleX ?? flight.pos?.x ?? flight.origin?.x;
  const baseY = flight.muzzleY ?? flight.pos?.y ?? flight.origin?.y;
  if (!Number.isFinite(baseX) || !Number.isFinite(baseY)) return fallback;
  return { x: baseX, y: baseY };
}

function makeBowSpec(world, skill, point, angle) {
  const p = world.player;
  const sid = skill?.id || 'bo1';
  const camY = world.camera?.y || 0;
  const clampAirY = (targetY, offY) => Math.max(camY + 96, targetY - offY);
  const px = p.x;
  const py = p.y - 12;
  const tx = point?.x ?? px + Math.cos(angle) * Math.min(130, skill?.radius || 140);
  const ty = point?.y ?? py + Math.sin(angle) * Math.min(130, skill?.radius || 140);
  const r = Math.max(60, Number(skill?.radius || 150));

  if (sid === 'bo1') {
    const ax = px + Math.cos(angle) * 24;
    const ay = py - 28 + Math.sin(angle) * 10;
    return {
      ascend: 0.13, draw: 0.09, fire: 0.24, ret: 0.26, legendDissolve: false,
      anchor: { x: ax, y: ay }, groundY: p.y + 10, scale: 1.28, angle,
      recoilBeats: [0.22], recoilDist: 7
    };
  }
  if (sid === 'bo3') {
    const ax = px + Math.cos(angle) * 24;
    const ay = py - 30 + Math.sin(angle) * 10;
    return {
      ascend: 0.12, draw: 0.09, fire: 0.30, ret: 0.26, legendDissolve: false,
      anchor: { x: ax, y: ay }, groundY: p.y + 10, scale: 1.36, angle,
      recoilBeats: [0.21, 0.25, 0.29], recoilDist: 8
    };
  }
  if (sid === 'bo2') {
    const ay = clampAirY(ty, 125);
    const downAng = Math.atan2(ty - ay, tx - tx) || Math.PI * 0.5;
    return {
      ascend: 0.16, draw: 0.11, fire: 0.52, ret: 0.28, legendDissolve: false,
      anchor: { x: tx, y: ay }, groundY: ty + 6, scale: 1.45, angle: Math.PI * 0.5 + 0.12,
      recoilBeats: [0.27, 0.37, 0.47, 0.57], recoilDist: 7
    };
  }
  if (sid === 'bo4') {
    const ay = clampAirY(ty, 145);
    return {
      ascend: 0.18, draw: 0.12, fire: 0.62, ret: 0.30, legendDissolve: false,
      anchor: { x: tx, y: ay }, groundY: ty + 6, scale: 1.85, angle: Math.PI * 0.5,
      recoilBeats: [0.30, 0.39, 0.48, 0.57, 0.66, 0.75], recoilDist: 9
    };
  }
  if (sid === 'bow-asc-1') {
    const ax = px + Math.cos(angle) * 12;
    const ay = Math.max(camY + 86, py - 112);
    return {
      ascend: 0.16, draw: 0.10, fire: 0.45, ret: 0.28, legendDissolve: false,
      anchor: { x: ax, y: ay }, groundY: p.y + 8, scale: 1.48, angle: lerpAngle(angle, Math.PI * 0.45, 0.35),
      recoilBeats: [0.26, 0.36], recoilDist: 8
    };
  }
  if (sid === 'bow-asc-2') {
    const ax = px + Math.cos(angle) * 26;
    const ay = py - 32 + Math.sin(angle) * 10;
    return {
      ascend: 0.14, draw: 0.12, fire: 0.42, ret: 0.28, legendDissolve: false,
      anchor: { x: ax, y: ay }, groundY: p.y + 10, scale: 1.46, angle,
      recoilBeats: [0.26], recoilDist: 10
    };
  }
  if (sid === 'bow-legend-1') {
    const ax = px + Math.cos(angle) * 28;
    const ay = py - 34 + Math.sin(angle) * 10;
    return {
      ascend: 0.16, draw: 0.13, fire: 0.58, ret: 0.32, legendDissolve: true,
      anchor: { x: ax, y: ay }, groundY: p.y + 10, scale: 1.56, angle,
      recoilBeats: [0.29], recoilDist: 11, auraHalo: true
    };
  }
  if (sid === 'bow-legend-2') {
    const ax = px + Math.cos(angle) * 10;
    const ay = Math.max(camY + 88, py - 122);
    return {
      ascend: 0.18, draw: 0.12, fire: 0.92, ret: 0.32, legendDissolve: true,
      anchor: { x: ax, y: ay }, groundY: p.y + 8, scale: 1.72, angle: lerpAngle(angle, Math.PI * 0.45, 0.4),
      recoilBeats: [0.30, 0.72], secondDrawAt: 0.56, recoilDist: 10, auraHalo: true
    };
  }
  if (sid === 'bow-legend-3') {
    const ay = clampAirY(ty, 140);
    const pCount = isLowFx(world) ? 4 : 5;
    const phantoms = [];
    for (let i = 0; i < pCount; i++) {
      const a = (i / pCount) * TAU;
      const fx = tx + Math.cos(a) * r * 0.78;
      const fy = ty - 28 + Math.sin(a) * r * 0.48;
      phantoms.push({ x: fx, y: fy, angle: Math.atan2(ty - fy, tx - fx), phase: i * 0.6 });
    }
    return {
      ascend: 0.20, draw: 0.14, fire: 1.18, ret: 0.34, legendDissolve: true,
      anchor: { x: tx, y: ay }, groundY: ty + 6, scale: 1.98, angle: Math.PI * 0.5,
      recoilBeats: [0.34, 0.54, 0.74, 0.94, 1.14], recoilDist: 9, phantoms, auraHalo: true
    };
  }
  // bow-legend-4 (Thiên Hà Vạn Tiễn: 3 nhịp 0s / 0.85s / 1.55s)
  const ay = clampAirY(ty, 152);
  return {
    ascend: 0.22, draw: 0.15, fire: 1.68, ret: 0.35, legendDissolve: true,
    anchor: { x: tx, y: ay }, groundY: ty + 6, scale: 2.68, angle: Math.PI * 0.5,
    recoilBeats: [0.36, 0.88, 1.58], secondDrawAt: 0.72, thirdDrawAt: 1.40,
    recoilDist: 12, skyHalo: true, auraHalo: true
  };
}

export function launchBowFlight(world, level, skill, point, angle, look) {
  initBowVfxSprites();
  const p = world.player;
  const spec = makeBowSpec(world, skill, point, angle);
  const origin = { x: p.x + Math.cos(angle) * 14, y: p.y - 16 };
  const idleAng = (p.facing < 0 ? Math.PI : 0) * 0.18;
  const flight = {
    mode: 'bowAscend',
    weapon: 'bow',
    skillId: skill?.id || 'bo1',
    level: level || 1,
    look,
    zone: world.zone,
    age: 0,
    spec,
    origin,
    pos: { ...origin },
    muzzleX: origin.x,
    muzzleY: origin.y,
    groundY: p.y + 10,
    startAngle: idleAng,
    dir: idleAng,
    scale: 1,
    drawAmt: 0,
    recoil: 0,
    alpha: 1,
    dissolveSeeds: makeFloatParticles(spec.legendDissolve ? 16 : 0, spec.anchor.x, spec.anchor.y, 48, Math.floor((world.time || 1) * 313)),
    color: look?.color || skill?.color || BOW_PALETTE.mint
  };
  world.weaponFlight = flight;
  return flight;
}

export function tickBowFlight(world, dt) {
  const f = world.weaponFlight;
  if (!f || f.mode !== 'bowAscend') return false;
  if (f.zone !== world.zone || world.player.defeatTimer > 0 || world.profile?.weaponId !== 'bow') {
    world.weaponFlight = null;
    return true;
  }
  f.age += dt;
  const s = f.spec;
  const t1 = s.ascend;
  const t2 = t1 + s.draw;
  const t3 = t2 + s.fire;
  const tEnd = t3 + s.ret;
  if (f.age >= tEnd) {
    world.weaponFlight = null;
    return true;
  }

  // Spring recoil recovery + trigger beat kicks
  f.recoil = Math.max(0, f.recoil - dt * 55);
  for (const b of s.recoilBeats) {
    if (f.age - dt < b && f.age >= b) {
      f.recoil = Math.max(f.recoil, s.recoilDist || 8);
    }
  }

  const backOrigin = { x: world.player.x, y: world.player.y - 16 };
  let x = s.anchor.x;
  let y = s.anchor.y;
  let scale = s.scale;
  let dir = s.angle;
  let drawAmt = 0;
  let alpha = 1;

  if (f.age < t1) {
    const p = easeOutCubic(f.age / t1);
    x = lerp(f.origin.x, s.anchor.x, p);
    y = lerp(f.origin.y, s.anchor.y, p);
    scale = lerp(1, s.scale, p);
    dir = lerpAngle(f.startAngle, s.angle, p);
    drawAmt = p * 0.25;
  } else if (f.age < t2) {
    const p = (f.age - t1) / Math.max(0.01, s.draw);
    drawAmt = lerp(0.25, 1, easeOutCubic(p));
    y = s.anchor.y + Math.sin(f.age * 16) * 0.8;
  } else if (f.age < t3) {
    // Re-draw string for multi-beat legend skills (Legend 2 at 0.56-0.72, Legend 4 at 0.72-0.88 & 1.40-1.58)
    if (s.secondDrawAt && f.age >= s.secondDrawAt && f.age < s.secondDrawAt + 0.16) {
      drawAmt = (f.age - s.secondDrawAt) / 0.16;
    } else if (s.thirdDrawAt && f.age >= s.thirdDrawAt && f.age < s.thirdDrawAt + 0.18) {
      drawAmt = (f.age - s.thirdDrawAt) / 0.18;
    }
    y = s.anchor.y + Math.sin(f.age * 6) * 1.5;
  } else {
    const p = clamp((f.age - t3) / Math.max(0.01, s.ret));
    if (s.legendDissolve) {
      alpha = 1 - p;
      scale = s.scale * (1 + p * 0.12);
      y = s.anchor.y - p * 14;
    } else {
      const ep = easeOutCubic(p);
      x = lerp(s.anchor.x, backOrigin.x, ep);
      y = lerp(s.anchor.y, backOrigin.y, ep) - Math.sin(ep * Math.PI) * 16;
      scale = lerp(s.scale, 1, ep);
      dir = lerpAngle(s.angle, f.startAngle, ep);
      alpha = 1 - p * 0.25;
    }
  }

  const rx = x - Math.cos(dir) * f.recoil;
  const ry = y - Math.sin(dir) * f.recoil;
  f.pos = { x: rx, y: ry };
  f.dir = dir;
  f.scale = scale;
  f.drawAmt = drawAmt;
  f.alpha = alpha;
  const tipDist = 20 * scale;
  f.muzzleX = rx + Math.cos(dir) * tipDist;
  f.muzzleY = ry + Math.sin(dir) * tipDist;
  f.groundY = lerp(f.origin.y + 22, s.groundY, f.age < t1 ? easeOutCubic(f.age / t1) : f.age < t3 ? 1 : 1 - clamp((f.age - t3) / Math.max(0.01, s.ret)));
  return true;
}

function drawGlowingBowBody(ctx, x, y, angle, scale, drawAmt, level, look, alpha, time) {
  const { img, offset } = resolveEquippedBowVisual(level, look);
  const sz = 49 * scale;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);

  // Additive glow backing under bow
  drawEmeraldGlow(ctx, 0, 0, sz * 0.68, alpha * 0.52);

  if (look) drawWeaponRarityAura(ctx, look, { size: sz, time, flight: true, layer: 'back' });

  ctx.save();
  ctx.rotate(angle + offset);
  ctx.imageSmoothingEnabled = scale > 1.3;
  if (img) {
    ctx.drawImage(img, -sz * 0.5, -sz * 0.5, sz, sz);
  } else {
    // 2D Canvas emerald crystal bow fallback
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = BOW_PALETTE.mint;
    ctx.lineWidth = Math.max(2.5, 3.2 * scale);
    ctx.beginPath();
    ctx.arc(-sz * 0.12, 0, sz * 0.36, -1.25, 1.25);
    ctx.stroke();
    ctx.strokeStyle = BOW_PALETTE.white;
    ctx.lineWidth = 1.6 * scale;
    ctx.stroke();
  }
  ctx.restore();

  // Drawn luminous bowstring + nocked spirit arrow (oriented strictly along `angle`)
  if (drawAmt > 0.02 || scale >= 1.2) {
    ctx.save();
    ctx.rotate(angle);
    ctx.globalCompositeOperation = 'lighter';
    const limbSpan = sz * 0.34;
    const stringX = -sz * 0.06;
    const pullX = stringX - drawAmt * sz * 0.24;

    ctx.strokeStyle = BOW_PALETTE.mint;
    ctx.lineWidth = Math.max(1.5, 1.8 * scale);
    ctx.globalAlpha = clamp(alpha * (0.45 + drawAmt * 0.5));
    ctx.beginPath();
    ctx.moveTo(stringX, -limbSpan);
    ctx.lineTo(pullX, 0);
    ctx.lineTo(stringX, limbSpan);
    ctx.stroke();

    ctx.strokeStyle = BOW_PALETTE.white;
    ctx.lineWidth = Math.max(1.0, 1.1 * scale);
    ctx.beginPath();
    ctx.moveTo(stringX, -limbSpan);
    ctx.lineTo(pullX, 0);
    ctx.lineTo(stringX, limbSpan);
    ctx.stroke();

    if (drawAmt > 0.06) {
      const tipX = sz * 0.42 - (1 - drawAmt) * sz * 0.06;
      ctx.strokeStyle = BOW_PALETTE.white;
      ctx.lineWidth = Math.max(1.8, 2.2 * scale);
      ctx.beginPath();
      ctx.moveTo(pullX, 0);
      ctx.lineTo(tipX, 0);
      ctx.stroke();
      drawEmeraldGlow(ctx, pullX, 0, 12 * scale, alpha * drawAmt * 0.7);
      drawDiamond(ctx, tipX, 0, 5.5 * scale, time * 4, BOW_PALETTE.white, alpha * drawAmt);
    }
    ctx.restore();
  }

  if (look) drawWeaponRarityAura(ctx, look, { size: sz, time, flight: true });
  ctx.restore();
}

export function drawBowFlightShadow(ctx, f) {
  if (!f || f.mode !== 'bowAscend' || !f.pos) return;
  const height = Math.max(12, f.groundY - f.pos.y);
  const rx = clamp(18 * (f.scale || 1) * (80 / (height + 55)), 9, 34);
  const ry = rx * 0.38;
  ctx.save();
  ctx.globalAlpha = clamp(f.alpha * 0.38);
  ctx.fillStyle = '#03120c';
  ctx.beginPath();
  ctx.ellipse(f.pos.x, f.groundY, rx, ry, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawBowFlightForeground(ctx, f, world) {
  if (!f || f.mode !== 'bowAscend' || !f.pos) return;
  const t = f.age;
  const s = f.spec;

  // 1) Legend-3 orbiting spectral phantom bows
  if (s.phantoms?.length) {
    const pFade = clamp(f.age < s.ascend ? f.age / s.ascend : f.alpha);
    for (let i = 0; i < s.phantoms.length; i++) {
      const ph = s.phantoms[i];
      const bob = Math.sin(t * 4.5 + ph.phase) * 4;
      const drawP = Math.max(0, Math.sin(t * 6.5 + ph.phase));
      drawGlowingBowBody(ctx, ph.x, ph.y + bob, ph.angle, 1.15, drawP * 0.65, f.level, f.look, pFade * 0.62, t + i);
    }
  }

  // 2) Legend-4 crescent halo behind the colossal sky-bow
  if (s.skyHalo) {
    drawCrescentArc(ctx, f.pos.x, f.pos.y - 8, f.dir, 68 * (f.scale / 2.6), 3.6, f.alpha * 0.85, 0.9);
  } else if (s.auraHalo) {
    drawRippleRing(ctx, f.pos.x, f.pos.y, 34 * f.scale, 22 * f.scale, BOW_PALETTE.mint, 1.8, f.alpha * 0.55);
  }

  // 3) Main hovering equipped bow
  drawGlowingBowBody(ctx, f.pos.x, f.pos.y, f.dir, f.scale, f.drawAmt, f.level, f.look, f.alpha, t);

  // 4) Legend fade dissolution into diamond & spirit-leaf motes
  if (s.legendDissolve && f.age >= s.ascend + s.draw + s.fire) {
    const dp = clamp((f.age - (s.ascend + s.draw + s.fire)) / Math.max(0.01, s.ret));
    drawFloatParticles(ctx, f.dissolveSeeds, dp * 0.55, 1 - dp);
  }
}

export function createBowSkillVfx(world, skill, opts = {}) {
  initBowVfxSprites();
  const sid = skill?.id || 'bo1';
  const sx = opts.sx ?? world?.player?.x ?? 0;
  const sy = opts.sy ?? world?.player?.y ?? 0;
  const x = opts.x ?? sx;
  const y = opts.y ?? sy;
  const angle = Number.isFinite(opts.angle) ? opts.angle : 0;
  const radius = Math.max(48, Number(opts.radius ?? skill?.radius ?? 150));
  const width = Math.max(24, Number(skill?.width ?? 38));
  const points = Array.isArray(opts.points) ? opts.points.slice(0, 10) : [];
  const lowFx = isLowFx(world);
  const density = lowFx ? 0.55 : 1;
  const branch = resolveBranch(world, skill);
  const seed = Math.floor((world?.time || 1) * 971) + sx * 0.13 + sy * 0.29;

  let maxLife = 0.85;
  let arrowList = [];
  let particleList = [];

  if (sid === 'bo1') {
    maxLife = 0.42;
    particleList = makeFloatParticles(Math.round(6 * density), sx + Math.cos(angle) * 28, sy - 8, 36, seed);
  } else if (sid === 'bo2') {
    maxLife = 0.95;
    arrowList = makeFallingArrows(Math.round(13 * density), x, y, radius, seed, 0.04, 0.42);
    particleList = makeFloatParticles(Math.round(12 * density), x, y, radius * 0.7, seed, 'leaf');
  } else if (sid === 'bo3') {
    maxLife = 0.52;
    particleList = makeFloatParticles(Math.round(9 * density), sx + Math.cos(angle) * 40, sy - 8, 45, seed);
  } else if (sid === 'bo4') {
    maxLife = 1.15;
    arrowList = makeFallingArrows(Math.round(25 * density), x, y, radius, seed, 0.08, 0.48);
    particleList = makeFloatParticles(Math.round(18 * density), x, y, radius * 0.85, seed, 'leaf');
  } else if (sid === 'bow-asc-1') {
    maxLife = 0.82;
    particleList = makeFloatParticles(Math.round(14 * density), sx + Math.cos(angle) * 90, sy - 8, radius * 0.5, seed, 'leaf');
  } else if (sid === 'bow-asc-2') {
    maxLife = 0.78;
    particleList = makeFloatParticles(Math.round(16 * density), sx + Math.cos(angle) * (radius * 0.5), sy + Math.sin(angle) * (radius * 0.5), radius * 0.4, seed, 'leaf');
  } else if (sid === 'bow-legend-1') {
    maxLife = branch === 'frost' ? 1.25 : 1.05;
    particleList = makeFloatParticles(Math.round(20 * density), sx + Math.cos(angle) * (radius * 0.5), sy + Math.sin(angle) * (radius * 0.5), radius * 0.45, seed, 'leaf');
  } else if (sid === 'bow-legend-2') {
    maxLife = 1.45;
    particleList = makeFloatParticles(Math.round(18 * density), sx + Math.cos(angle) * 110, sy - 10, radius * 0.65, seed, 'diamond');
  } else if (sid === 'bow-legend-3') {
    maxLife = 1.75;
    arrowList = makeFallingArrows(Math.round(22 * density), x, y, radius * 0.92, seed, 0.14, 1.05);
    particleList = makeFloatParticles(Math.round(20 * density), x, y, radius * 0.8, seed, 'leaf');
  } else if (sid === 'bow-legend-4') {
    maxLife = 2.25;
    arrowList = [
      ...makeFallingArrows(Math.round(14 * density), x, y, radius, seed + 1, 0.1, 0.5),
      ...makeFallingArrows(Math.round(14 * density), x, y, radius, seed + 9, 0.82, 0.52)
    ];
    particleList = makeFloatParticles(Math.round(26 * density), x, y, radius * 0.95, seed, 'leaf');
  }

  // Subtle visual hitstop + flash only on Legend 1 & Legend 4 impacts (never alters gameplay timers)
  if (world && (sid === 'bow-legend-1' || sid === 'bow-legend-4')) {
    world._visualHitstop = Math.max(world._visualHitstop || 0, sid === 'bow-legend-4' ? 0.04 : 0.028);
  }

  return {
    type: 'bowSkillVfx',
    skillId: sid,
    name: skill?.name || 'Thanh Kinh Cung',
    sx, sy, x, y,
    angle,
    radius,
    width,
    points,
    branch,
    lowFx,
    seed,
    flight: opts.bowFlight || (world?.weaponFlight?.mode === 'bowAscend' ? world.weaponFlight : null),
    arrows: arrowList,
    particles: particleList,
    life: maxLife,
    maxLife
  };
}

export function drawBowProjectileOverride(ctx, pr) {
  const isSkill = Boolean(pr.isSkill);
  const age = pr.age || 0;
  if (pr.releaseDelay && age < pr.releaseDelay) return;

  const cell = pr.skillId === 'bo2' ? 1 : pr.skillId === 'bo3' ? 2 : 0;
  const len = isSkill ? (pr.skillId === 'bo3' ? 46 : 38) : 28;
  const thick = isSkill ? 2.2 : 1.6;

  drawEnergyArrow(ctx, pr.x, pr.y, pr.angle || 0, len, thick, 0.96, cell);
  // Short motion streaks flanking the arrow
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(pr.x, pr.y);
  ctx.rotate(pr.angle || 0);
  ctx.strokeStyle = BOW_PALETTE.mint;
  ctx.lineWidth = isSkill ? 1.05 : 0.9;
  ctx.globalAlpha = isSkill ? 0.52 : 0.42;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-len * (isSkill ? 0.85 : 0.72), side * (isSkill ? 5 : 3.2));
    ctx.lineTo(-4, side * (isSkill ? 2 : 1.2));
    ctx.stroke();
  }
  ctx.restore();
}

export function getBowBasicMuzzle(player, angleOverride = null) {
  const ang = Number.isFinite(angleOverride) ? angleOverride : (player?._bowBasic?.angle ?? player?.aimAngle ?? 0);
  const tipDist = BOW_BASIC_ANCHOR_DIST + 14;
  return {
    x: (player?.x || 0) + Math.cos(ang) * tipDist,
    y: (player?.y || 0) + BOW_BASIC_HEIGHT_OFFSET + Math.sin(ang) * tipDist
  };
}

export function computeBowBasicPose(o) {
  const unit = (o.scale || 2) / 2;
  const isUp = o.dirMode === 'up';
  const side = o.weaponSide ?? (o.dirMode === 'down' || isUp ? (Math.cos(o.aimAngle) < 0 ? -1 : 1) : -o.facing);
  const aimAngle = Number.isFinite(o.bowBasic?.angle) ? o.bowBasic.angle : (o.aimAngle || 0);
  const age = o.bowBasic ? o.bowBasic.age : (1 - clamp(o.attacking || 0)) * BOW_BASIC_HOLD_SEC;

  let drawAmt = 0;
  let recoil = 0;
  if (age < BOW_BASIC_DRAW_SEC) {
    drawAmt = clamp(age / BOW_BASIC_DRAW_SEC);
  } else if (age < BOW_BASIC_DRAW_SEC + BOW_BASIC_RECOIL_SEC) {
    const rp = (age - BOW_BASIC_DRAW_SEC) / BOW_BASIC_RECOIL_SEC;
    recoil = BOW_BASIC_RECOIL_PX * Math.sin(rp * Math.PI);
  }

  const distRaw = BOW_BASIC_ANCHOR_DIST - recoil;
  const x = isUp
    ? (o.rideX || 0) + (15 - recoil * 0.35) * unit
    : (o.rideX || 0) + Math.cos(aimAngle) * distRaw * unit;
  const y = isUp
    ? (o.rideY || 0) + (-14 - recoil * 0.35) * unit - (o.bob || 0)
    : (o.rideY || 0) + (BOW_BASIC_HEIGHT_OFFSET + Math.sin(aimAngle) * distRaw) * unit - (o.bob || 0);
  const size = 49 * unit;
  const offset = (o.weaponLevel || 1) >= 5 ? 0 : BOW_SPRITE_ANGLE_OFFSET;
  return {
    x,
    y,
    size,
    angle: aimAngle + offset,
    aimAngle,
    offset,
    drawAmt,
    recoil,
    flipY: Math.cos(aimAngle) < 0,
    strike: 1,
    side,
    isBowBasic: true
  };
}

export function drawBowBasicVisual(ctx, pose, image, drawSize, fallbackDrawFn, time = 0) {
  const aimAngle = pose.aimAngle || 0;
  const offset = pose.offset || 0;
  const drawAmt = pose.drawAmt || 0;

  ctx.save();
  ctx.rotate(aimAngle);
  if (pose.flipY) ctx.scale(1, -1);

  ctx.save();
  ctx.rotate(offset);
  if (image) {
    ctx.drawImage(image, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
  } else if (fallbackDrawFn) {
    ctx.scale(pose.size / 24, pose.size / 24);
    ctx.translate(0, 3);
    fallbackDrawFn();
  }
  ctx.restore();

  // Luminous white-jade bowstring + nocked energy arrow during draw phase
  ctx.globalCompositeOperation = 'lighter';
  const limbSpan = drawSize * 0.34;
  const stringX = -drawSize * 0.06;
  const pullX = stringX - drawAmt * drawSize * 0.22;

  ctx.strokeStyle = BOW_PALETTE.mint;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.42 + drawAmt * 0.5;
  ctx.beginPath();
  ctx.moveTo(stringX, -limbSpan);
  ctx.lineTo(pullX, 0);
  ctx.lineTo(stringX, limbSpan);
  ctx.stroke();

  ctx.strokeStyle = BOW_PALETTE.white;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(stringX, -limbSpan);
  ctx.lineTo(pullX, 0);
  ctx.lineTo(stringX, limbSpan);
  ctx.stroke();

  if (drawAmt > 0.06) {
    const tipX = drawSize * 0.40 - (1 - drawAmt) * drawSize * 0.05;
    ctx.strokeStyle = BOW_PALETTE.white;
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = 0.55 + drawAmt * 0.45;
    ctx.beginPath();
    ctx.moveTo(pullX, 0);
    ctx.lineTo(tipX, 0);
    ctx.stroke();
    drawEmeraldGlow(ctx, pullX, 0, 10, drawAmt * 0.65);
    drawDiamond(ctx, tipX, 0, 4.5, time * 4, BOW_PALETTE.white, drawAmt);
  }
  ctx.restore();
}

export function emitBowProjectileImpact(world, x, y, angle, pr) {
  if (!world?.effects) return;
  const isBasic = !pr?.isSkill;
  world.effects.push({
    type: 'bowImpactVfx',
    x,
    y,
    angle: Number.isFinite(angle) ? angle : 0,
    isTri: pr?.skillId === 'bo3',
    isBasic,
    life: isBasic ? 0.24 : 0.34,
    maxLife: isBasic ? 0.24 : 0.34
  });
  if (isBasic) {
    const ang = Number.isFinite(angle) ? angle : 0;
    for (let i = 0; i < 4; i++) {
      const a = ang + Math.PI + (i - 1.5) * 0.52;
      const spd = 48 + (i % 2) * 28;
      world.effects.push({
        type: 'shard',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color: i % 2 === 0 ? BOW_PALETTE.mint : BOW_PALETTE.white,
        size: 3.0,
        life: 0.18,
        maxLife: 0.18
      });
    }
  }
  world.shake = Math.max(world.shake || 0, pr?.skillId === 'bo3' ? 3 : isBasic ? 0 : 1.5);
}

export function drawBowSkillVfx(ctx, fx, layer = 'front') {
  if (!fx) return;
  const p = clamp(1 - fx.life / Math.max(0.001, fx.maxLife));
  const elapsed = Math.max(0, fx.maxLife - fx.life);
  const fade = p < 0.12 ? p / 0.12 : p > 0.72 ? (1 - p) / 0.28 : 1;

  if (fx.type === 'bowImpactVfx') {
    if (layer !== 'front') return;
    const ip = clamp(1 - fx.life / fx.maxLife);
    const f = 1 - ip;
    drawStarburst(ctx, fx.x, fx.y, lerp(10, fx.isTri ? 28 : 22, easeOutCubic(ip)), f * 0.92, fx.angle + ip * 0.4, BOW_PALETTE.mint);
    drawRippleRing(ctx, fx.x, fx.y + 4, 8 + ip * 28, (8 + ip * 28) * 0.6, BOW_PALETTE.brightGreen, 1.5 * f, f * 0.68);
    drawVenomMist(ctx, fx.x, fx.y + 2, 18 + ip * 16, 12 + ip * 10, f * 0.42);
    return;
  }

  const sid = fx.skillId;
  const cx = fx.x;
  const cy = fx.y;
  const liveMuzzle = getBowFlightMuzzle(fx.flight, { x: fx.sx, y: fx.sy - 10 });
  const sx = liveMuzzle.x;
  const sy = liveMuzzle.y;
  const r = fx.radius;

  if (layer === 'ground') {
    if (sid === 'bo2' || sid === 'bo4') {
      drawRippleRing(ctx, cx, cy + 4, r * (0.4 + easeOutCubic(Math.min(1, p * 2.2)) * 0.6), r * 0.64 * (0.4 + easeOutCubic(Math.min(1, p * 2.2)) * 0.6), BOW_PALETTE.mint, 1.6, fade * 0.55);
      drawVenomMist(ctx, cx, cy + 4, r * 0.95, r * 0.62, fade * (sid === 'bo2' ? 0.52 : 0.36));
    } else if (sid === 'bow-asc-2' || sid === 'bow-legend-1') {
      drawVenomMist(ctx, sx + Math.cos(fx.angle) * (r * 0.45), sy + Math.sin(fx.angle) * (r * 0.45), r * 0.42, r * 0.28, fade * 0.35);
    } else if (sid === 'bow-legend-3') {
      drawWoodArray(ctx, cx, cy + 4, r, elapsed * 0.65, fade * 0.88);
      drawVenomMist(ctx, cx, cy + 4, r * 0.9, r * 0.58, fade * 0.34);
    } else if (sid === 'bow-legend-4') {
      drawWoodArray(ctx, cx, cy + 4, r, -elapsed * 0.42, fade * 0.72);
      drawVenomMist(ctx, cx, cy + 4, r * 0.96, r * 0.64, fade * 0.42);
    }
    return;
  }

  // ===== FRONT LAYER =====
  if (sid === 'bo1') {
    drawCrescentArc(ctx, sx + Math.cos(fx.angle) * 18, sy + Math.sin(fx.angle) * 12, fx.angle, 22 + p * 10, 1.8, (1 - p) * 0.75, 0.55);
    drawFloatParticles(ctx, fx.particles, elapsed, fade);
  } else if (sid === 'bo2') {
    drawRainVolley(ctx, fx.arrows, elapsed, fade, liveMuzzle, null);
    drawFloatParticles(ctx, fx.particles, elapsed, fade);
  } else if (sid === 'bo3') {
    const drawFlash = clamp(1 - elapsed / 0.28);
    drawCrescentArc(ctx, sx + Math.cos(fx.angle) * 10, sy + Math.sin(fx.angle) * 10, fx.angle, 28 + elapsed * 45, 2.2, drawFlash * 0.9, 0.75);
    drawFloatParticles(ctx, fx.particles, elapsed, fade);
  } else if (sid === 'bo4') {
    if (elapsed < 0.48) {
      drawDomeShockwave(ctx, cx, cy, r * 0.92, elapsed / 0.48, 0.85);
    }
    drawRainVolley(ctx, fx.arrows, elapsed, fade, liveMuzzle, null);
    drawFloatParticles(ctx, fx.particles, elapsed, fade);
  } else if (sid === 'bow-asc-1') {
    drawChainVolley(ctx, sx, sy, fx.points, fx.angle, r, elapsed, fade, false);
    drawFloatParticles(ctx, fx.particles, elapsed, fade);
  } else if (sid === 'bow-asc-2') {
    drawPierceLine(ctx, sx, sy, fx.angle, r, fx.width, elapsed, fx.maxLife, fade, null);
    drawFloatParticles(ctx, fx.particles, elapsed, fade);
  } else if (sid === 'bow-legend-1') {
    drawThanhLongBeam(ctx, sx, sy, fx.angle, r, fx.width, fx.points, fx.branch, elapsed, fx.maxLife, fade);
    drawFloatParticles(ctx, fx.particles, elapsed, fade);
  } else if (sid === 'bow-legend-2') {
    drawChainVolley(ctx, sx, sy, fx.points, fx.angle, r, elapsed, fade, true);
    // Beat 2 at 0.70s: target marks contract & explode into emerald pillars + star web
    if (elapsed >= 0.62) {
      const b2 = clamp((elapsed - 0.62) / 0.55);
      const pts = fx.points.length ? fx.points : defaultFanPoints(sx, sy, fx.angle, r * 0.72, 5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        const f = 1 - b2;
        if (elapsed < 0.72) {
          const shrink = 1 - (elapsed - 0.62) / 0.1;
          drawRippleRing(ctx, pt.x, pt.y + 4, 24 * shrink + 4, 15 * shrink + 3, BOW_PALETTE.white, 1.8, 0.85);
        } else {
          const ep = (elapsed - 0.72) / 0.45;
          drawEmeraldGlow(ctx, pt.x, pt.y, 44 * (1 - ep * 0.4), (1 - ep) * 0.75);
          drawStarburst(ctx, pt.x, pt.y, 24 + ep * 18, 1 - ep, i * 0.4 + ep, BOW_PALETTE.brightGreen);
          // Brief web link between consecutive marks
          if (i > 0) {
            const prev = pts[i - 1];
            ctx.globalAlpha = clamp((1 - ep) * 0.55);
            ctx.strokeStyle = BOW_PALETTE.mint;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(pt.x, pt.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }
    drawFloatParticles(ctx, fx.particles, elapsed, fade);
  } else if (sid === 'bow-legend-3') {
    // 4-6 phantom bows in BowFlight fire crossfire arrows from their muzzles inward
    const phantoms = fx.flight?.spec?.phantoms || null;
    if (!phantoms?.length) {
      const corners = fx.lowFx ? 5 : 6;
      for (let i = 0; i < corners; i++) {
        const a = elapsed * 0.65 + (i / corners) * TAU;
        const bx = cx + Math.cos(a) * r * 0.82;
        const by = cy - 18 + Math.sin(a) * r * 0.52;
        const inAng = Math.atan2(cy - by, cx - bx);
        drawCrescentArc(ctx, bx, by, inAng, 22, 1.6, fade * 0.8, 0.65);
      }
    }
    drawRainVolley(ctx, fx.arrows, elapsed, fade, liveMuzzle, phantoms);
    drawFloatParticles(ctx, fx.particles, elapsed, fade);
  } else if (sid === 'bow-legend-4') {
    drawSkyBowUltimate(ctx, fx, cx, cy, r, elapsed, fade, liveMuzzle);
  }
}

function drawRainVolley(ctx, arrows, elapsed, fade, muzzle = null, phantoms = null) {
  if (!arrows?.length) return;
  for (let i = 0; i < arrows.length; i++) {
    const ar = arrows[i];
    const t = clamp((elapsed - ar.delay) / 0.36);
    if (t <= 0) continue;
    let srcX = muzzle?.x ?? (ar.tx - 58);
    let srcY = muzzle?.y ?? (ar.ty - 175);
    if (phantoms?.length && i % (phantoms.length + 1) > 0) {
      const ph = phantoms[i % phantoms.length];
      srcX = ph.x + Math.cos(ph.angle) * 18;
      srcY = ph.y + Math.sin(ph.angle) * 18;
    }
    const flightAng = Math.atan2(ar.ty - srcY, ar.tx - srcX);
    if (t < 0.52) {
      const ft = easeInQuad(t / 0.52);
      const ax = lerp(srcX, ar.tx, ft);
      const ay = lerp(srcY, ar.ty, ft);
      drawEnergyArrow(ctx, ax, ay, flightAng, ar.len, 2.0, fade * 0.94, ar.cell);
    } else {
      const it = (t - 0.52) / 0.48;
      const af = (1 - it) * fade;
      drawStarburst(ctx, ar.tx, ar.ty, lerp(8, 22, it), af * 0.82, i * 0.5, BOW_PALETTE.mint);
      drawRippleRing(ctx, ar.tx, ar.ty + 3, 6 + it * 24, (6 + it * 24) * 0.58, BOW_PALETTE.brightGreen, 1.4 * (1 - it), af * 0.65);
      drawVenomMist(ctx, ar.tx, ar.ty + 2, 14 + it * 18, 9 + it * 11, af * 0.36);
    }
  }
}

function defaultFanPoints(sx, sy, angle, r, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const da = (i - (n - 1) * 0.5) * 0.28;
    const dist = r * (0.45 + ((i * 37) % 10) * 0.05);
    pts.push({ x: sx + Math.cos(angle + da) * dist, y: sy + Math.sin(angle + da) * dist });
  }
  return pts;
}

function drawChainVolley(ctx, sx, sy, points, angle, r, elapsed, fade, isStarLegend) {
  const pts = points.length ? points : defaultFanPoints(sx, sy, angle, r * 0.7, isStarLegend ? 6 : 4);
  let prevX = sx;
  let prevY = sy;
  for (let i = 0; i < pts.length; i++) {
    const pt = pts[i];
    const stepFactor = isStarLegend ? 1 : Math.max(0.58, 1 - i * 0.1);
    const segStart = i * 0.055;
    const segProg = clamp((elapsed - segStart) / 0.24);
    const bend = (i % 2 === 0 ? 1 : -1) * (24 + i * 6);
    const mx = (prevX + pt.x) * 0.5 - (pt.y - prevY) * 0.18 + bend * 0.35;
    const my = (prevY + pt.y) * 0.5 + (pt.x - prevX) * 0.18 - Math.abs(bend) * 0.45;

    if (segProg > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.globalAlpha = clamp(fade * stepFactor * (1 - segProg * 0.35));
      ctx.strokeStyle = isStarLegend ? BOW_PALETTE.mint : BOW_PALETTE.emerald;
      ctx.lineWidth = (isStarLegend ? 4.2 : 3.4) * stepFactor;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.quadraticCurveTo(mx, my, lerp(prevX, pt.x, segProg), lerp(prevY, pt.y, segProg));
      ctx.stroke();

      ctx.strokeStyle = BOW_PALETTE.white;
      ctx.lineWidth = 1.5 * stepFactor;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.quadraticCurveTo(mx, my, lerp(prevX, pt.x, segProg), lerp(prevY, pt.y, segProg));
      ctx.stroke();
      ctx.restore();

      if (segProg < 0.96) {
        const u = segProg;
        const ax = (1 - u) * (1 - u) * prevX + 2 * (1 - u) * u * mx + u * u * pt.x;
        const ay = (1 - u) * (1 - u) * prevY + 2 * (1 - u) * u * my + u * u * pt.y;
        const tang = Math.atan2(2 * (1 - u) * (my - prevY) + 2 * u * (pt.y - my), 2 * (1 - u) * (mx - prevX) + 2 * u * (pt.x - mx));
        drawEnergyArrow(ctx, ax, ay, tang, isStarLegend ? 38 : 30, 1.9 * stepFactor, fade * stepFactor, isStarLegend ? 2 : 0);
      } else {
        drawStarburst(ctx, pt.x, pt.y, (isStarLegend ? 20 : 16) * stepFactor, fade * stepFactor * 0.88, i * 0.6);
        if (isStarLegend) {
          drawRippleRing(ctx, pt.x, pt.y + 4, 20, 13, BOW_PALETTE.mint, 1.4, fade * 0.72);
        }
      }
    }
    if (!isStarLegend) {
      prevX = pt.x;
      prevY = pt.y;
    }
  }
}

function drawPierceLine(ctx, sx, sy, angle, range, width, elapsed, maxLife, fade, branch) {
  const chargeEnd = 0.12;
  if (elapsed < chargeEnd) {
    const cp = elapsed / chargeEnd;
    drawEmeraldGlow(ctx, sx + Math.cos(angle) * 18, sy + Math.sin(angle) * 18, 22 + cp * 18, 0.75);
    drawRippleRing(ctx, sx + Math.cos(angle) * 18, sy + Math.sin(angle) * 18, 26 * (1 - cp) + 6, 16 * (1 - cp) + 4, BOW_PALETTE.white, 1.8, 0.9);
    return;
  }
  const fireProg = clamp((elapsed - chargeEnd) / 0.22);
  const beamLen = range * easeOutCubic(fireProg);
  const ex = sx + Math.cos(angle) * beamLen;
  const ey = sy + Math.sin(angle) * beamLen;
  const isSlayer = branch === 'slayer';

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.globalAlpha = clamp(fade * 0.55);
  ctx.strokeStyle = BOW_PALETTE.deepEmerald;
  ctx.lineWidth = width * 0.62;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  ctx.globalAlpha = clamp(fade * 0.85);
  ctx.strokeStyle = BOW_PALETTE.mint;
  ctx.lineWidth = width * (isSlayer ? 0.34 : 0.28);
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  ctx.globalAlpha = clamp(fade);
  ctx.strokeStyle = BOW_PALETTE.white;
  ctx.lineWidth = isSlayer ? 5.2 : 3.6;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  // Helical jade wind ribbon spiraling along the beam
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  ctx.strokeStyle = BOW_PALETTE.lime;
  ctx.lineWidth = 2.0;
  ctx.globalAlpha = clamp(fade * 0.72);
  ctx.beginPath();
  const segs = 22;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const bx = u * beamLen;
    const by = Math.sin(u * 12 - elapsed * 18) * (width * 0.34);
    if (i === 0) ctx.moveTo(bx, by);
    else ctx.lineTo(bx, by);
  }
  ctx.stroke();
  ctx.restore();

  drawEnergyArrow(ctx, ex, ey, angle, 56, isSlayer ? 3.2 : 2.6, fade, 3);
  drawStarburst(ctx, ex, ey, width * 0.55, fade * 0.85, angle);
}

function drawThanhLongBeam(ctx, sx, sy, angle, range, width, points, branch, elapsed, maxLife, fade) {
  // Large crescent bow arc at cast origin
  const arcFade = clamp(1 - elapsed / 0.45);
  if (arcFade > 0.02) {
    drawCrescentArc(ctx, sx + Math.cos(angle) * 24, sy + Math.sin(angle) * 18, angle, 52 + elapsed * 36, 3.2, arcFade, 0.92);
  }

  const prog = clamp(elapsed / 0.34);
  const travel = range * easeOutCubic(prog);
  const hx = sx + Math.cos(angle) * travel;
  const hy = sy + Math.sin(angle) * travel;
  const isWave = branch === 'wave';
  const isSlayer = branch === 'slayer';
  const isFrost = branch === 'frost';

  // Core translucent jade beam
  drawPierceLine(ctx, sx, sy, angle, range, width * (isWave ? 1.18 : 1), elapsed, maxLife, fade * 0.92, branch);

  // Branch: Van Tuong (extra flanking wind ribbons)
  if (isWave) {
    for (const side of [-1, 1]) {
      const off = width * 0.42 * side;
      const nx = -Math.sin(angle) * off;
      const ny = Math.cos(angle) * off;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(fade * 0.55);
      ctx.strokeStyle = BOW_PALETTE.mint;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx + nx, sy + ny);
      ctx.lineTo(hx + nx, hy + ny);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Gemini Dragon Spirit Head & Flowing Ribbons along the beam
  const dragonLen = Math.min(260, Math.max(150, travel * 0.72));
  const dragonX = sx + Math.cos(angle) * Math.max(40, travel - dragonLen * 0.32);
  const dragonY = sy + Math.sin(angle) * Math.max(40, travel - dragonLen * 0.32);
  const spriteDrawn = drawSprite(ctx, 'bow_dragon', dragonX, dragonY, angle, dragonLen, width * (isWave ? 2.4 : 2.0), fade * 0.95);

  if (!spriteDrawn) {
    drawEmeraldGlow(ctx, hx, hy, width * 0.85, fade * 0.85);
    drawStarburst(ctx, hx, hy, width * 0.75, fade, angle, BOW_PALETTE.white);
  }

  // Branch highlights on hit targets
  if (isSlayer || isFrost) {
    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      if (isSlayer) {
        drawStarburst(ctx, pt.x, pt.y, 28, fade * 0.95, elapsed * 4 + i, BOW_PALETTE.white);
      } else if (isFrost) {
        drawRippleRing(ctx, pt.x, pt.y + 4, 24, 14, '#7ef9ff', 1.8, fade * 0.78);
        drawVenomMist(ctx, pt.x, pt.y, 26, 16, fade * 0.55);
      }
    }
  }
}

function drawSkyBowUltimate(ctx, fx, cx, cy, r, elapsed, fade, muzzle = null) {
  // Beat 1 (0s): Colossal emerald-white crescent sky slash + dome shockwave centered under ascending bow
  const bowX = muzzle?.x ?? cx;
  const bowY = muzzle?.y ?? (cy - 135);
  const bowFade = clamp(elapsed < 0.15 ? elapsed / 0.15 : elapsed > 1.65 ? (2.15 - elapsed) / 0.5 : 1);
  const sweepAngle = Math.PI * 0.5 + Math.sin(elapsed * 2.2) * 0.22;
  drawCrescentArc(ctx, bowX, bowY - 6, sweepAngle, r * 0.54, 4.4, bowFade * 0.85, 0.92);
  drawWhiteGlow(ctx, bowX, bowY, r * 0.32, bowFade * 0.38);

  if (elapsed < 0.55) {
    drawDomeShockwave(ctx, cx, cy, r, elapsed / 0.55, 0.92);
  }

  // Beat 2 (0.85s): Wide crescent sky wave sweeping down from sky bow
  if (elapsed >= 0.8 && elapsed < 1.55) {
    const b2 = (elapsed - 0.8) / 0.75;
    drawCrescentArc(ctx, bowX, lerp(bowY, cy - 18, easeOutCubic(b2)), Math.PI * 0.5, r * (0.45 + easeOutCubic(b2) * 0.52), 5.0 * (1 - b2 * 0.5), (1 - b2) * 0.95, 0.95);
    drawDomeShockwave(ctx, cx, cy, r * 0.85, b2, 0.55);
  }

  // Falling starlight arrows launch straight from sky-bow muzzle
  drawRainVolley(ctx, fx.arrows, elapsed, fade, muzzle, null);

  // Beat 3 (1.55s): Colossal White-Core Grand Spirit Arrow plunges from sky-bow muzzle to dead center
  if (elapsed >= 1.48) {
    const b3 = clamp((elapsed - 1.48) / 0.72);
    if (b3 < 0.22) {
      const drop = easeInQuad(b3 / 0.22);
      const ax = lerp(bowX, cx, drop);
      const ay = lerp(bowY, cy, drop);
      drawEnergyArrow(ctx, ax, ay, Math.atan2(cy - bowY, cx - bowX) || Math.PI * 0.5, 130, 5.2, 0.98, 3);
    } else {
      const imp = (b3 - 0.22) / 0.78;
      const af = 1 - imp;
      drawDomeShockwave(ctx, cx, cy, r * 1.04, imp, 0.96);
      drawDomeShockwave(ctx, cx, cy, r * 0.72, Math.min(1, imp * 1.35), 0.75);
      drawStarburst(ctx, cx, cy - 12, r * (0.35 + imp * 0.25), af, imp * 0.8, BOW_PALETTE.white);
      drawRippleRing(ctx, cx, cy + 4, r * easeOutCubic(imp), r * 0.65 * easeOutCubic(imp), BOW_PALETTE.white, 3.2 * af, af * 0.9);
    }
  }

  drawFloatParticles(ctx, fx.particles, elapsed, fade);
}

// Subtle foot indicator for enemies suffering slow/poison (never obscures monster sprite)
export function drawEnemySlowStatus(ctx, enemy, time, wSize, hSize) {
  if (!enemy || enemy.dead || !(enemy.slowTimer > 0)) return;
  const rx = Math.max(14, (wSize || 48) * 0.34);
  const ry = Math.max(6, rx * 0.4);
  const pulse = 0.48 + 0.22 * Math.sin(time * 4.5 + (enemy.id || 0));
  drawVenomMist(ctx, 0, (hSize || 52) * 0.32, rx * 1.15, ry * 1.35, pulse * 0.75);
  drawRippleRing(ctx, 0, (hSize || 52) * 0.33, rx, ry, BOW_PALETTE.mint, 1.3, pulse * 0.7);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 2; i++) {
    const cyc = (time * 0.85 + i * 0.5 + (enemy.id || 0) * 0.17) % 1;
    const mx = (i === 0 ? -1 : 1) * rx * 0.55 + Math.sin(time * 3 + i) * 3;
    const my = (hSize || 52) * 0.28 - cyc * 24;
    ctx.globalAlpha = Math.sin(cyc * Math.PI) * 0.75;
    ctx.fillStyle = i === 0 ? BOW_PALETTE.mint : BOW_PALETTE.lime;
    ctx.beginPath();
    ctx.arc(mx, my, 2.0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
