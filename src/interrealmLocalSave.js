import { start, validate, power, shield } from './interrealm.js';

const saveKey = 'mk.game.interrealm.v1';
const materials = ['iron', 'sand', 'spiritCore'];
const revisions = new WeakMap();
const statuses = new WeakMap();
const observers = new WeakMap();

export const interrealmSaveMessage = {
  pending: 'Hồ sơ Liên giới chưa được lưu lần đầu.',
  saved: 'Đã lưu hồ sơ Liên giới.',
  conflict: 'Chưa lưu: thẻ khác đã lưu hồ sơ Liên giới. Tiến trình mới ở thẻ này chỉ còn trong bộ nhớ. Tải lại để mở bản đã lưu.',
  unavailable: 'Chưa lưu: trình duyệt không ghi được hồ sơ Liên giới. Hãy kiểm tra bộ nhớ trình duyệt trước khi đóng thẻ.'
};

function publishStatus(profile,status) {
  if (statuses.get(profile) === status) return;
  statuses.set(profile,status);
  try { observers.get(profile)?.(status); } catch { /* Giao diện không quyết định kết quả lưu. */ }
}

export function observeInterrealmSave(profile, listener) {
  observers.set(profile,listener);
  listener(statuses.get(profile) ?? 'pending');
}

export function prepareInterrealmProfile(profile) {
  const raw = localStorage.getItem(saveKey);
  if (raw !== null) {
    const saved = JSON.parse(raw);
    if (saved?.version !== 1 || !Array.isArray(saved.profile?.interrealm?.people) ||
        saved.profile.interrealm.people.length !== 3 || !saved.profile.items || !saved.profile.mastery) {
      throw Error('Hồ sơ thử Liên giới không đọc được.');
    }
    validate(saved.profile.interrealm.r);
    for (const [key, value] of Object.entries(saved.profile)) {
      if (!key.startsWith('_') && key !== 'cloudOwnerUid' && !Object.hasOwn(Object.prototype, key)) {
        profile[key] = value;
      }
    }
  } else {
    let rules;
    try {
      const studio = JSON.parse(localStorage.getItem('mk.studio.interrealm.v1') || 'null');
      if (studio?.published) rules = validate(studio.published);
    } catch { /* Dùng cấu hình mặc định khi chưa có bản xuất hợp lệ. */ }
    profile.interrealm = start(rules);
    const player = profile.interrealm.people[0];
    player.name = 'Nhân vật của bạn';
    profile.jade = player.jade;
    for (const key of materials) profile.items[key] = player.bag[key];
  }
  revisions.set(profile, raw);
  publishStatus(profile,raw===null?'pending':'saved');
}

export const isInterrealmProfile = profile => revisions.has(profile);

export function saveInterrealmProfile(profile) {
  try {
    if (localStorage.getItem(saveKey) !== revisions.get(profile)) {
      publishStatus(profile,'conflict');
      return false;
    }
    const raw = JSON.stringify({ version: 1, profile });
    localStorage.setItem(saveKey, raw);
    revisions.set(profile, raw);
    publishStatus(profile,'saved');
    return true;
  } catch {
    publishStatus(profile,'unavailable');
    return false;
  }
}

export function readInterrealm(profile) {
  const state = structuredClone(profile.interrealm);
  const player = state.people[0];
  player.jade = profile.jade;
  for (const key of materials) player.bag[key] = profile.items[key] ?? 0;
  return state;
}

export function commitInterrealm(profile, state) {
  const previous = { interrealm: profile.interrealm, jade: profile.jade, items: profile.items };
  const player = state.people[0];
  profile.interrealm = state;
  profile.jade = player.jade;
  profile.items = { ...profile.items };
  for (const key of materials) profile.items[key] = player.bag[key];
  if (saveInterrealmProfile(profile)) return;
  Object.assign(profile, previous);
  throw Error(interrealmSaveMessage[statuses.get(profile)] || interrealmSaveMessage.unavailable);
}

export function interrealmStats(profile) {
  const state = profile.interrealm;
  const player = state.people[0];
  return { atk: power(state, player) - 100, def: shield(player) };
}
