import {footstepSurface} from './combatAudio.js';
import {createSpatialAudioScene} from './spatialAudio.js';
import {ambientProfile} from './mapAudio.js';
import {hasReleaseCombat} from './releaseRuntime.js';
import {drawBloodlineAura} from './bloodlineVisual.js';
import {realmForProfile,meditationGainFor} from './realmProgression.js';
import {remoteAppearance} from './appearanceSync.js';
import {costumeLookFromProfile} from './gearCostume.js';
import {setAuraFromProfile,drawGearSetAura} from './gearSetVisual.js';
import {equippedWeaponAppearance} from './weaponAppearance.js';
import {weaponDropContext,rollWeaponLoot} from './weaponLoot.js';
import {equipmentRules} from './equipmentSystem.js';
import { petExperience, tickPet, drawPet, normalizeDepth, DUNGEON_MODES } from './cultivationDepth.js';
import { updatePetMotion, petPose } from './petMotion.js';
import { damagePet, petThreatTarget } from './petCombat.js';
import { drawPetCombatVfx } from './petCombatVfx.js';
import { drawPowerGainAura, visibleThreatAreas, drawThreatGround, drawThreatRims,
  drawLandingMark, landingInThreat, LANDING_MARK_SECONDS, LANDING_GUIDE_RADIUS,
  drawLandingGuide, nearestLandingOutsideThreats } from './combatFeedbackVfx.js';
import { recordChronicleKill, recordChronicleActivity } from './chronicle.js';
import {recordEventProgress,eventStatus} from './eventBoard.js';
import {createThunderBoss,thunderCast,drawThunderBoss,drawThunderThreat,drawThunderImpact,preloadThunderBoss,THUNDER_BOSS_SIZE} from './thunderBoss.js';
import {buildSwordTombBackground} from './swordTombMap.js';
import {TOMB_MONSTERS,TOMB_ARTS,TOMB_WAVE_NAMES,preloadTomb,tombMapArt,tombObstacles,tombCast,drawTombThreat,drawTombImpact,drawTombMonster,drawTombAmbience} from './tombDungeon.js';
import { recordQuestHubEvent } from './questHub.js';
import { evolvedSkill, recordManualBoss, recordLineageClear, MANUALS } from './inheritance.js';
import {progressionFor,studyOwner,studyVfxSlot,studySkills,recordStudyKill,practiceStudy,studyDamageFactor} from './skillProgression.js';
import { portalRoute, worldGroup } from './worldHierarchy.js';
import { minimapProjection } from './minimapProjection.js';

const REALM_HUB_CITY = {
  mortal: 'village',
  frontier: 'frontierCity',
  spirit: 'spiritCity',
  demon: 'demonCity'
};
import { beginTribulation, finishTribulation, strikeVolley } from './forgeTribulation.js';
import {contentRates} from './studioContentModel.js';
import {studioGear,studioQuestProgress,drawStudioPlayer,tickStudioPlayerAnimation} from './studioContentRuntime.js';
import { eventRates } from './gameOps.js';
import { drawFrontierAmbience,drawFrontierBossAura,frontierBody } from './frontierVisuals.js';
import { drawZoneAmbience } from './mapAmbience.js';
import {spiritBossCast,threatAreas,threatHits} from './spiritCombat.js';
import {legacyBossCast} from './legacyBossSkills.js';
import {attachRaid,logRaidDamage,finishRaid,raidReport} from './worldRaid.js';
import {finishSectBattle,tickSectWar,drawSectFlag} from './sectWar.js';
import {drawBossSheet} from './bossAnimationSheets.js';
import {exactMonsterArtKey,monsterArtKey,tryGetCustomMonsterImage} from './archetypeSprites.js';
import { isSettlement,buildSettlementBackground,settlementObstacles,drawSettlementAmbient } from './settlementArt.js';
import { isTiledBiomeZone, drawTiledBiomeGround, pushTiledBiomeProps, drawTiledBiomeOverlay, tiledBiomeObstacles, drawTiledBiomeMinimap, preloadTiledBiome } from './tiledBiome.js';
import { ZONES, WEAPONS, REALMS, BALANCE, skillUnlocked, skillRequirement, WEATHER_CYCLE, rollGear } from './data.js';
import { drawCharacterSprite, getMonsterSprite, drawProp, shouldStowWeapon } from './sprites.js';
import { DASH_DURATION_SECONDS } from './playerActions.js';
import { ARCHETYPE_COLORS } from './archetypeSprites.js';
import { gameAssets } from './assets.js';
import { getUiIconUrl,getGearIconUrl } from './itemArt.js';
import { ensureAutoFarm, resolveAutoFarmZone, salvageFarmJunk, farmTargetAllowed, farmGearAllowed, FARM_RETREAT_HP } from './autoFarm.js';
import { computeStats, addWeaponHit, advanceQuestProgress, getActiveQuest, saveProfile, trackDaily, isAdminTestMode, switchActiveWeaponSlot, calcSalvageSilver } from './state.js';
import { sound } from './audio.js';
import {tickStudioMonster,tickStudioPlayer,drawStudioMonster,drawStudioCast,castLegacySkillTimeline,emitLegacySkillVfx,castReplacedStudioSkill,drawBossStudioOverride} from './studioCombatRuntime.js';
import {resolveLegacySkill,castHits} from './studioCombatModel.js';
import { DUNGEON, drawThreat, drawImpact, drawMonsterAnimated } from './expansion.js';
import { editedCastGeometry } from './studioVfxModel.js';
import { castEditedVfxTimeline,tickEditedVfxHits,emitEditedVfx } from './studioVfxRuntime.js';
import { castAdvanced, tickLegendHits } from './advancedSkills.js?v=20261230-clear-matte';
import {hasSteelSkillArtwork} from './steelSkillVfx.js?v=20261230-steel-art';
import {startFlowerFanCast,tickFlowerFanCast,drawFlowerFanCast,drawFanDamageText} from './flowerFanCast.js?v=20261230-fan-petals';
import {hasFlowerFanVisual} from './flowerFanVfx.js?v=20261230-fan-petals';
import { aimSpec,planAim,drawSkillAim } from './skillAim.js';
import { launchWeaponFlight,tickWeaponFlight,drawWeaponFlight } from './weaponFlight.js';
import { enqueueSkillVfx, skillVfxForCast, drawSkillVfx, drawStyledProjectile, emitSteelProjectileImpact, drawSkillProjectileTrace, drawSkillBehindActors } from './skillVfx.js?v=20261230-clear-matte';
import {
  BOW_BASIC_DRAW_SEC,
  BOW_BASIC_HOLD_SEC,
  BOW_BASIC_ARROW_SPEED,
  createFistSkillVfx,
  drawFistSkillVfx,
  createBowSkillVfx,
  drawBowSkillVfx,
  initBowVfxSprites,
  drawBowProjectileOverride,
  emitBowProjectileImpact,
  drawEnemySlowStatus,
  getBowBasicMuzzle,
  getBowFlightMuzzle,
  drawBowFlightShadow,
  isCustomBrushSkill,
  createBrushSkillVfx,
  drawBrushSkillVfx,
  initBrushVfxSprites,
  drawBrushProjectileOverride,
  emitBrushProjectileImpact
} from './weaponVfx.js';
import { shouldSpawnWideSkillVfx, createWideSkillVfx, drawWideSkillVfx } from './wideSkillVfx.js';
import { getActiveWeaponLevel, FORGE_MATERIALS, forgeBossRewards } from './weaponLevels.js';
import { tickAutoHeal } from './autoHeal.js';
import { ROLE_STATS } from './frontier.js';
import { frontierObstacles, buildFrontierBackground, frontierSprite } from './frontierArt.js';
import { frontierPortraitKey, getFrontierPortrait } from './frontierPortraits.js';
import { getFrontierMotionFrame } from './frontierMotion.js';
import { localMapDifficulty, mayStartLocalMonsterCast, noteLocalMonsterCast } from './localMapDifficulty.js';
import { applyFrontierTargetHit, drawFrontierSkill, drawFrontierTell, emitFrontierRelease } from './frontierSkillVfx.js';
import { getLinhLoCocFrame } from './linhLoCocSheets.js';
import { getPineMonsterFrame, getPineMonsterSize, getPineChibiFrame, preloadPineChibi } from './pineMonsterSheets.js';
import { getDawnSealFrame } from './dawnSealSheets.js';
import { JadeDragonEntity, jadeEnemy, jadePortraitRun, preloadJadeDragonArt } from './jadeDragon.js';
import { getGlassTideFrame, drawGlassDragon, drawTidalSplash } from './glassTideSheets.js';
import { getEmberBellFrame } from './emberBellSheets.js';
import { syncEnemyState, publishBossDrop } from './rtdbMobs.js';
import { getVoidInkFrame } from './voidInkSheets.js';
import { getOriginPrismFrame } from './originPrismSheets.js';
import { getGardenMapImage, drawGardenMap, handleGardenClick, loadGardenAssets, processGardenGrowth, GARDEN_OBSTACLES } from './garden.js';
import { Navigator } from './navigation.js';
import { CollisionField,PLAYER_RADIUS,WALK,FLY } from './collision.js';
import { tiledTerrainObstacles } from './terrainColliders.js';
import { getRepaintArt } from './mapRepaint.js';
import {hasLandscape,landscapeLayout,buildLandscapeBackground,bossArena,outsideBossArena,drawLandscapeArena,drawRealmArena} from './seamlessTerrain.js';
import {landscapeMaterialRevision} from './landscapeMaterials.js';
import {mapSignatureRevision,drawMapSignature,drawFloorSignatures,floorSignaturePoints} from './mapSignatureArt.js';
import {ensureEncounter,encounterDamage,advanceEncounter,encounterAddDefeated,clearEncounterAdds,encounterCast,encounterTaunt,resolveEncounterPartyHit,tickEncounterParty,encounterReport} from './bossEncounter.js';
import {DungeonAtmosphereDirector,blendDungeonWeather,blendDungeonDaylight,drawDungeonGround} from './dungeonAtmosphere.js';
import {createMapMotionScene,drawMapMotion,pushMotionProps,reducedMapMotion} from './mapMotion.js';
import {dayLightAt,drawDaylightTint,drawNightLights} from './mapDaylight.js';
import {resolveVisualWeather,drawWeatherField} from './mapWeather.js';
import {authoredSceneSpec,visibleAuthoredScene,drawAuthoredRepairs,pushAuthoredScene} from './authoredSceneMotion.js';
import { runtimeColliders, rollStudioLoot, terrainBase } from './studioWorldModel.js';
import { drawStudioBackground, drawStudioDecoration, drawStudioLayer, studioImage } from './studioWorldRender.js';
import { collectSceneImages, waitForSceneImages } from './sceneArtLoading.js';
import {tickGuildContest,blockGuildContestHit,recordGuildContestHit,defeatGuildContestEnemy,drawGuildContest} from './guildContest.js';
import {tickGuildDefense,countGuildInvader,marchGuildInvader,drawGuildDefense} from './guildDefense.js';
import {drawGuildHQLive} from './guildHeadquartersArt.js';
import {baoSkin} from './baoCac.js';
import { drawFlightTrail, makeFlightTrail, enqueueFlightTrail, drawFlightWake, sampleFlightWake, flyMetrics,
  makeMountedCastWave, drawMountedCastWave } from './flightSwords.js';
import { drawWingPulse, makeWingPulse, enqueueWingPulse } from './wingVfx.js';
import { layoutFieldLabels, drawFieldLabels } from './fieldLabels.js';
import { normalizeSkillLoadouts, normalizeDualSkillConfig, skillAtSlot, skillControlBlocked, SLOT_COUNT } from './skillLoadout.js';
import { GearPromptQueue, CombatPowerTracker, formatNumber } from './progressionFeedback.js';
import { STAT_SCALE, isScaledFlatStat } from './gearStats.js';
import { rollNextLoot } from './worldCatalog.js';
import { addSectContribution } from './sect.js';
import { ARENA_ENTRY, ARENA_MATCH_SECONDS, getVillageMapImage, drawVillageNpc, drawDemonNpc, drawArenaEntryProp, drawArenaBackground, ensureArenaState, generateArenaOpponents } from './arena.js';
import { getNpcBadge } from './npcSideQuests.js';
import {cityNpcIdentity,preloadCityNpcs} from './cityNpcArt.js';
import {isCityOrderHub,recordCityOrder} from './cityOrders.js';
import { triggerDualSwitchCombo, castDualSynergySkill, castMountActiveSkill, castWingActiveSkill } from './gameplayDepth.js?v=20261230-field-clean';
import {ELEMENTS,rulesFor,weaponElement,skillElement,monsterElement,rootDefenseMultiplier,rootType,advancedRules,elementMultiplier,armResonance,consumeResonance} from './elementSystem.js';
import {emitAffinityFx,drawAffinityFx} from './elementAffinityVfx.js';
import {basicFactor,balancedSkill,skillDamageFactor,pvpRules,duelAffinity,arenaRivalElement,hitDamage} from './weaponBalance.js';

function angleToDirMode(angle) {
  const deg = ((angle * 180) / Math.PI + 360) % 360;
  if (deg >= 45 && deg < 135) return 'down';
  if (deg >= 225 && deg < 315) return 'up';
  if (deg >= 135 && deg < 225) return 'left';
  return 'right';
}

export class GameWorld {
  constructor({ canvas, miniCanvas, profile, onHudSync, onLootLog, onOpenModal, onAlert, onPowerGain, onSceneLoading, pauseForSceneArt=false }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.miniCanvas = miniCanvas;
    this.mctx = miniCanvas.getContext('2d');
    this.profile = profile;
    this.onHudSync = onHudSync;
    this.onLootLog = onLootLog;
    this.onOpenModal = onOpenModal;
    this.onAlert = onAlert;
    this.onSceneLoading = onSceneLoading;
    this.pauseForSceneArt = pauseForSceneArt;
    this.onPowerGain = onPowerGain;
    normalizeSkillLoadouts(profile);
    this.skillCooldowns=Object.create(null);
    this.gearPrompts=new GearPromptQueue(profile);

    this.time = 0;
    this.camera = { x: 0, y: 0 };
    this.keys = new Set();
    this.joyVec = { x: 0, y: 0 };
    this.moveTarget = null;
    this.targetEnemyId = null;

    this.player = {
      x: 384,
      y: 525,
      vx: 0,
      vy: 0,
      hp: 1000,
      mp: 120,
      facing: 1,
      weaponSide: 1,
      dirMode: 'down',
      aimAngle: Math.PI / 2,
      isMoving: false,
      walkPhase: 0,
      stepTimer: 0,
      dashGhostTimer: 0,
      atkTimer: 0,
      atkAnim: 0,
      dashCd: 0,
      dashActive: 0,
      dashVx: 0,
      dashVy: 0,
      meditating: false,
      meditateTick: 0,
      stuckTime: 0,
      detourSign: 1,
      hitTimer: 0,
      defeatTimer: 0,
      defeatDuration: 1.65,
      invuln: 0
    };

    this.combo = 0;
    this.comboTimer = 0;
    this.autoHunt = false;
    this.autoFarmMode = false;
    this._farmKills = 0;
    this._lastAutoDualSwitch = 0;
    this.autoQuestMode = false;
    this.autoTravel = null;
    this._travelTransition = false;
    this.questTravelAt = 0;
    this.obstacles = [];
    this.zoneBgCanvas = null;
    this.zoneBgKey = null;
    this.zoneBgArt = null;
    this.enemies = [];
    this.herbs = [];
    this.drops = [];
    this.projectiles = [];
    this.effects = [];
    this.skillAim=null;this.weaponFlight=null;
    this.legendHits = [];
    this.studioVfxHits = [];
    this.texts = [];

    this.tribulation = null;
    this.trial = null;
    this.weatherIdx = 0;
    this.weatherTimer = 90;
    this.isNight = false;
    this.shake = 0;
    this._visualHitstop = 0;
    this.saveTimer = 0;
    initBowVfxSprites();
    initBrushVfxSprites();

    this.loadZone(this.profile.zoneId || 'village', true);
    const st = computeStats(this.profile);
    this.powerTracker=new CombatPowerTracker(st.cp);
    this.player.hp = st.maxHp;
    this.player.mp = st.maxMp;
    this.snapCamera();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.screenW=Math.max(1,rect.width);
    this.screenH=Math.max(1,rect.height);
    this.canvas.width=Math.max(1,Math.round(this.screenW*dpr));
    this.canvas.height=Math.max(1,Math.round(this.screenH*dpr));
    this.pixelRatio=dpr;
    this.updateView();
  }

  updateView() {
    const mode=this.displayMode||'near';
    const base=(mode==='near'?1:mode==='wide'?0.76:0.78)*(Number.isFinite(this._studioCameraZoom)?this._studioCameraZoom:1);
    // Keep the entire visible rectangle inside even a small instance map.
    this.zoom=Math.max(base,(this.screenW||400)/this.zone.w,(this.screenH||760)/this.zone.h);
    this.viewW=(this.screenW||400)/this.zoom;
    this.viewH=(this.screenH||760)/this.zoom;
    const ratio=(this.pixelRatio||1)*this.zoom;
    this.ctx.setTransform(ratio,0,0,ratio,0,0);
    this.ctx.imageSmoothingEnabled=false;
    this.snapCamera();
  }

  setDisplayMode(mode) {
    this.displayMode=mode;
    this.resize();
  }

  snapCamera() {
    if (!this.zone) return;
    const vw = this.viewW || 400;
    const vh = this.viewH || 760;
    this.camera.x = Math.max(0, Math.min(this.zone.w - vw, this.player.x - vw * 0.5));
    this.camera.y = Math.max(0, Math.min(this.zone.h - vh, this.player.y - vh * 0.46));
  }

  loadZone(zoneId, keepSpawn = false, customPos = null) {
    this._landingMark = null;
    this._landingProbe = null;
    this._landingGuide = null;
    this._landingGuideTap = null;
    this._guidedLandingArrival = null;
    this.landingReady = false;
    this._flightWake = [];
    this._flightWakeStart = true;
    this._flightWakeCastUntil = 0;
    this._playerPoseMotion = null;
    this._tombTheme=null;this._dungeonDirector?.reset();
    this._elementPending=null;this._elementGuardUntil=0;this._elementGuard=0;
    if(this.tribulation)this.cancelTribulation();
    this._studioPlayerCast=null;
    const preserveTravel = Boolean(this._travelTransition && this.autoTravel);
    this._travelTransition = false;
    if (!preserveTravel) this.autoTravel = null;
    const zone = ZONES[zoneId] || ZONES.village;
    if(zone.spirit)this._mapSubTab='spirit';
    else if(this.zone?.spirit)this._mapSubTab=zone.frontier?'frontier':'mortal';
    this.navigator = null;
    this.autoTarget = null;
    this.autoProgress = null;
    this.autoSkip = new Map();
    this.profile.zoneId = zone.instance ? 'village' : zone.id;
    if (!zone.instance) {
      const zRealm = worldGroup(zone)?.realm;
      const hubCity = zRealm && REALM_HUB_CITY[zRealm] && ZONES[REALM_HUB_CITY[zRealm]] ? REALM_HUB_CITY[zRealm] : 'village';
      this.profile.homeCityId = hubCity;
    }
    this.combo = 0;
    this.comboTimer = 0;
    // Preserve guaranteed crafting loot if a player travels before the pickup animation ends.
    const pendingForge=(this.drops||[]).filter(d=>d.kind==='item'&&FORGE_MATERIALS[d.itemId]);
    for(const d of pendingForge)this.collectDrop(d);
    if(pendingForge.length)saveProfile(this.profile);
    this.drops = [];
    this.zone = zone;
    this.guildNpcTalk=null;
    preloadCityNpcs(zone.id,zone.npcs);
    if(zone.id==='pine')preloadPineChibi();
    if (zone.garden) {
      this.autoHunt = false;
      loadGardenAssets();
      processGardenGrowth(this.profile);
    }
    if (!this.profile.unlockedMaps) this.profile.unlockedMaps = ['village', 'pine'];
    if (!zone.instance && !this.profile.unlockedMaps.includes(zone.id)) {
      this.profile.unlockedMaps.push(zone.id);
    }
    if (customPos) {
      this.player.x = customPos.x;
      this.player.y = customPos.y;
    } else if (keepSpawn) {
      this.player.x = zone.spawn.x;
      this.player.y = zone.spawn.y;
    }
    this._spiritArrival=zone.spirit?{x:this.player.x,y:this.player.y}:null;
    if(zone.spirit){this.keys.clear();this.joyVec={x:0,y:0};this.player.dashActive=0;this.player.dashVx=0;this.player.dashVy=0;}
    this.player.vx = 0;
    this.player.vy = 0;
    this.moveTarget = null;
    this.targetEnemyId = null;
    this.projectiles = [];
    this.effects = [];
    this.skillAim=null;this.weaponFlight=null;
    this.legendHits = [];
    this.studioVfxHits = [];

    this.herbs = zone.props
      .filter((p) => p.kind === 'herb')
      .map((p, idx) => ({
        id: `herb_${idx}`,
        x: p.x,
        y: p.y,
        herbId: p.herbId || 'herb1',
        respawn: 0
      }));

    this.enemies = [];
    let eid = 1;
    const difficulty=this.localMapDifficulty=localMapDifficulty(zone,isAdminTestMode()||this.profile._studioSandbox===true);
    this._nextLocalMonsterCast=0;
    let packIdx = 0;
    const isNearPortalOrSpawn = (px, py) => {
      if (Math.hypot(px - zone.spawn.x, py - zone.spawn.y) < 165) return true;
      return zone.portals.some((pt) => Math.hypot(px - pt.x, py - pt.y) < 155);
    };

    zone.spawns.forEach((sp) => {
      if (sp.boss) {
        const home = sp.studioHome || bossArena(zone) || { x: zone.w * 0.5, y: zone.h * 0.25 };
        this.enemies.push({
          id: eid++,
          kind: sp.kind,
          visualKind: sp.visualKind || null,
          archetype: sp.archetype || null,
          customAssetKey: sp.customAssetKey || null,
          bossAnimationOverride:sp.bossAnimationOverride||null,
          catalogId: sp.catalogId,
          studioMonster:sp.studioMonster||null,
          role: sp.role || null, catalogRole:sp.catalogRole||null,
          variant: sp.variant || null,
          lootTableId: sp.lootTableId || null,
          name: sp.name,
          lv: sp.lv,
          maxHp: sp.hp,
          hp: sp.hp,
          atk: sp.atk,
          def: sp.def || 0,
          critResist: sp.critResist || 0,
          dmgRed: sp.dmgRed || 0,
          xp: sp.xp,
          jade: sp.jade,
          boss: true,
          homeX: home.x,
          homeY: home.y,
          x: home.x,
          y: home.y,
          facing: 1,
          dead: false,
          respawn: 0,
          atkCd: 0,
          slowTimer: 0,
          hitFlash: 0
        });
        return;
      }

      let placed = 0;
      while (placed < sp.count) {
        const packSize = Math.min(sp.count - placed, packIdx % 2 === 0 ? 4 : 5);
        let cx, cy;
        if (sp.studioHome) {
          cx=sp.studioHome.x;cy=sp.studioHome.y;
        } else if (packIdx === 0) {
          // Place a starter pack within sightline of zone entry so mobs appear right away
          const toCenterAngle = Math.atan2(zone.h * 0.5 - zone.spawn.y, zone.w * 0.5 - zone.spawn.x);
          cx = Math.max(220, Math.min(zone.w - 220, zone.spawn.x + Math.cos(toCenterAngle) * 320));
          cy = Math.max(240, Math.min(zone.h - 240, zone.spawn.y + Math.sin(toCenterAngle) * 320));
        } else {
          const angle = packIdx * 2.39996;
          const rad = Math.min(zone.w, zone.h) * (0.12 + ((packIdx * 29) % 31) / 100);
          cx = Math.max(220, Math.min(zone.w - 220, zone.w * 0.5 + Math.cos(angle) * rad));
          cy = Math.max(240, Math.min(zone.h - 240, zone.h * 0.5 + Math.sin(angle) * rad));
        }
        if (!sp.studioHome && isNearPortalOrSpawn(cx, cy)) {
          cx = Math.max(220, Math.min(zone.w - 220, cx + (cx < zone.w * 0.5 ? 200 : -200)));
        }

        for (let k = 0; k < packSize; k++) {
          const a = k * 1.256 + packIdx * 0.75;
          const r = sp.studioHome ? sp.studioHome.radius * Math.sqrt((placed+1)/sp.count) : k === 0 ? 20 : 48 + (k % 3) * 18;
          let hx = Math.max(sp.studioHome?42:150, Math.min(zone.w - (sp.studioHome?42:150), cx + Math.cos(a) * r));
          let hy = Math.max(sp.studioHome?50:170, Math.min(zone.h - (sp.studioHome?50:170), cy + Math.sin(a) * r));
          if(!sp.studioHome)({x:hx,y:hy}=outsideBossArena({x:hx,y:hy},zone));
          const hp=difficulty?Math.max(1,Math.round(sp.hp*difficulty.hp)):sp.hp;
          const atk=difficulty?Math.max(1,Math.round(sp.atk*(sp.studioBalanced?difficulty.atk:difficulty.baseAtk))):sp.atk;
          this.enemies.push({
            id: eid++,
            kind: sp.kind,
            visualKind: sp.visualKind || null,
            archetype: sp.archetype || null,
            customAssetKey: sp.customAssetKey || null,
            bossAnimationOverride:sp.bossAnimationOverride||null,
            catalogId: sp.catalogId,
          studioMonster:sp.studioMonster||null,
          role: sp.role || null, catalogRole:sp.catalogRole||null,
          variant: sp.variant || null,
          lootTableId: sp.lootTableId || null,
            name: sp.name,
            lv: sp.lv,
            maxHp: hp,
            hp,
            atk,
            ...(sp.studioMonster||sp.studioBalanced?{def:sp.def||0}:{}),
            xp: sp.xp,
            jade: sp.jade,
            boss: false,
            homeX: hx,
            homeY: hy,
            x: hx,
            y: hy,
            facing: k % 2 === 0 ? 1 : -1,
            dead: false,
            respawn: 0,
            atkCd: 0,
            slowTimer: 0,
            hitFlash: 0
          });
          placed++;
        }
        packIdx++;
      }
    });

    if(this.screenW) this.updateView(); else this.snapCamera();
    this.trial = null;
    this.zoneBgCanvas = null;
    this.zoneBgKey = null;
    this.buildObstacles(zone);
    this.syncMovementCollision();
    // An old arrival may snap near a gate. Require leaving that small trigger
    // before it can activate again, preventing a landing/portal bounce loop.
    this._arrivalPortalLock=zone.portals.find(p=>Math.hypot(this.player.x-p.x,this.player.y-p.y)<38)||null;
    this.snapCamera();
    const groundField=this.terrainField(WALK);
    for (const mob of this.enemies) {
      this.resolveObstacleCollision(mob, mob.boss ? 22 : 14);
      const radius=mob.boss?22:14;
      if(!groundField.free(mob,radius)){const safe=groundField.nearest(mob,radius);if(safe){mob.x=safe.x;mob.y=safe.y;}}
      mob.homeX = mob.x;
      mob.homeY = mob.y;
    }
    if(zone.id==='glassTideBasin' && !zone.instance){
      const base=this.enemies.find(e=>!e.boss&&!e.studioMonster);
      const a=Math.atan2(zone.h/2-zone.spawn.y,zone.w/2-zone.spawn.x);
      const home=groundField.nearest({x:zone.spawn.x+360*Math.cos(a),y:zone.spawn.y+360*Math.sin(a)},22);
      const boss=this.enemies.find(e=>e.kind==='mirrorSeaLeviathan'&&e.boss);
      if(jadePortraitRun&&isAdminTestMode()&&boss){
        boss.name='Bích Vân Ngọc Long';
        boss.rig=new JadeDragonEntity(boss.x,boss.y,{portrait:true});
      }else if(base&&home)this.enemies.push(jadeEnemy(eid++,base,home));
    }
    studioQuestProgress(this,'visit',zone.id);
    if(!zone.instance&&!this.trial&&!this.arenaMatch)for(const title of recordCityOrder(this.profile,'visit',zone.id))this.onLootLog('Hoàn thành mục tiêu: '+title);
    if (!zone.instance) recordQuestHubEvent(this.profile, 'visit', zone.id);
    this.onLootLog(`Tiến vào ${zone.name}${zone.spirit?' · Điểm vào an toàn':''}`);
    this._musicCombatAt=-Infinity;this._musicBossAt=-Infinity;this._musicBoss=null;this._musicResultUntil=0;this._musicNext=0;
    sound.setZone(zone);
    if(this.onSceneLoading)this.prepareSceneArt(zone);
    this.onHudSync();
    if (preserveTravel && this.autoTravel && !this.questFlight) {
      this.advanceAutoTravelLeg();
    }
  }

  prepareSceneArt(zone){
    const terrain=terrainBase(zone);
    const images=collectSceneImages(()=>{
      if(zone.studio?.background)studioImage(zone.studio.background);
      else if(!zone.studio?.blank){
        if(hasLandscape(zone))landscapeMaterialRevision();
        else if(isTiledBiomeZone(terrain))preloadTiledBiome(terrain.tiledBiome);
        else getRepaintArt(terrain.id);
        mapSignatureRevision(zone);
      }
      for(const d of zone.studio?.decorations||[])studioImage(d.asset);
      preloadCityNpcs(zone.id,zone.npcs);
      if(zone.id==='pine')preloadPineChibi();
      for(const enemy of this.enemies){
        if(enemy.rig){preloadJadeDragonArt(enemy.rig.portrait);continue;}
        const animation=enemy.studioMonster?.animation;
        if(animation?.asset){studioImage(animation.asset);continue;}
        const art=enemy.studioMonster?{...enemy,kind:enemy.studioMonster.spriteKind}:enemy;
        if(getPineChibiFrame(art,0,zone.id))continue;
        const sheet=getPineMonsterFrame(art,0,zone.id)||getLinhLoCocFrame(art,0)||getDawnSealFrame(art,0)||
          getGlassTideFrame(art,0)||getEmberBellFrame(art,0)||getVoidInkFrame(art,0)||getOriginPrismFrame(art,0);
        if(!sheet)tryGetCustomMonsterImage(monsterArtKey(art));
      }
    });
    const load={pending:images.size>0,failed:0};
    this.sceneArt=load;
    if(!load.pending)return;
    this.onSceneLoading(zone);
    waitForSceneImages(images).then(failed=>{
      if(this.sceneArt!==load)return;
      load.failed=failed;
      load.pending=false;
      if(failed)this.onLootLog('Một số hình ảnh chưa tải được. Có thể tiếp tục chơi.');
    });
  }

  buildZoneBackground(zone,worldZones=ZONES) {
    const runtimeId=zone.id;
    if(hasLandscape(zone)){
      if(this.zoneBgKey===runtimeId&&this.zoneBgCanvas&&this.zoneBgArt==='landscape'&&this.zoneBgCanvas.landscapeMaterialRevision===landscapeMaterialRevision()&&this.zoneBgCanvas.mapSignatureRevision===mapSignatureRevision(zone))return this.zoneBgCanvas;
      this.zoneBgCanvas=buildLandscapeBackground(zone,landscapeLayout(zone,worldZones));
      this.zoneBgKey=runtimeId;this.zoneBgArt='landscape';return this.zoneBgCanvas;
    }
    zone=terrainBase(zone);
    if(isSettlement(zone)){
      if(this.zoneBgKey===runtimeId&&this.zoneBgCanvas)return this.zoneBgCanvas;
      this.zoneBgCanvas=buildSettlementBackground(zone,gameAssets.ready&&gameAssets.maps[zone.id]);
      this.zoneBgKey=runtimeId;return this.zoneBgCanvas;
    }
    if (zone.id === 'swordTomb') {
      const art=this._tombTheme==='dungeon'?tombMapArt():null;
      this.zoneBgCanvas = art||buildSwordTombBackground(zone);
      this.zoneBgKey = runtimeId;
      this.zoneBgArt = this.zoneBgCanvas;
      return this.zoneBgCanvas;
    }
    if (zone.frontier) {
      const art=gameAssets.frontierMaps[zone.id]||null;
      if(this.zoneBgKey===runtimeId&&this.zoneBgCanvas&&this.zoneBgArt===art)return this.zoneBgCanvas;
      this.zoneBgCanvas=buildFrontierBackground(zone,frontierObstacles(zone,Boolean(art)),art);
      this.zoneBgArt=art;this.zoneBgKey=runtimeId;return this.zoneBgCanvas;
    }
    if (isTiledBiomeZone(zone)) {
      preloadTiledBiome(zone.tiledBiome);
      this.zoneBgCanvas = null;
      this.zoneBgKey = runtimeId;
      return null;
    }
    const mapKey = zone.baseMap || zone.id;
    const repainted=getRepaintArt(zone.id);
    const mapImg = repainted || (gameAssets.ready && gameAssets.maps[mapKey]);
    if (!mapImg) return null;

    if (zone.fullMapArt) {
      const bgScale = Math.min(1, 2048 / Math.max(zone.w, zone.h));
      const bg = document.createElement('canvas');
      bg.width = Math.max(1, Math.round(zone.w * bgScale));
      bg.height = Math.max(1, Math.round(zone.h * bgScale));
      const g = bg.getContext('2d');
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      if (zone.filter&&!repainted) g.filter = zone.filter;
      g.drawImage(mapImg, 0, 0, bg.width, bg.height);
      this.zoneBgCanvas = bg;
      this.zoneBgKey = runtimeId;
      this.zoneBgArt = mapImg;
      return bg;
    }

    const bgScale = Math.min(1, 2048 / Math.max(zone.w, zone.h));
    const bg = document.createElement('canvas');
    bg.width = Math.max(1, Math.round(zone.w * bgScale));
    bg.height = Math.max(1, Math.round(zone.h * bgScale));
    const g = bg.getContext('2d');
    if (zone.filter&&!repainted) g.filter = zone.filter;

    const overlapWorld = zone.w > 2940 ? Math.round(80 * (zone.w / 2940)) : 80;
    const overlapY = overlapWorld * bgScale;
    const grid = zone.w >= 2600 ? 4 : 3;
    const tileW = Math.ceil(bg.width / grid);
    const tileH = Math.ceil((bg.height + overlapY * (grid - 1)) / grid);

    const tmp = document.createElement('canvas');
    tmp.width = tileW;
    tmp.height = tileH;
    const tg = tmp.getContext('2d');

    for (let r = 0; r < grid; r++) {
      const ty = r * (tileH - overlapY);
      for (let c = 0; c < grid; c++) {
        const tx = c * tileW;
        const fx = c % 2 === 1 ? 1 : -1;

        tg.clearRect(0, 0, tileW, tileH);
        tg.save();
        tg.globalCompositeOperation = 'source-over';
        tg.translate(fx < 0 ? tileW : 0, 0);
        tg.scale(fx, 1); // ONLY horizontal mirror; NEVER flip vertically so trees stay upright!
        tg.drawImage(mapImg, 0, 0, tileW, tileH);
        tg.restore();

        // Soft top-edge feather for rows 1 & 2 so vertical transitions blend smoothly
        if (r > 0) {
          tg.save();
          tg.globalCompositeOperation = 'destination-in';
          const mask = tg.createLinearGradient(0, 0, 0, tileH);
          mask.addColorStop(0, 'rgba(0,0,0,0)');
          mask.addColorStop(overlapY / tileH, 'rgba(0,0,0,1)');
          mask.addColorStop(1, 'rgba(0,0,0,1)');
          tg.fillStyle = mask;
          tg.fillRect(0, 0, tileW, tileH);
          tg.restore();
        }

        g.drawImage(tmp, tx, ty);
      }
    }

    this.zoneBgCanvas = bg;
    this.zoneBgKey = runtimeId;
    this.zoneBgArt = mapImg;
    return bg;
  }

