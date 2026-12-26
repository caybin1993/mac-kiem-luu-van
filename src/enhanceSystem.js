// Hardcore Gear Enhancement System (+1 .. +50)
// Backward-compatible with existing saves (+0..+10 retain exact 14%/level curve).
// Safe floors at +10, +20, +30, +40; never destroys gear; pity luck guarantees progress.

export const MAX_ENHANCE_LEVEL = 50;
export const SAFE_FLOORS = [0, 10, 20, 30, 40, 50];
export const SLOT_ENHANCE_KEYS = ['head', 'body', 'boots', 'back', 'weapon', 'weapon2', 'treasure'];

export function createEmptySlotMap() {
  return { head: 0, body: 0, boots: 0, back: 0, weapon: 0, weapon2: 0, treasure: 0 };
}

// One-time safe migration from legacy item-based enhance to slot-based slotEnhance.
// Also clears item.enhance / item.enhanceLuck on equipped & bag items to prevent double-counting.
export function normalizeSlotEnhance(profile) {
  if (!profile) return;
  const se = createEmptySlotMap();
  const sl = createEmptySlotMap();
  for (const k of SLOT_ENHANCE_KEYS) {
    se[k] = Math.max(0, Math.min(MAX_ENHANCE_LEVEL, Math.floor(Number(profile.slotEnhance?.[k]) || 0)));
    sl[k] = Math.max(0, Math.min(100, Math.floor(Number(profile.slotEnhanceLuck?.[k]) || 0)));
    const eq = profile.equipment?.[k];
    if (eq) {
      if (eq.enhance) se[k] = Math.max(se[k], Math.min(MAX_ENHANCE_LEVEL, Math.floor(Number(eq.enhance) || 0)));
      if (eq.enhanceLuck) sl[k] = Math.max(sl[k], Math.min(100, Math.floor(Number(eq.enhanceLuck) || 0)));
      eq.enhance = 0;
      eq.enhanceLuck = 0;
    }
  }
  if (Array.isArray(profile.bag)) {
    for (const it of profile.bag) {
      if (!it) continue;
      if (it.enhance) it.enhance = 0;
      if (it.enhanceLuck) it.enhanceLuck = 0;
    }
  }
  profile.slotEnhance = se;
  profile.slotEnhanceLuck = sl;
}

export const ENHANCE_TIERS = [
  { min: 50, name: 'Thần Khí Chí Tôn', color: '#fff3a1', cls: 'enh-tier-50' },
  { min: 40, name: 'Xích Long',        color: '#ff6e42', cls: 'enh-tier-40' },
  { min: 30, name: 'Kim Quang',        color: '#ffd45e', cls: 'enh-tier-30' },
  { min: 20, name: 'Tử Tiêu',          color: '#b38aff', cls: 'enh-tier-20' },
  { min: 10, name: 'Linh Ngọc',        color: '#63f5dc', cls: 'enh-tier-10' }
];

export function getEnhanceVisualTier(level = 0) {
  const lv = Math.max(0, Math.floor(Number(level) || 0));
  return ENHANCE_TIERS.find((t) => lv >= t.min) || null;
}

export function getSafeFloor(level = 0) {
  const lv = Math.max(0, Math.floor(Number(level) || 0));
  if (lv >= 40) return 40;
  if (lv >= 30) return 30;
  if (lv >= 20) return 20;
  if (lv >= 10) return 10;
  return 0;
}

// Legacy +0..+10 keeps exact 1 + lv*0.14 multiplier.
// +11..+30 adds +0.16/lv, +31..+50 adds +0.20/lv.
export function getEnhanceStatMult(level = 0) {
  const lv = Math.max(0, Math.min(MAX_ENHANCE_LEVEL, Math.floor(Number(level) || 0)));
  if (lv <= 10) return Number((1 + lv * 0.14).toFixed(2));
  if (lv <= 30) return Number((2.4 + (lv - 10) * 0.16).toFixed(2));
  return Number((5.6 + (lv - 30) * 0.2).toFixed(2));
}

