/** Starter-character action atlas. Rows preserve the original saved character IDs. */
export const PLAYER_ACTION_ATLASES = [
  {file:'assets/player-actions-v5/actions-1-runtime.png',ids:['nu','nam']},
  {file:'assets/player-actions-v5/actions-2-runtime.png',ids:['thanh_nu','bang_nu']},
  {file:'assets/player-actions-v5/actions-3-runtime.png',ids:['hoa_tu','loi_tu']}
];
export const PLAYER_ACTION_COLS = 5;
export const PLAYER_ACTION_ROWS = 2;
export const PLAYER_ACTION_CELL = 160;
export function playerActionPack(img,row,slice) {
  if (!img || img.width!==PLAYER_ACTION_COLS*PLAYER_ACTION_CELL || img.height!==PLAYER_ACTION_ROWS*PLAYER_ACTION_CELL) return null;
  const cell=col=>slice({img,cols:PLAYER_ACTION_COLS,rows:PLAYER_ACTION_ROWS,col,row});
  return {meditate:[cell(0),cell(1)],hurt:cell(2),collapse:cell(3),prone:cell(4)};
}
/** Visual-only selection: no HP, combat timer or save changes. */
export function selectPlayerAction(pack,{defeatProgress=0,hitFlash=false,attacking=0,meditating=false,walkPhase=0,facing=1}={}) {
  if(!pack)return null;
  const flip=facing<0?-1:1;
  if(defeatProgress>0){
    const t=Math.min(1,Math.max(0,defeatProgress));
    const frame=t<.18?pack.hurt:t<.45?pack.collapse:pack.prone;
    return {frame,flip,size:33,opacity:t<.8?1:Math.max(.1,1-(t-.8)*4.5),pose:'defeat'};
  }
  if(hitFlash)return {frame:pack.hurt,flip,size:33,opacity:1,pose:'hurt'};
  if(meditating&&attacking<=0){
    const phase=Math.floor(Math.abs(walkPhase)*.48)%pack.meditate.length;
    return {frame:pack.meditate[phase],flip:1,size:28,opacity:1,pose:'meditate'};
  }
  return null;
}
