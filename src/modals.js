import {gearElementInfo,gearElementDetails,GEAR_ELEMENT_FILTERS} from './gearElementUI.js';
import {equipmentRules,equipmentEnhanceRules,balancedEnhance,rarityCap} from './equipmentSystem.js';
import {progressionFor,studySkills,studyStatus,learnStudy} from './skillProgression.js';
import {renderRegionPanel} from './studioRegionUI.js';
import {ensureDailyProgress} from './dailyProgress.js';
import { renderOnlineHub } from './onlineHub.js?v=20261228duel1';
import { renderChronicleModal } from './chronicleUI.js';
import { renderInheritancePanel } from './inheritanceUI.js';
import { evolvedSkill, branchDetail } from './inheritance.js';
import { describeSkillDetail } from './skillDescriptions.js';
import { getChronicleTitle } from './chronicle.js';
import { renderForgeModal, tribulationMarkup } from './forgeTribulationUI.js';
import { OPS_DEFAULT, activeEvents, eventRates, EVENT_TYPES, formatVnDate } from './gameOps.js';
import {renderBaoCac} from './baoCacUI.js?v=20261230-mobile-panels';
import {renderEventBoard} from './eventBoardUI.js';
import { ADVANCED_RECIPES, ADVANCED_ITEM_NAMES, DUNGEON_MODES } from './cultivationDepth.js';
import { renderDepthPanel } from './cultivationDepthUI.js';
import { spiritAtlasMarkup } from './spiritAtlas.js';
import { sectMarkup, joinSect, donateSect, equipFormation, fightSectBoss, fightSectWar } from './sect.js';
import { wardrobeMarkup, drawWardrobeAvatar, bindWardrobeSkins } from './wardrobe.js?v=20261230-mobile-panels';
import { skillPreviewMarkup, bindSkillPreview } from './skillPreview.js?v=20261226q';
import { skillLoadoutMarkup, bindSkillLoadout, dualLoadoutMarkup, bindDualLoadout, replaceDualWeapon, normalizeDualSkillConfig, swapDualWeaponsConfig } from './skillLoadout.js';
import { hasWeaponLevels, getUnlockedWeaponLevel, getActiveWeaponLevel, setActiveWeaponLevel, getWeaponLevelIconUrl, getWeaponLevelInfo, MAX_WEAPON_VISUAL_LEVEL, FORGE_MATERIALS, getForgeStatus, forgeWeaponLevel } from './weaponLevels.js';
import { resolveWeaponElement } from './weaponVfx.js';
import { renderAutoHealPanel } from './autoHeal.js';
import { renderAutoFarmModal } from './autoFarm.js';
import { renderAdminPanel } from './adminTest.js';
import { renderGardenModal } from './garden.js';
import { renderArenaModal, getVillageMapImage } from './arena.js';
import { renderNpcSideQuestList, claimNpcSideQuest, renderNpcDialogModal, getNpcBadge, hasClaimableSideQuest } from './npcSideQuests.js';
import {renderCityOrderBoard,bindCityOrders} from './cityOrdersUI.js';
import {cityNpcIdentity} from './cityNpcArt.js';
import { getQuestHubAlertFlags, renderDailyActivityBar, renderDemonQuestsPanel, renderChallengesPanel, claimDailyMilestone, claimDemonQuest, claimChallengeQuest } from './questHub.js';
import { renderSetBonusMarkup } from './gameplayDepth.js';
import { renderFriendsModal, invokeWelfare, upgradeGuestToAccount } from './firebaseService.js?v=20261229outfit1';
import { renderWorldChatModal, renderPlayerInspectModal } from './social.js?v=20261229hudclean1';
import {
  fetchMails, claimMail, claimAllMails, redeemGiftcode, submitTicket,
  fetchLeaderboard, fetchPinnedChat, fetchWorldChatV2, sendWorldChatV2, CHAT_CHANNELS, CHAT_EMOJIS,
  CHECKIN_REWARDS as ONLINE_CHECKIN_REWARDS, ONLINE_GIFT_TIERS, canClaimCheckin, claimCheckin as claimOnlineCheckin,
  claimOnlineGift, ensureOnlineState
} from './onlineFeatures.js?v=20261229secure1';
import { getWorldBossState, getSortedDamageBoard, attackWorldBoss } from './worldBoss.js';
import { GEAR_STAT_DEFS, STAT_SCALE, isScaledFlatStat, formatGearStats, calcGearItemScore } from './gearStats.js';
import { formatNumber, formatCompactNumber } from './progressionFeedback.js?v=20261226p';
import { starterQuestStep, guideStarterQuest } from './starterQuestGuide.js';
import { mortalAtlasMarkup, atlasDetail, atlasNeighbors } from './atlas.js';
import {worldGroup} from './worldHierarchy.js';
import {hierarchyDiagram,hierarchyDistrict,hierarchyDetail} from './worldHierarchyUI.js';
import {realmAtlasMarkup,activateRealmDestination} from './realmAtlas.js?v=20261230artfix';
import { frontierSprite, frontierPreview } from './frontierArt.js';
import {
  WEAPONS,
  FEATURE_TEST_ARENA,
  skillUnlocked, skillRequirement,
  REALMS,
  WUXING_ORBS,
  GEAR_SLOTS,
  ALCHEMY_RECIPES,
  QUEST_CHAIN,
  ZONES,
  MOUNTS,
  WINGS,
  CONG_PHAP,
  DAO_FOUNDATION_PERKS,
  DAILY_TASKS,
  CHECKIN_REWARDS,
  WEATHER_CYCLE
} from './data.js';
import { drawHudPortrait } from './sprites.js';
import {
  computeStats,
  canUseAdminTest,
  isAdminTestMode,
  isAdminPanelAllowed,
  temperStat,
  upgradeOrb,
  equipFromBag,
  unequipToBag,
  isWeaponSlot,
  resolveWeaponSlotForItem,
  switchActiveWeaponSlot,
  enhanceEquipped,
  reforgeGear, promoteGear, gearEligible, craftEquipment,
  inscribeGear,
  calcSalvageSilver,
  salvageItem,
  salvageAllLow,
  salvageWrongClassWeapons,
  toggleGearLock,
  expandBagCapacity,
  calcGearCompare,
  useBagConsumable,
  useBagConsumableBatch,
  brewAlchemy,
  redeemGiftCode,
  unlockOrEquipMount,
  upgradeMount,
  unlockOrEquipWing,
  unequipWing,
  upgradeWing,
  claimDailyTask,
  claimCheckin,
  getOfflineCultivationGain,
  claimOfflineCultivation,
  applyLoadoutPreset,
  saveCurrentToPreset,
  getActiveQuest,
  MAX_CHARACTER_SLOTS,
  saveProfile
} from './state.js?v=20261229batch1';
import { getGearIconUrl, getMountIconUrl, getWingIconUrl, getWeaponArtUrl, getOrbIconUrl, getUiIconUrl, getWorkshopIconUrl } from './itemArt.js';
import { getSkillIconUrl } from './skillIcons.js';
import { sound, audioSettingsMarkup, bindAudioSettings } from './audio.js';
import { MAX_ENHANCE_LEVEL, getEnhanceConfig, getEffectiveEnhanceRate, getEnhanceVisualTier } from './enhanceSystem.js';
import {ELEMENTS,FIVE,ROOT_INFO,chooseRoot,rulesFor,weaponElement,resonancePair,rootActionQuote,applyRootAction,rootType,VARIANT_ROOTS} from './elementSystem.js';
import {renderRootPanel} from './rootUI.js';

const MODAL_TITLES = {
  weapons: 'Vạn Binh Các',
  cultivation: 'Tu Hành · Cảnh Giới & Ngũ Hành',
  bag: 'Trang Bị & Hành Trang',
  mounts: 'Ngự Kiếm & Vũ Dực',
  workshop: 'Bách Công Phường',
  quests: 'Nhiệm Vụ Chính Tuyến',
  map: 'DƯ ĐỒ',
  settings: 'Cài Đặt Hệ Thống',
  character: 'Thông Tin Nhân Vật & Tự Hồi',
  arena: 'Lôi Đài Luận Kiếm',
  arenaResult: 'Kết Quả Lôi Đài',
  npc: 'Đối Thoại',
  friends: 'Tài Khoản & Bạn Bè',
  chat: 'Kênh Chat Thế Giới',
  inspectPlayer: 'Hồ Sơ Đạo Hữu',
  menu: 'Danh mục'
};

function pxImg(url, cls = 'xs') {
  return `<img class="px-icon ${cls}" src="${url}" alt="" />`;
}
const featureImg = name => pxImg(`assets/ui/feature-icons/${name}.png`);

function fmtStats(stats) {
  return formatGearStats(stats);
}

const paperPanels = new Set(['workshop','interrealm','quests','npc','chronicle','mail','welfare','serverEvents','giftcode','forge']);
const inkPanels = new Set(['events','menu','weapons','inheritance','arena','arenaResult','worldBoss','rank','map','region']);

export function styleGamePanel(type,bodyEl,titleEl) {
  const sheet=bodyEl.closest('.modal-sheet');
  if(sheet){
    sheet.dataset.artFrame=paperPanels.has(type)?'paper':inkPanels.has(type)?'ink':'jade';
    sheet.dataset.panel=type;
  }
  bodyEl.classList.toggle("atlas-body",type==="map");
  bodyEl.classList.toggle("wardrobe-body",type==="bag");
  bodyEl.classList.toggle("arsenal-body",type==="weapons");
  bodyEl.classList.toggle("library-body",type==="inheritance");
  bodyEl.closest(".modal-sheet")?.classList.toggle("wardrobe-sheet",type==="bag");
  titleEl.closest(".modal-header")?.classList.toggle("dudo-header",type==="map");
  bodyEl.closest(".modal-sheet")?.classList.toggle("atlas-sheet",type==="map");
  bodyEl.closest(".modal-sheet")?.classList.toggle("menu-sheet",type==="menu");
  bodyEl.classList.toggle('event-board-body',type==='events');
  bodyEl.closest('.modal-sheet')?.classList.toggle('event-board-sheet',type==='events');
  bodyEl.classList.toggle('bao-cac-body',type==='baoCac');
  bodyEl.closest('.modal-sheet')?.classList.toggle('bao-cac-sheet',type==='baoCac');
}

