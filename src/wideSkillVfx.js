// Wide-Spreading Elemental Skill VFX ("Chiêu Thức Lan Rộng")
// Layered Canvas 2D renderer: Overhead Translucent Weapon Manifestation + Ground Formation + Multi-Point Bursts + Drifting Particles.
// Supports: fan, sword, blade, spear, staff, brush, scythe. (fist & bow use dedicated custom VFX modules)

const TAU = Math.PI * 2;
const MAX_PARTICLES = 18;
const SUPPORTED_WIDE_WEAPONS = new Set(['fan', 'sword', 'blade', 'spear', 'staff', 'brush', 'scythe']);

const _glowByColor = new Map();

function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOutCubic(t) { const x = 1 - clamp(t); return 1 - x * x * x; }
function easeInQuad(t) { const x = clamp(t); return x * x; }
function hash(i, s = 1) {
  const n = Math.sin(i * 127.1 + s * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function getColorGlow(hex) {
  if (typeof document === 'undefined') return null;
  if (_glowByColor.has(hex)) return _glowByColor.get(hex);
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const gctx = c.getContext('2d');
  if (gctx) {
    const g = gctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.28, hex);
    g.addColorStop(0.7, hex + '44');
    g.addColorStop(1, hex + '00');
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, 64, 64);
  }
  _glowByColor.set(hex, c);
  return c;
}

function drawGlow(ctx, x, y, r, hex, alpha) {
  if (r <= 1 || alpha <= 0.01) return;
  const gc = getColorGlow(hex);
  if (!gc) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.drawImage(gc, x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function drawGroundRing(ctx, x, y, r, color, rot, alpha, doubleSq = true) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.62);
  ctx.globalAlpha = clamp(alpha);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.stroke();

  ctx.globalAlpha = clamp(alpha * 0.65);
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, TAU);
  ctx.stroke();

  if (doubleSq) {
    ctx.rotate(rot);
    const sq = r * 0.54;
    ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
  }
  ctx.restore();
}

function drawRipple(ctx, x, y, r, color, t, alpha) {
  if (t <= 0 || t >= 1 || alpha <= 0.01) return;
  const rad = Math.max(4, r * easeOutCubic(t));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.62);
  ctx.globalAlpha = clamp((1 - t) * alpha);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2 * (1 - t * 0.5);
  ctx.beginPath();
  ctx.arc(0, 0, rad, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5 * (1 - t * 0.5);
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.86, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function buildBurstPoints(cx, cy, r, points, count, seed) {
  const out = [];
  if (Array.isArray(points)) {
    for (let i = 0; i < Math.min(count, points.length); i++) {
      out.push({ x: points[i].x, y: points[i].y, delay: i * 0.045 });
    }
  }
  while (out.length < count) {
    const idx = out.length;
    const a = (idx / count) * TAU + (hash(idx, seed) - 0.5) * 0.55;
    const d = r * (0.28 + hash(idx + 11, seed) * 0.66);
    out.push({
      x: cx + Math.cos(a) * d,
      y: cy + Math.sin(a) * d * 0.68,
      delay: idx * 0.045
    });
  }
  return out;
}

function buildParticles(cx, cy, r, count, seed, colors) {
  const n = Math.min(MAX_PARTICLES, count);
  const arr = [];
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed) * TAU;
    const dist = (0.1 + hash(i + 7, seed) * 0.92) * r;
    arr.push({
      x: cx + Math.cos(a) * dist,
      y: cy + Math.sin(a) * dist * 0.68,
      vx: Math.cos(a) * (18 + hash(i + 17, seed) * 42) + (hash(i + 23, seed) - 0.5) * 28,
      vy: -24 - hash(i + 31, seed) * 48,
      size: 2.8 + hash(i + 41, seed) * 4.2,
      rot: hash(i + 53, seed) * TAU,
      color: colors[i % colors.length]
    });
  }
  return arr;
}

export function shouldSpawnWideSkillVfx(weaponId, skill, slotIdx = 0) {
  if (!SUPPORTED_WIDE_WEAPONS.has(weaponId)) return false;
  if (!skill) return false;
  if (skill.type === 'heal') return false;
  if (skill.type === 'advanced') return true;
  return slotIdx >= 1 || (skill.radius || 0) >= 120;
}

