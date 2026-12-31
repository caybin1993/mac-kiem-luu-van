import {trackSceneImage} from './sceneArtLoading.js';
// Reusable Seamless Tile + Modular Y-Sorted Props engine for large hunting maps.
// First adopted by Vụ Trà Bình (`tea`), ready for any future hunting map.

import {withMapSway,reducedMapMotion} from './mapMotion.js';
const _imgCache = new Map();
export function primeTiledBiomeImage(src,img){if(img)_imgCache.set(src,img);}
const _patternCache = new WeakMap();

function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getImg(src) {
  if (typeof Image === 'undefined') return null;
  let img = _imgCache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    _imgCache.set(src, img);
  }
  trackSceneImage(img);
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function getPattern(ctx, img) {
  if (!img) return null;
  let byImg = _patternCache.get(ctx);
  if (!byImg) {
    byImg = new Map();
    _patternCache.set(ctx, byImg);
  }
  let pat = byImg.get(img);
  if (!pat) {
    pat = ctx.createPattern(img, 'repeat');
    byImg.set(img, pat);
  }
  return pat;
}

export function isTiledBiomeZone(zone) {
  return Boolean(zone?.tiledBiome?.id);
}

// Kick off soft preloading for a biome's tiles and props (never blocks or throws in Node tests)
export function preloadTiledBiome(cfg) {
  if (!cfg?.id || typeof Image === 'undefined') return;
  const ver = cfg.ver || '20261227tb1';
  for (const name of ['grass_tile', 'path_tile', 'water_tile']) {
    getImg(`assets/tiles/${cfg.id}/${name}.png?v=${ver}`);
  }
  if (cfg.sheet) getImg(getSheetSrc(cfg, 'sheet'));
  if (cfg.waterSheet) getImg(getSheetSrc(cfg, 'water'));
  for (const id of cfg.propAssets || []) {
    getImg(`assets/props/${cfg.id}/${id}.png?v=${ver}`);
  }
}

// Cached deterministic ground scatter (grass tufts, clover dots, wildflowers, fallen tea petals)
const _scatterCache = new Map();
const _cobbleCache = new Map();
const _lilyCache = new Map();
let _mistSprite = null;
let _lanternGlowSprite = null;
let _daisGlowSprite = null;

function getSoftGlowSprite(key, size, stops) {
  if (typeof document === 'undefined') return null;
  if (key === 'mist' && _mistSprite) return _mistSprite;
  if (key === 'lantern' && _lanternGlowSprite) return _lanternGlowSprite;
  if (key === 'dais' && _daisGlowSprite) return _daisGlowSprite;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext?.('2d');
  if (!g?.createRadialGradient) return null;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, r * 0.05, r, r, r);
  for (const [off, col] of stops) grad.addColorStop(off, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  if (key === 'mist') _mistSprite = c;
  else if (key === 'lantern') _lanternGlowSprite = c;
  else if (key === 'dais') _daisGlowSprite = c;
  return c;
}

function getSheetSrc(cfg, key = 'sheet') {
  const path = key === 'water' ? cfg?.waterSheet : cfg?.sheet;
  if (!path) return null;
  const ver = cfg.ver || '20261230vtb2';
  return `${path}?v=${ver}`;
}

