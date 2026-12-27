// Bảng yêu quái đa dạng cho toàn bộ 32 bản đồ farm (dễ chỉnh sửa tên, chủng loại, hệ số & màu sắc
// tại đây hoặc trực tiếp trong Mặc Kiếm Studio → Yêu quái).
// Khi muốn thay ảnh PNG riêng cho từng quái, chỉ cần đặt file tại: assets/monsters/<customAssetKey>.png
// và thêm <customAssetKey> vào CUSTOM_MONSTER_FILES trong src/archetypeSprites.js.
import { ARCHETYPE_LABELS } from './archetypeSprites.js';

// Gán hình dáng riêng cho các quái gốc Phàm Giới bị lặp lại (không đổi `kind` để giữ nguyên 100% nhiệm vụ!).
// Key = `${zoneId}:${spawnName}` -> [visualKind, archetypeLabel, customAssetKey, optionalRename]
export const BASE_MONSTER_ARCHETYPES = {
  // Vụ Trà Bình
  'tea:Thanh Phong Lang': ['foxSpirit', 'Yêu Tinh', 'tea_thanh_phong_ho', 'Thanh Phong Hồ'],
  // Thoa Y Trạch
  'marsh:Thiên Thoa Trạch Quân': ['snakeFolk', 'Yêu Nhân', 'marsh_thien_thoa_trach_quan'],
  // Lạc Anh Giản
  'sakura:Hoa Lâm Hùng': ['boar', 'Yêu Thú', 'sakura_hoa_lam_tru', 'Hoa Lâm Yêu Trư'],
  // Hồi Thanh Động
  'echo:Âm Vang Thạch Hùng': ['golem', 'Khôi Lỗi', 'echo_am_vang_thach_khoi'],
  // Trầm Mặc Quật
  'ink:Mặc Giáp Khô Lâu': ['wraith', 'Oan Hồn', 'ink_mac_giap_oan_hon'],
  'ink:Trầm Mặc Huyền Tướng': ['golem', 'Khôi Lỗi', 'ink_tram_mac_huyen_tuong'],
  // Phong Sa Khoáng Tỉnh
  'mine:Khoáng Tỉnh Vệ Binh': ['golem', 'Khôi Lỗi', 'mine_khoang_tinh_ve_binh'],
  'mine:Kim Sa Thạch Vương': ['demonFolk', 'Yêu Nhân', 'mine_kim_sa_thach_vuong'],
  // Nghịch Lưu Hạp
  'gorge:Nghịch Thủy Yêu Lang': ['snakeFolk', 'Yêu Nhân', 'gorge_nghich_thuy_xa_nhan', 'Nghịch Thủy Xà Nhân'],
  'gorge:Phản Triều Hà Bá': ['snakeFolk', 'Yêu Nhân', 'gorge_phan_trieu_ha_ba'],
  // Ngẫu Tâm Quật
  'heart:Thủy Phủ Tướng Quân': ['demonFolk', 'Yêu Nhân', 'heart_thuy_phu_tuong_quan'],
  // Hồng Liên Độ
  'lotus:Hồng Liên Khô Lâu': ['wraith', 'Oan Hồn', 'lotus_hong_lien_oan_hon'],
  // Hàn Nguyệt Cốc
  'frost:Hàn Băng Linh Lang': ['foxSpirit', 'Yêu Tinh', 'frost_han_bang_ho', 'Hàn Băng Linh Hồ'],
  'frost:Hàn Nguyệt Lang Vương': ['demonFolk', 'Yêu Nhân', 'frost_han_nguyet_vuong'],
  // Xích Viêm Sơn
  'ember:Viêm Nham Yêu Thú': ['boar', 'Yêu Thú', 'ember_viem_nham_tru'],
  'ember:Xích Viêm Nham Vương': ['demonFolk', 'Yêu Nhân', 'ember_xich_viem_vuong']
};

