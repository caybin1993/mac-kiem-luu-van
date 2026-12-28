import { PETS,BLOODLINES,TALENTS,normalizeDepth,selectPet,awakenBlood,levelBlood,levelTalent,resetTalents,talentPoints } from './cultivationDepth.js';
import { REALMS } from './data.js';
import {saveProfile} from './state.js';
import {formatNumber} from './progressionFeedback.js';
import {petPortrait} from './petSprites.js';
import {PET_COMBAT} from './petCombatConfig.js';
import {petCombatStatus} from './petCombat.js';
function hpText(info){return info.waiting?'Hồi sinh '+info.seconds+' giây':info.maxHp>0?formatNumber(info.hp)+' / '+formatNumber(info.maxHp)+' HP':Math.round(info.ratio*100)+'% HP';}
function hpColor(r){return r>.5?'#70ce9b':r>.25?'#e6ba65':'#ed7976';}
function petCard(a,d,p,world,realm){
 const owned=d.pets[a.id],active=d.activePet===a.id,cfg=PET_COMBAT[a.id];
 const info=owned?petCombatStatus(world?.profile?world:{profile:p,time:0},a.id):null;
 const initial=info?hpText(info):'Chưa mở khóa';
 const skills=cfg.skills.map(k=>`<div class="pet-combat-skill" title="${k.desc}"><span>${k.name}</span><small data-pet-skill-cd="${k.id}">${active&&info?.skills.find(s=>s.id===k.id)?.remaining>0?info.skills.find(s=>s.id===k.id).remaining+'s':k.cd+'s'}</small></div>`).join('');
 return `<div class="ui-card pet-art-card${active?' pet-art-active':''}" style="--pet-color:${a.color}" data-pet-live="${a.id}">
 <div class="pet-art-portrait"><img src="${petPortrait(a.id)}" width="72" height="64" alt=""></div>
 <div class="pet-art-details"><b class="pet-art-name">${a.name}</b>
 <div class="pet-art-progress">${owned?'Lv.'+owned.level+' · '+owned.xp+'/'+owned.level*25+' EXP':realm(a.realm)+' · '+formatNumber(a.cost)+' Ngọc'}</div>
 <small>${a.bonus} · ${cfg.revive}s hồi sinh</small>
 <div class="pet-life-row${info?.waiting?' pet-life-dead':''}"><div class="pet-life-track" aria-label="Sinh lực linh sủng"><i data-pet-hp-fill style="width:${(info?.ratio||0)*100}%;background:${hpColor(info?.ratio||0)}"></i></div><small data-pet-hp-label>${initial}</small></div>
 <div class="pet-art-actions">${active?'<span class="pet-art-status" data-pet-activity>'+(info?.waiting?'Đang hồi sinh':'Đang triệu hồi')+'</span>':''}<button class="ui-btn-sm red" data-pet="${a.id}" ${!owned&&p.realmIdx<a.realm?'disabled':''}>${active?'Nghỉ':owned?'Triệu hồi':'Mở khóa'}</button></div></div>
 <div class="pet-combat-skills">${skills}</div></div>`;
}
// Chỉ cập nhật các phần tử có thật; không dựng lại modal khi thanh HP thay đổi.
export function syncPetCombatUi(world,root=document){
 if(!world?.profile)return;
 const active=world.profile.depth?.activePet,info=petCombatStatus(world,active);
 const hud=root.querySelector?.('#pet-battle-hud');
 if(hud){
  hud.classList.toggle('hidden',!info);
  if(info){
   const img=hud.querySelector('img'),src=petPortrait(active);
   if(img&&img.getAttribute('src')!==src)img.setAttribute('src',src);
   hud.querySelector('[data-pet-hud-name]').textContent=info.name;
   hud.querySelector('[data-pet-hud-label]').textContent=info.waiting?'Hồi sinh '+info.seconds+'s':Math.round(info.ratio*100)+'% HP';
   const fill=hud.querySelector('[data-pet-hud-fill]');fill.style.width=info.ratio*100+'%';fill.style.background=hpColor(info.ratio);
   hud.classList.toggle('pet-life-dead',info.waiting);hud.title=hpText(info)+(info.casting?' · '+info.casting:'');
  }
 }
 root.querySelectorAll?.('[data-pet-live]').forEach(card=>{
  const id=card.dataset.petLive,i=petCombatStatus(world,id);if(!i)return;
  const fill=card.querySelector('[data-pet-hp-fill]'),label=card.querySelector('[data-pet-hp-label]');
  if(fill){fill.style.width=i.ratio*100+'%';fill.style.background=hpColor(i.ratio);}
  if(label)label.textContent=hpText(i);
  card.querySelector('.pet-life-row')?.classList.toggle('pet-life-dead',i.waiting);
  const status=card.querySelector('[data-pet-activity]');if(status)status.textContent=i.waiting?'Đang hồi sinh':i.casting||'Đang triệu hồi';
  for(const k of i.skills){const cd=card.querySelector('[data-pet-skill-cd="'+k.id+'"]');if(cd){cd.textContent=id===active&&!i.waiting?(k.remaining?k.remaining+'s':'Sẵn sàng'):k.cd+'s';cd.classList.toggle('pet-cd-ready',id===active&&!i.waiting&&!k.remaining);}}
 });
}
export function renderDepthPanel(body,p,tab,world,rerender,onRefreshHud){
 const d=normalizeDepth(p),realm=i=>REALMS[i]?.name||'Cảnh giới cao';
 if(tab==='pets')body.innerHTML+=`
  <div class="ui-card"><b>Linh Sủng</b><small style="display:block;color:#9ab5aa">Tự bảo vệ chủ nhân bằng 3 kỹ năng. Khi tử trận, linh sủng tự hồi sinh sau thời gian chờ.</small></div>
  ${PETS.map(a=>petCard(a,d,p,world,realm)).join('')}
  `;
 else if(tab==='blood')body.innerHTML+=`<div class="ui-card"><b>Huyết Mạch</b><small style="display:block;color:#9ab5aa">Thức tỉnh một huyết mạch, nâng tối đa 5 tầng và chuyển đổi huyết mạch đã mở.</small></div>${BLOODLINES.map(a=>{const lv=d.bloodlines[a.id],active=d.activeBlood===a.id;return `<div class="ui-card"><b style="color:${a.color}">${a.name} ${lv?'· Tầng '+lv:''}</b><div style="font-size:11px">${a.desc} · ${realm(a.realm)}</div><small>${lv?'Nâng cấp: '+120*lv+' ngọc và '+lv+' linh thảo':'Thức tỉnh: 160 ngọc + 2 Cửu Diệp Liên'}</small><div class="ui-row"><button class="ui-btn-sm red" data-blood="${a.id}" ${active||(!lv&&p.realmIdx<a.realm)?'disabled':''}>${active?'Đang kích hoạt':lv?'Kích hoạt':'Thức tỉnh'}</button><button class="ui-btn-sm" data-blood-up="${a.id}" ${!lv||lv>=5||p.realmIdx<a.realm+lv?'disabled':''}>Nâng tầng</button></div></div>`}).join('')}`;
 else body.innerHTML+=`<div class="ui-card"><div class="ui-row"><b>Điểm Thiên Phú còn lại: ${talentPoints(p)}</b><button class="ui-btn-sm" data-reset-talent>Hoàn điểm · 80 Ngọc</button></div><small>Mỗi mốc cảnh giới cấp 2 điểm.</small></div>${TALENTS.map(t=>`<div class="ui-card ui-row"><div><b>${t.name}</b> · ${d.talents[t.id]}/${t.max}<div style="font-size:11px">${t.desc}</div></div><button class="ui-btn-sm red" data-talent="${t.id}" ${!talentPoints(p)||d.talents[t.id]>=t.max?'disabled':''}>+1</button></div>`).join('')}`;
 const bind=(selector,fn)=>body.querySelectorAll(selector).forEach(b=>b.onclick=()=>{const res=fn(b);world.onLootLog(res.msg);if(res.ok){saveProfile(p);onRefreshHud?.();}rerender();});
 bind('[data-pet]',b=>selectPet(p,b.dataset.pet));bind('[data-blood]',b=>awakenBlood(p,b.dataset.blood));bind('[data-blood-up]',b=>levelBlood(p,b.dataset.bloodUp));bind('[data-talent]',b=>levelTalent(p,b.dataset.talent));bind('[data-reset-talent]',()=>resetTalents(p));
}
