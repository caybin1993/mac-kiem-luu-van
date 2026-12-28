// Lightweight, viewport-culled atmospheric VFX for hunting maps (60 FPS, zero deps)
const TAU = Math.PI * 2;
const fract = (x) => x - Math.floor(x);

const BIOME_THEME = {
  tea:     { motif: 'teaBlossom', color: '#fff9ec', accent: '#ffd966', pink: '#ffd2dc', ray: 'rgba(255, 248, 214, 0.065)', mist: 'rgba(218, 244, 224, 0.08)' },
  pine:    { motif: 'leaf',    color: '#b6df8a', accent: '#ffd58f', ray: 'rgba(255, 212, 148, 0.065)', mist: 'rgba(218, 196, 148, 0.06)' },
  marsh:   { motif: 'wisp',    color: '#7ef7d6', accent: '#99c9ff', ray: 'rgba(116, 224, 212, 0.045)', mist: 'rgba(72, 150, 140, 0.09)' },
  sakura:  { motif: 'petal',   color: '#ffb7d5', accent: '#ffe1ef', ray: 'rgba(255, 196, 218, 0.06)', mist: 'rgba(255, 170, 206, 0.065)' },
  echo:    { motif: 'crystal', color: '#9fd0ff', accent: '#d8c4ff', ray: 'rgba(130, 176, 255, 0.045)', mist: 'rgba(74, 112, 168, 0.085)' },
  valley:  { motif: 'wisp',    color: '#88f5e0', accent: '#c0d6e8', ray: 'rgba(128, 192, 184, 0.04)', mist: 'rgba(58, 96, 94, 0.095)' },
  ink:     { motif: 'spark',   color: '#a8d6ff', accent: '#d8e4ff', ray: 'rgba(148, 176, 224, 0.04)', mist: 'rgba(70, 82, 112, 0.09)' },
  mine:    { motif: 'ember',   color: '#ffb65c', accent: '#ffe49e', ray: 'rgba(255, 178, 96, 0.055)', mist: 'rgba(176, 118, 66, 0.075)' },
  gorge:   { motif: 'ripple',  color: '#8ee6ff', accent: '#c2f7ff', ray: 'rgba(124, 208, 255, 0.05)', mist: 'rgba(66, 128, 168, 0.085)' },
  heart:   { motif: 'ripple',  color: '#7ef0ff', accent: '#b7f5ff', ray: 'rgba(110, 214, 240, 0.045)', mist: 'rgba(52, 110, 138, 0.085)' },
  lotus:   { motif: 'petal',   color: '#ff96b2', accent: '#ffd399', ray: 'rgba(255, 128, 152, 0.055)', mist: 'rgba(168, 64, 92, 0.08)' },
  dragon:  { motif: 'spark',   color: '#9fc5ff', accent: '#ffe28f', ray: 'rgba(140, 180, 255, 0.05)', mist: 'rgba(84, 108, 168, 0.085)' },
  frost:   { motif: 'snow',    color: '#e8f7ff', accent: '#a8e2ff', ray: 'rgba(200, 236, 255, 0.065)', mist: 'rgba(176, 218, 245, 0.09)' },
  ember:   { motif: 'ember',   color: '#ff8a47', accent: '#ffdd88', ray: 'rgba(255, 130, 62, 0.06)', mist: 'rgba(182, 74, 38, 0.09)' }
};

