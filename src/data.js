import {appendLegends} from './legends.js';
import {studyStatus,studyRequirement} from './skillProgression.js';
import { FRONTIER, installFrontier } from './frontier.js';
import { SPIRIT_REALM, installSpiritRealm } from './spiritRealm.js';
import { installNextRealms, attachLegacyCatalog, scaledSpawnStats, NEXT_REALM_MAPS, NEXT_MONSTERS, WORLD_LOOT_TABLES, canonicalMapView, rollNextLoot } from './worldCatalog.js';
import { rollGearAffixes, STAT_SCALE } from './gearStats.js';
import {EQUIPMENT_SLOTS,SET_SLOTS,SLOT_NAMES,rarityCap,rollEquipmentRarity,pickEquipmentTemplate,pickStandardSetId} from './equipmentSystem.js';
import { expandHuntingWorld3x } from './extraMonsters.js';
import { installDemonRealm } from './demonRealm.js';
// Game Data: 8 Weapons, Cultivation Realms, 4 Zones, Monsters, Alchemy, Quests & Gift Codes

// Cờ cấu hình tính năng Võ Đài Thử Chiêu (false: ẩn hoàn toàn UI & chặn gọi hàm; KHÔNG ảnh hưởng Lôi Đài 1v1)
export const FEATURE_TEST_ARENA = false;

// Global difficulty & pacing constants (tune freely by hand)
export const BALANCE = {
  MONSTER_HP_MULT: 12.6,
  MONSTER_ATK_MULT: 9.6,
  MONSTER_DEF_MULT: 7.2,
  BOSS_HP_MULT: 25.5,
  BOSS_ATK_MULT: 12.0,
  BOSS_CRIT_RESIST: 0.25,
  BOSS_DMG_RED: 0.20
};

export const DAO_NAME_POOL = [
  'Lăng Nhược Khê', 'Diệp Thanh Vân', 'Mục Trần Phong', 'Tô Mộng Dao',
  'Lâm Vô Nhai', 'Thẩm Băng Ngưng', 'Cố Trường Ca', 'Ninh Tịch Nguyệt',
  'Hàn Lập Huyền', 'Bạch Chỉ Hạc'
];

export const WEAPONS = {
  sword: {
    id: 'sword',
    name: 'Thanh Từ Kiếm',
    school: 'Kiếm Tu · Kim',
    elem: 'Kim',
    icon: '⚔️',
    color: '#7ef9ff',
    range: 92,
    atkCd: 0.42,
    mult: 1.0,
    desc: 'Công thủ cân bằng, kiếm khí xuyên phá và gọi Tử Điện.',
    skills: [
      { id: 's1', name: 'Cô Phong Nhất Kiếm', icon: '🗡', pxIcon: 'sword', cd: 2.5, mp: 10, power: 1.65, radius: 105, type: 'cone', color: '#86f9ff' },
      { id: 's2', name: 'Tinh Hà Kiếm Vũ', icon: '✨', pxIcon: 'frost', cd: 5.5, mp: 20, power: 2.25, radius: 130, type: 'aoe', color: '#58d8ff' },
      { id: 's3', name: 'Tử Điện Thiên Phạt', icon: '⚡', pxIcon: 'lightning', cd: 8.0, mp: 28, power: 2.8, radius: 115, type: 'lightning', slow: 2.0, color: '#c89bff' },
      { id: 's4', name: 'Vạn Kiếm Quy Tông', icon: '🐉', pxIcon: 'swordstorm', cd: 14.0, mp: 45, power: 4.1, radius: 165, type: 'aoe', color: '#ffe37a' }
    ]
  },
  blade: {
    id: 'blade',
    name: 'Xích Sa Đao',
    school: 'Đao Tu · Hỏa',
    elem: 'Hỏa',
    icon: '🔪',
    color: '#ff8a47',
    range: 86,
    atkCd: 0.48,
    mult: 1.15,
    desc: 'Chém rộng uy lực lớn, thiêu đốt yêu thú diện rộng.',
    skills: [
      { id: 'b1', name: 'Liệt Diễm Trảm', icon: '🔥', pxIcon: 'fire', cd: 2.6, mp: 12, power: 1.85, radius: 110, type: 'cone', color: '#ff7038' },
      { id: 'b2', name: 'Phần Thiên Đao Ba', icon: '🌊', pxIcon: 'fire', cd: 5.5, mp: 22, power: 2.4, radius: 145, type: 'proj', color: '#ff9642' },
      { id: 'b3', name: 'Cuồng Đao Đoạt Mệnh', icon: '💥', pxIcon: 'lightning', cd: 8.5, mp: 30, power: 3.1, radius: 120, type: 'aoe', color: '#ff4936' },
      { id: 'b4', name: 'Viêm Long Phá Trận', icon: '🐲', pxIcon: 'swordstorm', cd: 14.5, mp: 48, power: 4.4, radius: 175, type: 'aoe', color: '#ffc052' }
    ]
  },
  staff: {
    id: 'staff',
    name: 'Lưu Huỳnh Trượng',
    school: 'Pháp Tu · Thủy',
    elem: 'Thủy',
    icon: '🪄',
    color: '#6ce8ff',
    range: 175,
    atkCd: 0.52,
    mult: 0.96,
    desc: 'Đánh xa, làm chậm hàn sương và có chiêu tự hồi linh lực/máu.',
    skills: [
      { id: 'st1', name: 'Hàn Sương Cầu', icon: '❄️', pxIcon: 'frost', cd: 2.2, mp: 10, power: 1.6, radius: 195, type: 'proj', slow: 2.0, color: '#80f1ff' },
      { id: 'st2', name: 'Băng Phong Trận', icon: '💠', pxIcon: 'jade', cd: 6.0, mp: 22, power: 2.3, radius: 145, type: 'aoe', slow: 2.5, color: '#45c7ff' },
      { id: 'st3', name: 'Thủy Linh Hộ Thể', icon: '💧', pxIcon: 'potion', cd: 9.0, mp: 24, power: 1.2, radius: 110, type: 'heal', healPct: 0.22, color: '#6dffcf' },
      { id: 'st4', name: 'Cửu Thiên Băng Vẫn', icon: '☄️', pxIcon: 'lightning', cd: 14.0, mp: 45, power: 4.0, radius: 170, type: 'aoe', slow: 3.0, color: '#b5f7ff' }
    ]
  },
  bow: {
    id: 'bow',
    name: 'Thanh Kinh Cung',
    school: 'Xạ Tu · Mộc',
    elem: 'Mộc',
    icon: '🏹',
    color: '#7cff8f',
    range: 205,
    atkCd: 0.38,
    mult: 0.92,
    desc: 'Tầm xa vượt trội, tốc độ bắn nhanh kèm độc tiễn.',
    skills: [
      { id: 'bo1', name: 'Xuyên Vân Tiễn', icon: '🏹', pxIcon: 'sword', cd: 2.0, mp: 8, power: 1.65, radius: 220, type: 'proj', color: '#87ff94' },
      { id: 'bo2', name: 'Độc Kinh Mưa Tên', icon: '🌿', pxIcon: 'cauldron', cd: 5.2, mp: 18, power: 2.35, radius: 150, type: 'aoe', color: '#5be36b' },
      { id: 'bo3', name: 'Liên Hoàn Tam Tiễn', icon: '🎯', pxIcon: 'fire', cd: 7.0, mp: 24, power: 2.85, radius: 220, type: 'proj', color: '#c4ff6e' },
      { id: 'bo4', name: 'Vạn Tiễn Tề Phát', icon: '🌟', pxIcon: 'swordstorm', cd: 13.5, mp: 42, power: 4.0, radius: 185, type: 'aoe', color: '#a3ffbe' }
    ]
  },
  spear: {
    id: 'spear',
    name: 'Đan Anh Thương',
    school: 'Thương Tu · Phong',
    elem: 'Phong',
    icon: '🔱',
    color: '#9bf5d4',
    range: 112,
    atkCd: 0.44,
    mult: 1.08,
    desc: 'Đâm xuyên tầm trung, cơ động cao và phá giáp yêu thú.',
    skills: [
      { id: 'sp1', name: 'Long Xà Đột Kích', icon: '🔱', pxIcon: 'sword', cd: 2.4, mp: 10, power: 1.75, radius: 135, type: 'cone', color: '#9cfce3' },
      { id: 'sp2', name: 'Xoáy Thương Hoành Tảo', icon: '🌀', pxIcon: 'cultivate', cd: 5.0, mp: 20, power: 2.35, radius: 135, type: 'aoe', color: '#61e6c9' },
      { id: 'sp3', name: 'Phá Giáp Nhất Thương', icon: '💫', pxIcon: 'fire', cd: 7.5, mp: 26, power: 3.0, radius: 130, type: 'cone', color: '#ffe57f' },
      { id: 'sp4', name: 'Thương Phá Thương Khung', icon: '🌩', pxIcon: 'lightning', cd: 14.0, mp: 45, power: 4.25, radius: 165, type: 'lightning', color: '#78fff2' }
    ]
  },
  umbrella: {
    id: 'umbrella',
    name: 'Yên Vũ Tán',
    school: 'Tán Tu · Vũ',
    elem: 'Vũ',
    icon: '☂️',
    color: '#88d4ff',
    range: 135,
    atkCd: 0.45,
    mult: 1.0,
    desc: 'Xoay tán hoa vũ đa mục tiêu, vừa đánh vừa hồi phục.',
    skills: [
      { id: 'um1', name: 'Yên Vũ Phi Hoa', icon: '🌸', pxIcon: 'frost', cd: 2.3, mp: 10, power: 1.6, radius: 150, type: 'proj', color: '#ffa8cf' },
      { id: 'um2', name: 'Bích Ba Tán Thuẫn', icon: '🛡️', pxIcon: 'potion', cd: 7.5, mp: 20, power: 1.4, radius: 120, type: 'heal', healPct: 0.2, color: '#6df5df' },
      { id: 'um3', name: 'Xoay Tán Cuồng Vũ', icon: '☂️', pxIcon: 'cultivate', cd: 6.5, mp: 24, power: 2.65, radius: 145, type: 'aoe', color: '#7cc7ff' },
      { id: 'um4', name: 'Mưa Hoa Rơi Lệ', icon: '🌺', pxIcon: 'swordstorm', cd: 13.5, mp: 44, power: 3.95, radius: 175, type: 'aoe', color: '#ff8ec2' }
    ]
  },
  brush: {
    id: 'brush',
    name: 'Lưu Vân Bút',
    school: 'Văn Tu · Mặc',
    elem: 'Mặc',
    icon: '🖌️',
    color: '#d4dcff',
    range: 160,
    atkCd: 0.47,
    mult: 1.03,
    desc: 'Họa phù trấn áp và khống chế làm chậm kẻ địch.',
    skills: [
      { id: 'br1', name: 'Mặc Vận Khai Sơn', icon: '🖋️', pxIcon: 'scroll', cd: 2.4, mp: 11, power: 1.7, radius: 165, type: 'proj', color: '#b7c7ff' },
      { id: 'br2', name: 'Phong Ấn Phù', icon: '📜', pxIcon: 'jade', cd: 6.0, mp: 22, power: 2.3, radius: 135, type: 'aoe', slow: 2.6, color: '#ffd975' },
      { id: 'br3', name: 'Long Phi Phượng Vũ', icon: '🐉', pxIcon: 'lightning', cd: 8.0, mp: 28, power: 2.95, radius: 145, type: 'cone', color: '#e8efff' },
      { id: 'br4', name: 'Giang Sơn Họa Quyển', icon: '🖼️', pxIcon: 'swordstorm', cd: 14.0, mp: 46, power: 4.15, radius: 180, type: 'aoe', slow: 2.5, color: '#8ef5e4' }
    ]
  },
  scythe: {
    id: 'scythe',
    name: 'Mộ Hà Liêm',
    school: 'Ma Đạo · Huyết',
    elem: 'Huyết',
    icon: '🌙',
    color: '#ff5d78',
    range: 96,
    atkCd: 0.45,
    mult: 1.18,
    desc: 'Binh khí Ma Đạo, sát thương cao và hút sinh lực từ địch.',
    skills: [
      { id: 'sc1', name: 'Huyết Nguyệt Trảm', icon: '🌙', pxIcon: 'fire', cd: 2.5, mp: 12, power: 1.85, radius: 115, type: 'cone', healPct: 0.05, color: '#ff5972' },
      { id: 'sc2', name: 'Hút Hồn Liêm', icon: '🩸', pxIcon: 'potion', cd: 6.5, mp: 22, power: 2.3, radius: 135, type: 'aoe', healPct: 0.14, color: '#e63252' },
      { id: 'sc3', name: 'Huyết Hải Cuồng Triều', icon: '💢', pxIcon: 'lightning', cd: 8.0, mp: 28, power: 3.0, radius: 145, type: 'aoe', color: '#ff708c' },
      { id: 'sc4', name: 'Tu La Đoạt Hồn', icon: '👹', pxIcon: 'swordstorm', cd: 14.5, mp: 48, power: 4.5, radius: 175, type: 'aoe', healPct: 0.2, color: '#ff2e4d' }
    ]
  },
  fist: {
    id: 'fist',
    name: 'Bàn Sơn Quyền Sáo',
    school: 'Quyền Tu · Thổ',
    elem: 'Thổ',
    icon: '👊',
    color: '#e5b363',
    range: 78,
    atkCd: 0.37,
    mult: 1.12,
    desc: 'Cận chiến cương mãnh, chấn động mặt đất làm chậm và hộ thân.',
    skills: [
      { id: 'fi1', name: 'Hỗn Nguyên Quyền', icon: '👊', pxIcon: 'fire', cd: 2.1, mp: 9, power: 1.7, radius: 95, type: 'cone', color: '#f0be6e' },
      { id: 'fi2', name: 'Bàn Sơn Chấn Địa', icon: '🪨', pxIcon: 'cultivate', cd: 5.5, mp: 20, power: 2.4, radius: 135, type: 'aoe', slow: 2.4, color: '#d49d4a' },
      { id: 'fi3', name: 'Thổ Linh Kim Chung', icon: '🛡️', pxIcon: 'potion', cd: 8.5, mp: 22, power: 1.4, radius: 110, type: 'heal', healPct: 0.24, color: '#ffd97d' },
      { id: 'fi4', name: 'Vạn Nhạc Quyền Phong', icon: '⛰️', pxIcon: 'swordstorm', cd: 13.5, mp: 44, power: 4.2, radius: 165, type: 'aoe', slow: 2.5, color: '#ffcf6b' }
    ]
  },
  fan: {
    id: 'fan',
    name: 'Đào Hoa Phiến',
    school: 'Phiến Tu · Phong',
    elem: 'Phong',
    icon: '🪭',
    color: '#ffa8cf',
    range: 155,
    atkCd: 0.42,
    mult: 0.98,
    desc: 'Cuồng phong đào hoa tấn công tầm trung kèm hồi phục nhẹ.',
    skills: [
      { id: 'fa1', name: 'Phiến Vũ Xuân Phong', icon: '🌸', pxIcon: 'frost', cd: 2.2, mp: 10, power: 1.6, radius: 165, type: 'proj', color: '#ffb5d8' },
      { id: 'fa2', name: 'Đào Hoa Toàn Phong', icon: '🌀', pxIcon: 'cultivate', cd: 5.2, mp: 20, power: 2.35, radius: 145, type: 'aoe', color: '#78ffe8' },
      { id: 'fa3', name: 'Thanh Phong Trợ Thân', icon: '🍃', pxIcon: 'potion', cd: 8.0, mp: 20, power: 1.3, radius: 120, type: 'heal', healPct: 0.18, color: '#8effc9' },
      { id: 'fa4', name: 'Vạn Hoa Tụ Phong', icon: '🌺', pxIcon: 'swordstorm', cd: 13.5, mp: 44, power: 4.05, radius: 175, type: 'aoe', color: '#ff96c8' }
    ]
  },
  zither: {
    id: 'zither',
    name: 'Xích Hà Cầm',
    school: 'Âm Tu · Hỏa',
    elem: 'Hỏa',
    icon: '🎵',
    color: '#ff9b54',
    range: 185,
    atkCd: 0.46,
    mult: 1.0,
    desc: 'Khúc nhạc hỏa diễm lan tỏa sóng âm gây bỏng diện rộng.',
    skills: [
      { id: 'zi1', name: 'Xích Hà Huyền Âm', icon: '🎵', pxIcon: 'fire', cd: 2.3, mp: 10, power: 1.65, radius: 195, type: 'proj', color: '#ff8e54' },
      { id: 'zi2', name: 'Viêm Ba Cộng Hưởng', icon: '🔥', pxIcon: 'cultivate', cd: 5.5, mp: 22, power: 2.4, radius: 155, type: 'aoe', color: '#ff6d3b' },
      { id: 'zi3', name: 'Phượng Minh Cửu Thiên', icon: '🐦', pxIcon: 'lightning', cd: 8.0, mp: 26, power: 2.9, radius: 145, type: 'lightning', color: '#ffd06b' },
      { id: 'zi4', name: 'Phần Thiên Tuyệt Khúc', icon: '☀️', pxIcon: 'swordstorm', cd: 14.0, mp: 46, power: 4.3, radius: 180, type: 'aoe', color: '#ffb84d' }
    ]
  },
  banner: {
    id: 'banner',
    name: 'Dạ Độ Hồn Phiên',
    school: 'Ma Đạo · Âm',
    elem: 'Âm',
    icon: '🏴',
    color: '#a38bff',
    range: 165,
    atkCd: 0.48,
    mult: 1.06,
    desc: 'Hồn phiên Ma Đạo triệu gọi âm phong khống chế quần địch.',
    skills: [
      { id: 'ba1', name: 'Âm Hồn Quấn Thân', icon: '👻', pxIcon: 'frost', cd: 2.4, mp: 11, power: 1.7, radius: 175, type: 'proj', slow: 2.2, color: '#b49eff' },
      { id: 'ba2', name: 'U Minh Chiêu Hồn', icon: '🌫️', pxIcon: 'cauldron', cd: 5.8, mp: 22, power: 2.4, radius: 150, type: 'aoe', slow: 2.5, color: '#8f6eff' },
      { id: 'ba3', name: 'Vạn Quỷ Phệ Tâm', icon: '💀', pxIcon: 'potion', cd: 8.5, mp: 26, power: 2.8, radius: 140, type: 'aoe', healPct: 0.14, color: '#c48aff' },
      { id: 'ba4', name: 'Hoàng Tuyền Đạo Trận', icon: '🌑', pxIcon: 'lightning', cd: 14.5, mp: 48, power: 4.4, radius: 180, type: 'aoe', slow: 3.0, color: '#e0b8ff' }
    ]
  },
  claw: {
    id: 'claw',
    name: 'Tử Điệp Trảo',
    school: 'Ma Đạo · Sát',
    elem: 'Sát',
    icon: '🦅',
    color: '#e663ff',
    range: 84,
    atkCd: 0.32,
    mult: 1.16,
    desc: 'Song trảo Ma Đạo tốc độ đánh cực nhanh, bạo kích liên hoàn.',
    skills: [
      { id: 'cl1', name: 'Tử Điệp Đoạt Mệnh', icon: '🦋', pxIcon: 'sword', cd: 1.9, mp: 8, power: 1.65, radius: 105, type: 'cone', color: '#eb75ff' },
      { id: 'cl2', name: 'Sát Khí Tung Hoành', icon: '⚡', pxIcon: 'lightning', cd: 4.8, mp: 18, power: 2.35, radius: 125, type: 'aoe', color: '#c94dff' },
      { id: 'cl3', name: 'Ảo Ảnh Liên Trảm', icon: '💢', pxIcon: 'fire', cd: 7.0, mp: 24, power: 3.05, radius: 120, type: 'cone', healPct: 0.08, color: '#ff66b8' },
      { id: 'cl4', name: 'Huyết Điệp Tuyệt Sát', icon: '🩸', pxIcon: 'swordstorm', cd: 13.0, mp: 44, power: 4.45, radius: 170, type: 'aoe', healPct: 0.15, color: '#ff5294' }
    ]
  }
};

