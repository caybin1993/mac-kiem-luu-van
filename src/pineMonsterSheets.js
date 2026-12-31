import {trackSceneImage} from './sceneArtLoading.js';
// 4x2 Animated Sprite Sheet Loader for Thính Tùng Nguyên (`pine`)
// 3 sheets:
//   - pine_wolf_4x2.png   (Sương Lang / Bạch Lang Vương)
//   - pine_ape_4x2.png    (Linh Hầu)
//   - pine_bandit_4x2.png (Sơn Tặc Tùng Lâm)
// Layout: Row 0 (cols 0..3) = Walk/Idle, Row 1 (cols 0..3) = Attack

// Bộ tạo hình chibi riêng, giữ nguyên kind và nhiệm vụ; bộ 4x2 cũ dùng dự phòng.
export const PINE_CHIBI_SIZES=Object.freeze({wolf:78,ape:76,wolfBoss:126,bandit:76,golem:92});
const chibiFrames=new Map();
function pineKey(e,zoneId){
  if(!e||zoneId!=='pine'||e.studioMonster?.animation)return null;
  const key=e.customAssetKey==='pine_son_tac_tung_lam'?'bandit':e.customAssetKey==='pine_lao_tung_moc_khoi'?'golem':e.kind;
  return Object.hasOwn(PINE_CHIBI_SIZES,key)?key:null;
}
function chibiImage(key,index){
  if(typeof Image!=='function')return null;
  const id=key+'-'+index;
  if(!chibiFrames.has(id)){
    const im=new Image();
    im.src='assets/monsters/pine-chibi/'+id+'.png?v=20261229pine2';
    chibiFrames.set(id,im);
  }
  const im=chibiFrames.get(id);
  trackSceneImage(im);
  return im.complete&&im.naturalWidth>0?im:null;
}
export function preloadPineChibi(){
  for(const key of Object.keys(PINE_CHIBI_SIZES))for(let i=0;i<3;i++)chibiImage(key,i);
}
export function getPineChibiFrame(e,time=0,zoneId=''){
  const key=pineKey(e,zoneId);
  if(!key)return null;
  const index=e.dead?0:e.attackAnim>0?2:e.cast?(e.cast.left<e.cast.total*.3?2:0):e.moving?(Math.floor((e.walkAnim||time)*8)%2):0;
  return chibiImage(key,index)||chibiImage(key,0);
}

const VER = '20261227pine1';
const SHEETS = {
  wolf: `assets/monsters/pine_wolf_4x2.png?v=${VER}`,
  ape: `assets/monsters/pine_ape_4x2.png?v=${VER}`,
  bandit: `assets/monsters/pine_bandit_4x2.png?v=${VER}`
};

const state = {};

function ensureSheet(key) {
  if (!SHEETS[key]) return null;
  let st = state[key];
  if (!st) {
    st = { img: null, pending: null, ready: false, loading: false, frames: new Map() };
    state[key] = st;
  }
  if (!st.ready && !st.loading && typeof Image === 'function') {
    st.loading = true;
    const img = new Image();
    st.pending=img;
    img.onload = () => {
      st.img = img;
      st.ready = true;
      st.loading = false;
      st.frames.clear();
    };
    img.onerror = () => {
      st.loading = false;
    };
    img.src = SHEETS[key];
  }
  if(!st.ready)trackSceneImage(st.pending);
  return st.ready ? st : null;
}

function sliceCell(key, col, row) {
  const st = ensureSheet(key);
  if (!st || typeof document === 'undefined') return null;
  const cacheKey = `${row}:${col}`;
  if (st.frames.has(cacheKey)) return st.frames.get(cacheKey);

  const cw = Math.floor(st.img.width / 4);
  const ch = Math.floor(st.img.height / 2);
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(st.img, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
  st.frames.set(cacheKey, c);
  return c;
}

export function preloadPineMonsterSheets() {
  ensureSheet('wolf');
  ensureSheet('ape');
  ensureSheet('bandit');
}

preloadPineMonsterSheets();

export function getPineMonsterSize(enemy, zoneId = '') {
  const key=pineKey(enemy,zoneId);
  if(key&&chibiImage(key,0))return PINE_CHIBI_SIZES[key];
  if (!enemy || zoneId !== 'pine') return 0;
  if (enemy.kind === 'wolfBoss') return 112;
  if (enemy.kind === 'wolf') return 84;
  if (enemy.kind === 'ape') return 80;
  if (enemy.customAssetKey === 'pine_son_tac_tung_lam' || enemy.visualKind === 'bandit') return 80;
  return 0;
}

export function getPineMonsterFrame(enemy, time = 0, zoneId = '') {
  if (!enemy || zoneId !== 'pine') return null;
  let key = null;
  if (enemy.kind === 'wolf' || enemy.kind === 'wolfBoss') key = 'wolf';
  else if (enemy.kind === 'ape') key = 'ape';
  else if (enemy.customAssetKey === 'pine_son_tac_tung_lam' || enemy.visualKind === 'bandit') key = 'bandit';
  if (!key) return null;

  if (!ensureSheet(key)) return null;

  // Row 1 (cols 0..3): Attack animation when striking
  if (enemy.attackAnim > 0) {
    const p = Math.max(0, Math.min(0.999, 1 - enemy.attackAnim / 0.30));
    const col = Math.floor(p * 4);
    return sliceCell(key, col, 1);
  }

  // Row 0 (cols 0..3): Walk cycle when moving, gentle stance cycle when idle
  if (enemy.moving && !enemy.dead) {
    const col = Math.floor((enemy.walkAnim || time * 6) * 6) % 4;
    return sliceCell(key, col, 0);
  }

  const idleCol = Math.floor(time * 2.5 + (enemy.id || 0) * 0.7) % 4;
  return sliceCell(key, idleCol, 0);
}
