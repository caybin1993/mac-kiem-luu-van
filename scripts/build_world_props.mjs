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

class Cv {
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
  outline(col = '#0d141c') {
    const [r, g, b] = hex(col);
    const copy = Buffer.from(this.buf);
    const op = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && copy[(y * this.w + x) * 4 + 3] > 140;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (op(x, y)) continue;
        if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) this.blend(x, y, r, g, b, 235);
      }
    }
  }
}

// 1. Upright Lush Xianxia Pine Tree (64x80)
function makePine() {
  const c = new Cv(64, 80);
  // Trunk
  c.rect(28, 52, 8, 22, '#4a2d1e');
  c.rect(29, 52, 3, 21, '#6e452f');
  c.rect(26, 71, 12, 4, '#3b2317');
  // 4 layered conical boughs (strictly upright!)
  const layers = [
    [32, 54, 24, 10, '#14382b', '#1f543e', '#2d7556'],
    [32, 42, 20, 10, '#163f30', '#246349', '#358763'],
    [32, 30, 16, 10, '#1a4a38', '#2b7355', '#409c72'],
    [32, 18, 11, 10, '#205742', '#348563', '#4fb384']
  ];
  for (const [cx, cy, rx, ry, d, m, l] of layers) {
    c.ellipse(cx, cy + 2, rx, ry, d);
    c.ellipse(cx, cy, rx - 2, ry - 1, m);
    c.ellipse(cx - 3, cy - 2, rx * 0.55, ry * 0.55, l);
  }
  c.outline('#0c1714');
  return c;
}

// 2. Upright Crimson Plum / Sakura Tree (64x80)
function makePlum() {
  const c = new Cv(64, 80);
  c.rect(28, 48, 8, 26, '#3d211d');
  c.rect(29, 48, 3, 25, '#59332d');
  c.rect(22, 40, 10, 4, '#3d211d');
  c.rect(34, 42, 10, 4, '#3d211d');
  const clusters = [
    [32, 24, 17, 13], [19, 32, 12, 10], [45, 32, 12, 10], [26, 38, 13, 10], [39, 38, 13, 10]
  ];
  for (const [cx, cy, rx, ry] of clusters) {
    c.ellipse(cx, cy + 2, rx, ry, '#7a1f36');
    c.ellipse(cx, cy, rx - 2, ry - 1, '#bf3758');
    c.ellipse(cx - 2, cy - 2, rx * 0.55, ry * 0.55, '#f27292');
    c.rect(cx - 2, cy - 3, 2, 2, '#ffd9e3');
    c.rect(cx + 3, cy - 1, 2, 2, '#ffd9e3');
  }
  c.outline('#1c0d12');
  return c;
}

// 3. Mountain Boulder (56x48)
function makeRock() {
  const c = new Cv(56, 48);
  c.ellipse(28, 28, 20, 14, '#2d3942');
  c.ellipse(27, 25, 18, 12, '#4a5c69');
  c.ellipse(24, 21, 11, 7, '#6c8291');
  c.ellipse(35, 29, 8, 6, '#394852');
  // Moss patch on top
  c.ellipse(22, 18, 6, 3, '#3b7349');
  c.outline('#0f161c');
  return c;
}

// 4. Mossy Fallen Log (64x40)
function makeLog() {
  const c = new Cv(64, 40);
  c.rect(10, 18, 44, 14, '#3d271c');
  c.rect(12, 19, 40, 10, '#5c3c2b');
  c.rect(14, 20, 36, 4, '#75503b');
  c.ellipse(11, 25, 4, 7, '#8f6948');
  c.ellipse(53, 25, 4, 7, '#2e1c13');
  c.ellipse(26, 20, 7, 3, '#3d7a47');
  c.ellipse(40, 22, 5, 2.5, '#4c9658');
  c.outline('#120c09');
  return c;
}

