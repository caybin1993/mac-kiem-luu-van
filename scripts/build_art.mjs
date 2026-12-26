import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

// Minimal pure-Node RGBA PNG encoder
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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', zlib.deflateSync(raw)),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

class PixelCanvas {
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

  rect(x, y, w, h, hex, a = 255) {
    const [r, g, b] = hexToRgb(hex);
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) this.blend(x + dx, y + dy, r, g, b, a);
    }
  }

  ellipse(cx, cy, rx, ry, hex, a = 255) {
    const [r, g, b] = hexToRgb(hex);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1) this.blend(x, y, r, g, b, a);
      }
    }
  }

  line(x0, y0, x1, y1, thick, hex, a = 255) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      this.ellipse(x, y, thick, thick, hex, a);
    }
  }

  // Dark 1px pixel-art outline around opaque pixels
  outline(hex = '#0b1018') {
    const [r, g, b] = hexToRgb(hex);
    const copy = Buffer.from(this.buf);
    const isOpaque = (x, y) => {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
      return copy[(y * this.w + x) * 4 + 3] > 140;
    };
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (isOpaque(x, y)) continue;
        if (isOpaque(x - 1, y) || isOpaque(x + 1, y) || isOpaque(x, y - 1) || isOpaque(x, y + 1)) {
          this.blend(x, y, r, g, b, 240);
        }
      }
    }
  }

  glow(cx, cy, radius, hex, maxAlpha = 95) {
    const [r, g, b] = hexToRgb(hex);
    const bg = new PixelCanvas(this.w, this.h);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < radius) {
          const a = Math.round(maxAlpha * (1 - d / radius) ** 1.8);
          bg.blend(x, y, r, g, b, a);
        }
      }
    }
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const i = (y * this.w + x) * 4;
        if (this.buf[i + 3] > 0) bg.blend(x, y, this.buf[i], this.buf[i + 1], this.buf[i + 2], this.buf[i + 3]);
      }
    }
    this.buf = bg.buf;
  }
}

const RARITIES = [
  { main: '#7e8f9e', light: '#c5d3de', dark: '#3f4b56', trim: '#a6874e', gem: '#7ce2f0', glow: '#6ba4bd' },
  { main: '#2d965c', light: '#74eb9f', dark: '#175434', trim: '#d6b05c', gem: '#b5ffce', glow: '#49d986' },
  { main: '#2b77c9', light: '#7ec8ff', dark: '#173f73', trim: '#ebc565', gem: '#aef4ff', glow: '#4ca6ff' },
  { main: '#7e3ec7', light: '#cc94ff', dark: '#421d70', trim: '#f2cb6b', gem: '#ffa6f6', glow: '#b46eff' },
  { main: '#c9761c', light: '#ffda78', dark: '#6b3809', trim: '#fff1ad', gem: '#ff4d3b', glow: '#ffaa38' }
];