function drawSheetProp(ctx, cfg, p, x, y, w, h) {
  const isWater = p.sheetKey === 'water';
  const cell = isWater ? cfg?.waterSheetCells?.[p.cell] : cfg?.sheetCells?.[p.cell];
  if (!cell) return false;
  const sheet = getImg(getSheetSrc(cfg, isWater ? 'water' : 'sheet'));
  if (!sheet) return false;
  const [sx, sy, sw, sh] = cell;
  if (p.flipX) {
    ctx.save();
    ctx.translate(Math.round(x + w), Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(sheet, sx, sy, sw, sh, 0, 0, w, h);
    ctx.restore();
  } else {
    ctx.drawImage(sheet, sx, sy, sw, sh, Math.round(x), Math.round(y), w, h);
  }
  return true;
}

function tileHash(ix, iy, seed = 17) {
  let h = (Math.imul(ix + 1013, 374761393) ^ Math.imul(iy + 2131, 668265263) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

// Draw repeating square tiles with deterministic 90° rotation + flipX/flipY by grid hash (zero rigid repetition, +0.5px overlap prevents seams)
function drawHashedTileGrid(ctx, img, cell, tileSize, vx0, vy0, vx1, vy1, seed = 17, rotate = true) {
  if (!img || !cell) return false;
  const [sx, sy, sw, sh] = cell;
  const c0 = Math.floor(vx0 / tileSize);
  const c1 = Math.ceil(vx1 / tileSize);
  const r0 = Math.floor(vy0 / tileSize);
  const r1 = Math.ceil(vy1 / tileSize);
  const drawSize = tileSize + 1;
  const half = drawSize / 2;
  for (let r = r0; r <= r1; r++) {
    const cy = r * tileSize + tileSize / 2;
    for (let c = c0; c <= c1; c++) {
      const cx = c * tileSize + tileSize / 2;
      const h = tileHash(c, r, seed);
      const rot = rotate ? (h & 3) * (Math.PI / 2) : 0;
      const fx = (h & 4) ? -1 : 1;
      const fy = (h & 8) ? -1 : 1;
      ctx.save();
      ctx.translate(cx, cy);
      if (rot) ctx.rotate(rot);
      if (fx !== 1 || fy !== 1) ctx.scale(fx, fy);
      ctx.drawImage(img, sx, sy, sw, sh, -half, -half, drawSize, drawSize);
      ctx.restore();
    }
  }
  return true;
}

const _sheetPatternCache = new Map();
function getHashedSheetPattern(ctx, img, cell, cacheKey, tileSize = 128, seed = 31) {
  if (!img || !cell || typeof document === 'undefined') return null;
  let entry = _sheetPatternCache.get(cacheKey);
  if (!entry) {
    const off = document.createElement('canvas');
    off.width = tileSize * 2;
    off.height = tileSize * 2;
    const og = off.getContext?.('2d');
    if (!og) return null;
    drawHashedTileGrid(og, img, cell, tileSize, 0, 0, tileSize * 2, tileSize * 2, seed, true);
    entry = off;
    _sheetPatternCache.set(cacheKey, entry);
  }
  return getPattern(ctx, entry);
}

function getCobblestones(zone) {
  const cfg = zone.tiledBiome;
  const key = `${zone.id}:${zone.w}x${zone.h}:${cfg.scatterSeed || 1}:cobble`;
  if (_cobbleCache.has(key)) return _cobbleCache.get(key);
  const rng = seededRng((cfg.scatterSeed || 202612) + 911);
  const stones = [];
  for (const seg of cfg.paths || []) {
    const pw = seg.width || 140;
    const pts = seg.points || [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 10) continue;
      const nx = -dy / len, ny = dx / len;
      const step = pw >= 120 ? 52 : 46;
      const rows = Math.max(1, Math.floor(len / step));
      for (let r = 0; r <= rows; r++) {
        const t = r / Math.max(1, rows);
        const bx = x1 + dx * t;
        const by = y1 + dy * t;
        const cols = pw >= 130 ? (r % 2 === 0 ? 2 : 3) : 1;
        for (let c = 0; c < cols; c++) {
          const spread = cols === 1 ? (rng() - 0.5) * 14 : ((c / (cols - 1)) - 0.5) * (pw * 0.52) + (rng() - 0.5) * 16;
          const jitter = (rng() - 0.5) * 12;
          stones.push({
            x: bx + nx * spread + (dx / len) * jitter,
            y: by + ny * spread + (dy / len) * jitter,
            rx: 11 + rng() * 8,
            ry: 7 + rng() * 5,
            rot: (rng() - 0.5) * 0.7,
            shade: rng() < 0.4 ? '#939b8a' : rng() < 0.75 ? '#a2aa98' : '#b2b8a8'
          });
        }
      }
    }
  }
  if (cfg.plaza) {
    const { x: cx, y: cy, r } = cfg.plaza;
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + (rng() - 0.5) * 0.2;
      const dist = 36 + rng() * (r - 58);
      stones.push({
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist * 0.86,
        rx: 12 + rng() * 7,
        ry: 8 + rng() * 5,
        rot: ang + rng() * 0.4,
        shade: i % 2 === 0 ? '#9ca493' : '#adb4a4'
      });
    }
  }
  _cobbleCache.set(key, stones);
  return stones;
}

function getWaterLilies(zone) {
  const cfg = zone.tiledBiome;
  const key = `${zone.id}:${zone.w}x${zone.h}:lilies`;
  if (_lilyCache.has(key)) return _lilyCache.get(key);
  const rng = seededRng((cfg.scatterSeed || 202612) + 404);
  const items = [];
  const areas = cfg.waterAreas || [];
  for (const wa of areas) {
    const n = wa.w > wa.h ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const lx = wa.x + 36 + rng() * Math.max(20, wa.w - 72);
      const ly = wa.y + 28 + rng() * Math.max(20, wa.h - 56);
      items.push({
        x: lx, y: ly,
        r: 9 + rng() * 7,
        rot: rng() * Math.PI * 2,
        phase: rng() * Math.PI * 2,
        lotus: i % 2 === 0
      });
    }
  }
  _lilyCache.set(key, items.slice(0, 10));
  return _lilyCache.get(key);
}