// Mỗi phần tử: [tên tiếng Việt, visualKind (14 hình gốc riêng), role (normal|swift|ranged|heavy), variant (CSS filter), count, hpMult, atkMult, xpMult, customAssetKey]
export const EXTRA_ZONE_MONSTERS = {
  // === PHÀM GIỚI (14 map) ===
  tea: [
    ['Đạo Tặc Hái Trà', 'bandit', 'swift', 'hue-rotate(25deg) brightness(1.06)', 14, 0.92, 0.96, 1.05, 'tea_dao_tac_hai_tra'],
    ['Trà Diệp Độc Thiềm', 'toad', 'ranged', 'hue-rotate(42deg) brightness(1.08)', 12, 0.88, 1.04, 1.08, 'tea_tra_diep_doc_thiem'],
    ['Trà Sơn Cổ Trư', 'boar', 'heavy', 'hue-rotate(38deg) saturate(0.95)', 8, 1.38, 1.12, 1.32, 'tea_tra_son_co_tru']
  ],
  pine: [
    // Thính Tùng Nguyên giữ Sương Lang & Bạch Lang Vương cho nhiệm vụ q1/q3, thêm Đạo Tặc & Mộc Khôi!
    ['Sơn Tặc Tùng Lâm', 'bandit', 'swift', 'hue-rotate(15deg) brightness(0.96)', 14, 0.95, 1.04, 1.08, 'pine_son_tac_tung_lam'],
    ['Lão Tùng Mộc Khôi', 'golem', 'heavy', 'hue-rotate(70deg) saturate(0.85)', 10, 1.28, 1.06, 1.22, 'pine_lao_tung_moc_khoi']
  ],
  marsh: [
    ['Thủy Phỉ Thoa Y', 'rogue', 'swift', 'hue-rotate(110deg) saturate(1.05)', 14, 0.9, 1.05, 1.06, 'marsh_thuy_phi_thoa_y'],
    ['Bích Đàm Độc Thiềm', 'toad', 'normal', 'hue-rotate(95deg) brightness(0.94)', 12, 1.08, 0.96, 1.1, 'marsh_bich_dam_doc_thiem'],
    ['Giao Nhân Đầm Lầy', 'snakeFolk', 'heavy', 'hue-rotate(130deg) brightness(0.9)', 9, 1.34, 1.1, 1.28, 'marsh_giao_nhan_dam_lay']
  ],
  sakura: [
    ['Lạc Anh Hoa Yêu', 'flowerSpirit', 'ranged', 'hue-rotate(310deg) brightness(1.12)', 14, 0.86, 1.08, 1.08, 'sakura_lac_anh_hoa_yeu'],
    ['Sơn Tặc Đào Lâm', 'bandit', 'swift', 'hue-rotate(325deg) saturate(1.15)', 13, 0.96, 1.04, 1.12, 'sakura_son_tac_dao_lam'],
    ['Phấn Hoa Oan Hồn', 'wraith', 'heavy', 'hue-rotate(300deg) brightness(1.06)', 9, 1.35, 1.1, 1.3, 'sakura_phan_hoa_oan_hon']
  ],
  echo: [
    ['Hồi Thanh Bức Yêu', 'bat', 'swift', 'hue-rotate(185deg) brightness(0.96)', 14, 0.9, 1.08, 1.1, 'echo_hoi_thanh_buc_yeu'],
    ['Đạo Mộ Tặc', 'rogue', 'normal', 'hue-rotate(210deg) saturate(0.8)', 12, 1.08, 1.02, 1.14, 'echo_dao_mo_tac'],
    ['Vang Hồn Cốt Tướng', 'wraith', 'heavy', 'hue-rotate(235deg) brightness(1.06)', 9, 1.36, 1.12, 1.32, 'echo_vang_hon_cot_tuong']
  ],
  valley: [
    ['Đoạn Bi Cổ Khôi', 'golem', 'heavy', 'hue-rotate(165deg) brightness(0.9)', 11, 1.32, 1.08, 1.26, 'valley_doan_bi_co_khoi'],
    ['Tàn Bia Sơn Tặc', 'bandit', 'swift', 'hue-rotate(140deg) saturate(0.9)', 14, 0.96, 1.05, 1.1, 'valley_tan_bia_son_tac']
  ],
  ink: [
    ['Hắc Y Sát Thủ', 'rogue', 'swift', 'grayscale(0.5) brightness(0.82)', 14, 0.95, 1.08, 1.12, 'ink_hac_y_sat_thu'],
    ['Mặc Khách Tà Tu', 'cultivator', 'ranged', 'hue-rotate(250deg) brightness(0.9)', 12, 0.92, 1.12, 1.14, 'ink_mac_khach_ta_tu'],
    ['Thư Khư Mộc Tinh', 'imp', 'heavy', 'grayscale(0.4) hue-rotate(235deg)', 10, 1.35, 1.1, 1.3, 'ink_thu_khu_moc_tinh']
  ],
  mine: [
    ['Phong Sa Thiết Hạt', 'scorpion', 'ranged', 'hue-rotate(25deg) saturate(1.2)', 14, 0.92, 1.1, 1.12, 'mine_phong_sa_thiet_hat'],
    ['Thổ Linh Nham Nhân', 'demonFolk', 'heavy', 'hue-rotate(32deg) brightness(1.08)', 10, 1.42, 1.12, 1.35, 'mine_tho_linh_nham_nhan'],
    ['Khoáng Tặc Hầm Mỏ', 'bandit', 'swift', 'hue-rotate(18deg) brightness(1.05)', 13, 0.96, 1.06, 1.1, 'mine_khoang_tac_ham_mo']
  ],
  gorge: [
    ['Thủy Phỉ Nghịch Lưu', 'bandit', 'swift', 'hue-rotate(175deg) saturate(1.15)', 13, 1.04, 1.06, 1.14, 'gorge_thuy_phi_nghich_luu'],
    ['Ngư Nhân Hạp Cốc', 'snakeFolk', 'ranged', 'hue-rotate(190deg) brightness(0.98)', 14, 0.94, 1.1, 1.12, 'gorge_ngu_nhan_hap_coc'],
    ['Hàn Giang Oan Hồn', 'wraith', 'heavy', 'hue-rotate(165deg) brightness(1.08)', 10, 1.38, 1.12, 1.32, 'gorge_han_giang_oan_hon']
  ],
  heart: [
    ['Cổ Huyệt Thạch Khôi', 'golem', 'heavy', 'hue-rotate(185deg) saturate(1.08)', 10, 1.38, 1.14, 1.34, 'heart_co_huyet_thach_khoi'],
    ['Huyễn Thủy Hồ Yêu', 'foxSpirit', 'swift', 'hue-rotate(170deg) brightness(1.1)', 14, 0.95, 1.08, 1.12, 'heart_huyen_thuy_ho_yeu'],
    ['Tà Tu Ngẫu Tâm', 'cultivator', 'normal', 'hue-rotate(205deg) brightness(0.9)', 12, 1.12, 1.04, 1.18, 'heart_ta_tu_ngau_tam']
  ],
  lotus: [
    ['Hồng Liên Hỏa Điệp', 'flowerSpirit', 'ranged', 'hue-rotate(335deg) saturate(1.3)', 14, 0.9, 1.14, 1.15, 'lotus_hong_lien_hoa_diep'],
    ['Xích Đàm Xà Nhân', 'snakeFolk', 'swift', 'hue-rotate(340deg) brightness(1.08)', 13, 0.98, 1.08, 1.14, 'lotus_xich_dam_xa_nhan'],
    ['Hỏa Tu Liên Đài', 'cultivator', 'heavy', 'hue-rotate(320deg) saturate(1.18)', 9, 1.44, 1.15, 1.36, 'lotus_hoa_tu_lien_dai']
  ],
  dragon: [
    ['Long Nhân Tuần Lĩnh', 'demonFolk', 'swift', 'hue-rotate(35deg) saturate(1.25)', 14, 0.98, 1.1, 1.16, 'dragon_long_nhan_tuan_linh'],
    ['Thiết Giáp Yêu Trư', 'boar', 'heavy', 'hue-rotate(42deg) brightness(1.08)', 10, 1.45, 1.16, 1.38, 'dragon_thiet_giap_yeu_tru'],
    ['Lân Giáp Kim Hạt', 'scorpion', 'ranged', 'hue-rotate(50deg) saturate(1.2)', 12, 0.94, 1.12, 1.16, 'dragon_lan_giap_kim_hat']
  ],
  frost: [
    ['Băng Tu Hàn Nguyệt', 'cultivator', 'swift', 'hue-rotate(195deg) brightness(1.18)', 14, 0.95, 1.08, 1.12, 'frost_bang_tu_han_nguyet'],
    ['Tuyết Dực Bức Yêu', 'bat', 'ranged', 'hue-rotate(185deg) brightness(1.22)', 12, 0.9, 1.12, 1.14, 'frost_tuyet_duc_buc_yeu'],
    ['Sương Băng Mộc Tinh', 'imp', 'heavy', 'hue-rotate(175deg) saturate(0.8) brightness(1.16)', 9, 1.42, 1.12, 1.34, 'frost_suong_bang_moc_tinh']
  ],
  ember: [
    ['Dung Nham Hỏa Nhân', 'demonFolk', 'heavy', 'hue-rotate(350deg) saturate(1.4)', 10, 1.4, 1.14, 1.35, 'ember_dung_nham_hoa_nhan'],
    ['Xích Viêm Ma Tu', 'cultivator', 'swift', 'hue-rotate(355deg) saturate(1.45) brightness(1.06)', 14, 0.96, 1.1, 1.14, 'ember_xich_viem_ma_tu'],
    ['Hỏa Liệt Độc Hạt', 'scorpion', 'ranged', 'hue-rotate(10deg) saturate(1.45)', 12, 0.92, 1.14, 1.16, 'ember_hoa_liet_doc_hat']
  ],

  // === NGOẠI VỰC (8 map) ===
  dewGrove: [
    ['Thảo Mộc Tiểu Tinh', 'imp', 'swift', 'hue-rotate(88deg) saturate(1.15)', 14, 0.94, 1.04, 1.08, 'dew_thao_moc_tieu_tinh'],
    ['Bích Thảo Hoa Điệp', 'flowerSpirit', 'ranged', 'hue-rotate(78deg) brightness(1.12)', 12, 0.88, 1.08, 1.1, 'dew_bich_thao_hoa_diep']
  ],
  bambooHollow: [
    ['Hắc Y Trúc Khách', 'rogue', 'heavy', 'hue-rotate(100deg) brightness(0.92)', 11, 1.32, 1.1, 1.26, 'bamboo_hac_y_truc_khach'],
    ['Thanh Phong Trúc Tinh', 'imp', 'swift', 'hue-rotate(112deg) saturate(1.2)', 14, 0.96, 1.08, 1.12, 'bamboo_thanh_phong_truc_tinh']
  ],
  saltDunes: [
    ['Hoàng Sa Kim Hạt', 'scorpion', 'ranged', 'hue-rotate(30deg) saturate(1.3)', 14, 0.92, 1.12, 1.14, 'salt_hoang_sa_kim_hat'],
    ['Sa Mạc Đạo Tặc', 'bandit', 'heavy', 'hue-rotate(24deg) brightness(1.08)', 10, 1.4, 1.14, 1.32, 'salt_sa_mac_dao_tac']
  ],
  moonLake: [
    ['Nguyệt Kính Hồ Yêu', 'foxSpirit', 'swift', 'hue-rotate(205deg) brightness(1.18)', 14, 0.96, 1.08, 1.14, 'moon_nguyet_kinh_ho_yeu'],
    ['Hồ Quang Thủy Nhân', 'snakeFolk', 'heavy', 'hue-rotate(190deg) brightness(1.12)', 10, 1.36, 1.1, 1.28, 'moon_ho_quang_thuy_nhan']
  ],
  fungalVault: [
    ['Tử Tinh Nấm Tinh', 'toad', 'normal', 'hue-rotate(265deg) saturate(1.3)', 13, 1.12, 1.06, 1.18, 'fungal_tu_tinh_nam_tinh'],
    ['U Động Bức Yêu', 'bat', 'ranged', 'hue-rotate(280deg) brightness(1.08)', 13, 0.92, 1.14, 1.16, 'fungal_u_dong_buc_yeu']
  ],
  bronzeCourt: [
    ['Thanh Đồng Cơ Vệ', 'golem', 'heavy', 'hue-rotate(155deg) saturate(0.85)', 11, 1.42, 1.12, 1.32, 'bronze_thanh_dong_co_ve'],
    ['Cổ Cung Tán Tu', 'cultivator', 'swift', 'hue-rotate(145deg) brightness(0.98)', 14, 0.98, 1.1, 1.16, 'bronze_co_cung_tan_tu']
  ],
  cloudTerrace: [
    ['Bạch Vân Thiên Hồ', 'foxSpirit', 'swift', 'hue-rotate(195deg) brightness(1.22)', 14, 0.96, 1.1, 1.16, 'cloud_bach_van_thien_ho'],
    ['Thiên Đài Kiếm Hồn', 'wraith', 'ranged', 'hue-rotate(225deg) brightness(1.18)', 12, 0.92, 1.14, 1.18, 'cloud_thien_dai_kiem_hon']
  ],
  starSanctum: [
    ['Tinh Lôi Yêu Nhân', 'demonFolk', 'swift', 'hue-rotate(255deg) saturate(1.3)', 14, 1.0, 1.12, 1.2, 'star_tinh_loi_yeu_nhan'],
    ['Thần Uyên Lôi Khôi', 'golem', 'heavy', 'hue-rotate(245deg) brightness(1.08)', 10, 1.45, 1.16, 1.36, 'star_than_uyen_loi_khoi']
  ],

  // === LINH GIỚI (10 map) ===
  heavenIsle: [
    ['Thiên Khuyết Tiên Hồ', 'foxSpirit', 'swift', 'hue-rotate(185deg) brightness(1.24)', 14, 0.98, 1.08, 1.18, 'heaven_thien_khuyet_tien_ho'],
    ['Ngọc Đảo Vân Vệ', 'demonFolk', 'heavy', 'hue-rotate(175deg) brightness(1.16)', 10, 1.42, 1.14, 1.36, 'heaven_ngoc_dao_van_ve']
  ],
  emeraldSea: [
    ['Bích Lạc Giao Nhân', 'snakeFolk', 'swift', 'hue-rotate(148deg) saturate(1.28)', 14, 0.98, 1.1, 1.2, 'emerald_bich_lac_giao_nhan'],
    ['San Hô Hải Khôi', 'golem', 'heavy', 'hue-rotate(162deg) brightness(1.12)', 10, 1.44, 1.14, 1.38, 'emerald_san_ho_hai_khoi']
  ],
  ancientSwords: [
    ['Thái Cổ Kiếm Hồn', 'wraith', 'heavy', 'hue-rotate(220deg) saturate(0.85)', 11, 1.45, 1.16, 1.4, 'ancient_thai_co_kiem_hon'],
    ['Cổ Mộ Kiếm Tu', 'cultivator', 'ranged', 'hue-rotate(210deg) brightness(1.12)', 13, 0.94, 1.16, 1.2, 'ancient_co_mo_kiem_tu']
  ],
  astralPalace: [
    ['Tinh Thần Sát Khách', 'rogue', 'swift', 'hue-rotate(235deg) brightness(1.18)', 14, 1.0, 1.12, 1.22, 'astral_tinh_than_sat_khach'],
    ['Cổ Điện Tinh Khôi', 'golem', 'heavy', 'hue-rotate(250deg) saturate(1.2)', 10, 1.46, 1.16, 1.4, 'astral_co_dien_tinh_khoi']
  ],
  nineHeavens: [
    ['Cửu Tiêu Lôi Nhân', 'demonFolk', 'heavy', 'hue-rotate(265deg) saturate(1.32)', 11, 1.48, 1.18, 1.42, 'nine_cuu_tieu_loi_nhan'],
    ['Lăng Vân Tử Hồ', 'foxSpirit', 'swift', 'hue-rotate(280deg) brightness(1.18)', 14, 1.02, 1.14, 1.24, 'nine_lang_van_tu_ho']
  ],
  dawnSealTerrace: [
    ['Tịch Dương Kim Tu', 'cultivator', 'swift', 'hue-rotate(30deg) saturate(1.35) brightness(1.12)', 14, 1.0, 1.12, 1.22, 'dawn_tich_duong_kim_tu'],
    ['Nhật Ấn Cổ Tướng', 'golem', 'heavy', 'hue-rotate(38deg) brightness(1.12)', 11, 1.46, 1.16, 1.4, 'dawn_nhat_an_co_tuong']
  ],
  glassTideBasin: [
    ['Lưu Ly Giao Nhân', 'snakeFolk', 'swift', 'hue-rotate(170deg) brightness(1.2)', 14, 1.0, 1.12, 1.22, 'glass_luu_ly_giao_nhan'],
    ['Thủy Kính Huyền Hồn', 'wraith', 'heavy', 'hue-rotate(180deg) brightness(1.16)', 11, 1.46, 1.16, 1.4, 'glass_thuy_kinh_huyen_hon']
  ],
  emberBellMonastery: [
    ['Hỏa Lư Thiết Trư', 'boar', 'heavy', 'hue-rotate(12deg) saturate(1.4)', 11, 1.48, 1.18, 1.42, 'bell_hoa_lu_thiet_tru'],
    ['Tịch Chung Ma Tu', 'cultivator', 'ranged', 'hue-rotate(355deg) saturate(1.45)', 13, 0.96, 1.18, 1.24, 'bell_tich_chung_ma_tu']
  ],
  voidInkArchive: [
    ['Mặc Không Oan Hồn', 'wraith', 'swift', 'hue-rotate(260deg) brightness(0.95)', 14, 1.02, 1.14, 1.24, 'void_mac_khong_oan_hon'],
    ['Tàn Các Sát Thủ', 'rogue', 'heavy', 'hue-rotate(255deg) saturate(0.9)', 11, 1.48, 1.18, 1.42, 'void_tan_cac_sat_thu']
  ],
  originPrismCourt: [
    ['Lưỡng Nghi Yêu Nhân', 'demonFolk', 'heavy', 'hue-rotate(215deg) saturate(1.28)', 11, 1.5, 1.2, 1.46, 'origin_luong_nghi_yeu_nhan'],
    ['Quy Tịch Hoa Linh', 'flowerSpirit', 'swift', 'hue-rotate(48deg) brightness(1.2)', 14, 1.04, 1.16, 1.26, 'origin_quy_tich_hoa_linh']
  ]
};

