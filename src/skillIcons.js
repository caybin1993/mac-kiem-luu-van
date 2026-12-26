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
  'claw'
]);

export function getSkillIconUrl(skill, weaponId = null) {
  if (!skill) return getUiIconUrl('sword');
  let wid = weaponId;
  let slotIdx = -1;
  if (wid && WEAPONS[wid]) {
    slotIdx = WEAPONS[wid].skills.findIndex((s) => s.id === skill.id);
  } else {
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
  if (gameAssets?.ready && skill.pxIcon && gameAssets.icons?.[skill.pxIcon]) {
    return gameAssets.icons[skill.pxIcon];
  }
  return getUiIconUrl(skill.pxIcon || 'sword');
}
