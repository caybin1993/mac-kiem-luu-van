// 6 NPC Side Quest Chains (Nhiệm vụ phụ chuỗi) for Làng Thê Hà
import { computeStats, saveProfile } from './state.js';
import {totalQuestProgress} from './dailyProgress.js';
import { formatNumber } from './progressionFeedback.js';
import { VILLAGE_NPCS_META } from './arena.js';
import {cityNpcIdentity} from './cityNpcArt.js';
import {cityOrderBadge,hasReadyCityOrder} from './cityOrders.js';
import {renderCityNpcOrders,bindCityOrders} from './cityOrdersUI.js';
import { sound } from './audio.js';

export const NPC_SIDE_QUESTS = {
  elder: {
    npcName: 'Tiểu Tuệ',
    role: '[Dẫn Đường]',
    greeting: 'Đạo hữu sơ nhập tiên đồ, giữ vững bản tâm thì vạn pháp tự thông. Để ta dìu dắt đạo hữu từng bước!',
    serviceLabel: 'Mở Tu Hành · Cảnh Giới',
    serviceModal: 'cultivation',
    chain: [
      { id: 'sq_elder_1', title: 'Sơ Thí Linh Kỹ', desc: 'Thi triển kỹ năng 5 lần (tính cả Nhật Khóa hôm nay).', goal: 5, metric: 'skills', rewardXp: 160, rewardJade: 20 },
      { id: 'sq_elder_2', title: 'Thân Pháp Phiêu Miểu', desc: 'Dùng Đạp Vân né đòn 6 lần để rèn phản xạ.', goal: 6, metric: 'dashes', rewardXp: 240, rewardJade: 30 },
      { id: 'sq_elder_3', title: 'Vững Bước Tu Vi', desc: 'Đạt Lực Chiến 2.500 hoặc đột phá ít nhất một tầng.', goal: 2500, metric: 'cp', alternate:{metric:'realm',goal:1}, rewardXp: 420, rewardJade: 55 }
    ]
  },
  smith: {
    npcName: 'Lão Thạch',
    role: '[Thợ Rèn]',
    greeting: 'Thần binh lợi khí không tự nhiên mà có! Chịu khó rèn giũa, lò lửa nhà họ Thạch luôn rực cháy chờ đạo hữu.',
    serviceLabel: 'Mở Rèn · Cường Hóa',
    serviceModal: 'bag',
    chain: [
      { id: 'sq_smith_1', title: 'Thử Lửa Lò Rèn', desc: 'Cường hóa bất kỳ ô trang bị nào lên +1.', goal: 1, metric: 'maxEnh', rewardXp: 140, rewardJade: 25, rewardItems: { iron: 2 } },
      { id: 'sq_smith_2', title: 'Bách Luyện Thành Cương', desc: 'Nâng cấp 1 ô trang bị đạt mốc +5.', goal: 5, metric: 'maxEnh', rewardXp: 300, rewardJade: 40, rewardItems: { iron: 4 } },
      { id: 'sq_smith_3', title: 'Tông Sư Đoạn Tạo', desc: 'Chạm mốc cường hóa +10 an toàn đầu tiên.', goal: 10, metric: 'maxEnh', rewardXp: 520, rewardJade: 70, rewardItems: { sand: 3 } }
    ]
  },
  alchemist: {
    npcName: 'Tô Đường',
    role: '[Dược Sư]',
    greeting: 'Trong gió thoảng mùi linh thảo mới nở. Có dược liệu tươi thì lò đan của ta mới luyện ra thượng phẩm!',
    serviceLabel: 'Mở Luyện Đan · Dược Các',
    serviceModal: 'workshop',
    chain: [
      { id: 'sq_alch_1', title: 'Thu Thập Thanh Thảo', desc: 'Hái linh thảo 3 lần ngoài làng hoặc trong rừng.', goal: 3, metric: 'herbs', rewardXp: 150, rewardJade: 20, rewardItems: { hpPot: 3 } },
      { id: 'sq_alch_2', title: 'Mùi Hương Đan Dược', desc: 'Hái thêm linh thảo đạt mốc 6 lần.', goal: 6, metric: 'herbs', rewardXp: 260, rewardJade: 35, rewardItems: { mpPot: 3 } },
      { id: 'sq_alch_3', title: 'Dược Viên Hưng Thịnh', desc: 'Tích lũy 5 Hồi Xuân Đan hoặc thu hoạch tổng 10 lần.', goal: 10, metric: 'herbs', alternate:{metric:'hpPot',goal:5}, rewardXp: 460, rewardJade: 60, rewardItems: { hpPotMid: 2 } }
    ]
  },
  merchant: {
    npcName: 'Trương Chưởng Quỹ',
    role: '[Thương Nhân]',
    greeting: 'Khách quý quang lâm! Buôn bán trong giang hồ cốt ở chữ tín — tích lũy Linh Ngọc càng nhiều, đường tu càng thuận!',
    serviceLabel: 'Mở Hành Trang · Phân Giải',
    serviceModal: 'bag',
    chain: [
      { id: 'sq_merc_1', title: 'Vốn Liếng Đầu Tay', desc: 'Sở hữu từ 60 Linh Ngọc trở lên.', goal: 60, metric: 'jade', rewardXp: 150, rewardJade: 30 },
      { id: 'sq_merc_2', title: 'Phú Giáp Nhất Phương', desc: 'Tích lũy đủ 200 Linh Ngọc.', goal: 200, metric: 'jade', rewardXp: 280, rewardJade: 50 },
      { id: 'sq_merc_3', title: 'Vạn Kim Tụ Bảo', desc: 'Sở hữu 500 Linh Ngọc để trở thành thượng khách.', goal: 500, metric: 'jade', rewardXp: 500, rewardJade: 90 }
    ]
  },
  swordmaster: {
    npcName: 'Kiếm Sư',
    role: '[Vạn Binh Các]',
    greeting: 'Vạn binh quy tông, Song Binh hợp nhất! Đạo hữu muốn chứng đạo hãy bước lên Võ Trường luận kiếm.',
    serviceLabel: 'Mở Vạn Binh Các · Song Binh',
    serviceModal: 'weapons',
    chain: [
      { id: 'sq_swd_1', title: 'Mở Màn Luận Kiếm', desc: 'Thi triển 10 chiêu thức của Song Binh đang đeo.', goal: 10, metric: 'skills', rewardXp: 180, rewardJade: 25 },
      { id: 'sq_swd_2', title: 'Thắng Trận Đầu Tiên', desc: 'Giành 1 trận thắng tại Đấu Lôi Đài 1v1.', goal: 1, metric: 'arenaWins', rewardXp: 360, rewardJade: 50 },
      { id: 'sq_swd_3', title: 'Danh Chấn Võ Trường', desc: 'Đạt tổng 3 trận thắng Lôi Đài 1v1.', goal: 3, metric: 'arenaWins', rewardXp: 600, rewardJade: 85 }
    ]
  },
  chief: {
    npcName: 'Thôn Trưởng',
    role: '[Trưởng Làng]',
    greeting: 'Làng Thê Hà yên bình là nhờ các bậc tu sĩ trừ ma vệ đạo. Mong đạo hữu giúp dân dẹp yên yêu thú quanh làng!',
    serviceLabel: 'Mở Bảng Nhiệm Vụ',
    serviceModal: 'quests',
    chain: [
      { id: 'sq_chief_1', title: 'Tuần Tra Hộ Thôn', desc: 'Đánh bại 5 yêu thú quanh khu vực dã ngoại.', goal: 5, metric: 'kills', rewardXp: 170, rewardJade: 25 },
      { id: 'sq_chief_2', title: 'Bình Định Biên Giới', desc: 'Đánh bại 15 yêu thú để giữ vững an ninh thôn.', goal: 15, metric: 'kills', rewardXp: 320, rewardJade: 45 },
      { id: 'sq_chief_3', title: 'Ân Nhân Thê Hà', desc: 'Hoàn thành 1 nhiệm vụ Nhật Khóa bất kỳ.', goal: 1, metric: 'dailyClaimed', rewardXp: 540, rewardJade: 80 }
    ]
  }
};

