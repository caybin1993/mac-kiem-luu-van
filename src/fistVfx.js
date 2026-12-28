// Thần Quyền / Cự Chưởng Phá Thiên — VFX Choreography & Sprite/Canvas2D Hybrid Renderer
// Tông màu Thổ - Kim: #e5b363, #ffd24d, #ffcf6b, khe nứt nâu sậm & linh khí ngọc-vàng.

const TAU = Math.PI * 2;
const MAX_RUBBLE_PER_FX = 18;

export const FIST_VFX_ASSET_SPEC = Object.freeze([
  { key: 'fist_spirit', file: 'fist_spirit.png', size: '256x64', grid: '4x1 (64x64/frame)', desc: 'Nắm đấm khí kình hoàng kim (4 frame hoạt ảnh)' },
  { key: 'palm_seal', file: 'palm_seal.png', size: '256x64', grid: '4x1 (64x64/frame)', desc: 'Đại Chưởng Ấn / Cự Thủ cổ đại khắc phù văn (4 frame)' },
  { key: 'earth_rune', file: 'earth_rune.png', size: '128x128', grid: '1x1', desc: 'Trận đồ phù văn hệ Thổ xoay tròn trên mặt đất' },
  { key: 'earth_cracks', file: 'earth_cracks.png', size: '256x64', grid: '4x1 (64x64/frame)', desc: 'Khe nứt đất đá phát sáng nham-vàng (4 frame)' },
  { key: 'golden_bell', file: 'golden_bell.png', size: '128x128', grid: '1x1', desc: 'Thổ Linh Kim Chung trong suốt có phù văn' },
  { key: 'rubble_shards', file: 'rubble_shards.png', size: '128x32', grid: '4x1 (32x32/frame)', desc: 'Mảnh đá vỡ & tia linh khí ngọc-vàng (4 frame)' }
]);

const _sprites = {};
let _manifestLoaded = false;
let _glowCache = null;

function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOutCubic(t) { const x = 1 - clamp(t); return 1 - x * x * x; }
function easeInQuad(t) { const x = clamp(t); return x * x; }
function hash(i, s = 1) {
  const n = Math.sin(i * 127.1 + s * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function initFistVfxSprites() {
  if (_manifestLoaded || typeof window === 'undefined' || typeof fetch !== 'function' || typeof Image === 'undefined') return;
  _manifestLoaded = true;
  fetch('assets/vfx/fist/manifest.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const map = data?.sprites;
      if (!map || typeof map !== 'object') return;
      for (const spec of FIST_VFX_ASSET_SPEC) {
        const rel = map[spec.key];
        if (!rel) continue;
        const img = new Image();
        img.onload = () => { _sprites[spec.key] = img; };
        img.src = `assets/vfx/fist/${rel}`;
      }
    })
    .catch(() => {});
}

function getGlowCanvas() {
  if (_glowCache || typeof document === 'undefined') return _glowCache;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const gctx = c.getContext('2d');
  if (gctx) {
    const g = gctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(255, 244, 195, 0.95)');
    g.addColorStop(0.38, 'rgba(255, 207, 107, 0.52)');
    g.addColorStop(0.72, 'rgba(229, 179, 99, 0.18)');
    g.addColorStop(1, 'rgba(229, 179, 99, 0)');
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, 64, 64);
  }
  _glowCache = c;
  return _glowCache;
}

