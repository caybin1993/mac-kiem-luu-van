// Lightweight 60 FPS Canvas 2D weapon evolution VFX module (zero external dependencies).
// Only renders when weaponLevel >= 6. Supports both single-call and back/front layered rendering.
export { FIST_VFX_ASSET_SPEC, createFistSkillVfx, drawFistSkillVfx, initFistVfxSprites } from './fistVfx.js';
export {
  BOW_SPRITE_ANGLE_OFFSET,
  BOW_BASIC_ANCHOR_DIST,
  BOW_BASIC_HEIGHT_OFFSET,
  BOW_BASIC_DRAW_SEC,
  BOW_BASIC_RECOIL_SEC,
  BOW_BASIC_HOLD_SEC,
  BOW_BASIC_RECOIL_PX,
  BOW_BASIC_ARROW_SPEED,
  BOW_VFX_ASSET_SPEC,
  BOW_PALETTE,
  createBowSkillVfx,
  drawBowSkillVfx,
  initBowVfxSprites,
  drawBowProjectileOverride,
  emitBowProjectileImpact,
  drawEnemySlowStatus,
  launchBowFlight,
  tickBowFlight,
  getBowBasicMuzzle,
  getBowFlightMuzzle,
  drawBowFlightShadow,
  drawBowFlightForeground
} from './bowVfx.js';
export {
  BRUSH_VFX_ASSETS,
  BRUSH_PALETTE,
  isCustomBrushSkill,
  createBrushSkillVfx,
  drawBrushSkillVfx,
  initBrushVfxSprites,
  drawBrushProjectileOverride,
  emitBrushProjectileImpact
} from './brushVfx.js';
const TAU = Math.PI * 2;

export const WEAPON_ELEMENT_PALETTES = Object.freeze({
  ice:       { name: 'Băng', core: '#e6fbff', main: '#5bd4ff', deep: '#166ec9', accent: '#a8f0ff', kind: 'frost' },
  fire:      { name: 'Hỏa',  core: '#fff2be', main: '#ff6e36', deep: '#bd2622', accent: '#ffb84d', kind: 'ember' },
  wood:      { name: 'Mộc',  core: '#ecffdf', main: '#5ce882', deep: '#1d8a4b', accent: '#a9ffbe', kind: 'petal' },
  lightning: { name: 'Lôi',  core: '#f7e6ff', main: '#bf78ff', deep: '#6a2bc9', accent: '#e0b3ff', kind: 'bolt' },
  metal:     { name: 'Kim',  core: '#fff9d6', main: '#ffd24d', deep: '#bf8014', accent: '#ffe994', kind: 'spark' }
});

export const WEAPON_VFX_TIERS = Object.freeze({
  6:  'Linh Khí',
  7:  'Thánh Khí',
  8:  'Long Hồn',
  9:  'Thần Binh',
  10: 'Vô Thượng'
});

const ELEMENT_MAP = {
  ice: 'ice', bang: 'ice', 'băng': 'ice', thuy: 'ice', 'thủy': 'ice', vu: 'ice', 'vũ': 'ice', water: 'ice', blue: 'ice',
  fire: 'fire', hoa: 'fire', 'hỏa': 'fire', huyet: 'fire', 'huyết': 'fire', red: 'fire',
  wood: 'wood', moc: 'wood', 'mộc': 'wood', phong: 'wood', wind: 'wood', green: 'wood',
  lightning: 'lightning', thunder: 'lightning', loi: 'lightning', 'lôi': 'lightning',
  mac: 'lightning', 'mặc': 'lightning', am: 'lightning', 'âm': 'lightning', sat: 'lightning', 'sát': 'lightning', purple: 'lightning',
  metal: 'metal', gold: 'metal', kim: 'metal', tho: 'metal', 'thổ': 'metal', yellow: 'metal'
};

export function resolveWeaponElement(elementType) {
  const key = String(elementType || 'metal').trim().toLowerCase();
  return WEAPON_ELEMENT_PALETTES[ELEMENT_MAP[key] || 'metal'];
}

function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hash(i, seed = 1) {
  const n = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}
