import {realmCapFor} from './realmProgression.js';
import { REALMS, WEAPONS, ZONES, MOUNTS, WINGS, rollGear } from './data.js';
import { computeStats, saveProfile, isAdminTestMode, isAdminPanelAllowed, resetAdminTestSave } from './state.js';
import { ensureInheritance, MANUALS } from './inheritance.js';
import { normalizeDualSkillConfig, restoreDualSkillDefaults, assignDualSkill, assignSkill, restoreDefaultSlots } from './skillLoadout.js';
import { studyState, studySkills } from './skillProgression.js';
import { WEAPON_LEVEL_TIERS, MAX_WEAPON_VISUAL_LEVEL, getActiveWeaponLevel, setActiveWeaponLevel } from './weaponLevels.js';
import {castStudioPlayerSkill} from './studioCombatRuntime.js';
import {grantStudioItem,useStudioItem,equipStudioGear,craftStudio,questState,acceptStudioQuest,claimStudioQuest} from './studioContentRuntime.js';

const bounded=(n,min,max,fallback)=>Number.isFinite(Number(n))?Math.max(min,Math.min(max,Math.floor(Number(n)))):fallback;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(value,label,current)=>`<option value="${esc(value)}" ${String(value)===String(current)?'selected':''}>${esc(label)}</option>`;
const num=n=>Math.floor(n||0).toLocaleString('vi-VN');
export function restoreTestVitals(world){
 const st=computeStats(world.profile),p=world.player;
 p.hp=st.maxHp;p.mp=st.maxMp;p.defeatTimer=0;p.invuln=0;return st;
}
export function clearTestCooldowns(world){world.clearSkillCooldowns();world.player.castLock=0;world.player.dashCd=0;world.player.atkTimer=0;}