export function ensureNpcSideQuests(profile) {
  if (!profile) return { claimed: {} };
  if (!profile.npcSideQuests || typeof profile.npcSideQuests !== 'object') {
    profile.npcSideQuests = { claimed: {} };
  }
  if (!profile.npcSideQuests.claimed || typeof profile.npcSideQuests.claimed !== 'object') {
    profile.npcSideQuests.claimed = {};
  }
  return profile.npcSideQuests;
}

export function getSideQuestProgress(profile, quest) {
  if(quest.alternate&&getSideQuestProgress(profile,quest.alternate)>=quest.alternate.goal)return quest.goal;
  switch (quest.metric) {
    case 'kills': case 'skills': case 'dashes': case 'herbs': case 'dailyClaimed': return totalQuestProgress(profile,quest.metric);
    case 'realm': return profile.realmIdx || 0;
    case 'hpPot': return profile.items?.hpPot || 0;
    case 'jade': return profile.jade || 0;
    case 'cp': return computeStats(profile).cp || 0;
    case 'maxEnh': {
      const enh = profile.slotEnhance || {};
      return Math.max(0, ...Object.values(enh).map((v) => Number(v) || 0));
    }
    case 'arenaWins': return profile.arena?.arenaWins || 0;
    default: return 0;
  }
}

