import {trackSceneImage} from './sceneArtLoading.js';
import { EXTRA_MONSTER_PORTRAITS } from './monsterPortraitManifest.js';

// Bộ vẽ pixel art dự phòng cho 14 chủng loại quái khác nhau (Đạo Tặc, Yêu Tinh,
// Yêu Nhân, Tà Tu, Yêu Thú, Oan Hồn, Khôi Lỗi...) để mỗi bản đồ đều có hình dáng riêng,
// đồng thời sẵn sàng thay bằng ảnh PNG thật tại assets/monsters/<customAssetKey>.png
// hoặc trực tiếp trong Mặc Kiếm Studio → Yêu quái.

const _archCache = new Map();
const _customImgCache = new Map();

// Khi bạn bổ sung ảnh PNG mới vào thư mục assets/monsters/, chỉ cần thêm tên file
// (không kèm .png) vào Set dưới đây để game tự động nạp mà không gây lỗi 404.
export const CUSTOM_MONSTER_FILES = new Set([
  'tea_dao_tac_hai_tra',
  'frost_han_nguyet_vuong',
  'ember_xich_viem_vuong',
  'demon_huyet_sa_ma_tuong',
  'demon_u_minh_ma_quan',
  'tea_tra_diep_doc_thiem',
  'ink_hac_y_sat_thu',
  'marsh_giao_nhan_dam_lay',
  'echo_hoi_thanh_buc_yeu',
  'sakura_lac_anh_hoa_yeu',
  'ink_mac_giap_oan_hon',
  'mine_phong_sa_thiet_hat',
  'tea_thanh_phong_ho',
  'marsh_thien_thoa_trach_quan',
  'echo_am_vang_thach_khoi',
  'ink_tram_mac_huyen_tuong',
  'mine_kim_sa_thach_vuong',
  'gorge_phan_trieu_ha_ba',
  'heart_thuy_phu_tuong_quan',
  'sakura_hoa_lam_tru',
  'valley_doan_bi_co_khoi',
  'sakura_son_tac_dao_lam',
  'echo_dao_mo_tac',
  'frost_tuyet_duc_buc_yeu',
  'dew_thao_moc_tieu_tinh',
  ...EXTRA_MONSTER_PORTRAITS
]);

export const ARCHETYPE_LABELS = {
  bandit: 'Đạo Tặc',
  rogue: 'Đạo Tặc',
  cultivator: 'Tà Tu',
  demonFolk: 'Yêu Nhân',
  snakeFolk: 'Yêu Nhân',
  foxSpirit: 'Yêu Tinh',
  imp: 'Yêu Tinh',
  flowerSpirit: 'Yêu Tinh',
  bat: 'Yêu Thú',
  scorpion: 'Yêu Thú',
  toad: 'Yêu Tinh',
  boar: 'Yêu Thú',
  wraith: 'Oan Hồn',
  golem: 'Khôi Lỗi'
};

export const ARCHETYPE_COLORS = {
  'Đạo Tặc': '#ffaa6b',
  'Tà Tu': '#d79bff',
  'Yêu Nhân': '#ff7c94',
  'Yêu Tinh': '#82f5b8',
  'Yêu Thú': '#ffd670',
  'Oan Hồn': '#9ce8ff',
  'Khôi Lỗi': '#d9c59c'
};

// Shared visual bases for unfinished variants; the existing variant tint remains active.
const ARCHETYPE_ART={bandit:'sakura_son_tac_dao_lam',rogue:'ink_hac_y_sat_thu',cultivator:'echo_dao_mo_tac',demonFolk:'demon_huyet_sa_ma_tuong',snakeFolk:'marsh_giao_nhan_dam_lay',foxSpirit:'tea_thanh_phong_ho',imp:'dew_thao_moc_tieu_tinh',flowerSpirit:'sakura_lac_anh_hoa_yeu',bat:'echo_hoi_thanh_buc_yeu',scorpion:'mine_phong_sa_thiet_hat',toad:'tea_tra_diep_doc_thiem',boar:'sakura_hoa_lam_tru',wraith:'ink_mac_giap_oan_hon',golem:'valley_doan_bi_co_khoi'};
const BAMBOO_PORTRAITS = new Map([
  ['jadeMantis','bamboo_jade_mantis'],
  ['reedSerpent','bamboo_reed_serpent'],
  ['lanternSpirit','bamboo_lantern_spirit'],
  ['bambooOwl','bamboo_owl']
]);

