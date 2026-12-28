// Rich Xianxia RPG stat catalog & randomized affix generator for Vạn Binh Vấn Đạo
export const STAT_SCALE = 1;

export const GEAR_STAT_DEFS = [
  { key: 'atk',       label: 'Công kích',   short: 'Công',    unit: '',  weight: 8,    base: 13 },
  { key: 'hp',        label: 'Sinh lực',    short: 'HP',      unit: '',  weight: 0.9,  base: 115 },
  { key: 'mp',        label: 'Linh lực',    short: 'MP',      unit: '',  weight: 1.2,  base: 26 },
  { key: 'def',       label: 'Phòng thủ',   short: 'Thủ',     unit: '',  weight: 6,    base: 7 },
  { key: 'crit',      label: 'Bạo kích',    short: 'Bạo',     unit: '%', weight: 45,   base: 1.6, dec: 1 },
  { key: 'critDmg',   label: 'ST Bạo kích', short: 'ST Bạo',  unit: '%', weight: 22,   base: 6.5, dec: 1 },
  { key: 'armorPen',  label: 'Phá giáp',    short: 'Phá giáp',unit: '%', weight: 38,   base: 2.2, dec: 1 },
  { key: 'skillDmg',  label: 'ST Kỹ năng',  short: 'ST Chiêu',unit: '%', weight: 35,   base: 2.8, dec: 1 },
  { key: 'dmgRed',    label: 'Giảm ST',     short: 'Giảm ST', unit: '%', weight: 48,   base: 1.8, dec: 1 },
  { key: 'dodge',     label: 'Né tránh',    short: 'Né',      unit: '%', weight: 44,   base: 1.6, dec: 1 },
  { key: 'lifesteal', label: 'Hút máu',     short: 'Hút máu', unit: '%', weight: 58,   base: 1.0, dec: 1 },
  { key: 'cdr',       label: 'Hồi chiêu',   short: 'Hồi chiêu',unit:'%', weight: 32,   base: 1.8, dec: 1 },
  { key: 'spd',       label: 'Tốc chạy',    short: 'Tốc',     unit: '',  weight: 8,    base: 5,   flatCap: true },
  { key: 'hpRegen',   label: 'Hồi HP',      short: 'Hồi HP',  unit: '',  weight: 3,    base: 8 }
];

export const GEAR_STAT_MAP = Object.fromEntries(GEAR_STAT_DEFS.map((d) => [d.key, d]));

// Slot-specific primary stat archetypes (picked randomly so same-type items vary!)
const SLOT_PRIMARY_POOLS = {
  weapon:   [['atk', 'crit'], ['atk', 'critDmg'], ['atk', 'armorPen'], ['atk', 'skillDmg']],
  treasure: [['atk', 'mp'], ['atk', 'cdr'], ['atk', 'skillDmg'], ['mp', 'lifesteal']],
  head:     [['hp', 'def'], ['hp', 'mp'], ['hp', 'cdr'], ['def', 'dodge']],
  body:     [['hp', 'def'], ['hp', 'dmgRed'], ['def', 'dmgRed'], ['hp', 'hpRegen']],
  boots:    [['spd', 'dodge'], ['spd', 'hp'], ['spd', 'atk'], ['dodge', 'hp']],
  back:     [['hp', 'atk'], ['atk', 'lifesteal'], ['hp', 'skillDmg'], ['def', 'cdr']],
  bracer: [['atk','def'],['atk','armorPen']], belt:[['hp','def'],['hp','hpRegen']], ring:[['mp','crit'],['atk','cdr']]
};

// Full secondary substat pool weighted by slot theme
const SLOT_SUB_POOL = {
  weapon:   ['crit', 'critDmg', 'armorPen', 'skillDmg', 'lifesteal', 'atk', 'cdr', 'mp', 'spd'],
  treasure: ['mp', 'cdr', 'skillDmg', 'crit', 'critDmg', 'armorPen', 'lifesteal', 'hpRegen', 'hp'],
  head:     ['def', 'hp', 'mp', 'cdr', 'dodge', 'dmgRed', 'hpRegen', 'crit', 'atk'],
  body:     ['def', 'hp', 'dmgRed', 'hpRegen', 'dodge', 'mp', 'atk', 'cdr', 'lifesteal'],
  boots:    ['spd', 'dodge', 'hp', 'atk', 'crit', 'def', 'cdr', 'hpRegen', 'dmgRed'],
  back:     ['skillDmg', 'critDmg', 'lifesteal', 'atk', 'hp', 'def', 'cdr', 'armorPen', 'dodge'],
  bracer:['atk','def','armorPen','crit','dmgRed'], belt:['hp','def','hpRegen','dmgRed','mp'], ring:['mp','crit','cdr','skillDmg','lifesteal']
};

function randRange(min, max, rng = Math.random) {
  return min + rng() * (max - min);
}

