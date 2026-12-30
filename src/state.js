import {releaseRules} from './releaseRuntime.js';
import {isInterrealmProfile,saveInterrealmProfile,interrealmStats} from './interrealmLocalSave.js';
import {baoCollection} from './baoCac.js';
import {powerCurveFor,curveCombat,steadyCombatPower} from './powerCurve.js';
import {realmForProfile,offlineXpPerHour} from './realmProgression.js';
import {normalizeWeaponPity} from './weaponLoot.js';
import {equipmentRules,equipmentEnhanceRules,SLOT_NAMES,balancedEnhance,rarityCap,RARITY_REALMS} from './equipmentSystem.js';
import {rollGearAffixes} from './gearStats.js';
import {freshDaily,ensureDailyProgress,trackDailyProgress} from './dailyProgress.js';
import { normalizeDepth, depthBonuses, ADVANCED_RECIPES, useDepthItem } from './cultivationDepth.js';
import { createChronicleState, normalizeChronicle } from './chronicle.js';
import { createInheritanceState, normalizeInheritance, lineageBonus } from './inheritance.js';
import { normalizeForge, normalizeTribulation, runeBonus } from './forgeTribulation.js';
import { computeGearSetBonuses, playEnhanceMilestoneFx } from './gameplayDepth.js';
import {
  WEAPONS,
  REALMS,
  WUXING_ORBS,
  GEAR_SLOTS, RARITIES,
  rollGear,
  QUEST_CHAIN,
  ALCHEMY_RECIPES,
  GIFT_CODES,
  MOUNTS,
  WINGS,
  CONG_PHAP,
  DAO_FOUNDATION_PERKS,
  DAILY_TASKS,
  CHECKIN_REWARDS
} from './data.js';
import { normalizeSkillLoadouts } from './skillLoadout.js';
import { GEAR_STAT_DEFS, STAT_SCALE } from './gearStats.js';
import { normalizeWeaponEvolution } from './weaponLevels.js';
import { normalizeSect, getSectStatBonus } from './sect.js';
import { createEmptySlotMap, normalizeSlotEnhance, getEnhanceStatMult, getEnhanceMilestoneBonus, attemptEnhanceGear } from './enhanceSystem.js';

import {normalizeRoot,normalizeAdvancedRoot,rootBonus,rulesFor,weaponElement,ELEMENTS} from './elementSystem.js';
export const MAX_CHARACTER_SLOTS = 1;
const SAVE_KEY = 'vbvd_portrait_save_v1';
const TEST_KEY = 'vbvd_portrait_admin_test_v1';
const guestSaveKey=()=>isAdminTestMode()?TEST_KEY+'/guest':SAVE_KEY+'/guest';

// Guest saves must never use an authenticated account's active save or roster.
export function loadGuestProfile(){
  try {
    const raw=localStorage.getItem(guestSaveKey());
    if(raw){const p=JSON.parse(raw);return !p?.cloudOwnerUid&&!p?._studioSandbox?normalizeLoadedProfile({...p,_guestLocal:true}):null;}
    // Preserve older ownerless guest saves, without mutating the original.
    if(!isAdminTestMode()){const legacy=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(legacy?.name&&!legacy.cloudOwnerUid&&!legacy._studioSandbox)return normalizeLoadedProfile({...legacy,_guestLocal:true});}
  }catch{}
  return null;
}
export function saveGuestProfile(profile){
  if(!profile||profile.cloudOwnerUid||profile._studioSandbox)return false;
  try{profile._guestLocal=true;profile.lastSeenAt=Date.now();localStorage.setItem(guestSaveKey(),JSON.stringify(profile));return true;}catch{return false;}
}

function rosterStorageKey(uid = null) {
  if (isAdminPanelAllowed()) return `${TEST_KEY}/roster`;
  return uid ? `${SAVE_KEY}/account/${uid}/roster` : `${SAVE_KEY}/roster`;
}
function activeKeyFor(uid = null) {
  if (isAdminPanelAllowed()) return TEST_KEY;
  return uid ? `${SAVE_KEY}/account/${uid}` : SAVE_KEY;
}
function readRosterRaw(uid = null) {
  try {
    const raw = localStorage.getItem(rosterStorageKey(uid));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.slots)) {
        const slots = Array.from({ length: MAX_CHARACTER_SLOTS }, (_, i) => parsed.slots[i] || null);
        const activeSlot = Math.max(0, Math.min(MAX_CHARACTER_SLOTS - 1, Number(parsed.activeSlot) || 0));
        return { activeSlot, slots };
      }
    }
  } catch {}
  return null;
}
function writeRosterRaw(roster, uid = null) {
  try {
    const slots = Array.from({ length: MAX_CHARACTER_SLOTS }, (_, i) => roster?.slots?.[i] || null);
    const activeSlot = Math.max(0, Math.min(MAX_CHARACTER_SLOTS - 1, Number(roster?.activeSlot) || 0));
    localStorage.setItem(rosterStorageKey(uid), JSON.stringify({ activeSlot, slots }));
  } catch {}
}
export function listCharacterSlots(uid = null) {
  const existing = readRosterRaw(uid);
  if (existing) {
    return {
      activeSlot: existing.activeSlot,
      slots: existing.slots.map((s) => (s ? normalizeLoadedProfile(JSON.parse(JSON.stringify(s))) : null))
    };
  }
  // Auto-migrate legacy single save seamlessly into slot 0
  let legacy = null;
  try {
    const raw = isAdminPanelAllowed()
      ? (localStorage.getItem(TEST_KEY) || localStorage.getItem(SAVE_KEY))
      : uid
        ? (localStorage.getItem(`${SAVE_KEY}/account/${uid}`) || (() => {
            const g = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
            return g?.cloudOwnerUid === uid ? JSON.stringify(g) : null;
          })())
        : localStorage.getItem(SAVE_KEY);
    if (raw) legacy = normalizeLoadedProfile(JSON.parse(raw));
  } catch {}
  const slots = Array.from({ length: MAX_CHARACTER_SLOTS }, (_, i) => (i === 0 ? legacy : null));
  if (legacy) {
    legacy.slotIndex = 0;
    writeRosterRaw({ activeSlot: 0, slots }, uid);
  }
  return { activeSlot: 0, slots };
}
export function getActiveCharacterSlot(uid = null) {
  return listCharacterSlots(uid).activeSlot;
}
export function saveCharacterToSlot(profile, slotIdx, uid = null) {
  if (!profile || profile._studioSandbox === true) return profile;
  if(profile._guestLocal===true){saveGuestProfile(profile);return profile;}
  const idx = Math.max(0, Math.min(MAX_CHARACTER_SLOTS - 1, Number(slotIdx) || 0));
  const owner = uid || profile.cloudOwnerUid || null;
  const roster = listCharacterSlots(owner);
  profile.slotIndex = idx;
  profile.lastSeenAt = Date.now();
  roster.activeSlot = idx;
  roster.slots[idx] = profile;
  writeRosterRaw(roster, owner);
  try {
    const serialized = JSON.stringify(profile);
    localStorage.setItem(activeKeyFor(owner), serialized);
    if (!isAdminPanelAllowed() && owner) localStorage.setItem(SAVE_KEY, serialized);
  } catch {}
  return profile;
}
export function selectCharacterSlot(slotIdx, uid = null) {
  const idx = Math.max(0, Math.min(MAX_CHARACTER_SLOTS - 1, Number(slotIdx) || 0));
  const roster = listCharacterSlots(uid);
  const chosen = roster.slots[idx];
  if (!chosen) return null;
  roster.activeSlot = idx;
  chosen.slotIndex = idx;
  writeRosterRaw(roster, uid);
  try {
    const serialized = JSON.stringify(chosen);
    localStorage.setItem(activeKeyFor(uid), serialized);
    if (!isAdminPanelAllowed() && uid) localStorage.setItem(SAVE_KEY, serialized);
  } catch {}
  return chosen;
}
export function deleteCharacterSlot(slotIdx, uid = null) {
  const idx = Math.max(0, Math.min(MAX_CHARACTER_SLOTS - 1, Number(slotIdx) || 0));
  const roster = listCharacterSlots(uid);
  roster.slots[idx] = null;
  const nextIdx = roster.slots.findIndex(Boolean);
  roster.activeSlot = nextIdx >= 0 ? nextIdx : 0;
  writeRosterRaw(roster, uid);
  try {
    if (nextIdx >= 0) {
      const serialized = JSON.stringify(roster.slots[nextIdx]);
      localStorage.setItem(activeKeyFor(uid), serialized);
      if (!isAdminPanelAllowed() && uid) localStorage.setItem(SAVE_KEY, serialized);
    } else {
      localStorage.removeItem(activeKeyFor(uid));
      if (!isAdminPanelAllowed()) localStorage.removeItem(SAVE_KEY);
    }
  } catch {}
  return roster;
}
export function hydrateAccountRoster(uid, cloudSlots, fallbackProfile = null) {
  if (!uid) return listCharacterSlots(null);
  const local = listCharacterSlots(uid);
  const slots = Array.from({ length: MAX_CHARACTER_SLOTS }, (_, i) => {
    const remote = Array.isArray(cloudSlots) ? cloudSlots[i] : null;
    const loc = local.slots[i];
    if (remote && loc && (Number(loc.lastSeenAt) || 0) > (Number(remote.lastSeenAt) || 0)) return loc;
    if (remote) return normalizeLoadedProfile({ ...remote, cloudOwnerUid: uid, slotIndex: i });
    return loc || null;
  });
  if (!slots.some(Boolean) && fallbackProfile) {
    slots[0] = normalizeLoadedProfile({ ...fallbackProfile, cloudOwnerUid: uid, slotIndex: 0 });
  }
  const activeSlot = slots[local.activeSlot] ? local.activeSlot : Math.max(0, slots.findIndex(Boolean));
  const next = { activeSlot, slots };
  writeRosterRaw(next, uid);
  return next;
}
// Local development only. Never route Admin Test writes to the original save.
export function canUseAdminTest(loc=globalThis.location){
  return !!loc&&['127.0.0.1','localhost','[::1]','::1'].includes(loc.hostname);
}
export function isAdminAccountActive(){
  try{return globalThis.sessionStorage?.getItem('mklv_is_admin')==='1';}catch{return false;}
}
export function isAdminTestMode(loc=globalThis.location){
  return canUseAdminTest(loc)&&/(?:^|[?&])admin=1(?:&|$)/.test(loc.search||'');
}
export function isAdminPanelAllowed(loc=globalThis.location){
  return isAdminTestMode(loc)||isAdminAccountActive();
}
export function resetAdminTestSave(){
  if(!isAdminPanelAllowed())return false;
  try{localStorage.removeItem(TEST_KEY);return true;}catch{return false;}
}

