import {weatherIconUrl} from './featureIcons.js';
import {RELEASE35} from './release35Data.js';
import {activateRelease,hasReleaseCombat} from './releaseRuntime.js';
import {getCombat} from './studioCombatModel.js';
import {getContent} from './studioContentModel.js';
import {encodeAppearance} from './appearanceSync.js';
import {openStudioPeerLab,updateStudioPeerStatus} from './studioPeerLab.js';
import {progressionFor,studySkills,studyOwner,studyVfxSlot} from './skillProgression.js';
import {mobileVisibleSize,resolveDisplayLayout} from './displayLayout.js';
import {bindSkillAimButtons} from './skillAimControls.js?v=20261228landscape1';
import { DAO_NAME_POOL, REALMS, WEAPONS, ZONES, DAILY_TASKS, skillUnlocked, skillRequirement } from './data.js';
import { createDefaultProfile, loadProfile, saveProfile, loadGuestProfile, saveGuestProfile, computeStats, getActiveQuest, getOfflineCultivationGain, applyLoadoutPreset, canUseAdminTest, isAdminTestMode, isAdminPanelAllowed, MAX_CHARACTER_SLOTS, listCharacterSlots, saveCharacterToSlot, selectCharacterSlot, deleteCharacterSlot } from './state.js?v=20261227guest1';
import { hasClaimableSideQuest } from './npcSideQuests.js';
import { getQuestHubAlertFlags } from './questHub.js';
import { drawCharacterSprite, drawHudPortrait } from './sprites.js';
import { preloadGameAssets, gameAssets } from './assets.js';
import { showZoneLoadingArtwork } from './loadingArtwork.js?v=20261230-zone-loading-art';
import { getMountIconUrl, getWeaponArtUrl, getUiIconUrl } from './itemArt.js';
import { getSkillIconUrl } from './skillIcons.js';
import { registerAccount, loginAccount, changeAccountPassword, logoutAccount, loadCloudProfile, saveCloudProfile, syncOnlinePresence, subscribeOnlinePlayersInZone, isCharacterNameTaken, claimActiveSession, getSessionClaimFailure, watchActiveSession, checkFirebaseAdminStatus, getAuthenticatedLocalProfile, invokeOnlineGame } from './firebaseService.js?v=20261229outfit1';
import { isRtdbConfigured, enterLocalOfflineMode, enterGuestOfflineMode, isLocalOfflineMode } from './firebaseConfig.js?v=20261228fb2';
import { withConnectionTimeout, CLOUD_PRESENCE_MS, CLOUD_AUTOSAVE_MS, CLOUD_HUD_POLL_MS } from './connectionGuard.js?v=20261227a';
import { joinRoom, leaveRoom, sendPosition, sendAppearance, sendSkillFx, updateRemotePositions, getRemotePlayers } from './rtdbPositions.js?v=20261229outfit1';
import { joinMobRoom, leaveMobRoom } from './rtdbMobs.js?v=20261228fb2';
import { skillAtSlot, skillControlBlocked, slotKey } from './skillLoadout.js';
import { formatNumber, formatCompactNumber } from './progressionFeedback.js?v=20261226p';
import { quickPlantAll, quickWaterAll, quickHarvestAll } from './garden.js';
import { tickOnlineGiftSeconds, hasWelfareDot, fetchMails, fetchWorldChatV2, sendWorldChatV2, pushPartyChatEvent, CHAT_CHANNELS, CHAT_EMOJIS } from './onlineFeatures.js?v=20261229secure1';
import { isScheduledBossTime, isBossTestOpen } from './worldBoss.js';
import { GameWorld } from './world.js?v=20261230-clear-matte';
import { syncPetCombatUi } from './cultivationDepthUI.js';
import {syncComboFeedback,createPowerGainPresenter,positionPowerGain} from './combatFeedbackUI.js';
import {renderGearPrompt,updateGearPromptStatus,positionGearPrompt} from './gearPromptUI.js';
import {syncHudRadar} from './minimapProjection.js';
import { renderModalContent, styleGamePanel } from './modals.js?v=20261230-starter-quest';
import { openPlayerContextMenu, renderPartyHud } from './social.js?v=20261229hudclean1';
import {ensureDailyProgress} from './dailyProgress.js';
import { sound } from './audio.js';
import { loadLocalOps, activeEvents, eventRates } from './gameOps.js';
import { fetchPublishedGameOps } from './firebaseService.js?v=20261229outfit1';
import { applyProject as applyStudioProject } from './studioWorldModel.js';
import { resolveLegacySkill } from './studioCombatModel.js';
import { balancedSkill } from './weaponBalance.js';
import { STARTER_CHARACTERS, resolveStarterCharacter } from './starterCharacters.js';
import { setVfxSheetOverrides } from './elementalVfxArt.js';
import { applyScreenPresentation } from './studioScreenRuntime.js';
import { loadStudioImage } from './studioWorldRender.js';
import {localRunRequested,parseLocalRun,createLocalRunSession,localRunAssets} from './studioLocalRun.js';
import {applyAdminPatch} from './adminTest.js';
import {prepareInterrealmProfile,isInterrealmProfile,readInterrealm,commitInterrealm,observeInterrealmSave,interrealmSaveMessage} from './interrealmLocalSave.js';
import {mountInterrealm} from './interrealmPanel.js';
import {validateRuntimeTerrain} from './studioTerrainValidation.js';

const $ = (sel) => document.querySelector(sel);

// DOM Elements
const titleScreen = $('#title-screen');
const gameScreen = $('#game-screen');
const previewCanvas = $('#preview-char-canvas');
const loginCard = $('#login-card');
const createCard = $('#create-card');
const charSelectCard = $('#char-select-card');
const savedProfileBox = $('#saved-profile-box');
let _activeAccountUid = null;
let _targetCreateSlot = 0;
let _createMode = 'guest';

const draftChar = {
  name: DAO_NAME_POOL[0],
  gender: 'female',
  characterId: 'nu',
  hat: 'bamboo',
  robe: 'jade',
  weapon: 'sword'
};

let world = null;
let activeModalType = null;
let alertTimer = null;
let displayMode = 'wide';
const isLocalStudioRun=localRunRequested();
if(!isLocalStudioRun){applyStudioProject(RELEASE35);activateRelease(RELEASE35);setVfxSheetOverrides(getCombat(RELEASE35).vfxOverrides); }
try { if(!isLocalStudioRun){const stored=localStorage.getItem('vbvd_view_mode'); if(['wide','near','landscape'].includes(stored)) displayMode=stored;} }catch{}
let avatarKey='';
let skillHudKey='',equipPromptKey='',nextPromptRender=0,skillHudNodes=null;
const powerGainPresenter=createPowerGainPresenter($('#power-gain-toast'));
function showPowerToast(ev){powerGainPresenter.show(ev);}
function syncEquipPrompt(force=false){
 if(!world)return;if(!force&&world.time<nextPromptRender)return;nextPromptRender=world.time+.10;
 const el=$('#equip-prompt'),p=world.profile,q=world.gearPrompts.current(p,world.time);
 if(!q){el.classList.add('hidden');equipPromptKey='';return;}
 const slotLv=p.slotEnhance?.[q.item.slot]||0;
 const auto=p.equipPromptAutoDismiss!==false,key=[q.uid,q.old?.uid,q.cpDiff,slotLv,auto,JSON.stringify(q.stats)].join('|');
 if(key!==equipPromptKey){equipPromptKey=key;
   renderGearPrompt(el,q,{level:slotLv,auto,profile:p},{
    wear:uid=>{if(world.gearPrompts.equip(p,uid)){saveProfile(p);pushLootLog('Đã mặc: '+q.item.name);syncHud();if(activeModalType==='bag'){renderModalContent({type:'bag',world,bodyEl:$('#modal-body'),titleEl:$('#modal-title'),closeModal,onRefreshHud:syncHud});}}else showAlert('Trang bị không còn hợp lệ hoặc đã được mặc.');syncEquipPrompt(true);},
    skip:uid=>{world.gearPrompts.dismiss(uid);syncEquipPrompt(true);},
    auto:checked=>{p.equipPromptAutoDismiss=checked;world.gearPrompts.restart(world.time);saveProfile(p);syncEquipPrompt(true);}
   });
 }
 updateGearPromptStatus(el,q,auto);positionGearPrompt(el);
}
function syncSkillButtons(refresh=false){
 if(!world)return;const p=world.profile,wid=p.weaponId;
 const editDot=$('#skill-edit-dot');
 if(editDot&&p.dualSkillConfig){
  const cfg=p.dualSkillConfig;
  const hasUnassigned=(wId,arr)=>{const w=WEAPONS[wId];if(!w)return false;return studySkills(p,wId).some(sk=>sk.type!=='passive'&&skillUnlocked(p,sk,wId)&&!arr.includes(sk.id));};
  const showDot=hasUnassigned(cfg.weapons.slot1,cfg.skills.group1)||hasUnassigned(cfg.weapons.slot2,cfg.skills.group2);
  editDot.classList.toggle('hidden',!showDot);
 }
 const slots=Array.from({length:10},(_,i)=>{const raw=skillAtSlot(p,i);if(!raw)return raw;const skill=hasReleaseCombat(p)&&world?.studioCombat?.skillOverrides?resolveLegacySkill(world.studioCombat,progressionFor(p)?studyOwner(p,raw,wid):wid,raw):raw;return balancedSkill(p,skill,Boolean(world?.arenaMatch));});
 const layout=wid+'|'+slots.map(s=>s?(s.id+':'+(s.replaceWith||'')+':'+(s.iconAsset||'')):'-').join('|')+'|'+gameAssets.ready+'|'+p.realmIdx+'|'+p.mastery[wid]?.level+'|'+slots.map(s=>s&&skillUnlocked(p,s)?1:0).join('');
 const updateArt=refresh||skillHudKey!==layout;skillHudKey=layout;
 const player=world.player,blocked=skillControlBlocked(player),hard=(player.stunTimer||0)>0||(player.silenceTimer||0)>0||(player.freezeTimer||0)>0||(player.defeatTimer||0)>0;
 if(!skillHudNodes)skillHudNodes=Array.from({length:10},(_,i)=>({button:document.querySelector(`[data-skill="${i}"]`),slotEl:$(`#sk-icon-${i}`),mask:$(`#sk-cd-${i}`)}));
 for(let i=0;i<10;i++){
  const sk=slots[i],{button,slotEl,mask}=skillHudNodes[i];
  const locked=!!sk&&!skillUnlocked(p,sk),mana=!!sk&&player.mp<sk.mp,rem=sk?world.getSkillCooldown(sk.id):0;
  if(updateArt){button.classList.toggle('skill-empty',!sk);button.classList.toggle('skill-locked',locked);for(let r=1;r<=4;r++)button.classList.toggle('legend-rank-'+r,sk?.legend===r);
   let lock=button.querySelector('.skill-lock');if(!lock){lock=document.createElement('img');lock.className='skill-lock';lock.src='assets/ui/lock-closed.png';lock.alt='';lock.width=11;lock.height=11;button.appendChild(lock);}
   let mark=button.querySelector('.legend-mark');if(!mark){mark=document.createElement('span');mark.className='legend-mark';button.appendChild(mark);}mark.hidden=!sk?.legend;mark.textContent=['','天','聖','神','極'][sk?.legend||0];
   slotEl.innerHTML=sk?`<img class="px-icon lg skill-art-img" alt="" src="${getSkillIconUrl(sk,progressionFor(p)?studyOwner(p,sk,wid):wid)}">`:'<span class="slot-empty-plus">+</span>';
   button.dataset.baseLabel=sk?`${sk.name} · ${sk.mp} Linh lực · Phím ${slotKey(i)}${locked?' · Cần '+skillRequirement(sk,p):''}`:`Ô ${slotKey(i)} trống · Mở Binh Khí để gán`;
  }
  button.classList.toggle('skill-no-mana',mana&&!locked);button.classList.toggle('skill-controlled',!!sk&&hard&&!locked);button.classList.toggle('skill-casting',!!sk&&blocked&&!hard&&!locked);
  button.classList.toggle('empowered',!!sk&&world.combo>=6&&studyVfxSlot(p,sk,progressionFor(p)?studyOwner(p,sk,wid):wid)>=3&&!locked);
  const unavailable=String(!!sk&&(locked||mana||blocked||rem>.05));if(button.getAttribute('aria-disabled')!==unavailable)button.setAttribute('aria-disabled',unavailable);
  const reason=!sk||locked?'':hard?' · Bị khống chế':mana?' · Thiếu linh lực':rem>.05?' · Đang hồi chiêu':blocked?' · Đang thi triển':'';const label=button.dataset.baseLabel+reason+(sk&&!locked?" · Giữ và kéo để ngắm":"");if(button.title!==label){button.title=label;button.setAttribute('aria-label',label);}
  const cdText=rem>.05?rem.toFixed(1):'';mask.classList.toggle('cooling',rem>.05);if(mask.textContent!==cdText)mask.textContent=cdText;
 }
}
function syncDisplayLayout(){
  const shell=$('#phone-shell');
  const layout=resolveDisplayLayout(displayMode,window.innerWidth,window.innerHeight);
  const changed=shell && (shell.dataset.display!==layout.effective || shell.dataset.mobileLandscape!==String(layout.mobileLandscape));
  if(shell){shell.dataset.display=layout.effective;shell.dataset.mobileLandscape=String(layout.mobileLandscape);shell.dataset.preferredDisplay=layout.preferred;}
  if(shell){
    const phone=matchMedia('(pointer: coarse)').matches&&Math.min(innerWidth,innerHeight)<=600;
    if(phone){
      const {width,height}=mobileVisibleSize(innerWidth,innerHeight,window.visualViewport);
      shell.style.setProperty('--phone-visible-width',width+'px');
      shell.style.setProperty('--phone-visible-height',height+'px');
    }else{
      shell.style.removeProperty('--phone-visible-width');
      shell.style.removeProperty('--phone-visible-height');
    }
  }
  // Move the actual shortcut nodes, never duplicate buttons or their handlers.
  const dock=document.querySelector('.bottom-nav-dock'),dockParent=layout.effective==='landscape'?$('#hud-bottom'):$('#field-nav-anchor');
  if(dock&&dockParent&&dock.parentElement!==dockParent)dockParent.append(dock);
  syncHudRadar($('#mini-canvas'));
  if(!$('#equip-prompt')?.classList.contains('hidden'))positionGearPrompt($('#equip-prompt'));
  if(!$('#power-gain-toast')?.classList.contains('hidden'))positionPowerGain($('#power-gain-toast'));
  if(changed)window.dispatchEvent(new Event('mklv-layoutchange'));
  if(world){if(world.displayMode!==layout.effective)world.setDisplayMode(layout.effective);else world.resize();}
}
function applyDisplayMode(mode=displayMode){
  displayMode=resolveDisplayLayout(mode,window.innerWidth,window.innerHeight).preferred;
  try{if(!isLocalStudioRun)localStorage.setItem('vbvd_view_mode',displayMode);}catch{}
  syncDisplayLayout();
}
function cycleDisplayMode(){const modes=['wide','landscape','near'];applyDisplayMode(modes[(modes.indexOf(displayMode)+1)%modes.length]);}