function drawPetal(ctx, x, y, r, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.45, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawTeaBlossom(ctx, x, y, r, angle, petalColor, coreColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = petalColor;
  for (let k = 0; k < 5; k++) {
    const a = (k * TAU) / 5;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.48, r * 0.34, a, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawDiamond(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.58, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.58, y);
  ctx.closePath();
  ctx.fill();
}

export function drawZoneAmbience(ctx, zone, t, camera, vw, vh, isNight) {
  if (!zone || zone.safe) return;
  const theme = BIOME_THEME[zone.id];

  // Subtle diagonal sunbeams / moonlight shafts in world-space (culled gently)
  ctx.save();
  if (theme) {
    // Ground mist bands scrolling softly across the map
    const mistCount = 6;
    for (let i = 0; i < mistCount; i++) {
      const mx = fract(i * 0.29 + t * 0.008 * (i % 2 ? 1 : -1)) * (zone.w + 480) - 240;
      const my = fract(i * 0.41 + 0.12) * zone.h;
      if (mx < camera.x - 360 || mx > camera.x + vw + 360 || my < camera.y - 220 || my > camera.y + vh + 220) continue;
      const grad = ctx.createRadialGradient(mx, my, 10, mx, my, 240 + (i % 3) * 55);
      grad.addColorStop(0, theme.mist);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(mx, my, 290 + (i % 3) * 50, 95 + (i % 2) * 35, 0, 0, TAU);
      ctx.fill();
    }

    // Soft glowing halos beneath herbs so they pop beautifully on large maps
    if (zone.props) {
      for (const p of zone.props) {
        if (p.kind !== 'herb' && p.kind !== 'portal') continue;
        if (p.x < camera.x - 90 || p.x > camera.x + vw + 90 || p.y < camera.y - 90 || p.y > camera.y + vh + 90) continue;
        const pulse = 0.72 + Math.sin(t * 2.2 + p.x * 0.01) * 0.2;
        const rad = p.kind === 'portal' ? 86 : 38;
        const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, rad);
        g.addColorStop(0, p.kind === 'portal' ? `rgba(128, 240, 255, ${0.18 * pulse})` : `rgba(148, 255, 198, ${0.16 * pulse})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, TAU);
        ctx.fill();
      }
    }

    // Biome-specific drifting particles (scaled up for vast maps, viewport-culled)
    const total = Math.min(120, Math.max(72, Math.round((zone.w * zone.h) / 115000)));
    const m = theme.motif;
    for (let i = 0; i < total; i++) {
      const speedX = m === 'snow' ? 0.014 : m === 'ember' ? 0.008 : m === 'teaBlossom' ? 0.024 : 0.012;
      const speedY = m === 'ember' ? -0.032 : m === 'snow' ? 0.028 : m === 'teaBlossom' ? 0.022 : m === 'petal' || m === 'leaf' ? 0.022 : 0.009;
      const px = fract(i * 0.381966 + t * speedX * (0.7 + (i % 4) * 0.2)) * zone.w;
      const py = fract(i * 0.618034 + t * speedY * (0.75 + (i % 3) * 0.22)) * zone.h;
      if (px < camera.x - 24 || px > camera.x + vw + 24 || py < camera.y - 24 || py > camera.y + vh + 24) continue;

      const phase = fract(i * 0.731 + t * 0.45);
      const alpha = (0.35 + 0.5 * Math.sin(phase * Math.PI)) * (isNight ? 1.15 : 0.9);
      const sz = 2.4 + (i % 4) * 0.95;
      ctx.globalAlpha = Math.min(0.88, alpha);

      if (m === 'teaBlossom') {
        const swayX = px + Math.sin(t * 1.65 + i * 0.9) * 20;
        const swayY = py + Math.cos(t * 1.15 + i * 0.65) * 9;
        if (i % 3 === 0) {
          // Full blooming 5-petal white/blush tea flower with golden stamen center
          ctx.globalAlpha = Math.min(0.95, alpha + 0.12);
          drawTeaBlossom(ctx, swayX, swayY, sz * 1.45, t * 0.9 + i, i % 6 === 0 ? theme.pink : theme.color, theme.accent);
        } else if (i % 5 === 0) {
          // Fresh tender emerald tea leaf carried on the wind
          drawPetal(ctx, swayX, swayY, sz * 1.25, t * 1.4 + i, '#82d886');
        } else {
          // Soft drifting white-cream or blush-pink tea flower petal
          drawPetal(ctx, swayX, swayY, sz * 1.15, t * 1.55 + i, i % 4 === 0 ? theme.pink : theme.color);
        }
      } else if (m === 'petal' || m === 'leaf') {
        const swayX = px + Math.sin(t * 1.4 + i) * 14;
        const swayY = py + Math.cos(t * 1.1 + i * 0.7) * 6;
        drawPetal(ctx, swayX, swayY, sz * 1.2, t * 1.2 + i, i % 3 === 0 ? theme.accent : theme.color);
      } else if (m === 'snow') {
        const swayX = px + Math.sin(t * 1.1 + i * 1.3) * 10;
        ctx.fillStyle = i % 3 === 0 ? theme.accent : theme.color;
        ctx.beginPath();
        ctx.arc(swayX, py, sz * 0.65, 0, TAU);
        ctx.fill();
      } else if (m === 'ember') {
        const swayX = px + Math.sin(t * 2.2 + i) * 9;
        ctx.fillStyle = i % 2 === 0 ? theme.color : theme.accent;
        ctx.beginPath();
        ctx.arc(swayX, py, sz * 0.62, 0, TAU);
        ctx.fill();
      } else if (m === 'spark') {
        drawDiamond(ctx, px, py + Math.sin(t * 2 + i) * 6, sz * 0.95, i % 3 === 0 ? theme.accent : theme.color);
        if (i % 9 === 0) {
          ctx.strokeStyle = theme.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px - 4, py - 4);
          ctx.lineTo(px + 2, py);
          ctx.lineTo(px - 1, py + 3);
          ctx.lineTo(px + 5, py + 5);
          ctx.stroke();
        }
      } else if (m === 'crystal') {
        drawDiamond(ctx, px, py + Math.sin(t * 1.3 + i) * 8, sz, i % 2 === 0 ? theme.color : theme.accent);
      } else {
        // wisp / ripple
        const glow = 0.8 + Math.sin(t * 2.8 + i) * 0.25;
        ctx.fillStyle = i % 3 === 0 ? theme.accent : theme.color;
        ctx.beginPath();
        ctx.arc(px + Math.sin(t + i) * 10, py + Math.cos(t * 0.9 + i) * 8, sz * 0.58 * glow, 0, TAU);
        ctx.fill();
      }
    }
  } else if (isNight) {
    // Fallback soft fireflies for any custom/instance zone at night
    const count = 42;
    for (let i = 0; i < count; i++) {
      const fx = ((i * 197) % Math.max(80, zone.w - 80)) + 40 + Math.sin(t * 1.3 + i) * 16;
      const fy = ((i * 263) % Math.max(80, zone.h - 80)) + 40 + Math.cos(t * 1.05 + i) * 16;
      if (fx < camera.x - 16 || fx > camera.x + vw + 16 || fy < camera.y - 16 || fy > camera.y + vh + 16) continue;
      ctx.globalAlpha = 0.35 + (Math.sin(t * 2.8 + i) + 1) * 0.25;
      ctx.fillStyle = '#78ffe0';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, TAU);
      ctx.fill();
    }
  }

  // Subtle screen-space diagonal light shafts for rich atmosphere
  if (theme) {
    ctx.globalAlpha = 1;
    const base = camera.x + (t * 8) % 240;
    for (let k = -1; k < 4; k++) {
      const rx = base + k * 210;
      ctx.fillStyle = theme.ray;
      ctx.beginPath();
      ctx.moveTo(rx, camera.y - 20);
      ctx.lineTo(rx + 68, camera.y - 20);
      ctx.lineTo(rx - 140, camera.y + vh + 20);
      ctx.lineTo(rx - 208, camera.y + vh + 20);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}