  buildObstacles(zone,worldZones=ZONES) {
    const runtimeZone=zone;
    zone=terrainBase(zone);
    if(runtimeZone.studio?.collisionMode==='replace') this.obstacles=[];
    else if(hasLandscape(runtimeZone))this.obstacles=landscapeLayout(runtimeZone,worldZones).obstacles;
    else if(zone.id==='swordTomb'&&this._tombTheme==='dungeon')this.obstacles=tombObstacles(zone);
    else if(zone.garden) this.obstacles=[...GARDEN_OBSTACLES];
    else if(zone.id === 'village') {
      this._settlementIllustrated = true;
      this.obstacles = [
        // NW Blacksmith Forge Pavilion roof (open yard below for Lão Thạch)
        { kind: 'building', x1: 315, y1: 270, x2: 675, y2: 435 },
        // NE Alchemy Pavilion roof (open yard below for Tô Đường)
        { kind: 'building', x1: 1065, y1: 275, x2: 1365, y2: 430 },
        // West Turquoise Stream (leaving wooden bridge open at y=795..1005)
        { kind: 'water', flyPassable: true, x1: 40, y1: 40, x2: 205, y2: 790 },
        { kind: 'water', flyPassable: true, x1: 40, y1: 1010, x2: 195, y2: 1760 },
        // East Turquoise Stream (leaving stone bridge open at y=795..1005)
        { kind: 'water', flyPassable: true, x1: 1620, y1: 580, x2: 1760, y2: 790 },
        { kind: 'water', flyPassable: true, x1: 1610, y1: 1010, x2: 1760, y2: 1760 },
        // 4 Peach Blossom corner trees around the central Bagua plaza
        { kind: 'tree', flyPassable: true, x: 690, y: 745, r: 34 },
        { kind: 'tree', flyPassable: true, x: 1110, y: 745, r: 34 },
        { kind: 'tree', flyPassable: true, x: 690, y: 1055, r: 34 },
        { kind: 'tree', flyPassable: true, x: 1110, y: 1055, r: 34 }
      ];
    } else if(zone.id === 'tea' && zone.fullMapArt) {
      // Matched to assets/map-tea.jpg (1728×2304 = exact 2× of 864×1152)
      this.obstacles = [
        // NW bamboo tea-picking pavilion & drying racks
        { kind: 'building', x1: 75, y1: 145, x2: 560, y2: 540 },
        // SW mountain waterfall & stream (keep bridge approach open)
        { kind: 'water', flyPassable: true, x1: 0, y1: 1680, x2: 260, y2: 2020 },
        { kind: 'water', flyPassable: true, x1: 360, y1: 2090, x2: 540, y2: 2304 },
        // SE pine corner
        { kind: 'tree', flyPassable: true, x: 1460, y: 2010, r: 90 },
        { kind: 'tree', flyPassable: true, x: 1620, y: 1860, r: 72 }
      ];
    } else if(isTiledBiomeZone(zone)) {
      preloadTiledBiome(zone.tiledBiome);
      this.obstacles = tiledBiomeObstacles(zone);
    } else if(isSettlement(zone)) {
      this._settlementIllustrated=Boolean(gameAssets.ready&&gameAssets.maps[zone.id]);
      this.obstacles=settlementObstacles(zone,this._settlementIllustrated);
    } else if(zone.frontier) this.obstacles=frontierObstacles(zone);
    else this.obstacles=tiledTerrainObstacles(zone);
    if(runtimeZone.studio)this.obstacles.push(...runtimeColliders(runtimeZone));
    this._movementFields=null;
    this.navigator=null;
  }

  movementMode(){return this.isFlyingOnSword()?FLY:WALK;}

  terrainField(mode=this.movementMode()) {
    if(!this._movementFields||this._movementFields.source!==this.obstacles||this._movementFields.zone!==this.zone){
      this._movementFields={source:this.obstacles,zone:this.zone,fields:new Map()};
    }
    const fields=this._movementFields.fields;
    if(!fields.has(mode))fields.set(mode,new CollisionField(this.zone,this.obstacles,mode));
    return fields.get(mode);
  }

  syncMovementCollision(){
    const field=this.terrainField();
    if(this._activeTerrainField!==field){this.navigator=null;this._activeTerrainField=field;}
    if(!field.free(this.player)){
      const safe=field.nearest(this.player,PLAYER_RADIUS);
      if(safe){this.player.x=safe.x;this.player.y=safe.y;this.player.vx=0;this.player.vy=0;}
    }
    return field;
  }

  isFlyingOnSword() {
    return !!(this.profile.mounts && this.profile.mounts.equipped && this.profile.mounts.mounted);
  }

  mountLandingPoint(preview=false) {
    const field=this.terrainField(WALK);
    const {x,y}=this.player;
    const origin={x,y};
    if(field.free(origin,PLAYER_RADIUS)){
      this._landingProbe=null;
      return origin;
    }
    // Dò mép nước/vật cản thưa hơn khi bay, nhưng chốt lại theo vị trí thật lúc thu kiếm.
    const probe=this._landingProbe;
    if(probe?.field===field &&
      ((probe.x===x&&probe.y===y)||(preview&&this.time-probe.time<.08)))return probe.point;
    const point=field.nearest(origin,PLAYER_RADIUS);
    this._landingProbe={field,x,y,time:this.time,point};
    return point;
  }

  mountLandingGuide(areas) {
    const walk=this.terrainField(WALK),fly=this.terrainField(FLY);
    const cached=this._landingGuide;
    if(cached?.walk===walk&&cached.fly===fly&&this.time-cached.time<.08){
      const point=cached.point;
      if(!point||(!landingInThreat(point,areas)&&fly.clear(this.player,point)))return point;
    }
    const point=nearestLandingOutsideThreats(this.player,areas,walk,fly);
    this._landingGuide={walk,fly,point,time:this.time};
    return point;
  }

  landingGuideAreas(point) {
    const r=LANDING_GUIDE_RADIUS;
    const left=Math.min(this.player.x-r,point.x),top=Math.min(this.player.y-r,point.y);
    const right=Math.max(this.player.x+r,point.x),bottom=Math.max(this.player.y+r,point.y);
    return visibleThreatAreas(this.enemies,{x:left,y:top,w:right-left,h:bottom-top});
  }

  resolveGuidedLanding(target) {
    const areas=this.landingGuideAreas(target);
    const walk=this.terrainField(WALK),fly=this.terrainField(FLY);
    if(!landingInThreat(target,areas)&&walk.free(target)&&fly.clear(this.player,target))return target;
    // Nếu điểm cũ vừa bị nhắm và hiện đã ở chỗ đáp được, giữ vị trí hiện tại.
    if(!landingInThreat(this.player,areas)&&walk.free(this.player))return {x:this.player.x,y:this.player.y};
    return nearestLandingOutsideThreats(this.player,areas,walk,fly);
  }

  tapLandingGuide(sx,sy) {
    const cue=this._landingGuideTap;
    if(!cue||cue.zone!==this.zone||!this.isFlyingOnSword()||this.player.defeatTimer>0||
      Math.hypot(sx-cue.x,sy-cue.y)>22)return false;
    if(this.player.dashActive>0||this.questFlight)return true;
    const point=this.resolveGuidedLanding(cue.point);
    if(!point){this.onLootLog('Chưa có điểm hạ cánh ngoài vùng báo đòn ở gần.');return true;}
    this.stopAutoTravel();
    if(this.autoHunt||this.autoQuestMode)this.toggleAutoHunt(false);
    this.player.meditating=false;
    this.targetEnemyId=null;
    this.moveTarget={...point,landingGuide:true};
    this._landingGuideTap=null;
    return true;
  }

