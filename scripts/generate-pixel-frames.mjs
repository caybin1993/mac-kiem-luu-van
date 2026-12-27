// Generates crisp, original 16-bit pixel-art 9-slice RGBA PNG frame assets for Mặc Kiếm Lưu Vân.
// Uses only Node.js built-ins (fs, path, zlib) — zero external dependencies.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve('assets/ui/frames');
fs.mkdirSync(outDir, { recursive: true });

// Minimal PNG encoder (RGBA 8-bit)
const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[i] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const body = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
function encodePng(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function makeCanvas(w, h) {
  const buf = Buffer.alloc(w * h * 4);
  const px = (x, y, hex, a = 255) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const v = parseInt(hex.slice(1), 16);
    const i = (y * w + x) * 4;
    buf[i] = (v >> 16) & 255;
    buf[i + 1] = (v >> 8) & 255;
    buf[i + 2] = v & 255;
    buf[i + 3] = a;
  };
  const mirrorPx = (x, y, hex, a = 255) => {
    px(x, y, hex, a);
    px(w - 1 - x, y, hex, a);
    px(x, h - 1 - y, hex, a);
    px(w - 1 - x, h - 1 - y, hex, a);
  };
  return { w, h, buf, px, mirrorPx };
}

// 1. Ornate carved bronze-wood panel frame with 4 glowing jade corner gem studs (36x36, slice 12)
function buildPanelFrame() {
  const c = makeCanvas(36, 36);
  const { w, h, px, mirrorPx } = c;
  // Palette inspired by burnished wood, bronze-gold filigree, obsidian outline, and jade corner gems
  const OUT = '#110d0b';      // Deep ink outer outline
  const WOOD_D = '#4e2f1d';   // Dark walnut
  const WOOD_M = '#7c4c28';   // Mid carved wood
  const BRONZE = '#b8763c';   // Burnished copper-bronze
  const GOLD = '#e6b15c';     // Warm gold highlight
  const GOLD_B = '#ffdfa0';   // Bright bevel spark
  const IN_DARK = '#101d21';  // Inner dark teal shadow
  const IN_FILL = '#132429';  // Subtle panel tint (transparent center stays clear)
  const GEM_D = '#1d6f6a';
  const GEM_M = '#46c7b5';
  const GEM_B = '#a8fff0';

  // Straight rails (indices 10..25 repeat cleanly in 9-slice)
  for (let i = 0; i < w; i++) {
    const isBand = (i % 8 === 4);
    const wood = isBand ? GOLD : (i % 2 === 0 ? BRONZE : WOOD_M);
    // Top rail
    px(i, 0, OUT);
    px(i, 1, isBand ? GOLD_B : GOLD);
    px(i, 2, wood);
    px(i, 3, BRONZE);
    px(i, 4, WOOD_D);
    px(i, 5, OUT);
    // Bottom rail
    px(i, h - 1, OUT);
    px(i, h - 2, WOOD_D);
    px(i, h - 3, isBand ? GOLD : BRONZE);
    px(i, h - 4, WOOD_M);
    px(i, h - 5, isBand ? GOLD_B : GOLD);
    px(i, h - 6, OUT);
  }
  for (let j = 0; j < h; j++) {
    const isBand = (j % 8 === 4);
    const wood = isBand ? GOLD : (j % 2 === 0 ? BRONZE : WOOD_M);
    // Left rail
    px(0, j, OUT);
    px(1, j, isBand ? GOLD_B : GOLD);
    px(2, j, wood);
    px(3, j, BRONZE);
    px(4, j, WOOD_D);
    px(5, j, OUT);
    // Right rail
    px(w - 1, j, OUT);
    px(w - 2, j, WOOD_D);
    px(w - 3, j, isBand ? GOLD : BRONZE);
    px(w - 4, j, WOOD_M);
    px(w - 5, j, isBand ? GOLD_B : GOLD);
    px(w - 6, j, OUT);
  }

  // Subtle recessed inner dark-teal line right inside frame
  for (let i = 6; i < w - 6; i++) {
    px(i, 6, IN_DARK, 230);
    px(i, h - 7, IN_DARK, 230);
  }
  for (let j = 6; j < h - 6; j++) {
    px(6, j, IN_DARK, 230);
    px(w - 7, j, IN_DARK, 230);
  }

  // Transparent subtle corner-only backing
  for (let y = 7; y < h - 7; y++) {
    for (let x = 7; x < w - 7; x++) {
      px(x, y, IN_FILL, 0);
    }
  }

  // Ornate carved 11x11 corners with notched pixel silhouette & jade gem stud
  const clear = (x, y) => mirrorPx(x, y, '#000000', 0);
  clear(0, 0); clear(1, 0); clear(0, 1);

  const cornerPattern = [
    [2, 0, OUT], [3, 0, OUT], [4, 0, OUT], [5, 0, OUT], [6, 0, OUT], [7, 0, OUT], [8, 0, OUT],
    [1, 1, OUT], [2, 1, GOLD_B], [3, 1, GOLD], [4, 1, GOLD], [5, 1, BRONZE], [6, 1, GOLD], [7, 1, GOLD_B], [8, 1, GOLD],
    [0, 2, OUT], [1, 2, GOLD_B], [2, 2, GOLD], [3, 2, GEM_D], [4, 2, GEM_M], [5, 2, GOLD], [6, 2, WOOD_D], [7, 2, BRONZE],
    [0, 3, OUT], [1, 3, GOLD], [2, 3, GEM_D], [3, 3, GEM_B], [4, 3, GEM_M], [5, 3, GEM_D], [6, 3, GOLD], [7, 3, WOOD_D],
    [0, 4, OUT], [1, 4, GOLD], [2, 4, GEM_M], [3, 4, GEM_M], [4, 4, GEM_D], [5, 4, GOLD], [6, 4, GOLD_B], [7, 4, OUT],
    [0, 5, OUT], [1, 5, BRONZE], [2, 5, GOLD], [3, 5, GEM_D], [4, 5, GOLD], [5, 5, WOOD_D], [6, 5, OUT], [7, 5, OUT],
    [0, 6, OUT], [1, 6, GOLD], [2, 6, WOOD_D], [3, 6, GOLD], [4, 6, GOLD_B], [5, 6, OUT], [6, 6, GOLD], [7, 6, GOLD_B],
    [0, 7, OUT], [1, 7, GOLD_B], [2, 7, BRONZE], [3, 7, WOOD_D], [4, 7, OUT], [5, 7, OUT], [6, 7, GOLD_B], [7, 7, BRONZE],
    [0, 8, OUT], [1, 8, GOLD], [2, 8, GOLD], [3, 8, BRONZE], [4, 8, WOOD_D], [5, 8, OUT],
  ];
  for (const [x, y, col] of cornerPattern) mirrorPx(x, y, col);

  // Subtle decorative gold dot near inner corner
  mirrorPx(8, 8, GOLD, 235);
  mirrorPx(7, 8, WOOD_D, 230);
  mirrorPx(8, 7, WOOD_D, 230);
  return c;
}

