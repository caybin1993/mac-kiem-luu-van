import {resolveStarterCharacter} from './starterCharacters.js';
import { PLAYER_ACTION_ATLASES, PLAYER_TRANSITION_ATLAS, PLAYER_FLIGHT_ATLAS, PLAYER_FLIGHT_TRANSFER_ATLAS,
  playerActionPack, playerTransitionPack, playerFlightPack, playerFlightTransferPack } from './playerActions.js';
import { FRONTIER_IMAGE_MAPS, FRONTIER_IMAGE_BEASTS } from './frontierAssetManifest.js';
// Asset Loader + Chroma-Key / Sprite Sheet Slicer for Gemini-generated Pixel Art

function loadImage(src, retries = 2) {
  return new Promise((resolve, reject) => {
    const attempt = (left) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        if (left > 0) {
          setTimeout(() => attempt(left - 1), 350);
        } else {
          reject(new Error(`Failed to load ${src}`));
        }
      };
      img.src = src;
    };
    attempt(retries);
  });
}

function sliceAndKey({ img, cols = 1, rows = 1, col = 0, row = 0, mode = 'green', padFrac = 0.02 }) {
  const cw = Math.floor(img.width / cols);
  const ch = Math.floor(img.height / rows);
  const padX = Math.floor(cw * padFrac);
  const padY = Math.floor(ch * padFrac);
  const sx = col * cw + padX;
  const sy = row * ch + padY;
  const sw = cw - padX * 2;
  const sh = ch - padY * 2;

  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  const imgData = ctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;

  // Sample corner background color for dark-bg icons
  const bgR = d[0];
  const bgG = d[1];
  const bgB = d[2];

  let minX = sw, minY = sh, maxX = 0, maxY = 0;

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const idx = (y * sw + x) * 4;
      let r = d[idx];
      let g = d[idx + 1];
      let b = d[idx + 2];

      let alpha = 255;
      if (mode === 'green') {
        const greenExcess = g - Math.max(r, b);
        if (g > 110 && greenExcess > 38) {
          alpha = 0;
        } else if (g > 90 && greenExcess > 14) {
          // Despill green fringe
          alpha = Math.max(0, Math.round(255 * (1 - (greenExcess - 14) / 24)));
          d[idx + 1] = Math.min(g, Math.max(r, b));
        }
      } else if (mode === 'darkbg') {
        const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
        if (dist < 28) {
          alpha = 0;
        } else if (dist < 46) {
          alpha = Math.round(255 * ((dist - 28) / 18));
        }
      }

      d[idx + 3] = alpha;
      if (alpha > 20) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  if (maxX <= minX || maxY <= minY) return c;

  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = tw;
  trimmed.height = th;
  trimmed.getContext('2d').drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
  return trimmed;
}

function sliceGridCell({ img, cols, rows, col, row }) {
  const cw = Math.floor(img.width / cols);
  const ch = Math.floor(img.height / rows);
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
  return c;
}

function makeBossVariant(baseCanvas) {
  const c = document.createElement('canvas');
  c.width = baseCanvas.width;
  c.height = baseCanvas.height;
  const ctx = c.getContext('2d');
  ctx.filter = 'brightness(1.22) saturate(1.35) hue-rotate(-14deg)';
  ctx.drawImage(baseCanvas, 0, 0);
  return c;
}

