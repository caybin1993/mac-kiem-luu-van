// Playable Safe Zone: Trang Viên · Linh Điền (1920x1080 map + 4x4 herb/plot sprite sheet)
import { saveProfile } from './state.js';
import { formatNumber } from './progressionFeedback.js';
import { sound } from './audio.js';

export const GARDEN_HERBS = [
  { id: 'herb1', row: 0, reqTier: 1, name: 'Thanh Lộ Thảo',     growSec: 9000,  costJade: 6,  harvest: 3, exp: 2400,  jade: 24, color: '#6df5a4' }, // 2h30
  { id: 'herb2', row: 1, reqTier: 1, name: 'Tử Linh Hoa',       growSec: 10800, costJade: 10, harvest: 3, exp: 3600,  jade: 36, color: '#c98aff' }, // 3h00
  { id: 'herb3', row: 2, reqTier: 1, name: 'Cửu Diệp Liên',     growSec: 12600, costJade: 15, harvest: 3, exp: 5200,  jade: 50, color: '#ffe07d' }, // 3h30
  { id: 'herb4', row: 0, reqTier: 2, name: 'Hàn Băng Quả',      growSec: 14400, costJade: 22, harvest: 4, exp: 7800,  jade: 74, color: '#7de8ff' }, // 4h00
  { id: 'herb5', row: 1, reqTier: 3, name: 'Hỏa Diệm Chi',      growSec: 16200, costJade: 30, harvest: 4, exp: 11200, jade: 105, color: '#ff9066' }, // 4h30
  { id: 'herb6', row: 2, reqTier: 4, name: 'Tinh Thần Đạo Quả', growSec: 18000, costJade: 42, harvest: 5, exp: 16500, jade: 152, color: '#f5d2ff' }  // 5h00
];

export const GARDEN_TIERS = [
  { tier: 1, name: 'Sơ Khai Dược Viên',  costJade: 0,   speedBonus: 0,    yieldBonus: 0 },
  { tier: 2, name: 'Linh Tuyền Tiểu Viên', costJade: 120, speedBonus: 0.12, yieldBonus: 1 },
  { tier: 3, name: 'Tử Trúc Tiên Phủ',   costJade: 260, speedBonus: 0.22, yieldBonus: 1 },
  { tier: 4, name: 'Huyền Ngọc Dược Cốc', costJade: 480, speedBonus: 0.32, yieldBonus: 2 },
  { tier: 5, name: 'Thái Cổ Thần Điền',  costJade: 820, speedBonus: 0.42, yieldBonus: 2 }
];

export const AUTO_SPRING_COST = 80;
export const AUTO_SPRING_BOOST = 0.10; // -10% grow time when auto-watered
export const GARDEN_EVENT_COOLDOWN_MS = 10 * 60 * 1000;

export const GARDEN_MAX_PLOTS = 12;
export const GARDEN_DEFAULT_PLOTS = 6;
export const WATER_BOOST_SEC = 1200; // 20 minutes
export const WATER_BOOST_COST = 5;
export const MAX_OFFLINE_SEC = 86400; // 24h safe clamp

// Exact 3x4 plot centers aligned to assets/trang-vien-map.png scaled to 1920x1080
export const GARDEN_PLOT_W = 112;
export const GARDEN_PLOT_H = 98;
export const GARDEN_PLOT_COORDS = [
  // Row 1
  { x: 768, y: 420 }, { x: 897, y: 420 }, { x: 1068, y: 420 }, { x: 1200, y: 420 },
  // Row 2
  { x: 768, y: 535 }, { x: 897, y: 535 }, { x: 1068, y: 535 }, { x: 1200, y: 535 },
  // Row 3
  { x: 768, y: 652 }, { x: 897, y: 652 }, { x: 1068, y: 652 }, { x: 1200, y: 652 }
];

