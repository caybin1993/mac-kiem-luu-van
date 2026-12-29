// Dedicated high-craft procedural arena illustration for Cổ Mộ Tàng Kiếm (swordTomb)
// Designed around boss Thiên Lôi Yêu Vương (600, 560) and player spawn (600, 790) on 1200x1300 world.
const TAU = Math.PI * 2;

function hash(n, seed = 17) {
  const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function drawStoneFlagstoneRing(g, cx, cy, outerR, innerR, tiles, seed) {
  for (let i = 0; i < tiles; i++) {
    const a0 = (i / tiles) * TAU + 0.014;
    const a1 = ((i + 1) / tiles) * TAU - 0.014;
    const shade = 0.88 + hash(i, seed) * 0.24;
    const r = Math.round(34 * shade);
    const gr = Math.round(35 * shade);
    const b = Math.round(56 * shade);
    g.fillStyle = `rgb(${r},${gr},${b})`;
    g.beginPath();
    g.arc(cx, cy, outerR, a0, a1);
    g.arc(cx, cy, innerR, a1, a0, true);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(13, 12, 26, 0.72)';
    g.lineWidth = 2;
    g.stroke();
    // Subtle top-left bevel highlight
    if (hash(i + 3, seed) > 0.4) {
      g.strokeStyle = 'rgba(140, 152, 206, 0.14)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(cx, cy, innerR + 3, a0 + 0.03, a1 - 0.03);
      g.stroke();
    }
  }
}

function drawStuckSword(g, x, y, angle, scale, tint = '#8da0bd') {
  g.save();
  g.translate(x, y);
  // Ground shadow & crater
  g.fillStyle = 'rgba(8, 7, 18, 0.58)';
  g.beginPath();
  g.ellipse(0, 6 * scale, 18 * scale, 8 * scale, 0, 0, TAU);
  g.fill();

  g.strokeStyle = 'rgba(148, 128, 224, 0.35)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-14 * scale, 6 * scale);
  g.lineTo(-4 * scale, 2 * scale);
  g.lineTo(12 * scale, 9 * scale);
  g.stroke();

  g.rotate(angle);
  const len = 76 * scale;
  const hw = 5.5 * scale;
  // Blade
  const bg = g.createLinearGradient(-hw, -len, hw, 0);
  bg.addColorStop(0, '#eef4ff');
  bg.addColorStop(0.5, tint);
  bg.addColorStop(1, '#313a52');
  g.fillStyle = bg;
  g.beginPath();
  g.moveTo(-hw, 0);
  g.lineTo(-hw * 0.85, -len + 12 * scale);
  g.lineTo(0, -len);
  g.lineTo(hw * 0.85, -len + 12 * scale);
  g.lineTo(hw, 0);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(20, 22, 38, 0.85)';
  g.lineWidth = 1.4;
  g.stroke();

  // Fuller line
  g.strokeStyle = 'rgba(129, 217, 255, 0.55)';
  g.lineWidth = 1.2 * scale;
  g.beginPath();
  g.moveTo(0, -4 * scale);
  g.lineTo(0, -len + 14 * scale);
  g.stroke();

  // Guard
  g.fillStyle = '#c5a25b';
  g.strokeStyle = '#3b2b14';
  g.lineWidth = 1.2;
  g.beginPath();
  g.roundRect(-16 * scale, -len - 2 * scale, 32 * scale, 7 * scale, 3 * scale);
  g.fill();
  g.stroke();

  // Hilt & pommel
  g.fillStyle = '#4f3149';
  g.fillRect(-3.8 * scale, -len - 22 * scale, 7.6 * scale, 20 * scale);
  g.fillStyle = '#d9b56c';
  g.beginPath();
  g.arc(0, -len - 24 * scale, 5.2 * scale, 0, TAU);
  g.fill();
  g.restore();
}

function drawLightningPillar(g, x, y, seed) {
  g.save();
  g.translate(x, y);
  // Base aura on ground
  const glow = g.createRadialGradient(0, 6, 4, 0, 6, 78);
  glow.addColorStop(0, 'rgba(148, 130, 255, 0.42)');
  glow.addColorStop(0.5, 'rgba(104, 192, 255, 0.16)');
  glow.addColorStop(1, 'rgba(30, 24, 60, 0)');
  g.fillStyle = glow;
  g.beginPath();
  g.ellipse(0, 6, 78, 48, 0, 0, TAU);
  g.fill();

  // Shadow
  g.fillStyle = 'rgba(7, 6, 16, 0.72)';
  g.beginPath();
  g.ellipse(0, 14, 34, 16, 0, 0, TAU);
  g.fill();

  // Stepped stone pedestal
  g.fillStyle = '#26243a';
  g.strokeStyle = '#605b84';
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(-28, -4, 56, 22, 5);
  g.fill();
  g.stroke();

  // Tall carved thunder pillar
  const pg = g.createLinearGradient(-18, 0, 18, 0);
  pg.addColorStop(0, '#1e1c30');
  pg.addColorStop(0.45, '#47436b');
  pg.addColorStop(1, '#1a1829');
  g.fillStyle = pg;
  g.beginPath();
  g.roundRect(-18, -78, 36, 78, 4);
  g.fill();
  g.stroke();

  // Glowing carved rune lines on pillar
  g.strokeStyle = '#9fe2ff';
  g.lineWidth = 1.6;
  g.globalAlpha = 0.8;
  g.beginPath();
  g.moveTo(-6, -64); g.lineTo(-6, -16);
  g.moveTo(6, -64); g.lineTo(6, -16);
  g.moveTo(-6, -42); g.lineTo(6, -42);
  g.stroke();
  g.globalAlpha = 1;

  // Floating storm orb above pillar
  const orb = g.createRadialGradient(0, -96, 2, 0, -96, 26);
  orb.addColorStop(0, '#ffffff');
  orb.addColorStop(0.32, '#8fdcff');
  orb.addColorStop(0.68, 'rgba(182, 134, 255, 0.55)');
  orb.addColorStop(1, 'rgba(120, 80, 220, 0)');
  g.fillStyle = orb;
  g.beginPath();
  g.arc(0, -96, 26, 0, TAU);
  g.fill();

  // Small electric crackles
  g.strokeStyle = '#d8f4ff';
  g.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const a = hash(i, seed) * TAU;
    g.beginPath();
    g.moveTo(0, -96);
    g.lineTo(Math.cos(a) * 14, -96 + Math.sin(a) * 11);
    g.lineTo(Math.cos(a + 0.4) * 24, -96 + Math.sin(a + 0.4) * 18);
    g.stroke();
  }
  g.restore();
}