function applyPixelIcons() {
  const mwIcon = $('#nav-mount-wing-icon');
  if (mwIcon) mwIcon.src = 'assets/ui/hud-v392/fly.png';
  document.querySelectorAll('[data-ui-icon]').forEach((img) => {
    img.src = getUiIconUrl(img.dataset.uiIcon);
  });

  if (!gameAssets.ready) return;
  document.querySelectorAll('[data-px-icon]').forEach((img) => {
    const key = img.dataset.pxIcon;
    if (gameAssets.icons[key]) img.src = gameAssets.icons[key];
  });
}

// ===== TITLE & ONBOARDING =====
function renderTitleAnim(ts) {
  if (!titleScreen.classList.contains('active')) return;
  if (!createCard.classList.contains('hidden')) {
    const pctx = previewCanvas.getContext('2d');
    pctx.imageSmoothingEnabled = false;
    pctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    drawCharacterSprite(pctx, 48, 66, {
      ...draftChar,
      facing: 1,
      dirMode: 'down',
      walkPhase: ts * 0.005,
      scale: 2.2
    });
  }
  requestAnimationFrame(renderTitleAnim);
}

const isAdminUnlocked = () => {
  return isAdminPanelAllowed();
};

function initOnboarding() {
  const existing = loadProfile();
  if (existing && savedProfileBox) {
    const st = computeStats(existing);
    savedProfileBox.classList.remove('hidden');
    loginCard.classList.add('has-save');
    if ($('#saved-name-text')) $('#saved-name-text').textContent = `${existing.name} · ${st.realm.name}`;
    if ($('#saved-meta-text')) $('#saved-meta-text').innerHTML = `<img class="px-icon xs" src="${getUiIconUrl('sword')}" alt="" /> Lực Chiến ${st.cp} · <img class="px-icon xs" src="${getUiIconUrl('jade')}" alt="" /> ${existing.jade} Linh Ngọc`;
    if ($('#btn-continue-game')) $('#btn-continue-game').onclick = () => startGame(existing);
  }

  $('#btn-title-audio').onclick = () => {
    sound.setEnabled(!sound.enabled);
    $('#btn-title-audio').innerHTML = `<img class="px-icon xs" src="${getUiIconUrl(sound.enabled ? 'audioOn' : 'audioOff')}" alt="" /> ${sound.enabled ? 'Nhạc Nền' : 'Đã Tắt'}`;
  };

  if ($('#btn-open-create')) {
    $('#btn-open-create').onclick = () => {
      loginCard.classList.add('hidden');
      createCard.classList.remove('hidden');
      titleScreen.classList.add('creating-mode');
      $('.title-logo-wrap').classList.add('compact-logo');
      createCard.scrollTop = 0;
    };
  }

  $('#btn-back-login').onclick = () => {
    _createMode='guest';
    _activeAccountUid=null;
    createCard.classList.add('hidden');
    loginCard.classList.remove('hidden');
    titleScreen.classList.remove('creating-mode');
    $('.title-logo-wrap').classList.remove('compact-logo');
  };

  // Firebase Auth card (Đăng Nhập / Đăng Ký Tài Khoản)
  const authCard = $('#auth-card');
  const authTabLogin = $('#auth-tab-login');
  const authTabReg = $('#auth-tab-register');
  const authTabChangePw = $('#auth-tab-changepw');
  const authConfirmWrap = $('#auth-confirm-wrap');
  const authNewPassWrap = $('#auth-newpass-wrap');
  const authPassLabel = $('#auth-pass-label');
  const authSubmit = $('#btn-auth-submit');
  const authMsg = $('#auth-status-msg');
  const authRememberChk = $('#auth-remember-chk');
  const loginEmailEl = $('#login-email');
  const loginPassEl = $('#login-password');
  const loginMsg = $('#login-status-msg');
  const loginLocal = $('#btn-login-local');
  const loginRememberChk = $('#login-remember-chk');
  const loginBtnDirect = $('#btn-open-login');
  const SAVED_ACC_KEY = 'mklv_saved_account_v1';

  // Hiệu ứng cánh hoa đào rơi trên màn hình đăng nhập
  const petalLayer = $('#peach-petal-layer');
  if (petalLayer && !petalLayer.childElementCount) {
    for (let i = 0; i < 22; i++) {
      const p = document.createElement('span');
      p.className = 'peach-petal';
      const size = 7 + Math.random() * 9;
      p.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      p.style.width = `${size.toFixed(1)}px`;
      p.style.height = `${(size * 0.72).toFixed(1)}px`;
      p.style.animationDuration = `${(6.5 + Math.random() * 6.5).toFixed(2)}s, ${(2.8 + Math.random() * 2.2).toFixed(2)}s`;
      p.style.animationDelay = `${(-Math.random() * 12).toFixed(2)}s, ${(-Math.random() * 4).toFixed(2)}s`;
      p.style.opacity = `${(0.55 + Math.random() * 0.4).toFixed(2)}`;
      petalLayer.appendChild(p);
    }
  }

  // Nạp lại tài khoản đã ghi nhớ
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_ACC_KEY) || 'null');
    if (saved?.email) {
      const emEl = $('#auth-email');
      if (emEl && !emEl.value) emEl.value = saved.email;
      if (loginEmailEl && !loginEmailEl.value) loginEmailEl.value = saved.email;
      if (authRememberChk) authRememberChk.checked = true;
      if (loginRememberChk) loginRememberChk.checked = true;
    }
  } catch {}
  const persistRememberedAccount = (email, rememberOn = authRememberChk?.checked) => {
    try {
      if (rememberOn && email) {
        localStorage.setItem(SAVED_ACC_KEY, JSON.stringify({ email }));
      } else {
        localStorage.removeItem(SAVED_ACC_KEY);
      }
    } catch {}
  };
  loginRememberChk?.addEventListener('change', () => {
    if (authRememberChk) authRememberChk.checked = loginRememberChk.checked;
  });
  authRememberChk?.addEventListener('change', () => {
    if (loginRememberChk) loginRememberChk.checked = authRememberChk.checked;
  });
  let authMode = 'login';
  const setAuthMode = (mode) => {
    authMode = mode;
    authTabLogin?.classList.toggle('active', mode === 'login');
    authTabReg?.classList.toggle('active', mode === 'register');
    authTabChangePw?.classList.toggle('active', mode === 'changepw');
    authConfirmWrap?.classList.toggle('hidden', mode !== 'register');
    authNewPassWrap?.classList.toggle('hidden', mode !== 'changepw');
    if (authPassLabel) authPassLabel.textContent = mode === 'changepw' ? 'Mật Khẩu Hiện Tại' : 'Mật Khẩu';
    if (authSubmit) {
      authSubmit.textContent = mode === 'register'
        ? 'Đăng Ký Tài Khoản'
        : (mode === 'changepw' ? 'Đổi Mật Khẩu' : 'Đăng Nhập');
    }
    if (authMsg) { authMsg.textContent = ''; authMsg.classList.add('hidden'); }
  };
  const showStatusOn = (el, txt, isErr = false) => {
    if (!el) return;
    el.textContent = txt;
    el.classList.toggle('is-err', isErr);
    el.classList.remove('hidden');
  };
  const showAuthMsg = (txt, isErr = false) => showStatusOn(authMsg, txt, isErr);
  const showLoginMsg = (txt, isErr = false) => showStatusOn(loginMsg, txt, isErr);
  const localResume=$('#btn-local-resume'),authLocal=$('#btn-auth-local');
  const renderCharSelect = (uid = _activeAccountUid) => {
    const grid = $('#char-slot-grid');
    const sub = $('#char-select-sub');
    const newBtn = $('#btn-char-select-new');
    if (!grid) return;
    const roster = listCharacterSlots(uid);
    const usedCount = roster.slots.filter(Boolean).length;
    const firstEmpty = roster.slots.findIndex((s) => !s);
    if (sub) sub.textContent = `${usedCount}/${MAX_CHARACTER_SLOTS} ô nhân vật đang dùng · Lưu riêng từng nhân vật`;
    if (newBtn) {
      newBtn.disabled = firstEmpty === -1;
      newBtn.textContent = firstEmpty === -1 ? 'Đã đầy 4/4 ô' : `＋ Tạo ở Ô ${firstEmpty + 1}`;
      newBtn.onclick = () => openCreateForSlot(firstEmpty >= 0 ? firstEmpty : 0);
    }
    grid.innerHTML = roster.slots.map((prof, idx) => {
      if (!prof) {
        return `<button type="button" class="char-slot-card is-empty" data-create-slot="${idx}">` +
          `<span class="char-slot-num">Ô ${idx + 1}</span>` +
          `<span class="char-slot-plus">＋</span>` +
          `<b>Tạo nhân vật mới</b>` +
          `<small>Ô trống</small>` +
          `</button>`;
      }
      const st = computeStats(prof);
      const ch = resolveStarterCharacter(prof.characterId, prof.gender);
      const isActive = idx === roster.activeSlot;
      const w1 = WEAPONS[prof.weaponId]?.name || prof.weaponId;
      const w2 = WEAPONS[prof.dualWeapons?.[1]]?.name || '';
      return `<div class="char-slot-card is-filled${isActive ? ' is-active' : ''}" style="--ch-accent:${ch.accent}">` +
        `<div class="char-slot-head"><span class="char-slot-num">Ô ${idx + 1}${isActive ? ' · Đang chọn' : ''}</span>` +
        `<button type="button" class="char-slot-del" data-del-slot="${idx}" title="Xóa nhân vật ở ô ${idx + 1}" aria-label="Xóa">×</button></div>` +
        `<div class="char-slot-body">` +
        `<img src="${ch.portrait}" alt="${ch.name}" />` +
        `<div class="char-slot-info"><b>${String(prof.name || 'Đạo Hữu').replace(/</g, '&lt;')}</b>` +
        `<small>${st.realm.name} · CP ${formatCompactNumber(st.cp)}</small>` +
        `<small class="char-slot-wep">${w1}${w2 ? ` / ${w2}` : ''}</small></div>` +
        `</div>` +
        `<button type="button" class="char-slot-play" data-play-slot="${idx}">Vào game</button>` +
        `</div>`;
    }).join('');
    grid.querySelectorAll('[data-create-slot]').forEach((btn) => {
      btn.onclick = () => openCreateForSlot(Number(btn.dataset.createSlot));
    });
    grid.querySelectorAll('[data-play-slot]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.playSlot);
        const chosen = selectCharacterSlot(idx, uid);
        if (!chosen) return;
        charSelectCard?.classList.add('hidden');
        titleScreen.classList.remove('creating-mode');
        startGame(chosen);
      };
    });
    grid.querySelectorAll('[data-del-slot]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.delSlot);
        const target = roster.slots[idx];
        if (!target) return;
        if (!confirm(`Xóa nhân vật "${target.name}" ở Ô ${idx + 1}? Hành động này không thể hoàn tác.`)) return;
        deleteCharacterSlot(idx, uid);
        renderCharSelect(uid);
      };
    });
  };
  const openCharSelect = (uid = _activeAccountUid) => {
    _activeAccountUid = uid || null;
    if (world) {
      saveProfile(world.profile);
      world.toggleAutoHunt?.(false);
    }
    gameScreen.classList.add('hidden');
    titleScreen.classList.remove('hidden');
    titleScreen.classList.add('active', 'creating-mode');
    loginCard.classList.add('hidden');
    authCard?.classList.add('hidden');
    createCard.classList.add('hidden');
    if (MAX_CHARACTER_SLOTS <= 1) { const s = listCharacterSlots(_activeAccountUid).slots.find(Boolean); if (s) { loginCard.classList.add('hidden'); authCard?.classList.add('hidden'); charSelectCard?.classList.add('hidden'); createCard.classList.add('hidden'); titleScreen.classList.remove('creating-mode'); startGame(selectCharacterSlot(0, _activeAccountUid) || s); return; } openCreateForSlot(0); return; }
    charSelectCard?.classList.remove('hidden');
    $('.title-logo-wrap')?.classList.add('compact-logo');
    renderCharSelect(uid);
  };
  const openCreateForSlot = (slotIdx) => {
    _targetCreateSlot = Math.max(0, Math.min(MAX_CHARACTER_SLOTS - 1, Number(slotIdx) || 0));
    charSelectCard?.classList.add('hidden');
    loginCard.classList.add('hidden');
    authCard?.classList.add('hidden');
    createCard.classList.remove('hidden');
    titleScreen.classList.add('creating-mode');
    $('.title-logo-wrap')?.classList.add('compact-logo');
    createCard.scrollTop = 0;
  };
  window.__mkOpenCharSelect = () => {
    if(world?.profile?._guestLocal){saveProfile(world.profile);location.reload();return;}
    openCharSelect(_activeAccountUid);
  };
  $('#btn-char-select-back')?.addEventListener('click', () => {
    charSelectCard?.classList.add('hidden');
    loginCard.classList.remove('hidden');
    titleScreen.classList.remove('creating-mode');
    $('.title-logo-wrap')?.classList.remove('compact-logo');
  });

  const resumeOffline=async()=>{
    const p=await getAuthenticatedLocalProfile();
    if(!p){showAuthMsg('Không tìm thấy bản lưu đúng tài khoản trên máy. Hãy kết nối lại máy chủ.',true);return;}
    if(!enterLocalOfflineMode())return;
    try{sessionStorage.removeItem('mklv_is_admin');}catch{}
    _activeAccountUid = p.cloudOwnerUid || null;
    openCharSelect(_activeAccountUid);
  };
  const offerOffline=async(msg, statusEl=authMsg, localBtn=authLocal)=>{
    const p=await getAuthenticatedLocalProfile();
    localBtn?.classList.toggle('hidden',!p);
    showStatusOn(statusEl,p?`${msg} Có bản lưu đúng tài khoản trên máy; bạn có thể chơi ngoại tuyến.`:msg,true);
  };
  if(localResume&&!isAdminTestMode()){
    localResume.onclick=resumeOffline;
    getAuthenticatedLocalProfile().then(p=>{
      if(!p)return;
      const r=listCharacterSlots(p.cloudOwnerUid||null);
      const count=r.slots.filter(Boolean).length;
      localResume.textContent=`Chọn nhân vật (${count}/${MAX_CHARACTER_SLOTS})`;
      localResume.classList.remove('hidden');
    }).catch(()=>{});
  }
  if(authLocal)authLocal.onclick=resumeOffline;
  if(loginLocal)loginLocal.onclick=resumeOffline;
  const localTest=$('#btn-local-test');
  if(localTest&&isAdminTestMode()){
    const testRoster = listCharacterSlots(null);
    const usedLocal = testRoster.slots.filter(Boolean).length;
    localTest.textContent = usedLocal ? `Chọn nhân vật local (${usedLocal}/${MAX_CHARACTER_SLOTS})` : 'Vào game kiểm thử local';
    localTest.classList.remove('hidden');
    $('#btn-studio-draft')?.classList.remove('hidden');
    localTest.onclick=()=>{
      if(!enterLocalOfflineMode())return;
      _createMode='admin';
      _activeAccountUid=null;
      const r = listCharacterSlots(null);
      if (r.slots.some(Boolean)) {
        openCharSelect(null);
      } else {
        openCreateForSlot(0);
      }
    };
  }
  const openAuthWithMode = (mode) => {
    _createMode='account';
    _activeAccountUid=null;
    const typedEmail = (loginEmailEl?.value || '').trim();
    if (typedEmail && $('#auth-email')) $('#auth-email').value = typedEmail;
    loginCard.classList.add('hidden');
    authCard?.classList.remove('hidden');
    titleScreen.classList.add('creating-mode');
    setAuthMode(mode);
    authLocal?.classList.add('hidden');
    loginLocal?.classList.add('hidden');
  };
  const performFirebaseLogin = async (email, pass, rememberOn, statusEl, localBtn, submitBtn) => {
    if (!email || !pass) return showStatusOn(statusEl, 'Vui lòng nhập đầy đủ Email/Tài khoản và Mật khẩu.', true);
    if (pass.length < 6) return showStatusOn(statusEl, 'Mật khẩu cần tối thiểu 6 ký tự.', true);
    if (submitBtn) submitBtn.disabled = true;
    localBtn?.classList.add('hidden');
    showStatusOn(statusEl, 'Đang kết nối máy chủ Tiên Giới...');
    try {
      const res = await loginAccount(email, pass);
      if (!res.ok) return showStatusOn(statusEl, res.msg, true);
      persistRememberedAccount(email, rememberOn);
      try { sessionStorage.removeItem('mklv_is_admin'); } catch {}
      showStatusOn(statusEl, 'Đã xác thực tài khoản. Đang kiểm tra quyền và tải nhân vật...');
      const admStatus = await checkFirebaseAdminStatus(res.user?.uid);
      if (admStatus.ok) {
        try { sessionStorage.setItem('mklv_is_admin', '1'); } catch {}
        const testProfile = loadProfile() || createDefaultProfile({ name: 'Admin Test', weapon: 'sword' });
        saveProfile(testProfile);
        showStatusOn(statusEl, 'Xác thực Admin Firebase thành công! Đang mở bảng kiểm thử...');
        setTimeout(() => {
          authCard?.classList.add('hidden');
          loginCard.classList.add('hidden');
          titleScreen.classList.remove('creating-mode');
          startGame(testProfile);
        }, 350);
        return;
      }
      if (email.trim().toLowerCase() === 'admin' || email.trim().toLowerCase() === 'admin@mklv.game') {
        const hint = admStatus.reason === 'unavailable'?'Máy chủ không phản hồi kiểm tra quyền Admin. Hãy thử lại.':admStatus.reason === 'permission-denied'
          ? `Firestore Rules đang chặn đọc admins/${res.user?.uid}. Hãy Publish tab Rules theo firestore.rules!`
          : `Tài khoản admin đã đăng nhập nhưng chưa có document admins/${res.user?.uid} (enabled: true) trong Firestore.`;
        return showStatusOn(statusEl, hint, true);
      }
      showStatusOn(statusEl, 'Đang tải nhân vật từ Cloud...');
      const cloud = await loadCloudProfile();
      if (cloud.ok && cloud.profile) {
        showStatusOn(statusEl, 'Đang xác nhận phiên đăng nhập...');
        const sid=await claimActiveSession();
        if(!sid)return await offerOffline(getSessionClaimFailure(), statusEl, localBtn);
        _activeAccountUid = res.user?.uid || cloud.profile.cloudOwnerUid || null;
        showStatusOn(statusEl, cloud.msg || 'Đã đăng nhập & tải danh sách nhân vật!');
        setTimeout(() => {
          openCharSelect(_activeAccountUid);
        }, 420);
      } else {
        if (!cloud.missing) return await offerOffline(cloud.msg || 'Không thể tải bản lưu.', statusEl, localBtn);
        _activeAccountUid=res.user?.uid||null;
        showStatusOn(statusEl, 'Tài khoản chưa có nhân vật — mời tạo mới!');
        setTimeout(() => {
          authCard?.classList.add('hidden');
          loginCard.classList.add('hidden');
          createCard.classList.remove('hidden');
          titleScreen.classList.add('creating-mode');
          $('.title-logo-wrap').classList.add('compact-logo');
          createCard.scrollTop = 0;
        }, 500);
      }
    } catch (err) {
      await offerOffline(err?.message || 'Không thể kết nối máy chủ.', statusEl, localBtn);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  };
  loginBtnDirect?.addEventListener('click', () => {
    const email = (loginEmailEl?.value || '').trim();
    const pass = loginPassEl?.value || '';
    performFirebaseLogin(email, pass, loginRememberChk?.checked, loginMsg, loginLocal, loginBtnDirect);
  });
  [loginEmailEl, loginPassEl].forEach((inp) => {
    inp?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        loginBtnDirect?.click();
      }
    });
  });
  $('#btn-login-changepw')?.addEventListener('click', () => openAuthWithMode('changepw'));
  $('#btn-open-register')?.addEventListener('click', () => openAuthWithMode('register'));
  $('#btn-open-auth')?.addEventListener('click', () => openAuthWithMode('register'));
  $('#btn-auth-back')?.addEventListener('click', () => {
    authCard?.classList.add('hidden');
    loginCard.classList.remove('hidden');
    titleScreen.classList.remove('creating-mode');
    if (loginMsg) { loginMsg.textContent = ''; loginMsg.classList.add('hidden'); }
  });
  authTabLogin?.addEventListener('click', () => setAuthMode('login'));
  authTabReg?.addEventListener('click', () => setAuthMode('register'));
  authTabChangePw?.addEventListener('click', () => setAuthMode('changepw'));
  authSubmit?.addEventListener('click', async () => {
    const email = ($('#auth-email')?.value || '').trim();
    const pass = $('#auth-password')?.value || '';
    const pass2 = $('#auth-password2')?.value || '';
    const newPass = $('#auth-new-password')?.value || '';
    const newPass2 = $('#auth-new-password2')?.value || '';
    if (authMode === 'login') {
      await performFirebaseLogin(email, pass, authRememberChk?.checked, authMsg, authLocal, authSubmit);
      return;
    }
    if (!email || !pass) return showAuthMsg('Vui lòng nhập đầy đủ Email/Tài khoản và Mật khẩu.', true);
    if (pass.length < 6) return showAuthMsg('Mật khẩu cần tối thiểu 6 ký tự.', true);
    if (authMode === 'register' && pass !== pass2) return showAuthMsg('Mật khẩu nhập lại không khớp.', true);
    if (authMode === 'changepw') {
      if (newPass.length < 6) return showAuthMsg('Mật khẩu mới cần tối thiểu 6 ký tự.', true);
      if (newPass !== newPass2) return showAuthMsg('Mật khẩu mới nhập lại không khớp.', true);
      if (newPass === pass) return showAuthMsg('Mật khẩu mới phải khác mật khẩu hiện tại.', true);
    }

    authSubmit.disabled = true;
    authLocal?.classList.add('hidden');
    showAuthMsg('Đang kết nối máy chủ Tiên Giới...');
    try {
      if (authMode === 'changepw') {
        const res = await changeAccountPassword(email, pass, newPass);
        if (!res.ok) return showAuthMsg(res.msg, true);
        persistRememberedAccount(email);
        if (loginEmailEl) loginEmailEl.value = email;
        if ($('#auth-password')) $('#auth-password').value = '';
        if ($('#auth-new-password')) $('#auth-new-password').value = '';
        if ($('#auth-new-password2')) $('#auth-new-password2').value = '';
        setAuthMode('login');
        showAuthMsg(res.msg, false);
        return;
      }
      if (authMode === 'register') {
        const res = await withConnectionTimeout(registerAccount(email, pass, null),15000,'Đăng ký Firebase');
        if (!res.ok) return showAuthMsg(res.msg, true);
        _activeAccountUid=res.user?.uid||null;
        persistRememberedAccount(email);
        if (loginEmailEl) loginEmailEl.value = email;
        showAuthMsg('Đăng ký thành công! Mời tạo nhân vật mới...');
        setTimeout(() => {
          authCard?.classList.add('hidden');
          createCard.classList.remove('hidden');
          titleScreen.classList.add('creating-mode');
          $('.title-logo-wrap').classList.add('compact-logo');
          const nameInput = $('#input-dao-name');
          if (nameInput && !nameInput.value.trim()) nameInput.value = 'Lăng Nhược Khê';
          createCard.scrollTop = 0;
        }, 550);
      }
    } catch (err) {
      await offerOffline(err?.message || 'Không thể kết nối máy chủ.');
    } finally {
      authSubmit.disabled = false;
    }
  });

  const enterGuestGame=(profile,showStarterGuide=false)=>{
    if(!profile||profile.cloudOwnerUid)throw Error('Hồ sơ khách không hợp lệ.');
    _activeAccountUid=null;
    try{sessionStorage.removeItem('mklv_is_admin');}catch{}
    enterGuestOfflineMode();
    saveGuestProfile(profile);
    titleScreen.classList.remove('creating-mode');
    startGame(profile,null,showStarterGuide);
  };
  if ($('#btn-quick-guest')) {
    $('#btn-quick-guest').onclick = () => {
      _createMode='guest';
      _activeAccountUid=null;
      const existing=loadGuestProfile();
      if(existing){enterGuestGame(existing);return;}
      openCreateForSlot(0);
    };
  }

  $('#btn-reroll-name').onclick = () => {
    const next = DAO_NAME_POOL[Math.floor(Math.random() * DAO_NAME_POOL.length)];
    draftChar.name = next;
    $('#input-dao-name').value = next;
  };

  $('#input-dao-name').oninput = (e) => {
    draftChar.name = e.target.value.trim() || 'Vô Danh Đạo Hữu';
  };

  const bindGroup = (selector, attr, key) => {
    const btns = document.querySelectorAll(`${selector} button`);
    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        draftChar[key] = b.dataset[attr];
        if (key === 'gender') {
          const chibiImg = $('#chibi-preview-img');
          if (chibiImg) chibiImg.src = b.dataset[attr] === 'male' ? 'assets/ui/chibi-male.png' : 'assets/ui/chibi-female.png';
          const nameInput = $('#input-dao-name');
          if (nameInput && (nameInput.value === 'Lăng Nhược Khê' || nameInput.value === 'Mặc Vân Tiêu')) {
            const defName = b.dataset[attr] === 'male' ? 'Mặc Vân Tiêu' : 'Lăng Nhược Khê';
            nameInput.value = defName;
            draftChar.name = defName;
          }
        }
      };
    });
  };
  const renderCharPicker = () => {
    const charGrid = $('#starter-char-grid');
    if (!charGrid) return;
    charGrid.innerHTML = STARTER_CHARACTERS.map((ch) =>
      `<button type="button" class="starter-char-card${draftChar.characterId === ch.id ? ' active' : ''}" data-char="${ch.id}" style="--ch-accent:${ch.accent}" title="${ch.name} · ${ch.tag}">` +
      `<img src="${ch.portrait}" alt="${ch.name}" />` +
      `<b>${ch.name.replace(/^(\S+\s+\S+).*/, '$1')}</b>` +
      `<small>${ch.tag}</small>` +
      `</button>`
    ).join('');
    charGrid.querySelectorAll('[data-char]').forEach((btn) => {
      btn.onclick = () => {
        const ch = resolveStarterCharacter(btn.dataset.char);
        draftChar.characterId = ch.id;
        draftChar.gender = ch.gender;
        const chibiImg = $('#chibi-preview-img');
        if (chibiImg) chibiImg.src = ch.portrait; const cap = $('#starter-char-caption'); if (cap) cap.textContent = `${ch.name} · ${ch.tag}`;
        const nameInput = $('#input-dao-name');
        const defaultNames = new Set(STARTER_CHARACTERS.map((x) => x.defaultDaoName));
        if (nameInput && (defaultNames.has(nameInput.value.trim()) || !nameInput.value.trim())) {
          nameInput.value = ch.defaultDaoName;
          draftChar.name = ch.defaultDaoName;
        }
        document.querySelectorAll('#gender-group button').forEach((g) => {
          g.classList.toggle('active', g.dataset.gender === ch.gender);
        });
        renderCharPicker();
      };
    });
  };
  bindGroup('#gender-group', 'gender', 'gender');
  bindGroup('#hat-group', 'hat', 'hat');
  bindGroup('#robe-group', 'robe', 'robe');
  document.querySelectorAll('#gender-group button').forEach((b) => {
    b.addEventListener('click', () => {
      const ch = resolveStarterCharacter(null, b.dataset.gender);
      draftChar.characterId = ch.id;
      renderCharPicker();
    });
  });
  renderCharPicker();

  // Dual-weapon picker (must select exactly 2 distinct weapons out of 13)
  let selectedDual = [draftChar.weapon || 'sword', draftChar.weapon2 || 'blade'];
  if (selectedDual[0] === selectedDual[1]) selectedDual[1] = selectedDual[0] === 'blade' ? 'sword' : 'blade';
  const wGroup = $('#starter-weapon-group');
  const wCount = $('#dual-weapon-count');
  const confirmBtn = $('#btn-confirm-create');
  const renderDualPicker = () => {
    if (!wGroup) return;
    wGroup.innerHTML = Object.values(WEAPONS).map((w) => {
      const idx = selectedDual.indexOf(w.id);
      const short = w.name.split(' ').slice(-2).join(' ');
      return `<button type="button" class="mklv-wep-chip ${idx >= 0 ? 'active' : ''}" data-weapon="${w.id}" title="${w.name} · ${w.school}">
        <img src="assets/weapons/${w.id}/lv5.png" onerror="this.src='${getWeaponArtUrl(w.id)}'" alt="${w.name}" />
        <span>${short}</span>
        ${idx >= 0 ? `<em class="mklv-pick-num">${idx + 1}</em>` : ''}
      </button>`;
    }).join('');
    if (wCount) wCount.textContent = `(Đã chọn ${selectedDual.length}/2 binh khí)`;
    if (confirmBtn) confirmBtn.disabled = selectedDual.length !== 2;
    wGroup.querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        const wid = b.dataset.weapon;
        const pos = selectedDual.indexOf(wid);
        if (pos >= 0) selectedDual.splice(pos, 1);
        else if (selectedDual.length < 2) selectedDual.push(wid);
        else selectedDual[1] = wid;
        draftChar.weapon = selectedDual[0] || 'sword';
        draftChar.weapon2 = selectedDual[1] || 'blade';
        renderDualPicker();
      };
    });
  };
  renderDualPicker();

  $('#btn-confirm-create').onclick = async () => {
    if (selectedDual.length !== 2) return;
    const chosenName = ($('#input-dao-name').value || '').trim() || draftChar.name;
    const confirmBtn = $('#btn-confirm-create');
    confirmBtn.disabled = true;
    try {
      const p = createDefaultProfile({
        ...draftChar,
        lingGen: $('#starter-ling-gen')?.value,
        weapon: selectedDual[0],
        weapon2: selectedDual[1],
        name: chosenName
      });
      if(_createMode==='guest'){
        if(loadGuestProfile()){alert('Đã có nhân vật khách trên máy. Hãy quay lại rồi chọn Chơi ngay để tiếp tục.');return;}
        enterGuestGame(p,true);
        return;
      }
      if(_createMode==='admin'){
        if(!isAdminTestMode()||!isLocalOfflineMode())throw Error('Phiên kiểm thử không hợp lệ.');
        if(listCharacterSlots(null).slots[_targetCreateSlot])throw Error('Ô kiểm thử đã có nhân vật. Vui lòng quay lại.');
        saveCharacterToSlot(p,_targetCreateSlot,null);
        titleScreen.classList.remove('creating-mode');
        startGame(p,null,true);
        return;
      }
      if(!_activeAccountUid)throw Error('Chưa xác thực tài khoản. Vui lòng đăng nhập lại.');
      if(await isCharacterNameTaken(chosenName)){
        alert('Đạo hiệu "'+chosenName+'" đã có người sử dụng! Vui lòng chọn tên khác.');
        return;
      }
      p.cloudOwnerUid=_activeAccountUid;
      const rNow=listCharacterSlots(_activeAccountUid);
      const targetSlot=rNow.slots[_targetCreateSlot]?rNow.slots.findIndex(s=>!s):_targetCreateSlot;
      if(targetSlot<0)throw Error('Tài khoản đã có nhân vật. Vui lòng đăng nhập lại để tiếp tục.');
      if(!await claimActiveSession())throw Error(getSessionClaimFailure()||'Không thể xác nhận phiên chơi online.');
      const firstSave=await saveCloudProfile(p);
      if(!firstSave.ok)throw Error(firstSave.msg||'Không thể lưu nhân vật vào máy chủ.');
      saveCharacterToSlot(p,targetSlot,_activeAccountUid);
      titleScreen.classList.remove('creating-mode');
      startGame(p,null,true);
    } catch(err) {
      alert(err?.message||'Không thể vào game. Vui lòng thử lại.');
    } finally {
      confirmBtn.disabled = false;
    }
  };

  requestAnimationFrame(renderTitleAnim);
}