  resolveObstacleCollision(ent, entRadius = 15) {
    for (const o of this.obstacles) {
      if (o.x1 !== undefined && o.x2 !== undefined) {
        // Axis-aligned rectangle collider (houses, pavilions, water ponds, walls)
        const cx = Math.max(o.x1, Math.min(o.x2, ent.x));
        const cy = Math.max(o.y1, Math.min(o.y2, ent.y));
        const dx = ent.x - cx;
        const dy = ent.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < entRadius) {
          if (dist < 0.01) {
            // Inside rect: push out along nearest edge
            const dl = Math.abs(ent.x - o.x1);
            const dr = Math.abs(o.x2 - ent.x);
            const dt = Math.abs(ent.y - o.y1);
            const db = Math.abs(o.y2 - ent.y);
            const m = Math.min(dl, dr, dt, db);
            if (m === dl) ent.x = o.x1 - entRadius;
            else if (m === dr) ent.x = o.x2 + entRadius;
            else if (m === dt) ent.y = o.y1 - entRadius;
            else ent.y = o.y2 + entRadius;
          } else {
            const push = entRadius - dist;
            ent.x += (dx / dist) * push;
            ent.y += (dy / dist) * push;
          }
        }
        continue;
      }
      // Circle collider (trees, rocks, wells, cliffs)
      const dx = ent.x - o.x;
      const dy = ent.y - o.y;
      const minD = o.r + entRadius;
      const dist = Math.hypot(dx, dy);
      if (dist < minD) {
        if (dist < 0.01) {
          ent.y += minD;
        } else {
          const push = minD - dist;
          ent.x += (dx / dist) * push;
          ent.y += (dy / dist) * push;
        }
      }
    }
  }

  startDungeon(mode="normal") {
    if(this.trial||this.arenaMatch||this.player.defeatTimer>0||this.player.hp<=0){this.onAlert("Không thể vào phó bản khi đang chiến đấu thử thách hoặc bị đánh bại.");return false;}
    if(this.tribulation){this.onAlert('Hãy hoàn thành Thiên Kiếp trước.');return false;}
    const difficulty=DUNGEON_MODES[mode]; if(!difficulty||this.profile.realmIdx<difficulty.realm){this.onAlert("Chưa đủ cảnh giới vào phó bản.");return false;}
    this.autoHunt = false;
    this.tribulation = null;
    this.autoFarmMode=false;preloadTomb();
    this.loadZone('swordTomb', true);
    this._tombTheme='dungeon';this.zoneBgCanvas=null;this.zoneBgKey=null;
    this.obstacles=tombObstacles(this.zone);this.syncMovementCollision();
    const st = computeStats(this.profile);
    this.player.hp = st.maxHp;
    this.player.mp = st.maxMp;
    this.clearSkillCooldowns();
    this.player.dashCd = 0;
    this.player.defeatTimer = 0;
    this.trial = { mode:'dungeon', difficulty:mode, wave:0, timer:difficulty.timer, duration:difficulty.timer, waveDelay:0 };
    this.spawnDungeonWave();
    this.snapCamera();
    this.onHudSync();
    return true;
  }


  spawnDungeonWave() {
    const t = this.trial;
    const def = DUNGEON.waves[t.wave], difficulty=DUNGEON_MODES[t.difficulty]||DUNGEON_MODES.normal;
    const st = computeStats(this.profile);
    this.targetEnemyId = null;
    this.projectiles = [];
    this.skillAim=null;this.weaponFlight=null;
    this.enemies = def.kinds.map((kind,i) => {
      const x = 600 + (def.kinds.length === 1 ? 0 : (i - (def.kinds.length-1)/2)*83);
      const y = 680 + (i % 2)*22;
      const hp = Math.round(Math.max(180, st.atk*def.hp*difficulty.hp));
      const tombArt=TOMB_ARTS[t.wave][i];
      return { id: 1200+t.wave*10+i, kind, tombArt, name:TOMB_MONSTERS[tombArt].name, lv:Math.max(3,this.profile.realmIdx*3+4),
        maxHp:hp, hp, atk:Math.max(16,Math.round(st.maxHp*def.atk*difficulty.atk)), xp:Math.round(100+this.profile.realmIdx*45),
        jade:0, boss:!!def.boss, x,y,homeX:x,homeY:y,facing:1,dead:false,respawn:9999,atkCd:0,
        slowTimer:0,hitFlash:0,variant:'hue-rotate(35deg) saturate(1.2)' };
    });
    t.waveDelay = 0;
    this.spawnRing(600,660,'#a6e9d0',110);
    this.onAlert('Cổ Mộ Tàng Kiếm · Đợt '+(t.wave+1)+'/3: '+TOMB_WAVE_NAMES[t.wave]);
  }

  persistPetCombat(){saveProfile(this.profile);}

  playerDamage(raw, st, label = '', enemy = null) {
    if(this._guardTalisman>0&&!this.arenaMatch)raw*=.75;
    if (this.player.invuln > 0 || this.player.defeatTimer > 0) return false;
    if (st.dodge > 0 && Math.random() * 100 < st.dodge) {
      this.spawnText(this.player.x, this.player.y - 34, 'Né!', '#8cf7ea');
      return false;
    }
    const elementRules=rulesFor(this.profile);
    const pvp=pvpRules(this.profile,this.arenaMatch,this.arenaMatch?.rival?.weapon);
    const affinity=enemy&&!this.arenaMatch?rootDefenseMultiplier(monsterElement(enemy,elementRules),this.profile,elementRules,{boss:!!enemy.boss}):pvp?duelAffinity(arenaRivalElement(this.arenaMatch.rival,elementRules),this.profile,elementRules,pvp):1;
    if(affinity!==1&&enemy)emitAffinityFx(this,this.player,affinity>1?'advantage':'weak',monsterElement(enemy,elementRules),this.profile.lingGen);
    const guard=!this.arenaMatch&&elementRules.enabled&&this.time<(this._elementGuardUntil||0)?1-(this._elementGuard||0):1;
    const taken = Math.min(pvp?Math.max(1,Math.round(st.maxHp*pvp.maxHit)):Infinity,Math.max(4 * STAT_SCALE, Math.round((raw - st.def * .42) * st.dmgTakenMult*affinity*guard*(pvp?.damage||1))));
    this.noteMusicCombat(enemy);
    this.player.hp = Math.max(0, this.player.hp-taken);
    if (!enemy?.rig && (enemy?.studioMonster?.spriteKind ?? enemy?.kind) === 'mirrorSeaLeviathan') {
      this.effects.push({type:'tidalSplash',x:this.player.x,y:this.player.y,life:1.15,maxLife:1.15});
    }
    this.player.hitTimer = .20;
    this.combo = 0;
    this.comboTimer = 0;
    this.spawnText(this.player.x,this.player.y-28,label+'-'+formatNumber(taken),'#ff7772',raw>st.maxHp*.15);
    this.shake = Math.max(this.shake, 4);
    if (this.player.hp <= 0) {
      this.player.defeatTimer=this.player.defeatDuration;
      this.player.invuln=this.player.defeatDuration+.5;
    }
    return true;
  }

  startTowerChallenge() {
    if(this.tribulation){this.onAlert('Hãy hoàn thành Thiên Kiếp trước.');return false;}
    this.autoHunt = false;
    this.tribulation = null;
    this.loadZone('dragon', false, { x: 1050, y: 1320 });
    const floor = this.profile.towerFloor || 1;
    const isBoss = floor % 3 === 0;
    const st = computeStats(this.profile);
    this.player.hp = st.maxHp;
    this.player.mp = st.maxMp;
    this.herbs = [];
    this.enemies = [];

    const count = isBoss ? 1 : Math.min(5, 2 + Math.floor(floor / 2));
    const kinds = ['wolf', 'ape', 'spider', 'bear', 'skeleton'];
    for (let i = 0; i < count; i++) {
      const k = isBoss ? 'tortoiseBoss' : kinds[(floor + i) % kinds.length];
      const baseHp = Math.round((260 + floor * 180) * (isBoss ? BALANCE.BOSS_HP_MULT * 0.45 : BALANCE.MONSTER_HP_MULT * 0.65));
      const baseAtk = Math.round((24 + floor * 12) * (isBoss ? BALANCE.BOSS_ATK_MULT * 0.6 : BALANCE.MONSTER_ATK_MULT * 0.65));
      const baseDef = Math.round(floor * 4 * BALANCE.MONSTER_DEF_MULT * (isBoss ? 1.8 : 1));
      const ex = isBoss ? 1050 : 900 + ((i * 95) % 280);
      const ey = isBoss ? 1120 : 1080 + Math.floor(i / 3) * 90;
      this.enemies.push({
        id: 900 + i,
        kind: k,
        name: isBoss ? `Tháp Chủ Tầng ${floor}` : `Yêu Ma Tầng ${floor}`,
        lv: floor + 2,
        maxHp: baseHp,
        hp: baseHp,
        atk: baseAtk,
        def: baseDef,
        critResist: isBoss ? BALANCE.BOSS_CRIT_RESIST : 0,
        dmgRed: isBoss ? BALANCE.BOSS_DMG_RED : 0,
        xp: 160 + floor * 70,
        jade: 8 + floor * 3,
        boss: isBoss,
        homeX: ex,
        homeY: ey,
        x: ex,
        y: ey,
        facing: 1,
        dead: false,
        respawn: 9999,
        atkCd: 0,
        slowTimer: 0,
        hitFlash: 0
      });
    }
    this.trial = { mode: 'tower', floor, timer: 75, tidalTimer: 99 };
    this.onAlert(`Trấn Ma Tháp · Tầng ${floor}: Tiêu diệt toàn bộ yêu ma trong 75 giây!`);
    this.onHudSync();
  }


  startThunderBoss(preview=false) {
    const p=this.profile,s=eventStatus(p,'boss');
    if(p.cloudOwnerUid||this.trial||this.arenaMatch||this.tribulation||this.player.defeatTimer>0)return false;
    if(preview?!(isAdminTestMode()||p._studioSandbox):!s?.available||!s.open||!s.joined||s.ready||s.claimed)return false;
    this.autoHunt=false;this.autoFarmMode=false;this.stopAutoTravel?.();preloadThunderBoss();this.loadZone('swordTomb',true);
    this.obstacles=[];this.syncMovementCollision();
    const st=computeStats(p);
    this.player.hp=st.maxHp;this.player.mp=st.maxMp;this.player.defeatTimer=0;this.clearSkillCooldowns();
    this.enemies=[createThunderBoss(st,p.realmIdx)];this.herbs=[];
    this.trial={mode:'thunder',timer:150,preview,clearDelay:0};
    this.spawnRing(600,560,'#b28cff',115);
    this.snapCamera();this.onHudSync();
    this.onAlert('Thiên Lôi Yêu Vương xuất thế! Né vùng lôi kiếp trước khi giáng xuống.'+(preview?' · Thử boss, không nhận thưởng.':''));
    return true;
  }

  startWorldBossChallenge(quietSandbox=false) {
    if(this.tribulation){this.onAlert('Hãy hoàn thành Thiên Kiếp trước.');return false;}
    this.autoHunt = false;
    this.tribulation = null;
    this.loadZone('dragon', false, { x: 1050, y: 1320 });
    const st = computeStats(this.profile);
    this.player.hp = st.maxHp;
    this.player.mp = st.maxMp;
    this.herbs = [];
    const bossHp = Math.max(4500, Math.round(st.atk * 34));
    this.enemies = [
      {
        id: 9999,
        kind: 'tortoiseBoss',
        name: 'Phụ Giang Huyền Ngoan',
        lv: Math.max(10, this.profile.realmIdx * 3 + 5),
        maxHp: bossHp,
        hp: bossHp,
        atk: Math.max(95, Math.round(st.maxHp * 0.09)),
        xp: 2800,
        jade: 100,
        boss: true,
        homeX: 1050,
        homeY: 1120,
        x: 1050,
        y: 1120,
        facing: 1,
        dead: false,
        respawn: 9999,
        atkCd: 0,
        slowTimer: 0,
        hitFlash: 0
      }
    ];
    this.trial = { mode: 'worldboss', timer: 120, tidalTimer: 6.5, ring: null };
    if(!quietSandbox||this.profile?._studioSandbox!==true)this.onAlert('YÊU VƯƠNG THẾ GIỚI: Phụ Giang Huyền Ngoan xuất thế! Né sóng thủy triều bằng Đạp Vân!');
    this.onHudSync();
  }


  // Áp dụng sát thương / cái chết / hồi sinh quái dùng chung từ người chơi khác
  applyRemoteEnemyUpdate(data) {
    if (this.trial || !data || data.id == null) return;
    const e = this.enemies.find((m) => String(m.id) === String(data.id));
    if (!e) return;
    if (data.dead) {
      if (!e.dead) {
        e.hp = 0;
        e.dead = true;
        e.deathAnim = 0.65;
        e.cast = null;
        e.respawn = this.trial ? 9999 : e.boss ? 14 : 3.2;
      if(e.studioMonster){const d=e.studioMonster.animation?.clips.death;e.deathAnim=d?d.frames.length/d.fps:.7;e.respawn=Math.max(e.studioMonster.respawn,e.deathAnim);}
        this.spawnBurstShards(e.x, e.y - 10, '#8bf7eb', 6, 0, Math.PI * 2);
      }
      return;
    }
    if (e.dead && !data.dead) {
      e.dead = false;
      e.hp = Math.min(e.maxHp, data.hp || e.maxHp);
      e.x = e.homeX;
      e.y = e.homeY;
      e.phase = 1;
      e.cast = null;
      return;
    }
    if (Number.isFinite(data.hp) && data.hp < e.hp) {
      e.hp = Math.max(0, Math.round(data.hp));
      e.hitFlash = 0.14;
    }
    if (Number.isFinite(data.x) && Number.isFinite(data.y) && !this.trial && !this.arenaMatch) {
      const myDist = Math.hypot(this.player.x - e.x, this.player.y - e.y);
      const syncDist = Math.hypot(data.x - e.x, data.y - e.y);
      // Nếu quái đang không áp sát bản thân mình -> đồng bộ mượt vị trí & hướng quái theo người chơi đang đánh
      if (myDist > 120 && syncDist > 6) {
        const pull = syncDist > 180 ? 1 : 0.45;
        e.x += (data.x - e.x) * pull;
        e.y += (data.y - e.y) * pull;
        e.moving = true;
        e.walkAnim = (e.walkAnim || 0) + 0.25;
      }
      if (data.f === 1 || data.f === -1) e.facing = data.f;
      if (data.tx != null && data.ty != null) {
        e._remoteAggro = { uid: data.by, x: Number(data.tx), y: Number(data.ty), until: Date.now() + 2000 };
      }
      if (data.atk) {
        e.attackAnim = 0.28;
        const tx = Number.isFinite(data.tx) ? Number(data.tx) : e.x + (e.facing || 1) * 38;
        const ty = Number.isFinite(data.ty) ? Number(data.ty) : e.y;
        const color = e.boss ? '#ff9d55' : '#ffcc8d';
        if (e.role === 'ranged') {
          this.effects.push({ type: 'monsterRay', x: e.x, y: e.y - 10, tx, ty, color: '#ffbb7d', life: 0.34, maxLife: 0.34 });
        } else {
          this.effects.push({ type: 'impact', x: tx, y: ty, color, radius: e.boss ? 56 : 28, life: 0.34, maxLife: 0.34 });
        }
        this.spawnBurstShards(tx, ty, color, e.boss ? 8 : 4);
      }
    }
  }

  // Nhận chia thưởng EXP + Nguyên Bảo + nguyên liệu khi đồng đội cùng Tổ Đội hạ Boss
  applyPartyBossDrop(drop) {
    if (!drop) return;
    const xp = Math.max(0, Math.round(drop.xp || 0));
    const gold = Math.max(0, Math.round(drop.nguyenBao || drop.jade || 0));
    if (xp > 0) this.profile.xp = (this.profile.xp || 0) + xp;
    if (gold > 0) this.profile.nguyenBao = (this.profile.nguyenBao || 0) + gold;
    if (drop.itemId && drop.amount > 0) {
      this.profile.items = this.profile.items || {};
      this.profile.items[drop.itemId] = (this.profile.items[drop.itemId] || 0) + Math.round(drop.amount);
    }
    saveProfile(this.profile);
    sound.playPickup();
    const parts = [];
    if (xp > 0) parts.push(`+${formatNumber(xp)} Tu Vi`);
    if (gold > 0) parts.push(`+${formatNumber(gold)} Nguyên Bảo`);
    if (drop.itemId && drop.amount > 0) parts.push(`+${drop.amount} ${FORGE_MATERIALS[drop.itemId]?.name || drop.itemId}`);
    const msg = `Tổ đội chia thưởng ${drop.bossName} (${drop.byName}): ${parts.join(', ')}`;
    this.spawnText(this.player.x, this.player.y - 54, `Tổ đội +${formatNumber(xp)} Tu Vi`, '#ffd95e', true);
    this.onLootLog?.(msg);
    this.onAlert?.(msg);
    this.onHudSync?.();
  }

  getHomeCityId() {
    if (this.zone && !this.zone.instance) {
      const r = worldGroup(this.zone)?.realm;
      if (r && REALM_HUB_CITY[r] && ZONES[REALM_HUB_CITY[r]]) return REALM_HUB_CITY[r];
    }
    const saved = this.profile?.homeCityId;
    if (saved && ZONES[saved] && (ZONES[saved].safe || ZONES[saved].isSafeZone)) return saved;
    return 'village';
  }

  returnToCity(targetCityId = null) {
    if(this.trial?.worldRaid)finishSectBattle(this,finishRaid(this,'abandoned'));
    const cityId = (targetCityId && ZONES[targetCityId]) ? targetCityId : this.getHomeCityId();
    const cityName = ZONES[cityId]?.name || 'Làng Thê Hà';
    this.autoHunt = false;
    this.autoFarmMode = false;
    this._farmKills = 0;
    this._lastAutoDualSwitch = 0;
    this.autoQuestMode = false;
    this.autoTravel = null;
    this.cancelTribulation();
    this.arenaMatch = null;
    this.trial = null;
    this.loadZone(cityId, true);
    const st = computeStats(this.profile);
    this.player.hp = st.maxHp;
    this.player.mp = st.maxMp;
    sound.playPotion();
    this.onAlert(`Đã hồi ${cityName}, khôi phục toàn bộ Sinh Lực & Linh Lực`);
    this.onHudSync?.();
  }

  returnToVillage() {
    this.returnToCity('village');
  }

  navigateTo(wx, wy) {
    if (!this.zone) return false;
    const tx = Math.max(56, Math.min(this.zone.w - 56, Number(wx) || 0));
    const ty = Math.max(56, Math.min(this.zone.h - 56, Number(wy) || 0));
    const mode = this.movementMode ? this.movementMode() : WALK;
    const field = this.terrainField ? this.terrainField(mode) : null;
    let target = { x: tx, y: ty };
    if (field && !field.free(target, PLAYER_RADIUS)) {
      const snapped = field.nearest(target, PLAYER_RADIUS);
      if (snapped) target = snapped;
    }
    this.autoHunt = false;
    this.player.meditating = false;
    this.targetEnemyId = null;
    this.moveTarget = { x: target.x, y: target.y };
    if (this.navigator) {
      this.navigator.reset();
      this.navigator.next({ x: this.player.x, y: this.player.y }, target, this.time);
    }
    return true;
  }

  startArenaMatch(rival) {
    if(this.tribulation){this.onAlert('Hãy hoàn thành Thiên Kiếp trước.');return false;}
    const a = ensureArenaState(this.profile);
    if (!a || a.arenaTickets <= 0) {
      this.onAlert?.('Đã hết lượt Lôi Đài hôm nay!');
      return false;
    }
    a.arenaTickets -= 1;
    if (this.zone?.id === 'village') {
      a.lastVillagePos = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
    }
    saveProfile(this.profile);
    this.autoHunt = false;
    this.tribulation = null;
    this.loadZone('loi_dai', true);
    const st = computeStats(this.profile);
    this.player.x = 380;
    this.player.y = 340;
    this.player.facing = 1;
    this.player.dirMode = 'right';
    this.player.hp = st.maxHp;
    this.player.mp = st.maxMp;
    this.player.defeatTimer = 0;

    const rivalEnemy = {
      id: 990001,
      kind: 'arena_rival',
      isArenaRival: true,
      name: rival.name,
      lv: rival.rank,
      boss: true,
      x: 580,
      y: 340,
      homeX: 580,
      homeY: 340,
      hp: rival.maxHp,
      maxHp: rival.maxHp,
      atk: rival.atk,
      def: rival.def,
      speed: 145,
      range: 70,
      dead: false,
      deathAnim: 0,
      hitFlash: 0,
      slowTimer: 0,
      atkCd: 1.0,
      skillCd: 3.5,
      skillIdx: 0,
      facing: -1,
      dirMode: 'left',
      walkAnim: 0,
      rivalMeta: rival
    };
    this.enemies = [rivalEnemy];
    this.targetEnemyId = rivalEnemy.id;
    this.arenaMatch = {
      rival,
      rivalEnemy,
      countdown: 3.4,
      lastShownCount: 4,
      timer: ARENA_MATCH_SECONDS,
      finished: false,
      result: null
    };
    this.onAlert?.('Lôi Đài Luận Kiếm — Chuẩn bị!');
    this.onHudSync?.();
    return true;
  }

  exitArenaMatch() {
    const a = ensureArenaState(this.profile);
    const cityId = this.getHomeCityId();
    const pos = cityId === 'village' && a?.lastVillagePos ? a.lastVillagePos : null;
    if (a) a.lastVillagePos = null;
    this.arenaMatch = null;
    this.autoHunt = false;
    this.loadZone(cityId, true);
    if (pos) {
      this.player.x = Math.max(120, Math.min(this.zone.w - 120, pos.x));
      this.player.y = Math.max(120, Math.min(this.zone.h - 120, pos.y));
    }
    const st = computeStats(this.profile);
    this.player.hp = st.maxHp;
    this.player.mp = st.maxMp;
    this.player.defeatTimer = 0;
    this.onHudSync?.();
  }

  finishArenaMatch(win) {
    const m = this.arenaMatch;
    if (!m || m.finished) return;
    m.finished = true;
    const a = ensureArenaState(this.profile);
    let oldRank = a.arenaRank;
    let newRank = a.arenaRank;
    let rewardPts = 12;
    let rewardJade = 0;
    if (win) {
      if (m.rival.rank < a.arenaRank) {
        newRank = m.rival.rank;
        a.arenaRank = newRank;
      }
      a.arenaWins = (a.arenaWins || 0) + 1;
      rewardPts = m.rival.rewardPoints || 35;
      rewardJade = m.rival.rewardJade || 20;
      this.profile.jade = (this.profile.jade || 0) + rewardJade;
      a.opponents = generateArenaOpponents(this.profile);
    }
    a.arenaPoints = (a.arenaPoints || 0) + rewardPts;
    saveProfile(this.profile);
    m.result = { win, oldRank, newRank, rewardPts, rewardJade, rivalName: m.rival.name };
    if (win) {
      sound.playBreakthrough?.();
      this.shake = Math.max(this.shake, 7);
      this.spawnRing(this.player.x, this.player.y, '#ffd866', 165);
      this.spawnBurstShards(this.player.x, this.player.y, '#ffd866', 14);
    } else {
      this.shake = Math.max(this.shake, 5);
      this.spawnRing(this.player.x, this.player.y, '#ff6b6b', 120);
    }
    this.autoHunt = false;
    this.onOpenModal?.('arenaResult');
    this.onHudSync?.();
  }

  tickArenaMatch(dt) {
    const m = this.arenaMatch;
    if (!m || this.zone?.id !== 'loi_dai' || m.finished) return;
    const e = m.rivalEnemy;
    // Clamp player & rival strictly inside the carved stone arena deck
    const minX = 96, maxX = this.zone.w - 96, minY = 92, maxY = this.zone.h - 92;
    this.player.x = Math.max(minX, Math.min(maxX, this.player.x));
    this.player.y = Math.max(minY, Math.min(maxY, this.player.y));
    e.x = Math.max(minX, Math.min(maxX, e.x));
    e.y = Math.max(minY, Math.min(maxY, e.y));

    if (m.countdown > 0) {
      m.countdown = Math.max(0, m.countdown - dt);
      const sec = Math.ceil(m.countdown);
      if (sec !== m.lastShownCount && sec <= 3) {
        m.lastShownCount = sec;
        if (sec > 0) {
          sound.playPickup?.();
          this.spawnRing(480, 340, '#8fe8ff', 70 + (4 - sec) * 28);
          this.onAlert?.(`${sec}`);
        } else {
          sound.playBreakthrough?.();
          this.shake = Math.max(this.shake, 7);
          this.spawnRing(480, 340, '#ffd866', 190);
          this.spawnBurstShards(480, 340, '#ffd866', 14);
          this.onAlert?.('KHAI CHIẾN!');
        }
      }
      this.player.x = 380;
      this.player.y = 340;
      e.x = 580;
      e.y = 340;
      return;
    }

    m.timer = Math.max(0, m.timer - dt);
    if (e.dead || e.hp <= 0) {
      this.finishArenaMatch(true);
      return;
    }
    if (this.player.hp <= 0 || m.timer <= 0) {
      this.finishArenaMatch(false);
      return;
    }

    // Simple smart AI for the rival cultivator
    const dx = this.player.x - e.x;
    const dy = this.player.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    e.facing = dx >= 0 ? 1 : -1;
    e.dirMode = angleToDirMode(Math.atan2(dy, dx));
    e.atkCd = Math.max(0, e.atkCd - dt);
    e.skillCd = Math.max(0, e.skillCd - dt);
    e.hitFlash = Math.max(0, (e.hitFlash || 0) - dt);

    const desired = 78;
    if (dist > desired + 12) {
      e.x += (dx / dist) * e.speed * dt;
      e.y += (dy / dist) * e.speed * dt;
      e.walkAnim += dt * 4.5;
    } else if (dist < 46) {
      e.x -= (dx / dist) * e.speed * 0.55 * dt;
      e.y -= (dy / dist) * e.speed * 0.55 * dt;
      e.walkAnim += dt * 3;
    }

    const dealToPlayer = (raw, label) => {
      if (this.player.invuln > 0) return;
      const st = computeStats(this.profile);
      const dmg = Math.max(8, Math.round(raw - st.def * 0.35));
      this.player.hp = Math.max(0, this.player.hp - dmg);
      this.player.hitTimer = 0.22;
      this.spawnText(this.player.x, this.player.y - 26, label ? `${label} -${dmg}` : `-${dmg}`, '#ff8078', !!label);
      sound.playHit?.();
    };

    if (e.skillCd <= 0 && dist < 240) {
      e.skillIdx = (e.skillIdx + 1) % 3;
      e.skillCd = 4.2;
      const ang = Math.atan2(dy, dx);
      if (e.skillIdx === 0) {
        this.spawnCrescent(e.x, e.y, ang, '#ff7b54', 58);
        dealToPlayer(e.atk * 1.45, 'Lôi Trảm');
      } else if (e.skillIdx === 1) {
        this.effects.push({ type: 'arrayRing', x: this.player.x, y: this.player.y, radius: 68, color: '#78e8ff', life: 0.65, maxLife: 0.65 });
        dealToPlayer(e.atk * 1.6, 'Kiếm Trận');
      } else {
        e.x = Math.max(minX, Math.min(maxX, this.player.x - (dx / dist) * 58));
        e.y = Math.max(minY, Math.min(maxY, this.player.y - (dy / dist) * 58));
        this.spawnCrescent(e.x, e.y, ang, '#ffd666', 48);
        dealToPlayer(e.atk * 1.5, 'Đạp Ảnh');
      }
    } else if (e.atkCd <= 0 && dist < 105) {
      e.atkCd = 1.25;
      this.spawnCrescent(e.x, e.y, Math.atan2(dy, dx), '#ffd8a0', 36);
      dealToPlayer(e.atk * 1.0, '');
    }
  }

  toggleMeditate() {
    this.player.meditating = !this.player.meditating;
    if (this.player.meditating) {
      this.autoHunt = false;
      this.moveTarget = null;
      this.player.dirMode = 'down';
      this.onLootLog('Bắt đầu Đả Tọa hấp thụ linh khí...');
    }
    this.onHudSync();
  }


  toggleAutoHunt(force = null) {
    this.autoQuestMode = false;
    this.autoHunt = force !== null ? force : !this.autoHunt;
    this.autoFarmMode = false; if(this.autoTravel?.autoFarm)this.stopAutoTravel('Đã dừng Auto Farm.');
    if(this.autoHunt)this._spiritArrival=null;
    if (this.autoHunt) this.player.meditating = false;
    this.moveTarget = null;
    this.autoTarget = null;
    this.autoProgress = null;
    this.autoSkip = new Map();
    this.navigator?.reset();
    this.player.vx = 0; this.player.vy = 0;
    this.onHudSync();
  }


  startAutoQuest({ walk = false, fly = false, duration = 2.2 } = {}) {
    const q = getActiveQuest(this.profile);
    if (!q || this.trial || this.tribulation || this.player.defeatTimer > 0) return false;
    this.autoFarmMode=false;
    this.autoQuestMode = true;
    this.questTravelAt = 0;
    if (this.zone.id !== q.targetZone) {
      if (walk) {
        return this.startAutoTravel(q.targetZone, { autoQuest: true });
      }
      if (fly) {
        this.beginQuestFlight(q.targetZone, { duration, autoQuest: true });
        this.onLootLog(`Ngự kiếm phi hành tới: ${ZONES[q.targetZone]?.name || q.targetZone}`);
        return true;
      }
      this.loadZone(q.targetZone, true);
    }
    this.toggleAutoHunt(true);
    this.autoQuestMode = true;
    this.questTravelAt = 0;
    this.onLootLog(`Theo chính tuyến: ${q.title}`);
    return true;
  }

  // Di chuyển thực tế qua từng cổng bản đồ bằng A* (không dịch chuyển tức thời)
  startAutoTravel(targetZone, { autoQuest = false, autoFarm = false } = {}) {
    if (!targetZone || !ZONES[targetZone] || this.trial || this.tribulation || this.player.defeatTimer > 0) return false;
    if (this.zone.id === targetZone) {
      this.autoTravel = null;
      if (autoQuest || autoFarm) {
        this.toggleAutoHunt(true);
        this.autoQuestMode = Boolean(autoQuest);
        this.autoFarmMode = Boolean(autoFarm);
      }
      this.onHudSync?.();
      return true;
    }
    const fromRealm = worldGroup(this.zone)?.realm;
    const toRealm = worldGroup(ZONES[targetZone])?.realm;
    const hubId = toRealm && REALM_HUB_CITY[toRealm] && ZONES[REALM_HUB_CITY[toRealm]] ? REALM_HUB_CITY[toRealm] : null;
    // Khác giới: chuyển tới thành dừng chân của giới đích trước (VD: Phàm Giới → Vân Khê Thành → Tinh Lôi Thần Uyên)
    if (fromRealm && toRealm && fromRealm !== toRealm && hubId && this.zone.id !== hubId && targetZone !== hubId) {
      const hubName = ZONES[hubId].name || hubId;
      const destName = ZONES[targetZone].name || targetZone;
      this.autoHunt = false;
      this.autoFighting = false;
      this.targetEnemyId = null;
      this.player.meditating = false;
      this.autoQuestMode = autoQuest;
      this.autoTravel = {
        targetZone,
        targetName: destName,
        route: [this.zone.id, hubId, targetZone],
        totalHops: 1,
        hopIndex: 1,
        autoQuest,
        autoFarm,
        viaHub: hubId,
        viaHubName: hubName,
        stage: 'hub-flight',
        nextPortalLabel: ''
      };
      this.onLootLog?.(`Xuyên giới tới ${destName}: qua ${hubName} trước!`);
      return this.beginQuestFlight(hubId, {
        duration: 1.5,
        autoQuest: false,
        followTravel: { targetZone, autoQuest, autoFarm, hubName }
      });
    }
    if (fromRealm && toRealm && fromRealm !== toRealm && targetZone === hubId) {
      this.autoHunt = false;
      this.autoFighting = false;
      this.targetEnemyId = null;
      this.player.meditating = false;
      this.autoQuestMode = autoQuest;
      this.autoTravel = null;
      this.onLootLog?.(`Xuyên giới tới ${ZONES[targetZone].name || targetZone}!`);
      return this.beginQuestFlight(targetZone, { duration: 1.5, autoQuest });
    }
    const route = portalRoute(Object.values(ZONES), this.zone.id, targetZone);
    if (route.length < 2) {
      this.onLootLog?.(`Không có đường bộ nối tới ${ZONES[targetZone].name}, mở trận pháp truyền tống!`);
      return this.beginQuestFlight(targetZone, { duration: 1.6, autoQuest, autoFarm });
    }
    this.autoHunt = false;
    this.autoFighting = false;
    this.targetEnemyId = null;
    this.player.meditating = false;
    this.autoQuestMode = autoQuest;
    this.autoTravel = {
      targetZone,
      targetName: ZONES[targetZone].name || targetZone,
      route,
      totalHops: route.length - 1,
      hopIndex: 1,
      autoQuest,
      autoFarm,
      nextPortalLabel: ''
    };
    return this.advanceAutoTravelLeg();
  }

  stopAutoTravel(note = '') {
    if (!this.autoTravel && !this.questFlight?.followTravel) return;
    this.autoTravel = null;
    if (this.questFlight?.followTravel) this.questFlight.followTravel = null;
    this._travelTransition = false;
    if (this.moveTarget?.isTravelPortal) this.moveTarget = null;
    if (note) this.onLootLog?.(note);
    this.onHudSync?.();
  }

  advanceAutoTravelLeg() {
    const tr = this.autoTravel;
    if (!tr) return false;
    if (this.zone.id === tr.targetZone) {
      const doneAutoQuest = tr.autoQuest;
      const doneAutoFarm = tr.autoFarm;
      const destName = this.zone.name || tr.targetName;
      this.autoTravel = null;
      this.moveTarget = null;
      this.spawnRing(this.player.x, this.player.y, '#7ef0be', 58);
      if (doneAutoQuest) {
        this.autoHunt = true;
        this.autoQuestMode = true;
        const q = getActiveQuest(this.profile);
        this.onLootLog?.(q ? `Đã tới ${destName} · Bắt đầu: ${q.title}` : `Đã tới ${destName}!`);
      } else if (doneAutoFarm) {
        this.autoHunt = true;
        this.autoFarmMode = true;
        this.onLootLog?.(`Đã tới ${destName} · Bắt đầu Auto Farm Quái!`);
      } else {
        this.onLootLog?.(`Đã tới ${destName}!`);
      }
      this.onHudSync?.();
      return true;
    }
    // Tính lại chặng ngắn nhất từ map hiện tại tới đích
    const route = portalRoute(Object.values(ZONES), this.zone.id, tr.targetZone);
    if (route.length < 2) {
      const keepAuto = tr.autoQuest;
      const target = tr.targetZone;
      this.autoTravel = null;
      return this.beginQuestFlight(target, { duration: 1.5, autoQuest: keepAuto, autoFarm: tr.autoFarm });
    }
    const nextZoneId = route[1];
    const portal = (this.zone.portals || []).find((p) => p.target === nextZoneId);
    if (!portal) {
      this.stopAutoTravel('Không tìm thấy cổng kế tiếp trên bản đồ.');
      return false;
    }
    tr.route = route;
    tr.hopIndex = Math.max(1, tr.totalHops - (route.length - 1) + 1);
    tr.nextPortalLabel = portal.label || ZONES[nextZoneId]?.name || nextZoneId;
    this.moveTarget = { x: portal.x, y: portal.y, isTravelPortal: true, portalTarget: portal.target };
    this.onLootLog?.(`Đang đi tới ${tr.targetName} (${tr.hopIndex}/${tr.totalHops}): qua ${tr.nextPortalLabel}`);
    this.onHudSync?.();
    return true;
  }

  // Chuyển bản đồ tức thời (bỏ qua hoạt cảnh mây bay rườm rà)
  beginQuestFlight(targetZone, { duration = 0, autoQuest = true, autoFarm = false, followTravel = null } = {}) {
    if (!targetZone || !ZONES[targetZone] || this.zone.id === targetZone) return false;
    const toName = ZONES[targetZone].name || targetZone;
    this.keys.clear();
    this.joyVec = { x: 0, y: 0 };
    this.moveTarget = null;
    this.targetEnemyId = null;
    this.autoFighting = false;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.meditating = false;
    this.player.dashActive = 0;
    this.questFlight = null;
    if (followTravel && this.autoTravel) this._travelTransition = true;
    this.loadZone(targetZone, true);
    this.spawnRing(this.player.x, this.player.y, '#ffe58f', 68);
    this.spawnText(this.player.x, this.player.y - 46, toName, '#ffe58f', true);
    sound.playSkill('Kim');
    if (followTravel && followTravel.targetZone && this.zone.id !== followTravel.targetZone) {
      this.onLootLog?.(`Đã tới ${toName} · Tiếp tục đi tới ${ZONES[followTravel.targetZone]?.name || followTravel.targetZone}!`);
      this.startAutoTravel(followTravel.targetZone, { autoQuest: Boolean(followTravel.autoQuest), autoFarm:Boolean(followTravel.autoFarm) });
      return true;
    }
    if (autoQuest || autoFarm) {
      this.autoHunt = true;
      this.autoQuestMode = Boolean(autoQuest);this.autoFarmMode=Boolean(autoFarm);
    }
    this.onLootLog?.(`Đã tới ${toName}!`);
    this.onHudSync?.();
    return true;
  }

  tickQuestFlight() {
    this.questFlight = null;
    return false;
  }

  drawQuestFlightOverlay() {
    return;
  }

  _unusedQuestFlightOverlay(ctx, w, h) {
    const fl = this.questFlight;
    if (!fl) return;
    const p = Math.min(1, fl.elapsed / fl.duration);
    // Độ che mờ mây: lên mượt 0->1 ở nửa đầu, mở ra mượt 1->0 ở nửa sau
    const cloudAlpha = p < 0.25 ? p / 0.25 : p > 0.78 ? (1 - p) / 0.22 : 1;
    const t = this.time;

    ctx.save();
    // 1. Nền trời mây tiên hiệp
    ctx.globalAlpha = cloudAlpha * 0.9;
    const sky = ctx.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#071b2d');
    sky.addColorStop(0.45, '#123e56');
    sky.addColorStop(1, '#0b2235');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Các dải mây trôi parallax nhanh
    ctx.globalAlpha = cloudAlpha * 0.34;
    for (let i = 0; i < 9; i++) {
      const spd = 220 + (i % 3) * 110;
      const cx = w - (((t * spd + i * 240) % (w + 320)) - 160);
      const cy = ((i * 107 + 60) % h);
      const rw = 120 + (i % 4) * 45;
      const rh = 24 + (i % 3) * 12;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rw);
      cg.addColorStop(0, 'rgba(220, 245, 255, 0.75)');
      cg.addColorStop(1, 'rgba(130, 195, 225, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rw, rh, -0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Tia kiếm khí & luồng gió xẹt chéo
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = cloudAlpha * 0.72;
    for (let i = 0; i < 16; i++) {
      const spd = 560 + (i % 4) * 180;
      const sx = w - (((t * spd + i * 190) % (w + 260)) - 100);
      const sy = ((i * 73 + t * 140) % h);
      const len = 64 + (i % 3) * 44;
      const sg = ctx.createLinearGradient(sx, sy, sx + len, sy - len * 0.24);
      sg.addColorStop(0, 'rgba(126, 240, 255, 0)');
      sg.addColorStop(0.5, i % 3 === 0 ? 'rgba(255, 225, 130, 0.85)' : 'rgba(126, 240, 255, 0.85)');
      sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = sg;
      ctx.lineWidth = i % 3 === 0 ? 2.5 : 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy - len * 0.24);
      ctx.stroke();
    }

    // 4. Nhân vật cưỡi phi kiếm lao ngang bầu trời
    const easeX = w * (0.28 + 0.44 * p);
    const liftY = h * (0.56 - Math.sin(p * Math.PI) * 0.14);
    const bob = Math.sin(t * 10) * 5;
    // Đuôi kiếm khí dài màu vàng lam
    const tail = ctx.createLinearGradient(easeX - 190, liftY + bob + 26, easeX + 10, liftY + bob + 4);
    tail.addColorStop(0, 'rgba(126, 240, 255, 0)');
    tail.addColorStop(0.6, 'rgba(126, 240, 255, 0.65)');
    tail.addColorStop(1, 'rgba(255, 232, 150, 0.95)');
    ctx.strokeStyle = tail;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(easeX - 190, liftY + bob + 28);
    ctx.lineTo(easeX - 6, liftY + bob + 10);
    ctx.stroke();

    // Lưỡi phi kiếm dưới chân
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = cloudAlpha;
    ctx.save();
    ctx.translate(easeX, liftY + bob + 12);
    ctx.rotate(-0.14);
    ctx.fillStyle = '#d7f7ff';
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(36, -5);
    ctx.lineTo(54, 0);
    ctx.lineTo(36, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c468';
    ctx.fillRect(-30, -8, 6, 16);
    ctx.restore();

    drawCharacterSprite(ctx, Math.round(easeX), Math.round(liftY + bob), {
      gender: this.profile.gender || 'female',
      characterId: this.profile.characterId || '',
      hat: this.profile.hat || 'bamboo',
      robe: this.profile.robe || 'jade',
      weapon: this.profile.weaponId || 'sword',
      showWeapon: true,
      dirMode: 'right',
      aimAngle: -0.14,
      walkPhase: t * 9,
      isMoving: true,
      facing: 1,
      scale: 2.15,
      wingId: this.profile.wings?.equipped || null
    });

    // 5. Biển hiệu tiến độ phi hành
    const panelW = Math.min(310, w - 36);
    const panelX = (w - panelW) / 2;
    const panelY = Math.min(h - 140, h * 0.72);
    ctx.fillStyle = 'rgba(7, 19, 29, 0.86)';
    ctx.strokeStyle = 'rgba(232, 199, 114, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(panelX, panelY, panelW, 64, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe58f';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('⚔ Ngự Kiếm Phi Hành', w / 2, panelY + 20);
    ctx.fillStyle = '#d7eef9';
    ctx.font = '12px system-ui, sans-serif';
    const remain = Math.max(0, fl.duration - fl.elapsed).toFixed(1);
    ctx.fillText(`${fl.fromName}  ⟶  ${fl.toName} (${remain}s)`, w / 2, panelY + 38);

    const barX = panelX + 18;
    const barW = panelW - 36;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(barX, panelY + 48, barW, 6);
    const bg = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    bg.addColorStop(0, '#5ce1e6');
    bg.addColorStop(1, '#ffd466');
    ctx.fillStyle = bg;
    ctx.fillRect(barX, panelY + 48, barW * p, 6);

    ctx.restore();
  }

  completeQuest(result){
    if(!result?.completed)return;
    const q=result.completed;
    const mats=Object.entries(q.rewardItems||{}).map(([id,n])=>`+${n} ${FORGE_MATERIALS[id]?.name||id}`).join(', ');
    sound.playBreakthrough();
    this.onAlert(`Hoàn thành: ${q.title} (+${q.rewardXp} Tu Vi, +${q.rewardJade} Ngọc${mats?', '+mats:''})!`);
    this.questTravelAt=this.time+3;
    saveProfile(this.profile);
  }

  toggleMount() {
    if (!this.profile.mounts || !this.profile.mounts.equipped) {
      this.onOpenModal('mounts');
      return;
    }
    const wasFlying=this.isFlyingOnSword();
    if(wasFlying){
      const landing=this.mountLandingPoint();
      if(!landing){this.onLootLog('Không có vị trí hạ cánh an toàn.');return;}
      this.player.x=landing.x;this.player.y=landing.y;
      if(this.moveTarget?.landingGuide)this.moveTarget=null;
    }
    this.profile.mounts.mounted = !wasFlying;
    this._guidedLandingArrival=null;
    this.landingReady=false;
    this._flightWakeStart = true;
    this._flightWakeCastUntil = 0;
    this.syncMovementCollision();
    this._landingMark = wasFlying ? {x:this.player.x,y:this.player.y,time:this.time} : null;
    // Drop any cached ground/air route and momentum; the next input replans in the new mode.
    this.player.vx=0;this.player.vy=0;
    sound.playSkill('Phong');
    if (!wasFlying) this.spawnRing(this.player.x, this.player.y, '#ffe18a', 36);
    this.onLootLog(this.profile.mounts.mounted ? 'Đã ngự kiếm phi hành!' : 'Đã thu hồi phi kiếm');
    this.onHudSync();
  }


  switchDualSlot(targetSlot = null) {
    const previousWid=this.profile.weaponId;
    const nextWid = switchActiveWeaponSlot(this.profile, targetSlot);
    const resonance=armResonance(this,previousWid,nextWid);
    if(resonance)this.spawnText(this.player.x,this.player.y-45,'Chờ '+resonance.name,'#efdaa5');
    sound.playSkill(WEAPONS[nextWid].elem);
    this.spawnRing(this.player.x, this.player.y, WEAPONS[nextWid].color, 44);
    triggerDualSwitchCombo(this);
    this.onLootLog(`Cầm lên tay: ${WEAPONS[nextWid].name}`);
    this.onHudSync();
  }


  useDualSynergy() {
    const st = computeStats(this.profile);
    if (castDualSynergySkill(this, st)) this.onHudSync();
  }

  useMountSkill() {
    const st = computeStats(this.profile);
    if (castMountActiveSkill(this, st)) this.onHudSync();
  }

  useWingSkill() {
    const st = computeStats(this.profile);
    if (castWingActiveSkill(this, st)) this.onHudSync();
  }

  cycleWeapon() {
    this.switchDualSlot();
  }

  switchWeapon(weaponId) {
    if (!WEAPONS[weaponId]) return;
    if (Array.isArray(this.profile.dualWeapons)) {
      const idx = this.profile.dualWeapons.indexOf(weaponId);
      if (idx === 0 || idx === 1) {
        this.switchDualSlot(idx === 1 ? 'weapon2' : 'weapon');
        return;
      }
    }
    if (Array.isArray(this.profile.dualWeapons)) {
      const activeIdx = this.profile.activeWeaponSlot === 'weapon2' ? 1 : 0;
      this.profile.dualWeapons[activeIdx] = weaponId;
      if (this.profile.dualSkillConfig?.weapons) {
        const slotKey = activeIdx === 1 ? 'slot2' : 'slot1';
        const grpKey = activeIdx === 1 ? 'group2' : 'group1';
        this.profile.dualSkillConfig.weapons[slotKey] = weaponId;
        if (this.profile.dualSkillConfig.skills) delete this.profile.dualSkillConfig.skills[grpKey];
        normalizeDualSkillConfig(this.profile);
      }
    }
    this.profile.weaponId = weaponId;
    sound.playSkill(WEAPONS[weaponId].elem);
    this.spawnRing(this.player.x, this.player.y, WEAPONS[weaponId].color, 40);
    this.onLootLog(`Đổi binh khí: ${WEAPONS[weaponId].name}`);
    this.onHudSync();
  }


  setPlayerOrientation(angle, isAttack = false) {
    this.player.aimAngle = angle;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle); // 2D canvas: sinA > 0 là đi/nhìn XUỐNG
    if (sinA > 0.6 && Math.abs(sinA) > Math.abs(cosA) * 1.15) {
      this.player.dirMode = 'down';
      this.player.facing = isAttack && cosA < -0.1 ? -1 : 1;
    } else if (sinA < -0.6 && Math.abs(sinA) > Math.abs(cosA) * 1.15) {
      this.player.dirMode = 'up';
      this.player.facing = isAttack && cosA < -0.1 ? -1 : 1;
    } else {
      if (cosA > 0.05) this.player.facing = 1;
      else if (cosA < -0.05) this.player.facing = -1;
      this.player.dirMode = this.player.facing < 0 ? 'left' : 'right';
    }
  }

  emitMountedFlightTrail(angle,speed=0,dash=false,attack=false){
    const mount=this.profile.mounts;
    if(!mount?.mounted||!mount.equipped)return;
    const offset=attack?36:0;
    enqueueFlightTrail(this.effects,makeFlightTrail(mount.equipped,this.player.x+Math.cos(angle)*offset,this.player.y-9+Math.sin(angle)*offset,angle,speed,mount.levels?.[mount.equipped]||1,this.player.walkPhase||0,dash));
  }

  emitWingPulse(kind='fly',angle=this.player.aimAngle||0){
    const wing=this.profile.wings?.equipped;
    if(!wing)return;
    const mounted=this.profile.mounts?.mounted&&this.profile.mounts?.equipped;
    enqueueWingPulse(this.effects,makeWingPulse(wing,this.player.x,this.player.y-(mounted?34:20),angle,kind,this.profile.wings.levels?.[wing]||1));
    if(kind==='ultimate'||kind==='upgrade')this.player.wingUltimateTimer=.75;
  }

  triggerDash() {
    if (this.player.dashCd > 0 || this.player.defeatTimer > 0) return;
    if(this.moveTarget?.landingGuide)this.moveTarget=null;
    this.player.meditating = false;

    let dx = this.joyVec.x;
    let dy = this.joyVec.y;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
    const mag = Math.hypot(dx, dy);
    if (mag < 0.1) {
      dx = Math.cos(this.player.aimAngle);
      dy = Math.sin(this.player.aimAngle);
    } else {
      dx /= mag;
      dy /= mag;
      this.setPlayerOrientation(Math.atan2(dy, dx));
    }
    this.player.dashVx = dx * 520;
    this.player.dashVy = dy * 520;
    this.player.dashActive = DASH_DURATION_SECONDS;
    this.player.dashGhostTimer = 0;
    this.player.dashCd = 2.2;
    this.player.invuln = 0.34;
    trackDaily(this.profile, 'dashes', 1);
    sound.playSlash(1.45);
    this.spawnRing(this.player.x, this.player.y, '#7bf7eb', 34);
    this.spawnBurstShards(this.player.x, this.player.y, '#84fff2', 7, this.player.aimAngle + Math.PI, 1.1);
    this.emitWingPulse('dash',Math.atan2(dy,dx));
  }

  useBasicAttack() {
    this.player.meditating = false;

    if (this.player.atkTimer > 0 || this.player.defeatTimer > 0) return;
    this._spiritArrival=null;
    const st = computeStats(this.profile);
    const target = this.findTarget(st.weapon.range + 55);

    if (target) {
      const ang = Math.atan2(target.y - this.player.y, target.x - this.player.x);
      this.setPlayerOrientation(ang, true);
      const dist = Math.hypot(target.x - this.player.x, target.y - this.player.y);
      if (dist > st.weapon.range) {
        this.moveTarget = { x: target.x, y: target.y };
        return;
      }
    }

    this.player.atkTimer = st.weapon.atkCd;
    this.player.atkAnim = 1;
    this.player._lastAtkAt = Math.max(Date.now(), (this.player._lastAtkAt || 0) + 1);
    this.player._lastAtkColor = st.weapon?.color || '#79e8ff';
    sound.playWeaponAttack(st.weapon.id, 1.05);

    const ang = this.player.aimAngle;
    this.player._lastAtkAngle = ang;
    this.player._lastAtkKind = 'basic';
    this.player._lastSkillName = '';
    this.player._lastSkillRadius = st.weapon.range || 60;
    this.player._lastSkillElem = st.weapon.elem || '';
    this.emitMountedFlightTrail(ang,280,false,true);
    this.emitWingPulse('attack',ang);
    if (st.weapon.id === 'bow') {
      this.player._bowBasic = {
        age: 0,
        angle: ang,
        drawDur: BOW_BASIC_DRAW_SEC,
        holdDur: BOW_BASIC_HOLD_SEC
      };
      const muzzle = getBowBasicMuzzle(this.player, ang);
      if (target) {
        this.projectiles.push({
          weaponId: 'bow',
          attackStats: st,
          isBasicBow: true,
          x: muzzle.x,
          y: muzzle.y,
          targetId: target.id,
          lastTx: target.x,
          lastTy: target.y - 8,
          speed: BOW_BASIC_ARROW_SPEED,
          releaseDelay: BOW_BASIC_DRAW_SEC,
          dmg: st.atk * basicFactor(this.profile, st.weapon.id),
          color: st.weapon.color,
          radius: 6,
          angle: ang
        });
      } else {
        this.projectiles.push({
          weaponId: 'bow',
          isBasicBow: true,
          visualOnly: true,
          x: muzzle.x,
          y: muzzle.y,
          speed: BOW_BASIC_ARROW_SPEED,
          releaseDelay: BOW_BASIC_DRAW_SEC,
          life: 0.28,
          color: st.weapon.color,
          radius: 5,
          angle: ang
        });
      }
    } else if (st.weapon.range >= 140) {
      if (target) {
        this.projectiles.push({
          weaponId: st.weapon.id,
          attackStats: st,
          x: this.player.x + Math.cos(ang) * 14,
          y: this.player.y - 10 + Math.sin(ang) * 10,
          targetId: target.id,
          speed: 480,
          dmg: st.atk*basicFactor(this.profile,st.weapon.id),
          color: st.weapon.color,
          radius: 6,
          angle: ang
        });
      } else {
        this.spawnCrescent(this.player.x + Math.cos(ang) * 28, this.player.y - 6 + Math.sin(ang) * 28, ang, st.weapon.color, 26);
      }
    } else {
      const hitX = target ? target.x : this.player.x + Math.cos(ang) * 34;
      const hitY = target ? target.y - 8 : this.player.y - 8 + Math.sin(ang) * 34;
      this.spawnCrescent(hitX, hitY, ang, st.weapon.color, 34);
      this.spawnBurstShards(hitX, hitY, st.weapon.color, 6, ang, 1.4);
      if (target) this.damageEnemy(target, st.atk*basicFactor(this.profile,st.weapon.id), st);
    }

    if (addWeaponHit(this.profile, this.profile.weaponId)) {
      this.onLootLog(`Thuần thục ${st.weapon.name} tăng lên Tầng ${this.profile.mastery[this.profile.weaponId].level}!`);
    }
  }

  getSkillCooldown(skillId){return this.skillCooldowns[skillId]||0;}
  skillCooldownAt(i){const skill=skillAtSlot(this.profile,i);return skill?this.getSkillCooldown(skill.id):0;}
  clearSkillCooldowns(){this.skillCooldowns=Object.create(null);}
  skillAimInfo(slot){
    const raw=skillAtSlot(this.profile,slot);
    if(!raw||skillControlBlocked(this.player))return null;
    const wid=progressionFor(this.profile)?studyOwner(this.profile,raw):this.profile.weaponId;
    if(!skillUnlocked(this.profile,raw,wid))return null;
    let skill=evolvedSkill(this.profile,raw,wid);
    if(hasReleaseCombat(this.profile)&&this.studioCombat?.skillOverrides)skill=resolveLegacySkill(this.studioCombat,wid,skill);
    skill=balancedSkill(this.profile,skill,Boolean(this.arenaMatch));
    if(this.getSkillCooldown(skill.id)>0||this.player.mp<skill.mp)return null;
    return {skill,slotIdx:studyVfxSlot(this.profile,raw,wid)};
  }
  aimAt(slot,clientX,clientY){
    const info=this.skillAimInfo(slot);if(!info)return null;
    const rect=this.canvas.getBoundingClientRect();
    const point={x:(clientX-rect.left)/(this.zoom||1)+this.camera.x,y:(clientY-rect.top)/(this.zoom||1)+this.camera.y};
    return planAim(this.player,this.zone,info.skill,info.slotIdx,point,this.enemies);
  }
  useSkill(hudSlot,manualPoint=null) {
    if (skillControlBlocked(this.player)) return;
    this.player.meditating = false;

    let skill = skillAtSlot(this.profile,hudSlot);
    if (!skill) return;
    const wid=progressionFor(this.profile)?studyOwner(this.profile,skill):this.profile.weaponId;
    if (!skillUnlocked(this.profile,skill,wid)) { this.onAlert("Cần "+skillRequirement(skill,this.profile,wid)); return; }
    if (progressionFor(this.profile)&&wid!==this.profile.weaponId){
      const candidate=balancedSkill(this.profile,resolveLegacySkill(this.studioCombat,wid,evolvedSkill(this.profile,skill,wid)),Boolean(this.arenaMatch));
      if(this.getSkillCooldown(skill.id)>0||this.player.mp<candidate.mp)return;
      this.switchDualSlot(wid===this.profile.dualWeapons?.[1]?'weapon2':'weapon');
    }
    const st = computeStats(this.profile);
    const slotIdx=studyVfxSlot(this.profile,skill,wid);
    skill=evolvedSkill(this.profile,skill,st.weapon.id);
    if (hasReleaseCombat(this.profile) && this.studioCombat?.skillOverrides) skill = resolveLegacySkill(this.studioCombat, st.weapon.id, skill);
    skill=balancedSkill(this.profile,skill,Boolean(this.arenaMatch));
    if (this.getSkillCooldown(skill.id) > 0) return;
    if (this.player.mp < skill.mp) {
      this.spawnText(this.player.x, this.player.y - 26, 'Thiếu Linh Lực', '#73c6ff');
      return;
    }

    this._spiritArrival=null;
    this.player.castLock = Math.max(skill.legend ? .38+skill.legend*.08 : .22,pvpRules(this.profile,this.arenaMatch)?.castGap||0);
    const empowered = slotIdx >= 3 && this.combo >= 6;
    if (empowered) {
      st.skillDmgMult *= 1.35;
      this.combo = 0;
      this.spawnText(this.player.x,this.player.y-56,'BẠO PHÁT +35%','#ffdb85',true);
      this.spawnRing(this.player.x,this.player.y,'#ffdb85',65);
    }
    this.player.mp -= skill.mp;
    st.skillDmgMult*=skillDamageFactor(this.profile,skill.id,Boolean(this.arenaMatch))*studyDamageFactor(this.profile,skill.id);st.studySkillId=skill.id;
    st.attackElement=skillElement(st.weapon.id,skill.id,rulesFor(this.profile));
    st.elementCastSerial=this._elementCastSerial=(this._elementCastSerial||0)+1;
    this.skillCooldowns[skill.id] = Number((skill.cd * st.cdMult).toFixed(2));
    this.player.atkAnim = 1;
    this.player._lastAtkAt = Math.max(Date.now(), (this.player._lastAtkAt || 0) + 1);
    this.player._lastAtkColor = st.weapon?.color || '#79e8ff';
    this.effects.push({type:'impact',x:this.player.x,y:this.player.y-8,color:skill.color,radius:slotIdx===3?75:42,life:.48,maxLife:.48});
    trackDaily(this.profile, 'skills', 1);
    sound.playSkill(st.weapon.elem,st.weapon.id,skill,Math.max(0,studySkills(this.profile,st.weapon.id).findIndex(k=>k.id===skill.id)));

    const aimed=manualPoint&&Number.isFinite(manualPoint.x)&&Number.isFinite(manualPoint.y)?planAim(this.player,this.zone,skill,slotIdx,manualPoint,this.enemies):null;
    const target=aimed?aimed.target:this.findTarget(skill.radius+95);
    const position=aimed?(aimed.form==='projectile'&&target?target:{x:aimed.x,y:aimed.y}):target;
    if(aimed&&aimed.form!=='self')this.setPlayerOrientation(aimed.angle,true);
    else if(target)this.setPlayerOrientation(Math.atan2(target.y-this.player.y,target.x-this.player.x),true);
    const ang=this.player.aimAngle;
    if(skill.type!=='heal'&&skill.form!=='guard')launchWeaponFlight(this,st.weapon.id,getActiveWeaponLevel(this.profile,st.weapon.id),skill,position,ang);
    // Ghi lại hướng, màu & tên chiêu để người chơi khác thấy đúng hiệu ứng tung chiêu
    this.player._lastAtkColor = skill.color || st.weapon?.color || '#79e8ff';
    this.player._lastAtkAngle = ang;
    this.player._lastAtkKind = 'skill';
    this.player._lastSkillName = skill.name || '';
    this.player._lastSkillRadius = skill.radius || 90;
    this.player._lastSkillElem = st.weapon.elem || '';
    this.player._lastSkillId = skill.id || '';
    this.player._lastSkillSlot = slotIdx >= 0 ? slotIdx : 0;
    if (this.isFlyingOnSword()) {
      this._flightWakeCastUntil = this.time+.42;
      if ((aimed?.form ?? aimSpec(skill,slotIdx).form)!=='self') {
        const sword = this.profile.mounts.equipped;
        const lift = this._playerPoseMotion?.rideY ?? flyMetrics(sword,this.player.walkPhase).saddleY;
        const reach = position ? Math.hypot(position.x-this.player.x,position.y-this.player.y) : skill.radius;
        this.effects.push(makeMountedCastWave(sword,this.player.x,this.player.y+lift-8,ang,reach || 90));
      }
    }
    this.emitWingPulse('ultimate',ang);

    if (hasReleaseCombat(this.profile) && skill.isStudioReplacement && skill.studioSkill) {
      castReplacedStudioSkill(this, skill.studioSkill, position, ang, st);
      if(!progressionFor(this.profile))addWeaponHit(this.profile, this.profile.weaponId);
      this.onHudSync();
      return;
    }
    if (castEditedVfxTimeline(this,st,skill,slotIdx,target,position,ang,aimed)) { if(!progressionFor(this.profile))addWeaponHit(this.profile,this.profile.weaponId);this.onHudSync();return; }
    if (skill.type === "advanced") {
      castAdvanced(this,st,skill,target,ang,aimed);
      if(!progressionFor(this.profile))addWeaponHit(this.profile,this.profile.weaponId);
      this.onHudSync();
      return;
    }

    const vfxWeapon = (skill.replacedFrom && skill.schoolId && WEAPONS[skill.schoolId]) || st.weapon;
    const hasCustomLegacyVfx = hasReleaseCombat(this.profile) && (skill.vfxAsset || skill.vfxAnimationId || (Number.isFinite(skill.vfxScale) && skill.vfxScale !== 1) || skill.vfxEditor&&skill.vfxDuration!==undefined);
    if(skill.id==='fa4'&&vfxWeapon?.id==='fan'&&!hasCustomLegacyVfx&&!skill.timeline?.length){
      const point=position||{x:this.player.x+Math.cos(ang)*70,y:this.player.y+Math.sin(ang)*70};
      startFlowerFanCast(this,skill,st,point.x,point.y,ang);
      this.spawnText(this.player.x,this.player.y-58,skill.name,skill.color,true);
      if(!progressionFor(this.profile))addWeaponHit(this.profile,this.profile.weaponId);
      this.onHudSync();
      return;
    }
    if (!hasCustomLegacyVfx) {
      if (vfxWeapon?.id === 'fist') {
        const isPoint = slotIdx === 3 || (aimed && aimed.form === 'point') || skill.id === 'fi2';
        const fxX = isPoint ? (position ? position.x : this.player.x + Math.cos(ang) * 70) : this.player.x;
        const fxY = isPoint ? (position ? position.y : this.player.y + Math.sin(ang) * 70) : this.player.y;
        this.effects.push(createFistSkillVfx(this, skill, { x: fxX, y: fxY, sx: this.player.x, sy: this.player.y, angle: ang, radius: skill.radius }));
        if (skill.id === 'fi1') this.shake = Math.max(this.shake, 2);
        else if (skill.id === 'fi2') this.shake = Math.max(this.shake, 4);
        else if (skill.id === 'fi4') this.shake = Math.max(this.shake, 7);
        const legFx = skillVfxForCast(this,vfxWeapon,skill,slotIdx,position,ang,aimed);
        if (legFx) legFx.suppressedByCustom = true;
        enqueueSkillVfx(this, legFx);
      } else if (vfxWeapon?.id === 'bow') {
        const isPoint = slotIdx === 3 || slotIdx === 1 || (aimed && aimed.form === 'point') || skill.id === 'bo2' || skill.id === 'bo4';
        const fxX = isPoint ? (position ? position.x : this.player.x + Math.cos(ang) * 70) : this.player.x;
        const fxY = isPoint ? (position ? position.y : this.player.y + Math.sin(ang) * 70) : this.player.y;
        this.effects.push(createBowSkillVfx(this, skill, { x: fxX, y: fxY, sx: this.player.x, sy: this.player.y, angle: ang, radius: skill.radius, bowFlight: this.weaponFlight }));
        if (skill.id === 'bo1') this.shake = Math.max(this.shake, 1.5);
        else if (skill.id === 'bo2') this.shake = Math.max(this.shake, 2.5);
        else if (skill.id === 'bo3') this.shake = Math.max(this.shake, 3);
        else if (skill.id === 'bo4') this.shake = Math.max(this.shake, 4.5);
        const legFx = skillVfxForCast(this,vfxWeapon,skill,slotIdx,position,ang,aimed);
        if (legFx) legFx.suppressedByCustom = true;
        enqueueSkillVfx(this, legFx);
      } else if (vfxWeapon?.id === 'brush' && isCustomBrushSkill(skill)) {
        const isPoint = slotIdx === 3 || slotIdx === 1 || (aimed && aimed.form === 'point') || skill.id === 'br2' || skill.id === 'br4';
        const fxX = isPoint ? (position ? position.x : this.player.x + Math.cos(ang) * 70) : this.player.x;
        const fxY = isPoint ? (position ? position.y : this.player.y + Math.sin(ang) * 70) : this.player.y;
        this.effects.push(createBrushSkillVfx(this, skill, { x: fxX, y: fxY, sx: this.player.x, sy: this.player.y, angle: ang, radius: skill.radius }));
        if (skill.id === 'br1') this.shake = Math.max(this.shake, 2);
        else if (skill.id === 'br2') this.shake = Math.max(this.shake, 3);
        else if (skill.id === 'br3') this.shake = Math.max(this.shake, 3.5);
        else if (skill.id === 'br4') this.shake = Math.max(this.shake, 5);
        const legFx = skillVfxForCast(this,vfxWeapon,skill,slotIdx,position,ang,aimed);
        if (legFx) legFx.suppressedByCustom = true;
        enqueueSkillVfx(this, legFx);
      } else {
        if (!(vfxWeapon?.id==='fan'&&hasFlowerFanVisual(skill.id))&&!hasSteelSkillArtwork(vfxWeapon?.id,skill.id)&&shouldSpawnWideSkillVfx(vfxWeapon?.id, skill, slotIdx)) {
          const isPoint = slotIdx === 3 || (aimed && aimed.form === 'point');
          const fxX = isPoint ? (position ? position.x : this.player.x + Math.cos(ang) * 70) : this.player.x;
          const fxY = isPoint ? (position ? position.y : this.player.y + Math.sin(ang) * 70) : this.player.y;
          this.effects.push(createWideSkillVfx(this, vfxWeapon.id, skill, { x: fxX, y: fxY, sx: this.player.x, sy: this.player.y, angle: ang, radius: skill.radius }));
        }
        enqueueSkillVfx(this,skillVfxForCast(this,vfxWeapon,skill,slotIdx,position,ang,aimed));
      }
    }
    if(slotIdx>=3)this.spawnText(this.player.x,this.player.y-58,skill.name,skill.color,true);

    if (hasReleaseCombat(this.profile) && Array.isArray(skill.timeline) && skill.timeline.length) {
      castLegacySkillTimeline(this, skill, position, ang, st);
      if(!progressionFor(this.profile))addWeaponHit(this.profile, this.profile.weaponId);
      this.onHudSync();
      return;
    }
    if (hasCustomLegacyVfx) { if(skill.vfxEditor)emitEditedVfx(this,editedCastGeometry({...skill,schoolId:st.weapon.id},this.player,position,ang,slotIdx,aimed),st.weapon.id,slotIdx);else emitLegacySkillVfx(this, skill, position, ang); }

    // Heal / shield skills
    if (skill.healPct) {
      const heal = Math.round(st.maxHp * skill.healPct);
      this.player.hp = Math.min(st.maxHp, this.player.hp + heal);
      this.spawnText(this.player.x, this.player.y - 34, `+${heal}`, '#68ffa6');
      this.spawnRing(this.player.x, this.player.y, skill.color, 48);
      for (let i = 0; i < 10; i++) {
        this.effects.push({
          type: 'shard',
          x: this.player.x + (Math.random() * 34 - 17),
          y: this.player.y + 8,
          vx: (Math.random() - 0.5) * 26,
          vy: -65 - Math.random() * 45,
          color: '#7cffcb',
          size: 4,
          life: 0.65,
          maxLife: 0.65
        });
      }
      if (skill.type === 'heal') {
        this.onHudSync();
        return;
      }
    }

    const originX = position ? position.x : this.player.x + Math.cos(ang) * 70;
    const originY = position ? position.y : this.player.y + Math.sin(ang) * 70;

      if (skill.type === 'proj') {
      if (target) {
        const count = slotIdx === 2 ? 3 : 1;
        const bowMuzzle = st.weapon.id === 'bow' ? getBowFlightMuzzle(this.weaponFlight) : null;
        for (let c = 0; c < count; c++) {
          const spread = (c - (count - 1) / 2) * 0.22;
          this.projectiles.push({
          weaponId: st.weapon.id,
            skillId: skill.id,
            arrowIdx: c,
            age: 0,
            releaseDelay: st.weapon.id === 'bow' ? (skill.id === 'bo3' ? 0.17 + c * 0.04 : 0.16) : 0,
            attackStats: st,
            x: (bowMuzzle ? bowMuzzle.x : this.player.x) + Math.cos(ang + spread) * 14,
            y: (bowMuzzle ? bowMuzzle.y : this.player.y - 10) + Math.sin(ang + spread) * 10,
            targetId: target.id,
            speed: 560,
            dmg: st.atk * (skill.power / count) * st.skillDmgMult,
            color: skill.color,
            radius: 9,
            angle: ang + spread,
            slow: skill.slow || 0,
            isSkill: true
          });
        }
      } else {
        this.spawnCrescent(originX, originY, ang, skill.color, 40);
        this.spawnBurstShards(originX, originY, skill.color, 10, ang, 1.5);
      }
    } else if (skill.type === 'cone') {
      this.enemies.forEach((e) => {
        if (e.dead) return;
        const d = e.rig ? e.rig.target(e,originX,originY) : Math.hypot(e.x - originX, e.y - originY);
        if (d <= skill.radius) this.damageEnemy(e, st.atk * skill.power * st.skillDmgMult, st, true);
      });
    } else if (skill.type === 'lightning') {
      this.shake = 6;
      this.enemies.forEach((e) => {
        if (e.dead) return;
        const d = e.rig ? e.rig.target(e,originX,originY) : Math.hypot(e.x - originX, e.y - originY);
        if (d <= skill.radius) {
          if (skill.slow) e.slowTimer = Math.max(e.slowTimer, skill.slow);
          this.damageEnemy(e, st.atk * skill.power * st.skillDmgMult, st, true);
        }
      });
    } else {
      const isUlt = slotIdx === 3;
      const aoeX = isUlt || aimed&&aimed.form==='point' ? originX : this.player.x;
      const aoeY = isUlt || aimed&&aimed.form==='point' ? originY : this.player.y;
      if (isUlt) this.shake = 7;
      this.enemies.forEach((e) => {
        if (e.dead) return;
        const d = e.rig ? e.rig.target(e,aoeX,aoeY) : Math.hypot(e.x - aoeX, e.y - aoeY);
        if (d <= skill.radius) {
          if (skill.slow) e.slowTimer = Math.max(e.slowTimer, skill.slow);
          this.damageEnemy(e, st.atk * skill.power * st.skillDmgMult, st, true);
        }
      });
    }

    if(!progressionFor(this.profile))addWeaponHit(this.profile, this.profile.weaponId);
    this.onHudSync();
  }


  startBreakthrough() {
    if(this.arenaMatch||this.player.defeatTimer>0||this.zone.instance){this.onAlert('Không thể đột phá tại đây.');return;}
    if (this.trial) { this.onAlert('Hãy hoàn tất hoặc rời phụ bản trước khi độ kiếp.'); return; }
    const curRealm = realmForProfile(this.profile);
    const nextRealm = REALMS[this.profile.realmIdx + 1];
    if (!nextRealm) {
      this.onAlert('Đạo hữu đã đạt đỉnh phong cảnh giới!');
      return;
    }
    if (this.profile.xp < curRealm.xpCap) {
      this.onAlert(`Cần thêm ${curRealm.xpCap - this.profile.xp} Tu Vi để đột phá!`);
      return;
    }
    if (this.tribulation) return;

    if (!curRealm.tribulation) {
      this.completeBreakthrough();
      return;
    }

    this.autoHunt = false;
    this.player.meditating = false;

    this.tribulation=beginTribulation(this.profile);
    if(!this.tribulation)return;
    const tr=this.tribulation;
    saveProfile(this.profile);
    sound.playRealm?.(this.profile.realmIdx+1,'start');
    this.onAlert(`${tr.name}! Né vòng sét qua 3 đợt trong ${Math.ceil(tr.duration)} giây.${tr.shield<1?' Trúc Cơ Đan hộ thể.':''}`);
  }

  cancelTribulation(){
    if(!this.tribulation)return;
    finishTribulation(this.profile,this.tribulation,false);this.tribulation=null;this._musicResult='fail';this._musicResultUntil=this.time+6;this._musicNext=0;
    saveProfile(this.profile);
  }

  completeBreakthrough() {
    const cur = realmForProfile(this.profile);
    if (!REALMS[this.profile.realmIdx + 1]) return;
    this.profile.xp = Math.max(0, this.profile.xp - cur.xpCap);
    this.profile.realmIdx += 1;
    const st = computeStats(this.profile);
    this.player.hp = st.maxHp;
    this.player.mp = st.maxMp;
    this._musicResult='success';this._musicResultUntil=this.time+(this.profile.realmIdx>=14?10:7);this._musicNext=0;
    sound.playRealm?.(this.profile.realmIdx);
    this.spawnRing(this.player.x, this.player.y, '#ffe675', 95);
    this.spawnText(this.player.x, this.player.y - 45, `ĐỘT PHÁ: ${st.realm.name}!`, '#ffe675', true);
    this.onAlert(`Chúc mừng Đạo hữu đột phá thành công lên ${st.realm.name}!`);
    saveProfile(this.profile);
    this.onHudSync();
  }


  handleTapCanvas(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const wx = sx / (this.zoom||1) + this.camera.x;
    const wy = sy / (this.zoom||1) + this.camera.y;

    if(this.tapLandingGuide(sx,sy))return;
    if(this.moveTarget?.landingGuide)this.moveTarget=null;
    this.player.meditating = false;

    if (this.zone.garden && handleGardenClick(this, wx, wy)) {
      return;
    }

    if (this.zone.id === 'village' && Math.hypot(ARENA_ENTRY.x - wx, ARENA_ENTRY.y - wy) < 46) {
      this.onOpenModal('arena');
      return;
    }

    if (Array.isArray(this.otherPlayers)) {
      for (const op of this.otherPlayers) {
        const ox = op._rx ?? op.x ?? 0;
        const oy = op._ry ?? op.y ?? 0;
        if (Math.hypot(ox - wx, oy - wy) < 38) {
          this._inspectPlayer = op;
          if (typeof this.onPlayerContextMenu === 'function') {
            this.onPlayerContextMenu(op, { clientX, clientY });
          } else {
            this.onOpenModal?.('inspectPlayer');
          }
          return;
        }
      }
    }

    for (const npc of this.zone.npcs) {
      if (Math.hypot(npc.x - wx, npc.y - wy) < 36) {
        if (this.profile._studioSandbox && npc.dialogueId && this.studioContent?.dialogues?.[npc.dialogueId]) {
          this._regionDialogueId=npc.dialogueId;this._regionDialogueNode='';this.onOpenModal('region');
        } else if (this.zone.id === 'village' || isSettlement(this.zone) || isCityOrderHub(this.zone.id)) {
          this._activeNpcId = npc.id;
          this._activeNpcZoneId = this.zone.id;
          this.onOpenModal('npc');
        } else {
          this.onOpenModal(npc.modal);
        }
        return;
      }
    }

    for (const h of this.herbs) {
      if (h.respawn <= 0 && Math.hypot(h.x - wx, h.y - wy) < 32) {
        this.moveTarget = { x: h.x, y: h.y, herbId: h.id };
        return;
      }
    }

    for (const d of this.drops) {
      if (Math.hypot(d.x - wx, d.y - wy) < 30) {
        this.moveTarget = { x: d.x, y: d.y };
        return;
      }
    }

    for (const e of this.enemies) {
      if(!e.dead && e.rig){
        const hit=e.rig.contact(wx,wy,true);
        if(hit.distance>10)continue;
        this.targetEnemyId=e.id;
        e.rig.lock=e.rig.focus=hit.index;
        const b=e.rig.segments[hit.index];
        this.moveTarget={x:b.x,y:b.y};
        return;
      }
      if (!e.dead && Math.hypot(e.x - wx, e.y - wy) < (e.boss ? 44 : 32)) {
        this.targetEnemyId = e.id;
        this.moveTarget = { x: e.x, y: e.y };
        return;
      }
    }

    this.targetEnemyId = null;
    if (this.autoTravel) this.stopAutoTravel('Đã dừng tự di chuyển.');
    this.moveTarget = { x: wx, y: wy };
    this.spawnRing(wx, wy, 'rgba(125,249,255,0.65)', 14);
  }

  findTarget(maxRange = 280, predicate = null) {
    if (this.targetEnemyId) {
      const e = this.enemies.find((x) => x.id === this.targetEnemyId && !x.dead);
      if (e && (!predicate || predicate(e)) && Math.hypot(e.x - this.player.x, e.y - this.player.y) <= maxRange) {
        return e;
      }
    }
    let best = null;
    let bestDist = maxRange;
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (predicate && !predicate(e)) continue;
      const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  damageEnemy(e, rawDmg, st, isSkill = false, source = 'player', onDamageText = null) {
    if (e.dead||blockGuildContestHit(this,e)) return;
    if(e.rig)e.rig.segments[e.rig.focus??0].flash=.15;
    const petHit=source==='pet'||source.startsWith('encounterAlly');
    if(!petHit&&this._strikeTalisman>0&&!this.arenaMatch)rawDmg*=1.2;
    const isCrit = Math.random() * 100 < st.crit;
    const rules=rulesFor(this.profile);
    const attackElem=st.attackElement||weaponElement(st.weapon?.id,rules),defElem=monsterElement(e,rules);
    const pvp=pvpRules(this.profile,this.arenaMatch,st.weapon?.id);
    const affinity=this.arenaMatch?(pvp?duelAffinity(attackElem,[arenaRivalElement(this.arenaMatch.rival,rules)],rules,pvp):1):elementMultiplier(attackElem,defElem,rules,{boss:!!e.boss});
    const resonance=isSkill&&!petHit?consumeResonance(this,st):null;
    if(affinity!==1&&emitAffinityFx(this,e,affinity>1?'advantage':'weak',attackElem,defElem))this.spawnText(e.x,e.y-48,affinity>1?'KHẮC HỆ':'BỊ KHẮC',affinity>1?'#ffe7a4':'#aebcca');
    if(isSkill&&!petHit&&advancedRules(rules).enabled&&rootType(this.profile)==='variant'&&attackElem===this.profile.lingGen)emitAffinityFx(this,e,'variant',attackElem,defElem,this.profile.lingGenVariant);
    let dmg = hitDamage(rawDmg,st,e,{crit:isCrit,combo:petHit?0:this.combo,variance:.94+Math.random()*.12,affinity,resonance:resonance?.damage||0,pvp});
    if(resonance){
      emitAffinityFx(this,e,'resonance',resonance.a,resonance.b);
      if(resonance.hp)this.player.hp=Math.min(st.maxHp,this.player.hp+Math.round(st.maxHp*resonance.hp));
      if(resonance.mp)this.player.mp=Math.min(st.maxMp,this.player.mp+Math.round(st.maxMp*resonance.mp));
      this.spawnRing(e.x,e.y-8,ELEMENTS[resonance.a].color,46);
      this.spawnRing(this.player.x,this.player.y-8,ELEMENTS[resonance.b].color,38);
      this.spawnText(this.player.x,this.player.y-55,resonance.name,'#ffdf9b',true);
      this.onLootLog(resonance.name+' · Cộng hưởng Song Binh');
    }
    if(!petHit){this.combo = Math.min(99, (this.combo || 0)+1);this.comboTimer = 3.5;}
    this.effects.push({type:'impact',x:e.x,y:e.y-8,color:petHit?(ELEMENTS[attackElem]?.color||'#8fe1c0'):isCrit?'#ffe69c':st.weapon.color,radius:isCrit?35:23,life:.26,maxLife:.26});
    if (isCrit) this.shake = Math.max(this.shake, 4);
    if(!petHit&&progressionFor(this.profile)&&isSkill&&st.elementCastSerial&&!(this._studyMasteryCasts??=new Set()).has(st.elementCastSerial)){this._studyMasteryCasts.add(st.elementCastSerial);if(this._studyMasteryCasts.size>128)this._studyMasteryCasts.delete(this._studyMasteryCasts.values().next().value);addWeaponHit(this.profile,st.weapon.id);practiceStudy(this.profile,st.studySkillId);}
    this.noteMusicCombat(e);
    dmg=encounterDamage(this,e,dmg,{isSkill,source});
    const beforeRaidHp=e.hp; e.hp -= dmg;logRaidDamage(this,e,source,beforeRaidHp);recordGuildContestHit(this,e,source,beforeRaidHp);
    if(advanceEncounter(this,e)&&e._encounter?.phase===3)sound.playBoss?.(e,'rage',this.player);
    e.hitFlash = 0.16;
    if (!petHit && isSkill && st.lifesteal > 0) {
      const leach = Math.max(4, Math.round(dmg * st.lifesteal * (pvp?.heal||1)));
      this.player.hp = Math.min(st.maxHp, this.player.hp + leach);
    }
    sound.playHit(isCrit);
    if(onDamageText)onDamageText(dmg,isCrit);
    else this.spawnText(
      e.x + (Math.random() * 18 - 9),
      e.y - 26,
      isCrit ? `${formatNumber(dmg)}!` : `${formatNumber(dmg)}`,
      isCrit ? '#ffd95e' : '#ffffff',
      isCrit
    );

    if (e.hp > 0 && !this.trial && !this.arenaMatch && !this.zone?.instance && !this.zone?.safe) {
      syncEnemyState(e, { force: false, targetX: this.player.x, targetY: this.player.y });
    }
    if (e.hp <= 0) {
      e.hp = 0;
      e.dead = true;
      e.deathAnim = .7;
      if(e.boss)sound.playBoss?.(e,'death',this.player);
      e.cast = null;
      e.respawn = this.trial ? 9999 : e.boss ? 14 : 3.2;
      if(countGuildInvader(this,e)||defeatGuildContestEnemy(this,e)){this.onHudSync?.();return;}
      if(encounterAddDefeated(this,e)){this.spawnBurstShards(e.x,e.y-10,'#a7ded6',4,0,Math.PI*2);this.onHudSync?.();return;}
      clearEncounterAdds(this,e);
      if(this.trial?.worldRaid?.bossId===e.id){finishSectBattle(this,finishRaid(this,'victory'));this.finishDungeonAtmosphere();this.trial=null;this.autoHunt=false;this.onAlert('Boss đã bị tiêu diệt · xem kết quả tranh đoạt (thưởng mô phỏng).');this.onHudSync();return;}
      if(e.studioMonster){const d=e.studioMonster.animation?.clips.death;e.deathAnim=d?d.frames.length/d.fps:.7;e.respawn=Math.max(e.studioMonster.respawn,e.deathAnim);}
      if (!this.trial && !this.arenaMatch && !this.zone?.instance && !this.zone?.safe) {
        syncEnemyState(e, { force: true });
      }
      if(e.thunderBoss){
        const t=this.trial;
        if(t?.mode==='thunder'){
          let rewarded=false;
          if(!t.preview){
            const old=this.profile.eventBoard?JSON.parse(JSON.stringify(this.profile.eventBoard)):null;
            if(recordEventProgress(this.profile,'boss')){
              rewarded=this.profile._studioSandbox===true||saveProfile(this.profile)===true;
              if(!rewarded)this.profile.eventBoard=old;
            }
          }
          this.finishDungeonAtmosphere();t.clearDelay=2.3;t.timer=Math.max(t.timer,3);
          this.autoHunt=false;this.spawnRing(e.x,e.y,'#eedcff',125);sound.playBreakthrough();
          this.onAlert(t.preview?'Đã hạ Thiên Lôi Yêu Vương · kiểm thử, không thưởng.':rewarded?'Đã hạ Thiên Lôi Yêu Vương! Nhận thưởng tại Thiên Cơ Lệnh.':'Đã hạ boss nhưng không lưu được chiến tích hoặc hết giờ sự kiện.');
          this.onHudSync();
        }
        return;
      }
      this.profile.kills += 1;
      if(!this.trial&&!this.arenaMatch)studioQuestProgress(this,'kill',e.catalogId);
      if(!this.trial&&!this.arenaMatch) {
        const discovery=recordChronicleKill(this.profile,this.zone,e,Date.now(),st.cp);
        if(discovery?.first)this.onLootLog(`Yêu Phổ: ${discovery.entry.name}`);
        const wid=st.weapon.id,n=recordManualBoss(this.profile,this.zone,e,Date.now(),wid);
        if(n)this.onLootLog(`+${n} Tàn trang · ${MANUALS[wid].name}`);
        for(const name of recordStudyKill(this.profile,this.zone,e,wid))this.onLootLog('+1 Tàn trang · '+name);
        recordQuestHubEvent(this.profile, e.boss ? 'boss' : 'kill', this.zone?.id);
        if(!this.zone.safe&&!this.zone.instance&&!e.isArenaRival)for(const title of recordCityOrder(this.profile,e.boss?'boss':'kill',this.zone.id))this.onLootLog('Hoàn thành mục tiêu: '+title);
        if (this.autoHunt && this.autoFarmMode) this._farmKills = (this._farmKills || 0) + 1;
      }
      if(!this.arenaMatch&&petExperience(this.profile,e.boss))this.onLootLog("Linh Sủng tăng cấp!");
      if(this.zone.frontier){this.profile.beastKills ||= {};this.profile.beastKills[e.kind]=(this.profile.beastKills[e.kind]||0)+1;}
      trackDaily(this.profile, 'kills', 1);
      if(!this.trial&&!this.arenaMatch&&!this.zone.safe&&!this.zone.instance){
        recordEventProgress(this.profile,'hunt');
        // Thiên Lôi chỉ ghi nhận từ phụ bản sự kiện riêng.
      }
      if (this.profile.sect?.id) {
        const sc = addSectContribution(this.profile, e.boss ? 8 : 1);
        if (sc.leveled) this.onLootLog(`Tông Môn thăng lên Lv.${sc.level}!`);
      }
      const rates=(!this.trial&&!this.arenaMatch&&!this.zone.instance&&!this.zone.safe)?(this.profile._studioSandbox&&this.studioContent?contentRates(this.studioContent):eventRates(this.gameOps)):{xp:1,jade:1,loot:1};
      const xpReward=Math.round(e.xp*rates.xp);
      this.profile.xp += xpReward;
      sound.playPickup();
      this.spawnBurstShards(e.x, e.y - 10, '#8bf7eb', 8, 0, Math.PI * 2);
      this.spawnText(e.x, e.y - 42, `+${formatNumber(xpReward)} Tu Vi`, '#8bf7eb');
      // Chia EXP & Nguyên Bảo/nguyên liệu Boss cho thành viên Tổ Đội cùng map (tuyệt đối KHÔNG rơi Linh Ngọc)
      const goldDrop = e.jade > 0 ? Math.max(1, Math.round(e.jade * rates.jade)) : 0;
      if (e.boss && !this.trial && !this.arenaMatch && !this.zone.instance && !this.zone.safe) {
        const forgeMap = forgeBossRewards(this.zone);
        const firstForgeEntry = Object.entries(forgeMap)[0];
        publishBossDrop({
          bossName: e.name,
          xp: xpReward,
          nguyenBao: goldDrop,
          itemId: firstForgeEntry ? firstForgeEntry[0] : '',
          amount: firstForgeEntry ? firstForgeEntry[1] : 0,
          byName: this.profile.name || 'Đạo Hữu'
        });
      }

      // Spawn physical bouncing loot drops on the ground!
      const dropBonus = (this.getCurrentWeather && this.getCurrentWeather().dropBonus) || 0;
      if (goldDrop > 0) this.spawnDrop({ x: e.x, y: e.y, kind: 'nguyenBao', amount: goldDrop });
      const wNowLoot=this.getCurrentWeather?this.getCurrentWeather():null;
      const isNightLoot=this.zone.studio?.dayNight==='day'?false:this.zone.studio?.dayNight==='night'?true:Boolean(this.isNight);
      this._studioKillCounts||={};
      this._studioLootState||={pity:{},daily:{}};
      const killKey=this.zone.id+'|'+(e.catalogId||e.kind);
      const isFirstStudioKill=!this._studioKillCounts[killKey];
      const dayKey=new Date(Date.now()+7*3600*1000).toISOString().slice(0,10);
      const weaponLoot=equipmentRules(this.profile)?.weaponLoot;
      const weaponCtx=weaponDropContext(this.zone,e,this.trial,this.arenaMatch,DUNGEON_MODES[this.trial?.difficulty]?.realm??0);
      const gearOpts={excludeWeapon:!!(weaponLoot?.enabled&&weaponCtx),rules:equipmentRules(this.profile),context:{realm:weaponCtx?.realm??this.zone.realmTier??this.zone.realm??0,mapId:this.zone.id,monsterId:e.catalogId||e.kind,boss:!!e.boss,safe:!!this.zone.safe}};
      const studioRolls=rollStudioLoot(this.zone.studio?.loot,e.catalogId,Math.random,rates.loot||1,{realmIdx:this.profile.realmIdx||0,weatherId:wNowLoot?.id||'',isNight:isNightLoot,isFirstKill:isFirstStudioKill,dayKey,dropBonus,state:this._studioLootState});
      this._studioKillCounts[killKey]=(this._studioKillCounts[killKey]||0)+1;
      if(studioRolls!==null&&!this.trial&&!this.arenaMatch&&!this.zone.safe){
        studioRolls.forEach((r,i)=>{const x=e.x+(i%3-1)*18,y=e.y+Math.floor(i/3)*18;if(r.kind==='gear')this.spawnDrop({x,y,kind:'gear',gear:rollGear(Math.max(1,Math.floor(e.lv/2)),r.rarity??null,gearOpts)});else if(this.profile._studioSandbox&&this.studioContent?.items[r.itemId]?.type==='equipment')this.spawnDrop({x,y,kind:'gear',gear:studioGear(this.studioContent.items[r.itemId])});else this.spawnDrop({x,y,kind:'item',itemId:r.itemId,amount:r.amount});});
      } else if (this.zone.expansion && e.lootTableId) {
        const firstKill = e.boss && this.profile.beastKills?.[e.kind] === 1;
        const rolls = rollNextLoot(e.lootTableId, { firstKill, dropBonus });
        let spread = 0;
        for (const r of rolls) {
          const ox = (spread % 3 - 1) * 18;
          const oy = Math.floor(spread / 3) * 18;
          spread++;
          if (r.kind === 'gear') {
            const gear = rollGear(Math.max(1, Math.floor(e.lv / 2)), r.rarity,gearOpts);
            this.spawnDrop({ x: e.x + ox, y: e.y + oy, kind: 'gear', gear });
          } else {
            this.spawnDrop({ x: e.x + ox, y: e.y + oy, kind: 'item', itemId: r.itemId, amount: r.amount });
          }
        }
        if (firstKill) this.onLootLog('Lần đầu chinh phục ' + e.name + ' · Bảo rương Tiên Lộ!');
      } else {
        if (e.boss || Math.random() < (0.45 + dropBonus)) {
          const gear = rollGear(Math.max(1, Math.floor(e.lv / 2)), e.boss ? (this.zone.spirit?3:2) + Math.floor(Math.random() * 2) : null,gearOpts);
          this.spawnDrop({ x: e.x, y: e.y, kind: 'gear', gear });
        }
        if(this.zone.spirit&&e.boss){
          this.spawnDrop({x:e.x-18,y:e.y,kind:'item',itemId:'iron',amount:3});
          this.spawnDrop({x:e.x+18,y:e.y,kind:'item',itemId:'sand',amount:2});
          if(this.profile.beastKills[e.kind]===1){this.spawnDrop({x:e.x,y:e.y+22,kind:'item',itemId:'chest',amount:1});this.onLootLog('Lần đầu chinh phục '+e.name+' · Bảo rương Linh Giới!');}
        }
        if(e.boss&&!this.trial){
          for(const [itemId,amount] of Object.entries(forgeBossRewards(this.zone)))this.spawnDrop({x:e.x,y:e.y,kind:'item',itemId,amount});
        }
        if (e.boss || Math.random() < 0.35) {
          const itemId = e.boss ? 'feather' : Math.random() < 0.7 ? 'hpPot' : 'feather';
          this.spawnDrop({ x: e.x, y: e.y, kind: 'item', itemId, amount: 1 });
        }
      }

      if(weaponLoot?.enabled&&weaponCtx){
        this.profile.weaponDropPity||={};
        const t=rollWeaponLoot(weaponLoot,weaponCtx,this.profile.dualWeapons||[this.profile.weaponId],this.profile.weaponDropPity);
        if(t){const gear=rollGear(Math.max(1,Math.floor(e.lv/2)),t.rarity,{template:t});this.spawnDrop({x:e.x+20,y:e.y+10,kind:'gear',gear});}
      }

      const qKind = e.kind === 'bear' && e.boss ? 'bearBoss' : e.kind;
      const qRes = this.trial ? null : advanceQuestProgress(this.profile, qKind,this.zone.id);
      this.completeQuest(qRes);

      // Check Trial Clear (Trấn Ma Tháp / Yêu Vương)
      if (this.trial && this.enemies.every((x) => x.dead)) {
        if (this.trial.mode === 'dungeon') {
          const t = this.trial;
          if (t.wave < DUNGEON.waves.length-1) {
            t.wave++;
            t.waveDelay = 1.8;
            this.player.hp = Math.min(st.maxHp,this.player.hp+st.maxHp*.18);
            this.player.mp = Math.min(st.maxMp,this.player.mp+st.maxMp*.24);
            this.onAlert('Hoàn thành đợt! Chuẩn bị đợt '+(t.wave+1)+'/3.');
          } else {
            const difficulty=DUNGEON_MODES[t.difficulty]||DUNGEON_MODES.normal, mult=difficulty.reward;
            const d=normalizeDepth(this.profile);d.dungeonClears[t.difficulty||"normal"]=(d.dungeonClears[t.difficulty||"normal"]||0)+1;
            const dungeonGold = DUNGEON.reward.jade * mult;
            this.profile.nguyenBao = (this.profile.nguyenBao || 0) + dungeonGold;
            this.profile.items.iron = (this.profile.items.iron||0)+DUNGEON.reward.iron*mult;
            this.profile.items.sand = (this.profile.items.sand||0)+DUNGEON.reward.sand*mult;
            this.profile.dungeonClears = (this.profile.dungeonClears||0)+1;
            recordChronicleActivity(this.profile,'dungeon',1,Date.now(),st.cp);
            if(recordLineageClear(this.profile,'dungeon'))this.onLootLog('+1 Ấn Truyền Thừa · Cổ Mộ');
            this.autoHunt = false;
            this.finishDungeonAtmosphere();this.trial = null;
            saveProfile(this.profile);
            sound.playBreakthrough();
            this.onAlert('Vượt Cổ Mộ Tàng Kiếm · '+difficulty.name+'! +'+formatNumber(dungeonGold)+' Nguyên Bảo, +'+DUNGEON.reward.iron*mult+' Thiết, +'+DUNGEON.reward.sand*mult+' Sa.');
          }
        } else if (this.trial.mode === 'tower') {
          const cleared = this.trial.floor;
          this.profile.towerFloor = cleared + 1;
          this.profile.items.iron = (this.profile.items.iron || 0) + 1;
          trackDaily(this.profile, 'tower', 1);
          recordEventProgress(this.profile,'tower');
          recordChronicleActivity(this.profile,'tower',1,Date.now(),st.cp);
          if (this.profile.sect?.id) {
            const sc = addSectContribution(this.profile, 10);
            if (sc.leveled) this.onLootLog(`Tông Môn thăng lên Lv.${sc.level}!`);
          }
          this.player.hp = Math.min(st.maxHp, this.player.hp + Math.round(st.maxHp * 0.3));
          this.player.mp = Math.min(st.maxMp, this.player.mp + Math.round(st.maxMp * 0.3));
          this.finishDungeonAtmosphere();this.trial = null;
          sound.playBreakthrough();
          this.onAlert(`Vượt Trấn Ma Tháp Tầng ${cleared}! (+1 Huyền Thiết, hồi 30% Sinh/Linh Lực)`);
        } else if (this.trial.mode === 'worldboss') {
          recordChronicleActivity(this.profile,'worldboss',1,Date.now(),st.cp);
          if(recordLineageClear(this.profile,'worldboss'))this.onLootLog('+1 Ấn Truyền Thừa · Yêu Vương');
          this.profile.items.iron = (this.profile.items.iron || 0) + 3;
          this.profile.items.sand = (this.profile.items.sand || 0) + 2;
          this.finishDungeonAtmosphere();this.trial = null;
          sound.playBreakthrough();
          this.onAlert('Hạ gục Yêu Vương Phụ Giang Huyền Ngoan! (+3 Huyền Thiết, +2 Minh Văn Sa)');
        }
      }
      this.onHudSync();
    }
  }

  spawnRing(x, y, color, radius) {
    if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(radius)||radius<=0)return;
    this.effects.push({ type: 'ring', x, y, color, radius, life: 0.34, maxLife: 0.34 });
  }

  spawnDrop({ x, y, kind, gear = null, itemId = null, amount = 1 }) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 45 + Math.random() * 55;
    this.drops.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      z: 6,
      vz: 145 + Math.random() * 55,
      age: 0,
      kind,
      gear,
      itemId,
      amount
    });
  }

  collectDrop(d) {
    sound.playPickup();
    if (d.kind === 'nguyenBao' || d.kind === 'jade') {
      this.profile.nguyenBao = (this.profile.nguyenBao || 0) + d.amount;
      this.spawnText(this.player.x, this.player.y - 36, `+${formatNumber(d.amount)} Nguyên Bảo`, '#ffd95e', false, 'loot');
      this.onLootLog(`Nhặt: Nguyên Bảo +${formatNumber(d.amount)}`);
    } else if (d.kind === 'gear' && d.gear) {
      const cap = this.profile.bagCapacity || 60;
      if(this.profile.bag.length>=cap&&(this.autoFarmMode||this._farmBagPaused||d.farmBlocked||d.gear.rarityIdx>=2)){
        if(this.autoFarmMode&&ensureAutoFarm(this.profile).autoSalvage)salvageFarmJunk(this.profile);
        if(this.profile.bag.length>=cap){
          d.farmBlocked=true;if(!this._farmBagPaused){this._farmBagPaused=true;this.toggleAutoHunt(false);this.onAlert?.('Túi đồ đầy! Hãy dọn túi để nhặt.');}
          return false;
        }
      }
      if (this.profile.bag.length < cap) {
        this._farmBagPaused=false;this.profile.bag.push(d.gear);
        this.spawnText(this.player.x, this.player.y - 40, d.gear.name, '#ffe280', d.gear.rarityIdx >= 2, 'loot');
        this.onLootLog(`Nhặt trang bị: ${d.gear.name} [${d.gear.rarityName}]`);
      } else {
        const salvage=calcSalvageSilver(d.gear);
        this.profile.nguyenBao = (this.profile.nguyenBao || 0) + salvage;
        this.onLootLog('Túi đầy, tự động phân giải +'+formatNumber(salvage)+' Nguyên Bảo');
      }
    } else if (d.kind === 'item') {
      this.profile.items[d.itemId] = (this.profile.items[d.itemId] || 0) + d.amount;
      const itemLabels = {
        feather: 'Vũ Linh',
        hpPot: 'Hồi Xuân Đan',
        hpPotMid: 'Trung Ho\u00e0n \u0110an',
        mpPot: 'Hồi Linh Đan',
        iron: 'Huyền Thiết',
        sand: 'Minh Văn Sa',
        chest: 'Bảo Rương'
      };
      studioQuestProgress(this,'collect',d.itemId,d.amount);
      const label = (this.profile._studioSandbox?this.studioContent?.items[d.itemId]?.name:null) || FORGE_MATERIALS[d.itemId]?.name || itemLabels[d.itemId] || 'Vật Phẩm';
      this.spawnText(this.player.x, this.player.y - 36, `+${d.amount} ${label}`, '#7effb0', false, 'loot');
      this.onLootLog(`Nhặt: ${label} +${d.amount}`);
    }
    this.onHudSync();
  }

  startAutoFarm(zoneChoice = null) {
    if (this.trial || this.tribulation || this.arenaMatch || this.zone.arena || this.zone.instance || this.player.defeatTimer > 0) {this.onAlert?.('Không thể Auto Farm trong hoạt động đặc biệt.');return false;}
    const targetZone = resolveAutoFarmZone(this, zoneChoice);
    if (!targetZone) {this.onAlert?.('Chưa có bản đồ phù hợp với cảnh giới và lực chiến hiện tại.');return false;}
    if(this.player.hp<computeStats(this.profile).maxHp*FARM_RETREAT_HP){this.onAlert?.('Sinh lực quá thấp. Hãy hồi phục trước khi farm.');return false;}
    this.toggleAutoHunt(false);
    this._farmKills=0;this._lastAutoDualSwitch=this.time;this._farmBagPaused=false;
    if (this.zone.id !== targetZone) return this.startAutoTravel(targetZone, { autoFarm: true });
    this.toggleAutoHunt(true);
    this.autoFarmMode = true;
    this.onLootLog?.('Bắt đầu Auto Farm Quái tại '+(this.zone.name||targetZone)+'!');
    this.onHudSync?.();
    return true;
  }

  spawnCrescent(x, y, angle, color, radius = 32) {
    this.effects.push({ type: 'crescent', x, y, angle, color, radius, life: 0.24, maxLife: 0.24 });
  }

  spawnBurstShards(x, y, color, count, baseAngle = 0, spread = Math.PI * 2) {
    for (let i = 0; i < count; i++) {
      const a = baseAngle + (Math.random() - 0.5) * spread;
      const spd = 110 + Math.random() * 140;
      this.effects.push({
        type: 'shard',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        size: 4 + Math.random() * 3,
        life: 0.28 + Math.random() * 0.14,
        maxLife: 0.42
      });
    }
  }

  spawnText(x, y, text, color = '#fff', big = false, kind = 'combat') {
    const entry={ x, y, text, color, big, kind, life: 0.85, vy: -34 };
    this.texts.push(entry);
    return entry;
  }

  feedbackPowerGain(ev){
    const p=this.player,fmt=formatNumber;
    this.effects.push({type:'powerGain',x:p.x,y:p.y-8,color:'#ffdf83',life:1.35,maxLife:1.35});
    for(let i=0;i<8;i++){const a=i*Math.PI*2/8;this.effects.push({type:'shard',x:p.x+Math.cos(a)*13,y:p.y+Math.sin(a)*6-4,vx:Math.cos(a)*(16+i%3*6),vy:-26-Math.random()*24,color:i%3?'#ffe5a3':'#8ae5bf',size:2+i%2,life:.85,maxLife:.85});}
    this.texts.push({x:p.x,y:p.y-55,text:`+${fmt(ev.delta)} Lực Chiến`,color:'#fff1bb',big:true,powerGain:true,life:1.85,vy:-22});
    sound.playPowerGain();this.onPowerGain?.(ev);
  }

  bossEncounterReport(){return encounterReport(this);}
  startRaidContest(id,mapId=null){
    if(this.profile?._studioSandbox!==true||this.trial||this.tribulation||(mapId&&(!ZONES[mapId]||ZONES[mapId].safe||ZONES[mapId].instance)))return false;
    this.startWorldBossChallenge(true);if(!this.trial)return false;
    if(mapId){const boss=this.enemies.find(e=>e.boss),trial=this.trial;if(mapId!==this.zone.id){this.loadZone(mapId,true);this.trial=trial;}const anchor=this.enemies.find(e=>e.boss)||{x:this.zone.w*.5,y:this.zone.h*.3},field=this.terrainField('walk');const p=field.nearest(anchor,22)||anchor;Object.assign(boss,{x:p.x,y:p.y,homeX:p.x,homeY:p.y});const playerPos=field.nearest({x:p.x,y:p.y+135},16)||p;this.player.x=playerPos.x;this.player.y=playerPos.y;this._spiritArrival=null;this.enemies=[boss];this.herbs=[];this.snapCamera();}
    const started=attachRaid(this,id,computeStats(this.profile));if(started)this.onAlert(this.trial.worldRaid.spec.name+' giáng thế tại '+this.zone.name+'! Né vùng nguy hiểm và phối hợp đội.');return started;
  }
  worldRaidReport(){return raidReport(this);}
  dungeonAtmosphereFrame(){if(!this.trial&&!this._dungeonDirector?.key)return null;this._dungeonDirector??=new DungeonAtmosphereDirector();return this._dungeonDirector.update(this.zone,this.trial,this.enemies||[],this.player,this.time);}
  finishDungeonAtmosphere(){this._dungeonDirector??=new DungeonAtmosphereDirector();this._dungeonDirector.finish(this.trial,this.time);this._musicNext=0;}
  visualWeatherState(atmosphere=this.dungeonAtmosphereFrame()){return blendDungeonWeather(resolveVisualWeather(this.zone,{index:this.weatherIdx,remaining:this.weatherTimer,weather:this.getCurrentWeather()}),atmosphere);}
  daylightState(atmosphere=this.dungeonAtmosphereFrame()){return blendDungeonDaylight(dayLightAt(this.zone,{index:this.weatherIdx,remaining:this.weatherTimer,nightFlag:this.isNight,weather:this.getCurrentWeather()}),atmosphere);}

  getCurrentWeather() {
    return WEATHER_CYCLE.find(w=>w.id===this.zone?.studio?.weather) || WEATHER_CYCLE[this.weatherIdx] || WEATHER_CYCLE[0];
  }

  getNextWeather() {
    return WEATHER_CYCLE[(this.weatherIdx + 1) % WEATHER_CYCLE.length];
  }

  noteMusicCombat(e){this._musicCombatAt=this.time;if(e?.boss){this._musicBoss=e;this._musicBossAt=this.time;}}
  updateMusicState(){if(this.time<(this._musicNext||0))return;this._musicNext=this.time+.35;const b=this._musicBoss;const near=b&&!b.dead&&Math.hypot(b.x-this.player.x,b.y-this.player.y)<660;
    const atmosphere=this.dungeonAtmosphereFrame();sound.updateMusic?.(atmosphere?.musicZone||this.zone,{trialMode:atmosphere?.musicMode,now:this.time,combatAt:this._musicCombatAt,bossAt:this._musicBossAt,bossAlive:!!near,rage:b?.phase===2,tribulation:!!this.tribulation,resultUntil:this._musicResultUntil,result:this._musicResult,realm:this.profile.realmIdx+(this.tribulation?1:0),defeated:this.player.defeatTimer>0,arena:!!this.arenaMatch});}
  update(dt) {
    if(!Number.isFinite(dt)||dt<=0||(this.pauseForSceneArt&&this.sceneArt?.pending))return;
    this._frameDt = Math.min(0.05, Math.max(0.001, dt || 1 / 60));
    this.time += dt;
    tickGuildDefense(this,dt);tickGuildContest(this,dt);
    this.updateMusicState();
    this._dualComboTimer = Math.max(0, (this._dualComboTimer || 0) - dt);
    this._dualComboCd = Math.max(0, (this._dualComboCd || 0) - dt);
    this._dualSynergyCd = Math.max(0, (this._dualSynergyCd || 0) - dt);
    this._mountSkillCd = Math.max(0, (this._mountSkillCd || 0) - dt);
    this._wingSkillCd = Math.max(0, (this._wingSkillCd || 0) - dt);
    this._wingBuffTimer = Math.max(0, (this._wingBuffTimer || 0) - dt);
    this.tickArenaMatch(dt);
    if (this.tickQuestFlight(dt)) {
      tickPet(this,null,dt,{suppress:true});
      updatePetMotion(this,dt);
      return;
    }
    this.syncMovementCollision();
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.weatherTimer = 90;
      this.weatherIdx = (this.weatherIdx + 1) % WEATHER_CYCLE.length;
      if (this.weatherIdx === 0 || this.weatherIdx === 2) this.isNight = !this.isNight;
      const wNow = this.getCurrentWeather();
      this.onLootLog(`Thiên tượng chuyển sang: ${wNow.name} (${wNow.buffDesc})`);
    }
    const wNow = this.getCurrentWeather();
    const st = computeStats(this.profile);
    const powerEvent=this.powerTracker?.observe(st.cp,this.time);if(powerEvent)this.feedbackPowerGain(powerEvent);
    this.gearPrompts?.scan(this.profile,this.time);
    st.moveSpd = Math.round(st.moveSpd * wNow.spdMult * ((this._wingBuffTimer || 0) > 0 ? 1.35 : 1));
    const comboMult = (this._dualComboTimer || 0) > 0 ? 1.18 : 1;
    st.atk = Math.round(st.atk * wNow.atkMult * comboMult);
    st.skillDmgMult *= wNow.skillMult * comboMult;
    st.crit = Math.min(80, st.crit + wNow.critAdd);
    this._guardTalisman=Math.max(0,(this._guardTalisman||0)-dt);
    this._strikeTalisman=Math.max(0,(this._strikeTalisman||0)-dt);

    if(this.profile._studioSandbox){tickStudioPlayer(this,dt,st);tickStudioPlayerAnimation(this,dt);}
    // Cooldowns
    this.player.atkTimer = Math.max(0, this.player.atkTimer - dt);
    this.player.atkAnim = Math.max(0, this.player.atkAnim - dt * 3.3);
    if (this.player._bowBasic) {
      this.player._bowBasic.age += dt;
      if (this.player._bowBasic.age >= this.player._bowBasic.holdDur) {
        this.player._bowBasic = null;
      }
    }
    this.player.dashCd = Math.max(0, this.player.dashCd - dt);
    this.player.invuln = Math.max(0, this.player.invuln - dt);
    this.player.hitTimer = Math.max(0, this.player.hitTimer - dt);
    for(const id of Object.keys(this.skillCooldowns)){const remaining=this.skillCooldowns[id]-dt;if(remaining<=0)delete this.skillCooldowns[id];else this.skillCooldowns[id]=remaining;}
    for(const timer of ['stunTimer','silenceTimer','freezeTimer'])if(this.player[timer]>0)this.player[timer]=Math.max(0,this.player[timer]-dt);
    this.shake = Math.max(0, this.shake - dt * 20);
    this._visualHitstop = Math.max(0, (this._visualHitstop || 0) - dt);
    this.player.castLock = Math.max(0,(this.player.castLock||0)-dt);
    if(this.testOptions&&isAdminTestMode()){
      if(this.testOptions.god){this.player.hp=st.maxHp;this.player.invuln=.35;this.player.defeatTimer=0;}
      if(this.testOptions.energy)this.player.mp=st.maxMp;
      if(this.testOptions.cooldowns){this.clearSkillCooldowns();this.player.dashCd=0;}
    }
    this.comboTimer = Math.max(0,this.comboTimer-dt);
    if (!this.comboTimer) this.combo=0;

    if (this.player.defeatTimer > 0) {
      if(this.moveTarget?.landingGuide)this.moveTarget=null;
      if(this.tribulation)this.cancelTribulation();
      this.player.defeatTimer = Math.max(0, this.player.defeatTimer - dt);
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.isMoving = false;
      if (this.player.defeatTimer <= 0) {
        const homeId = this.getHomeCityId();
        const homeName = ZONES[homeId]?.name || 'Làng Thê Hà';
        this.player.hp = st.maxHp;
        this.player.mp = st.maxMp;
        const failedTrial=!!this.trial;this.returnToCity(homeId);if(failedTrial){this._musicResult='fail';this._musicResultUntil=this.time+5;this._musicNext=0;}
        this.onAlert(`Trọng thương! Đã được truyền tống về ${homeName}.`);
      }
      tickPet(this,st,dt,{suppress:true});
      updatePetMotion(this,dt);
      return;
    }

    // Natural regen / Meditation (boosted by Spirit Rain weather)
    const mpRegen = (this.player.meditating ? st.maxMp * 0.14 : 3.5) * wNow.mpRegenMult;
    const hpRegen = (this.player.meditating ? st.maxHp * 0.09 : (this.zone.safe&&!this.guildDefense&&!this.guildContest ? st.maxHp * 0.05 : 2)) * (st.hpRegenMult || 1);
    this.player.mp = Math.min(st.maxMp, this.player.mp + mpRegen * dt);
    this.player.hp = Math.min(st.maxHp, this.player.hp + hpRegen * dt);

    if (this.player.meditating && !this.guildContest) {
      this.player.meditateTick += dt;
      if (this.player.meditateTick >= 1.2) {
        this.player.meditateTick = 0;
        const gain = meditationGainFor(this.profile);
        this.profile.xp += gain;
        this.spawnText(this.player.x, this.player.y - 34, `+${gain} Tu Vi`, '#8bf7eb');
      }
    }

    // Auto-potion (independent HP & MP thresholds, tiers, auto-buy & 3s cooldown)
    this.lastStats = st;
    tickAutoHeal(this, st, dt);
    if ((this.autoHunt&&this.autoFarmMode||this.autoTravel?.autoFarm) && this.player.hp<st.maxHp*FARM_RETREAT_HP) {
      const kills=this._farmKills||0;
      this.returnToCity();this._farmKills=kills;
      this.onLootLog?.('Auto Farm đã dừng: sinh lực thấp. Hãy chuẩn bị trước khi bắt đầu lại.');
      return;
    }

    // Auto-hunt avoids charged boss attacks when dash is available; manual movement stays authoritative.
    if(this.autoHunt && !this.skillAim && this.player.dashCd<=0 && this.player.dashActive<=0 && !this.keys.size && Math.hypot(this.joyVec.x,this.joyVec.y)<.1){
      const threatens=e=>!e.dead&&e.cast&&e.cast.left<.28&&(e.cast.studio?castHits(e.cast,this.player.x,this.player.y):threatHits(e.cast,this.player.x,this.player.y,8));
      const threat=this.enemies.find(e=>e.boss&&threatens(e)) || (this.autoFarmMode&&this.player.hp<st.maxHp*.85?this.enemies.find(threatens):null);
      if(threat){
        const area=threatAreas(threat.cast).sort((a,b)=>Math.hypot(this.player.x-a.x,this.player.y-a.y)-Math.hypot(this.player.x-b.x,this.player.y-b.y))[0];
        const dx=this.player.x-area.x,dy=this.player.y-area.y;
        const angle=threat.cast.studio&&['line','cone'].includes(threat.cast.skill.shape)?threat.cast.angle+Math.PI/2:Math.hypot(dx,dy)>4?Math.atan2(dy,dx):Math.atan2(this.player.y-threat.y,this.player.x-threat.x);
        this.setPlayerOrientation(angle,true); this.triggerDash();
      }
    }
    // Auto-Hunt & Auto-Quest AI
    const manual = Math.hypot(this.joyVec.x,this.joyVec.y)>.08 || [...this.keys].some(k=>['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k));
    if (this.autoHunt && !this.skillAim && !manual && !this.tribulation && this.player.dashActive<=0) {
      const q = getActiveQuest(this.profile);
      const farmCfg = this.autoFarmMode ? ensureAutoFarm(this.profile) : null;
      const hasLivingMobs = this.enemies.some((e) => !e.dead);
      const routePending=!this.autoFarmMode&&this.autoQuestMode&&!this.trial&&(!q||q.targetZone!==this.zone.id);
      // Chỉ tự động dịch chuyển sang map nhiệm vụ khi đang ở thôn an toàn hoặc map hiện tại không có quái (không thoát khỏi thí luyện)
      if(routePending){
        this.moveTarget=null;this.targetEnemyId=null;
        if(this.time>=this.questTravelAt){
          if(q) this.startAutoTravel(q.targetZone, { autoQuest: true });
          else {this.toggleAutoHunt(false);this.onAlert('Hoàn thành toàn bộ Thiên Lộ Phi Thăng!');}
        }
      } else if (!this.autoFarmMode && !this.trial && !this.zone.arena && q && q.targetZone !== this.zone.id && (this.zone.safe || !hasLivingMobs)) {
        this.startAutoTravel(q.targetZone, { autoQuest: true });
      } else if (this.autoFarmMode && this.zone.safe) {
        const destination=resolveAutoFarmZone(this);if(destination)this.startAutoTravel(destination, { autoFarm: true });else{this.toggleAutoHunt(false);this.onAlert?.('Không có bản đồ farm phù hợp.');}
      } else {
        let movingToHerb = false;
        if (!this.autoFarmMode && q && q.targetKind === 'herb' && q.targetZone === this.zone.id) {
          let bestHerb = null;
          let bestHDist = Infinity;
          for (const h of this.herbs) {
            if (h.respawn > 0 || (this.autoSkip.get(h.id)||0)>this.time) continue;
            const hd = Math.hypot(h.x - this.player.x, h.y - this.player.y);
            if (hd < bestHDist) {
              bestHDist = hd;
              bestHerb = h;
            }
          }
          if (bestHerb) {
            this.moveTarget = { x: bestHerb.x, y: bestHerb.y, herbId: bestHerb.id };
            movingToHerb = true;
            this.targetEnemyId = null;
            this.autoTarget = bestHerb.id;
          }
        }

        if (!movingToHerb) {
          const matchQuest = (e) => !this.autoFarmMode && q && q.targetZone === this.zone.id && (e.kind === q.targetKind || (q.targetKind === 'bearBoss' && e.kind==='bear' && e.boss));
          const available = e => (this.autoSkip.get(e.id)||0)<=this.time && farmTargetAllowed(farmCfg,e);
          const preferred = farmCfg?.targetMode === 'boss'
            ? (this.findTarget(9999, e => available(e) && e.boss)||this.findTarget(9999,e=>available(e)&&(e.catalogRole==='elite'||e.role==='elite')))
            : (q && q.targetZone === this.zone.id && !this.autoFarmMode ? this.findTarget(9999, e=>available(e)&&matchQuest(e)) : null);
          // Avoid seeking targets beside a living boss when normal-only farming.
          let target=preferred||this.findTarget(9999,available);
          if(farmCfg?.targetMode==='normal'&&target){
            const bosses=this.enemies.filter(e=>e.boss&&!e.dead);
            const crowded=e=>bosses.some(b=>Math.hypot(e.x-b.x,e.y-b.y)<(b.studioMonster?.aggro||295)+50);
            if(crowded(target)){
              const safer=this.findTarget(9999,e=>available(e)&&!crowded(e));
              if(safer)target=safer;
            }
          }
          if (target) {
            this.targetEnemyId = target.id;
            const dist = Math.hypot(target.x - this.player.x, target.y - this.player.y);
            const sameTarget = this.autoTarget === target.id;
            this.autoTarget = target.id;
            const chaseRange = st.weapon.range * (sameTarget && this.autoFighting ? .98 : .82);
            if (dist > chaseRange) {
              this.autoFighting = false;
              this.moveTarget = { x: target.x, y: target.y };
            } else {
              this.moveTarget = null;
              this.autoFighting = true;
              this.player.vx = 0; this.player.vy = 0;
              this.setPlayerOrientation(Math.atan2(target.y - this.player.y, target.x - this.player.x), true);
              if (farmCfg?.autoSwitchDual && (this.time - (this._lastAutoDualSwitch || 0)) >= 12.5 && (this.profile.elementState?.resonanceCd || 0) <= this.time) {
                this._lastAutoDualSwitch = this.time;
                this.switchDualSlot();
                return; // Refresh stats after switching.
              }
              if (farmCfg?.autoSalvage && (this.profile.bag?.length || 0) >= (this.profile.bagCapacity || 60) - 2) {
                salvageFarmJunk(this.profile);
              }
              const readySkill = farmCfg?.useSkills===false ? undefined : Array.from({length:SLOT_COUNT},(_,idx)=>{
                const raw=skillAtSlot(this.profile,idx);
                if(!raw||farmCfg&&!farmCfg.autoSwitchDual&&studyOwner(this.profile,raw)!==this.profile.weaponId)return null;
                const info=this.skillAimInfo(idx);if(!info)return null;
                const sk=info.skill,support=sk.type==='heal'||sk.form==='guard';
                if(support&&this.player.hp>=st.maxHp*.72)return null;
                const spec=aimSpec(sk,info.slotIdx);
                if(!support&&dist>(farmCfg?spec.range:(sk.radius||st.weapon.range)+75))return null;
                if(farmCfg&&!support&&['self','chain'].includes(spec.form)&&dist>spec.radius)return null;
                const point=farmCfg?{x:target.x,y:target.y}:null;
                const center=['self','chain'].includes(spec.form)?this.player:target;
                // Count nearby legal targets, not merely the highest tooltip power.
                const hits=farmCfg&&['self','point','chain'].includes(spec.form)?Math.max(1,Math.min(5,this.enemies.filter(e=>!e.dead&&farmTargetAllowed(farmCfg,e)&&Math.hypot(e.x-center.x,e.y-center.y)<=spec.radius).length)):1;
                const efficiency=1+(sk.mp||0)/Math.max(1,this.player.mp)*2;
                return {idx,point,score:support?10000:(sk.power||1)*hits/efficiency};
              }).filter(Boolean).sort((a,b)=>b.score-a.score)[0];
              if (readySkill) this.useSkill(readySkill.idx,readySkill.point);
              else this.useBasicAttack();
            }
          } else {
            this.moveTarget = null; this.autoTarget = null; this.targetEnemyId = null; this.autoFighting = false;
          }
        }
      }
    }

    const movementField=this.syncMovementCollision();
    // Smooth 8-Way Movement Physics
    let ix = this.joyVec.x;
    let iy = this.joyVec.y;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;

    if (Math.hypot(ix, iy) > 0.1) {
      if (this.autoTravel) this.stopAutoTravel('Đã dừng tự di chuyển.');
      this.moveTarget = null;
      this._guidedLandingArrival=null;
      this.player.meditating = false;
    }

    let desiredVx = 0;
    let desiredVy = 0;

    if (this.player.dashActive > 0) {
      this.player.dashActive -= dt;
      desiredVx = this.player.dashVx;
      desiredVy = this.player.dashVy;
      this.player.vx = desiredVx;
      this.player.vy = desiredVy;

      this.player.dashGhostTimer -= dt;
      if (this.player.dashGhostTimer <= 0) {
        this.player.dashGhostTimer = 0.045;
        this.effects.push({
          type: 'afterimage',
          x: this.player.x,
          y: this.player.y + (this._playerPoseMotion?.rideY || 0),
          dashSeconds: this.player.dashActive,
          dashAngle: Math.atan2(this.player.dashVy,this.player.dashVx),
          dirMode: this.player.dirMode,
          facing: this.player.facing,
          aimAngle: this.player.aimAngle,
          life: 0.24,
          maxLife: 0.24
        });
      }
    } else if (this.moveTarget?.landingGuide) {
      const point=this.isFlyingOnSword()?this.resolveGuidedLanding(this.moveTarget):null;
      if(!point){
        this.moveTarget=null;
        this.player.vx=0;this.player.vy=0;
        this.onLootLog('Đã dừng bay. Chưa có điểm hạ cánh ngoài vùng báo đòn ở gần.');
      }else{
        if(point!==this.moveTarget)this.moveTarget={...point,landingGuide:true};
        const dx=point.x-this.player.x,dy=point.y-this.player.y;
        const distance=Math.hypot(dx,dy);
        const speed=Math.min(st.moveSpd,Math.hypot(this.player.vx,this.player.vy)+dt*16*st.moveSpd,distance/dt);
        this.player.vx=distance>0?dx/distance*speed:0;
        this.player.vy=distance>0?dy/distance*speed:0;
      }
    } else {
      if (Math.hypot(ix, iy) > 0.08) {
        const m = Math.hypot(ix, iy);
        desiredVx = (ix / m) * st.moveSpd;
        desiredVy = (iy / m) * st.moveSpd;
      } else if (this.moveTarget) {
        const dx = this.moveTarget.x - this.player.x;
        const dy = this.moveTarget.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          if(!this.navigator || this.navigator.field!==movementField) this.navigator=new Navigator(this.zone,this.obstacles,movementField.mode,movementField);
          const point=this.navigator.next(this.player,this.moveTarget,this.time);
          if(point){
            const px=point.x-this.player.x,py=point.y-this.player.y,pd=Math.hypot(px,py);
            if(pd>1){
              const speed=Math.min(st.moveSpd,pd/Math.max(dt,.08));
              desiredVx=px/pd*speed;desiredVy=py/pd*speed;
            }
          }
        } else {
          this.moveTarget = null;
        }
      }

      const accel = Math.min(1, dt * 16);
      this.player.vx += (desiredVx - this.player.vx) * accel;
      this.player.vy += (desiredVy - this.player.vy) * accel;
    }

    const prevX = this.player.x;
    const prevY = this.player.y;
    const currentField=this.terrainField();
    const nextPosition=currentField.move(this.player,this.player.vx*dt,this.player.vy*dt);
    this.player.x=nextPosition.x;this.player.y=nextPosition.y;
    if(this.moveTarget?.landingGuide&&Math.hypot(this.moveTarget.x-this.player.x,this.moveTarget.y-this.player.y)<.01){
      this.moveTarget=null;
      this.player.vx=0;this.player.vy=0;
      this._guidedLandingArrival={x:this.player.x,y:this.player.y};
      this.onLootLog('Đã tới điểm hạ cánh. Bấm Thu Kiếm khi sẵn sàng.');
    }

    const movedRate = dt > 0 ? Math.hypot(this.player.x - prevX, this.player.y - prevY) / dt : 0;
    // Detect no meaningful progress over time, including circling at an obstacle.
    if(this.autoHunt && !manual && this.moveTarget && this.autoTarget!==null && this.player.dashActive<=0){
      const d=Math.hypot(this.moveTarget.x-this.player.x,this.moveTarget.y-this.player.y);
      const last=this.autoProgress;
      if(!last||last.id!==this.autoTarget||d<last.best-18){
        this.autoProgress={id:this.autoTarget,best:d,at:this.time};
      } else if(this.time-last.at>4.5){
        this.autoSkip.set(this.autoTarget,this.time+6);
        this.autoProgress=null;this.autoTarget=null;this.targetEnemyId=null;this.moveTarget=null;
        this.navigator?.reset();this.player.vx=0;this.player.vy=0;this.autoFighting=false;
      }
    } else this.autoProgress=null;

    // A blocked portal route must never leave the farm UI running forever.
    if(this.autoTravel?.autoFarm&&!manual&&this.moveTarget?.isTravelPortal){
      const tr=this.autoTravel,dist=Math.hypot(this.moveTarget.x-this.player.x,this.moveTarget.y-this.player.y);
      const key=this.zone.id+':'+this.moveTarget.portalTarget;
      if(tr.progressKey!==key||dist<(tr.bestDistance??Infinity)-18){tr.progressKey=key;tr.bestDistance=dist;tr.progressAt=this.time;tr.retries=0;}
      else if(this.time-tr.progressAt>7){
        tr.progressAt=this.time;tr.retries=(tr.retries||0)+1;this.navigator?.reset();
        if(tr.retries>=2){this.stopAutoTravel('Dừng Auto Farm: không thể tới cổng. Hãy di chuyển tới vị trí thoáng.');this.onAlert?.('Đường tới cổng đang bị cản, Auto Farm đã dừng.');}
      }
    }

    const speedNow = Math.hypot(this.player.vx, this.player.vy);
    this.player.isMoving = speedNow > 22 && movedRate > 12;
    const sword = this.isFlyingOnSword() ? this.profile.mounts.equipped : null;
    const flyingForward = sword && this.player.isMoving;
    if (this.player.isMoving) {
      if(this.profile.wings?.equipped){
        this.player.wingTrailTimer=(this.player.wingTrailTimer||0)-dt;
        if(this.player.wingTrailTimer<=0){this.player.wingTrailTimer=.19;this.emitWingPulse('fly',Math.atan2(this.player.vy,this.player.vx));}
      }
      if (!(this.autoHunt && this.autoFighting && !manual)) this.setPlayerOrientation(Math.atan2(this.player.vy, this.player.vx));
      this.player.walkPhase += dt * (speedNow / 14);
      this.player.stepTimer -= dt;
      if (!sword && this.player.stepTimer <= 0 && this.player.dashActive <= 0) {
        this.player.stepTimer = 0.19;
        if(!this.isFlyingOnSword()&&!this.player.meditating&&this.player.defeatTimer<=0&&this.time>=(this._footstepAt||0)){
          this._footstepAt=this.time+Math.max(.24,Math.min(.44,42/Math.max(1,movedRate)));
          this._footstepIndex=((this._footstepIndex||0)+1)%3;
          sound.playFootstep?.(footstepSurface(this.zone,this.player,this._mapMotion?.zone===this.zone?this._mapMotion.scene:null,this.visualWeatherState()?.kind),this._footstepIndex);
        }
        this.effects.push({
          type: 'dust',
          x: this.player.x + (Math.random() * 10 - 5),
          y: this.player.y + 16,
          vx: -this.player.vx * 0.12 + (Math.random() * 14 - 7),
          vy: -this.player.vy * 0.12 - 6,
          life: 0.34,
          maxLife: 0.34
        });
      }
    } else {
      this.player.walkPhase += dt * 3;
    }
    if (!sword) this._flightWakeStart = true;
    sampleFlightWake(this._flightWake, flyingForward ? {
      sword, x:this.player.x, y:this.player.y-8-flyMetrics(sword,this.player.walkPhase).bob,
      speed:movedRate, dash:this.player.dashActive>0, start:this._flightWakeStart,
      castGlow:Math.max(0,(this._flightWakeCastUntil-this.time)/.42)
    } : null,this.time);
    if (flyingForward) this._flightWakeStart = false;
    tickPet(this,st,dt);
    updatePetMotion(this,dt);
    this.player.wingUltimateTimer=Math.max(0,(this.player.wingUltimateTimer||0)-dt);

    const weaponSideTarget = ['up','down'].includes(this.player.dirMode) ? (this.profile.weaponId === 'bow' && Math.cos(this.player.aimAngle) < 0 ? -1 : 1) : -this.player.facing;
    this.player.weaponSide += (weaponSideTarget-this.player.weaponSide)*(1-Math.exp(-dt*11));


    if (this.autoTravel || !this.autoHunt) {
      if(this._arrivalPortalLock&&Math.hypot(this.player.x-this._arrivalPortalLock.x,this.player.y-this._arrivalPortalLock.y)>=38)this._arrivalPortalLock=null;
      for (const p of this.zone.portals) {
        if(!this.autoTravel && p===this._arrivalPortalLock)continue;
        const trig = this.autoTravel && this.moveTarget?.portalTarget === p.target ? 40 : 28;
        if (Math.hypot(this.player.x - p.x, this.player.y - p.y) < trig) {
          if (this.autoTravel && this.moveTarget?.portalTarget === p.target) {
            this._travelTransition = true;
          } else if (this.autoTravel) {
            continue;
          }
          this.loadZone(p.target, false, { x: p.tx, y: p.ty });
          return;
        }
      }
    }

    // Herb gathering
    this.herbs.forEach((h) => {
      if (h.respawn > 0) {
        h.respawn -= dt;
        return;
      }
      if (Math.hypot(this.player.x - h.x, this.player.y - h.y) < 30) {
        h.respawn = 18;
        this.profile.items[h.herbId] = (this.profile.items[h.herbId] || 0) + 1;
        studioQuestProgress(this,'collect',h.herbId,1);
        this.profile.xp += 35;
        trackDaily(this.profile, 'herbs', 1);
        if(!this.trial&&!this.arenaMatch&&!this.zone.instance&&!this.zone.safe)for(const title of recordCityOrder(this.profile,'herb',this.zone.id))this.onLootLog('Hoàn thành mục tiêu: '+title);
        if(!this.trial&&!this.arenaMatch&&!this.zone.safe&&!this.zone.instance)recordEventProgress(this.profile,'herbs');
        if(!this.trial&&!this.arenaMatch)recordChronicleActivity(this.profile,'herbs',1,Date.now(),st.cp);
        sound.playPickup();
        this.spawnText(h.x, h.y - 24, '+1 Linh Thảo', '#7cffb4', false, 'loot');
        this.onLootLog('Hái được Linh Thảo +1');
        const qRes = this.trial ? null : advanceQuestProgress(this.profile, 'herb',this.zone.id);
        this.completeQuest(qRes);
        this.onHudSync();
      }
    });

    // Projectiles + trail sparks
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      if (pr.visualOnly) {
        pr.age = (pr.age || 0) + dt;
        if (pr.releaseDelay && pr.age < pr.releaseDelay) {
          if (pr.isBasicBow) {
            const m = getBowBasicMuzzle(this.player, this.player._bowBasic?.angle ?? pr.angle);
            pr.x = m.x;
            pr.y = m.y;
          }
          continue;
        }
        pr.x += (pr.vx || Math.cos(pr.angle || 0) * pr.speed) * dt;
        pr.y += (pr.vy || Math.sin(pr.angle || 0) * pr.speed) * dt;
        pr.life = (pr.life ?? 0.4) - dt;
        if (pr.weaponId !== 'bow' && Math.random() < 0.6) {
          this.effects.push({
            type: 'shard',
            x: pr.x,
            y: pr.y,
            vx: (Math.random() - 0.5) * 24,
            vy: (Math.random() - 0.5) * 24,
            color: pr.color,
            size: 3.2,
            life: 0.18,
            maxLife: 0.18
          });
        }
        if (pr.life <= 0) this.projectiles.splice(i, 1);
        continue;
      }
      const target = this.enemies.find((e) => e.id === pr.targetId && !e.dead);
      if (!target) {
        if (pr.weaponId === 'bow' && Number.isFinite(pr.lastTx) && Number.isFinite(pr.lastTy)) {
          const dxLast = pr.lastTx - pr.x;
          const dyLast = pr.lastTy - pr.y;
          const rem = Math.hypot(dxLast, dyLast);
          if (rem > 8) {
            pr.visualOnly = true;
            pr.angle = Math.atan2(dyLast, dxLast);
            pr.life = Math.min(0.18, rem / Math.max(120, pr.speed || BOW_BASIC_ARROW_SPEED) + 0.02);
            continue;
          }
        }
        this.projectiles.splice(i, 1);
        continue;
      }
      if(target.rig)pr.jadeBone??=target.rig.focus??0;
      const bone=target.rig?.segments[pr.jadeBone];
      pr.lastTx = bone?.x ?? target.x;
      pr.lastTy = bone ? bone.y-bone.z : target.y - 8;
      const dx = pr.lastTx - pr.x;
      const dy = pr.lastTy - pr.y;
      const d = Math.hypot(dx, dy);
      pr.age = (pr.age || 0) + dt;
      if (pr.releaseDelay && pr.age < pr.releaseDelay) {
        const liveM = pr.isBasicBow
          ? getBowBasicMuzzle(this.player, this.player._bowBasic?.angle ?? pr.angle)
          : getBowFlightMuzzle(this.weaponFlight);
        if (liveM) {
          pr.x = liveM.x;
          pr.y = liveM.y;
        }
        pr.angle = Math.atan2(target.y - 8 - pr.y, target.x - pr.x);
        continue;
      }
      if (pr.weaponId !== 'bow' && Math.random() < 0.65) {
        this.effects.push({
          type: 'shard',
          x: pr.x,
          y: pr.y,
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 20,
          color: pr.color,
          size: 3,
          life: 0.16,
          maxLife: 0.16
        });
      }
      if (d < Math.max(16, pr.speed*dt)) {
        if (pr.slow) target.slowTimer = Math.max(target.slowTimer, pr.slow);
        if(bone)target.rig.focus=pr.jadeBone;
        this.damageEnemy(target, pr.dmg, pr.attackStats||st, Boolean(pr.isSkill));
        if (pr.weaponId === 'bow') {
          emitBowProjectileImpact(this, pr.lastTx, pr.lastTy, Math.atan2(dy, dx), pr);
        } else if (pr.weaponId === 'brush') {
          emitBrushProjectileImpact(this, pr.lastTx, pr.lastTy, Math.atan2(dy, dx), pr);
        } else if (!emitSteelProjectileImpact(this,pr,pr.lastTx,pr.lastTy,Math.atan2(dy,dx))) {
          this.spawnRing(pr.lastTx, pr.lastTy, pr.color, 20);
          this.spawnBurstShards(pr.lastTx, pr.lastTy, pr.color, 5, Math.atan2(dy, dx), 2.4);
        }
        this.projectiles.splice(i, 1);
      } else {
        pr.angle = Math.atan2(dy, dx);
        pr.x += (dx / d) * pr.speed * dt;
        pr.y += (dy / d) * pr.speed * dt;
      }
    }

    // Arrival wards let new visitors inspect a high-level region. They end on combat,
    // auto-hunt, or moving out of the entry radius, so they cannot be used for farming.
    if(this._spiritArrival&&Math.hypot(this.player.x-this._spiritArrival.x,this.player.y-this._spiritArrival.y)>180){this._spiritArrival=null;this.onLootLog('Rời điểm vào an toàn · Cẩn thận yêu thú!');}
    const spiritArrivalSafe=Boolean(this._spiritArrival&&!this.autoHunt);
    // Telegraph-driven enemy combat with explicit animation states and boss enrage.
    this.enemies.forEach((e) => {
      if (e.dead) {
        e.deathAnim = Math.max(0,(e.deathAnim||0)-dt);
        e.respawn -= dt;
        if (e.respawn <= 0) {
          e.dead=false; e.hp=e.maxHp; e.x=e.homeX; e.y=e.homeY; e.phase=1; e.cast=null;
          e.atkCd=.5; e.attackAnim=0; e.hitFlash=0;
          if(e.rig)e.rig=new JadeDragonEntity(e.homeX,e.homeY,{portrait:e.rig.portrait});
          if(e.studioMonster){e._studioAge=0;e._studioCd={};e._studioAnimTime=0;e._studioAnimState='spawn';}
          if (!this.trial && !this.arenaMatch && !this.zone?.instance && !this.zone?.safe) {
            syncEnemyState(e, { force: true });
          }
        }
        return;
      }
      if(e._guildContest&&!e._guildMystic)return;
      e.hitFlash=Math.max(0,e.hitFlash-dt);
      e.atkCd=Math.max(0,e.atkCd-dt);
      e.attackAnim=Math.max(0,(e.attackAnim||0)-dt);
      e.slowTimer=Math.max(0,e.slowTimer-dt);
      e.moving=false;
      if(e.rig){e.rig.update(this,e,dt,st,spiritArrivalSafe);return;}
      if(marchGuildInvader(this,e,dt))return;
      if(spiritArrivalSafe){e.cast=null;e.walkAnim=(e.walkAnim||0)+dt*.8;return;}
      if(e.studioMonster){tickStudioMonster(this,e,dt,st);return;}
      const role=ROLE_STATS[e.role];
      const d=Math.hypot(this.player.x-e.x,this.player.y-e.y);
      const encounter=ensureEncounter(this,e);
      if(encounter)advanceEncounter(this,e);
      if(!encounter&&e.boss && e.hp/e.maxHp<=.5 && e.phase!==2){
        e.phase=2;
        sound.playBoss?.(e,'rage',this.player);
        this.spawnRing(e.x,e.y,'#ff9d55',70);
        this.spawnText(e.x,e.y-75,'CUỒNG NỘ','#ffb16a',true);
      }
      if(e.cast){
        e.cast.left-=dt;
        if(e.cast.left<=0){
          const a=e.cast;
          e.cast=null;
          e.attackAnim=.28;
          e.atkCd=role?role.cd*(e.phase===2?.72:1):e.boss?(e.phase===2?1.15:1.65):1.05;
          const distinctVfx=emitFrontierRelease(this,e,a);
          if(e.role==='ranged'&&!distinctVfx)this.effects.push({type:'monsterRay',x:e.x,y:e.y-10,tx:a.x,ty:a.y,color:'#ffbb7d',life:.34,maxLife:.34});
          if(e.boss)sound.playBoss?.(e,'impact',this.player);
          if(a.thunderStyle){if(!e.boss)sound.playThunder();this.shake=Math.max(this.shake,5);}
          const color=a.color||(e.boss?'#ff9d55':'#ffcc8d');
          for(const area of threatAreas(a)){
            this.effects.push(a.thunderStyle?{type:'thunderBossImpact',style:a.thunderStyle,x:area.x,y:area.y,color,radius:area.radius,life:.58,maxLife:.58}:a.tombStyle?{type:'tombImpact',style:a.tombStyle,angle:a.angle,x:area.x,y:area.y,color,radius:area.radius,life:.52,maxLife:.52}:{type:'impact',x:area.x,y:area.y,color,radius:area.radius,life:.42,maxLife:.42,bossPattern:(a.legacyBoss||a.encounter)?a.spiritStyle:null});
            if(!distinctVfx)this.spawnBurstShards(area.x,area.y,color,a.encounter?4:a.spiritStyle?7:e.boss?15:5);
          }
          resolveEncounterPartyHit(this,e,a);
          const pet=petThreatTarget(this);
          if(pet&&threatHits(a,pet.x,pet.y))damagePet(this,e.atk*a.power,st,e);
          if(threatHits(a,this.player.x,this.player.y)){
            if(applyFrontierTargetHit(this,e,a,e.atk*a.power,st,e.boss?'BOSS ':'')) {
              if(st.chillOnHit)e.slowTimer=Math.max(e.slowTimer,2);
            }
          }
          if (!this.trial && !this.arenaMatch && !this.zone?.instance && !this.zone?.safe) {
            syncEnemyState(e, { force: true, targetX: a.x, targetY: a.y, atk: true });
          }
        }
        return;
      }
      // Tìm mục tiêu gần nhất trong tầm aggro gồm bản thân VÀ người chơi khác online cùng map
      // (để người khác nhìn thấy quái đuổi và tấn công đồng đội / người lạ!)
      const standardAggro=e.thunderBoss?430:role?.aggro || (e.boss ? 295 : 185);
      const aggroRange=!e.boss&&this.localMapDifficulty?Math.min(standardAggro,this.localMapDifficulty.aggro):standardAggro;
      const pet=petThreatTarget(this),petDist=pet?Math.hypot(pet.x-e.x,pet.y-e.y):Infinity;
      const choosePet=pet&&petDist<aggroRange&&petDist<d*.94;
      const localTarget=encounterTaunt(this,e,choosePet?pet:this.player),localDist=Math.hypot(localTarget.x-e.x,localTarget.y-e.y);
      let remoteTarget = null;
      let remoteDist = Infinity;
      if (!this.trial && !this.arenaMatch && !this.zone?.instance && !this.zone?.safe) {
        const remotes = [];
        if (Array.isArray(this.rtdbPositions)) {
          for (const r of this.rtdbPositions) {
            if (r && Number.isFinite(r.x) && Number.isFinite(r.y)) remotes.push({ x: r.x, y: r.y, uid: r.uid });
          }
        }
        if (remotes.length === 0 && Array.isArray(this.otherPlayers)) {
          for (const op of this.otherPlayers) {
            if (op && Number.isFinite(op.x) && Number.isFinite(op.y)) remotes.push({ x: op._rx ?? op.x, y: op._ry ?? op.y, uid: op.uid });
          }
        }
        for (const r of remotes) {
          const rd = Math.hypot(r.x - e.x, r.y - e.y);
          if (rd < aggroRange && rd < remoteDist) {
            remoteDist = rd;
            remoteTarget = r;
          }
        }
        if (!remoteTarget && e._remoteAggro && e._remoteAggro.until > Date.now()) {
          const ad = Math.hypot(e._remoteAggro.x - e.x, e._remoteAggro.y - e.y);
          if (ad < aggroRange * 1.15) {
            remoteTarget = e._remoteAggro;
            remoteDist = ad;
          }
        }
      }
      const chaseRemote = Boolean(remoteTarget && remoteDist < localDist && remoteDist < aggroRange);
      if (chaseRemote) {
        const castRange = role?.range || (e.boss ? 102 : 43);
        const spd = (role ? role.speed * (e.phase === 2 ? 1.22 : 1) : e.boss ? (e.phase === 2 ? 91 : 72) : 84) * (e.slowTimer > 0 ? 0.45 : 1);
        e.facing = remoteTarget.x >= e.x ? 1 : -1;
        if (remoteDist > castRange) {
          e.x += (remoteTarget.x - e.x) / remoteDist * spd * dt;
          e.y += (remoteTarget.y - e.y) / remoteDist * spd * dt;
          e.moving = true;
          this.resolveObstacleCollision(e, e.boss ? 22 : 14);
        } else if (e.atkCd <= 0) {
          // Hoạt ảnh quái tấn công người chơi khác (chỉ hiển thị, không gây sát thương lên bản thân mình)
          e.attackAnim = 0.28;
          e.atkCd = role ? role.cd * (e.phase === 2 ? 0.72 : 1) : e.boss ? (e.phase === 2 ? 1.15 : 1.65) : 1.05;
          const color = e.boss ? '#ff9d55' : '#ffcc8d';
          if (e.role === 'ranged') {
            this.effects.push({ type: 'monsterRay', x: e.x, y: e.y - 10, tx: remoteTarget.x, ty: remoteTarget.y, color: '#ffbb7d', life: 0.34, maxLife: 0.34 });
          } else {
            this.effects.push({ type: 'impact', x: remoteTarget.x, y: remoteTarget.y, color, radius: e.boss ? 56 : 28, life: 0.34, maxLife: 0.34 });
          }
          this.spawnBurstShards(remoteTarget.x, remoteTarget.y, color, e.boss ? 7 : 4);
        }
      } else if(localDist<aggroRange){
        const castRange=e.thunderBoss?156:e.tombArt==='spirit'?125:e.tombArt==='master'?135:role?.range||(e.boss?102:43);
        const spd=(role?role.speed*(e.phase===2?1.22:1):e.boss?(e.phase===2?91:72):84)*(e.slowTimer>0?.45:1);
        e.facing=localTarget.x>=e.x?1:-1;
        if(localDist>castRange){
          e.x+=(localTarget.x-e.x)/localDist*spd*dt;
          e.y+=(localTarget.y-e.y)/localDist*spd*dt;
          e.moving=true;
          this.resolveObstacleCollision(e,e.boss?22:14);
        } else if(e.atkCd<=0 && this.player.defeatTimer<=0 && mayStartLocalMonsterCast(this,e,this.time)){
          const total=role?role.windup*(e.phase===2?.72:1):e.boss?(e.phase===2?.75:1.05):.44;
          const radius=role?role.radius*(e.phase===2?1.25:1):e.boss?(e.phase===2?86:66):33;
          e.cast={x:localTarget.x,y:localTarget.y,total,left:total,radius,power:role?role.power*(e.phase===2?1.3:1):e.boss?(e.phase===2?1.6:1.25):1,role:e.role};
          if(e.thunderBoss)e.cast=thunderCast(this.zone,e,localTarget);
          else if(e.tombArt)e.cast=tombCast(this.zone,e,localTarget,e.cast,this.trial?.difficulty);
          else if(this.zone.spirit&&e.boss)e.cast=spiritBossCast(this.zone,e,localTarget,e.cast);
          else if(e.boss&&e.customAssetKey)e.cast=legacyBossCast(this.zone,e,localTarget,e.cast);
          else if(e.boss&&this.trial?.mode==="dungeon"&&this.trial.difficulty!=="normal"){
            const nightmare=this.trial.difficulty==="nightmare";
            e.cast=spiritBossCast({...this.zone,bossCast:{name:nightmare?"Vạn Kiếm Huyền Trận":"Huyền Giáp Kiếm Trận",color:nightmare?"#db9cff":"#f6c98d",radius:nightmare?56:45,pattern:nightmare?"orbit":"cross"}},e,localTarget,e.cast);
          }
          if(encounter)e.cast=encounterCast(this,e,localTarget,e.cast);
          noteLocalMonsterCast(this,e);
          if(e.boss){this.noteMusicCombat(e);sound.playBoss?.(e,'cast',this.player);}
        }
      } else {
        const home=Math.hypot(e.homeX-e.x,e.homeY-e.y);
        if(home>16){
          e.facing=e.homeX>=e.x?1:-1;
          e.x+=(e.homeX-e.x)/home*45*dt;
          e.y+=(e.homeY-e.y)/home*45*dt;
          e.moving=true;
          this.resolveObstacleCollision(e,e.boss?22:14);
        }
      }
      e.walkAnim=(e.walkAnim||0)+dt*(e.moving?2.5:.8);
    });

    // Update Tribulation Event (Độ Kiếp — Thiên Lôi giáng xuống tác động cả người chơi lẫn vạn vật xung quanh)
    if (this.tribulation) {
      const tr = this.tribulation;
      tr.timer -= dt;
      tr.spawnTimer -= dt;
      tr.flash = Math.max(0, (tr.flash || 0) - dt * 2.6);
      tr.scorch = (tr.scorch || []).filter((c) => { c.life -= dt; return c.life > 0; });
      if(tr.timer>0&&tr.spawnTimer<=0){
        tr.spawnTimer=tr.interval;const phase=tr.phase;tr.strikes.push(...strikeVolley(tr,this.player,this.zone));
        if(phase!==tr.phase)this.spawnText(this.player.x,this.player.y-58,`Lôi kiếp đợt ${tr.phase}/3`,'#e8cbff',true);
      }
      for (let i = tr.strikes.length - 1; i >= 0; i--) {
        const s = tr.strikes[i];
        s.delay -= dt;
        if (s.delay <= 0) {
          sound.playThunder();
          this.shake = 10;
          tr.flash = 0.65;
          tr.scorch.push({ x: s.x, y: s.y, r: s.radius * 0.85, life: 2.4, maxLife: 2.4 });
          const mainPts = [];
          const segs = 14;
          let curX = s.x + (Math.random() - 0.5) * 34;
          for (let k = 0; k <= segs; k++) {
            const t = k / segs;
            const py = s.y - 330 * (1 - t);
            const px = k === segs ? s.x : curX + (s.x - curX) * (t * 0.45) + (Math.random() - 0.5) * 28 * (1 - t * 0.6);
            mainPts.push({ x: px, y: py });
          }
          const branches = [];
          for (let b = 0; b < 4; b++) {
            const startIdx = 2 + Math.floor(Math.random() * (segs - 4));
            const origin = mainPts[startIdx];
            const dir = Math.random() < 0.5 ? -1 : 1;
            const bPts = [{ x: origin.x, y: origin.y }];
            let bx = origin.x, by = origin.y;
            const bSteps = 3 + Math.floor(Math.random() * 3);
            for (let j = 1; j <= bSteps; j++) {
              bx += dir * (14 + Math.random() * 20);
              by += 18 + Math.random() * 24;
              bPts.push({ x: bx, y: by });
            }
            branches.push(bPts);
          }
          this.effects.push({ type: 'bolt', epic: true, x: s.x, y: s.y, radius: s.radius, color: '#d89eff', mainPts, branches, life: 0.58, maxLife: 0.58 });
          this.spawnRing(s.x, s.y, '#ffe675', s.radius * 1.15);
          this.spawnRing(s.x, s.y, '#c98aff', s.radius * 0.75);
          this.spawnBurstShards(s.x, s.y, '#ffe675', 14, 0, Math.PI * 2);
          this.spawnBurstShards(s.x, s.y, '#b983ff', 10, 0, Math.PI * 2);

          // 1) Strike Player if inside bolt radius and not dodging
          if (this.player.invuln <= 0 && Math.hypot(this.player.x - s.x, this.player.y - s.y) < s.radius) {
            tr.hits++;
            const dmg = Math.round(st.maxHp * tr.damage * tr.shield);
            this.player.hp -= dmg;
            this.spawnText(this.player.x, this.player.y - 34, `Thiên Lôi -${dmg}`, '#ff6363');
            if (this.player.hp <= 0) {
              const homeId = this.getHomeCityId();
              const homeName = ZONES[homeId]?.name || 'Làng Thê Hà';
              this.cancelTribulation();
              this.player.hp = st.maxHp;
              this.returnToCity(homeId);
              this.onAlert(`Độ Kiếp thất bại! Đã hồi ${homeName} để rèn luyện thêm.`);
              break;
            }
          }

          // 2) Strike ALL nearby enemies within bolt radius (damage + knockback + hit-flash)
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - s.x, dy = e.y - s.y;
            const d = Math.hypot(dx, dy);
            if (d < s.radius + (e.boss ? 26 : 16)) {
              const boltDmg = Math.max(120, Math.round(Math.min(e.maxHp * (e.boss ? 0.08 : 0.35), st.atk * 2.8 + e.maxHp * 0.04)));
              e.hitTimer = 0.22;
              const nx = d > 1 ? dx / d : 1, ny = d > 1 ? dy / d : 0;
              e.x = Math.max(40, Math.min(this.zone.w - 40, e.x + nx * 18));
              e.y = Math.max(60, Math.min(this.zone.h - 40, e.y + ny * 18));
              this.damageEnemy(e, boltDmg, st, true);
              this.spawnText(e.x, e.y - 28, `⚡ Thiên Lôi -${boltDmg}`, '#d9b0ff');
            }
          }

          // 3) Visual spark reaction on nearby props (herbs, lanterns, etc.)
          for (const pr of this.zone.props || []) {
            if (Math.hypot(pr.x - s.x, pr.y - s.y) < s.radius + 24) {
              this.spawnBurstShards(pr.x, pr.y, '#9ef7ff', 6, 0, Math.PI * 2);
            }
          }
          tr.strikes.splice(i, 1);
        }
      }
      if (this.tribulation && tr.timer <= 0 && !tr.strikes.length) {
        const result=finishTribulation(this.profile,tr,this.player.hp>0&&this.player.defeatTimer<=0);this.tribulation=null;
        if(result?.success){this.completeBreakthrough();this.onLootLog(`Thiên Kiếp: ${result.grade}/3 sao · +${result.dust} Linh Tinh`);}
        else {this._musicResult='fail';this._musicResultUntil=this.time+6;this._musicNext=0;sound.playRealm?.(this.profile.realmIdx+1,'fail');saveProfile(this.profile);}
      }
    }

    // Studio-only allies use the same damage and warning zones.
    tickEncounterParty(this,st,dt);tickSectWar(this,dt);
    // Update Trial Timer & World Boss Tidal Surge
    if (this.trial) {
      this.trial.timer -= dt;
      if(this.trial.mode==='thunder'&&this.trial.clearDelay>0){this.trial.clearDelay-=dt;if(this.trial.clearDelay<=0){this.trial=null;this.returnToCity(this.getHomeCityId());return;}}
      if (this.trial.mode === 'dungeon' && this.trial.waveDelay > 0) {
        this.trial.waveDelay -= dt;
        if (this.trial.waveDelay <= 0) this.spawnDungeonWave();
      }
      if (this.trial.mode === 'worldboss' && !this.enemies.some(e=>e.boss&&e._encounter&&!e.dead)) {
        this.trial.tidalTimer -= dt;
        if (this.trial.tidalTimer <= 0) {
          this.trial.tidalTimer = 6.0;
          this.trial.ring = { x: this.player.x, y: this.player.y, r: 78, delay: 1.1 };
        }
        if (this.trial.ring) {
          this.trial.ring.delay -= dt;
          if (this.trial.ring.delay <= 0) {
            const rg = this.trial.ring;
            this.spawnRing(rg.x, rg.y, '#5ce6ff', rg.r);
            sound.playThunder();
            const pet=petThreatTarget(this);
            if(pet&&Math.hypot(pet.x-rg.x,pet.y-rg.y)<rg.r)damagePet(this,st.maxHp*.24,st,this.enemies.find(e=>e.boss&&!e.dead));
            if (this.player.invuln <= 0 && Math.hypot(this.player.x - rg.x, this.player.y - rg.y) < rg.r) {
              const dmg = Math.round(st.maxHp * 0.24 * st.dmgTakenMult);
              this.player.hp = Math.max(0,this.player.hp-dmg);
              if (!this.player.hp) { this.player.defeatTimer=this.player.defeatDuration; this.player.invuln=this.player.defeatDuration+.5; }
              this.spawnText(this.player.x, this.player.y - 32, `Thủy Triều -${dmg}`, '#ff6363');
            }
            this.trial.ring = null;
          }
        }
      }
      if (this.trial && this.trial.timer <= 0) {
        if(this.trial.worldRaid)finishSectBattle(this,finishRaid(this,'timeout'));
        const homeId = this.getHomeCityId();
        const homeName = ZONES[homeId]?.name || 'Làng Thê Hà';
        this.trial = null;
        this.returnToCity(homeId);this._musicResult='fail';this._musicResultUntil=this.time+5;this._musicNext=0;
        this.onAlert(`Hết giờ thí luyện! Đã trở về ${homeName}.`);
      }
    }

    // Update Ground Drops (bounce physics + magnet pickup)
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.age += dt;
      if (d.z > 0 || d.vz > 0) {
        d.x = Math.max(36, Math.min(this.zone.w - 36, d.x + d.vx * dt));
        d.y = Math.max(44, Math.min(this.zone.h - 44, d.y + d.vy * dt));
        d.vz -= 460 * dt;
        d.z += d.vz * dt;
        if (d.z <= 0) {
          d.z = 0;
          if (Math.abs(d.vz) > 45) {
            d.vz = -d.vz * 0.42;
            d.vx *= 0.4;
            d.vy *= 0.4;
          } else {
            d.vz = 0;
            d.vx = 0;
            d.vy = 0;
          }
        }
      }

      if (d.age > 0.65) {
        // Endgame crafting loot is guaranteed and cannot be lost to a distant/ranged kill.
        if(d.kind==='item'&&FORGE_MATERIALS[d.itemId]){
          this.collectDrop(d);this.drops.splice(i,1);saveProfile(this.profile);continue;
        }
        const pf = this.profile.pickupFilter || 'all';
        const skipGearPickup =
          d.kind === 'gear' &&
          d.gear &&
          (this.autoHunt&&this.autoFarmMode&&!farmGearAllowed(this.profile,d.gear)||pf === 'none' ||
            (pf === 'fine' && d.gear.rarityIdx < 1) ||
            (pf === 'rare' && d.gear.rarityIdx < 2));
        if (!skipGearPickup) {
          const dist = Math.hypot(this.player.x - d.x, this.player.y - d.y);
          const magnetR = this.autoFarmMode && this.autoHunt ? 420 : this.autoHunt ? 145 : 75;
          if (dist < 28) {
            if(this.collectDrop(d)!==false)this.drops.splice(i, 1);
            continue;
          } else if (dist < magnetR) {
            const pull = 280 * dt;
            d.x += ((this.player.x - d.x) / dist) * pull;
            d.y += ((this.player.y - d.y) / dist) * pull;
          }
        }
      }
      if (d.age > (d.farmBlocked?180:35)) this.drops.splice(i, 1);
    }

    tickLegendHits(this,dt);
    if(hasReleaseCombat(this.profile))tickEditedVfxHits(this,dt);
    tickWeaponFlight(this,dt);
    if(this.skillAim&&(this.player.defeatTimer>0||this.skillAim.zone!==this.zone||this.skillAim.weapon!==this.profile.weaponId))this.skillAim=null;
    // Update FX & floating text
    for(const fx of this.effects.filter(effect=>effect.type==='flowerFanCast'))tickFlowerFanCast(this,fx,dt);
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      if (fx.delay && fx.delay > 0) {
        fx.delay -= dt;
        continue;
      }
      if (fx.type === 'shard' || fx.type === 'dust') {
        fx.x += fx.vx * dt;
        fx.y += fx.vy * dt;
      }
      fx.life -= dt;
      if (fx.life <= 0) {
        if (fx.type === 'rainShard') {
          this.effects.push({ type: 'ring', x: fx.tx, y: fx.ty, color: fx.color, radius: 14, life: 0.22, maxLife: 0.22 });
        }
        this.effects.splice(i, 1);
      }
    }
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const tx = this.texts[i];
      tx.y += tx.vy * dt;
      tx.life -= dt;
      if (tx.life <= 0) this.texts.splice(i, 1);
    }


    // Smooth Camera Follow with slight velocity lookahead
    const vw = this.viewW || 400;
    const vh = this.viewH || 760;
    const targetCamX = Math.max(0, Math.min(this.zone.w - vw, this.player.x + this.player.vx * 0.12 - vw * 0.5));
    const targetCamY = Math.max(0, Math.min(this.zone.h - vh, this.player.y + this.player.vy * 0.12 - vh * 0.46));
    const camLerp = Math.min(1, dt * 9);
    this.camera.x += (targetCamX - this.camera.x) * camLerp;
    this.camera.y += (targetCamY - this.camera.y) * camLerp;

    this.saveTimer += dt;
    if (this.saveTimer >= 1.5) {
      this.saveTimer = 0;
      saveProfile(this.profile);
      this.onHudSync();
    }
  }

  render() {
    if(this.sceneArt?.pending)return;
    const ctx = this.ctx;
    const vw = this.viewW || 400;
    const vh = this.viewH || 760;
    const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    this._landingGuideTap=null;

    ctx.clearRect(0, 0, vw, vh);
    ctx.fillStyle=this.zone.ground;ctx.fillRect(0,0,vw,vh);
    ctx.save();
    ctx.translate(-Math.round(this.camera.x + sx), -Math.round(this.camera.y + sy));

    // Restore Gorgeous Gemini Pixel-Art Map Backgrounds (3x3 Upright Soft-Blended Tiling!)
    // If the authored art finishes loading after a player enters, rebuild its collision mask too.
    const customGround=Boolean(this.zone.studio?.background||this.zone.studio?.blank);
    const terrain=terrainBase(this.zone);
    const seamless=!customGround&&hasLandscape(this.zone);
    const repaintReady=!customGround&&!seamless&&getRepaintArt(terrain.id);
    const frontierArtReady=!customGround&&!seamless&&this.zone.frontier?(gameAssets.frontierMaps[terrain.id]||null):null;
    if(this.zone.frontier&&frontierArtReady&&this.zoneBgArt!==frontierArtReady){
      this.buildObstacles(this.zone);this.syncMovementCollision();
      for(const e of this.enemies){this.resolveObstacleCollision(e,e.boss?22:14);e.homeX=e.x;e.homeY=e.y;}
    }
    if(!customGround&&isSettlement(this.zone)&&Boolean(gameAssets.ready&&gameAssets.maps[this.zone.id])!==this._settlementIllustrated){
      this.buildObstacles(this.zone);this.syncMovementCollision();this.zoneBgCanvas=null;this.zoneBgKey=null;
    }
    const tombArtReady=this._tombTheme==='dungeon'&&this.zone.id==='swordTomb'?tombMapArt():null;
    if(tombArtReady&&this.zoneBgArt!==tombArtReady){this.zoneBgCanvas=null;this.zoneBgKey=null;}
    if(seamless&&(!this.zoneBgCanvas||this.zoneBgKey!==this.zone.id||this.zoneBgArt!=='landscape'||this.zoneBgCanvas.landscapeMaterialRevision!==landscapeMaterialRevision()||this.zoneBgCanvas.mapSignatureRevision!==mapSignatureRevision(this.zone)))this.buildZoneBackground(this.zone);
    else if (!seamless&&!customGround && !isTiledBiomeZone(this.zone) && (repaintReady || gameAssets.ready || this.zone.frontier || isSettlement(this.zone) || this.zone.id === 'swordTomb') && (!this.zoneBgCanvas || this.zoneBgKey !== this.zone.id || (repaintReady&&this.zoneBgArt!==repaintReady) || (this.zone.frontier&&this.zoneBgArt!==frontierArtReady))) {
      this.buildZoneBackground(this.zone);
    }
    if (drawStudioBackground(ctx,this.zone)) { /* authored map */ }
    else if (isTiledBiomeZone(this.zone)) {
      drawTiledBiomeGround(ctx, this.zone, this.time, this.camera, vw, vh);
    } else if (this.zone.garden) {
      const gImg = getGardenMapImage();
      if (gImg) {
        ctx.drawImage(gImg, 0, 0, this.zone.w, this.zone.h);
      } else {
        ctx.fillStyle = this.zone.ground;
        ctx.fillRect(0, 0, this.zone.w, this.zone.h);
      }
      drawGardenMap(ctx, this);
    } else if (this.zone.id === 'village') {
      const vImg = getVillageMapImage();
      if (vImg) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(vImg, 0, 0, this.zone.w, this.zone.h);
        ctx.restore();
      } else {
        ctx.fillStyle = this.zone.ground;
        ctx.fillRect(0, 0, this.zone.w, this.zone.h);
      }
    } else if (this.zone.arena) {
      drawArenaBackground(ctx, this.zone, this.time);
    } else if (this.zoneBgCanvas) {
      const bsx = this.zoneBgCanvas.width / this.zone.w;
      const bsy = this.zoneBgCanvas.height / this.zone.h;
      ctx.save();
      ctx.imageSmoothingEnabled = !seamless;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        this.zoneBgCanvas,
        this.camera.x * bsx,
        this.camera.y * bsy,
        vw * bsx,
        vh * bsy,
        Math.round(this.camera.x),
        Math.round(this.camera.y),
        vw,
        vh
      );
      ctx.restore();
    } else {
      ctx.fillStyle = this.zone.ground;
      ctx.fillRect(0, 0, this.zone.w, this.zone.h);
      ctx.fillStyle = this.zone.pathColor;
      ctx.fillRect(this.zone.w * 0.5 - 52, 48, 104, this.zone.h - 96);
      ctx.fillRect(48, this.zone.h * 0.5 - 48, this.zone.w - 96, 96);
    }

    const studioView={x:this.camera.x,y:this.camera.y,w:vw,h:vh};
    const activeMount = this.profile.mounts?.mounted ? this.profile.mounts.equipped : null;
    const landingPreview = activeMount && !this.player.defeatTimer ? this.mountLandingPoint(true) : null;
    const landingMark = this._landingMark;
    const landingVisible = landingMark && this.time-landingMark.time<LANDING_MARK_SECONDS && !this.player.defeatTimer;
    const tideSplash = this.zone.id==='glassTideBasin' && this.effects.some(f=>f.type==='tidalSplash'&&f.life>0);
    const sharedThreats = activeMount || tideSplash || (this.zone.id==='glassTideBasin' &&
      this.enemies.some(e=>!e.dead&&e.rig));
    const threatCues = sharedThreats || this.skillAim?.plan || landingVisible
      ? visibleThreatAreas(this.enemies,studioView) : [];
    let landingDanger=false,landingGuide=null;
    if(landingPreview){
      const nearby=this.landingGuideAreas(landingPreview);
      landingDanger=landingInThreat(landingPreview,nearby);
      if(landingDanger&&!this.moveTarget?.landingGuide)landingGuide=this.mountLandingGuide(nearby);
    }
    if(!landingDanger)this._landingGuide=null;
    const arrival=this._guidedLandingArrival;
    if(arrival&&(!landingPreview||this.moveTarget||this.player.dashActive>0||
      Math.hypot(arrival.x-this.player.x,arrival.y-this.player.y)>.5))this._guidedLandingArrival=null;
    this.landingReady=Boolean(this._guidedLandingArrival&&!landingDanger);
    const authoredSpec=authoredSceneSpec(this.zone);
    const authoredReady=Boolean(authoredSpec&&!customGround&&!seamless&&(this.zone.id==='village'?getVillageMapImage():this.zone.garden?getGardenMapImage():isSettlement(this.zone)?this.zoneBgCanvas&&gameAssets.ready&&gameAssets.maps[terrain.id]:this.zoneBgCanvas&&this.zoneBgArt===(terrain.id==='pine'?gameAssets.maps.pine:repaintReady)&&this.zoneBgArt));
    const authoredScene=visibleAuthoredScene(this.zone,this.zoneBgCanvas,studioView,{ready:authoredReady});
    drawAuthoredRepairs(ctx,authoredScene);
    if(!customGround&&!seamless)drawFloorSignatures(ctx,this.zone,this.obstacles||[],studioView,this.time);
    if(!seamless&&!customGround&&!this.zone.safe&&!this.zone.instance)drawLandscapeArena(ctx,this.zone);
    if(!customGround)drawRealmArena(ctx,this.zone,studioView);
    drawStudioLayer(ctx,this.zone,'ground',studioView);
    drawGuildHQLive(ctx,this);drawGuildDefense(ctx,this);drawGuildContest(ctx,this);
    if(this._mapMotion?.zone!==this.zone||this._mapMotion?.obstacles!==this.obstacles||this._mapMotion?.bg!==this.zoneBgCanvas){this._mapMotion={zone:this.zone,obstacles:this.obstacles,bg:this.zoneBgCanvas,scene:createMapMotionScene(this.zone,this.obstacles||[],seamless?(this.zoneBgCanvas?.motionFeatures||[]):[],seamless?(this.zoneBgCanvas?.signaturePoints||[]):floorSignaturePoints(this.zone,this.obstacles||[]))};}
    const atmosphere=this.dungeonAtmosphereFrame(),daylight=this.daylightState(atmosphere),visualWeather=this.visualWeatherState(atmosphere);
    if(!this._mapMotion.audioScene)this._mapMotion.audioScene=createSpatialAudioScene(this.zone,this._mapMotion.scene,this.obstacles||[],seamless?(this.zoneBgCanvas?.motionFeatures||[]):[],ambientProfile({id:this.zone.studio?.terrainSource||this.zone.id}));
    sound.updateAmbient(atmosphere?.audioZone||this.zone,visualWeather,daylight,this.time,{scene:atmosphere?.audioScene||this._mapMotion.audioScene,listener:this.player});
    const lifeLight={...daylight,roost:Math.max(daylight.roost,visualWeather.shelter),shelter:visualWeather.shelter};
    drawSectFlag(ctx,this);
    if(atmosphere)drawDungeonGround(ctx,atmosphere,studioView,this.time,{animate:!reducedMapMotion()});else drawMapMotion(ctx,this._mapMotion.scene,studioView,this.time,{light:lifeLight,weatherDynamic:true});
    if(!customGround&&isSettlement(this.zone))drawSettlementAmbient(ctx,this.zone,this.time,Boolean(gameAssets.ready&&gameAssets.maps[this.zone.id]));

    if(this.zone.frontier)drawFrontierAmbience(ctx,terrain,this.time,this.camera,vw,vh);

    // Subtle outer boundary frame
    ctx.strokeStyle = 'rgba(201, 157, 75, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 30, this.zone.w - 48, this.zone.h - 60);

    const isNightNow=daylight.night>=.5;
    if(!atmosphere)drawZoneAmbience(ctx, this.zone, this.time, this.camera, vw, vh, isNightNow,true);
    if(!atmosphere&&this.zone.id==='swordTomb'&&this._tombTheme==='dungeon')drawTombAmbience(ctx,this.zone,this.time);

    // Ground AoE Array Rings (under entities like Vạn Binh Vấn Đạo)
    drawBowFlightShadow(ctx, this.weaponFlight);
    this.effects.forEach((fx) => {
      if(fx.type==='flowerFanCast'){drawFlowerFanCast(ctx,fx,true);return;}
      if(fx.type==='petSkill'||fx.type==='petSoul'){drawPetCombatVfx(ctx,fx,'ground');return;}
      if (fx.type === 'fistSkillVfx') { drawFistSkillVfx(ctx, fx, 'ground', this.player); return; }
      if (fx.type === 'bowSkillVfx' || fx.type === 'bowImpactVfx') { drawBowSkillVfx(ctx, fx, 'ground'); return; }
      if (fx.type === 'brushSkillVfx' || fx.type === 'brushImpactVfx') { drawBrushSkillVfx(ctx, fx, 'ground', this.player); return; }
      if (fx.type === 'wideSkillVfx') { drawWideSkillVfx(ctx, fx, 'ground', this.player); return; }
      if ((fx.type==='advancedSkill'||fx.type==='signatureSkill') && fx.style){drawSkillVfx(ctx,fx,'ground');return;}
      if (fx.type !== 'arrayRing') return;
      const p = fx.life / fx.maxLife;
      ctx.save();
      ctx.translate(fx.x, fx.y);
      ctx.globalAlpha = Math.min(0.85, p * 1.2);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, fx.radius, fx.radius * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.scale(1, 0.62);
      ctx.rotate(this.time * (fx.bagua ? 2.4 : 1.5));
      ctx.strokeStyle = 'rgba(255, 240, 175, 0.72)';
      ctx.strokeRect(-fx.radius * 0.55, -fx.radius * 0.55, fx.radius * 1.1, fx.radius * 1.1);
      if (fx.bagua) {
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-fx.radius * 0.55, -fx.radius * 0.55, fx.radius * 1.1, fx.radius * 1.1);
      }
      ctx.restore();
      ctx.restore();
    });

    // Portals (ground runes)
    this.zone.portals.forEach((p) => {
      drawProp(ctx, { kind: 'portal', x: p.x, y: p.y, label: p.label }, this.time);
    });
    this.zone.props.filter((p) => p.kind === 'portal').forEach((p) => drawProp(ctx, p, this.time));

    // Move target marker + subtle dashed guide line while auto-traveling across maps
    if (this.moveTarget && !this.autoHunt) {
      if (this.autoTravel && this.moveTarget.isTravelPortal) {
        ctx.save();
        ctx.setLineDash([7, 7]);
        ctx.strokeStyle = 'rgba(255, 224, 128, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.player.x, this.player.y);
        ctx.lineTo(this.moveTarget.x, this.moveTarget.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.strokeStyle = this.autoTravel ? 'rgba(255, 222, 122, 0.92)' : 'rgba(109, 255, 232, 0.8)';
      ctx.lineWidth = this.autoTravel ? 2 : 1.5;
      ctx.beginPath();
      ctx.ellipse(this.moveTarget.x, this.moveTarget.y, this.autoTravel ? 16 : 11, this.autoTravel ? 9 : 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Vẽ thân rồng sau lớp nền, trước cảnh báo chiêu và nhân vật.
    const flyingDragons = new Set();
    for (const e of this.enemies) {
      if (e.rig || (e.studioMonster?.spriteKind ?? e.kind) !== 'mirrorSeaLeviathan' ||
          e.studioMonster?.animation || e.bossAnimationOverride || e.customAssetKey ||
          (e.dead && !e.deathAnim)) continue;
      const size = e.studioMonster?.size || frontierBody('mirrorSeaLeviathan')?.size || 156;
      if (drawGlassDragon(ctx, e, this.time, size, this.camera, vw, vh, this.player)) flyingDragons.add(e);
    }
    if(sharedThreats) drawThreatGround(ctx,threatCues);
    else for(const e of this.enemies){
      if(e.dead||!e.cast)continue;
      if(e.cast.studio)drawStudioCast(ctx,e.cast);
      else if(!drawThunderThreat(ctx,e,this.time)&&!drawTombThreat(ctx,e,this.time))drawThreat(ctx,e,this.time);
      drawFrontierTell(ctx,e,this.zone.id,this.time,studioView);
    }
    if(this._studioPlayerCast)drawStudioCast(ctx,this._studioPlayerCast);
    for(const f of this.effects)if(f.type==='studioImpact')drawStudioCast(ctx,f.cast,true,1-f.life/f.maxLife,null,!f.cast.accentOnly);

    // Tribulation & World Boss warning rings
    if (this.trial && this.trial.ring) {
      const rg = this.trial.ring;
      ctx.fillStyle = 'rgba(64, 198, 255, 0.22)';
      ctx.strokeStyle = '#6cf4ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (this.tribulation) {
      const tr = this.tribulation;
      const fieldR = tr.fieldRadius || 210;
      // Outer storm arena boundary ring
      ctx.save();
      ctx.strokeStyle = 'rgba(200, 145, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y, fieldR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // Dark crackling storm veil outside the player
      const storm = ctx.createRadialGradient(this.player.x, this.player.y, fieldR * 0.35, this.player.x, this.player.y, fieldR * 1.4);
      storm.addColorStop(0, 'rgba(30, 16, 48, 0)');
      storm.addColorStop(1, 'rgba(18, 8, 34, 0.52)');
      ctx.fillStyle = storm;
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y, fieldR * 1.4, 0, Math.PI * 2);
      ctx.fill();
      // Scorched crater marks left behind by lightning bolts
      (tr.scorch || []).forEach((c) => {
        const a = Math.max(0, c.life / c.maxLife);
        const sg = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r);
        sg.addColorStop(0, `rgba(18, 12, 24, ${0.65 * a})`);
        sg.addColorStop(0.55, `rgba(156, 98, 255, ${0.24 * a})`);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      });
      // Converging strike telegraphs
      tr.strikes.forEach((s) => {
        const prog = Math.max(0, Math.min(1, 1 - s.delay / (s.totalDelay || 0.92)));
        ctx.fillStyle = `rgba(176, 86, 255, ${0.14 + prog * 0.24})`;
        ctx.strokeStyle = '#ffdf6b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Inner converging countdown ring + crackling rune ticks
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(4, s.radius * (1 - prog)), 0, Math.PI * 2);
        ctx.stroke();
        const tickCount = 6;
        for (let k = 0; k < tickCount; k++) {
          const a = prog * 3.5 + (k * Math.PI * 2) / tickCount;
          ctx.strokeStyle = `rgba(226, 178, 255, ${0.45 + prog * 0.5})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(s.x + Math.cos(a) * (s.radius * 0.78), s.y + Math.sin(a) * (s.radius * 0.78));
          ctx.lineTo(s.x + Math.cos(a) * (s.radius * 1.04), s.y + Math.sin(a) * (s.radius * 1.04));
          ctx.stroke();
        }
      });
      // Brief screen flash when lightning strikes
      if (tr.flash > 0.02) {
        ctx.fillStyle = `rgba(232, 210, 255, ${tr.flash * 0.26})`;
        ctx.fillRect(this.player.x - 900, this.player.y - 900, 1800, 1800);
      }
      ctx.restore();
    }

    // Dash Afterimages & Step Dust (under entities)
    drawFlightWake(ctx,this._flightWake,this.time);
    this.effects.forEach((fx) => {
      const p = fx.life / fx.maxLife;
      if (fx.type === 'flightTrail') {
        drawFlightTrail(ctx,fx);
      } else if (fx.type === 'mountedCastWave') {
        drawMountedCastWave(ctx,fx);
      } else if (fx.type === 'wingPulse') {
        drawWingPulse(ctx,fx);
      } else if (fx.type === 'dust') {
        ctx.fillStyle = `rgba(218, 235, 225, ${p * 0.45})`;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 3 + (1 - p) * 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.type === 'afterimage') {
        drawCharacterSprite(ctx, fx.x, fx.y, {
          characterId: this.profile.characterId || '',
          gender: this.profile.gender || 'female',
          hat: this.profile.hat || 'bamboo',
          robe: this.profile.robe || 'jade',
          dirMode: fx.dirMode,
          facing: fx.facing,
          aimAngle: fx.aimAngle,
          alpha: p * 0.48,
          tintOnly: 'brightness(1.8) hue-rotate(15deg) saturate(1.4)',
          scale: 2.0,
          heightScale: 1.15,
          dashSeconds: fx.dashSeconds,
          dashAngle: fx.dashAngle
        });
      }
    });

    // Y-Sorted Upright World Drawables (Herbs, NPCs, Drops, Monsters, Player)
    const drawList = [];
    pushAuthoredScene(ctx,authoredScene,drawList,this.time);
    if(seamless)pushMotionProps(ctx,this.zone,this.zoneBgCanvas?.motionProps,drawList,studioView,this.time);
    if(seamless)for(const p of this.zoneBgCanvas?.signaturePoints||[])if(p.x+p.size>studioView.x&&p.x-p.size<studioView.x+vw&&p.y+p.size>studioView.y&&p.y-p.size<studioView.y+vh)drawList.push({y:p.y,fn:()=>drawMapSignature(ctx,this.zone,p,studioView,this.time)});
    for(const d of this.zone.studio?.decorations||[])if(d.layer==='object'&&d.x+d.width>studioView.x&&d.x-d.width<studioView.x+vw&&d.y+d.height>studioView.y&&d.y-d.height<studioView.y+vh)drawList.push({y:d.y,fn:()=>drawStudioDecoration(ctx,d,this.time)});
    const fieldLabels = [];

    this.herbs.forEach((h) => {
      if (h.respawn <= 0) {
        drawList.push({
          y: h.y,
          fn: () => drawProp(ctx, { kind: 'herb', x: h.x, y: h.y, label: 'Linh Thảo' }, this.time)
        });
      }
    });

    // Draw other online players in the same map (ưu tiên RTDB Lerp mượt, fallback Firestore khi chưa cấu hình databaseURL)
    const hasRtdb = Array.isArray(this.rtdbPositions) && this.rtdbPositions.length > 0;
    const hasFs = Array.isArray(this.otherPlayers) && this.otherPlayers.length > 0;
    if (hasRtdb || hasFs) {
      this._otherRender ??= new Map();
      const rtdbById = new Map();
      if (hasRtdb) {
        for (const r of this.rtdbPositions) rtdbById.set(r.uid, r);
      }
      const fsById = new Map();
      if (hasFs) {
        for (const op of this.otherPlayers) fsById.set(op.uid, op);
      }
      const mergedList = [];
      const allIds = new Set([...fsById.keys(), ...rtdbById.keys()]);
      for (const uid of allIds) {
        const meta = fsById.get(uid);
        const rtdb = rtdbById.get(uid);
        mergedList.push(meta ? { ...meta, _rtdb: rtdb || null } : {
          uid,
          name: `Đạo Hữu ${String(uid).slice(0, 4)}`,
          x: rtdb.x,
          y: rtdb.y,
          gender: 'male',
          hat: 'bamboo',
          robe: 'jade',
          weaponId: 'sword',
          dirMode: rtdb.dirMode,
          facing: rtdb.facing,
          _rtdb: rtdb
        });
      }
      const seenUids = new Set();
      const nowMs = Date.now();
      const frameDt = Math.min(0.05, Math.max(0.001, this._frameDt || 1 / 60));
      const lerpK = 1 - Math.exp(-frameDt * 13);
      mergedList.forEach((op) => {
        seenUids.add(op.uid);
        let drawX, drawY, dirMode, facing, walkPhase, attacking;
        if (op._rtdb) {
          // Đã nội suy Lerp sẵn trong src/rtdbPositions.js -> chỉ cần làm tròn pixel khi vẽ
          drawX = Math.round(op._rtdb.drawX);
          drawY = Math.round(op._rtdb.drawY);
          dirMode = op._rtdb.dirMode || op.dirMode || 'down';
          facing = op._rtdb.facing ?? op.facing ?? 1;
          walkPhase = op._rtdb.walkPhase || 0;
          attacking = op._rtdb.anim === 'attack' || (op.lastAttackAt || 0) > nowMs - 2600;
        } else {
          // Fallback dead-reckoning mượt theo dt thật (dùng khi chưa dán databaseURL)
          let stR = this._otherRender.get(op.uid);
          if (!stR) {
            stR = { x: op.x, y: op.y, walkPhase: 0 };
            this._otherRender.set(op.uid, stR);
          }
          const ageSec = Math.max(0, Math.min(0.45, (nowMs - (op.updatedAt || nowMs)) / 1000));
          const predX = op.x + (op.vx || 0) * ageSec;
          const predY = op.y + (op.vy || 0) * ageSec;
          const distJump = Math.hypot(predX - stR.x, predY - stR.y);
          if (distJump > 150) {
            stR.x = predX;
            stR.y = predY;
          } else {
            stR.x += (predX - stR.x) * lerpK;
            stR.y += (predY - stR.y) * lerpK;
          }
          const movingVis = Math.hypot(op.vx || 0, op.vy || 0) > 6 || distJump > 2.5;
          stR.walkPhase += frameDt * (movingVis ? 8.5 : 1.4);
          drawX = Math.round(stR.x);
          drawY = Math.round(stR.y);
          dirMode = op.dirMode || 'down';
          facing = op.facing || 1;
          walkPhase = stR.walkPhase;
          attacking = (op.lastAttackAt || 0) > nowMs - 2600;
        }
        // Lưu tọa độ vẽ để click vào nhân vật đang di chuyển vẫn chính xác
        const fsRef = fsById.get(op.uid);
        if (fsRef) {
          fsRef._rx = drawX;
          fsRef._ry = drawY;
        }
        // Khi phát hiện người chơi khác vừa tung chiêu/đánh thường -> phát VFX thật ngay tại màn hình mình
        // QUAN TRỌNG: đọc từ op._rtdb trước (nơi rtdbPositions.js gắn _fx*), fallback về op.* khi chạy Firestore
        this._remoteLastAtk ??= new Map();
        const fxSrc = op._rtdb || {};
        const atkTs = fxSrc._fxAt || op.lastAttackAt || 0;
        const prevAtkTs = this._remoteLastAtk.get(op.uid) || 0;
        const isFreshFx = prevAtkTs > 0 ? atkTs > prevAtkTs : (atkTs > nowMs - 8000);
        if (atkTs > prevAtkTs && isFreshFx) {
          this._remoteLastAtk.set(op.uid, atkTs);
          const col = fxSrc._fxColor || op.atkColor || '#79e8ff';
          const ang = Number.isFinite(fxSrc._fxAngle) ? fxSrc._fxAngle
            : Number.isFinite(op.lastAtkAngle) ? op.lastAtkAngle
            : (facing >= 0 ? 0 : Math.PI);
          const kind = fxSrc._fxKind || op.lastAtkKind || 'basic';
          const sName = fxSrc._fxName || op.lastSkillName || '';
          const sRad = fxSrc._fxRadius || op.lastSkillRadius || 72;
          const sWepId = fxSrc._fxWeapon || op.weaponId || 'sword';
          const sSlot = Number.isFinite(fxSrc._fxSlot) ? fxSrc._fxSlot : (Number.isFinite(op.lastSkillSlot) ? op.lastSkillSlot : 0);
          const sSkillId = fxSrc._fxSkillId || op.lastSkillId || '';
          if (kind === 'skill') {
            // Phát ĐÚNG VFX chiêu thức gốc (gồm cả 8/8 Gemini VFX flipbook) ở vị trí người chơi khác
            const wDef = WEAPONS[sWepId] || WEAPONS.sword;
            const skDef = (wDef?.skills || []).find((s) => s.id === sSkillId) || (wDef?.skills || [])[sSlot] || {
              id: sSkillId || 'remote_sk',
              name: sName,
              color: col,
              radius: sRad,
              type: 'aoe'
            };
            try {
              const fakeTarget = { x: drawX + Math.cos(ang) * Math.min(110, sRad * 0.7), y: drawY + Math.sin(ang) * Math.min(110, sRad * 0.7) };
              const fakeCaster = { player: { x: drawX, y: drawY, facing, dirMode }, zone: this.zone, time: this.time };
              enqueueSkillVfx(this, skillVfxForCast(fakeCaster, wDef, skDef, sSlot, fakeTarget, ang));
            } catch {}
            this.effects.push({
              type: 'impact',
              x: drawX,
              y: drawY - 8,
              color: col,
              radius: Math.min(110, Math.max(48, sRad * 0.65)),
              life: 0.52,
              maxLife: 0.52
            });
            this.spawnRing(drawX, drawY - 4, col, Math.min(82, Math.max(40, sRad * 0.5)));
            if (sName) this.spawnText(drawX, drawY - 56, sName, col, true);
          } else {
            this.spawnCrescent(drawX + Math.cos(ang) * 28, drawY - 8 + Math.sin(ang) * 28, ang, col, 32);
            this.spawnBurstShards(drawX + Math.cos(ang) * 24, drawY - 8 + Math.sin(ang) * 24, col, 6, ang, 1.35);
          }
        }
        drawList.push({
          y: drawY,
          fn: () => {
            if (attacking) {
              const pulse = (Math.sin(this.time * 14) + 1) * 0.5;
              ctx.save();
              ctx.strokeStyle = fxSrc._fxColor || op.atkColor || '#79e8ff';
              ctx.lineWidth = 2.2;
              ctx.globalAlpha = 0.45 + pulse * 0.45;
              ctx.beginPath();
              ctx.arc(drawX, drawY - 4, 24 + pulse * 18, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
            // Làm tròn tọa độ pixel (drawX, drawY) và hiển thị đầy đủ Phi Kiếm + Vũ Dực của người chơi khác
            const remoteLook=remoteAppearance(op);
            if(remoteLook.aura&&op._rtdb?.anim!=='defeat')drawGearSetAura(ctx,drawX,drawY+12,remoteLook.aura,this.time,{quiet:true});
            drawCharacterSprite(ctx, drawX, drawY, {
              characterId: remoteLook.characterId,
              gender: remoteLook.gender,
              costumeLook: remoteLook.costumeLook,
              hat: op.hat || 'bamboo',
              robe: op.robe || 'jade',
              weapon: op.weaponId || 'sword',
              weaponLevel: op.weaponLevel || 1,
              enhanceLv: op.enhanceLv || 0,
              showWeapon: true,
              weaponStowed: shouldStowWeapon(this.zone, !!(this.trial || this.arenaMatch || attacking)),
              dirMode,
              aimAngle: facing >= 0 ? 0 : Math.PI,
              walkPhase,
              isMoving: op._rtdb ? op._rtdb.anim==='walk' : Math.hypot(op.vx || 0, op.vy || 0) > 6,
              meditating: op._rtdb?.anim==='meditate',
              hitFlash: op._rtdb?.anim==='hurt',
              defeatProgress: op._rtdb?.anim==='defeat' ? Math.max(.001,Math.min(1,(nowMs-(op._rtdb.updatedAt||nowMs))/1650)) : 0,
              attacking: attacking && !['meditate','hurt','defeat'].includes(op._rtdb?.anim) ? Math.abs(Math.sin(this.time * 10)) : 0,
              facing,
              mountId: op.mounted ? (op.mountId || null) : null,
              mountLv: op.mountLv || 1,
              wingId: op.wingId || null,
              wingLv: op.wingLv || 1,
              wingAction: { dash: false, ultimate: attacking },
              scale: 1.95
            });
            fieldLabels.push({ kind: 'npc', text: attacking ? `⚔ ${op.name}` : `👤 ${op.name}`, x: drawX, y: drawY - 40, color: attacking ? '#ffd466' : '#7ef0ff', priority: 60 });
          }
        });
      });
      for (const uid of this._otherRender.keys()) {
        if (!seenUids.has(uid)) this._otherRender.delete(uid);
      }
    }

    if (this.zone.id === 'village') {
      drawArenaEntryProp(ctx, ARENA_ENTRY.x, ARENA_ENTRY.y, this.time);
    }

    this.zone.npcs.forEach((npc) => {
      drawList.push({
        y: npc.y,
        fn: () => {
          const zoneId=this.zone.id,badge=getNpcBadge(this.profile,npc.id,zoneId);
          const talkSince=this.guildNpcTalk?.id===npc.id?this.guildNpcTalk.since:null;
          if(zoneId==='demonCity'&&!cityNpcIdentity(zoneId,npc.id,npc.name))drawDemonNpc(ctx,npc,this.time,badge,npc.title||'');
          else drawVillageNpc(ctx,npc,this.time,badge,npc.title||'',zoneId,talkSince);
        }
      });
    });

    this.enemies.forEach((e) => {
      if (e.dead && !(e.deathAnim > 0)) return;
      if(e.rig){
        const head=e.rig.segments[0];
        drawList.push({y:head.y,fn:()=>{
          ctx.save();
          if(e.dead)ctx.globalAlpha*=Math.min(1,e.deathAnim/.7);
          e.rig.draw(ctx,{showThreat:!sharedThreats});ctx.restore();
          if(!e.dead)fieldLabels.push({kind:'enemy',text:e.name+' Lv.'+e.lv,x:head.x,y:head.y-head.z-e.rig.labelOffset(),
            color:'#a6ffe6',priority:80,bar:{fraction:e.hp/e.maxHp,color:'#40cdaa'}});
        }});
        return;
      }
      if (e.isArenaRival && e.rivalMeta) {
        drawList.push({
          y: e.y,
          fn: () => {
            const rm = e.rivalMeta;
            drawCharacterSprite(ctx, e.x, e.y, {
              gender: rm.gender,
              hat: rm.hat,
              robe: rm.robe,
              weapon: rm.weapon,
              showWeapon: true,
              dirMode: e.dirMode || 'left',
              aimAngle: e.facing >= 0 ? 0 : Math.PI,
              walkPhase: e.walkAnim || this.time * 2,
              facing: e.facing || -1,
              scale: 2.05
            });
            fieldLabels.push({kind:'boss',text:e._guildContest?rm.name:`${rm.name} (#${rm.rank})`,x:e.x,y:e.y-42,color:'#ffb48a',priority:70,bar:e._guildContest?{fraction:e.hp/e.maxHp,color:'#d98170'}:undefined});
          }
        });
        return;
      }
      if (Math.abs(e.x-this.camera.x-vw/2)>vw/2+110 || Math.abs(e.y-this.camera.y-vh/2)>vh/2+110) return;
      drawList.push({
        y: e.y,
        fn: () => {
          const art=e.thunderBoss?{...e,kind:'tortoiseBoss'}:e.studioMonster?{...e,kind:e.studioMonster.spriteKind}:e;
          const pineChibi=getPineChibiFrame(art,this.time,this.zone.id);
          const sheetSpr = pineChibi || getPineMonsterFrame(art, this.time, this.zone.id) || getLinhLoCocFrame(art, this.time) || getDawnSealFrame(art, this.time) || getGlassTideFrame(art, this.time) || getEmberBellFrame(art, this.time) || getVoidInkFrame(art, this.time) || getOriginPrismFrame(art, this.time);
          const artKey=monsterArtKey(art), authored=tryGetCustomMonsterImage(artKey);
          const portrait=!sheetSpr&&!exactMonsterArtKey(art)&&(
            getFrontierPortrait(e.kind,this.zone.id,e.boss) ||
            (art.kind!==e.kind&&getFrontierPortrait(art.kind,this.zone.id,e.boss))
          );
          const spr = sheetSpr || portrait || authored || frontierSprite(art.kind,Math.floor((e.walkAnim||0)*4)%(this.zone.spirit?3:2)) || getMonsterSprite(art.kind, art);
          const body=frontierBody(art.kind);
          let hSize=e.thunderBoss?THUNDER_BOSS_SIZE:e.tombArt?TOMB_MONSTERS[e.tombArt].size:e.studioMonster?.size||getPineMonsterSize(art, this.zone.id)||(body?body.size:e.boss?92:64);
          const aspect=spr.width&&spr.height?spr.width/spr.height:1;
          if(body&&aspect>1.45)hSize*=1.45/aspect;
          const wSize=hSize*aspect;
          const bob = Math.sin(this.time * 5 + e.id) * 1.5;
          ctx.save();
          ctx.translate(Math.round(e.x), Math.round(e.y));
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.beginPath();
          ctx.ellipse(0, hSize * 0.34, wSize * 0.3, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          if (body&&e.boss) drawFrontierBossAura(ctx,e,this.time,wSize,hSize);
          else if (e.boss) {
            ctx.strokeStyle = 'rgba(255, 208, 77, 0.55)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, hSize * 0.34, wSize * 0.42, 9, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (this.targetEnemyId === e.id) {
            ctx.strokeStyle = '#ff5e5e';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(0, hSize * 0.34, wSize * 0.46, 10, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          if(!flyingDragons.has(e)&&!drawThunderBoss(ctx,e,this.time)&&!drawTombMonster(ctx,e,this.time)&&
            !drawStudioMonster(ctx,e)&&!(e.boss&&(drawBossStudioOverride(ctx,e,this.time,hSize)||drawBossSheet(ctx,e.customAssetKey,e,this.time,hSize)))){
            const zoneId=this.zone.id;
            const motionKey=portrait&&(frontierPortraitKey(e.kind,zoneId,e.boss)||
              frontierPortraitKey(art.kind,zoneId,e.boss));
            const motion=getFrontierMotionFrame(portrait,motionKey,e,this.time);
            const renderEnemy=pineChibi||portrait?{...e,variant:null}:authored&&!sheetSpr
              ?{...e,variant:artKey===exactMonsterArtKey(art)?null:e.variant,stablePose:true}:e;
            drawMonsterAnimated(ctx,spr,renderEnemy,this.time,wSize,hSize,body,motion);
          }
          if(e._encounter?.guard>0&&!e.dead){const r=Math.min(64,hSize*.42);ctx.save();ctx.strokeStyle='#edcf87';ctx.globalAlpha=.75;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,hSize*.3,r,13,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#15242b';ctx.fillRect(-28,-hSize*.65-10,56,5);ctx.fillStyle='#edcf87';ctx.fillRect(-27,-hSize*.65-9,54*e._encounter.guard/100,3);ctx.restore();}
          drawEnemySlowStatus(ctx,e,this.time,wSize,hSize);
          ctx.restore();
          if(e.dead) return;
          const close = Math.hypot(e.x-this.player.x,e.y-this.player.y)<165;
          const selected=this.targetEnemyId===e.id;
          if(this.displayMode!=='near' && !e.boss && !selected && !close && e.hp===e.maxHp) return;

          const archTag = e.archetype ? `[${e.archetype}] ` : '';
          const enemyElem=monsterElement(e,rulesFor(this.profile));
          fieldLabels.push({kind:e.boss?'boss':'enemy',text:`${enemyElem!=='none'&&rulesFor(this.profile).enabled?'['+ELEMENTS[enemyElem].name+'] ':''}${archTag}${e.name} Lv.${e.lv}`,
            x:e.x,y:e.y-hSize*.72,color:e.boss?'#ffd76b':(e.archetype && ARCHETYPE_COLORS[e.archetype]) || '#f2e9db',
            priority:selected?85:e.boss?80:50,
            bar:{fraction:e.hp/e.maxHp,color:e.boss?(e.phase===2?'#ed5350':'#db9b48'):'#c6534b'}});
        }
      });
    });

    const rarBeamColors = ['#a6b8c9', '#56e896', '#5cb8ff', '#ca85ff', '#ffc44d','#ffe7a0','#ff9585','#e6a5ff','#a7fff0'];
    const rarTextColors = ['#e0e8f0', '#7affb0', '#78ccff', '#dba6ff', '#ffd56b','#ffe7a0','#ff9585','#e6a5ff','#a7fff0'];
    this.drops.forEach((d) => {
      drawList.push({
        y: d.y,
        fn: () => {
          const hover = Math.sin(this.time * 4 + d.x) * 2;
          const dy = d.y - d.z + hover;
          ctx.save();
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 4, 11, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          if (d.kind === 'gear' && d.gear) {
            const col = rarBeamColors[d.gear.rarityIdx] || '#fff';
            const beamH = 28 + d.gear.rarityIdx * 10;
            const grad = ctx.createLinearGradient(d.x, d.y, d.x, d.y - beamH);
            grad.addColorStop(0, col);
            grad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.globalAlpha = 0.42;
            ctx.fillStyle = grad;
            ctx.fillRect(d.x - 9, d.y - beamH, 18, beamH);
            ctx.globalAlpha = 1;

            const customGearImage=this.profile._studioSandbox?studioImage(d.gear.iconAsset||this.studioContent?.items[d.gear.studioItemId]?.asset):null;
            const iconSlot=d.gear.slot==='weapon2'?'weapon':d.gear.slot,r=d.gear.rarityIdx;
            const gearUrl=getGearIconUrl(iconSlot,r,d.gear,{profile:this.profile});
            let gImg=customGearImage;
            if(!gImg&&typeof gearUrl==='string'&&gearUrl.startsWith('assets/')&&typeof Image!=='undefined'){this._dropImgCache||={};if(!this._dropImgCache[gearUrl]){const im=new Image();im.src=gearUrl;this._dropImgCache[gearUrl]=im;}const im=this._dropImgCache[gearUrl];if(im.complete&&im.naturalWidth)gImg=im;}
            gImg||=gameAssets.ready&&gameAssets.gear[`${iconSlot}_${Math.min(4,r)}`];
            if(!gImg&&['ring','belt','bracer'].includes(iconSlot)&&typeof Image!=='undefined'){this._dropImgCache||={};const url=`assets/gear/${iconSlot}_${r}.png`;if(!this._dropImgCache[url]){const im=new Image();im.src=url;this._dropImgCache[url]=im;}const im=this._dropImgCache[url];if(im.complete&&im.naturalWidth)gImg=im;}
            if (gImg) {
              ctx.drawImage(gImg, d.x - 15, dy - 26, 30, 30);
            } else {
              ctx.fillStyle = col;
              ctx.fillRect(d.x - 8, dy - 16, 16, 16);
            }
            fieldLabels.push({kind:'ground-loot',loot:true,text:d.gear.name,x:d.x,y:dy-29,
              color:rarTextColors[d.gear.rarityIdx]||'#fff',priority:30+(d.gear.rarityIdx||0)});
          } else if (d.kind === 'nguyenBao' || d.kind === 'jade') {
            // Vẽ sprite pixel-art Nguyên Bảo / Linh Ngọc đồng bộ trên mặt đất
            const nbUrl = d.kind === 'jade' ? 'assets/ui/linh-ngoc.png?v=20261227a' : 'assets/ui/nguyen-bao.png?v=20261227a';
            if (!this._dropImgCache) this._dropImgCache = {};
            if (!this._dropImgCache[nbUrl]) {
              const im = new Image();
              im.src = nbUrl;
              this._dropImgCache[nbUrl] = im;
            }
            const nbImg = this._dropImgCache[nbUrl];
            if (nbImg.complete && nbImg.naturalWidth > 0) {
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(nbImg, Math.round(d.x - 10), Math.round(dy - 18), 20, 20);
            } else {
              ctx.fillStyle = '#d98f18';
              ctx.beginPath();
              ctx.ellipse(d.x, dy - 7, 8, 5, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#ffd95e';
              ctx.beginPath();
              ctx.ellipse(d.x, dy - 9, 6.5, 3.8, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            const customItem=this.profile._studioSandbox?this.studioContent?.items[d.itemId]:null;
            const iconUrl = customItem?.asset||getUiIconUrl(customItem?({hp:'hpPot',mp:'mpPot',xp:'cultivatePill'}[customItem.type]||'iron'):d.itemId);
            if (iconUrl) {
              if (!this._dropImgCache) this._dropImgCache = {};
              if (!this._dropImgCache[iconUrl]) {
                const im = new Image();
                im.src = iconUrl;
                this._dropImgCache[iconUrl] = im;
              }
              const cached = this._dropImgCache[iconUrl];
              if (cached.complete) ctx.drawImage(cached, d.x - 10, dy - 18, 20, 20);
            } else {
              ctx.fillStyle = '#ff7b7b';
              ctx.beginPath();
              ctx.arc(d.x, dy - 8, 6, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }
      });
    });

    const activeWing = this.profile.wings ? this.profile.wings.equipped : null;
    const activeWingLv = activeWing ? ((this.profile.wings.levels && this.profile.wings.levels[activeWing]) || 1) : 1;
    // Linh sủng tự đi quanh: xếp lớp theo tọa độ thực của sprite.
    for(const ally of this.trial?.encounterParty?.members||this.guildContest?.allies||[]){if(ally.hp<=0||Math.abs(ally.x-this.camera.x-vw/2)>vw/2+90||Math.abs(ally.y-this.camera.y-vh/2)>vh/2+90)continue;drawList.push({y:ally.y,fn:()=>{drawCharacterSprite(ctx,ally.x,ally.y,{characterId:ally.characterId,gender:ally.gender,weapon:ally.weapon,facing:ally.facing,walkPhase:ally.walkPhase,isMoving:ally.moving,attacking:ally.attackAnim,showWeapon:true,scale:1});fieldLabels.push({kind:'player',text:ally.name+' · AI',x:ally.x,y:ally.y-42,color:ally.color,priority:62,bar:{fraction:ally.hp/ally.maxHp,color:ally.color}});}});}
    const companionPose=petPose(this);
    if(companionPose)drawList.push({y:companionPose.y-10,fn:()=>drawPet(ctx,this,companionPose)});
    drawList.push({
      y: this.player.y,
      fn: () => {
        const defeatProg = this.player.defeatTimer > 0
          ? Math.max(.001, 1 - (this.player.defeatTimer / (this.player.defeatDuration || 1.65)))
          : 0;
        if(!defeatProg)drawGearSetAura(ctx,this.player.x,this.player.y+12,setAuraFromProfile(this.profile),this.time,{quiet:!!activeMount});
        if(!defeatProg)drawBloodlineAura(ctx,this.profile,this.player,this.time,{safe:this.zone.safe,pulse:this._bloodlinePulse});
        if(!drawStudioPlayer(this,ctx))drawCharacterSprite(ctx, this.player.x, this.player.y, {
          hat: this.profile.hat,
          robe: this.profile.robe,
          gender: this.profile.gender,
          characterId: this.profile.characterId || '',
          costumeLook: costumeLookFromProfile(this.profile),
          weapon: this.profile.weaponId,
          weaponLevel: getActiveWeaponLevel(this.profile, this.profile.weaponId),
          weaponAppearance: equippedWeaponAppearance(this.profile),
          enhanceLv: this.profile.slotEnhance?.[this.profile.activeWeaponSlot === 'weapon2' ? 'weapon2' : 'weapon'] || 0,
          bowBasic: this.player._bowBasic || null,
          showWeapon: !this.weaponFlight,
          weaponStowed: shouldStowWeapon(this.zone, !!(this.trial || this.arenaMatch || this.guildContest || this.weaponFlight || this.player.atkAnim > .04)),
          weaponSide: this.player.weaponSide,
          walkPhase: this.player.walkPhase,
          facing: this.player.facing,
          dirMode: this.player.dirMode,
          aimAngle: this.player.aimAngle,
          isMoving: this.player.isMoving,
          meditating: this.player.meditating,
          attacking: this.player.atkAnim,
          hitFlash: this.player.hitTimer > 0,
          defeatProgress: defeatProg,
          mountId: activeMount,
          mountSkin: baoSkin(this.profile,'sword',activeMount),
          mountLv: activeMount ? (this.profile.mounts.levels[activeMount]||1) : 1,
          wingId: this.profile._studioSandbox&&this.studioCharacter?.costume?.wingId||activeWing,
          wingLv: activeWingLv,
          wingSkin: baoSkin(this.profile,'wing',activeWing),
          wingAction: {dash:this.player.dashActive>0,ultimate:this.player.wingUltimateTimer>0},
          scale: 2.0,
          heightScale: 1.15,
          poseMotion: this._playerPoseMotion ||= {},
          poseTime: this.time,
          dashSeconds: this.player.dashActive,
          dashAngle: Math.atan2(this.player.dashVy,this.player.dashVx),
          flightCastDirection: Number.isFinite(this.player._lastAtkAngle) ? angleToDirMode(this.player._lastAtkAngle) : null
        });
        fieldLabels.push({kind:'player',text:this.profile.name,x:this.player.x,
          y:this.player.y+29+21/(this.zoom||1),fontPx:11,color:'#c2eed9',priority:100});
      }
    });

    // Y-sorting: merge tall modular props (tea bushes, Camellia trees, pavilion, pines, rocks) right into drawList!
    if (isTiledBiomeZone(this.zone)) {
      pushTiledBiomeProps(ctx, this.zone, drawList, this.camera, vw, vh,this.time);
    }
    // Quầng và hình triệu hồi lớn nằm sau hàng sprite. Nét pixel và đầu đạn vẫn ở lớp trước.
    for(const fx of this.effects){
      if(fx.delay>0)continue;
      ctx.save();
      if((fx.type==='signatureSkill'||fx.type==='advancedSkill')&&drawSkillBehindActors(fx))drawSkillVfx(ctx,fx,'behind');
      else if(fx.type==='wideSkillVfx'&&drawSkillBehindActors(fx))drawWideSkillVfx(ctx,fx,'front',this.player);
      else if(fx.type==='fistSkillVfx')drawFistSkillVfx(ctx,fx,'front',this.player);
      else if(fx.type==='bowSkillVfx'||fx.type==='bowImpactVfx')drawBowSkillVfx(ctx,fx,'front');
      ctx.restore();
    }
    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach((item) => item.fn());
    drawStudioLayer(ctx,this.zone,'foreground',studioView);
    // Shade scenery and actors, then restore light sources before bright projectiles, skills and labels.
    drawDaylightTint(ctx,this.zone,daylight,studioView);
    drawWeatherField(ctx,this.zone,visualWeather,studioView,this.time,daylight,{animate:!reducedMapMotion()});
    drawNightLights(ctx,this._mapMotion.scene,studioView,this.time,daylight,{animate:!reducedMapMotion(),shelter:visualWeather.shelter,only:atmosphere?'lantern':null});
    if (isTiledBiomeZone(this.zone)) {
      drawTiledBiomeOverlay(ctx, this.zone, this.time, this.camera, vw, vh);
    }

    // Projectiles (with directional glow)
    this.projectiles.forEach((pr) => {
      drawSkillProjectileTrace(ctx,pr);
      if (pr.weaponId === 'bow') drawBowProjectileOverride(ctx, pr);
      else if (pr.weaponId === 'brush') drawBrushProjectileOverride(ctx, pr);
      else drawStyledProjectile(ctx, pr);
    });
    drawWeaponFlight(ctx,this.weaponFlight);
    // Foreground Combat VFX (Crescents, Rain Shards, Diamond Sparks, Lightning)
    this.effects.forEach((fx) => {
      if (fx.delay && fx.delay > 0) return;
      if(fx.type==='fistSkillVfx'||fx.type==='bowSkillVfx'||fx.type==='bowImpactVfx')return;
      if(fx.type==='wideSkillVfx'&&drawSkillBehindActors(fx))return;
      const p = fx.life / fx.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.min(1, p * 1.15);

      if(fx.type==='flowerFanCast'){drawFlowerFanCast(ctx,fx,false);}
      else if(fx.type==='frontierSkill'){drawFrontierSkill(ctx,fx);}
      else if(fx.type==='tidalSplash'){drawTidalSplash(ctx,fx);}
      else if(fx.type==='thunderBossImpact'){drawThunderImpact(ctx,fx);}
      else if(fx.type==='tombImpact'){drawTombImpact(ctx,fx);}
      else if(fx.type==='petSkill'||fx.type==='petSoul'){
        drawPetCombatVfx(ctx,fx,'front');
      } else if(fx.type==='elementAffinity'){
        drawAffinityFx(ctx,fx);
      } else if(fx.type==='monsterRay'){
        ctx.strokeStyle=fx.color;ctx.lineWidth=5*p+1;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();
        ctx.strokeStyle='#fff1bf';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();
      } else if (fx.type === 'advancedSkill'||fx.type==='signatureSkill') {
        drawSkillVfx(ctx,fx,drawSkillBehindActors(fx)?'accent':'front');
      } else if (fx.type === 'brushSkillVfx' || fx.type === 'brushImpactVfx') {
        ctx.globalAlpha = 1;
        drawBrushSkillVfx(ctx, fx, 'front', this.player);
      } else if (fx.type === 'wideSkillVfx') {
        ctx.globalAlpha = 1;
        drawWideSkillVfx(ctx, fx, 'front', this.player);
      } else if (fx.type === 'powerGain') {
        drawPowerGainAura(ctx,fx,this.player);
      } else if (fx.type === 'ring') {
        if(Number.isFinite(fx.x)&&Number.isFinite(fx.y)&&Number.isFinite(fx.radius)&&
          fx.radius>0&&Number.isFinite(p)&&p>0){
          const remaining=Math.min(1,p);
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, fx.radius * (1.2 - remaining * 0.45), 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (fx.type === 'impact') {
        ctx.globalAlpha=1;
        drawImpact(ctx,fx);
      } else if (fx.type === 'crescent') {
        ctx.translate(fx.x, fx.y);
        ctx.rotate(fx.angle);
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 6 * p + 2;
        ctx.beginPath();
        ctx.arc(-8, 0, fx.radius, -1.0, 1.0);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5 * p;
        ctx.beginPath();
        ctx.arc(-6, 0, fx.radius * 0.96, -0.8, 0.8);
        ctx.stroke();
      } else if (fx.type === 'shard') {
        ctx.translate(fx.x, fx.y);
        ctx.rotate(Math.atan2(fx.vy, fx.vx));
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.moveTo(fx.size * 1.6, 0);
        ctx.lineTo(0, -fx.size * 0.65);
        ctx.lineTo(-fx.size, 0);
        ctx.lineTo(0, fx.size * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-1, -1, 3, 2);
      } else if (fx.type === 'rainShard') {
        const prog = 1 - p;
        const cx = fx.x + (fx.tx - fx.x) * prog;
        const cy = fx.y + (fx.ty - fx.y) * prog;
        const ang = Math.atan2(fx.ty - fx.y, fx.tx - fx.x);
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        // Trail
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(4, 0);
        ctx.stroke();
        // Glowing blade/diamond tip
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-2, -3.5);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-2, 3.5);
        ctx.closePath();
        ctx.fill();
      } else if (fx.type === 'bolt') {
        if (fx.epic && Array.isArray(fx.mainPts)) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, p * 1.35);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          // Storm cloud vortex at bolt origin
          const top = fx.mainPts[0];
          const cloudG = ctx.createRadialGradient(top.x, top.y, 4, top.x, top.y, 58);
          cloudG.addColorStop(0, `rgba(224, 176, 255, ${0.55 * p})`);
          cloudG.addColorStop(0.5, `rgba(92, 42, 148, ${0.35 * p})`);
          cloudG.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = cloudG;
          ctx.beginPath();
          ctx.ellipse(top.x, top.y, 60, 24, 0, 0, Math.PI * 2);
          ctx.fill();

          const tracePts = (pts) => {
            ctx.beginPath();
            pts.forEach((pt, idx) => {
              const jx = idx === 0 || idx === pts.length - 1 ? 0 : (Math.random() - 0.5) * 3.5;
              if (idx === 0) ctx.moveTo(pt.x + jx, pt.y);
              else ctx.lineTo(pt.x + jx, pt.y);
            });
          };
          // 1) Wide violet outer plasma glow
          ctx.shadowColor = '#c070ff';
          ctx.shadowBlur = 20 * p;
          ctx.strokeStyle = `rgba(182, 92, 255, ${0.55 * p})`;
          ctx.lineWidth = Math.max(2, 14 * p);
          tracePts(fx.mainPts);
          ctx.stroke();

          // 2) Side lightning branches
          (fx.branches || []).forEach((bPts) => {
            ctx.strokeStyle = `rgba(176, 224, 255, ${0.75 * p})`;
            ctx.lineWidth = Math.max(1, 3.2 * p);
            tracePts(bPts);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(0.7, 1.3 * p);
            ctx.stroke();
          });

          // 3) Mid electric core + blinding white-gold center
          ctx.strokeStyle = fx.color || '#e0b3ff';
          ctx.lineWidth = Math.max(1.5, 6 * p);
          tracePts(fx.mainPts);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1, 2.6 * p);
          ctx.stroke();

          // 4) Ground impact flash + radial crackle
          const impR = (fx.radius || 52) * (0.45 + (1 - p) * 0.75);
          const impG = ctx.createRadialGradient(fx.x, fx.y, 2, fx.x, fx.y, impR);
          impG.addColorStop(0, `rgba(255, 252, 225, ${0.9 * p})`);
          impG.addColorStop(0.35, `rgba(205, 130, 255, ${0.55 * p})`);
          impG.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = impG;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, impR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(fx.x - 14, fx.y - 190);
          ctx.lineTo(fx.x + 12, fx.y - 125);
          ctx.lineTo(fx.x - 10, fx.y - 70);
          ctx.lineTo(fx.x + 8, fx.y - 32);
          ctx.lineTo(fx.x, fx.y);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.restore();
    });

    // Vẽ viền báo đòn và tâm ngắm sau các hiệu ứng để người chơi còn thấy lối né.
    const cueZoom = this.zoom || 1;
    drawThreatRims(ctx,threatCues,cueZoom,tideSplash);
    if (landingPreview) drawLandingMark(ctx,landingPreview,this.time,cueZoom,landingDanger,true);
    else if (landingVisible) drawLandingMark(ctx,landingMark,this.time,cueZoom,landingInThreat(landingMark,threatCues));
    if (this.skillAim?.plan) drawSkillAim(ctx,this.skillAim.plan,cueZoom);

    // Reserve the character/wing silhouette and stack visible field labels in Y.
    // Ground gear labels and collected loot share a single four-label budget.
    this.texts.forEach((tx,i)=>{
      if(tx.kind==='loot')fieldLabels.push({kind:'pickup',loot:true,text:tx.text,
        x:tx.x,y:tx.y,fontPx:tx.big?12:10,color:tx.color,alpha:Math.min(1,tx.life*1.4),
        priority:65+Math.min(5,i*.001)});
    });
    const placedLabels=layoutFieldLabels(ctx,fieldLabels,{camera:this.camera,width:vw,height:vh,
      zoom:this.zoom||1,player:this.player,wing:!!activeWing,mount:!!activeMount,insets:this.fieldLabelInsets});
    drawFieldLabels(ctx,placedLabels,this.zoom||1);
    // Combat feedback remains uncapped and separate from the loot display budget.
    this.texts.forEach((tx) => {
      if(tx.kind==='loot')return;
      if(tx.kind==='fanDamage'){
        drawFanDamageText(ctx,tx,this.camera,vw,vh,this.zoom||1,this.fieldLabelInsets);
        return;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, tx.life * 1.4);
      ctx.font = 'bold '+((tx.big?17:12)/(this.zoom||1))+'px sans-serif';
      ctx.textAlign = 'center';
      if(tx.powerGain){const zoom=this.zoom||1;ctx.font='bold '+(14/zoom)+'px sans-serif';const limit=vw*.90,ww=Math.min(limit*.5,ctx.measureText(tx.text).width*.5+5/zoom),xx=Math.min(this.camera.x+vw-ww,Math.max(this.camera.x+ww,tx.x)),yy=Math.max(this.camera.y+75/zoom,tx.y);ctx.strokeStyle='#142722';ctx.lineWidth=3/zoom;ctx.fillStyle=tx.color;ctx.strokeText(tx.text,xx,yy,limit);ctx.fillText(tx.text,xx,yy,limit);ctx.restore();return;}
      ctx.strokeStyle = '#0a0c10';
      ctx.lineWidth = 3/(this.zoom||1);
      ctx.lineJoin='round';
      ctx.strokeText(tx.text,tx.x,tx.y);
      ctx.fillStyle = tx.color;
      ctx.fillText(tx.text, tx.x, tx.y);
      ctx.restore();
    });
    if (landingGuide){
      const hit=drawLandingGuide(ctx,this.player,landingGuide,cueZoom);
      this._landingGuideTap={x:(hit.x-Math.round(this.camera.x+sx))*cueZoom,
        y:(hit.y-Math.round(this.camera.y+sy))*cueZoom,point:landingGuide,zone:this.zone};
    }

    ctx.restore();


    // Subtle cinematic vignette without obscuring the map.
    const v=ctx.createRadialGradient(vw/2,vh*.48,vw*.20,vw/2,vh*.48,Math.max(vw,vh)*.66);
    v.addColorStop(0,'rgba(4,12,25,0)'); v.addColorStop(1,'rgba(3,9,18,.34)');
    ctx.fillStyle=v; ctx.fillRect(0,0,vw,vh);
    this.drawZoneAtmosphere(ctx,vw,vh);
    if (this._visualHitstop > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(236, 253, 245, ${Math.min(0.14, this._visualHitstop * 3.5)})`;
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();
    }
    this.drawQuestFlightOverlay(ctx,vw,vh);
    this.renderMinimap();
  }

  drawZoneAtmosphere(ctx,w,h) {
    const id=this.zone.id;
    if(this.zone.frontier){ctx.save();for(let i=0;i<28;i++){const x=((i*173+Math.sin(this.time*.6+i)*34)%w+w)%w,y=((i*131-this.time*(7+i%5))%h+h)%h;ctx.fillStyle=this.zone.accent;ctx.globalAlpha=.18+.22*(.5+.5*Math.sin(i+this.time*2));ctx.fillRect(x,y,i%7===0?3:2,i%7===0?3:2);}ctx.restore();return;}
    if(id!=='frost'&&id!=='ember'&&id!=='swordTomb'){
      if(this.displayMode==='near')return;
      ctx.save();
      for(let i=0;i<18;i++){const x=((i*167+Math.sin(this.time*.55+i)*24)%w+w)%w,y=((i*131-this.time*(6+i%5))%h+h)%h;ctx.globalAlpha=.22+.13*Math.sin(i+this.time);ctx.fillStyle=i%3?'#b5ecc9':'#ffdba0';ctx.fillRect(x,y,2,2);}
      ctx.restore();return;
    }
    if(id==='frost')return; // snow is supplied by the shared dynamic weather renderer
    const cold=false, tomb=id==='swordTomb';
    ctx.save();
    for(let i=0;i<(tomb?18:34);i++){
      const pace=8+(i%7)*5;
      const y0=(i*97+(cold?this.time*pace:-this.time*pace))%(h+30);
      const y=(y0+h+30)%(h+30)-15;
      const x=((i*139+Math.sin(this.time*.7+i)*22+(cold?this.time*10:0))%w+w)%w;
      ctx.globalAlpha=(.35+.3*Math.sin(this.time*1.1+i))*(tomb?.7:1);
      ctx.fillStyle=cold?'#e4f5ff':tomb?'#b8a5f2':'#ffb269';
      const size=i%9===0?3:1.75;
      ctx.fillRect(Math.round(x),Math.round(y),size,size);
      if(!cold&&!tomb){ctx.fillStyle='#ffe4b1';ctx.fillRect(x,y-3,1,3);}
    }
    ctx.restore();
  }

  renderMinimap() {
    const mc = this.mctx;
    const cw=this.miniCanvas.width,ch=this.miniCanvas.height,round=this.miniCanvas.dataset?.shape==='round';
    const projection=minimapProjection(this.zone,this.player,cw,ch,round);
    const {x:ox,y:oy,w,h}=projection;
    mc.save();
    mc.beginPath();
    if(round)mc.arc(cw/2,ch/2,Math.min(cw,ch)/2,0,Math.PI*2);else mc.rect(0,0,cw,ch);
    mc.clip();
    mc.imageSmoothingEnabled=false;
    mc.fillStyle='#101f21';mc.fillRect(0,0,cw,ch);
    mc.save();mc.translate(ox,oy);
    if(this.zone.studio?.background||this.zone.studio?.blank){mc.fillStyle=this.zone.ground;mc.fillRect(0,0,w,h);const im=studioImage(this.zone.studio.background);if(im)mc.drawImage(im,0,0,w,h);}
    else if (this.zone.garden) {
      const gImg = getGardenMapImage();
      if (gImg) {
        mc.drawImage(gImg, 0, 0, w, h);
      } else {
        mc.fillStyle = this.zone.ground || '#0c1f2e';
        mc.fillRect(0, 0, w, h);
      }
      mc.fillStyle = 'rgba(5, 16, 26, 0.25)';
      mc.fillRect(0, 0, w, h);
    } else if (this.zone.id === 'village') {
      const vImg = getVillageMapImage();
      if (vImg) {
        mc.drawImage(vImg, 0, 0, w, h);
      } else {
        mc.fillStyle = this.zone.ground || '#0c1f2e';
        mc.fillRect(0, 0, w, h);
      }
      mc.fillStyle = 'rgba(5, 16, 26, 0.16)';
      mc.fillRect(0, 0, w, h);
    } else if (this.zone.arena) {
      mc.fillStyle = '#3d3e3a';
      mc.fillRect(0, 0, w, h);
      mc.strokeStyle = '#c89e54';
      mc.lineWidth = 2;
      mc.strokeRect(4, 4, w - 8, h - 8);
    } else if (isTiledBiomeZone(this.zone)) {
      drawTiledBiomeMinimap(mc, this.zone, w, h);
    } else if (this.zoneBgCanvas) {
      mc.drawImage(this.zoneBgCanvas, 0, 0, w, h);
      mc.fillStyle = 'rgba(5, 16, 26, 0.32)';
      mc.fillRect(0, 0, w, h);
    } else {
      mc.fillStyle = this.zone.ground || '#0c1f2e';
      mc.fillRect(0, 0, w, h);
    }

    mc.restore();
    const sx = w / this.zone.w;
    const sy = h / this.zone.h;

    mc.fillStyle = '#4ef7e6';
    this.zone.portals.forEach((p) => mc.fillRect(ox+p.x * sx - 2, oy+p.y * sy - 2, 4, 4));

    mc.fillStyle = '#5cff96';
    this.herbs.forEach((hb) => {
      if (hb.respawn <= 0) mc.fillRect(ox+hb.x * sx - 1, oy+hb.y * sy - 1, 2, 2);
    });

    this.enemies.forEach((e) => {
      if (e.dead) return;
      mc.fillStyle = e.boss ? '#ffd04d' : '#ff5959';
      const r = e.boss ? 3 : 2;
      mc.fillRect(ox+e.x * sx - r / 2, oy+e.y * sy - r / 2, r, r);
    });

    mc.fillStyle = '#ffffff';
    const px=ox+this.player.x*sx,py=oy+this.player.y*sy;
    if(round){mc.fillStyle='#17332c';mc.fillRect(px-3,py-3,6,6);mc.fillStyle='#fff1af';mc.fillRect(px-2,py-2,4,4);}
    else mc.fillRect(px-2,py-2,4,4);

    // Camera viewport rectangle on vast minimap
    const vw = this.viewW || 400;
    const vh = this.viewH || 760;
    mc.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    mc.lineWidth = 1;
    if(!round)mc.strokeRect(ox+this.camera.x * sx, oy+this.camera.y * sy, vw * sx, vh * sy);
    mc.restore();
  }
}
