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
  for (const id of cfg.propAssets || []) {
    getImg(`assets/props/${cfg.id}/${id}.png?v=${ver}`);
  }
}

// Cached deterministic ground scatter (grass tufts, clover dots, fallen tea petals)
const _scatterCache = new Map();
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
      kind: rng() < 0.56 ? 'petal' : rng() < 0.78 ? 'tuft' : 'clover',
      r: 2.2 + rng() * 3.0,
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

  // 1) Seamless grass fill (ctx.createPattern repeat — razor-sharp at ANY map size!)
  ctx.save();
  const grassPat = getPattern(ctx, grassImg);
  if (grassPat) {
    ctx.fillStyle = grassPat;
  } else {
    ctx.fillStyle = zone.ground || '#5e8853';
  }
  ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
  ctx.restore();

  // 2) Earth & mossy flagstone paths connecting all 4 portals
  if (cfg.paths?.length) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Soft mossy earth border
    for (const seg of cfg.paths) {
      ctx.strokeStyle = 'rgba(72, 92, 54, 0.36)';
      ctx.lineWidth = (seg.width || 140) + 22;
      ctx.beginPath();
      seg.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
    // Main tiled path surface
    const pathPat = getPattern(ctx, pathImg);
    for (const seg of cfg.paths) {
      ctx.strokeStyle = pathPat || zone.pathColor || '#b89d72';
      ctx.lineWidth = seg.width || 140;
      ctx.beginPath();
      seg.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
    // Central clearing circle
    if (cfg.plaza) {
      ctx.beginPath();
      ctx.arc(cfg.plaza.x, cfg.plaza.y, cfg.plaza.r + 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(72, 92, 54, 0.28)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cfg.plaza.x, cfg.plaza.y, cfg.plaza.r, 0, Math.PI * 2);
      ctx.fillStyle = pathPat || zone.pathColor || '#b89d72';
      ctx.fill();
    }
    ctx.restore();
  }

  // 3) Animated flowing water stream (SW mountain brook)
  if (cfg.waterAreas?.length) {
    ctx.save();
    const waterPat = getPattern(ctx, waterImg);
    for (const w of cfg.waterAreas) {
      const rx = w.x + w.w * 0.5;
      const ry = w.y + w.h * 0.5;
      if (w.x + w.w < vx0 || w.x > vx1 || w.y + w.h < vy0 || w.y > vy1) continue;
      // Rocky mossy bank rim
      ctx.fillStyle = '#5c7056';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(w.x - 12, w.y - 12, w.w + 24, w.h + 24, w.radius || 48);
      else ctx.rect(w.x - 12, w.y - 12, w.w + 24, w.h + 24);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(w.x, w.y, w.w, w.h, w.radius || 42);
      else ctx.rect(w.x, w.y, w.w, w.h);
      ctx.clip();
      if (waterPat) {
        const driftX = (time * 18) % 128;
        const driftY = (time * 11) % 128;
        ctx.translate(driftX, driftY);
        ctx.fillStyle = waterPat;
        ctx.fillRect(w.x - 140, w.y - 140, w.w + 280, w.h + 280);
      } else {
        ctx.fillStyle = '#43929e';
        ctx.fillRect(w.x, w.y, w.w, w.h);
      }
      // Subtle sunlit surface glint lines
      ctx.strokeStyle = 'rgba(230, 252, 255, 0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const lx = w.x + ((i * 89 + time * 24) % Math.max(40, w.w));
        const ly = w.y + ((i * 67 + 20) % Math.max(40, w.h));
        ctx.beginPath();
        ctx.moveTo(lx - 14, ly);
        ctx.lineTo(lx + 14, ly);
        ctx.stroke();
      }
      ctx.restore();
      void rx; void ry;
    }
    ctx.restore();
  }

  // 4) Seeded ground scatter (fallen tea petals, tiny grass tufts & clovers)
  const scatter = getGroundScatter(zone);
  ctx.save();
  for (const s of scatter) {
    if (s.x < vx0 || s.x > vx1 || s.y < vy0 || s.y > vy1) continue;
    if (s.kind === 'petal') {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.col;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, s.r * 1.15, s.r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (s.kind === 'tuft') {
      ctx.fillStyle = 'rgba(42, 78, 38, 0.55)';
      ctx.fillRect(s.x - 1, s.y - 3, 2, 4);
      ctx.fillRect(s.x + 2, s.y - 4, 2, 5);
      ctx.fillRect(s.x - 4, s.y - 2, 2, 3);
    } else {
      ctx.fillStyle = 'rgba(116, 178, 88, 0.65)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
      ctx.arc(s.x + 3, s.y + 1, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 5) Ground-layer modular props (bridges always render beneath character feet!)
  for (const p of zone.props || []) {
    if (!p.propId || !p.ground) continue;
    const w = p.w || 160;
    const h = p.h || 100;
    if (p.x + w < vx0 || p.x - w > vx1 || p.y + h < vy0 || p.y - h > vy1) continue;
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

  for (const p of zone.props || []) {
    if (!p.propId || p.ground) continue;
    const w = p.w || 100;
    const h = p.h || 100;
    if (p.x + w < vx0 || p.x - w > vx1 || p.y < vy0 || p.y - h > vy1) continue;
    const img = getImg(`assets/props/${cfg.id}/${p.propId}.png?v=${ver}`);
    if (!img) continue;
    const footY = p.sortY ?? p.y;
    const drawX = Math.round(p.x - w / 2);
    const drawY = Math.round(footY - h + (p.footOffset || 0));
    const draw=()=>{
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
    const sway=time!==null&&!reducedMapMotion()&&swayCount<22&&/^(camellia_tree|pine_tree|tea_bush|tea_hedge|reeds)/.test(p.propId);if(sway)swayCount++;
    drawList.push({y:footY,fn:()=>sway?withMapSway(ctx,p.x,footY,time,draw):draw()});
  }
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
    if (p.propId.startsWith('wood_bridge')) mc.fillStyle = '#a87948';
    else if (p.propId === 'bamboo_pavilion') mc.fillStyle = '#d4ad55';
    else if (p.propId.startsWith('camellia_tree')) mc.fillStyle = '#f2eef5';
    else if (p.propId.startsWith('pine_tree')) mc.fillStyle = '#275734';
    else if (p.propId.startsWith('tea_')) mc.fillStyle = '#3b7d39';
    else continue;
    const sz = p.propId === 'bamboo_pavilion' ? 6 : p.propId.startsWith('wood_bridge') ? 4 : 2.5;
    mc.fillRect(p.x * sx - sz / 2, p.y * sy - sz / 2, sz, sz);
  }
}