function buildSidePack(sideImg, frontImg, defeatRow, backImg, defeatBothImg) {
    const idle = [0, 1, 2, 3].map((c) => sliceGridCell({ img: sideImg, cols: 4, rows: 3, col: c, row: 0 }));
    const move = [0, 1, 2, 3].map((c) => sliceGridCell({ img: sideImg, cols: 4, rows: 3, col: c, row: 1 }));
    // Skip Row 2 Col 3 (bottom-right blank cell)
    const attack = [0, 1, 2].map((c) => sliceGridCell({ img: sideImg, cols: 4, rows: 3, col: c, row: 2 }));
    const idleDown = [0, 1, 2, 3].map((c) => sliceGridCell({ img: frontImg, cols: 4, rows: 3, col: c, row: 0 }));
    const moveDown = [0, 1, 2, 3].map((c) => sliceGridCell({ img: frontImg, cols: 4, rows: 3, col: c, row: 1 }));
    const attackDown = [0, 1, 2].map((c) => sliceGridCell({ img: frontImg, cols: 4, rows: 3, col: c, row: 2 }));
    const idleUp = backImg ? [0, 1, 2, 3].map((c) => sliceGridCell({ img: backImg, cols: 4, rows: 3, col: c, row: 0 })) : null;
    const moveUp = backImg ? [0, 1, 2, 3].map((c) => sliceGridCell({ img: backImg, cols: 4, rows: 3, col: c, row: 1 })) : null;
    const attackUp = backImg ? [0, 1, 2].map((c) => sliceGridCell({ img: backImg, cols: 4, rows: 3, col: c, row: 2 })) : null;
    const defeat = [0, 1, 2, 3, 4, 5].map((c) => sliceGridCell({ img: defeatBothImg, cols: 6, rows: 2, col: c, row: defeatRow }));
    return { idle, move, attack, idleDown, moveDown, attackDown, idleUp, moveUp, attackUp, hit: defeat[0], defeat };
}

function sliceDarkGrid({ img, cols = 1, rows = 1, col = 0, row = 0, targetSize = 64, padFrac = 0.03 }) {
  const cw = Math.floor(img.width / cols);
  const ch = Math.floor(img.height / rows);
  const padX = Math.floor(cw * padFrac);
  const padY = Math.floor(ch * padFrac);
  const sx = col * cw + padX;
  const sy = row * ch + padY;
  const sw = Math.max(8, cw - padX * 2);
  const sh = Math.max(8, ch - padY * 2);

  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  const imgData = ctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;
  const bgR = d[0];
  const bgG = d[1];
  const bgB = d[2];

  const total = sw * sh;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBg = (pIdx, tol = 32) => {
    const i = pIdx * 4;
    return Math.hypot(d[i] - bgR, d[i + 1] - bgG, d[i + 2] - bgB) < tol;
  };

  const pushIfBg = (x, y) => {
    const pIdx = y * sw + x;
    if (!visited[pIdx] && isBg(pIdx, 34)) {
      visited[pIdx] = 1;
      queue[tail++] = pIdx;
    }
  };

  for (let x = 0; x < sw; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, sh - 1);
  }
  for (let y = 1; y < sh - 1; y++) {
    pushIfBg(0, y);
    pushIfBg(sw - 1, y);
  }

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % sw;
    const cy = (cur - cx) / sw;
    if (cx > 0) pushIfBg(cx - 1, cy);
    if (cx < sw - 1) pushIfBg(cx + 1, cy);
    if (cy > 0) pushIfBg(cx, cy - 1);
    if (cy < sh - 1) pushIfBg(cx, cy + 1);
  }

  let minX = sw, minY = sh, maxX = -1, maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const pIdx = y * sw + x;
      const i = pIdx * 4;
      if (visited[pIdx]) {
        d[i + 3] = 0;
      } else {
        // Feather single outer rim pixel near dark background
        const touchesBg =
          (x > 0 && visited[pIdx - 1]) ||
          (x < sw - 1 && visited[pIdx + 1]) ||
          (y > 0 && visited[pIdx - sw]) ||
          (y < sh - 1 && visited[pIdx + sw]);
        if (touchesBg) {
          const dist = Math.hypot(d[i] - bgR, d[i + 1] - bgG, d[i + 2] - bgB);
          if (dist < 48) {
            d[i + 3] = Math.max(0, Math.round(255 * ((dist - 24) / 24)));
          }
        }
        if (d[i + 3] > 24) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const out = document.createElement('canvas');
  out.width = targetSize;
  out.height = targetSize;
  const octx = out.getContext('2d');
  if (maxX > minX && maxY > minY) {
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const inner = targetSize * 0.88;
    const scale = Math.min(inner / bw, inner / bh);
    const dw = Math.round(bw * scale);
    const dh = Math.round(bh * scale);
    const dx = Math.round((targetSize - dw) / 2);
    const dy = Math.round((targetSize - dh) / 2);
    octx.drawImage(c, minX, minY, bw, bh, dx, dy, dw, dh);
  }
  return out;
}