function hexAlpha(hex, a) {
  return hex + Math.round(clamp(a) * 255).toString(16).padStart(2, '0');
}

function drawGlow(ctx, x, y, r, color, alpha) {
  if (r <= 1 || alpha <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexAlpha(color, alpha));
  g.addColorStop(0.45, hexAlpha(color, alpha * 0.4));
  g.addColorStop(1, hexAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawStar(ctx, x, y, s, color, alpha) {
  if (alpha <= 0.02 || s <= 0.5) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s * 0.24, -s * 0.24);
  ctx.lineTo(s, 0);
  ctx.lineTo(s * 0.24, s * 0.24);
  ctx.lineTo(0, s);
  ctx.lineTo(-s * 0.24, s * 0.24);
  ctx.lineTo(-s, 0);
  ctx.lineTo(-s * 0.24, -s * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFloatingParticles(ctx, x, y, r, t, lv, pal) {
  const count = lv >= 10 ? 12 : lv >= 9 ? 10 : lv >= 8 ? 8 : lv >= 7 ? 7 : 5;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const speed = 0.28 + hash(i, 3) * 0.34;
    const cycle = (t * speed + hash(i, 7)) % 1;
    const px = x + (hash(i, 11) - 0.5) * r * 1.48 + Math.sin(t * 2.2 + i * 1.7) * r * 0.14;
    const py = y + r * 0.62 - cycle * r * 1.38;
    const fade = Math.sin(cycle * Math.PI);
    const sz = (0.85 + hash(i, 17) * (lv >= 9 ? 1.35 : 1.0)) * (0.65 + 0.45 * fade);
    ctx.globalAlpha = clamp(fade * (lv >= 9 ? 0.52 : 0.40));
    ctx.fillStyle = i % 3 === 0 ? pal.core : pal.main;
    ctx.beginPath();
    ctx.arc(px, py, sz, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawEnergyRibbons(ctx, x, y, r, t, lv, pal) {
  const ribbonCount = lv >= 10 ? 2 : 1;
  ctx.save();
  ctx.lineCap = 'round';
  for (let k = 0; k < ribbonCount; k++) {
    const phase = t * (1.7 + k * 0.4) + k * (TAU / ribbonCount);
    const span = 1.65 + (lv >= 10 ? 0.45 : 0);
    const radX = r * (0.72 + k * 0.13);
    const radY = r * (0.32 + k * 0.06);
    ctx.strokeStyle = k === 0 ? pal.main : pal.accent;
    ctx.lineWidth = lv >= 10 ? 1.4 : 1.1;
    ctx.globalAlpha = lv >= 9 ? 0.36 : 0.28;
    ctx.beginPath();
    for (let s = 0; s <= 12; s++) {
      const u = s / 12;
      const a = phase + u * span;
      const px = x + Math.cos(a) * radX;
      const py = y + Math.sin(a) * radY + Math.sin(a * 2 - t * 2.5) * r * 0.10;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // Subtle tip highlight
    const ea = phase + span;
    const tx = x + Math.cos(ea) * radX;
    const ty = y + Math.sin(ea) * radY + Math.sin(ea * 2 - t * 2.5) * r * 0.10;
    drawStar(ctx, tx, ty, lv >= 9 ? 2.6 : 2.0, pal.core, 0.52);
  }
  ctx.restore();
}

function drawSparkles(ctx, x, y, r, t, lv, pal) {
  const count = lv >= 10 ? 5 : lv >= 9 ? 4 : 3;
  for (let i = 0; i < count; i++) {
    const blink = Math.pow(Math.max(0, Math.sin(t * (3.1 + hash(i, 21) * 2.2) + i * 2.4)), 4);
    if (blink < 0.14) continue;
    const a = hash(i, 29) * TAU + t * 0.25;
    const rr = r * (0.58 + hash(i, 31) * 0.42);
    drawStar(ctx, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.84, (1.8 + hash(i, 37) * 1.8) * (0.7 + 0.4 * blink), pal.core, blink * 0.58);
  }
}

function drawElementalAura(ctx, x, y, r, t, lv, pal) {
  ctx.save();
  if (pal.kind === 'bolt') {
    const bolts = lv >= 10 ? 3 : 2;
    ctx.strokeStyle = pal.core;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < bolts; i++) {
      const pulse = Math.max(0, Math.sin(t * 7.5 + i * 2.3));
      if (pulse < 0.32) continue;
      const baseA = hash(Math.floor(t * 6) + i, 41) * TAU;
      const r0 = r * 0.22;
      const r1 = r * (0.85 + (lv >= 10 ? 0.22 : 0));
      ctx.globalAlpha = pulse * 0.82;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(baseA) * r0, y + Math.sin(baseA) * r0);
      for (let s = 1; s < 4; s++) {
        const u = s / 4;
        const j = (hash(s + Math.floor(t * 14), i + 7) - 0.5) * 0.42;
        ctx.lineTo(x + Math.cos(baseA + j) * (r0 + (r1 - r0) * u), y + Math.sin(baseA + j) * (r0 + (r1 - r0) * u));
      }
      ctx.lineTo(x + Math.cos(baseA) * r1, y + Math.sin(baseA) * r1);
      ctx.stroke();
    }
  } else if (pal.kind === 'petal') {
    const petals = lv >= 10 ? 8 : 5;
    for (let i = 0; i < petals; i++) {
      const a = t * 1.4 + i * (TAU / petals);
      const rr = r * (0.5 + 0.34 * ((t * 0.5 + i * 0.27) % 1));
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr * 0.72 - 4;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a + Math.PI * 0.35);
      ctx.globalAlpha = 0.68;
      ctx.fillStyle = i % 2 ? pal.main : pal.accent;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.6, 1.8, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else if (pal.kind === 'ember') {
    const streaks = lv >= 10 ? 7 : 5;
    ctx.strokeStyle = pal.accent;
    ctx.lineCap = 'round';
    for (let i = 0; i < streaks; i++) {
      const cy = (t * (0.85 + hash(i, 51) * 0.5) + hash(i, 53)) % 1;
      const px = x + (hash(i, 59) - 0.5) * r * 1.2 + Math.sin(t * 4 + i) * 4;
      const py = y + r * 0.45 - cy * r * 1.1;
      ctx.globalAlpha = Math.sin(cy * Math.PI) * 0.78;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.sin(t * 5 + i) * 2.5, py + 7);
      ctx.stroke();
    }
  } else if (pal.kind === 'frost') {
    const wisps = lv >= 10 ? 6 : 4;
    for (let i = 0; i < wisps; i++) {
      const a = t * 1.25 + i * (TAU / wisps);
      const rr = r * 0.66;
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr * 0.78;
      drawGlow(ctx, px, py, r * 0.28, pal.main, 0.24);
      drawStar(ctx, px, py, 3.2, pal.core, 0.75);
    }
  } else {
    // metal / gold aura trail
    const rays = lv >= 10 ? 6 : 4;
    for (let i = 0; i < rays; i++) {
      const a = t * 1.7 + i * (TAU / rays);
      ctx.globalAlpha = 0.48;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.68, a, a + 0.55);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawRuneCircle(ctx, x, y, radius, rot, color, coreColor, alpha, runes = 8) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = clamp(alpha);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = coreColor;
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.85, 0, TAU);
  ctx.stroke();

  for (let i = 0; i < runes; i++) {
    const a = (i / runes) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.85, Math.sin(a) * radius * 0.85);
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSupremeSpiritAura(ctx, x, y, r, t, pal) {
  // Subtle counter-spiraling energy ribbons behind/around the outer edge so the weapon stays clear.
  ctx.save();
  ctx.lineCap = 'round';
  for (let s = 0; s < 2; s++) {
    const dir = s === 0 ? 1 : -1;
    const base = t * 1.9 * dir + s * Math.PI;
    ctx.strokeStyle = s === 0 ? pal.main : pal.core;
    ctx.lineWidth = s === 0 ? 1.8 : 1.2;
    ctx.globalAlpha = s === 0 ? 0.34 : 0.42;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const a = base + u * Math.PI * 1.55 * dir;
      const rr = r * (0.62 + u * 0.38);
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr * 0.54 - (u - 0.5) * r * 0.22;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    const ha = base + Math.PI * 1.55 * dir;
    drawStar(ctx, x + Math.cos(ha) * r * 1.0, y + Math.sin(ha) * r * 0.54 - r * 0.11, 3.1, pal.core, 0.55);
  }

  // Gentle periodic light flash rays around outer edge
  const flash = Math.pow(Math.max(0, Math.sin(t * 2.4)), 12);
  if (flash > 0.12) {
    ctx.translate(x, y);
    ctx.globalAlpha = flash * 0.28;
    ctx.strokeStyle = pal.core;
    ctx.lineWidth = 1.0;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + t * 0.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65);
      ctx.lineTo(Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Renders dynamic elemental evolution VFX around a weapon icon/sprite.
 * Activates only when level >= 6 (Lv.6 Linh Khí -> Lv.10 Vô Thượng).
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x - Center X
 * @param {number} y - Center Y
 * @param {number} level - Weapon level (1..10)
 * @param {string} elementType - Element name (ice/fire/wood/lightning/metal or Vietnamese school elem)
 * @param {object} [opts] - Optional { size, time, layer: 'both' | 'back' | 'front' }
 */
export function renderWeaponVFX(ctx, x, y, level, elementType, opts = {}) {
  const lv = Math.floor(Number(level) || 1);
  if (!ctx || lv < 6) return false;

  const pal = resolveWeaponElement(elementType);
  const size = opts.size || 52;
  const r = size * 0.62;
  const t = opts.time !== undefined
    ? opts.time
    : (typeof performance === 'object' && performance.now ? performance.now() : Date.now()) * 0.001;
  const layer = opts.layer || 'both';
  const pulse = 0.78 + 0.22 * Math.sin(t * (lv >= 10 ? 3.8 : 2.8));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  if (layer === 'back' || layer === 'both') {
    // Lv.6+: Delicate breathing outer glow so the weapon art remains razor-sharp
    const glowR = r * (lv >= 10 ? 1.42 : lv >= 9 ? 1.30 : lv >= 8 ? 1.18 : lv >= 7 ? 1.08 : 0.98) * (0.95 + 0.07 * pulse);
    const glowA = (lv >= 10 ? 0.26 : lv >= 9 ? 0.22 : lv >= 8 ? 0.18 : lv >= 7 ? 0.15 : 0.12) * pulse;
    drawGlow(ctx, x, y, glowR, pal.deep, glowA * 0.65);
    drawGlow(ctx, x, y, glowR * 0.72, pal.main, glowA);

    // Lv.9: 1 subtle rotating rune circle; Lv.10: 2 subtle counter-rotating rune circles framing the weapon
    if (lv >= 9) {
      drawRuneCircle(ctx, x, y, r * 0.95, t * 0.58, pal.main, pal.core, lv >= 10 ? 0.36 : 0.28, 8);
    }
    if (lv >= 10) {
      drawRuneCircle(ctx, x, y, r * 1.14, -t * 0.42, pal.accent, pal.core, 0.30, 12);
    }
  }

  if (layer === 'front' || layer === 'both') {
    // Lv.6+: Floating particles drifting upward
    drawFloatingParticles(ctx, x, y, r, t, lv, pal);

    // Lv.7+: Energy ribbons/wisps + random sparkle stars
    if (lv >= 7) {
      drawEnergyRibbons(ctx, x, y, r, t, lv, pal);
      drawSparkles(ctx, x, y, r, t, lv, pal);
    }

    // Lv.8+: Strong elemental emanation & aura trail
    if (lv >= 8) {
      drawElementalAura(ctx, x, y, r, t, lv, pal);
    }

    // Lv.10: Dual energy spirit aura (dragon/phoenix coil) + periodic flash rays
    if (lv >= 10) {
      drawSupremeSpiritAura(ctx, x, y, r, t, pal);
    }
  }

  ctx.restore();
  return true;
}
