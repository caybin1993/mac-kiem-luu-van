import { ZONES, REALMS } from './data.js';
import { saveProfile } from './state.js';

export const DEFAULT_AUTO_FARM = Object.freeze({
  zoneId: 'auto',
  targetMode: 'all', // 'all' | 'boss' | 'normal'
  useSkills: true,
  autoSwitchDual: false,
  autoSalvage: false
});

export function ensureAutoFarm(profile) {
  if (!profile || typeof profile !== 'object') return { ...DEFAULT_AUTO_FARM };
  const raw = profile.autoFarm && typeof profile.autoFarm === 'object' ? profile.autoFarm : {};
  const cfg = {
    zoneId: raw.zoneId === 'auto' || (ZONES[raw.zoneId] && !ZONES[raw.zoneId].safe && !ZONES[raw.zoneId].arena) ? raw.zoneId : 'auto',
    targetMode: ['all', 'boss', 'normal'].includes(raw.targetMode) ? raw.targetMode : 'all',
    useSkills: raw.useSkills !== false,
    autoSwitchDual: Boolean(raw.autoSwitchDual),
    autoSalvage: Boolean(raw.autoSalvage)
  };
  profile.autoFarm = cfg;
  return cfg;
}

export function getFarmableZones() {
  return Object.values(ZONES).filter((z) => z && !z.safe && !z.arena && !z.instance);
}

export function recommendedFarmZone(profile) {
  const r = Number(profile?.realmIdx || 0);
  if (r <= 2) return 'pine';
  if (r <= 4) return 'tea';
  if (r <= 5) return 'peak';
  if (r <= 7) return 'cloudTerrace';
  if (r <= 9) return 'thunderAbyss';
  return 'jadePeak';
}

export function resolveAutoFarmZone(world, overrideZone = null) {
  const cfg = ensureAutoFarm(world?.profile);
  const pick = overrideZone || cfg.zoneId;
  if (pick && pick !== 'auto' && ZONES[pick] && !ZONES[pick].safe && !ZONES[pick].arena) {
    return pick;
  }
  if (world?.zone && !world.zone.safe && !world.zone.arena && !world.trial) {
    return world.zone.id;
  }
  return recommendedFarmZone(world?.profile);
}

export function renderAutoFarmModal({ world, bodyEl, titleEl, closeModal, onRefreshHud }) {
  const p = world.profile;
  const cfg = ensureAutoFarm(p);
  const isFarming = Boolean(world.autoHunt && world.autoFarmMode);
  const curZoneName = world?.zone?.name || 'Bản đồ hiện tại';
  titleEl.textContent = 'Auto Farm Quái · Treo Máy';

  bodyEl.innerHTML = `
    <div class="settings-modal-stack">
      <section class="settings-card">
        <div class="settings-card-head">⚔️ Trạng Thái Treo Máy</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 0 4px">
          <div>
            <b style="color:${isFarming ? '#7bf2b0' : '#ffe2a0'}">${isFarming ? 'Đang Auto Farm' : 'Đang tạm dừng'}</b>
            <div style="font-size:11.5px;color:#b8cedb">Khu vực: <b style="color:#ffd87a">${curZoneName}</b> · Đã diệt phiên này: <b>${world._farmKills || 0}</b></div>
          </div>
          <button type="button" class="ui-btn-sm ${isFarming ? 'red' : 'gold'}" id="af-toggle-btn">${isFarming ? 'Dừng Farm' : 'Bắt Đầu Farm'}</button>
        </div>
      </section>

      <section class="settings-card">
        <div class="settings-card-head">🎯 Tùy Chọn Chiến Đấu &amp; Nhặt Đồ</div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
          <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#f4d382">
            <span>Ưu Tiên Mục Tiêu</span>
            <select id="af-target-mode" style="padding:7px 9px;border-radius:7px;border:1px solid #4e4273;background:#141024;color:#eef6fb">
              <option value="all" ${cfg.targetMode === 'all' ? 'selected' : ''}>Đánh mọi quái gần nhất</option>
              <option value="boss" ${cfg.targetMode === 'boss' ? 'selected' : ''}>Ưu tiên Boss / Tinh Anh trước</option>
              <option value="normal" ${cfg.targetMode === 'normal' ? 'selected' : ''}>Chỉ đánh quái thường (né Boss)</option>
            </select>
          </label>
          <label class="settings-toggle-row">
            <span>Tự động xả chiêu thức đã mở</span>
            <input type="checkbox" id="af-use-skills" ${cfg.useSkills ? 'checked' : ''} />
          </label>
          <label class="settings-toggle-row">
            <span>Tự đổi Song Binh kích Ngũ Hành Tương Sinh</span>
            <input type="checkbox" id="af-dual-switch" ${cfg.autoSwitchDual ? 'checked' : ''} />
          </label>
          <label class="settings-toggle-row">
            <span>Tự rã đồ yếu hơn khi túi gần đầy</span>
            <input type="checkbox" id="af-auto-salvage" ${cfg.autoSalvage ? 'checked' : ''} />
          </label>
        </div>
      </section>
    </div>
  `;

  const saveCfg = () => {
    saveProfile(p);
    onRefreshHud?.();
  };
  bodyEl.querySelector('#af-target-mode')?.addEventListener('change', (e) => {
    cfg.targetMode = e.target.value;
    saveCfg();
  });
  bodyEl.querySelector('#af-use-skills')?.addEventListener('change', (e) => {
    cfg.useSkills = Boolean(e.target.checked);
    saveCfg();
  });
  bodyEl.querySelector('#af-dual-switch')?.addEventListener('change', (e) => {
    cfg.autoSwitchDual = Boolean(e.target.checked);
    saveCfg();
  });
  bodyEl.querySelector('#af-auto-salvage')?.addEventListener('change', (e) => {
    cfg.autoSalvage = Boolean(e.target.checked);
    saveCfg();
  });
  bodyEl.querySelector('#af-toggle-btn')?.addEventListener('click', () => {
    if (world.autoHunt && world.autoFarmMode) {
      world.toggleAutoHunt(false);
    } else {
      world.startAutoFarm();
      closeModal?.();
    }
    onRefreshHud?.();
    if (!world.autoHunt) renderAutoFarmModal({ world, bodyEl, titleEl, closeModal, onRefreshHud });
  });
}
