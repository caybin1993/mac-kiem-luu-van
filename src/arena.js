// Làng Thê Hà full-map & 2x3 NPC sheet loader + Đấu Lôi Đài 1v1 (Arena) system
import { WEAPONS, REALMS, GEAR_SLOTS, rollGear } from './data.js';
import { computeStats, saveProfile } from './state.js';
import { formatNumber } from './progressionFeedback.js';
import { getWeaponArtUrl } from './itemArt.js';
import { renderRealtimePvpPanel } from './arenaPvp.js';
import {cityNpcIdentity,cityNpcImage} from './cityNpcArt.js';
import {drawGuildNpcMotion} from './guildNpcMotion.js';

export const VILLAGE_SIZE = 1800;
export const ARENA_W = 960;
export const ARENA_H = 680;
export const ARENA_MAX_TICKETS = 5;
export const ARENA_MATCH_SECONDS = 90;

export const ARENA_ENTRY = { x: 500, y: 1225, label: 'Đấu Lôi Đài' };

export const VILLAGE_NPCS_META = {
  smith: {
    row: 0, col: 0, role: '[Thợ Rèn]', roleColor: '#ffb074',
    title: 'Lão Thạch', modal: 'bag'
  },
  elder: {
    row: 0, col: 1, role: '[Dẫn Đường]', roleColor: '#ffe082',
    title: 'Tiểu Tuệ', modal: 'cultivation'
  },
  alchemist: {
    row: 0, col: 2, role: '[Dược Sư]', roleColor: '#7ef0be',
    title: 'Tô Đường', modal: 'workshop'
  },
  merchant: {
    row: 1, col: 0, role: '[Thương Nhân]', roleColor: '#ff96a8',
    title: 'Trương Chưởng Quỹ', modal: 'bag'
  },
  swordmaster: {
    row: 1, col: 1, role: '[Vạn Binh Các]', roleColor: '#7bd7ff',
    title: 'Kiếm Sư', modal: 'weapons'
  },
  chief: {
    row: 1, col: 2, role: '[Trưởng Làng]', roleColor: '#f6d27a',
    title: 'Thôn Trưởng', modal: 'quests'
  }
};

// ===== Village Full Map Image (NO tiling/repeat) =====
let _villageMapImg = null;
let _villageMapTried = false;
let _villageFallbackImg = null;

export function getVillageMapImage() {
  if (typeof Image === 'undefined') return null;
  if (!_villageMapTried) {
    _villageMapTried = true;
    const primary = new Image();
    primary.onload = () => { _villageMapImg = primary; };
    primary.onerror = () => {
      const fb = new Image();
      fb.onload = () => { _villageFallbackImg = fb; };
      fb.src = 'assets/map-village.jpg';
    };
    primary.src = 'assets/lang-the-ha-map.png';
  }
  return _villageMapImg || _villageFallbackImg;
}

// ===== 2x3 NPC Sprite Sheet with automatic pure-white background keying =====
let _npcSheetCells = null;
let _npcSheetTried = false;

function buildKeyedNpcCells(img) {
  if (typeof document === 'undefined') return null;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  try {
    const id = g.getImageData(0, 0, w, h);
    const d = id.data;
    // Only key white pixels if top-left corner is still opaque white (unprocessed sheet)
    if (d[3] > 200 && d[0] >= 242 && d[1] >= 242 && d[2] >= 242) {
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] >= 242 && d[i + 1] >= 242 && d[i + 2] >= 242) d[i + 3] = 0;
      }
      g.putImageData(id, 0, 0);
    }
  } catch {
    // Tainted canvas fallback: keep original image
  }
  const cw = Math.floor(w / 3);
  const ch = Math.floor(h / 2);
  const cells = [];
  for (let row = 0; row < 2; row++) {
    cells[row] = [];
    for (let col = 0; col < 3; col++) {
      const cell = document.createElement('canvas');
      cell.width = cw;
      cell.height = ch;
      const cg = cell.getContext('2d');
      cg.imageSmoothingEnabled = false;
      cg.drawImage(c, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
      cells[row][col] = cell;
    }
  }
  return cells;
}

export function getVillageNpcCell(npcId) {
  const meta = VILLAGE_NPCS_META[npcId];
  if (!meta) return null;
  if (typeof Image !== 'undefined' && !_npcSheetTried) {
    _npcSheetTried = true;
    const img = new Image();
    img.onload = () => { _npcSheetCells = buildKeyedNpcCells(img); };
    img.onerror = () => { _npcSheetCells = null; };
    img.src = 'assets/lang-the-ha-npcs-2x3.png';
  }
  return _npcSheetCells?.[meta.row]?.[meta.col] || null;
}

