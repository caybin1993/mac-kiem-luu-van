/** Starter-character action atlas. Rows preserve the original saved character IDs. */
export const PLAYER_ACTION_ATLASES = [
  {file:'assets/player-actions-v5/actions-1-redraw.png',ids:['nu','nam']},
  {file:'assets/player-actions-v5/actions-2-redraw.png',ids:['thanh_nu','bang_nu']},
  {file:'assets/player-actions-v5/actions-3-redraw.png',ids:['hoa_tu','loi_tu']}
];
export const PLAYER_ACTION_COLS = 5;
export const PLAYER_ACTION_ROWS = 2;
export const PLAYER_ACTION_CELL = 160;
export const PLAYER_TRANSITION_ATLAS = 'assets/player-actions-v5/starter-transitions.png';
export const PLAYER_FLIGHT_ATLAS = 'assets/player-actions-v5/starter-flight-poses.png';
export const PLAYER_FLIGHT_TRANSFER_ATLAS = 'assets/player-actions-v5/starter-flight-transfers.png';
const transitionIds = PLAYER_ACTION_ATLASES.flatMap(atlas => atlas.ids);

export function playerTransitionPack(img, id, slice) {
  const cols = 4, rows = transitionIds.length;
  const row = transitionIds.indexOf(id);
  if (!img || row < 0 || img.width !== cols * PLAYER_ACTION_CELL || img.height !== rows * PLAYER_ACTION_CELL) return null;
  const cell = col => slice({img, cols, rows, col, row});
  return {lower: [cell(0), cell(1)], stumble: cell(2), fall: cell(3)};
}

export function playerFlightPack(img, id, slice) {
  const cols = 3, rows = transitionIds.length * 3;
  const index = transitionIds.indexOf(id);
  if (!img || index < 0 || img.width !== cols * PLAYER_ACTION_CELL || img.height !== rows * PLAYER_ACTION_CELL) return null;
  return Object.fromEntries(['down','right','up'].map((dir, offset)=>{
    const row = index * 3 + offset;
    const cell = col => slice({img,cols,rows,col,row});
    return [dir,{glide:[cell(0),cell(1)],cast:cell(2)}];
  }));
}

export function selectFlightFrame(pack, direction, walkPhase, casting) {
  const poses = pack?.[direction === 'left' ? 'right' : direction];
  return casting ? poses?.cast : poses?.glide[Math.floor(Math.abs(walkPhase)*.34)%2];
}

export function playerFlightTransferPack(img, id, slice) {
  const cols = 4, rows = transitionIds.length * 3;
  const index = transitionIds.indexOf(id);
  if (!img || index < 0 || img.width !== cols * PLAYER_ACTION_CELL || img.height !== rows * PLAYER_ACTION_CELL) return null;
  return Object.fromEntries(['down','right','up'].map((dir,offset)=>{
    const row = index*3+offset;
    const cell = col => slice({img,cols,rows,col,row});
    return [dir,{step:cell(0),descend:cell(1),touch:cell(2),settle:cell(3)}];
  }));
}

export function selectFlightTransferFrame(pack, direction, motion, now) {
  const poses = pack?.[direction === 'left' ? 'right' : direction];
  if (!poses || !motion) return null;
  if (motion.flying) return motion.flightProgress < .63 ? poses.step : null;
  if (motion.flightProgress > 0) return poses.descend;
  if (motion.flightContactTime === undefined) return null;
  const groundedFor = now - motion.flightContactTime;
  if (groundedFor < .08) return poses.touch;
  if (groundedFor < .19) return poses.settle;
  return null;
}

const MEDITATION_TRANSITION_SECONDS = 0.26;
const BODY_BLEND_SECONDS = {turn:.085, cast:.065, phase:.045, recover:.12, flight:.095, wind:.065};
export const DASH_DURATION_SECONDS = .24;
const FLIGHT_LIFT_SECONDS = .24;

/** Visual altitude only. Reversing direction starts from the current lift. */
export function stepFlightLift(state, flying, now) {
  const previous = state.flightProgress;
  if (state.flightTime === undefined) {
    state.flightProgress = flying ? 1 : 0;
  } else {
    const step = Math.max(0, now - state.flightTime) / FLIGHT_LIFT_SECONDS;
    state.flightProgress = Math.max(0, Math.min(1, state.flightProgress + (state.flying ? step : -step)));
  }
  state.flightTime = now;
  state.flying = flying;
  const progress = state.flightProgress;
  if (flying) state.flightContactTime = undefined;
  else if (previous > 0 && progress === 0) state.flightContactTime = now;
  return progress * progress * (3 - 2 * progress);
}

export function dashPoseAmount(remaining) {
  const progress = Math.max(0, Math.min(1, remaining / DASH_DURATION_SECONDS));
  return progress > 0 && progress < 1 ? Math.sin(Math.PI * progress) : 0;
}