export function isWeaponSlot(slotId) {
  return slotId === 'weapon' || slotId === 'weapon2';
}

export function normalizeDualWeapons(profile) {
  if (!profile) return;
  const allIds = Object.keys(WEAPONS);
  const valid = (id) => Boolean(id && WEAPONS[id]);
  let w1 = valid(profile.dualWeapons?.[0]) ? profile.dualWeapons[0] : (valid(profile.weaponId) ? profile.weaponId : 'sword');
  let w2 = valid(profile.dualWeapons?.[1]) && profile.dualWeapons[1] !== w1
    ? profile.dualWeapons[1]
    : (w1 === 'blade' ? 'sword' : 'blade');
  if (!valid(w2) || w2 === w1) w2 = allIds.find((k) => k !== w1) || 'blade';
  profile.dualWeapons = [w1, w2];
  profile.activeWeaponSlot = profile.activeWeaponSlot === 'weapon2' ? 'weapon2' : 'weapon';
  profile.weaponId = profile.activeWeaponSlot === 'weapon2' ? w2 : w1;

  profile.equipment ??= {};
  const legacyOffhand = !Object.hasOwn(profile.equipment,'weapon2');
  for(const s of GEAR_SLOTS)if(!Object.hasOwn(profile.equipment,s.id))profile.equipment[s.id]=null;
  if (!Object.hasOwn(profile.equipment, 'weapon2')) profile.equipment.weapon2 = null;
  if (profile.equipment.weapon && !profile.equipment.weapon.weaponType) {
    profile.equipment.weapon.weaponType = w1;
  }
  if (profile.equipment.weapon2 && !profile.equipment.weapon2.weaponType) {
    profile.equipment.weapon2.weaponType = w2;
  }
  if (legacyOffhand) {
    const offGear = rollGear(1, 0,{slot:'weapon2',weaponType:w2});
    offGear.slot = 'weapon2';
    offGear.slotName = 'Vũ Khí 2';
    offGear.weaponType = w2;
    offGear.name = `${WEAPONS[w2].name} · Sơ Cấp`;
    offGear.enhance = 0;
    profile.equipment.weapon2 = offGear;
  }
  // Repair legacy swapped slots without losing the physical items.
  const eq=profile.equipment;
  if(eq.weapon?.weaponType===w2&&eq.weapon2?.weaponType===w1)
    [eq.weapon,eq.weapon2]=[eq.weapon2,eq.weapon];
  profile.bag=Array.isArray(profile.bag)?profile.bag:[];
  for(const [slot,wid] of [['weapon',w1],['weapon2',w2]]){
    const item=eq[slot];
    if(!item)continue;
    if(item.weaponType!==wid){
      if(!profile.bag.some(x=>x.uid===item.uid))profile.bag.push(item);
      eq[slot]=null;
    }else{item.slot=slot;item.slotName=SLOT_NAMES[slot];}
  }
  if (Array.isArray(profile.bag)) {
    for (const it of profile.bag) {
      if (it && isWeaponSlot(it.slot) && !it.weaponType) {
        it.weaponType = w1;
      }
    }
  }
}

export function resolveWeaponSlotForItem(profile, item) {
  if (!profile || !item || !isWeaponSlot(item.slot)) return null;
  const wt = item.weaponType;
  if (!wt) return 'weapon';
  if (wt === (profile.dualWeapons?.[0]||profile.weaponId)) return 'weapon';
  if (wt === profile.dualWeapons?.[1]) return 'weapon2';
  return null;
}

export function switchActiveWeaponSlot(profile, targetSlot = null) {
  normalizeDualWeapons(profile);
  const next = targetSlot === 'weapon' || targetSlot === 'weapon2'
    ? targetSlot
    : (profile.activeWeaponSlot === 'weapon' ? 'weapon2' : 'weapon');
  profile.activeWeaponSlot = next;
  if (profile.dualSkillConfig && typeof profile.dualSkillConfig === 'object') {
    profile.dualSkillConfig.activeSlot = next === 'weapon2' ? 2 : 1;
  }
  profile.weaponId = next === 'weapon2' ? profile.dualWeapons[1] : profile.dualWeapons[0];
  return profile.weaponId;
}

export function createDefaultProfile(custom = {}) {
  const starterWeapon = WEAPONS[custom.weapon] ? custom.weapon : 'sword';
  const secondaryWeapon = WEAPONS[custom.weapon2] && custom.weapon2 !== starterWeapon
    ? custom.weapon2
    : (starterWeapon === 'blade' ? 'sword' : 'blade');

  const starterGear = rollGear(1, 1,{slot:'weapon',weaponType:starterWeapon});
  starterGear.slot = 'weapon';
  starterGear.slotName = 'Vũ Khí 1';
  starterGear.weaponType = starterWeapon;
  starterGear.name = WEAPONS[starterWeapon].name + ' (T\u00e2n th\u1ee7)';

  const starterGear2 = rollGear(1, 0,{slot:'weapon2',weaponType:secondaryWeapon});
  starterGear2.slot = 'weapon2';
  starterGear2.slotName = 'Vũ Khí 2';
  starterGear2.weaponType = secondaryWeapon;
  starterGear2.name = `${WEAPONS[secondaryWeapon].name} · Tân Thủ`;

  const mastery = {};
  Object.keys(WEAPONS).forEach((k) => {
    mastery[k] = { hits: (k === starterWeapon || k === secondaryWeapon) ? 5 : 0, level: 1 };
  });

  const orbs = {};
  WUXING_ORBS.forEach((o) => { orbs[o.id] = 1; });

  return {
    name: custom.name || 'Lăng Nhược Khê',
    gender: custom.gender || 'female',
    characterId: custom.characterId || (custom.gender === 'male' ? 'nam' : 'nu'),
    hat: custom.hat || 'bamboo',
    robe: custom.robe || 'jade',
    weaponId: starterWeapon,
    dualWeapons: [starterWeapon, secondaryWeapon],
    activeWeaponSlot: 'weapon',
    lingGen: normalizeRoot(custom.lingGen),
    lingGenSecondary:'none',lingGenVariant:'none',lingGenWashAt:0,
    zoneId: 'village',
    realmIdx: 0,
    xp: 0,
    jade: 45,
    nguyenBao: 150,
    baoCac: baoCollection(null),
    kills: 0,
    beastKills: {},
    chronicle: createChronicleState(),
    inheritance: createInheritanceState(),
    forge: {dust:0,runes:{}},
    tribulationHistory: {records:{},active:null},
    autoPotion: true,
    mastery,
    weaponEvolution: {},
    temper: { swordBone: 0, qiSea: 0, spiritSense: 0 },
    orbs,
    equipment: {
      head: null,
      body: null,
      boots: null,
      back: null,
      weapon: starterGear,
      weapon2: starterGear2,
      treasure: null,bracer:null,belt:null,ring:null
    },
    slotEnhance: createEmptySlotMap(),
    slotEnhanceLuck: createEmptySlotMap(),
    bag: [rollGear(1, 2), rollGear(1, 1)],
    bagCapacity: 60,
    gearBalanceVersion: 2,
    weaponDropPity: {},
    pickupFilter: 'all',
    items: {
      hpPot: 6,
      mpPot: 5,
      cultivatePill: 1,
      breakthroughPill: 0,
      herb1: 3,
      herb2: 0,
      herb3: 0,
      iron: 3,
      sand: 2,
      feather: 2,
      chest: 1,
      frontierSeal: 0, heavenEssence: 0, spiritCore: 0, ascensionShard: 0
    },
    pillToxicity: 0,
    questIdx: 0,
    questProgress: 0,
    redeemedCodes: [],
    mounts: { unlocked: [], equipped: null, mounted: true, levels: {} },
    wings: { unlocked: [], equipped: null, levels: {} },
    congPhap: { main: 'kiem_y', sub1: 'loi_tam', sub2: null },
    presets: [
      { weaponId: starterWeapon, main: 'kiem_y', sub1: 'loi_tam', sub2: null },
      { weaponId: 'blade', main: 'huyet_sat', sub1: 'phuong_hon', sub2: null },
      { weaponId: 'staff', main: 'phuong_hon', sub1: 'huyen_vu', sub2: null }
    ],
    activePreset: 0,
    sect: normalizeSect(null),
    arena: {
      arenaRank: 100,
      arenaTickets: 5,
      arenaLastDate: new Date().toISOString().slice(0, 10),
      arenaPoints: 0,
      arenaWins: 0,
      opponents: [],
      lastVillagePos: null
    },
    towerFloor: 1,
    unlockedMaps: ['village', 'pine'],
    dailies: freshDaily(),
    checkin: { count: 0, streak: 0, lastDay: '', claimedDays: [] },
    onlineGift: { day: new Date().toISOString().slice(0, 10), seconds: 0, claimed: [] },
    redeemedCodes: [],
    claimedMails: [],
    muted: false,
    lastSeenAt: Date.now()
  };
}