function drawGear64(slot, rarIdx) {
  const th = RARITIES[rarIdx];
  const cv = new PixelCanvas(64, 64);

  if (slot === 'head') {
    // Sweeping Xianxia General Plumes
    cv.line(18, 22, 9, 8, 2.5, '#c7322b');
    cv.line(16, 18, 8, 9, 1.3, '#ff7359');
    cv.line(46, 22, 55, 8, 2.5, '#c7322b');
    cv.line(48, 18, 56, 9, 1.3, '#ff7359');
    // Crown base & cheek guards
    cv.ellipse(32, 33, 15, 13, th.dark);
    cv.ellipse(32, 31, 13, 11, th.main);
    cv.ellipse(32, 26, 9, 6, th.light);
    // Topknot lotus spire
    cv.rect(28, 13, 8, 8, th.trim);
    cv.rect(30, 10, 4, 5, th.light);
    cv.rect(31, 8, 2, 3, th.gem);
    // Ornate brow band & side wings
    cv.rect(16, 33, 32, 5, th.trim);
    cv.rect(15, 35, 5, 13, th.main);
    cv.rect(44, 35, 5, 13, th.main);
    cv.rect(16, 36, 2, 10, th.light);
    cv.rect(46, 36, 2, 10, th.light);
    // Center spirit jewel
    cv.ellipse(32, 35, 4, 4, th.gem);
    cv.rect(31, 33, 2, 2, '#ffffff');
  } else if (slot === 'body') {
    // Flowing Taoist Martial Robe with Pauldrons
    cv.line(22, 19, 10, 32, 5, th.dark);
    cv.line(42, 19, 54, 32, 5, th.dark);
    cv.line(22, 19, 11, 31, 3.8, th.main);
    cv.line(42, 19, 53, 31, 3.8, th.main);
    // Pauldrons
    cv.ellipse(19, 20, 6, 4, th.trim);
    cv.ellipse(45, 20, 6, 4, th.trim);
    // Main Robe torso & flared skirt
    for (let y = 16; y <= 52; y++) {
      const halfW = 10 + Math.floor((y - 16) * 0.25);
      cv.rect(32 - halfW, y, halfW * 2, 1, y < 34 ? th.main : th.dark);
    }
    for (let y = 17; y <= 50; y++) {
      const halfW = 8 + Math.floor((y - 17) * 0.22);
      cv.rect(32 - halfW, y, halfW * 2, 1, th.main);
    }
    // Crossed collar & inner silk highlight
    cv.line(24, 15, 34, 29, 2, th.trim);
    cv.line(40, 15, 30, 29, 2, th.trim);
    cv.rect(28, 18, 8, 30, th.light);
    cv.rect(30, 36, 4, 15, th.trim);
    // Crimson waist sash & jade buckle
    cv.rect(20, 32, 24, 5, '#b82e28');
    cv.rect(22, 33, 20, 2, '#eb5449');
    cv.ellipse(32, 34, 4, 3.5, th.trim);
    cv.rect(31, 33, 2, 2, th.gem);
  } else if (slot === 'boots') {
    // Pair of Cloud-Stepping Martial Boots
    for (const [bx, by] of [[15, 19], [31, 22]]) {
      cv.rect(bx, by, 13, 21, th.dark);
      cv.rect(bx + 1, by + 1, 10, 18, th.main);
      cv.rect(bx + 2, by + 2, 5, 14, th.light);
      cv.rect(bx - 1, by, 15, 4, th.trim); // gold cuff
      cv.rect(bx, by + 18, 18, 5, th.dark); // sole
      cv.rect(bx + 1, by + 17, 17, 3, th.main);
      cv.ellipse(bx + 17, by + 17, 2.5, 2.5, th.gem); // upturned cloud toe
      cv.line(bx - 2, by + 7, bx - 6, by + 3, 1.5, th.gem); // winglet
    }
  } else if (slot === 'back') {
    // Ornate Sword Scabbard Box (Kiếm Hạp) + 3 Flying Swords
    cv.line(23, 22, 16, 10, 2, th.gem);
    cv.line(32, 20, 32, 6, 2.2, '#ffffff');
    cv.line(41, 22, 48, 10, 2, th.gem);
    cv.rect(20, 18, 24, 34, '#241815');
    cv.rect(22, 20, 20, 30, th.dark);
    cv.rect(24, 22, 16, 26, th.main);
    cv.rect(26, 24, 6, 22, th.light);
    cv.rect(19, 24, 26, 4, th.trim);
    cv.rect(19, 41, 26, 4, th.trim);
    cv.ellipse(32, 34, 5, 5, th.trim);
    cv.ellipse(32, 34, 3, 3, th.gem);
  } else if (slot === 'weapon') {
    // Ornate Chinese Jian Sword diagonally
    cv.line(16, 48, 50, 14, 3.2, th.dark);
    cv.line(17, 47, 51, 13, 2.2, th.light);
    cv.line(19, 45, 51, 13, 0.9, '#ffffff');
    // Dragon crossguard
    cv.line(14, 38, 26, 50, 2.5, th.trim);
    cv.ellipse(20, 44, 3.5, 3.5, th.gem);
    // Hilt & crimson tassel
    cv.line(11, 53, 18, 46, 2, '#5c311c');
    cv.ellipse(10, 54, 2.5, 2.5, th.trim);
    cv.line(10, 55, 16, 58, 1.5, '#d4352c');
  } else {
    // Pháp Bảo: Bagua Spirit Mirror / Immortal Gourd
    cv.ellipse(32, 34, 17, 17, th.dark);
    cv.ellipse(32, 34, 15, 15, th.trim);
    cv.ellipse(32, 34, 11, 11, th.main);
    cv.ellipse(32, 34, 8, 8, th.gem);
    cv.ellipse(30, 31, 3, 3, '#ffffff');
    cv.rect(30, 11, 4, 7, '#c7322b');
    cv.line(32, 51, 29, 58, 1.5, '#c7322b');
    cv.line(32, 51, 35, 58, 1.5, '#c7322b');
  }

  cv.outline('#0a0e15');
  cv.glow(32, 32, 29, th.glow, 80 + rarIdx * 18);
  return cv;
}

