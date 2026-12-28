// Multi-level weapon evolution forms (Lv.1 .. Lv.10) for all 13 weapon schools.
export const WEAPON_LEVEL_SCHOOLS = [
  'sword', 'blade', 'staff', 'bow',
  'spear', 'umbrella', 'brush', 'scythe',
  'fist', 'fan', 'zither', 'banner',
  'claw'
];
export const MAX_WEAPON_VISUAL_LEVEL = 10;

export const WEAPON_LEVEL_TIERS = [
  { level: 1, name: 'Phàm Khí', color: '#9aaab8' },
  { level: 2, name: 'Tinh Thiết', color: '#c7d4df' },
  { level: 3, name: 'Bách Luyện', color: '#72d697' },
  { level: 4, name: 'Linh Văn', color: '#54c4ff' },
  { level: 5, name: 'Huyền Ngọc', color: '#5ef2ff' },
  { level: 6, name: 'Địa Mạch', color: '#9d8cff' },
  { level: 7, name: 'Thiên Quang', color: '#ffd46e' },
  { level: 8, name: 'Long Hồn', color: '#ff9c54' },
  { level: 9, name: 'Thánh Dực', color: '#ff6e9c' },
  { level: 10, name: 'Thần Khí', color: '#ffe98f' }
];

const SCHOOL_SET = new Set(WEAPON_LEVEL_SCHOOLS);
const spriteCache = new Map();

export const FORGE_MATERIALS = {
  frontierSeal:{name:'Ngoại Vực Linh Ấn',source:'Yêu Vương tại 8 cảnh Ngoại Vực',color:'#87dcb1',rar:2},
  heavenEssence:{name:'Thiên Quang Tinh Hoa',source:'Bạch Vân Thiên Đài, Tinh Lôi Thần Uyên và Linh Giới',color:'#ffd489',rar:3},
  spiritCore:{name:'Linh Giới Hồn Hạch',source:'Yêu Vương tại 5 cảnh Linh Giới',color:'#a9abff',rar:3},
  ascensionShard:{name:'Phi Thăng Thần Thạch',source:'Cửu Thiên Lôi Phượng tại Cửu Tiêu Lăng Vân Đài',color:'#ff8ec9',rar:4}
};
export const FORGE_RECIPES = {
  6:{jade:500,items:{frontierSeal:5}},
  7:{jade:1000,items:{frontierSeal:8,heavenEssence:3}},
  8:{jade:1800,items:{heavenEssence:5,spiritCore:4}},
  9:{jade:3200,items:{spiritCore:8,ascensionShard:2}},
  10:{jade:5500,items:{heavenEssence:8,spiritCore:12,ascensionShard:4}}
};
export function forgeBossRewards(zone){
  if(zone?.spirit)return {spiritCore:2,heavenEssence:1,...(zone.id==='nineHeavens'?{ascensionShard:1}:{})};
  if(zone?.frontier)return {frontierSeal:2,...(['cloudTerrace','starSanctum'].includes(zone.id)?{heavenEssence:1}:{})};
  return {};
}

// Preserve already-unlocked forms in legacy saves, while new characters earn Lv.6–10.
export function normalizeWeaponEvolution(profile){
  if(!profile.weaponEvolution || typeof profile.weaponEvolution!=='object'){
    profile.weaponEvolution={};
    for(const id of WEAPON_LEVEL_SCHOOLS){
      const old=Math.min(10,Math.floor(Number(profile.mastery?.[id]?.level)||1));
      if(old>=6)profile.weaponEvolution[id]=old;
    }
  }
  profile.items??={};
  for(const id of Object.keys(FORGE_MATERIALS))profile.items[id]=Math.max(0,Math.floor(Number(profile.items[id])||0));
}

export function hasWeaponLevels(weaponId) {
  return SCHOOL_SET.has(weaponId);
}

export function getWeaponLevelIconUrl(weaponId, level = 1) {
  if (!hasWeaponLevels(weaponId)) return null;
  const lv = Math.max(1, Math.min(MAX_WEAPON_VISUAL_LEVEL, Math.floor(Number(level) || 1)));
  return `assets/weapons/${weaponId}/lv${lv}.png`;
}

