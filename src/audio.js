// Web Audio API Xianxia Music & SFX Engine
// Multi-layered procedural instruments: Guzheng (plucked zither), Dizi (bamboo flute
// with vibrato & breath chiff), atmospheric bowed pad, temple bronze gong/chimes,
// and synthesized mountain-temple convolution reverb.
// Zero external dependencies; settings stored separately in localStorage.

const AUDIO_KEY = 'vbvd_audio_settings_v1';

// Real 4-bar pentatonic chord progressions & expressive lead motifs per region.
// Each theme defines scale frequencies (Hz), chord root offsets (scale index),
// a sparse lyrical Dizi lead (null = rest), Guzheng arpeggio density, and percussion feel.
const BGM_THEMES = {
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

export const WEAPON_SFX = {
  sword:    { freq: 720, endFreq: 210, type: 'sawtooth', dur: 0.11, gain: 0.055, overtone: 1240 },
  blade:    { freq: 340, endFreq: 95,  type: 'sawtooth', dur: 0.15, gain: 0.075, overtone: 520 },
  staff:    { freq: 240, endFreq: 110, type: 'triangle', dur: 0.13, gain: 0.075, overtone: 480 },
  bow:      { freq: 620, endFreq: 180, type: 'triangle', dur: 0.10, gain: 0.06,  overtone: 980 },
  spear:    { freq: 580, endFreq: 165, type: 'sawtooth', dur: 0.10, gain: 0.058, overtone: 1080 },
  umbrella: { freq: 520, endFreq: 340, type: 'sine',     dur: 0.16, gain: 0.055, overtone: 860 },
  brush:    { freq: 440, endFreq: 640, type: 'sine',     dur: 0.14, gain: 0.05,  overtone: 720 },
  scythe:   { freq: 280, endFreq: 72,  type: 'sawtooth', dur: 0.17, gain: 0.075, overtone: 410 },
  fist:     { freq: 160, endFreq: 48,  type: 'triangle', dur: 0.12, gain: 0.085, overtone: 0 },
  fan:      { freq: 780, endFreq: 420, type: 'sine',     dur: 0.13, gain: 0.05,  overtone: 1320 },
  zither:   { freq: 523, endFreq: 518, type: 'triangle', dur: 0.24, gain: 0.06,  overtone: 784 },
  banner:   { freq: 196, endFreq: 140, type: 'triangle', dur: 0.26, gain: 0.07,  overtone: 392 },
  claw:     { freq: 640, endFreq: 130, type: 'square',   dur: 0.08, gain: 0.05,  overtone: 860 }
};

function resolveThemeKey(zone) {
  if (!zone) return 'safe';
  if (zone.safe || zone.garden) return 'safe';
  const id = String(zone.id || '').toLowerCase();
  const biome = String(zone.biome || zone.baseMap || '').toLowerCase();
  if (biome === 'sea' || /marsh|lake|sea(?!l)|tide/.test(id)) return 'water';
  if (biome === 'frost' || /frost|snow|ice/.test(id)) return 'frost';
  if (biome === 'heaven' || /dawn|heaven|cloud|sealterrace/.test(id)) return 'heaven';
  if (biome === 'thunder' || biome === 'astral' || /peak|thunder|star|sanctum|dragon/.test(id)) {
    return id.includes('ember') ? 'fire' : 'thunder';
  }
  if (/ember|fire|furnace|bell/.test(id)) return 'fire';
  if (biome === 'swords' || /ink|archive|void|tomb|prism|origin/.test(id)) return 'void';
  return 'forest';
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(AUDIO_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return {
      enabled: p.enabled !== false,
      bgmVolume: Number.isFinite(p.bgmVolume) ? Math.max(0, Math.min(1, p.bgmVolume)) : 0.55,
      sfxVolume: Number.isFinite(p.sfxVolume) ? Math.max(0, Math.min(1, p.sfxVolume)) : 0.8
    };
  } catch {
    return null;
  }
}

function makeReverbImpulse(ctx, seconds = 2.1, decay = 2.4) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, decay);
      // Warm gentle tail with soft early diffusion
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
  }
  return buf;
}

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmGain = null;
    this.bgmWet = null;
    this.sfxGain = null;
    const saved = typeof localStorage !== 'undefined' ? loadSettings() : null;
    this.enabled = saved ? saved.enabled : true;
    this.bgmVolume = saved ? saved.bgmVolume : 0.55;
    this.sfxVolume = saved ? saved.sfxVolume : 0.8;
    this.themeKey = 'safe';
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.stepIdx = 0;
  }

  saveSettings() {
    try {
      localStorage.setItem(AUDIO_KEY, JSON.stringify({
        enabled: this.enabled,
        bgmVolume: this.bgmVolume,
        sfxVolume: this.sfxVolume
      }));
    } catch { /* ignore storage restrictions */ }
  }

  getSettings() {
    return {
      enabled: this.enabled,
      bgmVolume: this.bgmVolume,
      sfxVolume: this.sfxVolume,
      themeKey: this.themeKey,
      themeLabel: BGM_THEMES[this.themeKey]?.label || BGM_THEMES.safe.label
    };
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    // BGM Bus: dry + lush mountain-temple reverb send
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.enabled ? this.bgmVolume : 0;

    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.ratio.value = 3.5;

    const reverb = this.ctx.createConvolver();
    reverb.buffer = makeReverbImpulse(this.ctx, 2.2, 2.5);
    const wetFilter = this.ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.value = 2600;
    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.42;

    this.bgmWet = this.ctx.createGain();
    this.bgmWet.gain.value = 1;
    this.bgmWet.connect(reverb);
    reverb.connect(wetFilter);
    wetFilter.connect(wetGain);
    wetGain.connect(compressor);

    this.bgmGain.connect(compressor);
    compressor.connect(this.ctx.destination);

    // Separate SFX Bus
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.enabled ? this.sfxVolume : 0;
    this.sfxGain.connect(this.ctx.destination);
  }

  syncGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.bgmGain) this.bgmGain.gain.setTargetAtTime(this.enabled ? this.bgmVolume : 0, now, 0.05);
    if (this.bgmWet) this.bgmWet.gain.setTargetAtTime(this.enabled ? this.bgmVolume : 0, now, 0.05);
    if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(this.enabled ? this.sfxVolume : 0, now, 0.03);
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    this.saveSettings();
    if (!this.enabled) {
      this.syncGains();
      this.stopBgm();
    } else {
      this.init();
      this.syncGains();
      this.startBgm();
    }
  }

  setBgmVolume(val) {
    this.bgmVolume = Math.max(0, Math.min(1, Number(val) || 0));
    if (this._bgmEl) this._bgmEl.volume = Math.max(0, Math.min(1, this.bgmVolume * 0.62));
    this.saveSettings();
    this.syncGains();
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, Number(val) || 0));
    this.saveSettings();
    this.syncGains();
  }

  setZone(zone) {
    const next = resolveThemeKey(zone);
    if (next === this.themeKey) return;
    this.themeKey = next;
    this.stepIdx = 0;
    if (this.bgmPlaying) {
      this.stopBgm();
      this.startBgm();
    }
  }

  ensureReady() {
    if (!this.enabled) return false;
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return Boolean(this.ctx);
  }

  _connectBgm(node, sendReverb = true) {
    node.connect(this.bgmGain || this.ctx.destination);
    if (sendReverb && this.bgmWet) node.connect(this.bgmWet);
  }

  // --- Traditional Xianxia Instruments ---

  // Guzheng / Cổ Tranh: bright silk-string pluck decaying warmly
  playGuzheng(freq, duration = 0.95, gainAmt = 0.095, delay = 0, bright = 2000) {
    if (!this.ensureReady() || this.bgmVolume <= 0.001) return;
    const now = this.ctx.currentTime + delay;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 1.002, now); // subtle chorus shimmer

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(Math.min(5200, bright * 1.9), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.3), now + duration * 0.65);

    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(gainAmt, now + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.28;

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(g1);
    this._connectBgm(g1, true);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.03);
    osc2.stop(now + duration + 0.03);
  }

  // Sweeping Guzheng pentatonic glissando at dramatic phrase transitions
  playGlissando(scale, startIdx = 0, count = 5, stepSec = 0.048, gainAmt = 0.052, bright = 2200) {
    for (let i = 0; i < count; i++) {
      const f = scale[Math.min(scale.length - 1, startIdx + i)];
      if (f) this.playGuzheng(f, 0.72, gainAmt * (0.8 + i * 0.06), i * stepSec, bright);
    }
  }

  // Dizi / Sáo Trúc: expressive bamboo flute with gentle vibrato & soft breath chiff
  playDizi(freq, duration = 0.85, gainAmt = 0.065, delay = 0) {
    if (!this.ensureReady() || this.bgmVolume <= 0.001) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    // Gentle grace-note scoop from slightly below pitch
    osc.frequency.setValueAtTime(freq * 0.975, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.085);

    // Delayed vibrato LFO
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 5.4;
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.011, now + Math.min(0.28, duration * 0.45));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    // Subtle breathy harmonic overtone
    const over = this.ctx.createOscillator();
    over.type = 'triangle';
    over.frequency.setValueAtTime(freq * 2, now);
    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.14;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmt, now + 0.09);
    env.gain.setValueAtTime(gainAmt * 0.88, now + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(3600, freq * 3.4);

    osc.connect(filter);
    over.connect(overGain);
    overGain.connect(filter);
    filter.connect(env);
    this._connectBgm(env, true);

    osc.start(now);
    over.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.04);
    over.stop(now + duration + 0.04);
    lfo.stop(now + duration + 0.04);
  }

  // Lush atmospheric bowed pad (Root + Fifth + Octave)
  playPad(rootFreq, duration = 2.6, gainAmt = 0.032, delay = 0) {
    if (!this.ensureReady() || this.bgmVolume <= 0.001) return;
    const now = this.ctx.currentTime + delay;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.linearRampToValueAtTime(980, now + duration * 0.5);
    filter.frequency.linearRampToValueAtTime(480, now + duration);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmt, now + duration * 0.25);
    env.gain.setValueAtTime(gainAmt * 0.85, now + duration * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    filter.connect(env);
    this._connectBgm(env, true);

    [0.5, 0.749, 1.0].forEach((mul, idx) => {
      const o = this.ctx.createOscillator();
      o.type = idx === 0 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(rootFreq * mul * (idx === 2 ? 1.003 : 1), now);
      o.connect(filter);
      o.start(now);
      o.stop(now + duration + 0.05);
    });
  }

  // Deep distant bronze temple gong / jade chime
  playTempleGong(rootFreq, gainAmt = 0.05, delay = 0) {
    if (!this.ensureReady() || this.bgmVolume <= 0.001) return;
    const now = this.ctx.currentTime + delay;
    [0.5, 1.0, 2.41].forEach((mul, i) => {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(rootFreq * mul, now);
      const g = this.ctx.createGain();
      const dur = i === 0 ? 2.8 : i === 1 ? 1.8 : 1.1;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainAmt / (i + 1), now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g);
      this._connectBgm(g, true);
      o.start(now);
      o.stop(now + dur + 0.05);
    });
  }

  // Restrained war frame-drum pulse for intense combat maps
  playTaiko(accent = false, gainAmt = 0.075) {
    if (!this.ensureReady() || this.bgmVolume <= 0.001) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(accent ? 132 : 98, now);
    o.frequency.exponentialRampToValueAtTime(42, now + 0.19);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(accent ? gainAmt : gainAmt * 0.55, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    o.connect(g);
    this._connectBgm(g, false);
    o.start(now);
    o.stop(now + 0.26);
  }

  // --- SFX Helpers ---

  tone({ freq = 440, endFreq = null, type = 'triangle', duration = 0.14, gain = 0.08, delay = 0, bus = 'sfx' }) {
    if (!this.ensureReady()) return;
    const dest = bus === 'bgm' ? (this.bgmGain || this.ctx.destination) : (this.sfxGain || this.ctx.destination);
    const volSetting = bus === 'bgm' ? this.bgmVolume : this.sfxVolume;
    if (volSetting <= 0.001) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }
    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(vol);
    vol.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playWeaponAttack(weaponId = 'sword', pitch = 1) {
    const cfg = WEAPON_SFX[weaponId] || WEAPON_SFX.sword;
    this.tone({
      freq: cfg.freq * pitch,
      endFreq: cfg.endFreq * pitch,
      type: cfg.type,
      duration: cfg.dur,
      gain: cfg.gain
    });
    if (cfg.overtone > 0) {
      this.tone({
        freq: cfg.overtone * pitch,
        endFreq: cfg.overtone * 0.72 * pitch,
        type: 'sine',
        duration: cfg.dur * 0.85,
        gain: cfg.gain * 0.45,
        delay: 0.012
      });
    }
    if (weaponId === 'claw') {
      this.tone({
        freq: cfg.freq * 1.15 * pitch,
        endFreq: 180 * pitch,
        type: 'square',
        duration: 0.06,
        gain: 0.038,
        delay: 0.055
      });
    }
  }

  playSlash(pitch = 1) {
    this.playWeaponAttack('sword', pitch);
  }

  playSkill(elem = 'Kim') {
    const map = {
      Kim: [740, 1120],
      'Hỏa': [290, 110],
      'Thủy': [620, 880],
      'Mộc': [480, 680],
      Phong: [560, 920],
      'Vũ': [660, 440],
      'Mặc': [360, 520],
      'Huyết': [240, 130],
      'Lôi': [820, 190]
    };
    const [f1, f2] = map[elem] || [520, 760];
    this.tone({ freq: f1, endFreq: f2, type: 'triangle', duration: 0.19, gain: 0.075 });
    this.tone({ freq: f1 * 1.5, endFreq: f2 * 1.25, type: 'sine', duration: 0.16, gain: 0.035, delay: 0.025 });
  }

  playHit(crit = false) {
    this.tone({
      freq: crit ? 320 : 180,
      endFreq: 65,
      type: crit ? 'square' : 'triangle',
      duration: crit ? 0.12 : 0.08,
      gain: crit ? 0.075 : 0.045
    });
  }

  playPickup() {
    this.tone({ freq: 660, endFreq: 990, type: 'sine', duration: 0.11, gain: 0.055 });
  }

  playPowerGain() {
    if (!this.enabled) return;
    this.tone({ freq: 680, endFreq: 960, type: 'sine', duration: 0.19, gain: 0.055 });
    this.tone({ freq: 1140, endFreq: 1470, type: 'triangle', duration: 0.2, gain: 0.032, delay: 0.12 });
  }

  playPotion() {
    this.tone({ freq: 440, endFreq: 720, type: 'sine', duration: 0.16, gain: 0.055 });
  }

  playThunder() {
    if (!this.ensureReady() || this.sfxVolume <= 0.001) return;
    const bufferSize = this.ctx.sampleRate * 0.32;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.14;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain || this.ctx.destination);
    src.start();
  }

  playBreakthrough() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.tone({ freq: f, type: 'triangle', duration: 0.32, gain: 0.07, delay: idx * 0.09 });
    });
  }

  previewTheme() {
    const th = BGM_THEMES[this.themeKey] || BGM_THEMES.safe;
    this.playPad(th.scale[0], 2.4, 0.038, 0);
    this.playTempleGong(th.scale[0], 0.055, 0);
    this.playGlissando(th.scale, 0, 5, 0.065, 0.065, th.bright);
    this.playDizi(th.scale[5], 0.9, 0.075, 0.36);
    this.playDizi(th.scale[7], 1.1, 0.068, 1.15);
  }

  startBgm() {
    if (!this.enabled || this.bgmPlaying) return;
    // Prefer real MP3 Xianxia BGM (assets/audio/ingame-bgm.mp3) when running in browser
    if (typeof Audio !== 'undefined') {
      this.bgmPlaying = true;
      if (!this._bgmEl) {
        this._bgmEl = new Audio('assets/audio/ingame-bgm.mp3');
        this._bgmEl.loop = true;
        this._bgmEl.preload = 'auto';
        this._bgmEl.onerror = () => { this._bgmEl = null; };
      }
      if (this._bgmEl) {
        this._bgmEl.volume = Math.max(0, Math.min(1, this.bgmVolume * 0.62));
        const p = this._bgmEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        return;
      }
    }
    const th = BGM_THEMES[this.themeKey] || BGM_THEMES.safe;
    this.bgmPlaying = true;
    const tick = () => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running' || this.bgmVolume <= 0.001) return;
      const step = this.stepIdx % 32;
      const bar = Math.floor(step / 8);          // 0..3
      const beatInBar = step % 8;                // 0..7
      const chordIdx = th.chords[bar % th.chords.length];
      const rootFreq = th.scale[chordIdx];

      // Pad & distant temple gong at bar boundaries
      if (beatInBar === 0) {
        this.playPad(rootFreq, (th.tempo * 8.4) / 1000, 0.034, 0);
        if (bar === 0 || (th.gongBeat === 8 && bar === 2)) {
          this.playTempleGong(th.scale[0], 0.048, 0);
        }
      }

      // Guzheng gentle broken chord arpeggio (with a sweeping glissando on phrase start)
      if (step === 0) {
        this.playGlissando(th.scale, chordIdx, 5, 0.048, 0.055, th.bright);
      } else if (beatInBar % 2 === 0 || (th.drum && beatInBar % 2 === 1 && bar % 2 === 1)) {
        const arpNote = th.scale[Math.min(th.scale.length - 1, chordIdx + (th.arp[beatInBar] % 6))];
        const vel = beatInBar === 0 ? 0.095 : beatInBar === 4 ? 0.075 : 0.055;
        this.playGuzheng(arpNote, 0.92, vel, 0, th.bright);
      }

      // Soaring lyrical Dizi flute melody
      const diziIdx = th.dizi[step % th.dizi.length];
      if (diziIdx !== null && diziIdx !== undefined && beatInBar % 2 === 0) {
        const f = th.scale[Math.min(th.scale.length - 1, diziIdx)];
        this.playDizi(f, (th.tempo * 2.55) / 1000, 0.068, 0);
      }

      // Restrained Taiko pulse on intense maps
      if (th.drum) {
        if (beatInBar === 0 || beatInBar === 4) {
          this.playTaiko(beatInBar === 0, 0.068);
        } else if (beatInBar === 6 && bar % 2 === 1) {
          this.playTaiko(false, 0.042);
        }
      }

      this.stepIdx++;
    };
    this.bgmTimer = setInterval(tick, th.tempo);
  }

  stopBgm() {
    this.bgmPlaying = false;
    if (this._bgmEl) {
      try { this._bgmEl.pause(); } catch {}
    }
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sound = new SoundEngine();

export function audioSettingsMarkup() {
  const s = sound.getSettings();
  const bgmPct = Math.round(s.bgmVolume * 100);
  const sfxPct = Math.round(s.sfxVolume * 100);
  return `
    <div class="cult-card">
      <div class="ui-row" style="align-items:center;gap:8px">
        <div>
          <b style="font-size:14px;color:#ffe28a">Âm Thanh Cổ Phong</b>
          <small style="display:block;color:#9eb8ca">Khúc nhạc vùng hiện tại: <b style="color:#8cf5dc">${s.themeLabel}</b></small>
        </div>
        <button id="audio-toggle-master" class="ui-btn-sm ${s.enabled ? 'gold' : 'red'}">${s.enabled ? 'Đang bật' : 'Đang tắt'}</button>
      </div>
    </div>
    <div class="cult-card" style="display:grid;gap:12px">
      <label style="display:grid;gap:4px">
        <div style="display:flex;justify-content:space-between;font-size:12px">
          <span>Nhạc nền (Cổ Tranh · Sáo Trúc · Chuông Chùa)</span>
          <b id="audio-bgm-val" style="color:#ffe28a">${bgmPct}%</b>
        </div>
        <input id="audio-bgm-range" type="range" min="0" max="100" step="5" value="${bgmPct}" />
      </label>
      <label style="display:grid;gap:4px">
        <div style="display:flex;justify-content:space-between;font-size:12px">
          <span>Hiệu ứng (SFX riêng 13 binh khí)</span>
          <b id="audio-sfx-val" style="color:#8cf5dc">${sfxPct}%</b>
        </div>
        <input id="audio-sfx-range" type="range" min="0" max="100" step="5" value="${sfxPct}" />
      </label>
      <div class="ui-row" style="gap:8px">
        <button id="audio-test-bgm" class="ui-btn-sm" style="flex:1">Nghe thử BGM vùng</button>
        <button id="audio-test-sfx" class="ui-btn-sm" style="flex:1">Nghe thử binh khí</button>
      </div>
    </div>
    <small style="display:block;color:#8aa2b5;line-height:1.45">
      Nhạc tu tiên 4 lớp (Cổ Tranh rải âm/vuốt cung, Sáo Trúc ngân rung, Đệm hợp âm &amp; Vang núi cổ tự + Trống trận ở vùng chiến đấu). Cài đặt âm lượng lưu riêng trên trình duyệt, không ảnh hưởng dữ liệu nhân vật.
    </small>`;
}

export function bindAudioSettings(bodyEl, weaponId, onSync) {
  bodyEl.querySelector('#audio-toggle-master')?.addEventListener('click', () => {
    sound.setEnabled(!sound.enabled);
    onSync?.();
  });
  bodyEl.querySelector('#audio-bgm-range')?.addEventListener('input', (e) => {
    const pct = Number(e.target.value) || 0;
    sound.setBgmVolume(pct / 100);
    const lbl = bodyEl.querySelector('#audio-bgm-val');
    if (lbl) lbl.textContent = `${pct}%`;
    onSync?.();
  });
  bodyEl.querySelector('#audio-sfx-range')?.addEventListener('input', (e) => {
    const pct = Number(e.target.value) || 0;
    sound.setSfxVolume(pct / 100);
    const lbl = bodyEl.querySelector('#audio-sfx-val');
    if (lbl) lbl.textContent = `${pct}%`;
    onSync?.();
  });
  bodyEl.querySelector('#audio-test-bgm')?.addEventListener('click', () => {
    if (!sound.enabled) sound.setEnabled(true);
    sound.previewTheme();
    onSync?.();
  });
  bodyEl.querySelector('#audio-test-sfx')?.addEventListener('click', () => {
    if (!sound.enabled) sound.setEnabled(true);
    sound.playWeaponAttack(weaponId || 'sword', 1);
    onSync?.();
  });
}
