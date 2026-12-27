// Ma Giới (3 bản đồ chính thức tích hợp thẳng vào game):
// - ma_mon_quan (Ma Môn Quan): Tiền đồn an toàn nối từ U Minh Ma Thành & Trầm Mặc Quật
// - huyet_sa_hoang (Huyết Sa Hoang): Bãi farm Huyết Vực + Boss Huyết Sa Ma Tướng
// - u_minh_ma_uyen (U Minh Ma Uyên): Bãi farm U Minh + Boss U Minh Ma Quân
// Tái sử dụng nền minh họa & mặt nạ va chạm của Ngoại Vực (`bronzeCourt`, `saltDunes`, `fungalVault`)
// kèm bộ lọc sắc thái Ma Giới và đa dạng chủng loại (Đạo Tặc, Tà Tu, Yêu Thú, Oan Hồn, Yêu Nhân).
import { STAT_SCALE } from './gearStats.js';

export const DEMON_REALM_IDS = ['ma_mon_quan', 'huyet_sa_hoang', 'u_minh_ma_uyen'];

export function installDemonRealm(zones) {
  const bc = zones.bronzeCourt;
  const sd = zones.saltDunes;
  const fv = zones.fungalVault;
  const dc = zones.demonCity;
  const ink = zones.ink;
  if (!bc || !sd || !fv || !dc || !ink) return;

  const sc = (ref, x, y) => ({
    x: Math.round(x * (ref.w / 2520)),
    y: Math.round(y * (ref.h / 2940))
  });
  const west = { x: 133, y: 1470 };
  const east = { x: 2387, y: 1470 };
  const south = { x: 1260, y: 2520 };
  const westIn = { x: 308, y: 1470 };
  const eastIn = { x: 2212, y: 1470 };
  const southIn = { x: 1260, y: 2330 };
  const north = { x: 1260, y: 620 };
  const northIn = { x: 1260, y: 780 };

  const mkSpawn = (id, name, visualKind, archetype, role, lv, hp, atk, xp, jade, count, variant, boss = false, key) => ({
    kind: visualKind,
    visualKind,
    archetype,
    customAssetKey: key,
    spriteKey: key,
    name,
    role,
    lv,
    hp: Math.round(hp * STAT_SCALE),
    atk: Math.round(atk * STAT_SCALE),
    xp,
    jade,
    count,
    variant,
    boss,
    scaleWithStatScale: true
  });

  // 1) Ma Môn Quan — tiền đồn an toàn nối với U Minh Ma Thành (Nam), Trầm Mặc Quật (Bắc tắt), Huyết Sa Hoang (Tây), U Minh Ma Uyên (Đông)
  if (!zones.ma_mon_quan) {
    zones.ma_mon_quan = {
      id: 'ma_mon_quan',
      name: 'Ma Môn Quan',
      chapter: 'Ma Giới · Ma Môn',
      tier: 'Tiền Đồn · Ma Giới',
      weather: 'Tro Đỏ · Hắc Vụ',
      baseMap: 'ruins',
      biome: 'ruins',
      filter: 'hue-rotate(-38deg) saturate(1.25) brightness(0.84)',
      ground: '#3a222b',
      pathColor: '#66434b',
      accent: '#ff7d8a',
      mapPos: { x: 50, y: 35 },
      links: ['demonCity', 'huyet_sa_hoang', 'u_minh_ma_uyen'],
      safe: true,
      isSafeZone: true,
      demon: true,
      frontier: true,
      realm: 7,
      realmTier: 7,
      recommendedCp: 0,
      w: bc.w,
      h: bc.h,
      spawn: sc(bc, 1260, 1470),
      studio: { terrainSource: 'bronzeCourt' },
      portals: [
        { ...sc(bc, south.x, south.y), target: 'demonCity', label: 'Nam Quan → U Minh Ma Thành', tx: 900, ty: 260 },
        { ...sc(bc, west.x, west.y), target: 'huyet_sa_hoang', label: 'Tây Đạo → Huyết Sa Hoang', tx: sc(sd, eastIn.x, eastIn.y).x, ty: sc(sd, eastIn.x, eastIn.y).y },
        { ...sc(bc, east.x, east.y), target: 'u_minh_ma_uyen', label: 'Đông Đạo → U Minh Ma Uyên', tx: sc(fv, westIn.x, westIn.y).x, ty: sc(fv, westIn.x, westIn.y).y },
        { ...sc(bc, north.x, north.y), target: 'ink', label: '↑ Trầm Mặc Quật (Phàm Giới)', tx: Math.round(353 * (ink.w / 2940)), ty: Math.round(1850 * (ink.h / 3360)) }
      ],
      npcs: [
        { id: 'chief', name: 'Huyết Giáp Hiệu Úy', title: 'Hiệu Úy', ...sc(bc, 1260, 1240), modal: 'quests' },
        { id: 'merchant', name: 'Quỷ Thị Thương Nhân', title: 'Thương Nhân', ...sc(bc, 1020, 1490), modal: 'bag' }
      ],
      props: [
        { kind: 'herb', ...sc(bc, 980, 1780), herbId: 'herb3' },
        { kind: 'herb', ...sc(bc, 1540, 1780), herbId: 'herb3' }
      ],
      spawns: []
    };
  }

  // 2) Huyết Sa Hoang — Bãi farm Huyết Vực
  if (!zones.huyet_sa_hoang) {
    zones.huyet_sa_hoang = {
      id: 'huyet_sa_hoang',
      name: 'Huyết Sa Hoang',
      chapter: 'Ma Giới · Huyết Vực',
      tier: 'Hóa Thần · Ma Giới',
      weather: 'Bão Cát Huyết Nguyệt',
      baseMap: 'desert',
      biome: 'desert',
      filter: 'hue-rotate(-32deg) saturate(1.42) brightness(0.86)',
      ground: '#5b262d',
      pathColor: '#984e52',
      accent: '#ff8a8a',
      mapPos: { x: 19, y: 62 },
      links: ['ma_mon_quan'],
      safe: false,
      isSafeZone: false,
      demon: true,
      frontier: true,
      realm: 10,
      realmTier: 10,
      recommendedCp: 395000,
      w: sd.w,
      h: sd.h,
      spawn: sc(sd, eastIn.x, eastIn.y),
      studio: { terrainSource: 'saltDunes' },
      portals: [
        { ...sc(sd, east.x, east.y), target: 'ma_mon_quan', label: '→ Ma Môn Quan', tx: sc(bc, westIn.x, westIn.y).x, ty: sc(bc, westIn.x, westIn.y).y }
      ],
      npcs: [],
      props: [
        { kind: 'herb', ...sc(sd, 820, 1020), herbId: 'herb3' },
        { kind: 'herb', ...sc(sd, 1680, 1980), herbId: 'herb3' }
      ],
      spawns: [
        mkSpawn('huyet_sa_doc_hat', 'Huyết Sa Độc Hạt', 'scorpion', 'Yêu Thú', 'swift', 46, 152000, 3680, 5600, 62, 18, 'hue-rotate(-24deg) saturate(1.45)', false, 'demon_huyet_sa_doc_hat'),
        mkSpawn('xich_giap_ma_tac', 'Xích Giáp Ma Tặc', 'bandit', 'Đạo Tặc', 'normal', 47, 168000, 3850, 5950, 66, 16, 'hue-rotate(-28deg) saturate(1.3)', false, 'demon_xich_giap_ma_tac'),
        mkSpawn('huyet_vu_ma_tu', 'Huyết Vũ Ma Tu', 'cultivator', 'Tà Tu', 'ranged', 48, 158000, 4120, 6350, 70, 15, 'hue-rotate(-36deg) saturate(1.5)', false, 'demon_huyet_vu_ma_tu'),
        mkSpawn('huyet_sa_ma_tuong', 'Huyết Sa Ma Tướng', 'demonFolk', 'Yêu Nhân', 'boss', 50, 790000, 6450, 26000, 280, 1, 'hue-rotate(-22deg) saturate(1.5) brightness(1.08)', true, 'demon_huyet_sa_ma_tuong')
      ]
    };
  }

  // 3) U Minh Ma Uyên — Bãi farm U Minh
  if (!zones.u_minh_ma_uyen) {
    zones.u_minh_ma_uyen = {
      id: 'u_minh_ma_uyen',
      name: 'U Minh Ma Uyên',
      chapter: 'Ma Giới · U Minh',
      tier: 'Luyện Hư · Ma Giới',
      weather: 'Tử Vụ · Ma Hỏa',
      baseMap: 'cavern',
      biome: 'cavern',
      filter: 'hue-rotate(12deg) saturate(1.35) brightness(0.78)',
      ground: '#2b1e3d',
      pathColor: '#543c6d',
      accent: '#c89bff',
      mapPos: { x: 81, y: 62 },
      links: ['ma_mon_quan'],
      safe: false,
      isSafeZone: false,
      demon: true,
      frontier: true,
      realm: 11,
      realmTier: 11,
      recommendedCp: 520000,
      w: fv.w,
      h: fv.h,
      spawn: sc(fv, westIn.x, westIn.y),
      studio: { terrainSource: 'fungalVault' },
      portals: [
        { ...sc(fv, west.x, west.y), target: 'ma_mon_quan', label: '← Ma Môn Quan', tx: sc(bc, eastIn.x, eastIn.y).x, ty: sc(bc, eastIn.x, eastIn.y).y }
      ],
      npcs: [],
      props: [
        { kind: 'herb', ...sc(fv, 840, 2060), herbId: 'herb3' },
        { kind: 'herb', ...sc(fv, 1740, 960), herbId: 'herb3' }
      ],
      spawns: [
        mkSpawn('u_minh_co_hon', 'U Minh Cô Hồn', 'wraith', 'Oan Hồn', 'ranged', 52, 198000, 4280, 7200, 78, 18, 'hue-rotate(15deg) saturate(1.4)', false, 'demon_u_minh_co_hon'),
        mkSpawn('huyen_duc_ma_buc', 'Huyền Dực Ma Bức', 'bat', 'Yêu Thú', 'swift', 53, 186000, 4450, 7600, 82, 16, 'hue-rotate(8deg) brightness(1.06)', false, 'demon_huyen_duc_ma_buc'),
        mkSpawn('ma_tinh_dao_khach', 'Ma Tinh Đạo Khách', 'rogue', 'Đạo Tặc', 'heavy', 54, 224000, 4680, 8150, 88, 14, 'hue-rotate(24deg) saturate(1.3)', false, 'demon_ma_tinh_dao_khach'),
        mkSpawn('u_minh_ma_quan', 'U Minh Ma Quân', 'demonFolk', 'Yêu Nhân', 'boss', 56, 1060000, 7350, 34000, 360, 1, 'hue-rotate(22deg) saturate(1.5) brightness(1.1)', true, 'demon_u_minh_ma_quan')
      ]
    };
  }

  // Nối 2 chiều từ U Minh Ma Thành (Bắc Môn) và Trầm Mặc Quật tới Ma Môn Quan
  if (!dc.links.includes('ma_mon_quan')) dc.links.push('ma_mon_quan');
  if (!dc.portals.some((p) => p.target === 'ma_mon_quan')) {
    dc.portals.push({
      x: 900,
      y: 120,
      target: 'ma_mon_quan',
      label: 'Bắc Môn → Ma Môn Quan',
      tx: sc(bc, southIn.x, southIn.y).x,
      ty: sc(bc, southIn.x, southIn.y).y
    });
  }
  if (!ink.links.includes('ma_mon_quan')) ink.links.push('ma_mon_quan');
  if (!ink.portals.some((p) => p.target === 'ma_mon_quan')) {
    ink.portals.push({
      x: Math.round(353 * (ink.w / 2940)),
      y: Math.round(1680 * (ink.h / 3360)),
      target: 'ma_mon_quan',
      label: 'Ma Giới → Ma Môn Quan',
      tx: sc(bc, northIn.x, northIn.y).x,
      ty: sc(bc, northIn.x, northIn.y).y
    });
  }
}