export function exactMonsterArtKey(meta) {
  const key = meta?.customAssetKey || BAMBOO_PORTRAITS.get(meta?.kind);
  return CUSTOM_MONSTER_FILES.has(key) ? key : null;
}

export function monsterArtKey(meta){
 const exact = exactMonsterArtKey(meta);
 if(exact)return exact;
 if(!meta?.customAssetKey)return null;
 return ARCHETYPE_ART[meta.visualKind]||null;
}
export function tryGetCustomMonsterImage(key) {
  if (!key || !CUSTOM_MONSTER_FILES.has(key) || typeof Image === 'undefined') return null;
  let img = _customImgCache.get(key);
  if (!img) {
    img = new Image();
    img.src = `${typeof location!=="undefined"&&location.pathname?.includes("/studio/")?"../":""}assets/monsters/${key}.png`;
    _customImgCache.set(key, img);
  }
  trackSceneImage(img);
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function px(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

function drawCrown(g, x, y) {
  px(g, x - 6, y, 12, 3, '#c8922d');
  px(g, x - 6, y - 3, 2, 3, '#ffe078');
  px(g, x - 1, y - 5, 2, 5, '#ffe078');
  px(g, x + 4, y - 3, 2, 3, '#ffe078');
  px(g, x - 1, y, 2, 2, '#ff5959');
}

function drawOutlineGlow(g, color, boss) {
  if (!boss) return;
  g.save();
  g.globalAlpha = 0.24;
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(24, 27, 18, 18, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function getArchetypeSprite(visualKind, { boss = false } = {}) {
  if (!visualKind || !ARCHETYPE_LABELS[visualKind]) return null;
  const key = `${visualKind}:${boss ? 1 : 0}`;
  if (_archCache.has(key)) return _archCache.get(key);

  const c = makeCanvas(48, 48);
  const g = c.getContext('2d');
  if (!g) return null;
  g.imageSmoothingEnabled = false;

  if (visualKind === 'bandit') {
    // Đạo Tặc / Sơn Tặc: nón lá rơm rộng, khăn bịt mặt đỏ, áo vải nâu đen, cầm đao cong
    drawOutlineGlow(g, '#ff8b4a', boss);
    // Chân & giày
    px(g, 17, 36, 5, 8, '#262024');
    px(g, 25, 36, 5, 8, '#262024');
    px(g, 16, 42, 6, 3, '#171216');
    px(g, 25, 42, 6, 3, '#171216');
    // Thân áo ngắn + đai đỏ
    px(g, 15, 22, 18, 15, '#3b2b27');
    px(g, 17, 23, 14, 12, '#5a3d31');
    px(g, 15, 31, 18, 3, '#a82c2c');
    px(g, 22, 31, 4, 3, '#e2b857');
    // Tay cầm đao cong
    px(g, 33, 24, 5, 7, '#5a3d31');
    px(g, 36, 28, 3, 3, '#d7a582');
    px(g, 37, 15, 3, 14, '#c8d6e2');
    px(g, 38, 11, 4, 6, '#ebf4fa');
    px(g, 35, 27, 6, 2, '#b88635');
    // Đầu + khăn bịt mặt
    px(g, 18, 13, 12, 9, '#d8a682');
    px(g, 18, 17, 12, 5, '#9d2b2b');
    px(g, 20, 14, 2, 2, '#141114');
    px(g, 26, 14, 2, 2, '#141114');
    // Nón lá rộng
    px(g, 8, 11, 32, 3, '#8f6b36');
    px(g, 12, 8, 24, 3, '#c89b54');
    px(g, 16, 5, 16, 3, '#dfbb78');
    px(g, 20, 3, 8, 2, '#f2d699');
    if (boss) drawCrown(g, 24, 2);
  } else if (visualKind === 'rogue') {
    // Hắc Y Sát Thủ / Đạo Mộ Tặc: mũ trùm kín, khăn quàng bay, song đoản đao
    drawOutlineGlow(g, '#b870ff', boss);
    // Tà khăn bay phía sau
    px(g, 8, 20, 8, 4, '#7c2838');
    px(g, 5, 22, 6, 3, '#9e3548');
    // Chân
    px(g, 18, 36, 4, 8, '#1b1d28');
    px(g, 26, 36, 4, 8, '#1b1d28');
    // Áo hắc y
    px(g, 15, 21, 18, 16, '#1c202c');
    px(g, 17, 23, 14, 12, '#2d3345');
    px(g, 16, 30, 16, 3, '#7c2838');
    // Mũ trùm & mặt nạ phát sáng
    px(g, 15, 8, 18, 13, '#1a1e29');
    px(g, 17, 6, 14, 4, '#292f40');
    px(g, 18, 13, 12, 6, '#0d1016');
    px(g, 20, 15, 3, 2, '#ff6868');
    px(g, 25, 15, 3, 2, '#ff6868');
    // Song đoản đao xanh tím
    px(g, 10, 25, 5, 2, '#d8b468');
    px(g, 8, 19, 3, 9, '#93e6ff');
    px(g, 33, 25, 5, 2, '#d8b468');
    px(g, 37, 19, 3, 9, '#93e6ff');
    if (boss) drawCrown(g, 24, 3);
  } else if (visualKind === 'cultivator') {
    // Tà Tu / Ma Tu / Hỏa Tu / Băng Tu: trường bào rộng, phù chú & linh cầu trôi
    drawOutlineGlow(g, '#b868ff', boss);
    // Hào quang sau lưng
    px(g, 12, 12, 24, 2, '#8a48d4');
    px(g, 10, 14, 2, 14, '#8a48d4');
    px(g, 36, 14, 2, 14, '#8a48d4');
    // Trường bào
    px(g, 14, 21, 20, 23, '#2b1c40');
    px(g, 16, 22, 16, 20, '#452b69');
    px(g, 21, 22, 6, 20, '#d8b45c');
    px(g, 22, 22, 4, 20, '#2a183f');
    px(g, 15, 30, 18, 3, '#c9414a');
    // Tay áo rộng
    px(g, 8, 22, 8, 10, '#382257');
    px(g, 32, 22, 8, 10, '#382257');
    // Đầu & búi tóc trâm vàng
    px(g, 18, 11, 12, 10, '#e3d5d0');
    px(g, 17, 7, 14, 5, '#191423');
    px(g, 20, 4, 8, 4, '#191423');
    px(g, 16, 6, 16, 1, '#e8c458');
    px(g, 20, 15, 2, 2, '#d168ff');
    px(g, 26, 15, 2, 2, '#d168ff');
    // Phù chú & linh cầu trôi
    px(g, 39, 13, 5, 8, '#ffe285');
    px(g, 41, 15, 1, 4, '#b82e2e');
    px(g, 4, 15, 5, 5, '#72f0ff');
    px(g, 5, 16, 3, 3, '#ffffff');
    if (boss) drawCrown(g, 24, 1);
  } else if (visualKind === 'demonFolk') {
    // Yêu Nhân / Hổ Nhân / Long Nhân: thân cao lớn có sừng, giáp vai, đại kích
    drawOutlineGlow(g, '#ff5a6c', boss);
    // Chân giáp
    px(g, 16, 35, 6, 9, '#2b1e24');
    px(g, 26, 35, 6, 9, '#2b1e24');
    px(g, 15, 42, 7, 3, '#5c3c44');
    px(g, 26, 42, 7, 3, '#5c3c44');
    // Giáp ngực & vai rộng
    px(g, 12, 19, 24, 17, '#3f222a');
    px(g, 15, 21, 18, 13, '#6e313e');
    px(g, 9, 18, 7, 7, '#a87d44');
    px(g, 32, 18, 7, 7, '#a87d44');
    px(g, 20, 23, 8, 6, '#e2b85a');
    px(g, 22, 24, 4, 4, '#ff4d6d');
    // Đầu có sừng lớn
    px(g, 17, 9, 14, 10, '#803745');
    px(g, 12, 4, 5, 7, '#e2d1b3');
    px(g, 31, 4, 5, 7, '#e2d1b3');
    px(g, 10, 2, 3, 4, '#ffffff');
    px(g, 35, 2, 3, 4, '#ffffff');
    px(g, 19, 13, 3, 2, '#ffe066');
    px(g, 26, 13, 3, 2, '#ffe066');
    // Đại kích bên phải
    px(g, 40, 6, 2, 38, '#5a3b2c');
    px(g, 36, 7, 10, 5, '#cedbe8');
    px(g, 42, 5, 4, 9, '#eef7ff');
    if (boss) drawCrown(g, 24, 3);
  } else if (visualKind === 'snakeFolk') {
    // Xà Nhân / Thủy Nhân / Ngư Nhân: đuôi rắn/thủy tộc cuộn, đinh ba
    drawOutlineGlow(g, '#4cf0d6', boss);
    // Đuôi rắn cuộn
    px(g, 10, 38, 28, 6, '#1f6e68');
    px(g, 12, 33, 22, 6, '#2e9b8e');
    px(g, 16, 28, 16, 6, '#3bbfae');
    px(g, 13, 40, 4, 2, '#9bf7e4');
    px(g, 23, 35, 5, 2, '#9bf7e4');
    // Thân trên nhân hình
    px(g, 16, 18, 16, 11, '#267874');
    px(g, 19, 19, 10, 8, '#7be6d4');
    // Vây tai & đầu
    px(g, 18, 8, 12, 10, '#36aba0');
    px(g, 13, 9, 5, 6, '#7df2df');
    px(g, 30, 9, 5, 6, '#7df2df');
    px(g, 20, 12, 2, 2, '#fff078');
    px(g, 26, 12, 2, 2, '#fff078');
    px(g, 21, 5, 6, 3, '#e2be58');
    // Đinh ba thủy tộc
    px(g, 40, 9, 2, 34, '#3a5568');
    px(g, 36, 5, 10, 2, '#9cecff');
    px(g, 36, 2, 2, 5, '#d6f8ff');
    px(g, 40, 1, 2, 6, '#ffffff');
    px(g, 44, 2, 2, 5, '#d6f8ff');
    if (boss) drawCrown(g, 24, 1);
  } else if (visualKind === 'foxSpirit') {
    // Hồ Yêu / Hồ Ly Tinh: 3 đuôi xòe quạt linh quang, tai hồ lớn, ấn trán
    drawOutlineGlow(g, '#ff8bd8', boss);
    // 3 đuôi xòe
    px(g, 6, 20, 9, 14, '#e8e8f5');
    px(g, 5, 16, 6, 6, '#ff9bd2');
    px(g, 33, 20, 9, 14, '#e8e8f5');
    px(g, 37, 16, 6, 6, '#ff9bd2');
    px(g, 18, 28, 12, 13, '#d7dbe8');
    // Thân thanh thoát
    px(g, 16, 22, 16, 14, '#f5f2fa');
    px(g, 18, 23, 12, 10, '#ffffff');
    px(g, 17, 35, 4, 8, '#c5a0b8');
    px(g, 27, 35, 4, 8, '#c5a0b8');
    // Đầu + tai lớn
    px(g, 16, 11, 16, 11, '#ffffff');
    px(g, 14, 4, 6, 8, '#f0e2ee');
    px(g, 16, 6, 3, 5, '#ff88bd');
    px(g, 28, 4, 6, 8, '#f0e2ee');
    px(g, 29, 6, 3, 5, '#ff88bd');
    px(g, 23, 12, 2, 3, '#ff4575');
    px(g, 19, 15, 2, 2, '#9b36d4');
    px(g, 27, 15, 2, 2, '#9b36d4');
    px(g, 23, 18, 2, 2, '#2d1c2e');
    if (boss) drawCrown(g, 24, 3);
  } else if (visualKind === 'imp') {
    // Yêu Tinh / Tiểu Quỷ / Mộc Tinh: nhỏ tinh nghịch, tai dài, chùy gai / đèn ma
    drawOutlineGlow(g, '#7dff9e', boss);
    // Chân nhỏ
    px(g, 18, 36, 4, 7, '#31593c');
    px(g, 26, 36, 4, 7, '#31593c');
    // Thân
    px(g, 16, 24, 16, 13, '#3c7a49');
    px(g, 18, 25, 12, 10, '#62b36d');
    px(g, 16, 31, 16, 3, '#543c28');
    // Đầu to + tai dài + chồi lá
    px(g, 14, 11, 20, 13, '#4c9658');
    px(g, 8, 13, 6, 4, '#62b36d');
    px(g, 34, 13, 6, 4, '#62b36d');
    px(g, 22, 6, 4, 6, '#7be888');
    px(g, 26, 5, 5, 3, '#b8ff9c');
    px(g, 17, 16, 4, 3, '#fff070');
    px(g, 27, 16, 4, 3, '#fff070');
    px(g, 19, 17, 2, 2, '#171717');
    px(g, 28, 17, 2, 2, '#171717');
    px(g, 21, 21, 6, 1, '#1a2e1f');
    // Chùy gỗ gai
    px(g, 36, 15, 3, 18, '#6b4426');
    px(g, 33, 11, 9, 8, '#8c5a32');
    px(g, 32, 13, 2, 2, '#e2e8ed');
    px(g, 41, 15, 2, 2, '#e2e8ed');
    if (boss) drawCrown(g, 24, 2);
  } else if (visualKind === 'flowerSpirit') {
    // Hoa Yêu / Điệp Tinh / Thảo Linh: cánh hoa/bướm rực rỡ lơ lửng
    drawOutlineGlow(g, '#ff9bd5', boss);
    // Đôi cánh bướm / hoa
    px(g, 5, 11, 14, 14, '#e067a8');
    px(g, 8, 14, 8, 8, '#ffc4e6');
    px(g, 29, 11, 14, 14, '#e067a8');
    px(g, 32, 14, 8, 8, '#ffc4e6');
    px(g, 8, 25, 11, 10, '#c24e92');
    px(g, 29, 25, 11, 10, '#c24e92');
    // Thân hoa lơ lửng
    px(g, 19, 20, 10, 16, '#4fa36b');
    px(g, 17, 23, 14, 8, '#ff9bd2');
    px(g, 19, 10, 10, 10, '#ffe8f5');
    px(g, 21, 14, 2, 2, '#b82e78');
    px(g, 25, 14, 2, 2, '#b82e78');
    px(g, 18, 6, 12, 4, '#ffd26b');
    px(g, 22, 4, 4, 3, '#fff6c2');
    // Hạt phấn lấp lánh
    px(g, 11, 8, 2, 2, '#fff5a3');
    px(g, 36, 9, 2, 2, '#fff5a3');
    px(g, 13, 38, 2, 2, '#ffb8ec');
    px(g, 34, 37, 2, 2, '#ffb8ec');
    if (boss) drawCrown(g, 24, 1);
  } else if (visualKind === 'bat') {
    // Bức Yêu / Huyết Nha: đôi cánh rộng dang ra, mắt đỏ
    drawOutlineGlow(g, '#a870ff', boss);
    // Cánh dơi trái & phải
    px(g, 3, 14, 14, 6, '#3c2552');
    px(g, 6, 20, 12, 8, '#543573');
    px(g, 2, 18, 5, 12, '#2d1a40');
    px(g, 31, 14, 14, 6, '#3c2552');
    px(g, 30, 20, 12, 8, '#543573');
    px(g, 41, 18, 5, 12, '#2d1a40');
    // Thân tròn & tai nhọn
    px(g, 17, 16, 14, 16, '#2a1c38');
    px(g, 19, 19, 10, 10, '#493061');
    px(g, 17, 8, 4, 9, '#3c2552');
    px(g, 27, 8, 4, 9, '#3c2552');
    px(g, 20, 20, 3, 2, '#ff4d6d');
    px(g, 26, 20, 3, 2, '#ff4d6d');
    px(g, 22, 25, 1, 3, '#ffffff');
    px(g, 26, 25, 1, 3, '#ffffff');
    if (boss) drawCrown(g, 24, 6);
  } else if (visualKind === 'scorpion') {
    // Thiết Hạt / Kim Hạt: càng kẹp lớn + đuôi cong chích độc
    drawOutlineGlow(g, '#ffbe4d', boss);
    // Đuôi cong cao
    px(g, 30, 22, 8, 6, '#8a5926');
    px(g, 34, 12, 6, 12, '#a86e32');
    px(g, 28, 7, 10, 6, '#d99846');
    px(g, 24, 9, 5, 4, '#6bff9c'); // nọc độc xanh
    // Thân giáp đốt & chân
    px(g, 14, 24, 20, 11, '#5e3c1e');
    px(g, 16, 25, 16, 8, '#a67134');
    px(g, 19, 25, 2, 8, '#5e3c1e');
    px(g, 24, 25, 2, 8, '#5e3c1e');
    for (let i = 0; i < 3; i++) {
      px(g, 14 + i * 6, 35, 3, 6, '#3b2412');
    }
    // Hai càng lớn phía trước
    px(g, 6, 19, 9, 5, '#c4863b');
    px(g, 4, 15, 5, 6, '#e8ae54');
    px(g, 4, 23, 5, 4, '#e8ae54');
    px(g, 16, 27, 2, 2, '#ff4d4d');
    if (boss) drawCrown(g, 22, 16);
  } else if (visualKind === 'toad') {
    // Độc Thiềm / Nham Thiềm: thân mập, bọng độc phát sáng
    drawOutlineGlow(g, '#6eff9e', boss);
    px(g, 8, 29, 8, 11, '#265c3e');
    px(g, 32, 29, 8, 11, '#265c3e');
    px(g, 11, 20, 26, 18, '#2d704a');
    px(g, 14, 23, 20, 12, '#4ba86b');
    px(g, 16, 31, 16, 6, '#c5e8a2');
    // Bọng độc trên lưng
    px(g, 15, 17, 5, 5, '#8a4be8');
    px(g, 28, 17, 5, 5, '#8a4be8');
    px(g, 21, 14, 6, 6, '#ffd24d'); // đồng tiền / bảo châu
    // Mắt lồi vàng
    px(g, 14, 12, 6, 6, '#1f4a32');
    px(g, 28, 12, 6, 6, '#1f4a32');
    px(g, 15, 13, 4, 3, '#ffe26a');
    px(g, 29, 13, 4, 3, '#ffe26a');
    px(g, 16, 14, 2, 2, '#171717');
    px(g, 30, 14, 2, 2, '#171717');
    if (boss) drawCrown(g, 24, 7);
  } else if (visualKind === 'wraith') {
    // Oan Hồn / Hồn Ma / Kiếm Hồn: lơ lửng, tà áo rách, mắt hồn quang
    drawOutlineGlow(g, '#70e8ff', boss);
    // Đuôi linh hồn lơ lửng
    px(g, 16, 33, 4, 10, '#2c546e');
    px(g, 22, 33, 5, 12, '#3d7999');
    px(g, 29, 33, 4, 8, '#2c546e');
    // Áo ma rách
    px(g, 14, 16, 20, 19, '#1f364a');
    px(g, 17, 18, 14, 15, '#4686a6');
    px(g, 9, 20, 6, 9, '#31627d');
    px(g, 33, 20, 6, 9, '#31627d');
    // Đầu hồn
    px(g, 17, 7, 14, 11, '#cdefff');
    px(g, 19, 11, 3, 3, '#0b1929');
    px(g, 26, 11, 3, 3, '#0b1929');
    px(g, 20, 12, 1, 2, '#78fff2');
    px(g, 27, 12, 1, 2, '#78fff2');
    // Kiếm hồn trôi bên cạnh
    px(g, 40, 8, 2, 22, '#9cf7ff');
    px(g, 37, 25, 8, 2, '#e2be58');
    if (boss) drawCrown(g, 24, 2);
  } else if (visualKind === 'golem') {
    // Thạch Khôi / Mộc Khôi / Cơ Quan Vệ: vuông vức, lõi phù văn giữa ngực
    drawOutlineGlow(g, '#ffd270', boss);
    // Chân trụ
    px(g, 14, 34, 8, 10, '#4f4a40');
    px(g, 26, 34, 8, 10, '#4f4a40');
    // Thân khối đá + lõi sáng
    px(g, 12, 15, 24, 20, '#595348');
    px(g, 15, 17, 18, 16, '#877f6f');
    px(g, 20, 21, 8, 8, '#1f2d36');
    px(g, 21, 22, 6, 6, '#5cf2ff');
    px(g, 23, 24, 2, 2, '#ffffff');
    // Tay đá to
    px(g, 4, 17, 8, 18, '#6e685c');
    px(g, 36, 17, 8, 18, '#6e685c');
    px(g, 4, 16, 8, 3, '#a89f8c');
    px(g, 36, 16, 8, 3, '#a89f8c');
    // Đầu vuông & mắt phát sáng
    px(g, 17, 6, 14, 9, '#736c5e');
    px(g, 19, 9, 4, 2, '#ffe066');
    px(g, 25, 9, 4, 2, '#ffe066');
    if (boss) drawCrown(g, 24, 1);
  } else if (visualKind === 'boar') {
    // Yêu Trư / Thiết Báo / Hổ Yêu: thân dày, nanh cong lớn, bờm gai lưng
    drawOutlineGlow(g, '#ff9854', boss);
    // Bờm gai lưng
    px(g, 14, 14, 4, 5, '#422c24');
    px(g, 20, 12, 4, 6, '#422c24');
    px(g, 26, 14, 4, 5, '#422c24');
    // Chân trụ
    px(g, 11, 33, 5, 9, '#3d2820');
    px(g, 18, 34, 4, 8, '#3d2820');
    px(g, 27, 34, 4, 8, '#3d2820');
    px(g, 32, 33, 5, 9, '#3d2820');
    // Thân dày
    px(g, 9, 18, 28, 16, '#59392c');
    px(g, 12, 20, 22, 11, '#825440');
    px(g, 12, 28, 20, 4, '#a8765b');
    // Đầu & nanh cong dài
    px(g, 29, 17, 13, 12, '#694333');
    px(g, 36, 23, 7, 5, '#d9a082');
    px(g, 38, 19, 3, 6, '#fff8e0');
    px(g, 41, 16, 3, 5, '#ffffff');
    px(g, 34, 19, 2, 2, '#ff4d4d');
    if (boss) drawCrown(g, 34, 12);
  }

  _archCache.set(key, c);
  return c;
}