// 2. Chunky pixel-art 24x24 bevel slot frame (slice 8) — reusable for bronze-gold, locked iron, and active jade
function buildSlotFrame({ out, dark, mid, hi, bright, rivet }) {
  const c = makeCanvas(24, 24);
  const { w, h, px, mirrorPx } = c;
  // Rails
  for (let i = 0; i < w; i++) {
    // Top
    px(i, 0, out);
    px(i, 1, i % 4 === 2 ? bright : hi);
    px(i, 2, i % 4 === 2 ? hi : mid);
    px(i, 3, dark);
    px(i, 4, out);
    // Bottom
    px(i, h - 1, out);
    px(i, h - 2, dark);
    px(i, h - 3, i % 4 === 2 ? hi : mid);
    px(i, h - 4, hi);
    px(i, h - 5, out);
  }
  for (let j = 0; j < h; j++) {
    // Left
    px(0, j, out);
    px(1, j, j % 4 === 2 ? bright : hi);
    px(2, j, j % 4 === 2 ? hi : mid);
    px(3, j, dark);
    px(4, j, out);
    // Right
    px(w - 1, j, out);
    px(w - 2, j, dark);
    px(w - 3, j, j % 4 === 2 ? hi : mid);
    px(w - 4, j, hi);
    px(w - 5, j, out);
  }
  // Notched corner bevel
  mirrorPx(0, 0, '#000000', 0);
  mirrorPx(1, 0, out);
  mirrorPx(0, 1, out);
  // Corner brass/gem clasp (6x6)
  const clasp = [
    [1, 1, bright], [2, 1, hi], [3, 1, hi], [4, 1, mid],
    [1, 2, hi], [2, 2, rivet], [3, 2, dark], [4, 2, out],
    [1, 3, hi], [2, 3, dark], [3, 3, hi], [4, 3, out],
    [1, 4, mid], [2, 4, out], [3, 4, out], [4, 4, bright],
  ];
  for (const [x, y, col] of clasp) mirrorPx(x, y, col);
  return c;
}

const frames = [
  ['frame-panel.png', buildPanelFrame()],
  ['frame-slot.png', buildSlotFrame({
    out: '#120d0a',
    dark: '#57331d',
    mid: '#9f612f',
    hi: '#e4a44f',
    bright: '#ffdfa0',
    rivet: '#ffefb8'
  })],
  ['frame-slot-locked.png', buildSlotFrame({
    out: '#0e1114',
    dark: '#2c3138',
    mid: '#4d5560',
    hi: '#7a8490',
    bright: '#a4aeb8',
    rivet: '#c0cad4'
  })],
  ['frame-slot-jade.png', buildSlotFrame({
    out: '#0b1815',
    dark: '#1b5046',
    mid: '#2d8270',
    hi: '#6cd9b8',
    bright: '#d8fff0',
    rivet: '#ffe399'
  })]
];

for (const [name, c] of frames) {
  const full = path.join(outDir, name);
  fs.writeFileSync(full, encodePng(c.w, c.h, c.buf));
  console.log(`Generated ${name} (${c.w}x${c.h}, ${fs.statSync(full).size} bytes)`);
}