// Original advanced techniques: [name, form, power, radius, utility, description].
const advanced = {
  sword: [
    ['Lưu Tinh Kiếm Lộ','line',4.6,245,{slow:1.5},'Kiếm khí xuyên dọc một đường, làm chậm kẻ trúng đòn.'],
    ['Thiên Hà Kiếm Giới','orbit',5.5,185,{slow:2},'Kiếm quang kết thành vòng, chém mọi yêu thú quanh tâm trận.']
  ],
  blade: [
    ['Hỏa Nham Bạo Trảm','fan',5.0,165,{},'Đao khí hình quạt bùng cháy trước mặt.'],
    ['Huyền Lô Địa Hỏa','field',5.8,190,{slow:1.6},'Mở lò lửa dưới chân mục tiêu, địa hỏa lan ra.']
  ],
  staff: [
    ['Băng Tâm Hộ Mạch','guard',3.4,145,{healPct:.18,guard:1.3,slow:2},'Hồi sinh lực, hộ thân ngắn và đẩy lùi hàn khí.'],
    ['Tuyết Vực Tinh Trụ','field',5.0,205,{slow:4},'Băng trụ bao phủ chiến trường, làm chậm diện rộng.']
  ],
  bow: [
    ['Lục Ảnh Thanh Vũ','chain',4.3,265,{maxTargets:4},'Tiễn khí truy kích tối đa bốn yêu thú.'],
    ['Mộc Tinh Xuyên Dạ','line',6.2,310,{width:38},'Mũi tên linh mộc xuyên thẳng với tầm cực xa.']
  ],
  spear: [
    ['Phong Mạch Liên Thương','line',4.9,225,{width:58},'Thương khí xoắn xuyên nhiều mục tiêu trên một đường.'],
    ['Vân Long Hộ Trận','orbit',5.3,175,{guard:.8},'Thương ảnh xoay quanh người, bảo hộ thoáng chốc.']
  ],
  umbrella: [
    ['Hoa Vũ Tàng Phong','guard',3.0,150,{healPct:.22,guard:1.4},'Tán hoa bảo hộ, hồi sinh lực và gây sát thương gần.'],
    ['Lam Vũ Liên Hoa','field',4.9,195,{slow:3,healPct:.1},'Mưa hoa tạo trận làm chậm và hồi một phần sinh lực.']
  ],
  brush: [
    ['Mặc Ấn Tỏa Linh','field',4.3,170,{slow:3.2},'Phù văn mực khóa chân cả một vùng.'],
    ['Thiên Thư Huyễn Mặc','chain',5.5,240,{maxTargets:6,slow:2},'Linh phù liên kết và phong tỏa tối đa sáu mục tiêu.']
  ],
  scythe: [
    ['Huyết Ảnh Đoạt Mạch','fan',4.7,155,{leech:.14},'Liêm khí quét rộng, hút sinh lực từ sát thương gây ra.'],
    ['Xích Nguyệt Luân Vũ','orbit',5.6,185,{leech:.22},'Vòng liêm đỏ hút sinh lực từ nhóm yêu thú.']
  ],
  fist: [
    ['Thạch Tâm Chấn Mạch','guard',4.0,135,{guard:1.8,slow:2.3},'Cường hóa hộ thể, chấn động mặt đất.'],
    ['Sơn Linh Phá Địa','field',5.8,165,{slow:3},'Quyền kình tạo chấn địa diện rộng.']
  ],
  fan: [
    ['Xuân Lam Tụ Phong','fan',4.2,195,{slow:2},'Luồng gió đào hoa quét hình quạt.'],
    ['Vân Hoa Thiên Luân','orbit',5.0,200,{healPct:.16},'Lốc hoa bao quanh, hồi một phần sinh lực.']
  ],
  zither: [
    ['Hỏa Âm Liên Chấn','chain',4.4,235,{maxTargets:5},'Sóng âm dội liên tiếp giữa năm mục tiêu.'],
    ['Tinh Diễm Hòa Âm','field',5.4,215,{slow:2.5},'Sóng âm rực lửa lan nhiều vòng đồng tâm.']
  ],
  banner: [
    ['U Vân Kết Phách','chain',4.4,230,{maxTargets:5,slow:2},'Hồn khí liên kết và làm chậm năm mục tiêu.'],
    ['Dạ Vụ Linh Uyên','field',5.5,210,{leech:.13,slow:3},'Âm vực phủ mục tiêu, rút sinh lực.']
  ],
  claw: [
    ['Tử Vân Song Ảnh','fan',4.8,145,{leech:.1},'Hai luồng trảo khí cắt theo hình quạt.'],
    ['Huyễn Trảo Toái Tinh','chain',6.0,195,{maxTargets:4,leech:.12},'Trảo ảnh truy kích liên hoàn tối đa bốn yêu thú.']
  ]
};
for (const [weaponId, entries] of Object.entries(advanced)) {
  const w = WEAPONS[weaponId];
  const icons = {line:'sword',fan:'fire',field:'jade',orbit:'swordstorm',chain:'lightning',guard:'potion'};
  entries.forEach(([name,form,power,radius,utility,desc], i) => {
    w.skills.push({id:weaponId+'-asc-'+(i+1),name,form,type:'advanced',pxIcon:icons[form],
      color:w.color,cd:i?25:17,mp:i?56:36,power,radius,desc,
      minRealm:i?5:2,minMastery:i?5:3,...utility});
  });
}
appendLegends(WEAPONS);
export function skillUnlocked(profile, skill, weaponId = profile.weaponId) {
 const study=studyStatus(profile,skill,weaponId);if(study)return study.unlocked;
 const realm=profile.realmIdx>=skill.minRealm, mastery=(profile.mastery?.[weaponId]?.level||1)>=skill.minMastery;
 return !skill.minRealm || (skill.requireBoth?realm&&mastery:realm||mastery);
}
export function skillRequirement(skill,profile=null,weaponId=profile?.weaponId) {
 if(profile){const requirement=studyRequirement(profile,skill,weaponId);if(requirement)return requirement;}
 const names={2:'Luyện Khí · Tầng 3',5:'Trúc Cơ · Sơ Kỳ',7:'Trúc Cơ · Hậu Kỳ',8:'Kết Đan · Kim Đan',9:'Nguyên Anh · Sơ Thành',10:'Hóa Thần · Đỉnh Phong'};
 return skill.minRealm?(names[skill.minRealm]||'Cảnh giới '+skill.minRealm)+(skill.requireBoth?' và ':' hoặc ')+'thuần thục tầng '+skill.minMastery:'';
}

export const REALMS = [
  { id: 0, name: 'Luyện Khí · Tầng 1', xpCap: 800, hp: 0, mp: 0, atk: 0, def: 0, tribulation: false },
  { id: 1, name: 'Luyện Khí · Tầng 2', xpCap: 1500, hp: 220, mp: 25, atk: 12, def: 5, tribulation: false },
  { id: 2, name: 'Luyện Khí · Tầng 3', xpCap: 2500, hp: 460, mp: 50, atk: 26, def: 10, tribulation: false },
  { id: 3, name: 'Luyện Khí · Tầng 5', xpCap: 5400, hp: 820, mp: 85, atk: 46, def: 18, tribulation: false },
  { id: 4, name: 'Luyện Khí · Viên Mãn', xpCap: 8500, hp: 1250, mp: 120, atk: 70, def: 26, tribulation: true },
  { id: 5, name: 'Trúc Cơ · Sơ Kỳ', xpCap: 14000, hp: 2100, mp: 190, atk: 115, def: 42, tribulation: false },
  { id: 6, name: 'Trúc Cơ · Trung Kỳ', xpCap: 21500, hp: 3100, mp: 260, atk: 165, def: 60, tribulation: false },
  { id: 7, name: 'Trúc Cơ · Hậu Kỳ', xpCap: 32000, hp: 4400, mp: 340, atk: 225, def: 82, tribulation: true },
  { id: 8, name: 'Kết Đan · Kim Đan', xpCap: 52000, hp: 6800, mp: 480, atk: 330, def: 118, tribulation: true },
  { id: 9, name: 'Nguyên Anh · Sơ Thành', xpCap: 85000, hp: 10500, mp: 700, atk: 490, def: 170, tribulation: true },
  { id: 10, name: 'Hóa Thần · Đỉnh Phong', xpCap: 175000, hp: 16000, mp: 1000, atk: 740, def: 250, tribulation: true },
  { id: 11, name: 'Luyện Hư · Cửu Chuyển', xpCap: 280000, hp: 25000, mp: 1450, atk: 1180, def: 380, tribulation: true },
  { id: 12, name: 'Hợp Thể · Thiên Nhất', xpCap: 450000, hp: 38000, mp: 1950, atk: 1790, def: 560, tribulation: true },
  { id: 13, name: 'Đại Thừa · Viên Mãn', xpCap: 720000, hp: 56000, mp: 2700, atk: 2690, def: 810, tribulation: true },
  { id: 14, name: 'Phi Thăng · Chân Tiên', xpCap: 1200000, hp: 80000, mp: 3600, atk: 3900, def: 1150, tribulation: false }
];

