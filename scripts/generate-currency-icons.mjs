// Generates crisp, matching 64x64 RGBA PNG icons for Nguyên Bảo & Linh Ngọc.
import fs from 'node:fs';
import zlib from 'node:zlib';

const W = 64, H = 64;
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}
function writePng(path, rgba) {
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 4 + 1)] = 0;
    rgba.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
  fs.writeFileSync(path, png);
}
const clamp = (v, lo = 0, hi = 255) => Math.max(lo, Math.min(hi, Math.round(v)));
function blend(buf, x, y, r, g, b, a = 1) {
  const ix = Math.round(x), iy = Math.round(y);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || a <= 0) return;
  const i = (iy * W + ix) * 4;
  const sa = Math.min(1, a), da = buf[i + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (oa <= 0) return;
  buf[i] = clamp((r * sa + buf[i] * da * (1 - sa)) / oa);
  buf[i + 1] = clamp((g * sa + buf[i + 1] * da * (1 - sa)) / oa);
  buf[i + 2] = clamp((b * sa + buf[i + 2] * da * (1 - sa)) / oa);
  buf[i + 3] = clamp(oa * 255);
}
function sparkle(buf, cx, cy, size, r, g, b, a = 0.95) {
  for (let d = -size; d <= size; d++) {
    const f = 1 - Math.abs(d) / (size + 0.5);
    blend(buf, cx + d, cy, r, g, b, a * f * f);
    blend(buf, cx, cy + d, r, g, b, a * f * f);
  }
  blend(buf, cx, cy, 255, 255, 240, a);
}
function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    const inter = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi);
    if (inter) inside = !inside;
  }
  return inside;
}
function glowCircle(buf, cx, cy, rad, r, g, b, strength) {
  for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
    for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
      const d = Math.hypot(x - cx, y - cy) / rad;
      if (d < 1) blend(buf, x, y, r, g, b, strength * (1 - d) * (1 - d));
    }
  }
}

// 1. Nguyên Bảo (Ornate Royal Gold Sycee Ingot)
function makeNguyenBao() {
  const buf = Buffer.alloc(W * H * 4);
  glowCircle(buf, 32, 34, 29, 255, 198, 72, 0.34);

  // Curved sycee boat silhouette mask
  const isBoat = (x, y) => {
    const dx = (x - 32) / 26.5;
    if (Math.abs(dx) > 1) return false;
    const topCurve = 31 - 11.5 * Math.pow(Math.abs(dx), 1.9);
    const botCurve = 53 - 12.5 * Math.pow(Math.abs(dx), 2.1);
    return y >= topCurve && y <= botCurve;
  };
  // Central domed pearl / raised gold belly
  const isDome = (x, y) => {
    const dx = (x - 32) / 15.0;
    const dy = (y - 29.5) / 13.0;
    return dx * dx + dy * dy <= 1.0 && y <= 37;
  };
  const isShape = (x, y) => isBoat(x, y) || isDome(x, y);

  // Crisp dark bronze-espresso 2px contour
  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      if (isShape(x, y)) continue;
      let near = false;
      for (let oy = -2; oy <= 2 && !near; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 5 && isShape(x + ox, y + oy)) { near = true; break; }
        }
      }
      if (near) blend(buf, x, y, 76, 36, 12, 1);
    }
  }

  // Paint domed central gold crown
  for (let y = 14; y <= 38; y++) {
    for (let x = 16; x <= 48; x++) {
      if (!isDome(x, y)) continue;
      const nx = (x - 29) / 15, ny = (y - 23) / 14;
      const shade = Math.max(0, Math.min(1, 1 - Math.hypot(nx * 0.9, ny * 0.85) * 0.82));
      const r = 212 + shade * 43;
      const g = 132 + shade * 116;
      const b = 18 + shade * 130;
      blend(buf, x, y, r, g, b, 1);
      // Warm carved rim shadow at base of dome
      if (y >= 34 && Math.abs(x - 32) < 13) blend(buf, x, y, 165, 92, 18, 0.55);
    }
  }
  // Curved specular glint on dome
  glowCircle(buf, 27, 22, 6.5, 255, 252, 212, 0.82);

  // Paint curved sycee boat body with metallic ridges
  for (let y = 16; y <= 55; y++) {
    for (let x = 4; x <= 60; x++) {
      if (!isBoat(x, y)) continue;
      const dx = (x - 32) / 26.5;
      const topCurve = 31 - 11.5 * Math.pow(Math.abs(dx), 1.9);
      const botCurve = 53 - 12.5 * Math.pow(Math.abs(dx), 2.1);
      const ty = (y - topCurve) / Math.max(1, botCurve - topCurve);

      // Rich gold metallic gradient: bright rim -> honey body -> deep bronze bottom
      let r, g, b;
      if (ty < 0.16) { r = 255; g = 238; b = 132; }
      else if (ty < 0.42) { r = 250; g = 196; b = 52; }
      else if (ty < 0.72) { r = 224; g = 148; b = 26; }
      else { r = 158; g = 86; b = 18; }

      // Side winged sheen
      const edge = Math.pow(Math.abs(dx), 1.6);
      r += edge * 22; g += edge * 18; b += edge * 10;
      // Subtle center sheen
      const mid = Math.max(0, 1 - Math.abs(dx + 0.12) * 2.1);
      r += mid * 24; g += mid * 28; b += mid * 26;

      // Top rim highlight stroke
      if (y - topCurve < 2.2) { r = 255; g = 249; b = 196; }
      // Deep inner rim recess around wings
      if (y - topCurve >= 2.2 && y - topCurve < 4.5 && Math.abs(dx) > 0.45) {
        r = 166; g = 96; b = 20;
      }
      blend(buf, x, y, r, g, b, 1);
    }
  }
  // Ornate central diamond stamp embossed on sycee belly
  const stamp = [[32, 37], [38, 42.5], [32, 48], [26, 42.5]];
  for (let y = 36; y <= 49; y++) {
    for (let x = 25; x <= 39; x++) {
      if (inPoly(x, y, stamp)) blend(buf, x, y, 255, 224, 108, 0.72);
    }
  }
  const innerStamp = [[32, 39.5], [35.5, 42.5], [32, 45.5], [28.5, 42.5]];
  for (let y = 39; y <= 46; y++) {
    for (let x = 28; x <= 36; x++) {
      if (inPoly(x, y, innerStamp)) blend(buf, x, y, 186, 106, 22, 0.75);
    }
  }

  sparkle(buf, 14, 17, 4, 255, 245, 165, 0.95);
  sparkle(buf, 50, 21, 3, 255, 232, 130, 0.85);
  return buf;
}

