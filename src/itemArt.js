import {gearSetIconPath} from './gearSetVisual.js';
// Pixel-Art Item, Weapon, Mount, Wing, Orb, Herb & UI Image Renderer (Zero Emojis)
import { gameAssets } from './assets.js';
import { FLIGHT_SWORDS, FLIGHT_ASSET_DIR, flyMetrics, drawFlyingSword } from './flightSwords.js';
import { wingIconUrl, drawWingVisual } from './wingVfx.js';

const iconUrlCache = new Map();

const RARITY_THEMES = [
  { bg1: '#1b2631', bg2: '#0f161e', border: '#7b8a99', main: '#9aaab8', light: '#d6e1eb', dark: '#546270', gem: '#95d9e8' },
  { bg1: '#133128', bg2: '#0a1b16', border: '#4bc47d', main: '#389e64', light: '#7ef0ab', dark: '#1f613c', gem: '#baffd4' },
  { bg1: '#132a42', bg2: '#091624', border: '#54a9ff', main: '#3182cf', light: '#87cbff', dark: '#1b4f85', gem: '#a8f0ff' },
  { bg1: '#2b1942', bg2: '#160b24', border: '#be7aff', main: '#8e4cd6', light: '#d5a8ff', dark: '#532687', gem: '#ff9ef3' },
  { bg1: '#3d2810', bg2: '#1f1306', border: '#ffb84d', main: '#d4872a', light: '#ffe18a', dark: '#7d4810', gem: '#ff5e47' }
];

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