// ===== GAME START & HUD =====
function showAlert(msg) {
  const el = $('#center-alert-banner');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(alertTimer);
  alertTimer = setTimeout(() => el.classList.add('hidden'), 3600);
}

function pushLootLog(msg) {
  const feed = $('#loot-feed');
  const row = document.createElement('div');
  row.className = 'loot-item';
  row.textContent = msg;
  feed.appendChild(row);
  while (feed.children.length > 4) {
    feed.removeChild(feed.firstChild);
  }
  setTimeout(() => {
    if (row.parentNode) row.remove();
  }, 4500);
}

function syncHud() {
  if (!world) return;
  const p = world.profile;
  const st = computeStats(p);

  $('#hud-realm-name').textContent = st.realm.name;
  $('#hud-realm-name').title=st.realm.name;
  $('#hud-player-name').textContent=p.name;
  $('#hud-player-name').title=p.name;
  if(gameAssets.ready&&!syncHud._pxIconsDone){syncHud._pxIconsDone=true;applyPixelIcons();}
  const key=[p.characterId||'',p.gender,p.hat,p.robe,p.weaponId,gameAssets.ready].join('|');
  if(avatarKey!==key){
    avatarKey=key;
    const c=$('#hud-avatar-canvas'),g=c.getContext('2d');
    drawHudPortrait(g,{characterId:p.characterId,gender:p.gender,hat:p.hat,robe:p.robe,weapon:p.weaponId});
  }
  const cpEl = $('#hud-cp-val');
  if (cpEl) {
    const targetCp = st.cp;
    if (cpEl._animTarget !== targetCp) {
      const startCp = Number(cpEl._animVal);
      if (!Number.isFinite(startCp) || startCp === 0) {
        cpEl._animVal = targetCp;
        cpEl._animTarget = targetCp;
        cpEl.textContent = formatNumber(targetCp);
      } else {
        if (cpEl._rafId) cancelAnimationFrame(cpEl._rafId);
        cpEl._animTarget = targetCp;
        const t0 = performance.now();
        const dur = 500;
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const cur = Math.round(startCp + (targetCp - startCp) * eased);
          cpEl._animVal = cur;
          cpEl.textContent = formatNumber(cur);
          if (p < 1) cpEl._rafId = requestAnimationFrame(tick);
          else { cpEl._animVal = targetCp; cpEl._rafId = 0; }
        };
        cpEl._rafId = requestAnimationFrame(tick);
      }
    }
  }

  const hpPct = Math.max(0, Math.min(100, (world.player.hp / st.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, (world.player.mp / st.maxMp) * 100));
  const xpPct = Math.max(0, Math.min(100, (p.xp / st.realm.xpCap) * 100));

  $('#hud-hp-fill').style.width = `${hpPct}%`;
  $('#hud-hp-text').textContent = `${formatNumber(Math.floor(world.player.hp))} / ${formatNumber(st.maxHp)}`;
  $('#hud-mp-fill').style.width = `${mpPct}%`;
  $('#hud-mp-text').textContent = `${formatNumber(Math.floor(world.player.mp))} / ${formatNumber(st.maxMp)}`;
  $('#hud-xp-fill').style.width = `${xpPct}%`;
  const xpLabel=$('#hud-xp-text');
  xpLabel.textContent = `${formatNumber(Math.floor(p.xp))} / ${formatNumber(st.realm.xpCap)}`;
  xpLabel.title=`Tu Vi ${Math.floor(p.xp).toLocaleString('vi-VN')} / ${Number(st.realm.xpCap).toLocaleString('vi-VN')}`;

  $('#hud-jade-val').textContent = formatCompactNumber(p.jade);
  $('#hud-jade-pill').title = `Linh Ngọc: ${Number(p.jade || 0).toLocaleString('vi-VN')} · Nguyên Bảo: ${Number(p.nguyenBao || 0).toLocaleString('vi-VN')}`;
  const nbVal = $('#hud-nguyenbao-val');
  const nbPill = $('#hud-nguyenbao-pill');
  if (nbVal) nbVal.textContent = formatCompactNumber(p.nguyenBao || 0);
  if (nbPill) nbPill.title = `Nguyên Bảo: ${Number(p.nguyenBao || 0).toLocaleString('vi-VN')}`;
  const wNow = world.getCurrentWeather();
  const daylight=world.daylightState(),visualWeather=world.visualWeatherState();
  const isNight=daylight.night>=.5;
  const wText = `${daylight.label} · ${visualWeather.label} · Thiên tượng: ${wNow.name}`;
  const wIcon = $('#hud-weather-icon');
  if (wIcon) {
    const image=wIcon.querySelector('img');
    const src=weatherIconUrl(visualWeather.kind,isNight);
    if(image && image.getAttribute('src')!==src)image.setAttribute('src',src);
    wIcon.title = wText;
    wIcon.setAttribute('aria-label', wText);
  }
  $('#hud-zone-badge').textContent = world.trial
    ? world.trial.mode === 'tower'
      ? `Tháp Tầng ${world.trial.floor} · ${Math.ceil(world.trial.timer)}s`
      : `Yêu Vương · ${Math.ceil(world.trial.timer)}s`
    : world.zone.name;
  if(world.trial?.mode==='thunder') $('#hud-zone-badge').textContent='Lôi Đình · '+Math.ceil(world.trial.timer)+'s';
  if (world.trial?.mode === 'dungeon') $('#hud-zone-badge').textContent = 'Cổ Mộ Tàng Kiếm';
  const atmosphere=world.dungeonAtmosphereFrame?.();if(atmosphere&&world.trial){$('#hud-zone-badge').title=atmosphere.preset.label+' · '+atmosphere.stageLabel;}else $('#hud-zone-badge').title=$('#hud-zone-badge').textContent;

  const hudWImg = $('#hud-weapon-img');
  const dual = Array.isArray(p.dualWeapons) && p.dualWeapons.length === 2 ? p.dualWeapons : [p.weaponId, p.weaponId === 'blade' ? 'sword' : 'blade'];
  const activeSlot = p.activeWeaponSlot === 'weapon2' ? 'weapon2' : 'weapon';
  ['weapon', 'weapon2'].forEach((slotId, idx) => {
    const btn = $(`#hud-dual-btn-${idx}`);
    const img = $(`#hud-dual-img-${idx}`);
    const lbl = $(`#hud-dual-name-${idx}`);
    const wid = dual[idx];
    const eq = p.equipment?.[slotId];
    if (img) img.src = getWeaponArtUrl(wid);
    if (lbl) lbl.textContent = WEAPONS[wid]?.name || wid;
    if (btn) {
      btn.classList.toggle('active', activeSlot === slotId);
      const weaponName = WEAPONS[wid]?.name || wid;
      btn.setAttribute('aria-pressed', String(activeSlot === slotId));
      btn.title = weaponName + (activeSlot === slotId ? ' · Đang cầm' : ' · Chạm để đổi') + ' (Q / Tab)';
      btn.classList.remove('rar-0', 'rar-1', 'rar-2', 'rar-3', 'rar-4');
      if (eq && Number.isInteger(eq.rarityIdx)) btn.classList.add(`rar-${eq.rarityIdx}`);
    }
  });

  // Compact quick-action bar when standing inside Trang Viên safe map
  let gBar = $('#garden-hud-bar');
  const inGarden = !!world.zone?.garden;
  if (inGarden && !gBar) {
    gBar = document.createElement('div');
    gBar.id = 'garden-hud-bar';
    gBar.className = 'garden-hud-bar';
    gBar.innerHTML = `
      <button type="button" data-gh="plant">🌱<span>Gieo nhanh</span></button>
      <button type="button" data-gh="water">💧<span>Tưới hết</span></button>
      <button type="button" data-gh="harvest" class="is-gold">🌾<span>Thu hết</span></button>
      <button type="button" data-gh="exchange">🧺<span>Đổi đồ</span></button>
      <button type="button" data-gh="exit" class="is-exit">🚪<span>Hồi Thành</span></button>
    `;
    gBar.querySelector('[data-gh="plant"]').addEventListener('click', () => quickPlantAll(world));
    gBar.querySelector('[data-gh="water"]').addEventListener('click', () => quickWaterAll(world));
    gBar.querySelector('[data-gh="harvest"]').addEventListener('click', () => quickHarvestAll(world));
    gBar.querySelector('[data-gh="exchange"]').addEventListener('click', () => {
      world._gardenModalState = { mode: 'warehouse', plotIdx: 0 };
      openModal('garden');
    });
    gBar.querySelector('[data-gh="exit"]').addEventListener('click', () => world.returnToCity());
    $('#game-screen')?.appendChild(gBar);
  }
  if (gBar) gBar.classList.toggle('hidden', !inGarden);

  const retBtn = $('#btn-return-town');
  if (retBtn && world?.getHomeCityId) {
    const hName = ZONES[world.getHomeCityId()]?.name || 'Làng Thê Hà';
    retBtn.title = `Hồi Thành · ${hName}`;
  }
  syncSkillButtons();

  const dashBtn = $('#btn-dash');
  const dashMask = $('#dash-cd-mask');
  if (world.player.dashCd > 0.05) {
    dashBtn?.classList.add('is-cooling');
    dashMask.classList.add('cooling');
    dashMask.textContent = world.player.dashCd.toFixed(1);
  } else {
    dashBtn?.classList.remove('is-cooling');
    dashMask.classList.remove('cooling');
    dashMask.textContent = '';
  }

  // Quest & Breakthrough CTA
  const q = getActiveQuest(p);
  const questText=$('#hud-quest-text'),questProgress=$('#hud-quest-progress'),questButton=$('#btn-quest-detail');
  const objective=q?.title||'Đã hoàn thành';
  const progress=q?`${p.questProgress}/${q.goal}`:'';
  questText.textContent=objective;
  questProgress.textContent=progress;
  questProgress.hidden=!q;
  questButton.title=q?`${q.desc||objective} · ${progress}`:'Đã hoàn thành Thiên Lộ Phi Thăng';
  questButton.setAttribute('aria-label',`Chính tuyến · ${questButton.title} · Xem chi tiết`);

  const nextRealm = REALMS[p.realmIdx + 1];
  const canBreak = Boolean(nextRealm && p.xp >= st.realm.xpCap);
  $('#btn-breakthrough-ready').classList.toggle('hidden', !canBreak);
  $('#btn-breakthrough-ready').classList.toggle('is-ready', canBreak);
  const questReady = Boolean(q && p.questProgress >= q.goal);
  ensureDailyProgress(p);
  const dailyReady = DAILY_TASKS.some((t) => !(p.dailies?.claimed || []).includes(t.id) && (p.dailies?.progress?.[t.stat] || 0) >= t.goal);
  const sideQuestReady = hasClaimableSideQuest(p);
  const offlineReady = (getOfflineCultivationGain(p)?.xp || 0) > 0;
  const hubReady = getQuestHubAlertFlags(p).any;
  const mailNotice = Boolean($('#hud-mail-dot') && !$('#hud-mail-dot').classList.contains('hidden'));
  const welfareNotice = Boolean($('#hud-welfare-dot') && !$('#hud-welfare-dot').classList.contains('hidden'));
  const menuDot = $('#hud-menu-dot');
  if (menuDot) menuDot.classList.toggle('hidden', !(canBreak || offlineReady || questReady || dailyReady || sideQuestReady || hubReady || mailNotice || welfareNotice));

  const trPill = $('#travel-status-pill');
  const trText = $('#travel-status-text');
  if (trPill && trText) {
    const tr = world.autoTravel;
    trPill.classList.toggle('hidden', !tr);
    if (tr) {
      trText.textContent = tr.stage === 'hub-flight'
        ? `Qua ${tr.viaHubName} → ${tr.targetName}`
        : `Đang đi tới ${tr.targetName} (${tr.hopIndex}/${tr.totalHops})${tr.nextPortalLabel ? ` · qua ${tr.nextPortalLabel}` : ''}`;
    }
  }

  $('#btn-auto-hunt').classList.toggle('active', world.autoHunt);
  $('#btn-auto-hunt .feature-auto-label').textContent = world.autoHunt ? 'Đang Tự Động' : 'Tự Động';
  const farmBtn = $('#btn-auto-farm');
  if (farmBtn) {
    const farming = Boolean(world.autoHunt && world.autoFarmMode);
    farmBtn.classList.toggle('active', farming);
    farmBtn.querySelector('.feature-auto-label').textContent = farming ? 'Auto ●' : 'Auto';
  }
  $('#btn-meditate').classList.toggle('active', world.player.meditating);
  const rideBtn = $('#btn-toggle-mount');
  if (rideBtn) {
    const activeMountId = p.mounts && p.mounts.equipped;
    const isRiding = Boolean(activeMountId && p.mounts.mounted);
    rideBtn.classList.toggle('active', isRiding);
    const mountLabel = $('#hud-mount-label');
    if (mountLabel) mountLabel.textContent = isRiding ? 'Thu Kiếm' : 'Ngự Kiếm';
  }
  const autoOn = Boolean(p.autoHeal?.hp?.enabled || p.autoHeal?.mp?.enabled || p.autoPotion);
  const autoBtn = $('#btn-hud-auto-pot');
  if (autoBtn) {
    autoBtn.classList.toggle('active', autoOn);
    autoBtn.setAttribute('aria-pressed', String(autoOn));
    autoBtn.title = autoOn ? 'Tự Hồi: Đang bật (nhấn để chỉnh)' : 'Tự Hồi: Đang tắt (nhấn để chỉnh)';
  }
}