// Ground footprints aligned to the 1920x1080 Trang Viên art. Walkable bridge,
// pavilion stairs, jade gate and all twelve planting plots remain open.
export const GARDEN_OBSTACLES = [
  // Lotus pond traced in overlapping bands; the arched bridge y≈435..560 stays clear.
  { x1: 200, y1: 260, x2: 491, y2: 428, kind:'water',flyPassable:true },
  { x1: 295, y1: 218, x2: 513, y2: 284, kind:'water',flyPassable:true },
  { x1: 475, y1: 148, x2: 826, y2: 250, kind:'water',flyPassable:true },
  { x1: 345, y1: 190, x2: 576, y2: 257, kind:'water',flyPassable:true },
  { x1: 274, y1: 560, x2: 470, y2: 650, kind:'water',flyPassable:true },
  { x1: 145, y1: 650, x2: 456, y2: 780, kind:'water',flyPassable:true },
  { x1: 92, y1: 752, x2: 447, y2: 868, kind:'water',flyPassable:true },
  { x1: 175, y1: 840, x2: 585, y2: 934, kind:'water',flyPassable:true },
  // Pavilion body, not the lower stairs/terrace.
  { x1: 1430, y1: 48, x2: 1750, y2: 332, kind:'building' },
  { x1: 1750, y1: 157, x2: 1920, y2: 266, kind:'building' },
  // Lower-right stone water well
  { x: 1490, y: 745, r: 42, kind:'well',flyPassable:true },
  { x: 325, y: 153, r: 26, kind:'tree',flyPassable:true },
  { x: 1365, y: 180, r: 28, kind:'tree',flyPassable:true },
  { x: 1765, y: 860, r: 28, kind:'tree',flyPassable:true },
  // Perimeter walls (leaving bottom jade entrance gate x: 880..1040 open)
  { x1: 0, y1: 0, x2: 1920, y2: 92 },
  { x1: 0, y1: 965, x2: 880, y2: 1080 },
  { x1: 1040, y1: 965, x2: 1920, y2: 1080 },
  { x1: 0, y1: 0, x2: 72, y2: 1080 },
  { x1: 1848, y1: 0, x2: 1920, y2: 1080 }
];

let mapImg = null, mapReady = false, mapLoading = false;
let sheetImg = null, sheetReady = false, sheetLoading = false;
const cellCache = new Map();

export function loadGardenAssets() {
  if (typeof Image !== 'function') return;
  if (!mapReady && !mapLoading) {
    mapLoading = true;
    const im = new Image();
    im.onload = () => { mapImg = im; mapReady = true; mapLoading = false; };
    im.onerror = () => { mapLoading = false; };
    im.src = 'assets/trang-vien-map.png';
  }
  if (!sheetReady && !sheetLoading) {
    sheetLoading = true;
    const sh = new Image();
    sh.onload = () => { sheetImg = sh; sheetReady = true; sheetLoading = false; cellCache.clear(); };
    sh.onerror = () => { sheetLoading = false; };
    sh.src = 'assets/garden-herbs-4x4.png';
  }
}
loadGardenAssets();

export function getGardenMapImage() {
  if (!mapReady) { loadGardenAssets(); return null; }
  return mapImg;
}

function getSheetCell(col, row) {
  const key = `${row}:${col}`;
  if (cellCache.has(key)) return cellCache.get(key);
  if (!sheetReady || !sheetImg || typeof document === 'undefined') return null;

  const x0 = Math.round((col * sheetImg.width) / 4);
  const x1 = Math.round(((col + 1) * sheetImg.width) / 4);
  const y0 = Math.round((row * sheetImg.height) / 4);
  const y1 = Math.round(((row + 1) * sheetImg.height) / 4);
  const w = Math.max(1, x1 - x0);
  const h = Math.max(1, y1 - y0);

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.drawImage(sheetImg, x0, y0, w, h, 0, 0, w, h);

  // Cleanly strip white background pixels to transparent RGBA
  try {
    const id = g.getImageData(0, 0, w, h);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gr = d[i + 1], b = d[i + 2];
      const maxC = Math.max(r, gr, b), minC = Math.min(r, gr, b);
      if (minC > 240 && (maxC - minC) < 18) {
        d[i + 3] = 0;
      } else if (minC > 224 && (maxC - minC) < 22) {
        d[i + 3] = Math.round(d[i + 3] * (1 - (minC - 224) / 18));
      }
    }
    g.putImageData(id, 0, 0);
  } catch { /* ignore */ }

  cellCache.set(key, c);
  return c;
}

export function getUnlockCost(unlocked) {
  return unlocked < GARDEN_MAX_PLOTS ? 20 + (unlocked - GARDEN_DEFAULT_PLOTS) * 20 : 0;
}

export function getGardenTierInfo(tier = 1) {
  return GARDEN_TIERS.find((t) => t.tier === tier) || GARDEN_TIERS[0];
}

export function getEffectiveGrowSec(herb, profile) {
  const g = ensureGarden(profile);
  const info = getGardenTierInfo(g?.tier || 1);
  return Math.max(600, Math.round(herb.growSec * (1 - info.speedBonus)));
}

