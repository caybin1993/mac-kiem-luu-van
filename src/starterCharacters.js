// Starter character roster (2 original + 4 new matching 1152x864 4x3 pixel-art sheets).
// Existing saves without characterId seamlessly fall back to gender ('female' -> 'nu', 'male' -> 'nam').
export const STARTER_CHARACTERS = [
  {
    id: 'nu',
    name: 'Tử Liên Nữ Tu',
    defaultDaoName: 'Lăng Nhược Khê',
    gender: 'female',
    tag: 'Tử Liên',
    portrait: 'assets/ui/chibi-female.png',
    front: 'assets/player_nu_front_4x3.png',
    side: 'assets/player_nu_side_4x3.png',
    accent: '#c8a2e8',
    suggestedWeapons: ['sword', 'umbrella']
  },
  {
    id: 'nam',
    name: 'Mặc Lam Kiếm Tu',
    defaultDaoName: 'Mặc Vân Tiêu',
    gender: 'male',
    tag: 'Mặc Lam',
    portrait: 'assets/ui/chibi-male.png',
    front: 'assets/player_nam_front_4x3.png',
    side: 'assets/player_nam_side_4x3.png',
    accent: '#8ab4e8',
    suggestedWeapons: ['sword', 'blade']
  },
  {
    id: 'thanh_nu',
    name: 'Thanh Liên Tiên Tử',
    defaultDaoName: 'Thanh Liên Nhi',
    gender: 'female',
    tag: 'Mộc Ngọc',
    portrait: 'assets/ui/chibi-thanh-nu.png',
    front: 'assets/player_thanh_nu_front_4x3.png',
    side: 'assets/player_thanh_nu_side_4x3.png',
    accent: '#76e0b8',
    suggestedWeapons: ['umbrella', 'fan']
  },
  {
    id: 'bang_nu',
    name: 'Hàn Sương Nguyệt Cơ',
    defaultDaoName: 'Hàn Nguyệt Cơ',
    gender: 'female',
    tag: 'Băng Sương',
    portrait: 'assets/ui/chibi-bang-nu.png',
    front: 'assets/player_bang_nu_front_4x3.png',
    side: 'assets/player_bang_nu_side_4x3.png',
    accent: '#8cd6ff',
    suggestedWeapons: ['staff', 'zither']
  },
  {
    id: 'hoa_tu',
    name: 'Xích Diễm Kiếm Hiệp',
    defaultDaoName: 'Xích Diễm Trần',
    gender: 'male',
    tag: 'Hỏa Diễm',
    portrait: 'assets/ui/chibi-hoa-tu.png',
    front: 'assets/player_hoa_tu_front_4x3.png',
    side: 'assets/player_hoa_tu_side_4x3.png',
    accent: '#ff8a70',
    suggestedWeapons: ['blade', 'spear']
  },
  {
    id: 'loi_tu',
    name: 'Tử Tiêu Đạo Tôn',
    defaultDaoName: 'Tử Tiêu Quân',
    gender: 'male',
    tag: 'Tử Lôi',
    portrait: 'assets/ui/chibi-loi-tu.png',
    front: 'assets/player_loi_tu_front_4x3.png',
    side: 'assets/player_loi_tu_side_4x3.png',
    accent: '#c59cff',
    suggestedWeapons: ['brush', 'scythe']
  }
];

export const STARTER_CHARACTER_MAP = Object.fromEntries(STARTER_CHARACTERS.map(c => [c.id, c]));

export function resolveStarterCharacter(characterId, gender = 'female') {
  if (characterId && STARTER_CHARACTER_MAP[characterId]) return STARTER_CHARACTER_MAP[characterId];
  return gender === 'male' ? STARTER_CHARACTER_MAP.nam : STARTER_CHARACTER_MAP.nu;
}