// Milestone hidden % bonuses granted at +10, +20, +30, +40, +50.
export function getEnhanceMilestoneBonus(level = 0) {
  const lv = Math.max(0, Math.min(MAX_ENHANCE_LEVEL, Math.floor(Number(level) || 0)));
  const steps = Math.floor(lv / 10);
  return {
    crit: steps * 3,       // +3% .. +15%
    skillDmg: steps * 4    // +4% .. +20%
  };
}

// Hardcore probability & jade cost curve across 5 tiers (+1..+50).
export function getEnhanceConfig(currentLevel = 0) {
  const lv = Math.max(0, Math.floor(Number(currentLevel) || 0));
  if (lv >= MAX_ENHANCE_LEVEL) return null;
  const next = lv + 1;
  let baseRate, jadeCost, ironCost = 0, sandCost = 0, bonusItem = null, bonusCount = 0;

  if (next <= 10) {
    // Phàm Luyện (+1..+10): 100% -> 62%, no downgrade
    baseRate = Math.max(62, 104 - next * 4.2);
    jadeCost = Math.round(20 + (next - 1) * 16);
    ironCost = next >= 6 ? 1 : 0;
  } else if (next <= 20) {
    // Linh Luyện (+11..+20): 55% -> 28%, no downgrade
    const t = next - 11;
    baseRate = Math.max(28, 55 - t * 3);
    jadeCost = Math.round(220 + t * 60);
    ironCost = t < 5 ? 1 : 2;
  } else if (next <= 30) {
    // Huyền Luyện (+21..+30): 24% -> 12%, -1 on fail (floor +20)
    const t = next - 21;
    baseRate = Math.max(12, 24 - t * 1.33);
    jadeCost = Math.round(950 + t * 185);
    ironCost = t < 5 ? 2 : 3;
    sandCost = 1;
  } else if (next <= 40) {
    // Thiên Luyện (+31..+40): 10% -> 5%, -1 on fail (floor +30)
    const t = next - 31;
    baseRate = Math.max(5, 10 - t * 0.55);
    jadeCost = Math.round(3200 + t * 510);
    ironCost = t < 5 ? 3 : 4;
    sandCost = 2;
  } else {
    // Thần Luyện (+41..+50): 4% -> 1.5%, -1 on fail (floor +40)
    const t = next - 41;
    baseRate = Math.max(1.5, 4 - t * 0.28);
    jadeCost = Math.round(9800 + t * 1800);
    ironCost = t < 5 ? 4 : 5;
    sandCost = 3;
    bonusItem = next <= 45 ? 'frontierSeal' : 'heavenEssence';
    bonusCount = 1;
  }

  const safeFloor = getSafeFloor(lv);
  const canDowngrade = next > 20 && lv > safeFloor;
  return {
    nextLevel: next,
    baseRate: Number(baseRate.toFixed(1)),
    jadeCost,
    protectExtraJade: canDowngrade ? Math.round(jadeCost * 0.5) : 0,
    ironCost,
    sandCost,
    bonusItem,
    bonusCount,
    safeFloor,
    canDowngrade
  };
}

export function getEffectiveEnhanceRate(itemOrLv, cfgOrLuck = null, maybeCfg = null) {
  let lv = 0;
  let luck = 0;
  let cfg = null;
  if (typeof itemOrLv === 'object' && itemOrLv !== null) {
    lv = Math.max(0, Math.floor(Number(itemOrLv.enhance) || 0));
    luck = Math.max(0, Number(itemOrLv.enhanceLuck) || 0);
    cfg = cfgOrLuck || getEnhanceConfig(lv);
  } else {
    lv = Math.max(0, Math.floor(Number(itemOrLv) || 0));
    luck = Math.max(0, Number(cfgOrLuck) || 0);
    cfg = maybeCfg || getEnhanceConfig(lv);
  }
  if (!cfg) return 0;
  if (luck >= 100) return 100;
  return Math.min(100, Number((cfg.baseRate + luck * 0.25).toFixed(1)));
}