// All edits use the standard profile/stat systems, only on the isolated test copy.
export function applyAdminPatch(world,patch){
 if(!isAdminPanelAllowed())return false;
 const p=world.profile;
 if(patch.inheritanceMaterials){
  if(!isAdminTestMode())return false;
  const s=ensureInheritance(p);for(const id of Object.keys(MANUALS))s.fragments[id]=Math.max(50,s.fragments[id]||0);s.seals=Math.max(50,s.seals);p.nguyenBao=Math.max(p.nguyenBao||0,50000);
 }
 if(patch.realm!==undefined)p.realmIdx=bounded(patch.realm,0,REALMS.length-1,p.realmIdx);
 if(patch.xp!==undefined)p.xp=bounded(patch.xp,0,realmCapFor(p),0);
 else if(patch.realm!==undefined)p.xp=Math.min(p.xp,realmCapFor(p));
 if(patch.jade!==undefined)p.jade=bounded(patch.jade,0,999999999,p.jade);
 if(patch.nguyenBao!==undefined)p.nguyenBao=bounded(patch.nguyenBao,0,999999999,p.nguyenBao||0);
 if(patch.weapon&&WEAPONS[patch.weapon]){
  const wid=patch.weapon;
  p.dualWeapons=Array.isArray(p.dualWeapons)?[...p.dualWeapons]:[wid,wid==='zither'?'sword':'zither'];
  if(p.dualWeapons[1]===wid)p.dualWeapons[1]=p.dualWeapons[0]===wid?(wid==='zither'?'sword':'zither'):p.dualWeapons[0];
  p.dualWeapons[0]=wid;
  p.activeWeaponSlot='weapon';
  p.weaponId=wid;
  if(p.dualSkillConfig?.weapons){p.dualSkillConfig.activeSlot=1;p.dualSkillConfig.weapons.slot1=wid;p.dualSkillConfig.weapons.slot2=p.dualWeapons[1];}
  normalizeDualSkillConfig(p);
  restoreDualSkillDefaults(p);
 }
 if(patch.mastery!==undefined){
  const lvl=bounded(patch.mastery,1,12,1),keys=patch.allMastery?Object.keys(WEAPONS):[p.weaponId];
  for(const key of keys){p.mastery[key]={level:lvl,hits:0};if(lvl>=6){p.weaponEvolution??={};p.weaponEvolution[key]=Math.max(p.weaponEvolution[key]||5,Math.min(10,lvl));}}
 }
 if(patch.weaponLevel!==undefined){
  const wid=patch.weapon&&WEAPONS[patch.weapon]?patch.weapon:p.weaponId;
  const wlv=bounded(patch.weaponLevel,1,MAX_WEAPON_VISUAL_LEVEL,1);
  p.weaponEvolution??={};p.weaponEvolution[wid]=Math.max(p.weaponEvolution[wid]||5,wlv);
  p.mastery??={};p.mastery[wid]??={level:1,hits:0};p.mastery[wid].level=Math.max(p.mastery[wid].level||1,wlv);
  setActiveWeaponLevel(p,wid,wlv);
 }
 if(patch.maxSkills){
  p.realmIdx=REALMS.length-1;p.xp=0;p.weaponEvolution??={};
  const stStudy=studyState(p);stStudy.learned??={};stStudy.kills??={};
  for(const id of Object.keys(WEAPONS)){
   p.mastery[id]={level:12,hits:0};
   p.weaponEvolution[id]=MAX_WEAPON_VISUAL_LEVEL;
   stStudy.kills[id]=Math.max(stStudy.kills[id]||0,100);
   for(const sk of studySkills(p,id))stStudy.learned[sk.id]=true;
  }
  restoreDualSkillDefaults(p);restoreDefaultSlots(p,p.weaponId);
 }
 if(patch.skillBar==='base'){normalizeDualSkillConfig(p);restoreDualSkillDefaults(p);restoreDefaultSlots(p,p.weaponId);}
 if(patch.skillBar==='legend'){
  p.realmIdx=REALMS.length-1;p.mastery[p.weaponId]={level:12,hits:0};
  const cfg=normalizeDualSkillConfig(p);const sks=(WEAPONS[p.weaponId]?.skills||[]).slice(5,10);
  sks.forEach((sk,idx)=>{if(sk){if(cfg?.skills?.group1)assignDualSkill(p,1,sk.id,idx);assignSkill(p,p.weaponId,sk.id,idx);}});
 }
 if(patch.materials){for(const key of ['hpPot','mpPot','cultivatePill','breakthroughPill','herb1','herb2','herb3','iron','sand','feather','chest','frontierSeal','heavenEssence','spiritCore','ascensionShard'])p.items[key]=Math.max(p.items[key]||0,500);p.pillToxicity=0;}
 if(patch.unlockTravel){p.unlockedMaps=Object.values(ZONES).filter(z=>!z.instance).map(z=>z.id);}
 if(patch.unlockFlight){for(const [field,items] of [['mounts',MOUNTS],['wings',WINGS]]){p[field].unlocked=items.map(m=>m.id);for(const m of items)p[field].levels[m.id]=Math.max(p[field].levels[m.id]||0,1);}}
 if(patch.tower!==undefined)p.towerFloor=bounded(patch.tower,1,999,p.towerFloor);
 if(patch.maxTemper){
  for(const k of ['qiSea','swordBone','spiritSense'])p.temper[k]=Math.max(p.temper[k]||0,50);
  for(const k of Object.keys(p.orbs||{}))p.orbs[k]=Math.max(p.orbs[k]||1,50);
 }
 if(patch.statBonus){
  p.adminBonus??={hp:0,mp:0,atk:0,def:0,crit:0,spd:0,skillDmg:0};
  const b=patch.statBonus,cap={hp:99999999,mp:9999999,atk:9999999,def:9999999,crit:100,spd:600,skillDmg:2000};
  for(const k of Object.keys(cap))if(b[k]!==undefined)p.adminBonus[k]=bounded(b[k],0,cap[k],p.adminBonus[k]||0);
 }
 if(patch.addBonus){
  p.adminBonus??={hp:0,mp:0,atk:0,def:0,crit:0,spd:0,skillDmg:0};
  const cap={hp:99999999,mp:9999999,atk:9999999,def:9999999,crit:100,spd:600,skillDmg:2000};
  for(const [k,v] of Object.entries(patch.addBonus))if(k in cap)p.adminBonus[k]=bounded((p.adminBonus[k]||0)+v,0,cap[k],0);
 }
 if(patch.resetStats){p.adminBonus={hp:0,mp:0,atk:0,def:0,crit:0,spd:0,skillDmg:0};}
 if(patch.testGear&&p.bag.length<(p.bagCapacity||60)){const item=rollGear(Math.max(1,p.realmIdx+2),4);item.name='[Test] '+item.name;const old=p.equipment[item.slot];item.stats.atk=Math.max(item.stats.atk||0,((old?.stats.atk||0)*(1+(old?.enhance||0)*.14)+(old?.seals||0)*8)+computeStats(p).atk+350);p.bag.push(item);world.gearPrompts?.scan(p,world.time,true);}
 if(patch.setWeaponEnhance!==undefined){p.slotEnhance??={head:0,body:0,boots:0,back:0,weapon:0,treasure:0};p.slotEnhanceLuck??={head:0,body:0,boots:0,back:0,weapon:0,treasure:0};p.slotEnhance.weapon=bounded(patch.setWeaponEnhance,0,50,0);p.slotEnhanceLuck.weapon=0;restoreTestVitals(world);}
 if(patch.heal||patch.realm!==undefined||patch.maxSkills||patch.statBonus||patch.addBonus||patch.maxTemper||patch.resetStats)restoreTestVitals(world);
 if(patch.cooldown||patch.maxSkills)clearTestCooldowns(world);
 if(patch.zone&&ZONES[patch.zone]&&!ZONES[patch.zone].instance){world.trial=null;world.tribulation=null;world.toggleAutoHunt(false);world.player.meditating=false;world.loadZone(patch.zone,true);restoreTestVitals(world);}
 saveProfile(p);world.onHudSync?.();return true;
}

