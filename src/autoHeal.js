// Auto-heal (Tự Hồi Phục) configuration, runtime tick (HP + MP independent 3s cooldown), and popup UI.
import { getUiIconUrl } from './itemArt.js';
import { saveProfile } from './state.js';
import { sound } from './audio.js';

export const AUTO_HEAL_COOLDOWN = 3.0;

export const HP_POT_TIERS = [
  { id: 'hpPot',    label: 'Tiểu',  minHeal: 71,  pct: 0.25, cost: 4 },
  { id: 'hpPotMid', label: 'Trung', minHeal: 212, pct: 0.45, cost: 10 },
  { id: 'hpPotBig', label: 'Đại',   minHeal: 530, pct: 0.75, cost: 22 }
];

export const MP_POT_TIERS = [
  { id: 'mpPot',    label: 'Tiểu',  minHeal: 40,  pct: 0.30, cost: 4 },
  { id: 'mpPotMid', label: 'Trung', minHeal: 120, pct: 0.55, cost: 10 },
  { id: 'mpPotBig', label: 'Đại',   minHeal: 300, pct: 0.85, cost: 22 }
];

const clampInt = (v, lo, hi, fb) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fb;
};

export function ensureAutoHeal(profile) {
  if (!profile) return null;
  const legacyOn = profile.autoPotion !== false;
  profile.autoHeal ??= {
    hp: { enabled: legacyOn, threshold: 45, tier: 0, autoBuy: false },
    mp: { enabled: legacyOn, threshold: 25, tier: 0, autoBuy: false }
  };
  profile.autoHeal.hp ??= { enabled: legacyOn, threshold: 45, tier: 0, autoBuy: false };
  profile.autoHeal.mp ??= { enabled: legacyOn, threshold: 25, tier: 0, autoBuy: false };
  profile.autoHeal.hp.threshold = clampInt(profile.autoHeal.hp.threshold, 10, 95, 45);
  profile.autoHeal.mp.threshold = clampInt(profile.autoHeal.mp.threshold, 10, 95, 25);
  profile.autoHeal.hp.tier = clampInt(profile.autoHeal.hp.tier, 0, 2, 0);
  profile.autoHeal.mp.tier = clampInt(profile.autoHeal.mp.tier, 0, 2, 0);
  profile.items ??= {};
  profile.autoPotion = !!(profile.autoHeal.hp.enabled || profile.autoHeal.mp.enabled);
  return profile.autoHeal;
}

export function getPotAmount(tier, maxVal) {
  return Math.max(tier.minHeal, Math.round((maxVal || 0) * tier.pct));
}

function tryConsumePill(world, cfg, tiers, kind, current, maxVal) {
  if (!cfg.enabled || maxVal <= 0) return false;
  if (current > maxVal * (cfg.threshold / 100)) return false;

  const p = world.profile;
  let tier = tiers[clampInt(cfg.tier, 0, tiers.length - 1, 0)];
  let owned = p.items[tier.id] || 0;

  // Only opted-in Auto Farm uses an already-owned alternative; no automatic purchase of a different tier.
  if(owned<=0&&world.autoHunt&&world.autoFarmMode&&p.autoFarm?.useOwnedPills){
    const available=tiers.filter(t=>(p.items[t.id]||0)>0);
    const suitable=available.find(t=>current+getPotAmount(t,maxVal)>=maxVal*(kind==='hp'?.65:.35))||available.at(-1);
    if(suitable){tier=suitable;owned=p.items[tier.id];}
  }
  if (owned <= 0 && cfg.autoBuy && (p.jade || 0) >= tier.cost) {
    p.jade -= tier.cost;
    p.items[tier.id] = 1;
    owned = 1;
  }
  if (owned <= 0) return false;

  p.items[tier.id] = owned - 1;
  const gain = getPotAmount(tier, maxVal);
  if (kind === 'hp') {
    world.player.hp = Math.min(maxVal, world.player.hp + gain);
    world.spawnText(world.player.x, world.player.y - 30, `HP +${gain}`, '#6eff9e');
  } else {
    world.player.mp = Math.min(maxVal, world.player.mp + gain);
    world.spawnText(world.player.x, world.player.y - 18, `MP +${gain}`, '#6ed4ff');
  }
  sound.playPotion();
  return true;
}

export function tickAutoHeal(world, st, dt) {
  const cfg = ensureAutoHeal(world.profile);
  if (!cfg || world.player.defeatTimer > 0) return;

  world._autoHpCd = Math.max(0, (world._autoHpCd || 0) - dt);
  world._autoMpCd = Math.max(0, (world._autoMpCd || 0) - dt);

  if (world._autoHpCd <= 0 && tryConsumePill(world, cfg.hp, HP_POT_TIERS, 'hp', world.player.hp, st.maxHp)) {
    world._autoHpCd = AUTO_HEAL_COOLDOWN;
  }
  if (world._autoMpCd <= 0 && tryConsumePill(world, cfg.mp, MP_POT_TIERS, 'mp', world.player.mp, st.maxMp)) {
    world._autoMpCd = AUTO_HEAL_COOLDOWN;
  }
}

