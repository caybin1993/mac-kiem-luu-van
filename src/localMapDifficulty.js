// Điều chỉnh quái thường trong hai khu thử. Boss và phần thưởng dùng dữ liệu gốc.
const tuning = {
  tea: { hp: 1, atk: .48, baseAtk: .25, concurrent: 2, spacing: .32, aggro: 145 },
  bronzeCourt: { hp: .32, atk: .21, baseAtk: .08, concurrent: 2, spacing: .78, aggro: 175 }
};

export function localMapDifficulty(zone, enabled) {
  if (!enabled || zone.instance || zone.safe) return null;
  return Object.hasOwn(tuning, zone.id) ? tuning[zone.id] : null;
}

export function mayStartLocalMonsterCast(world, enemy, time) {
  const rule = world.localMapDifficulty;
  if (!rule || enemy.boss) return true;
  if (time < (world._nextLocalMonsterCast ?? 0)) return false;
  let count = 0;
  for (const other of world.enemies) {
    if (!other.boss && !other.dead && other.cast && ++count >= rule.concurrent) return false;
  }
  return true;
}

export function noteLocalMonsterCast(world, enemy) {
  if (world.localMapDifficulty && !enemy.boss) {
    world._nextLocalMonsterCast = world.time + world.localMapDifficulty.spacing;
  }
}