export function getWeaponLevelInfo(level = 1) {
  const lv = Math.max(1, Math.min(MAX_WEAPON_VISUAL_LEVEL, Math.floor(Number(level) || 1)));
  return WEAPON_LEVEL_TIERS[lv - 1];
}

export function preloadWeaponLevelSprites() {
  if (typeof Image !== 'function') return;
  for (const weaponId of WEAPON_LEVEL_SCHOOLS) {
    for (let lv = 1; lv <= MAX_WEAPON_VISUAL_LEVEL; lv++) {
      const key = `${weaponId}:${lv}`;
      if (spriteCache.has(key)) continue;
      const img = new Image();
      const entry = { img, ready: false };
      img.onload = () => { entry.ready = true; };
      img.onerror = () => { entry.ready = false; };
      const asset = getWeaponLevelIconUrl(weaponId, lv);
      img.src = typeof URL === 'function' && import.meta.url ? new URL('../'+asset, import.meta.url).href : asset;
      spriteCache.set(key, entry);
    }
  }
}
preloadWeaponLevelSprites();

export function getWeaponLevelSprite(weaponId, level = 1) {
  if (!hasWeaponLevels(weaponId)) return null;
  const lv = Math.max(1, Math.min(MAX_WEAPON_VISUAL_LEVEL, Math.floor(Number(level) || 1)));
  const entry = spriteCache.get(`${weaponId}:${lv}`);
  return entry?.ready && entry.img?.naturalWidth ? entry.img : null;
}

export function getUnlockedWeaponLevel(profile, weaponId) {
  const masteryLv = Number(profile?.mastery?.[weaponId]?.level) || 1;
  const forged=Math.max(5,Math.min(10,Math.floor(Number(profile?.weaponEvolution?.[weaponId])||5)));
  return Math.max(1, Math.min(MAX_WEAPON_VISUAL_LEVEL, Math.floor(masteryLv),forged));
}

export function getActiveWeaponLevel(profile, weaponId) {
  const unlocked = getUnlockedWeaponLevel(profile, weaponId);
  const chosen = Number(profile?.weaponLevels?.[weaponId]);
  if (Number.isFinite(chosen) && chosen >= 1 && chosen <= unlocked) {
    return Math.floor(chosen);
  }
  return unlocked;
}

export function setActiveWeaponLevel(profile, weaponId, level) {
  if (!profile || !hasWeaponLevels(weaponId)) return false;
  const unlocked = getUnlockedWeaponLevel(profile, weaponId);
  const target=Number(level);
  if(!Number.isInteger(target)||target<1||target>unlocked)return false;
  profile.weaponLevels ??= {};
  profile.weaponLevels[weaponId] = target;
  return true;
}

export function getForgeStatus(profile,weaponId){
  if(!profile||!hasWeaponLevels(weaponId))return null;
  const level=Math.max(5,Math.min(10,Math.floor(Number(profile.weaponEvolution?.[weaponId])||5)))+1;
  const recipe=FORGE_RECIPES[level];
  if(!recipe)return null;
  const mastery=Number(profile.mastery?.[weaponId]?.level)||1;
  const materials=Object.entries(recipe.items).map(([id,need])=>({id,need,have:Math.max(0,Number(profile.items?.[id])||0),...FORGE_MATERIALS[id]}));
  return {level,jade:recipe.jade,haveJade:Number(profile.nguyenBao)||0,currency:'nguyenBao',mastery,materials,ready:mastery>=level&&(Number(profile.nguyenBao)||0)>=recipe.jade&&materials.every(m=>m.have>=m.need)};
}

export function forgeWeaponLevel(profile,weaponId){
  const status=getForgeStatus(profile,weaponId);
  if(!status?.ready)return {ok:false,msg:'Chưa đủ thuần thục, linh ngọc hoặc nguyên liệu luyện khí.'};
  profile.weaponEvolution??={};
  profile.nguyenBao=(profile.nguyenBao||0)-status.jade;
  for(const m of status.materials)profile.items[m.id]-=m.need;
  profile.weaponEvolution[weaponId]=status.level;
  profile.weaponLevels??={};
  profile.weaponLevels[weaponId]=status.level;
  return {ok:true,level:status.level,msg:`Rèn thành công Lv.${status.level} · ${getWeaponLevelInfo(status.level).name}!`};
}