// Regional NPC Side Quest Chains (Phụ Tuyến) for ALL 6 Safe Resting Cities
export const CITY_NPC_SIDE_QUESTS = {
  town: {
    cityName: 'Chiếu Xuyên Trấn',
    npcs: {
      smith: {
        npcName: 'Thợ Rèn Chiếu Xuyên',
        role: '[Thợ Rèn]',
        greeting: 'Đoàn thương qua Chiếu Xuyên ngày càng đông, binh khí mòn nhanh lắm. Để ta tôi lại lưỡi kiếm cho đạo hữu!',
        serviceLabel: 'Mở Rèn · Cường Hóa',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_town_smith_1', title: 'Rèn Binh Vượt Trấn', desc: 'Đạt cường hóa bất kỳ trang bị nào lên +3.', goal: 3, metric: 'maxEnh', rewardXp: 280, rewardJade: 35, rewardItems: { iron: 3 } },
          { id: 'sq_town_smith_2', title: 'Bách Luyện Dịch Trạm', desc: 'Đạt cường hóa trang bị mốc +6.', goal: 6, metric: 'maxEnh', rewardXp: 520, rewardJade: 60, rewardItems: { iron: 5, sand: 2 } }
        ]
      },
      alchemist: {
        npcName: 'Tô Vận · Dược Quán',
        role: '[Dược Sư]',
        greeting: 'Thảo dược từ Thoa Y Trạch về tươi lắm, dùng luyện đan trị thương đi đường xa thì tuyệt nhất!',
        serviceLabel: 'Mở Luyện Đan · Dược Các',
        serviceModal: 'workshop',
        chain: [
          { id: 'sq_town_alch_1', title: 'Linh Thảo Bên Cầu', desc: 'Thu hoạch linh thảo tổng cộng 5 lần.', goal: 5, metric: 'herbs', rewardXp: 260, rewardJade: 30, rewardItems: { hpPot: 4 } },
          { id: 'sq_town_alch_2', title: 'Đan Hương Chiếu Xuyên', desc: 'Thu hoạch linh thảo đạt mốc 12 lần.', goal: 12, metric: 'herbs', rewardXp: 480, rewardJade: 55, rewardItems: { hpPotMid: 3, mpPot: 3 } }
        ]
      },
      merchant: {
        npcName: 'Chu Đại Quản Sự',
        role: '[Thương Nhân]',
        greeting: 'Chiếu Xuyên là bến đò lớn nối Đông Tây, Linh Ngọc trong túi dày thì đường đi càng êm!',
        serviceLabel: 'Mở Hành Trang · Phân Giải',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_town_merc_1', title: 'Lộ Phí Vạn Dặm', desc: 'Sở hữu tối thiểu 120 Linh Ngọc.', goal: 120, metric: 'jade', rewardXp: 240, rewardJade: 40 },
          { id: 'sq_town_merc_2', title: 'Phú Thương Dịch Trạm', desc: 'Sở hữu tối thiểu 350 Linh Ngọc.', goal: 350, metric: 'jade', rewardXp: 460, rewardJade: 75 }
        ]
      },
      swordmaster: {
        npcName: 'Lý Phi Kiếm',
        role: '[Vạn Binh Các]',
        greeting: 'Ngoài Đông Môn là Đoạn Bi Cốc đầy sát khí. Rèn thuần thục chiêu thức trước khi xuất trấn!',
        serviceLabel: 'Mở Vạn Binh Các · Song Binh',
        serviceModal: 'weapons',
        chain: [
          { id: 'sq_town_swd_1', title: 'Khởi Chiêu Xuất Trấn', desc: 'Thi triển 15 kỹ năng chiến đấu.', goal: 15, metric: 'skills', rewardXp: 300, rewardJade: 40 },
          { id: 'sq_town_swd_2', title: 'Kiếm Ý Vững Vàng', desc: 'Dùng Đạp Vân né đòn 10 lần.', goal: 10, metric: 'dashes', rewardXp: 450, rewardJade: 60 }
        ]
      },
      chief: {
        npcName: 'Trấn Trưởng Chiếu Xuyên',
        role: '[Trưởng Làng]',
        greeting: 'Yêu thú từ Đoạn Bi Cốc và Thoa Y Trạch hay quấy phá bến đò. Nhờ đạo hữu tuần tiễu giúp dân!',
        serviceLabel: 'Mở Bảng Nhiệm Vụ',
        serviceModal: 'quests',
        chain: [
          { id: 'sq_town_chief_1', title: 'Hộ Vệ Đông Kiều', desc: 'Hạ 12 yêu thú ở khu vực dã ngoại.', goal: 12, metric: 'kills', rewardXp: 320, rewardJade: 45 },
          { id: 'sq_town_chief_2', title: 'An Ninh Dịch Trạm', desc: 'Hạ 28 yêu thú hoặc hoàn thành 2 Nhật Khóa.', goal: 28, metric: 'kills', alternate:{metric:'dailyClaimed',goal:2}, rewardXp: 620, rewardJade: 85 }
        ]
      }
    }
  },
  city: {
    cityName: 'Hà Lĩnh Thành',
    npcs: {
      smith: {
        npcName: 'Thành Chủ · Phủ Rèn',
        role: '[Thợ Rèn]',
        greeting: 'Phủ Rèn Hà Lĩnh chuyên rèn thần binh cho các bậc Kim Đan. Đưa trang bị của đạo hữu ta xem!',
        serviceLabel: 'Mở Rèn · Cường Hóa',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_city_smith_1', title: 'Huyền Giáp Thủ Thành', desc: 'Đạt cường hóa 1 ô trang bị lên +6.', goal: 6, metric: 'maxEnh', rewardXp: 650, rewardJade: 70, rewardItems: { iron: 4, sand: 2 } },
          { id: 'sq_city_smith_2', title: 'Kim Thành Thần Binh', desc: 'Đạt cường hóa 1 ô trang bị lên +10.', goal: 10, metric: 'maxEnh', rewardXp: 1200, rewardJade: 130, rewardItems: { sand: 5 } }
        ]
      },
      alchemist: {
        npcName: 'Vân Cẩm Các · Dược Sư',
        role: '[Dược Sư]',
        greeting: 'Dược liệu Long Miên Lĩnh quý hiếm vô song, luyện ra đại hoàn đan giúp đạo hữu vững bước đột phá.',
        serviceLabel: 'Mở Luyện Đan · Dược Các',
        serviceModal: 'workshop',
        chain: [
          { id: 'sq_city_alch_1', title: 'Thu Thập Tiên Thảo', desc: 'Hái linh thảo tổng cộng 8 lần.', goal: 8, metric: 'herbs', rewardXp: 580, rewardJade: 65, rewardItems: { hpPotMid: 3 } },
          { id: 'sq_city_alch_2', title: 'Danh Dược Hà Lĩnh', desc: 'Đạt mốc 15 lần thu hoạch linh thảo.', goal: 15, metric: 'herbs', rewardXp: 1050, rewardJade: 110, rewardItems: { hpPotMid: 5, mpPot: 5 } }
        ]
      },
      elder: {
        npcName: 'Thiên Sư · Truyền Đạo',
        role: '[Dẫn Đường]',
        greeting: 'Thành này quy tụ tinh anh Phàm Giới. Hãy nâng cao Lực Chiến để mở đường ra Ngoại Vực!',
        serviceLabel: 'Mở Tu Hành · Cảnh Giới',
        serviceModal: 'cultivation',
        chain: [
          { id: 'sq_city_elder_1', title: 'Danh Chấn Hà Lĩnh', desc: 'Đạt Lực Chiến 12.000.', goal: 12000, metric: 'cp', rewardXp: 820, rewardJade: 90 },
          { id: 'sq_city_elder_2', title: 'Kiêu Hùng Nhân Gian', desc: 'Đạt Lực Chiến 45.000.', goal: 45000, metric: 'cp', rewardXp: 1650, rewardJade: 180 }
        ]
      },
      merchant: {
        npcName: 'Bảo Các Chưởng Quỹ',
        role: '[Thương Nhân]',
        greeting: 'Bảo Các Hà Lĩnh chỉ tiếp thượng khách giàu có linh ngọc. Đạo hữu muốn trao đổi báu vật nào?',
        serviceLabel: 'Mở Hành Trang · Phân Giải',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_city_merc_1', title: 'Ngân Khố Hà Lĩnh', desc: 'Tích lũy 400 Linh Ngọc.', goal: 400, metric: 'jade', rewardXp: 600, rewardJade: 85 },
          { id: 'sq_city_merc_2', title: 'Phú Giáp Nhất Thành', desc: 'Tích lũy 1.000 Linh Ngọc.', goal: 1000, metric: 'jade', rewardXp: 1200, rewardJade: 160 }
        ]
      },
      swordmaster: {
        npcName: 'Hộ Thành Kiếm Tôn',
        role: '[Vạn Binh Các]',
        greeting: 'Đứng trên tường thành nhìn xuống vạn dặm núi sông, chỉ có kẻ kiếm tâm kiên định mới giữ nổi bình yên!',
        serviceLabel: 'Mở Vạn Binh Các · Song Binh',
        serviceModal: 'weapons',
        chain: [
          { id: 'sq_city_swd_1', title: 'Thủ Thành Diễn Võ', desc: 'Thi triển 25 chiêu thức võ học.', goal: 25, metric: 'skills', rewardXp: 700, rewardJade: 80 },
          { id: 'sq_city_swd_2', title: 'Uy Danh Lôi Đài', desc: 'Giành 2 chiến thắng Lôi Đài 1v1.', goal: 2, metric: 'arenaWins', rewardXp: 1300, rewardJade: 145 }
        ]
      }
    }
  },
  frontierCity: {
    cityName: 'Vân Khê Thành',
    npcs: {
      elder: {
        npcName: 'Lâm Hạc · Dẫn Lộ',
        role: '[Dẫn Đường]',
        greeting: 'Vân Khê Thành trấn giữ cửa ngõ Ngoại Vực. Gió trúc mang linh khí đậm đặc — rất hợp rèn thần hồn!',
        serviceLabel: 'Mở Tu Hành · Cảnh Giới',
        serviceModal: 'cultivation',
        chain: [
          { id: 'sq_fc_elder_1', title: 'Nhập Môn Ngoại Vực', desc: 'Đạt Lực Chiến 65.000 để thích ứng gió sương.', goal: 65000, metric: 'cp', rewardXp: 1800, rewardJade: 120 },
          { id: 'sq_fc_elder_2', title: 'Phong Hầu Vân Khê', desc: 'Đạt Lực Chiến 150.000 giữa đại hoang.', goal: 150000, metric: 'cp', rewardXp: 3600, rewardJade: 240 }
        ]
      },
      smith: {
        npcName: 'Thiết Chủy · Đoạn Lò',
        role: '[Thợ Rèn]',
        greeting: 'Quặng trúc sắt ở Vân Khê tôi ra lưỡi kiếm bén hơn sắt thường gấp bội. Thử cường hóa lên tầm mới xem!',
        serviceLabel: 'Mở Rèn · Cường Hóa',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_fc_smith_1', title: 'Rèn Khí Đại Hoang', desc: 'Nâng cấp 1 ô trang bị lên +8.', goal: 8, metric: 'maxEnh', rewardXp: 1650, rewardJade: 110, rewardItems: { iron: 6, sand: 3 } },
          { id: 'sq_fc_smith_2', title: 'Trấn Vực Thần Trang', desc: 'Đạt mốc cường hóa +12.', goal: 12, metric: 'maxEnh', rewardXp: 3400, rewardJade: 220, rewardItems: { sand: 6 } }
        ]
      },
      alchemist: {
        npcName: 'Lục Diệp · Dược Sư',
        role: '[Dược Sư]',
        greeting: 'Linh Lộ Cốc và Nguyệt Kính Hồ có vô số kỳ thảo. Gom đủ dược liệu, ta luyện giúp đạo hữu hộ mệnh đan!',
        serviceLabel: 'Mở Luyện Đan · Dược Các',
        serviceModal: 'workshop',
        chain: [
          { id: 'sq_fc_alch_1', title: 'Kỳ Thảo Vân Khê', desc: 'Thu hoạch linh thảo 10 lần.', goal: 10, metric: 'herbs', rewardXp: 1500, rewardJade: 100, rewardItems: { hpPotMid: 4 } },
          { id: 'sq_fc_alch_2', title: 'Hương Dược Hoang Vực', desc: 'Thu hoạch linh thảo tổng 20 lần.', goal: 20, metric: 'herbs', rewardXp: 2900, rewardJade: 190, rewardItems: { hpPotMid: 6, mpPot: 6 } }
        ]
      },
      merchant: {
        npcName: 'Vân Thương · Khách Sạn',
        role: '[Thương Nhân]',
        greeting: 'Đoàn lữ hành xuyên qua Hoàng Sa Cổ Đạo đều ghé quán ta nghỉ chân. Tích ngọc phòng khi gặp kỳ bảo!',
        serviceLabel: 'Mở Hành Trang · Phân Giải',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_fc_merc_1', title: 'Thương Lộ Ngoại Vực', desc: 'Tích lũy 800 Linh Ngọc.', goal: 800, metric: 'jade', rewardXp: 1600, rewardJade: 130 },
          { id: 'sq_fc_merc_2', title: 'Vân Khê Cự Phú', desc: 'Tích lũy 2.000 Linh Ngọc.', goal: 2000, metric: 'jade', rewardXp: 3100, rewardJade: 260 }
        ]
      },
      chief: {
        npcName: 'Thành Chủ · Vân Khê',
        role: '[Trưởng Làng]',
        greeting: 'Bốn phía Ngoại Vực đều là hiểm địa — từ Linh Lộ Cốc tới Bạch Vân Thiên Đài. Nhờ đạo hữu quét sạch yêu thú!',
        serviceLabel: 'Mở Bảng Nhiệm Vụ',
        serviceModal: 'quests',
        chain: [
          { id: 'sq_fc_chief_1', title: 'Tuần Sát Hoang Vực', desc: 'Tiêu diệt 25 yêu thú ngoài thành.', goal: 25, metric: 'kills', rewardXp: 2100, rewardJade: 140 },
          { id: 'sq_fc_chief_2', title: 'Chính Trấn Thiên Môn', desc: 'Tiêu diệt 60 yêu thú để lập công lớn.', goal: 60, metric: 'kills', rewardXp: 4200, rewardJade: 280 }
        ]
      }
    }
  },
  spiritCity: {
    cityName: 'Thiên Khuyết Tiên Thành',
    npcs: {
      elder: {
        npcName: 'Tiên Sứ · Tinh Đài',
        role: '[Dẫn Đường]',
        greeting: 'Chào mừng phi thăng đến Thiên Khuyết Tiên Thành! Tại đây tiên khí ngập tràn, dễ dàng chứng ngộ đại đạo.',
        serviceLabel: 'Mở Tu Hành · Cảnh Giới',
        serviceModal: 'cultivation',
        chain: [
          { id: 'sq_sc_elder_1', title: 'Tiên Cốt Khởi Sinh', desc: 'Đạt Lực Chiến 250.000.', goal: 250000, metric: 'cp', rewardXp: 6500, rewardJade: 260 },
          { id: 'sq_sc_elder_2', title: 'Chấn Động Linh Giới', desc: 'Đạt Lực Chiến 600.000.', goal: 600000, metric: 'cp', rewardXp: 14000, rewardJade: 520 }
        ]
      },
      smith: {
        npcName: 'Âu Dã · Tiên Lò',
        role: '[Thợ Rèn]',
        greeting: 'Lò đúc bằng tinh hỏa Cửu Tiêu này chỉ tôi luyện tuyệt thế tiên khí. Đưa bảo vật lại đây!',
        serviceLabel: 'Mở Rèn · Cường Hóa',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_sc_smith_1', title: 'Tiên Khí Đúc Thân', desc: 'Cường hóa 1 trang bị đạt +12.', goal: 12, metric: 'maxEnh', rewardXp: 5800, rewardJade: 240, rewardItems: { sand: 6 } },
          { id: 'sq_sc_smith_2', title: 'Vô Thượng Thần Tạo', desc: 'Cường hóa 1 trang bị đạt +15.', goal: 15, metric: 'maxEnh', rewardXp: 12500, rewardJade: 480, rewardItems: { sand: 10 } }
        ]
      },
      alchemist: {
        npcName: 'Bạch Liên · Tiên Dược',
        role: '[Dược Sư]',
        greeting: 'Hương liên hoa nơi Thiên Khuyết có thể thanh trừ tâm ma. Gom đủ linh thảo, ta khai lò luyện tiên đan!',
        serviceLabel: 'Mở Luyện Đan · Dược Các',
        serviceModal: 'workshop',
        chain: [
          { id: 'sq_sc_alch_1', title: 'Tiên Thảo Bích Hải', desc: 'Thu hoạch linh thảo tổng 15 lần.', goal: 15, metric: 'herbs', rewardXp: 5200, rewardJade: 220, rewardItems: { hpPotMid: 6 } },
          { id: 'sq_sc_alch_2', title: 'Kim Đan Cửu Chuyển', desc: 'Thu hoạch linh thảo tổng 30 lần.', goal: 30, metric: 'herbs', rewardXp: 11000, rewardJade: 440, rewardItems: { hpPotMid: 10, mpPot: 10 } }
        ]
      },
      merchant: {
        npcName: 'Thiên Bảo · Tiên Các',
        role: '[Thương Nhân]',
        greeting: 'Trên Cửu Tiêu, Linh Ngọc chính là mạch máu của mọi tông môn. Đạo hữu càng sung túc càng thuận đường!',
        serviceLabel: 'Mở Hành Trang · Phân Giải',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_sc_merc_1', title: 'Tiên Kho Tích Lũy', desc: 'Sở hữu 2.500 Linh Ngọc.', goal: 2500, metric: 'jade', rewardXp: 5500, rewardJade: 300 },
          { id: 'sq_sc_merc_2', title: 'Phú Quý Cửu Thiên', desc: 'Sở hữu 6.000 Linh Ngọc.', goal: 6000, metric: 'jade', rewardXp: 12000, rewardJade: 600 }
        ]
      },
      swordmaster: {
        npcName: 'Tinh Thần Kiếm Chủ',
        role: '[Vạn Binh Các]',
        greeting: 'Nơi Thiên Khuyết Tiên Thành, kiếm ý hòa cùng tinh tú. Hãy chứng minh bản lĩnh giữa võ đài!',
        serviceLabel: 'Mở Vạn Binh Các · Song Binh',
        serviceModal: 'weapons',
        chain: [
          { id: 'sq_sc_swd_1', title: 'Tinh Hà Diễn Kiếm', desc: 'Thi triển 40 chiêu thức võ học.', goal: 40, metric: 'skills', rewardXp: 6200, rewardJade: 260 },
          { id: 'sq_sc_swd_2', title: 'Thiên Bảng Xưng Hùng', desc: 'Giành 5 chiến thắng Lôi Đài 1v1.', goal: 5, metric: 'arenaWins', rewardXp: 13500, rewardJade: 540 }
        ]
      }
    }
  },
  demonCity: {
    cityName: 'U Minh Ma Thành',
    npcs: {
      elder: {
        npcName: 'Mặc Uyên · Ma Sư',
        role: '[Ma Sư]',
        greeting: 'U Minh Ma Thành dựng trên mạch máu dung nham. Thu phục ma khí vào đan điền, mạnh giả mới có quyền nói lời!',
        serviceLabel: 'Mở Ma Đạo · Cảnh Giới',
        serviceModal: 'cultivation',
        chain: [
          { id: 'sq_dc_elder_1', title: 'Đứng Vững Ma Thành', desc: 'Đạt Lực Chiến 90.000 để áp chế ma khí.', goal: 90000, metric: 'cp', rewardXp: 3200, rewardJade: 170 },
          { id: 'sq_dc_elder_2', title: 'Ngự Ma Thành Đạo', desc: 'Đạt Lực Chiến 220.000 giữa U Minh.', goal: 220000, metric: 'cp', rewardXp: 6800, rewardJade: 340 }
        ]
      },
      smith: {
        npcName: 'Huyết Lô · Đoạn Ma',
        role: '[Huyết Lò]',
        greeting: 'Hắc Nham và huyết hỏa dưới đáy Ma Thành nung chảy cả thần thiết. Đưa binh khí ra đây ta rèn cho sát khí ngút trời!',
        serviceLabel: 'Mở Huyết Lò · Cường Hóa',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_dc_smith_1', title: 'Rèn Khí Hắc Nham', desc: 'Đạt cường hóa 1 trang bị lên +9.', goal: 9, metric: 'maxEnh', rewardXp: 2900, rewardJade: 160, rewardItems: { iron: 8, sand: 4 } },
          { id: 'sq_dc_smith_2', title: 'Ma Giáp Bất Phá', desc: 'Đạt cường hóa 1 trang bị lên +13.', goal: 13, metric: 'maxEnh', rewardXp: 6200, rewardJade: 320, rewardItems: { sand: 8 } }
        ]
      },
      alchemist: {
        npcName: 'Tử Yên · Độc Sư',
        role: '[Độc Sư]',
        greeting: 'Máu yêu linh và độc thảo U Minh chính là dược liệu tuyệt hảo nhất. Gom đủ về đây, ta luyện cho ngươi Huyết Đan!',
        serviceLabel: 'Mở Độc Đan · Dược Các',
        serviceModal: 'workshop',
        chain: [
          { id: 'sq_dc_alch_1', title: 'Thanh Độc U Minh', desc: 'Thu hoạch linh thảo tổng 12 lần.', goal: 12, metric: 'herbs', rewardXp: 2700, rewardJade: 150, rewardItems: { hpPotMid: 5 } },
          { id: 'sq_dc_alch_2', title: 'Huyết Liên Cứu Mệnh', desc: 'Thu hoạch linh thảo tổng 24 lần.', goal: 24, metric: 'herbs', rewardXp: 5400, rewardJade: 290, rewardItems: { hpPotMid: 8, mpPot: 8 } }
        ]
      },
      merchant: {
        npcName: 'Quỷ Chưởng Quỹ · Hắc Thị',
        role: '[Hắc Thị]',
        greeting: 'Chợ đen U Minh không hỏi nguồn gốc — chỉ hỏi Linh Ngọc đủ nặng hay không. Muốn sống sót thì chuẩn bị vốn dày!',
        serviceLabel: 'Mở Hắc Thị · Hành Trang',
        serviceModal: 'bag',
        chain: [
          { id: 'sq_dc_merc_1', title: 'Vốn Liếng Hắc Thị', desc: 'Sở hữu 1.200 Linh Ngọc.', goal: 1200, metric: 'jade', rewardXp: 2800, rewardJade: 180 },
          { id: 'sq_dc_merc_2', title: 'Chủ Nhân Hắc Thị', desc: 'Sở hữu 3.200 Linh Ngọc.', goal: 3200, metric: 'jade', rewardXp: 5800, rewardJade: 360 }
        ]
      },
      chief: {
        npcName: 'U Minh Ma Tướng · Trấn Thủ',
        role: '[Ma Tướng]',
        greeting: 'Vùng Trầm Mặc Quật và Tử Tinh U Động đang đầy rẫy kẻ phản bội. Xuất thành trảm sát để chứng minh uy danh Ma Thành!',
        serviceLabel: 'Mở Quân Lệnh · Nhiệm Vụ',
        serviceModal: 'quests',
        chain: [
          { id: 'sq_dc_chief_1', title: 'Trảm Ma Biên Ải', desc: 'Tiêu diệt 30 yêu thú tại dã ngoại.', goal: 30, metric: 'kills', rewardXp: 3500, rewardJade: 190 },
          { id: 'sq_dc_chief_2', title: 'Thống Lĩnh U Minh', desc: 'Tiêu diệt 75 yêu thú hoặc hoàn thành 3 Nhật Khóa.', goal: 75, metric: 'kills', alternate:{metric:'dailyClaimed',goal:3}, rewardXp: 7200, rewardJade: 380 }
        ]
      }
    }
  }
};

