import {costumeFrame,COSTUME_MATERIALS} from './gearCostume.js';
import { dashPoseAmount, selectFlightFrame, selectFlightTransferFrame, selectPlayerAction,
  stepBodyBlend, stepFlightLift } from './playerActions.js';
import { drawFlightTransferVfx } from './flightTransferVfx.js';
import { resolveStarterCharacter } from './starterCharacters.js';
// Procedural + Gemini Pixel-Art Sprite & Scene Renderer
import { gameAssets } from './assets.js';
import { getArchetypeSprite, tryGetCustomMonsterImage } from './archetypeSprites.js';
import { WEAPONS } from './data.js';
import { drawMountInWorld, drawWingsInWorld, getMountMetrics } from './itemArt.js';
import {getAppearanceImage,drawWeaponRarityAura} from './weaponAppearance.js';
import { getWeaponLevelSprite, getWeaponLevelInfo } from './weaponLevels.js';
import { renderWeaponVFX } from './weaponVfx.js';
import { computeBowBasicPose, drawBowBasicVisual } from './bowVfx.js';

const spriteCache = new Map();
// Cache sprite đã áp dụng ctx.filter (áo đỏ/đen/tint) để không phải chạy filter mỗi frame gây tụt FPS
const _filteredSpriteCache = new WeakMap();
function getFilteredSprite(img, filterStr) {
  if (!filterStr || !img || typeof document === 'undefined') return img;
  const w = img.naturalWidth || img.width || 0;
  const h = img.naturalHeight || img.height || 0;
  if (!w || !h) return img;
  let byFilter = _filteredSpriteCache.get(img);
  if (!byFilter) {
    byFilter = new Map();
    _filteredSpriteCache.set(img, byFilter);
  }
  const cached = byFilter.get(filterStr);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return img;
  g.imageSmoothingEnabled = false;
  g.filter = filterStr;
  g.drawImage(img, 0, 0, w, h);
  byFilter.set(filterStr, c);
  return c;
}

function makeOffscreen(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  drawFn(g, w, h);
  return c;
}

function px(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

const ROBE_PALETTES = {
  jade: { main: '#1e6e78', light: '#35a6ad', trim: '#e6be6a', sash: '#c23f35' },
  crimson: { main: '#8a2a24', light: '#c44237', trim: '#f2cc72', sash: '#255c6e' },
  obsidian: { main: '#242938', light: '#3e4763', trim: '#b47cff', sash: '#992c3e' }
};

export function drawTitleBackground(ctx, w, h, t) {
  // Deep moonlit sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#04101d');
  sky.addColorStop(0.5, '#0b243b');
  sky.addColorStop(0.75, '#133a54');
  sky.addColorStop(1, '#071826');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Pixel stars
  for (let i = 0; i < 36; i++) {
    const sx = ((i * 97) % w);
    const sy = ((i * 53) % Math.floor(h * 0.45));
    const twinkle = (Math.sin(t * 2.2 + i) + 1) * 0.5;
    ctx.fillStyle = `rgba(255, 244, 204, ${0.25 + twinkle * 0.65})`;
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Giant pixel full moon
  const mx = w * 0.52;
  const my = h * 0.25;
  const mr = Math.min(w, h) * 0.16;
  ctx.fillStyle = 'rgba(255, 240, 185, 0.14)';
  ctx.beginPath();
  ctx.arc(mx, my, mr * 1.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fae7b0';
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#edd28e';
  ctx.fillRect(mx - mr * 0.4, my - mr * 0.2, 8, 6);
  ctx.fillRect(mx + mr * 0.15, my + mr * 0.15, 10, 5);

  // Orbiting golden weapon wheel around moon
  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(t * 0.28);
  ctx.strokeStyle = 'rgba(230, 188, 96, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, mr * 1.28, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bx = Math.cos(a) * mr * 1.28;
    const by = Math.sin(a) * mr * 1.28;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(a + Math.PI / 2);
    px(ctx, -2, -9, 4, 14, '#ffe294');
    px(ctx, -4, 3, 8, 2, '#c78c36');
    ctx.restore();
  }
  ctx.restore();

  // Distant mountain silhouettes & waterfall
  ctx.fillStyle = '#0c2334';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.6);
  ctx.lineTo(w * 0.22, h * 0.42);
  ctx.lineTo(w * 0.48, h * 0.54);
  ctx.lineTo(w * 0.78, h * 0.38);
  ctx.lineTo(w, h * 0.52);
  ctx.lineTo(w, h * 0.7);
  ctx.lineTo(0, h * 0.7);
  ctx.closePath();
  ctx.fill();

  // Waterfall glow on right mountain
  const wfX = w * 0.76;
  const wfY = h * 0.44;
  px(ctx, wfX, wfY, 10, h * 0.22, 'rgba(130, 232, 240, 0.45)');
  px(ctx, wfX + 2 + Math.sin(t * 9) * 1.5, wfY + ((t * 45) % 30), 4, 12, '#d8ffff');

  // Pagoda silhouette on left cliff
  const pgX = w * 0.14;
  const pgY = h * 0.47;
  for (let tier = 0; tier < 3; tier++) {
    const tw = 44 - tier * 8;
    const ty = pgY - tier * 18;
    px(ctx, pgX - tw / 2, ty, tw, 5, '#191b26');
    px(ctx, pgX - tw / 2 - 4, ty + 3, tw + 8, 3, '#c79646');
    px(ctx, pgX - tw * 0.32, ty + 5, tw * 0.64, 13, '#101b29');
    // Glowing red lantern
    px(ctx, pgX - 2, ty + 8, 4, 5, '#ff5947');
  }

  // Water & moon reflection
  const waterY = h * 0.65;
  ctx.fillStyle = '#071b2c';
  ctx.fillRect(0, waterY, w, h - waterY);
  for (let i = 0; i < 14; i++) {
    const ry = waterY + 6 + i * 11;
    const rw = Math.max(10, 56 - i * 3 + Math.sin(t * 3 + i) * 6);
    ctx.fillStyle = `rgba(250, 231, 176, ${0.26 - i * 0.015})`;
    ctx.fillRect(mx - rw / 2, ry, rw, 2);
  }

  // Plum blossom branch top-left
  ctx.strokeStyle = '#331d1b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.quadraticCurveTo(56, 72, 92, 42);
  ctx.stroke();
  const blossoms = [[24, 58], [46, 65], [64, 54], [82, 44], [38, 48]];
  blossoms.forEach(([bx, by], idx) => {
    const sway = Math.sin(t * 1.8 + idx) * 1.5;
    px(ctx, bx + sway, by, 6, 6, '#e65567');
    px(ctx, bx + 2 + sway, by + 2, 2, 2, '#ffd6de');
  });
}

// Reuse the actual forward-facing sprite, crop to its head and shoulders at point sampling.
export function drawHudPortrait(ctx,opts={},size=44) {
  ctx.save();ctx.clearRect(0,0,size,size);ctx.imageSmoothingEnabled=false;
  const packKey = opts.characterId && gameAssets.playerSide?.[opts.characterId]
    ? opts.characterId
    : (opts.gender==='male'?'male':'female');
  const frame=gameAssets.playerSide?.[packKey]?.idleDown?.[0];
  if(frame?.width&&frame?.height){
    const crop=Math.round(Math.min(frame.width,frame.height)*.63);
    const sx=Math.round((frame.width-crop)/2);
    const sy=Math.round(frame.height*.045);
    const portraitFilter = opts.robe === 'crimson'
      ? 'hue-rotate(140deg) saturate(1.25)'
      : opts.robe === 'obsidian'
        ? 'saturate(0.3) brightness(0.75)'
        : '';
    const cachedFrame = portraitFilter ? getFilteredSprite(frame, portraitFilter) : frame;
    ctx.drawImage(cachedFrame,sx,sy,crop,crop,0,0,size,size);
  }else{
    drawCharacterSprite(ctx,size/2,size*.69,{...opts,showWeapon:false,dirMode:'down',scale:size/38});
  }
  ctx.restore();
}

const characterVerticalBounds = new WeakMap();
const tailoredCharacterFrames = new WeakMap();

function getCharacterVerticalBounds(frame) {
  const cached = characterVerticalBounds.get(frame);
  if (cached) return cached;
  const {width, height} = frame;
  const pixels = frame.getContext('2d').getImageData(0, 0, width, height).data;
  let top = 0;
  let bottom = height;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] < 128) continue;
    top = Math.floor((i - 3) / (4 * width));
    break;
  }
  for (let i = pixels.length - 1; i >= 3; i -= 4) {
    if (pixels[i] < 128) continue;
    bottom = Math.floor((i - 3) / (4 * width)) + 1;
    break;
  }
  const bounds = {top, bottom};
  characterVerticalBounds.set(frame, bounds);
  return bounds;
}