function drawRockCluster(g, x, y, r, seed) {
  g.save();
  g.translate(x, y);
  g.fillStyle = 'rgba(5, 4, 12, 0.55)';
  g.beginPath();
  g.ellipse(0, r * 0.28, r * 1.15, r * 0.48, 0, 0, TAU);
  g.fill();

  g.fillStyle = '#1b192b';
  g.strokeStyle = '#3b3759';
  g.lineWidth = 1.8;
  g.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    const rad = r * (0.72 + hash(i, seed) * 0.4);
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad * 0.65 - (i === 5 || i === 4 ? r * 0.3 : 0);
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
  g.stroke();

  // Highlight facet
  g.fillStyle = 'rgba(130, 124, 186, 0.16)';
  g.beginPath();
  g.moveTo(-r * 0.5, -r * 0.2);
  g.lineTo(0, -r * 0.55);
  g.lineTo(r * 0.35, -r * 0.1);
  g.closePath();
  g.fill();
  g.restore();
}

export function buildSwordTombBackground(zone) {
  const w = Math.max(600, Math.round(zone?.w || 1200));
  const h = Math.max(600, Math.round(zone?.h || 1300));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  if (!g) return canvas;

  const cx = w * 0.5;          // 600
  const arenaY = 620;          // Grand circular arena center covering boss (560) and player (790)
  const bossY = 560;           // Thiên Lôi Yêu Vương spawn

  // 1. Deep stormy abyssal chasm backdrop (no mirrored tiling!)
  const bg = g.createRadialGradient(cx, bossY, 80, cx, arenaY, Math.max(w, h) * 0.78);
  bg.addColorStop(0, '#2a244a');
  bg.addColorStop(0.45, '#19172e');
  bg.addColorStop(0.78, '#100e1f');
  bg.addColorStop(1, '#07060f');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  // Subtle swirling storm clouds in outer chasm
  for (let i = 0; i < 18; i++) {
    const mx = hash(i, 11) * w;
    const my = hash(i + 3, 29) * h;
    const mr = 110 + hash(i + 7, 41) * 140;
    const mist = g.createRadialGradient(mx, my, 10, mx, my, mr);
    mist.addColorStop(0, i % 2 === 0 ? 'rgba(116, 94, 198, 0.08)' : 'rgba(90, 168, 224, 0.06)');
    mist.addColorStop(1, 'rgba(10, 10, 24, 0)');
    g.fillStyle = mist;
    g.beginPath();
    g.arc(mx, my, mr, 0, TAU);
    g.fill();
  }

  // 2. Jagged cliff rim surrounding the tomb abyss
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    const dist = 485 + hash(i, 7) * 90;
    const rx = cx + Math.cos(a) * dist;
    const ry = arenaY + Math.sin(a) * dist * 0.92;
    drawRockCluster(g, rx, ry, 58 + hash(i + 5, 19) * 34, i + 3);
  }

  // 3. Southern ruined stone causeway leading into the grand arena (through player spawn 600,790 -> 600,1180)
  const pathW = 240;
  const pathGrad = g.createLinearGradient(cx - pathW / 2, 0, cx + pathW / 2, 0);
  pathGrad.addColorStop(0, '#181629');
  pathGrad.addColorStop(0.15, '#2b2a45');
  pathGrad.addColorStop(0.5, '#343252');
  pathGrad.addColorStop(0.85, '#2b2a45');
  pathGrad.addColorStop(1, '#181629');
  g.fillStyle = pathGrad;
  g.fillRect(cx - pathW / 2, arenaY + 210, pathW, h - (arenaY + 210));

  // Stone slab seams on southern causeway
  g.strokeStyle = 'rgba(12, 11, 22, 0.78)';
  g.lineWidth = 2.2;
  for (let sy = arenaY + 230; sy < h; sy += 44) {
    g.beginPath();
    g.moveTo(cx - pathW / 2 + 8, sy);
    g.lineTo(cx + pathW / 2 - 8, sy);
    g.stroke();
    g.strokeStyle = 'rgba(160, 168, 224, 0.1)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(cx - pathW / 2 + 12, sy + 2);
    g.lineTo(cx + pathW / 2 - 12, sy + 2);
    g.stroke();
    g.strokeStyle = 'rgba(12, 11, 22, 0.78)';
    g.lineWidth = 2.2;
  }

  // Side curb trim on causeway
  g.fillStyle = '#433e63';
  g.fillRect(cx - pathW / 2 - 10, arenaY + 210, 12, h - (arenaY + 210));
  g.fillRect(cx + pathW / 2 - 2, arenaY + 210, 12, h - (arenaY + 210));

  // 4. Grand circular Sword Tomb battle dais (flat crisp stone, excellent VFX readability)
  // Outer drop shadow
  g.fillStyle = 'rgba(4, 3, 10, 0.78)';
  g.beginPath();
  g.ellipse(cx, arenaY + 18, 430, 396, 0, 0, TAU);
  g.fill();

  // Outer carved ledge rim
  g.fillStyle = '#2d2a47';
  g.strokeStyle = '#6c6396';
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(cx, arenaY, 412, 378, 0, 0, TAU);
  g.fill();
  g.stroke();

  // Inner concentric flagstone rings (clean, high-contrast arena floor)
  g.save();
  g.translate(cx, arenaY);
  g.scale(1, 0.92);
  drawStoneFlagstoneRing(g, 0, 0, 392, 326, 28, 3);
  drawStoneFlagstoneRing(g, 0, 0, 322, 240, 24, 9);
  drawStoneFlagstoneRing(g, 0, 0, 236, 152, 18, 17);
  // Central dark slate boss arena circle
  const core = g.createRadialGradient(0, -60, 12, 0, -20, 165);
  core.addColorStop(0, '#2e2b4d');
  core.addColorStop(0.7, '#22213b');
  core.addColorStop(1, '#1a192e');
  g.fillStyle = core;
  g.beginPath();
  g.arc(0, 0, 150, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(182, 152, 242, 0.45)';
  g.lineWidth = 2.5;
  g.stroke();
  g.restore();

  // 5. Thunder-cracked ley lines radiating from Boss Throne (600, 560)
  g.save();
  g.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.18;
    const len = 180 + hash(i, 71) * 140;
    const mx = cx + Math.cos(a + 0.12) * len * 0.55;
    const my = bossY + Math.sin(a + 0.12) * len * 0.48;
    const ex = cx + Math.cos(a - 0.06) * len;
    const ey = bossY + Math.sin(a - 0.06) * len * 0.85;
    g.strokeStyle = 'rgba(10, 9, 20, 0.85)';
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(cx, bossY); g.lineTo(mx, my); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = i % 2 === 0 ? 'rgba(129, 217, 255, 0.42)' : 'rgba(191, 161, 255, 0.36)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx, bossY); g.lineTo(mx, my); g.lineTo(ex, ey); g.stroke();
  }
  g.restore();

  // 6. Central Bagua / Thunder-Sword Ritual Seal directly under Thiên Lôi Yêu Vương (600, 560)
  g.save();
  g.translate(cx, bossY);
  g.scale(1, 0.68);
  const sealGlow = g.createRadialGradient(0, 0, 12, 0, 0, 145);
  sealGlow.addColorStop(0, 'rgba(191, 161, 255, 0.30)');
  sealGlow.addColorStop(0.55, 'rgba(129, 217, 255, 0.14)');
  sealGlow.addColorStop(1, 'rgba(30, 20, 60, 0)');
  g.fillStyle = sealGlow;
  g.beginPath();
  g.arc(0, 0, 145, 0, TAU);
  g.fill();

  g.strokeStyle = 'rgba(205, 178, 255, 0.72)';
  g.lineWidth = 3;
  g.beginPath(); g.arc(0, 0, 118, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(129, 217, 255, 0.62)';
  g.lineWidth = 1.8;
  g.beginPath(); g.arc(0, 0, 96, 0, TAU); g.stroke();

  // Octagonal overlapping sword squares
  for (let rot = 0; rot < 2; rot++) {
    g.save();
    g.rotate(rot * Math.PI / 4);
    g.strokeStyle = rot === 0 ? 'rgba(235, 204, 122, 0.58)' : 'rgba(155, 218, 255, 0.52)';
    g.lineWidth = 2;
    g.strokeRect(-66, -66, 132, 132);
    g.restore();
  }

  // Eight Bagua trigram dashes
  g.strokeStyle = 'rgba(244, 216, 148, 0.65)';
  g.lineWidth = 2.6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    g.save();
    g.rotate(a);
    for (let k = 0; k < 3; k++) {
      const y = -112 + k * 5;
      if (((i >> k) & 1) === 0) {
        g.beginPath(); g.moveTo(-10, y); g.lineTo(10, y); g.stroke();
      } else {
        g.beginPath(); g.moveTo(-10, y); g.lineTo(-2.5, y); g.moveTo(2.5, y); g.lineTo(10, y); g.stroke();
      }
    }
    g.restore();
  }
  g.restore();

  // 7. Ancient giant swords buried around the outer rim of the tomb (Cổ Mộ Tàng Kiếm)
  const swords = [
    [225, 420, -0.34, 1.05, '#a8b7d4'],
    [182, 600, -0.45, 0.92, '#919ec2'],
    [248, 825, -0.22, 0.96, '#8da0bd'],
    [975, 420, 0.34, 1.05, '#a8b7d4'],
    [1018, 600, 0.45, 0.92, '#919ec2'],
    [952, 825, 0.22, 0.96, '#8da0bd'],
    [435, 250, -0.18, 1.22, '#c5b8e8'],
    [765, 250, 0.18, 1.22, '#c5b8e8'],
    [600, 212, 0.0, 1.48, '#e8d29c'], // Supreme Tomb Greatsword monument north of boss
    [390, 995, -0.38, 0.84, '#8896b3'],
    [810, 995, 0.38, 0.84, '#8896b3'],
    [310, 315, -0.52, 0.78, '#7e8da8'],
    [890, 315, 0.52, 0.78, '#7e8da8']
  ];
  for (const [sx, sy, sa, sc, tint] of swords) {
    drawStuckSword(g, sx, sy, sa, sc, tint);
  }

  // 8. Four Thunder Pillars anchoring the four corners of the arena
  drawLightningPillar(g, 330, 370, 11);
  drawLightningPillar(g, 870, 370, 23);
  drawLightningPillar(g, 315, 815, 37);
  drawLightningPillar(g, 885, 815, 53);

  // 9. Atmospheric vignette framing the battle arena
  const vig = g.createRadialGradient(cx, arenaY, 320, cx, arenaY, Math.max(w, h) * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(6, 4, 14, 0.72)');
  g.fillStyle = vig;
  g.fillRect(0, 0, w, h);

  return canvas;
}