function drawCachedGlow(ctx, x, y, r, alpha) {
  if (r <= 1 || alpha <= 0.01) return;
  const gc = getGlowCanvas();
  if (!gc) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.drawImage(gc, x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function drawSpriteFrame(ctx, key, frameIdx, frames, x, y, angle, size, alpha) {
  const img = _sprites[key];
  if (!img || !img.complete || img.naturalWidth <= 0) return false;
  const fw = img.naturalWidth / Math.max(1, frames);
  const fh = img.naturalHeight;
  const fi = ((frameIdx % frames) + frames) % frames;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(img, fi * fw, 0, fw, fh, -size * 0.5, -size * 0.5, size, size);
  ctx.restore();
  return true;
}

function makeRubble(count, cx, cy, maxR, seed, upward = 75) {
  const n = Math.min(MAX_RUBBLE_PER_FX, count);
  const list = [];
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed) * TAU;
    const dist = (0.15 + hash(i + 13, seed) * 0.8) * maxR;
    const isQi = i % 3 === 0;
    list.push({
      sx: cx + Math.cos(a) * dist * 0.35,
      sy: cy + Math.sin(a) * dist * 0.22,
      vx: Math.cos(a) * (32 + hash(i + 7, seed) * 85),
      vy: Math.sin(a) * (18 + hash(i + 19, seed) * 50) - upward * (0.6 + hash(i + 29, seed) * 0.6),
      g: isQi ? 45 : 190,
      size: isQi ? 3.2 : 3.5 + hash(i + 37, seed) * 4.5,
      rot: hash(i + 41, seed) * TAU,
      isQi
    });
  }
  return list;
}

function drawRubble(ctx, list, tSec, alpha) {
  if (!list?.length || alpha <= 0.01) return;
  ctx.save();
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    const x = p.sx + p.vx * tSec;
    const y = p.sy + p.vy * tSec + 0.5 * p.g * tSec * tSec;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.rot + tSec * (p.isQi ? 4 : 6));
    ctx.globalAlpha = clamp(alpha);
    if (p.isQi) {
      ctx.fillStyle = i % 2 === 0 ? '#7ef0be' : '#ffe48a';
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.7, 0);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.7, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = i % 2 === 0 ? '#5b4129' : '#8a623c';
      ctx.strokeStyle = '#e5b363';
      ctx.lineWidth = 0.8;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.4, p.size, p.size * 0.8);
      ctx.strokeRect(-p.size * 0.5, -p.size * 0.4, p.size, p.size * 0.8);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawEarthFormation(ctx, x, y, radius, rot, alpha, innerPulse = 1) {
  if (alpha <= 0.01) return;
  if (drawSpriteFrame(ctx, 'earth_rune', 0, 1, x, y, rot, radius * 2, alpha * 0.85)) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.62);
  ctx.globalAlpha = clamp(alpha);
  ctx.strokeStyle = '#ffd24d';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(229, 179, 99, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.84, 0, TAU);
  ctx.stroke();

  ctx.rotate(rot);
  const sq = radius * 0.58 * innerPulse;
  ctx.strokeStyle = '#ffcf6b';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
  ctx.restore();
}

