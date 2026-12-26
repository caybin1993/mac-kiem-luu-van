import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuf), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePng(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    const rowStart = y * (w * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, makeChunk('IHDR', ihdr), makeChunk('IDAT', zlib.deflateSync(raw)), makeChunk('IEND', Buffer.alloc(0))]);
}

function hex(s) {
  const h = s.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

class ArtCanvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.buf = Buffer.alloc(w * h * 4);
  }

  blend(x, y, r, g, b, a = 255) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const i = (iy * this.w + ix) * 4;
    if (a >= 255) {
      this.buf[i] = r;
      this.buf[i + 1] = g;
      this.buf[i + 2] = b;
      this.buf[i + 3] = 255;
      return;
    }
    const sa = a / 255;
    const da = this.buf[i + 3] / 255;
    const outA = sa + da * (1 - sa);
    if (outA <= 0) return;
    this.buf[i] = Math.round((r * sa + this.buf[i] * da * (1 - sa)) / outA);
    this.buf[i + 1] = Math.round((g * sa + this.buf[i + 1] * da * (1 - sa)) / outA);
    this.buf[i + 2] = Math.round((b * sa + this.buf[i + 2] * da * (1 - sa)) / outA);
    this.buf[i + 3] = Math.round(outA * 255);
  }

  gradV(cTop, cBot) {
    const [r1, g1, b1] = hex(cTop);
    const [r2, g2, b2] = hex(cBot);
    for (let y = 0; y < this.h; y++) {
      const t = y / (this.h - 1);
      const r = Math.round(r1 + (r2 - r1) * t);
      const g = Math.round(g1 + (g2 - g1) * t);
      const b = Math.round(b1 + (b2 - b1) * t);
      for (let x = 0; x < this.w; x++) this.blend(x, y, r, g, b, 255);
    }
  }

  rect(x, y, w, h, col, a = 255) {
    const [r, g, b] = hex(col);
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) this.blend(x + dx, y + dy, r, g, b, a);
  }

  ellipse(cx, cy, rx, ry, col, a = 255) {
    const [r, g, b] = hex(col);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.blend(x, y, r, g, b, a);
      }
    }
  }

  glow(cx, cy, rad, col, alpha = 90) {
    const [r, g, b] = hex(col);
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < rad) this.blend(x, y, r, g, b, Math.round(alpha * (1 - d / rad) ** 1.7));
      }
    }
  }

  mountain(cx, baseY, halfW, height, col, ridgeCol) {
    for (let y = 0; y < height; y++) {
      const py = baseY - height + y;
      const span = Math.round((y / height) * halfW + Math.sin(y * 0.35) * 4);
      this.rect(cx - span, py, span * 2, 1, col);
      this.rect(cx - span, py, Math.max(2, Math.floor(span * 0.45)), 1, ridgeCol);
    }
  }
}

// 1. Mortal Realm World Map (480x320)
function buildMortalWorldMap() {
  const cv = new ArtCanvas(480, 320);
  cv.gradV('#0a1529', '#112a42');

  // Distant starry peaks
  for (let i = 0; i < 48; i++) {
    cv.rect((i * 73) % 476, (i * 29) % 100, 2, 2, '#d8e9ff', 140);
  }
  cv.mountain(75, 160, 80, 115, '#172742', '#22385c');
  cv.mountain(175, 155, 95, 125, '#1a2d4d', '#28426e');
  cv.mountain(290, 150, 90, 120, '#14243d', '#1f375c');
  cv.mountain(410, 165, 95, 130, '#192a47', '#274069');

  // Emerald tea hills (top-left: Vụ Trà Bình)
  for (let i = 0; i < 5; i++) cv.ellipse(55 + i * 10, 72 + i * 8, 28, 8, '#285e47', 210);
  // Pink sakura grove (top: Lạc Anh Giản)
  for (let i = 0; i < 14; i++) {
    cv.ellipse(150 + ((i * 19) % 58), 34 + ((i * 13) % 34), 11, 8, i % 2 ? '#d95b84' : '#f28eb0', 215);
  }
  // Glowing cyan cavern (top-center: Hồi Thanh Động)
  cv.glow(272, 46, 36, '#3ff0e0', 110);
  cv.ellipse(272, 48, 20, 12, '#0b2236');
  cv.ellipse(272, 50, 12, 7, '#58fff0', 170);

  // Golden Dragon Peak shrine (top-right: Long Miên Lĩnh)
  cv.glow(428, 86, 42, '#ffbe47', 100);
  cv.rect(412, 70, 32, 16, '#4a3118');
  cv.rect(408, 66, 40, 5, '#e8b954');
  cv.rect(424, 58, 8, 8, '#ffda78');

  // Winding river & misty lake across center/bottom
  for (let y = 110; y < 310; y++) {
    const cx = 215 + Math.sin(y * 0.03) * 48;
    const w = 26 + Math.sin(y * 0.05) * 10;
    cv.rect(cx - w, y, w * 2, 2, '#174463', 180);
    cv.rect(cx - w * 0.4, y, w * 0.8, 1, '#3ca0bf', 120);
  }
  // Cascading cyan waterfall
  cv.rect(206, 130, 14, 95, '#64e2f5', 165);
  cv.rect(210, 130, 5, 95, '#d8ffff', 175);

  // Central Golden Temple City (Chiếu Xuyên Trấn)
  cv.glow(230, 162, 54, '#ffca5c', 95);
  cv.rect(200, 152, 60, 24, '#2e241d');
  cv.rect(194, 148, 72, 5, '#e8b856');
  cv.rect(214, 138, 32, 12, '#3d2c1e');
  cv.rect(210, 134, 40, 4, '#ffd878');
  cv.rect(225, 162, 10, 12, '#ffae42');

  // Crimson autumn lotus forest (right: Hồng Liên Độ)
  for (let i = 0; i < 16; i++) {
    cv.ellipse(355 + ((i * 23) % 95), 175 + ((i * 17) % 62), 14, 9, i % 2 ? '#b82a35' : '#e04843', 210);
  }
  cv.glow(405, 188, 34, '#ff5266', 90);

  // Jade marsh & willow groves (bottom-left: Thoa Y Trạch)
  for (let i = 0; i < 10; i++) {
    cv.ellipse(75 + ((i * 19) % 90), 215 + ((i * 13) % 55), 18, 10, '#1e5c55', 200);
  }
  cv.glow(105, 232, 32, '#47e8c9', 80);

  // Misty clouds drifting at edges
  for (let i = 0; i < 18; i++) {
    cv.ellipse((i * 53) % 480, 110 + ((i * 37) % 190), 42, 12, '#8cb8d9', 26);
  }
  return cv;
}