function openModal(type) {
  if (!world) return;
  const interrealm = isInterrealmProfile(world.profile);
  if (type === 'interrealm' && !interrealm) return;
  if(isLocalOfflineMode()&&['online','friends','mail','welfare','rank','worldBoss','serverEvents','giftcode','feedback'].includes(type)){showAlert('Chức năng này cần kết nối máy chủ.');return;}
  if(type==='admin'&&(interrealm||!isAdminUnlocked()))return;
  if(type==='bag') {world._bagView='inventory';world._bagSelectedKey=null;world._bagSlotFilter=null;world._bagCat='all';world._bagSearch='';}
  activeModalType = type;

  const hdr = $('.modal-header');
  if (hdr) hdr.classList.toggle('dudo-header', type === 'map');
  $('#modal-backdrop').classList.remove('hidden');
  if (type === 'interrealm') {
    styleGamePanel(type,$('#modal-body'),$('#modal-title'));
    $('#modal-title').textContent = 'Liên giới & Đạo lữ';
    const body = $('#modal-body');
    body.innerHTML = '<div class="interrealm-panel in-game"><p>Đổi vai sang Nguyệt hoặc Phong để thử phía đối diện. Mọi giao dịch dùng phút thử bên dưới.</p><div id="profile"></div><nav aria-label="Các hệ thống Liên giới"></nav><output aria-live="polite"></output><div data-interrealm-content></div><details><summary>Nhật ký thao tác</summary><div id="log"></div></details></div>';
    const saveNotice=document.createElement('p');
    saveNotice.id='interrealm-save-notice';
    saveNotice.setAttribute('role','status');
    saveNotice.textContent=$('#btn-hud-interrealm')?.title||interrealmSaveMessage.pending;
    body.firstElementChild.prepend(saveNotice);
    mountInterrealm(body.firstElementChild, {
      read: () => readInterrealm(world.profile),
      commit: state => {
        commitInterrealm(world.profile, state);
        syncHud();
      }
    });
    body.scrollTop = 0;
    return;
  }
  renderModalContent({
    type,
    world,
    bodyEl: $('#modal-body'),
    titleEl: $('#modal-title'),
    closeModal,
    onRefreshHud: syncHud
  });
  $('#modal-body').scrollTop=0;
}