function drawGroundCracks(ctx, x, y, radius, seed, expandT, alpha) {
  if (alpha <= 0.01) return;
  const f = Math.min(3, Math.floor(clamp(expandT) * 4));
  if (drawSpriteFrame(ctx, 'earth_cracks', f, 4, x, y, 0, radius * 1.9, alpha)) return;
  const arms = 7;
  const reach = radius * clamp(expandT);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.62);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < arms; i++) {
    const baseA = (i / arms) * TAU + (hash(i, seed) - 0.5) * 0.45;
    const len = reach * (0.68 + hash(i + 5, seed) * 0.34);
    const midX = Math.cos(baseA + 0.16) * len * 0.52;
    const midY = Math.sin(baseA + 0.16) * len * 0.52;
    const endX = Math.cos(baseA - 0.08) * len;
    const endY = Math.sin(baseA - 0.08) * len;
    ctx.globalAlpha = clamp(alpha * 0.92);
    ctx.strokeStyle = '#3b2412';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(midX, midY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.globalAlpha = clamp(alpha);
    ctx.strokeStyle = '#ffcf6b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(midX, midY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpiritFist(ctx, x, y, angle, size, alpha, trailLen = 0) {
  if (alpha <= 0.01) return;
  if (trailLen > 4) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = clamp(alpha * 0.55);
    const grad = ctx.createLinearGradient(-trailLen, 0, 0, 0);
    grad.addColorStop(0, 'rgba(229, 179, 99, 0)');
    grad.addColorStop(1, 'rgba(255, 210, 77, 0.85)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-trailLen, -size * 0.24);
    ctx.lineTo(0, -size * 0.42);
    ctx.lineTo(0, size * 0.42);
    ctx.lineTo(-trailLen, size * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  drawCachedGlow(ctx, x, y, size * 0.85, alpha * 0.55);
  if (drawSpriteFrame(ctx, 'fist_spirit', 0, 4, x, y, angle, size, alpha)) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = clamp(alpha);
  const r = size * 0.44;
  // Metallic bronze-gold fist silhouette
  ctx.fillStyle = '#e5b363';
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = Math.max(1.4, size * 0.06);
  ctx.beginPath();
  ctx.roundRect(-r * 0.9, -r * 0.72, r * 1.65, r * 1.44, r * 0.35);
  ctx.fill();
  ctx.stroke();
  // Knuckle ridges
  ctx.fillStyle = '#ffd24d';
  for (let k = -1; k <= 1; k++) {
    ctx.beginPath();
    ctx.arc(r * 0.62, k * r * 0.42, r * 0.22, 0, TAU);
    ctx.fill();
  }
  // Thumb wrap
  ctx.fillStyle = '#b97b28';
  ctx.beginPath();
  ctx.roundRect(-r * 0.3, r * 0.35, r * 0.95, r * 0.44, r * 0.2);
  ctx.fill();
  ctx.restore();
}

function drawGreatPalm(ctx, x, y, angle, size, alpha) {
  if (alpha <= 0.01) return;
  drawCachedGlow(ctx, x, y, size * 0.9, alpha * 0.6);
  if (drawSpriteFrame(ctx, 'palm_seal', 0, 4, x, y, angle, size, alpha)) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = clamp(alpha);
  const s = size * 0.46;
  ctx.fillStyle = '#d99f45';
  ctx.strokeStyle = '#fff0b8';
  ctx.lineWidth = Math.max(1.5, size * 0.055);
  // Palm base
  ctx.beginPath();
  ctx.roundRect(-s * 0.65, -s * 0.45, s * 1.05, s * 1.05, s * 0.28);
  ctx.fill();
  ctx.stroke();
  // 4 fingers + thumb
  const fy = [-0.42, -0.15, 0.13, 0.4];
  const fl = [0.68, 0.85, 0.78, 0.6];
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.roundRect(s * 0.28, s * fy[i] - s * 0.1, s * fl[i], s * 0.2, s * 0.09);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.roundRect(-s * 0.25, s * 0.46, s * 0.52, s * 0.24, s * 0.1);
  ctx.fill();
  // Center rune circle on palm
  ctx.strokeStyle = '#7ef0be';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-s * 0.1, s * 0.06, s * 0.24, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawGoldenBell(ctx, x, y, radius, timeSec, alpha) {
  if (alpha <= 0.01) return;
  if (drawSpriteFrame(ctx, 'golden_bell', 0, 1, x, y - 10, 0, radius * 2.1, alpha)) return;
  ctx.save();
  ctx.translate(x, y - 8);
  ctx.globalAlpha = clamp(alpha);
  // Bell dome
  ctx.fillStyle = 'rgba(255, 210, 77, 0.18)';
  ctx.strokeStyle = '#ffd24d';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -4, radius * 0.68, Math.PI, 0, false);
  ctx.lineTo(radius * 0.78, radius * 0.48);
  ctx.ellipse(0, radius * 0.48, radius * 0.78, radius * 0.22, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rotating rune band
  ctx.strokeStyle = 'rgba(255, 245, 190, 0.85)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    const a = timeSec * 2.6 + (i * TAU) / 4;
    const rx = Math.cos(a) * radius * 0.64;
    const ry = radius * 0.22 + Math.sin(a) * radius * 0.14;
    ctx.beginPath();
    ctx.arc(rx, ry, 3.2, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

export function resolveFistSkillKind(skill) {
  const id = String(skill?.id || '');
  const name = String(skill?.name || '');
  if (id === 'fi1' || name.includes('Hỗn Nguyên Quyền')) return 'fi1_cone';
  if (id === 'fi2' || name.includes('Bàn Sơn Chấn Địa')) return 'fi2_slam';
  if (id === 'fi3' || name.includes('Thổ Linh Kim Chung')) return 'fi3_bell';
  if (id === 'fi4' || name.includes('Vạn Nhạc Quyền Phong')) return 'fi4_ult';
  if (name.includes('Sơn Hà Toái Quyền')) return 'son_ha_fan';
  if (name.includes('Sơn Linh Phá Địa')) return 'son_linh_field';
  if (name.includes('Địa Long Vỡ Núi')) return 'dia_long_3hit';
  if (name.includes('Thạch Tâm Chấn Mạch')) return 'thach_tam_guard';
  if (name.includes('Kim Cang Cự Linh')) return 'kim_cang_guard';
  if (name.includes('Cửu Nhạc Chấn Thiên')) return 'cuu_nhac_orbit';
  if (skill?.form === 'guard') return 'thach_tam_guard';
  if (skill?.form === 'orbit') return 'cuu_nhac_orbit';
  if (skill?.form === 'fan') return 'son_ha_fan';
  if (skill?.form === 'field') return 'son_linh_field';
  return 'fi2_slam';
}

export function createFistSkillVfx(world, skill, { x, y, sx, sy, angle = 0, radius = 135 } = {}) {
  initFistVfxSprites();
  const kind = resolveFistSkillKind(skill);
  const seed = Math.floor((world?.time || 1) * 997) + 17;
  const cx = Number.isFinite(x) ? x : (world?.player?.x || 0);
  const cy = Number.isFinite(y) ? y : (world?.player?.y || 0);
  const px = Number.isFinite(sx) ? sx : (world?.player?.x || cx);
  const py = Number.isFinite(sy) ? sy : (world?.player?.y || cy);
  const r = Number(radius) || Number(skill?.radius) || 135;

  const durMap = {
    fi1_cone: 0.42,
    son_ha_fan: 0.72,
    fi2_slam: 0.58,
    fi4_ult: 0.85,
    son_linh_field: 0.95,
    dia_long_3hit: 2.25,
    fi3_bell: 1.05,
    thach_tam_guard: Math.max(1.8, Number(skill?.guard) || 1.8),
    kim_cang_guard: Math.max(3.5, Number(skill?.guard) || 3.5),
    cuu_nhac_orbit: 1.35
  };

  const life = durMap[kind] || 0.7;
  const rubble = makeRubble(kind === 'dia_long_3hit' ? 18 : 12, cx, cy, r, seed);
  const rubble2 = kind === 'dia_long_3hit' ? makeRubble(16, cx, cy, r, seed + 71, 90) : null;

  return {
    type: 'fistSkillVfx',
    kind,
    x: cx,
    y: cy,
    sx: px,
    sy: py,
    angle,
    radius: r,
    seed,
    life,
    maxLife: life,
    rubble,
    rubble2,
    followPlayer: kind === 'fi3_bell' || kind === 'thach_tam_guard' || kind === 'kim_cang_guard' || kind === 'cuu_nhac_orbit',
    _worldRef: world,
    _shakenPhase2: false,
    _shakenPhase3: false
  };
}

export function drawFistSkillVfx(ctx, fx, layer = 'front', player = null) {
  if (!fx || fx.type !== 'fistSkillVfx') return;
  const elapsed = Math.max(0, fx.maxLife - fx.life);
  const prog = clamp(elapsed / fx.maxLife);
  const fade = clamp(fx.life / Math.min(0.28, fx.maxLife * 0.4));
  const cx = fx.followPlayer && player ? player.x : fx.x;
  const cy = fx.followPlayer && player ? player.y : fx.y;
  const r = fx.radius;

  // === GROUND LAYER (Shadows, Earth Formations, Ground Cracks) ===
  if (layer === 'ground') {
    if (fx.kind === 'fi2_slam') {
      const impT = clamp((elapsed - 0.12) / 0.35);
      if (elapsed < 0.14) {
        const sProg = elapsed / 0.12;
        ctx.save();
        ctx.fillStyle = `rgba(18, 12, 6, ${0.42 * sProg})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.35 * sProg, r * 0.2 * sProg, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 210, 77, ${0.7 * sProg})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.85, r * 0.52, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
      } else {
        drawGroundCracks(ctx, cx, cy, r * 0.95, fx.seed, impT * 1.4, fade);
      }
      return;
    }

    if (fx.kind === 'fi4_ult') {
      drawEarthFormation(ctx, cx, cy, r, elapsed * 1.6, fade * 0.8);
      if (elapsed >= 0.2) {
        drawGroundCracks(ctx, cx, cy, r * 0.95, fx.seed, (elapsed - 0.2) * 3.2, fade);
      }
      return;
    }

    if (fx.kind === 'son_linh_field') {
      drawEarthFormation(ctx, cx, cy, r, elapsed * 1.1, fade * 0.9);
      if (elapsed >= 0.15) {
        drawGroundCracks(ctx, cx, cy, r, fx.seed, (elapsed - 0.15) * 2.5, fade);
      }
      return;
    }

    if (fx.kind === 'dia_long_3hit') {
      drawEarthFormation(ctx, cx, cy, r, elapsed * 0.85, fade * 0.95, 1 + Math.sin(elapsed * 8) * 0.05);
      drawGroundCracks(ctx, cx, cy, r * (elapsed > 0.85 ? 1.04 : 0.82), fx.seed, elapsed * 2.2, fade);
      return;
    }

    if (fx.kind === 'son_ha_fan' && elapsed > 0.1) {
      drawGroundCracks(ctx, cx + Math.cos(fx.angle) * r * 0.55, cy + Math.sin(fx.angle) * r * 0.55, r * 0.6, fx.seed, (elapsed - 0.1) * 3.5, fade * 0.85);
      return;
    }

    if (fx.kind === 'thach_tam_guard' || fx.kind === 'kim_cang_guard') {
      const ringAlpha = fx.life < 0.4 ? (Math.sin(elapsed * 32) > 0 ? 0.9 : 0.3) : 0.85;
      drawEarthFormation(ctx, cx, cy + 4, fx.kind === 'kim_cang_guard' ? 54 : 42, elapsed * 1.4, ringAlpha * fade);
      if (elapsed < 0.45) {
        drawGroundCracks(ctx, cx, cy, r * 0.72, fx.seed, elapsed * 3, (1 - elapsed / 0.45) * 0.75);
      }
      return;
    }
    return;
  }

  // === FRONT LAYER (Fists, Palms, Kim Chung, Trails, Rubble) ===
  if (fx.kind === 'fi1_cone') {
    for (let i = 0; i < 3; i++) {
      const t0 = i * 0.08;
      const lt = clamp((elapsed - t0) / 0.18);
      if (elapsed < t0 || lt >= 1) continue;
      const spread = (i - 1) * 0.32;
      const a = fx.angle + spread;
      const dist = lerp(22, r * 0.95, easeOutCubic(lt));
      const x = fx.sx + Math.cos(a) * dist;
      const y = fx.sy - 10 + Math.sin(a) * dist;
      drawSpiritFist(ctx, x, y, a, 34 + i * 3, (1 - lt * 0.7) * fade, 38);
    }
    drawRubble(ctx, fx.rubble, elapsed, fade * 0.85);
    return;
  }

  if (fx.kind === 'son_ha_fan') {
    if (elapsed < 0.12) {
      const windUp = easeOutCubic(elapsed / 0.12);
      const bx = fx.sx - Math.cos(fx.angle) * 26;
      const by = fx.sy - 14 - Math.sin(fx.angle) * 26;
      drawGreatPalm(ctx, bx, by, fx.angle, 48 * windUp, 0.85);
      return;
    }
    const fanT = clamp((elapsed - 0.1) / 0.38);
    const count = 6;
    for (let i = 0; i < count; i++) {
      const a = fx.angle + ((i / (count - 1)) - 0.5) * 1.15;
      const d = lerp(28, r, easeOutCubic(fanT));
      const x = fx.sx + Math.cos(a) * d;
      const y = fx.sy - 10 + Math.sin(a) * d;
      drawSpiritFist(ctx, x, y, a, 42, (1 - fanT * 0.45) * fade, 62);
    }
    if (fanT > 0.65) {
      const shock = (fanT - 0.65) / 0.35;
      ctx.save();
      ctx.strokeStyle = '#fff5cc';
      ctx.lineWidth = 3.5 * (1 - shock * 0.5);
      ctx.globalAlpha = (1 - shock) * 0.9;
      ctx.beginPath();
      ctx.arc(fx.sx + Math.cos(fx.angle) * r * 0.75, fx.sy + Math.sin(fx.angle) * r * 0.75, r * 0.45 * shock + 16, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    drawRubble(ctx, fx.rubble, Math.max(0, elapsed - 0.12), fade);
    return;
  }

  if (fx.kind === 'fi2_slam') {
    if (elapsed < 0.12) {
      const drop = easeInQuad(elapsed / 0.12);
      const fy = lerp(cy - 140, cy - 14, drop);
      drawSpiritFist(ctx, cx, fy, Math.PI / 2, 68, 0.95, 48);
    } else {
      const imp = clamp((elapsed - 0.12) / 0.45);
      drawSpiritFist(ctx, cx, cy - 12, Math.PI / 2, 70, (1 - imp) * 0.85, 0);
      ctx.save();
      ctx.strokeStyle = '#ffd24d';
      ctx.lineWidth = 3.5 * (1 - imp);
      ctx.globalAlpha = (1 - imp) * 0.9;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * easeOutCubic(imp), r * 0.62 * easeOutCubic(imp), 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
      drawRubble(ctx, fx.rubble, elapsed - 0.12, fade);
    }
    return;
  }

  if (fx.kind === 'fi4_ult') {
    if (elapsed < 0.2) {
      const orbT = elapsed / 0.2;
      for (let i = 0; i < 4; i++) {
        const a = elapsed * 6 + (i * TAU) / 4;
        const fxX = cx + Math.cos(a) * r * 0.78;
        const fxY = cy - 26 + Math.sin(a) * r * 0.48;
        drawSpiritFist(ctx, fxX, fxY, Math.atan2(cy - fxY, cx - fxX), 36, 0.9 * orbT, 24);
      }
    } else {
      const diveT = clamp((elapsed - 0.2) / 0.24);
      if (diveT < 1) {
        for (let i = 0; i < 4; i++) {
          const a = 0.2 * 6 + (i * TAU) / 4;
          const fxX = lerp(cx + Math.cos(a) * r * 0.78, cx, easeInQuad(diveT));
          const fxY = lerp(cy - 26 + Math.sin(a) * r * 0.48, cy - 8, easeInQuad(diveT));
          drawSpiritFist(ctx, fxX, fxY, Math.atan2(cy - fxY, cx - fxX), 38, 0.95, 42);
        }
        drawSpiritFist(ctx, cx, lerp(cy - 170, cy - 12, easeInQuad(diveT)), Math.PI / 2, 82, 0.98, 70);
      } else {
        const burst = clamp((elapsed - 0.44) / 0.4);
        drawCachedGlow(ctx, cx, cy - 10, r * 0.95, (1 - burst) * 0.85);
        ctx.save();
        ctx.strokeStyle = '#ffcf6b';
        ctx.lineWidth = 4 * (1 - burst);
        ctx.globalAlpha = 1 - burst;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * easeOutCubic(burst), r * 0.62 * easeOutCubic(burst), 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
        drawRubble(ctx, fx.rubble, elapsed - 0.44, fade);
      }
    }
    return;
  }

  if (fx.kind === 'son_linh_field') {
    const pressT = clamp(elapsed / 0.26);
    const py = elapsed < 0.26 ? lerp(cy - 140, cy - 14, easeInQuad(pressT)) : cy - 14;
    drawGreatPalm(ctx, cx, py, Math.PI / 2, 78, fade * (elapsed < 0.26 ? 0.95 : 0.8));
    if (elapsed >= 0.22) {
      drawRubble(ctx, fx.rubble, elapsed - 0.22, fade);
    }
    return;
  }

  if (fx.kind === 'dia_long_3hit') {
    // Phase 1 (0 -> 0.85s): 7 outer spirit hands hover + colossal Divine Fist slams center
    const p1FistT = clamp(elapsed / 0.22);
    if (elapsed < 0.85) {
      const slamY = elapsed < 0.22 ? lerp(cy - 200, cy - 16, easeInQuad(p1FistT)) : cy - 16;
      drawSpiritFist(ctx, cx, slamY, Math.PI / 2, 98, clamp(1 - (elapsed - 0.22) / 0.65), elapsed < 0.22 ? 85 : 0);
      for (let i = 0; i < 7; i++) {
        const a = elapsed * 1.8 + (i * TAU) / 7;
        const hx = cx + Math.cos(a) * r * 0.82;
        const hy = cy - 44 + Math.sin(a) * r * 0.5;
        drawGreatPalm(ctx, hx, hy, Math.PI / 2, 42, 0.88);
      }
      if (elapsed >= 0.18) drawRubble(ctx, fx.rubble, elapsed - 0.18, 0.9);
      return;
    }

    // Phase 2 (0.85 -> 1.55s): 7 hands dive sequentially with 0.04s stagger
    if (elapsed < 1.55) {
      if (!fx._shakenPhase2 && fx._worldRef) {
        fx._shakenPhase2 = true;
        fx._worldRef.shake = Math.max(fx._worldRef.shake || 0, 7);
      }
      for (let i = 0; i < 7; i++) {
        const tLocal = elapsed - 0.85 - i * 0.04;
        const a = 0.85 * 1.8 + (i * TAU) / 7;
        const startX = cx + Math.cos(a) * r * 0.82;
        const startY = cy - 44 + Math.sin(a) * r * 0.5;
        const endX = cx + Math.cos(a + 0.25) * r * 0.45;
        const endY = cy + Math.sin(a + 0.25) * r * 0.28;
        if (tLocal < 0) {
          drawGreatPalm(ctx, startX, startY, Math.atan2(endY - startY, endX - startX), 44, 0.95);
        } else if (tLocal < 0.24) {
          const dt = easeInQuad(tLocal / 0.24);
          drawGreatPalm(ctx, lerp(startX, endX, dt), lerp(startY, endY, dt), Math.atan2(endY - startY, endX - startX), 46, 0.95);
        } else {
          const ringT = clamp((tLocal - 0.24) / 0.35);
          ctx.save();
          ctx.strokeStyle = '#ffd24d';
          ctx.lineWidth = 2.5 * (1 - ringT);
          ctx.globalAlpha = 1 - ringT;
          ctx.beginPath();
          ctx.ellipse(endX, endY, 44 * ringT + 10, 26 * ringT + 6, 0, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
      }
      return;
    }

    // Phase 3 (1.55 -> 2.25s): Qi pillar + Colossal Great Palm Seal pressing whole r=255
    if (!fx._shakenPhase3 && fx._worldRef) {
      fx._shakenPhase3 = true;
      fx._worldRef.shake = Math.max(fx._worldRef.shake || 0, 8);
    }
    const p3 = clamp((elapsed - 1.55) / 0.7);
    // Qi pillar
    ctx.save();
    ctx.globalAlpha = (1 - p3) * 0.72;
    const pil = ctx.createLinearGradient(cx - 48, cy, cx + 48, cy);
    pil.addColorStop(0, 'rgba(255, 210, 77, 0)');
    pil.addColorStop(0.5, 'rgba(255, 236, 158, 0.95)');
    pil.addColorStop(1, 'rgba(255, 210, 77, 0)');
    ctx.fillStyle = pil;
    ctx.fillRect(cx - 48, cy - 220, 96, 225);
    ctx.restore();

    const sealY = p3 < 0.35 ? lerp(cy - 180, cy - 12, easeInQuad(p3 / 0.35)) : cy - 12;
    drawGreatPalm(ctx, cx, sealY, Math.PI / 2, 132, (1 - p3 * 0.85));
    if (fx.rubble2) drawRubble(ctx, fx.rubble2, elapsed - 1.55, 1 - p3);
    return;
  }

  if (fx.kind === 'fi3_bell') {
    drawGoldenBell(ctx, cx, cy, 42, elapsed, fade * 0.88);
    // 2 curved spirit hands shielding both sides
    const handS = Math.sin(prog * Math.PI);
    drawGreatPalm(ctx, cx - 34, cy - 14, -0.35, 32, handS * 0.75 * fade);
    drawGreatPalm(ctx, cx + 34, cy - 14, Math.PI + 0.35, 32, handS * 0.75 * fade);
    return;
  }

  if (fx.kind === 'thach_tam_guard' || fx.kind === 'kim_cang_guard') {
    const isLegend = fx.kind === 'kim_cang_guard';
    const warnBlink = fx.life < 0.4 ? (Math.sin(elapsed * 32) > 0 ? 0.95 : 0.35) : 0.9;
    if (elapsed < 0.32) {
      const slam = clamp(elapsed / 0.22);
      const nFists = isLegend ? 2 : 3;
      for (let i = 0; i < nFists; i++) {
        const a = (i * TAU) / nFists + elapsed * 2;
        const dist = isLegend ? 46 : r * 0.55;
        drawSpiritFist(ctx, cx + Math.cos(a) * dist, lerp(cy - 80, cy - 8 + Math.sin(a) * 18, easeInQuad(slam)), Math.PI / 2, isLegend ? 68 : 44, (1 - slam * 0.3) * fade, 35);
      }
    }
    drawGoldenBell(ctx, cx, cy, isLegend ? 50 : 40, elapsed, warnBlink * fade);
    if (isLegend) {
      for (let i = 0; i < 3; i++) {
        const a = elapsed * 2.2 + (i * TAU) / 3;
        drawGreatPalm(ctx, cx + Math.cos(a) * 44, cy - 18 + Math.sin(a) * 24, a + Math.PI / 2, 26, warnBlink * 0.78);
      }
    } else {
      drawGreatPalm(ctx, cx, cy - 28, Math.PI / 2, 46, warnBlink * 0.36);
    }
    return;
  }

  if (fx.kind === 'cuu_nhac_orbit') {
    const speed = 3.2 + prog * 4.5;
    const reach = prog > 0.72 ? lerp(r * 0.68, r * 0.96, (prog - 0.72) / 0.28) : r * 0.66;
    for (let i = 0; i < 9; i++) {
      const a = elapsed * speed + (i * TAU) / 9;
      const fxX = cx + Math.cos(a) * reach;
      const fxY = cy - 12 + Math.sin(a) * reach * 0.62;
      drawSpiritFist(ctx, fxX, fxY, a + Math.PI / 2, 34, fade * 0.92, 46);
    }
    drawRubble(ctx, fx.rubble, elapsed, fade * 0.75);
  }
}