// Mở rộng toàn bộ bản đồ farm quái gấp 3 lần diện tích (~1.732x mỗi cạnh),
// giữ nguyên các thành an toàn & phó bản; tự đồng bộ mọi cổng, điểm sinh & prop.
export function expandHuntingWorld3x(zones, areaMultiplier = 3, countBoost = 1.45) {
  const sideScale = Math.sqrt(areaMultiplier); // 1.73205x -> 3.00x diện tích!
  const scaledIds = new Set();

  for (const z of Object.values(zones)) {
    if (z.safe || z.instance) continue;
    scaledIds.add(z.id);
    z.w = Math.round(z.w * sideScale);
    z.h = Math.round(z.h * sideScale);
    if (z.spawn) {
      z.spawn.x = Math.round(z.spawn.x * sideScale);
      z.spawn.y = Math.round(z.spawn.y * sideScale);
    }
    if (Array.isArray(z.portals)) {
      for (const pt of z.portals) {
        pt.x = Math.round(pt.x * sideScale);
        pt.y = Math.round(pt.y * sideScale);
      }
    }
    if (Array.isArray(z.props)) {
      for (const pr of z.props) {
        pr.x = Math.round(pr.x * sideScale);
        pr.y = Math.round(pr.y * sideScale);
      }
    }
    if (Array.isArray(z.spawns)) {
      const normals = z.spawns.filter((s) => !s.boss && s.hp > 0);
      const base = normals[0] || z.spawns[0];
      // Tăng mật độ quái gốc vừa phải cho bản đồ rộng gấp 3 lần và gắn hình dáng riêng cho quái bị trùng
      for (const sp of z.spawns) {
        if (!sp.boss && typeof sp.count === 'number') {
          sp.count = Math.min(34, Math.max(sp.count, Math.round(sp.count * countBoost)));
        }
        const meta = BASE_MONSTER_ARCHETYPES[`${z.id}:${sp.name}`];
        if (meta) {
          const [visualKind, archetype, customAssetKey, rename] = meta;
          sp.visualKind = visualKind;
          sp.archetype = archetype;
          sp.customAssetKey = customAssetKey;
          if (rename) sp.name = rename;
        }
      }
      // Bổ sung các loài quái mới đa dạng (Đạo Tặc, Yêu Tinh, Yêu Nhân, Tà Tu, Yêu Thú, Oan Hồn, Khôi Lỗi)
      const extras = EXTRA_ZONE_MONSTERS[z.id];
      if (extras && base) {
        extras.forEach(([name, visualKind, role, variant, count, hpMult, atkMult, xpMult, customAssetKey], idx) => {
          if (z.spawns.some((s) => s.name === name)) return;
          const isSwift = role === 'swift';
          const isHeavy = role === 'heavy';
          const isRanged = role === 'ranged';
          const catalogRole = isHeavy ? 'elite' : isSwift ? 'agile' : isRanged ? 'ranged' : 'normal';
          const archetype = ARCHETYPE_LABELS[visualKind] || 'Yêu Thú';
          const cid = `extra:${z.id}:${visualKind}:${idx}`;
          z.spawns.push({
            kind: visualKind,
            visualKind,
            archetype,
            customAssetKey: customAssetKey || `${z.id}_${visualKind}_${idx}`,
            catalogId: cid,
            catalogRole,
            spriteKey: customAssetKey || visualKind,
            lootTableId: z.expansion ? `${z.id}:normal` : `legacy:${z.spirit ? 'spirit' : z.frontier ? 'frontier' : 'mortal'}:normal`,
            name,
            role: isHeavy ? 'heavy' : isSwift ? 'swift' : isRanged ? 'ranged' : 'normal',
            lv: Math.max(1, (base.lv || 1) + (isHeavy ? 1 : 0)),
            hp: Math.max(20, Math.round((base.hp || 100) * hpMult)),
            atk: Math.max(5, Math.round((base.atk || 10) * atkMult)),
            def: Math.max(0, Math.round((base.def || 0) * (isHeavy ? 1.25 : 1))),
            xp: Math.max(10, Math.round((base.xp || 20) * xpMult)),
            jade: Math.max(1, Math.round((base.jade || 1) * (isHeavy ? 1.25 : 1))),
            count,
            variant,
            boss: false,
            extraVariety: true,
            scaleWithStatScale: Boolean(base.scaleWithStatScale)
          });
        });
      }
    }
  }

  // Đồng bộ toàn bộ tọa độ đáp cổng (tx, ty) tới các bản đồ đã mở rộng
  for (const z of Object.values(zones)) {
    if (!Array.isArray(z.portals)) continue;
    for (const pt of z.portals) {
      if (scaledIds.has(pt.target)) {
        pt.tx = Math.round(pt.tx * sideScale);
        pt.ty = Math.round(pt.ty * sideScale);
      }
    }
  }
}
