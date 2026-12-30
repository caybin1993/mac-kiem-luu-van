import {AdaptiveMusicEngine,musicFamily,musicMode,musicPlan} from './adaptiveMusic.js';
import {BGM_THEMES} from './musicThemes.js';
import {CombatSfxEngine,weaponAudio,skillAudio,stepAudio,bossAudio,realmAudio,impactAudio,thunderAudio} from './combatAudio.js';
import {AmbientEngine,ambientProfile} from './mapAudio.js';
// Web Audio API Xianxia Music & SFX Engine
// Multi-layered procedural instruments: Guzheng (plucked zither), Dizi (bamboo flute
// with vibrato & breath chiff), atmospheric bowed pad, temple bronze gong/chimes,
// and an adaptive rendered-loop mixer.
// Zero external dependencies; settings stored separately in localStorage.

const AUDIO_KEY = 'vbvd_audio_settings_v1';

// Real 4-bar pentatonic chord progressions & expressive lead motifs per region.
// Each theme defines scale frequencies (Hz), chord root offsets (scale index),
// a sparse lyrical Dizi lead (null = rest), Guzheng arpeggio density, and percussion feel.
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

function loadSettings() {
  try {
    const raw = localStorage.getItem(AUDIO_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return {
      enabled: p.enabled !== false,
      bgmStyle: p.bgmStyle==='classic'?'classic':'adaptive',
      bgmVolume: Number.isFinite(p.bgmVolume) ? Math.max(0, Math.min(1, p.bgmVolume)) : 0.55,
      ambientVolume: Number.isFinite(p.ambientVolume) ? Math.max(0, Math.min(1, p.ambientVolume)) : 0.32,
      sfxVolume: Number.isFinite(p.sfxVolume) ? Math.max(0, Math.min(1, p.sfxVolume)) : 0.8
    };
  } catch {
    return null;
  }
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
    this.ambientVolume = saved ? saved.ambientVolume : 0.32;
    this.ambient = null;this.ambientZone=null;
    this.themeKey = 'safe';
    this.bgmStyle=saved?.bgmStyle||'adaptive';this.musicZone={id:'village',safe:true};this.musicState={};this.musicPlan=musicPlan(this.musicZone);
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.stepIdx = 0;
  }

  saveSettings() {
    try {
      localStorage.setItem(AUDIO_KEY, JSON.stringify({
        enabled: this.enabled,
        bgmVolume: this.bgmVolume, bgmStyle:this.bgmStyle,
        sfxVolume: this.sfxVolume, ambientVolume:this.ambientVolume
      }));
    } catch { /* ignore storage restrictions */ }
  }

  getSettings() {
    return {
      enabled: this.enabled,
      bgmVolume: this.bgmVolume,
      sfxVolume: this.sfxVolume, ambientVolume:this.ambientVolume, ambientLabel:this.ambientZone?ambientProfile(this.ambientZone).label:'Chưa vào bản đồ',
      themeKey: this.themeKey,
      bgmStyle:this.bgmStyle, themeLabel:this.bgmStyle==='classic'?'Nhạc nền cũ':this.adaptiveMusic?.current?.plan.label||this.musicPlan?.label||BGM_THEMES.safe.label
    };
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    // BGM bus with light peak compression
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.enabled ? this.bgmVolume : 0;

    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.ratio.value = 3.5;

    // Adaptive loops already contain spatial timbre; avoid continuous convolution on mobile.
    this.bgmWet=null;
    this.bgmGain.connect(compressor);
    compressor.connect(this.ctx.destination);
    this.adaptiveMusic=new AdaptiveMusicEngine(this.ctx,this.bgmGain);

    // Separate SFX Bus
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.enabled ? this.sfxVolume : 0;
    this.sfxGain.connect(this.ctx.destination);
    this.combatSfx=new CombatSfxEngine(this.ctx,this.sfxGain);
    this.ambient=new AmbientEngine(this.ctx);this.ambient.setVolume(this.ambientVolume);
    if(typeof document!=='undefined')document.addEventListener?.('visibilitychange',()=>{if(document.hidden){this.ambient?.stop();this.combatSfx?.stop();this.adaptiveMusic?.stop();this._bgmEl?.pause();}else if(this.bgmPlaying)this.refreshMusic();});
  }

  syncGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.bgmGain) this.bgmGain.gain.setTargetAtTime(this.enabled ? this.bgmVolume : 0, now, 0.05);
    if (this.bgmWet) this.bgmWet.gain.setTargetAtTime(this.enabled ? this.bgmVolume : 0, now, 0.05);
    if(this.ambient){this.ambient.enabled=this.enabled;this.ambient.setVolume(this.ambientVolume);if(!this.enabled)this.ambient.stop();}
    if(!this.enabled||this.sfxVolume<=.001)this.combatSfx?.stop();
    if(!this.enabled||this.bgmVolume<=.001){this.adaptiveMusic?.stop();this._bgmEl?.pause();}else if(this.bgmPlaying)this.refreshMusic();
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

  setAmbientVolume(val){this.ambientVolume=Math.max(0,Math.min(1,Number(val)||0));this.saveSettings();this.syncGains();}

  updateAmbient(zone,weather,light,time,spatial=null){
    if(!this.ambient||this.ambientAllowed===false)return;this.ambientZone=zone;
    this.ambient.update(zone,weather,light,time,{enabled:this.enabled,hidden:typeof document!=='undefined'&&document.hidden,spatial});
  }

  setZone(zone) {
    this.ambientZone=zone;this.musicZone=zone;this.themeKey=musicFamily(zone);this.musicState={safe:zone.safe};this.musicPlan=musicPlan(zone,'explore');this.refreshMusic();
  }
  updateMusic(zone,state={}){
    this.musicZone=zone;this.themeKey=musicFamily(zone);this.musicState=state;
    const mode=musicMode({...state,safe:zone.safe&&!state.arena});const p=musicPlan(zone,mode,state.realm);
    this.musicPlan=p;this.refreshMusic();
  }
  setBgmStyle(style,save=true){const next=style==='classic'?'classic':'adaptive';if(next===this.bgmStyle)return;const was=this.bgmPlaying;this.stopBgm();this.bgmStyle=next;if(save)this.saveSettings();if(was)this.startBgm();}
  refreshMusic(){
    if(!this.bgmPlaying||!this.enabled||this.bgmVolume<=.001||typeof document!=='undefined'&&document.hidden)return;
    if(this.bgmStyle==='classic'&&typeof Audio!=='undefined'&&!this._classicFailed){
      if(!this._bgmEl){this._bgmEl=new Audio('assets/audio/ingame-bgm.mp3');this._bgmEl.loop=true;this._bgmEl.preload='auto';this._bgmEl.onerror=()=>{this._classicFailed=true;this._bgmEl?.pause();this.refreshMusic();};}
      this._bgmEl.volume=Math.max(0,Math.min(1,this.bgmVolume*.62));if(this._bgmEl.paused&&!this._classicStarting&&!this._classicBlocked){this._classicStarting=true;Promise.resolve(this._bgmEl.play()).catch(()=>{this._classicBlocked=true;}).finally(()=>{this._classicStarting=false;});}return;
    }
    if(this.ctx?.state==='running')this.adaptiveMusic?.request(this.musicPlan);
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

  playCombatRecipe(recipe,options={}) {
    if(!this.enabled||this.sfxVolume<=.001||typeof document!=='undefined'&&document.hidden||!this.ensureReady())return false;
    return this.combatSfx?.play(recipe,options)||false;
  }
  playWeaponAttack(weaponId='sword',pitch=1){const r=weaponAudio(weaponId),q=Math.round(Math.max(.7,Math.min(1.4,Number(pitch)||1))*10)/10;return this.playCombatRecipe({...r,key:r.key+':'+q,freq:r.freq*q},{gain:.19,priority:2,interval:.06});}
  playSlash(pitch=1){return this.playWeaponAttack('sword',pitch);}
  playSkill(elem='Kim',weaponId=null,skill=null,slot=0){
    // Legacy UI and utility calls still work; real combat supplies exact skill ID.
    if(!weaponId)weaponId=({Kim:'sword','Hỏa':'blade','Thủy':'staff','Mộc':'bow','Thổ':'fist',Phong:'fan','Vũ':'umbrella','Mặc':'brush','Huyết':'scythe','Âm':'banner','Sát':'claw'})[elem]||'sword';
    return this.playCombatRecipe(skillAudio(weaponId,skill||{id:'utility',type:'cone'},slot),{gain:.23,priority:3,interval:.045});
  }
  playHit(crit=false){return this.playCombatRecipe(impactAudio(crit),{gain:crit?.17:.11,priority:1,interval:.075});}
  playFootstep(surface,variant=0){return this.playCombatRecipe(stepAudio(surface,variant),{gain:.075,priority:0,interval:.20});}
  playBoss(boss,event,listener){const dx=(boss.x||0)-(listener?.x||0),dy=(boss.y||0)-(listener?.y||0),dist=listener?Math.hypot(dx,dy):0;if(dist>640)return false;return this.playCombatRecipe(bossAudio(boss,event),{gain:.28*Math.max(.12,1-dist/720),pan:Math.max(-.75,Math.min(.75,dx/420)),priority:event==='rage'||event==='death'?4:3,interval:.10});}
  playRealm(index,event='success'){return this.playCombatRecipe(realmAudio(index,event),{gain:.32,priority:5,interval:.15});}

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

  playThunder(){return this.playCombatRecipe(thunderAudio(),{gain:.26,priority:4,interval:.16});}

  playBreakthrough() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.tone({ freq: f, type: 'triangle', duration: 0.32, gain: 0.07, delay: idx * 0.09 });
    });
  }

  previewTheme(){if(!this.bgmPlaying)this.startBgm();else{this._classicBlocked=false;this.ensureReady();this.refreshMusic();}}
  startBgm(){if(!this.enabled)return;this.bgmPlaying=true;this._classicBlocked=false;this.ensureReady();this.refreshMusic();if(this.ctx?.state==='suspended')this.ctx.resume().then(()=>this.refreshMusic()).catch(()=>{});}
  stopBgm(){this.bgmPlaying=false;this.adaptiveMusic?.stop();try{this._bgmEl?.pause();}catch{}if(this.bgmTimer){clearInterval(this.bgmTimer);this.bgmTimer=null;}}

}