export const gameAssets = {
  ready: false,
  maps: {},
  frontierMaps: {},
  frontierBeasts: {},
  props: {},
  terrain: {},
  hero: null,
  heroDirs: null,
  playerSide: null,
  mounts: null,
  mountIcons: null,
  wings: {},
  gear: {},
  gearIcons: {},
  itemIcons: {},
  weaponIcons: {},
  weaponSprites: {},
  uiTabIcons: {},
  monsters: {},
  icons: {}
};

export async function preloadGameAssets(onProgress) {
  if (gameAssets.ready) {
    onProgress?.(100, 'Sẵn sàng!');
    return gameAssets;
  }
  const emit = (pct, label) => {
    try { onProgress?.(Math.max(0, Math.min(100, Math.round(pct))), label); } catch {}
  };
  const wingIds = ['feather', 'frost', 'thunder', 'flame', 'void', 'celestial'];
  const propIds = ['pine', 'plum', 'rock', 'log', 'shrine', 'crystal', 'pavilion'];
  const terrainIds = ['village', 'pine', 'peak'];
  const gearSlots = ['head', 'body', 'boots', 'back', 'weapon', 'treasure'];

  const coreCount = 20 + wingIds.length + propIds.length + terrainIds.length + 19 + PLAYER_ACTION_ATLASES.length;
  const totalLoads = coreCount + FRONTIER_IMAGE_MAPS.length + FRONTIER_IMAGE_BEASTS.length;
  let loadedCount = 0;
  let maxPct = 0;
  const track = (promise, label) => promise.then((res) => {
    loadedCount += 1;
    const pct = Math.min(90, Math.round((loadedCount / Math.max(1, totalLoads)) * 90));
    if (pct > maxPct) maxPct = pct;
    emit(maxPct, label);
    return res;
  }, (err) => {
    loadedCount += 1;
    const pct = Math.min(90, Math.round((loadedCount / Math.max(1, totalLoads)) * 90));
    if (pct > maxPct) maxPct = pct;
    emit(maxPct, label);
    throw err;
  });
  const trackSoft = (promise, label) => track(promise.catch(() => null), label);

  emit(2, 'Đang mở cổng tiên giới...');
  const frontierLoads = Promise.all([
    ...FRONTIER_IMAGE_MAPS.map(id => trackSoft(loadImage('assets/frontier/' + id + '.png').then(img => gameAssets.frontierMaps[id] = img), 'Đang tải địa đồ Ngoại Vực...')),
    ...FRONTIER_IMAGE_BEASTS.map(id => trackSoft(loadImage('assets/frontier/beasts/' + id + '.png').then(img => gameAssets.frontierBeasts[id] = img), 'Đang tải linh thú & yêu quái...'))
  ]);

  const [
    mapVillage, mapPine, mapPeak, mapCity, mapTown, mapFrontierCity, mapDemonCity, mapSpiritCity, mapTea,
    heroImg, heroSheetImg, nuSideImg, nuFrontImg, nuBackImg, defeatBothImg,
    mountSheetImg, monSheet, iconSheet, gearSheetImg, itemsSheetImg, weaponsUiSheetImg, ...restImgs
  ] = await Promise.all([
    track(loadImage('assets/map-village.jpg'), 'Đang tải bản đồ Phàm Giới...'),
    track(loadImage('assets/map-pine.jpg'), 'Đang tải bản đồ Phàm Giới...'),
    track(loadImage('assets/map-peak.jpg'), 'Đang tải bản đồ Phàm Giới...'),
    trackSoft(loadImage('assets/map-city.png'), 'Đang tải thành trì...'),
    trackSoft(loadImage('assets/map-town.png'), 'Đang tải thành trì...'),
    trackSoft(loadImage('assets/map-frontier-city.jpg'), 'Đang tải Vân Khê Thành...'),
    trackSoft(loadImage('assets/map-demon-city.jpg?v=20261227uminh1'), 'Đang tải U Minh Ma Thành...'),
    trackSoft(loadImage('assets/map-spirit-city.jpg?v=20261227spirit1'), 'Đang tải Thiên Khuyết Tiên Thành...'),
    trackSoft(loadImage('assets/map-tea.jpg?v=20261227tea1'), 'Đang tải Vụ Trà Bình...'),
    track(loadImage('assets/hero-sprite.jpg'), 'Đang tải nhân vật...'),
    track(loadImage('assets/hero-sheet.jpg'), 'Đang tải nhân vật...'),
    track(loadImage('assets/player_nu_side_4x3.png?v=20261227nu1'), 'Đang tải Tử Liên Nữ Tu...'),
    track(loadImage('assets/player_nu_front_4x3.png?v=20261227nu1'), 'Đang tải Tử Liên Nữ Tu...'),
    track(loadImage('assets/player_nu_back_4x3.png?v=20261227nu1'), 'Đang tải Tử Liên Nữ Tu...'),
    track(loadImage('assets/player_defeat_both_6x2.png'), 'Đang tải hoạt ảnh nhân vật...'),
    track(loadImage('assets/mounts-sheet.jpg'), 'Đang tải linh thú...'),
    track(loadImage('assets/monsters-sheet.jpg'), 'Đang tải yêu quái...'),
    track(loadImage('assets/icons-sheet.jpg'), 'Đang tải biểu tượng...'),
    track(loadImage('assets/gear-sheet.jpg'), 'Đang tải trang bị...'),
    track(loadImage('assets/items-sheet.jpg'), 'Đang tải vật phẩm...'),
    track(loadImage('assets/weapons-ui-sheet.jpg'), 'Đang tải binh khí...'),
    ...wingIds.map((id) => track(loadImage(`assets/wings/${id}.png`), 'Đang tải linh dực...')),
    ...propIds.map((id) => track(loadImage(`assets/props/${id}.png`), 'Đang tải cảnh vật...')),
    ...terrainIds.map((id) => track(loadImage(`assets/terrain/${id}.png`), 'Đang tải địa hình...')),
    track(loadImage('assets/player_thanh_van_side_4x3.png?v=20261227chars3'), 'Đang tải Mặc Lam Kiếm Tu...'),
    track(loadImage('assets/player_thanh_van_front_4x3.png?v=20261227chars3'), 'Đang tải Mặc Lam Kiếm Tu...'),
    track(loadImage('assets/player_thanh_van_back_4x3.png?v=20261227chars3'), 'Đang tải Mặc Lam Kiếm Tu...'),
    track(loadImage('assets/player_bich_lac_side_4x3.png?v=20261227chars3'), 'Đang tải Thanh Liên Tiên Tử...'),
    track(loadImage('assets/player_bich_lac_front_4x3.png?v=20261227chars3'), 'Đang tải Thanh Liên Tiên Tử...'),
    track(loadImage('assets/player_bich_lac_back_4x3.png?v=20261227chars3'), 'Đang tải Thanh Liên Tiên Tử...'),
    trackSoft(loadImage(resolveStarterCharacter('bang_nu').side), 'Đang tải góc nghiêng Hàn Sương Nguyệt Cơ...'),
    trackSoft(loadImage(resolveStarterCharacter('bang_nu').front), 'Đang tải mặt trước Hàn Sương Nguyệt Cơ...'),
    trackSoft(loadImage(resolveStarterCharacter('bang_nu').back), 'Đang tải góc quay lưng Hàn Sương Nguyệt Cơ...'),
    track(loadImage('assets/player_hoa_tu_side_4x3.png?v=20261227hoatu1'), 'Đang tải Xích Diễm Kiếm Hiệp...'),
    track(loadImage('assets/player_hoa_tu_front_4x3.png?v=20261227hoatu1'), 'Đang tải Xích Diễm Kiếm Hiệp...'),
    track(loadImage('assets/player_hoa_tu_back_4x3.png?v=20261227hoatu1'), 'Đang tải Xích Diễm Kiếm Hiệp...'),
    track(loadImage('assets/player_huyen_mac_side_4x3.png?v=20261227chars3'), 'Đang tải Tử Tiêu Lôi Tu...'),
    track(loadImage('assets/player_huyen_mac_front_4x3.png?v=20261227chars3'), 'Đang tải Tử Tiêu Lôi Tu...'),
    track(loadImage('assets/player_huyen_mac_back_4x3.png?v=20261227chars3'), 'Đang tải Tử Tiêu Lôi Tu...'),
    ...PLAYER_ACTION_ATLASES.map(a=>trackSoft(loadImage(a.file+'?v=20261228actions1'),'Đang tải hoạt ảnh tu luyện...')),
    trackSoft(loadImage(PLAYER_TRANSITION_ATLAS, 0),'Đang tải khung chuyển tư thế...'),
    trackSoft(loadImage(PLAYER_FLIGHT_ATLAS, 0),'Đang tải hoạt ảnh ngự kiếm...'),
    trackSoft(loadImage(PLAYER_FLIGHT_TRANSFER_ATLAS, 0),'Đang tải hoạt ảnh bước lên và hạ cánh...')
  ]);
  emit(92, 'Đang giải mã trang bị & binh khí...');

  let idx = 0;
  wingIds.forEach((id) => {
    gameAssets.wings[id] = restImgs[idx++];
  });
  propIds.forEach((id) => {
    gameAssets.props[id] = restImgs[idx++];
  });
  terrainIds.forEach((id) => {
    gameAssets.terrain[id] = restImgs[idx++];
  });
  const extraCharPacks = {};
  for (const [cid, defeatRow, hasBack] of [
    ['nam', 1, true],
    ['thanh_nu', 0, true],
    ['bang_nu', 0, true],
    ['hoa_tu', 1, true],
    ['loi_tu', 1, true]
  ]) {
    extraCharPacks[cid] = {
      side: restImgs[idx++],
      front: restImgs[idx++],
      back: hasBack ? restImgs[idx++] : null,
      defeatRow
    };
  }

  // Slice 30 Gemini-generated equipment icons (6 columns x 5 rarity tiers)
  gearSlots.forEach((sl, col) => {
    for (let r = 0; r < 5; r++) {
      const cv = sliceDarkGrid({ img: gearSheetImg, cols: 6, rows: 5, col, row: r, targetSize: 64, padFrac: 0.03 });
      gameAssets.gear[`${sl}_${r}`] = cv;
      gameAssets.gearIcons[`${sl}_${r}`] = cv.toDataURL('image/png');
    }
  });

  // Slice 12 Gemini-generated consumables, herbs & materials (4x3)
  const itemEntries = [
    ['hpPot', 0, 0],
    ['mpPot', 1, 0],
    ['cultivatePill', 2, 0],
    ['breakthroughPill', 3, 0],
    ['herb1', 0, 1],
    ['herb2', 1, 1],
    ['herb3', 2, 1],
    ['jade', 3, 1],
    ['iron', 0, 2],
    ['sand', 1, 2],
    ['feather', 2, 2],
    ['chest', 3, 2]
  ];
  itemEntries.forEach(([key, col, row]) => {
    const cv = sliceDarkGrid({ img: itemsSheetImg, cols: 4, rows: 3, col, row, targetSize: 64, padFrac: 0.03 });
    gameAssets.itemIcons[key] = cv.toDataURL('image/png');
  });

  // Slice 13 Gemini weapon icons + 3 UI category icons (4x4)
  const weaponEntries = [
    ['sword', 0, 0], ['blade', 1, 0], ['staff', 2, 0], ['bow', 3, 0],
    ['spear', 0, 1], ['umbrella', 1, 1], ['brush', 2, 1], ['scythe', 3, 1],
    ['fist', 0, 2], ['fan', 1, 2], ['zither', 2, 2], ['banner', 3, 2],
    ['claw', 0, 3]
  ];
  weaponEntries.forEach(([key, col, row]) => {
    const cv = sliceDarkGrid({ img: weaponsUiSheetImg, cols: 4, rows: 4, col, row, targetSize: 64, padFrac: 0.03 });
    gameAssets.weaponSprites[key] = cv;
    gameAssets.weaponIcons[key] = cv.toDataURL('image/png');
  });
  [
    ['tab_all', 1, 3],
    ['tab_talisman', 2, 3],
    ['tab_equip', 3, 3]
  ].forEach(([key, col, row]) => {
    const cv = sliceDarkGrid({ img: weaponsUiSheetImg, cols: 4, rows: 4, col, row, targetSize: 48, padFrac: 0.03 });
    gameAssets.uiTabIcons[key] = cv.toDataURL('image/png');
  });

  gameAssets.maps = {
    village: mapVillage,
    city: mapCity,
    town: mapTown,
    frontierCity: mapFrontierCity,
    demonCity: mapDemonCity,
    spiritCity: mapSpiritCity,
    tea: mapTea || mapPine,
    pine: mapPine,
    valley: mapPine,
    peak: mapPeak
  };

  gameAssets.hero = sliceAndKey({ img: heroImg, cols: 1, rows: 1, mode: 'green', padFrac: 0.01 });
  gameAssets.heroDirs = {
    down: sliceAndKey({ img: heroSheetImg, cols: 2, rows: 2, col: 0, row: 0, mode: 'green', padFrac: 0.02 }),
    up: sliceAndKey({ img: heroSheetImg, cols: 2, rows: 2, col: 1, row: 0, mode: 'green', padFrac: 0.02 }),
    rightA: sliceAndKey({ img: heroSheetImg, cols: 2, rows: 2, col: 0, row: 1, mode: 'green', padFrac: 0.02 }),
    rightB: sliceAndKey({ img: heroSheetImg, cols: 2, rows: 2, col: 1, row: 1, mode: 'green', padFrac: 0.02 })
  };



  gameAssets.playerSide = {
    nu: buildSidePack(nuSideImg, nuFrontImg, 0, nuBackImg, defeatBothImg)
  };
  gameAssets.playerSide.female = gameAssets.playerSide.nu;
  for (const [cid, pack] of Object.entries(extraCharPacks)) {
    if (pack.side && pack.front) {
      gameAssets.playerSide[cid] = buildSidePack(pack.side, pack.front, pack.defeatRow, pack.back, defeatBothImg);
    }
  }
  PLAYER_ACTION_ATLASES.forEach((atlas,i)=>{
    const img=restImgs[idx+i];
    atlas.ids.forEach((id,row)=>{
      const action=playerActionPack(img,row,sliceGridCell);
      if(action && gameAssets.playerSide[id]){
        gameAssets.playerSide[id].actions=action;
        gameAssets.playerSide[id].transitions=playerTransitionPack(restImgs[idx+PLAYER_ACTION_ATLASES.length],id,sliceGridCell);
      }
      if(gameAssets.playerSide[id]){
        gameAssets.playerSide[id].flight=playerFlightPack(restImgs[idx+PLAYER_ACTION_ATLASES.length+1],id,sliceGridCell);
        gameAssets.playerSide[id].flightTransfer=playerFlightTransferPack(restImgs[idx+PLAYER_ACTION_ATLASES.length+2],id,sliceGridCell);
      }
    });
  });
  gameAssets.playerSide.male = gameAssets.playerSide.nam;
  gameAssets.playerSide.thanh_van = gameAssets.playerSide.nam;
  gameAssets.playerSide.bich_lac = gameAssets.playerSide.thanh_nu;
  gameAssets.playerSide.huyen_mac = gameAssets.playerSide.loi_tu;

  gameAssets.mounts = {
    fox: sliceAndKey({ img: mountSheetImg, cols: 2, rows: 2, col: 0, row: 0, mode: 'green', padFrac: 0.02 }),
    wolf: sliceAndKey({ img: mountSheetImg, cols: 2, rows: 2, col: 1, row: 0, mode: 'green', padFrac: 0.02 }),
    qilin: sliceAndKey({ img: mountSheetImg, cols: 2, rows: 2, col: 0, row: 1, mode: 'green', padFrac: 0.02 }),
    dragon: sliceAndKey({ img: mountSheetImg, cols: 2, rows: 2, col: 1, row: 1, mode: 'green', padFrac: 0.02 })
  };
  gameAssets.mountIcons = {
    fox: gameAssets.mounts.fox.toDataURL('image/png'),
    wolf: gameAssets.mounts.wolf.toDataURL('image/png'),
    qilin: gameAssets.mounts.qilin.toDataURL('image/png'),
    dragon: gameAssets.mounts.dragon.toDataURL('image/png')
  };

  const monKeys = [
    ['wolf', 0, 0],
    ['ape', 1, 0],
    ['spider', 2, 0],
    ['bear', 0, 1],
    ['skeleton', 1, 1],
    ['tortoiseBoss', 2, 1]
  ];
  monKeys.forEach(([key, col, row]) => {
    gameAssets.monsters[key] = sliceAndKey({
      img: monSheet,
      cols: 3,
      rows: 2,
      col,
      row,
      mode: 'green',
      padFrac: 0.02
    });
  });
  gameAssets.monsters.wolfBoss = makeBossVariant(gameAssets.monsters.wolf);

  const iconKeys = [
    ['sword', 0, 0],
    ['bag', 1, 0],
    ['cultivate', 2, 0],
    ['cauldron', 3, 0],
    ['scroll', 0, 1],
    ['map', 1, 1],
    ['fire', 2, 1],
    ['frost', 3, 1],
    ['lightning', 0, 2],
    ['swordstorm', 1, 2],
    ['potion', 2, 2],
    ['jade', 3, 2]
  ];
  iconKeys.forEach(([key, col, row]) => {
    const ic = sliceAndKey({
      img: iconSheet,
      cols: 4,
      rows: 3,
      col,
      row,
      mode: 'darkbg',
      padFrac: 0.03
    });
    gameAssets.icons[key] = ic.toDataURL('image/png');
  });

  gameAssets.icons.jade = 'assets/ui/linh-ngoc.png?v=20261227a';
  gameAssets.itemIcons.jade = 'assets/ui/linh-ngoc.png?v=20261227a';
  gameAssets.icons.nguyenBao = 'assets/ui/nguyen-bao.png?v=20261227a';
  gameAssets.itemIcons.nguyenBao = 'assets/ui/nguyen-bao.png?v=20261227a';
  if (gameAssets.itemIcons.hpPot) gameAssets.icons.potion = gameAssets.itemIcons.hpPot;
  if (gameAssets.uiTabIcons.tab_all) gameAssets.icons.bag = gameAssets.uiTabIcons.tab_all;

  emit(96, 'Đang hoàn tất đồng bộ Ngoại Vực...');
  await frontierLoads;
  gameAssets.ready = true;
  emit(100, 'Sẵn sàng bước vào tiên đồ!');
  return gameAssets;
}