export function loadProfile() {
  try {
    const raw = isAdminPanelAllowed() ? (localStorage.getItem(TEST_KEY)||localStorage.getItem(SAVE_KEY)) : localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return normalizeLoadedProfile(JSON.parse(raw));
  } catch { return null; }
}

export function normalizeLoadedProfile(p) {
  try {
    if (!p || typeof p !== "object") return null;
    p.baoCac=baoCollection(p);
    p.items ??= {};
    if (!p.mounts) p.mounts = { unlocked: [], equipped: null, mounted: true, levels: {} };
    if (!p.wings) p.wings = { unlocked: [], equipped: null, levels: {} };
    if (!p.congPhap) p.congPhap = { main: 'kiem_y', sub1: 'loi_tam', sub2: null };
    p.sect = normalizeSect(p.sect);
    normalizeDepth(p);
    normalizeDualWeapons(p);
    p.weaponDropPity=normalizeWeaponPity(p.weaponDropPity);
    normalizeAdvancedRoot(p);
    normalizeSlotEnhance(p);
    if (!p.checkin || typeof p.checkin !== 'object') {
      p.checkin = { count: 0, streak: 0, lastDay: '', claimedDays: [] };
    } else {
      p.checkin.streak ??= p.checkin.count || 0;
      if (!Array.isArray(p.checkin.claimedDays)) p.checkin.claimedDays = [];
    }
    const onlineDay = new Date().toISOString().slice(0, 10);
    if (!p.onlineGift || typeof p.onlineGift !== 'object' || p.onlineGift.day !== onlineDay) {
      p.onlineGift = { day: onlineDay, seconds: 0, claimed: [] };
    } else if (!Array.isArray(p.onlineGift.claimed)) {
      p.onlineGift.claimed = [];
    }
    if (!Array.isArray(p.redeemedCodes)) p.redeemedCodes = [];
    if (!Array.isArray(p.claimedMails)) p.claimedMails = [];
    if (typeof p.muted !== 'boolean') p.muted = false;
    if (!Number.isFinite(p.nguyenBao)) p.nguyenBao = 0;
    // Gộp Ngân Bảo (nếu còn trong save cũ) sang Nguyên Bảo — mô hình 2 tiền tệ
    if (Number.isFinite(p.nganBao) && p.nganBao > 0) {
      p.nguyenBao += Math.floor(p.nganBao);
    }
    delete p.nganBao;
    if (!p.arena || typeof p.arena !== 'object') {
      p.arena = {
        arenaRank: 100,
        arenaTickets: 5,
        arenaLastDate: new Date().toISOString().slice(0, 10),
        arenaPoints: 0,
        arenaWins: 0,
        opponents: [],
        lastVillagePos: null
      };
    } else {
      const today = new Date().toISOString().slice(0, 10);
      if (p.arena.arenaLastDate !== today) {
        p.arena.arenaLastDate = today;
        p.arena.arenaTickets = 5;
      }
      if (!Number.isFinite(p.arena.arenaRank) || p.arena.arenaRank < 1) p.arena.arenaRank = 100;
      if (!Number.isFinite(p.arena.arenaPoints) || p.arena.arenaPoints < 0) p.arena.arenaPoints = 0;
      if (!Number.isFinite(p.arena.arenaWins) || p.arena.arenaWins < 0) p.arena.arenaWins = 0;
      if (!Array.isArray(p.arena.opponents)) p.arena.opponents = [];
    }
    if (!p.presets) {
      p.presets = [
        { weaponId: p.weaponId || 'sword', main: 'kiem_y', sub1: 'loi_tam', sub2: null },
        { weaponId: 'blade', main: 'huyet_sat', sub1: 'phuong_hon', sub2: null },
        { weaponId: 'staff', main: 'phuong_hon', sub1: 'huyen_vu', sub2: null }
      ];
      p.activePreset = 0;
    }
    if (!p.towerFloor) p.towerFloor = 1;
    if (!p.unlockedMaps) p.unlockedMaps = ['village', 'pine'];
    if(!p.beastKills)p.beastKills={};
    if (p.zoneId === 'peak') p.zoneId = 'dragon';
    ensureDailyProgress(p);
    if (!p.checkin) p.checkin = { count: 0, lastDay: '' };
    if (p.items.iron === undefined) p.items.iron = 2;
    if (p.items.sand === undefined) p.items.sand = 2;
    if (p.items.feather === undefined) p.items.feather = 2;
    if (p.items.chest === undefined) p.items.chest = 1;
    if (!p.bagCapacity) p.bagCapacity = 60;
    if (!p.pickupFilter) p.pickupFilter = 'all';
    captureOfflineCultivation(p);
    normalizeSkillLoadouts(p);
    normalizeWeaponEvolution(p);
    p.questIdx=Math.max(0,Math.min(QUEST_CHAIN.length,Math.floor(Number(p.questIdx)||0)));
    p.questProgress=Math.max(0,Math.min((QUEST_CHAIN[p.questIdx]?.goal||1)-1,Math.floor(Number(p.questProgress)||0)));
    if(p.equipPromptAutoDismiss===undefined)p.equipPromptAutoDismiss=true;
    normalizeChronicle(p);
    normalizeInheritance(p);
    normalizeForge(p);
    normalizeTribulation(p,true);
    return p;
  } catch {
    return null;
  }
}

export function loadAccountLocalProfile(uid) {
  try {
    const raw=localStorage.getItem(SAVE_KEY+"/account/"+uid);
    if(raw){const p=JSON.parse(raw);if(p.cloudOwnerUid===uid)return p;}
    const p=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");return p?.cloudOwnerUid===uid?p:null;
  }catch{return null;}
}

export function saveProfile(profile) {
  if (isInterrealmProfile(profile)) return saveInterrealmProfile(profile);
  if (profile?._studioSandbox === true) return false;
  if(profile?._guestLocal===true)return saveGuestProfile(profile);
  try {
    profile.lastSeenAt = Date.now();
    const owner = !isAdminPanelAllowed() ? (profile.cloudOwnerUid || null) : null;
    const serialized = JSON.stringify(profile);
    if (!isAdminPanelAllowed() && profile.cloudOwnerUid) localStorage.setItem(SAVE_KEY + '/account/' + profile.cloudOwnerUid, serialized);
    localStorage.setItem(isAdminPanelAllowed() ? TEST_KEY : SAVE_KEY, serialized);
    // Keep multi-character roster synced with active character progress
    const roster = readRosterRaw(owner);
    if (roster) {
      const idx = Math.max(0, Math.min(MAX_CHARACTER_SLOTS - 1, Number.isInteger(profile.slotIndex) ? profile.slotIndex : roster.activeSlot));
      profile.slotIndex = idx;
      roster.activeSlot = idx;
      roster.slots[idx] = profile;
      writeRosterRaw(roster, owner);
    }
    return true;
  } catch {
    // Callers that grant rewards can detect storage failure.
    return false;
  }
}