function tailorCharacterFrame(frame, source, robeWidth) {
  let variants = tailoredCharacterFrames.get(frame);
  if (!variants) tailoredCharacterFrames.set(frame, variants = new Map());
  if (variants.has(robeWidth)) return variants.get(robeWidth);

  const {width, height} = source;
  const {top, bottom} = getCharacterVerticalBounds(source);
  const shoulder = top + (bottom - top) * 0.42;
  const waist = top + (bottom - top) * 0.66;
  const firstRow = Math.ceil(shoulder);
  const tailored = document.createElement('canvas');
  tailored.width = width;
  tailored.height = height;
  const g = tailored.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(frame, 0, 0, width, firstRow, 0, 0, width, firstRow);
  // Taper below the shoulders while retaining the face and the vertical animation.
  for (let y = firstRow; y < bottom; y++) {
    const t = Math.min(1, (y - shoulder) / (waist - shoulder));
    const rowWidth = Math.round(width * (1 - (1 - robeWidth) * t * t * (3 - 2 * t)));
    const left = Math.round((width - rowWidth) / 2);
    g.drawImage(frame, 0, y, width, 1, left, y, rowWidth, 1);
  }
  if (bottom < height) {
    g.drawImage(frame, 0, bottom, width, height-bottom, 0, bottom, width, height-bottom);
  }
  variants.set(robeWidth, tailored);
  return tailored;
}

function drawBlendedBody(ctx, motion, blend, body, baseline) {
  const {from,mix} = blend;
  const canvas = motion.bodyCanvas ||= document.createElement('canvas');
  const width = Math.ceil(Math.max(from.width,body.width)) + 2;
  const ground = Math.ceil(Math.max(from.foot,body.foot)) + 1;
  const height = ground + Math.ceil(Math.max(from.height-from.foot,body.height-body.foot)) + 1;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const layer = canvas.getContext('2d');
  layer.clearRect(0,0,width,height);
  layer.imageSmoothingEnabled = false;
  // Add premultiplied layers so pixels shared by both poses stay opaque.
  layer.globalCompositeOperation = 'lighter';
  for (const [frame,opacity] of [[from,1-mix],[body,mix]]) {
    layer.save();
    layer.globalAlpha = opacity;
    layer.translate(width/2,ground);
    layer.scale(frame.flip,1);
    layer.drawImage(frame.image,-frame.width/2,-frame.foot,frame.width,frame.height);
    layer.restore();
  }
  ctx.drawImage(canvas,-width/2,baseline-ground);
}