export const sound = new SoundEngine();

export function audioSettingsMarkup() {
  const s = sound.getSettings();
  const bgmPct = Math.round(s.bgmVolume * 100);
  const sfxPct = Math.round(s.sfxVolume * 100);
  const ambientPct=Math.round(s.ambientVolume*100);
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
      <label style="display:grid;gap:4px">Chế độ nhạc nền<select id="audio-bgm-style"><option value="adaptive" ${s.bgmStyle==='adaptive'?'selected':''}>Thích ứng theo bản đồ &amp; chiến đấu</option><option value="classic" ${s.bgmStyle==='classic'?'selected':''}>Nhạc nền cũ</option></select></label>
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
      <label style="display:grid;gap:4px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>Âm thanh môi trường</span><b id="audio-ambient-val" style="color:#8cf5dc">${ambientPct}%</b></div><input id="audio-ambient-range" type="range" min="0" max="100" step="5" value="${ambientPct}" /><small style="color:#9eb8ca">${s.ambientLabel}</small></label>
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
  bodyEl.querySelector('#audio-bgm-style')?.addEventListener('change',e=>{sound.setBgmStyle(e.target.value);onSync?.();});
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
  bodyEl.querySelector('#audio-ambient-range')?.addEventListener('input',e=>{const pct=Number(e.target.value)||0;sound.setAmbientVolume(pct/100);const label=bodyEl.querySelector('#audio-ambient-val');if(label)label.textContent=pct+'%';onSync?.();});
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