export function renderAdminPanel({world,bodyEl,titleEl,closeModal,onRefreshHud}){
 if(!isAdminPanelAllowed()){titleEl.textContent='Không khả dụng';bodyEl.textContent='Vui lòng đăng nhập tài khoản admin để mở bảng test.';return;}
 world.toggleAutoHunt(false);world.player.meditating=false;world.keys.clear();world.joyVec={x:0,y:0};
 world.testOptions??={god:false,energy:false,cooldowns:false};
 const p=world.profile,st=computeStats(p),opts=world.testOptions,ab=p.adminBonus||{hp:0,mp:0,atk:0,def:0,crit:0,spd:0,skillDmg:0};
 const localRun=Boolean(p._studioLocalRun&&world._studioRun);
 titleEl.textContent=localRun?'Kiểm thử cục bộ · '+world._studioRun.label:'⚙ Admin Test · Nhân vật thử nghiệm';
 bodyEl.innerHTML=`<div class="admin-test-panel">
 <div class="admin-notice"><b>BẢN TEST RIÊNG</b><span>${localRun?'Phiên thử trong bộ nhớ, không ghi save và không kết nối online. Tải lại sẽ tạo nhân vật mới.':'Thay đổi chỉ lưu vào hồ sơ thử nghiệm trên máy này. Hồ sơ chơi chính không bị nâng cấp hay ghi đè.'}</span></div>
 <div class="admin-stat-grid"><div><small>Lực chiến</small><b>${num(st.cp)}</b></div><div><small>Sinh lực</small><b>${num(st.maxHp)}</b></div><div><small>Linh lực</small><b>${num(st.maxMp)}</b></div><div><small>Công</small><b>${num(st.atk)}</b></div><div><small>Thủ</small><b>${num(st.def)}</b></div><div><small>Bạo kích</small><b>${st.crit}%</b></div><div><small>Tốc chạy</small><b>${num(st.moveSpd)}</b></div><div><small>ST Kỹ năng</small><b>${Math.round((st.skillDmgMult||1)*100)}%</b></div></div>
 <section class="admin-section"><h3>Nhân vật & cảnh giới</h3><div class="admin-fields"><label>Cảnh giới<select id="ad-realm">${REALMS.map((r,i)=>option(i,r.name,p.realmIdx)).join('')}</select></label><label>Tu vi<input id="ad-xp" type="number" min="0" max="${realmCapFor(p)}" value="${Math.floor(p.xp)}"></label><label>Linh ngọc<input id="ad-jade" type="number" min="0" max="999999999" value="${Math.floor(p.jade)}"></label><label>Nguyên bảo<input id="ad-nb" type="number" min="0" max="999999999" value="${Math.floor(p.nguyenBao||0)}"></label><label>Binh khí (chọn là đổi)<select id="ad-weapon">${Object.values(WEAPONS).map(w=>option(w.id,w.name,p.weaponId)).join('')}</select></label><label>Cấp vũ khí (Lv.1–10)<select id="ad-weapon-lv">${WEAPON_LEVEL_TIERS.map(t=>option(t.level,`Lv.${t.level} · ${t.name}`,getActiveWeaponLevel(p,p.weaponId))).join('')}</select></label><label>Thuần thục<select id="ad-mastery">${Array.from({length:12},(_,i)=>option(i+1,'Tầng '+(i+1),p.mastery[p.weaponId]?.level||1)).join('')}</select></label><label>Tầng Trấn Ma Tháp<input id="ad-tower" type="number" min="1" max="999" value="${p.towerFloor||1}"></label></div><div class="admin-actions" style="grid-template-columns:repeat(5,minmax(0,1fr));margin-bottom:6px">${WEAPON_LEVEL_TIERS.map(t=>`<button type="button" data-pick-wlv="${t.level}" style="${t.level===getActiveWeaponLevel(p,p.weaponId)?'border-color:#ffd46e;color:#ffd46e;background:#1e352d':''}">Lv.${t.level}</button>`).join('')}</div><div class="admin-actions" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:6px">${Object.values(WEAPONS).map(w=>`<button type="button" data-pick-weapon="${w.id}" style="${w.id===p.weaponId?'border-color:#ffd46e;color:#ffd46e;background:#1e352d':''}">${esc(w.icon||'')} ${esc(w.name.replace(/\s+·.*$/,''))}</button>`).join('')}</div><div class="admin-actions" style="margin-bottom:6px"><button type="button" data-act="barBase">Ô 1–5: Chiêu cơ bản (1–5)</button><button type="button" data-act="barLegend">Ô 1–5: Chiêu 6–10 (Truyền Thuyết)</button></div><label class="admin-check"><input id="ad-all-mastery" type="checkbox" checked> Áp dụng thuần thục cho cả 13 binh khí</label><button id="ad-apply" class="admin-primary">Áp dụng chỉ số</button><div class="admin-actions"><button data-act="max">Mở toàn bộ 130 chiêu</button><button data-act="xp">Đầy tu vi</button><button data-act="jade">+100.000 Linh ngọc</button><button data-act="nb">+100.000 Nguyên bảo</button><button data-act="materials">500 vật phẩm mỗi loại</button><button data-act="testgear">Nhận trang bị nâng cấp thử</button><button data-act="enh10">Đập thử +10</button><button data-act="enh20">Đập thử +20</button><button data-act="enh30">Đập thử +30</button><button data-act="enh40">Đập thử +40</button><button data-act="enh50">Đập thử +50</button></div></section>
 <section class="admin-section"><h3>Nâng chỉ số trực tiếp</h3><div class="admin-fields"><label>+ Sinh lực (HP)<input id="ad-b-hp" type="number" min="0" max="99999999" value="${ab.hp||0}"></label><label>+ Linh lực (MP)<input id="ad-b-mp" type="number" min="0" max="9999999" value="${ab.mp||0}"></label><label>+ Công (ATK)<input id="ad-b-atk" type="number" min="0" max="9999999" value="${ab.atk||0}"></label><label>+ Thủ (DEF)<input id="ad-b-def" type="number" min="0" max="9999999" value="${ab.def||0}"></label><label>+ Bạo kích (%)<input id="ad-b-crit" type="number" min="0" max="100" value="${ab.crit||0}"></label><label>+ Tốc chạy<input id="ad-b-spd" type="number" min="0" max="600" value="${ab.spd||0}"></label><label>+ ST Kỹ năng (%)<input id="ad-b-skdmg" type="number" min="0" max="2000" value="${ab.skillDmg||0}"></label></div><button id="ad-apply-stats" class="admin-primary">Áp dụng cộng chỉ số</button><div class="admin-actions"><button data-act="addHp">+10.000 Sinh lực</button><button data-act="addAtk">+2.000 Công</button><button data-act="addDefCrit">+500 Thủ & +25% Bạo</button><button data-act="maxTemper">Max Tôi luyện & Ngũ hành</button><button data-act="resetStats">Đưa cộng thêm về 0</button></div></section>
 <section class="admin-section"><h3>Kiểm thử chiến đấu</h3><div class="admin-toggle-list"><label class="admin-check"><input id="ad-god" type="checkbox" ${opts.god?'checked':''}> Bất tử <small>Không nhận sát thương khi thử</small></label><label class="admin-check"><input id="ad-energy" type="checkbox" ${opts.energy?'checked':''}> Linh lực vô hạn <small>Tự hồi đầy MP</small></label><label class="admin-check"><input id="ad-cooldowns" type="checkbox" ${opts.cooldowns?'checked':''}> Bỏ hồi chiêu <small>Giữ nhịp thi triển, không spam mỗi khung hình</small></label></div><div class="admin-actions"><button data-act="heal">Hồi HP / MP</button><button data-act="cooldown">Xóa hồi chiêu</button><button data-act="flight">Mở phi kiếm & vũ dực</button><button data-act="travel">Mở tất cả bản đồ</button></div></section>
 <section class="admin-section"><h3>Dịch chuyển nhanh (ấn map nào đến luôn)</h3><div class="admin-travel"><select id="ad-zone" aria-label="Bản đồ thử nghiệm">${Object.values(ZONES).filter(z=>!z.instance).map(z=>option(z.id,z.name,world.zone.id)).join('')}</select><button id="ad-go" class="admin-primary">Dịch chuyển</button></div><div class="admin-actions" style="margin-top:7px;max-height:175px;overflow-y:auto">${Object.values(ZONES).filter(z=>!z.instance).map(z=>`<button type="button" data-go-zone="${z.id}" style="${z.id===world.zone.id?'border-color:#ffd46e;color:#ffd46e;background:#1e352d':''}">${esc(z.name)}</button>`).join('')}</div><p>Chọn hoặc bấm thẳng vào tên bản đồ để dịch chuyển tức thì.</p></section>
 <div class="admin-footer"><button id="ad-exit">${localRun?'Về Studio':'Về game chính'}</button><button id="ad-reset" class="admin-danger">${localRun?'Tạo lại phiên thử':'Tạo lại bản test từ hồ sơ chính'}</button></div><p id="ad-feedback" class="admin-feedback" role="status"></p></div>`;
 const $=s=>bodyEl.querySelector(s),value=s=>$(s).value;
 const refresh=msg=>{const scroll=bodyEl.scrollTop;renderAdminPanel({world,bodyEl,titleEl,closeModal,onRefreshHud});bodyEl.scrollTop=scroll;bodyEl.querySelector('#ad-feedback').textContent=msg;onRefreshHud?.();};
 const run=(patch,msg)=>{if(applyAdminPatch(world,patch))refresh(msg);};
 if(isAdminTestMode()){
  const section=document.createElement('section');section.className='admin-section';section.innerHTML='<h3>Bí Tịch & Truyền Thừa</h3><div class="admin-actions"><button id="ad-inheritance">Nhận 50 tàn trang mỗi loại + 50 ấn (test)</button><button id="ad-inheritance-open">Mở Tàng Kinh Các</button></div>';
  bodyEl.querySelector('.admin-test-panel').append(section);
  $('#ad-inheritance').onclick=()=>run({inheritanceMaterials:true},'Đã cấp nguyên liệu trên hồ sơ test local.');
  $('#ad-inheritance-open').onclick=()=>{world._cultSubTab='inheritance';world.onOpenModal('cultivation');};
 }
 if(localRun){
  const c=world.studioContent,combat=world.studioCombat,skills=(combat?.playerSkillIds||[]).map(id=>combat.skills[id]).filter(Boolean),items=Object.values(c?.items||{}),recipes=Object.values(c?.recipes||{}),quests=Object.values(c?.quests||{});
  if(skills.length||items.length||recipes.length||quests.length){
   const section=document.createElement('section');section.className='admin-section';
   section.innerHTML='<h3>Nội dung Studio trong phiên thử</h3>'+
    (skills.length?'<div class="admin-travel"><select id="ad-studio-skill" aria-label="Kỹ năng Studio">'+skills.map(s=>option(s.id,s.name)).join('')+'</select><button id="ad-studio-cast">Thi triển</button></div>':'')+
    (items.length?'<div class="admin-travel"><select id="ad-studio-item" aria-label="Vật phẩm Studio">'+items.map(i=>option(i.id,i.name)).join('')+'</select><button id="ad-studio-grant">Cấp 1</button><button id="ad-studio-use">Dùng / mặc</button></div>':'')+
    (recipes.length?'<div class="admin-travel"><select id="ad-studio-recipe" aria-label="Công thức Studio">'+recipes.map(r=>option(r.id,r.name)).join('')+'</select><button id="ad-studio-craft">Chế tạo</button></div>':'')+
    (quests.length?'<div class="admin-travel"><select id="ad-studio-quest" aria-label="Nhiệm vụ Studio">'+quests.map(q=>{const s=questState(world,q.id);return option(q.id,q.name+' · '+s.progress+'/'+q.goal+' · '+({available:'Chưa nhận',active:'Đang làm',ready:'Chờ thưởng',claimed:'Đã nhận thưởng'}[s.state]||s.state));}).join('')+'</select><button id="ad-studio-accept">Nhận</button><button id="ad-studio-claim">Nhận thưởng</button></div>':'');
   bodyEl.querySelector('.admin-test-panel').append(section);
   if(skills.length)$('#ad-studio-cast').onclick=()=>{if(castStudioPlayerSkill(world,value('#ad-studio-skill')))closeModal();else $('#ad-feedback').textContent='Chưa thể thi triển: kiểm tra hồi chiêu, MP hoặc vùng an toàn.';};
   if(items.length){
    $('#ad-studio-grant').onclick=()=>refresh(grantStudioItem(world,value('#ad-studio-item'),1)?'Đã cấp vật phẩm thử.':'Không thể cấp vật phẩm.');
    $('#ad-studio-use').onclick=()=>{const id=value('#ad-studio-item'),g=p.bag.find(x=>x.studioItemId===id);refresh((g?equipStudioGear(world,g.uid):useStudioItem(world,id))?'Đã sử dụng vật phẩm.':'Không thể dùng hoặc mặc lúc này.');};
   }
   if(recipes.length)$('#ad-studio-craft').onclick=()=>refresh(craftStudio(world,value('#ad-studio-recipe')).message);
   if(quests.length){$('#ad-studio-accept').onclick=()=>refresh(acceptStudioQuest(world,value('#ad-studio-quest'))?'Đã nhận nhiệm vụ.':'Chưa đủ điều kiện nhận.');$('#ad-studio-claim').onclick=()=>refresh(claimStudioQuest(world,value('#ad-studio-quest'))?'Đã nhận thưởng.':'Chưa hoàn thành hoặc túi đầy.');}
  }
 }
 $('#ad-realm').addEventListener('change',()=>{$('#ad-xp').max=realmCapFor(p,Number(value('#ad-realm')));$('#ad-xp').value=0;});
 $('#ad-weapon').addEventListener('change',()=>{const wid=value('#ad-weapon');run({weapon:wid},'Đã trang bị '+(WEAPONS[wid]?.name||wid)+' để test.');});
 $('#ad-weapon-lv').addEventListener('change',()=>{const lv=value('#ad-weapon-lv');run({weaponLevel:lv},'Đã đổi cấp vũ khí lên Lv.'+lv+'.');});
 bodyEl.querySelectorAll('[data-pick-weapon]').forEach(btn=>btn.onclick=()=>{const wid=btn.dataset.pickWeapon;run({weapon:wid},'Đã trang bị '+(WEAPONS[wid]?.name||wid)+' để test.');});
 bodyEl.querySelectorAll('[data-pick-wlv]').forEach(btn=>btn.onclick=()=>{const lv=btn.dataset.pickWlv;run({weaponLevel:lv},'Đã đổi cấp vũ khí lên Lv.'+lv+'.');});
 $('#ad-apply').onclick=()=>run({realm:value('#ad-realm'),xp:value('#ad-xp'),jade:value('#ad-jade'),nguyenBao:value('#ad-nb'),weapon:value('#ad-weapon'),weaponLevel:value('#ad-weapon-lv'),mastery:value('#ad-mastery'),allMastery:$('#ad-all-mastery').checked,tower:value('#ad-tower')},'Đã áp dụng các chỉ số thử nghiệm.');
 $('#ad-apply-stats').onclick=()=>run({statBonus:{hp:value('#ad-b-hp'),mp:value('#ad-b-mp'),atk:value('#ad-b-atk'),def:value('#ad-b-def'),crit:value('#ad-b-crit'),spd:value('#ad-b-spd'),skillDmg:value('#ad-b-skdmg')}},'Đã cập nhật chỉ số cộng thêm.');
 const actions={max:[{maxSkills:true},'Đã mở toàn bộ kỹ năng và hồi đầy.'],barBase:[{skillBar:'base'},'Đã đưa chiêu 1–5 của vũ khí lên thanh kỹ năng.'],barLegend:[{skillBar:'legend'},'Đã đưa chiêu 6–10 (Truyền Thuyết) của vũ khí lên ô 1–5!'],xp:[{xp:realmCapFor(p)},'Đã nạp đầy tu vi.'],jade:[{jade:p.jade+100000},'Đã thêm linh ngọc.'],nb:[{nguyenBao:(p.nguyenBao||0)+100000},'Đã thêm 100.000 Nguyên bảo.'],materials:[{materials:true},'Đã cấp vật phẩm.'],testgear:[{testGear:true},'Kiểm tra gợi ý trang bị ở góc màn hình.'],enh10:[{setWeaponEnhance:10,materials:true},'Đã đặt vũ khí +10 (Linh Ngọc).'],enh20:[{setWeaponEnhance:20,materials:true},'Đã đặt vũ khí +20 (Tử Tiêu).'],enh30:[{setWeaponEnhance:30,materials:true},'Đã đặt vũ khí +30 (Kim Quang).'],enh40:[{setWeaponEnhance:40,materials:true},'Đã đặt vũ khí +40 (Xích Long).'],enh50:[{setWeaponEnhance:50,materials:true},'Đã đặt vũ khí +50 (Thần Khí Chí Tôn)!'],addHp:[{addBonus:{hp:10000}},'Đã cộng +10.000 Sinh lực.'],addAtk:[{addBonus:{atk:2000}},'Đã cộng +2.000 Công.'],addDefCrit:[{addBonus:{def:500,crit:25}},'Đã cộng +500 Thủ và +25% Bạo kích.'],maxTemper:[{maxTemper:true},'Đã nâng Tôi luyện & Ngũ hành lên 50.'],resetStats:[{resetStats:true},'Đã đặt lại chỉ số cộng thêm về 0.'],heal:[{heal:true},'Đã hồi đầy sinh lực và linh lực.'],cooldown:[{cooldown:true},'Đã xóa hồi chiêu.'],flight:[{unlockFlight:true},'Đã mở tất cả phi kiếm và vũ dực.'],travel:[{unlockTravel:true},'Đã mở tất cả bản đồ.']};
 bodyEl.querySelectorAll('[data-act]').forEach(btn=>btn.onclick=()=>run(...actions[btn.dataset.act]));
 for(const key of ['god','energy','cooldowns'])$('#ad-'+key).onchange=e=>{opts[key]=e.target.checked;if(key==='god'&&!opts.god)world.player.invuln=0;$('#ad-feedback').textContent='Đã cập nhật chế độ thử chiến đấu.';};
 const teleportToZone=zid=>{if(applyAdminPatch(world,{zone:zid})){closeModal();world.onAlert('Admin Test: Đã dịch chuyển tới '+(ZONES[zid]?.name||zid)+'.');}};
 $('#ad-zone').addEventListener('change',()=>teleportToZone(value('#ad-zone')));
 bodyEl.querySelectorAll('[data-go-zone]').forEach(btn=>btn.onclick=()=>teleportToZone(btn.dataset.goZone));
 $('#ad-go').onclick=()=>teleportToZone(value('#ad-zone'));
 $('#ad-exit').onclick=()=>{if(localRun){location.assign('/studio/run.html?source='+encodeURIComponent(world._studioRun.config.source)+'&map='+encodeURIComponent(world.zone.id));return;}try{sessionStorage.removeItem('mklv_is_admin');}catch{}const u=new URL(location.href);u.searchParams.delete('admin');location.assign(u.href);};
 $('#ad-reset').onclick=()=>{if(localRun){if(confirm('Kết thúc phiên thử này và tạo lại nhân vật thử mới?'))location.reload();return;}if(confirm('Xóa riêng hồ sơ thử nghiệm và tạo lại từ hồ sơ chính?')&&resetAdminTestSave())location.reload();};
}