export const WUXING_ORBS = [
  { id: 'kim', name: 'Kim Linh Châu', stat: 'atk', perLv: 10, color: '#ffe07d', icon: '🟡' },
  { id: 'moc', name: 'Mộc Linh Châu', stat: 'hp', perLv: 140, color: '#63eb8e', icon: '🟢' },
  { id: 'thuy', name: 'Thủy Linh Châu', stat: 'mp', perLv: 22, color: '#61c8ff', icon: '🔵' },
  { id: 'hoa', name: 'Hỏa Linh Châu', stat: 'crit', perLv: 1.5, color: '#ff704a', icon: '🔴' },
  { id: 'tho', name: 'Thổ Linh Châu', stat: 'def', perLv: 6, color: '#d4a36a', icon: '🟤' }
];

const SAFE_W = 1800;
const SAFE_H = 2100;
const WILD_W = 2100;
const WILD_H = 2400;

export const ZONES = {
  village: {
    id: 'village',
    name: 'Làng Thê Hà',
    tier: 'An Toàn · Tân Thủ',
    weather: 'Ban Ngày · Thanh Minh',
    baseMap: 'village',
    filter: '',
    mapPos: { x: 15, y: 55 },
    links: ['city', 'pine', 'marsh'],
    safe: true,
    w: 1800,
    h: 1800,
    ground: '#4a5f42',
    pathColor: '#7a6349',
    spawn: { x: 900, y: 950 },
    portals: [
      { x: 1690, y: 900, target: 'pine', label: 'Đông Kiều → Thính Tùng Nguyên', tx: 170, ty: 1200 },
      { x: 900, y: 95, target: 'tea', label: 'Bắc Đạo → Vụ Trà Bình', tx: 1050, ty: 2220 },
      { x: 110, y: 900, target: 'marsh', label: 'Tây Độ → Thoa Y Trạch', tx: 1930, ty: 1200 },
      { x: 1495, y: 195, target: 'trang_vien', label: 'Trang Viên · Linh Điền', tx: 960, ty: 825 }
    ],
    npcs: [
      { id: 'elder', name: 'Tiểu Tuệ · Dẫn Đường', x: 900, y: 745, modal: 'cultivation' },
      { id: 'smith', name: 'Lão Thạch · Thợ Rèn', x: 495, y: 560, modal: 'bag' },
      { id: 'alchemist', name: 'Tô Đường · Dược Sư', x: 1215, y: 515, modal: 'workshop' },
      { id: 'merchant', name: 'Trương Chưởng Quỹ · Thương Nhân', x: 1320, y: 1300, modal: 'bag' },
      { id: 'swordmaster', name: 'Kiếm Sư · Vạn Binh Các', x: 365, y: 1215, modal: 'weapons' },
      { id: 'chief', name: 'Thôn Trưởng · Trưởng Làng', x: 900, y: 1525, modal: 'quests' }
    ],
    props: [
      { kind: 'portal', x: 900, y: 900, label: 'Truyền Tống Trận' },
      { kind: 'herb', x: 640, y: 1180, herbId: 'herb1' },
      { kind: 'herb', x: 1180, y: 1140, herbId: 'herb1' },
      { kind: 'herb', x: 540, y: 660, herbId: 'herb1' },
      { kind: 'herb', x: 1280, y: 660, herbId: 'herb1' }
    ],
    spawns: []
  },
  tea: {
    id: 'tea',
    name: 'Vụ Trà Bình',
    tier: 'Luyện Khí · Sơ~Trung',
    weather: 'Sáng Sớm · Sương Trà',
    baseMap: 'tea',
    fullMapArt: true,
    filter: '',
    mapPos: { x: 16, y: 13 },
    links: ['sakura', 'city'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#425b3d',
    pathColor: '#786649',
    spawn: { x: 1050, y: 2220 },
    portals: [
      { x: 1050, y: 2300, target: 'village', label: '← Hồi Làng Thê Hà', tx: 900, ty: 200 },
      { x: 1990, y: 1200, target: 'sakura', label: 'Đông Đạo → Lạc Anh Giản', tx: 170, ty: 1200 }
    ],
    npcs: [],
    props: [
      { kind: 'herb', x: 520, y: 780, herbId: 'herb1' },
      { kind: 'herb', x: 1480, y: 820, herbId: 'herb1' },
      { kind: 'herb', x: 640, y: 1680, herbId: 'herb1' },
      { kind: 'herb', x: 1560, y: 1660, herbId: 'herb1' }
    ],
    spawns: [
      { kind: 'ape', name: 'Trà Sơn Linh Hầu', lv: 2, hp: 155, atk: 12, xp: 95, jade: 2, count: 20 },
      { kind: 'wolf', name: 'Thanh Phong Lang', lv: 3, hp: 190, atk: 15, xp: 115, jade: 3, count: 14 }
    ]
  },
  pine: {
    id: 'pine',
    name: 'Thính Tùng Nguyên',
    tier: 'Luyện Khí · Sơ~Trung',
    weather: 'Hoàng Hôn · Linh Vũ',
    baseMap: 'pine',
    filter: '',
    mapPos: { x: 35, y: 34 },
    links: ['village', 'sakura', 'town'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#4d4c39',
    pathColor: '#7b5241',
    spawn: { x: 170, y: 1200 },
    portals: [
      { x: 95, y: 1200, target: 'village', label: '← Hồi Làng Thê Hà', tx: 1600, ty: 930 },
      { x: 1050, y: 110, target: 'sakura', label: 'Bắc Đạo → Lạc Anh Giản', tx: 1050, ty: 2220 }
    ],
    npcs: [],
    props: [
      { kind: 'herb', x: 540, y: 680, herbId: 'herb1' },
      { kind: 'herb', x: 1520, y: 740, herbId: 'herb1' },
      { kind: 'herb', x: 680, y: 1720, herbId: 'herb1' },
      { kind: 'herb', x: 1540, y: 1680, herbId: 'herb1' }
    ],
    spawns: [
      { kind: 'wolf', name: 'Sương Lang', lv: 1, hp: 140, atk: 12, xp: 85, jade: 2, count: 20 },
      { kind: 'ape', name: 'Linh Hầu', lv: 3, hp: 210, atk: 17, xp: 125, jade: 3, count: 14 },
      { kind: 'wolfBoss', name: 'Bạch Lang Vương', lv: 5, hp: 825, atk: 31, xp: 520, jade: 18, count: 1, boss: true }
    ]
  },
  marsh: {
    id: 'marsh',
    name: 'Thoa Y Trạch',
    tier: 'Luyện Khí · Trung~Hậu',
    weather: 'Ban Đêm · Linh Vũ',
    baseMap: 'pine',
    filter: 'hue-rotate(125deg) brightness(0.82) saturate(1.1)',
    mapPos: { x: 18, y: 76 },
    links: ['village', 'town', 'gorge'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#2b4744',
    pathColor: '#4a5a52',
    spawn: { x: 1930, y: 1200 },
    portals: [
      { x: 2005, y: 1200, target: 'village', label: '← Làng Thê Hà', tx: 190, ty: 1050 },
      { x: 1050, y: 110, target: 'town', label: 'Bắc Kiều → Chiếu Xuyên Trấn', tx: 900, ty: 1920 }
    ],
    npcs: [],
    props: [
      { kind: 'herb', x: 560, y: 760, herbId: 'herb1' },
      { kind: 'herb', x: 1480, y: 1620, herbId: 'herb2' },
      { kind: 'herb', x: 580, y: 1680, herbId: 'herb2' }
    ],
    spawns: [
      { kind: 'spider', name: 'Đầm Lầy Độc Chu', lv: 4, hp: 280, atk: 21, xp: 175, jade: 4, count: 24 },
      { kind: 'wolfBoss', name: 'Thiên Thoa Trạch Quân', lv: 6, hp: 1050, atk: 37, xp: 680, jade: 24, count: 1, boss: true }
    ]
  },
  sakura: {
    id: 'sakura',
    name: 'Lạc Anh Giản',
    tier: 'Luyện Khí · Hậu~Viên Mãn',
    weather: 'Hoàng Hôn · Hoa Vũ',
    baseMap: 'village',
    filter: 'hue-rotate(-28deg) saturate(1.25)',
    mapPos: { x: 38, y: 12 },
    links: ['tea', 'pine', 'echo'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#52434f',
    pathColor: '#82646b',
    spawn: { x: 1050, y: 2220 },
    portals: [
      { x: 1050, y: 2300, target: 'pine', label: '← Thính Tùng Nguyên', tx: 1050, ty: 200 },
      { x: 2000, y: 1200, target: 'echo', label: 'Đông Động → Hồi Thanh Động', tx: 170, ty: 1200 }
    ],
    npcs: [],
    props: [
      { kind: 'plum', x: 560, y: 740 },
      { kind: 'plum', x: 1520, y: 760 },
      { kind: 'herb', x: 640, y: 1420, herbId: 'herb2' },
      { kind: 'herb', x: 1460, y: 1440, herbId: 'herb2' }
    ],
    spawns: [
      { kind: 'ape', name: 'Hồng Anh Linh Hầu', lv: 6, hp: 720, atk: 54, xp: 220, jade: 5, count: 18 },
      { kind: 'bear', name: 'Hoa Lâm Hùng', lv: 7, hp: 1050, atk: 70, xp: 310, jade: 7, count: 12 }
    ]
  },
  echo: {
    id: 'echo',
    name: 'Hồi Thanh Động',
    tier: 'Luyện Khí · Trúc Cơ Sơ',
    weather: 'Động Phủ · Huyền Âm',
    baseMap: 'peak',
    filter: 'hue-rotate(-25deg) brightness(0.9)',
    mapPos: { x: 61, y: 12 },
    links: ['sakura', 'valley'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#253445',
    pathColor: '#3f5063',
    spawn: { x: 170, y: 1200 },
    portals: [
      { x: 95, y: 1200, target: 'sakura', label: '← Lạc Anh Giản', tx: 1920, ty: 1200 },
      { x: 1050, y: 2300, target: 'valley', label: 'Nam Cốc → Đoạn Bi Cốc', tx: 1050, ty: 200 }
    ],
    npcs: [],
    props: [
      { kind: 'herb', x: 580, y: 740, herbId: 'herb2' },
      { kind: 'herb', x: 1480, y: 1640, herbId: 'herb2' }
    ],
    spawns: [
      { kind: 'spider', name: 'Thạch Động Độc Chu', lv: 8, hp: 1180, atk: 78, xp: 340, jade: 7, count: 24 },
      { kind: 'bear', name: 'Âm Vang Thạch Hùng', lv: 9, hp: 2950, atk: 108, xp: 920, jade: 28, count: 1, boss: true }
    ]
  },
  town: {
    id: 'town',
    name: 'Chiếu Xuyên Trấn',
    tier: 'An Toàn · Dịch Trạm',
    weather: 'Ban Ngày · Thanh Minh',
    baseMap: 'town',
    filter: '',
    mapPos: { x: 46, y: 53 },
    links: ['pine', 'marsh', 'valley', 'gorge'],
    safe: true,
    w: SAFE_W,
    h: SAFE_H,
    ground: '#526148',
    pathColor: '#8c7455',
    spawn: { x: 900, y: 1060 },
    portals: [
      { x: 100, y: 930, target: 'marsh', label: 'Tây Kiều → Thoa Y Trạch', tx: 1050, ty: 200 },
      { x: 1700, y: 930, target: 'valley', label: 'Đông Môn → Đoạn Bi Cốc', tx: 170, ty: 1200 }
    ],
    npcs: [
      { id: 'smith', name: 'Thợ Rèn Chiếu Xuyên', title: 'Thợ Rèn Chiếu Xuyên', x: 740, y: 950, modal: 'bag' },
      { id: 'alchemist', name: 'Tô Vận · Dược Quán', title: 'Tô Vận', x: 1060, y: 950, modal: 'workshop' },
      { id: 'merchant', name: 'Chu Đại Quản Sự', title: 'Chu Quản Sự', x: 740, y: 1210, modal: 'bag' },
      { id: 'swordmaster', name: 'Lý Phi Kiếm', title: 'Lý Phi Kiếm', x: 1060, y: 1210, modal: 'weapons' },
      { id: 'chief', name: 'Trấn Trưởng Chiếu Xuyên', title: 'Trấn Trưởng', x: 900, y: 840, modal: 'quests' }
    ],
    props: [
      { kind: 'portal', x: 900, y: 1050, label: 'Dịch Trạm Truyền Tống' },
      { kind: 'herb', x: 840, y: 1380, herbId: 'herb2' }
    ],
    spawns: []
  },
  valley: {
    id: 'valley',
    name: 'Đoạn Bi Cốc',
    tier: 'Trúc Cơ Kỳ',
    weather: 'Đêm Sương · U Minh',
    baseMap: 'pine',
    filter: 'brightness(0.72) hue-rotate(112deg) saturate(0.82)',
    mapPos: { x: 60, y: 34 },
    links: ['echo', 'town', 'ink', 'mine'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#2d3b3e',
    pathColor: '#4e4842',
    spawn: { x: 1050, y: 2220 },
    portals: [
      { x: 1050, y: 2300, target: 'town', label: '← Chiếu Xuyên Trấn', tx: 1600, ty: 1050 },
      { x: 1050, y: 110, target: 'ink', label: 'Thâm Cốc → Trầm Mặc Quật', tx: 1050, ty: 2220 }
    ],
    npcs: [],
    props: [
      { kind: 'herb', x: 560, y: 1580, herbId: 'herb2' },
      { kind: 'herb', x: 1520, y: 740, herbId: 'herb2' }
    ],
    spawns: [
      { kind: 'spider', name: 'Độc Chu', lv: 10, hp: 1480, atk: 88, xp: 420, jade: 9, count: 18 },
      { kind: 'bear', name: 'Hắc Hùng Tinh', lv: 11, hp: 1950, atk: 110, xp: 560, jade: 11, count: 12 },
      { kind: 'bear', name: 'Hắc Hùng Vương', lv: 12, hp: 4600, atk: 145, xp: 1400, jade: 38, count: 1, boss: true }
    ]
  },
  ink: {
    id: 'ink',
    name: 'Trầm Mặc Quật',
    tier: 'Trúc Cơ · Hậu Kỳ',
    weather: 'Mặc Vụ · Âm Phong',
    baseMap: 'peak',
    filter: 'saturate(0.55) brightness(0.84)',
    mapPos: { x: 79, y: 48 },
    links: ['valley', 'lotus', 'mine'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#222630',
    pathColor: '#3d414f',
    spawn: { x: 1050, y: 2220 },
    portals: [
      { x: 1050, y: 2300, target: 'valley', label: '← Đoạn Bi Cốc', tx: 1050, ty: 200 },
      { x: 2000, y: 1200, target: 'mine', label: 'Đông Hầm → Phong Sa Khoáng Tỉnh', tx: 170, ty: 1200 }
    ],
    npcs: [],
    props: [
      { kind: 'herb', x: 560, y: 1020, herbId: 'herb2' },
      { kind: 'herb', x: 1520, y: 1020, herbId: 'herb3' }
    ],
    spawns: [
      { kind: 'skeleton', name: 'Mặc Giáp Khô Lâu', lv: 13, hp: 2500, atk: 135, xp: 680, jade: 13, count: 24 },
      { kind: 'tortoiseBoss', name: 'Trầm Mặc Huyền Tướng', lv: 15, hp: 6400, atk: 180, xp: 1950, jade: 48, count: 1, boss: true }
    ]
  },
  mine: {
    id: 'mine',
    name: 'Phong Sa Khoáng Tỉnh',
    tier: 'Trúc Cơ ~ Kết Đan Sơ',
    weather: 'Phong Sa · Hỏa Khí',
    baseMap: 'peak',
    filter: 'sepia(0.45) hue-rotate(-25deg) saturate(1.3)',
    mapPos: { x: 84, y: 13 },
    links: ['valley', 'ink', 'dragon'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#4a3629',
    pathColor: '#75563f',
    spawn: { x: 170, y: 1200 },
    portals: [
      { x: 95, y: 1200, target: 'ink', label: '← Trầm Mặc Quật', tx: 1920, ty: 1200 },
      { x: 2000, y: 1200, target: 'dragon', label: 'Đông Đỉnh → Long Miên Lĩnh', tx: 170, ty: 1200 }
    ],
    npcs: [],
    props: [
      { kind: 'herb', x: 640, y: 740, herbId: 'herb3' },
      { kind: 'herb', x: 1460, y: 1620, herbId: 'herb3' }
    ],
    spawns: [
      { kind: 'skeleton', name: 'Khoáng Tỉnh Vệ Binh', lv: 15, hp: 3200, atk: 160, xp: 880, jade: 16, count: 24 },
      { kind: 'bear', name: 'Kim Sa Thạch Vương', lv: 17, hp: 7800, atk: 210, xp: 2400, jade: 58, count: 1, boss: true }
    ]
  },
  gorge: {
    id: 'gorge',
    name: 'Nghịch Lưu Hạp',
    tier: 'Giả Đan ~ Kết Đan Sơ',
    weather: 'Thủy Triều · Lôi Vũ',
    baseMap: 'pine',
    filter: 'hue-rotate(155deg) saturate(1.25) brightness(0.86)',
    mapPos: { x: 44, y: 77 },
    links: ['marsh', 'town', 'heart'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#243c4f',
    pathColor: '#456075',
    spawn: { x: 170, y: 1200 },
    portals: [
      { x: 95, y: 1200, target: 'town', label: '← Chiếu Xuyên Trấn', tx: 900, ty: 1920 },
      { x: 2000, y: 1200, target: 'heart', label: 'Đông Đàm → Ngẫu Tâm Quật', tx: 170, ty: 1200 }
    ],
    npcs: [],
    props: [
      { kind: 'herb', x: 580, y: 780, herbId: 'herb3' },
      { kind: 'herb', x: 1480, y: 1620, herbId: 'herb3' }
    ],
    spawns: [
      { kind: 'wolf', name: 'Nghịch Thủy Yêu Lang', lv: 16, hp: 3600, atk: 175, xp: 980, jade: 18, count: 24 },
      { kind: 'tortoiseBoss', name: 'Phản Triều Hà Bá', lv: 18, hp: 9200, atk: 235, xp: 2800, jade: 68, count: 1, boss: true }
    ]
  },
  heart: {
    id: 'heart',
    name: 'Ngẫu Tâm Quật',
    tier: 'Kết Đan · Trung~Hậu Kỳ',
    weather: 'U Thủy · Linh Khí',
    baseMap: 'peak',
    filter: 'hue-rotate(165deg) brightness(0.88)',
    mapPos: { x: 66, y: 78 },
    links: ['gorge', 'lotus'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#1f3342',
    pathColor: '#3a5263',
    spawn: { x: 170, y: 1200 },
    portals: [
      { x: 95, y: 1200, target: 'gorge', label: '← Nghịch Lưu Hạp', tx: 1920, ty: 1200 },
      { x: 1050, y: 110, target: 'lotus', label: 'Bắc Độ → Hồng Liên Độ', tx: 1050, ty: 2220 }
    ],
    npcs: [],
    props: [
      { kind: 'herb', x: 580, y: 820, herbId: 'herb3' },
      { kind: 'herb', x: 1480, y: 1580, herbId: 'herb3' }
    ],
    spawns: [
      { kind: 'spider', name: 'Bích Đàm Ma Chu', lv: 19, hp: 4400, atk: 205, xp: 1250, jade: 22, count: 24 },
      { kind: 'skeleton', name: 'Thủy Phủ Tướng Quân', lv: 21, hp: 11000, atk: 265, xp: 3400, jade: 76, count: 1, boss: true }
    ]
  },
  lotus: {
    id: 'lotus',
    name: 'Hồng Liên Độ',
    tier: 'Kết Đan Kỳ · Bến Yêu Vương',
    weather: 'Huyết Nguyệt · Linh Vũ',
    baseMap: 'village',
    filter: 'hue-rotate(-45deg) saturate(1.4) brightness(0.85)',
    mapPos: { x: 86, y: 65 },
    links: ['ink', 'heart', 'dragon'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#3d222e',
    pathColor: '#663a47',
    spawn: { x: 1050, y: 2220 },
    portals: [
      { x: 1050, y: 2300, target: 'heart', label: '← Ngẫu Tâm Quật', tx: 1050, ty: 200 },
      { x: 1050, y: 110, target: 'dragon', label: 'Bắc Lĩnh → Long Miên Lĩnh', tx: 1050, ty: 2220 }
    ],
    npcs: [],
    props: [
      { kind: 'portal', x: 1050, y: 1200, label: 'Hồng Liên Độ Khẩu' },
      { kind: 'herb', x: 560, y: 1140, herbId: 'herb3' },
      { kind: 'herb', x: 1540, y: 1140, herbId: 'herb3' }
    ],
    spawns: [
      { kind: 'skeleton', name: 'Hồng Liên Khô Lâu', lv: 22, hp: 5400, atk: 235, xp: 1550, jade: 26, count: 24 },
      { kind: 'tortoiseBoss', name: 'Phụ Giang Huyền Ngoan', lv: 25, hp: 14500, atk: 320, xp: 4500, jade: 95, count: 1, boss: true }
    ]
  },
  dragon: {
    id: 'dragon',
    name: 'Long Miên Lĩnh',
    tier: 'Nguyên Anh ~ Hóa Thần',
    weather: 'Bão Lôi · Linh Khí',
    baseMap: 'peak',
    filter: '',
    mapPos: { x: 87, y: 31 },
    links: ['mine', 'lotus', 'city'],
    safe: false,
    w: WILD_W,
    h: WILD_H,
    ground: '#2b3044',
    pathColor: '#48506a',
    spawn: { x: 1050, y: 2220 },
    portals: [
      { x: 1050, y: 2300, target: 'lotus', label: '← Hồng Liên Độ', tx: 1050, ty: 200 },
      { x: 2000, y: 1200, target: 'city', label: 'Đông Thành → Hà Lĩnh Thành', tx: 170, ty: 1050 }
    ],
    npcs: [],
    props: [
      { kind: 'portal', x: 1050, y: 1200, label: 'Cổ Lôi Tế Đàn' },
      { kind: 'herb', x: 560, y: 1140, herbId: 'herb3' },
      { kind: 'herb', x: 1540, y: 1140, herbId: 'herb3' }
    ],
    spawns: [
      { kind: 'skeleton', name: 'Long Vệ Thần Tướng', lv: 26, hp: 7200, atk: 290, xp: 2200, jade: 34, count: 26 },
      { kind: 'tortoiseBoss', name: 'Huyền Quy Yêu Tôn', lv: 30, hp: 22000, atk: 410, xp: 6500, jade: 130, count: 1, boss: true }
    ]
  },
  city: {
    id: 'city',
    name: 'Hà Lĩnh Thành',
    tier: 'Thành Trì · An Toàn',
    weather: 'Ban Ngày · Hoàng Kim',
    baseMap: 'city',
    filter: '',
    mapPos: { x: 13, y: 34 },
    links: ['village', 'tea', 'dragon'],
    safe: true,
    w: SAFE_W,
    h: SAFE_H,
    ground: '#595542',
    pathColor: '#96825c',
    spawn: { x: 900, y: 1060 },
    portals: [
      { x: 900, y: 1990, target: 'village', label: 'Nam Môn → Làng Thê Hà', tx: 900, ty: 200 },
      { x: 100, y: 1050, target: 'dragon', label: 'Tây Trận → Long Miên Lĩnh', tx: 1920, ty: 1200 }
    ],
    npcs: [
      { id: 'smith', name: 'Thành Chủ · Phủ Rèn', title: 'Phủ Rèn', x: 730, y: 950, modal: 'bag' },
      { id: 'alchemist', name: 'Vân Cẩm Các · Dược Sư', title: 'Vân Cẩm Các', x: 1070, y: 950, modal: 'workshop' },
      { id: 'elder', name: 'Thiên Sư · Truyền Đạo', title: 'Thiên Sư', x: 900, y: 825, modal: 'cultivation' },
      { id: 'merchant', name: 'Bảo Các Chưởng Quỹ', title: 'Bảo Các', x: 730, y: 1220, modal: 'bag' },
      { id: 'swordmaster', name: 'Hộ Thành Kiếm Tôn', title: 'Kiếm Tôn', x: 1070, y: 1220, modal: 'weapons' }
    ],
    props: [
      { kind: 'portal', x: 900, y: 1050, label: 'Thành Chủ Truyền Tống Trận' },
      { kind: 'herb', x: 800, y: 1380, herbId: 'herb3' }
    ],
    spawns: []
  }
};

// Expansion: two new explorable zones and a dedicated instance.
Object.assign(ZONES, {
  frost: {
    id:'frost', name:'Hàn Nguyệt Cốc', tier:'Luyện Khí · Trung–Hậu', weather:'Hàn vụ',
    baseMap:'peak',filter:'hue-rotate(18deg) saturate(.55) brightness(1.18)',
    mapPos:{x:32,y:3},links:['tea','ember'],safe:false,w:WILD_W,h:WILD_H,
    ground:'#344e65',pathColor:'#7997a8',spawn:{x:190,y:1200},
    portals:[{x:100,y:1200,target:'tea',label:'Vụ Trà Bình',tx:1800,ty:1200},{x:2000,y:1200,target:'ember',label:'Xích Viêm Sơn',tx:190,ty:1200}],
    npcs:[],props:[{kind:'herb',x:600,y:900,herbId:'herb2'},{kind:'herb',x:1500,y:1500,herbId:'herb2'}],
    spawns:[{kind:'wolf',name:'Hàn Băng Linh Lang',lv:7,hp:880,atk:54,xp:210,jade:5,count:16,variant:'hue-rotate(18deg) brightness(1.1)'},{kind:'wolfBoss',name:'Hàn Nguyệt Lang Vương',lv:9,hp:3500,atk:92,xp:1100,jade:32,count:1,boss:true,variant:'hue-rotate(25deg) saturate(.7)'}]
  },
  ember: {
    id:'ember',name:'Xích Viêm Sơn',tier:'Trúc Cơ · Hậu Kỳ',weather:'Hỏa Vũ',
    baseMap:'peak',filter:'sepia(.65) saturate(1.8) hue-rotate(-18deg) brightness(.85)',
    mapPos:{x:59,y:3},links:['frost','dragon'],safe:false,w:WILD_W,h:WILD_H,
    ground:'#563329',pathColor:'#9d633b',spawn:{x:190,y:1200},
    portals:[{x:100,y:1200,target:'frost',label:'Hàn Nguyệt Cốc',tx:1900,ty:1200},{x:2000,y:1200,target:'dragon',label:'Long Miên Lĩnh',tx:1800,ty:1200}],
    npcs:[],props:[{kind:'herb',x:800,y:760,herbId:'herb3'}],
    spawns:[{kind:'bear',name:'Viêm Nham Yêu Thú',lv:14,hp:2500,atk:122,xp:670,jade:13,count:18,variant:'sepia(.75) saturate(4) hue-rotate(-22deg)'},{kind:'tortoiseBoss',name:'Xích Viêm Nham Vương',lv:16,hp:8500,atk:195,xp:2700,jade:62,count:1,boss:true,variant:'sepia(.9) saturate(5) hue-rotate(-30deg)'}]
  },
  swordTomb: {
    id:'swordTomb',name:'Cổ Mộ Tàng Kiếm',tier:'Phụ bản · 3 đợt',instance:true,
    baseMap:'peak',filter:'hue-rotate(35deg) saturate(.7) brightness(.65)',
    mapPos:{x:48,y:48},links:[],safe:false,w:1200,h:1300,ground:'#252337',pathColor:'#4a445e',
    spawn:{x:600,y:790},portals:[],npcs:[],props:[],spawns:[]
  },
  trang_vien: {
    id:'trang_vien',name:'Trang Viên · Linh Điền',tier:'An Toàn · Dược Viên',instance:true,garden:true,
    weather:'Thanh Minh · Hoa Vũ',
    baseMap:'trang_vien',filter:'',
    mapPos:{x:20,y:58},links:['village'],safe:true,w:1920,h:1080,ground:'#39543c',pathColor:'#8b7b66',
    spawn:{x:960,y:825},
    portals:[{x:960,y:918,target:'village',label:'← Về Làng Thê Hà',tx:1495,ty:290}],
    npcs:[],props:[],spawns:[]
  },
  loi_dai: {
    id:'loi_dai',name:'Lôi Đài Luận Kiếm',tier:'1v1 · Luận Kiếm',instance:true,arena:true,
    weather:'Thanh Minh · Đấu Trường',
    baseMap:'loi_dai',filter:'',
    mapPos:{x:12,y:62},links:['village'],safe:true,w:960,h:680,ground:'#18212b',pathColor:'#484942',
    spawn:{x:260,y:340},
    portals:[],
    npcs:[],props:[],spawns:[]
  }
});
ZONES.tea.links.push('frost');
ZONES.tea.portals.push({x:1050,y:110,target:'frost',label:'Hàn Nguyệt Cốc',tx:190,ty:1200});
ZONES.dragon.links.push('ember');
ZONES.dragon.portals.push({x:100,y:1200,target:'ember',label:'Xích Viêm Sơn',tx:1900,ty:1200});

installFrontier(ZONES);
installSpiritRealm(ZONES);
installNextRealms(ZONES);

// Expand all hunting maps (~2x total area) and boost Mortal Realm monster density
(function expandHuntingMaps(zones, sizeScale, mortalCountScale) {
  const scaledIds = new Set();
  for (const z of Object.values(zones)) {
    if (z.safe || z.instance) continue;
    scaledIds.add(z.id);
    z.w = Math.round(z.w * sizeScale);
    z.h = Math.round(z.h * sizeScale);
    if (z.spawn) {
      z.spawn.x = Math.round(z.spawn.x * sizeScale);
      z.spawn.y = Math.round(z.spawn.y * sizeScale);
    }
    if (Array.isArray(z.portals)) {
      for (const pt of z.portals) {
        pt.x = Math.round(pt.x * sizeScale);
        pt.y = Math.round(pt.y * sizeScale);
      }
    }
    if (Array.isArray(z.props)) {
      for (const pr of z.props) {
        pr.x = Math.round(pr.x * sizeScale);
        pr.y = Math.round(pr.y * sizeScale);
      }
    }
    if (Array.isArray(z.spawns)) {
      const regionSlope = z.spirit ? 1.3 : z.frontier ? 1.15 : 1.0;
      for (const sp of z.spawns) {
        const isBoss = !!sp.boss;
        const scaled = scaledSpawnStats(sp, BALANCE, regionSlope, STAT_SCALE);
        if (typeof sp.hp === 'number') sp.hp = scaled.hp;
        if (typeof sp.atk === 'number') sp.atk = scaled.atk;
        sp.def = scaled.def;
        sp.scaleWithStatScale = true;
        if (isBoss) {
          sp.critResist = BALANCE.BOSS_CRIT_RESIST;
          sp.dmgRed = BALANCE.BOSS_DMG_RED;
        }
        if (!z.frontier && !sp.boss && typeof sp.count === 'number') {
          sp.count = Math.max(sp.count + 1, Math.round(sp.count * mortalCountScale));
        }
      }
    }
  }
  // Keep every incoming portal landing coordinate aligned to scaled destination maps
  for (const z of Object.values(zones)) {
    if (!Array.isArray(z.portals)) continue;
    for (const pt of z.portals) {
      if (scaledIds.has(pt.target)) {
        pt.tx = Math.round(pt.tx * sizeScale);
        pt.ty = Math.round(pt.ty * sizeScale);
      }
    }
  }
})(ZONES, 1.4, 1.75);

// The authored terrain masks cover the cliff/roof/water underneath these old
// markers. Move only the marker to the nearest accessible path (world pixels,
// after map scaling). All destinations, arrival coordinates and IDs are retained.
const PORTAL_PATH_POSITIONS={
  sakura:{pine:[1574,3220],echo:[2800,1648]},
  echo:{sakura:[169,1609],valley:[1392,3151]},
  ink:{valley:[1392,3151],mine:[2764,1609]},
  mine:{ink:[169,1609],dragon:[2764,1609]},
  heart:{gorge:[169,1609],lotus:[1582,154]},
  lotus:{heart:[1574,3220],dragon:[1461,132]},
  dragon:{lotus:[1392,3151],city:[2764,1609],ember:[176,1609]},
  frost:{tea:[176,1609],ember:[2764,1609]},
  ember:{frost:[176,1609],dragon:[2764,1609]}
};
for(const [id,positions] of Object.entries(PORTAL_PATH_POSITIONS))for(const portal of ZONES[id].portals){
  const point=positions[portal.target];if(point){[portal.x,portal.y]=point;}
}

// Safe resting hub cities for Ngoại Vực, Linh Giới, and Ma Giới
Object.assign(ZONES, {
  frontierCity: {
    id: 'frontierCity',
    name: 'Vân Khê Thành',
    chapter: 'Ngoại Vực · Vân Khê',
    tier: 'Thành Trì · Ngoại Vực',
    weather: 'Thanh Phong · Sơn Vụ',
    baseMap: 'frontierCity',
    filter: '',
    mapPos: { x: 49, y: 24 },
    links: ['dewGrove', 'moonLake', 'cloudTerrace'],
    safe: true,
    frontier: true,
    w: SAFE_W,
    h: SAFE_H,
    ground: '#6b8b65',
    pathColor: '#c4b898',
    spawn: { x: 900, y: 1120 },
    portals: [
      { x: 900, y: 1990, target: 'dewGrove', label: 'Nam Môn → Linh Lộ Cốc', tx: ZONES.dewGrove.spawn.x, ty: ZONES.dewGrove.spawn.y },
      { x: 1700, y: 1050, target: 'moonLake', label: 'Đông Môn → Nguyệt Kính Hồ', tx: ZONES.moonLake.spawn.x, ty: ZONES.moonLake.spawn.y },
      { x: 900, y: 120, target: 'cloudTerrace', label: 'Bắc Môn → Bạch Vân Thiên Đài', tx: ZONES.cloudTerrace.spawn.x, ty: ZONES.cloudTerrace.spawn.y }
    ],
    npcs: [
      { id: 'elder', name: 'Lâm Hạc · Dẫn Lộ', title: 'Lâm Hạc', x: 900, y: 915, modal: 'cultivation' },
      { id: 'smith', name: 'Thiết Chủy · Đoạn Lò', title: 'Thiết Chủy', x: 720, y: 950, modal: 'bag' },
      { id: 'alchemist', name: 'Lục Diệp · Dược Sư', title: 'Lục Diệp', x: 1080, y: 950, modal: 'workshop' },
      { id: 'merchant', name: 'Vân Thương · Khách Sạn', title: 'Vân Thương', x: 720, y: 1220, modal: 'bag' },
      { id: 'chief', name: 'Thành Chủ · Vân Khê', title: 'Thành Chủ', x: 1080, y: 1220, modal: 'quests' }
    ],
    props: [
      { kind: 'portal', x: 900, y: 1050, label: 'Vân Khê Truyền Tống Trận' },
      { kind: 'herb', x: 780, y: 1460, herbId: 'herb2' },
      { kind: 'herb', x: 1020, y: 1460, herbId: 'herb3' }
    ],
    spawns: []
  },
  spiritCity: {
    id: 'spiritCity',
    name: 'Thiên Khuyết Tiên Thành',
    chapter: 'Linh Giới · Tiên Thành',
    tier: 'Tiên Thành · An Toàn',
    weather: 'Tiên Quang · Tường Vân',
    baseMap: 'spiritCity',
    filter: '',
    mapPos: { x: 50, y: 71 },
    links: ['heavenIsle', 'astralPalace', 'nineHeavens'],
    safe: true,
    spirit: true,
    w: SAFE_W,
    h: SAFE_H,
    ground: '#284f6e',
    pathColor: '#e4e8f0',
    spawn: { x: 900, y: 1120 },
    portals: [
      { x: 900, y: 1990, target: 'heavenIsle', label: 'Nam Môn → Thiên Khuyết Tiên Đảo', tx: ZONES.heavenIsle.spawn.x, ty: ZONES.heavenIsle.spawn.y },
      { x: 100, y: 1050, target: 'astralPalace', label: 'Tây Môn → Tinh Thần Cổ Điện', tx: ZONES.astralPalace.spawn.x, ty: ZONES.astralPalace.spawn.y },
      { x: 900, y: 120, target: 'nineHeavens', label: 'Bắc Môn → Cửu Tiêu Lăng Vân Đài', tx: ZONES.nineHeavens.spawn.x, ty: ZONES.nineHeavens.spawn.y }
    ],
    npcs: [
      { id: 'elder', name: 'Tiên Sứ · Tinh Đài', title: 'Tiên Sứ', x: 900, y: 915, modal: 'cultivation' },
      { id: 'smith', name: 'Âu Dã · Tiên Lò', title: 'Âu Dã', x: 720, y: 950, modal: 'bag' },
      { id: 'alchemist', name: 'Bạch Liên · Tiên Dược', title: 'Bạch Liên', x: 1080, y: 950, modal: 'workshop' },
      { id: 'merchant', name: 'Thiên Bảo · Tiên Các', title: 'Thiên Bảo', x: 720, y: 1220, modal: 'bag' },
      { id: 'swordmaster', name: 'Tinh Thần Kiếm Chủ', title: 'Kiếm Chủ', x: 1080, y: 1220, modal: 'weapons' }
    ],
    props: [
      { kind: 'portal', x: 900, y: 1050, label: 'Thiên Khuyết Truyền Tống Trận' },
      { kind: 'herb', x: 780, y: 1460, herbId: 'herb3' },
      { kind: 'herb', x: 1020, y: 1460, herbId: 'herb3' }
    ],
    spawns: []
  },
  demonCity: {
    id: 'demonCity',
    name: 'U Minh Ma Thành',
    chapter: 'Ma Giới · Ma Môn',
    tier: 'Ma Thành · An Toàn',
    weather: 'Tro Đỏ · Hắc Vụ',
    baseMap: 'demonCity',
    filter: '',
    mapPos: { x: 50, y: 50 },
    links: ['ink', 'fungalVault'],
    safe: true,
    demon: true,
    w: SAFE_W,
    h: SAFE_H,
    ground: '#2a232b',
    pathColor: '#4b4048',
    spawn: { x: 900, y: 1120 },
    portals: [
      { x: 900, y: 1990, target: 'ink', label: 'Nam Môn → Trầm Mặc Quật', tx: ZONES.ink.spawn.x, ty: ZONES.ink.spawn.y },
      { x: 1700, y: 1050, target: 'fungalVault', label: 'Đông Môn → Tử Tinh U Động', tx: ZONES.fungalVault.spawn.x, ty: ZONES.fungalVault.spawn.y }
    ],
    npcs: [
      { id: 'elder', name: 'Mặc Uyên · Ma Sư', title: 'Mặc Uyên', x: 900, y: 915, modal: 'cultivation' },
      { id: 'smith', name: 'Huyết Lô · Đoạn Ma', title: 'Huyết Lô', x: 720, y: 950, modal: 'bag' },
      { id: 'alchemist', name: 'Tử Yên · Độc Sư', title: 'Tử Yên', x: 1080, y: 950, modal: 'workshop' },
      { id: 'merchant', name: 'Quỷ Chưởng Quỹ · Hắc Thị', title: 'Quỷ Chưởng Quỹ', x: 720, y: 1220, modal: 'bag' },
      { id: 'chief', name: 'U Minh Ma Tướng · Trấn Thủ', title: 'U Minh Ma Tướng', x: 1080, y: 1220, modal: 'quests' }
    ],
    props: [
      { kind: 'portal', x: 900, y: 1050, label: 'U Minh Truyền Tống Trận' },
      { kind: 'herb', x: 780, y: 1460, herbId: 'herb2' },
      { kind: 'herb', x: 1020, y: 1460, herbId: 'herb3' }
    ],
    spawns: []
  }
});

// Add reciprocal return portals from neighbor hunting maps back to the new resting cities
const RETURN_GATES = [
  ['dewGrove', 'frontierCity', '↑ Vân Khê Thành', 1260, 260, 900, 1840],
  ['moonLake', 'frontierCity', '↑ Vân Khê Thành', 1260, 260, 1520, 1050],
  ['cloudTerrace', 'frontierCity', '↓ Vân Khê Thành', 1260, 2640, 900, 280],
  ['heavenIsle', 'spiritCity', '↑ Thiên Khuyết Thành', 1470, 280, 900, 1840],
  ['astralPalace', 'spiritCity', '↑ Thiên Khuyết Thành', 1470, 280, 260, 1050],
  ['nineHeavens', 'spiritCity', '↓ Thiên Khuyết Thành', 1470, 3040, 900, 280],
  ['ink', 'demonCity', 'Ma Thành → U Minh Ma Thành', 2400, 2720, 900, 1840],
  ['fungalVault', 'demonCity', '← U Minh Ma Thành', 320, 240, 1520, 1050]
];
for (const [fromId, target, label, x, y, tx, ty] of RETURN_GATES) {
  const z = ZONES[fromId];
  if (!z) continue;
  if (!z.links.includes(target)) z.links.push(target);
  if (!z.portals.some((p) => p.target === target)) {
    z.portals.push({ x, y, target, label, tx, ty });
  }
}

expandHuntingWorld3x(ZONES, 3, 1.45);
installDemonRealm(ZONES);

// Đồng bộ cổng dịch chuyển hợp lý (2 chiều đầy đủ & đúng hướng Đông/Tây/Nam/Bắc theo bản đồ)
(function syncLogicalPortals(zones) {
  const ensureLink = (a, b) => {
    if (zones[a] && !zones[a].links.includes(b)) zones[a].links.push(b);
  };
  const upsertPortal = (fromId, target, portal) => {
    const z = zones[fromId];
    if (!z || !zones[target]) return;
    ensureLink(fromId, target);
    const idx = z.portals.findIndex((p) => p.target === target);
    if (idx >= 0) Object.assign(z.portals[idx], portal);
    else z.portals.push({ target, ...portal });
  };

  // 1) Phàm Giới: hoàn thiện 5 cổng một chiều thành 2 chiều (chống kẹt đường khi đi bộ)
  upsertPortal('village', 'city', { x: 900, y: 1690, label: 'Nam Môn → Hà Lĩnh Thành', tx: 900, ty: 1840 });
  upsertPortal('city', 'village', { x: 900, y: 1990, label: 'Nam Môn → Làng Thê Hà', tx: 900, ty: 1580 });

  upsertPortal('town', 'gorge', { x: 900, y: 1970, label: 'Nam Môn → Nghịch Lưu Hạp', tx: 412, ty: 2910 });
  upsertPortal('gorge', 'town', { tx: 900, ty: 1840 });

  upsertPortal('sakura', 'tea', { x: 293, y: 2787, label: 'Tây Đạo → Vụ Trà Bình', tx: zones.tea.spawn.x, ty: zones.tea.spawn.y });
  upsertPortal('valley', 'echo', { x: 1650, y: 320, label: 'Bắc Cốc → Hồi Thanh Động', tx: zones.echo.spawn.x, ty: zones.echo.spawn.y });
  upsertPortal('dragon', 'mine', { x: 2720, y: 290, label: 'Bắc Lĩnh → Phong Sa Khoáng Tỉnh', tx: zones.mine.spawn.x, ty: zones.mine.spawn.y });

  // 2) Ngoại Vực · Vân Khê Thành: thành trung tâm đủ 4 cổng (thêm Tây Môn ↔ Trúc Ảnh Lâm)
  upsertPortal('frontierCity', 'bambooHollow', { x: 100, y: 1050, label: 'Tây Môn → Trúc Ảnh Lâm', tx: 2182, ty: 620 });
  upsertPortal('bambooHollow', 'frontierCity', { x: 2182, y: 450, label: '↑ Vân Khê Thành', tx: 240, ty: 1050 });

  // 3) Linh Giới · Thiên Khuyết Tiên Thành: căn đúng hướng Đông/Tây theo Địa Đồ & đủ 4 cổng
  upsertPortal('spiritCity', 'astralPalace', { x: 1700, y: 1050, label: 'Đông Môn → Tinh Thần Cổ Điện', tx: zones.astralPalace.spawn.x, ty: zones.astralPalace.spawn.y });
  upsertPortal('astralPalace', 'spiritCity', { tx: 1560, ty: 1050 });
  upsertPortal('spiritCity', 'dawnSealTerrace', { x: 100, y: 1050, label: 'Tây Môn → Đài Ấn Tịch Dương', tx: 2546, ty: 660 });
  upsertPortal('dawnSealTerrace', 'spiritCity', { x: 2546, y: 485, label: '↑ Thiên Khuyết Thành', tx: 240, ty: 1050 });

  // 4) Vụ Trà Bình: mở rộng 5092×5820 (ngang các map Nhân Giới khác) + Nền lát gạch liền mạch & Vật thể rời Y-Sorting
  const tea = zones.tea;
  if (tea) {
    const oldW = tea.w, oldH = tea.h;
    tea.fullMapArt = false;
    tea.w = 5092;
    tea.h = 5820;
    tea.ground = '#52764c';
    tea.pathColor = '#b89e72';
    tea.spawn = { x: 2546, y: 5400 };
    const portalCoords = {
      village: { x: 2546, y: 5620 },
      sakura: { x: 4920, y: 2910 },
      frost: { x: 2546, y: 185 },
      dewGrove: { x: 185, y: 2910 }
    };
    for (const p of tea.portals || []) {
      const nc = portalCoords[p.target];
      if (nc) { p.x = nc.x; p.y = nc.y; }
      else { p.x = Math.round((p.x / oldW) * tea.w); p.y = Math.round((p.y / oldH) * tea.h); }
    }
    for (const z of Object.values(zones)) {
      for (const p of z.portals || []) {
        if (p.target !== 'tea') continue;
        if (z.id === 'village' || z.id === 'sakura') { p.tx = 2546; p.ty = 5360; }
        else if (z.id === 'frost') { p.tx = 4680; p.ty = 2910; }
        else if (z.id === 'dewGrove') { p.tx = 380; p.ty = 2910; }
        else { p.tx = Math.round((p.tx / oldW) * tea.w); p.ty = Math.round((p.ty / oldH) * tea.h); }
      }
    }
    const existingHerbs = (tea.props || []).filter((p) => p.kind === 'herb').map((pr) => ({
      ...pr,
      x: Math.round((pr.x / oldW) * tea.w),
      y: Math.round((pr.y / oldH) * tea.h)
    }));
    tea.ground = '#52764c';
    tea.pathColor = '#b89e72';
    // Cấu hình Seamless Tiles (cỏ rêu ngọc trầm + lối đi đất vàng đá cuội + sương sớm + Vụ Trà Bình 2×4 sprite sheet)
    tea.tiledBiome = {
      id: 'tea',
      ver: '20261230vtb4',
      scatterSeed: 20261230,
      grassTint: 'rgba(42, 78, 56, 0.22)',
      pathRim: 'rgba(98, 92, 62, 0.28)',
      cobble: true,
      mist: true,
      petalColors: ['#fffdf4', '#f7e69a', '#e8f5da'],
      sheet: 'assets/maps/vu_tra_binh/vtb_props_sheet.png',
      sheetCells: {
        pavilion: [8, 30, 320, 328],     // [0,0] Trà Đình
        tea_row: [344, 92, 320, 226],     // [1,0] Luống trà bậc thang
        tea_tree: [690, 56, 290, 280],    // [2,0] Cây trà cổ thụ
        tea_rack: [1046, 108, 264, 198],  // [3,0] Sọt & giàn phơi lá trà
        bamboo: [60, 402, 216, 324],      // [0,1] Khóm trúc
        portal_dais: [344, 470, 320, 226],// [1,1] Đài dịch chuyển đá ngọc
        lantern: [736, 438, 200, 266]     // [2,1] Trụ đèn lồng gỗ
      },
      waterSheet: 'assets/maps/vu_tra_binh/vtb_tiles_water_sheet.png',
      waterSheetCells: {
        tile_grass: [44, 78, 250, 256],      // [0,0] Cỏ cao nguyên xanh rêu – ngọc (cắt sát 2px chống hở viền)
        tile_dirt: [379, 78, 250, 256],      // [1,0] Đất vàng nện có sỏi nhỏ
        tile_cobble: [715, 78, 249, 256],    // [2,0] Đường đá cuội rêu phong
        tile_water: [1050, 78, 250, 256],    // [3,0] Mặt suối xanh ngọc (caustics)
        dock: [26, 464, 280, 206],           // [0,1] Cầu gỗ bến trà góc 3/4
        waterfall: [368, 452, 276, 234],     // [1,1] Ghềnh thác đá rêu đổ bọt trắng
        pond: [698, 474, 280, 206]           // [2,1] Cụm bờ ao & sen nổi
      },
      propAssets: [
        'wood_bridge_h', 'wood_bridge_v', 'stream_rock', 'reeds'
      ],
      plaza: { x: 2546, y: 2910, r: 235 },
      paths: [
        // Trục Bắc - Nam nối Hàn Nguyệt Cốc ↔ Làng Thê Hà
        { width: 196, points: [[2546, 120], [2546, 1560], [2546, 2910], [2546, 4320], [2546, 5660]] },
        // Trục Tây - Đông nối Linh Lộ Cốc ↔ Lạc Anh Giản
        { width: 186, points: [[120, 2910], [1320, 2910], [2546, 2910], [3780, 2910], [4980, 2910]] },
        // Nhánh phụ lên Trà Đình Tây Bắc
        { width: 120, points: [[2546, 1680], [1760, 1340], [1020, 1140]] },
        // Nhánh phụ sang bến/cầu gỗ Tây Nam
        { width: 118, points: [[2546, 4320], [1660, 4320], [840, 4320]] }
      ],
      waterAreas: [
        { x: -20, y: 3980, w: 1280, h: 420, radius: 110 },
        { x: 480, y: 4240, w: 540, h: 1600, radius: 100 }
      ],
      bridgeWalkRects: [
        { x1: 600, y1: 4160, x2: 920, y2: 4480 }, // bến/cầu gỗ trên suối
        { x1: 430, y1: 4920, x2: 1070, y2: 5140 } // cầu gỗ ngang nhánh dưới
      ]
    };
    const mkP = (propId, x, y, w, h, opts = {}) => ({ propId, x, y, w, h, ...opts });
    tea.props = [
      ...existingHerbs,
      // === LỚP NỀN (ground=true): Đài dịch chuyển đá ngọc + ghềnh thác + bến gỗ + cụm bờ ao sen ===
      mkP('vtb_portal_dais', 2546, 5620, 320, 226, { cell: 'portal_dais', ground: true }),
      mkP('vtb_waterfall', 260, 4080, 280, 238, { sheetKey: 'water', cell: 'waterfall', ground: true }),
      mkP('vtb_dock', 760, 4310, 280, 206, { sheetKey: 'water', cell: 'dock', ground: true }),
      mkP('wood_bridge_h', 750, 5030, 560, 190, { ground: true }),
      mkP('vtb_pond', 1240, 4190, 236, 174, { sheetKey: 'water', cell: 'pond', ground: true }),
      mkP('vtb_pond', 1020, 4560, 224, 166, { sheetKey: 'water', cell: 'pond', flipX: true, ground: true }),
      mkP('vtb_pond', 485, 4690, 220, 162, { sheetKey: 'water', cell: 'pond', ground: true }),
      mkP('vtb_pond', 1025, 5340, 230, 170, { sheetKey: 'water', cell: 'pond', flipX: true, ground: true }),
      mkP('vtb_pond', 490, 5480, 224, 166, { sheetKey: 'water', cell: 'pond', ground: true }),
      mkP('vtb_pond', 1015, 5690, 220, 162, { sheetKey: 'water', cell: 'pond', flipX: true, ground: true }),
      mkP('stream_rock', 180, 3930, 96, 72, { collide: { r: 28, kind: 'rock' } }),
      mkP('stream_rock', 1310, 4080, 92, 68, { collide: { r: 26, kind: 'rock' } }),
      mkP('stream_rock', 1060, 4880, 94, 70, { collide: { r: 26, kind: 'rock' } }),
      mkP('stream_rock', 430, 4540, 88, 64, { collide: { r: 24, kind: 'rock' } }),
      mkP('reeds', 1120, 4440, 74, 88),
      mkP('reeds', 420, 5210, 74, 88),
      mkP('reeds', 1090, 5580, 72, 86),
      mkP('reeds', 170, 4420, 70, 84),

      // === [0,0] TRÀ ĐÌNH (khu thắng cảnh Tây Bắc, collision CHỈ ở chân móng) ===
      mkP('vtb_pavilion', 940, 1080, 316, 322, { cell: 'pavilion', footOffset: 12, collide: { rect: [100, 32, -4], kind: 'building' } }),

      // === [3,0] SỌT & GIÀN PHƠI LÁ TRÀ (cạnh đài dịch chuyển phía dưới + cạnh Trà Đình) ===
      mkP('vtb_tea_rack', 2368, 5580, 148, 110, { cell: 'tea_rack', collide: { r: 26, kind: 'prop' } }),
      mkP('vtb_tea_rack', 2724, 5585, 148, 110, { cell: 'tea_rack', flipX: true, collide: { r: 26, kind: 'prop' } }),
      mkP('vtb_tea_rack', 1170, 1135, 144, 108, { cell: 'tea_rack', collide: { r: 24, kind: 'prop' } }),
      mkP('vtb_tea_rack', 725, 1160, 140, 104, { cell: 'tea_rack', flipX: true, collide: { r: 24, kind: 'prop' } }),

      // === [2,1] TRỤ ĐÈN LỒNG GỖ (xen kẽ dọc 4 trục đường chính & nhánh phụ) ===
      // Trục Bắc - Nam
      mkP('vtb_lantern', 2405, 560, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2687, 940, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2405, 1420, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2687, 1920, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2405, 2420, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2687, 2660, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2405, 3180, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2687, 3620, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2405, 4120, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2687, 4660, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 2405, 5140, 80, 106, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      // Trục Tây - Đông
      mkP('vtb_lantern', 880, 2775, 78, 104, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 1580, 3045, 78, 104, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 3380, 2775, 78, 104, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 4160, 3045, 78, 104, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      // Nhánh phụ Trà Đình & bến gỗ
      mkP('vtb_lantern', 1290, 1265, 78, 104, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 1860, 1465, 78, 104, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),
      mkP('vtb_lantern', 1520, 4210, 78, 104, { cell: 'lantern', collide: { r: 13, kind: 'prop' } }),

      // === [1,0] LUỐNG TRÀ BẬC THANG (dải đồi trà trải dài Bắc/Đông/Tây, chừa rộng bãi quái trung tâm) ===
      // Viền đồi Bắc - Tây
      mkP('vtb_tea_row', 2140, 420, 244, 172, { cell: 'tea_row', collide: { rect: [82, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 1820, 510, 244, 172, { cell: 'tea_row', collide: { rect: [82, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 1490, 610, 244, 172, { cell: 'tea_row', collide: { rect: [82, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 1170, 720, 244, 172, { cell: 'tea_row', collide: { rect: [82, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 1940, 760, 236, 166, { cell: 'tea_row', collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 1620, 880, 236, 166, { cell: 'tea_row', collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      // Viền đồi Bắc - Đông
      mkP('vtb_tea_row', 2980, 420, 244, 172, { cell: 'tea_row', flipX: true, collide: { rect: [82, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 3320, 505, 244, 172, { cell: 'tea_row', flipX: true, collide: { rect: [82, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 3670, 610, 244, 172, { cell: 'tea_row', flipX: true, collide: { rect: [82, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 4020, 725, 244, 172, { cell: 'tea_row', flipX: true, collide: { rect: [82, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 3210, 780, 236, 166, { cell: 'tea_row', flipX: true, collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 3560, 910, 236, 166, { cell: 'tea_row', flipX: true, collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 4350, 880, 240, 170, { cell: 'tea_row', flipX: true, collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      // Sườn đồi Đông & Tây
      mkP('vtb_tea_row', 520, 1760, 236, 166, { cell: 'tea_row', collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 760, 2060, 236, 166, { cell: 'tea_row', collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 4560, 1760, 236, 166, { cell: 'tea_row', flipX: true, collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 4320, 2080, 236, 166, { cell: 'tea_row', flipX: true, collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 560, 3440, 236, 166, { cell: 'tea_row', collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 4520, 3560, 236, 166, { cell: 'tea_row', flipX: true, collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 4280, 3960, 236, 166, { cell: 'tea_row', flipX: true, collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 3820, 4880, 240, 170, { cell: 'tea_row', flipX: true, collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),
      mkP('vtb_tea_row', 4180, 5020, 240, 170, { cell: 'tea_row', flipX: true, collide: { rect: [80, 18, -6], kind: 'bush', flyPassable: true } }),

      // === [2,0] CÂY TRÀ CỔ THỤ (ven rìa ngoài 4 góc & hành lang đường, chừa trống tâm đánh) ===
      mkP('vtb_tea_tree', 420, 960, 184, 178, { cell: 'tea_tree', collide: { r: 24, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 1420, 1020, 178, 172, { cell: 'tea_tree', flipX: true, collide: { r: 24, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 4680, 1180, 188, 180, { cell: 'tea_tree', collide: { r: 24, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 4660, 2440, 182, 176, { cell: 'tea_tree', flipX: true, collide: { r: 24, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 460, 2440, 180, 174, { cell: 'tea_tree', collide: { r: 24, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 4640, 3360, 184, 178, { cell: 'tea_tree', flipX: true, collide: { r: 24, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 380, 3780, 182, 176, { cell: 'tea_tree', collide: { r: 24, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 4560, 4560, 190, 184, { cell: 'tea_tree', collide: { r: 25, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 3420, 5260, 184, 178, { cell: 'tea_tree', flipX: true, collide: { r: 24, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 1860, 5240, 182, 176, { cell: 'tea_tree', collide: { r: 24, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 2160, 2580, 172, 166, { cell: 'tea_tree', flipX: true, collide: { r: 22, oy: -10, kind: 'tree', flyPassable: true } }),
      mkP('vtb_tea_tree', 2940, 3260, 172, 166, { cell: 'tea_tree', collide: { r: 22, oy: -10, kind: 'tree', flyPassable: true } }),

      // === [0,1] KHÓM TRÚC (điểm xuyết biên map & ven suối) ===
      mkP('vtb_bamboo', 260, 740, 146, 220, { cell: 'bamboo', collide: { r: 18, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 310, 1460, 140, 210, { cell: 'bamboo', flipX: true, collide: { r: 17, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 260, 2260, 142, 214, { cell: 'bamboo', collide: { r: 17, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 320, 3360, 138, 206, { cell: 'bamboo', flipX: true, collide: { r: 16, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 4780, 580, 146, 220, { cell: 'bamboo', flipX: true, collide: { r: 18, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 4810, 1880, 142, 214, { cell: 'bamboo', collide: { r: 17, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 4790, 4080, 144, 216, { cell: 'bamboo', flipX: true, collide: { r: 17, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 4680, 5360, 146, 220, { cell: 'bamboo', collide: { r: 18, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 3960, 5540, 140, 210, { cell: 'bamboo', flipX: true, collide: { r: 17, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 1320, 5580, 138, 206, { cell: 'bamboo', collide: { r: 16, oy: -8, kind: 'tree', flyPassable: true } }),
      mkP('vtb_bamboo', 1460, 1460, 136, 204, { cell: 'bamboo', flipX: true, collide: { r: 16, oy: -8, kind: 'tree', flyPassable: true } })
    ];
    // Điều chỉnh mật độ quái vừa đẹp cho đồi trà 1728×2304 (đủ 5 loài, không chồng lấn)
    const capMap = { 'Trà Sơn Linh Hầu': 16, 'Thanh Phong Hồ': 14, 'Đạo Tặc Hái Trà': 12, 'Trà Diệp Độc Thiềm': 9, 'Trà Sơn Cổ Trư': 5 };
    for (const sp of tea.spawns || []) {
      if (capMap[sp.name]) sp.count = capMap[sp.name];
    }
  }
})(ZONES);

export const WORLD_MONSTERS = attachLegacyCatalog(ZONES);
export { NEXT_REALM_MAPS, NEXT_MONSTERS, WORLD_LOOT_TABLES, canonicalMapView, rollNextLoot };
export const SPIRIT_REALM_ZONES = SPIRIT_REALM;

export const WEATHER_CYCLE = [
  { id: 'clear', name: 'Thanh Minh', buffDesc: '+10% Tốc Độ Di Chuyển', spdMult: 1.1, mpRegenMult: 1, atkMult: 1, skillMult: 1, critAdd: 0, dropBonus: 0, rain: false, night: false },
  { id: 'rain', name: 'Linh Vũ', buffDesc: '+15% Hồi Linh Lực · -3% Đánh Thường', spdMult: 1, mpRegenMult: 1.15, atkMult: 0.97, skillMult: 1, critAdd: 0, dropBonus: 0.05, rain: true, night: false },
  { id: 'thunder', name: 'Lôi Vũ', buffDesc: '+12% Sát Thương Chiêu · +4% Bạo Kích', spdMult: 1, mpRegenMult: 1.05, atkMult: 1, skillMult: 1.12, critAdd: 4, dropBonus: 0.08, rain: true, night: true },
  { id: 'mist', name: 'Sương Mù', buffDesc: '+12% Tỷ Lệ Rơi Trang Bị Hiếm', spdMult: 0.98, mpRegenMult: 1.08, atkMult: 1, skillMult: 1, critAdd: 2, dropBonus: 0.12, rain: false, night: true }
];

export const GEAR_SLOTS = EQUIPMENT_SLOTS.map(id=>({id,name:SLOT_NAMES[id]}));

const GEAR_PREFIXES = ['Thanh Sương', 'Huyền Thiết', 'Tử Tiêu', 'Linh Vân', 'Thái Cổ', 'Cửu Thiên'];
const GEAR_SUFFIXES = {
  head: ['Mão', 'Quán'],
  body: ['Bào', 'Giáp'],
  boots: ['Hài', 'Ngoa'],
  back: ['Ngọc Bội', 'Linh Bội'],
  bracer: ['Hộ Uyển', 'Linh Trạc'],
  belt: ['Yêu Đái', 'Ngọc Đái'],
  ring: ['Linh Giới', 'Ngọc Giới'],
  weapon: ['Binh Ấn', 'Kiếm Phách'],
  treasure: ['Ngọc Bội', 'Linh Đỉnh']
};

export const RARITIES = [
  { id: 'common', name: 'Phàm Phẩm', cls: 'rarity-common', mult: 1.0 },
  { id: 'fine', name: 'Tinh Lương', cls: 'rarity-fine', mult: 1.35 },
  { id: 'rare', name: 'Hiếm', cls: 'rarity-rare', mult: 1.8 },
  { id: 'mystic', name: 'Huyền Giai', cls: 'rarity-mystic', mult: 2.4 },
  { id: 'earth', name: 'Địa Giai', cls: 'rarity-earth', mult: 3.1 },
  { id:'heaven',name:'Thiên Giai',cls:'rarity-heaven',mult:3.65 },
  { id:'saint',name:'Thánh Giai',cls:'rarity-saint',mult:4.2 },
  { id:'divine',name:'Thần Giai',cls:'rarity-divine',mult:4.75 },
  { id:'supreme',name:'Vô Thượng',cls:'rarity-supreme',mult:5.3 }
];

let gearUidCounter=0;
export function rollGear(level = 1, forcedRarity = null, opts = {}) {
  const rng=opts.rng||Math.random, rules=opts.rules, ctx=opts.context;
  const template=opts.template||(rules&&ctx&&pickEquipmentTemplate(rules,ctx,rng,opts.excludeWeapon));
  const rollPool = GEAR_SLOTS.filter((s) => s.id !== 'weapon2' && (!opts.excludeWeapon || s.id !== 'weapon'));
  const slot = GEAR_SLOTS.find(s=>s.id===(template?.slot||opts.slot))||rollPool[Math.floor(rng()*rollPool.length)];
  const archetype=slot.id==='weapon2'?'weapon':slot.id;
  if(template?.level)level=template.level;
  const rRoll = rng();
  let rarityIdx = 0;
  if (forcedRarity !== null) rarityIdx = forcedRarity;
  else if (rRoll > 0.94) rarityIdx = 4;
  else if (rRoll > 0.82) rarityIdx = 3;
  else if (rRoll > 0.60) rarityIdx = 2;
  else if (rRoll > 0.30) rarityIdx = 1;

  if(rules&&ctx)rarityIdx=forcedRarity===null?rollEquipmentRarity(rules,ctx.realm,rng):Math.min(rarityCap(ctx.realm),forcedRarity);
  if(template)rarityIdx=template.rarity;
  rarityIdx=Math.max(0,Math.min(RARITIES.length-1,Math.floor(rarityIdx)||0));
  const rar = RARITIES[rarityIdx];
  const pref = GEAR_PREFIXES[Math.min(GEAR_PREFIXES.length - 1, Math.floor(level / 3) + Math.floor(Math.random() * 2))];
  const sufList = GEAR_SUFFIXES[archetype];
  const suf = sufList[Math.floor(Math.random() * sufList.length)];
  const weaponIds = Object.keys(WEAPONS);
  const weaponType = archetype === 'weapon' ? template?.weaponType||opts.weaponType||weaponIds[Math.floor(rng()*weaponIds.length)] : null;
  const stats = rollGearAffixes(archetype, level, rarityIdx, rar.mult,rng,weaponType);
  if(template){for(const k of Object.keys(stats))stats[k]=Math.round(stats[k]*template.statMult*10)/10;Object.assign(stats,template.stats);}

  const rolledSetId = !template && SET_SLOTS.includes(slot.id) && !opts.noSet ? (opts.setId || pickStandardSetId(rarityIdx, !!ctx?.boss, rng,ctx?.realm??Math.max(0,level-1))) : '';
  return {
    uid: globalThis.crypto?.randomUUID?.()||`g_${Date.now()}_${++gearUidCounter}_${Math.floor(Math.random()*99999)}`,
    name: template?.name||`${pref} ${suf}`,
    ...(template?{templateId:template.id,setId:template.setId,iconAsset:template.asset}:rolledSetId?{setId:rolledSetId}:{}),
    ...(rules&&ctx||template?{minRealm:Math.max(template?.minRealm||0,[0,0,2,5,8,10,11,13,14][rarityIdx]),gearVersion:2}:{}),
    slot: slot.id,
    slotName: slot.id === 'weapon' ? 'Binh Khí' : slot.name,
    ...(weaponType ? { weaponType } : {}),
    rarityIdx,
    rarityName: rar.name,
    rarityCls: rar.cls,
    level,
    enhance: 0,
    stats
  };
}

export const ALCHEMY_RECIPES = [
  {
    id: 'hpPot',
    name: 'Hồi Xuân Đan · Tiểu',
    desc: 'Hồi ngay 35% Sinh Lực khi chiến đấu.',
    costHerb: { herb1: 2 },
    costJade: 2,
    toxicity: 4,
    successRate: 0.92
  },
  {
    id: 'mpPot',
    name: 'Hồi Linh Đan · Tiểu',
    desc: 'Hồi ngay 45% Linh Lực.',
    costHerb: { herb1: 2 },
    costJade: 2,
    toxicity: 4,
    successRate: 0.92
  },
  {
    id: 'cultivatePill',
    name: 'Tụ Khí Đan',
    desc: 'Dùng để tăng ngay +450 Tu Vi.',
    costHerb: { herb2: 2 },
    costJade: 8,
    toxicity: 10,
    successRate: 0.8
  },
  {
    id: 'breakthroughPill',
    name: 'Trúc Cơ Đan',
    desc: 'Tăng 40% sát thương & giáp khi Độ Kiếp.',
    costHerb: { herb3: 2 },
    costJade: 16,
    toxicity: 14,
    successRate: 0.72
  }
];

export const QUEST_CHAIN = [
  { id: 'q1', title: 'Xua Đuổi Sương Lang', desc: 'Tiêu diệt 5 Sương Lang tại Thính Tùng Nguyên', targetZone: 'pine', targetKind: 'wolf', goal: 5, rewardXp: 480, rewardJade: 11 },
  { id: 'q2', title: 'Thu Thập Thanh Lộ Thảo', desc: 'Hái 2 cụm Linh Thảo phát sáng trên bản đồ', targetZone: 'pine', targetKind: 'herb', goal: 2, rewardXp: 550, rewardJade: 13 },
  { id: 'q3', title: 'Trừ Bạo An Dân', desc: 'Đánh bại Yêu Vương Bạch Lang Vương', targetZone: 'pine', targetKind: 'wolfBoss', goal: 1, rewardXp: 1200, rewardJade: 23 },
  { id: 'q4', title: 'Thám Hiểm Đoạn Bi Cốc', desc: 'Tiêu diệt 6 Độc Chu tại Đoạn Bi Cốc', targetZone: 'valley', targetKind: 'spider', goal: 6, rewardXp: 1800, rewardJade: 29 },
  { id: 'q5', title: 'Trấn Áp Hùng Vương', desc: 'Đánh bại Hắc Hùng Vương tại Đoạn Bi Cốc', targetZone: 'valley', targetKind: 'bearBoss', goal: 1, rewardXp: 3000, rewardJade: 42 },
  { id: 'q6', title: 'Thí Luyện Long Miên Lĩnh', desc: 'Tiêu diệt 6 Long Vệ Thần Tướng tại Long Miên Lĩnh', targetZone: 'dragon', targetKind: 'skeleton', goal: 6, rewardXp: 4500, rewardJade: 57 },
  { id: 'q7', title: 'Huyền Quy Yêu Tôn', desc: 'Khiêu chiến Huyền Quy Yêu Tôn trên Long Miên Lĩnh', targetZone: 'dragon', targetKind: 'tortoiseBoss', goal: 1, rewardXp: 8000, rewardJade: 99 },
  // Continue rather than reset old saves: q8 is at index 7.
  ...FRONTIER.map((z,i)=>({
    id:`q${i+8}`, chapter:'Ngoại Vực · Bát Cảnh', title:`Ngoại Vực: ${z.name}`,
    desc:`Hạ ${z.beasts[3][1]} tại ${z.name} để thu thập linh ấn Ngoại Vực.`,
    targetZone:z.id,targetKind:z.beasts[3][0],goal:1,
    rewardXp:8500+i*3200,rewardJade:Math.max(1,Math.round((300+i*95)*0.38)),
    rewardItems:{frontierSeal:2,...(i>=6?{heavenEssence:1}:{})}
  })),
  ...SPIRIT_REALM.map((z,i)=>({
    id:`q${i+16}`,chapter:'Linh Giới · Phi Thăng',title:`Linh Giới: ${z.name}`,
    desc:`Hạ ${z.beasts[4][1]} tại ${z.name}${i===4?' để mở cổng Tiên Lộ.':'.'}`,
    targetZone:z.id,targetKind:z.beasts[4][0],goal:1,
    rewardXp:36000+i*18000,rewardJade:Math.max(1,Math.round((1200+i*450)*0.38)),
    rewardItems:{spiritCore:2,heavenEssence:1,...(i===4?{ascensionShard:2}:{})}
  })),
  ...NEXT_REALM_MAPS.map((z,i)=>{
    const bossRule=z.spawnRules.find(r=>NEXT_MONSTERS.some(m=>m.id===r.monsterId&&m.role==='boss'));
    const boss=NEXT_MONSTERS.find(m=>m.id===bossRule.monsterId);
    return {
      id:`q${i+21}`,chapter:z.chapter,title:`Tiên Lộ: ${z.name}`,
      desc:`Hạ ${boss.name} tại ${z.name}${i===4?' để chứng đạo Lưỡng Nghi.':'.'}`,
      targetZone:z.id,targetKind:boss.id,goal:1,
      rewardXp:130000+i*42000,rewardJade:Math.max(1,Math.round((3400+i*900)*0.38)),
      rewardItems:{spiritCore:2,heavenEssence:2,ascensionShard:i>=3?2:1}
    };
  })
];

export const GIFT_CODES = {
  'VBVD-SKILL-2026': { jade: 34, xp: 600, label: 'Lễ Bao Vạn Binh (+34 Linh Ngọc, +600 Tu Vi)' },
  'TAN-THU-MAN-DOC': { jade: 23, hpPot: 6, mpPot: 6, label: 'Quà Tân Thủ Màn Dọc (+23 Ngọc, +6 Đan)' }
};

export const MOUNTS = [
  {id:'fox',name:'Thanh Ngọc Phi Kiếm',rarityName:'Tinh Lương',rarityCls:'rarity-fine',cost:1400,spd:34,hp:180,atk:14,crit:.5,desc:'Kiếm ngọc thanh bích · linh quang xanh và vệt gió.'},
  {id:'wolf',name:'Hàn Băng Kiếm',rarityName:'Hiếm',rarityCls:'rarity-rare',cost:3200,spd:46,hp:360,atk:28,crit:1.5,desc:'Lưỡi kiếm băng tinh · hạt băng xanh lam.'},
  {id:'qilin',name:'Xích Viêm Kiếm',rarityName:'Huyền Giai',rarityCls:'rarity-mystic',cost:6400,spd:60,hp:720,atk:58,crit:3,desc:'Kiếm hỏa linh · vệt lửa đỏ vàng rực sáng.'},
  {id:'dragon',name:'Tử Lôi Thiên Kiếm',rarityName:'Địa Giai',rarityCls:'rarity-earth',cost:12000,spd:78,hp:1350,atk:105,crit:5.5,desc:'Tử điện lưu chuyển · kiếm khí sấm tím.'},
  {id:'solar',name:'Kim Dương Thần Kiếm',rarityName:'Thiên Giai',rarityCls:'rarity-earth',cost:20800,spd:93,hp:1900,atk:148,crit:7,desc:'Kim quang chói rực · hào quang mặt trời.'},
  {id:'void',name:'U Minh Đoạt Hồn Kiếm',rarityName:'Thiên Giai',rarityCls:'rarity-earth',cost:32000,spd:106,hp:2600,atk:195,crit:9,desc:'Hồn quang xanh tím · u linh và khói ma ảnh.'},
  {id:'taiat',name:'Thái Ất Ngọc Tiêu Kiếm',rarityName:'Thiên Giai',rarityCls:'rarity-earth',cost:48000,spd:116,hp:3380,atk:258,crit:10.5,desc:'Nguyệt quang bạc ngọc · tiêu vận và cung kiếm khí.'},
  {id:'huyetsat',name:'Huyết Sát Trảm Ma Kiếm',rarityName:'Thánh Giai',rarityCls:'rarity-earth',cost:70000,spd:125,hp:4350,atk:332,crit:12,desc:'Huyết thiết trọng kiếm · vệt trảm đỏ sẫm.'},
  {id:'langvan',name:'Cửu Thiên Lăng Vân Kiếm',rarityName:'Thần Giai',rarityCls:'rarity-earth',cost:100000,spd:133,hp:5550,atk:425,crit:13.5,desc:'Thiên vũ kim bạch · tinh hà và ánh sao.'},
  {id:'quynguyen',name:'Quy Nguyên Vạn Kiếm Chủ',rarityName:'Vô Thượng',rarityCls:'rarity-earth',cost:140000,spd:140,hp:7000,atk:535,crit:15,desc:'Hỗn nguyên cổ kiếm · tứ linh kiếm hộ thể và phù trận ngũ sắc.'}
];

export const WINGS = [
  { id: 'feather', name: 'Thanh Vũ Chi Dực', rarityName: 'Tinh Lương', rarityCls: 'rarity-fine', cost: 1600, spd: 16, hp: 220, atk: 18, crit: 1.0, skillName: 'Thanh Phong Hộ Thân', skillDesc: 'Tăng 50% tốc độ hồi Sinh Lực tự nhiên', hpRegenMult: 1.5, desc: 'Đôi cánh linh hạc nhẹ nhàng phiêu dật.' },
  { id: 'frost', name: 'Băng Tinh Phi Dực', rarityName: 'Hiếm', rarityCls: 'rarity-rare', cost: 3400, spd: 20, hp: 480, atk: 40, crit: 2.5, skillName: 'Hàn Băng Chi Giáp', skillDesc: 'Làm chậm yêu thú khi bị tấn công', chillOnHit: true, desc: 'Ngưng tụ từ hàn băng vạn năm.' },
  { id: 'thunder', name: 'Tử Điện Lôi Dực', rarityName: 'Hiếm', rarityCls: 'rarity-rare', cost: 5200, spd: 24, hp: 680, atk: 60, crit: 4.0, skillName: 'Lôi Động Cửu Thiên', skillDesc: 'Giảm 10% thời gian hồi chiêu kỹ năng', cdRed: 0.1, desc: 'Đôi cánh lôi điện rực sáng bầu trời.' },
  { id: 'flame', name: 'Chu Tước Hỏa Dực', rarityName: 'Huyền Giai', rarityCls: 'rarity-mystic', cost: 7000, spd: 28, hp: 950, atk: 85, crit: 5.0, skillName: 'Niết Bàn Hỏa Vũ', skillDesc: 'Tăng 10% sát thương toàn bộ kỹ năng', skillDmg: 0.1, desc: 'Lông vũ phượng hoàng rực cháy.' },
  { id: 'void', name: 'U Minh Ma Dực', rarityName: 'Huyền Giai', rarityCls: 'rarity-mystic', cost: 8800, spd: 30, hp: 1150, atk: 110, crit: 5.5, skillName: 'Ma Ảnh Đoạt Hồn', skillDesc: 'Hút thêm 3% Sinh Lực khi tung chiêu', lifesteal: 0.03, desc: 'Đôi cánh Ma Đạo nhuốm ánh huyết tím.' },
  { id: 'celestial', name: 'Cửu Thiên Kim Dực', rarityName: 'Địa Giai', rarityCls: 'rarity-earth', cost: 12800, spd: 36, hp: 1700, atk: 145, crit: 8.0, skillName: 'Thiên Tôn Hào Quang', skillDesc: '+15% Sát thương chiêu & -8% sát thương nhận', skillDmg: 0.15, dmgRed: 0.08, desc: 'Thánh dực tiên tôn chiếu rọi hào quang.' },
  { id: 'huyetsat', name: 'Huyết Sát Tu La Dực', rarityName: 'Thánh Giai', rarityCls: 'rarity-earth', cost: 20000, spd: 39, hp: 2250, atk: 188, crit: 9.2, skillName: 'Tu La Huyết Vũ', skillDesc: '+14% sát thương kỹ năng, hút 4% Sinh Lực', skillDmg: 0.14, lifesteal: 0.04, desc: 'Cánh giáp Tu La với huyết nhận đỏ thẫm.' },
  { id: 'moon', name: 'Thái Ất Nguyệt Dực', rarityName: 'Thánh Giai', rarityCls: 'rarity-earth', cost: 30400, spd: 42, hp: 2950, atk: 242, crit: 10.5, skillName: 'Nguyệt Hoa Hộ Thể', skillDesc: '-12% hồi chiêu, -10% sát thương nhận', cdRed: 0.12, dmgRed: 0.10, desc: 'Nguyệt quang ngưng thành cánh mây bạc.' },
  { id: 'starlight', name: 'Tinh Hà Lăng Vân Dực', rarityName: 'Thần Giai', rarityCls: 'rarity-earth', cost: 46000, spd: 45, hp: 3850, atk: 312, crit: 12.0, skillName: 'Tinh Hà Vạn Tượng', skillDesc: '+18% sát thương kỹ năng, -12% hồi chiêu', skillDmg: 0.18, cdRed: 0.12, desc: 'Tinh tú cuộn thành sáu tầng linh vũ.' },
  { id: 'chaos', name: 'Hỗn Nguyên Vạn Linh Dực', rarityName: 'Vô Thượng', rarityCls: 'rarity-earth', cost: 68000, spd: 48, hp: 5000, atk: 405, crit: 13.5, skillName: 'Vạn Linh Quy Nguyên', skillDesc: '+22% sát thương kỹ năng, -12% sát thương nhận, hút 4% Sinh Lực', skillDmg: 0.22, dmgRed: 0.12, lifesteal: 0.04, desc: 'Linh dực sáu tầng kim ngọc, dung hợp vạn nguyên tố.' }
];

export const CONG_PHAP = [
  { id: 'kiem_y', name: 'Kiếm Ý Thông Thiên', mainDesc: '+20% Sát thương Kỹ Năng', subDesc: '+7% Sát thương Kỹ Năng', skillDmg: 0.20, subSkillDmg: 0.07 },
  { id: 'loi_tam', name: 'Lôi Tâm Quyết', mainDesc: '-16% Hồi Chiêu & +8% Bạo Kích', subDesc: '-6% Hồi Chiêu & +3% Bạo', cdRed: 0.16, crit: 8, subCdRed: 0.06, subCrit: 3 },
  { id: 'phuong_hon', name: 'Phượng Hồn Bất Diệt', mainDesc: '-16% Sát Thương Nhận & +15% Máu', subDesc: '-6% Sát Thương Nhận & +5% Máu', dmgRed: 0.16, hpPct: 0.15, subDmgRed: 0.06, subHpPct: 0.05 },
  { id: 'huyen_vu', name: 'Huyền Vũ Đạo Thể', mainDesc: '+30% Phòng Thủ & +14% Máu', subDesc: '+10% Thủ & +5% Máu', defPct: 0.30, hpPct: 0.14, subDefPct: 0.10, subHpPct: 0.05 },
  { id: 'thanh_phong', name: 'Thanh Phong Thân Pháp', mainDesc: '+28 Tốc Chạy & +12% Công Kích', subDesc: '+10 Tốc & +4% Công', spd: 28, atkPct: 0.12, subSpd: 10, subAtkPct: 0.04 },
  { id: 'huyet_sat', name: 'Huyết Sát Tâm Kinh', mainDesc: '+16% Công Kích & Hút 5% Máu Chiêu', subDesc: '+6% Công & Hút 2% Máu', atkPct: 0.16, lifesteal: 0.05, subAtkPct: 0.06, subLifesteal: 0.02 }
];

export const DAO_FOUNDATION_PERKS = [
  { id: 'truc_co', realmReq: 5, name: 'Đạo Cơ · Bất Diệt', desc: '+400 Sinh Lực & +20 Phòng Thủ vĩnh viễn', hp: 400, def: 20 },
  { id: 'ket_dan', realmReq: 8, name: 'Kim Đan · Nhất Khí', desc: '+85 Công Kích & +5% Bạo Kích vĩnh viễn', atk: 85, crit: 5 },
  { id: 'nguyen_anh', realmReq: 9, name: 'Nguyên Anh · Thần Thông', desc: '+15% Sát Thương Kỹ Năng & +15 Tốc chạy', skillDmg: 0.15, spd: 15 },
  { id: 'hoa_than', realmReq: 10, name: 'Hóa Thần · Vạn Pháp Quy Nhất', desc: '+250 Công Kích & +1,800 Sinh Lực', atk: 250, hp: 1800 }
];

export const DAILY_TASKS = [
  { id: 'd_kill', name: 'Diệt Yêu Trừ Ma', desc: 'Tiêu diệt 20 yêu thú bất kỳ', stat: 'kills', goal: 20, rewardJade: 17, rewardXp: 320, rewardIron: 2 },
  { id: 'd_skill', name: 'Luyện Tập Chiêu Thức', desc: 'Thi triển 10 lần kỹ năng binh khí', stat: 'skills', goal: 10, rewardJade: 13, rewardXp: 240, rewardSand: 2 },
  { id: 'd_dash', name: 'Đạp Vân Thân Pháp', desc: 'Dùng Đạp Vân né đòn 3 lần', stat: 'dashes', goal: 3, rewardJade: 10, rewardXp: 180, rewardIron: 1 },
  { id: 'd_herb', name: 'Hái Thuốc Luyện Đan', desc: 'Thu thập 2 cụm Linh Thảo ngoài đồng', stat: 'herbs', goal: 2, rewardJade: 11, rewardXp: 200, rewardSand: 2 },
  { id: 'd_tower', name: 'Thí Luyện Trấn Ma Tháp', desc: 'Vượt 1 tầng Trấn Ma Tháp', stat: 'tower', goal: 1, rewardJade: 23, rewardXp: 500, rewardIron: 3 }
];

export const CHECKIN_REWARDS = [
  { day: 1, label: 'Huyền Thiết x2 + 11 Ngọc', iron: 2, sand: 0, jade: 11 },
  { day: 2, label: 'Minh Văn Sa x2 + 13 Ngọc', iron: 0, sand: 2, jade: 13 },
  { day: 3, label: 'Huyền Thiết x3 + 17 Ngọc', iron: 3, sand: 0, jade: 17 },
  { day: 4, label: 'Minh Văn Sa x3 + 19 Ngọc', iron: 0, sand: 3, jade: 19 },
  { day: 5, label: 'Huyền Thiết x4 + 25 Ngọc', iron: 4, sand: 0, jade: 25 },
  { day: 6, label: 'Minh Văn Sa x4 + 30 Ngọc', iron: 0, sand: 4, jade: 30 },
  { day: 7, label: 'Đại Lễ Bao: 5 Thiết, 5 Sa, 46 Ngọc', iron: 5, sand: 5, jade: 46 }
];