function closeModal() {
  activeModalType = null;
  $('#modal-backdrop').classList.add('hidden');
}

function startGame(profile,studioRun=null,showStarterGuide=false) {
  if(!gameAssets.ready)return;
  if(studioRun?.project?.elements)Object.defineProperty(profile,'_elementRules',{value:studioRun.project.elements,configurable:true});
  if(studioRun?.project?.weaponBalance)Object.defineProperty(profile,'_weaponBalance',{value:studioRun.project.weaponBalance,configurable:true});
  sound.ensureReady();
  sound.startBgm();
  applyPixelIcons();

  titleScreen.classList.remove('active');
  titleScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  if(profile?._guestLocal===true&&!isAdminPanelAllowed()){
    if(window.__mkGuestPromptTimer){clearInterval(window.__mkGuestPromptTimer);window.__mkGuestPromptTimer=null;}
    const promptMs=Math.max(1000,Number(window.__mkGuestPromptMs)||15*60*1000);
    window.__mkGuestPromptTimer=setInterval(()=>{
      if(!world?.profile?._guestLocal){clearInterval(window.__mkGuestPromptTimer);window.__mkGuestPromptTimer=null;return;}
      if($('#modal-backdrop')?.classList.contains('hidden'))world.onOpenModal('guestPrompt');
    },promptMs);
  }
  if(isLocalOfflineMode()){
    $('#hud-player-name')?.setAttribute('title',isInterrealmProfile(profile)?'Liên giới · hồ sơ thử riêng':studioRun?'Chạy game cục bộ · hồ sơ thử trong bộ nhớ':'Chế độ ngoại tuyến · lưu trên máy');
    ['btn-hud-mail','btn-hud-welfare','btn-hud-rank','btn-hud-boss','btn-hud-chat'].forEach(id=>document.getElementById(id)?.classList.add('hidden'));
  }

  powerGainPresenter.clear();
  world = new GameWorld({
    canvas: $('#world-canvas'),
    miniCanvas: $('#mini-canvas'),
    profile,
    onHudSync: syncHud,
    onLootLog: pushLootLog,
    onOpenModal: openModal,
    onAlert: showAlert,
    onPowerGain: showPowerToast,
    pauseForSceneArt: isLocalOfflineMode(),
    onSceneLoading: zone=>{
      const overlay=$('#scene-art-loading');
      showZoneLoadingArtwork(overlay,zone.id);
      $('#scene-art-name').textContent=zone.name;
      overlay.classList.remove('hidden');
      gameScreen.setAttribute('aria-busy','true');
    }
  });
  world.onPlayerContextMenu = (target, pos) => openPlayerContextMenu({ world, target, ...pos });

  let partyHudState = null;
  let nextPartyPollAt = 0;
  let partyPollBusy = false;
  const openPartyTab = () => {
    world._onlineTab = 'party';
    openModal('online');
  };
  const openPartyChat = () => {
    world._activeChatChannel = 'party';
    openModal('chat');
  };
  const runPartyHudAction = async (action, args) => {
    if (isAdminTestMode() && location.search.includes('mockParty=1')) {
      if (action === 'partyLeave') {
        partyHudState = { ...partyHudState, party: null };
        showAlert('Đã rời tổ đội.');
      } else if (action === 'accept') {
        partyHudState = {
          ...partyHudState,
          party: { id: 'mock_p', leader: 'mock_lead', members: ['mock_lead', 'mock_me'] },
          invites: []
        };
        showAlert('Đã gia nhập tổ đội.');
      } else if (action === 'decline') {
        partyHudState = { ...partyHudState, invites: [] };
      }
      renderPartyHud({ el: $('#party-hud'), world, state: partyHudState, onOpenParty: openPartyTab, onOpenPartyChat: openPartyChat, onAction: runPartyHudAction });
      return;
    }
    try {
      partyHudState = await invokeOnlineGame(world.profile, action, args);
      renderPartyHud({ el: $('#party-hud'), world, state: partyHudState, onOpenParty: openPartyTab, onOpenPartyChat: openPartyChat, onAction: runPartyHudAction });
      if (action === 'partyLeave') {
        showAlert('Đã rời tổ đội.');
        pushPartyChatEvent(world.profile, `${world.profile?.name || 'Đạo hữu'} đã rời tổ đội.`);
      } else if (action === 'accept') {
        if (args?.kind === 'duel') {
          showAlert('Đã nhận lời tỷ thí!');
          world._onlineTab = 'duel';
          openModal('online');
        } else {
          showAlert('Đã gia nhập tổ đội.');
          pushPartyChatEvent(world.profile, `${world.profile?.name || 'Đạo hữu'} đã gia nhập tổ đội.`);
        }
      }
    } catch (e) {
      showAlert(e?.message || 'Tiên Hội chưa kết nối.');
    }
  };
  const refreshPartyHud = async (explicitState = null) => {
    const el = $('#party-hud');
    if (!el || !world) return;
    if (explicitState) {
      partyHudState = explicitState;
      renderPartyHud({ el, world, state: partyHudState, onOpenParty: openPartyTab, onOpenPartyChat: openPartyChat, onAction: runPartyHudAction });
      return;
    }
    if (isAdminTestMode() && location.search.includes('mockParty=1')) {
      if (!partyHudState) {
        partyHudState = {
          me: { uid: 'mock_me', name: world.profile?.name || 'Admin Test' },
          party: { id: 'mock_p', leader: 'mock_me', members: ['mock_me', 'mock_p2'] },
          people: [
            { uid: 'mock_p2', name: 'nlong1211', online: true },
            { uid: 'mock_lead', name: 'Lạc Linh San', online: true }
          ],
          invites: [{ id: 'mock_inv1', from: 'mock_lead', to: 'mock_me', kind: 'party' }]
        };
      }
      renderPartyHud({ el, world, state: partyHudState, onOpenParty: openPartyTab, onOpenPartyChat: openPartyChat, onAction: runPartyHudAction });
      return;
    }
    if (isAdminPanelAllowed() || isLocalOfflineMode()) {
      renderPartyHud({ el, world, state: null, onOpenParty: openPartyTab, onAction: runPartyHudAction });
      return;
    }
    if (partyPollBusy) return;
    partyPollBusy = true;
    try {
      partyHudState = await invokeOnlineGame(world.profile, 'snapshot');
    } catch {
      // Offline/guest: render compact 0/4 pill without error spam
    } finally {
      partyPollBusy = false;
      renderPartyHud({ el, world, state: partyHudState, onOpenParty: openPartyTab, onOpenPartyChat: openPartyChat, onAction: runPartyHudAction });
    }
  };
  world.refreshPartyHud = refreshPartyHud;
  refreshPartyHud();
  if(studioRun){
    world.studioCombat=studioRun.combat;world.studioContent=studioRun.content;
    world.studioCharacter=studioRun.character;world._studioRun=studioRun;
    displayMode=studioRun.config.display;
    pushLootLog(isInterrealmProfile(profile)?'Phiên thử Liên giới · lưu riêng trên máy':studioRun.label+' · phiên thử cục bộ, không lưu tiến trình.');
  }
  if(!studioRun){world.studioCombat=getCombat(RELEASE35);world.studioContent=getContent(RELEASE35);}
  world._onChangeDisplayMode = applyDisplayMode;
  // The localhost draft is only consumed by the isolated Admin Test save.
  let nextOps=0,opsPending=false,opsSignature='';
  const refreshOps=async()=>{if(opsPending)return;opsPending=true;try{
    const data=isLocalOfflineMode()?null:isAdminPanelAllowed()?(canUseAdminTest()?loadLocalOps():null):await fetchPublishedGameOps();
    if(!data||!world)return;world.gameOps=data;
    const events=activeEvents(data),rates=eventRates(data),signature=JSON.stringify([data.settings.notice,data.settings.status,events.map(e=>e.id),rates]);
    if(signature!==opsSignature){opsSignature=signature;if(data.settings.notice)pushLootLog(data.settings.notice);if(data.settings.status==='maintenance')pushLootLog('Máy chủ: thông báo bảo trì');for(const e of events.slice(0,3))pushLootLog('Sự kiện: '+e.title);}
  }catch{/* Missing/unpublished rules leave default gameplay in place. */world.gameOps=null;}finally{opsPending=false;}};
  refreshOps();
  applyDisplayMode();
  if(studioRun&&studioRun.project.content?.presentation){
    applyScreenPresentation(studioRun.content.presentation,{root:document,world,includeTitle:true});
  }

  // Label placement receives the HUD's real occupied heights, including opened legend/boss rows.
  const hudTop=$('#hud-top'),hudBottom=$('#hud-bottom');
  const measureFieldInsets=()=>{if(world)world.fieldLabelInsets={top:hudTop.offsetHeight,bottom:hudBottom.offsetHeight};};
  if(typeof ResizeObserver!=='undefined'){
    const observer=new ResizeObserver(measureFieldInsets);
    observer.observe(hudTop);observer.observe(hudBottom);
  }
  measureFieldInsets();
  bindGameplayControls();
  // Both local Admin Test and Studio playtest begin on the actual game field.
  // The tools are opt-in so the full-screen modal cannot cover the avatar at spawn.
  if(isInterrealmProfile(profile)){
    const button=document.createElement('button');
    button.type='button';
    button.id='btn-hud-interrealm';
    button.className='hud-settings-btn';
    button.textContent='Liên giới';
    const status=document.createElement('span');
    status.setAttribute('aria-live','polite');
    status.className='interrealm-save-status';
    button.append(status);
    observeInterrealmSave(profile,state=>{
      const failed=state==='conflict'||state==='unavailable';
      status.textContent=failed?' · Chưa lưu':'';
      button.dataset.saveState=state;
      button.title=interrealmSaveMessage[state];
      button.setAttribute('aria-label','Liên giới. '+interrealmSaveMessage[state]);
      const notice=$('#interrealm-save-notice');
      if(notice)notice.textContent=interrealmSaveMessage[state];
      if(failed)pushLootLog(interrealmSaveMessage[state]);
    });
    button.onclick=()=>openModal('interrealm');
    $('#btn-hud-menu')?.before(button);
  }else if(isAdminPanelAllowed()){
    const tools=document.querySelector('.hud-action-group');
    if(tools&&!$('#studio-local-open-admin')){const b=document.createElement('button');b.type='button';b.id='studio-local-open-admin';b.className='hud-settings-btn';b.textContent='Test';b.title=(studioRun?.label||'Admin Test')+' · Bảng công cụ kiểm thử (F8)';b.setAttribute('aria-label','Bảng công cụ kiểm thử cục bộ');b.onclick=()=>openModal('admin');tools.insertBefore(b,$('#btn-hud-menu'));}
  }
  syncHud();
  // Single-device login protection: kick older device if another device signs in
  if(!studioRun&&!isLocalOfflineMode())claimActiveSession().then((sid) => {
    if (!sid) return;
    watchActiveSession(async () => {
      try { leaveMobRoom(); } catch {}
      try { await leaveRoom(); } catch {}
      try { await logoutAccount(); } catch {}
      alert('Tài khoản của bạn đã có người đăng nhập ở thiết bị khác!');
      location.reload();
    });
  }).catch(() => {});
  let lastFrameTime = null;
  const landingButton=$('#btn-toggle-mount');
  let nextPresenceAt = 0;
  let nextCloudAt = performance.now() + CLOUD_AUTOSAVE_MS;
  let cloudPending = false;
  const flushCloud = async () => {
    if (cloudPending || isAdminPanelAllowed() || isLocalOfflineMode() || !world?.profile?.cloudOwnerUid) return;
    cloudPending=true;
    try { const result=await saveCloudProfile(world.profile,{auto:true}); if(!result.ok) console.warn(result.msg); } finally { cloudPending=false; }
  };
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){saveProfile(world.profile);flushCloud();}});
  let subscribedZoneId = null;
  const useRtdb = isRtdbConfigured();
  const studioPeers=openStudioPeerLab(world);if(studioPeers)window.addEventListener('pagehide',()=>studioPeers.close(),{once:true});
  const loop = (now) => {
    // Lấy cả hai mốc từ requestAnimationFrame. Mốc đầu có thể cũ hơn
    // performance.now() lúc game vừa khởi tạo, nhất là khi nạp bản đồ lớn.
    const dt = lastFrameTime === null ? 0 : Math.max(0, Math.min(0.05, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    world.update(dt);
    // Cập nhật bộ đếm Quà Online (phút online trong ngày)
    if (world.profile&&!isLocalOfflineMode()) tickOnlineGiftSeconds(world.profile, dt);
    if (!isLocalOfflineMode()&&now >= (loop._nextOnlineUiAt || 0)) {
      loop._nextOnlineUiAt = now + CLOUD_HUD_POLL_MS;
      $('#hud-welfare-dot')?.classList.toggle('hidden', !hasWelfareDot(world.profile));
      fetchMails(world.profile).then(({ mails }) => {
        const claimed = new Set(world.profile?.claimedMails || []);
        const hasUnread = mails.some((m) => !claimed.has(m.id));
        $('#hud-mail-dot')?.classList.toggle('hidden', !hasUnread);
      }).catch(() => {});
      if (typeof window.__mkRefreshHudChat === 'function') window.__mkRefreshHudChat();
      isBossTestOpen().then((testOn) => {
        $('#btn-hud-boss')?.classList.toggle('hidden', !(isScheduledBossTime() || testOn));
      }).catch(() => {});
    }
    if(now>=nextOps){nextOps=now+(isAdminPanelAllowed()?2000:120000);refreshOps();}
    if(now>=nextPartyPollAt){nextPartyPollAt=now+12000;refreshPartyHud();}
    if(now>=nextCloudAt){nextCloudAt=now+CLOUD_AUTOSAVE_MS;flushCloud();}
    // 1. Khi đã bật RTDB (asia-southeast1): tách riêng đồng bộ vị trí sang Realtime Database
    if (isAdminTestMode()||isLocalOfflineMode()) {
      if(studioPeers){const peers=studioPeers.tick(world,dt);world.otherPlayers=peers.metadata;world.rtdbPositions=peers.positions;updateStudioPeerStatus(peers);}else{
      if (isAdminTestMode() && location.search.includes('mockPeer=1')) {
        if (!world.otherPlayers?.length) {
          world.otherPlayers = [{ uid: 'mock_nlong1211', name: 'nlong1211', realmName: '???', cp: 12450, weaponId: 'sword', x: world.player.x + 58, y: world.player.y + 8, _rx: world.player.x + 58, _ry: world.player.y + 8, eqSummary: {} }];
        }
      } else {
        world.otherPlayers=[];
      }
      world.rtdbPositions=[];
      }
    } else if (useRtdb) {
      if (world.zone && !world.zone.instance) {
        if (subscribedZoneId !== world.zone.id) {
          subscribedZoneId = world.zone.id;
          // Đăng ký phòng RTDB (tự động hủy listener cũ & xóa vị trí cũ)
          joinRoom(subscribedZoneId, {
            x: world.player.x,
            y: world.player.y,
            dir: world.player.dirMode || 'down',
            anim: 'idle'
          }).catch(() => {});
          // Đồng bộ quái vật dùng chung & chia EXP/Loot Tổ Đội khi hạ Boss
          joinMobRoom(subscribedZoneId, {
            onEnemyUpdate: (data) => world?.applyRemoteEnemyUpdate?.(data),
            onBossDrop: (drop) => world?.applyPartyBossDrop?.(drop)
          }).catch(() => {});
          // Giữ Firestore chỉ để đọc/ghi metadata hồ sơ & trang bị (phục vụ Inspect / Kết bạn)
          subscribeOnlinePlayersInZone(subscribedZoneId, (list) => {
            if (world) world.otherPlayers = list;
          }).catch(() => {});
          nextPresenceAt = 0;
        }
        // Gửi vị trí bản thân (throttle 80ms bên trong rtdbPositions.js, chỉ gửi khi thay đổi)
        const speed = Math.hypot(world.player.vx || 0, world.player.vy || 0);
        const attacking = (world.player._lastAtkAt || 0) > Date.now() - 350;
        const anim = world.player.defeatTimer > 0 ? 'defeat' : world.player.hitTimer > 0 ? 'hurt' : attacking ? 'attack' : world.player.meditating ? 'meditate' : (speed > 8 ? 'walk' : 'idle');
        sendPosition(world.player.x, world.player.y, world.player.dirMode || 'down', anim);
        if(now>=(loop._nextLookAt||0)){loop._nextLookAt=now+100;sendAppearance(encodeAppearance(world.profile));}
        // Gửi hiệu ứng tung chiêu tức thời qua nhánh riêng rooms/{roomId}/fx/{playerId}
        if (world.player._lastAtkAt > (loop._lastRtdbFxAt || 0)) {
          loop._lastRtdbFxAt = world.player._lastAtkAt;
          sendSkillFx({
            at: world.player._lastAtkAt,
            color: world.player._lastAtkColor,
            angle: world.player._lastAtkAngle,
            kind: world.player._lastAtkKind,
            name: world.player._lastSkillName,
            radius: world.player._lastSkillRadius,
            weaponId: world.profile.weaponId,
            slotIdx: world.player._lastSkillSlot,
            skillId: world.player._lastSkillId
          });
        }
        // Nội suy mượt (Lerp) vị trí bạn bè theo dt thật
        updateRemotePositions(dt);
        world.rtdbPositions = getRemotePlayers();
        // RTDB gửi chuyển động và đòn đánh; Firestore chỉ heartbeat metadata chậm.
        if (now >= nextPresenceAt) {
          nextPresenceAt = now + CLOUD_PRESENCE_MS;
          syncOnlinePresence(world).catch(() => {});
        }
      } else if (subscribedZoneId) {
        // Rời map công cộng (vào Lôi Đài / Trang Viên) -> dọn sạch listener & vị trí
        subscribedZoneId = null;
        world.rtdbPositions = [];
        leaveRoom().catch(() => {});
        leaveMobRoom();
      }
    } else {
      // 2. Dự phòng khi chưa điền databaseURL: dùng cơ chế Firestore cũ để không bị gián đoạn
      if (world.zone && !world.zone.instance && subscribedZoneId !== world.zone.id) {
        subscribedZoneId = world.zone.id;
        subscribeOnlinePlayersInZone(subscribedZoneId, (list) => {
          if (world) world.otherPlayers = list;
        }).catch(() => {});
      }
      if (world.zone && !world.zone.instance) {
        // Không biến Firestore thành luồng realtime khi thiếu RTDB (hạn mức Spark).
        if (now >= nextPresenceAt) {
          nextPresenceAt = now + CLOUD_PRESENCE_MS;
          syncOnlinePresence(world).catch(() => {});
        }
      }
    }
    world.render();
    if(!world.sceneArt?.pending&&!$('#scene-art-loading').classList.contains('hidden')){
      $('#scene-art-loading').classList.add('hidden');
      gameScreen.removeAttribute('aria-busy');
    }
    if(showStarterGuide&&!world.sceneArt?.pending){
      showStarterGuide=false;
      if(profile.questIdx===0&&!activeModalType){
        $('#modal-body')._questTab='main';
        openModal('quests');
      }
    }
    if(landingButton&&landingButton.classList.contains('is-landing-ready')!==world.landingReady){
      landingButton.classList.toggle('is-landing-ready',world.landingReady);
      landingButton.title=world.landingReady?'Thu Kiếm · Điểm đáp ngoài vùng báo đòn (Phím R)':'Ngự kiếm / Thu kiếm (Phím R)';
    }
    // Smooth cooldown text update
    stSyncCooldowns();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function stSyncCooldowns() {
  if (!world) return;
  if((world._petUiAt||0)<=world.time){world._petUiAt=world.time+.20;syncPetCombatUi(world);}
  for(const [id,cd,ready] of [["btn-dual-synergy",world._dualSynergyCd,world.profile.dualWeapons?.length===2],["btn-mount-skill",world._mountSkillCd,world.isFlyingOnSword()],["btn-wing-skill",world._wingSkillCd,!!world.profile.wings?.equipped]]){
    const b=document.getElementById(id); if(!b)continue; const n=Math.max(0,cd||0); b.disabled=!ready||n>0; b.querySelector("small").textContent=n>0?String(Math.ceil(n)):ready?"":"—";
  }
  const am = world.arenaMatch;
  const arenaHud = $('#arena-hud');
  if (arenaHud) {
    const showArena = Boolean(am && world.zone?.id === 'loi_dai');
    arenaHud.classList.toggle('hidden', !showArena);
    if (showArena) {
      const st = computeStats(world.profile);
      $('#arena-p-name').textContent = world.profile.name;
      $('#arena-p-hp').style.width = `${Math.max(0, Math.min(100, (world.player.hp / Math.max(1, st.maxHp)) * 100))}%`;
      $('#arena-r-name').textContent = am.rival.name;
      $('#arena-r-hp').style.width = `${Math.max(0, Math.min(100, (am.rivalEnemy.hp / Math.max(1, am.rivalEnemy.maxHp)) * 100))}%`;
      $('#arena-timer').textContent = am.countdown > 0 ? `${Math.ceil(am.countdown)}!` : `${Math.ceil(am.timer)}s`;
    }
  }
  const boss=world.enemies.find(e=>e.boss && !e.isArenaRival && !e.dead && Math.hypot(e.x-world.player.x,e.y-world.player.y)<460);
  const bs=$('#boss-status');
  bs.classList.toggle('hidden',!boss);
  if(boss){
    $('#boss-name').textContent=boss.name+' · Lv.'+boss.lv;
    const encounter=world.bossEncounterReport?.();$('#boss-phase').textContent=encounter?(encounter.cast||('P'+encounter.phase+' · '+(encounter.guard>0?'Giáp '+encounter.guard+'%':encounter.broken>0?'Phá giáp '+Math.ceil(encounter.broken)+'s':encounter.phaseLabel))):boss.cast?(boss.thunderBoss||boss.tombArt?boss.cast.name||'ĐANG TỤ LỰC':'ĐANG TỤ LỰC'):boss.phase===2?'CUỒNG NỘ':'YÊU VƯƠNG';$('#boss-phase').title=encounter?'Giai đoạn '+encounter.phase+'/3 · Giáp '+encounter.guard+'% · Quái phụ '+encounter.adds:'';
    $('#boss-hp-fill').style.width=Math.max(0,boss.hp/boss.maxHp*100)+'%';
    $('#boss-hp-text').textContent=Math.ceil(boss.hp).toLocaleString('vi-VN')+' / '+boss.maxHp.toLocaleString('vi-VN');
    bs.classList.toggle('danger',!!boss.cast);
  }
  syncComboFeedback($('#combo-status'),world.combo,world.comboTimer);
  const trial=world.trial;
  const dungeon=trial?.mode==='dungeon';
  $('#dungeon-status').classList.toggle('hidden',!dungeon);
  if(dungeon){
    const phase=world.dungeonAtmosphereFrame?.();const tag={arrival:'Vào trận',rest:'Tạm lắng',boss:'Boss',rage:'Cuồng nộ',failure:'Thất bại'}[phase?.stage];
    $('#dungeon-wave').textContent='CỔ MỘ · '+(trial.wave+1)+'/3'+(tag?' · '+tag:'');
    $('#dungeon-timer').textContent=Math.ceil(trial.timer)+'s';
    $('#dungeon-progress-fill').style.width=Math.max(0,trial.timer/(trial.duration||150)*100)+'%';
  }

  const retBtn = $('#btn-return-town');
  if (retBtn && world?.getHomeCityId) {
    const hName = ZONES[world.getHomeCityId()]?.name || 'Làng Thê Hà';
    retBtn.title = `Hồi Thành · ${hName}`;
  }
  syncSkillButtons();syncEquipPrompt();
  const dashBtn = $('#btn-dash');
  const dashMask = $('#dash-cd-mask');
  if (world.player.dashCd > 0.05) {
    dashBtn?.classList.add('is-cooling');
    dashMask.classList.add('cooling');
    dashMask.textContent = world.player.dashCd.toFixed(1);
  } else if (dashMask.classList.contains('cooling')) {
    dashBtn?.classList.remove('is-cooling');
    dashMask.classList.remove('cooling');
    dashMask.textContent = '';
  }
}

function bindGameplayControls() {
  const wc = $('#world-canvas');
  const joyVis = $('#joystick-zone');
  const joyKnob = $('#joystick-knob');
  let dragOrigin = null;
  let movedFar = false;

  wc.addEventListener('pointerdown', (e) => {
    if(dragOrigin||e.button!==0)return;
    sound.ensureReady();
    const rect = wc.getBoundingClientRect();
    dragOrigin = { pointerId:e.pointerId, x: e.clientX, y: e.clientY, rx: e.clientX - rect.left, ry: e.clientY - rect.top };
    movedFar = false;
    wc.setPointerCapture(e.pointerId);
  });

  wc.addEventListener('pointermove', (e) => {
    if (!dragOrigin || dragOrigin.pointerId!==e.pointerId) return;
    const dx = e.clientX - dragOrigin.x;
    const dy = e.clientY - dragOrigin.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 10) {
      movedFar = true;
      joyVis.classList.remove('hidden');
      joyVis.style.left = `${dragOrigin.rx}px`;
      joyVis.style.top = `${dragOrigin.ry}px`;
      const maxR = 34;
      const clamped = Math.min(dist, maxR);
      const kx = (dx / dist) * clamped;
      const ky = (dy / dist) * clamped;
      joyKnob.style.transform = `translate(${kx}px, ${ky}px)`;
      world.joyVec.x = dx / dist;
      world.joyVec.y = dy / dist;
    }
  });

  const endDrag = (e, tap=false) => {
    if (!dragOrigin || (e && dragOrigin.pointerId!==e.pointerId)) return;
    const id=dragOrigin.pointerId;
    if (tap && !movedFar) world.handleTapCanvas(e.clientX,e.clientY);
    dragOrigin = null;
    world.joyVec.x = 0;
    world.joyVec.y = 0;
    joyVis.classList.add('hidden');
    joyKnob.style.transform = 'translate(0, 0)';
    if(wc.hasPointerCapture(id))wc.releasePointerCapture(id);
  };
  wc.addEventListener('pointerup',e=>endDrag(e,true));
  wc.addEventListener('pointercancel',e=>endDrag(e));
  wc.addEventListener('lostpointercapture',e=>endDrag(e));
  window.addEventListener('mklv-layoutchange',()=>endDrag(null));
  window.addEventListener('blur',()=>endDrag(null));

  // HUD buttons
  const charCard = $('#btn-hud-cultivate');
  if (charCard) {
    charCard.onclick = () => openModal('character');
    charCard.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal('character');
      }
    };
  }
  const autoPotBtn = $('#btn-hud-auto-pot');
  if (autoPotBtn) {
    autoPotBtn.onclick = (e) => {
      e.stopPropagation();
      openModal('character');
    };
  }
  $('#btn-hud-chat')?.addEventListener('click', () => $('#btn-chat-fab')?.click());
  $('#travel-cancel-btn')?.addEventListener('click', () => world?.stopAutoTravel('Đã dừng tự di chuyển.'));
  $('#btn-bao-cac')?.addEventListener('click',()=>openModal('baoCac'));
  const menuBtn = $('#btn-hud-menu');
  if (menuBtn) menuBtn.onclick = () => openModal('menu');
  const questRow = $('#quest-banner-row');
  const questCollapseBtn = $('#btn-quest-collapse');
  if (questCollapseBtn && questRow) {
    try {
      if (localStorage.getItem('vbvd_quest_collapsed') === '1') {
        questRow.classList.add('is-collapsed');
        questCollapseBtn.textContent = '▸';
        questCollapseBtn.setAttribute('aria-expanded', 'false');
      }
    } catch {}
    questCollapseBtn.onclick = () => {
      const collapsed = questRow.classList.toggle('is-collapsed');
      questCollapseBtn.textContent = collapsed ? '▸' : '▾';
      questCollapseBtn.setAttribute('aria-expanded', String(!collapsed));
      try { localStorage.setItem('vbvd_quest_collapsed', collapsed ? '1' : '0'); } catch {}
    };
  }
  $('#btn-open-map').onclick = () => openModal('map');
  $('#btn-quest-detail').onclick = () => {
    $('#modal-body')._questTab='main';
    openModal('quests');
  };
  $('#hud-dual-btn-0').onclick = () => world.switchDualSlot('weapon');
  $('#hud-dual-btn-1').onclick = () => world.switchDualSlot('weapon2');
  $('#btn-auto-hunt').onclick = () => world.toggleAutoHunt();
  $('#btn-auto-farm') && ($('#btn-auto-farm').onclick = () => openModal('autofarm'));
  $('#btn-meditate').onclick = () => world.toggleMeditate();
  $('#btn-toggle-mount').onclick = () => world.toggleMount();
  $('#btn-return-town').onclick = () => world.returnToCity();
  $('#btn-breakthrough-ready').onclick = () => world.startBreakthrough();
  $('#btn-dash').onclick = () => world.triggerDash();
  $('#btn-basic-attack').onclick = () => world.useBasicAttack();
  $('#btn-dual-synergy').onclick = () => world.useDualSynergy();
  $('#btn-mount-skill').onclick = () => world.useMountSkill();
  $('#btn-wing-skill').onclick = () => world.useWingSkill();

  const openQuickSkillEdit = () => {
    if (!world) return;
    const bodyEl = $('#modal-body');
    if (bodyEl) bodyEl._dualFilterMode = world.profile?.activeWeaponSlot === 'weapon2' ? 'w2' : 'w1';
    if (activeModalType === 'weapons' && !$('#modal-backdrop').classList.contains('hidden')) {
      if(world._vbcPane==='loadout'&&world._weaponsSubTab!=='codex'){closeModal();return;}
    }
    world._weaponsSubTab='active';world._vbcPane='loadout';
    openModal('weapons');
  };
  $('#btn-skill-edit').onclick = openQuickSkillEdit;
  $('#btn-hud-mail')?.addEventListener('click', () => openModal('mail'));
  $('#btn-hud-welfare')?.addEventListener('click', () => openModal('welfare'));
  $('#btn-hud-rank')?.addEventListener('click', () => openModal('rank'));
  $('#btn-hud-boss')?.addEventListener('click', () => openModal('worldBoss'));
  const chatBox = $('#mini-world-chat');
  const chatFab = $('#btn-chat-fab');
  const chatDot = $('#hud-chat-dot');
  const chatList = $('#hud-chat-list');
  const chatInput = $('#hud-chat-input');
  const chatNote = $('#hud-chat-note');
  const chatWhisperRow = $('#hud-chat-whisper-row');
  const chatTarget = $('#hud-chat-target');
  const chatEmojiPop = $('#hud-chat-emoji-pop');
  const chatExpand = $('#mini-chat-open');
  const escChat = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let activeChatCh = world._activeChatChannel || 'world';
  let chatNoteTimer = 0;
  let lastSeenChatSig = '';
  let chatInitialized = false;
  let chatContextSig = '';
  let chatRenderToken=0;
  let latestChatTs = 0;
  let hasUnreadChat = false;

  const syncChatDotUi = () => {
    chatDot?.classList.toggle('hidden', !hasUnreadChat);
    chatFab?.classList.toggle('has-unread', hasUnreadChat);
  };
  const chatMsgSig = (msgs) => {
    if (!msgs || !msgs.length) return '';
    const last = msgs[msgs.length - 1];
    return `${msgs.length}|${last.id || ''}|${last.name || ''}|${last.text || ''}`;
  };

  const setChatNote = (msg, isWarn = true) => {
    if (!chatNote) return;
    clearTimeout(chatNoteTimer);
    if (!msg) { chatNote.classList.add('hidden'); chatNote.textContent = ''; return; }
    chatNote.textContent = msg;
    chatNote.style.color = isWarn ? '#ffd466' : '#7ef0be';
    chatNote.classList.remove('hidden');
    chatNoteTimer = setTimeout(() => chatNote.classList.add('hidden'), 2600);
  };

  const renderHudChat = async () => {
    if (!chatBox || !chatList) return;
    const ch = activeChatCh, token=++chatRenderToken, zoneId=world.zone?.id, profile=world.profile;
    const msgs = await fetchWorldChatV2(40, ch, {profile,zoneId}).catch(() => []);
    if (token!==chatRenderToken||ch!==activeChatCh||zoneId!==world.zone?.id||profile!==world.profile)return;
    const sig = chatMsgSig(msgs);
    const scope = JSON.stringify([ch,world.zone?.id,world.profile?.blockedPlayers||[]]);
    const newest = Math.max(0,...msgs.map(m=>Number(m.ts)||0));
    if(scope!==chatContextSig){chatContextSig=scope;chatInitialized=false;hasUnreadChat=false;syncChatDotUi();}
    const isClosed = (chatBox.dataset.chatState || 'closed') === 'closed';
    if (!chatInitialized) {
      chatInitialized = true;
      lastSeenChatSig = sig;latestChatTs=newest;
    } else if (isClosed && newest>latestChatTs && sig !== lastSeenChatSig) {
      hasUnreadChat = true;
      syncChatDotUi();
    } else if (!isClosed) {
      lastSeenChatSig = sig;latestChatTs=newest;
      if (hasUnreadChat) { hasUnreadChat = false; syncChatDotUi(); }
    }
    const atBottom = chatList.scrollHeight - chatList.scrollTop - chatList.clientHeight < 64;
    chatList.innerHTML = msgs.map((m) => `
      <div class="mk-chat-msg ${m.kind === 'gm' ? 'is-gm' : m.kind === 'system' ? 'is-sys' : ''}">
        <b>${escChat(m.kind === 'gm' ? 'GM' : m.kind === 'system' ? 'Thiên Đạo' : (m.name || 'Đạo Hữu'))}${m.targetName ? ` → ${escChat(m.targetName)}` : ''} :</b>
        <span>${escChat(m.text)}</span>
      </div>
    `).join('');
    if (atBottom || chatList.scrollTop === 0) chatList.scrollTop = chatList.scrollHeight;
  };
  window.__mkRefreshHudChat = renderHudChat;

  const syncChatChannelUi = (ch) => {
    activeChatCh = ch;
    world._activeChatChannel = ch;
    const meta = CHAT_CHANNELS.find((c) => c.id === ch) || CHAT_CHANNELS[0];
    chatBox?.setAttribute('data-channel', ch);
    chatBox?.querySelectorAll('.mk-chat-tab').forEach((t) => {
      const on = t.dataset.ch === ch;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    if (chatInput) chatInput.placeholder = meta.placeholder;
    chatWhisperRow?.classList.toggle('hidden', ch !== 'whisper');
    renderHudChat();
  };

  if (chatEmojiPop && !chatEmojiPop.children.length) {
    chatEmojiPop.innerHTML = CHAT_EMOJIS.map((em) => `<button type="button" class="mk-emoji-item" data-em="${escChat(em)}">${escChat(em)}</button>`).join('');
    chatEmojiPop.querySelectorAll('.mk-emoji-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (chatInput) { chatInput.value += btn.dataset.em || ''; chatInput.focus(); }
        chatEmojiPop.classList.add('hidden');
      });
    });
  }

  chatBox?.querySelectorAll('.mk-chat-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      syncChatChannelUi(btn.dataset.ch || 'world');
      if (chatBox.dataset.chatState === 'collapsed') chatBox.dataset.chatState = 'compact';
    });
  });

  const setChatState = (next) => {
    if (!chatBox) return;
    chatBox.dataset.chatState = next;
    const open = next !== 'closed';
    chatFab?.classList.toggle('is-open', open);
    chatFab?.setAttribute('aria-expanded', String(open));
    if (chatExpand) {
      const expanded = next === 'expanded';
      chatExpand.setAttribute('aria-expanded', String(expanded));
      chatExpand.setAttribute('aria-label', expanded ? 'Thu nhỏ khung chat' : 'Mở rộng khung chat');
      chatExpand.textContent = expanded ? '↓' : '↑';
    }
    chatEmojiPop?.classList.add('hidden');
    if (open) {
      hasUnreadChat = false;
      syncChatDotUi();
      renderHudChat();
      if (chatList) requestAnimationFrame(() => { chatList.scrollTop = chatList.scrollHeight; });
    }
  };

  chatFab?.addEventListener('click', (e) => {
    e.stopPropagation();
    const cur = chatBox?.dataset.chatState || 'closed';
    setChatState(cur === 'closed' ? 'compact' : 'closed');
  });
  $('#mini-chat-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    setChatState('closed');
  });
  chatExpand?.addEventListener('click', () => {
    const cur = chatBox?.dataset.chatState || 'compact';
    setChatState(cur === 'expanded' ? 'compact' : 'expanded');
  });
  $('#mini-chat-toggle')?.addEventListener('click', () => {
    const cur = chatBox?.dataset.chatState || 'compact';
    if (cur === 'expanded') setChatState('compact');
    else setChatState('closed');
  });
  $('#hud-chat-emoji-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    chatEmojiPop?.classList.toggle('hidden');
  });
  document.addEventListener('click', (e) => {
    if (chatEmojiPop && !chatEmojiPop.classList.contains('hidden') && !chatBox?.contains(e.target)) {
      chatEmojiPop.classList.add('hidden');
    }
  });

  const sendHudChat = async () => {
    const txt = chatInput?.value || '';
    if (!txt.trim()) return;
    if (activeChatCh === 'whisper' && !String(chatTarget?.value || '').trim()) {
      setChatNote('Nhập tên người nhận trước khi gửi mật đàm.');
      chatTarget?.focus();
      return;
    }
    const res = await sendWorldChatV2(world.profile, txt, 'player', activeChatCh, {
      targetName: chatTarget?.value || '',
      zoneId: world.zone?.id || ''
    });
    if (!res.ok) { setChatNote(res.msg || 'Gửi tin thất bại.'); return; }
    if (chatInput) chatInput.value = '';
    setChatNote('');
    if (chatBox?.dataset.chatState === 'collapsed') setChatState('compact');
    await renderHudChat();
  };
  $('#hud-chat-send')?.addEventListener('click', sendHudChat);
  chatInput?.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); sendHudChat(); }
  });
  chatTarget?.addEventListener('keydown', (e) => e.stopPropagation());
  syncChatChannelUi(activeChatCh);
  $('#btn-legend-toggle').onclick = () => { const row=$('#legend-row'),open=row.hidden;row.hidden=!open;$('#btn-legend-toggle').setAttribute('aria-expanded',String(open));$('#btn-legend-toggle').classList.toggle('is-open',open); };
  bindSkillAimButtons({buttons:document.querySelectorAll('.skill-btn'),canvas:wc,getWorld:()=>world,onSound:()=>sound.ensureReady(),onEmpty:i=>{if(skillAtSlot(world.profile,i))return false;world._weaponsSubTab='active';world._vbcPane='loadout';openModal('weapons');return true;}});

  document.querySelectorAll('.nav-tab-btn').forEach((btn) => {
    btn.onclick = () => openModal(btn.dataset.modal);
  });

  $('#btn-close-modal').onclick = closeModal;
  $('#modal-backdrop').onclick = (e) => {
    if (e.target === $('#modal-backdrop')) closeModal();
  };

  // Keyboard controls for PC testing/playing
  window.addEventListener('keydown', (e) => {
    if (['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)) return;
    if(world.sceneArt?.pending)return;
    world.keys.add(e.code);
    if (e.code === 'Digit1') world.useSkill(0);
    if (e.code === 'Digit2') world.useSkill(1);
    if (e.code === 'Digit3') world.useSkill(2);
    if (e.code === 'Digit4') world.useSkill(3);
    if (e.code === 'Digit5') world.useSkill(4);
    if (e.code === 'Digit6') world.useSkill(5);
    if (e.code === 'Digit7') world.useSkill(6);
    if (e.code === 'Digit8') world.useSkill(7);
    if (e.code === 'Digit9') world.useSkill(8);
    if (e.code === 'Digit0') world.useSkill(9);
    if (e.code === 'Space' || e.code === 'ShiftLeft') {
      e.preventDefault();
      world.triggerDash();
    }
    if (e.code === 'KeyJ' || e.code === 'KeyF') world.useBasicAttack();
    if (e.code === 'KeyQ' || e.code === 'Tab') { e.preventDefault(); world.cycleWeapon(); }
    if (e.code === 'KeyE' && !e.repeat) world.useDualSynergy();
    if (e.code === 'KeyZ' && !e.repeat) world.useMountSkill();
    if (e.code === 'KeyX' && !e.repeat) world.useWingSkill();
    if (e.code === 'KeyR') world.toggleMount();
    if (e.code === 'KeyV' && !e.repeat) cycleDisplayMode();
    if (e.code === 'KeyT') world.toggleAutoHunt();
    if (e.code === 'KeyB') openModal('bag');
    if (e.code === 'KeyK' && !e.repeat) openQuickSkillEdit();
    if (e.code === 'KeyM') openModal('map');
    if (e.code === 'F8' && isAdminUnlocked() && !e.repeat){e.preventDefault();openModal('admin');}
    if (e.code === 'F2') {
      e.preventDefault();
      const next = ((world.profile.activePreset || 0) + 1) % 3;
      applyLoadoutPreset(world.profile, next);
      pushLootLog(`Đổi nhanh Bộ ${next + 1}`);
      syncHud();
    }
    if (e.code === 'Escape' && activeModalType) closeModal();
  });

  window.addEventListener('blur', () => { if(world){world.keys.clear();world.joyVec={x:0,y:0};} });
  window.addEventListener('keyup', (e) => {
    world.keys.delete(e.code);
  });
}

// Local Studio launch bypasses the login and normal/admin saved-profile flow.
// The selected snapshot is loaded, validated, and applied before the first world load.
async function initLocalStudioRun(preload){
  const banner=$('#title-test-banner');
  if(banner){banner.textContent='CHẠY CỤC BỘ · KHÔNG LƯU TIẾN TRÌNH';banner.classList.remove('hidden');}
  loginCard.innerHTML='<div class="mklv-corner tl"></div><div class="mklv-corner tr"></div><div class="mklv-corner bl"></div><div class="mklv-corner br"></div><div class="panel-header-ornament mklv-panel-head">PHIÊN KIỂM THỬ CỤC BỘ</div><div class="studio-local-title-body"><p id="studio-local-status" role="status">Đang nạp bản đồ và tài nguyên…</p><p id="studio-local-detail"></p><button id="studio-local-start" type="button" class="btn-primary-cinnabar mklv-btn-primary" disabled>Vào game kiểm thử</button><a class="studio-local-back" href="/studio/run.html">← Chọn lại cấu hình</a></div>';
  const status=$('#studio-local-status'),detail=$('#studio-local-detail'),start=$('#studio-local-start');
  const audio=$('#btn-title-audio');
  if(audio)audio.onclick=()=>{sound.setEnabled(!sound.enabled);audio.textContent=sound.enabled?'Nhạc Nền':'Đã Tắt';};
  try{
    if(!enterLocalOfflineMode())throw Error('Chạy Studio chỉ được phép trên máy cục bộ.');
    const config=parseLocalRun();
    let state=null;
    if(config.source!=='base'){
      const r=await fetch('/api/studio/state',{cache:'no-store'});if(!r.ok)throw Error('Không đọc được phiên bản Studio.');state=await r.json();
    }
    const session=createLocalRunSession(state,config);
    const params=new URLSearchParams(location.search);
    const interrealm=config.source==='base'&&params.get('liengioi')==='1';
    const fanDemo=!interrealm&&config.source==='base'&&config.weapon==='fan'&&params.get('demo')==='dao-hoa';
    const steelDemo=!interrealm&&config.source==='base'&&
      ((config.weapon==='sword'&&params.get('demo')==='kiem')||(config.weapon==='blade'&&params.get('demo')==='dao'));
    const vfxDemo=!interrealm&&config.source==='base'&&(steelDemo||params.get('demo')==='vfx');
    if(interrealm)prepareInterrealmProfile(session.profile);
    await preload;
    const terrainErrors=validateRuntimeTerrain(session.project);if(terrainErrors.length)throw Error(terrainErrors[0]);
    await Promise.all(localRunAssets(session).map(loadStudioImage));
    applyStudioProject(session.project);
    setVfxSheetOverrides(session.combat.vfxOverrides);
    if(session.project.content?.presentation){
      const p=applyScreenPresentation(session.content.presentation,{root:document,includeTitle:true});
      sound.bgmVolume=p.bgm/100;sound.sfxVolume=p.sfx/100;sound.syncGains();
    }
    status.textContent=interrealm?'Phiên kiểm thử Liên giới':session.label+' · '+session.map.name;
    detail.textContent=fanDemo?'Đào Hoa Phiến · Bấm ô kỹ năng 1, 2 hoặc 4 để thử hiệu ứng.':REALMS[session.profile.realmIdx].name+' · '+WEAPONS[session.profile.weaponId].name+(interrealm?' · Hồ sơ Liên giới lưu riêng':' · Thuần thục '+config.mastery+' · Hồ sơ mới trong bộ nhớ');
    if(vfxDemo)detail.textContent=WEAPONS[config.weapon].name+' · Bấm ô kỹ năng 1–4 để thử hiệu ứng.';
    start.disabled=false;
    start.onclick=()=>{
      if(start.disabled)return;
      start.disabled=true;
      startGame(session.profile,session,params.get('huongdan')==='1');
      if(fanDemo||vfxDemo){applyAdminPatch(world,{maxSkills:true});syncHud();}
    };
  }catch(e){status.textContent='Không thể chạy thử: '+e.message;status.classList.add('studio-local-error');detail.textContent='Quay lại Studio để kiểm tra hoặc chọn phiên bản khác.';}
}

const loadingOverlay = $('#game-loading-overlay');
const loadingFillEl = $('#loading-fill');
const loadingPctEl = $('#loading-pct');
const loadingStageEl = $('#loading-stage');
let _loadingMaxPct = 0;
let _loadingDone = false;
let _loadingFailed = false;
function updateLoadingProgress(pct, label) {
  if (!loadingOverlay || _loadingDone || _loadingFailed) return;
  const clamped = Math.max(_loadingMaxPct, Math.max(0, Math.min(100, Math.round(Number(pct) || 0))));
  _loadingMaxPct = clamped;
  if (loadingFillEl) loadingFillEl.style.width = `${clamped}%`;
  if (loadingPctEl) loadingPctEl.textContent = `${clamped}%`;
  if (label && loadingStageEl) loadingStageEl.textContent = label;
}
function hideLoadingOverlay() {
  if (!loadingOverlay || _loadingDone) return;
  updateLoadingProgress(100, 'Sẵn sàng bước vào tiên đồ!');
  _loadingDone = true;
  titleScreen.inert=false;
  loadingOverlay.classList.add('is-hidden');
  setTimeout(() => { loadingOverlay.style.display = 'none'; }, 460);
}
$('#btn-retry-assets')?.addEventListener('click',()=>location.reload());

// Apply orientation before loading assets or exposing account/character screens.
let layoutFrame=0;
let layoutSettleTimer=0;
const queueLayout=()=>{cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(syncDisplayLayout);};
const queueViewportTransition=()=>{
  queueLayout();
  clearTimeout(layoutSettleTimer);
  // Một số trình duyệt công bố kích thước cuối sau sự kiện xoay hoặc toàn màn hình.
  layoutSettleTimer=setTimeout(queueLayout,280);
};
window.addEventListener('resize',queueLayout);
window.addEventListener('orientationchange',queueViewportTransition);
window.visualViewport?.addEventListener('resize',queueLayout);
document.addEventListener('fullscreenchange',queueViewportTransition);
document.addEventListener('webkitfullscreenchange',queueViewportTransition);
// Gọi ngay trong lần chạm, trước các bước xác thực bất đồng bộ.
const entryButtons = [
  '#btn-open-login','#btn-auth-submit','#btn-quick-guest','#btn-local-test',
  '#btn-login-local','#btn-auth-local','#btn-local-resume','#btn-confirm-create',
  '#studio-local-start','#btn-continue-game','[data-play-slot]'
].join(',');
document.addEventListener('click',event=>{
  if(!event.target.closest(entryButtons) || !matchMedia('(pointer: coarse)').matches ||
     Math.min(innerWidth,innerHeight)>600 || document.fullscreenElement || document.webkitFullscreenElement)return;
  const root=document.documentElement;
  const enter=root.requestFullscreen || root.webkitRequestFullscreen;
  if(!enter)return;
  try {
    Promise.resolve(enter.call(root)).catch(queueLayout);
  } catch { queueLayout(); }
},true);
syncDisplayLayout();

const showAssetProgress=(pct,label)=>updateLoadingProgress(Math.min(98,pct),label);
let loadDeadline;
const minimumBootArt=preloadGameAssets(showAssetProgress).catch(async ()=>{
  await new Promise(resolve=>setTimeout(resolve,600));
  if(!_loadingFailed)return preloadGameAssets(showAssetProgress);
});
const bootDeadline=new Promise((_,reject)=>{
  loadDeadline=setTimeout(()=>reject(new Error('Tải ảnh quá thời gian.')),25000);
});
const initialAssets=Promise.race([minimumBootArt,bootDeadline])
  .then(() => {
    clearTimeout(loadDeadline);
    updateLoadingProgress(100, 'Sẵn sàng bước vào tiên đồ!');
    applyPixelIcons();
    const existing = isLocalStudioRun?null:loadProfile();
    if (existing && $('#saved-meta-text')) {
      const st = computeStats(existing);
      $('#saved-meta-text').innerHTML = `<img class="px-icon xs" src="${getUiIconUrl('sword')}" alt="" /> Lực Chiến ${st.cp} · <img class="px-icon xs" src="${getUiIconUrl('jade')}" alt="" /> ${existing.jade} Linh Ngọc`;
    }
    syncHud();
    setTimeout(hideLoadingOverlay, 240);
  })
  .catch(err => {
    clearTimeout(loadDeadline);
    _loadingFailed=true;
    console.error('[preloadGameAssets]',err);
    loadingStageEl.textContent='Chưa tải được hình ảnh cần thiết để vào game.';
    loadingPctEl.textContent='';
    $('#btn-retry-assets').classList.remove('hidden');
    throw new Error('Chưa tải được hình ảnh cần thiết để vào game.');
  });

if(isLocalStudioRun)initLocalStudioRun(initialAssets);
else {
  initialAssets.catch(()=>{});
  initOnboarding();
  if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('create')==='1'){
    loginCard?.classList.add('hidden');
    $('#auth-card')?.classList.add('hidden');
    createCard?.classList.remove('hidden');
    titleScreen?.classList.add('creating-mode');
    $('.title-logo-wrap')?.classList.add('compact-logo');
  }
}
