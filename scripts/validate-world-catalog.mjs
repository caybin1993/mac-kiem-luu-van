import assert from 'node:assert/strict';
import {
  BALANCE,
  ZONES,
  WORLD_MONSTERS,
  NEXT_REALM_MAPS,
  NEXT_MONSTERS,
  WORLD_LOOT_TABLES,
  canonicalMapView,
  rollNextLoot
} from '../src/data.js';
import { scaledSpawnStats } from '../src/worldCatalog.js';
import { STAT_SCALE } from '../src/gearStats.js';

const VALID_ROLES = new Set(['normal', 'ranged', 'agile', 'elite', 'boss']);
const REQUIRED_MAP_KEYS = [
  'id',
  'name',
  'realmTier',
  'recommendedCp',
  'isSafeZone',
  'portals',
  'ambience',
  'spawnRules',
  'drops'
];
const REQUIRED_MONSTER_KEYS = [
  'id',
  'name',
  'role',
  'level',
  'hp',
  'atk',
  'scaleWithStatScale',
  'spriteKey',
  'lootTableId'
];

const errors = [];
const warnings = [];
const check = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// 1. Validate unique map IDs & standardized schema
const mapIds = new Set();
const allZones = Object.values(ZONES);
for (const raw of allZones) {
  const z = canonicalMapView(raw);
  check(typeof z.id === 'string' && z.id.length > 0, `Invalid map id: ${String(z.id)}`);
  check(!mapIds.has(z.id), `Duplicate map id: ${z.id}`);
  mapIds.add(z.id);

  for (const key of REQUIRED_MAP_KEYS) {
    check(key in z && z[key] !== undefined, `Map ${z.id} missing required field: ${key}`);
  }
  check(Number.isInteger(z.realmTier) && z.realmTier >= 0 && z.realmTier <= 14, `Map ${z.id} invalid realmTier: ${z.realmTier}`);
  check(typeof z.recommendedCp === 'number' && z.recommendedCp >= 0, `Map ${z.id} invalid recommendedCp: ${z.recommendedCp}`);
  check(typeof z.isSafeZone === 'boolean', `Map ${z.id} isSafeZone must be boolean`);
  if (z.isSafeZone) {
    check(z.recommendedCp === 0, `Safe zone ${z.id} should have recommendedCp 0 (got ${z.recommendedCp})`);
    check(z.spawnRules.length === 0, `Safe zone ${z.id} should have 0 spawnRules (got ${z.spawnRules.length})`);
  }

  // Drops reference valid loot tables
  for (const tableId of z.drops) {
    check(Boolean(WORLD_LOOT_TABLES[tableId]), `Map ${z.id} references unknown loot table: ${tableId}`);
  }
}

// Preserve safe zone trang_vien and its portal back to village
check(Boolean(ZONES.trang_vien), 'Missing required safe zone: trang_vien');
check(ZONES.trang_vien.isSafeZone === true, 'trang_vien must remain a safe zone');
check(ZONES.trang_vien.portals.some((p) => p.target === 'village'), 'trang_vien must retain portal to village');
check(ZONES.village.portals.some((p) => p.target === 'trang_vien'), 'village must retain portal to trang_vien');

// 2. Validate portals (target exists, within bounds, reciprocal on expansion route)
let portalCount = 0;
for (const z of allZones) {
  for (const p of z.portals) {
    portalCount++;
    const target = ZONES[p.target];
    check(Boolean(target), `Portal from ${z.id} targets missing map: ${p.target}`);
    check(p.x >= 0 && p.x <= z.w && p.y >= 0 && p.y <= z.h, `Portal in ${z.id} -> ${p.target} trigger out of bounds (${p.x},${p.y}) vs (${z.w},${z.h})`);
    if (target) {
      check(
        p.tx >= 0 && p.tx <= target.w && p.ty >= 0 && p.ty <= target.h,
        `Portal in ${z.id} -> ${p.target} arrival out of bounds (${p.tx},${p.ty}) vs (${target.w},${target.h})`
      );
      if (z.expansion || target.expansion) {
        const back = target.portals.some((rp) => rp.target === z.id);
        check(back, `Expansion portal ${z.id} -> ${p.target} is missing reciprocal return portal`);
      }
    }
  }
}