function getGroundScatter(zone) {
  const cfg = zone.tiledBiome;
  const key = `${zone.id}:${zone.w}x${zone.h}:${cfg.scatterSeed || 1}`;
  if (_scatterCache.has(key)) return _scatterCache.get(key);
  const rng = seededRng(cfg.scatterSeed || 202612);
  const items = [];
  const count = Math.min(480, Math.round((zone.w * zone.h) / 14000));
  const petalColors = cfg.petalColors || ['#fffaf0', '#ffd966', '#ffd6e2'];
  for (let i = 0; i < count; i++) {
    items.push({
      x: rng() * zone.w,
      y: rng() * zone.h,
      kind: rng() < 0.42 ? 'flower' : rng() < 0.62 ? 'petal' : rng() < 0.82 ? 'tuft' : 'clover',
      r: 2.0 + rng() * 2.8,
      rot: rng() * Math.PI * 2,
      col: petalColors[Math.floor(rng() * petalColors.length)]
    });
  }
  _scatterCache.set(key, items);
  return items;
}

// Draw Layer 1: Seamless grass tile -> Paths -> Animated Water -> Scatter -> Ground Props (bridges)
export function drawTiledBiomeGround(ctx, zone, time, camera, vw, vh) {
  const cfg = zone.tiledBiome;
  if (!cfg) return false;
  preloadTiledBiome(cfg);
  const ver = cfg.ver || '20261227tb1';
  const grassImg = getImg(`assets/tiles/${cfg.id}/grass_tile.png?v=${ver}`);
  const pathImg = getImg(`assets/tiles/${cfg.id}/path_tile.png?v=${ver}`);
  const waterImg = getImg(`assets/tiles/${cfg.id}/water_tile.png?v=${ver}`);

  const vx0 = Math.max(0, camera.x - 32);
  const vy0 = Math.max(0, camera.y - 32);
  const vx1 = Math.min(zone.w, camera.x + vw + 32);
  const vy1 = Math.min(zone.h, camera.y + vh + 32);

  const waterSheet = cfg.waterSheet ? getImg(getSheetSrc(cfg, 'water')) : null;
  const wCells = cfg.waterSheetCells || {};

  // 1) Seamless grass fill (hash-rotated/flipped col 0 tile from vtb_tiles_water_sheet.png when ready)
  ctx.save();
  if (waterSheet && wCells.tile_grass) {
    drawHashedTileGrid(ctx, waterSheet, wCells.tile_grass, 160, vx0, vy0, vx1, vy1, cfg.scatterSeed || 17, true);
  } else {
    const grassPat = getPattern(ctx, grassImg);
    ctx.fillStyle = grassPat || zone.ground || '#52764c';
    ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
    if (cfg.grassTint) {
      ctx.fillStyle = cfg.grassTint;
      ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
    }
  }
  ctx.restore();

  // 2) Warm golden-earth compacted paths (col 1) + mossy cobblestone core (col 2)
  if (cfg.paths?.length) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const dirtPat = (waterSheet && wCells.tile_dirt)
      ? getHashedSheetPattern(ctx, waterSheet, wCells.tile_dirt, `${cfg.id}:dirt:${cfg.ver}`, 128, 41)
      : null;
    const cobblePat = (waterSheet && wCells.tile_cobble)
      ? getHashedSheetPattern(ctx, waterSheet, wCells.tile_cobble, `${cfg.id}:cobble:${cfg.ver}`, 128, 73)
      : null;
    const pathPat = dirtPat || getPattern(ctx, pathImg);

    // Soft mossy earth transition edge
    for (const seg of cfg.paths) {
      ctx.strokeStyle = cfg.pathRim || 'rgba(72, 92, 54, 0.28)';
      ctx.lineWidth = (seg.width || 140) + 28;
      ctx.beginPath();
      seg.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
    // Outer warm compacted dirt road
    for (const seg of cfg.paths) {
      ctx.strokeStyle = pathPat || zone.pathColor || '#b89e72';
      ctx.lineWidth = seg.width || 140;
      ctx.beginPath();
      seg.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
    // Inner mossy cobblestone tile paving (if sheet loaded)
    if (cobblePat) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      for (const seg of cfg.paths) {
        ctx.strokeStyle = cobblePat;
        ctx.lineWidth = Math.max(58, (seg.width || 140) - 34);
        ctx.beginPath();
        seg.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
      }
      ctx.restore();
    }
    // Central clearing circle
    if (cfg.plaza) {
      ctx.beginPath();
      ctx.arc(cfg.plaza.x, cfg.plaza.y, cfg.plaza.r + 16, 0, Math.PI * 2);
      ctx.fillStyle = cfg.pathRim || 'rgba(72, 92, 54, 0.26)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cfg.plaza.x, cfg.plaza.y, cfg.plaza.r, 0, Math.PI * 2);
      ctx.fillStyle = pathPat || zone.pathColor || '#b89e72';
      ctx.fill();
      if (cobblePat) {
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(cfg.plaza.x, cfg.plaza.y, cfg.plaza.r - 18, 0, Math.PI * 2);
        ctx.fillStyle = cobblePat;
        ctx.fill();
        ctx.restore();
      }
    }
    // Fallback procedural cobblestones only when tile sheet is not yet loaded
    if (cfg.cobble && !cobblePat) {
      const stones = getCobblestones(zone);
      for (const st of stones) {
        if (st.x + 24 < vx0 || st.x - 24 > vx1 || st.y + 18 < vy0 || st.y - 18 > vy1) continue;
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.rotate(st.rot);
        ctx.fillStyle = 'rgba(66, 56, 40, 0.22)';
        ctx.beginPath();
        ctx.ellipse(1, 2.5, st.rx, st.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = st.shade;
        ctx.beginPath();
        ctx.ellipse(0, 0, st.rx, st.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(232, 236, 222, 0.32)';
        ctx.beginPath();
        ctx.ellipse(-st.rx * 0.2, -st.ry * 0.25, st.rx * 0.55, st.ry * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // 3) Animated flowing water stream (unified multi-rect clip so overlapping branches have ZERO inner borders!)
  if (cfg.waterAreas?.length) {
    ctx.save();
    const waterPat = (waterSheet && wCells.tile_water)
      ? getHashedSheetPattern(ctx, waterSheet, wCells.tile_water, `${cfg.id}:water:${cfg.ver}`, 160, 89)
      : getPattern(ctx, waterImg);
    const lowFx = reducedMapMotion();
    const visAreas = cfg.waterAreas.filter(w => !(w.x + w.w < vx0 || w.x > vx1 || w.y + w.h < vy0 || w.y > vy1));
    if (visAreas.length) {
      let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
      for (const w of visAreas) {
        if (w.x < bx0) bx0 = w.x;
        if (w.y < by0) by0 = w.y;
        if (w.x + w.w > bx1) bx1 = w.x + w.w;
        if (w.y + w.h > by1) by1 = w.y + w.h;
      }
      // Pass A: outer soft sandy-moss bank rim
      ctx.fillStyle = 'rgba(136, 132, 98, 0.55)';
      ctx.beginPath();
      for (const w of visAreas) {
        if (ctx.roundRect) ctx.roundRect(w.x - 14, w.y - 14, w.w + 28, w.h + 28, w.radius || 52);
        else ctx.rect(w.x - 14, w.y - 14, w.w + 28, w.h + 28);
      }
      ctx.fill();
      // Pass B: inner mossy bank rim
      ctx.fillStyle = '#5a7256';
      ctx.beginPath();
      for (const w of visAreas) {
        if (ctx.roundRect) ctx.roundRect(w.x - 6, w.y - 6, w.w + 12, w.h + 12, w.radius || 46);
        else ctx.rect(w.x - 6, w.y - 6, w.w + 12, w.h + 12);
      }
      ctx.fill();
      // Pass C: single unified clip for ALL water rectangles — ZERO overlap seam inside the stream!
      ctx.save();
      ctx.beginPath();
      for (const w of visAreas) {
        if (ctx.roundRect) ctx.roundRect(w.x, w.y, w.w, w.h, w.radius || 42);
        else ctx.rect(w.x, w.y, w.w, w.h);
      }
      ctx.clip();
      ctx.fillStyle = '#3b8690';
      ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
      if (waterPat) {
        ctx.fillStyle = waterPat;
        ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
        if (!lowFx) {
          ctx.save();
          ctx.globalAlpha = 0.14;
          ctx.translate((time * 14) % 320, (time * 9) % 320);
          ctx.fillStyle = waterPat;
          ctx.fillRect(bx0 - 320, by0 - 320, (bx1 - bx0) + 640, (by1 - by0) + 640);
          ctx.restore();
          ctx.save();
          ctx.globalAlpha = 0.18;
          ctx.translate((-time * 11) % 320, (time * 13) % 320);
          ctx.fillStyle = waterPat;
          ctx.fillRect(bx0 - 320, by0 - 320, (bx1 - bx0) + 640, (by1 - by0) + 640);
          ctx.restore();
        }
      }
      // Subtle sunlit ripple glints across unified stream
      ctx.strokeStyle = 'rgba(232, 254, 255, 0.28)';
      ctx.lineWidth = 1.6;
      const glintCount = lowFx ? 4 : 7;
      for (let i = 0; i < glintCount; i++) {
        const lx = bx0 + ((i * 97 + (lowFx ? 0 : time * 18)) % Math.max(40, bx1 - bx0));
        const ly = by0 + ((i * 73 + 22) % Math.max(40, by1 - by0));
        ctx.beginPath();
        ctx.moveTo(lx - 13, ly);
        ctx.lineTo(lx + 13, ly);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Floating lily pads & lotus blossoms (max 10)
    const lilies = getWaterLilies(zone);
    for (const l of lilies) {
      if (l.x + 20 < vx0 || l.x - 20 > vx1 || l.y + 20 < vy0 || l.y - 20 > vy1) continue;
      const bobX = lowFx ? 0 : Math.sin(time * 0.8 + l.phase) * 3.5;
      const bobY = lowFx ? 0 : Math.cos(time * 0.65 + l.phase) * 2.5;
      ctx.save();
      ctx.translate(l.x + bobX, l.y + bobY);
      ctx.rotate(l.rot + (lowFx ? 0 : Math.sin(time * 0.4 + l.phase) * 0.08));
      ctx.fillStyle = '#4e8c57';
      ctx.beginPath();
      ctx.arc(0, 0, l.r, 0.35, Math.PI * 2 - 0.35);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(164, 214, 146, 0.45)';
      ctx.beginPath();
      ctx.arc(-l.r * 0.2, -l.r * 0.2, l.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      if (l.lotus) {
        ctx.fillStyle = '#f8f2e8';
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 3.4, Math.sin(a) * 2.6, 3.6, 2.0, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f0d46a';
        ctx.beginPath();
        ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // 4) Seeded ground scatter (wildflowers, fallen tea petals, tiny grass tufts & clovers)
  const scatter = getGroundScatter(zone);
  ctx.save();
  for (const s of scatter) {
    if (s.x < vx0 || s.x > vx1 || s.y < vy0 || s.y > vy1) continue;
    if (s.kind === 'flower') {
      ctx.fillStyle = s.col === '#ffd6e2' ? '#fffdf2' : s.col;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e7c85c';
      ctx.beginPath();
      ctx.arc(s.x + s.r * 0.75, s.y - s.r * 0.45, s.r * 0.36, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.kind === 'petal') {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.col;
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.ellipse(0, 0, s.r * 1.15, s.r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (s.kind === 'tuft') {
      ctx.fillStyle = 'rgba(42, 74, 38, 0.50)';
      ctx.fillRect(s.x - 1, s.y - 3, 2, 4);
      ctx.fillRect(s.x + 2, s.y - 4, 2, 5);
      ctx.fillRect(s.x - 4, s.y - 2, 2, 3);
    } else {
      ctx.fillStyle = 'rgba(116, 174, 92, 0.58)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.1, 0, Math.PI * 2);
      ctx.arc(s.x + 3, s.y + 1, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 5) Ground-layer modular props (bridges & jade portal dais render BENEATH character feet!)
  const daisGlow = getSoftGlowSprite('dais', 160, [
    [0, 'rgba(130, 255, 224, 0.55)'],
    [0.45, 'rgba(64, 214, 186, 0.20)'],
    [1, 'rgba(64, 214, 186, 0)']
  ]);
  for (const p of zone.props || []) {
    if (!p.propId || !p.ground) continue;
    const w = p.w || 160;
    const h = p.h || 100;
    if (p.x + w < vx0 || p.x - w > vx1 || p.y + h < vy0 || p.y - h > vy1) continue;
    if (p.cell) {
      drawSheetProp(ctx, cfg, p, p.x - w / 2, p.y - h / 2, w, h);
      if (p.propId === 'vtb_portal_dais' && daisGlow && !reducedMapMotion()) {
        const pulse = 0.22 + 0.14 * Math.sin(time * 2.2);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = pulse;
        ctx.drawImage(daisGlow, p.x - w * 0.42, p.y - h * 0.46, w * 0.84, h * 0.82);
        ctx.restore();
      }
      if (p.propId === 'vtb_waterfall' && !reducedMapMotion()) {
        // Gentle vibrating white foam at cascade base (3 lightweight ellipses)
        ctx.save();
        for (let k = 0; k < 3; k++) {
          const fx = p.x + (k - 1) * (w * 0.14) + Math.sin(time * 6.0 + k * 2.1) * 2.5;
          const fy = p.y + h * 0.22 + (k === 1 ? 6 : 0) + Math.cos(time * 5.2 + k) * 2;
          ctx.fillStyle = k === 1 ? 'rgba(240, 254, 255, 0.42)' : 'rgba(220, 248, 252, 0.30)';
          ctx.beginPath();
          ctx.ellipse(fx, fy, 18 + Math.sin(time * 7 + k) * 4, 6 + Math.cos(time * 6 + k) * 1.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      continue;
    }
    const img = getImg(`assets/props/${cfg.id}/${p.propId}.png?v=${ver}`);
    if (img) {
      ctx.drawImage(img, Math.round(p.x - w / 2), Math.round(p.y - h / 2), w, h);
    }
  }
  return true;
}

// Push Layer 2 tall modular props into the shared Y-sorted `drawList` alongside players, monsters & herbs
export function pushTiledBiomeProps(ctx, zone, drawList, camera, vw, vh,time=null) {
  const cfg = zone.tiledBiome;
  if (!cfg) return;
  const ver = cfg.ver || '20261227tb1';
  const vx0 = camera.x - 180;
  const vx1 = camera.x + vw + 180;
  const vy0 = camera.y - 220;
  const vy1 = camera.y + vh + 220;
  let swayCount=0;
  const lowFx = reducedMapMotion();
  const lanternGlow = getSoftGlowSprite('lantern', 128, [
    [0, 'rgba(255, 224, 130, 0.62)'],
    [0.45, 'rgba(255, 190, 82, 0.22)'],
    [1, 'rgba(255, 176, 64, 0)']
  ]);

  for (const p of zone.props || []) {
    if (!p.propId || p.ground) continue;
    const w = p.w || 100;
    const h = p.h || 100;
    if (p.x + w < vx0 || p.x - w > vx1 || p.y < vy0 || p.y - h > vy1) continue;
    const footY = p.sortY ?? p.y;
    const drawX = Math.round(p.x - w / 2);
    const drawY = Math.round(footY - h + (p.footOffset || 0));
    let draw;
    if (p.cell) {
      if (!getImg(getSheetSrc(cfg, p.sheetKey === 'water' ? 'water' : 'sheet'))) continue;
      if (p.sheetKey === 'water' ? !cfg.waterSheetCells?.[p.cell] : !cfg.sheetCells?.[p.cell]) continue;
      draw = () => {
        drawSheetProp(ctx, cfg, p, drawX, drawY, w, h);
        if (p.propId === 'vtb_lantern' && lanternGlow) {
          const pulse = lowFx ? 0.30 : (0.28 + 0.14 * Math.sin((time || 0) * 2.1 + p.x * 0.03 + p.y * 0.01));
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = pulse;
          const gw = w * 1.35;
          ctx.drawImage(lanternGlow, p.x - gw / 2, drawY + h * 0.02 - gw * 0.32, gw, gw);
          ctx.restore();
        }
      };
    } else {
      const img = getImg(`assets/props/${cfg.id}/${p.propId}.png?v=${ver}`);
      if (!img) continue;
      draw = () => {
        if (p.flipX) {
          ctx.save();
          ctx.translate(Math.round(p.x), drawY);
          ctx.scale(-1, 1);
          ctx.drawImage(img, -Math.round(w / 2), 0, w, h);
          ctx.restore();
        } else {
          ctx.drawImage(img, drawX, drawY, w, h);
        }
      };
    }
    const sway=time!==null&&!lowFx&&swayCount<22&&/^(camellia_tree|pine_tree|tea_bush|tea_hedge|reeds|vtb_tea_tree|vtb_bamboo)/.test(p.propId);if(sway)swayCount++;
    drawList.push({y:footY,fn:()=>sway?withMapSway(ctx,p.x,footY,time,draw):draw()});
  }
}

// Morning mist ("Vụ") edge overlay — 6 soft drifting clouds strictly along top, left water & 4 corners (leaves combat center clear)
export function drawTiledBiomeOverlay(ctx, zone, time, camera, vw, vh) {
  const cfg = zone?.tiledBiome;
  if (!cfg?.mist || reducedMapMotion()) return;
  const mist = getSoftGlowSprite('mist', 192, [
    [0, 'rgba(232, 248, 245, 0.56)'],
    [0.5, 'rgba(208, 236, 232, 0.22)'],
    [1, 'rgba(200, 232, 228, 0)']
  ]);
  if (!mist) return;
  const t = time || 0;
  const puffs = [
    { x: 0.14, y: 0.08, w: 0.44, h: 0.26, a: 0.15, sp: 0.18 }, // top-left
    { x: 0.52, y: 0.05, w: 0.48, h: 0.22, a: 0.12, sp: 0.14 }, // top-center edge
    { x: 0.88, y: 0.09, w: 0.42, h: 0.26, a: 0.14, sp: 0.16 }, // top-right
    { x: 0.06, y: 0.52, w: 0.34, h: 0.36, a: 0.16, sp: 0.20 }, // left water edge
    { x: 0.10, y: 0.92, w: 0.42, h: 0.26, a: 0.13, sp: 0.15 }, // bottom-left
    { x: 0.90, y: 0.90, w: 0.44, h: 0.28, a: 0.13, sp: 0.17 }  // bottom-right
  ];
  ctx.save();
  for (let i = 0; i < puffs.length; i++) {
    const pf = puffs[i];
    const driftX = Math.sin(t * pf.sp + i * 1.3) * 28;
    const driftY = Math.cos(t * pf.sp * 0.7 + i * 0.9) * 10;
    const rw = vw * pf.w, rh = vh * pf.h;
    const cx = camera.x + vw * pf.x + driftX;
    const cy = camera.y + vh * pf.y + driftY;
    ctx.globalAlpha = pf.a * (0.85 + 0.15 * Math.sin(t * 0.55 + i));
    ctx.drawImage(mist, cx - rw / 2, cy - rh / 2, rw, rh);
  }
  ctx.restore();
}

// Build exact collision obstacles directly from modular props + water areas (carving out bridges!)
export function tiledBiomeObstacles(zone) {
  const cfg = zone.tiledBiome;
  if (!cfg) return [];
  const obs = [];
  // Water streams with bridge cutouts so players walk smoothly across wood bridges
  for (const w of cfg.waterAreas || []) {
    const bridges = (cfg.bridgeWalkRects || []).filter(
      (b) => b.x1 < w.x + w.w && b.x2 > w.x && b.y1 < w.y + w.h && b.y2 > w.y
    );
    if (!bridges.length) {
      obs.push({ kind: 'water', flyPassable: true, x1: w.x, y1: w.y, x2: w.x + w.w, y2: w.y + w.h });
      continue;
    }
    // Split water band horizontally/vertically around each bridge
    let pieces = [{ x1: w.x, y1: w.y, x2: w.x + w.w, y2: w.y + w.h }];
    for (const b of bridges) {
      const next = [];
      for (const pc of pieces) {
        if (b.x1 >= pc.x2 || b.x2 <= pc.x1 || b.y1 >= pc.y2 || b.y2 <= pc.y1) {
          next.push(pc);
          continue;
        }
        if (b.x1 > pc.x1) next.push({ x1: pc.x1, y1: pc.y1, x2: b.x1, y2: pc.y2 });
        if (b.x2 < pc.x2) next.push({ x1: b.x2, y1: pc.y1, x2: pc.x2, y2: pc.y2 });
        const cx1 = Math.max(pc.x1, b.x1), cx2 = Math.min(pc.x2, b.x2);
        if (b.y1 > pc.y1) next.push({ x1: cx1, y1: pc.y1, x2: cx2, y2: b.y1 });
        if (b.y2 < pc.y2) next.push({ x1: cx1, y1: b.y2, x2: cx2, y2: pc.y2 });
      }
      pieces = next;
    }
    for (const pc of pieces) {
      if (pc.x2 - pc.x1 > 12 && pc.y2 - pc.y1 > 12) {
        obs.push({ kind: 'water', flyPassable: true, ...pc });
      }
    }
  }
  // Solid prop footprints (trunks, pavilion base, boulders, hedges)
  for (const p of zone.props || []) {
    if (!p.collide) continue;
    if (p.collide.rect) {
      const [hw, hh, oy = 0] = p.collide.rect;
      obs.push({
        kind: p.collide.kind || 'building',
        flyPassable: Boolean(p.collide.flyPassable),
        x1: p.x - hw, y1: p.y + oy - hh,
        x2: p.x + hw, y2: p.y + oy + hh
      });
    } else {
      obs.push({
        kind: p.collide.kind || 'tree',
        flyPassable: Boolean(p.collide.flyPassable),
        x: p.x,
        y: p.y + (p.collide.oy || 0),
        r: p.collide.r || 24
      });
    }
  }
  return obs;
}

// Compact minimap overview matching paths, water, and prop silhouettes
export function drawTiledBiomeMinimap(mc, zone, w, h) {
  const cfg = zone.tiledBiome;
  if (!cfg) return;
  const sx = w / zone.w, sy = h / zone.h;
  mc.fillStyle = '#5e8853';
  mc.fillRect(0, 0, w, h);
  if (cfg.paths?.length) {
    mc.save();
    mc.strokeStyle = '#c4a97d';
    mc.lineCap = 'round';
    mc.lineJoin = 'round';
    for (const seg of cfg.paths) {
      mc.lineWidth = Math.max(2, (seg.width || 140) * sx);
      mc.beginPath();
      seg.points.forEach(([x, y], i) => (i ? mc.lineTo(x * sx, y * sy) : mc.moveTo(x * sx, y * sy)));
      mc.stroke();
    }
    if (cfg.plaza) {
      mc.fillStyle = '#c4a97d';
      mc.beginPath();
      mc.arc(cfg.plaza.x * sx, cfg.plaza.y * sy, Math.max(3, cfg.plaza.r * sx), 0, Math.PI * 2);
      mc.fill();
    }
    mc.restore();
  }
  for (const wa of cfg.waterAreas || []) {
    mc.fillStyle = '#43929e';
    mc.fillRect(wa.x * sx, wa.y * sy, wa.w * sx, wa.h * sy);
  }
  for (const p of zone.props || []) {
    if (!p.propId) continue;
    if (p.propId.startsWith('wood_bridge') || p.propId === 'vtb_dock') mc.fillStyle = '#a87948';
    else if (p.propId === 'vtb_waterfall') mc.fillStyle = '#7fe0e6';
    else if (p.propId === 'vtb_pond') mc.fillStyle = '#4e9aa3';
    else if (p.propId === 'bamboo_pavilion' || p.propId === 'vtb_pavilion') mc.fillStyle = '#d4ad55';
    else if (p.propId === 'vtb_portal_dais') mc.fillStyle = '#5ce6cf';
    else if (p.propId.startsWith('camellia_tree') || p.propId === 'vtb_tea_tree') mc.fillStyle = '#e7eef0';
    else if (p.propId === 'vtb_bamboo') mc.fillStyle = '#3d7d52';
    else if (p.propId.startsWith('pine_tree')) mc.fillStyle = '#275734';
    else if (p.propId.startsWith('tea_') || p.propId === 'vtb_tea_row') mc.fillStyle = '#3b7d39';
    else continue;
    const sz = (p.propId === 'bamboo_pavilion' || p.propId === 'vtb_pavilion' || p.propId === 'vtb_portal_dais') ? 6 : p.propId.startsWith('wood_bridge') ? 4 : 2.5;
    mc.fillRect(p.x * sx - sz / 2, p.y * sy - sz / 2, sz, sz);
  }
}