export function getCityQuestPack(zoneId = 'village') {
  if(zoneId==='ma_mon_quan')return {zoneId,cityName:'Ma Môn Quan',npcs:{}};
  if (zoneId === 'village' || !CITY_NPC_SIDE_QUESTS[zoneId]) {
    return { zoneId: 'village', cityName: 'Làng Thê Hà', npcs: NPC_SIDE_QUESTS };
  }
  return { zoneId, cityName: CITY_NPC_SIDE_QUESTS[zoneId].cityName, npcs: CITY_NPC_SIDE_QUESTS[zoneId].npcs };
}

export function getActiveNpcSideQuest(profile, npcId, zoneId = 'village') {
  const pack = getCityQuestPack(zoneId);
  const def = pack.npcs[npcId];
  if (!def) return null;
  const store = ensureNpcSideQuests(profile);
  const idx = def.chain.findIndex((q) => !store.claimed[q.id]);
  if (idx === -1) return { doneAll: true, total: def.chain.length, index: def.chain.length, def, zoneId: pack.zoneId };
  const quest = def.chain[idx];
  const prog = Math.min(quest.goal, getSideQuestProgress(profile, quest));
  return { doneAll: false, index: idx + 1, total: def.chain.length, quest, progress: prog, ready: prog >= quest.goal, def, zoneId: pack.zoneId };
}