// 2. Linh Ngọc (Ornate Faceted Celestial Spirit Jade Gem)
function makeLinhNgoc() {
  const buf = Buffer.alloc(W * H * 4);
  glowCircle(buf, 32, 32, 29, 76, 240, 212, 0.36);

  // Elegant elongated hexagonal spirit jade silhouette
  const outer = [
    [32, 5], [50, 17], [54, 34], [47, 50],
    [32, 59], [17, 50], [10, 34], [14, 17]
  ];
  const inner = [
    [32, 15], [42, 23], [44, 34], [40, 44],
    [32, 49], [24, 44], [20, 34], [22, 23]
  ];

  // Crisp deep emerald-navy 2px contour
  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      if (inPoly(x, y, outer)) continue;
      let near = false;
      for (let oy = -2; oy <= 2 && !near; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 5 && inPoly(x + ox, y + oy, outer)) { near = true; break; }
        }
      }
      if (near) blend(buf, x, y, 11, 46, 52, 1);
    }
  }

  // Faceted bevel shading around outer rim -> luminous jade core
  const facets = [
    { poly: [outer[0], outer[1], inner[1], inner[0]], col: [132, 255, 235] },
    { poly: [outer[1], outer[2], inner[2], inner[1]], col: [58, 224, 198] },
    { poly: [outer[2], outer[3], inner[3], inner[2]], col: [34, 184, 166] },
    { poly: [outer[3], outer[4], inner[4], inner[3]], col: [20, 140, 134] },
    { poly: [outer[4], outer[5], inner[5], inner[4]], col: [16, 122, 122] },
    { poly: [outer[5], outer[6], inner[6], inner[5]], col: [32, 178, 164] },
    { poly: [outer[6], outer[7], inner[7], inner[6]], col: [84, 240, 218] },
    { poly: [outer[7], outer[0], inner[0], inner[7]], col: [192, 255, 244] }
  ];
  for (const f of facets) {
    for (let y = 4; y < H - 4; y++) {
      for (let x = 4; x < W - 4; x++) {
        if (!inPoly(x, y, f.poly)) continue;
        const n = (y < 28 ? 10 : -8);
        blend(buf, x, y, f.col[0] + n, f.col[1] + n, f.col[2] + n, 1);
      }
    }
  }

  // Inner spirit jade table with radiant aqua-emerald gradient
  for (let y = 14; y <= 50; y++) {
    for (let x = 19; x <= 45; x++) {
      if (!inPoly(x, y, inner)) continue;
      const d = Math.hypot((x - 29) / 14, (y - 26) / 18);
      const t = Math.max(0, Math.min(1, 1 - d * 0.85));
      blend(buf, x, y, 42 + t * 188, 206 + t * 49, 188 + t * 62, 1);
    }
  }

  // Crisp facet ridge lines
  const drawSeg = (a, b, r, g, bl, al) => {
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      blend(buf, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, r, g, bl, al);
    }
  };
  for (let i = 0; i < outer.length; i++) {
    drawSeg(outer[i], inner[i], 210, 255, 248, 0.45);
    drawSeg(inner[i], inner[(i + 1) % inner.length], 230, 255, 250, 0.52);
  }
  // Diagonal crystalline glint & golden-white star
  drawSeg([22, 23], [35, 17], 255, 255, 255, 0.85);
  glowCircle(buf, 27, 24, 6, 235, 255, 252, 0.82);

  // Subtle gold crown clasp accents at top & bottom tip
  for (let y = 4; y <= 8; y++) for (let x = 30; x <= 34; x++) blend(buf, x, y, 255, 224, 128, 0.9);
  for (let y = 56; y <= 59; y++) for (let x = 30; x <= 34; x++) blend(buf, x, y, 214, 168, 72, 0.85);

  sparkle(buf, 16, 13, 4, 218, 255, 248, 0.95);
  sparkle(buf, 49, 44, 3, 148, 255, 235, 0.85);
  return buf;
}

writePng('assets/ui/nguyen-bao.png', makeNguyenBao());
writePng('assets/ui/linh-ngoc.png', makeLinhNgoc());
console.log('Generated assets/ui/nguyen-bao.png and assets/ui/linh-ngoc.png (64x64 RGBA PNG)');