export function createWideSkillVfx(world, weaponId, skill, { x, y, sx, sy, angle = 0, radius = 150, points = [] } = {}) {
  const seed = Math.floor((world?.time || 1) * 881) + 29;
  const cx = Number.isFinite(x) ? x : (world?.player?.x || 0);
  const cy = Number.isFinite(y) ? y : (world?.player?.y || 0);
  const px = Number.isFinite(sx) ? sx : (world?.player?.x || cx);
  const py = Number.isFinite(sy) ? sy : (world?.player?.y || cy);
  const r = Math.max(95, Number(radius) || Number(skill?.radius) || 150);
  const isGrand = Boolean(skill?.legend || skill?.type === 'advanced' || r >= 165);
  const life = isGrand ? 1.15 : 0.78;
  const burstCount = isGrand ? 7 : 5;

  const palettes = {
    fan: ['#ff9ed8', '#ffd8f0', '#9ef5e4'],
    sword: ['#7ceeff', '#ffe58f', '#ffffff'],
    blade: ['#ff6e36', '#ffd24d', '#ff3b30'],
    spear: ['#ffd866', '#c68cff', '#ffffff'],
    bow: ['#6ef09c', '#c8ff8c', '#45d4b8'],
    staff: ['#63d2ff', '#c2f3ff', '#4f8dff'],
    brush: ['#1d2333', '#ffd24d', '#8da0b8'],
    scythe: ['#e62e4d', '#ff7a8a', '#7a0c24']
  };

  const pal = palettes[weaponId] || ['#ffd24d', '#ffffff', '#7ceeff'];
  return {
    type: 'wideSkillVfx',
    weaponId,
    x: cx,
    y: cy,
    sx: px,
    sy: py,
    angle,
    radius: r,
    isGrand,
    seed,
    life,
    maxLife: life,
    pal,
    bursts: buildBurstPoints(cx, cy, r, points, burstCount, seed),
    particles: buildParticles(cx, cy, r, isGrand ? 18 : 12, seed + 43, pal)
  };
}

