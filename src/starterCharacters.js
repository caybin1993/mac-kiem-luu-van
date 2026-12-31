// Starter character roster: 6 selectable characters (3 female, 3 male).
// Every starter has front, side and back sprite sheets.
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
    back: 'assets/player_nu_back_4x3.png',
    accent: '#c8a2e8',
    robeWidth: 0.86,
    suggestedWeapons: ['sword', 'umbrella']
  },
  {
    id: 'nam',
    name: 'Mặc Lam Kiếm Tu',
    defaultDaoName: 'Mặc Vân Tiêu',
    gender: 'male',
    tag: 'Mặc Lam',
    portrait: 'assets/ui/chibi-thanh-van.png',
    front: 'assets/player_thanh_van_front_4x3.png',
    side: 'assets/player_thanh_van_side_4x3.png',
    back: 'assets/player_thanh_van_back_4x3.png',
    accent: '#58b4d1',
    robeWidth: 0.92,
    suggestedWeapons: ['sword', 'blade']
  },
  {
    id: 'thanh_nu',
    name: 'Thanh Liên Tiên Tử',
    defaultDaoName: 'Thanh Liên Nhi',
    gender: 'female',
    tag: 'Mộc Ngọc',
    portrait: 'assets/ui/chibi-bich-lac.png',
    front: 'assets/player_bich_lac_front_4x3.png',
    side: 'assets/player_bich_lac_side_4x3.png',
    back: 'assets/player_bich_lac_back_4x3.png',
    accent: '#6cc98d',
    robeWidth: 0.92,
    suggestedWeapons: ['umbrella', 'fan']
  },
  {
    id: 'bang_nu',
    name: 'Hàn Sương Nguyệt Cơ',
    defaultDaoName: 'Hàn Nguyệt Cơ',
    gender: 'female',
    tag: 'Băng Sương',
    portrait: 'assets/ui/chibi-bang-nu.png',
    front: 'assets/player_bang_nu_reference_front_4x3.png',
    side: 'assets/player_bang_nu_reference_side_4x3.png',
    back: 'assets/player_bang_nu_reference_back_4x3.png',
    accent: '#8cd6ff',
    robeWidth: 1,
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
    back: 'assets/player_hoa_tu_back_4x3.png',
    accent: '#ff8a70',
    robeWidth: 0.89,
    suggestedWeapons: ['blade', 'spear']
  },
  {
    id: 'loi_tu',
    name: 'Tử Tiêu Lôi Tu',
    defaultDaoName: 'Tử Tiêu Quân',
    gender: 'male',
    tag: 'Lôi Đình',
    portrait: 'assets/ui/chibi-huyen-mac.png',
    front: 'assets/player_huyen_mac_front_4x3.png',
    side: 'assets/player_huyen_mac_side_4x3.png',
    back: 'assets/player_huyen_mac_back_4x3.png',
    accent: '#9ca8c4',
    robeWidth: 0.89,
    suggestedWeapons: ['spear', 'fist']
  }
];

export const STARTER_CHARACTER_MAP = Object.fromEntries(
  STARTER_CHARACTERS.map((char) => [char.id, char])
);

const LEGACY_CHAR_ALIAS = {
  female: 'nu',
  male: 'nam',
  thanh_van: 'nam',
  bich_lac: 'thanh_nu',
  huyen_mac: 'loi_tu'
};

export function resolveStarterCharacter(characterId, gender = 'female') {
  if (characterId && STARTER_CHARACTER_MAP[characterId]) {
    return STARTER_CHARACTER_MAP[characterId];
  }
  if (characterId && LEGACY_CHAR_ALIAS[characterId]) {
    return STARTER_CHARACTER_MAP[LEGACY_CHAR_ALIAS[characterId]];
  }
  return gender === 'female' ? STARTER_CHARACTER_MAP.nu : STARTER_CHARACTER_MAP.nam;
}