export function computeStats(profile) {
  const realm = realmForProfile(profile);
  const curve=powerCurveFor(profile);
  const weapon = WEAPONS[profile.weaponId] || WEAPONS.sword;
  const mast = profile.mastery[profile.weaponId] || { level: 1, hits: 0 };

  let maxHp = 950 + realm.hp + profile.temper.qiSea * 90 + (profile.orbs.moc || 1) * 140;
  let maxMp = 110 + realm.mp + (profile.orbs.thuy || 1) * 22;
  let atk = 58 + realm.atk + profile.temper.swordBone * 9 + (profile.orbs.kim || 1) * 10 + (mast.level - 1) * 8;
  let def = 16 + realm.def + profile.temper.qiSea * 4 + (profile.orbs.tho || 1) * 6;
  let crit = 6 + profile.temper.spiritSense * 1.4 + (profile.orbs.hoa || 1) * 1.5;
  let critDmg = 0;
  let armorPen = 0;
  let dodge = 0;
  let hpRegen = 0;
  let moveSpd = 205;
  let gearSkillDmg = 0;
  let gearCdRed = 0;
  let gearDmgRed = 0;
  let gearLifesteal = 0;

  const activeWepSlot = profile.activeWeaponSlot === 'weapon2' ? 'weapon2' : 'weapon';
  Object.entries(profile.equipment).forEach(([slotKey, item]) => {
    if (!item || !item.stats) return;
    // Active weapon grants 100%; offhand dual weapon grants 30% resonance.
    const resMult = isWeaponSlot(slotKey) && slotKey !== activeWepSlot ? 0.3 : 1.0;
    const slotLv = Math.max(0, Math.floor(Number(profile.slotEnhance?.[slotKey]) || 0));
    const rules=equipmentEnhanceRules(profile);
    const enhMult = (rules?balancedEnhance(slotLv,rules):getEnhanceStatMult(slotLv)) * resMult;
    const msBonus = getEnhanceMilestoneBonus(slotLv);
    if(rules){msBonus.crit*=.25;msBonus.skillDmg*=.25;}
    crit += msBonus.crit * resMult;
    gearSkillDmg += msBonus.skillDmg * resMult;
    if (item.stats.hp) maxHp += Math.round(item.stats.hp * enhMult);
    if (item.stats.mp) maxMp += Math.round(item.stats.mp * enhMult);
    if (item.stats.atk) atk += Math.round(item.stats.atk * enhMult);
    if (item.stats.def) def += Math.round(item.stats.def * enhMult);
    if (item.stats.crit) crit += Number(item.stats.crit) * resMult;
    if (item.stats.critDmg) critDmg += Number(item.stats.critDmg) * resMult;
    if (item.stats.armorPen) armorPen += Number(item.stats.armorPen) * resMult;
    if (item.stats.skillDmg) gearSkillDmg += Number(item.stats.skillDmg) * resMult;
    if (item.stats.dmgRed) gearDmgRed += Number(item.stats.dmgRed) * resMult;
    if (item.stats.dodge) dodge += Number(item.stats.dodge) * resMult;
    if (item.stats.lifesteal) gearLifesteal += Number(item.stats.lifesteal) * resMult;
    if (item.stats.cdr) gearCdRed += Number(item.stats.cdr) * resMult;
    if (item.stats.spd) moveSpd += Number(item.stats.spd) * resMult;
    if (item.stats.hpRegen) hpRegen += Math.round(item.stats.hpRegen * enhMult);
    if (item.seals) {
      atk += Math.round(item.seals * 8 * resMult);
      maxHp += Math.round(item.seals * 60 * resMult);
    }
  });

  // Equipped Mount & Wing bonuses
  if (profile.mounts && profile.mounts.equipped) {
    const mData = MOUNTS.find((m) => m.id === profile.mounts.equipped);
    if (mData) {
      const lv = profile.mounts.levels[mData.id] || 1;
      const mult = 1 + (lv - 1) * 0.25;
      maxHp += Math.round(mData.hp * mult);
      atk += Math.round(mData.atk * mult);
      crit += mData.crit;
      if (profile.mounts.mounted) moveSpd += mData.spd + (lv - 1) * 4;
    }
  }
  if (profile.wings && profile.wings.equipped) {
    const wData = WINGS.find((w) => w.id === profile.wings.equipped);
    if (wData) {
      const lv = profile.wings.levels[wData.id] || 1;
      const mult = 1 + (lv - 1) * 0.25;
      maxHp += Math.round(wData.hp * mult);
      atk += Math.round(wData.atk * mult);
      crit += wData.crit;
      moveSpd += wData.spd;
    }
  }

  // Công Pháp (1 Main + 2 Sub) & Wing / Realm Dao Foundation Perks
  let skillDmgMult = 1 + gearSkillDmg / 100;
  let cdMult = 1 - gearCdRed / 100;
  let dmgTakenMult = 1 - gearDmgRed / 100;
  let lifesteal = gearLifesteal / 100;
  let hpRegenMult = 1 + Math.min(2, hpRegen / 180);
  let chillOnHit = false;

  if (profile.wings && profile.wings.equipped) {
    const wData = WINGS.find((w) => w.id === profile.wings.equipped);
    if (wData) {
      if (wData.skillDmg) skillDmgMult += wData.skillDmg;
      if (wData.cdRed) cdMult -= wData.cdRed;
      if (wData.dmgRed) dmgTakenMult -= wData.dmgRed;
      if (wData.lifesteal) lifesteal += wData.lifesteal;
      if (wData.hpRegenMult) hpRegenMult = wData.hpRegenMult;
      if (wData.chillOnHit) chillOnHit = true;
    }
  }

  const applyArt = (artId, isMain) => {
    if (!artId) return;
    const art = CONG_PHAP.find((a) => a.id === artId);
    if (!art) return;
    if (isMain) {
      if (art.skillDmg) skillDmgMult += art.skillDmg;
      if (art.cdRed) cdMult -= art.cdRed;
      if (art.dmgRed) dmgTakenMult -= art.dmgRed;
      if (art.lifesteal) lifesteal += art.lifesteal;
      if (art.crit) crit += art.crit;
      if (art.spd) moveSpd += art.spd;
      if (art.hpPct) maxHp = Math.round(maxHp * (1 + art.hpPct));
      if (art.defPct) def = Math.round(def * (1 + art.defPct));
      if (art.atkPct) atk = Math.round(atk * (1 + art.atkPct));
    } else {
      if (art.subSkillDmg) skillDmgMult += art.subSkillDmg;
      if (art.subCdRed) cdMult -= art.subCdRed;
      if (art.subDmgRed) dmgTakenMult -= art.subDmgRed;
      if (art.subLifesteal) lifesteal += art.subLifesteal;
      if (art.subCrit) crit += art.subCrit;
      if (art.subSpd) moveSpd += art.subSpd;
      if (art.subHpPct) maxHp = Math.round(maxHp * (1 + art.subHpPct));
      if (art.subDefPct) def = Math.round(def * (1 + art.subDefPct));
      if (art.subAtkPct) atk = Math.round(atk * (1 + art.subAtkPct));
    }
  };
  if (profile.congPhap) {
    applyArt(profile.congPhap.main, true);
    applyArt(profile.congPhap.sub1, false);
    applyArt(profile.congPhap.sub2, false);
  }

  DAO_FOUNDATION_PERKS.forEach((pk) => {
    if (profile.realmIdx >= pk.realmReq) {
      if (pk.hp) maxHp += pk.hp;
      if (pk.def) def += pk.def;
      if (pk.atk) atk += pk.atk;
      if (pk.crit) crit += pk.crit;
      if (pk.spd) moveSpd += pk.spd;
      if (pk.skillDmg) skillDmgMult += pk.skillDmg;
    }
  });

  // Tông Môn & Pháp Trận Đồng Đội bonuses
  const sectBonus = getSectStatBonus(profile);
  if (sectBonus.hpPct) maxHp = Math.round(maxHp * (1 + sectBonus.hpPct));
  if (sectBonus.mpPct) maxMp = Math.round(maxMp * (1 + sectBonus.mpPct));
  if (sectBonus.defPct) def = Math.round(def * (1 + sectBonus.defPct));
  if (sectBonus.atkPct) atk = Math.round(atk * (1 + sectBonus.atkPct));
  if (sectBonus.crit) crit += sectBonus.crit;
  if (sectBonus.critDmg) critDmg += sectBonus.critDmg;
  if (sectBonus.armorPen) armorPen += sectBonus.armorPen;
  if (sectBonus.skillDmg) skillDmgMult += sectBonus.skillDmg;
  if (sectBonus.dmgRed) dmgTakenMult -= sectBonus.dmgRed;
  if (sectBonus.dodge) dodge += sectBonus.dodge;
  if (sectBonus.cdRed) cdMult -= sectBonus.cdRed;
  if (sectBonus.spd) moveSpd += sectBonus.spd;
  if (sectBonus.hpRegen) hpRegen += Math.round(sectBonus.hpRegen);

  atk = Math.round(atk * weapon.mult);
  if (isAdminPanelAllowed() && profile.adminBonus) {
    const ab = profile.adminBonus;
    maxHp += Math.max(0, Number(ab.hp) || 0);
    maxMp += Math.max(0, Number(ab.mp) || 0);
    atk += Math.max(0, Number(ab.atk) || 0);
    def += Math.max(0, Number(ab.def) || 0);
    crit += Math.max(0, Number(ab.crit) || 0);
    moveSpd += Math.max(0, Number(ab.spd) || 0);
    skillDmgMult += Math.max(0, Number(ab.skillDmg) || 0) / 100;
  }

  if (isInterrealmProfile(profile)) {
    const bonus = interrealmStats(profile);
    atk += bonus.atk;
    def += bonus.def;
  }
  // Apply unified STAT_SCALE (10x) to flat combat stats so existing saves stay 100% compatible without double-scaling.
  const depth = depthBonuses(profile);
  const root=rootBonus(profile);
  maxHp=Math.round(maxHp*(1+(root.hpPct||0)));maxMp=Math.round(maxMp*(1+(root.mpPct||0)));
  def=Math.round(def*(1+(root.defPct||0)));armorPen+=root.armorPen||0;crit+=root.crit||0;
  atk=Math.round(atk*(1+depth.atk));maxHp=Math.round(maxHp*(1+depth.hp));def=Math.round(def*(1+depth.def));crit+=depth.crit;skillDmgMult+=depth.skill;moveSpd+=depth.spd;
  maxHp = Math.round(maxHp * STAT_SCALE);
  maxMp = Math.round(maxMp * STAT_SCALE);
  atk = Math.round(atk * STAT_SCALE);
  def = Math.round(def * STAT_SCALE);
  hpRegen = Math.round(hpRegen * STAT_SCALE);

  const cappedCrit = Math.min(isAdminPanelAllowed() ? 100 : 75, Number(crit.toFixed(1)));
  const cappedCritDmg = Math.min(155, Number(critDmg.toFixed(1)));
  const cappedArmorPen = Math.min(50, Number(armorPen.toFixed(1)));
  const cappedDodge = Math.min(45, Number(dodge.toFixed(1)));
  const cappedLifesteal = Math.min(0.3, lifesteal);
  const clampedCdMult = Math.max(0.45, cdMult);
  const clampedDmgTakenMult = Math.max(0.35, dmgTakenMult);
  const cdrPct = Math.max(0, (1 - clampedCdMult) * 100);
  const dmgRedPct = Math.max(0, (1 - clampedDmgTakenMult) * 100);
  const realmIdx = profile.realmIdx || 0;
  // Smooth non-stacked realm multiplier: R1=1.0x, R5~1.72x, R10~3.3x, R15~5.8x (hits exact CP targets across all 15 realms)
  const realmMult = Number((1 + realmIdx * 0.12 + Math.pow(realmIdx / 14, 2) * 3.1).toFixed(2));

  const setBonus = computeGearSetBonuses(profile);
  if (setBonus.atkPct > 0) atk = Math.round(atk * (1 + setBonus.atkPct));
  if (setBonus.hpPct > 0) maxHp = Math.round(maxHp * (1 + setBonus.hpPct));
  if (setBonus.defPct > 0) def = Math.round(def * (1 + setBonus.defPct));
  const rune=runeBonus(profile);
  if(rune.atk)atk=Math.round(atk*(1+rune.atk));
  if(rune.hp)maxHp=Math.round(maxHp*(1+rune.hp));
  if(rune.def)def=Math.round(def*(1+rune.def));
  const lineage=lineageBonus(profile);
  if(lineage.atk)atk=Math.round(atk*(1+lineage.atk));
  if(lineage.hp)maxHp=Math.round(maxHp*(1+lineage.hp));
  if(lineage.mp)maxMp=Math.round(maxMp*(1+lineage.mp));
  if(lineage.def)def=Math.round(def*(1+lineage.def));
  const finalCrit = Math.min(isAdminPanelAllowed() ? 100 : 80, cappedCrit + (setBonus.critAdd || 0) + (lineage.crit||0));
  let finalSkillDmgMult = skillDmgMult + (setBonus.skillDmgAdd || 0) + (lineage.skill||0);

  // The optional Studio curve compresses stacked effective stats only at the final calculation layer.
  if(curve)({maxHp,maxMp,atk,def,hpRegen,skillDmgMult:finalSkillDmgMult}=curveCombat(curve,{maxHp,maxMp,atk,def,hpRegen,skillDmgMult:finalSkillDmgMult},STAT_SCALE));
  // CP is derived, not a damage multiplier; retain the historical scale for legacy saves.
  const balance=profile._studioSandbox?profile._weaponBalance:releaseRules(profile)?.weaponBalance;const basicRating=balance?.enabled?(balance.weapons[weapon.id]?.basic||1):1;
  const cadenceRating=Math.max(.8,Math.min(1.2,Math.sqrt(.42/weapon.atkCd*basicRating)));
  const defenseRating=Math.min(1.25,1/Math.sqrt(clampedDmgTakenMult));
  const baseCP = (atk * 8 * cadenceRating) + (maxHp * 0.9 * defenseRating) + (def * 6) + (maxMp * 1.2);
  const pctCP =
    atk * (
      finalCrit * 0.03
      + cappedCritDmg * 0.015
      + cappedArmorPen * 0.025
      + Math.max(0, finalSkillDmgMult - 1) * 0.5
      + cdrPct * 0.02
    )
    + maxHp * (
      dmgRedPct * 0.02
      + cappedDodge * 0.02
      + cappedLifesteal * 0.4
    )
    + hpRegen * 3
    + moveSpd * 1.5;

  const cp = curve?steadyCombatPower({atk,maxHp,maxMp,def,hpRegen,moveSpd,cadenceRating,crit:finalCrit,critMult:1.65+cappedCritDmg/100,armorPen:cappedArmorPen,skillDmgMult:finalSkillDmgMult,cdMult:clampedCdMult,dmgTakenMult:clampedDmgTakenMult,dodge:cappedDodge,lifesteal:cappedLifesteal}):Math.round((baseCP + pctCP) * realmMult);

  return {
    maxHp,
    maxMp,
    atk,
    def,
    crit: finalCrit,
    critDmg: cappedCritDmg,
    critMult: Number((1.65 + cappedCritDmg / 100).toFixed(2)),
    armorPen: cappedArmorPen,
    dodge: cappedDodge,
    hpRegen,
    moveSpd,
    skillDmgMult: finalSkillDmgMult,
    gearSetBonuses: setBonus,
    cdMult: clampedCdMult,
    dmgTakenMult: clampedDmgTakenMult,
    lifesteal: cappedLifesteal,
    hpRegenMult,
    chillOnHit,
    realmMult:curve?1:realmMult,
    cp,
    realm,
    weapon,
    mast
  };
}