export function ensureGarden(profile) {
  if (!profile) return null;
  profile.garden ??= {
    unlockedPlots: GARDEN_DEFAULT_PLOTS,
    tier: 1,
    autoSpring: { unlocked: false, enabled: false },
    event: null,
    lastEventAt: 0,
    lastUpdate: Date.now(),
    totalHarvested: 0,
    selectedHerb: 'herb1',
    plots: []
  };
  const g = profile.garden;
  g.unlockedPlots = Math.max(GARDEN_DEFAULT_PLOTS, Math.min(GARDEN_MAX_PLOTS, g.unlockedPlots || GARDEN_DEFAULT_PLOTS));
  g.tier = Math.max(1, Math.min(GARDEN_TIERS.length, Number(g.tier) || 1));
  g.autoSpring ??= { unlocked: false, enabled: false };
  g.event = g.event || null;
  g.lastEventAt = Number(g.lastEventAt) || 0;
  g.selectedHerb = GARDEN_HERBS.some((h) => h.id === g.selectedHerb) ? g.selectedHerb : 'herb1';
  g.plots ??= [];
  while (g.plots.length < g.unlockedPlots) {
    g.plots.push({ state: 'empty', herbId: null, plantedAt: 0, growSec: 0, wateredAt: 0, autoWatered: false });
  }
  if (!g.lastUpdate) g.lastUpdate = Date.now();
  profile.items ??= {};
  return g;
}

export function upgradeGardenTier(profile) {
  const g = ensureGarden(profile);
  if (!g) return { ok: false, msg: 'Không tìm thấy dữ liệu vườn' };
  const next = GARDEN_TIERS.find((t) => t.tier === g.tier + 1);
  if (!next) return { ok: false, msg: 'Vườn đã đạt bậc tối đa!' };
  if (profile.jade < next.costJade) return { ok: false, msg: `Cần ${next.costJade} Linh Ngọc` };
  profile.jade -= next.costJade;
  g.tier = next.tier;
  return { ok: true, tier: next.tier, msg: `Nâng cấp thành công: ${next.name} (Bậc ${next.tier})!` };
}

export function toggleOrUnlockAutoSpring(profile) {
  const g = ensureGarden(profile);
  if (!g) return { ok: false, msg: 'Không tìm thấy dữ liệu vườn' };
  if (!g.autoSpring.unlocked) {
    if (profile.jade < AUTO_SPRING_COST) return { ok: false, msg: `Cần ${AUTO_SPRING_COST} Linh Ngọc để khai mở Linh Tuyền` };
    profile.jade -= AUTO_SPRING_COST;
    g.autoSpring.unlocked = true;
    g.autoSpring.enabled = true;
    return { ok: true, msg: 'Đã khai mở Linh Tuyền Tự Tưới (-10% thời gian lớn)!' };
  }
  g.autoSpring.enabled = !g.autoSpring.enabled;
  return { ok: true, msg: g.autoSpring.enabled ? 'Đã bật Linh Tuyền Tự Tưới' : 'Đã tạm tắt Linh Tuyền Tự Tưới' };
}

export function triggerGardenEvent(profile, force = false) {
  const g = ensureGarden(profile);
  if (!g || g.event) return null;
  const now = Date.now();
  if (!force && now - g.lastEventAt < GARDEN_EVENT_COOLDOWN_MS) return null;
  g.lastEventAt = now;
  const roll = Math.random();
  if (roll < 0.52) {
    const herb = GARDEN_HERBS.find((h) => h.reqTier <= g.tier && (profile.items[h.id] || 0) > 0) || GARDEN_HERBS[0];
    g.event = {
      type: 'merchant',
      title: 'Khách Thương Dược Ghé Thăm',
      desc: `Thu mua ${herb.name} với giá ưu đãi (+50% Linh Ngọc)!`,
      herbId: herb.id,
      price: Math.round(herb.jade * 1.5),
      expiresAt: now + 15 * 60 * 1000
    };
  } else {
    g.event = {
      type: 'thief',
      title: 'Linh Hồ Trộm Dược!',
      desc: 'Một con Linh Hồ lẻn vào vườn! Xua đuổi để bảo vệ thảo dược và nhận thưởng.',
      rewardJade: 22 + g.tier * 10,
      rewardXp: 1500 + g.tier * 800,
      expiresAt: now + 15 * 60 * 1000
    };
  }
  return g.event;
}

export function resolveGardenEvent(profile) {
  const g = ensureGarden(profile);
  const ev = g?.event;
  if (!ev) return { ok: false, msg: 'Hiện không có sự kiện nào' };
  if (ev.type === 'thief') {
    profile.jade += ev.rewardJade;
    profile.xp = (profile.xp || 0) + ev.rewardXp;
    profile.items.iron = (profile.items.iron || 0) + 1;
    g.event = null;
    return { ok: true, msg: `Đã xua đuổi Linh Hồ! +${ev.rewardJade} Ngọc, +${formatNumber(ev.rewardXp)} Tu Vi, +1 Huyền Thiết.` };
  }
  if (ev.type === 'merchant') {
    const herb = GARDEN_HERBS.find((h) => h.id === ev.herbId) || GARDEN_HERBS[0];
    if ((profile.items[herb.id] || 0) < 1) {
      g.event = null;
      return { ok: false, msg: `Bạn không có ${herb.name} để bán. Khách đã rời đi.` };
    }
    profile.items[herb.id] -= 1;
    profile.jade += ev.price;
    g.event = null;
    return { ok: true, msg: `Đã bán 1 ${herb.name} cho Khách Thương Dược (+${ev.price} Linh Ngọc)!` };
  }
  g.event = null;
  return { ok: false, msg: 'Sự kiện đã kết thúc' };
}

