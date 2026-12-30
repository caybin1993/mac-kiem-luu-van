export const CHARACTER_SKINS = Object.freeze({
  lam_van: {
    name: 'Lam Vân Đạo Bào',
    detail: 'Tơ lam đậm, viền bạc và nếp áo thêu tinh văn.',
    element: 'thuy',
    price: 500,
    icon: 'assets/gear/sets/thuy/body_6.png',
    shade: ['#17263c', '#2c547c', '#5489b9', '#9fd5df', '#f1fcf7'],
    trim: '#d5faf1',
    motif: 'crystal'
  },
  son_tra: {
    name: 'Sơn Trà Vũ Y',
    detail: 'Lụa hồng trầm, nẹp đồng và họa tiết cánh hoa.',
    element: 'hoa',
    price: 900,
    icon: 'assets/gear/sets/hoa/body_6.png',
    shade: ['#412337', '#843d57', '#c76477', '#ed9e9a', '#ffe0c1'],
    trim: '#ffd497',
    motif: 'feather'
  },
  da_truc: {
    name: 'Dạ Trúc Huyền Y',
    detail: 'Gấm lục sẫm, đai ngọc và đường thêu xanh non.',
    element: 'moc',
    price: 1200,
    icon: 'assets/gear/sets/moc/body_6.png',
    shade: ['#142b2b', '#28564d', '#428a70', '#8ec39b', '#e6edd7'],
    trim: '#c4e89c',
    motif: 'scale'
  }
});

export function getCharacterSkin(id) {
  return Object.hasOwn(CHARACTER_SKINS, id) ? CHARACTER_SKINS[id] : null;
}