export function attemptEnhanceGear(profile, slot, { protect = false, rng = Math.random } = {}) {
  if (!profile || !SLOT_ENHANCE_KEYS.includes(slot)) {
    return { ok: false, success: false, msg: 'Ô trang bị không hợp lệ' };
  }
  normalizeSlotEnhance(profile);
  const item = profile.equipment?.[slot];
  if (!item) return { ok: false, success: false, msg: 'Chưa mặc trang bị ô này' };
  const lv = profile.slotEnhance[slot];
  const luck = profile.slotEnhanceLuck[slot];
  const cfg = getEnhanceConfig(lv);
  if (!cfg) return { ok: false, success: false, msg: `Đã đạt +${MAX_ENHANCE_LEVEL} tối đa!` };

  const totalJade = cfg.jadeCost + (protect && cfg.canDowngrade ? cfg.protectExtraJade : 0);
  profile.nguyenBao = profile.nguyenBao || 0;
  if (profile.nguyenBao < totalJade) {
    return { ok: false, success: false, msg: `Cần ${totalJade.toLocaleString('vi-VN')} Nguyên Bảo` };
  }
  profile.items ??= {};
  if (cfg.ironCost > 0 && (profile.items.iron || 0) < cfg.ironCost) {
    return { ok: false, success: false, msg: `Cần ${cfg.ironCost} Huyền Thiết` };
  }
  if (cfg.sandCost > 0 && (profile.items.sand || 0) < cfg.sandCost) {
    return { ok: false, success: false, msg: `Cần ${cfg.sandCost} Minh Văn Sa` };
  }
  if (cfg.bonusItem && (profile.items[cfg.bonusItem] || 0) < cfg.bonusCount) {
    const label = cfg.bonusItem === 'frontierSeal' ? 'Ngoại Vực Linh Ấn' : 'Thiên Quang Tinh Hoa';
    return { ok: false, success: false, msg: `Cần ${cfg.bonusCount} ${label}` };
  }

  // Consume costs (Cường hóa ô dùng Nguyên Bảo)
  profile.nguyenBao -= totalJade;
  if (cfg.ironCost > 0) profile.items.iron -= cfg.ironCost;
  if (cfg.sandCost > 0) profile.items.sand -= cfg.sandCost;
  if (cfg.bonusItem) profile.items[cfg.bonusItem] -= cfg.bonusCount;

  const rate = getEffectiveEnhanceRate(lv, luck, cfg);
  const roll = rng() * 100;
  if (roll < rate) {
    profile.slotEnhance[slot] = cfg.nextLevel;
    profile.slotEnhanceLuck[slot] = 0;
    const tier = getEnhanceVisualTier(cfg.nextLevel);
    const milestone = cfg.nextLevel % 10 === 0 && tier ? ` · Đạt mốc ${tier.name}!` : '';
    return {
      ok: true,
      success: true,
      newLevel: cfg.nextLevel,
      rate,
      msg: `Thành công! Ô ${item.slotName || slot} lên +${cfg.nextLevel}${milestone}`
    };
  }

  // Failed attempt: never destroys gear; adds pity luck; optional downgrade above safe floor.
  profile.slotEnhanceLuck[slot] = Math.min(100, luck + 8);
  let dropped = false;
  if (cfg.canDowngrade && !protect && lv > cfg.safeFloor) {
    profile.slotEnhance[slot] = Math.max(cfg.safeFloor, lv - 1);
    dropped = true;
  }
  return {
    ok: true,
    success: false,
    dropped,
    newLevel: profile.slotEnhance[slot],
    rate,
    luck: profile.slotEnhanceLuck[slot],
    msg: dropped
      ? `Thất bại! Ô ${item.slotName || slot} tụt về +${profile.slotEnhance[slot]} (Chúc Phúc ${profile.slotEnhanceLuck[slot]}%)`
      : `Thất bại! Ô ${item.slotName || slot} giữ nguyên +${profile.slotEnhance[slot]} (Chúc Phúc ${profile.slotEnhanceLuck[slot]}%)`
  };
}