/** Pick a short visual blend without changing the input or combat clock. */
export function stepBodyBlend(state, body, now) {
  const previous = state.body;
  state.body = body;
  const gap = now - (state.bodyTime ?? now);
  state.bodyTime = now;
  if (!previous || gap < 0 || gap > .2 || body.mode === 'special' || previous.mode === 'special') {
    state.bodyBlend = null;
    return null;
  }

  const active = state.bodyBlend;
  const changedMode = previous.mode !== body.mode;
  const turned = previous.direction !== body.direction;
  const changedCastFrame = body.mode === 'cast' && previous.image !== body.image;
  const windChanged = body.mode === 'flight' && previous.image !== body.image;
  const transferChanged = body.mode === 'transfer' && previous.image !== body.image;
  if (changedMode || turned || changedCastFrame || windChanged || transferChanged) {
    const kind = changedMode ? (body.mode === 'cast' ? 'cast' : previous.mode === 'cast' ? 'recover' :
      'flight') : turned ? 'turn' : windChanged ? 'wind' : 'phase';
    const duration = BODY_BLEND_SECONDS[kind];
    const progress = active ? Math.min(1,(now-active.start)/active.duration) : 1;
    const reversing = active && progress < 1 && active.from.image === body.image && active.from.flip === body.flip;
    if (reversing) {
      // Smoothstep is symmetric: preserve the current mix when swapping the two poses.
      state.bodyBlend = {from:previous,start:now-(1-progress)*duration,duration};
    } else {
      const from = progress < .5 ? active.from : previous;
      state.bodyBlend = from.image === body.image && from.flip === body.flip
        ? null : {from,start:now,duration};
    }
  }
  const blend = state.bodyBlend;
  if (!blend) return null;
  const progress = (now - blend.start) / blend.duration;
  if (progress >= 1) {
    state.bodyBlend = null;
    return null;
  }
  return {from:blend.from, mix:progress * progress * (3 - 2 * progress)};
}

function meditationStep(state, now, sitting) {
  if (state.time === undefined) {
    state.progress = 0;
  } else {
    const elapsed = Math.max(0, (now - state.time) / MEDITATION_TRANSITION_SECONDS);
    state.progress = Math.max(0, Math.min(1, state.progress + (state.sitting ? elapsed : -elapsed)));
  }
  state.time = now;
  state.sitting = sitting;
  return state.progress;
}
export function playerActionPack(img,row,slice) {
  if (!img || img.width!==PLAYER_ACTION_COLS*PLAYER_ACTION_CELL || img.height!==PLAYER_ACTION_ROWS*PLAYER_ACTION_CELL) return null;
  const cell=col=>slice({img,cols:PLAYER_ACTION_COLS,rows:PLAYER_ACTION_ROWS,col,row});
  return {meditate:[cell(0),cell(1)],hurt:cell(2),collapse:cell(3),prone:cell(4)};
}
/** Visual-only selection: no HP, combat timer or save changes. */
export function selectPlayerAction(pack,{defeatProgress=0,hitFlash=false,attacking=0,meditating=false,walkPhase=0,facing=1,
  transitions=null,motion=null,now=0}={}) {
  if(!pack)return null;
  const interrupted = defeatProgress>0 || hitFlash || attacking>0;
  const sitting = meditating && !interrupted;
  if (motion && interrupted) {
    motion.progress=0;
    motion.sitting=false;
    motion.time=now;
  }
  const flip=facing<0?-1:1;
  if(defeatProgress>0){
    const t=Math.min(1,Math.max(0,defeatProgress));
    const frame=transitions
      ? (t<.10?pack.hurt:t<.21?transitions.stumble:t<.35?pack.collapse:t<.49?transitions.fall:pack.prone)
      : (t<.18?pack.hurt:t<.45?pack.collapse:pack.prone);
    return {frame,flip,size:33,opacity:t<.8?1:Math.max(.1,1-(t-.8)*4.5),pose:'defeat'};
  }
  if(hitFlash)return {frame:pack.hurt,flip,size:33,opacity:1,pose:'hurt'};
  if (motion && transitions && !interrupted) {
    const progress = meditationStep(motion, now, sitting);
    if (progress===0) return null;
    if (progress<1) {
      const frame = transitions.lower[progress < .5 ? 0 : 1];
      return {frame, flip:1, size:33, opacity:1, pose:'meditate-transition'};
    }
  }
  if(sitting || (!interrupted && transitions && motion?.progress===1)){
    const phase=Math.floor(Math.abs(walkPhase)*.48)%pack.meditate.length;
    return {frame:pack.meditate[phase],flip:1,size:28,opacity:1,pose:'meditate'};
  }
  return null;
}