export function processGardenGrowth(profile, nowMs = Date.now()) {
  const g = ensureGarden(profile);
  if (!g) return 0;
  const elapsedRaw = Math.max(0, Math.floor((nowMs - g.lastUpdate) / 1000));
  const clampedNow = g.lastUpdate + Math.min(elapsedRaw, MAX_OFFLINE_SEC) * 1000;
  if (g.event && g.event.expiresAt && nowMs > g.event.expiresAt) g.event = null;
  let matured = 0;
  for (const plot of g.plots) {
    if (plot.state === 'growing') {
      if (g.autoSpring?.unlocked && g.autoSpring.enabled && !plot.autoWatered) {
        const boostMs = Math.round((plot.growSec || 9000) * AUTO_SPRING_BOOST * 1000);
        plot.plantedAt -= boostMs;
        plot.wateredAt = clampedNow;
        plot.autoWatered = true;
      }
      const doneSec = Math.max(0, Math.floor((clampedNow - plot.plantedAt) / 1000));
      if (doneSec >= (plot.growSec || 9000)) {
        plot.state = 'ready';
        matured++;
      }
    }
  }
  g.lastUpdate = clampedNow;
  return matured;
}

export function fmtHMS(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function drawGardenMap(ctx, world) {
  loadGardenAssets();
  const p = world.profile;
  const g = ensureGarden(p);
  const now = Date.now();
  processGardenGrowth(p, now);
  const t = world.time || 0;

  for (let i = 0; i < GARDEN_MAX_PLOTS; i++) {
    const pos = GARDEN_PLOT_COORDS[i];
    const unlocked = i < g.unlockedPlots;
    const dist = Math.hypot(world.player.x - pos.x, world.player.y - pos.y);
    const near = dist < 135;

    ctx.save();
    ctx.translate(pos.x, pos.y);

    if (!unlocked) {
      // Axis-aligned grassy/fenced locked overlay matching the square stone soil beds of trang-vien-map.png
      ctx.fillStyle = 'rgba(34, 62, 36, 0.88)';
      ctx.beginPath();
      ctx.roundRect(-48, -32, 96, 64, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(196, 152, 86, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Subtle wooden fence slats
      ctx.strokeStyle = 'rgba(138, 92, 48, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-40, -12); ctx.lineTo(40, -12);
      ctx.moveTo(-40, 12); ctx.lineTo(40, 12);
      ctx.stroke();

      ctx.fillStyle = 'rgba(8,22,32,0.88)';
      const labelW = i === g.unlockedPlots ? 86 : 56;
      ctx.fillRect(-labelW / 2, -11, labelW, 22);
      ctx.strokeStyle = '#ffd966';
      ctx.lineWidth = 1;
      ctx.strokeRect(-labelW / 2, -11, labelW, 22);
      ctx.fillStyle = '#ffe89e';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(i === g.unlockedPlots ? `🔒 ${getUnlockCost(g.unlockedPlots)} Ngọc` : '🔒 Khóa', 0, 3);
      ctx.restore();
      continue;
    }

    const pl = g.plots[i] || { state: 'empty' };
    const herb = GARDEN_HERBS.find((h) => h.id === pl.herbId);
    const isWatered = pl.state === 'growing' && pl.wateredAt && now - pl.wateredAt < 300000;

    // Axis-aligned moisture/glow highlight inside the native stone-bordered soil beds
    if (isWatered) {
      ctx.fillStyle = 'rgba(42, 128, 178, 0.24)';
      ctx.beginPath();
      ctx.roundRect(-48, -36, 96, 72, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(128, 224, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (pl.state === 'ready') {
      ctx.fillStyle = 'rgba(255, 220, 96, 0.16)';
      ctx.beginPath();
      ctx.roundRect(-48, -36, 96, 72, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 220, 96, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (pl.state === 'growing' || pl.state === 'ready') {
      const elapsed = Math.max(0, (now - pl.plantedAt) / 1000);
      const dur = Math.max(1, pl.growSec || 9000);
      const rem = Math.max(0, dur - elapsed);
      const pct = Math.min(100, (elapsed / dur) * 100);
      let col = 0;
      if (pl.state === 'ready' || pct >= 100) {
        pl.state = 'ready';
        col = 3;
      } else if (pct >= 60) col = 2;
      else if (pct >= 25) col = 1;

      const herbSpr = getSheetCell(col, herb ? herb.row : 0);
      if (pl.state === 'ready') {
        const pulse = 0.72 + Math.sin(t * 3.5 + i) * 0.22;
        const grad = ctx.createRadialGradient(0, -10, 4, 0, -10, 48);
        grad.addColorStop(0, `rgba(255,232,128,${0.45 * pulse})`);
        grad.addColorStop(1, 'rgba(255,232,128,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, -10, 48, 0, Math.PI * 2);
        ctx.fill();
      }
      if (herbSpr) {
        const bob = pl.state === 'ready' ? Math.sin(t * 3.2 + i) * 3.5 : Math.sin(t * 1.8 + i) * 1.2;
        ctx.drawImage(herbSpr, -40, -56 + bob, 80, 80);
      }

      // Floating status label when near or ready
      if (pl.state === 'ready') {
        ctx.fillStyle = 'rgba(255,220,96,0.95)';
        ctx.beginPath();
        ctx.arc(0, -54 + Math.sin(t * 4 + i) * 3, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4a2800';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦', 0, -50 + Math.sin(t * 4 + i) * 3);
      } else if (near) {
        ctx.fillStyle = 'rgba(6,20,30,0.86)';
        ctx.fillRect(-38, -62, 76, 18);
        ctx.fillStyle = '#e8f7ff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(fmtHMS(rem), 0, -49);
      }
    } else if (near) {
      ctx.fillStyle = 'rgba(8,24,30,0.78)';
      ctx.fillRect(-30, -12, 60, 20);
      ctx.fillStyle = '#ffe89e';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+ Gieo', 0, 2);
    }

    ctx.restore();
  }
}

export function harvestPlot(world, idx) {
  const p = world.profile;
  const g = ensureGarden(p);
  const pl = g.plots[idx];
  if (!pl || pl.state !== 'ready') return 0;
  const herb = GARDEN_HERBS.find((h) => h.id === pl.herbId) || GARDEN_HERBS[0];
  const tierInfo = getGardenTierInfo(g.tier);
  const amount = herb.harvest + (tierInfo.yieldBonus || 0);
  p.items[herb.id] = (p.items[herb.id] || 0) + amount;
  g.totalHarvested = (g.totalHarvested || 0) + amount;
  pl.state = 'empty'; pl.herbId = null; pl.plantedAt = 0; pl.growSec = 0; pl.wateredAt = 0; pl.autoWatered = false;

  const pos = GARDEN_PLOT_COORDS[idx];
  if (pos) {
    world.spawnText(pos.x, pos.y - 38, `+${amount} ${herb.name}`, herb.color, true);
    world.spawnBurstShards(pos.x, pos.y - 16, herb.color, 8, 0, Math.PI * 2);
  }
  if (!g.event && Math.random() < 0.25) triggerGardenEvent(p, false);
  sound.playPickup();
  saveProfile(p);
  world.onHudSync?.();
  return amount;
}

export function waterPlot(world, idx) {
  const p = world.profile;
  const g = ensureGarden(p);
  const pl = g.plots[idx];
  if (!pl || pl.state !== 'growing') return false;
  if (p.jade < WATER_BOOST_COST) { world.onAlert?.(`Cần ${WATER_BOOST_COST} Linh Ngọc để tưới nước`); return false; }
  p.jade -= WATER_BOOST_COST;
  pl.plantedAt -= WATER_BOOST_SEC * 1000;
  pl.wateredAt = Date.now();
  if ((Date.now() - pl.plantedAt) / 1000 >= pl.growSec) pl.state = 'ready';

  const pos = GARDEN_PLOT_COORDS[idx];
  if (pos) {
    world.spawnText(pos.x, pos.y - 36, '💧 -20 phút', '#82dbff');
    world.spawnBurstShards(pos.x, pos.y - 18, '#82dbff', 6, Math.PI * 0.25, Math.PI * 0.75);
  }
  sound.playPickup();
  saveProfile(p);
  world.onHudSync?.();
  return true;
}

export function handleGardenClick(world, wx, wy) {
  if (!world.zone?.garden) return false;
  const p = world.profile;
  const g = ensureGarden(p);
  processGardenGrowth(p);

  for (let i = 0; i < GARDEN_MAX_PLOTS; i++) {
    const pos = GARDEN_PLOT_COORDS[i];
    if (Math.abs(wx - pos.x) <= GARDEN_PLOT_W * 0.52 && Math.abs(wy - pos.y) <= GARDEN_PLOT_H * 0.52) {
      if (i >= g.unlockedPlots) {
        world._gardenModalState = { mode: 'unlock', plotIdx: i };
        world.onOpenModal?.('garden');
        return true;
      }
      const pl = g.plots[i];
      if (pl.state === 'ready') {
        harvestPlot(world, i);
        world.onAlert?.('Thu hoạch thành công!');
        return true;
      }
      if (pl.state === 'growing') {
        world._gardenModalState = { mode: 'growing', plotIdx: i };
        world.onOpenModal?.('garden');
        return true;
      }
      world._gardenModalState = { mode: 'plant', plotIdx: i };
      world.onOpenModal?.('garden');
      return true;
    }
  }
  return false;
}

export function renderGardenModal({ world, bodyEl, titleEl, closeModal, onRefreshHud }) {
  const p = world.profile;
  const g = ensureGarden(p);
  processGardenGrowth(p);
  const st = world._gardenModalState || { mode: 'warehouse', plotIdx: 0 };
  const idx = st.plotIdx || 0;
  const done = (msg) => {
    saveProfile(p);
    onRefreshHud?.();
    if (msg) world.onAlert?.(msg);
    closeModal?.();
  };

  if (st.mode === 'plant') {
    titleEl.textContent = `Gieo hạt · Ô #${idx + 1}`;
    bodyEl.innerHTML = `
      <div class="ui-card" style="display:grid;gap:7px">
        ${GARDEN_HERBS.map((h) => {
          const locked = g.tier < (h.reqTier || 1);
          const growSec = getEffectiveGrowSec(h, p);
          const yieldQty = h.harvest + (getGardenTierInfo(g.tier).yieldBonus || 0);
          return `
          <button class="ui-btn-sm" data-gp-seed="${h.id}" ${locked ? 'disabled' : ''} style="padding:10px;text-align:left;border-color:${locked ? '#3c4c5c' : h.color}">
            <b style="color:${locked ? '#7c8f9f' : h.color}">${h.name}${locked ? ` · Cần Vườn Bậc ${h.reqTier}` : ''}</b><br>
            <small>Thời gian: ${fmtHMS(growSec)} · Giá: ${h.costJade} Ngọc · Thu: ×${yieldQty} (+${formatNumber(h.exp)} Tu Vi / +${h.jade} Ngọc)</small>
          </button>`;
        }).join('')}
      </div>`;
    bodyEl.querySelectorAll('[data-gp-seed]').forEach((b) => {
      b.addEventListener('click', () => {
        const herb = GARDEN_HERBS.find((h) => h.id === b.dataset.gpSeed);
        if (!herb || g.tier < (herb.reqTier || 1)) return;
        if (p.jade < herb.costJade) { world.onAlert?.(`Cần ${herb.costJade} Linh Ngọc`); return; }
        p.jade -= herb.costJade;
        g.selectedHerb = herb.id;
        g.plots[idx] = { state: 'growing', herbId: herb.id, plantedAt: Date.now(), growSec: getEffectiveGrowSec(herb, p), wateredAt: 0, autoWatered: false };
        sound.playPickup();
        done(`Đã gieo ${herb.name} tại ô #${idx + 1}!`);
      });
    });
    return;
  }

  if (st.mode === 'growing') {
    const pl = g.plots[idx];
    const herb = GARDEN_HERBS.find((h) => h.id === pl?.herbId) || GARDEN_HERBS[0];
    const elapsed = Math.max(0, (Date.now() - (pl?.plantedAt || 0)) / 1000);
    const dur = Math.max(1, pl?.growSec || herb.growSec);
    const rem = Math.max(0, dur - elapsed);
    const pct = Math.min(99, Math.round((elapsed / dur) * 100));
    titleEl.textContent = `${herb.name} · Ô #${idx + 1}`;
    bodyEl.innerHTML = `
      <div class="ui-card" style="text-align:center">
        <div style="font-size:13px;color:${herb.color};font-weight:700">${pct}% · Còn ${fmtHMS(rem)}</div>
        <div style="height:8px;border-radius:99px;background:rgba(255,255,255,0.12);margin:10px 0;overflow:hidden">
          <div style="height:100%;width:${pct}%;background:${herb.color}"></div>
        </div>
        <button class="ui-btn-sm red" id="gp-water" style="width:100%;padding:9px">💧 Tưới nước (-20 phút · ${WATER_BOOST_COST} Ngọc)</button>
      </div>`;
    bodyEl.querySelector('#gp-water')?.addEventListener('click', () => {
      if (waterPlot(world, idx)) done('Đã tưới linh tuyền (-20 phút)!');
    });
    return;
  }

  if (st.mode === 'unlock') {
    const cost = getUnlockCost(g.unlockedPlots);
    titleEl.textContent = `Khai hoang · Ô #${g.unlockedPlots + 1}`;
    bodyEl.innerHTML = `
      <div class="ui-card" style="text-align:center">
        <p style="font-size:12.5px;color:#cde0eb;margin:0 0 10px">Mở thêm 1 luống đất Linh Điền (${g.unlockedPlots}/${GARDEN_MAX_PLOTS} đang mở)?</p>
        <button class="ui-btn-sm red" id="gp-unlock" style="width:100%;padding:9px">Khai hoang (${cost} Linh Ngọc)</button>
      </div>`;
    bodyEl.querySelector('#gp-unlock')?.addEventListener('click', () => {
      if (p.jade < cost) { world.onAlert?.(`Cần ${cost} Linh Ngọc`); return; }
      p.jade -= cost;
      g.unlockedPlots++;
      g.plots.push({ state: 'empty', herbId: null, plantedAt: 0, growSec: 0, wateredAt: 0 });
      sound.playPickup();
      done(`Đã khai hoang ô Linh Điền #${g.unlockedPlots}!`);
    });
    return;
  }

  // Warehouse / Garden Upgrade / Auto-Spring / Events modal
  const tierInfo = getGardenTierInfo(g.tier);
  const nextTier = GARDEN_TIERS.find((t) => t.tier === g.tier + 1);
  const ev = g.event;
  titleEl.textContent = 'Trang Viên · Kho & Quản Lý';
  bodyEl.innerHTML = `
    <div class="ui-card" style="display:grid;gap:6px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div>
          <b style="color:#ffe28a">Bậc ${tierInfo.tier}: ${tierInfo.name}</b>
          <small style="display:block;color:#9dc0d4">Tốc độ +${Math.round(tierInfo.speedBonus * 100)}% · Sản lượng +${tierInfo.yieldBonus} cây/ô</small>
        </div>
        <button type="button" class="ui-btn-sm ${nextTier ? 'red' : ''}" id="gp-upgrade-tier" ${nextTier ? '' : 'disabled'}>
          ${nextTier ? `Nâng (${nextTier.costJade} Ngọc)` : 'Tối đa'}
        </button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.08)">
        <div>
          <b style="color:#7ee6ff">Linh Tuyền Tự Tưới</b>
          <small style="display:block;color:#9dc0d4">${g.autoSpring.unlocked ? (g.autoSpring.enabled ? 'Đang bật (-10% thời gian lớn)' : 'Đang tạm tắt') : 'Chưa mở khóa (-10% thời gian tự động)'}</small>
        </div>
        <button type="button" class="ui-btn-sm ${g.autoSpring.enabled ? 'gold' : ''}" id="gp-auto-spring">
          ${g.autoSpring.unlocked ? (g.autoSpring.enabled ? 'Tắt' : 'Bật') : `Mở (${AUTO_SPRING_COST} Ngọc)`}
        </button>
      </div>
    </div>
    <div class="ui-card" style="border-color:${ev ? (ev.type === 'thief' ? '#ff7d6b' : '#7ee6ff') : 'rgba(255,255,255,0.12)'}">
      ${ev
        ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
             <div>
               <b style="color:${ev.type === 'thief' ? '#ff9d8f' : '#8ef4ff'}">${ev.title}</b>
               <small style="display:block;color:#cde0eb">${ev.desc}</small>
             </div>
             <button type="button" class="ui-btn-sm red" id="gp-resolve-event">${ev.type === 'thief' ? 'Xua đuổi' : 'Bán ngay'}</button>
           </div>`
        : `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
             <small style="color:#9dc0d4">Hiện không có khách hay Linh Hồ trộm dược.</small>
             <button type="button" class="ui-btn-sm" id="gp-patrol">Tuần tra vườn</button>
           </div>`}
    </div>
    <div class="ui-card">
      <div style="font-size:11.5px;color:#9dc0d4;margin-bottom:8px">Tổng thu hoạch: <b>${formatNumber(g.totalHarvested)}</b> · Linh Ngọc: <b>${formatNumber(p.jade)}</b></div>
      ${GARDEN_HERBS.map((h) => {
        const qty = p.items[h.id] || 0;
        const locked = g.tier < (h.reqTier || 1);
        return `
          <div class="farm-wh-row">
            <span style="color:${locked ? '#748a9c' : h.color}"><b>${h.name}</b> ×${formatNumber(qty)}${locked ? ` <small>(Bậc ${h.reqTier})</small>` : ''}</span>
            <div>
              <button type="button" class="ui-btn-sm" data-gwh-exp="${h.id}" ${qty < 1 ? 'disabled' : ''}>+${formatNumber(h.exp)} Tu Vi</button>
              <button type="button" class="ui-btn-sm" data-gwh-jade="${h.id}" ${qty < 1 ? 'disabled' : ''}>+${h.jade} Ngọc</button>
            </div>
          </div>`;
      }).join('')}
    </div>`;
  bodyEl.querySelector('#gp-upgrade-tier')?.addEventListener('click', () => {
    const res = upgradeGardenTier(p);
    if (res.ok) sound.playBreakthrough();
    saveProfile(p); onRefreshHud?.();
    world.onAlert?.(res.msg);
    renderGardenModal({ world, bodyEl, titleEl, closeModal, onRefreshHud });
  });
  bodyEl.querySelector('#gp-auto-spring')?.addEventListener('click', () => {
    const res = toggleOrUnlockAutoSpring(p);
    if (res.ok) sound.playPickup();
    saveProfile(p); onRefreshHud?.();
    world.onAlert?.(res.msg);
    renderGardenModal({ world, bodyEl, titleEl, closeModal, onRefreshHud });
  });
  bodyEl.querySelector('#gp-resolve-event')?.addEventListener('click', () => {
    const res = resolveGardenEvent(p);
    if (res.ok) sound.playBreakthrough();
    saveProfile(p); onRefreshHud?.();
    world.onAlert?.(res.msg);
    renderGardenModal({ world, bodyEl, titleEl, closeModal, onRefreshHud });
  });
  bodyEl.querySelector('#gp-patrol')?.addEventListener('click', () => {
    const newEv = triggerGardenEvent(p, true);
    if (newEv) {
      sound.playPickup();
      saveProfile(p);
      world.onAlert?.(newEv.title);
    }
    renderGardenModal({ world, bodyEl, titleEl, closeModal, onRefreshHud });
  });
  bodyEl.querySelectorAll('[data-gwh-exp]').forEach((b) => {
    b.addEventListener('click', () => {
      const herb = GARDEN_HERBS.find((h) => h.id === b.dataset.gwhExp);
      if (!herb || (p.items[herb.id] || 0) < 1) return;
      p.items[herb.id] -= 1; p.xp += herb.exp;
      sound.playPickup(); saveProfile(p); onRefreshHud?.();
      world.onAlert?.(`+${formatNumber(herb.exp)} Tu Vi!`);
      renderGardenModal({ world, bodyEl, titleEl, closeModal, onRefreshHud });
    });
  });
  bodyEl.querySelectorAll('[data-gwh-jade]').forEach((b) => {
    b.addEventListener('click', () => {
      const herb = GARDEN_HERBS.find((h) => h.id === b.dataset.gwhJade);
      if (!herb || (p.items[herb.id] || 0) < 1) return;
      p.items[herb.id] -= 1; p.jade += herb.jade;
      sound.playPickup(); saveProfile(p); onRefreshHud?.();
      world.onAlert?.(`+${herb.jade} Linh Ngọc!`);
      renderGardenModal({ world, bodyEl, titleEl, closeModal, onRefreshHud });
    });
  });
}

export function quickPlantAll(world) {
  const p = world.profile;
  const g = ensureGarden(p);
  const herb = GARDEN_HERBS.find((h) => h.id === g.selectedHerb) || GARDEN_HERBS[0];
  let n = 0;
  for (const pl of g.plots) {
    if (pl.state === 'empty' && p.jade >= herb.costJade) {
      p.jade -= herb.costJade;
      pl.state = 'growing'; pl.herbId = herb.id; pl.plantedAt = Date.now(); pl.growSec = herb.growSec; pl.wateredAt = 0;
      n++;
    }
  }
  if (n > 0) sound.playPickup();
  saveProfile(p);
  world.onHudSync?.();
  world.onAlert?.(n > 0 ? `Đã gieo nhanh ${n} ô ${herb.name}!` : 'Không có ô trống hoặc thiếu Linh Ngọc.');
}

export function quickWaterAll(world) {
  const p = world.profile;
  const g = ensureGarden(p);
  let n = 0;
  for (let i = 0; i < g.unlockedPlots; i++) {
    if (g.plots[i]?.state === 'growing' && waterPlot(world, i)) n++;
  }
  world.onAlert?.(n > 0 ? `Đã tưới nhanh ${n} ô (-20 phút)!` : 'Không có ô đang trồng hoặc thiếu Ngọc.');
}

export function quickHarvestAll(world) {
  const p = world.profile;
  const g = ensureGarden(p);
  let total = 0;
  for (let i = 0; i < g.unlockedPlots; i++) {
    total += harvestPlot(world, i);
  }
  world.onAlert?.(total > 0 ? `Thu hoạch hết: +${formatNumber(total)} thảo dược!` : 'Chưa có ô nào chín.');
}