export function renderModalContent({ type, world, bodyEl, titleEl, closeModal, onRefreshHud }) {
  const p = world.profile;
  ensureDailyProgress(p);
  const st = computeStats(p);
  styleGamePanel(type,bodyEl,titleEl);
  if(type==='baoCac'){renderBaoCac({world,bodyEl,titleEl,onRefreshHud});return;}
  if(type==='events'){renderEventBoard({world,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  titleEl.textContent = MODAL_TITLES[type] || 'Thông Tin';
  if(type==='menu'){
    const switchUnavailable = world._studioRun || MAX_CHARACTER_SLOTS <= 1;
    const nextRealm = REALMS[p.realmIdx + 1];
    const canBreak = Boolean(nextRealm && p.xp >= st.realm.xpCap);
    const offlineReady = (getOfflineCultivationGain(p)?.xp || 0) > 0;
    const aq = getActiveQuest(p);
    const questReady = Boolean(aq && p.questProgress >= aq.goal);
    const dailyReady = DAILY_TASKS.some((t) => !(p.dailies?.claimed || []).includes(t.id) && (p.dailies?.progress?.[t.stat] || 0) >= t.goal);
    const sideQuestReady = hasClaimableSideQuest(p);
    const hubAlerts = getQuestHubAlertFlags(p);
    const mailDot = Boolean(document.getElementById('hud-mail-dot') && !document.getElementById('hud-mail-dot').classList.contains('hidden'));
    const welfareDot = Boolean(document.getElementById('hud-welfare-dot') && !document.getElementById('hud-welfare-dot').classList.contains('hidden'));
    const hasAnyAlert = canBreak || offlineReady || questReady || dailyReady || sideQuestReady || hubAlerts.any || mailDot || welfareDot;
    const tiles = [
      { id: 'baoCac', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/treasure.png" alt="" aria-hidden="true">', label: 'Bảo Các', dot: false },
      { id: 'events', icon: '<img class="qm-event-icon" src="assets/ui/event-icon.png?v=20261229a" alt="">', label: 'Sự kiện', dot: false },
      { id: 'bag', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/bag.png" alt="" aria-hidden="true">', label: 'Túi Đồ', dot: false },
      { id: 'weapons', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/weapons.png" alt="" aria-hidden="true">', label: 'Binh Khí', dot: false },
      { id: 'cultivation', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/cultivation.png" alt="" aria-hidden="true">', label: 'Tu Hành', dot: canBreak || offlineReady },
      { id: 'mounts', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/flying-sword.png" alt="" aria-hidden="true">', label: 'Phi Kiếm', dot: false },
      { id: 'quests', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/quest.png" alt="" aria-hidden="true">', label: 'Nhiệm Vụ', dot: questReady || dailyReady || sideQuestReady || hubAlerts.any },
      { id: 'workshop', icon: pxImg(getWorkshopIconUrl('alchemy')), label: 'Bách Công', dot: false },
      { id: 'character', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/character.png" alt="" aria-hidden="true">', label: 'Nhân Vật', dot: false },
      { id: 'friends', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/friends.png" alt="" aria-hidden="true">', label: 'Đồng Đạo', dot: false },
      { id: 'welfare', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/festival.png" alt="" aria-hidden="true">', label: 'Hoạt Động', dot: welfareDot },
      { id: 'rank', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/rank.png" alt="" aria-hidden="true">', label: 'Xếp Hạng', dot: false },
      { id: 'giftcode', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/gift.png" alt="" aria-hidden="true">', label: 'Mã Quà', dot: false },
      { id: 'mail', icon: '<img class="qm-event-icon feature-icon" src="assets/ui/feature-icons/mail.png" alt="" aria-hidden="true">', label: 'Hộp Thư', dot: mailDot }
    ];
    const groups = [
      ['Hay dùng',['bag','weapons','quests','events']],
      ['Nhân vật và tu luyện',['character','cultivation','mounts','workshop']],
      ['Bảo Các và cộng đồng',['baoCac','friends','rank','mail','welfare','giftcode']]
    ];
    const menuSections = groups.map(([heading,ids])=>{
      const buttons=ids.map(id=>{
        const tile=tiles.find(t=>t.id===id);
        return `<button type="button" class="qm-tile${tile.dot?' has-alert':''}" data-qm-open="${id}">
          <span class="qm-ico" aria-hidden="true">${tile.icon}</span><b>${tile.label}</b>
          ${tile.dot?'<i class="qm-dot" aria-label="Có thông báo mới"></i>':''}</button>`;
      }).join('');
      return `<section class="qm-section"><h3>${heading}</h3><div class="qm-grid">${buttons}</div></section>`;
    }).join('');
    bodyEl.innerHTML =
      `<div class="qm-status-strip"><span class="qm-status-pill"><b>${escHtml(st.realm.name)}</b><small>${escHtml(world.zone?.name || 'Làng Thê Hà')}</small></span>${hasAnyAlert?'<span class="qm-status-hint">Có phần thưởng hoặc nhiệm vụ chờ nhận</span>':''}</div>` +
      menuSections +
      `<div class="qm-util-row">` +
      `<button type="button" class="qm-util" data-qm-open="autoHeal"><img class="feature-icon" src="assets/ui/hud-v392/auto-heal.png" alt="" aria-hidden="true">Tự Hồi</button>` +
      `<button type="button" class="qm-util" data-qm-action="town" title="Về ${ZONES[world.getHomeCityId?.() || 'village']?.name || 'Làng Thê Hà'}"><img class="feature-icon" src="assets/ui/hud-v392/town.png" alt="" aria-hidden="true">Hồi Thành</button>` +
      `<button type="button" class="qm-util" data-qm-action="switchChar" ${switchUnavailable?`disabled title="${world._studioRun?'Phiên Studio dùng nhân vật thử đã chọn':'Bản game hiện dùng một ô nhân vật'}"`:''}><img class="feature-icon" src="assets/ui/feature-icons/character.png" alt="" aria-hidden="true">Đổi NV</button>` +
      `</div>` +
      `<div class="qm-footer-bar">` +
      `<button type="button" class="qm-jade-cta" data-qm-open="welfare"><span class="qm-gem"><img class="qm-curr-img" src="assets/ui/linh-ngoc.png?v=20261227a" alt="" /><b>${formatCompactNumber(p.jade || 0)}</b></span><span class="qm-cta-sep">Phúc Lợi</span></button>` +
      `<button type="button" class="qm-foot-btn" data-qm-open="audio"><span><img class="feature-icon" src="assets/ui/feature-icons/sound.png" alt="" aria-hidden="true"></span><b>Âm thanh</b></button>` +
      `<button type="button" class="qm-foot-btn" data-qm-open="settings"><span><img class="feature-icon" src="assets/ui/feature-icons/settings.png" alt="" aria-hidden="true"></span><b>Cài đặt</b></button>` +
      `</div>`;
    bodyEl.querySelectorAll('[data-qm-open]').forEach(btn => {
      btn.onclick = () => {
        const target = btn.dataset.qmOpen;
        if (typeof world.onOpenModal === 'function') world.onOpenModal(target);
      };
    });
    const townBtn = bodyEl.querySelector('[data-qm-action="town"]');
    if (townBtn) townBtn.onclick = () => { closeModal(); (world.returnToCity ? world.returnToCity() : world.returnToVillage()); };
    const switchBtn = bodyEl.querySelector('[data-qm-action="switchChar"]');
    if (switchBtn) switchBtn.onclick = () => {
      closeModal();
      saveProfile(p);
      if (typeof window !== 'undefined' && typeof window.__mkOpenCharSelect === 'function') window.__mkOpenCharSelect();
    };
    return;
  }
  if(type==='autoHeal'){renderAutoHealPanel({world,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  if(type==='admin'){renderAdminPanel({world,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  if(type==='garden'){renderGardenModal({world,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  if(type==='arena'){renderArenaModal({world,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  if(type==='friends'){renderFriendsModal({world,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  if(type==='chat'){renderWorldChatV2Modal({world,bodyEl,titleEl});return;}
  if(type==='mail'){renderMailModal({world,bodyEl,titleEl,onRefreshHud});return;}
  if(type==='welfare'){renderWelfareModal({world,bodyEl,titleEl,onRefreshHud});return;}
  if(type==='rank'){renderRankModal({world,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  if(type==='worldBoss'){renderWorldBossModal({world,bodyEl,titleEl,onRefreshHud});return;}
  if(type==='giftcode'){renderGiftcodeModal({world,bodyEl,titleEl,onRefreshHud});return;}
  if(type==='feedback'){renderFeedbackModal({world,bodyEl,titleEl});return;}
  if(type==='online'){renderOnlineHub({world,bodyEl,titleEl,onRefreshHud});return;}
  if(type==='chronicle'){renderChronicleModal({world,bodyEl,titleEl,onRefreshHud});return;}
  if(type==='forge'){renderForgeModal({world,bodyEl,titleEl,onRefreshHud});return;}
  if(type==='inheritance'){
    titleEl.textContent='Tàng Kinh Các';
    bodyEl.innerHTML='<div class="mklv-return"><button type="button" class="ui-btn-sm" id="inh-return">‹ Quay lại</button></div><div id="inheritance-panel"></div>';
    bodyEl.querySelector('#inh-return').onclick=()=>{const from=world._inheritanceFrom==='weapons'?'weapons':'cultivation';if(from==='cultivation')world._cultSubTab='realm';world.onOpenModal(from);};
    renderInheritancePanel(bodyEl.querySelector('#inheritance-panel'),p,world,onRefreshHud);return;
  }
  if(type==='serverEvents'){
    titleEl.textContent='Sự kiện máy chủ';
    const d=world.gameOps,s=d?.settings||OPS_DEFAULT,r=eventRates(d),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    bodyEl.innerHTML=`<div class="chronicle-panel"><div class="ui-card"><b style="color:#f4d382">${esc(s.name)}</b><p>${s.status==='maintenance'?'Thông báo bảo trì':'Máy chủ hoạt động'}</p><p>${esc(s.notice||'Không có thông báo mới.')}</p><div class="chronicle-count">Tu Vi ${Math.round(r.xp*100)}% · Nguyên Bảo ${Math.round(r.jade*100)}%</div></div>${activeEvents(d).map(e=>`<div class="chronicle-entry"><strong style="color:#f4d382">${esc(e.title)}</strong><div class="chronicle-detail">${EVENT_TYPES[e.type]} · Kết thúc ${formatVnDate(e.end)}</div><div>${esc(e.description)}</div></div>`).join('')||'<div class="ui-card">Chưa có sự kiện đang diễn ra.</div>'}<button class="ui-btn-sm" id="server-events-back">Quay lại cài đặt</button></div>`;
    bodyEl.querySelector('#server-events-back').onclick=()=>world.onOpenModal('settings');return;
  }
  if(type==='inspectPlayer'){renderPlayerInspectModal({world,target:world._inspectPlayer,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  if(type==='region'){renderRegionPanel({world,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  if(type==='npc'){
    renderNpcDialogModal({
      world,
      npcId: world._activeNpcId || 'elder',
      zoneId: world._activeNpcZoneId || world.zone?.id || 'village',
      bodyEl,
      titleEl,
      closeModal,
      onRefreshHud,
      openModalType: (nextType) => renderModalContent({ type: nextType, world, bodyEl, titleEl, closeModal, onRefreshHud })
    });
    return;
  }
  if(type==='arenaResult'){
    const res=world.arenaMatch?.result||{win:false,oldRank:100,newRank:100,rewardPts:0,rewardJade:0,rivalName:'Đối thủ'};
    titleEl.textContent=res.win?'🏆 CHIẾN THẮNG!':'💀 THẤT BẠI';
    bodyEl.innerHTML=`
      <div class="arena-result-card ${res.win?'is-win':'is-lose'}">
        <div class="arena-res-badge">${res.win?'CHIẾN THẮNG LÔI ĐÀI':'THẤT BẠI ĐÁNG TIẾC'}</div>
        <p class="arena-res-sub">Đối thủ: <b>${res.rivalName}</b></p>
        <div class="arena-res-grid">
          <div><small>Thứ hạng</small><b>#${res.oldRank} → #${res.newRank}</b></div>
          <div><small>Điểm Lôi Đài</small><b class="gold">+${res.rewardPts}</b></div>
          <div><small>Linh Ngọc</small><b class="jade">+${res.rewardJade}</b></div>
        </div>
        <button type="button" class="arena-exit-btn" id="btn-arena-exit">Rời Lôi Đài (Về ${ZONES[world.getHomeCityId?.() || 'village']?.name || 'Làng Thê Hà'})</button>
      </div>
    `;
    bodyEl.querySelector('#btn-arena-exit')?.addEventListener('click',()=>{
      world.exitArenaMatch();
      closeModal();
      onRefreshHud?.();
    });
    return;
  }
  if(type==='audio'){
    titleEl.textContent='Cài Đặt Âm Thanh · BGM & SFX';
    bodyEl.innerHTML=audioSettingsMarkup();
    bindAudioSettings(bodyEl,p.weaponId,()=>{
      onRefreshHud?.();
      const master=bodyEl.querySelector('#audio-toggle-master');
      if(master){
        master.textContent=sound.enabled?'Đang bật':'Đang tắt';
        master.classList.toggle('gold',sound.enabled);
        master.classList.toggle('red',!sound.enabled);
      }
    });
    return;
  }

  if(type==='autofarm'){renderAutoFarmModal({world,bodyEl,titleEl,closeModal,onRefreshHud});return;}
  if(type==='settings'){
    titleEl.textContent='Cài Đặt Hệ Thống';
    const curMode=document.querySelector('#phone-shell')?.dataset?.preferredDisplay||'wide';
    const autoPrompt=p.equipPromptAutoDismiss!==false;
    const modes=[
      {id:'wide',label:'Toàn cảnh',desc:'Góc rộng dọc'},
      {id:'landscape',label:'Màn ngang',desc:'Màn ngang máy tính'},
      {id:'near',label:'Cận cảnh',desc:'Zoom sát nhân vật'}
    ];
    bodyEl.innerHTML=`
      <div class="settings-modal-stack">
        <section class="settings-card">
          <div class="settings-card-head">${pxImg('assets/ui/hud-v392/view.png')} Chế Độ Camera</div>
          <p class="settings-note">Điện thoại tự đổi bố cục khi xoay ngang; khi xoay dọc sẽ trở lại góc nhìn đã chọn.</p>
          <div class="settings-cam-grid">
            ${modes.map(m=>`<button type="button" class="settings-cam-btn ${curMode===m.id?'active':''}" data-set-cam="${m.id}"><b>${m.label}</b><small>${m.desc}</small></button>`).join('')}
          </div>
        </section>
        <section class="settings-card">
          <div class="settings-card-head">${featureImg('sound')} Âm Thanh &amp; Nhạc Nền</div>
          ${audioSettingsMarkup()}
        </section>
        <section class="settings-card">
          <div class="settings-card-head">${featureImg('settings')} Tùy Chọn Hệ Thống</div>
          <label class="settings-toggle-row">
            <span>Tự đóng gợi ý mặc trang bị sau 5 giây</span>
            <input type="checkbox" id="settings-auto-prompt" ${autoPrompt?'checked':''} />
          </label>
          <div class="settings-sys-actions">
            <button type="button" class="settings-action-btn" id="settings-open-autoheal">${pxImg('assets/ui/hud-v392/auto-heal.png')} Cài đặt Tự Hồi</button>
            <button type="button" class="settings-action-btn is-gold" id="settings-open-autofarm">${featureImg('weapons')} Auto Farm Quái</button>
            <button type="button" class="settings-action-btn is-gold" id="settings-open-giftcode">${pxImg('assets/ui/refined-icons/gift-ticket.png')} Nhập Giftcode</button>
            <button type="button" class="settings-action-btn" id="settings-open-feedback">${pxImg('assets/ui/refined-icons/feedback.png')} Báo lỗi / Góp ý</button>
            <button type="button" class="settings-action-btn is-gold" id="settings-open-friends">${featureImg('friends')} Tài Khoản &amp; Bạn Bè</button>
            ${p._guestLocal ? `<button type="button" class="settings-action-btn is-gold" id="settings-guest-register">${featureImg('quest')} Tạo Tài Khoản (Lưu Khách)</button>` : ''}
            <button type="button" class="settings-action-btn is-gold" id="settings-open-online">Tiên Hội · Trực tuyến</button>
            <button type="button" class="settings-action-btn is-gold" id="settings-server-events">Sự kiện máy chủ</button>
            ${(canUseAdminTest() || isAdminPanelAllowed())?'<a class="settings-action-btn is-gold" href="game-ops.html" target="_blank" rel="noopener">Điều hành sự kiện & danh mục ↗</a>':''}
            ${(canUseAdminTest() || isAdminPanelAllowed())?'<a class="settings-action-btn is-gold" href="admin.html" target="_blank" rel="noopener">Trang quản trị game ↗</a>':''}
            ${isAdminPanelAllowed()?`<button type="button" class="settings-action-btn is-gold" id="settings-open-admin">${pxImg('assets/ui/hud-v392/admin.png')} Bảng Test Admin</button>`:''}
          </div>
        </section>
      </div>
    `;
    bodyEl.querySelectorAll('[data-set-cam]').forEach(btn=>{
      btn.addEventListener('click',()=>{
        const mode=btn.dataset.setCam;
        world._onChangeDisplayMode?.(mode);
        bodyEl.querySelectorAll('[data-set-cam]').forEach(b=>b.classList.toggle('active',b.dataset.setCam===mode));
      });
    });
    bindAudioSettings(bodyEl,p.weaponId,()=>{
      onRefreshHud?.();
      const master=bodyEl.querySelector('#audio-toggle-master');
      if(master){
        master.textContent=sound.enabled?'Đang bật':'Đang tắt';
        master.classList.toggle('gold',sound.enabled);
        master.classList.toggle('red',!sound.enabled);
      }
    });
    bodyEl.querySelector('#settings-auto-prompt')?.addEventListener('change',(e)=>{
      p.equipPromptAutoDismiss=e.target.checked;
      saveProfile(p);
      onRefreshHud?.();
    });
    bodyEl.querySelector('#settings-open-autoheal')?.addEventListener('click',()=>{
      renderModalContent({type:'character',world,bodyEl,titleEl,closeModal,onRefreshHud});
    });
    bodyEl.querySelector('#settings-open-autofarm')?.addEventListener('click',()=>{
      renderModalContent({type:'autofarm',world,bodyEl,titleEl,closeModal,onRefreshHud});
    });
    bodyEl.querySelector('#settings-open-giftcode')?.addEventListener('click',()=>world.onOpenModal('giftcode'));
    bodyEl.querySelector('#settings-open-feedback')?.addEventListener('click',()=>world.onOpenModal('feedback'));
    bodyEl.querySelector('#settings-open-online')?.addEventListener('click',()=>world.onOpenModal('online'));
    bodyEl.querySelector('#settings-server-events')?.addEventListener('click',()=>world.onOpenModal('serverEvents'));
    bodyEl.querySelector('#settings-open-friends')?.addEventListener('click',()=>{
      renderModalContent({type:'friends',world,bodyEl,titleEl,closeModal,onRefreshHud});
    });
    bodyEl.querySelector('#settings-guest-register')?.addEventListener('click',()=>{
      renderModalContent({type:'guestRegister',world,bodyEl,titleEl,closeModal,onRefreshHud});
    });
    bodyEl.querySelector('#settings-open-admin')?.addEventListener('click',()=>{
      renderModalContent({type:'admin',world,bodyEl,titleEl,closeModal,onRefreshHud});
    });
    return;
  }

  if(type==='guestRegister'||type==='guestPrompt'){
    const isTimed=type==='guestPrompt';
    titleEl.textContent=isTimed?'Nhắc Nhở Lưu Tài Khoản':'Tạo Tài Khoản Chính Thức';
    bodyEl.innerHTML=`
      <div class="settings-modal-stack">
        <section class="settings-card">
          <div class="settings-card-head">${isTimed?'⏳ Bạn đã trải nghiệm 15 phút với tài khoản Khách':'📜 Liên Kết Tài Khoản Khách'}</div>
          <p style="margin:6px 0 10px;color:#cfe2ee;font-size:13px;line-height:1.45">
            Tạo tài khoản ngay để lưu an toàn nhân vật <b>${p.name}</b> lên máy chủ Cloud, kết bạn và tham gia BXH. Toàn bộ trang bị, cảnh giới và tiến độ hiện tại sẽ được giữ nguyên.
          </p>
          <div style="display:flex;flex-direction:column;gap:8px">
            <label style="font-size:12px;color:#f4d382">Tài Khoản / Email</label>
            <input id="gr-email" type="text" autocomplete="username" placeholder="VD: caybin1 hoặc email@gmail.com" style="padding:8px 10px;border-radius:8px;border:1px solid #486375;background:#101b24;color:#eef6fb" />
            <label style="font-size:12px;color:#f4d382">Mật Khẩu (≥ 6 ký tự)</label>
            <input id="gr-pass" type="password" autocomplete="new-password" placeholder="Tối thiểu 6 ký tự..." style="padding:8px 10px;border-radius:8px;border:1px solid #486375;background:#101b24;color:#eef6fb" />
            <label style="font-size:12px;color:#f4d382">Nhập Lại Mật Khẩu</label>
            <input id="gr-pass2" type="password" autocomplete="new-password" placeholder="Xác nhận mật khẩu..." style="padding:8px 10px;border-radius:8px;border:1px solid #486375;background:#101b24;color:#eef6fb" />
            <div id="gr-msg" style="display:none;padding:7px 10px;border-radius:8px;font-size:12.5px"></div>
            <div style="display:flex;gap:8px;margin-top:4px">
              <button type="button" class="ui-btn-sm" id="gr-later" style="flex:1">Để sau</button>
              <button type="button" class="ui-btn-sm red" id="gr-submit" style="flex:2">Tạo Tài Khoản &amp; Lưu Cloud</button>
            </div>
          </div>
        </section>
      </div>
    `;
    const msgEl=bodyEl.querySelector('#gr-msg');
    const showMsg=(txt,isErr=false)=>{
      if(!msgEl)return;
      msgEl.style.display='block';
      msgEl.style.background=isErr?'rgba(170,40,40,.25)':'rgba(40,140,85,.25)';
      msgEl.style.border=isErr?'1px solid #d46b6b':'1px solid #59c98d';
      msgEl.style.color=isErr?'#ffd0d0':'#c8ffe0';
      msgEl.textContent=txt;
    };
    bodyEl.querySelector('#gr-later')?.addEventListener('click',()=>closeModal?.());
    bodyEl.querySelector('#gr-submit')?.addEventListener('click',async()=>{
      const email=(bodyEl.querySelector('#gr-email')?.value||'').trim();
      const pass=bodyEl.querySelector('#gr-pass')?.value||'';
      const pass2=bodyEl.querySelector('#gr-pass2')?.value||'';
      if(!email||!pass)return showMsg('Vui lòng nhập đầy đủ Tài khoản/Email và Mật khẩu.',true);
      if(pass.length<6)return showMsg('Mật khẩu cần tối thiểu 6 ký tự.',true);
      if(pass!==pass2)return showMsg('Mật khẩu nhập lại không khớp.',true);
      const btn=bodyEl.querySelector('#gr-submit');
      if(btn)btn.disabled=true;
      showMsg('Đang tạo tài khoản và đồng bộ nhân vật...');
      const res=await upgradeGuestToAccount(email,pass,p);
      if(btn)btn.disabled=false;
      if(!res.ok)return showMsg(res.msg,true);
      showMsg(res.msg,false);
      world.onLootLog?.(res.msg);
      onRefreshHud?.();
      setTimeout(()=>closeModal?.(),1100);
    });
    return;
  }

  if(type==='character'){
    titleEl.textContent='Thông Tin Nhân Vật & Tự Hồi';
    const wMain=WEAPONS[p.weaponId];
    const critPct=Number(st.crit||0).toFixed(1);
    bodyEl.innerHTML=`
      <div class="char-info-modal">
        <section class="char-info-card">
          <div class="char-info-top">
            <canvas id="char-modal-avatar" width="56" height="56" aria-hidden="true"></canvas>
            <div class="char-info-meta">
              <h3>${p.name}</h3>
              ${getChronicleTitle(p)?`<div class="chronicle-character-title">${getChronicleTitle(p)}</div>`:''}
              <div class="char-info-realm">${st.realm.name} · Lực Chiến <b>${formatNumber(st.cp)}</b></div>
              <div class="char-info-tags">
                <span class="curr-chip is-jade"><i class="curr-dot is-jade"></i>${formatCompactNumber(p.jade)} Ngọc</span>
                <span class="curr-chip is-gold"><i class="curr-dot is-gold"></i>${formatCompactNumber(p.nguyenBao || 0)} Nguyên</span>
                <span>⚔️ ${wMain?.name||p.weaponId}</span>
              </div>
            </div>
            <button type="button" class="char-open-cult-btn" id="char-open-cult">Tu Hành ▸</button>
          </div>
          <div class="char-stat-grid">
            <div><small>Công kích</small><b>${formatNumber(st.atk)}</b></div>
            <div><small>Phòng thủ</small><b>${formatNumber(st.def)}</b></div>
            <div><small>Sinh lực</small><b>${formatNumber(st.maxHp)}</b></div>
            <div><small>Linh lực</small><b>${formatNumber(st.maxMp)}</b></div>
            <div><small>Bạo kích</small><b>${critPct}%</b></div>
            <div><small>Tốc chạy</small><b>${Math.round(st.moveSpd||0)}</b></div>
          </div>
          ${renderSetBonusMarkup(p)}
        </section>
        <div id="char-auto-heal-mount"></div>
      </div>
    `;
    const av=bodyEl.querySelector('#char-modal-avatar');
    if(av) drawHudPortrait(av.getContext('2d'),{characterId:p.characterId||'',gender:p.gender,hat:p.hat,robe:p.robe,weapon:p.weaponId});
    bodyEl.querySelector('#char-open-cult')?.addEventListener('click',()=>{
      renderModalContent({type:'cultivation',world,bodyEl,titleEl,closeModal,onRefreshHud});
    });
    const mount=bodyEl.querySelector('#char-auto-heal-mount');
    if(mount){
      const dummyTitle={textContent:''};
      renderAutoHealPanel({world,bodyEl:mount,titleEl:dummyTitle,closeModal,onRefreshHud});
    }
    return;
  }

  const rerender = (persist=true) => {
    const listScroll = type==='bag' ? bodyEl.querySelector('.bag-grid-frame')?.scrollTop || 0 : 0;
    if(persist)saveProfile(p);
    onRefreshHud();
    renderModalContent({ type, world, bodyEl, titleEl, closeModal, onRefreshHud });
    const list = type==='bag' ? bodyEl.querySelector('.bag-grid-frame') : null;
    if (list) list.scrollTop=listScroll;
  };

  if (type === 'weapons') {
    const isAdmin = Boolean(isAdminPanelAllowed());
    const weaponsTab = isAdmin ? (world._weaponsSubTab === 'codex' ? 'codex' : 'active') : 'active';
    world._weaponsSubTab = weaponsTab;
    const dualCfg = normalizeDualSkillConfig(p);
    const heldSlot = p.activeWeaponSlot === 'weapon2' ? 'weapon2' : 'weapon';
    const pairSlots = [
      { slotKey: 'weapon', weaponId: dualCfg.weapons.slot1, isHeld: heldSlot === 'weapon' },
      { slotKey: 'weapon2', weaponId: dualCfg.weapons.slot2, isHeld: heldSlot === 'weapon2' }
    ];
    const dualIdsSet = new Set([dualCfg.weapons.slot1, dualCfg.weapons.slot2]);
    const focusedSlot = world._vbcFocusSlot === 'weapon2' ? 'weapon2' : world._vbcFocusSlot==='weapon'?'weapon':heldSlot;
    const pane = ['enhance','forge','skills','loadout'].includes(world._vbcPane)?world._vbcPane:'enhance';
    const focus=pairSlots.find(slot=>slot.slotKey===focusedSlot);
    const codexWeapon=WEAPONS[world._vbcCodexWeapon]||WEAPONS[p.weaponId]||WEAPONS.sword;
    const wrongItemsPreview = (p.bag || []).filter((x) => !x.locked && isWeaponSlot(x.slot) && (x.weaponType || x.requiredWeapon || x.weaponId) && !dualIdsSet.has(x.weaponType || x.requiredWeapon || x.weaponId));
    const wrongGainPreview = wrongItemsPreview.reduce((s, x) => s + calcSalvageSilver(x), 0);

    const buildWeaponCard = (w, opts = {}) => {
      const { slotKey = null, isHeld = false, isCodex = false } = opts;
      const active = isCodex ? w.id === p.weaponId : isHeld;
      const m = p.mastery[w.id] || { hits: 0, level: 1 };
      const need = m.level * 25;
      const masteryPct = Math.max(0, Math.min(100, Math.round((m.hits / Math.max(1, need)) * 100)));
      const leveled = hasWeaponLevels(w.id);
      const unlockedLv = leveled ? getUnlockedWeaponLevel(p, w.id) : 1;
      const chosenLv = leveled ? getActiveWeaponLevel(p, w.id) : 1;
      const forge = leveled ? getForgeStatus(p, w.id) : null;
      const lvInfo = leveled ? getWeaponLevelInfo(chosenLv) : null;
      const elemPal = resolveWeaponElement(w.elem);
      const vfxStyle = `--vfx-col:${elemPal.main};--vfx-core:${elemPal.core}`;
      const headerVfxClass = leveled && chosenLv >= 6 ? `weapon-vfx-host vfx-lv-${chosenLv}` : '';
      const headerIcon = (leveled && getWeaponLevelIconUrl(w.id, chosenLv)) || getWeaponArtUrl(w.id);

      const eqGear = slotKey ? p.equipment?.[slotKey] : null;
      const slotLv = slotKey ? Math.max(0, Math.floor(Number(p.slotEnhance?.[slotKey]) || 0)) : 0;
      const slotLuck = slotKey ? Math.max(0, Math.floor(Number(p.slotEnhanceLuck?.[slotKey]) || 0)) : 0;
      const enhCfg = slotKey ? getEnhanceConfig(slotLv) : null;
      const enhRate = enhCfg ? getEffectiveEnhanceRate(slotLv, slotLuck, enhCfg) : 0;
      const enhTier = getEnhanceVisualTier(slotLv);
      const protectKey = slotKey === 'weapon2' ? '_enhProtectW2' : '_enhProtect';
      const protectOn = Boolean(world[protectKey]);
      const enhCost = enhCfg ? enhCfg.jadeCost + (protectOn && enhCfg.canDowngrade ? enhCfg.protectExtraJade : 0) : 0;

      const roleBadge = !isCodex
        ? (isHeld
          ? '<span class="vbc-role-pill is-main">Ô Chính · 100%</span>'
          : '<span class="vbc-role-pill is-sub">Ô Phụ · +30%</span>')
        : '';

      const levelStrip = leveled ? `
        <div class="weapon-level-strip" aria-label="Tiến hóa ${w.name} Lv.1 đến Lv.10">
          <div class="weapon-level-head">
            <span>Tiến hóa ngoại hình (Lv.1–10)</span>
            <small style="color:${lvInfo.color}">Lv.${chosenLv} · ${lvInfo.name} (${unlockedLv}/10)</small>
          </div>
          <div class="weapon-level-grid">
            ${Array.from({ length: MAX_WEAPON_VISUAL_LEVEL }, (_, idx) => {
              const lv = idx + 1;
              const unlocked = lv <= unlockedLv;
              const selected = lv === chosenLv;
              const info = getWeaponLevelInfo(lv);
              const vfxCls = unlocked && lv >= 6 ? `weapon-vfx-host vfx-lv-${lv}` : '';
              return `<button type="button" class="weapon-lv-cell ${selected ? 'is-selected' : ''} ${unlocked ? '' : 'is-locked'} ${vfxCls}" style="${unlocked && lv >= 6 ? vfxStyle : ''}" data-wlv-weapon="${w.id}" data-wlv="${lv}" ${unlocked ? '' : 'disabled'} title="Lv.${lv} · ${info.name}${unlocked ? '' : ' (Cần Thuần Thục Tầng ' + lv + (lv>=6?' và rèn tiến hóa':'') + ')'}">
                <img src="${getWeaponLevelIconUrl(w.id, lv)}" alt="${w.name} Lv.${lv}" />
                <span style="color:${unlocked ? info.color : '#6d8290'}">Lv.${lv}</span>
              </button>`;
            }).join('')}
          </div>
          ${forge ? `<details class="forge-panel" ${active || !isCodex ? 'open' : ''}>
            <summary>Rèn tiến hóa Lv.${forge.level} · ${getWeaponLevelInfo(forge.level).name}</summary>
            <div class="forge-requirements"><span class="${forge.mastery>=forge.level?'forge-ok':'forge-missing'}">Thuần thục ${forge.mastery}/${forge.level}</span><span class="${forge.haveJade>=forge.jade?'forge-ok':'forge-missing'}"><i class="curr-dot is-gold"></i> ${formatCompactNumber(forge.haveJade)}/${formatCompactNumber(forge.jade)} Nguyên Bảo</span></div>
            ${forge.materials.map(m=>`<div class="forge-mat"><div>${pxImg(getUiIconUrl(m.id),'xs')} <b>${m.name}</b><small>${m.source}</small></div><span class="${m.have>=m.need?'forge-ok':'forge-missing'}">${m.have}/${m.need}</span></div>`).join('')}
            <button class="ui-btn-sm red forge-action" data-forge-weapon="${w.id}" ${forge.ready?'':'disabled'}>${forge.ready?'Rèn tiến hóa':'Chưa đủ điều kiện'}</button>
          </details>` : '<div class="forge-ok" style="margin-top:4px">✦ Đã rèn hoàn chỉnh Thần Khí Lv.10</div>'}
        </div>` : '';

      const enhBlock = !isCodex && slotKey ? `
        <div class="vbc-enh-box">
          ${enhCfg ? `
            <div class="vbc-enh-head">
              <span>Cường hóa Ô <b>+${slotLv} → +${enhCfg.nextLevel}</b>/${MAX_ENHANCE_LEVEL}${enhTier ? ` · <em style="color:${enhTier.color}">${enhTier.name}</em>` : ''}</span>
              <span class="vbc-enh-rate" style="color:${enhRate >= 50 ? '#7effb0' : enhRate >= 20 ? '#ffe28a' : '#ff8c7a'}">${enhRate}%</span>
            </div>
            <div class="vbc-enh-cost">
              <span><i class="curr-dot is-gold"></i> <b>${formatCompactNumber(enhCost)}</b></span>
              ${enhCfg.ironCost ? `<span>Thiết <b>${enhCfg.ironCost}</b></span>` : ''}
              ${enhCfg.sandCost ? `<span>Sa <b>${enhCfg.sandCost}</b></span>` : ''}
              ${enhCfg.bonusItem ? `<span>${enhCfg.bonusItem === 'frontierSeal' ? 'Linh Ấn' : 'Tinh Hoa'} <b>${enhCfg.bonusCount}</b></span>` : ''}
              ${enhCfg.safeFloor > 0 ? `<span class="vbc-safe">An toàn +${enhCfg.safeFloor}</span>` : ''}
            </div>
            <div class="vbc-pity">
              <small>Chúc Phúc ${slotLuck}%</small>
              <div class="vbc-bar"><i style="width:${Math.min(100, slotLuck)}%"></i></div>
            </div>
            ${enhCfg.canDowngrade ? `<label class="vbc-protect"><input type="checkbox" data-vbc-protect="${slotKey}" ${protectOn ? 'checked' : ''} /> Giữ cấp khi thất bại (+${formatCompactNumber(enhCfg.protectExtraJade)} Nguyên Bảo)</label>` : ''}
            <div class="vbc-action-row">
              <button type="button" class="ui-btn-sm red" data-vbc-enh="${slotKey}">+Cấp (${formatCompactNumber(enhCost)})</button>
              <button type="button" class="ui-btn-sm gold" data-vbc-enh5="${slotKey}">Đập ×5</button>
            </div>
          ` : `<div class="vbc-enh-max">✦ Đã đạt cường hóa tối đa +${MAX_ENHANCE_LEVEL} · Thần Khí Chí Tôn</div>`}
          ${eqGear ? `
            <div class="vbc-gear-meta">
              <span class="${eqGear.rarityCls || ''}">${eqGear.name}</span>
              <small>Ấn ${eqGear.seals || 0}/2</small>
            </div>
            <div class="vbc-action-row">
              <button type="button" class="ui-btn-sm" data-vbc-ref="${slotKey}">Tẩy (Thiết/25 NB)</button>
              <button type="button" class="ui-btn-sm" data-vbc-ins="${slotKey}">Khắc Ấn (1 Sa)</button>
            </div>
          ` : `<div class="vbc-gear-meta"><small style="color:#9eb9cc">Chưa mặc trang bị ở ô này — vẫn cường hóa trước được.</small></div>`}
        </div>` : '';

      return `
        <div class="ui-card vbc-wep-card ${active ? 'equipped' : ''} ${!isCodex && !isHeld ? 'is-sub' : ''}">
          <div class="vbc-card-head">
            <div class="item-icon-frame rar-border-${eqGear ? eqGear.rarityIdx : (active ? 2 : 0)} ${enhTier?.cls || ''} ${headerVfxClass}" style="${headerVfxClass ? vfxStyle : ''}">
              <img src="${headerIcon}" alt="${w.name}" />
              ${!isCodex && slotLv > 0 ? `<span class="enh-badge">+${slotLv}</span>` : ''}
            </div>
            <div class="vbc-card-meta">
              <div class="vbc-title-line">
                <b style="color:${w.color}">${w.name}</b>
                ${roleBadge}
              </div>
              <div class="vbc-tags-line">
                <span class="tag-elem">${w.elem}</span>
                ${rulesFor(p).enabled&&ELEMENTS[weaponElement(w.id,rulesFor(p))].name!==w.elem?`<span class="tag-elem" style="color:${ELEMENTS[weaponElement(w.id,rulesFor(p))].color}">Hành ${ELEMENTS[weaponElement(w.id,rulesFor(p))].name}</span>`:''}
                ${lvInfo ? `<span class="tag-elem" style="color:${lvInfo.color};border-color:${lvInfo.color}66">Lv.${chosenLv} · ${lvInfo.name}</span>` : ''}
              </div>
              <div class="vbc-mastery-row">
                <small>Thuần thục Tầng ${m.level} (${m.hits}/${need})</small>
                <div class="vbc-bar is-mastery"><i style="width:${masteryPct}%"></i></div>
              </div>
            </div>
            ${isCodex ? `<button class="ui-btn-sm ${active ? '' : 'red'}" data-equip-w="${w.id}" ${active ? 'disabled' : ''}>${active ? 'Đang Dùng' : 'Trang Bị'}</button>` : (!isHeld ? `<button class="ui-btn-sm gold" data-vbc-hold="${slotKey}">Cầm tay</button>` : '')}
          </div>
          ${pane==='enhance'&&!isCodex?enhBlock:''}
          ${pane==='forge'||isCodex?levelStrip:''}
          ${pane==='skills'||isCodex?`<div class="arsenal-skill-head"><b>Chiêu thức</b><span>${studySkills(p,w.id).filter(s=>skillUnlocked(p,s,w.id)).length}/${studySkills(p,w.id).length} đã mở</span></div><div class="arsenal-skill-list">${studySkills(p,w.id).map((s,i)=>{const e=evolvedSkill(p,s,w.id),unlocked=skillUnlocked(p,s,w.id),info=describeSkillDetail(e,w.id,p,i);return `<details class="arsenal-skill ${unlocked?'':'is-locked'}" ${i===6?'open':''}><summary><span class="arsenal-skill-icon"><img src="${getSkillIconUrl(s)}" alt=""/><i>${i+1}</i></span><span class="arsenal-skill-meta"><b>${s.name}</b><small>${s.rank||'Cơ bản'} · ${info.shortDmg} · ${info.shortTarget} · ${s.mp} MP · ${s.cd}s</small></span><span class="arsenal-skill-state ${unlocked?'is-open':''}">${unlocked?'Đã mở':'Khóa'}</span></summary><div class="arsenal-skill-info"><div class="arsenal-skill-summary">${info.summary}</div><div class="arsenal-skill-specs"><div class="arsenal-skill-spec-row"><span>Sát thương:</span><b>${info.damageLine}</b></div><div class="arsenal-skill-spec-row"><span>Mục tiêu:</span><b>${info.targetLabel}</b></div><div class="arsenal-skill-spec-row"><span>Phạm vi:</span><b>${info.areaLabel}</b></div><div class="arsenal-skill-spec-row"><span>Hiệu ứng:</span><b>${info.effectLine}</b></div></div><small>${unlocked?'':'Điều kiện: '+skillRequirement(s,p,w.id)}</small>${studyStatus(p,s,w.id)?.manual&&!unlocked?`<button class="ui-btn-sm" data-study-learn="${s.id}" data-study-weapon="${w.id}" ${studyStatus(p,s,w.id).canLearn?'':'disabled'}>Lĩnh ngộ</button>`:''}${e.manualName?`<div class="arsenal-manual-note">${e.manualName} Tầng ${e.manualLevel} · ${branchDetail(e.manualBranch,e.manualLevel)}</div>`:''}${i===6?`<button type="button" class="ui-btn-sm arsenal-library-link" data-vbc-library="${w.id}">Tàng Kinh Các ›</button>`:''}</div></details>`;}).join('')}</div>`:''}
        </div>`;
    };

    const matChips = [
      ['iron', 'Thiết', '#9ce8ff'],
      ['sand', 'Sa', '#dda8ff'],
      ['frontierSeal', 'Linh Ấn', '#87dcb1'],
      ['heavenEssence', 'Tinh Hoa', '#ffd489'],
      ['spiritCore', 'Hồn Hạch', '#a9abff'],
      ['ascensionShard', 'Phi Thăng', '#ff8ec9']
    ].map(([k, label, col]) => `<span class="vbc-mat-chip">${pxImg(getUiIconUrl(k), 'xs')} <small>${label}</small> <b style="color:${col}">${p.items?.[k] || 0}</b></span>`).join('');

    const buildHeroCard = (slot) => {
      const w = WEAPONS[slot.weaponId] || WEAPONS.sword;
      const leveled = hasWeaponLevels(w.id);
      const chosenLv = leveled ? getActiveWeaponLevel(p, w.id) : 1;
      const lvInfo = leveled ? getWeaponLevelInfo(chosenLv) : null;
      const slotLv = Math.max(0, Math.floor(Number(p.slotEnhance?.[slot.slotKey]) || 0));
      const art = (leveled && getWeaponLevelIconUrl(w.id, chosenLv)) || getWeaponArtUrl(w.id);
      const elemPal = resolveWeaponElement(w.elem);
      const vfxStyle = `--vfx-col:${elemPal.main};--vfx-core:${elemPal.core}`;
      const auraCls = leveled && chosenLv >= 6 ? `weapon-vfx-host vfx-lv-${chosenLv}` : '';
      const shortSchool = String(w.school || '').split('·')[0]?.trim().replace(/ Tu$/i, '') || w.elem;
      const elName = ELEMENTS[weaponElement(w.id, rulesFor(p))]?.name || w.elem;
      const elemLabel = rulesFor(p).enabled && elName !== w.elem ? `${w.elem} (${elName})` : w.elem;
      return `
        <button type="button" class="arsenal-weapon ${slot.isHeld?'is-held':''} ${focusedSlot===slot.slotKey?'is-selected':''}" data-vbc-jump="${slot.slotKey}" aria-pressed="${focusedSlot===slot.slotKey}" style="--weapon-accent:${w.color}">
          <span class="arsenal-weapon-top"><span>${slot.slotKey==='weapon'?'Binh khí I':'Binh khí II'}</span><span class="arsenal-held">${slot.isHeld?'Đang cầm':'Dự trữ'}</span></span>
          <span class="arsenal-art ${auraCls}" style="${auraCls?vfxStyle:''}"><img src="${art}" alt=""/>${slotLv?`<span class="enh-badge">+${slotLv}</span>`:''}</span>
          <strong>${w.name}</strong><small>${shortSchool} · ${elemLabel}${lvInfo?` · Lv.${chosenLv}`:''}</small>
          <span class="arsenal-weapon-foot">Thuần thục ${p.mastery[w.id]?.level||1}<i>${focusedSlot===slot.slotKey?'Đang xem':'Chọn'}</i></span>
        </button>`;
    };

    bodyEl.innerHTML = `
      <div class="arsenal-screen"><div class="vbc-top-bar">
        <div class="vbc-curr-row">
          <span class="curr-chip is-gold" title="Nguyên Bảo: ${Number(p.nguyenBao||0).toLocaleString('vi-VN')}"><img class="curr-img-icon" src="assets/ui/nguyen-bao.png?v=20261227a" alt="" /><b>${formatCompactNumber(p.nguyenBao||0)}</b> Nguyên Bảo</span>
          <span class="curr-chip is-jade" title="Linh Ngọc: ${Number(p.jade||0).toLocaleString('vi-VN')}"><img class="curr-img-icon" src="assets/ui/linh-ngoc.png?v=20261227a" alt="" /><b>${formatCompactNumber(p.jade)}</b> Linh Ngọc</span>
        </div>
        <details class="arsenal-materials"><summary>Nguyên liệu rèn <span>›</span></summary><div class="vbc-mat-strip">${matChips}</div></details>
      </div>

      ${isAdmin ? `
        <div class="vbc-admin-tabs">
          <button type="button" class="ui-btn-sm ${weaponsTab === 'active' ? 'gold' : ''}" data-wtab="active">Song Binh Đang Dùng</button>
          <button type="button" class="ui-btn-sm ${weaponsTab === 'codex' ? 'red' : ''}" data-wtab="codex">Kho 13 Binh Khí (Admin)</button>
        </div>
      ` : ''}

      ${weaponsTab === 'active' ? `
        ${pane==='loadout'?'':`<section class="arsenal-hero">
          <div class="arsenal-heading"><h3>Song Binh Khí</h3><button type="button" class="ui-btn-sm" id="vbc-swap-hand">⇄ Đổi tay</button></div>
          <div class="arsenal-pair">
            ${buildHeroCard(pairSlots[0])}
            ${buildHeroCard(pairSlots[1])}
          </div>
        </section>`}
        <nav class="mklv-tabs arsenal-tabs" aria-label="Binh khí">${[['enhance','Cường hóa'],['forge','Tiến hóa'],['skills','Chiêu thức'],['loadout','Gán phím']].map(([id,label])=>`<button type="button" data-vbc-pane="${id}" class="${pane===id?'is-current':''}" aria-pressed="${pane===id}">${label}</button>`).join('')}</nav>
        ${pane==='loadout'?`<div class="arsenal-loadout">${dualLoadoutMarkup(p,(sk)=>getSkillIconUrl(sk),bodyEl._dualFilterMode||'all',getWeaponArtUrl)}</div>`:`<div class="vbc-pair-stack">${buildWeaponCard(WEAPONS[focus.weaponId]||WEAPONS.sword,{slotKey:focus.slotKey,isHeld:focus.isHeld})}</div>`}
        <div class="arsenal-utility"><button type="button" class="ui-btn-sm" data-vbc-library="${focus.weaponId}">Tàng Kinh Các ›</button><button type="button" class="ui-btn-sm" id="vbc-salvage-wrong">Rã khác hệ (${wrongItemsPreview.length})</button></div>
      ` : `
        <div class="arsenal-codex">${Object.values(WEAPONS).map(w=>`<button type="button" data-vbc-codex="${w.id}" class="${w.id===codexWeapon.id?'is-current':''}"><img src="${getWeaponArtUrl(w.id)}" alt=""/><span>${w.name}</span></button>`).join('')}</div><div class="vbc-pair-stack">${buildWeaponCard(codexWeapon,{isCodex:true})}</div>
      `}
      ${FEATURE_TEST_ARENA ? skillPreviewMarkup(p.weaponId) : ''}
      </div>
    `;

    if (FEATURE_TEST_ARENA) bindSkillPreview(bodyEl, p);
    if (weaponsTab === 'active' && pane === 'loadout') {
      bindDualLoadout(bodyEl, p, {
        icon: (sk) => getSkillIconUrl(sk),
        weaponArt: getWeaponArtUrl,
        save: saveProfile,
        onChange: onRefreshHud,
        onAlert: (m) => world.onAlert?.(m)
      });
    }
    bodyEl.querySelectorAll('[data-study-learn]').forEach(btn=>btn.onclick=()=>{const r=learnStudy(p,btn.dataset.studyWeapon,btn.dataset.studyLearn);world.onAlert?.(r.msg);if(r.ok){onRefreshHud?.();rerender();}});
    bodyEl.querySelectorAll('[data-vbc-jump]').forEach(btn=>btn.onclick=()=>{world._vbcFocusSlot=btn.dataset.vbcJump;rerender();});
    bodyEl.querySelectorAll('[data-vbc-pane]').forEach(btn=>btn.onclick=()=>{world._vbcPane=btn.dataset.vbcPane;rerender();});
    bodyEl.querySelectorAll('[data-vbc-codex]').forEach(btn=>btn.onclick=()=>{if(isAdmin){world._vbcCodexWeapon=btn.dataset.vbcCodex;rerender();}});
    bodyEl.querySelectorAll('[data-vbc-library]').forEach(btn=>btn.onclick=()=>{world._inheritanceWeapon=btn.dataset.vbcLibrary;world._inheritanceFrom='weapons';world._inheritanceTab='manuals';world.onOpenModal('inheritance');});
    bodyEl.querySelectorAll('[data-wtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isAdmin) return;
        world._weaponsSubTab = btn.dataset.wtab === 'codex' ? 'codex' : 'active';
        rerender();
      });
    });
    bodyEl.querySelector('#vbc-swap-hand')?.addEventListener('click', () => {
      const next = heldSlot === 'weapon2' ? 'weapon' : 'weapon2';
      world.switchDualSlot(next);
      world._vbcFocusSlot=next;
      saveProfile(p);
      onRefreshHud?.();
      rerender();
    });
    bodyEl.querySelector('#vbc-salvage-wrong')?.addEventListener('click', () => {
      bodyEl.querySelector('#vbc-salvage-backdrop')?.remove();
      const wrap = document.createElement('div');
      wrap.id = 'vbc-salvage-backdrop';
      wrap.className = 'gear-cmp-backdrop';
      wrap.innerHTML = `
        <div class="gear-cmp-popup is-single" role="dialog" aria-label="Rã nhanh vũ khí khác hệ">
          <button type="button" class="gear-cmp-close" id="vsq-close" aria-label="Đóng">×</button>
          <div class="gear-cmp-title">RÃ NHANH VŨ KHÍ KHÁC HỆ</div>
          <div class="salvage-row">
            <div><b>Vũ khí không thuộc Song Binh (${wrongItemsPreview.length} món)</b><small>Nhận dự kiến: <span class="salvage-gold-val">+${formatNumber(wrongGainPreview)} Nguyên Bảo</span></small></div>
            <button type="button" class="ui-btn-sm red" id="vsq-run" ${wrongItemsPreview.length ? '' : 'disabled'}>Rã ngay</button>
          </div>
          <small style="display:block;margin-top:8px;color:#9eb9cc">Tự động giữ an toàn mọi trang bị đang <b>Khóa</b> và 2 hệ Song Binh hiện tại.</small>
        </div>`;
      bodyEl.appendChild(wrap);
      const closePop = () => wrap.remove();
      wrap.addEventListener('click', (ev) => { if (ev.target === wrap) closePop(); });
      wrap.querySelector('#vsq-close')?.addEventListener('click', closePop);
      wrap.querySelector('#vsq-run')?.addEventListener('click', () => {
        const res = salvageWrongClassWeapons(p);
        if (res.gain > 0) sound.playPickup();
        const msg = res.gain > 0
          ? `Đã rã ${res.count} vũ khí Khác hệ nhận +${formatNumber(res.gain)} Nguyên Bảo`
          : 'Không có vũ khí Khác hệ chưa khóa trong túi';
        world.onLootLog(msg);
        world.onAlert?.(msg);
        closePop();
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-vbc-hold]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.switchDualSlot(btn.dataset.vbcHold);
        saveProfile(p);
        onRefreshHud?.();
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-vbc-protect]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const k = chk.dataset.vbcProtect === 'weapon2' ? '_enhProtectW2' : '_enhProtect';
        world[k] = Boolean(e.target.checked);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-vbc-enh]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sk = btn.dataset.vbcEnh;
        const pKey = sk === 'weapon2' ? '_enhProtectW2' : '_enhProtect';
        const res = enhanceEquipped(p, sk, { protect: Boolean(world[pKey]) });
        if (res.ok && res.success) sound.playBreakthrough();
        else if (res.ok) sound.playPickup();
        world.onLootLog(res.msg);
        world.onAlert?.(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-vbc-enh5]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sk = btn.dataset.vbcEnh5;
        const pKey = sk === 'weapon2' ? '_enhProtectW2' : '_enhProtect';
        let okCnt = 0, tries = 0, lastMsg = '';
        for (let i = 0; i < 5; i++) {
          const r = enhanceEquipped(p, sk, { protect: Boolean(world[pKey]) });
          if (!r.ok) { lastMsg = r.msg; break; }
          tries++;
          lastMsg = r.msg;
          if (r.success) {
            okCnt++;
            if (r.newLevel % 10 === 0 || r.newLevel >= MAX_ENHANCE_LEVEL) break;
          }
        }
        if (okCnt > 0) sound.playBreakthrough();
        const summary = tries > 0 ? `Đập ${tries} lần (${okCnt} thành công): ${lastMsg}` : lastMsg;
        world.onLootLog(summary);
        world.onAlert?.(summary);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-vbc-ref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = reforgeGear(p, btn.dataset.vbcRef);
        if (res.ok) sound.playPickup();
        world.onLootLog(res.msg);
        world.onAlert?.(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-vbc-ins]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = inscribeGear(p, btn.dataset.vbcIns);
        if (res.ok) sound.playPickup();
        world.onLootLog(res.msg);
        world.onAlert?.(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLoadoutPreset(p, Number(btn.dataset.preset));
        sound.playSkill(WEAPONS[p.weaponId].elem);
        world.onLootLog(`Chuyển sang Bộ ${Number(btn.dataset.preset) + 1}`);
        rerender();
      });
    });
    bodyEl.querySelector('#m-save-preset')?.addEventListener('click', () => {
      saveCurrentToPreset(p, activePreset);
      world.onLootLog(`Đã lưu trang bị vào Bộ ${activePreset + 1}`);
      rerender();
    });
    bodyEl.querySelectorAll('[data-equip-w]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isAdmin) return;
        world.switchWeapon(btn.dataset.equipW);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-wlv-weapon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wid = btn.dataset.wlvWeapon, lv = Number(btn.dataset.wlv);
        if (!isAdmin && !dualIdsSet.has(wid)) return;
        if (setActiveWeaponLevel(p, wid, lv)) {
          saveProfile(p);
          const info = getWeaponLevelInfo(lv);
          world.onLootLog(`Chọn ngoại hình ${WEAPONS[wid].name} Lv.${lv} · ${info.name}`);
          onRefreshHud?.();
          rerender();
        }
      });
    });
    bodyEl.querySelectorAll('[data-forge-weapon]').forEach((btn) => btn.addEventListener('click', () => {
      const wid = btn.dataset.forgeWeapon;
      if (!isAdmin && !dualIdsSet.has(wid)) return;
      const result = forgeWeaponLevel(p, wid);
      world.onLootLog(result.msg);
      if (result.ok) { saveProfile(p); sound.playBreakthrough(); world.onAlert(result.msg); onRefreshHud?.(); }
      rerender();
    }));
    return;
  }

  if (type === 'cultivation') {
    const cultTab = world._cultSubTab || 'realm';
    const tabBar = `<div class="ui-row" style="gap:6px;margin-bottom:8px">
      <button class="ui-btn-sm ${cultTab === 'realm' ? 'red' : ''}" data-ctab="realm" style="flex:1">Tu Luyện & Ngũ Hành</button>
      <button class="ui-btn-sm ${cultTab === 'sect' ? 'red' : ''}" data-ctab="sect" style="flex:1">Tông Môn & Pháp Trận</button>
    </div><div class="ui-row" style="gap:5px;margin-bottom:8px">
      ${[['pets','Linh Sủng'],['blood','Huyết Mạch'],['talents','Thiên Phú']].map(([id,label])=>`<button class="ui-btn-sm ${cultTab===id?'red':''}" style="flex:1" data-ctab="${id}">${label}</button>`).join('')}
      </div><div class="ui-row" style="margin-bottom:8px"><button class="ui-btn-sm ${cultTab==='inheritance'?'red':''}" style="flex:1" data-ctab="inheritance">Tàng Kinh Các · Bí Tịch & Truyền Thừa</button></div>`;
    if(cultTab==='inheritance'){
      world._inheritanceFrom='cultivation';world._inheritanceWeapon=p.weaponId;world._cultSubTab='realm';world.onOpenModal('inheritance');
      return;
    }
    if (['pets','blood','talents'].includes(cultTab)) {
      bodyEl.innerHTML=tabBar;
      renderDepthPanel(bodyEl,p,cultTab,world,rerender,onRefreshHud);
      bodyEl.querySelectorAll('[data-ctab]').forEach(b=>b.addEventListener('click',()=>{world._cultSubTab=b.dataset.ctab;rerender();}));
      return;
    }
    if (cultTab === 'sect') {
      bodyEl.innerHTML = `${tabBar}${sectMarkup(p)}`;
      bodyEl.querySelectorAll('[data-ctab]').forEach((b) => b.addEventListener('click', () => {
        world._cultSubTab = b.dataset.ctab;
        rerender();
      }));
      bodyEl.querySelectorAll('[data-sect-join]').forEach((b) => b.addEventListener('click', () => {
        const res = joinSect(p, b.dataset.sectJoin);
        if (res.ok) { saveProfile(p); sound.playBreakthrough(); onRefreshHud?.(); }
        world.onLootLog(res.msg);
        rerender();
      }));
      bodyEl.querySelector('[data-sect-donate]')?.addEventListener('click', () => {
        const res = donateSect(p);
        if (res.ok) { saveProfile(p); sound.playPickup(); if (res.leveled) world.onAlert(res.msg); onRefreshHud?.(); }
        world.onLootLog(res.msg);
        rerender();
      });
      bodyEl.querySelectorAll('[data-sect-form]').forEach((b) => b.addEventListener('click', () => {
        const res = equipFormation(p, b.dataset.sectForm);
        if (res.ok) { saveProfile(p); sound.playPickup(); onRefreshHud?.(); }
        world.onLootLog(res.msg);
        rerender();
      }));
      bodyEl.querySelector('[data-sect-boss]')?.addEventListener('click', () => {
        const res = fightSectBoss(p, st.cp || 1000);
        if (res.ok) { saveProfile(p); sound.playBreakthrough(); world.onAlert?.(res.msg); onRefreshHud?.(); }
        world.onLootLog(res.msg);
        rerender();
      });
      bodyEl.querySelectorAll('[data-sect-war]').forEach((b) => b.addEventListener('click', () => {
        const res = fightSectWar(p, b.dataset.sectWar, st.cp || 1000);
        if (res.ok) { saveProfile(p); if (res.won) sound.playBreakthrough(); else sound.playHit(false); world.onAlert?.(res.msg); onRefreshHud?.(); }
        world.onLootLog(res.msg);
        rerender();
      }));
      return;
    }
    const nextRealm = REALMS[p.realmIdx + 1];
    const ready = p.xp >= st.realm.xpCap && Boolean(nextRealm);
    bodyEl.innerHTML = `${tabBar}
      <div class="ui-card equipped">
        <div class="ui-row">
          <div>
            <div style="font-size:14px;font-weight:700;color:#ffe58f">${st.realm.name}</div>
            <div style="color:#9cf7ea;margin-top:2px">Lực Chiến: ${st.cp} · Tu Vi: ${Math.floor(p.xp)} / ${st.realm.xpCap}</div>
          </div>
          <button id="m-breakthrough" class="ui-btn-sm red" ${ready ? '' : 'disabled'}>
            ${st.realm.tribulation ? `${pxImg(getUiIconUrl('lightning'), 'xs')} Độ Kiếp` : 'Đột Phá'}
          </button>
        </div>
        <div style="margin-top:6px;display:grid;grid-template-columns:repeat(2,1fr);gap:4px;color:#d6e9f2">
          <span>Sinh Lực: <b>${st.maxHp}</b></span>
          <span>Linh Lực: <b>${st.maxMp}</b></span>
          <span>Công Kích: <b>${st.atk}</b></span>
          <span>Phòng Thủ: <b>${st.def}</b> · Bạo: <b>${st.crit}%</b></span>
        </div>
        <div class="ui-row" style="margin-top:8px">
          <span class="item-visual-row">${pxImg(getUiIconUrl('cultivatePill'), 'sm')} Tụ Khí Đan: <b>${p.items.cultivatePill || 0}</b></span>
          <button id="m-use-cult-pill" class="ui-btn-sm" ${(p.items.cultivatePill || 0) > 0 ? '' : 'disabled'}>Uống (+450 Tu Vi)</button>
        </div>
      </div>

      ${tribulationMarkup(p)}
      <div class="ui-card">
        <div class="ui-row">
          <div>
            <div style="font-weight:700;color:#f4d382">Hình Tượng Tu Sĩ (Side-View)</div>
            <div style="font-size:11px;color:#9cf7ea">Hiện tại: <b>${p.gender === 'male' ? 'Nam Tu Sĩ' : 'Nữ Tu Sĩ'}</b></div>
          </div>
          <div style="display:flex;gap:5px">
            <button class="ui-btn-sm ${p.gender !== 'male' ? 'red' : ''}" data-switch-gender="female">Nữ Tu</button>
            <button class="ui-btn-sm ${p.gender === 'male' ? 'red' : ''}" data-switch-gender="male">Nam Tu</button>
          </div>
        </div>
      </div>

      <div class="ui-card">
        <div style="font-weight:700;color:#f4d382;margin-bottom:6px">Tôi Luyện Cốt Cách (Linh Ngọc: ${pxImg(getUiIconUrl('jade'), 'xs')} ${p.jade})</div>
        ${[
          { key: 'swordBone', name: 'Kiếm Cốt (+9 Công/cấp)' },
          { key: 'qiSea', name: 'Khí Hải (+90 Máu, +4 Thủ/cấp)' },
          { key: 'spiritSense', name: 'Linh Thức (+1.4% Bạo/cấp)' }
        ]
          .map((t) => {
            const lv = p.temper[t.key] || 0;
            const cost = 10 + lv * 6;
            return `
              <div class="ui-row" style="margin-bottom:5px">
                <span>${t.name} <b style="color:#7ef9ff">Lv.${lv}</b></span>
                <button class="ui-btn-sm" data-temper="${t.key}">Tôi Luyện (${pxImg(getUiIconUrl('jade'), 'xs')} ${cost})</button>
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="ui-card">
        <div style="font-weight:700;color:#f4d382;margin-bottom:6px">Công Pháp Tu Trì (1 Chính · 2 Phụ)</div>
        ${CONG_PHAP.map((art) => {
          const isMain = p.congPhap.main === art.id;
          const isSub1 = p.congPhap.sub1 === art.id;
          const isSub2 = p.congPhap.sub2 === art.id;
          return `
            <div class="ui-card ${isMain || isSub1 || isSub2 ? 'equipped' : ''}" style="margin-bottom:5px">
              <div class="ui-row">
                <div>
                  <b style="color:#ffe58f">${art.name}</b>
                  <div style="font-size:10px;color:#9cf7ea">Chính: ${art.mainDesc}</div>
                  <div style="font-size:10px;color:#98b2c4">Phụ: ${art.subDesc}</div>
                </div>
                <div style="display:flex;gap:3px;flex-shrink:0">
                  <button class="ui-btn-sm ${isMain ? 'red' : ''}" data-art-slot="main" data-art-id="${art.id}">Chính</button>
                  <button class="ui-btn-sm ${isSub1 ? 'red' : ''}" data-art-slot="sub1" data-art-id="${art.id}">Phụ 1</button>
                  <button class="ui-btn-sm ${isSub2 ? 'red' : ''}" data-art-slot="sub2" data-art-id="${art.id}">Phụ 2</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="ui-card">
        <div style="font-weight:700;color:#f4d382;margin-bottom:6px">Cảnh Giới Đạo Cơ</div>
        ${DAO_FOUNDATION_PERKS.map((pk) => {
          const active = p.realmIdx >= pk.realmReq;
          return `
            <div style="padding:3px 0;opacity:${active ? 1 : 0.5};display:flex;justify-content:space-between;gap:6px">
              <b style="color:${active ? '#7cffad' : '#98b2c4'}">${pk.name}</b>
              <span style="font-size:10.5px;color:#cbe0eb">${pk.desc}</span>
            </div>
          `;
        }).join('')}
      </div>

      <div class="ui-card">
        <div style="font-weight:700;color:#f4d382;margin-bottom:6px">Linh Căn · Cộng hưởng Song Binh</div>
        ${renderRootPanel(p,Boolean(world.zone?.safe&&!world.arenaMatch&&!world.trial))}
        <p style="margin:8px 0 3px">Song Binh: ${p.dualWeapons.map(id=>WEAPONS[id].name+' · '+ELEMENTS[weaponElement(id,rulesFor(p))].name).join(' / ')}</p>
        <p style="color:#b6dbb7">${(()=>{const pair=resonancePair(...p.dualWeapons,rulesFor(p));if(!pair)return 'Chưa có cặp tương sinh.';const pct=n=>Math.round(n*1000)/10;const effects=[pair.damage&&`Đòn đầu +${pct(pair.damage)}%`,pair.hp&&`HP +${pct(pair.hp)}%`,pair.mp&&`MP +${pct(pair.mp)}%`,pair.guard&&`Hộ thân -${pct(pair.guard)}% sát thương nhận trong ${rulesFor(p).guardDuration}s`].filter(Boolean);return `${pair.name} · ${effects.join(' · ')}. Đổi binh khí rồi tung chiêu trúng địch trong ${rulesFor(p).window}s; hồi ${rulesFor(p).cooldown}s.`;})()}</p>
      </div>
      <div class="ui-card">
        <div style="font-weight:700;color:#f4d382;margin-bottom:6px">Ngũ Hành Linh Châu</div>
        ${WUXING_ORBS.map((o) => {
          const lv = p.orbs[o.id] || 1;
          const cost = 12 + lv * 8;
          return `
            <div class="ui-row" style="margin-bottom:5px">
              <span class="item-visual-row">${pxImg(getOrbIconUrl(o.id), 'sm')} <b style="color:${o.color}">${o.name}</b> Lv.${lv} (+${o.perLv * lv})</span>
              <button class="ui-btn-sm" data-orb="${o.id}">Thăng Cấp (${pxImg(getUiIconUrl('jade'), 'xs')} ${cost})</button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    bodyEl.querySelectorAll('[data-switch-gender]').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.gender = btn.dataset.switchGender === 'male' ? 'male' : 'female';
        saveProfile(p);
        world.onLootLog(`Đổi hình tượng: ${p.gender === 'male' ? 'Nam Tu Sĩ' : 'Nữ Tu Sĩ'}`);
        rerender();
      });
    });

    bodyEl.querySelector('#m-breakthrough')?.addEventListener('click', () => {
      closeModal();
      world.startBreakthrough();
    });
    bodyEl.querySelector('#m-use-cult-pill')?.addEventListener('click', () => {
      if ((p.items.cultivatePill || 0) <= 0) return;
      p.items.cultivatePill -= 1;
      p.xp += 450;
      sound.playPotion();
      world.onLootLog('Uống Tụ Khí Đan: +450 Tu Vi');
      rerender();
    });
    bodyEl.querySelectorAll('[data-temper]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = temperStat(p, b.dataset.temper);
        if (res.ok) sound.playPickup();
        world.onLootLog(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-orb]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = upgradeOrb(p, b.dataset.orb);
        if (res.ok) sound.playPickup();
        world.onLootLog(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-ling-gen]').forEach(b=>b.addEventListener('click',()=>{
      const id=b.dataset.lingGen;
      if(!confirm('Xác nhận '+ROOT_INFO[id].name+'? Có thể đổi về sau bằng Tẩy Linh Căn, không khóa binh khí.'))return;
      if(chooseRoot(p,id)){saveProfile(p);world.onLootLog('Đã thức tỉnh '+ROOT_INFO[id].name);world.onHudSync();rerender();}
    }));
    bodyEl.querySelectorAll('[data-art-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        const slot = b.dataset.artSlot;
        const id = b.dataset.artId;
        ['main', 'sub1', 'sub2'].forEach((k) => {
          if (p.congPhap[k] === id) p.congPhap[k] = null;
        });
        p.congPhap[slot] = id;
        sound.playPickup();
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-root-action]').forEach(b=>b.addEventListener('click',()=>{
      const action=b.dataset.rootAction,target=action==='dual'?bodyEl.querySelector('#root-secondary')?.value:action==='wash'?bodyEl.querySelector('#root-wash')?.value:b.dataset.target;
      const isSafe=()=>Boolean(world.zone?.safe&&!world.arenaMatch&&!world.trial&&!(world.player.defeatTimer>0));
      const q=rootActionQuote(p,action,target,{safe:isSafe()});if(!q.ok){world.onAlert(q.reason);return;}
      const name=action==='variant'?VARIANT_ROOTS[target].name:ROOT_INFO[target].name;
      const warn=action==='wash'?'Giữ loại Linh Căn; nếu trùng hành phụ, hai hành đổi chỗ. Dị Linh Căn chuyển theo hành mới.':rootType(p)==='dual'||rootType(p)==='variant'?'Thay thế hướng Linh Căn nâng cao hiện tại, không hoàn phí cũ.':'';
      if(!confirm(`${action==='wash'?'Tẩy sang':action==='dual'?'Khai mở hành phụ':'Tiến hóa thành'} ${name} với ${formatNumber(q.cost)} Nguyên Bảo? ${warn}`))return;
      const result=applyRootAction(p,action,target,{safe:isSafe()});if(!result.ok){world.onAlert(result.reason);return;}
      const stats=computeStats(p);world.player.hp=Math.min(world.player.hp,stats.maxHp);world.player.mp=Math.min(world.player.mp,stats.maxMp);
      world.onLootLog(`Thành công: ${name}`);world.spawnRing(world.player.x,world.player.y-8,ELEMENTS[p.lingGen].color,52);rerender();
    }));
    bodyEl.querySelectorAll('[data-ctab]').forEach((b) => b.addEventListener('click', () => {
      world._cultSubTab = b.dataset.ctab;
      rerender();
    }));
    return;
  }

  if (type === 'bag') {
    const view=world._bagOpenCharacter?'equipment':world._bagView||'inventory';
    world._bagView=view;
    const cap = p.bagCapacity || 60;
    const cat = world._bagCat || 'all';
    const sortBy = world._bagSort || 'rarity';
    const elementFilter='*';
    const pf = p.pickupFilter || 'all';
    const slotFilter = world._bagSlotFilter || null;
    const ITEM_META = {
      hpPotMid: { cat: 'pill', name: 'Trung Hoàn Đan', sub: 'Đan Dược · Hồi Sinh Lực', rar: 2, cls: 'rarity-rare', desc: 'Hồi phục ngay 55% Sinh Lực tối đa.', usable: true, useLbl: 'Dùng Đan' },
      hpPot: { cat: 'pill', name: 'Hồi Xuân Đan', sub: 'Đan Dược · Hồi Sinh Lực', rar: 1, cls: 'rarity-fine', desc: 'Hồi phục ngay 35% Sinh Lực tối đa khi chiến đấu.', usable: true, useLbl: 'Dùng Đan' },
      mpPot: { cat: 'pill', name: 'Hồi Linh Đan', sub: 'Đan Dược · Hồi Linh Lực', rar: 2, cls: 'rarity-rare', desc: 'Hồi phục ngay 45% Linh Lực tối đa.', usable: true, useLbl: 'Dùng Đan' },
      cultivatePill: { cat: 'pill', name: 'Tụ Khí Đan', sub: 'Đan Dược · Tăng Tu Vi', rar: 2, cls: 'rarity-rare', desc: 'Hấp thụ tăng ngay +450 Tu Vi đột phá cảnh giới.', usable: true, useLbl: 'Nuốt Đan' },
      breakthroughPill: { cat: 'pill', name: 'Trúc Cơ Đan', sub: 'Đan Dược · Hộ Kiếp', rar: 4, cls: 'rarity-earth', desc: 'Tự động kích hoạt khi Độ Kiếp: +40% Công & Thủ.', usable: false, jump: 'cultivation', jumpLbl: 'Tới Độ Kiếp' },
      herb1: { cat: 'mat', name: 'Thanh Lộ Thảo', sub: 'Linh Thảo · Nhất Giai', rar: 1, cls: 'rarity-fine', desc: 'Dược liệu sơ cấp dùng luyện Hồi Xuân Đan / Hồi Linh Đan.', usable: false, jump: 'workshop', jumpLbl: 'Lò Luyện Đan' },
      herb2: { cat: 'mat', name: 'Băng Tâm Liên', sub: 'Linh Thảo · Nhị Giai', rar: 2, cls: 'rarity-rare', desc: 'Sen hàn băng dùng luyện chế Tụ Khí Đan.', usable: false, jump: 'workshop', jumpLbl: 'Lò Luyện Đan' },
      herb3: { cat: 'mat', name: 'Tử Vân Chi', sub: 'Linh Chi · Cực Phẩm', rar: 3, cls: 'rarity-mystic', desc: 'Linh chi ngàn năm dùng luyện Trúc Cơ Đan.', usable: false, jump: 'workshop', jumpLbl: 'Lò Luyện Đan' },
      iron: { cat: 'mat', name: 'Huyền Thiết', sub: 'Khoáng Thạch · Tẩy Luyện', rar: 2, cls: 'rarity-rare', desc: 'Khoáng thạch tinh luyện dùng Tẩy Luyện phẩm chất trang bị.', usable: false },
      sand: { cat: 'mat', name: 'Minh Văn Sa', sub: 'Vật Liệu · Khắc Phong Ấn', rar: 3, cls: 'rarity-mystic', desc: 'Bụi sao khắc Phong Ấn (+8 Công, +60 Máu mỗi ấn).', usable: false },
      feather: { cat: 'mat', name: 'Vũ Linh', sub: 'Tiên Vũ · Nâng Cánh', rar: 4, cls: 'rarity-earth', desc: 'Lông vũ thần điểu dùng thăng cấp Vũ Dực.', usable: false, jump: 'mounts', jumpLbl: 'Mở Vũ Dực' },
      chest: { cat: 'misc', name: 'Bảo Rương Tiên Phủ', sub: 'Rương Báu · Khai Mở', rar: 4, cls: 'rarity-earth', desc: 'Mở nhận Linh Ngọc, Huyền Thiết, Minh Văn Sa và Trang Bị Hiếm+.', usable: true, useLbl: 'Mở Rương' },
      ...Object.fromEntries(['herb4','herb5','herb6'].map(id=>[id,{cat:'mat',name:ADVANCED_ITEM_NAMES[id],sub:'Linh thảo cao cấp',rar:3,cls:'rarity-mystic',desc:'Dùng luyện luyện đan cao cấp và linh phù.',usable:false,jump:'workshop',jumpLbl:'Luyện chế'}])),
      ...Object.fromEntries(ADVANCED_RECIPES.map(r=>[r.id,{cat:'pill',name:r.name,sub:'Đan dược · Linh Phù',rar:3,cls:'rarity-mystic',desc:r.desc,usable:true,useLbl:'Sử dụng'}])),
      ...Object.fromEntries(Object.entries(FORGE_MATERIALS).map(([id,m])=>[id,{cat:'mat',name:m.name,sub:'Nguyên liệu · Rèn Binh Khí',rar:m.rar,cls:m.rar===4?'rarity-earth':m.rar===3?'rarity-mystic':'rarity-rare',desc:`Dùng để mở hình thái binh khí Lv.6–10. Nguồn: ${m.source}.`,usable:false,jump:'weapons',jumpLbl:'Vạn Binh Các'}]))
    };

    const entries = [];
    // Equipped slots first (like 裝 in Vạn Binh Vấn Đạo)
    GEAR_SLOTS.forEach((sl) => {
      const it = p.equipment[sl.id];
      if (!it) return;
      entries.push({
        key: `eq:${sl.id}`,
        kind: 'gear',
        equipped: true,
        slotId: sl.id,
        cat: 'equip',
        name: it.name,
        rar: it.rarityIdx,
        cls: it.rarityCls,
        lv: it.level || 1,
        icon: getGearIconUrl(sl.id, it.rarityIdx,it,{profile:p}),
        item: it
      });
    });

    // Unequipped bag gear with real power comparison against equipped item in the same slot
    p.bag.forEach((it) => {
      const cmp = calcGearCompare(p, it);
      const cmpDir = !gearEligible(p,it)?null:(!p.equipment[cmp?.targetSlot||it.slot] || (cmp && cmp.cpDiff > 0) ? 'up' : (cmp && cmp.cpDiff < 0 ? 'down' : null));
      entries.push({
        key: `bag:${it.uid}`,
        kind: 'gear',
        equipped: false,
        cmpDir,
        cat: 'equip',
        name: it.name,
        rar: it.rarityIdx,
        cls: it.rarityCls,
        lv: it.level || 1,
        icon: getGearIconUrl(it.slot, it.rarityIdx,it,{profile:p}),
        item: it
      });
    });

    // Stackable consumables, herbs, materials, chests
    Object.entries(ITEM_META).forEach(([itemId, meta]) => {
      const qty = (p.items && p.items[itemId]) || 0;
      if (qty <= 0) return;
      entries.push({
        key: `mat:${itemId}`,
        kind: 'stack',
        itemId,
        qty,
        cat: meta.cat,
        name: meta.name,
        rar: meta.rar,
        cls: meta.cls,
        lv: 1,
        icon: getUiIconUrl(itemId),
        meta
      });
    });

    const filtered = entries.filter((e) => {
      if (e.equipped) return false;
      if (slotFilter && (e.kind !== 'gear' || (isWeaponSlot(e.item.slot)?resolveWeaponSlotForItem(p,e.item):e.item.slot) !== slotFilter)) return false;
      if (cat !== 'all' && e.cat !== cat) return false;
      if ((cat==='all'||cat==='equip')&&elementFilter!=='*'&&(e.kind!=='gear'||gearElementInfo(e.item,{profile:p}).id!==elementFilter))return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'rarity') {
        if (b.rar !== a.rar) return b.rar - a.rar;
        if (a.equipped !== b.equipped) return a.equipped ? -1 : 1;
        return b.lv - a.lv;
      }
      if (sortBy === 'level') {
        if (b.lv !== a.lv) return b.lv - a.lv;
        return b.rar - a.rar;
      }
      return 0;
    });

    const selKey = world._bagSelectedKey;
    const sel = entries.find(e => e.key === selKey && (e.equipped || filtered.includes(e))) || null;
    if (!sel) world._bagSelectedKey = null;
    const stackCount = entries.filter(e=>e.kind==='stack').length;
    const totalUsed = p.bag.length;
    const minCells = cat==='all'&&!slotFilter&&elementFilter==='*' ? cap+stackCount : 20;
    const emptyCellsCount = Math.max(0, minCells-filtered.length);

    const statQualityHtml = (it) => {
      if(equipmentRules(p))return '';
      const tiers = [
        ['hoàng', 'Hoàng Giai', 'huang'],
        ['huyền', 'Huyền Giai', 'xuan'],
        ['địa', 'Địa Giai', 'di']
      ];
      const seed = (it.uid || it.name || '').split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
      const mkChip = (label, offset) => {
        const pct = Math.min(125, 86 + ((seed + offset * 17 + it.rarityIdx * 7) % 34));
        const t = pct >= 110 ? tiers[2] : pct >= 98 ? tiers[1] : tiers[0];
        return `<span class="bag-tier-chip">${label} ${pct}% <span class="bag-tier-tag ${t[2]}">${t[1]}</span></span>`;
      };
      const chips = [];
      let off = 1;
      for (const def of GEAR_STAT_DEFS) {
        if (it.stats && it.stats[def.key] && chips.length < 4) {
          chips.push(mkChip(def.short, off++));
        }
      }
      return chips.join('');
    };

    const fmtDiffVal = (val, suffix = '') => {
      if (!val) return `<span class="diff-eq">±0${suffix}</span>`;
      return val > 0
        ? `<span class="diff-up">+${val}${suffix}</span>`
        : `<span class="diff-dn">${val}${suffix}</span>`;
    };

    let detailHtml = '<div class="wardrobe-hint">Chọn một ô trang bị hoặc vật phẩm để xem chi tiết.</div>';
    const calcGearScore = calcGearItemScore;
    const renderStatRows = (curStats, candStats, isNewSide, lockItem = null) => {
      const lockedSet = new Set(Array.isArray(lockItem?.lockedAffixes) ? lockItem.lockedAffixes : []);
      const rows = [];
      for (const def of GEAR_STAT_DEFS) {
        const k = def.key;
        const label = def.label;
        const unit = def.unit;
        const mult = isScaledFlatStat(k) ? STAT_SCALE : 1;
        const cVal = Math.round(Number(curStats?.[k] || 0) * mult * 10) / 10;
        const nVal = Math.round(Number(candStats?.[k] || 0) * mult * 10) / 10;
        const fmtV = (v) => unit === '%' ? v : formatNumber(v);
        if (!isNewSide) {
          if (cVal > 0) {
            const isLocked = lockedSet.has(k);
            const lockBtn = lockItem ? `<button type="button" class="stat-lock-btn ${isLocked ? 'is-locked' : ''}" data-lock-stat="${k}" title="${isLocked ? 'Bỏ khóa dòng này' : 'Khóa dòng này khi tẩy (+15 NB/dòng)'}"><img class="stat-lock-img" src="assets/ui/${isLocked ? 'lock-closed' : 'lock-open'}.png?v=20261228lock1" alt="${isLocked ? 'Đã khóa' : 'Mở khóa'}" /></button>` : '';
            rows.push(`<div class="cmp-stat-row ${isLocked ? 'is-stat-locked' : ''}"><span>${label}</span><b>+${fmtV(cVal)}${unit}${lockBtn}</b></div>`);
          }
        } else {
          if (nVal <= 0 && cVal <= 0) continue;
          const diff = Math.round((nVal - cVal) * 10) / 10;
          let badge = '';
          if (cVal <= 0 && nVal > 0) badge = '<em class="diff-up">(Mới)</em>';
          else if (diff > 0) badge = `<em class="diff-up">(+${fmtV(diff)}${unit} ▲)</em>`;
          else if (diff < 0) badge = `<em class="diff-dn">(${fmtV(diff)}${unit} ▼)</em>`;
          rows.push(`<div class="cmp-stat-row"><span>${label}</span><b>+${fmtV(nVal)}${unit} ${badge}</b></div>`);
        }
      }
      return rows.length ? rows.join('') : '<div class="cmp-stat-empty">Không có chỉ số</div>';
    };

    let popupHtml = '';
    if (sel && sel.kind === 'gear') {
      const it = sel.item;
      const slotKey = sel.slotId || it.slot;
      const isWep = isWeaponSlot(slotKey);
      const isHeldWep = isWep && (p.activeWeaponSlot === 'weapon2' ? 'weapon2' : 'weapon') === slotKey;
      const matchSlot = !sel.equipped && isWeaponSlot(it.slot) ? resolveWeaponSlotForItem(p, it) : slotKey;
      const wrongSchoolWep = !sel.equipped && isWeaponSlot(it.slot) && matchSlot === null;
      const effSlotKey = matchSlot || slotKey;
      const slotLv = Math.max(0, Math.floor(Number(p.slotEnhance?.[effSlotKey]) || 0));
      const slotLuck = Math.max(0, Math.floor(Number(p.slotEnhanceLuck?.[effSlotKey]) || 0));
      const cmp = sel.equipped ? null : calcGearCompare(p, it);
      const enhCfg = sel.equipped ? getEnhanceConfig(slotLv) : null;
      const enhRate = enhCfg ? getEffectiveEnhanceRate(slotLv, slotLuck, enhCfg) : 0;
      const enhTier = getEnhanceVisualTier(slotLv);
      const protectOn = Boolean(world._enhProtect);
      const enhCost = enhCfg ? enhCfg.jadeCost + (protectOn && enhCfg.canDowngrade ? enhCfg.protectExtraJade : 0) : 0;
      const salGain = calcSalvageSilver(it);
      const curEq = p.equipment[effSlotKey];

      if (!sel.equipped && cmp) {
        const oldScore = curEq ? calcGearItemScore(curEq, slotLv,equipmentEnhanceRules(p)?balancedEnhance(slotLv,equipmentEnhanceRules(p)):null) : 0;
        const newScore = calcGearItemScore(it, slotLv,equipmentEnhanceRules(p)?balancedEnhance(slotLv,equipmentEnhanceRules(p)):null);
        const scoreBadge = cmp.cpDiff > 0
          ? `<span class="diff-up">(+${formatNumber(cmp.cpDiff)} ▲)</span>`
          : cmp.cpDiff < 0
            ? `<span class="diff-dn">(${formatNumber(cmp.cpDiff)} ▼)</span>`
            : '<span style="color:#a9bcc8">(±0)</span>';
        popupHtml = `
          <div class="gear-cmp-backdrop" id="gear-cmp-backdrop">
            <div class="gear-cmp-popup ${curEq ? '' : 'is-single'}" role="dialog" aria-label="${curEq ? 'So sánh trang bị' : 'Trang bị'}">
              <button type="button" class="gear-cmp-close" id="b-close-detail" aria-label="Đóng">×</button>
              <div class="gear-cmp-title">${curEq ? `SO SÁNH TRANG BỊ · ${it.slotName.toUpperCase()}` : `${it.slotName.toUpperCase()}`}</div>
              ${curEq ? `
                <div class="gear-cmp-cols">
                  <div class="gear-cmp-col rar-col-${curEq.rarityIdx}">
                    <div class="gear-cmp-col-head">ĐANG MẶC</div>
                    <div class="gear-cmp-item-head">
                      <div class="bag-detail-icon rar-border-${curEq.rarityIdx} ${enhTier?.cls || ''}"><img src="${getGearIconUrl(curEq.slot, curEq.rarityIdx,curEq,{profile:p})}" alt="" />${slotLv > 0 ? `<span class="enh-badge">+${slotLv}</span>` : ''}</div>
                      <div class="gear-cmp-meta">
                        <div class="${curEq.rarityCls} gear-cmp-name">${curEq.name}</div>
                        <small>${curEq.rarityName} · Bậc ${curEq.level || 1}</small>${gearElementDetails(curEq,{profile:p})}
                      </div>
                    </div>
                    <div class="gear-cmp-score">Lực chiến: <b>${formatNumber(oldScore)}</b></div>
                    <div class="gear-cmp-stats">${renderStatRows(curEq.stats, curEq.stats, false)}</div>
                  </div>
                  <div class="gear-cmp-col is-new rar-col-${it.rarityIdx}">
                    <div class="gear-cmp-col-head">TRANG BỊ MỚI</div>
                    <div class="gear-cmp-item-head">
                      <div class="bag-detail-icon rar-border-${it.rarityIdx} ${enhTier?.cls || ''}"><img src="${sel.icon}" alt="" />${slotLv > 0 ? `<span class="enh-badge">+${slotLv}</span>` : ''}</div>
                      <div class="gear-cmp-meta">
                        <div class="${it.rarityCls} gear-cmp-name">${it.name}</div>
                        <small>${it.rarityName} · Bậc ${it.level || 1}${it.minRealm?' · '+(REALMS[it.minRealm]?.name||''):''}</small>${gearElementDetails(it,{profile:p})}
                      </div>
                    </div>
                    <div class="gear-cmp-score">Lực chiến: <b>${formatNumber(newScore)}</b> ${scoreBadge}</div>
                    <div class="gear-cmp-stats">${renderStatRows(curEq.stats, it.stats, true)}</div>
                  </div>
                </div>
                <div style="text-align:center;font-size:10px;color:#8ee6d2;margin-top:6px;font-style:italic">Cấp cường hóa gắn theo Ô trang bị, tự động giữ nguyên khi thay đồ mới.</div>
              ` : `
                <div class="gear-cmp-col is-new rar-col-${it.rarityIdx}">
                  <div class="gear-cmp-item-head">
                    <div class="bag-detail-icon rar-border-${it.rarityIdx} ${enhTier?.cls || ''}"><img src="${sel.icon}" alt="" />${slotLv > 0 ? `<span class="enh-badge">+${slotLv}</span>` : ''}</div>
                    <div class="gear-cmp-meta">
                      <div class="${it.rarityCls} gear-cmp-name">${it.name}</div>
                      <small>${it.rarityName} · Bậc ${it.level || 1}${it.minRealm?' · '+(REALMS[it.minRealm]?.name||''):''}</small>${gearElementDetails(it,{profile:p})}
                    </div>
                  </div>
                  <div class="gear-cmp-score">Lực chiến: <b>${newScore.toLocaleString('en-US')}</b> ${scoreBadge}</div>
                  <div class="gear-cmp-stats">${renderStatRows(it.stats, it.stats, false, it)}</div>
                <small style="display:block;margin-top:4px;color:#9eb9cc">Bấm <img class="stat-lock-img" src="assets/ui/lock-open.png?v=20261228lock1" alt="" style="width:13px;height:13px" /> ở từng dòng để khóa lại khi Tẩy chỉ số (+15 Nguyên Bảo/dòng khóa).</small>
                </div>
              `}
              <div class="gear-cmp-actions">
                <button class="ui-btn-sm red" id="b-eq-sel" ${gearEligible(p,it)?'':'disabled'}>${curEq ? 'Thay thế' : 'Trang bị'}</button>
                <button class="ui-btn-sm" id="b-lock-sel">${it.locked ? 'Mở khóa' : 'Khóa'}</button>
                <button class="ui-btn-sm" id="b-sal-sel" ${it.locked ? 'disabled' : ''}>Phân giải (+${salGain} Nguyên Bảo)</button>
              </div>
            </div>
          </div>`;
      } else if (wrongSchoolWep) {
        const wTypeName = (it.weaponType && WEAPONS[it.weaponType]?.name) || 'Khác hệ';
        popupHtml = `
          <div class="gear-cmp-backdrop" id="gear-cmp-backdrop">
            <div class="gear-cmp-popup is-single" role="dialog" aria-label="Binh khí khác hệ">
              <button type="button" class="gear-cmp-close" id="b-close-detail" aria-label="Đóng">×</button>
              <div class="gear-cmp-title">BINH KHÍ KHÁC HỆ · ${wTypeName.toUpperCase()}</div>
              <div class="gear-cmp-col rar-col-${it.rarityIdx}">
                <div class="gear-cmp-item-head">
                  <div class="bag-detail-icon rar-border-${it.rarityIdx}"><img src="${sel.icon}" alt="" /></div>
                  <div class="gear-cmp-meta">
                    <div class="${it.rarityCls} gear-cmp-name">${it.name}</div>
                    <small>${it.rarityName} · Bậc ${it.level || 1}${it.minRealm?' · '+(REALMS[it.minRealm]?.name||''):''} · <b style="color:#ff9b8a">Khác hệ Song Binh</b></small>${gearElementDetails(it,{profile:p})}
                  </div>
                </div>
                <div class="gear-cmp-stats">${renderStatRows(it.stats, it.stats, false, it)}</div>
                <small style="display:block;margin-top:4px;color:#9eb9cc">Bấm <img class="stat-lock-img" src="assets/ui/lock-open.png?v=20261228lock1" alt="" style="width:13px;height:13px" /> ở từng dòng để khóa lại khi Tẩy chỉ số (+15 Nguyên Bảo/dòng khóa).</small>
                <small style="display:block;margin-top:8px;color:#ffb4a2;font-style:italic">Vũ khí này không thuộc 2 hệ Song Binh hiện tại. Có thể giữ lại hoặc phân giải lấy Nguyên Bảo.</small>
              </div>
              <div class="gear-cmp-actions">
                <button class="ui-btn-sm" id="b-lock-sel">${it.locked ? 'Mở Khóa' : 'Khóa'}</button>
                <button class="ui-btn-sm red" id="b-sal-sel" ${it.locked ? 'disabled' : ''}>Phân giải (+${salGain} Nguyên Bảo)</button>
              </div>
            </div>
          </div>`;
      } else {
        const eqScore = calcGearItemScore(it, slotLv,equipmentEnhanceRules(p)?balancedEnhance(slotLv,equipmentEnhanceRules(p)):null);
        popupHtml = `
          <div class="gear-cmp-backdrop" id="gear-cmp-backdrop">
            <div class="gear-cmp-popup is-single" role="dialog" aria-label="Trang bị đang mặc">
              <button type="button" class="gear-cmp-close" id="b-close-detail" aria-label="Đóng">×</button>
              <div class="gear-cmp-title">ĐANG MẶC · ${it.slotName.toUpperCase()}</div>
              <div class="gear-cmp-col is-new">
                <div class="gear-cmp-item-head">
                  <div class="bag-detail-icon rar-border-${it.rarityIdx} ${enhTier?.cls || ''}"><img src="${sel.icon}" alt="" />${slotLv > 0 ? `<span class="enh-badge">+${slotLv}</span>` : ''}</div>
                  <div class="gear-cmp-meta">
                    <div class="${it.rarityCls} gear-cmp-name">${it.name}${slotLv > 0 ? ` +${slotLv}` : ''}</div>
                    <small>${it.rarityName} · Bậc ${it.level || 1}${it.minRealm?' · '+(REALMS[it.minRealm]?.name||''):''} · Phong Ấn ${it.seals || 0}/2${enhTier ? ` · <b style="color:${enhTier.color}">${enhTier.name}</b>` : ''}</small>${gearElementDetails(it,{profile:p})}
                  </div>
                </div>
                <div class="gear-cmp-score">Lực chiến: <b>${formatNumber(eqScore)}</b>${isWep ? ` · <b style="color:${isHeldWep ? '#fbbf24' : '#7ee6ff'}">${isHeldWep ? 'Vũ khí chính: 100%' : 'Cộng hưởng Song Binh: +30%'}</b>` : ''}${it.locked ? ' · <span style="color:#ffd966">Đã khóa</span>' : ''}</div>
                <div class="gear-cmp-stats">${renderStatRows(it.stats, it.stats, false, it)}</div>
                <small style="display:block;margin-top:4px;color:#9eb9cc">Bấm <img class="stat-lock-img" src="assets/ui/lock-open.png?v=20261228lock1" alt="" style="width:13px;height:13px" /> ở từng dòng để khóa lại khi Tẩy chỉ số (+15 Nguyên Bảo/dòng khóa).</small>
                <div class="bag-quality-row" style="margin-top:6px">${statQualityHtml(it)}</div>
                ${enhCfg ? `<div style="margin-top:6px;padding:6px 8px;border:1px solid #35516d;border-radius:4px;background:rgba(12,22,36,0.72);font-size:10.5px;color:#cde0ee">
                  <div style="display:flex;justify-content:space-between">
                    <span>Cường hóa Ô <b>+${slotLv} → +${enhCfg.nextLevel}</b>/${MAX_ENHANCE_LEVEL}</span>
                    <span>Tỷ lệ: <b style="color:${enhRate >= 50 ? '#7effb0' : enhRate >= 20 ? '#ffe28a' : '#ff8c7a'}">${enhRate}%</b></span>
                  </div>
                  <div style="margin-top:3px;color:#9db9cc">
                    Cần: <b style="color:#ffe07c">${formatNumber(enhCost)} Nguyên Bảo</b>${enhCfg.ironCost ? ` · <b>${enhCfg.ironCost}</b> Thiết` : ''}${enhCfg.sandCost ? ` · <b>${enhCfg.sandCost}</b> Sa` : ''}${enhCfg.bonusItem ? ` · <b>${enhCfg.bonusCount}</b> ${enhCfg.bonusItem === 'frontierSeal' ? 'Linh Ấn' : 'Tinh Hoa'}` : ''}
                    ${enhCfg.safeFloor > 0 ? ` · Mốc an toàn <b>+${enhCfg.safeFloor}</b>` : ''}
                  </div>
                  <div style="margin-top:4px;display:flex;align-items:center;gap:6px">
                    <span style="min-width:68px">Chúc Phúc ${slotLuck}%</span>
                    <div style="flex:1;height:5px;border-radius:3px;background:#0d1726;overflow:hidden"><div style="height:100%;width:${Math.min(100, slotLuck)}%;background:linear-gradient(90deg,#ffd45e,#7effb0)"></div></div>
                  </div>
                  ${enhCfg.canDowngrade ? `<label style="display:flex;align-items:center;gap:5px;margin-top:4px;color:#ffd98f;cursor:pointer"><input type="checkbox" id="b-enh-protect" ${protectOn ? 'checked' : ''} /> Giữ cấp khi thất bại (+${formatNumber(enhCfg.protectExtraJade)} Nguyên Bảo)</label>` : ''}
                  <small style="display:block;margin-top:4px;color:#8ee6d2;font-style:italic">Cấp cường hóa gắn theo Ô trang bị, tự động giữ nguyên khi thay đồ mới.</small>
                </div>` : `<div style="margin-top:6px;font-size:11px;color:#ffe98f;font-weight:700">✦ Đã đạt cường hóa tối đa +${MAX_ENHANCE_LEVEL} · Thần Khí Chí Tôn!</div>`}
                <div style="font-size:10px;color:#829eb0;margin-top:6px">
                  Tài nguyên: <i class="curr-dot is-gold"></i> <b style="color:#ffe07c">${formatCompactNumber(p.nguyenBao || 0)} Nguyên Bảo</b> ·
                  Thiết <b style="color:#9ce8ff">${p.items.iron || 0}</b> ·
                  Sa <b style="color:#dda8ff">${p.items.sand || 0}</b> ·
                  Ấn: +${(it.seals || 0) * 8} Công, +${(it.seals || 0) * 60} Máu
                </div>
              </div>
              <div class="gear-cmp-actions" style="flex-wrap:wrap">
                ${isWep && !isHeldWep ? `<button class="ui-btn-sm gold" id="b-hold-wep">Cầm lên tay</button>` : ''}
                ${isWep ? `<button class="ui-btn-sm" id="b-open-wep-hall">Vạn Binh Các</button>` : ''}
                <button class="ui-btn-sm red" id="b-enh-sel" ${enhCfg ? '' : 'disabled'}>${enhCfg ? `+Cấp (${formatCompactNumber(enhCost)})` : 'Max +50'}</button>
                <button class="ui-btn-sm gold" id="b-enh-x5" ${enhCfg ? '' : 'disabled'}>Đập ×5</button>
                <button class="ui-btn-sm" id="b-ref-sel">Tẩy chỉ số</button>${equipmentRules(p)&&!/^hunt_[a-z]+_[0-8]$/.test(it.templateId||'')&&it.rarityIdx<rarityCap(p.realmIdx)?'<button class="ui-btn-sm" id="b-promote-sel">Tiến phẩm</button>':''}
                <button class="ui-btn-sm" id="b-ins-sel">Khắc Ấn (1 Sa)</button>
                <button class="ui-btn-sm" id="b-lock-sel">${it.locked ? 'Mở Khóa' : 'Khóa'}</button>
                <button class="ui-btn-sm" id="b-unequip-sel">Tháo</button>
              </div>
            </div>
          </div>`;
      }

      detailHtml = `<div class="wardrobe-hint">Đang mở thông tin ${it.name}.</div>`;
    } else if (sel && sel.kind === 'stack') {
      const m = sel.meta;
      const allowBatch = Boolean(m.usable && sel.qty > 1 && !['guardTalisman', 'strikeTalisman'].includes(sel.itemId));
      const storedQty = Math.max(1, Math.min(sel.qty, Math.floor(Number(world._bagUseQty?.[sel.itemId]) || (sel.itemId === 'cultivatePill' || sel.itemId === 'chest' || sel.itemId === 'celestialPill' ? sel.qty : 1))));
      const curQty = allowBatch ? storedQty : 1;
      const baseUseLbl = m.useLbl || 'Sử Dụng';
      const batchBtnLbl = allowBatch ? `${baseUseLbl} (×${curQty})` : baseUseLbl;
      popupHtml = `
        <div class="gear-cmp-backdrop" id="gear-cmp-backdrop">
          <div class="gear-cmp-popup is-single" role="dialog" aria-label="Thông tin vật phẩm">
            <button type="button" class="gear-cmp-close" id="b-close-detail" aria-label="Đóng">×</button>
            <div class="gear-cmp-title">THÔNG TIN VẬT PHẨM</div>
            <div class="gear-cmp-col is-new">
              <div class="gear-cmp-item-head">
                <div class="bag-detail-icon rar-border-${sel.rar}">
                  <img src="${sel.icon}" alt="${sel.name}" />
                  <span class="enh-badge">×${sel.qty}</span>
                </div>
                <div class="gear-cmp-meta">
                  <div class="${sel.cls} gear-cmp-name">${sel.name}</div>
                  <small>${m.sub} · Đang có: <b style="color:#ffe494">${sel.qty}</b></small>
                </div>
              </div>
              <div style="font-size:11.5px;color:#d6edf5;line-height:1.5;margin-top:8px">${m.desc}</div>
              ${allowBatch ? `
                <div class="bag-batch-box" style="margin-top:10px;padding:8px 10px;border-radius:8px;background:rgba(9,24,28,0.72);border:1px solid rgba(110,231,183,0.22)">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px">
                    <span style="font-size:11px;color:#a7d7d0">Số lượng dùng:</span>
                    <div style="display:flex;align-items:center;gap:4px">
                      <button type="button" class="ui-btn-sm" id="b-qty-dec" style="min-width:26px;padding:2px 7px">-</button>
                      <input type="number" id="b-qty-input" min="1" max="${sel.qty}" value="${curQty}" aria-label="Số lượng" style="width:58px;text-align:center;background:#0a191e;color:#ffe494;border:1px solid rgba(255,228,148,0.35);border-radius:5px;padding:3px 4px;font-size:12px;font-weight:700" />
                      <button type="button" class="ui-btn-sm" id="b-qty-inc" style="min-width:26px;padding:2px 7px">+</button>
                    </div>
                  </div>
                  <input type="range" id="b-qty-range" min="1" max="${sel.qty}" value="${curQty}" aria-label="Thanh chọn số lượng" style="width:100%;accent-color:#34d399;cursor:pointer;margin:2px 0 6px" />
                  <div style="display:flex;gap:5px;flex-wrap:wrap">
                    <button type="button" class="ui-btn-sm" data-bqty="1" style="flex:1;padding:3px 6px;font-size:10.5px">×1</button>
                    ${sel.qty >= 10 ? `<button type="button" class="ui-btn-sm" data-bqty="10" style="flex:1;padding:3px 6px;font-size:10.5px">×10</button>` : ''}
                    ${sel.qty >= 50 ? `<button type="button" class="ui-btn-sm" data-bqty="50" style="flex:1;padding:3px 6px;font-size:10.5px">×50</button>` : ''}
                    <button type="button" class="ui-btn-sm" data-bqty="${sel.qty}" style="flex:1.2;padding:3px 6px;font-size:10.5px;color:#ffe494">Tối đa (${sel.qty})</button>
                  </div>
                </div>
              ` : ''}
            </div>
            ${(m.usable || m.jump) ? `
              <div class="gear-cmp-actions">
                ${m.usable ? `<button class="ui-btn-sm red" id="b-use-stack">${batchBtnLbl}</button>` : ''}
                ${m.jump ? `<button class="ui-btn-sm" id="b-jump-modal">${m.jumpLbl}</button>` : ''}
              </div>
            ` : ''}
          </div>
        </div>`;
      detailHtml = `<div class="wardrobe-hint">Đang mở thông tin ${sel.name}.</div>`;
    }

    const craftList=Object.values(equipmentRules(p)?.items||{}).filter(t=>t.craftIron>0&&p.realmIdx>=t.minRealm);
    const craftHtml=craftList.length?`<details class="wardrobe-craft"><summary>Luyện Khí · Chế tạo trang bị</summary><select id="b-craft-gear" aria-label="Mẫu chế tạo">${craftList.map(t=>`<option value="${t.id}">${t.name} · ${t.craftIron} Thiết / ${t.craftCost||0} NB</option>`).join('')}</select><button class="ui-btn-sm" id="b-craft-do">Chế tạo</button></details>`:'';
    bodyEl.innerHTML = wardrobeMarkup({p,st,sel,slotFilter,cat,sortBy,elementFilter,filtered,cap,totalUsed,stackCount,emptyCellsCount,detailHtml,pf,statsExpanded:!!world._bagStatsExpanded,pickupExpanded:!!world._bagPickupExpanded,inlineDetail:!popupHtml,view})+(view==='inventory'?craftHtml:'')+popupHtml;
    bodyEl.querySelectorAll('[data-bag-view]').forEach(button=>button.addEventListener('click',()=>{
      const next=button.dataset.bagView;
      if(next===view)return;
      world._bagView=next;
      world._bagSelectedKey=null;
      world._bagSlotFilter=null;
      rerender(false);
      bodyEl.scrollTop=0;
      bodyEl.querySelector(`[data-bag-view="${next}"]`)?.focus({preventScroll:true});
    }));
    bodyEl.querySelector('.wardrobe-stats-more')?.addEventListener('toggle',ev=>{world._bagStatsExpanded=ev.currentTarget.open;});
    bodyEl.querySelector('.wardrobe-pickup-more')?.addEventListener('toggle',ev=>{world._bagPickupExpanded=ev.currentTarget.open;});
    bodyEl.querySelector('#b-craft-do')?.addEventListener('click',()=>{const t=equipmentRules(p)?.items[bodyEl.querySelector('#b-craft-gear').value];if(!t||!confirm('Chế tạo '+t.name+' với '+t.craftIron+' Huyền Thiết và '+(t.craftCost||0)+' Nguyên Bảo?'))return;const r=craftEquipment(p,t.id);world.onLootLog(r.msg);if(r.ok){saveProfile(p);onRefreshHud?.();world._bagSelectedKey='bag:'+r.gear.uid;}rerender();});
    if(view==='equipment')drawWardrobeAvatar(bodyEl.querySelector('.wardrobe-avatar'),p);
    const focusSkin=world._bagFocusSkin;
    bindWardrobeSkins(bodyEl,p,saveProfile,()=>{
      world._baoOpenCharacter=true;
      world._baoReturnItem=focusSkin||null;
      world.onOpenModal?.('baoCac');
    },world._bagOpenCharacter===true,focusSkin);
    world._bagFocusSkin=null;
    world._bagOpenCharacter=false;
    bodyEl.querySelector('#gear-cmp-backdrop')?.addEventListener('click', (ev) => {
      if (ev.target.id === 'gear-cmp-backdrop') {
        world._bagSelectedKey = null;
        rerender();
      }
    });
    const selectBagEntry = key => {
      world._bagSelectedKey = key;
      rerender();
    };
    bodyEl.querySelectorAll('[data-empty-slot]').forEach(b=>b.addEventListener('click',()=>{
      world._bagView='inventory';world._bagSlotFilter=b.dataset.emptySlot;world._bagCat='equip';world._bagElement='*';world._bagSelectedKey=null;rerender(false);bodyEl.scrollTop=0;
    }));
    bodyEl.querySelector('#b-clear-slot')?.addEventListener('click',()=>{world._bagSlotFilter=null;rerender();});
    bodyEl.querySelectorAll('#b-close-detail').forEach(btn=>btn.addEventListener('click',()=>{world._bagSelectedKey=null;rerender();bodyEl.scrollTop=0;}));
    bodyEl.querySelectorAll('[data-bag-jump]').forEach(b=>b.addEventListener('click',()=>{
      if (world.onOpenModal) world.onOpenModal(b.dataset.bagJump); else renderModalContent({type:b.dataset.bagJump,world,bodyEl,titleEl,closeModal,onRefreshHud});
    }));

    bodyEl.querySelectorAll('[data-bcat]').forEach((b) => {
      b.addEventListener('click', () => {
        world._bagCat = b.dataset.bcat;
        world._bagElement='*';
        world._bagSlotFilter = null;
        world._bagSelectedKey = null;
        rerender();
      });
    });
    bodyEl.querySelector('#bag-element')?.addEventListener('change',ev=>{world._bagElement=ev.target.value;world._bagSelectedKey=null;rerender(false);});
    bodyEl.querySelector('#bag-sort')?.addEventListener('change', (ev) => {
      world._bagSort = ev.target.value;
      rerender();
    });
    bodyEl.querySelectorAll('[data-bkey]').forEach((b) => {
      b.addEventListener('click', () => {
        selectBagEntry(b.dataset.bkey);
      });
    });
    bodyEl.querySelector('#b-expand-bag')?.addEventListener('click', () => {
      const res = expandBagCapacity(p);
      if (res.ok) sound.playBreakthrough();
      world.onLootLog(res.msg);
      rerender();
    });
    bodyEl.querySelector('#m-salvage-low')?.addEventListener('click', () => {
      const lowItems = (p.bag || []).filter((x) => (x.rarityIdx || 0) <= 1 && !x.locked);
      const lowGain = lowItems.reduce((s, x) => s + calcSalvageSilver(x), 0);
      const dualIds = new Set(Array.isArray(p.dualWeapons) ? p.dualWeapons : [p.weaponId].filter(Boolean));
      const wrongItems = (p.bag || []).filter((x) => !x.locked && isWeaponSlot(x.slot) && x.weaponType && !dualIds.has(x.weaponType));
      const wrongGain = wrongItems.reduce((s, x) => s + calcSalvageSilver(x), 0);
      const hasElem = elementFilter && elementFilter !== '*';
      const elemItems = hasElem ? (p.bag || []).filter((x) => gearElementInfo(x, { profile: p }).id === elementFilter) : [];
      const elemUnlocked = elemItems.filter((x) => !x.locked);
      const elemGain = elemUnlocked.reduce((s, x) => s + calcSalvageSilver(x), 0);
      const elemLabel = hasElem ? (gearElementInfo(elemItems[0] || { setId: elementFilter }, { profile: p }).name || elementFilter) : '';
      bodyEl.querySelector('#salvage-quick-backdrop')?.remove();
      const wrap = document.createElement('div');
      wrap.id = 'salvage-quick-backdrop';
      wrap.className = 'gear-cmp-backdrop';
      wrap.innerHTML = `
        <div class="gear-cmp-popup is-single" role="dialog" aria-label="Rã nhanh lấy Nguyên Bảo">
          <button type="button" class="gear-cmp-close" id="sq-close" aria-label="Đóng">×</button>
          <div class="gear-cmp-title">PHÂN GIẢI NHANH · NHẬN NGUYÊN BẢO</div>
          <div class="salvage-row">
            <div><b>Đồ Phàm &amp; Tinh Lương (${lowItems.length} món)</b><small>Nhận dự kiến: <span class="salvage-gold-val">+${formatNumber(lowGain)} Nguyên Bảo</span></small></div>
            <button type="button" class="ui-btn-sm gold" id="sq-run-low" ${lowItems.length ? '' : 'disabled'}>Rã ngay</button>
          </div>
          <div class="salvage-row">
            <div><b>Vũ khí Khác hệ (${wrongItems.length} món)</b><small>Nhận dự kiến: <span class="salvage-gold-val">+${formatNumber(wrongGain)} Nguyên Bảo</span></small></div>
            <button type="button" class="ui-btn-sm red" id="sq-run-wrong" ${wrongItems.length ? '' : 'disabled'}>Chọn vũ khí Khác hệ</button>
          </div>
          ${hasElem ? `
          <div class="salvage-row">
            <div><b>Khóa bộ ${elemLabel} (${elemUnlocked.length} chưa khóa)</b><small>Giữ an toàn toàn bộ đồ thuộc hệ đang lọc</small></div>
            <button type="button" class="ui-btn-sm" id="sq-lock-elem" ${elemUnlocked.length ? '' : 'disabled'}>Khóa nhanh</button>
          </div>
          <div class="salvage-row">
            <div><b>Rã đồ ${elemLabel} chưa khóa (${elemUnlocked.length} món)</b><small>Nhận dự kiến: <span class="salvage-gold-val">+${formatNumber(elemGain)} Nguyên Bảo</span></small></div>
            <button type="button" class="ui-btn-sm red" id="sq-sal-elem" ${elemUnlocked.length ? '' : 'disabled'}>Rã hệ này</button>
          </div>` : ''}
          <small style="display:block;margin-top:8px;color:#9eb9cc">Các trang bị đang <b>Khóa</b> luôn được giữ an toàn.</small>
        </div>`;
      bodyEl.appendChild(wrap);
      const closeSq = () => wrap.remove();
      wrap.addEventListener('click', (ev) => { if (ev.target === wrap) closeSq(); });
      wrap.querySelector('#sq-close')?.addEventListener('click', closeSq);
      wrap.querySelector('#sq-run-low')?.addEventListener('click', () => {
        const res = salvageAllLow(p, 1);
        if (res.gain > 0) sound.playPickup();
        world.onLootLog(
          res.gain > 0
            ? `Phân giải nhanh (${res.count} món) nhận +${formatNumber(res.gain)} Nguyên Bảo${res.skippedLocked ? ` (giữ ${res.skippedLocked} đồ khóa)` : ''}`
            : 'Không có trang bị Phàm/Tinh Lương chưa khóa'
        );
        closeSq();
        rerender();
      });
      wrap.querySelector('#sq-run-wrong')?.addEventListener('click', () => {
        const res = salvageWrongClassWeapons(p);
        if (res.gain > 0) sound.playPickup();
        world.onLootLog(
          res.gain > 0
            ? `Đã rã ${res.count} vũ khí Khác hệ nhận +${formatNumber(res.gain)} Nguyên Bảo`
            : 'Không có vũ khí Khác hệ chưa khóa trong túi'
        );
        closeSq();
        rerender();
      });
      wrap.querySelector('#sq-lock-elem')?.addEventListener('click', () => {
        let locked = 0;
        for (const it of elemUnlocked) { it.locked = true; locked++; }
        if (locked > 0) { saveProfile(p); sound.playPickup(); }
        world.onLootLog(locked > 0 ? `Đã khóa ${locked} trang bị hệ ${elemLabel}` : 'Không có trang bị chưa khóa');
        closeSq();
        rerender();
      });
      wrap.querySelector('#sq-sal-elem')?.addEventListener('click', () => {
        let count = 0, gain = 0;
        const killSet = new Set(elemUnlocked.map((x) => x.uid));
        for (const it of elemUnlocked) { gain += calcSalvageSilver(it); count++; }
        p.bag = (p.bag || []).filter((x) => !killSet.has(x.uid));
        if (gain > 0) { p.nguyenBao = (p.nguyenBao || 0) + gain; saveProfile(p); sound.playPickup(); }
        world.onLootLog(count > 0 ? `Đã rã ${count} đồ hệ ${elemLabel} nhận +${formatNumber(gain)} Nguyên Bảo` : 'Không có đồ chưa khóa');
        closeSq();
        rerender();
      });
    });
    bodyEl.querySelector('#b-eq-sel')?.addEventListener('click', () => {
      if (sel && sel.kind === 'gear') {
        if (!equipFromBag(p, sel.item.uid)) {world.onAlert('Trang bị không hợp lệ hoặc chưa đạt yêu cầu.');return;}
        world._bagSlotFilter = null;
        world._bagSelectedKey = null;
        sound.playPickup();
        world.onLootLog(`Đã mặc ${sel.item.name}`);
        rerender();
        bodyEl.scrollTop=0;
      }
    });
    bodyEl.querySelector('#b-unequip-sel')?.addEventListener('click',()=>{
      if (!sel?.equipped) return;
      const res=unequipToBag(p,sel.slotId);
      world.onLootLog(res.msg);
      if (res.ok) {world._bagSelectedKey=null;world._bagSlotFilter=null;world._bagCat='all';sound.playPickup();}
      rerender();
      if (res.ok) bodyEl.scrollTop=0;
    });
    bodyEl.querySelector('#b-lock-sel')?.addEventListener('click', () => {
      if (sel && sel.kind === 'gear') {
        const locked = toggleGearLock(p, sel.equipped ? sel.slotId : sel.item.uid, sel.equipped);
        world.onLootLog(locked ? `Đã khóa ${sel.name}` : `Đã mở khóa ${sel.name}`);
        rerender();
      }
    });
    bodyEl.querySelector('#b-sal-sel')?.addEventListener('click', () => {
      if (sel && sel.kind === 'gear' && !sel.equipped) {
        const gain = salvageItem(p, sel.item.uid);
        if (gain > 0) {
          sound.playPickup();
          world.onLootLog(`Phân giải nhận +${formatNumber(gain)} Nguyên Bảo`);
          world._bagSelectedKey = null;
          rerender();
        }
      }
    });
    bodyEl.querySelector('#b-hold-wep')?.addEventListener('click', () => {
      if (sel && sel.equipped && isWeaponSlot(sel.slotId)) {
        world.switchDualSlot(sel.slotId);
        saveProfile(p);
        onRefreshHud?.();
        rerender();
      }
    });
    bodyEl.querySelector('#b-open-wep-hall')?.addEventListener('click', () => {
      world._openModalOverride?.('weapons');
    });
    bodyEl.querySelector('#b-enh-protect')?.addEventListener('change', (e) => {
      world._enhProtect = Boolean(e.target.checked);
      rerender();
    });
    bodyEl.querySelector('#b-enh-sel')?.addEventListener('click', () => {
      if (sel && sel.equipped) {
        const res = enhanceEquipped(p, sel.slotId, { protect: Boolean(world._enhProtect) });
        if (res.ok && res.success) {
          sound.playBreakthrough();
          world.spawnRing(world.player.x, world.player.y, res.newLevel >= 50 ? '#fff3a1' : '#7effd2', 64);
        } else if (res.ok) {
          sound.playHit(false);
        }
        if (res.ok) { saveProfile(p); onRefreshHud?.(); }
        world.onLootLog(res.msg);
        rerender();
      }
    });
    bodyEl.querySelector('#b-enh-x5')?.addEventListener('click', () => {
      if (sel && sel.equipped) {
        let last = null;
        let wins = 0;
        for (let k = 0; k < 5; k++) {
          const r = enhanceEquipped(p, sel.slotId, { protect: Boolean(world._enhProtect) });
          last = r;
          if (!r.ok) break;
          if (r.success) {
            wins++;
            if (r.newLevel % 10 === 0 || r.newLevel >= MAX_ENHANCE_LEVEL) break;
          }
        }
        if (wins > 0) {
          sound.playBreakthrough();
          world.spawnRing(world.player.x, world.player.y, '#ffd966', 72);
        } else if (last?.ok) {
          sound.playHit(false);
        }
        saveProfile(p);
        onRefreshHud?.();
        if (last) world.onLootLog(last.msg);
        rerender();
      }
    });
    bodyEl.querySelector('#b-promote-sel')?.addEventListener('click',()=>{if(sel?.equipped){const n=sel.item.rarityIdx+1;if(!confirm('Tiến phẩm: '+n*2+' Huyền Thiết / '+100*n*n+' Nguyên Bảo?'))return;const res=promoteGear(p,sel.slotId);world.onLootLog(res.msg);if(res.ok){saveProfile(p);onRefreshHud?.();}rerender();}});
    bodyEl.querySelectorAll('[data-lock-stat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!sel || !sel.equipped || !sel.item) return;
        const k = btn.dataset.lockStat;
        const arr = Array.isArray(sel.item.lockedAffixes) ? sel.item.lockedAffixes : [];
        const idx = arr.indexOf(k);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(k);
        sel.item.lockedAffixes = arr;
        saveProfile(p);
        rerender();
      });
    });
    bodyEl.querySelector('#b-ref-sel')?.addEventListener('click', () => {
      if (sel && sel.equipped) {
        const res = reforgeGear(p, sel.slotId, sel.item?.lockedAffixes || []);
        if (res.ok) { sound.playBreakthrough(); world.spawnRing(world.player.x,world.player.y,'#a1f9e4',54); }
        world.onLootLog(res.msg);
        rerender();
      }
    });
    bodyEl.querySelector('#b-ins-sel')?.addEventListener('click', () => {
      if (sel && sel.equipped) {
        const res = inscribeGear(p, sel.slotId);
        if (res.ok) sound.playBreakthrough();
        world.onLootLog(res.msg);
        rerender();
      }
    });
    const syncBatchQty = (nextQty) => {
      if (!sel || sel.kind !== 'stack') return 1;
      const q = Math.max(1, Math.min(sel.qty, Math.floor(Number(nextQty) || 1)));
      world._bagUseQty = world._bagUseQty || {};
      world._bagUseQty[sel.itemId] = q;
      const inp = bodyEl.querySelector('#b-qty-input');
      const rng = bodyEl.querySelector('#b-qty-range');
      const btn = bodyEl.querySelector('#b-use-stack');
      if (inp) inp.value = String(q);
      if (rng) rng.value = String(q);
      if (btn) btn.textContent = sel.qty > 1 ? `${sel.meta.useLbl || 'Sử Dụng'} (×${q})` : (sel.meta.useLbl || 'Sử Dụng');
      return q;
    };
    bodyEl.querySelector('#b-qty-dec')?.addEventListener('click', () => {
      const inp = bodyEl.querySelector('#b-qty-input');
      syncBatchQty((Number(inp?.value) || 1) - 1);
    });
    bodyEl.querySelector('#b-qty-inc')?.addEventListener('click', () => {
      const inp = bodyEl.querySelector('#b-qty-input');
      syncBatchQty((Number(inp?.value) || 1) + 1);
    });
    bodyEl.querySelector('#b-qty-input')?.addEventListener('input', (ev) => syncBatchQty(ev.target.value));
    bodyEl.querySelector('#b-qty-range')?.addEventListener('input', (ev) => syncBatchQty(ev.target.value));
    bodyEl.querySelectorAll('[data-bqty]').forEach((btn) => {
      btn.addEventListener('click', () => syncBatchQty(btn.dataset.bqty));
    });
    bodyEl.querySelector('#b-use-stack')?.addEventListener('click', () => {
      if (sel && sel.kind === 'stack') {
        const qtyInput = bodyEl.querySelector('#b-qty-input');
        const qty = qtyInput ? Number(qtyInput.value) : 1;
        const res = useBagConsumableBatch(p, sel.itemId, world, qty);
        if (res.ok) sound.playBreakthrough();
        world.onLootLog(res.msg);
        if ((p.items?.[sel.itemId] || 0) <= 0) world._bagSelectedKey = null;
        saveProfile(p);
        onRefreshHud?.();
        rerender();
      }
    });
    bodyEl.querySelector('#b-jump-modal')?.addEventListener('click', () => {
      if (sel && sel.kind === 'stack' && sel.meta.jump) {
        renderModalContent({ type: sel.meta.jump, world, bodyEl, titleEl, closeModal, onRefreshHud });
      }
    });
    bodyEl.querySelectorAll('[data-pf]').forEach((b) => {
      b.addEventListener('click', () => {
        p.pickupFilter = b.dataset.pf;
        world.onLootLog(`Lọc nhặt đồ: ${b.textContent}`);
        rerender();
      });
    });
    return;
  }

  if (type === 'mounts') {
    const mState = p.mounts || { unlocked: [], equipped: null, mounted: true, levels: {} };
    const wState = p.wings || { unlocked: [], equipped: null, levels: {} };
    const subTab = world._mwSubTab || 'mounts';

    bodyEl.innerHTML = `
      <div class="ui-card equipped">
        <div class="ui-row" style="margin-bottom:7px">
          <div>
            <b style="color:#ffe58f">Linh Ngọc: ${pxImg(getUiIconUrl('jade'), 'xs')} ${formatCompactNumber(p.jade)} · Nguyên Bảo: ${formatCompactNumber(p.nguyenBao || 0)} · Vũ Linh: ${pxImg(getUiIconUrl('feather'), 'xs')} ${p.items.feather || 0}</b>
            <div style="font-size:10.5px;color:#9cf7ea">${MOUNTS.length} phi kiếm · ${WINGS.length} vũ dực · tăng lực chiến và tốc độ</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${
              mState.equipped
                ? `<button id="m-ride-toggle" class="ui-btn-sm red">${mState.mounted ? 'Thu Kiếm' : 'Ngự Kiếm'}</button>`
                : ''
            }
            ${
              wState.equipped
                ? `<button id="m-wing-unequip" class="ui-btn-sm">Thu Cánh</button>`
                : ''
            }
          </div>
        </div>
        <div class="section-pill-tabs">
          <button class="ui-btn-sm ${subTab === 'wings' ? 'red' : ''}" data-mw-tab="wings">Vũ Dực (${WINGS.length} Cánh)</button>
          <button class="ui-btn-sm ${subTab === 'mounts' ? 'red' : ''}" data-mw-tab="mounts">Phi Kiếm (${MOUNTS.length} Kiếm)</button>
        </div>
      </div>

      ${
        subTab === 'mounts'
          ? `
        <div class="ui-card">
          <div style="font-weight:700;color:#f4d382;margin-bottom:7px">${pxImg(getMountIconUrl('qilin'), 'sm')} Kho Phi Kiếm</div>
          ${MOUNTS.map((m) => {
            const owned = mState.unlocked.includes(m.id);
            const active = mState.equipped === m.id;
            const lv = mState.levels[m.id] || 1;
            const mult = 1 + (lv - 1) * 0.25;
            const upCost = (lv >= 5 ? 45 + (lv - 4) * 32 : 18 + lv * 14) * 40;
            return `
              <div class="ui-card flight-card ${active ? 'equipped' : ''}" style="margin-bottom:6px">
                <div class="ui-row">
                  <div class="item-visual-row" style="min-width:0;flex:1">
                    <div class="item-icon-frame flight-icon rar-border-${m.id === 'fox' ? 1 : m.id === 'wolf' ? 2 : m.id === 'qilin' ? 3 : 4}">
                      <img src="${getMountIconUrl(m.id)}" alt="${m.name}" />
                      ${owned ? `<span class="enh-badge">Lv${lv}</span>` : ''}
                    </div>
                    <div style="min-width:0">
                      <div><b class="${m.rarityCls}">${m.name}</b> <span style="font-size:10px;color:#98b2c4">(${m.rarityName})</span></div>
                      <div style="font-size:10.5px;color:#cbe0eb">Tốc +${m.spd + (lv - 1) * 4} · Máu +${Math.round(m.hp * mult)} · Công +${Math.round(m.atk * mult)}</div>
                      <div style="font-size:10px;color:#98b2c4">${m.desc}</div>
                    </div>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0">
                    <button class="ui-btn-sm ${active ? '' : 'red'}" data-mount-eq="${m.id}" ${active ? 'disabled' : ''}>
                      ${!owned ? `Mở (${pxImg(getUiIconUrl('jade'), 'xs')} ${formatCompactNumber(m.cost)})` : active ? (mState.mounted ? 'Đang bay' : 'Đã chọn') : 'Trang bị'}
                    </button>
                    ${owned ? `<button class="ui-btn-sm" data-mount-up="${m.id}">Bồi Dưỡng (${pxImg(getUiIconUrl('jade'), 'xs')} ${formatCompactNumber(upCost)})</button>` : ''}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `
          : `
        <div class="ui-card">
          <div style="font-weight:700;color:#f4d382;margin-bottom:7px">${pxImg(getWingIconUrl('celestial'), 'sm')} Hệ Thống Vũ Dực (Cánh · Huyết Mạch)</div>
          ${WINGS.map((w) => {
            const owned = wState.unlocked.includes(w.id);
            const active = wState.equipped === w.id;
            const lv = wState.levels[w.id] || 1;
            const mult = 1 + (lv - 1) * 0.25;
            const needFeather = lv >= 5 ? 2 + Math.floor(lv / 1.5) : 1 + Math.floor(lv / 2);
            const upCost = (lv >= 5 ? 50 + (lv - 4) * 36 : 20 + lv * 16) * 40;
            const rarIdx = {'rarity-fine':1,'rarity-rare':2,'rarity-mystic':3,'rarity-earth':4}[w.rarityCls] || 1;
            return `
              <div class="ui-card wing-card ${active ? 'equipped' : ''}" style="margin-bottom:6px">
                <div class="ui-row">
                  <div class="item-visual-row" style="min-width:0;flex:1">
                    <div class="item-icon-frame wing-icon rar-border-${rarIdx}">
                      <img src="${getWingIconUrl(w.id)}" alt="${w.name}" />
                      ${owned ? `<span class="enh-badge">Lv${lv}</span>` : ''}
                    </div>
                    <div style="min-width:0">
                      <div><b class="${w.rarityCls}">${w.name}</b> <span style="font-size:10px;color:#98b2c4">(${w.rarityName})</span></div>
                      <div style="font-size:10.5px;color:#cbe0eb">Công +${Math.round(w.atk * mult)} · Máu +${Math.round(w.hp * mult)} · Bạo +${w.crit}% · Tốc +${w.spd}</div>
                      <div style="font-size:10px;color:#8cf7ea">Nội tại: <b>${w.skillName}</b> (${w.skillDesc})</div>
                    </div>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0">
                    ${
                      active
                        ? `<button class="ui-btn-sm" data-wing-unequip="${w.id}">Tháo Cánh</button>`
                        : `<button class="ui-btn-sm red" data-wing-eq="${w.id}">${!owned ? `Mở (${pxImg(getUiIconUrl('jade'), 'xs')} ${formatCompactNumber(w.cost)})` : 'Trang Bị'}</button>`
                    }
                    ${
                      owned
                        ? lv >= 10 ? '<button class="ui-btn-sm" disabled>Lv tối đa</button>' : `<button class="ui-btn-sm" data-wing-up="${w.id}">Thăng (${(p.items.feather || 0) >= needFeather ? `${needFeather} Vũ Linh` : `${pxImg(getUiIconUrl('jade'), 'xs')} ${formatCompactNumber(upCost)}`})</button>`
                        : ''
                    }
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `
      }
    `;

    bodyEl.querySelectorAll('[data-mw-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        world._mwSubTab = b.dataset.mwTab;
        rerender();
      });
    });
    bodyEl.querySelector('#m-ride-toggle')?.addEventListener('click', () => {
      world.toggleMount();
      rerender();
    });
    bodyEl.querySelectorAll('[data-mount-eq]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = unlockOrEquipMount(p, b.dataset.mountEq);
        if (res.ok) sound.playBreakthrough();
        world.onLootLog(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-mount-up]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = upgradeMount(p, b.dataset.mountUp);
        if (res.ok) sound.playPickup();
        world.onLootLog(res.msg);
        rerender();
      });
    });
    bodyEl.querySelector('#m-wing-unequip')?.addEventListener('click', () => {
      const res = unequipWing(p);
      if (res.ok) sound.playPickup();
      world.onLootLog(res.msg);
      saveProfile(p);
      onRefreshHud?.();
      rerender();
    });
    bodyEl.querySelectorAll('[data-wing-unequip]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = unequipWing(p);
        if (res.ok) sound.playPickup();
        world.onLootLog(res.msg);
        saveProfile(p);
        onRefreshHud?.();
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-wing-eq]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = unlockOrEquipWing(p, b.dataset.wingEq);
        if (res.ok) sound.playBreakthrough();
        world.onLootLog(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-wing-up]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = upgradeWing(p, b.dataset.wingUp);
        if (res.ok) {
          sound.playPickup();
          if(p.wings.equipped===b.dataset.wingUp)world.emitWingPulse?.('upgrade');
        }
        world.onLootLog(res.msg);
        rerender();
      });
    });
    return;
  }

  if (type === 'workshop') {
    const recipes = [...ALCHEMY_RECIPES, ...ADVANCED_RECIPES];
    const stock = [
      ...new Set(recipes.flatMap(recipe => Object.keys(recipe.costHerb))),
      ...ALCHEMY_RECIPES.map(recipe => recipe.id),
      'jade'
    ];
    bodyEl.innerHTML = `
      <section class="workshop-forge ui-card">
        ${pxImg(getWorkshopIconUrl('alchemy'), 'lg')}
        <div><h3>Luyện Khí Các</h3><p>Tinh luyện đồ thừa · Khảm linh văn</p></div>
        <button type="button" class="ui-btn-sm red" id="m-forge-open">Mở lò</button>
      </section>
      <section class="ui-card workshop-stock">
        <h3>Nguyên liệu & đan dược hiện có</h3>
        <ul>${stock.map(id => {
          const name = id === 'jade' ? 'Linh Ngọc' : ADVANCED_ITEM_NAMES[id] || recipes.find(recipe => recipe.id === id)?.name || id;
          return `<li>${pxImg(getWorkshopIconUrl(id), 'sm')}<span>${name}</span><b>${formatNumber((id === 'jade' ? p.jade : p.items[id]) || 0)}</b></li>`;
        }).join('')}</ul>
      </section>
      <section class="workshop-recipes">
        <h3>Đan Phòng Luyện Chế</h3>
        ${recipes.map(r => `
          <article class="ui-card workshop-recipe">
            <div class="workshop-item-icon">${pxImg(getWorkshopIconUrl(r.id), 'lg')}</div>
            <div class="workshop-recipe-info">
              <b>${r.name}</b>
              <p>${r.desc}</p>
              <ul class="workshop-cost" aria-label="Nguyên liệu và tỷ lệ thành công">
                ${Object.entries(r.costHerb).map(([id, count]) => `<li>${pxImg(getWorkshopIconUrl(id))} ${ADVANCED_ITEM_NAMES[id] || id} ×${count}</li>`).join('')}
                <li>${pxImg(getWorkshopIconUrl('jade'))} ${formatNumber(r.costJade)} Linh Ngọc</li>
                <li>${Math.round(r.successRate * 100)}% thành công</li>
              </ul>
            </div>
            <button type="button" class="ui-btn-sm red" data-brew="${r.id}" aria-label="Luyện ${r.name}" ${(p.realmIdx || 0) < (r.realm || 0) ? 'disabled' : ''}>Luyện</button>
          </article>
        `).join('')}
      </section>

      <section class="ui-card workshop-gift">
        <h3>${pxImg(getWorkshopIconUrl('gift'), 'sm')} Đổi Mã Lễ Bao</h3>
        <div class="workshop-gift-row">
          <input id="m-code-input" type="text" aria-label="Mã lễ bao" placeholder="Nhập mã lễ bao" />
          <button type="button" id="m-code-btn" class="ui-btn-sm red">Nhận</button>
        </div>
        <p>Gợi ý mã tân thủ: <b>VBVD-SKILL-2026</b> · <b>TAN-THU-MAN-DOC</b></p>
      </section>
    `;

    bodyEl.querySelectorAll('[data-brew]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = brewAlchemy(p, b.dataset.brew);
        if (res.ok) sound.playBreakthrough();
        world.onLootLog(res.msg);
        rerender();
      });
    });

    bodyEl.querySelector('#m-forge-open')?.addEventListener('click',()=>world.onOpenModal('forge'));
    bodyEl.querySelector('#m-code-btn')?.addEventListener('click', () => {
      const code = bodyEl.querySelector('#m-code-input').value;
      const res = redeemGiftCode(p, code);
      if (res.ok) sound.playBreakthrough();
      world.onAlert(res.msg);
      rerender();
    });
    return;
  }

  if (type === 'quests') {
    const active = getActiveQuest(p);
    const today = new Date().toISOString().slice(0, 10);
    const checkedToday = p.checkin && p.checkin.lastDay === today;
    const daySlot = ((p.checkin ? p.checkin.count : 0) % 7) + 1;
    const offline = getOfflineCultivationGain(p);
    const qHubAlerts = getQuestHubAlertFlags(p);
    const dailyReady = DAILY_TASKS.some((dt) => !(p.dailies?.claimed || []).includes(dt.id) && (p.dailies?.progress?.[dt.stat] || 0) >= dt.goal);
    const mainReady = Boolean(active && p.questProgress >= active.goal);
    const sideReady = hasClaimableSideQuest(p);
    const qTab = bodyEl._questTab || 'main';
    const starter = starterQuestStep(active,world.zone.id);

    const tabsHtml = `
      <div class="qh-tabs" role="tablist" aria-label="Phân loại nhiệm vụ">
        <button type="button" class="qh-tab ${qTab === 'main' ? 'active' : ''}" data-qtab="main" role="tab" aria-selected="${qTab === 'main'}">Chính Tuyến${mainReady ? '<i class="qh-mini-dot"></i>' : ''}</button>
        <button type="button" class="qh-tab ${qTab === 'daily' ? 'active' : ''}" data-qtab="daily" role="tab" aria-selected="${qTab === 'daily'}">Nhật Khóa${(dailyReady || qHubAlerts.milestoneReady) ? '<i class="qh-mini-dot"></i>' : ''}</button>
        <button type="button" class="qh-tab ${qTab === 'demon' ? 'active' : ''}" data-qtab="demon" role="tab" aria-selected="${qTab === 'demon'}">Ma Giới${qHubAlerts.demonReady ? '<i class="qh-mini-dot"></i>' : ''}</button>
        <button type="button" class="qh-tab ${qTab === 'side' ? 'active' : ''}" data-qtab="side" role="tab" aria-selected="${qTab === 'side'}">Phụ Tuyến${sideReady ? '<i class="qh-mini-dot"></i>' : ''}</button>
        <button type="button" class="qh-tab ${qTab === 'challenge' ? 'active' : ''}" data-qtab="challenge" role="tab" aria-selected="${qTab === 'challenge'}">Thử Thách${qHubAlerts.challengeReady ? '<i class="qh-mini-dot"></i>' : ''}</button>
      </div>
    `;

    let paneHtml = '';
    if (qTab === 'main') {
      paneHtml = `
        ${starter?`<section class="starter-quest-guide" aria-labelledby="starter-quest-title">
          <div class="starter-quest-heading"><h3 id="starter-quest-title">Bước ${starter.number}/3 · ${active.title}</h3>
            <span aria-label="Tiến độ nhiệm vụ">${p.questProgress}/${active.goal}</span></div>
          <p>${active.desc}.</p>
          <p>${starter.travel?'Bấm Dẫn đường để đi qua cổng tới khu nhiệm vụ. ':''}${starter.tip}</p>
          <div class="starter-quest-actions">
            <button type="button" class="ui-btn-sm red" id="m-starter-guide">${starter.action}</button>
            <button type="button" class="ui-btn-sm" id="m-starter-manual">Tự làm</button>
            <button type="button" class="ui-btn-sm" id="m-auto-quest">Tự Động Làm</button>
          </div>
          <p class="starter-quest-reward">Hoàn thành là nhận tự động ${formatNumber(active.rewardXp)} Tu Vi và ${formatNumber(active.rewardJade)} Linh Ngọc.</p>
          <p id="m-starter-message" role="status"></p>
        </section>`:''}
        ${starter?'':`<div class="ui-card equipped">
          <div class="ui-row">
            <b style="color:#ffe58f">${active ? `◆ Chính Tuyến: ${active.title}` : 'Đã Hoàn Thành Thiên Lộ Phi Thăng!'}</b>
            ${active ? `<button id="m-auto-quest" class="ui-btn-sm red">Tự Động Làm</button>` : ''}
          </div>
          ${
            active
              ? `<div style="margin-top:4px;color:#cfe7f0">${active.desc}</div>
                 <div style="margin-top:4px;color:#98b2c4">${active.chapter||'Phàm Giới'} · ${ZONES[active.targetZone]?.name||''}</div>
                 <div class="quest-track"><span style="width:${100*p.questProgress/active.goal}%"></span></div>
                 <div style="margin-top:4px;color:#8ef7ea">Tiến độ: ${p.questProgress}/${active.goal} · Thưởng: +${active.rewardXp} Tu Vi, +${active.rewardJade} ${pxImg(getUiIconUrl('jade'), 'xs')}</div>
                 ${Object.entries(active.rewardItems||{}).map(([id,n])=>`<div class="forge-ok">${pxImg(getUiIconUrl(id),'xs')} +${n} ${FORGE_MATERIALS[id]?.name||id}</div>`).join('')}`
              : '<div style="margin-top:4px;color:#98b2c4">Hãy chuyển sang tab Ma Giới, Nhật Khóa hoặc Thử Thách để tiếp tục nhận thưởng!</div>'
          }
        </div>`}
        <div class="ui-card chronicle-quest-entry"><div><b>Sổ Thiên Đạo</b><small>Yêu phổ · Truy nã · Tuần lịch · Danh hiệu</small></div><button type="button" class="ui-btn-sm red" id="m-chronicle">Mở sổ</button></div>
        <div class="ui-card">
          <div style="font-weight:700;color:#f4d382;margin-bottom:6px">Lộ Trình Chính Tuyến · ${Math.min(p.questIdx,QUEST_CHAIN.length)}/${QUEST_CHAIN.length}</div>
          ${QUEST_CHAIN.map((q, idx) => {
            const done = idx < p.questIdx;
            const cur = idx === p.questIdx;
            return `
              ${idx===0||q.chapter!==QUEST_CHAIN[idx-1]?.chapter?`<div class="quest-chapter">${q.chapter||'Phàm Giới · Khởi Đạo'}</div>`:''}
              <div style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.08);opacity:${done ? 0.55 : 1}">
                <b style="color:${cur ? '#ffe58f' : done ? '#74e8a4' : '#c6dbe6'}">
                  ${done ? '✓' : cur ? '▶' : '•'} ${q.title}
                </b>
                <div style="font-size:10.5px;color:#98b2c4">${q.desc} (+${q.rewardXp} Tu Vi, +${q.rewardJade} ${pxImg(getUiIconUrl('jade'), 'xs')})</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (qTab === 'daily') {
      paneHtml = `
        ${renderDailyActivityBar(p)}
        <div class="ui-card">
          <div style="font-weight:700;color:#f4d382;margin-bottom:6px">Nhật Khóa · Nhiệm Vụ Ngày (+20đ Năng Động / nhiệm vụ)</div>
          ${DAILY_TASKS.map((dt) => {
            const prog = Math.min(dt.goal, (p.dailies && p.dailies.progress[dt.stat]) || 0);
            const claimed = p.dailies && p.dailies.claimed.includes(dt.id);
            const ready = prog >= dt.goal && !claimed;
            return { dt, prog, claimed, ready, rank: ready ? 0 : claimed ? 2 : 1 };
          }).sort((a, b) => a.rank - b.rank).map(({ dt, prog, claimed, ready }) => {
            return `
              <div class="ui-row" style="padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.07)">
                <div>
                  <b style="color:${claimed ? '#74e8a4' : '#ffe58f'}">${dt.name} (${prog}/${dt.goal})</b>
                  <div style="font-size:10px;color:#98b2c4">${dt.desc} · +${dt.rewardJade} Ngọc, +${dt.rewardXp} Tu Vi</div>
                </div>
                <button class="ui-btn-sm ${ready ? 'red' : ''}" data-daily="${dt.id}" ${ready ? '' : 'disabled'}>
                  ${claimed ? 'Đã Nhận' : ready ? 'Nhận' : 'Chưa Đủ'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
        <div class="ui-card">
          <div class="ui-row" style="margin-bottom:6px">
            <div>
              <b style="color:#f4d382">Điểm Danh 7 Ngày (Ngày ${daySlot}/7)</b>
              <div style="font-size:10px;color:#98b2c4">${CHECKIN_REWARDS[daySlot - 1].label}</div>
            </div>
            <button id="m-checkin" class="ui-btn-sm red" ${checkedToday ? 'disabled' : ''}>${checkedToday ? 'Đã Điểm Danh' : 'Điểm Danh'}</button>
          </div>
          <div class="ui-row" style="padding-top:6px;border-top:1px solid rgba(255,255,255,0.08)">
            <div>
              <b style="color:#8cf7ea">Bế Quan Ngoại Tuyến (1,440 Tu Vi/giờ)</b>
              <div style="font-size:10px;color:#98b2c4">Tích lũy ${offline.minutes} phút (+${offline.xp} Tu Vi)</div>
            </div>
            <button id="m-claim-offline" class="ui-btn-sm" ${offline.xp >= 10 ? '' : 'disabled'}>Thu Hoạch</button>
          </div>
        </div>
      `;
    } else if (qTab === 'demon') {
      paneHtml = renderDemonQuestsPanel(p);
    } else if (qTab === 'side') {
      paneHtml = `
        <div class="ui-card chronicle-quest-entry"><div><b>Sổ Thiên Đạo</b><small>Yêu phổ · Truy nã · Tuần lịch · Danh hiệu</small></div><button type="button" class="ui-btn-sm red" id="m-chronicle">Mở sổ</button></div>
        ${renderCityOrderBoard(p,world.zone?.id||'village')}
        ${renderNpcSideQuestList(p, world.zone?.id || 'village')}
      `;
    } else {
      paneHtml = renderChallengesPanel(p);
    }

    const regionEntry=p._studioSandbox && world.studioContent ? '<div class="ui-card ui-row"><b>Nhiệm Vụ Địa Vực</b><button class="ui-btn-sm red" id="m-region-quests">Mở</button></div>' : '';
    bodyEl.innerHTML=tabsHtml+(qTab==='main'&&starter?paneHtml+regionEntry:regionEntry+paneHtml);
    bodyEl.querySelector('#m-region-quests')?.addEventListener('click',()=>{world._regionDialogueId='';world.onOpenModal('region');});

    bodyEl.querySelectorAll('[data-qtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bodyEl._questTab = btn.dataset.qtab;
        rerender();
      });
    });
    bodyEl.querySelector('#m-chronicle')?.addEventListener('click',()=>world.onOpenModal('chronicle'));
    bodyEl.querySelector('#m-starter-guide')?.addEventListener('click',()=>{
      const message=guideStarterQuest(world,getActiveQuest(p));
      if(message)bodyEl.querySelector('#m-starter-message').textContent=message;
      else closeModal();
    });
    bodyEl.querySelector('#m-starter-manual')?.addEventListener('click',closeModal);
    bindCityOrders({world,bodyEl,closeModal,onRefreshHud,rerender});
    bodyEl.querySelector('#m-auto-quest')?.addEventListener('click', () => {
      if(world.startAutoQuest({ walk: true }))closeModal();
      else world.onAlert('Hãy hoàn thành thí luyện hoặc hồi phục trước khi làm chính tuyến.');
    });
    bodyEl.querySelectorAll('[data-sq-claim]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = claimNpcSideQuest(p, b.dataset.sqClaim, b.dataset.sqZone || world.zone?.id || 'village');
        if (res.ok) sound.playBreakthrough();
        world.onAlert?.(res.msg);
        world.onLootLog?.(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-daily]').forEach((b) => {
      b.addEventListener('click', async () => {
        const taskId = b.dataset.daily;
        const srv = await invokeWelfare(p, 'claimDailyTask', { taskId, progress: p.dailies?.progress || {} });
        const res = srv.mode === 'cloud' ? { ok: Boolean(srv.ok), msg: srv.msg } : claimDailyTask(p, taskId);
        if (res.ok) sound.playBreakthrough();
        world.onLootLog(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-qh-milestone]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = claimDailyMilestone(p, b.dataset.qhMilestone);
        if (res.ok) sound.playBreakthrough();
        world.onAlert?.(res.msg);
        world.onLootLog?.(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-qh-demon]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = claimDemonQuest(p, b.dataset.qhDemon);
        if (res.ok) sound.playBreakthrough();
        world.onAlert?.(res.msg);
        world.onLootLog?.(res.msg);
        rerender();
      });
    });
    bodyEl.querySelectorAll('[data-qh-go]').forEach((b) => {
      b.addEventListener('click', () => {
        const target = b.dataset.qhGo;
        closeModal();
        world.startAutoTravel?.(target, { autoQuest: false });
      });
    });
    bodyEl.querySelectorAll('[data-qh-challenge]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = claimChallengeQuest(p, b.dataset.qhChallenge);
        if (res.ok) sound.playBreakthrough();
        world.onAlert?.(res.msg);
        world.onLootLog?.(res.msg);
        rerender();
      });
    });
    bodyEl.querySelector('#m-checkin')?.addEventListener('click', async () => {
      const srv = await invokeWelfare(p, 'claimCheckin', {});
      const res = srv.mode === 'cloud' ? { ok: Boolean(srv.ok), msg: srv.msg } : claimCheckin(p);
      if (res.ok) sound.playBreakthrough();
      world.onAlert(res.msg);
      rerender();
    });
    bodyEl.querySelector('#m-claim-offline')?.addEventListener('click', async () => {
      const srv = await invokeWelfare(p, 'claimOfflineXp', {});
      const res = srv.mode === 'cloud' ? { ok: Boolean(srv.ok), msg: srv.msg } : claimOfflineCultivation(p);
      if (res.ok) sound.playBreakthrough();
      world.onAlert(res.msg);
      rerender();
    });
    return;
  }

  if (type === 'map') {
    titleEl.textContent="Đại Địa Đồ";
    // Always open on "Khu vực" (current map standing in) first when entering or switching zones.
    if(world._illustratedAtlasZone!==world.zone.id){
      world._illustratedAtlasZone=world.zone.id;
      world._hierarchyMapTab='local';
    }
    const mapTab = world._hierarchyMapTab || 'local';
    const activeQ = getActiveQuest(p);
    const wNow = world.getCurrentWeather();
    const wNext = world.getNextWeather();
    const remSec = Math.max(1, Math.ceil(world.weatherTimer));
    const mm = Math.floor(remSec / 60);
    const ss = String(remSec % 60).padStart(2, '0');
    const allZones = Object.values(ZONES).filter(z => !z.instance&&!z.frontier);
    const worldZones=Object.values(ZONES);
    const illustratedRealms=new Set(['mortal','frontier','spirit','demon']);
    const illustrated=(realm)=>realmAtlasMarkup(worldZones,realm,world.zone.id,world.zone.id,p.unlockedMaps,activeQ);
    const mapButton=(id,label)=>`<button type="button" class="ui-btn-sm ${mapTab===id?'is-tab-active red':''}" data-mtab="${id}" aria-pressed="${mapTab===id}">${label}</button>`;
    const stNow = computeStats(p);
    const livingMobs = world.enemies.filter((e) => !e.dead).length;

    bodyEl.innerHTML = `
      <div class="map-status-banner ${world.zone.safe?'is-safe':'is-wild'}">
        ${world.zone.safe
          ? `Khu an toàn · HP <b>${formatNumber(Math.round(world.player.hp || 0))} / ${formatNumber(stNow.maxHp)}</b>`
          : `${world.zone.name} · Quái sống: <b>${livingMobs}</b> · HP <b>${formatNumber(Math.round(world.player.hp || 0))} / ${formatNumber(stNow.maxHp)}</b>`}
      </div>
      <nav class="dudo-tabs realm-main-tabs map-top-tabs-5" aria-label="Bản đồ khu vực và các giới">
        ${mapButton('local','Khu vực')}${mapButton('mortal','Phàm Giới')}${mapButton('frontier','Ngoại Vực')}${mapButton('spirit','Linh Giới')}${mapButton('demon','Ma Giới')}
      </nav>
      ${illustratedRealms.has(mapTab)?illustrated(mapTab)
        :mapTab==='world'?`<div class="world-realm-layout" id="world-realm-layout">${hierarchyDiagram(worldZones,worldGroup(world.zone).id,world.zone.id,p.unlockedMaps)}</div>`
        :mapTab==='dungeon'?`
        <div class="ui-card equipped">
          <div style="font-weight:700;color:#ffe58f;margin-bottom:5px">Phó Bản & Yêu Vương Thế Giới</div>
          <div class="ui-row" style="margin-bottom:5px">
            <div>
              <b style="color:#8cf7ea">Trấn Ma Tháp · Tầng ${p.towerFloor || 1}</b>
              <div style="font-size:10px;color:#b8d2e0">Leo tháp 999 tầng · Thưởng Huyền Thiết & Linh Ngọc</div>
            </div>
            <button id="m-start-tower" class="ui-btn-sm red">Khiêu Chiến</button>
          </div>
          <div class="ui-row">
            <div>
              <b style="color:#ffb85c">Yêu Vương · Phụ Giang Huyền Ngoan</b>
              <div style="font-size:10px;color:#b8d2e0">Hồng Liên Độ · +100 Ngọc, Huyền Thiết & Minh Văn Sa</div>
            </div>
            <button id="m-start-wb" class="ui-btn-sm red">Săn Boss</button>
          </div>
        </div>

        <div class="dungeon-feature">
           <div class="dungeon-art"></div>
           <div class="dungeon-body"><span class="dungeon-kicker">PHỤ BẢN 3 ĐỢT</span><h3>Cổ Mộ Tàng Kiếm</h3>
           <p>Kiếm Vệ Canh Mộ · U Hồn Thức Tỉnh · Huyền Giáp Kiếm Chủ. 3 đợt chiến đấu.</p>
           <p class="dungeon-reward">160 Nguyên Bảo · 3 Huyền Thiết · 2 Minh Vân Sa</p>
           <button id="m-start-dungeon" class="ui-btn-sm red">Tiến vào phụ bản</button> <button class="ui-btn-sm" data-dungeon-mode="elite" ${p.realmIdx<5?'disabled':''}>Tinh Anh</button> <button class="ui-btn-sm" data-dungeon-mode="nightmare" ${p.realmIdx<10?'disabled':''}>Huyền Cảnh</button></div>
        </div>
      `
          : mapTab === 'local'
            ? `
        <div class="atlas-heading"><div><h3>${world.zone.name}</h3><p>${world.zone.tier}</p></div><span class="atlas-location-pill">Đang ở đây</span></div>
        <div class="local-map-wrap">
          <canvas id="dudo-local-canvas" class="local-map-canvas" width="480" height="${Math.round(480*world.zone.h/world.zone.w)}"></canvas>
          <div class="local-map-legend"><span><i class="atlas-key current"></i> Bạn</span><span><i class="atlas-key gate"></i> Cổng</span><span><i class="atlas-key npc"></i> NPC</span><span><i class="atlas-key herb"></i> Linh thảo</span><span><i class="atlas-key boss"></i> Yêu thú</span></div>
          <div class="local-map-hint">Chạm vào bản đồ khu vực để tự động di chuyển · Quái sống: <b style="color:#ff8a8a">${world.enemies.filter((e) => !e.dead).length}</b></div>
        </div>
        <div class="ui-card equipped">
          <div style="font-weight:700;color:#ffe58f">${world.zone.name} <span class="tag-elem">${world.zone.tier}</span></div>
          <div style="font-size:11px;color:#9cf7ea;margin-top:3px">Thời tiết hiện tại: ${wNow.name} (${wNow.buffDesc})</div>
          <div style="font-size:11px;color:#b8d2e0;margin-top:4px">
            ${world.zone.spawns.length ? `Yêu thú: ${world.zone.spawns.map((s) => `${s.name} Lv.${s.lv}`).join(' · ')}` : 'Khu vực an toàn · Lò Rèn, Dược Sư, Truyền Công'}
          </div>
        </div>
        <div class="ui-card">
          <div style="font-weight:700;color:#f4d382;margin-bottom:5px">Cổng Truyền Tống & NPC Trong Khu</div>
          ${world.zone.portals
            .map(
              (pt, idx) => `
            <div class="ui-row" style="margin-bottom:5px">
              <span style="color:#8ef7ea">${pt.label}</span>
              <button class="ui-btn-sm" data-walk-portal="${idx}">Đi Đến</button>
            </div>
          `
            )
            .join('')}
          ${world.zone.npcs
            .map(
              (npc, idx) => `
            <div class="ui-row" style="margin-bottom:5px">
              <span style="color:#ffe494">${cityNpcIdentity(world.zone.id,npc.id)?.name||npc.name}</span>
              <span style="display:flex;gap:4px">
                <button class="ui-btn-sm" data-walk-npc="${idx}">Đi Đến</button>
                <button class="ui-btn-sm red" data-open-npc="${npc.modal}">Mở</button>
              </span>
            </div>
          `
            )
            .join('')}
        </div>
      `
            : `
        <div class="ui-card equipped">
          <div class="ui-row">
            <div>
              <b style="color:#ffe58f">Thiên Tượng Hiện Tại: ${world.isNight || wNow.night ? 'Ban Đêm' : 'Ban Ngày'} · ${wNow.name}</b>
              <div style="font-size:11px;color:#78ffa8;margin-top:2px">${wNow.buffDesc} (Đổi sau ${mm}:${ss})</div>
            </div>
            <button id="m-cycle-weather" class="ui-btn-sm red">Đổi Thiên Tượng</button>
          </div>
        </div>
        <div class="ui-card">
          <div style="font-weight:700;color:#f4d382;margin-bottom:6px">Chu Kỳ Tứ Thời Thiên Tượng</div>
          ${WEATHER_CYCLE.map(
            (wc) => `
            <div class="ui-card ${wc.id === wNow.id ? 'equipped' : ''}" style="margin-bottom:5px">
              <b style="color:#ffe58f">${wc.name}</b>
              <div style="font-size:11px;color:#9cf7ea">${wc.buffDesc}</div>
            </div>
          `
          ).join('')}
        </div>
      `
      }
      <nav class="realm-utility-tabs" aria-label="Tiện ích bản đồ">
        ${mapButton('world','Tứ Giới')}${mapButton('dungeon','Phó Bản')}${mapButton('weather','Thời Tiết')}
      </nav>
    `;

    bodyEl.querySelector('#world-realm-layout')?.addEventListener('click',e=>{
      const g=e.target.closest('[data-world-group]');if(!g)return;
      const first=worldZones.find(z=>worldGroup(z).id===g.dataset.worldGroup);if(!first)return;
      world._hierarchyMapTab=worldGroup(first).realm;rerender();bodyEl.scrollTop=0;
    });
    bodyEl.querySelector('[data-realm-atlas]')?.addEventListener('click',e=>{
      const pin=e.target.closest('[data-realm-map]');if(!pin)return;
      activateRealmDestination(world,ZONES[pin.dataset.realmMap],closeModal);
    });

    // Legacy atlas hooks. The illustrated atlas travels on a single tap.
    const selectAtlas = id => {
      const z=ZONES[id];if(!z||z.frontier)return;
      world._atlasSelected=id;
      const neighbors=atlasNeighbors(allZones,id);
      bodyEl.querySelectorAll('[data-atlas-select]').forEach(el=>{
        const on=el.dataset.atlasSelect===id;
        el.classList.toggle('selected',on);el.classList.toggle('route-neighbor',neighbors.has(el.dataset.atlasSelect));el.setAttribute('aria-pressed',String(on));
      });
      bodyEl.querySelectorAll('[data-edge-a]').forEach(el=>el.classList.toggle('highlight',el.dataset.edgeA===id||el.dataset.edgeB===id));
      const detail=bodyEl.querySelector('#atlas-detail');if(detail)detail.innerHTML=atlasDetail(z,p,world,activeQ);
    };
    bodyEl.querySelectorAll('[data-atlas-select]').forEach(el=>el.addEventListener('click',()=>selectAtlas(el.dataset.atlasSelect)));
    bodyEl.querySelector('#atlas-detail')?.addEventListener('click',e=>{
      const btn=e.target.closest('#atlas-travel');if(!btn||btn.disabled)return;
      world.toggleAutoHunt(false);world.startAutoTravel(btn.dataset.zone,{autoQuest:false});closeModal();
    });
    bodyEl.querySelectorAll('[data-atlas-view]').forEach(el=>el.addEventListener('click',()=>{
      const mode=el.dataset.atlasView;world._atlasView=mode;
      bodyEl.querySelectorAll('[data-atlas-view]').forEach(b=>{const on=b.dataset.atlasView===mode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
      bodyEl.querySelector('#atlas-map-view')?.classList.toggle('hidden',mode!=='map');
      bodyEl.querySelector('#atlas-list-view')?.classList.toggle('hidden',mode!=='list');
      bodyEl.scrollTop=0;
    }));
    bodyEl.querySelectorAll('[data-spirit-focus]').forEach(b=>b.addEventListener('click',()=>bodyEl.querySelector('#spirit-card-'+b.dataset.spiritFocus)?.scrollIntoView({behavior:'smooth',block:'start'})));
    bodyEl.querySelectorAll('[data-region-preview]').forEach(c=>{const z=ZONES[c.dataset.regionPreview];if(!z)return;const img=frontierPreview(z),g=c.getContext('2d');g.imageSmoothingEnabled=false;const sourceHeight=Math.min(img.height, img.width*c.height/c.width),sy=Math.round((img.height-sourceHeight)*.19);g.drawImage(img,0,sy,img.width,sourceHeight,0,0,c.width,c.height);});
    bodyEl.querySelectorAll('[data-beast-preview]').forEach(c=>{
      const spr=frontierSprite(c.dataset.beastPreview);if(spr){const g=c.getContext('2d');g.imageSmoothingEnabled=false;const fit=Math.min(c.width/spr.width,c.height/spr.height),ww=spr.width*fit,hh=spr.height*fit;g.clearRect(0,0,c.width,c.height);g.drawImage(spr,(c.width-ww)/2,(c.height-hh)/2,ww,hh);}
    });
    bodyEl.querySelectorAll('[data-mtab]').forEach((b) => {
      b.addEventListener('click', () => {
        world._hierarchyMapTab = b.dataset.mtab;
        rerender();bodyEl.scrollTop=0;
      });
    });
    bodyEl.querySelectorAll('[data-dungeon-mode]').forEach(b=>b.onclick=()=>{if(world.startDungeon(b.dataset.dungeonMode))closeModal();});
    bodyEl.querySelector('#m-start-dungeon')?.addEventListener('click', () => { if(world.startDungeon())closeModal(); });
    bodyEl.querySelector('#m-start-tower')?.addEventListener('click', () => {
      closeModal();
      world.startTowerChallenge();
    });
    bodyEl.querySelector('#m-start-wb')?.addEventListener('click', () => {
      closeModal();
      world.startWorldBossChallenge();
    });
    bodyEl.querySelector('#m-cycle-weather')?.addEventListener('click', () => {
      world.weatherIdx = (world.weatherIdx + 1) % WEATHER_CYCLE.length;
      world.weatherTimer = 90;
      world.isNight = world.getCurrentWeather().night;
      world.onLootLog(`Thiên tượng chuyển sang: ${world.getCurrentWeather().name}`);
      rerender();
    });
    bodyEl.querySelectorAll('[data-walk-portal]').forEach((b) => {
      b.addEventListener('click', () => {
        const pt = world.zone.portals[Number(b.dataset.walkPortal)];
        if (pt) {
          closeModal();
          world.startAutoTravel(pt.target, { autoQuest: false });
        }
      });
    });
    bodyEl.querySelectorAll('[data-walk-npc]').forEach((b) => {
      b.addEventListener('click', () => {
        const npc = world.zone.npcs[Number(b.dataset.walkNpc)];
        if (npc) {
          closeModal();
          world.toggleAutoHunt(false);
          world.player.meditating = false;
          world.moveTarget = { x: npc.x, y: npc.y };
          world.onLootLog(`Đang đi tới gặp ${cityNpcIdentity(world.zone.id,npc.id)?.name||npc.title||npc.name}`);
        }
      });
    });
    bodyEl.querySelectorAll('[data-open-npc]').forEach((b) => {
      b.addEventListener('click', () => {
        renderModalContent({ type: b.dataset.openNpc, world, bodyEl, titleEl, closeModal, onRefreshHud });
      });
    });
    bodyEl.querySelectorAll('[data-tp]').forEach((b) => {
      b.addEventListener('click', () => {
        world.toggleAutoHunt(false);
        world.startAutoTravel(b.dataset.tp, { autoQuest: false });
        closeModal();
      });
    });

    const localCanvas = bodyEl.querySelector('#dudo-local-canvas');
    if (localCanvas) {
      const ctx = localCanvas.getContext('2d');
      const cw = localCanvas.width;
      const ch = localCanvas.height;
      const z = world.zone;
      const vImg = z.id === 'village' ? getVillageMapImage() : null;
      const bg = vImg || (world.zoneBgKey===z.id&&world.zoneBgCanvas)||world.buildZoneBackground(z);
      ctx.clearRect(0, 0, cw, ch);
      if (bg) {
        ctx.save();
        ctx.imageSmoothingEnabled = z.id !== 'village';
        ctx.drawImage(bg, 0, 0, cw, ch);
        ctx.restore();
      } else {
        ctx.fillStyle = z.ground || '#1a2f3a';
        ctx.fillRect(0, 0, cw, ch);
      }
      ctx.fillStyle = 'rgba(6, 16, 28, 0.15)';
      ctx.fillRect(0, 0, cw, ch);

      const sx = cw / z.w;
      const sy = ch / z.h;

      // Herbs
      ctx.fillStyle = '#6dff9e';
      world.herbs.forEach((h) => {
        if (h.respawn > 0) return;
        ctx.beginPath();
        ctx.arc(h.x * sx, h.y * sy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Portals with ornate diamond badge + "Tới <Tên>" label
      z.portals.forEach((pt) => {
        const px = pt.x * sx;
        const py = pt.y * sy;
        ctx.fillStyle = 'rgba(84, 255, 240, 0.28)';
        ctx.beginPath();
        ctx.arc(px, py, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();ctx.translate(px,py);ctx.rotate(Math.PI/4);
        ctx.fillStyle='#efd59b';ctx.strokeStyle='#1b3b3e';ctx.lineWidth=1.8;ctx.fillRect(-4.5,-4.5,9,9);ctx.strokeRect(-4.5,-4.5,9,9);
        ctx.fillStyle='#59fff0';ctx.fillRect(-1.8,-1.8,3.6,3.6);ctx.restore();
        const name=`Tới ${ZONES[pt.target]?.name||pt.label}`;
        ctx.font='bold 11.5px sans-serif';ctx.textAlign='center';
        const tw=ctx.measureText(name).width+10,lx=Math.max(tw/2+3,Math.min(cw-tw/2-3,px)),ly=Math.max(15,Math.min(ch-7,py-13));
        ctx.fillStyle='rgba(8,26,32,0.92)';ctx.fillRect(lx-tw/2,ly-11,tw,15);
        ctx.strokeStyle='rgba(116,245,228,0.6)';ctx.lineWidth=1;ctx.strokeRect(lx-tw/2,ly-11,tw,15);
        ctx.fillStyle='#8ffce9';ctx.fillText(name,lx,ly+0.5);
      });

      // NPCs with diamond icon, name tag, and !/? quest indicator
      z.npcs.forEach((npc) => {
        const nx = npc.x * sx;
        const ny = npc.y * sy;
        ctx.save();ctx.translate(nx,ny);ctx.rotate(Math.PI/4);
        ctx.fillStyle=z.id==='demonCity'?'#ff7866':'#6cc7f5';
        ctx.strokeStyle='#102229';ctx.lineWidth=1.5;ctx.fillRect(-4.2,-4.2,8.4,8.4);ctx.strokeRect(-4.2,-4.2,8.4,8.4);
        ctx.restore();
        const label = cityNpcIdentity(world.zone.id,npc.id)?.name || npc.title || npc.name.split('·')[0].trim();
        ctx.font='bold 11px sans-serif';ctx.textAlign='center';
        const tw=ctx.measureText(label).width+8,lx=Math.max(tw/2+2,Math.min(cw-tw/2-2,nx)),ly=Math.max(14,Math.min(ch-6,ny+17));
        ctx.fillStyle='rgba(12,24,30,0.88)';ctx.fillRect(lx-tw/2,ly-10,tw,13);
        ctx.fillStyle=z.id==='demonCity'?'#ffd2a6':'#ffe7a3';ctx.fillText(label,lx,ly);
        const badge = getNpcBadge(p, npc.id, z.id);
        if (badge) {
          ctx.font='900 14px sans-serif';
          ctx.fillStyle=badge==='?'?'#7affc2':'#ffd84d';
          ctx.strokeStyle='#161006';ctx.lineWidth=2.5;
          ctx.strokeText(badge,nx,ny-9);ctx.fillText(badge,nx,ny-9);
        }
      });

      // Enemies
      world.enemies.forEach((e) => {
        if (e.dead) return;
        const ex = e.x * sx;
        const ey = e.y * sy;
        if (e.boss) {
          ctx.fillStyle = '#ff3d3d';
          ctx.strokeStyle = '#ffe58f';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(ex, ey, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = '#ff6b6b';
          ctx.beginPath();
          ctx.arc(ex, ey, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Player
      const plx = world.player.x * sx;
      const ply = world.player.y * sy;
      ctx.strokeStyle = '#54fff0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(plx, ply, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(plx, ply, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillStyle='#122e34e8';
      const labelX=Math.max(26,Math.min(cw-26,plx));const labelY=Math.max(20,ply-14);
      ctx.fillRect(labelX-19,labelY-14,38,18);ctx.fillStyle='#e5ffeb';ctx.fillText('Bạn',labelX,labelY);
      localCanvas.addEventListener('click', (ev) => {
        const rect = localCanvas.getBoundingClientRect();
        const rx = Math.max(0.04, Math.min(0.96, (ev.clientX - rect.left) / rect.width));
        const ry = Math.max(0.04, Math.min(0.96, (ev.clientY - rect.top) / rect.height));
        const wx = rx * z.w;
        const wy = ry * z.h;
        if (typeof world.navigateTo === 'function') {
          world.navigateTo(wx, wy);
        } else {
          world.toggleAutoHunt(false);
          world.player.meditating = false;
          world.moveTarget = { x: wx, y: wy };
        }
        world.onLootLog(`Tự tìm đường trong ${z.name}`);
        closeModal();
      });
    }
  }
}
function frontierMapMarkup(zones,p,world){
  const visited=zones.filter(z=>p.unlockedMaps?.includes(z.id)).length;
  const discovered=zones.reduce((n,z)=>n+z.spawns.filter(s=>(p.beastKills?.[s.kind]||0)>0).length,0);
  const roles={swift:'Cơ động',ranged:'Tầm xa',heavy:'Trọng kích',boss:'Yêu vương'};
  return `
  <div class="frontier-overview">
    <div class="frontier-summary"><b>Ngoại Vực · Bát cảnh</b><span>${visited}/8 vùng · ${discovered}/32 loại đã hạ</span></div>
    <p>Khám phá vùng đất theo cảnh giới đề xuất, săn yêu vương và mở yêu thú đồ giám. Có thể dịch chuyển trực tiếp hoặc đi qua cổng hai chiều. Cảnh giới ghi trên mỗi vùng là mức khuyến nghị.</p>
  </div>
  <div class="frontier-grid">
    ${zones.map(z=>`
      <article class="frontier-card ${world.zone.id===z.id?'here':''}" style="--region-accent:${z.accent};--region-ground:${z.ground}">
        <div class="frontier-region-art"><canvas width="360" height="170" data-region-preview="${z.id}" aria-label="${z.name}"></canvas><span class="frontier-region-level">Lv. ${z.lv}–${z.lv+3}</span></div>
        <div class="frontier-card-head"><div><b>${z.name}</b><small>${z.tier}</small></div><button class="ui-btn-sm red" data-tp="${z.id}">${world.zone.id===z.id?'Đang ở':'Đến vùng'}</button></div>
        <div class="frontier-route">Cổng từ ${ZONES[z.anchor].name} · Lv.${z.lv}–${z.lv+3} · ${p.unlockedMaps?.includes(z.id)?'Đã khám phá':'Chưa khám phá'}</div>
        <details class="frontier-beast-details" ${world.zone.id===z.id?'open':''}><summary>Yêu thú · ${z.spawns.filter(s=>(p.beastKills?.[s.kind]||0)>0).length}/4 đã gặp <span>${z.spawns.find(s=>s.boss)?.name||''}</span></summary><div class="frontier-beasts">${z.spawns.map(s=>`
          <div class="frontier-beast"><canvas width="68" height="68" data-beast-preview="${s.kind}"></canvas><div><b>${s.name}</b><small>${roles[s.role]} · Lv.${s.lv} · Đã hạ ${p.beastKills?.[s.kind]||0}</small></div>${s.boss?'<span class="frontier-boss">BOSS</span>':''}</div>
        `).join('')}</div></details>
      </article>
    `).join('')}
  </div>`;
}


// ===== ONLINE & VẬN HÀNH MODALS =====
function escHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderMailModal({ world, bodyEl, titleEl, onRefreshHud }) {
  titleEl.textContent = '✉ Hòm Thư';
  const draw = async (note = '') => {
    const { mails, mode } = await fetchMails(world.profile);
    const claimed = new Set(world.profile.claimedMails || []);
    bodyEl.innerHTML = `
      <div class="ol-wrap">
        <div class="ol-bar">
          <small>${mode === 'cloud' ? '🟢 Firestore Cloud' : '🟡 Mock Mode Local'} · ${mails.length} thư</small>
          <button class="ui-btn-sm gold" id="mail-claim-all">Nhận tất cả</button>
        </div>
        ${note ? `<div class="ol-note">${escHtml(note)}</div>` : ''}
        <div class="ol-list">
          ${mails.map((m) => {
            const isGot = claimed.has(m.id);
            const r = m.rewards || {};
            return `
              <div class="ol-card ${isGot ? 'is-dim' : ''}">
                <div class="ol-bar"><b>${escHtml(m.title)}</b><small>${escHtml(m.sender || 'Hệ thống')}</small></div>
                <p class="ol-desc">${escHtml(m.body)}</p>
                <div class="ol-bar">
                  <small style="color:#f4d382">Quà: ${[r.jade ? `${formatCompactNumber(r.jade)} Ngọc` : '', (r.nguyenBao || r.nganBao) ? `${formatCompactNumber((r.nguyenBao || 0) + (r.nganBao || 0))} Nguyên Bảo` : '', r.enhStone ? `${r.enhStone} Đá` : '', r.pills ? `${r.pills} Đan` : ''].filter(Boolean).join(' · ') || 'Không có'}</small>
                  ${isGot ? '<small style="color:#5be09d">Đã nhận</small>' : `<button class="ui-btn-sm gold" data-mail-claim="${escHtml(m.id)}">Nhận quà</button>`}
                </div>
              </div>
            `;
          }).join('') || '<p class="ol-desc">Chưa có thư nào.</p>'}
        </div>
      </div>`;
    bodyEl.querySelector('#mail-claim-all')?.addEventListener('click', async () => {
      const res = await claimAllMails(world.profile, mails);
      onRefreshHud?.();
      draw(res.msg);
    });
    bodyEl.querySelectorAll('[data-mail-claim]').forEach((b) => b.addEventListener('click', async () => {
      const m = mails.find((x) => x.id === b.dataset.mailClaim);
      const res = await claimMail(world.profile, m);
      onRefreshHud?.();
      draw(res.msg);
    }));
  };
  draw();
}

function renderGiftcodeModal({ world, bodyEl, titleEl, onRefreshHud }) {
  titleEl.textContent = 'Nhập Giftcode';
  const draw = (msg = '') => {
    bodyEl.innerHTML = `
      <div class="ol-wrap">
        <div class="ol-card">
          <p class="ol-desc">Nhập mã quà tặng (thử local: <b>MACKIEM2026</b>, <b>TANTHU888</b>).</p>
          <div class="ol-bar" style="gap:8px">
            <input id="gc-input" class="ol-input" placeholder="Nhập mã Giftcode..." maxlength="24">
            <button id="gc-submit" class="ui-btn-sm gold">Đổi quà</button>
          </div>
          ${msg ? `<div class="ol-note" style="margin-top:8px">${escHtml(msg)}</div>` : ''}
        </div>
      </div>`;
    bodyEl.querySelector('#gc-submit')?.addEventListener('click', async () => {
      const res = await redeemGiftcode(world.profile, bodyEl.querySelector('#gc-input').value);
      onRefreshHud?.();
      draw(res.msg);
    });
  };
  draw();
}

function renderFeedbackModal({ world, bodyEl, titleEl }) {
  titleEl.textContent = 'Báo Lỗi / Góp Ý';
  const draw = (msg = '') => {
    bodyEl.innerHTML = `
      <div class="ol-wrap">
        <div class="ol-card">
          <p class="ol-desc">Phiếu gửi kèm tự động UID, tên nhân vật, cảnh giới và thiết bị tới GM.</p>
          <textarea id="fb-text" class="ol-input" rows="4" maxlength="500" placeholder="Mô tả lỗi hoặc góp ý của đạo hữu..."></textarea>
          <div class="ol-bar" style="margin-top:8px">
            <small></small>
            <button id="fb-send" class="ui-btn-sm gold">Gửi tới GM</button>
          </div>
          ${msg ? `<div class="ol-note" style="margin-top:8px">${escHtml(msg)}</div>` : ''}
        </div>
      </div>`;
    bodyEl.querySelector('#fb-send')?.addEventListener('click', async () => {
      const res = await submitTicket(world.profile, bodyEl.querySelector('#fb-text').value);
      draw(res.msg);
    });
  };
  draw();
}

function renderRankModal({ world, bodyEl, titleEl, closeModal, onRefreshHud }) {
  titleEl.textContent = 'Bảng Xếp Hạng Top 50';
  let tab = 'cp';
  const draw = async () => {
    const { rows, myRank } = await fetchLeaderboard(world.profile, tab);
    bodyEl.innerHTML = `
      <div class="ol-wrap">
        <div class="ol-tabs">
          <button class="ui-btn-sm ${tab === 'cp' ? 'gold' : ''}" data-rk="cp">Lực Chiến</button>
          <button class="ui-btn-sm ${tab === 'realm' ? 'gold' : ''}" data-rk="realm">Cảnh Giới</button>
          <button class="ui-btn-sm ${tab === 'arena' ? 'gold' : ''}" data-rk="arena">Lôi Đài</button>
        </div>
        <div class="ol-list">
          ${rows.map((r, i) => `
            <div class="ol-row-btn" data-inspect-idx="${i}">
              <b>#${i + 1} ${escHtml(r.name)}</b>
              <small>${tab === 'realm' ? escHtml(r.realmName) : tab === 'arena' ? `Hạng #${r.arenaRank || 100}` : `LC ${formatNumber(r.cp || 0)}`}</small>
            </div>
          `).join('')}
        </div>
        <div class="ol-note">Hạng hiện tại của bạn: <b>#${myRank}</b></div>
      </div>`;
    bodyEl.querySelectorAll('[data-rk]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.rk; draw(); }));
    bodyEl.querySelectorAll('[data-inspect-idx]').forEach((el) => el.addEventListener('click', () => {
      const target = rows[Number(el.dataset.inspectIdx)];
      if (!target) return;
      world._inspectPlayer = target;
      renderModalContent({ type: 'inspectPlayer', world, bodyEl, titleEl, closeModal, onRefreshHud });
    }));
  };
  draw();
}

function renderWorldChatV2Modal({ world, bodyEl, titleEl }) {
  titleEl.textContent = 'Kênh Trò Chuyện';
  let activeChannel = world._activeChatChannel || 'world';
  let targetName = world._whisperTargetName || '';
  world._whisperTargetName = '';
  let expanded = true;

  const draw = async (note = '') => {
    const requestChannel=activeChannel;
    const chMeta = CHAT_CHANNELS.find((c) => c.id === activeChannel) || CHAT_CHANNELS[0];
    const blockedSet = new Set(Array.isArray(world.profile?.blockedPlayers) ? world.profile.blockedPlayers : []);
    const [pinned, rawMsgs] = await Promise.all([
      activeChannel === 'world' ? fetchPinnedChat() : Promise.resolve(''),
      fetchWorldChatV2(50, activeChannel, {profile:world.profile,zoneId:world.zone?.id})
    ]);
    if(requestChannel!==activeChannel)return;
    const msgs = rawMsgs.filter((m) => !blockedSet.has(m.uid) && !blockedSet.has(m.name));
    bodyEl.innerHTML = `
      <div class="mk-chat-modal">
        ${pinned ? `<div class="ol-pin">📌 <b>GHIM:</b> ${escHtml(pinned)}</div>` : ''}
        <div class="mk-chat-box mk-chat-in-modal" data-chat-state="${expanded ? 'expanded' : 'compact'}" data-channel="${escHtml(activeChannel)}">
          <div class="mk-chat-tabs" role="tablist">
            ${CHAT_CHANNELS.map((c) => `<button type="button" class="mk-chat-tab ${c.id === activeChannel ? 'is-active' : ''}" data-ch="${escHtml(c.id)}" role="tab" aria-selected="${c.id === activeChannel}"><span class="mk-tab-full">${escHtml(c.label)}</span></button>`).join('')}
          </div>
          <div class="mk-chat-body">
            <div id="wc2-list" class="mk-chat-list" role="log" aria-live="polite">
              ${msgs.map((m) => `
                <div class="mk-chat-msg ${m.kind === 'gm' ? 'is-gm' : m.kind === 'system' ? 'is-sys' : ''}">
                  <b>${escHtml(m.kind === 'gm' ? 'GM' : m.kind === 'system' ? 'Thiên Đạo' : (m.name || 'Đạo Hữu'))}${m.targetName ? ` → ${escHtml(m.targetName)}` : ''} :</b>
                  <span>${escHtml(m.text)}</span>
                </div>
              `).join('')}
            </div>
            <button type="button" id="wc2-expand" class="mk-chat-arrow is-up" title="Đổi chiều cao khung chat">«</button>
          </div>
          ${activeChannel === 'whisper' ? `<div class="mk-chat-whisper"><input id="wc2-target" type="text" maxlength="24" value="${escHtml(targetName)}" placeholder="Tên người nhận..." /></div>` : ''}
          <div id="wc2-emoji-pop" class="mk-chat-emoji-pop hidden" role="menu">
            ${CHAT_EMOJIS.map((em) => `<button type="button" class="mk-emoji-item" data-em="${escHtml(em)}">${escHtml(em)}</button>`).join('')}
          </div>
          <div class="mk-chat-input-bar">
            <button type="button" id="wc2-collapse" class="mk-chat-arrow is-down" title="Thu gọn chiều cao">»</button>
            <button type="button" id="wc2-emoji-btn" class="mk-chat-emoji-btn" title="Chọn biểu cảm">☺</button>
            <input id="wc2-input" type="text" maxlength="120" placeholder="${escHtml(chMeta.placeholder)}" />
            <button type="button" id="wc2-send" class="mk-chat-send">Gửi</button>
          </div>
          ${note ? `<div class="mk-chat-note">${escHtml(note)}</div>` : ''}
        </div>
      </div>`;
    const list = bodyEl.querySelector('#wc2-list');
    if (list) list.scrollTop = list.scrollHeight;
    bodyEl.querySelectorAll('.mk-chat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChannel = btn.dataset.ch || 'world';
        world._activeChatChannel = activeChannel;
        draw();
      });
    });
    bodyEl.querySelector('#wc2-target')?.addEventListener('input', (e) => { targetName = e.target.value; });
    bodyEl.querySelector('#wc2-expand')?.addEventListener('click', () => { expanded = true; bodyEl.querySelector('.mk-chat-in-modal')?.setAttribute('data-chat-state', 'expanded'); });
    bodyEl.querySelector('#wc2-collapse')?.addEventListener('click', () => { expanded = false; bodyEl.querySelector('.mk-chat-in-modal')?.setAttribute('data-chat-state', 'compact'); });
    const emPop = bodyEl.querySelector('#wc2-emoji-pop');
    bodyEl.querySelector('#wc2-emoji-btn')?.addEventListener('click', () => emPop?.classList.toggle('hidden'));
    bodyEl.querySelectorAll('.mk-emoji-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inp = bodyEl.querySelector('#wc2-input');
        if (inp) { inp.value += btn.dataset.em || ''; inp.focus(); }
        emPop?.classList.add('hidden');
      });
    });
    const send = async () => {
      const inp = bodyEl.querySelector('#wc2-input');
      const val = inp?.value || '';
      const to = bodyEl.querySelector('#wc2-target')?.value || targetName;
      const res = await sendWorldChatV2(world.profile, val, 'player', activeChannel, { targetName: to, zoneId: world.zone?.id || '' });
      draw(res.ok ? '' : res.msg);
    };
    bodyEl.querySelector('#wc2-send')?.addEventListener('click', send);
    bodyEl.querySelector('#wc2-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); send(); } });
  };
  draw();
}

function renderWelfareModal({ world, bodyEl, titleEl, onRefreshHud }) {
  titleEl.textContent = 'Phúc Lợi';
  ensureOnlineState(world.profile);
  let tab = 'checkin';
  const draw = (note = '') => {
    const p = world.profile;
    const mins = Math.floor((p.onlineGift?.seconds || 0) / 60);
    bodyEl.innerHTML = `
      <div class="ol-wrap">
        <div class="ol-tabs">
          <button class="ui-btn-sm ${tab === 'checkin' ? 'gold' : ''}" data-wf="checkin">Điểm danh 7 ngày</button>
          <button class="ui-btn-sm ${tab === 'online' ? 'gold' : ''}" data-wf="online">Quà Online (${mins}p)</button>
        </div>
        ${note ? `<div class="ol-note">${escHtml(note)}</div>` : ''}
        ${tab === 'checkin' ? `
          <div class="ol-list">
            ${ONLINE_CHECKIN_REWARDS.map((r) => {
              const done = (p.checkin.streak || 0) >= r.day;
              return `<div class="ol-card ${done ? 'is-dim' : ''}"><div class="ol-bar"><b>${r.label}</b><small>${r.jade} Ngọc · ${r.enhStone} Đá · ${r.pills} Đan${r.gearBox ? ' · 1 Hộp TB' : ''}</small></div></div>`;
            }).join('')}
          </div>
          <button id="wf-checkin-btn" class="ui-btn-sm gold" style="width:100%" ${canClaimCheckin(p) ? '' : 'disabled'}>${canClaimCheckin(p) ? 'Điểm danh nhận quà hôm nay' : 'Hôm nay đã điểm danh'}</button>
        ` : `
          <div class="ol-list">
            ${ONLINE_GIFT_TIERS.map((t) => {
              const got = p.onlineGift.claimed.includes(t.mins);
              const ready = mins >= t.mins && !got;
              return `
                <div class="ol-card ${got ? 'is-dim' : ''}">
                  <div class="ol-bar">
                    <b>Online ${t.label}</b>
                    <small>${t.jade} Ngọc · ${t.enhStone} Đá · ${t.pills} Đan</small>
                    ${got ? '<small style="color:#5be09d">Đã nhận</small>' : `<button class="ui-btn-sm ${ready ? 'gold' : ''}" data-og="${t.mins}" ${ready ? '' : 'disabled'}>${ready ? 'Nhận' : `Còn ${t.mins - mins}p`}</button>`}
                  </div>
                </div>`;
            }).join('')}
          </div>
        `}
      </div>`;
    bodyEl.querySelectorAll('[data-wf]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.wf; draw(); }));
    bodyEl.querySelector('#wf-checkin-btn')?.addEventListener('click', () => {
      const res = claimOnlineCheckin(p);
      onRefreshHud?.();
      draw(res.msg);
    });
    bodyEl.querySelectorAll('[data-og]').forEach((b) => b.addEventListener('click', () => {
      const res = claimOnlineGift(p, Number(b.dataset.og));
      onRefreshHud?.();
      draw(res.msg);
    }));
  };
  draw();
}

function renderWorldBossModal({ world, bodyEl, titleEl, onRefreshHud }) {
  titleEl.textContent = 'Boss Thế Giới';
  const draw = async (note = '') => {
    const boss = await getWorldBossState();
    const pct = Math.max(0, Math.min(100, ((boss.hp || 0) / Math.max(1, boss.maxHp || 1)) * 100));
    const board = getSortedDamageBoard(boss);
    bodyEl.innerHTML = `
      <div class="ol-wrap">
        <div class="ol-card">
          <div class="ol-bar"><b>${escHtml(boss.name)}</b><small>${boss.open ? '🟢 ĐANG MỞ' : '⏳ Mở 12:00 & 20:00'}</small></div>
          <div class="ol-hp-track"><i style="width:${pct}%"></i></div>
          <small>${formatNumber(boss.hp || 0)} / ${formatNumber(boss.maxHp || 0)} HP (${pct.toFixed(1)}%)</small>
          <div style="font-size:10.5px;color:#ffe07c;margin-top:4px">Thưởng Hạng: Top 1 <b>15K Nguyên Bảo</b> · Top 2–3 <b>9K</b> · Top 4–10 <b>5K</b> · Tham gia <b>2.5K</b> (+ Đá &amp; Đan · Không rơi Linh Ngọc)</div>
          <div style="margin-top:8px">
            <button id="wb-atk" class="ui-btn-sm gold" style="width:100%" ${boss.open && boss.hp > 0 ? '' : 'disabled'}>⚔ Khiêu chiến / Tung đòn</button>
          </div>
          ${note ? `<div class="ol-note" style="margin-top:8px">${escHtml(note)}</div>` : ''}
        </div>
        <div class="ol-card">
          <b>Bảng Sát Thương Top 10</b>
          <div class="ol-list" style="margin-top:6px">
            ${board.map((e, i) => `<div class="ol-bar"><small>#${i + 1} ${escHtml(e.name)}</small><small style="color:#f4d382">${formatNumber(e.dmg)}</small></div>`).join('') || '<small>Chưa có ai gây sát thương.</small>'}
          </div>
        </div>
      </div>`;
    bodyEl.querySelector('#wb-atk')?.addEventListener('click', async () => {
      const res = await attackWorldBoss(world.profile);
      onRefreshHud?.();
      draw(res.msg);
    });
  };
  draw();
}