function drawWing64(wingId) {
  const specs = {
    feather: { dark: '#1c636b', outer: '#5ee3d7', inner: '#e8ffff', tip: '#ffffff', glow: '#5ee3d7' },
    frost: { dark: '#194580', outer: '#47a6ff', inner: '#c7f0ff', tip: '#ffffff', glow: '#47a6ff' },
    thunder: { dark: '#3e1a70', outer: '#9b5eff', inner: '#e8c4ff', tip: '#ffe878', glow: '#b875ff' },
    flame: { dark: '#73160f', outer: '#eb4928', inner: '#ffae38', tip: '#fff4a8', glow: '#ff6633' },
    void: { dark: '#1b1129', outer: '#6d2ca3', inner: '#c94578', tip: '#ff7096', glow: '#a847ff' },
    celestial: { dark: '#7a4b0b', outer: '#f0b938', inner: '#fff099', tip: '#ffffff', glow: '#ffd966' }
  };
  const pal = specs[wingId];
  const cv = new PixelCanvas(64, 64);

  // Graceful curved Xianxia feathered wings
  for (const side of [-1, 1]) {
    const cx = 32;
    const archPts = [
      [3, 30, 14, 17, 29, 11, 3.3],
      [4, 34, 15, 23, 28, 21, 2.7],
      [4, 37, 14, 31, 24, 31, 2.3],
      [4, 40, 11, 39, 18, 42, 1.9],
      [3, 42, 8, 45, 12, 49, 1.5]
    ];
    for (const [x0, y0, x1, y1, x2, y2, th] of archPts) {
      cv.line(cx + side * x0, y0, cx + side * x1, y1, th, pal.dark);
      cv.line(cx + side * x1, y1, cx + side * x2, y2, th * 0.85, pal.dark);
      cv.line(cx + side * x0, y0, cx + side * x1, y1, th * 0.72, pal.outer);
      cv.line(cx + side * x1, y1, cx + side * x2, y2, th * 0.62, pal.outer);
      cv.line(cx + side * (x0 + 1), y0, cx + side * x1, y1 + 0.5, th * 0.4, pal.inner);
      cv.line(cx + side * x1, y1 + 0.5, cx + side * (x2 - 2), y2, th * 0.35, pal.tip);
    }
    cv.ellipse(cx + side * 29, 11, 2, 2, pal.tip);
    cv.ellipse(cx + side * 28, 21, 1.8, 1.8, pal.tip);
  }
  cv.ellipse(32, 34, 3.5, 6, pal.dark);
  cv.ellipse(32, 34, 2, 4, pal.tip);

  cv.outline('#0a0e15');
  cv.glow(32, 30, 29, pal.glow, 95);
  return cv;
}

const outGear = path.resolve('assets/gear');
const outWings = path.resolve('assets/wings');
fs.mkdirSync(outGear, { recursive: true });
fs.mkdirSync(outWings, { recursive: true });

const slots = ['head', 'body', 'boots', 'back', 'weapon', 'treasure'];
for (const slot of slots) {
  for (let r = 0; r < RARITIES.length; r++) {
    const cv = drawGear64(slot, r);
    fs.writeFileSync(path.join(outGear, `${slot}_${r}.png`), encodePng(64, 64, cv.buf));
  }
}

for (const wId of ['feather', 'frost', 'thunder', 'flame', 'void', 'celestial']) {
  const cv = drawWing64(wId);
  fs.writeFileSync(path.join(outWings, `${wId}.png`), encodePng(64, 64, cv.buf));
}

console.log('Generated', slots.length * RARITIES.length, 'gear PNGs and 6 wing PNGs.');