// 5. Iconic Stone Wolf Statue Shrine (64x80)
function makeShrine() {
  const c = new Cv(64, 80);
  // Pedestal
  c.rect(12, 54, 40, 18, '#2d3942');
  c.rect(14, 55, 36, 14, '#475863');
  c.rect(18, 46, 28, 10, '#5d707d');
  c.rect(20, 47, 24, 4, '#7b909e');
  // Seated stone wolf statue
  c.ellipse(32, 34, 11, 14, '#546673');
  c.ellipse(31, 32, 9, 12, '#6d8291');
  c.rect(25, 14, 14, 13, '#7b909e'); // head
  c.rect(25, 9, 4, 6, '#6d8291'); // ears
  c.rect(35, 9, 4, 6, '#6d8291');
  c.rect(34, 18, 3, 2, '#6df4ff'); // rune eye
  // Red shrine scarf
  c.rect(23, 26, 18, 5, '#b82e28');
  c.rect(25, 27, 14, 2, '#e34f44');
  c.rect(22, 31, 4, 7, '#b82e28');
  c.outline('#0d141c');
  return c;
}

// 6. Spirit Crystal Cluster (48x56)
function makeCrystal() {
  const c = new Cv(48, 56);
  c.rect(12, 34, 24, 14, '#242e3b');
  c.rect(18, 14, 12, 26, '#2bb8cc');
  c.rect(20, 16, 6, 22, '#78f7ff');
  c.rect(10, 24, 9, 16, '#5c3ec7');
  c.rect(12, 26, 4, 12, '#b694ff');
  c.rect(29, 22, 9, 18, '#2694ad');
  c.rect(31, 24, 4, 14, '#6eeeff');
  c.outline('#0c121c');
  return c;
}

// 7. Village Pavilion Building (96x88)
function makePavilion() {
  const c = new Cv(96, 88);
  // Stone foundation
  c.rect(10, 66, 76, 14, '#455159');
  c.rect(12, 67, 72, 6, '#64737d');
  // Red wooden pillars & walls
  c.rect(16, 40, 64, 28, '#291c18');
  c.rect(20, 42, 56, 24, '#3d2a22');
  c.rect(18, 40, 6, 28, '#a62f26');
  c.rect(72, 40, 6, 28, '#a62f26');
  c.rect(40, 48, 16, 18, '#17110f'); // doorway
  c.rect(28, 46, 8, 10, '#f0b854'); // warm window
  c.rect(60, 46, 8, 10, '#f0b854');
  // Curved tiled roof (2 tiers)
  c.rect(6, 32, 84, 10, '#1f2b38');
  c.rect(10, 26, 76, 8, '#2c3d4f');
  c.rect(18, 18, 60, 10, '#223140');
  c.rect(24, 12, 48, 7, '#34495e');
  c.rect(22, 10, 52, 3, '#e0b051'); // gold roof ridge
  c.rect(6, 38, 84, 3, '#c79642'); // gold eaves trim
  c.outline('#0b1017');
  return c;
}

// 8. Seamless 128x128 Ground Tiles (no trees baked in!)
function makeGroundTile(baseHex, speckDark, speckLight, pebbleHex) {
  const c = new Cv(128, 128);
  c.rect(0, 0, 128, 128, baseHex);
  for (let i = 0; i < 95; i++) {
    const x = (i * 53 + 7) % 124;
    const y = (i * 89 + 13) % 124;
    c.rect(x, y, 4, 2, speckDark, 90);
    c.rect((x + 19) % 124, (y + 37) % 124, 3, 2, speckLight, 70);
    if (i % 7 === 0) c.rect((x + 41) % 124, (y + 11) % 124, 4, 3, pebbleHex, 140);
  }
  return c;
}

const outProps = path.resolve('assets/props');
const outTerrain = path.resolve('assets/terrain');
fs.mkdirSync(outProps, { recursive: true });
fs.mkdirSync(outTerrain, { recursive: true });

const props = {
  pine: makePine(),
  plum: makePlum(),
  rock: makeRock(),
  log: makeLog(),
  shrine: makeShrine(),
  crystal: makeCrystal(),
  pavilion: makePavilion()
};
for (const [k, cv] of Object.entries(props)) {
  fs.writeFileSync(path.join(outProps, `${k}.png`), encodePng(cv.w, cv.h, cv.buf));
}

const terrains = {
  village: makeGroundTile('#4b6343', '#3b5034', '#617d56', '#727a70'),
  pine: makeGroundTile('#4d4b37', '#3c3a29', '#615e46', '#69584a'),
  peak: makeGroundTile('#2b3145', '#202536', '#39415c', '#535d78')
};
for (const [k, cv] of Object.entries(terrains)) {
  fs.writeFileSync(path.join(outTerrain, `${k}.png`), encodePng(cv.w, cv.h, cv.buf));
}

console.log('Generated 7 upright prop PNGs and 3 seamless terrain PNGs.');