function p(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawSlotBackdrop(g, th) {
  const grad = g.createRadialGradient(16, 16, 2, 16, 16, 18);
  grad.addColorStop(0, th.bg1);
  grad.addColorStop(1, th.bg2);
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  p(g, 1, 1, 30, 1, th.border);
  p(g, 1, 30, 30, 1, th.dark);
  p(g, 1, 1, 1, 30, th.border);
  p(g, 30, 1, 1, 30, th.dark);
}

export function getGearIconUrl(slotId, rarityIdx = 0, item=null,context={}) {
  const custom=item?.iconAsset||item?.asset;
  if(custom&&/^assets\/[a-z0-9_./-]+\.(png|webp)$/i.test(custom)&&!custom.includes('..')&&!custom.includes('//'))return custom;
  const setIcon=gearSetIconPath(slotId,rarityIdx,item,context);if(setIcon)return setIcon;
  if(slotId==='weapon2')slotId='weapon';
  if(['bracer','belt','ring'].includes(slotId))return 'assets/gear/'+slotId+'_'+Math.max(0,Math.min(8,rarityIdx)) + '.png?v=20261228gear1';
  const r = Math.max(0, Math.min(4, rarityIdx));
  if (gameAssets.ready && gameAssets.gearIcons && gameAssets.gearIcons[`${slotId}_${r}`]) {
    return gameAssets.gearIcons[`${slotId}_${r}`];
  }
  return `assets/gear/${slotId}_${r}.png`;
}

export function getWeaponArtUrl(weaponId) {
  if (gameAssets.ready && gameAssets.weaponIcons && gameAssets.weaponIcons[weaponId]) {
    return gameAssets.weaponIcons[weaponId];
  }
  const key = `weap_art_${weaponId}`;
  if (iconUrlCache.has(key)) return iconUrlCache.get(key);

  const palMap = {
    sword: { th: RARITY_THEMES[2], blade: '#8cf7ff', edge: '#ffffff', hilt: '#f0c45d' },
    blade: { th: RARITY_THEMES[4], blade: '#ff7038', edge: '#ffe680', hilt: '#c93a2b' },
    staff: { th: RARITY_THEMES[2], blade: '#5ae3ff', edge: '#d9fbff', hilt: '#8b5e34' },
    bow: { th: RARITY_THEMES[1], blade: '#59d478', edge: '#d4ffe0', hilt: '#a6743c' },
    spear: { th: RARITY_THEMES[2], blade: '#a8fff0', edge: '#ffffff', hilt: '#b83e32' },
    umbrella: { th: RARITY_THEMES[2], blade: '#61c8ff', edge: '#ffe0f0', hilt: '#7d5438' },
    brush: { th: RARITY_THEMES[3], blade: '#d8e3ff', edge: '#ffffff', hilt: '#4d3228' },
    scythe: { th: RARITY_THEMES[3], blade: '#ff3b5c', edge: '#ffc4cf', hilt: '#301724' },
    fist: { th: RARITY_THEMES[4], blade: '#e5b363', edge: '#fff2ba', hilt: '#7d4a1b' },
    fan: { th: RARITY_THEMES[2], blade: '#ffa8cf', edge: '#fff0f7', hilt: '#8c5d32' },
    zither: { th: RARITY_THEMES[4], blade: '#ff8e54', edge: '#ffe8a8', hilt: '#6b331b' },
    banner: { th: RARITY_THEMES[3], blade: '#9875ff', edge: '#e8dbff', hilt: '#281d3d' },
    claw: { th: RARITY_THEMES[3], blade: '#e663ff', edge: '#ffd6ff', hilt: '#381847' }
  };
  const pal = palMap[weaponId] || palMap.sword;
  const { c, ctx: g } = makeCanvas(32, 32);
  drawSlotBackdrop(g, pal.th);

  if (weaponId === 'blade') {
    for (let i = 0; i < 14; i++) {
      p(g, 8 + i, 21 - i, 4, 3, '#10151c');
      p(g, 9 + i, 20 - i, 3, 2, pal.blade);
      p(g, 10 + i, 20 - i, 1, 1, pal.edge);
    }
    p(g, 7, 19, 6, 2, pal.hilt);
  } else if (weaponId === 'staff') {
    p(g, 15, 11, 2, 16, pal.hilt);
    p(g, 12, 6, 8, 8, '#10151c');
    p(g, 13, 7, 6, 6, pal.blade);
    p(g, 14, 8, 3, 3, pal.edge);
  } else if (weaponId === 'bow') {
    p(g, 11, 6, 3, 20, pal.blade);
    p(g, 14, 6, 4, 3, pal.hilt);
    p(g, 14, 23, 4, 3, pal.hilt);
    p(g, 17, 8, 1, 16, pal.edge);
    p(g, 10, 15, 14, 2, '#ffe07d');
  } else if (weaponId === 'spear') {
    for (let i = 0; i < 16; i++) p(g, 8 + i, 23 - i, 2, 2, pal.hilt);
    p(g, 20, 5, 6, 6, pal.blade);
    p(g, 22, 6, 3, 3, pal.edge);
    p(g, 18, 11, 4, 3, '#e33b2e');
  } else if (weaponId === 'umbrella') {
    p(g, 15, 14, 2, 13, pal.hilt);
    p(g, 6, 11, 20, 5, pal.blade);
    p(g, 9, 8, 14, 4, pal.edge);
    p(g, 15, 6, 2, 3, '#f0c45d');
  } else if (weaponId === 'brush') {
    for (let i = 0; i < 13; i++) p(g, 9 + i, 22 - i, 2, 2, pal.hilt);
    p(g, 20, 7, 5, 5, pal.blade);
    p(g, 22, 7, 2, 2, pal.edge);
  } else if (weaponId === 'scythe') {
    p(g, 14, 7, 2, 20, pal.hilt);
    p(g, 7, 7, 13, 4, pal.blade);
    p(g, 6, 10, 5, 4, pal.edge);
  } else if (weaponId === 'fist') {
    p(g, 8, 9, 16, 14, '#10151c');
    p(g, 9, 10, 14, 12, pal.blade);
    p(g, 10, 11, 12, 4, pal.edge);
    p(g, 10, 18, 12, 4, pal.hilt);
    p(g, 12, 14, 8, 3, '#ff6e42');
  } else if (weaponId === 'fan') {
    p(g, 7, 8, 18, 11, pal.blade);
    p(g, 10, 7, 12, 5, pal.edge);
    p(g, 14, 18, 4, 8, pal.hilt);
    p(g, 12, 14, 8, 3, '#f0c45d');
  } else if (weaponId === 'zither') {
    p(g, 7, 10, 18, 12, '#10151c');
    p(g, 8, 11, 16, 10, pal.hilt);
    p(g, 9, 12, 14, 2, pal.edge);
    p(g, 9, 15, 14, 1, pal.blade);
    p(g, 9, 18, 14, 1, pal.edge);
  } else if (weaponId === 'banner') {
    p(g, 11, 5, 2, 22, '#d4a359');
    p(g, 13, 7, 10, 13, pal.blade);
    p(g, 15, 10, 5, 6, pal.edge);
    p(g, 13, 20, 4, 4, pal.hilt);
  } else if (weaponId === 'claw') {
    p(g, 8, 15, 14, 8, pal.hilt);
    p(g, 9, 7, 2, 9, pal.blade);
    p(g, 14, 5, 2, 11, pal.edge);
    p(g, 19, 7, 2, 9, pal.blade);
  } else {
    for (let i = 0; i < 14; i++) {
      p(g, 9 + i, 21 - i, 3, 3, pal.blade);
      p(g, 10 + i, 21 - i, 1, 1, pal.edge);
    }
    p(g, 8, 18, 6, 2, pal.hilt);
    p(g, 7, 21, 3, 3, '#a8382c');
  }

  const url = c.toDataURL('image/png');
  iconUrlCache.set(key, url);
  return url;
}

export function getMountIconUrl(mountId) {
  // Physical sword only: the card provides its own rarity border/backdrop.
  const id=Object.hasOwn(FLIGHT_SWORDS,mountId)?mountId:'fox';
  return `${FLIGHT_ASSET_DIR}/icons/${id}.png`;
}

export function getWingIconUrl(wingId) {
  return wingIconUrl(wingId);
}

export function getOrbIconUrl(orbId) {
  const key = `orb_${orbId}`;
  if (iconUrlCache.has(key)) return iconUrlCache.get(key);
  const map = {
    kim: { th: RARITY_THEMES[4], core: '#ffe675', mid: '#d69c24' },
    moc: { th: RARITY_THEMES[1], core: '#7cffad', mid: '#2fa35c' },
    thuy: { th: RARITY_THEMES[2], core: '#7ad8ff', mid: '#267bc9' },
    hoa: { th: RARITY_THEMES[3], core: '#ff7b59', mid: '#bd2b22' },
    tho: { th: RARITY_THEMES[0], core: '#e3b87d', mid: '#8c6132' }
  };
  const pal = map[orbId] || map.kim;
  const { c, ctx: g } = makeCanvas(24, 24);
  p(g, 5, 5, 14, 14, '#10151c');
  p(g, 6, 6, 12, 12, pal.mid);
  p(g, 7, 7, 9, 9, pal.core);
  p(g, 9, 8, 3, 3, '#ffffff');
  const url = c.toDataURL('image/png');
  iconUrlCache.set(key, url);
  return url;
}

export function getUiIconUrl(kind) {
  if (kind === 'nguyenBao') return 'assets/ui/nguyen-bao.png?v=20261227a';
  if (kind === 'jade') return 'assets/ui/linh-ngoc.png?v=20261227a';
  if (gameAssets.ready) {
    if (gameAssets.itemIcons && gameAssets.itemIcons[kind]) return gameAssets.itemIcons[kind];
    if (gameAssets.uiTabIcons && gameAssets.uiTabIcons[kind]) return gameAssets.uiTabIcons[kind];
    if (gameAssets.weaponIcons && gameAssets.weaponIcons[kind]) return gameAssets.weaponIcons[kind];
    if (gameAssets.icons && gameAssets.icons[kind]) return gameAssets.icons[kind];
  }
  const key = `ui_px_${kind}`;
  if (iconUrlCache.has(key)) return iconUrlCache.get(key);

  const { c, ctx: g } = makeCanvas(24, 24);
  if (['frontierSeal','heavenEssence','spiritCore','ascensionShard'].includes(kind)) {
    const col={frontierSeal:'#71dca5',heavenEssence:'#ffd077',spiritCore:'#a4a8ff',ascensionShard:'#ff8ec9'}[kind];
    p(g,9,2,6,3,'#172b42');p(g,6,5,12,3,'#172b42');p(g,3,8,18,8,'#172b42');p(g,6,16,12,3,'#172b42');p(g,9,19,6,3,'#172b42');
    p(g,9,4,6,3,col);p(g,6,7,12,3,col);p(g,5,10,14,5,col);p(g,7,15,10,3,col);p(g,10,18,4,2,col);
    p(g,10,7,4,10,'#fff8de');p(g,8,10,8,3,'#fff8de');p(g,4,4,2,2,col);p(g,19,17,2,2,col);
  } else if (kind === 'herb1' || kind === 'herb2' || kind === 'herb3') {
    const col = kind === 'herb1' ? '#6effa6' : kind === 'herb2' ? '#4de8d5' : '#cf8bff';
    p(g, 11, 10, 2, 11, '#2c7d4b');
    p(g, 6, 8, 6, 4, col);
    p(g, 12, 6, 6, 4, col);
    p(g, 9, 3, 6, 4, '#e3ffef');
  } else if (kind === 'hpPot' || kind === 'hpPotMid' || kind === 'mpPot' || kind === 'cultivatePill' || kind === 'breakthroughPill') {
    const col = kind === 'hpPotMid' ? '#d77b51' : kind === 'hpPot' ? '#e64242' : kind === 'mpPot' ? '#3693eb' : kind === 'cultivatePill' ? '#4de8d5' : '#ffd24d';
    p(g, 9, 4, 6, 3, '#d4a359');
    p(g, 7, 8, 10, 12, '#10151c');
    p(g, 8, 9, 8, 10, col);
    p(g, 9, 10, 2, 4, '#ffffff');
  } else if (kind === 'audioOn' || kind === 'audioOff') {
    p(g, 5, 9, 4, 6, '#ffe49e');
    p(g, 9, 6, 4, 12, '#f0c05a');
    if (kind === 'audioOn') {
      p(g, 15, 8, 2, 8, '#72f7e8');
      p(g, 18, 6, 2, 12, '#72f7e8');
    } else {
      p(g, 15, 8, 5, 2, '#ff6363');
      p(g, 15, 14, 5, 2, '#ff6363');
    }
  } else if (kind === 'dash') {
    p(g, 4, 8, 12, 2, '#8cf7eb');
    p(g, 7, 12, 13, 2, '#ffffff');
    p(g, 5, 16, 10, 2, '#8cf7eb');
  } else if (kind === 'meditate') {
    p(g, 10, 5, 4, 4, '#ffe49e');
    p(g, 7, 10, 10, 6, '#4de8d5');
    p(g, 5, 16, 14, 3, '#f0c05a');
  } else if (kind === 'town') {
    p(g, 5, 6, 14, 3, '#f0c05a');
    p(g, 7, 9, 2, 11, '#c94338');
    p(g, 15, 9, 2, 11, '#c94338');
    p(g, 7, 12, 10, 2, '#f0c05a');
  } else if (kind === 'dice') {
    p(g, 5, 5, 14, 14, '#f5ebd1');
    p(g, 8, 8, 2, 2, '#1c2c3b');
    p(g, 14, 8, 2, 2, '#1c2c3b');
    p(g, 11, 11, 2, 2, '#c93a2b');
    p(g, 8, 14, 2, 2, '#1c2c3b');
    p(g, 14, 14, 2, 2, '#1c2c3b');
  } else if (kind === 'gift') {
    p(g, 5, 9, 14, 11, '#c93a2b');
    p(g, 4, 7, 16, 3, '#e85343');
    p(g, 11, 7, 2, 13, '#ffd966');
    p(g, 8, 4, 8, 3, '#ffd966');
  } else if (kind === 'feather') {
    p(g, 11, 4, 3, 16, '#8cf7eb');
    p(g, 9, 6, 7, 9, '#d8ffff');
    p(g, 11, 18, 2, 4, '#f0c45d');
  } else {
    p(g, 6, 6, 12, 12, '#7ef9ff');
  }

  const url = c.toDataURL('image/png');
  iconUrlCache.set(key, url);
  return url;
}

// In-world animated Pixel-Art Wing drawer using 64x64 PNG sprites
export function drawWingsInWorld(ctx, wingId, walkPhase, isMoving, dirMode, wingLv = 1, action = {}, skin=null) {
  drawWingVisual(ctx,wingId,walkPhase,isMoving,dirMode,wingLv,action,gameAssets.wings?.[wingId],skin);
}

export function getMountMetrics(mountId, dirMode, walkPhase, isMoving) {
  return flyMetrics(mountId,walkPhase);
}
export function drawMountInWorld(ctx,mountId,walkPhase,isMoving,dirMode,aimAngle,level=1,skin=null){
  if(!mountId)return;
  drawFlyingSword(ctx,mountId,walkPhase,isMoving,Number.isFinite(aimAngle)?aimAngle:dirMode==='left'?Math.PI:dirMode==='down'?Math.PI/2:0,level,skin);
}