// 3. Validate monster IDs, roles, stats, lootTableId, and spawnRule refs
const monsterIds = new Set();
const monsterMap = new Map();
for (const m of WORLD_MONSTERS) {
  check(!monsterIds.has(m.id), `Duplicate monster id: ${m.id}`);
  monsterIds.add(m.id);
  monsterMap.set(m.id, m);

  for (const key of REQUIRED_MONSTER_KEYS) {
    check(key in m && m[key] !== undefined, `Monster ${m.id} missing required field: ${key}`);
  }
  check(VALID_ROLES.has(m.role), `Monster ${m.id} invalid role: ${m.role}`);
  check(typeof m.level === 'number' && m.level >= 1, `Monster ${m.id} invalid level: ${m.level}`);
  check(typeof m.hp === 'number' && m.hp > 0, `Monster ${m.id} invalid hp: ${m.hp}`);
  check(typeof m.atk === 'number' && m.atk > 0, `Monster ${m.id} invalid atk: ${m.atk}`);
  check(typeof m.scaleWithStatScale === 'boolean', `Monster ${m.id} scaleWithStatScale must be boolean`);
  check(Boolean(WORLD_LOOT_TABLES[m.lootTableId]), `Monster ${m.id} references unknown lootTableId: ${m.lootTableId}`);
}

for (const z of allZones) {
  for (const rule of z.spawnRules) {
    const m = monsterMap.get(rule.monsterId);
    check(Boolean(m), `Map ${z.id} spawnRule references missing monsterId: ${rule.monsterId}`);
    check(Number.isInteger(rule.count) && rule.count > 0, `Map ${z.id} spawnRule for ${rule.monsterId} invalid count: ${rule.count}`);
  }
}

// 4. Validate expansion progression (level & recommendedCp monotonic)
for (let i = 1; i < NEXT_REALM_MAPS.length; i++) {
  const prev = NEXT_REALM_MAPS[i - 1];
  const cur = NEXT_REALM_MAPS[i];
  check(cur.recommendedCp > prev.recommendedCp, `Expansion CP not increasing: ${prev.id}(${prev.recommendedCp}) -> ${cur.id}(${cur.recommendedCp})`);
  check(cur.levelRange[0] > prev.levelRange[0], `Expansion level not increasing: ${prev.id}(${prev.levelRange[0]}) -> ${cur.id}(${cur.levelRange[0]})`);
  const prevBoss = NEXT_MONSTERS.find((m) => m.mapId === prev.id && m.role === 'boss');
  const curBoss = NEXT_MONSTERS.find((m) => m.mapId === cur.id && m.role === 'boss');
  check(prevBoss && curBoss && curBoss.hp > prevBoss.hp, `Boss HP not increasing: ${prev.id} -> ${cur.id}`);
  check(prevBoss && curBoss && curBoss.atk > prevBoss.atk, `Boss ATK not increasing: ${prev.id} -> ${cur.id}`);
}

// 5. Verify STAT_SCALE is applied EXACTLY once at data layer for expansion spawns
for (const m of NEXT_MONSTERS) {
  const z = ZONES[m.mapId];
  const runtimeSpawn = z.spawns.find((s) => s.kind === m.id);
  check(Boolean(runtimeSpawn), `Runtime spawn missing for ${m.id} in ${m.mapId}`);
  if (runtimeSpawn) {
    const expected = scaledSpawnStats(
      { hp: m.hp, atk: m.atk, lv: m.level, boss: m.role === 'boss', scaleWithStatScale: m.scaleWithStatScale },
      BALANCE,
      1.3,
      STAT_SCALE
    );
    check(runtimeSpawn.hp === expected.hp, `Runtime HP mismatch for ${m.id}: expected=${expected.hp}, got=${runtimeSpawn.hp}`);
    check(runtimeSpawn.atk === expected.atk, `Runtime ATK mismatch for ${m.id}: expected=${expected.atk}, got=${runtimeSpawn.atk}`);
    check(runtimeSpawn.def === expected.def, `Runtime DEF mismatch for ${m.id}: expected=${expected.def}, got=${runtimeSpawn.def}`);
    check(runtimeSpawn.lootTableId === m.lootTableId, `Runtime lootTableId mismatch for ${m.id}`);
  }
}

// 6. Smoke-check rollNextLoot deterministically
const sampleBossLoot = rollNextLoot(`${NEXT_REALM_MAPS[0].id}:boss`, { firstKill: true, rng: () => 0 });
check(sampleBossLoot.some((d) => d.kind === 'gear'), 'Boss loot must include guaranteed gear drop');
check(sampleBossLoot.some((d) => d.kind === 'item' && d.itemId === 'chest'), 'First-kill boss loot must include chest');

if (warnings.length) {
  console.warn('WARNINGS:', warnings);
}
assert.equal(errors.length, 0, `Catalog validation failed:\n- ${errors.join('\n- ')}`);

console.log(
  `PASS: validated ${allZones.length} maps (${NEXT_REALM_MAPS.length} expansion), ${portalCount} portals, ${WORLD_MONSTERS.length} catalog monsters (${NEXT_MONSTERS.length} expansion), ${Object.keys(WORLD_LOOT_TABLES).length} loot tables, STAT_SCALE=${STAT_SCALE}`
);