export function getNpcBadge(profile, npcId, zoneId = 'village') {
  const local=cityOrderBadge(profile,zoneId,npcId);
  const state = getActiveNpcSideQuest(profile, npcId, zoneId);
  if(local==='?'||state?.ready)return '?';
  if (!state || state.doneAll) return local;
  return local||'!';
}

export function hasClaimableSideQuest(profile) {
  if (!profile) return false;
  if(hasReadyCityOrder(profile))return true;
  for (const npcId of Object.keys(NPC_SIDE_QUESTS)) {
    const s = getActiveNpcSideQuest(profile, npcId, 'village');
    if (s && !s.doneAll && s.ready) return true;
  }
  for (const [zoneId, pack] of Object.entries(CITY_NPC_SIDE_QUESTS)) {
    for (const npcId of Object.keys(pack.npcs || {})) {
      const s = getActiveNpcSideQuest(profile, npcId, zoneId);
      if (s && !s.doneAll && s.ready) return true;
    }
  }
  return false;
}

export function claimNpcSideQuest(profile, npcId, zoneId = 'village') {
  const state = getActiveNpcSideQuest(profile, npcId, zoneId);
  if (!state || state.doneAll || !state.ready) {
    return { ok: false, msg: 'Chưa đủ điều kiện nhận thưởng.' };
  }
  const store = ensureNpcSideQuests(profile);
  const q = state.quest;
  store.claimed[q.id] = true;
  profile.xp = (profile.xp || 0) + (q.rewardXp || 0);
  profile.jade = (profile.jade || 0) + (q.rewardJade || 0);
  if (q.rewardItems) {
    profile.items ??= {};
    for (const [k, v] of Object.entries(q.rewardItems)) {
      profile.items[k] = (profile.items[k] || 0) + v;
    }
  }
  saveProfile(profile);
  sound.playPickup?.();
  return { ok: true, msg: `Hoàn thành "${q.title}"! +${q.rewardXp} Tu Vi, +${q.rewardJade} Linh Ngọc` };
}