export function addWeaponHit(profile, weaponId) {
  const m = profile.mastery[weaponId] || { hits: 0, level: 1 };
  m.hits += 1;
  const need = m.level * 25;
  let leveled = false;
  if (m.hits >= need && m.level < 12) {
    m.hits -= need;
    m.level += 1;
    leveled = true;
  }
  profile.mastery[weaponId] = m;
  return leveled;
}

export function getActiveQuest(profile) {
  return QUEST_CHAIN[profile.questIdx] || null;
}

export function advanceQuestProgress(profile, kind, zoneId=profile.zoneId) {
  const q = getActiveQuest(profile);
  if (!q) return null;
  if (q.targetKind !== kind || q.targetZone !== zoneId) return null;
  if (profile.questProgress < q.goal) {
    profile.questProgress += 1;
  }
  if (profile.questProgress >= q.goal) {
    profile.xp += q.rewardXp;
    profile.jade += q.rewardJade;
    profile.items??={};
    for(const [id,amount] of Object.entries(q.rewardItems||{}))profile.items[id]=(profile.items[id]||0)+amount;
    profile.questIdx += 1;
    profile.questProgress = 0;
    return { completed: q, next: getActiveQuest(profile) };
  }
  return { updated: q, progress: profile.questProgress };
}

export function temperStat(profile, key) {
  const cost = 10 + (profile.temper[key] || 0) * 6;
  if (profile.jade < cost) return { ok: false, msg: `Cần ${cost} Linh Ngọc` };
  profile.jade -= cost;
  profile.temper[key] = (profile.temper[key] || 0) + 1;
  return { ok: true, msg: 'Tôi luyện thành công!' };
}

export function upgradeOrb(profile, orbId) {
  const cur = profile.orbs[orbId] || 1;
  const cost = 12 + cur * 8;
  if (profile.jade < cost) return { ok: false, msg: `Cần ${cost} Linh Ngọc` };
  profile.jade -= cost;
  profile.orbs[orbId] = cur + 1;
  return { ok: true, msg: 'Thăng cấp Linh Châu thành công!' };
}

// Existing gear.level is a crafting/drop tier, not a required character level.
// Explicit constraints, when present, are checked identically for manual and suggested equipment.
export function gearEligible(profile,item){
 if(!item||!item.stats||!Object.hasOwn(profile.equipment||{},item.slot))return false;
 if(isWeaponSlot(item.slot)&&resolveWeaponSlotForItem(profile,item)===null)return false;
 const realm=item.minRealm??item.requiredRealm??item.realmReq;
 const level=item.requiredLevel??item.minLevel??item.levelReq;
 if(Number.isFinite(Number(realm))&&realm!=null&&profile.realmIdx<Number(realm))return false;
 if(Number.isFinite(Number(level))&&level!=null&&(profile.realmIdx+1)<Number(level))return false;
 return gearRequirementsMatch(profile,item);
}
export function gearRequirementsMatch(profile,item){
 const ids=isWeaponSlot(item.slot)?[item.weaponType||profile.dualWeapons?.[0]||profile.weaponId]:(profile.dualWeapons||[profile.weaponId]);
 const match=(req,...values)=>req==null||(Array.isArray(req)?req:[req]).some(v=>values.includes(v));
 return ids.some(id=>{const w=WEAPONS[id];if(!w)return false;const elem=weaponElement(id,rulesFor(profile));
 return match(item.requiredWeapon??item.weaponReq,w.id)&&match(item.requiredSchool??item.schoolReq,w.school)&&match(item.requiredElem??item.elemReq,w.elem,elem,ELEMENTS[elem]?.name);});
}
export function equipFromBag(profile, uid) {
  const idx = profile.bag.findIndex((i) => i.uid === uid);
  if (idx === -1) return false;
  const item = profile.bag[idx];
  if(!gearEligible(profile,item))return false;
  normalizeSlotEnhance(profile);
  const targetSlot = isWeaponSlot(item.slot) ? (resolveWeaponSlotForItem(profile, item) || item.slot) : item.slot;
  const prev = profile.equipment[targetSlot];
  item.slot = targetSlot;
  item.slotName = SLOT_NAMES[targetSlot];
  item.enhance = 0;
  item.enhanceLuck = 0;
  profile.equipment[targetSlot] = item;
  profile.bag.splice(idx, 1);
  if (prev) {
    prev.enhance = 0;
    prev.enhanceLuck = 0;
    profile.bag.push(prev);
  }
  return true;
}