export function drawCharacterSprite(ctx, x, y, opts = {}) {
  const {
    hat = 'bamboo',
    robe = 'jade',
    gender = 'female',
    characterId = '',
    weapon = 'sword',
    walkPhase = 0,
    facing = 1,
    dirMode = 'right',
    aimAngle = 0,
    isMoving = false,
    meditating = false,
    attacking = 0,
    hitFlash = false,
    defeatProgress = 0,
    alpha = 1,
    tintOnly = null,
    mountId = null,
    mountLv = 1,
    mountSkin = null,
    wingId = null,
    wingLv = 1,
    wingSkin = null,
    wingAction = {},
    scale = 2,
    heightScale = 1,
    showWeapon = true,
    weaponStowed = false,
    weaponSide = null,
    weaponLevel = 1,
    weaponAppearance = null,
    enhanceLv = 0,
    bowBasic = null,
    costumeLook = null,
    poseMotion = null,
    poseTime = 0,
    dashSeconds = 0,
    dashAngle = aimAngle,
    flightCastDirection = null,
    spritePack = null
  } = opts;

  const weaponVisible = showWeapon && !tintOnly && !defeatProgress && !!WEAPONS[weapon];
  const follower = (rideX = 0, rideY = 0, bob = 0, front = false) => {
    if (!weaponVisible) return;
    if (weaponStowed && attacking <= 0.04) {
      if (weapon === 'fist') {
        drawSheathedWeapon(ctx, weapon, {rideX,rideY,bob,scale,facing,dirMode,weaponLevel,weaponAppearance,walkPhase,front});
        return;
      }
      if ((dirMode === 'up') === front) drawSheathedWeapon(ctx, weapon, {rideX,rideY,bob,scale,facing,dirMode,weaponLevel,weaponAppearance,walkPhase});
      return;
    }
    if (weapon === 'fist') {
      drawFollowingWeapon(ctx, weapon, { rideX, rideY, bob, scale, facing, dirMode, walkPhase, isMoving, aimAngle, attacking, weaponSide, weaponLevel, weaponAppearance, enhanceLv, bowBasic, front });
      return;
    }
    const drawFront = attacking > 0.04 || dirMode === 'up';
    if (drawFront !== front) return;
    drawFollowingWeapon(ctx, weapon, { rideX, rideY, bob, scale, facing, dirMode, walkPhase, isMoving, aimAngle, attacking, weaponSide, weaponLevel, weaponAppearance, enhanceLv, bowBasic });
  };

  const sidePack = spritePack || (gameAssets.ready && gameAssets.playerSide
    ? (characterId && gameAssets.playerSide[characterId]
        ? gameAssets.playerSide[characterId]
        : (gender === 'male' ? gameAssets.playerSide.male : gameAssets.playerSide.female))
    : null);

  if (sidePack) {
    const isDefeated = defeatProgress > 0;
    const isDown = !isDefeated && dirMode === 'down';
    const isUp = !isDefeated && dirMode === 'up';
    const useDownSprite = isDown && Boolean(sidePack.idleDown);
    const useUpSprite = isUp && Boolean(sidePack.idleUp);
    const action=selectPlayerAction(sidePack.actions,{defeatProgress,hitFlash,attacking,meditating,walkPhase,facing,
      transitions:sidePack.transitions,motion:poseMotion,now:poseTime});
    const activeMount = isDefeated ? null : mountId;
    const activeWing = isDefeated ? null : wingId;
    let flightLift = activeMount ? 1 : 0;
    let visibleMount = activeMount ? {id:activeMount, level:mountLv, skin:mountSkin} : null;
    if (poseMotion) {
      if (isDefeated) {
        poseMotion.flightTime = undefined;
        poseMotion.flightContactTime = undefined;
        poseMotion.flightMount = null;
        poseMotion.landingDust = null;
      } else {
        flightLift = stepFlightLift(poseMotion,Boolean(activeMount),poseTime);
        if (activeMount || flightLift === 0) poseMotion.flightMount = visibleMount;
        visibleMount = poseMotion.flightMount;
      }
    }
    const airPose = flightLift >= .5;
    const airCasting = airPose && attacking > .2;
    const airDirection = airCasting && flightCastDirection ? flightCastDirection : dirMode;
    const transferFrame = !action && attacking<=0
      ? selectFlightTransferFrame(sidePack.flightTransfer,airDirection,poseMotion,poseTime)
      : null;
    const flightFrame = transferFrame || (airPose && !action ? selectFlightFrame(sidePack.flight,airDirection,walkPhase,airCasting) : null);
    const flipX = action?.flip ?? (flightFrame ? (airDirection === 'left' ? -1 : 1) :
      (useDownSprite || useUpSprite) ? 1 : (facing < 0 ? -1 : 1));
    const showWingInFront = flightFrame ? airDirection === 'up' : isUp;

    let spriteImg = useUpSprite ? sidePack.idleUp[0] : (useDownSprite ? sidePack.idleDown[0] : sidePack.idle[0]);
    let soulLiftY = 0;
    let frameAlpha = alpha;

    if (action) {
      spriteImg=action.frame;
      frameAlpha=alpha*action.opacity;
    } else if (flightFrame) {
      spriteImg = flightFrame;
    } else if (isDefeated) {
      if (defeatProgress >= 0.56) {
        spriteImg = sidePack.defeat[5];
        const soulT = Math.min(1, (defeatProgress - 0.56) / 0.44);
        soulLiftY = soulT * 26;
        frameAlpha = alpha * Math.max(0.15, 1 - soulT * 0.85);
      } else {
        const idx = Math.min(4, Math.floor((defeatProgress / 0.56) * 5));
        spriteImg = sidePack.defeat[idx];
      }
    } else if (hitFlash) {
      spriteImg = sidePack.hit || sidePack.defeat[0];
    } else if (attacking > 0) {
      const idx = Math.min(2, Math.floor((1 - attacking) * 3));
      spriteImg = useUpSprite && sidePack.attackUp ? sidePack.attackUp[idx] : (useDownSprite && sidePack.attackDown ? sidePack.attackDown[idx] : sidePack.attack[idx]);
    } else if (isMoving && !airPose) {
      const seq = useUpSprite && sidePack.moveUp ? sidePack.moveUp : (useDownSprite && sidePack.moveDown ? sidePack.moveDown : sidePack.move);
      const idx = Math.floor(Math.abs(walkPhase) * ((useDownSprite || useUpSprite) ? 1.25 : 1.45)) % seq.length;
      spriteImg = seq[idx];
    } else {
      const seq = useUpSprite && sidePack.idleUp ? sidePack.idleUp : (useDownSprite && sidePack.idleDown ? sidePack.idleDown : sidePack.idle);
      const idx = Math.floor(Math.abs(walkPhase) * 0.85) % seq.length;
      spriteImg = seq[idx];
    }

    const hTarget = (action?.size || (isDefeated ? 39 : 33)) * scale;
    const wTarget = hTarget * (spriteImg.width / spriteImg.height);
    const mountDir = useUpSprite ? 'up' : (useDownSprite ? 'down' : (flipX < 0 ? 'left' : 'right'));
    const mountMetrics = visibleMount ? getMountMetrics(visibleMount.id, mountDir, walkPhase, isMoving) : null;
    const bob = isDefeated
      ? 0
      : action?.pose==='meditate-transition' || transferFrame
        ? 0
      : meditating
        ? Math.sin(walkPhase * 0.5) * (sidePack.actions?0.65:2.5)
        : isMoving
          ? Math.abs(Math.sin(walkPhase)) * 1.6
          : 0;
    const rideX = (mountMetrics?.saddleX || 0) * flightLift;
    const rideY = (mountMetrics?.saddleY || 0) * flightLift;
    const footBob = bob * (1-flightLift);
    if (poseMotion) poseMotion.rideY = rideY;
    const lunge = !isDefeated && attacking > 0 ? Math.sin(attacking*Math.PI) * (1-flightLift) : 0;
    const lungeX = Math.cos(aimAngle) * lunge * 12;
    const lungeY = Math.sin(aimAngle) * lunge * 10;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = frameAlpha;
    const front = sidePack.idleDown?.[0];
    const groundY = front ? 17-(1-getCharacterVerticalBounds(front).bottom/front.height)*33*scale : 13;
    if (!tintOnly && !isDefeated && poseMotion) {
      drawFlightTransferVfx(ctx,poseMotion,poseTime,Math.round(x),Math.round(y)+groundY,aimAngle,scale/2);
    }
    ctx.translate(Math.round(x + lungeX), Math.round(y + lungeY));

    if (!tintOnly) {
      if (flightLift < 1) {
        ctx.save();
        ctx.globalAlpha *= 1-flightLift;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.ellipse(0, 13, 17, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (visibleMount && flightLift > 0) {
        ctx.save();
        const swordScale = .22+.78*flightLift;
        ctx.translate(0,8*(1-flightLift));
        ctx.scale(swordScale,swordScale);
        drawMountInWorld(ctx,visibleMount.id,walkPhase,isMoving,mountDir,aimAngle,visibleMount.level,visibleMount.skin);
        ctx.restore();
      }

      if (!isDefeated && !meditating) {
        const wColor = (WEAPONS[weapon] && WEAPONS[weapon].color) || '#7ef9ff';
        ctx.save();
        ctx.translate(0,13+7*flightLift);
        ctx.rotate(aimAngle);
        ctx.strokeStyle = isMoving ? wColor : 'rgba(126, 249, 255, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0,0,16+9*flightLift,-0.45,0.45);
        ctx.stroke();
        ctx.fillStyle = wColor;
        ctx.beginPath();
        ctx.moveTo(20+9*flightLift,0);
        ctx.lineTo(14+9*flightLift,-3.2);
        ctx.lineTo(14+9*flightLift,3.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (meditating && !isDefeated) {
        const pulse = 0.7 + Math.sin(walkPhase * 2) * 0.25;
        ctx.strokeStyle = `rgba(71, 228, 207, ${pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 12, 23, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
        if(action?.pose==='meditate'){
          ctx.save(); ctx.fillStyle=WEAPONS[weapon]?.color||'#85f1dc';
          for(let i=0;i<6;i++){const a=walkPhase*.4+i*Math.PI/3; const lift=(walkPhase*2+i*7)%22;ctx.globalAlpha=.3+.25*Math.sin(a);ctx.fillRect(Math.round(Math.cos(a)*22),Math.round(11+Math.sin(a)*7-lift),2,2);}
          ctx.restore();
        }
      }

      if (activeWing && !showWingInFront) {
        ctx.save();
        ctx.translate(rideX, rideY - 2*flightLift - footBob - 4);
        drawWingsInWorld(ctx, activeWing, walkPhase, isMoving, mountDir, wingLv, {...wingAction,attacking},wingSkin);
        ctx.restore();
      }
    }

    follower(rideX, rideY, footBob);
    ctx.save();
    ctx.translate(rideX, rideY - soulLiftY);

    let sideFilter = '';
    if (tintOnly) {
      sideFilter = tintOnly;
    } else if (hitFlash) {
      sideFilter = 'brightness(1.35) sepia(0.35) hue-rotate(-30deg)';
    } else if (!costumeLook && robe === 'crimson') {
      sideFilter = 'hue-rotate(140deg) saturate(1.25)';
    } else if (!costumeLook && robe === 'obsidian') {
      sideFilter = 'saturate(0.3) brightness(0.75)';
    }

    const starter = resolveStarterCharacter(characterId, gender);
    // Every starter pack uses its own front idle frame as the size and ground reference.
    const alignPose = front && (!isDefeated || action);
    const footBaselineOffset = isDefeated && !alignPose ? 19 : 17;
    const prone = isDefeated && (action ? spriteImg===sidePack.actions.prone : defeatProgress>=.45);
    const pose = prone ? 'prone' : action?.pose || 'idle';
    const bodyDirection = flightFrame ? airDirection : dirMode;
    const dressed=costumeFrame(spriteImg,costumeLook,characterId||gender,pose,bodyDirection==='left'?'right':bodyDirection);
    const robeWidth = isDefeated ? 1 : starter.robeWidth;
    const tailored = robeWidth === 1 ? dressed : tailorCharacterFrame(dressed, spriteImg, robeWidth);
    const drawImg = sideFilter ? getFilteredSprite(tailored, sideFilter) : tailored;
    const footY = footBaselineOffset - footBob;
    if (alignPose) {
      const frame = action || flightFrame ? front : useUpSprite ? sidePack.idleUp[0] : useDownSprite ? front : sidePack.idle[0];
      const frontBounds = getCharacterVerticalBounds(front);
      const bounds = getCharacterVerticalBounds(frame);
      const frontVisible = (frontBounds.bottom - frontBounds.top) / front.height;
      const visible = (bounds.bottom - bounds.top) / frame.height;
      const directionScale = frontVisible / visible;
      const baseHeight = 33 * scale;
      const drawHeight = baseHeight * heightScale * directionScale;
      const drawWidth = baseHeight * directionScale * spriteImg.width / spriteImg.height;
      const baseline = groundY - footBob;
      const foot = drawHeight * getCharacterVerticalBounds(spriteImg).bottom / spriteImg.height;
      const dash = action ? 0 : dashPoseAmount(dashSeconds);
      if (dash > 0) {
        ctx.translate(0,baseline);
        ctx.rotate(.19*dash*Math.cos(dashAngle));
        ctx.scale(1+.05*dash,1-.09*dash);
        ctx.translate(0,-baseline);
      }
      const body = {image:drawImg,width:drawWidth,height:drawHeight,foot,flip:flipX,
        direction:bodyDirection,mode:action ? 'special' : transferFrame ? 'transfer' : (flightFrame ? airCasting : attacking>0) ?
          'cast' : airPose ? 'flight' : 'locomotion'};
      const blend = poseMotion && stepBodyBlend(poseMotion,body,poseTime);
      if (blend) {
        drawBlendedBody(ctx,poseMotion,blend,body,baseline);
      } else {
        ctx.scale(flipX,1);
        ctx.drawImage(drawImg,-drawWidth/2,baseline-foot,drawWidth,drawHeight);
      }
    } else {
      ctx.scale(flipX,1);
      const drawHeight = isDefeated ? hTarget : hTarget * heightScale;
      const heightOffset = drawHeight === hTarget ? 0 :
        (drawHeight - hTarget) * getCharacterVerticalBounds(spriteImg).bottom / spriteImg.height;
      ctx.drawImage(drawImg,-wTarget/2,-hTarget+footY-heightOffset,wTarget,drawHeight);
    }

    ctx.restore();
    if (!tintOnly && activeWing && showWingInFront) {
      ctx.save();
      ctx.translate(rideX, rideY - 2*flightLift - footBob + 7);
      drawWingsInWorld(ctx, activeWing, walkPhase, isMoving, mountDir, wingLv, {...wingAction,attacking},wingSkin);
      ctx.restore();
    }
    follower(rideX, rideY, footBob, true);
    ctx.restore();
    return;
  }

  if (gameAssets.ready && (gameAssets.heroDirs || gameAssets.hero)) {
    const dirs = gameAssets.heroDirs;
    let spriteImg = gameAssets.hero;
    let flipX = facing;
    let lean = 0;

    if (dirs) {
      if (dirMode === 'down') {
        spriteImg = dirs.down;
        flipX = isMoving && Math.sin(walkPhase) < 0 ? -1 : 1;
      } else if (dirMode === 'up') {
        spriteImg = dirs.up;
        flipX = isMoving && Math.sin(walkPhase) < 0 ? -1 : 1;
      } else if (dirMode === 'left') {
        spriteImg = isMoving && Math.sin(walkPhase) < 0 ? dirs.rightB : dirs.rightA;
        flipX = -1;
        lean = isMoving ? -0.06 : 0;
      } else {
        spriteImg = isMoving && Math.sin(walkPhase) < 0 ? dirs.rightB : dirs.rightA;
        flipX = 1;
        lean = isMoving ? 0.06 : 0;
      }
    }

    const hTarget = 27 * scale;
    const wTarget = hTarget * (spriteImg.width / spriteImg.height);
    const mountMetrics = mountId ? getMountMetrics(mountId, dirMode, walkPhase, isMoving) : null;
    const bob = meditating
      ? Math.sin(walkPhase * 0.5) * 2.5
      : mountMetrics
        ? mountMetrics.bob
        : isMoving
          ? Math.abs(Math.sin(walkPhase)) * 3.2
          : Math.sin(walkPhase * 0.35) * 0.8;
    const rideX = mountMetrics ? mountMetrics.saddleX : 0;
    const rideY = mountMetrics ? mountMetrics.saddleY : 0;
    const lungeX = attacking > 0 ? Math.cos(aimAngle) * Math.sin(attacking * Math.PI) * 7 : 0;
    const lungeY = attacking > 0 ? Math.sin(aimAngle) * Math.sin(attacking * Math.PI) * 7 : 0;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(x + lungeX), Math.round(y + lungeY));

    if (!tintOnly) {
      if (mountId) {
        drawMountInWorld(ctx, mountId, walkPhase, isMoving, dirMode, aimAngle, mountLv, mountSkin);
      } else {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.ellipse(0, hTarget * 0.34, wTarget * 0.32, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle directional aim chevron at feet (helps see 360° orientation clearly)
      const wColor = (WEAPONS[weapon] && WEAPONS[weapon].color) || '#7ef9ff';
      ctx.save();
      ctx.translate(0, mountId ? 20 : hTarget * 0.34);
      ctx.rotate(aimAngle);
      ctx.strokeStyle = isMoving ? wColor : 'rgba(126, 249, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, mountId ? 26 : 17, -0.45, 0.45);
      ctx.stroke();
      ctx.fillStyle = wColor;
      ctx.beginPath();
      ctx.moveTo(mountId ? 30 : 21, 0);
      ctx.lineTo(mountId ? 24 : 15, -3.5);
      ctx.lineTo(mountId ? 24 : 15, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Meditating lotus ring
      if (meditating) {
        const pulse = 0.7 + Math.sin(walkPhase * 2) * 0.25;
        ctx.strokeStyle = `rgba(71, 228, 207, ${pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, hTarget * 0.32, 24, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Wings behind body (when not facing up)
      if (wingId && dirMode !== 'up') {
        ctx.save();
        ctx.translate(rideX, rideY - (mountId ? 2 : bob));
        drawWingsInWorld(ctx, wingId, walkPhase, isMoving, dirMode, wingLv, {...wingAction,attacking},wingSkin);
        ctx.restore();
      }

    }

    follower(rideX, rideY, bob);
    ctx.save();
    ctx.translate(rideX, rideY);
    ctx.rotate(lean);
    ctx.scale(flipX, 1);
    let heroFilter = '';
    if (tintOnly) {
      heroFilter = tintOnly;
    } else if (robe === 'crimson') {
      heroFilter = 'hue-rotate(155deg) saturate(1.15)';
    } else if (robe === 'obsidian') {
      heroFilter = 'saturate(0.35) brightness(0.8)';
    }

    const drawHero = heroFilter ? getFilteredSprite(spriteImg, heroFilter) : spriteImg;
    ctx.drawImage(drawHero,-wTarget/2,mountId?-hTarget+17:-hTarget*.65-bob,wTarget,hTarget);
    ctx.restore();

    follower(rideX, rideY, bob, true);

    // Wings in front of body when facing up (away from camera)
    if (!tintOnly && wingId && dirMode === 'up') {
      ctx.save();
      ctx.translate(rideX, rideY - (mountId ? 2 : bob));
      drawWingsInWorld(ctx, wingId, walkPhase, isMoving, dirMode, wingLv, {...wingAction,attacking},wingSkin);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  const material=costumeLook&&COSTUME_MATERIALS[costumeLook.element];
  const pal = material?{main:material.shade[1],light:material.shade[2],trim:material.trim,sash:material.shade[0]}:ROBE_PALETTES[robe] || ROBE_PALETTES.jade;
  const bob = meditating ? Math.sin(walkPhase * 0.5) * 1.5 : Math.abs(Math.sin(walkPhase)) * 1.5;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if(mountId && !defeatProgress){drawMountInWorld(ctx,mountId,walkPhase,isMoving,dirMode,aimAngle,mountLv,mountSkin);ctx.translate(0,-26-Math.sin(walkPhase*.75)*2.8);}

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 12 * scale * 0.5, 8 * scale * 0.5, 3.5 * scale * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Meditating lotus aura
  if (meditating) {
    const pulse = 0.7 + Math.sin(walkPhase * 2) * 0.25;
    ctx.strokeStyle = `rgba(62, 216, 197, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 8, 18, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  follower(0, 0, bob);
  ctx.save();
  ctx.scale(facing * scale, scale);

  // Legs / boots
  const step = meditating || mountId ? 0 : Math.sin(walkPhase) * 2;
  px(ctx, -4, 4 + step * 0.4, 3, 5, '#191f2b');
  px(ctx, 1, 4 - step * 0.4, 3, 5, '#191f2b');

  // Robe body
  px(ctx, -5, -5 - bob, 10, 10, pal.main);
  px(ctx, -4, -4 - bob, 8, 8, pal.light);
  px(ctx, -5, 1 - bob, 10, 2, pal.sash); // sash
  px(ctx, -1, -4 - bob, 2, 9, pal.trim); // front trim

  // Head
  px(ctx, -3.5, -11 - bob, 7, 6, '#f6d2b5');
  // Hair
  px(ctx, -4, -12 - bob, 8, 3, '#1e202b');
  if (gender === 'female') {
    px(ctx, -4.5, -10 - bob, 1.5, 5, '#1e202b');
    px(ctx, 3, -10 - bob, 1.5, 5, '#1e202b');
  }
  // Eyes
  px(ctx, 0.5, -9 - bob, 1, 1.5, '#182030');
  px(ctx, 2.2, -9 - bob, 1, 1.5, '#182030');

  // Headgear
  if (hat === 'bamboo') {
    px(ctx, -8, -13 - bob, 16, 2, '#b9934c');
    px(ctx, -5, -15 - bob, 10, 2, '#d8b468');
    px(ctx, -2, -16 - bob, 4, 1, '#f0d58c');
  } else if (hat === 'topknot') {
    px(ctx, -2, -15 - bob, 4, 3, '#1e202b');
    px(ctx, -1, -16 - bob, 2, 2, '#53e6d6');
  } else if (hat === 'fox') {
    px(ctx, -4, -15 - bob, 2, 3, '#d64538');
    px(ctx, 2, -15 - bob, 2, 3, '#d64538');
    px(ctx, -2, -13 - bob, 4, 2, '#f5d27a');
  }

  ctx.restore();
  follower(0, 0, bob, true);
  ctx.restore();
}

// Safe-zone carry is presentation only, never a combat/collider/save flag.
export function shouldStowWeapon(zone, fighting = false) {
  return !!(zone?.safe || zone?.isSafeZone) && !zone?.arena && (!zone?.instance || zone?.garden) && !fighting;
}

// Fixed shoulder/hip anchors. Only X-mirror; no idle orbit, glow or trail.
export function sheathedWeaponPose(weapon, o = {}) {
  const unit = (o.scale || 2) / 2;
  const side = o.dirMode === 'up' ? 1 : o.dirMode === 'down' ? -1 : (o.facing < 0 ? 1 : -1);
  const small = ['fist','claw','fan','brush'].includes(weapon);
  const long = ['staff','spear','scythe','banner'].includes(weapon);
  const sword = weapon === 'sword' || weapon === 'blade';
  if (weapon === 'bow' && o.dirMode === 'up') {
    return {
      x: (o.rideX || 0) + 12 * unit,
      y: (o.rideY || 0) - (o.bob || 0) - 17 * unit,
      size: 48 * unit,
      angle: 0.05,
      fallbackAngle: 0.15,
      flipX: 1,
      layer: 'front'
    };
  }
  return {
    x: (o.rideX || 0) + side * (small ? 17 : 19) * unit,
    y: (o.rideY || 0) - (o.bob || 0) - (small ? 7 : 17) * unit,
    size: (small ? 28 : long ? 56 : weapon === 'zither' ? 41 : 48) * unit,
    angle: sword ? Math.PI + .08 : long ? -.10 : .05,
    fallbackAngle: sword ? Math.PI + .26 : long ? -.28 : .15,
    flipX: side,
    layer: o.dirMode === 'up' ? 'front' : 'back'
  };
}

export function drawSheathedWeapon(ctx, weapon, o = {}) {
  if (!WEAPONS[weapon]) return;
  if (weapon === 'fist') {
    drawWornFistGauntlets(ctx, o, true);
    return;
  }
  const p = sheathedWeaponPose(weapon,o),look=o.weaponAppearance;
  if(look)p.size*=look.size;
  const image = getAppearanceImage(look) || getWeaponLevelSprite(weapon,look?.level||o.weaponLevel || 1) || gameAssets.weaponSprites?.[weapon];
  ctx.save();
  ctx.translate(Math.round(p.x),Math.round(p.y));
  ctx.scale(p.flipX,1);
  ctx.rotate(image ? p.angle : p.fallbackAngle);
  ctx.imageSmoothingEnabled = false;
  if (image) ctx.drawImage(image,-p.size/2,-p.size/2,p.size,p.size);
  else { ctx.scale(p.size/24,p.size/24); ctx.translate(0,3); drawMiniWeapon(ctx,weapon); }
  ctx.restore();
  if(look){ctx.save();ctx.translate(p.x,p.y);drawWeaponRarityAura(ctx,look,{size:p.size,time:(o.walkPhase||0)*.55,stowed:true});ctx.restore();}
}

// Weapon is a separate world-space companion, not part of the character sprite.
export function weaponFollowPose(weapon, o) {
  if (weapon === 'bow' && (o.attacking || 0) > 0.04) {
    return computeBowBasicPose(o);
  }
  const unit=o.scale/2;
  const side=o.weaponSide ?? (o.dirMode==='down'||o.dirMode==='up'?(Math.cos(o.aimAngle)<0?-1:1):-o.facing);
  const phase=o.walkPhase;
  const t=Math.max(0,Math.min(1,o.attacking||0));
  const strike=Math.sin(t*Math.PI);
  const travel=strike*strike;
  const rearX=side*(36+(o.isMoving?4:0))*unit;
  const rearY=(-25+Math.sin(phase*.75)*2.7)*unit-o.bob;
  const x=o.rideX+rearX*(1-travel)+Math.cos(o.aimAngle)*35*unit*travel;
  const y=o.rideY+rearY*(1-travel)+(-22+Math.sin(o.aimAngle)*25)*unit*travel;
  const compact=['fan','fist','claw','zither'].includes(weapon);
  const long=['staff','spear','scythe','banner'].includes(weapon);
  const size=(compact?38:long?56:49)*unit;
  const idleAngle=-side*.20+Math.sin(phase*.6)*.08;
  const angle=weapon==='bow'?lerpAngleBow(idleAngle,o.aimAngle+(o.weaponLevel>=5?0:Math.PI/4),Math.min(1,travel*1.4)):idleAngle+strike*(compact?.25:.72)*(Math.cos(o.aimAngle)<0?-1:1);
  return {x,y,size,angle,strike,side};
}
function lerpAngleBow(a,b,t){let d=((b-a+Math.PI)%(Math.PI*2))-Math.PI;if(d<-Math.PI)d+=Math.PI*2;return a+d*t;}

// Same existing equipped sprite, rendered independently during flight.
export function drawFlyingWeapon(ctx,weapon,level,x,y,angle,color,look=null,time=0){
 const img=getAppearanceImage(look)||getWeaponLevelSprite(weapon,look?.level||level)||gameAssets.weaponSprites?.[weapon];
 const sz=(['spear','scythe'].includes(weapon)?58:52)*(look?.size||1);
 if(look){ctx.save();ctx.translate(x,y);drawWeaponRarityAura(ctx,look,{size:sz,time,flight:true,layer:'back'});ctx.restore();}
 ctx.save();ctx.translate(x,y);ctx.imageSmoothingEnabled=false;ctx.rotate(angle+(img?Math.PI/3:Math.PI/2));
 if(img)ctx.drawImage(img,-sz/2,-sz/2,sz,sz);
 else {ctx.scale(sz/24,sz/24);drawMiniWeapon(ctx,weapon);}
 ctx.restore();
 if(look){ctx.save();ctx.translate(x,y);drawWeaponRarityAura(ctx,look,{size:sz,time,flight:true});ctx.restore();}
}
function drawWornFistGauntlets(ctx, o, stowed = false) {
  const unit = (o.scale || 2) / 2;
  const lv = o.weaponLevel || 1;
  const look = o.weaponAppearance;
  const image = getAppearanceImage(look) || getWeaponLevelSprite('fist', look?.level || lv) || gameAssets.weaponSprites?.fist;
  const phase = o.walkPhase || 0;
  const swing = o.isMoving ? Math.sin(phase) * 2.2 * unit : Math.sin(phase * 0.6) * 0.5 * unit;
  const t = Math.max(0, Math.min(1, o.attacking || 0));
  const punch = t > 0.04 ? Math.sin(t * Math.PI) * 14 * unit : 0;
  const aim = o.aimAngle || 0;
  const dir = o.dirMode || 'down';
  const baseY = (o.rideY || 0) - (o.bob || 0) - 1 * unit;
  const baseX = o.rideX || 0;
  const isFrontPass = o.front !== false;

  let hands;
  if (dir === 'left' || dir === 'right') {
    const f = dir === 'left' ? -1 : 1;
    // In side view: back hand sits behind the torso (front=false), front hand sits in front (front=true)
    hands = isFrontPass
      ? [{ side: 'front', x: baseX + f * 7 * unit + swing * 0.8 + Math.cos(aim) * punch, y: baseY + Math.sin(aim) * punch, ang: punch > 0 ? aim + Math.PI / 2 : -f * 0.12, alpha: 1 }]
      : [{ side: 'back', x: baseX + f * 10 * unit - swing * 0.9, y: baseY - 1 * unit, ang: f * 0.15, alpha: 0.92 }];
  } else if (dir === 'up') {
    if (isFrontPass || punch <= 0) return;
    hands = [
      { side: 'right', x: baseX + 12.5 * unit + Math.cos(aim) * punch, y: baseY + Math.sin(aim) * punch, ang: aim + Math.PI / 2, alpha: 1 }
    ];
  } else {
    if (!isFrontPass) return;
    const rightPunch = punch > 0;
    hands = [
      { side: 'left', x: baseX - 12.5 * unit, y: baseY + swing, ang: 0.12, alpha: 1 },
      { side: 'right', x: baseX + 12.5 * unit + (rightPunch ? Math.cos(aim) * punch : 0), y: baseY - swing + (rightPunch ? Math.sin(aim) * punch : 0), ang: rightPunch ? aim + Math.PI / 2 : -0.12, alpha: 1 }
    ];
  }

  const gw = 13 * unit;
  const gh = 16 * unit;
  const iw = image ? (image.naturalWidth || image.width || 0) : 0;
  const ih = image ? (image.naturalHeight || image.height || 0) : 0;
  const canSlice = iw >= 16 && ih >= 8;
  const enhLv = stowed ? 0 : Math.max(0, Math.floor(Number(o.enhanceLv) || 0));

  for (const h of hands) {
    ctx.save();
    ctx.globalAlpha *= h.alpha;
    ctx.translate(Math.round(h.x), Math.round(h.y));
    ctx.rotate(h.ang);
    if (!stowed && (lv >= 6 || enhLv >= 10 || punch > 0)) {
      const glowR = gw * (punch > 0 ? 0.95 : 0.72);
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, glowR);
      glow.addColorStop(0, punch > 0 ? 'rgba(255,220,105,0.55)' : 'rgba(229,179,99,0.34)');
      glow.addColorStop(1, 'rgba(229,179,99,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.fill();
    }
    if (canSlice) {
      ctx.imageSmoothingEnabled = false;
      const halfW = Math.floor(iw / 2);
      const sx = h.side === 'right' || h.side === 'front' ? halfW : 0;
      ctx.drawImage(image, sx, 0, halfW, ih, -gw / 2, -gh / 2, gw, gh);
    } else if (image) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, -gw / 2, -gh / 2, gw, gh);
    } else {
      ctx.fillStyle = '#9c6635';
      ctx.fillRect(-4 * unit, -5 * unit, 8 * unit, 10 * unit);
      ctx.fillStyle = '#ffd24d';
      ctx.fillRect(-4 * unit, -2 * unit, 8 * unit, 2 * unit);
    }
    ctx.restore();
  }
}

export function drawFollowingWeapon(ctx, weapon, o) {
  if (weapon === 'fist') {
    drawWornFistGauntlets(ctx, o, false);
    return;
  }
  const p=weaponFollowPose(weapon,o);
  const lv=o.weaponLevel||1,look=o.weaponAppearance;
  const elem=WEAPONS[weapon].elem||'Kim';
  const lvSprite=getAppearanceImage(look)||getWeaponLevelSprite(weapon,look?.level||lv);
  const col=look?.color||(lvSprite?getWeaponLevelInfo(lv).color:(WEAPONS[weapon].color||'#7ef9ff'));
  const image=lvSprite||gameAssets.weaponSprites?.[weapon];
  const drawSize=(lvSprite?p.size*1.12:p.size)*(look?.size||1);
  const vfxTime=o.walkPhase*0.55;
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.imageSmoothingEnabled=look?false:!!lvSprite;
  if(look)drawWeaponRarityAura(ctx,look,{size:drawSize,time:vfxTime,layer:'back'});
  if(lv>=6 && !p.suppressBackVfx){
    renderWeaponVFX(ctx,0,0,lv,elem,{size:drawSize,time:vfxTime,layer:'back'});
  }else if(!look && !p.suppressBackVfx){
    // Subtle default aura for Lv.1-5 without evolution VFX.
    const glow=ctx.createRadialGradient(0,0,0,0,0,drawSize*.56);
    glow.addColorStop(0,col+'28');glow.addColorStop(1,col+'00');
    ctx.fillStyle=glow;ctx.fillRect(-drawSize*.56,-drawSize*.56,drawSize*1.12,drawSize*1.12);
  }
  if(p.isBowBasic){
    drawBowBasicVisual(ctx,p,image,drawSize,()=>drawMiniWeapon(ctx,weapon),vfxTime);
  }else{
    ctx.save();
    ctx.rotate(p.angle);
    if(image){
      // Bỏ shadowBlur mỗi frame để tránh tụt FPS khi nhiều nhân vật đứng chung
      ctx.drawImage(image,-drawSize/2,-drawSize/2,drawSize,drawSize);
    }else{
      ctx.scale(p.size/24,p.size/24);ctx.translate(0,3);
      drawMiniWeapon(ctx,weapon);
    }
    ctx.restore();
  }
  if(lv>=6 && !p.suppressBackVfx){
    renderWeaponVFX(ctx,0,0,lv,elem,{size:drawSize,time:vfxTime,layer:'front'});
  }
  if(look && !p.suppressBackVfx)drawWeaponRarityAura(ctx,look,{size:drawSize,time:vfxTime});
  const enhLv = p.suppressBackVfx ? 0 : Math.max(0, Math.floor(Number(o.enhanceLv) || 0));
  if (enhLv >= 10) {
    const colEnh = enhLv >= 50 ? `hsl(${(vfxTime * 95) % 360},96%,74%)`
      : enhLv >= 40 ? '#ff6e42'
      : enhLv >= 30 ? '#ffd45e'
      : enhLv >= 20 ? '#c084fc'
      : '#63f5dc';
    const r = drawSize * (enhLv >= 50 ? 0.78 : enhLv >= 40 ? 0.72 : enhLv >= 30 ? 0.64 : enhLv >= 20 ? 0.58 : 0.54);
    ctx.save();

    // Soft radial aura bloom behind weapon (+20+)
    if (enhLv >= 20) {
      const bloom = ctx.createRadialGradient(0, 0, r * 0.12, 0, 0, r * 1.15);
      bloom.addColorStop(0, enhLv >= 50 ? 'rgba(255,244,180,0.42)' : enhLv >= 40 ? 'rgba(255,110,66,0.34)' : enhLv >= 30 ? 'rgba(255,212,94,0.30)' : 'rgba(192,132,252,0.28)');
      bloom.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Primary ring (+10+)
    ctx.globalAlpha = enhLv >= 50 ? 0.94 : enhLv >= 30 ? 0.84 : 0.65;
    ctx.strokeStyle = colEnh;
    ctx.lineWidth = enhLv >= 40 ? 2.4 : enhLv >= 20 ? 1.9 : 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // +20 Tử Tiêu: counter-rotating electric arcs
    if (enhLv >= 20 && enhLv < 30) {
      ctx.strokeStyle = '#e0b8ff';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 2; i++) {
        const a0 = -vfxTime * 2.4 + i * Math.PI;
        ctx.beginPath();
        ctx.arc(0, 0, r + 5, a0, a0 + 0.95);
        ctx.stroke();
      }
    }

    // +30 Kim Quang: rotating hexagonal seal array
    if (enhLv >= 30) {
      ctx.save();
      ctx.rotate(vfxTime * 0.9);
      ctx.strokeStyle = enhLv >= 50 ? `hsl(${(vfxTime * 95 + 120) % 360},95%,78%)` : enhLv >= 40 ? '#ffb347' : '#ffe89a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const sides = enhLv >= 50 ? 8 : 6;
      for (let i = 0; i <= sides; i++) {
        const ang = (i * Math.PI * 2) / sides;
        const px = Math.cos(ang) * (r * 0.92);
        const py = Math.sin(ang) * (r * 0.92);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // +40 Xích Long: swirling flame ribbons & rising embers
    if (enhLv >= 40) {
      ctx.strokeStyle = enhLv >= 50 ? colEnh : '#ff984f';
      ctx.lineWidth = 2.0;
      for (let i = 0; i < 2; i++) {
        const a0 = vfxTime * 3.1 + i * Math.PI;
        ctx.beginPath();
        ctx.arc(0, 0, r + 7, a0, a0 + 1.25);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const life = (vfxTime * 1.4 + i * 0.25) % 1;
        const ex = Math.sin(vfxTime * 2.5 + i * 2.1) * r * 0.65;
        const ey = r * 0.45 - life * r * 1.75;
        ctx.globalAlpha = (1 - life) * 0.85;
        ctx.fillStyle = enhLv >= 50 ? '#fff6bd' : '#ffcf6b';
        ctx.beginPath();
        ctx.arc(ex, ey, 2.2 * (1 - life * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.94;
    }

    // +50 Thần Khí Chí Tôn: orbiting crescent energy blades
    if (enhLv >= 50) {
      for (let i = 0; i < 3; i++) {
        const ang = -vfxTime * 2.7 + (i * Math.PI * 2) / 3;
        ctx.save();
        ctx.rotate(ang);
        ctx.translate(r + 10, 0);
        ctx.fillStyle = `hsl(${(vfxTime * 110 + i * 120) % 360},96%,78%)`;
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(5, 0);
        ctx.lineTo(0, 7);
        ctx.lineTo(-2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Orbiting diamond star sparks
    const sparks = enhLv >= 50 ? 6 : enhLv >= 40 ? 5 : enhLv >= 30 ? 4 : enhLv >= 20 ? 3 : 2;
    ctx.fillStyle = enhLv >= 50 ? '#fff8cc' : colEnh;
    for (let i = 0; i < sparks; i++) {
      const a = vfxTime * (enhLv >= 40 ? 2.9 : 1.9) + (i * Math.PI * 2) / sparks;
      const sx = Math.cos(a) * r;
      const sy = Math.sin(a) * r;
      const sz = enhLv >= 50 ? 3.8 : enhLv >= 30 ? 3.0 : 2.3;
      ctx.beginPath();
      ctx.moveTo(sx, sy - sz);
      ctx.lineTo(sx + sz * 0.65, sy);
      ctx.lineTo(sx, sy + sz);
      ctx.lineTo(sx - sz * 0.65, sy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawMiniWeapon(g, weapon) {
  switch (weapon) {
    case 'blade':
      px(g, -1, -10, 3, 9, '#ffd089');
      px(g, 0, -11, 2, 2, '#fff0c4');
      px(g, -2, -1, 5, 2, '#b93c2e');
      break;
    case 'staff':
      px(g, -0.5, -11, 1.5, 16, '#8b5e34');
      px(g, -2, -13, 4, 4, '#5df0e3');
      break;
    case 'bow':
      px(g, -1, -8, 2, 14, '#54b86a');
      px(g, 1, -7, 1, 12, '#e8f7e4');
      break;
    case 'spear':
      px(g, -0.5, -12, 1.5, 18, '#a06f3b');
      px(g, -1.5, -15, 3, 4, '#e0f4ff');
      break;
    case 'umbrella':
      px(g, -0.5, -8, 1.5, 12, '#6d4c3d');
      px(g, -6, -11, 12, 3, '#4dc5c2');
      px(g, -4, -13, 8, 2, '#f4d98c');
      break;
    case 'brush':
      px(g, -0.5, -9, 1.5, 12, '#3d2c28');
      px(g, -1.5, -12, 3, 4, '#edf2ff');
      break;
    case 'scythe':
      px(g, -0.5, -10, 1.5, 16, '#3a1a22');
      px(g, -1, -11, 7, 3, '#df3a48');
      px(g, 4, -9, 2, 3, '#ff8e99');
      break;
    case 'fan':
      px(g,-5,-8,10,6,'#d8edff');px(g,-3,-10,6,3,'#9fbdff');px(g,-1,-2,2,5,'#b68c4a');break;
    case 'fist':
      px(g,-4,-7,8,8,'#d48b38');px(g,-5,-7,10,3,'#ffcf65');px(g,-2,1,4,3,'#8d5932');break;
    case 'claw':
      px(g,-4,-2,8,6,'#6f536c');for(let i=0;i<3;i++)px(g,-4+i*3,-9,2,8,'#dbc4ff');break;
    case 'banner':
      px(g,-1,-12,2,18,'#9e6b3b');px(g,1,-12,8,10,'#b94b56');px(g,2,-10,5,6,'#edc573');break;
    case 'zither':
      px(g,-6,-7,12,10,'#89553d');px(g,-5,-6,10,8,'#c18c59');for(let i=0;i<4;i++)px(g,-4,-5+i*2,8,.6,'#f6dfad');break;
    default: // sword
      px(g, -0.5, -11, 1.8, 10, '#8ff7ff');
      px(g, -2.5, -1, 6, 1.5, '#e8c166');
      px(g, -0.5, 0.5, 1.5, 3, '#52341c');
      break;
  }
}

export function getMonsterSprite(kind, meta = null) {
  const customKey = meta?.customAssetKey || meta?.spriteKey || kind;
  const customImg = tryGetCustomMonsterImage(customKey);
  if (customImg) return customImg;
  if (meta?.visualKind) {
    const arch = getArchetypeSprite(meta.visualKind, { boss: Boolean(meta.boss) });
    if (arch) return arch;
  }
  if (gameAssets.ready && gameAssets.monsters[kind]) {
    return gameAssets.monsters[kind];
  }
  const archDirect = getArchetypeSprite(kind, { boss: Boolean(meta?.boss) });
  if (archDirect) return archDirect;
  const key = `mon_${kind}`;
  if (spriteCache.has(key)) return spriteCache.get(key);
  const c = makeOffscreen(32, 32, (g) => {
    if (kind === 'wolf' || kind === 'wolfBoss') {
      const boss = kind === 'wolfBoss';
      const fur = boss ? '#e8f5ff' : '#59a6d4';
      const belly = boss ? '#a9d7f5' : '#ccecff';
      px(g, 7, 15, 16, 9, fur);
      px(g, 10, 19, 10, 5, belly);
      px(g, 20, 10, 8, 8, fur); // head
      px(g, 21, 7, 2, 3, fur); // ears
      px(g, 25, 7, 2, 3, fur);
      px(g, 24, 13, 2, 2, boss ? '#ff5555' : '#7ef9ff'); // eye
      px(g, 4, 16, 4, 3, belly); // tail
      px(g, 8, 24, 3, 4, fur); // legs
      px(g, 19, 24, 3, 4, fur);
      if (boss) px(g, 22, 4, 4, 3, '#ffd257');
    } else if (kind === 'ape') {
      px(g, 10, 12, 12, 11, '#8c5a3c');
      px(g, 12, 15, 8, 7, '#cfa482');
      px(g, 11, 6, 10, 7, '#8c5a3c');
      px(g, 13, 8, 6, 4, '#e7c1a2');
      px(g, 13, 9, 2, 1.5, '#191919');
      px(g, 17, 9, 2, 1.5, '#191919');
      px(g, 10, 23, 4, 5, '#6e452d');
      px(g, 18, 23, 4, 5, '#6e452d');
    } else if (kind === 'spider') {
      px(g, 10, 12, 12, 10, '#3a224a');
      px(g, 12, 14, 8, 6, '#5c3378');
      px(g, 13, 18, 2, 2, '#62ff8c');
      px(g, 17, 18, 2, 2, '#62ff8c');
      for (let i = 0; i < 4; i++) {
        px(g, 5, 11 + i * 3, 5, 2, '#271436');
        px(g, 22, 11 + i * 3, 5, 2, '#271436');
      }
    } else if (kind === 'bear') {
      px(g, 6, 10, 20, 15, '#2b242a');
      px(g, 9, 14, 14, 9, '#4c3e45');
      px(g, 11, 5, 10, 7, '#2b242a');
      px(g, 13, 8, 2, 2, '#ff684a');
      px(g, 17, 8, 2, 2, '#ff684a');
      px(g, 8, 25, 5, 4, '#1b161a');
      px(g, 19, 25, 5, 4, '#1b161a');
    } else if (kind === 'skeleton') {
      px(g, 11, 13, 10, 10, '#394154');
      px(g, 12, 14, 8, 7, '#d8e0e8');
      px(g, 12, 5, 8, 7, '#eef3f8');
      px(g, 13, 8, 2, 2, '#ff3b3b');
      px(g, 17, 8, 2, 2, '#ff3b3b');
      px(g, 11, 3, 10, 2, '#c89b3c');
      px(g, 22, 8, 2, 15, '#9ab4cf');
    } else {
      // tortoiseBoss
      px(g, 5, 10, 22, 15, '#1d4d48');
      px(g, 7, 12, 18, 11, '#2b7068');
      px(g, 11, 14, 10, 6, '#e7c162');
      px(g, 24, 14, 6, 6, '#398a78');
      px(g, 27, 16, 2, 2, '#ff5947');
      px(g, 7, 25, 5, 4, '#183d39');
      px(g, 20, 25, 5, 4, '#183d39');
    }
  });
  spriteCache.set(key, c);
  return c;
}

export function drawProp(ctx, prop, t) {
  const { x, y, kind, label } = prop;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  if (gameAssets.ready && gameAssets.props && gameAssets.props[kind]) {
    const img = gameAssets.props[kind];
    const scale = kind === 'pavilion' ? 1.35 : kind === 'pine' || kind === 'plum' || kind === 'shrine' ? 1.15 : 1.05;
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 4, w * 0.32, Math.max(6, h * 0.1), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(img, -w / 2, -h + 10, w, h);
    if (label) {
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(5, 15, 24, 0.78)';
      const tw = ctx.measureText(label).width + 8;
      ctx.fillRect(-tw / 2, -h - 8, tw, 14);
      ctx.fillStyle = '#ffe58f';
      ctx.fillText(label, 0, -h + 2);
    }
    ctx.restore();
    return;
  }

  if (kind === 'pine') {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, -4, 0, 8, 15, '#593928');
    px(ctx, -18, -10, 36, 12, '#1f4f3c');
    px(ctx, -14, -22, 28, 13, '#2b6b4f');
    px(ctx, -9, -32, 18, 11, '#3a8863');
  } else if (kind === 'plum') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, -3, -2, 6, 14, '#4a2b27');
    px(ctx, -14, -18, 28, 16, '#8f2e43');
    px(ctx, -10, -24, 20, 10, '#cf4b64');
    px(ctx, -6, -20, 4, 4, '#ffc4cf');
  } else if (kind === 'shrine') {
    // Iconic Stone Wolf Statue Shrine
    px(ctx, -16, 4, 32, 12, '#3d4c54');
    px(ctx, -12, -2, 24, 8, '#556770');
    px(ctx, -9, -22, 18, 20, '#6c7e87');
    px(ctx, -7, -30, 14, 10, '#7c9099');
    px(ctx, -8, -8, 16, 4, '#b83c35'); // red scarf
    px(ctx, 1, -26, 2, 2, '#6df4ff'); // glowing rune eye
  } else if (kind === 'lantern') {
    px(ctx, -2, -16, 4, 26, '#4d3221');
    px(ctx, -2, -16, 10, 3, '#4d3221');
    const sway = Math.sin(t * 2.5 + x) * 1.5;
    px(ctx, 5 + sway, -13, 6, 9, '#db3b2e');
    px(ctx, 6 + sway, -10, 4, 4, '#ffd770');
    ctx.fillStyle = 'rgba(255, 168, 76, 0.16)';
    ctx.beginPath();
    ctx.arc(8 + sway, -9, 18, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'portal') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2 + x * 0.01);
    const fast = t * 1.45;
    const slow = -t * 0.85;

    // 1. Ambient ground glow pool
    const bgGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
    bgGlow.addColorStop(0, `rgba(110, 255, 240, ${0.42 + pulse * 0.18})`);
    bgGlow.addColorStop(0.55, `rgba(56, 189, 248, ${0.18 + pulse * 0.08})`);
    bgGlow.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = bgGlow;
    ctx.save();
    ctx.scale(1, 0.54);
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Vertical shimmering light pillar
    const pil = ctx.createLinearGradient(0, 4, 0, -56);
    pil.addColorStop(0, `rgba(120, 255, 242, ${0.26 + pulse * 0.12})`);
    pil.addColorStop(0.5, `rgba(165, 243, 252, ${0.11 + pulse * 0.06})`);
    pil.addColorStop(1, 'rgba(165, 243, 252, 0)');
    ctx.fillStyle = pil;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-14, -56);
    ctx.lineTo(14, -56);
    ctx.lineTo(22, 0);
    ctx.closePath();
    ctx.fill();

    // 3. Flattened perspective rotating Bagua & Rune rings
    ctx.save();
    ctx.scale(1, 0.52);

    // Expanding ground ripple
    const rip = ((t * 0.55 + x * 0.003) % 1);
    ctx.strokeStyle = `rgba(125, 255, 238, ${(1 - rip) * 0.65})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 18 + rip * 26, 0, Math.PI * 2);
    ctx.stroke();

    // Outer jade ring
    ctx.strokeStyle = 'rgba(94, 248, 228, 0.9)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();

    // Outer gold dashed rune ring
    ctx.save();
    ctx.rotate(slow);
    ctx.strokeStyle = 'rgba(255, 219, 128, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // 8 orbiting rune gems
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#ffe58f' : '#7efcf0';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 32, Math.sin(a) * 32, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Counter-rotating golden Bagua octagram
    ctx.save();
    ctx.rotate(fast);
    ctx.strokeStyle = 'rgba(255, 226, 138, 0.88)';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(-15, -15, 30, 30);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = 'rgba(130, 255, 245, 0.85)';
    ctx.strokeRect(-15, -15, 30, 30);
    ctx.restore();

    // Swirling inner vortex core
    ctx.fillStyle = `rgba(218, 255, 252, ${0.7 + pulse * 0.25})`;
    ctx.beginPath();
    ctx.arc(0, 0, 7 + pulse * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Rising spirit motes
    for (let i = 0; i < 6; i++) {
      const life = (t * 0.85 + i * 0.17) % 1;
      const mx = Math.sin(t * 2.2 + i * 1.9) * (10 + i * 2);
      const my = -life * 44;
      ctx.fillStyle = i % 2 === 0
        ? `rgba(255, 232, 148, ${(1 - life) * 0.9})`
        : `rgba(116, 255, 242, ${(1 - life) * 0.9})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.8 + (1 - life) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'herb') {
    const glow = 0.5 + Math.sin(t * 4 + x) * 0.35;
    ctx.fillStyle = `rgba(99, 255, 198, ${glow * 0.35})`;
    ctx.beginPath();
    ctx.arc(0, -4, 11, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, -1, -6, 2, 8, '#3bb86d');
    px(ctx, -5, -8, 4, 3, '#72ffae');
    px(ctx, 1, -10, 4, 3, '#72ffae');
    px(ctx, -2, -13, 4, 3, '#c8ffe0');
  } else if (kind === 'rock') {
    px(ctx, -12, -4, 24, 12, '#3d4d59');
    px(ctx, -8, -9, 16, 7, '#586d7a');
  }

  if (label) {
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = Math.ceil(ctx.measureText(label).width + 14);
    const bx = -tw / 2;
    const by = kind === 'portal' ? -58 : -46;
    ctx.fillStyle = 'rgba(8, 18, 28, 0.86)';
    ctx.strokeStyle = kind === 'portal' ? 'rgba(110, 248, 232, 0.78)' : 'rgba(226, 190, 114, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, tw, 17, 6);
    else ctx.rect(bx, by, tw, 17);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = kind === 'portal' ? '#b8fff6' : '#ffe59c';
    ctx.fillText(label, 0, by + 9);
  }
  ctx.restore();
}