// 2. Spirit Realm World Map (480x320)
function buildSpiritWorldMap() {
  const cv = new ArtCanvas(480, 320);
  cv.gradV('#0a1d38', '#153a5e');

  for (let i = 0; i < 70; i++) cv.rect((i * 89) % 476, (i * 41) % 316, 2, 2, '#e3f9ff', 170);

  // Floating celestial islands
  const islands = [
    [95, 210, 48, 18, '#286e75', '#6df5df'],
    [235, 160, 62, 22, '#3a578a', '#99d4ff'],
    [375, 105, 56, 20, '#5e4282', '#e0a8ff'],
    [245, 70, 52, 18, '#7a5920', '#ffe380']
  ];
  for (const [cx, cy, rx, ry, rock, glowCol] of islands) {
    cv.glow(cx, cy - 8, rx * 1.1, glowCol, 85);
    cv.ellipse(cx, cy + 8, rx * 0.72, ry * 0.9, '#192a40');
    cv.ellipse(cx, cy, rx, ry, rock);
    cv.ellipse(cx, cy - 3, rx * 0.85, ry * 0.6, glowCol, 150);
  }
  // Immortal golden palace on top island
  cv.rect(225, 48, 40, 14, '#8a591c');
  cv.rect(220, 44, 50, 4, '#ffe378');
  return cv;
}

// 3. Ornate Dư Đồ Header Banner (440x54)
function buildMapHeader() {
  const cv = new ArtCanvas(440, 54);
  cv.gradV('#0a1f33', '#061321');
  // Crimson plum blossom branch left
  cv.rect(0, 16, 95, 3, '#381e1c');
  cv.rect(40, 10, 45, 2, '#381e1c');
  const flowers = [[12, 14], [28, 22], [44, 12], [62, 24], [78, 14], [96, 20], [54, 8]];
  for (const [fx, fy] of flowers) {
    cv.ellipse(fx, fy, 6, 5, '#d6455a');
    cv.ellipse(fx, fy, 2, 2, '#ffd6de');
  }
  // Crescent moon & 2 glowing red lanterns right
  cv.ellipse(322, 24, 9, 9, '#fae7ad');
  cv.ellipse(326, 22, 8, 8, '#081828');
  for (const lx of [364, 392]) {
    cv.rect(lx, 0, 2, 14, '#8c6228');
    cv.glow(lx + 1, 24, 18, '#ff7733', 95);
    cv.rect(lx - 5, 14, 12, 16, '#cc2f26');
    cv.rect(lx - 3, 17, 8, 10, '#ffae42');
    cv.rect(lx - 4, 13, 10, 2, '#f0c45d');
    cv.rect(lx - 4, 30, 10, 2, '#f0c45d');
  }
  return cv;
}

fs.mkdirSync('assets/ui', { recursive: true });
const m = buildMortalWorldMap();
fs.writeFileSync('assets/world-map-mortal.png', encodePng(m.w, m.h, m.buf));
const s = buildSpiritWorldMap();
fs.writeFileSync('assets/world-map-spirit.png', encodePng(s.w, s.h, s.buf));
const h = buildMapHeader();
fs.writeFileSync('assets/ui/map-header.png', encodePng(h.w, h.h, h.buf));
console.log('Generated world-map-mortal.png, world-map-spirit.png, and map-header.png');