export function unequipToBag(profile, slotId) {
  const item = profile.equipment[slotId];
  if (!item) return { ok: false, msg: 'Ô trang bị này đang trống.' };
  if (profile.bag.length >= (profile.bagCapacity || 60)) return { ok: false, msg: 'Túi trang bị đã đầy, cần dọn chỗ trước khi tháo.' };
  item.enhance = 0;
  item.enhanceLuck = 0;
  profile.bag.push(item);
  profile.equipment[slotId] = null;
  return { ok: true, msg: `Đã tháo ${item.name} vào túi (mức cường hóa ô được giữ nguyên).`, item };
}

export function enhanceEquipped(profile, slotId, opts = {}) {
  const res = attemptEnhanceGear(profile, slotId, opts);
  if (res?.ok) {
    const newLv = profile.slotEnhance?.[slotId] || 0;
    if (newLv >= 10 && newLv % 10 === 0) {
      playEnhanceMilestoneFx(newLv, GEAR_SLOTS[slotId]?.name || slotId);
    }
  }
  return res;
}

export const SALVAGE_SILVER_TABLE = [5, 15, 40, 100, 250, 600, 900, 1400, 2000]; // Trắng, Lục, Lam, Tím, Cam, Đỏ
export function calcSalvageSilver(item) {
  if (!item) return 0;
  const r = Math.max(0, Math.min(SALVAGE_SILVER_TABLE.length - 1, Math.floor(item.rarityIdx || 0)));
  const base = SALVAGE_SILVER_TABLE[r];
  const lvMult = 1 + Math.max(0, (Number(item.level) || 1) - 1) * 0.08;
  return Math.round(base * lvMult);
}

export function salvageItem(profile, uid) {
  const idx = profile.bag.findIndex((i) => i.uid === uid);
  if (idx === -1) return 0;
  const item = profile.bag[idx];
  if (item.locked) return -1;
  const gain = calcSalvageSilver(item);
  profile.bag.splice(idx, 1);
  profile.nguyenBao = (profile.nguyenBao || 0) + gain;
  return gain;
}

export function salvageAllLow(profile, maxRarity = 1) {
  let gain = 0;
  let count = 0;
  let skippedLocked = 0;
  profile.bag = profile.bag.filter((item) => {
    if (item.rarityIdx <= maxRarity) {
      if (item.locked) {
        skippedLocked += 1;
        return true;
      }
      gain += calcSalvageSilver(item);
      count += 1;
      return false;
    }
    return true;
  });
  profile.nguyenBao = (profile.nguyenBao || 0) + gain;
  return { gain, count, skippedLocked };
}

export function salvageWrongClassWeapons(profile) {
  const dual = Array.isArray(profile.dualWeapons) ? profile.dualWeapons : [profile.weaponId];
  let gain = 0;
  let count = 0;
  let skippedLocked = 0;
  profile.bag = profile.bag.filter((item) => {
    const isWep = item.slot === 'weapon' || item.slot === 'weapon2';
    const wType = item.weaponType || item.requiredWeapon || item.weaponId;
    const wrongClass = isWep && wType && !dual.includes(wType);
    if (!wrongClass) return true;
    if (item.locked) { skippedLocked++; return true; }
    gain += calcSalvageSilver(item);
    count++;
    return false;
  });
  profile.nguyenBao = (profile.nguyenBao || 0) + gain;
  return { gain, count, skippedLocked };
}

export function toggleGearLock(profile, uidOrSlot, isEquipped = false) {
  const item = isEquipped
    ? profile.equipment[uidOrSlot]
    : profile.bag.find((i) => i.uid === uidOrSlot);
  if (!item) return null;
  item.locked = !item.locked;
  return item.locked;
}

export function expandBagCapacity(profile) {
  const cur = profile.bagCapacity || 60;
  if (cur >= 120) return { ok: false, msg: 'Túi đồ đã đạt giới hạn tối đa 120 ô!' };
  if (profile.jade < 2000) return { ok: false, msg: 'Cần 2.000 Linh Ngọc để mở rộng +10 ô' };
  profile.jade -= 2000;
  profile.bagCapacity = cur + 10;
  return { ok: true, msg: `Đã mở rộng hành trang lên ${profile.bagCapacity} ô!` };
}

export function calcGearCompare(profile, candidate) {
  if (!candidate || !Object.hasOwn(profile.equipment || {}, candidate.slot)) return null;
  const targetSlot = isWeaponSlot(candidate.slot) ? resolveWeaponSlotForItem(profile, candidate) : candidate.slot;
  if (!targetSlot) return null;
  const curSt = computeStats(profile);
  const simProfile = {
    ...profile,
    equipment: { ...profile.equipment, [targetSlot]: candidate }
  };
  for(const key of ['_studioSandbox','_equipmentRules','_elementRules','_weaponBalance','_skillProgression','_realmProgression','_powerCurve'])if(key in profile)simProfile[key]=profile[key];
  const nextSt = computeStats(simProfile);
  const curItem = profile.equipment[targetSlot];
  const curStats = (curItem && curItem.stats) || {};
  const nextStats = candidate.stats || {};
  const statsDiff = {};
  for (const def of GEAR_STAT_DEFS) {
    statsDiff[def.key] = Number(((nextStats[def.key] || 0) - (curStats[def.key] || 0)).toFixed(1));
  }
  return {
    targetSlot,
    curCp: curSt.cp,
    nextCp: nextSt.cp,
    cpDiff: nextSt.cp - curSt.cp,
    atkDiff: statsDiff.atk,
    hpDiff: statsDiff.hp,
    defDiff: statsDiff.def,
    critDiff: statsDiff.crit,
    spdDiff: statsDiff.spd,
    statsDiff
  };
}

export function brewAlchemy(profile, recipeId) {
  const rec = [...ALCHEMY_RECIPES,...ADVANCED_RECIPES].find((r) => r.id === recipeId);
  if (!rec) return { ok: false, msg: 'Không thấy đan phương' };
  if((profile.realmIdx||0)<(rec.realm||0))return {ok:false,msg:'Chưa đủ cảnh giới để luyện chế.'};
  if (profile.jade < rec.costJade) return { ok: false, msg: `Cần ${rec.costJade} Linh Ngọc` };
  for (const [hKey, amt] of Object.entries(rec.costHerb)) {
    if ((profile.items[hKey] || 0) < amt) return { ok: false, msg: 'Không đủ Linh Thảo' };
  }
  profile.jade -= rec.costJade;
  for (const [hKey, amt] of Object.entries(rec.costHerb)) {
    profile.items[hKey] -= amt;
  }
  if (Math.random() <= rec.successRate) {
    profile.items[rec.id] = (profile.items[rec.id] || 0) + 1;
    return { ok: true, msg: `Luyện thành công ${rec.name}!` };
  }
  return { ok: false, msg: 'Luyện đan thất bại, hóa thành Phế Đan...' };
}

export function redeemGiftCode(profile, rawCode) {
  const code = (rawCode || '').trim().toUpperCase();
  const reward = GIFT_CODES[code];
  if (!reward) return { ok: false, msg: 'Mã đổi quà không hợp lệ!' };
  if (profile.redeemedCodes.includes(code)) return { ok: false, msg: 'Mã này đã được sử dụng!' };
  profile.redeemedCodes.push(code);
  if (reward.jade) profile.jade += reward.jade;
  if (reward.xp) profile.xp += reward.xp;
  if (reward.hpPot) profile.items.hpPot += reward.hpPot;
  if (reward.mpPot) profile.items.mpPot += reward.mpPot;
  return { ok: true, msg: reward.label };
}

export function unlockOrEquipMount(profile, mountId) {
  const m = MOUNTS.find((x) => x.id === mountId);
  if (!m) return { ok: false, msg: 'Không tìm thấy phi kiếm' };
  if (!profile.mounts.unlocked.includes(mountId)) {
    if (profile.jade < m.cost) {
      const miss = m.cost - (profile.jade || 0);
      return { ok: false, msg: `Thiếu ${miss.toLocaleString('vi-VN')} Linh Ngọc (cần ${m.cost.toLocaleString('vi-VN')}) để mở khóa ${m.name}` };
    }
    profile.jade -= m.cost;
    profile.mounts.unlocked.push(mountId);
    profile.mounts.levels[mountId] = 1;
    profile.mounts.equipped = mountId;
    profile.mounts.mounted = true;
    return { ok: true, msg: `Đã mở khóa và ngự ${m.name}!` };
  }
  profile.mounts.equipped = mountId;
  profile.mounts.mounted = true;
  return { ok: true, msg: `Đã trang bị ${m.name}` };
}