function rewardChips(q) {
  const chips = [`+${formatNumber(q.rewardXp)} Tu Vi`, `+${formatNumber(q.rewardJade)} Ngọc`];
  if (q.rewardItems) {
    const names = { iron: 'Huyền Thiết', sand: 'Minh Văn Sa', hpPot: 'Hồi Xuân Đan', mpPot: 'Hồi Linh Đan', hpPotMid: 'Trung Hoàn Đan' };
    for (const [k, v] of Object.entries(q.rewardItems)) {
      chips.push(`+${v} ${names[k] || k}`);
    }
  }
  return chips.map((c) => `<span class="sq-chip">${c}</span>`).join('');
}

export function renderNpcSideQuestList(profile, zoneId = 'village') {
  const pack = getCityQuestPack(zoneId);
  if(!Object.keys(pack.npcs).length)return '';
  const entries = Object.keys(pack.npcs)
    .map((npcId) => ({ npcId, s: getActiveNpcSideQuest(profile, npcId, pack.zoneId) }))
    .sort((a, b) => {
      const rank = (x) => (x.s.ready ? 0 : x.s.doneAll ? 2 : 1);
      return rank(a) - rank(b);
    });
  return `
    <div class="ui-card side-quest-wrap">
      <div class="sq-section-head">📜 Phụ Tuyến · ${entries.length} NPC ${pack.cityName}</div>
      <div class="side-quest-list">
        ${entries.map(({ npcId, s }) => {
          const art=cityNpcIdentity(pack.zoneId,npcId);
          const meta = art || VILLAGE_NPCS_META[npcId] || { roleColor: '#ffe3a0' };
          if (s.doneAll) {
            return `<div class="side-quest-card is-done">
              <div class="sq-top"><b style="color:${meta.roleColor}">${art?"["+art.role+"]":s.def.role} ${art?.name||s.def.npcName}</b><span class="sq-step">Hoàn tất ${s.total}/${s.total}</span></div>
              <small>Đã hoàn thành toàn bộ chuỗi nhiệm vụ phụ của ${art?.name||s.def.npcName}.</small>
            </div>`;
          }
          const pct = Math.max(0, Math.min(100, Math.round((s.progress / s.quest.goal) * 100)));
          return `<div class="side-quest-card ${s.ready ? 'is-ready' : ''}">
            <div class="sq-top">
              <b style="color:${meta.roleColor}">${art?"["+art.role+"]":s.def.role} ${art?.name||s.def.npcName}</b>
              <span class="sq-step">Bước ${s.index}/${s.total}</span>
            </div>
            <div class="sq-title">${s.quest.title} (${formatNumber(s.progress)}/${formatNumber(s.quest.goal)})</div>
            <small>${s.quest.desc}</small>
            <div class="sq-bar"><i style="width:${pct}%"></i></div>
            <div class="sq-foot">
              <div class="sq-rewards">${rewardChips(s.quest)}</div>
              <button type="button" class="sq-claim-btn" data-sq-claim="${npcId}" data-sq-zone="${pack.zoneId}" ${s.ready ? '' : 'disabled'}>${s.ready ? 'Nhận Thưởng' : 'Đang làm'}</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderNpcDialogModal({ world, npcId, zoneId = 'village', bodyEl, titleEl, closeModal, onRefreshHud, openModalType }) {
  const p = world.profile;
  const pack = getCityQuestPack(zoneId);
  const art=cityNpcIdentity(zoneId,npcId);
  const original=pack.npcs[npcId];
  const def=original&&art?{...original,npcName:art.name,role:'['+art.role+']'}:original;
  const meta = art || VILLAGE_NPCS_META[npcId] || { role: '', roleColor: '#ffe3a0', title: npcId, modal: 'cultivation' };
  const refresh=()=>renderNpcDialogModal({world,npcId,zoneId,bodyEl,titleEl,closeModal,onRefreshHud,openModalType});
  const localOrders=renderCityNpcOrders(p,zoneId,npcId);
  if (!def) {
    if(art){
      titleEl.textContent=art.name+' · '+pack.cityName;
      bodyEl.innerHTML=`<div class="npc-dialog-card"><div class="npc-dialog-head city-npc-head"><img class="city-npc-portrait" src="${art.src}" alt=""><div><span class="npc-role-pill" style="color:${art.roleColor}">${art.role}</span><h3>${art.name}</h3></div></div><p class="npc-greeting">Chào đạo hữu! Ta phụ trách công việc tại ${pack.cityName}. Hãy nhận lệnh và trở về báo cáo khi hoàn thành.</p>${localOrders}<div class="npc-dialog-actions"><button id="city-npc-service" class="npc-service-btn">${npcId==='merchant'?'Mở hành trang':'Bảng nhiệm vụ'}</button></div></div>`;
      bodyEl.querySelector('#city-npc-service').onclick=()=>openModalType(npcId==='merchant'?'bag':'quests');
      bindCityOrders({world,bodyEl,closeModal,onRefreshHud,rerender:refresh,npcId});return;
    }
    openModalType(meta.modal || 'cultivation');
    return;
  }
  titleEl.textContent = `${def.npcName} · ${pack.cityName}`;
  const s = getActiveNpcSideQuest(p, npcId, pack.zoneId);
  const pct = s.doneAll ? 100 : Math.max(0, Math.min(100, Math.round((s.progress / s.quest.goal) * 100)));

  bodyEl.innerHTML = `
    <div class="npc-dialog-card ${pack.zoneId === 'demonCity' ? 'is-demon' : ''}">
      <div class="npc-dialog-head ${art?'city-npc-head':''}">
        ${art?`<img class="city-npc-portrait" src="${art.src}" alt="">`:''}
        <span class="npc-role-pill" style="color:${meta.roleColor};border-color:${meta.roleColor}">${def.role}</span>
        <h3>${def.npcName}</h3>
      </div>
      <p class="npc-greeting">“${def.greeting}”</p>
      <div class="side-quest-card ${s.ready ? 'is-ready' : ''} ${s.doneAll ? 'is-done' : ''}">
        <div class="sq-top">
          <b>Nhiệm Vụ Phụ · ${pack.cityName}</b>
          <span class="sq-step">${s.doneAll ? `Hoàn tất ${s.total}/${s.total}` : `Bước ${s.index}/${s.total}`}</span>
        </div>
        ${s.doneAll
          ? `<small>Bạn đã hoàn thành toàn bộ chuỗi nhiệm vụ phụ từ ${def.npcName}!</small>`
          : `
            <div class="sq-title">${s.quest.title} (${formatNumber(s.progress)}/${formatNumber(s.quest.goal)})</div>
            <small>${s.quest.desc}</small>
            <div class="sq-bar"><i style="width:${pct}%"></i></div>
            <div class="sq-foot">
              <div class="sq-rewards">${rewardChips(s.quest)}</div>
              <button type="button" class="sq-claim-btn" id="npc-sq-claim" ${s.ready ? '' : 'disabled'}>${s.ready ? 'Nhận Thưởng' : 'Đang làm'}</button>
            </div>
          `}
      </div>
      ${localOrders}
      <div class="npc-dialog-actions">
        <button type="button" class="npc-service-btn" id="npc-open-service">${def.serviceLabel}</button>
        ${npcId === 'swordmaster' ? `<button type="button" class="npc-service-btn is-gold" id="npc-open-arena">⚔️ Đấu Lôi Đài 1v1</button>` : ''}
      </div>
    </div>
  `;

  bodyEl.querySelector('#npc-sq-claim')?.addEventListener('click', () => {
    const res = claimNpcSideQuest(p, npcId, pack.zoneId);
    world.onAlert?.(res.msg);
    onRefreshHud?.();
    renderNpcDialogModal({ world, npcId, zoneId: pack.zoneId, bodyEl, titleEl, closeModal, onRefreshHud, openModalType });
  });
  bodyEl.querySelector('#npc-open-service')?.addEventListener('click', () => {
    openModalType(def.serviceModal || meta.modal || 'cultivation');
  });
  bodyEl.querySelector('#npc-open-arena')?.addEventListener('click', () => {
    openModalType('arena');
  });
  bindCityOrders({world,bodyEl,closeModal,onRefreshHud,rerender:refresh,npcId});
}