function drawOverheadFan(ctx, x, y, elapsed, alpha) {
  ctx.save();
  ctx.translate(x, y - 48);
  const sweep = -0.75 + easeOutCubic(clamp(elapsed / 0.42)) * 1.15;
  ctx.rotate(sweep);
  ctx.globalAlpha = clamp(alpha * 0.85);
  const r = 56;
  // Translucent peach-cyan folding fan arc
  const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, r);
  grad.addColorStop(0, 'rgba(158, 245, 228, 0.82)');
  grad.addColorStop(0.52, 'rgba(255, 168, 218, 0.82)');
  grad.addColorStop(1, 'rgba(255, 232, 246, 0.92)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, -Math.PI * 0.82, -Math.PI * 0.18);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#fff5fb';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Fan ribs
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.75)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i++) {
    const a = lerp(-Math.PI * 0.82, -Math.PI * 0.18, i / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWindRibbons(ctx, x, y, r, elapsed, alpha) {
  ctx.save();
  ctx.translate(x, y - 8);
  ctx.globalAlpha = clamp(alpha * 0.72);
  for (let i = 0; i < 3; i++) {
    const a0 = elapsed * 5.2 + (i * TAU) / 3;
    ctx.strokeStyle = i % 2 === 0 ? '#9ef5e4' : '#ffb8e4';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 28 + i * 14, 16 + i * 8, 0.18 * i, a0, a0 + 1.55);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWideSkillVfx(ctx, fx, layer = 'front', player = null) {
  if (!fx || fx.type !== 'wideSkillVfx') return;
  const elapsed = Math.max(0, fx.maxLife - fx.life);
  const prog = clamp(elapsed / fx.maxLife);
  const fade = clamp(fx.life / Math.min(0.28, fx.maxLife * 0.35));
  const cx = fx.x;
  const cy = fx.y;
  const px = player ? player.x : fx.sx;
  const py = player ? player.y : fx.sy;
  const r = fx.radius;

  // === GROUND LAYER ===
  if (layer === 'ground') {
    if (fx.weaponId === 'sword' || fx.weaponId === 'staff' || fx.weaponId === 'spear' || fx.weaponId === 'scythe') {
      drawGroundRing(ctx, cx, cy, r * (0.72 + prog * 0.28), fx.pal[0], elapsed * 1.4, fade * 0.82, true);
    } else if (fx.weaponId === 'fan' || fx.weaponId === 'bow' || fx.weaponId === 'blade') {
      drawGroundRing(ctx, cx, cy, r * (0.65 + prog * 0.35), fx.pal[0], -elapsed * 1.1, fade * 0.55, false);
    } else if (fx.weaponId === 'brush') {
      // Ink wash circle + golden seal ring on ground
      drawGroundRing(ctx, cx, cy, r * 0.88, '#ffd24d', elapsed * 0.8, fade * 0.75, true);
    }

    // Concentric ripples at every multi-target burst point
    for (let i = 0; i < fx.bursts.length; i++) {
      const b = fx.bursts[i];
      const bt = clamp((elapsed - b.delay) / 0.42);
      if (bt > 0 && bt < 1) {
        drawRipple(ctx, b.x, b.y, fx.isGrand ? 42 : 30, fx.pal[0], bt, fade * 0.85);
      }
    }
    return;
  }

  // === FRONT LAYER ===
  if (fx.weaponId === 'fan') {
    // 1. Giant glowing peach-blossom fan overhead + swirling wind ribbons around caster
    drawOverheadFan(ctx, px, py, elapsed, fade);
    drawWindRibbons(ctx, px, py, r, elapsed, fade);

    // 2. Multi-point vertical white wind funnels + pink blossom bursts across the AoE
    for (let i = 0; i < fx.bursts.length; i++) {
      const b = fx.bursts[i];
      const bt = clamp((elapsed - b.delay) / 0.52);
      if (bt <= 0 || bt >= 1) continue;
      const bAlpha = (1 - bt) * fade;
      // Vertical white wind funnel
      ctx.save();
      ctx.globalAlpha = bAlpha * 0.65;
      const grad = ctx.createLinearGradient(b.x, b.y - 68, b.x, b.y + 8);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.55, 'rgba(255,232,248,0.88)');
      grad.addColorStop(1, 'rgba(158,245,228,0.2)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(b.x - 16 - bt * 10, b.y - 64);
      ctx.lineTo(b.x + 16 + bt * 10, b.y - 64);
      ctx.lineTo(b.x + 7, b.y + 6);
      ctx.lineTo(b.x - 7, b.y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Pink blossom burst core
      drawGlow(ctx, b.x, b.y - 12, 26 + bt * 20, '#ff9ed8', bAlpha * 0.9);
      ctx.save();
      ctx.translate(b.x, b.y - 12);
      ctx.rotate(bt * 3.2 + i);
      ctx.globalAlpha = bAlpha;
      ctx.fillStyle = '#ffd8f0';
      for (let p = 0; p < 5; p++) {
        const pa = (p * TAU) / 5;
        ctx.beginPath();
        ctx.ellipse(Math.cos(pa) * (8 + bt * 14), Math.sin(pa) * (8 + bt * 14), 6.5, 3.2, pa, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (fx.weaponId === 'sword') {
    // Rain of giant glowing spirit swords with vertical light pillars
    for (let i = 0; i < fx.bursts.length; i++) {
      const b = fx.bursts[i];
      const bt = clamp((elapsed - b.delay) / 0.36);
      if (bt <= 0) continue;
      const fall = clamp(bt / 0.45);
      const sySword = lerp(b.y - 150, b.y - 6, easeInQuad(fall));
      const bAlpha = (bt < 0.45 ? 0.95 : clamp(1 - (bt - 0.45) / 0.55)) * fade;
      // Vertical light beam
      ctx.save();
      ctx.globalAlpha = bAlpha * 0.42;
      ctx.fillStyle = '#7ceeff';
      ctx.fillRect(b.x - 4, sySword - 65, 8, 70);
      // Giant spirit sword silhouette
      ctx.globalAlpha = bAlpha;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7ceeff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(b.x, sySword + 14);
      ctx.lineTo(b.x - 5, sySword - 26);
      ctx.lineTo(b.x + 5, sySword - 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe58f';
      ctx.fillRect(b.x - 10, sySword - 29, 20, 4);
      ctx.restore();
      if (fall >= 0.9) drawGlow(ctx, b.x, b.y, 30, '#7ceeff', bAlpha * 0.8);
    }
  } else if (fx.weaponId === 'blade') {
    // Multi-point Meteor Fireballs & yellow-core orange explosions
    for (let i = 0; i < fx.bursts.length; i++) {
      const b = fx.bursts[i];
      const bt = clamp((elapsed - b.delay) / 0.45);
      if (bt <= 0 || bt >= 1) continue;
      if (bt < 0.38) {
        const ft = easeInQuad(bt / 0.38);
        const mx = lerp(b.x - 70, b.x, ft);
        const my = lerp(b.y - 140, b.y, ft);
        ctx.save();
        ctx.strokeStyle = '#ff6e36';
        ctx.lineWidth = 6;
        ctx.globalAlpha = 0.85 * fade;
        ctx.beginPath();
        ctx.moveTo(mx - 24, my - 48);
        ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.restore();
        drawGlow(ctx, mx, my, 24, '#ffd24d', fade);
      } else {
        const et = (bt - 0.38) / 0.62;
        drawGlow(ctx, b.x, b.y - 6, 36 + et * 26, '#ff6e36', (1 - et) * fade);
        drawGlow(ctx, b.x, b.y - 6, 18 + et * 10, '#fff2b0', (1 - et) * fade);
      }
    }
  } else if (fx.weaponId === 'spear') {
    // Orbiting crescent lightning blades + chain bolts to every burst point
    ctx.save();
    ctx.globalAlpha = fade * 0.9;
    for (let i = 0; i < 4; i++) {
      const a = elapsed * 7.5 + (i * TAU) / 4;
      const ox = px + Math.cos(a) * 58;
      const oy = py - 10 + Math.sin(a) * 36;
      ctx.strokeStyle = i % 2 === 0 ? '#ffd866' : '#c68cff';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(ox, oy, 16, a - 0.7, a + 0.9);
      ctx.stroke();
    }
    for (let i = 0; i < fx.bursts.length; i++) {
      const b = fx.bursts[i];
      const bt = clamp((elapsed - b.delay) / 0.38);
      if (bt <= 0 || bt >= 1) continue;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6 * (1 - bt * 0.5);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y - 115);
      ctx.lineTo(b.x + (hash(i, fx.seed) - 0.5) * 26, b.y - 58);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      drawGlow(ctx, b.x, b.y, 28, '#ffd866', (1 - bt) * fade);
    }
    ctx.restore();
  } else if (fx.weaponId === 'bow') {
    // Volley of emerald spirit arrows + poison/leaf bursts
    for (let i = 0; i < fx.bursts.length; i++) {
      const b = fx.bursts[i];
      const bt = clamp((elapsed - b.delay) / 0.42);
      if (bt <= 0 || bt >= 1) continue;
      const ft = easeInQuad(clamp(bt / 0.4));
      const ax = lerp(b.x - 45, b.x, ft);
      const ay = lerp(b.y - 135, b.y, ft);
      ctx.save();
      ctx.globalAlpha = (1 - bt * 0.65) * fade;
      ctx.strokeStyle = '#6ef09c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ax - 12, ay - 36);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      ctx.restore();
      if (bt > 0.38) drawGlow(ctx, b.x, b.y, 28, '#6ef09c', (1 - bt) * fade);
    }
  } else if (fx.weaponId === 'staff') {
    // Swirling Water-Frost Dragon ribbon + icy burst pillars
    ctx.save();
    ctx.globalAlpha = fade * 0.85;
    ctx.strokeStyle = '#63d2ff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const a = elapsed * 5 + t * TAU * 1.1;
      const dr = r * (0.25 + t * 0.55);
      const wx = cx + Math.cos(a) * dr;
      const wy = cy - 16 + Math.sin(a) * dr * 0.56 - Math.sin(t * Math.PI) * 28;
      if (s === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < fx.bursts.length; i++) {
      const b = fx.bursts[i];
      const bt = clamp((elapsed - b.delay) / 0.48);
      if (bt > 0 && bt < 1) drawGlow(ctx, b.x, b.y - 8, 28, '#63d2ff', (1 - bt) * fade);
    }
  } else if (fx.weaponId === 'brush') {
    // Sweeping sumi-e ink-wash arc + glowing golden seal
    ctx.save();
    ctx.translate(cx, cy - 10);
    ctx.globalAlpha = fade * 0.9;
    ctx.strokeStyle = '#121622';
    ctx.lineWidth = 14 * (1 - prog * 0.3);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, fx.angle - 1.2, fx.angle - 1.2 + easeOutCubic(prog) * 2.6);
    ctx.stroke();
    ctx.strokeStyle = '#ffd24d';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
    drawGlow(ctx, cx, cy - 10, 38, '#ffd24d', fade * 0.72);
  } else if (fx.weaponId === 'scythe') {
    // Sweeping blood-moon crescent + crimson spires at burst points
    ctx.save();
    ctx.translate(cx, cy - 8);
    ctx.globalAlpha = fade * 0.9;
    ctx.strokeStyle = '#e62e4d';
    ctx.lineWidth = 9 * (1 - prog * 0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.78, r * 0.48, 0, elapsed * 6, elapsed * 6 + 2.4);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < fx.bursts.length; i++) {
      const b = fx.bursts[i];
      const bt = clamp((elapsed - b.delay) / 0.45);
      if (bt > 0 && bt < 1) drawGlow(ctx, b.x, b.y - 10, 30, '#e62e4d', (1 - bt) * fade);
    }
  }

  // Drifting elemental particles across the wide AoE (petals / sparks / frost / ink)
  ctx.save();
  for (let i = 0; i < fx.particles.length; i++) {
    const pt = fx.particles[i];
    const x = pt.x + pt.vx * elapsed;
    const y = pt.y + pt.vy * elapsed;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pt.rot + elapsed * 4.2);
    ctx.globalAlpha = clamp(fade * 0.9);
    ctx.fillStyle = pt.color;
    if (fx.weaponId === 'fan' || fx.weaponId === 'bow') {
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, TAU);
      ctx.fill();
    } else {
      ctx.fillRect(-pt.size * 0.45, -pt.size * 0.45, pt.size * 0.9, pt.size * 0.9);
    }
    ctx.restore();
  }
  ctx.restore();
}