export function renderAutoHealPanel({ world, bodyEl, titleEl, closeModal, onRefreshHud }) {
  const p = world.profile;
  const st = { maxHp: Math.max(1, world.lastStats?.maxHp || 1), maxMp: Math.max(1, world.lastStats?.maxMp || 1) };
  const cfg = ensureAutoHeal(p);
  titleEl.textContent = 'Tự Hồi Phục';

  const sectionHtml = (kind, title, sub, icon, tiers, maxVal, sec) => {
    const isHp = kind === 'hp';
    const label = isHp ? 'HP' : 'MP';
    const selectedTier = tiers[sec.tier] || tiers[0];
    return `
      <section class="ah-card ${isHp ? 'is-hp' : 'is-mp'}">
        <div class="ah-head">
          <div>
            <b>${label}</b> <span>${sub}</span>
          </div>
          <button type="button" class="ah-switch ${sec.enabled ? 'is-on' : ''}" data-ah-toggle="${kind}" aria-pressed="${sec.enabled}">
            <i class="ah-knob"></i><span>${sec.enabled ? 'Bật' : 'Tắt'}</span>
          </button>
        </div>
        <div class="ah-slider-row">
          <span class="ah-cond">${label} ≤</span>
          <input type="range" class="ah-range ${isHp ? 'is-hp' : 'is-mp'}" min="10" max="95" step="5" value="${sec.threshold}" data-ah-range="${kind}" aria-label="Ngưỡng tự hồi ${label}" />
          <b class="ah-pct" data-ah-pct="${kind}">${sec.threshold}%</b>
        </div>
        <div class="ah-tiers">
          ${tiers.map((t, i) => `
            <button type="button" class="ah-tier ${sec.tier === i ? 'is-selected' : ''}" data-ah-tier="${kind}:${i}">
              <img src="${getUiIconUrl(icon)}" alt="" />
              <div class="ah-tier-name">${t.label}</div>
              <div class="ah-tier-meta">+${getPotAmount(t, maxVal)} · <span>×${p.items[t.id] || 0}</span></div>
            </button>
          `).join('')}
        </div>
        <button type="button" class="ah-autobuy ${sec.autoBuy ? 'is-on' : ''}" data-ah-buy="${kind}">
          <span>Tự mua thêm khi hết (${selectedTier.cost} Ngọc/${selectedTier.label})</span>
          <b>${sec.autoBuy ? 'Đang bật' : 'Đang tắt'}</b>
        </button>
      </section>
    `;
  };

  const render = () => {
    const curHp = Math.round(world.player.hp);
    const curMp = Math.round(world.player.mp);
    const maxHp = Math.round(world.lastStats?.maxHp || st.maxHp);
    const maxMp = Math.round(world.lastStats?.maxMp || st.maxMp);
    bodyEl.innerHTML = `
      <div class="auto-heal-panel">
        <div class="ah-status">HP <b>${curHp} / ${maxHp}</b> · MP <b>${curMp} / ${maxMp}</b> · Ngọc: <b style="color:#ffe494">${p.jade || 0}</b></div>
        ${sectionHtml('hp', 'HP', 'Đan Hồi Máu', 'hpPot', HP_POT_TIERS, maxHp, cfg.hp)}
        ${sectionHtml('mp', 'MP', 'Đan Hồi Khí', 'mpPot', MP_POT_TIERS, maxMp, cfg.mp)}
        <p class="ah-note">Tự động sử dụng khi HP hoặc MP bằng hoặc dưới ngưỡng. Có thể sử dụng cả hai cùng lúc, mỗi loại hồi phục riêng sau 3 giây.</p>
        <button type="button" class="ah-close-btn" id="ah-close-btn">Đóng</button>
      </div>
    `;

    const sync = () => {
      p.autoPotion = !!(cfg.hp.enabled || cfg.mp.enabled);
      saveProfile(p);
      onRefreshHud?.();
    };

    bodyEl.querySelectorAll('[data-ah-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.ahToggle;
        cfg[k].enabled = !cfg[k].enabled;
        sync();
        render();
      });
    });
    bodyEl.querySelectorAll('[data-ah-range]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.ahRange;
        cfg[k].threshold = clampInt(inp.value, 10, 95, cfg[k].threshold);
        const pctEl = bodyEl.querySelector(`[data-ah-pct="${k}"]`);
        if (pctEl) pctEl.textContent = `${cfg[k].threshold}%`;
        sync();
      });
    });
    bodyEl.querySelectorAll('[data-ah-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [k, idx] = btn.dataset.ahTier.split(':');
        cfg[k].tier = clampInt(idx, 0, 2, 0);
        sync();
        render();
      });
    });
    bodyEl.querySelectorAll('[data-ah-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.ahBuy;
        cfg[k].autoBuy = !cfg[k].autoBuy;
        sync();
        render();
      });
    });
    bodyEl.querySelector('#ah-close-btn')?.addEventListener('click', () => closeModal?.());
  };

  render();
}