// Bespoke distinct 16-bit style Canvas 2D NPC sprites matching each NPC's name & role
function drawBespokeNpc(ctx, id, x, y, bob, time) {
  ctx.save();
  ctx.translate(x, Math.round(y + bob * 0.6));

  const rr = (rx, ry, rw, rh, rad, fill, stroke) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rh, rad);
    else ctx.rect(rx, ry, rw, rh);
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
  };

  const drawHead = (skin = '#f7d8bc', hair = '#261c1a', style = 'bun') => {
    // Back hair
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.arc(0, -24, 10.5, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();
    // Face
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#3b2820';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -22, 8.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Eyes
    ctx.fillStyle = '#1f1614';
    ctx.fillRect(-4, -23, 2, 2.5);
    ctx.fillRect(2, -23, 2, 2.5);
    // Warm blush
    ctx.fillStyle = 'rgba(255, 130, 120, 0.35)';
    ctx.fillRect(-6, -20.5, 2.4, 1.4);
    ctx.fillRect(3.6, -20.5, 2.4, 1.4);
    if (style === 'topknot') {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(0, -34, 4.2, 0, Math.PI * 2); ctx.fill();
      rr(-5, -31.5, 10, 2.6, 1, '#c89b3c');
    } else if (style === 'twinbuns') {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(-9, -30, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(9, -30, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7bf5cc';
      ctx.fillRect(-10, -31.5, 2.5, 2.5);
      ctx.fillRect(7.5, -31.5, 2.5, 2.5);
    } else if (style === 'flower') {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(6.5, -30, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff8aa8';
      ctx.beginPath(); ctx.arc(7, -29.5, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe58f';
      ctx.fillRect(6, -30.5, 2, 2);
    } else if (style === 'cap') {
      rr(-9, -32.5, 18, 6.5, 3, '#7d1e2b', '#e6b85c');
      ctx.fillStyle = '#f5d276';
      ctx.beginPath(); ctx.arc(0, -32.5, 2.4, 0, Math.PI * 2); ctx.fill();
    } else if (style === 'crown') {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(0, -34, 4.4, 0, Math.PI * 2); ctx.fill();
      rr(-6, -32, 12, 3.2, 1, '#d8e6f2', '#4c6278');
      ctx.fillStyle = '#72f2ff';
      ctx.fillRect(-1.5, -32, 3, 3);
    } else if (style === 'elder') {
      ctx.fillStyle = '#eaeef2';
      ctx.beginPath(); ctx.arc(0, -33, 4.2, 0, Math.PI * 2); ctx.fill();
      rr(-7, -30.5, 14, 3, 1, '#8c6239', '#e2be72');
      // Long eyebrows & white beard
      ctx.fillStyle = '#f4f7fa';
      ctx.fillRect(-6, -25.5, 4.5, 1.8);
      ctx.fillRect(1.5, -25.5, 4.5, 1.8);
      ctx.beginPath();
      ctx.moveTo(-6, -18);
      ctx.lineTo(0, -4);
      ctx.lineTo(6, -18);
      ctx.closePath();
      ctx.fill();
    }
  };

  // Feet
  rr(-8, 12, 6, 5, 2, '#2d241e');
  rr(2, 12, 6, 5, 2, '#2d241e');

  if (id === 'smith') {
    // Lão Thạch — sturdy blacksmith with dark leather apron & glowing forging hammer
    rr(-12, -13, 24, 27, 5, '#46525c', '#1f252b');
    rr(-8.5, -12, 17, 24, 3, '#6b3e24', '#381e0f');
    rr(-10, -2, 20, 3.5, 1, '#c89b3c');
    drawHead('#e6b992', '#2f241f', 'bun');
    // Thick beard
    ctx.fillStyle = '#332822';
    ctx.beginPath();
    ctx.moveTo(-7, -18); ctx.lineTo(0, -10); ctx.lineTo(7, -18); ctx.closePath(); ctx.fill();
    // Iron hammer over right shoulder + warm ember glow
    ctx.save();
    ctx.translate(14, -4);
    ctx.rotate(0.28);
    rr(-2, -18, 4, 28, 1, '#5e3d23');
    rr(-7, -25, 14, 9, 2, '#5c6973', '#1e2429');
    const glow = 0.5 + 0.5 * Math.sin(time * 6);
    ctx.fillStyle = `rgba(255, 146, 56, ${0.45 + glow * 0.4})`;
    ctx.fillRect(-5, -24, 10, 2.5);
    ctx.restore();
  } else if (id === 'elder') {
    // Tiểu Tuệ — gentle jade-white Hanfu cultivator with glowing golden lantern
    rr(-11, -13, 22, 27, 6, '#e6f7f2', '#3c7a69');
    rr(-8, -13, 16, 26, 4, '#2f8a73');
    rr(-9, -4, 18, 3.2, 1, '#f3d284');
    // Flowing sleeve ribbons
    ctx.strokeStyle = 'rgba(130, 240, 210, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-11, -9); ctx.quadraticCurveTo(-20, 0, -16, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, -9); ctx.quadraticCurveTo(20, 0, 16, 12); ctx.stroke();
    drawHead('#fbe0cc', '#231f29', 'twinbuns');
    // Floating golden lantern
    const lBob = Math.sin(time * 3.5) * 3;
    ctx.fillStyle = 'rgba(255, 214, 102, 0.25)';
    ctx.beginPath(); ctx.arc(17, -14 + lBob, 9, 0, Math.PI * 2); ctx.fill();
    rr(13, -18 + lBob, 8, 9, 3, '#ffd966', '#9e6b1b');
    ctx.fillStyle = '#fff9db'; ctx.fillRect(15.5, -16 + lBob, 3, 5);
  } else if (id === 'alchemist') {
    // Tô Đường — mint-teal & cream herbalist with jade gourd & glowing pill vial
    rr(-11, -13, 22, 27, 6, '#58c9b0', '#1d5c4e');
    rr(-7, -13, 14, 26, 4, '#f5efe1');
    rr(-10, -3, 20, 3.2, 1, '#d9534f');
    drawHead('#fbe2cf', '#2b2220', 'flower');
    // Medicine gourd at waist
    ctx.fillStyle = '#e6b85c';
    ctx.beginPath(); ctx.arc(-11, 2, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-11, -3, 2.8, 0, Math.PI * 2); ctx.fill();
    // Glowing jade pill vial
    const pGlow = 0.5 + 0.5 * Math.sin(time * 4.5);
    ctx.fillStyle = `rgba(110, 255, 190, ${0.3 + pGlow * 0.3})`;
    ctx.beginPath(); ctx.arc(14, -7, 7, 0, Math.PI * 2); ctx.fill();
    rr(11, -11, 6, 8, 2, '#62f5b4', '#1f6e4b');
  } else if (id === 'merchant') {
    // Trương Chưởng Quỹ — cheerful plump merchant in burgundy-gold silk with abacus
    rr(-13.5, -13, 27, 27, 8, '#8f2432', '#e2be72');
    rr(-4, -12, 8, 25, 2, '#c89b3c');
    rr(-13, -1, 26, 3.5, 1, '#f5d276');
    drawHead('#f7d4b6', '#261e1c', 'cap');
    // Smiling moustache
    ctx.fillStyle = '#2c221d';
    ctx.fillRect(-5, -18, 4, 1.5);
    ctx.fillRect(1, -18, 4, 1.5);
    // Golden abacus
    rr(10, -8, 12, 9, 1.5, '#5c3317', '#f5d276');
    ctx.fillStyle = '#ffd866';
    for (let r = -6; r <= -2; r += 2) {
      ctx.fillRect(12, r, 2, 1.5);
      ctx.fillRect(16, r, 2, 1.5);
    }
  } else if (id === 'swordmaster') {
    // Kiếm Sư — noble navy & silver sword master with floating cyan jian sword
    rr(-11, -13, 22, 27, 5, '#1e3554', '#a8cbe6');
    rr(-6.5, -12, 13, 25, 2, '#dce9f5');
    rr(-10, -2, 20, 3.2, 1, '#68b4e8');
    drawHead('#f4d8c4', '#1c2430', 'crown');
    // Floating gleaming cyan jian sword
    const sBob = Math.sin(time * 3.8) * 3;
    ctx.save();
    ctx.translate(16, -12 + sBob);
    ctx.rotate(-0.22);
    ctx.fillStyle = '#9ef7ff';
    ctx.strokeStyle = '#1b5d7a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.lineTo(3, -10); ctx.lineTo(2.4, 10); ctx.lineTo(-2.4, 10); ctx.lineTo(-3, -10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    rr(-6, 9, 12, 2.6, 1, '#e6be6a');
    ctx.restore();
  } else {
    // Thôn Trưởng — wise elderly chief with amber-gold robes & dragon-head staff
    rr(-12, -13, 24, 27, 6, '#9c6e2c', '#f0cf80');
    rr(-7, -12, 14, 25, 3, '#f2e4c4');
    rr(-11, -2, 22, 3.2, 1, '#5e3c1e');
    drawHead('#f2d0b0', '#e8edf2', 'elder');
    // Gnarled wooden dragon-head staff
    rr(12, -26, 3.5, 42, 1.5, '#6b4226', '#2e1a0d');
    ctx.fillStyle = '#f3d284';
    ctx.beginPath(); ctx.arc(13.8, -26, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff6b4a';
    ctx.fillRect(12.5, -27.5, 2.5, 2.5);
  }
  ctx.restore();
}

export function drawVillageNpc(ctx, npc, time, badgeType = '', overrideTitle = '', zoneId = 'village', talkSince = null) {
  const regional=cityNpcIdentity(zoneId,npc.id,npc.name);
  const villageMeta=zoneId==='village'?VILLAGE_NPCS_META[npc.id]:null;
  const meta = regional?{...regional,role:'['+regional.role+']',title:regional.name}:villageMeta || { role: '', roleColor: '#ffe3a0', title: npc.name };
  const x = Math.round(npc.x);
  const y = Math.round(npc.y);
  const bob = Math.sin(time * 2.6 + x * 0.03) * 1.8;

  // Soft ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 17, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const cell = regional?cityNpcImage(zoneId,npc.id,npc.name):villageMeta&&getVillageNpcCell(npc.id);
  if (cell) {
    const drawH = 62;
    const drawW = Math.round(((cell.naturalWidth||cell.width) / (cell.naturalHeight||cell.height)) * drawH);
    ctx.imageSmoothingEnabled = false;
    const left=Math.round(x-drawW/2),top=y+18-drawH;
    if(regional?.motion){
      drawGuildNpcMotion(ctx,cell,regional.motion,talkSince!==null,talkSince===null?time:time-talkSince,left,top,drawW,drawH);
    }else ctx.drawImage(cell,left,Math.round(top+bob),drawW,drawH);
  } else {
    drawBespokeNpc(ctx, npc.id, x, y, bob, time);
  }

  // Compact two-line ornate nameplate
  const roleTxt = meta.role || '';
  const nameTxt = regional?(regional.name||npc.name):(overrideTitle||npc.title||meta.title||npc.name);
  ctx.font = 'bold 10px system-ui, -apple-system, sans-serif';
  const rw = roleTxt ? ctx.measureText(roleTxt).width : 0;
  ctx.font = 'bold 11.5px system-ui, -apple-system, sans-serif';
  const nw = ctx.measureText(nameTxt).width;
  const boxW = Math.ceil(Math.max(rw, nw) + 16);
  const boxH = roleTxt ? 28 : 18;
  const bx = Math.round(x - boxW / 2);
  const by = Math.round(y - 52 - (roleTxt ? 10 : 0) - (regional?.nameplateLift||0));

  ctx.fillStyle = 'rgba(10, 18, 26, 0.78)';
  ctx.strokeStyle = 'rgba(226, 190, 114, 0.72)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(bx, by, boxW, boxH, 6);
  else ctx.rect(bx, by, boxW, boxH);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (roleTxt) {
    ctx.font = 'bold 9.5px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = meta.roleColor;
    ctx.fillText(roleTxt, x, by + 8.5);
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#fff5d9';
    ctx.fillText(nameTxt, x, by + 20.5);
  } else {
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#fff5d9';
    ctx.fillText(nameTxt, x, by + boxH / 2);
  }

  // Quest / reward bouncing indicator (! or ?)
  if (badgeType) {
    const qBob = Math.sin(time * 5.2) * 3.5;
    const qy = by - 11 + qBob;
    ctx.fillStyle = badgeType === '?' ? '#6dffbe' : '#ffd84d';
    ctx.strokeStyle = '#1f1608';
    ctx.lineWidth = 2.5;
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.strokeText(badgeType, x, qy);
    ctx.fillText(badgeType, x, qy);
  }
  ctx.restore();
}

// ===== Bespoke Tà Đạo (Demonic / Dark-Path) NPC Sprites for U Minh Ma Thành =====
export const DEMON_NPCS_META = {
  elder: { row: 0, col: 0, role: '[Ma Sư]', roleColor: '#d998ff', aura: '#9c4dff', title: 'Mặc Uyên' },
  smith: { row: 0, col: 1, role: '[Huyết Lò]', roleColor: '#ff7b4d', aura: '#ff4b2b', title: 'Huyết Lô' },
  alchemist: { row: 0, col: 2, role: '[Độc Sư]', roleColor: '#98f57f', aura: '#7c4dff', title: 'Tử Yên' },
  merchant: { row: 1, col: 0, role: '[Hắc Thị]', roleColor: '#ffd166', aura: '#b8324a', title: 'Quỷ Chưởng Quỹ' },
  chief: { row: 1, col: 1, role: '[Ma Tướng]', roleColor: '#ff5d73', aura: '#c92338', title: 'U Minh Ma Tướng' }
};

let _demonNpcCells = null;
let _demonNpcTried = false;

function buildTrimmedNpcCells(img, cols = 3, rows = 2) {
  if (typeof document === 'undefined') return null;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return null;
  const cw = Math.floor(w / cols);
  const ch = Math.floor(h / rows);
  const cells = [];
  for (let row = 0; row < rows; row++) {
    cells[row] = [];
    for (let col = 0; col < cols; col++) {
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const g = c.getContext('2d');
      g.drawImage(img, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
      let minX = cw, minY = ch, maxX = -1, maxY = -1;
      try {
        const d = g.getImageData(0, 0, cw, ch).data;
        for (let y = 0; y < ch; y++) {
          for (let x = 0; x < cw; x++) {
            if (d[(y * cw + x) * 4 + 3] > 24) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }
      } catch {
        cells[row][col] = c;
        continue;
      }
      if (maxX > minX && maxY > minY) {
        const tw = maxX - minX + 1;
        const th = maxY - minY + 1;
        const out = document.createElement('canvas');
        out.width = tw;
        out.height = th;
        const og = out.getContext('2d');
        og.imageSmoothingEnabled = true;
        og.drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
        cells[row][col] = out;
      } else {
        cells[row][col] = null;
      }
    }
  }
  return cells;
}

export function getDemonNpcCell(npcId) {
  const meta = DEMON_NPCS_META[npcId];
  if (!meta || meta.row == null) return null;
  if (typeof Image !== 'undefined' && !_demonNpcTried) {
    _demonNpcTried = true;
    const img = new Image();
    img.onload = () => { _demonNpcCells = buildTrimmedNpcCells(img, 3, 2); };
    img.onerror = () => { _demonNpcCells = null; };
    img.src = 'assets/u-minh-npcs-3x2.png?v=20261227uminh1';
  }
  return _demonNpcCells?.[meta.row]?.[meta.col] || null;
}

export function drawDemonNpc(ctx, npc, time, badgeType = '', overrideTitle = '') {
  const meta = DEMON_NPCS_META[npc.id] || { role: '[Ma Đạo]', roleColor: '#ff8a9b', aura: '#b3344a', title: npc.name };
  const x = Math.round(npc.x);
  const y = Math.round(npc.y);
  const bob = Math.sin(time * 2.8 + x * 0.04) * 2.0;
  const pulse = 0.5 + 0.5 * Math.sin(time * 3.4 + x * 0.02);

  ctx.save();
  // Dark demonic rune circle aura under feet
  ctx.fillStyle = 'rgba(8, 3, 10, 0.58)';
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 22, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = meta.aura;
  ctx.globalAlpha = 0.45 + pulse * 0.3;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 20 + pulse * 2.5, 7.5 + pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const demonCell = getDemonNpcCell(npc.id);
  if (demonCell) {
    const drawH = 74;
    const drawW = Math.round((demonCell.width / demonCell.height) * drawH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(demonCell, Math.round(x - drawW / 2), Math.round(y + 19 - drawH + bob), drawW, drawH);
  }

  ctx.translate(x, Math.round(y + bob));

  // Fallback pixel-art Tà Đạo character (used only before Gemini PNG loads)
  if (!demonCell && npc.id === 'elder') {
    // Mặc Uyên [Ma Sư]: obsidian-violet warlock with horned bone crown & soul-orb staff
    ctx.fillStyle = '#1d102b';
    ctx.fillRect(-13, -12, 26, 29);
    ctx.fillStyle = '#3f1e5d';
    ctx.fillRect(-9, -12, 18, 27);
    ctx.fillStyle = '#9c4dff';
    ctx.fillRect(-2, -10, 4, 24);
    ctx.fillStyle = '#d9b56a';
    ctx.fillRect(-9, 3, 18, 2);
    // Cloak collar & pale head
    ctx.fillStyle = '#160b21';
    ctx.fillRect(-13, -16, 26, 8);
    ctx.fillStyle = '#e6dce8';
    ctx.fillRect(-7, -26, 14, 12);
    // Glowing violet eyes & third eye
    ctx.fillStyle = '#cf6bff';
    ctx.fillRect(-5, -21, 3, 2);
    ctx.fillRect(2, -21, 3, 2);
    ctx.fillRect(-1, -24, 2, 2);
    // Twin curved obsidian-bone horns & dark hair
    ctx.fillStyle = '#140b1c';
    ctx.fillRect(-9, -29, 18, 5);
    ctx.fillStyle = '#e8dfd1';
    ctx.fillRect(-12, -36, 4, 9);
    ctx.fillRect(8, -36, 4, 9);
    ctx.fillRect(-14, -39, 3, 4);
    ctx.fillRect(11, -39, 3, 4);
    // Soul-orb staff
    ctx.fillStyle = '#4e353d';
    ctx.fillRect(14, -32, 3, 48);
    ctx.fillStyle = `rgba(186, 108, 255, ${0.45 + pulse * 0.4})`;
    ctx.beginPath(); ctx.arc(15.5, -35, 7 + pulse * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3d9ff';
    ctx.beginPath(); ctx.arc(15.5, -35, 3.2, 0, Math.PI * 2); ctx.fill();
  } else if (!demonCell && npc.id === 'smith') {
    // Huyết Lô [Huyết Lò]: horned demon forgemaster with magma runes & crimson warhammer
    ctx.fillStyle = '#2d181a';
    ctx.fillRect(-14, -12, 28, 29);
    ctx.fillStyle = '#472824';
    ctx.fillRect(-11, -11, 22, 26);
    // Glowing lava apron runes
    ctx.fillStyle = '#ff6b35';
    ctx.fillRect(-5, -6, 10, 2);
    ctx.fillRect(-2, -6, 4, 13);
    ctx.fillStyle = '#ffd266';
    ctx.fillRect(-1, -4, 2, 9);
    // Bare scarred shoulders & iron pauldrons
    ctx.fillStyle = '#8b5f52';
    ctx.fillRect(-15, -13, 6, 7);
    ctx.fillRect(9, -13, 6, 7);
    ctx.fillStyle = '#332426';
    ctx.fillRect(-16, -15, 7, 4);
    ctx.fillRect(9, -15, 7, 4);
    // Bronze demon mask head
    ctx.fillStyle = '#5c433a';
    ctx.fillRect(-8, -27, 16, 14);
    ctx.fillStyle = '#ff5722';
    ctx.fillRect(-5, -22, 3, 2);
    ctx.fillRect(2, -22, 3, 2);
    // Big curved horns
    ctx.fillStyle = '#cfc1ad';
    ctx.fillRect(-13, -33, 5, 8);
    ctx.fillRect(8, -33, 5, 8);
    ctx.fillRect(-15, -36, 4, 4);
    ctx.fillRect(11, -36, 4, 4);
    // Magma warhammer
    ctx.fillStyle = '#4d3a35';
    ctx.fillRect(14, -26, 3, 40);
    ctx.fillStyle = '#361e1d';
    ctx.fillRect(8, -32, 15, 9);
    ctx.fillStyle = '#ff7b33';
    ctx.fillRect(9, -29, 13, 3);
    ctx.fillStyle = '#ffe17a';
    ctx.fillRect(12, -28, 7, 1);
  } else if (!demonCell && npc.id === 'alchemist') {
    // Tử Yên [Độc Sư]: venom witch with plum silk, silver crescent & bubbling emerald-violet cauldron
    ctx.fillStyle = '#24112f';
    ctx.fillRect(-12, -11, 24, 28);
    ctx.fillStyle = '#542063';
    ctx.fillRect(-9, -11, 18, 25);
    ctx.fillStyle = '#a8f07e';
    ctx.fillRect(-10, -2, 20, 2);
    ctx.fillStyle = '#2d1438';
    ctx.fillRect(-13, -12, 5, 16);
    ctx.fillRect(8, -12, 5, 16);
    // Head + translucent dark veil
    ctx.fillStyle = '#eedce6';
    ctx.fillRect(-7, -25, 14, 12);
    ctx.fillStyle = '#4a1b54';
    ctx.fillRect(-7, -18, 14, 6);
    ctx.fillStyle = '#9dff70';
    ctx.fillRect(-4, -21, 2, 2);
    ctx.fillRect(2, -21, 2, 2);
    // Dark hair & glowing crescent ornament
    ctx.fillStyle = '#180d22';
    ctx.fillRect(-9, -29, 18, 6);
    ctx.fillStyle = '#e4dcff';
    ctx.fillRect(-3, -34, 6, 3);
    ctx.fillRect(-5, -32, 2, 4);
    ctx.fillRect(3, -32, 2, 4);
    // Floating venom cauldron on left
    ctx.fillStyle = '#251a2e';
    ctx.beginPath(); ctx.ellipse(-16, 4, 7.5, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6dff57';
    ctx.beginPath(); ctx.ellipse(-16, 0, 5.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(130, 255, 110, ${0.4 + pulse * 0.45})`;
    ctx.beginPath(); ctx.arc(-16 + Math.sin(time * 4) * 2, -6 - ((time * 12) % 10), 2.4, 0, Math.PI * 2); ctx.fill();
  } else if (!demonCell && npc.id === 'merchant') {
    // Quỷ Chưởng Quỹ [Hắc Thị]: hooded broker with bone half-mask, gold trim & ghost-fire abacus
    ctx.fillStyle = '#290d16';
    ctx.fillRect(-13, -12, 26, 29);
    ctx.fillStyle = '#5c1728';
    ctx.fillRect(-9, -11, 18, 26);
    ctx.fillStyle = '#dfb055';
    ctx.fillRect(-2, -11, 4, 24);
    ctx.fillRect(-10, 4, 20, 2);
    // Pointed shadow hood
    ctx.fillStyle = '#1b0910';
    ctx.fillRect(-11, -30, 22, 16);
    ctx.fillRect(-8, -33, 16, 4);
    // White bone half-mask
    ctx.fillStyle = '#ebe1d1';
    ctx.fillRect(-6, -24, 12, 9);
    ctx.fillStyle = '#240b12';
    ctx.fillRect(-5, -21, 3, 3);
    ctx.fillRect(2, -21, 3, 3);
    // Glowing golden broker eyes
    ctx.fillStyle = '#ffd859';
    ctx.fillRect(-4, -20, 2, 2);
    ctx.fillRect(3, -20, 2, 2);
    // Floating crimson-gold jade ledger & ghost flame
    ctx.fillStyle = '#8b1e2e';
    ctx.fillRect(12, -10, 9, 12);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1;
    ctx.strokeRect(12, -10, 9, 12);
    ctx.fillStyle = `rgba(255, 205, 86, ${0.45 + pulse * 0.45})`;
    ctx.beginPath(); ctx.arc(16.5, -16, 4, 0, Math.PI * 2); ctx.fill();
  } else if (!demonCell) {
    // U Minh Ma Tướng [Ma Tướng]: spiked obsidian-crimson plate, feathered helm & serrated halberd
    ctx.fillStyle = '#1b1218';
    ctx.fillRect(-14, -13, 28, 30);
    // Tattered blood-red cape
    ctx.fillStyle = '#8d1929';
    ctx.fillRect(-17, -14, 6, 26);
    ctx.fillRect(11, -14, 6, 26);
    // Spiked armor chest & bronze core
    ctx.fillStyle = '#362733';
    ctx.fillRect(-11, -12, 22, 24);
    ctx.fillStyle = '#d14338';
    ctx.fillRect(-5, -8, 10, 10);
    ctx.fillStyle = '#f2be63';
    ctx.fillRect(-2, -6, 4, 6);
    // Helm & glowing red visor eyes
    ctx.fillStyle = '#251a24';
    ctx.fillRect(-9, -29, 18, 15);
    ctx.fillStyle = '#ff384f';
    ctx.fillRect(-5, -21, 3, 2);
    ctx.fillRect(2, -21, 3, 2);
    // Tall crimson plume + twin demon horns
    ctx.fillStyle = '#c82438';
    ctx.fillRect(-2, -41, 4, 13);
    ctx.fillStyle = '#e6d8c3';
    ctx.fillRect(-14, -36, 5, 9);
    ctx.fillRect(9, -36, 5, 9);
    // Serrated demon halberd
    ctx.fillStyle = '#40343e';
    ctx.fillRect(15, -39, 3, 55);
    ctx.fillStyle = '#cc2f3e';
    ctx.fillRect(11, -41, 10, 11);
    ctx.fillStyle = '#ff998a';
    ctx.fillRect(13, -39, 6, 3);
  }

  // Subtle floating purple-crimson soul wisp beside every demon NPC
  const wx = Math.sin(time * 2.2 + x) * 14;
  const wy = -18 + Math.cos(time * 3.1 + y) * 6;
  ctx.fillStyle = meta.aura;
  ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.arc(wx, wy, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.translate(-x, -Math.round(y + bob));

  // Demonic obsidian-crimson ornate nameplate
  const roleTxt = meta.role || '';
  const nameTxt = overrideTitle || npc.title || meta.title || npc.name;
  ctx.font = 'bold 10px system-ui, -apple-system, sans-serif';
  const rw = roleTxt ? ctx.measureText(roleTxt).width : 0;
  ctx.font = 'bold 11.5px system-ui, -apple-system, sans-serif';
  const nw = ctx.measureText(nameTxt).width;
  const boxW = Math.ceil(Math.max(rw, nw) + 16);
  const boxH = roleTxt ? 28 : 18;
  const bx = Math.round(x - boxW / 2);
  const by = Math.round(y - (demonCell ? 62 : 54) - (roleTxt ? 10 : 0));

  ctx.fillStyle = 'rgba(20, 7, 16, 0.88)';
  ctx.strokeStyle = 'rgba(218, 86, 68, 0.88)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(bx, by, boxW, boxH, 5);
  else ctx.rect(bx, by, boxW, boxH);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (roleTxt) {
    ctx.font = 'bold 9.5px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = meta.roleColor;
    ctx.fillText(roleTxt, x, by + 8.5);
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#ffe8d8';
    ctx.fillText(nameTxt, x, by + 20.5);
  } else {
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#ffe8d8';
    ctx.fillText(nameTxt, x, by + boxH / 2);
  }

  if (badgeType) {
    const qBob = Math.sin(time * 5.2) * 3.5;
    const qy = by - 11 + qBob;
    ctx.fillStyle = badgeType === '?' ? '#a8ff8e' : '#ff9452';
    ctx.strokeStyle = '#1b070e';
    ctx.lineWidth = 2.6;
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.strokeText(badgeType, x, qy);
    ctx.fillText(badgeType, x, qy);
  }
  ctx.restore();
}

// ===== Arena Entry Beacon in Martial Courtyard =====
export function drawArenaEntryProp(ctx, x, y, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 3.8);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Glowing ground ring
  ctx.fillStyle = `rgba(255, 196, 82, ${0.14 + pulse * 0.14})`;
  ctx.strokeStyle = `rgba(255, 214, 102, ${0.65 + pulse * 0.3})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 8, 34 + pulse * 4, 16 + pulse * 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crossed glowing swords icon
  const hover = Math.sin(time * 3.2) * 3;
  ctx.translate(0, -14 + hover);
  for (const ang of [-Math.PI / 4, Math.PI / 4]) {
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#ffeeb3';
    ctx.strokeStyle = '#c47b1d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(4, -12);
    ctx.lineTo(3, 10);
    ctx.lineTo(-3, 10);
    ctx.lineTo(-4, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d49d3b';
    ctx.fillRect(-7, 9, 14, 3);
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(-2, 12, 4, 9);
    ctx.restore();
  }

  // Nameplate
  ctx.font = 'bold 11.5px system-ui, -apple-system, sans-serif';
  const tw = ctx.measureText(ARENA_ENTRY.label).width;
  const bw = Math.ceil(tw + 18);
  const bx = -bw / 2;
  const by = -44;
  ctx.fillStyle = 'rgba(26, 14, 10, 0.88)';
  ctx.strokeStyle = '#f5c25b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(bx, by, bw, 20, 6);
  else ctx.rect(bx, by, bw, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe48f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ARENA_ENTRY.label, 0, by + 10.5);
  ctx.restore();
}

// ===== Arena Map Background (loi_dai 960x680) =====
export function drawArenaBackground(ctx, zone, time) {
  const w = zone.w;
  const h = zone.h;
  ctx.fillStyle = '#18212b';
  ctx.fillRect(0, 0, w, h);

  // Outer stone terrace
  ctx.fillStyle = '#2b343e';
  ctx.fillRect(36, 36, w - 72, h - 72);

  // Inner carved fighting deck
  const padX = 72, padY = 68;
  const dw = w - padX * 2, dh = h - padY * 2;
  const grad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, Math.max(dw, dh) * 0.62);
  grad.addColorStop(0, '#5f5b4e');
  grad.addColorStop(0.6, '#484942');
  grad.addColorStop(1, '#333638');
  ctx.fillStyle = grad;
  ctx.fillRect(padX, padY, dw, dh);

  // Subtle tile grid
  ctx.strokeStyle = 'rgba(20, 22, 26, 0.25)';
  ctx.lineWidth = 1;
  for (let gx = padX; gx <= padX + dw; gx += 48) {
    ctx.beginPath(); ctx.moveTo(gx, padY); ctx.lineTo(gx, padY + dh); ctx.stroke();
  }
  for (let gy = padY; gy <= padY + dh; gy += 48) {
    ctx.beginPath(); ctx.moveTo(padX, gy); ctx.lineTo(padX + dw, gy); ctx.stroke();
  }

  // Center Bagua / Taiji dueling circle
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.strokeStyle = 'rgba(232, 194, 108, 0.52)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 128, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 104, 0, Math.PI * 2); ctx.stroke();
  ctx.rotate(time * 0.14);
  ctx.strokeStyle = 'rgba(255, 226, 152, 0.22)';
  ctx.strokeRect(-72, -72, 144, 144);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-72, -72, 144, 144);
  ctx.restore();

  // Golden boundary railings
  ctx.strokeStyle = '#c89e54';
  ctx.lineWidth = 6;
  ctx.strokeRect(padX, padY, dw, dh);
  ctx.strokeStyle = '#f5d487';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(padX + 5, padY + 5, dw - 10, dh - 10);

  // Corner braziers with flickering fire
  const corners = [
    [padX, padY], [padX + dw, padY],
    [padX, padY + dh], [padX + dw, padY + dh]
  ];
  corners.forEach(([cx, cy], i) => {
    const fl = 0.8 + 0.2 * Math.sin(time * 12 + i * 1.7);
    ctx.fillStyle = '#3b2e22';
    ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 168, 56, ${0.85 * fl})`;
    ctx.beginPath(); ctx.arc(cx, cy, 9 * fl, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 192, 82, 0.14)';
    ctx.beginPath(); ctx.arc(cx, cy, 38 * fl, 0, Math.PI * 2); ctx.fill();
  });
}

// ===== Arena State & Opponents =====
const RIVAL_SURNAMES = ['Lâm', 'Mặc', 'Vân', 'Tiêu', 'Cố', 'Bạch', 'Tần', 'Lạc', 'Hoa', 'Thẩm', 'Diệp', 'Kiều'];
const RIVAL_NAMES = ['Vô Nhai', 'Trường Phong', 'Thanh Hà', 'Huyền Cơ', 'Lạc Tuyết', 'Tử Uyên', 'Ngạo Thiên', 'Nhược Vũ', 'Linh San', 'Thiên Vũ', 'Băng Tâm', 'Kiếm Minh'];

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function ensureArenaState(profile) {
  if (!profile) return null;
  profile.arena ??= {
    arenaRank: 100,
    arenaTickets: ARENA_MAX_TICKETS,
    arenaLastDate: todayKey(),
    arenaPoints: 0,
    arenaWins: 0,
    opponents: [],
    lastVillagePos: null
  };
  const a = profile.arena;
  if (!Number.isFinite(a.arenaRank) || a.arenaRank < 1) a.arenaRank = 100;
  if (!Number.isFinite(a.arenaPoints) || a.arenaPoints < 0) a.arenaPoints = 0;
  if (!Number.isFinite(a.arenaWins) || a.arenaWins < 0) a.arenaWins = 0;
  const today = todayKey();
  if (a.arenaLastDate !== today) {
    a.arenaLastDate = today;
    a.arenaTickets = ARENA_MAX_TICKETS;
  } else if (!Number.isFinite(a.arenaTickets)) {
    a.arenaTickets = ARENA_MAX_TICKETS;
  }
  if (!Array.isArray(a.opponents) || a.opponents.length !== 3) {
    a.opponents = generateArenaOpponents(profile);
  }
  return a;
}

export function generateArenaOpponents(profile) {
  const st = computeStats(profile);
  const myRank = Math.max(1, profile.arena?.arenaRank || 100);
  const wIds = Object.keys(WEAPONS);
  const offsets = myRank <= 3 ? [1, 2, 3] : [Math.max(1, Math.round(myRank * 0.05)), Math.max(3, Math.round(myRank * 0.14)), Math.max(6, Math.round(myRank * 0.28))];
  return offsets.map((off, idx) => {
    const rank = myRank <= 3 ? Math.max(1, idx + 1 === myRank ? idx + 2 : idx + 1) : Math.max(1, myRank - off);
    const s = RIVAL_SURNAMES[Math.floor(Math.random() * RIVAL_SURNAMES.length)];
    const n = RIVAL_NAMES[Math.floor(Math.random() * RIVAL_NAMES.length)];
    const w1 = wIds[Math.floor(Math.random() * wIds.length)];
    let w2 = wIds[Math.floor(Math.random() * wIds.length)];
    if (w2 === w1) w2 = wIds[(wIds.indexOf(w1) + 1) % wIds.length];
    const mult = idx === 0 ? 1.12 : idx === 1 ? 0.98 : 0.86;
    const realmIdx = Math.max(0, Math.min(REALMS.length - 1, profile.realmIdx + (idx === 0 ? 1 : 0)));
    const cp = Math.max(150, Math.round(st.cp * mult));
    const maxHp = Math.max(350, Math.round(st.maxHp * (0.95 + idx * -0.08 + 0.12)));
    const atk = Math.max(25, Math.round(st.atk * (mult * 0.9)));
    return {
      id: `rival_${Date.now()}_${idx}_${Math.floor(Math.random() * 999)}`,
      name: `${s} ${n}`,
      rank,
      realmName: REALMS[realmIdx]?.name || 'Luyện Khí',
      cp,
      maxHp,
      atk,
      def: Math.round(st.def * 0.72),
      gender: Math.random() > 0.5 ? 'male' : 'female',
      hat: ['bamboo', 'topknot', 'fox'][Math.floor(Math.random() * 3)],
      robe: ['jade', 'crimson', 'obsidian'][Math.floor(Math.random() * 3)],
      weapon: w1,
      weapon2: w2,
      rewardPoints: 30 + idx * 10,
      rewardJade: Math.max(1, Math.round((18 + (idx === 0 ? 16 : idx === 1 ? 8 : 0)) * 0.38))
    };
  }).sort((a, b) => a.rank - b.rank);
}

// ===== Arena Reward Shop =====
export const ARENA_SHOP_ITEMS = [
  { id: 'jade_pack', name: 'Túi Linh Ngọc (×12)', desc: 'Dùng tu luyện, mở rộng túi & phi kiếm', cost: 40, type: 'jade', qty: 12 },
  { id: 'hp_pot_big', name: 'Đại Hoàn Đan (×5)', desc: 'Hồi phục lượng lớn Sinh Lực', cost: 25, type: 'item', itemId: 'hpPotBig', qty: 5 },
  { id: 'mp_pot_big', name: 'Đại Linh Đan (×5)', desc: 'Hồi phục lượng lớn Linh Lực', cost: 25, type: 'item', itemId: 'mpPotBig', qty: 5 },
  { id: 'iron_pack', name: 'Huyền Thiết (×6)', desc: 'Nguyên liệu tẩy luyện trang bị', cost: 35, type: 'item', itemId: 'reforgeStone', qty: 6 },
  { id: 'gear_box', name: 'Hộp Trang Bị Huyền Giai', desc: 'Mở ngẫu nhiên 1 trang bị hiếm trở lên', cost: 80, type: 'gearBox', qty: 1 }
];

function createArenaGearReward(profile) {
  const rar=Math.random()>.65?4:3;
  const gear=rollGear(Math.max(1,(profile.realmIdx||0)+1),rar);
  if(gear.slot==='weapon')gear.weaponType=profile.weaponId||'sword';
  gear.name += ' · Lôi Đài';
  return gear;
}

export function buyArenaReward(profile, rewardId) {
  const a = ensureArenaState(profile);
  const rec = ARENA_SHOP_ITEMS.find((r) => r.id === rewardId);
  if (!rec) return { ok: false, msg: 'Không tìm thấy vật phẩm.' };
  if (a.arenaPoints < rec.cost) return { ok: false, msg: `Cần ${rec.cost} Điểm Lôi Đài.` };
  if (rec.type === 'gearBox') {
    if ((profile.bag?.length || 0) >= (profile.bagCapacity || 60)) {
      return { ok: false, msg: 'Túi trang bị đã đầy!' };
    }
    const g = createArenaGearReward(profile);
    profile.bag.push(g);
    a.arenaPoints -= rec.cost;
    saveProfile(profile);
    return { ok: true, msg: `Nhận được: ${g.name}!` };
  }
  a.arenaPoints -= rec.cost;
  if (rec.type === 'jade') {
    profile.jade = (profile.jade || 0) + rec.qty;
  } else {
    profile.items ??= {};
    profile.items[rec.itemId] = (profile.items[rec.itemId] || 0) + rec.qty;
  }
  saveProfile(profile);
  return { ok: true, msg: `Đã đổi thành công ${rec.name}!` };
}

// ===== Popup UI: Lôi Đài Luận Kiếm =====
export function renderArenaModal({ world, bodyEl, titleEl, closeModal, onRefreshHud }) {
  const p = world.profile;
  const a = ensureArenaState(p);
  const st = computeStats(p);
  titleEl.textContent = 'Lôi Đài Luận Kiếm';
  let tab = bodyEl._arenaTab || 'match';

  const draw = () => {
    bodyEl._arenaTab = tab;
    bodyEl.innerHTML = `
      <div class="arena-modal">
        <div class="arena-hero-banner">
          <img class="arena-hero-bg" src="assets/ui/arena-hero-banner.jpg?v=20261228arena1" alt="" />
          <div class="arena-hero-scrim"></div>
          <div class="arena-hero-top">
            <span class="arena-hero-pill">⚔️ LÔI ĐÀI LUẬN KIẾM · 1v1</span>
            <span class="arena-hero-season">Võ Đạo Tranh Phong</span>
          </div>
          <div class="arena-hero-bottom">
            <div class="arena-hero-copy">
              <b>Đấu Bóng 1v1 &amp; PvP Realtime</b>
              <small>Thách đấu bóng dữ liệu hoặc luận kiếm trực tiếp cùng đạo hữu.</small>
            </div>
            <button type="button" id="arena-online" class="ui-btn-sm red">Luận Kiếm Online</button>
          </div>
        </div>
        <div class="arena-stats-bar">
          <div><small>Thứ hạng</small><b>#${a.arenaRank}</b></div>
          <div><small>Lực Chiến</small><b>${formatNumber(st.cp)}</b></div>
          <div><small>Lượt hôm nay</small><b>${a.arenaTickets}/${ARENA_MAX_TICKETS}</b></div>
          <div><small>Điểm Lôi Đài</small><b class="gold">${formatNumber(a.arenaPoints)}</b></div>
        </div>
        <div class="arena-tabs">
          <button type="button" class="${tab === 'match' ? 'active' : ''}" data-atab="match">⚔️ Khiêu Chiến</button>
          <button type="button" class="${tab === 'pvp' ? 'active' : ''}" data-atab="pvp">⚡ PvP Realtime</button>
          <button type="button" class="${tab === 'shop' ? 'active' : ''}" data-atab="shop">🏆 Đổi Thưởng</button>
        </div>
        ${tab === 'pvp' ? `<div id="arena-pvp-mount"></div>` : tab === 'match' ? `
          <div class="arena-match-head">
            <span>Chọn đối thủ luận kiếm 1v1 (90 giây)</span>
            <button type="button" class="arena-refresh-btn ui-btn-sm" id="arena-refresh">↻ Làm mới</button>
          </div>
          <div class="arena-rivals">
            ${a.opponents.map((r, i) => `
              <div class="arena-rival-card">
                <div class="rival-rank"><span>Hạng</span><b>#${r.rank}</b></div>
                <div class="rival-info">
                  <b>${r.name}</b>
                  <small>${r.realmName} · Lực Chiến <em>${formatNumber(r.cp)}</em></small>
                  <div class="rival-weps">
                    <img src="${getWeaponArtUrl(r.weapon)}" alt="" />
                    <span>${WEAPONS[r.weapon]?.name || r.weapon}</span>
                    <i>+</i>
                    <img src="${getWeaponArtUrl(r.weapon2)}" alt="" />
                    <span>${WEAPONS[r.weapon2]?.name || r.weapon2}</span>
                  </div>
                </div>
                <button type="button" class="arena-fight-btn ui-btn-sm red" data-fight-idx="${i}" ${a.arenaTickets <= 0 ? 'disabled' : ''}>Khiêu Chiến</button>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="arena-shop-list">
            ${ARENA_SHOP_ITEMS.map((item) => `
              <div class="arena-shop-row">
                <div class="arena-shop-info">
                  <b>${item.name}</b>
                  <small>${item.desc}</small>
                </div>
                <button type="button" class="arena-buy-btn ui-btn-sm gold" data-buy="${item.id}" ${a.arenaPoints < item.cost ? 'disabled' : ''}>${item.cost} Điểm</button>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    bodyEl.querySelectorAll('[data-atab]').forEach((btn) => {
      btn.onclick = () => { tab = btn.dataset.atab; draw(); };
    });
    const pvpMount = bodyEl.querySelector('#arena-pvp-mount');
    if (pvpMount) {
      renderRealtimePvpPanel({ world, container: pvpMount, onRefreshHud });
    }
    bodyEl.querySelector('#arena-online')?.addEventListener('click',()=>{world._onlineTab='duel';world.onOpenModal('online');});
  bodyEl.querySelector('#arena-refresh')?.addEventListener('click', () => {
      a.opponents = generateArenaOpponents(p);
      saveProfile(p);
      draw();
    });
    bodyEl.querySelectorAll('[data-fight-idx]').forEach((btn) => {
      btn.onclick = () => {
        const rival = a.opponents[Number(btn.dataset.fightIdx)];
        if (!rival) return;
        const ok = world.startArenaMatch(rival);
        if (ok) {
          closeModal();
          onRefreshHud?.();
        }
      };
    });
    bodyEl.querySelectorAll('[data-buy]').forEach((btn) => {
      btn.onclick = () => {
        const res = buyArenaReward(p, btn.dataset.buy);
        world.onAlert?.(res.msg);
        onRefreshHud?.();
        draw();
      };
    });
  };
  draw();
}
