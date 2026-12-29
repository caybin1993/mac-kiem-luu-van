import { ZONES, RARITIES } from './data.js';
import { saveProfile, computeStats, calcSalvageSilver } from './state.js';

export const DEFAULT_AUTO_FARM = Object.freeze({
  zoneId: 'auto',
  targetMode: 'normal', // 'all' | 'boss' | 'normal'
  useSkills: true,
  autoSwitchDual: false,
  autoSalvage: false,
  lootMin: -1, // inherit global filter; opt-in minimum rarity for long sessions
  useOwnedPills: false
});

export function ensureAutoFarm(profile) {
  if (!profile || typeof profile !== 'object') return { ...DEFAULT_AUTO_FARM };
  const raw = profile.autoFarm && typeof profile.autoFarm === 'object' ? profile.autoFarm : {};
  const cfg = {
    zoneId: raw.zoneId === 'auto' || farmable(ZONES[raw.zoneId]) ? raw.zoneId : 'auto',
    targetMode: ['all', 'boss', 'normal'].includes(raw.targetMode) ? raw.targetMode : 'normal',
    useSkills: raw.useSkills !== false,
    autoSwitchDual: Boolean(raw.autoSwitchDual),
    autoSalvage: Boolean(raw.autoSalvage),
    lootMin: Number.isInteger(raw.lootMin)&&raw.lootMin>=-1&&raw.lootMin<RARITIES.length?raw.lootMin:-1,
    useOwnedPills: Boolean(raw.useOwnedPills)
  };
  Object.assign(raw,cfg);
  profile.autoFarm = raw;
  return raw;
}

export function farmable(z) {
  return Boolean(z && !z.safe && !z.isSafeZone && !z.arena && !z.instance && (z.spawns || z.spawnRules || []).length);
}
export function getFarmableZones(zones=Object.values(ZONES)){return zones.filter(farmable);}
export function farmZoneRating(profile,z,stats=computeStats(profile)){
  if(!farmable(z))return null;
  const tier=Number(z.realmTier??z.realm??0),cp=Number(z.recommendedCp)||0;
  const ratio=cp>0?stats.cp/cp:1;
  if(tier>profile.realmIdx||ratio<.8)return null;
  return {id:z.id,tier,ratio,score:Math.abs(Math.log(ratio/1.15))+.18*Math.max(0,profile.realmIdx-tier)};
}
export function recommendedFarmZone(profile,zones=Object.values(ZONES),current=null,stats=computeStats(profile)){
  return getFarmableZones(zones).map(z=>farmZoneRating(profile,z,stats)).filter(Boolean)
    .sort((a,b)=>a.score-b.score||(a.id===current?-1:b.id===current?1:0)||a.id.localeCompare(b.id))[0]?.id||null;
}
export function resolveAutoFarmZone(world,overrideZone=null){
  const p=world.profile,cfg=ensureAutoFarm(p),pick=overrideZone||cfg.zoneId,st=computeStats(p);
  return pick!=='auto'?(farmZoneRating(p,ZONES[pick],st)?pick:null):recommendedFarmZone(p,Object.values(ZONES),world.zone?.id,st);
}
export function salvageFarmJunk(p){
  const items=p.bag||[];let count=0,gain=0;
  const equivalent=(a,b)=>a&&b&&a.slot===b.slot&&(a.weaponType||a.requiredWeapon||'')===(b.weaponType||b.requiredWeapon||'')&&(a.setId||'')===(b.setId||'')&&(a.requiredElem||'')===(b.requiredElem||'');
  for(let i=items.length-1;i>=0;i--){
    const g=items[i];
    if(g.locked||g.rarityIdx>1||!g.stats||g.huntId||g.studioId)continue;
    const better=Object.values(p.equipment||{}).some(w=>equivalent(g,w)&&w.rarityIdx>=g.rarityIdx&&w.level>=g.level&&Object.entries(g.stats).every(([k,v])=>typeof v==='number'&&Number(w.stats?.[k]||0)>=v));
    if(better){gain+=calcSalvageSilver(g);items.splice(i,1);count++;}
  }
  p.nguyenBao=(p.nguyenBao||0)+gain;return {count,gain};
}
export function farmTargetAllowed(cfg,e){return cfg?.targetMode!=='normal'||(!e.boss&&e.catalogRole!=='elite'&&e.role!=='elite'&&e.role!=='heavy');}
export const FARM_RETREAT_HP=.40;
export function farmGearAllowed(profile,gear){
  const filter=profile.pickupFilter||'all';if(filter==='none')return false;
  const min=filter==='rare'?2:filter==='fine'?1:0;
  return Number(gear.rarityIdx)>=Math.max(min,ensureAutoFarm(profile).lootMin);
}

export function renderAutoFarmModal({ world, bodyEl, titleEl, closeModal, onRefreshHud }) {
  const p = world.profile;
  const cfg = ensureAutoFarm(p);
  const isFarming = Boolean(world.autoHunt && world.autoFarmMode || world.autoTravel?.autoFarm);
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
            <span>Bản đồ săn quái</span><select id="af-zone"><option value="auto">Tự chọn theo lực chiến</option></select><small>Rút về thành khi sinh lực dưới 40%. Cần đúng cảnh giới và ít nhất 80% CP đề xuất.</small><span>Ưu Tiên Mục Tiêu</span>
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
          <label class="settings-toggle-row"><span>Dùng đan dự phòng đã có khi hết loại đang chọn</span><input type="checkbox" id="af-pills" /></label>
          <label>Phẩm chất tối thiểu nhặt khi farm <select id="af-loot-min"><option value="-1">Theo bộ lọc chung</option></select><small>Đề xuất phẩm 3 trở lên khi farm lâu; không tự rã hoặc thay bộ lọc chung. Vật phẩm thấp hơn sẽ nằm lại trên đất.</small></label>
        </div>
      </section>
    </div>
  `;

  const saveCfg = () => {
    saveProfile(p);
    onRefreshHud?.();
  };
  const zoneSelect=bodyEl.querySelector('#af-zone');
  const st=computeStats(p);
  for(const z of getFarmableZones()){const opt=document.createElement('option');opt.value=z.id;opt.textContent=z.name+' · CP '+Number(z.recommendedCp||0).toLocaleString('vi-VN');opt.disabled=!farmZoneRating(p,z,st);zoneSelect.append(opt);}
  zoneSelect.value=cfg.zoneId;zoneSelect.addEventListener('change',e=>{cfg.zoneId=e.target.value;saveCfg();});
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
  const lootMin=bodyEl.querySelector('#af-loot-min');
  RARITIES.forEach((r,i)=>{const opt=document.createElement('option');opt.value=String(i);opt.textContent=(r.name||r.label||'Phẩm '+i)+' trở lên';lootMin.append(opt);});
  lootMin.value=String(cfg.lootMin);lootMin.onchange=e=>{cfg.lootMin=Number(e.target.value);saveCfg();};
  const pills=bodyEl.querySelector('#af-pills');pills.checked=cfg.useOwnedPills;pills.onchange=e=>{cfg.useOwnedPills=e.target.checked;saveCfg();};
  bodyEl.querySelector('#af-toggle-btn')?.addEventListener('click', () => {
    if (world.autoHunt && world.autoFarmMode || world.autoTravel?.autoFarm) {
      world.toggleAutoHunt(false);
    } else {
      if(world.startAutoFarm())closeModal?.();
    }
    onRefreshHud?.();
    if (!world.autoHunt) renderAutoFarmModal({ world, bodyEl, titleEl, closeModal, onRefreshHud });
  });
}
