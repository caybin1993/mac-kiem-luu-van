// Resolver for bespoke Gemini-generated skill icons (assets/skills/<weapon>/<1..10>.png)
// Falls back cleanly to existing pixel UI icons if a weapon sheet is not yet installed.
import { WEAPONS } from './data.js';
import { getUiIconUrl } from './itemArt.js';
import { gameAssets } from './assets.js';

// Set of weapon IDs that currently have sliced Gemini icons in assets/skills/<id>/<1..10>.png
export const GEMINI_SKILL_ICON_WEAPONS = new Set([
  'sword',
  'blade',
  'staff',
  'bow',
  'spear',
  'umbrella',
  'brush',
  'scythe',
  'fist',
  'fan',
  'zither',
  'banner',
  'claw'
]);

const STUDY_DIRECT_SLOTS = new Set(['1', '8']);

export function getSkillIconUrl(skill, weaponId = null) {
  if (!skill) return getUiIconUrl('sword');
  if (typeof skill.iconAsset === 'string' && /^assets\/[A-Za-z0-9_./-]+\.(png|webp|jpe?g)$/i.test(skill.iconAsset) && !skill.iconAsset.includes('..') && !skill.iconAsset.includes('//')) {
    return skill.iconAsset;
  }
  let wid = weaponId;
  let slotIdx = -1;
  if (typeof skill.replaceWith === 'string' && skill.replaceWith.includes(':') && !skill.replaceWith.startsWith('studio_')) {
    const [rw, rs] = skill.replaceWith.split(':');
    if (WEAPONS[rw]) {
      const ridx = WEAPONS[rw].skills.findIndex((s) => s.id === rs);
      if (ridx >= 0) {
        wid = rw;
        slotIdx = ridx;
      }
    }
  }
  if (slotIdx < 0 && wid && WEAPONS[wid]) {
    slotIdx = WEAPONS[wid].skills.findIndex((s) => s.id === skill.id);
  } else if (slotIdx < 0) {
    for (const [id, w] of Object.entries(WEAPONS)) {
      const idx = w.skills.findIndex((s) => s.id === skill.id);
      if (idx >= 0) {
        wid = id;
        slotIdx = idx;
        break;
      }
    }
  }
  if (wid && slotIdx >= 0 && GEMINI_SKILL_ICON_WEAPONS.has(wid)) {
    return `assets/skills/${wid}/${slotIdx + 1}.png`;
  }
  const studyMatch = typeof skill.id === 'string' && skill.id.match(/^([a-z]+)-study-(\d+)$/);
  if (studyMatch && GEMINI_SKILL_ICON_WEAPONS.has(studyMatch[1])) {
    const [, sw, sn] = studyMatch;
    if (STUDY_DIRECT_SLOTS.has(sn)) {
      return `assets/skills/${sw}/study-${sn}.png`;
    }
    const fallbackSlot = Math.max(1, Math.min(10, Number(skill.vfxSlot ?? 4) + 1));
    return `assets/skills/${sw}/${fallbackSlot}.png`;
  }
  if (gameAssets?.ready && skill.pxIcon && gameAssets.icons?.[skill.pxIcon]) {
    return gameAssets.icons[skill.pxIcon];
  }
  return getUiIconUrl(skill.pxIcon || 'sword');
}