export function upgradeMount(profile, mountId) {
  if (!profile.mounts.unlocked.includes(mountId)) return { ok: false, msg: 'Chưa mở khóa' };
  const lv = profile.mounts.levels[mountId] || 1;
  if (lv >= 10) return { ok: false, msg: 'Đã đạt cấp tối đa!' };
  const cost = (lv >= 5 ? 45 + (lv - 4) * 32 : 18 + lv * 14) * 40;
  if (profile.jade < cost) return { ok: false, msg: `Thiếu ${(cost - profile.jade).toLocaleString('vi-VN')} Linh Ngọc (cần ${cost.toLocaleString('vi-VN')})` };
  profile.jade -= cost;
  profile.mounts.levels[mountId] = lv + 1;
  return { ok: true, msg: `Luyện phi kiếm lên Cấp ${lv + 1}!` };
}

export function unlockOrEquipWing(profile, wingId) {
  const w = WINGS.find((x) => x.id === wingId);
  if (!w) return { ok: false, msg: 'Không tìm thấy cánh' };
  if (!profile.wings.unlocked.includes(wingId)) {
    if (profile.jade < w.cost) {
      const miss = w.cost - (profile.jade || 0);
      return { ok: false, msg: `Thiếu ${miss.toLocaleString('vi-VN')} Linh Ngọc (cần ${w.cost.toLocaleString('vi-VN')}) để mở ${w.name}` };
    }
    profile.jade -= w.cost;
    profile.wings.unlocked.push(wingId);
    profile.wings.levels[wingId] = 1;
    profile.wings.equipped = wingId;
    return { ok: true, msg: `Đã mở khóa & trang bị ${w.name}!` };
  }
  profile.wings.equipped = wingId;
  return { ok: true, msg: `Đã đeo ${w.name}` };
}

export function unequipWing(profile) {
  if (!profile?.wings?.equipped) return { ok: false, msg: 'Hiện chưa đeo Vũ Dực nào.' };
  const prev = WINGS.find((x) => x.id === profile.wings.equipped);
  profile.wings.equipped = null;
  return { ok: true, msg: `Đã tháo ${prev?.name || 'Vũ Dực'}!` };
}

export function upgradeWing(profile, wingId) {
  if (!profile.wings.unlocked.includes(wingId)) return { ok: false, msg: 'Chưa mở khóa' };
  const lv = profile.wings.levels[wingId] || 1;
  if (lv >= 10) return { ok: false, msg: 'Đã đạt cấp tối đa!' };
  const needFeather = lv >= 5 ? 2 + Math.floor(lv / 1.5) : 1 + Math.floor(lv / 2);
  if ((profile.items.feather || 0) >= needFeather) {
    profile.items.feather -= needFeather;
    profile.wings.levels[wingId] = lv + 1;
    return { ok: true, msg: `Dùng ${needFeather} Vũ Linh thăng cấp Cánh lên Lv.${lv + 1}!` };
  }
  const cost = (lv >= 5 ? 50 + (lv - 4) * 36 : 20 + lv * 16) * 40;
  if (profile.jade < cost) return { ok: false, msg: `Cần ${needFeather} Vũ Linh hoặc ${cost.toLocaleString('vi-VN')} Linh Ngọc (thiếu ${(cost - profile.jade).toLocaleString('vi-VN')})` };
  profile.jade -= cost;
  profile.wings.levels[wingId] = lv + 1;
  return { ok: true, msg: `Thăng cấp Vũ Dực lên Cấp ${lv + 1}!` };
}

export function trackDaily(profile, statKey, amount = 1) {
  trackDailyProgress(profile,statKey,amount);
}

export function claimDailyTask(profile, taskId) {
  ensureDailyProgress(profile);
  const task = DAILY_TASKS.find((t) => t.id === taskId);
  if (!task) return { ok: false, msg: 'Không tìm thấy nhiệm vụ' };
  if (profile.dailies.claimed.includes(taskId)) return { ok: false, msg: 'Đã nhận thưởng hôm nay' };
  if ((profile.dailies.progress[task.stat] || 0) < task.goal) return { ok: false, msg: 'Chưa hoàn thành mục tiêu' };
  profile.dailies.claimed.push(taskId);
  profile.questTotals.dailyClaimed = (Number(profile.questTotals.dailyClaimed)||0)+1;
  profile.jade += task.rewardJade;
  profile.xp += task.rewardXp;
  if (task.rewardIron) profile.items.iron = (profile.items.iron || 0) + task.rewardIron;
  if (task.rewardSand) profile.items.sand = (profile.items.sand || 0) + task.rewardSand;
  return { ok: true, msg: `Nhận thưởng ${task.name}!` };
}

export function claimCheckin(profile) {
  const today = new Date().toISOString().slice(0, 10);
  if (profile.checkin.lastDay === today) return { ok: false, msg: 'Hôm nay đã điểm danh rồi!' };
  const idx = profile.checkin.count % 7;
  const rew = CHECKIN_REWARDS[idx];
  profile.checkin.lastDay = today;
  profile.checkin.count += 1;
  profile.jade += rew.jade;
  profile.items.iron = (profile.items.iron || 0) + rew.iron;
  profile.items.sand = (profile.items.sand || 0) + rew.sand;
  return { ok: true, msg: `Điểm danh Ngày ${idx + 1}: ${rew.label}` };
}

// Capture elapsed time only on entering a session, never during autosave.
export function captureOfflineCultivation(profile, now = Date.now()) {
  const previous = Number(profile.lastSeenAt) || now;
  const elapsed = Math.max(0, Math.floor((now - previous) / 1000));
  profile.offlinePendingSec = Math.min(8 * 3600, Math.max(0, Number(profile.offlinePendingSec) || 0) + elapsed);
  profile.lastSeenAt = now;
  return profile;
}

export function getOfflineCultivationGain(profile) {
  const cappedSec = Math.min(8 * 3600, Math.max(0, Number(profile.offlinePendingSec) || 0));
  const xp = Math.floor((cappedSec / 3600) * offlineXpPerHour(profile));
  return { minutes: Math.floor(cappedSec / 60), xp };
}

export function claimOfflineCultivation(profile) {
  const { xp } = getOfflineCultivationGain(profile);
  if (xp < 10) return { ok: false, msg: 'Thời gian bế quan chưa đủ (tối thiểu 1 phút)' };
  profile.xp += xp;
  profile.offlinePendingSec = 0;
  profile.lastSeenAt = Date.now();
  saveProfile(profile);
  return { ok: true, msg: `Thu hoạch Bế Quan: +${xp} Tu Vi!` };
}

export function reforgeGear(profile, slotId, lockedKeys = null) {
  const item = profile.equipment[slotId];
  if (!item) return { ok: false, msg: 'Chưa mặc trang bị ô này' };
  const statKeys = Object.keys(item.stats || {}).filter((k) => Number(item.stats[k] || 0) > 0);
  const rawLocked = Array.isArray(lockedKeys) ? lockedKeys : (Array.isArray(item.lockedAffixes) ? item.lockedAffixes : []);
  const locked = new Set(rawLocked.filter((k) => statKeys.includes(k)));
  if (statKeys.length > 0 && locked.size >= statKeys.length) {
    return { ok: false, msg: 'Cần mở khóa ít nhất 1 dòng chỉ số để tẩy!' };
  }
  const lockCost = locked.size * 15;
  const useIron = (profile.items.iron || 0) >= 1;
  profile.nguyenBao = profile.nguyenBao || 0;
  const needNb = (useIron ? 0 : 25) + lockCost;
  if (profile.nguyenBao < needNb || (!useIron && profile.nguyenBao < 25 + lockCost)) {
    return { ok: false, msg: lockCost > 0 ? `Cần ${useIron ? '1 Huyền Thiết + ' : ''}${needNb} Nguyên Bảo (khóa ${locked.size} dòng)` : 'Cần 1 Huyền Thiết hoặc 25 Nguyên Bảo' };
  }
  if (useIron) profile.items.iron -= 1;
  if (needNb > 0) profile.nguyenBao -= needNb;

  const rarity=RARITIES[item.rarityIdx]||RARITIES[0];
  const rules=equipmentRules(profile),template=rules?.weaponLoot?.templates[item.templateId]||rules?.items[item.templateId];
  const fresh=rollGearAffixes(isWeaponSlot(slotId)?'weapon':slotId,item.level||1,item.rarityIdx||0,rarity.mult,Math.random,item.weaponType);
  if(template){for(const k of Object.keys(fresh))fresh[k]=Math.round(fresh[k]*template.statMult*10)/10;Object.assign(fresh,template.stats);}
  if (locked.size > 0) {
    const unlockedNew = Object.entries(fresh).filter(([k]) => !locked.has(k));
    const merged = {};
    for (const lk of locked) merged[lk] = item.stats[lk];
    const targetCount = Math.max(statKeys.length, Object.keys(fresh).length);
    for (const [k, v] of unlockedNew) {
      if (Object.keys(merged).length >= targetCount && !Object.hasOwn(fresh, k)) break;
      if (Object.keys(merged).length < targetCount) merged[k] = v;
    }
    item.stats = merged;
    item.lockedAffixes = [...locked];
  } else {
    item.stats=fresh;
    item.lockedAffixes = [];
  }
  return { ok: true, msg: locked.size ? `Tẩy luyện ${item.name} (giữ ${locked.size} dòng)!` : `Tẩy luyện ${item.name} -> [${item.rarityName}]!` };
}

