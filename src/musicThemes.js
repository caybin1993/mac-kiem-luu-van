export const BGM_THEMES = {
  safe: {
    label: 'Thôn Trang · An Nhiên',
    scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0],
    chords: [0, 4, 3, 2],           // C - Am - G - Em feel
    dizi:   [4, null, 5, 4, 3, null, 2, null, 4, 5, 6, null, 5, 4, 2, null],
    arp:    [0, 2, 3, 5, 4, 2, 3, 5],
    tempo:  360,                    // eighth-note step (ms) -> serene ~83 BPM
    drum:   false,
    gongBeat: 0,
    bright: 1700
  },
  forest: {
    label: 'Trúc Lâm · Thanh Phong',
    scale: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
    chords: [0, 3, 4, 2],
    dizi:   [5, null, 6, 5, 4, 3, 2, null, 3, 4, 5, 7, 6, 5, 4, null],
    arp:    [0, 3, 5, 3, 2, 4, 5, 7],
    tempo:  330,
    drum:   false,
    gongBeat: 0,
    bright: 1950
  },
  water: {
    label: 'Hải Kính · Thủy Triều',
    scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99],
    chords: [0, 2, 4, 3],
    dizi:   [5, 6, null, 5, 3, null, 2, 3, 4, null, 5, 3, 2, 1, 0, null],
    arp:    [0, 3, 4, 6, 5, 3, 2, 4],
    tempo:  380,
    drum:   false,
    gongBeat: 8,
    bright: 1550
  },
  fire: {
    label: 'Xích Viêm · Cổ Chung',
    scale: [220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
    chords: [0, 4, 2, 3],
    dizi:   [5, 5, 7, null, 6, 5, 3, 5, 4, null, 3, 2, 3, 5, 4, null],
    arp:    [0, 2, 3, 5, 0, 3, 5, 7],
    tempo:  270,                    // driving heroic ~111 BPM
    drum:   true,
    gongBeat: 0,
    bright: 2100
  },
  frost: {
    label: 'Hàn Nguyệt · Băng Tâm',
    scale: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0, 987.77, 1174.66],
    chords: [0, 3, 2, 1],
    dizi:   [7, null, 6, 5, 4, null, 3, null, 5, 6, 7, 8, 6, null, 5, null],
    arp:    [0, 2, 4, 6, 3, 5, 6, 8],
    tempo:  390,
    drum:   false,
    gongBeat: 0,
    bright: 2400
  },
  thunder: {
    label: 'Tử Lôi · Cửu Tiêu',
    scale: [196.0, 233.08, 261.63, 293.66, 349.23, 392.0, 466.16, 523.25, 587.33, 698.46],
    chords: [0, 3, 4, 2],
    dizi:   [5, 7, 6, null, 5, 3, 5, 8, 7, 6, 5, null, 3, 4, 5, null],
    arp:    [0, 3, 5, 7, 2, 4, 5, 8],
    tempo:  255,                    // energetic ~117 BPM
    drum:   true,
    gongBeat: 0,
    bright: 2250
  },
  heaven: {
    label: 'Tiên Lộ · Vân Hà',
    scale: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0, 987.77],
    chords: [0, 4, 3, 2],
    dizi:   [5, null, 7, 8, 7, 5, 6, null, 5, 4, 5, 7, 8, null, 9, null],
    arp:    [0, 2, 3, 5, 7, 5, 3, 2],
    tempo:  340,
    drum:   true,
    gongBeat: 0,
    bright: 2350
  },
  void: {
    label: 'Mặc Khư · Hỗn Nguyên',
    scale: [174.61, 207.65, 233.08, 261.63, 311.13, 349.23, 415.3, 466.16, 523.25, 622.25],
    chords: [0, 4, 1, 3],
    dizi:   [5, null, 4, 3, 1, null, 2, 4, 5, 7, 6, null, 4, 3, 0, null],
    arp:    [0, 2, 4, 5, 3, 1, 4, 6],
    tempo:  395,
    drum:   true,
    gongBeat: 8,
    bright: 1450
  }
};