function rollStatValue(key, scale, rarMult, rarityIdx, isPrimary, rng = Math.random) {
  const def = GEAR_STAT_MAP[key];
  if (!def) return 0;
  const variance = randRange(0.86, 1.22, rng);
  const roleMult = isPrimary ? 1.0 : 0.78;
  if (def.unit === '%') {
    // Percentage stats scale gently with rarity & item variance so they stay balanced
    const raw = def.base * (0.78 + rarMult * 0.42) * variance * roleMult;
    const capped = Math.min(key === 'critDmg' ? 38 : key === 'skillDmg' ? 22 : key === 'lifesteal' ? 9 : 16, raw);
    return Math.max(0.5, Number(capped.toFixed(1)));
  }
  if (def.flatCap) {
    // Movement speed scales cleanly with rarity + variance
    return Math.max(3, Math.round((def.base + rarityIdx * 3.5) * variance * roleMult));
  }
  return Math.max(1, Math.round(def.base * scale * variance * roleMult));
}

export const WEAPON_AFFIX_PRIORITIES={
 sword:['crit','armorPen'],blade:['critDmg','skillDmg'],spear:['armorPen','crit'],fist:['def','hp'],scythe:['lifesteal','critDmg'],claw:['crit','lifesteal'],umbrella:['hp','dmgRed'],fan:['cdr','dodge'],brush:['mp','cdr'],banner:['lifesteal','mp'],staff:['mp','skillDmg'],zither:['skillDmg','mp'],bow:['crit','spd']
};
export function rollGearAffixes(slotId, level = 1, rarityIdx = 0, rarMult = 1.0, rng = Math.random, weaponType=null) {
  const scale = (1 + level * 0.22) * rarMult;
  const stats = {};

  // Pick a random primary pair for this slot (so two items of the same slot can differ!)
  const theme=slotId==='weapon'&&WEAPON_AFFIX_PRIORITIES[weaponType];
  const primaryChoices = theme&&rng()<.8?theme.map(k=>['atk',k]):SLOT_PRIMARY_POOLS[slotId] || [['atk', 'hp']];
  const primaryKeys = primaryChoices[Math.floor(rng() * primaryChoices.length)];
  for (const k of primaryKeys) {
    stats[k] = rollStatValue(k, scale, rarMult, rarityIdx, true, rng);
  }

  // Decide total stat lines by rarity: Common 3, Fine 3-4, Rare 4, Mystic 5, Earth 6
  const targetLines = rarityIdx === 0
    ? (rng() < 0.45 ? 3 : 2)
    : rarityIdx === 1
      ? (rng() < 0.55 ? 4 : 3)
      : rarityIdx === 2
        ? 4
        : rarityIdx === 3
          ? 5
          : Math.min(8,6+Math.floor((rarityIdx-4)/2));

  // Fill remaining lines from weighted slot substat pool without duplicates
  const pool = [...(SLOT_SUB_POOL[slotId] || GEAR_STAT_DEFS.map((d) => d.key))];
  const extraPool = GEAR_STAT_DEFS.map((d) => d.key);
  let guard = 0;
  while (Object.keys(stats).length < targetLines && guard < 32) {
    guard++;
    const available=pool.filter(k=>!Object.hasOwn(stats,k));
    const source = available.length > 0 && rng() < 0.8 ? available : extraPool.filter(k=>!Object.hasOwn(stats,k));
    if(!source.length)break;
    const pick = source[Math.floor(rng() * source.length)];
    if (stats[pick] !== undefined) {
      const idx = pool.indexOf(pick);
      if (idx !== -1) pool.splice(idx, 1);
      continue;
    }
    stats[pick] = rollStatValue(pick, scale, rarMult, rarityIdx, false, rng);
    const idx = pool.indexOf(pick);
    if (idx !== -1) pool.splice(idx, 1);
  }

  return stats;
}

export function isScaledFlatStat(key) {
  return key === 'atk' || key === 'hp' || key === 'mp' || key === 'def' || key === 'hpRegen';
}

export function formatGearStats(stats) {
  if (!stats) return '';
  const parts = [];
  for (const def of GEAR_STAT_DEFS) {
    const raw = stats[def.key];
    if (!raw) continue;
    const val = isScaledFlatStat(def.key) ? Math.round(raw * STAT_SCALE) : raw;
    parts.push(`${def.short} +${val.toLocaleString('en-US')}${def.unit}`);
  }
  return parts.join(' · ');
}

export function calcGearItemScore(gear, slotEnhanceLv = null, enhancementMult = null) {
  if (!gear || !gear.stats) return 0;
  const lv = slotEnhanceLv != null ? Math.max(0, Math.floor(Number(slotEnhanceLv) || 0)) : (gear.enhance || 0);
  const em = enhancementMult ?? (lv <= 10 ? 1 + lv * 0.14 : lv <= 30 ? 2.4 + (lv - 10) * 0.16 : 5.6 + (lv - 30) * 0.2);
  let score = (gear.seals || 0) * (8 * STAT_SCALE * 12 + 60 * STAT_SCALE * 1.5);
  for (const def of GEAR_STAT_DEFS) {
    const raw = Number(gear.stats[def.key] || 0);
    if (!raw) continue;
    const val = isScaledFlatStat(def.key)
      ? raw * STAT_SCALE * em
      : raw;
    score += val * def.weight;
  }
  return Math.round(score);
}