export function craftEquipment(profile,id){
 const rules=equipmentRules(profile),t=rules?.items[id];
 if(!t||!(t.craftIron>0)||profile.realmIdx<t.minRealm)return {ok:false,msg:'Chưa đủ điều kiện chế tạo.'};
 if(profile.bag.length>=(profile.bagCapacity||60))return {ok:false,msg:'Túi đồ đầy.'};
 if((profile.items.iron||0)<t.craftIron||(profile.nguyenBao||0)<(t.craftCost||0))return {ok:false,msg:'Thiếu nguyên liệu hoặc Nguyên Bảo.'};
 const gear=rollGear(t.level||profile.realmIdx+1,t.rarity,{template:t,weaponType:profile.weaponId});
 profile.items.iron-=t.craftIron;profile.nguyenBao-=t.craftCost||0;profile.bag.push(gear);return {ok:true,gear,msg:'Chế tạo '+gear.name+' thành công!'};
}
export function promoteGear(profile,slotId){
 const item=profile.equipment[slotId],next=(item?.rarityIdx??-1)+1;
 if(/^hunt_[a-z]+_[0-8]$/.test(item?.templateId||''))return {ok:false,msg:'Binh khí săn được: hãy săn phẩm cao hơn. Cường hóa ô được giữ nguyên.'};
 if(!item||!equipmentRules(profile)||next>8||next>rarityCap(profile.realmIdx))return {ok:false,msg:'Chưa đủ cảnh giới hoặc đã tối đa.'};
 const iron=next*2, cost=100*next*next;
 if((profile.items.iron||0)<iron||(profile.nguyenBao||0)<cost)return {ok:false,msg:'Cần '+iron+' Huyền Thiết và '+cost+' Nguyên Bảo.'};
 profile.items.iron-=iron;profile.nguyenBao-=cost;const r=RARITIES[next];
 item.rarityIdx=next;item.rarityName=r.name;item.rarityCls=r.cls;item.minRealm=Math.max(item.minRealm||0,RARITY_REALMS[next]);
 const template=equipmentRules(profile).items[item.templateId];item.stats=rollGearAffixes(isWeaponSlot(slotId)?'weapon':slotId,item.level||1,next,r.mult,Math.random,item.weaponType);
 if(template){for(const k of Object.keys(item.stats))item.stats[k]=Math.round(item.stats[k]*template.statMult*10)/10;Object.assign(item.stats,template.stats);}
 return {ok:true,msg:'Tiến phẩm '+r.name+'!'};
}

export function inscribeGear(profile, slotId) {
  const item = profile.equipment[slotId];
  if (!item) return { ok: false, msg: 'Chưa mặc trang bị ô này' };
  if ((item.seals || 0) >= 2) return { ok: false, msg: 'Đã khắc tối đa 2 Phong Ấn' };
  if ((profile.items.sand || 0) < 1) return { ok: false, msg: 'Cần 1 Minh Văn Sa' };
  profile.items.sand -= 1;
  item.seals = (item.seals || 0) + 1;
  return { ok: true, msg: `Khắc Phong Ấn ${item.seals}/2 (+8 Công, +60 Máu)!` };
}

export function applyLoadoutPreset(profile, idx) {
  const pr = profile.presets && profile.presets[idx];
  if (!pr) return false;
  profile.activePreset = idx;
  profile.weaponId = pr.weaponId;
  profile.congPhap.main = pr.main;
  profile.congPhap.sub1 = pr.sub1;
  profile.congPhap.sub2 = pr.sub2;
  return true;
}

export function saveCurrentToPreset(profile, idx) {
  if (!profile.presets) return;
  profile.presets[idx] = {
    weaponId: profile.weaponId,
    main: profile.congPhap.main,
    sub1: profile.congPhap.sub1,
    sub2: profile.congPhap.sub2
  };
  profile.activePreset = idx;
}

export function useBagConsumable(profile, itemId, world) {
  const count = (profile.items && profile.items[itemId]) || 0;
  if (count <= 0) return { ok: false, msg: 'Đã hết vật phẩm này!' };
  const st = computeStats(profile);

  const depthResult=useDepthItem(profile,itemId,world,st);if(depthResult)return depthResult;
  if (itemId === 'hpPot' || itemId === 'hpPotMid') {
    if (world && world.player) {
      const heal = Math.min(Math.max(0,st.maxHp-world.player.hp),Math.round(st.maxHp * (itemId==='hpPotMid'?0.55:0.35)));
      if(heal<=0)return {ok:false,msg:'Sinh Lực đã đầy!'};
      world.player.hp = Math.min(st.maxHp, world.player.hp + heal);
      profile.items[itemId] -= 1;
      return { ok: true, msg: `Dùng ${itemId==='hpPotMid'?'Trung Hoàn Đan':'Hồi Xuân Đan'}: hồi +${heal} Sinh Lực!` };
    }
  } else if (itemId === 'mpPot') {
    if (world && world.player) {
      const mp = Math.round(st.maxMp * 0.45);
      world.player.mp = Math.min(st.maxMp, world.player.mp + mp);
      profile.items.mpPot -= 1;
      return { ok: true, msg: `Dùng Hồi Linh Đan: hồi +${mp} Linh Lực!` };
    }
  } else if (itemId === 'cultivatePill') {
    profile.items.cultivatePill -= 1;
    profile.xp += 450;
    return { ok: true, msg: 'Nuốt Tụ Khí Đan: +450 Tu Vi!' };
  } else if (itemId === 'chest') {
    profile.items.chest -= 1;
    const bonusJade = 8 + Math.floor(Math.random() * 7);
    profile.jade += bonusJade;
    profile.items.iron = (profile.items.iron || 0) + 1;
    profile.items.sand = (profile.items.sand || 0) + 1;
    const gear = rollGear(Math.max(1, profile.realmIdx + 1), Math.random() < 0.35 ? 3 : 2);
    if (profile.bag.length < (profile.bagCapacity || 60)) {
      profile.bag.push(gear);
      return { ok: true, msg: `Mở Bảo Rương: +${bonusJade} Ngọc, Thiết +1, Sa +1 & [${gear.name}]!` };
    }
    return { ok: true, msg: `Mở Bảo Rương: +${bonusJade} Ngọc, Thiết +1, Sa +1!` };
  }
  return { ok: false, msg: 'Vật phẩm này dùng khi Độ Kiếp hoặc Luyện Chế!' };
}

export function useBagConsumableBatch(profile, itemId, world, qty = 1) {
  const available = (profile.items && profile.items[itemId]) || 0;
  if (available <= 0) return { ok: false, used: 0, msg: 'Đã hết vật phẩm này!' };
  const n = Math.max(1, Math.min(available, Math.floor(Number(qty) || 1)));
  if (n === 1) {
    const single = useBagConsumable(profile, itemId, world);
    return { ...single, used: single.ok ? 1 : 0 };
  }

  if (itemId === 'cultivatePill') {
    profile.items.cultivatePill -= n;
    const gain = 450 * n;
    profile.xp += gain;
    return { ok: true, used: n, msg: `Nuốt ×${n} Tụ Khí Đan: +${gain.toLocaleString('vi-VN')} Tu Vi!` };
  }

  if (itemId === 'celestialPill') {
    profile.items.celestialPill -= n;
    const gain = 6000 * n;
    profile.xp += gain;
    return { ok: true, used: n, msg: `Dùng ×${n} Thiên Nguyên Đan: +${gain.toLocaleString('vi-VN')} Tu Vi!` };
  }

  if (itemId === 'chest') {
    profile.items.chest -= n;
    let totalJade = 0;
    let gearCount = 0;
    let overflowCount = 0;
    const cap = profile.bagCapacity || 60;
    for (let i = 0; i < n; i++) {
      totalJade += 8 + Math.floor(Math.random() * 7);
      const gear = rollGear(Math.max(1, profile.realmIdx + 1), Math.random() < 0.35 ? 3 : 2);
      if (profile.bag.length < cap) {
        profile.bag.push(gear);
        gearCount++;
      } else {
        overflowCount++;
      }
    }
    profile.jade += totalJade;
    profile.items.iron = (profile.items.iron || 0) + n;
    profile.items.sand = (profile.items.sand || 0) + n;
    const gearNote = gearCount ? `, +${gearCount} Trang Bị` : '';
    const fullNote = overflowCount ? ` (${overflowCount} món bỏ qua vì đầy túi)` : '';
    return {
      ok: true,
      used: n,
      msg: `Mở ×${n} Bảo Rương: +${totalJade.toLocaleString('vi-VN')} Ngọc, Thiết +${n}, Sa +${n}${gearNote}${fullNote}!`
    };
  }

  let used = 0;
  let lastMsg = '';
  for (let i = 0; i < n; i++) {
    const r = useBagConsumable(profile, itemId, world);
    if (!r.ok) {
      if (used === 0) return { ...r, used: 0 };
      break;
    }
    used++;
    lastMsg = r.msg;
  }
  return { ok: true, used, msg: used > 1 ? `Đã dùng ×${used} (${lastMsg})` : lastMsg };
}