// Isolated preview: only selected character sheets, not the world, loot or maps.
const previewPacks=new Map();
export function loadStarterPreviewPack(id){
 const char=resolveStarterCharacter(id);
 if(previewPacks.has(char.id))return previewPacks.get(char.id);
 const pending=(async()=>{
  const atlas=PLAYER_ACTION_ATLASES.find(a=>a.ids.includes(char.id));
  const [side,front,back,defeat,actions,transitions,flight,flightTransfer]=await Promise.all([
    loadImage(char.side),loadImage(char.front),char.back?loadImage(char.back).catch(()=>null):null,
    loadImage('assets/player_defeat_both_6x2.png'),loadImage(atlas.file),loadImage(PLAYER_TRANSITION_ATLAS,0).catch(()=>null),
    loadImage(PLAYER_FLIGHT_ATLAS,0).catch(()=>null),
    loadImage(PLAYER_FLIGHT_TRANSFER_ATLAS,0).catch(()=>null)
  ]);
  const pack=buildSidePack(side,front,char.gender==='male'?1:0,back,defeat);
  pack.actions=playerActionPack(actions,atlas.ids.indexOf(char.id),sliceGridCell);
  pack.transitions=playerTransitionPack(transitions,char.id,sliceGridCell);
  pack.flight=playerFlightPack(flight,char.id,sliceGridCell);
  pack.flightTransfer=playerFlightTransferPack(flightTransfer,char.id,sliceGridCell);
  return pack;
 })().catch(e=>{previewPacks.delete(char.id);throw e;});
 // Keep at most two preview characters resident; runtime packs are managed independently.
 if(previewPacks.size>=2)previewPacks.delete(previewPacks.keys().next().value);
 previewPacks.set(char.id,pending);return pending;
}
