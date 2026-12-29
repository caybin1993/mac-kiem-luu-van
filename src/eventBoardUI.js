import {EVENT_CHALLENGES,EVENT_ACTIVITIES,eventStatus,eventCountdown,joinEvent,claimEvent} from './eventBoard.js';
import {getUiIconUrl} from './itemArt.js';
import {DUNGEON_MODES} from './cultivationDepth.js';
import {TOMB_MONSTERS} from './tombDungeon.js';
import {isAdminTestMode,saveProfile} from './state.js';

const events=[...EVENT_CHALLENGES,...EVENT_ACTIVITIES];
const timed=e=>Number.isInteger(e.start);
const rewardNames={iron:'Huyền Thiết',sand:'Minh Vân Sa'};
const label=s=>!s.available?'Ngoại tuyến':s.claimed?'Đã nhận':s.ready?'Nhận thưởng':s.open?'Đang mở':'Sắp mở';
const tone=s=>!s.available?'locked':s.claimed?'done':s.ready?'ready':s.open?'open':'waiting';
const timeRange=e=>`Phút ${String(e.start).padStart(2,'0')}–${String(e.end).padStart(2,'0')} mỗi giờ`;
const art=e=>`<div class="ev-art ev-art-${e.art}" aria-hidden="true"></div>`;
const persist=p=>p._studioSandbox===true||saveProfile(p)===true;

export function renderEventBoard({world,bodyEl,titleEl,closeModal,onRefreshHud}){
  const p=world.profile;titleEl.textContent='Thiên Cơ Lệnh · Sự kiện';
  let selected=events.find(e=>e.id===world._eventBoardSelected)?.id||EVENT_CHALLENGES.find(e=>eventStatus(p,e.id).ready)?.id||EVENT_CHALLENGES.find(e=>eventStatus(p,e.id).open)?.id||events[0].id;
  let notice='',signature='',dungeonMode='normal';
  const host=document.createElement('section');host.className='ev-board';bodyEl.replaceChildren(host);
  const statusOf=e=>eventStatus(p,e.id);
  const snapshot=()=>EVENT_CHALLENGES.map(e=>{const s=statusOf(e);return [s.open,s.progress,s.joined,s.claimed,s.ready,s.available].join(':');}).join('|');
  function render(){
    signature=snapshot();const e=events.find(x=>x.id===selected),t=timed(e),s=t?statusOf(e):null;
    const open=EVENT_CHALLENGES.filter(x=>{const a=statusOf(x);return a.open&&!a.claimed&&a.available;}).length;
    const disabled=t?(!s.available||s.claimed||(!s.ready&&!s.open)):(p.realmIdx<(e.minRealm||0));
    const mode=DUNGEON_MODES[dungeonMode];
    const dungeonDetail=`<div class="ev-tomb-bestiary">${Object.entries(TOMB_MONSTERS).map(([key,info])=>`<div><img src="assets/sword-tomb/${key}-0.png" alt=""><span>${info.name}</span></div>`).join('')}</div><div class="ev-section-label">Độ khó</div><div class="ev-dungeon-modes" role="group" aria-label="Độ khó Cổ Mộ">${Object.entries(DUNGEON_MODES).map(([key,m])=>`<button type="button" data-ev-difficulty="${key}" aria-pressed="${key===dungeonMode}" ${p.realmIdx<m.realm?'disabled':''}>${m.name}</button>`).join('')}</div><div class="ev-dungeon-reward"><span>${mode.timer} giây</span><b>${160*mode.reward} Nguyên Bảo</b><span>${3*mode.reward} Huyền Thiết · ${2*mode.reward} Minh Vân Sa</span></div>`;
    const action=t?(s.ready?'Nhận thưởng':s.claimed?'Đã nhận hôm nay':!s.open?'Chờ mở':s.joined?e.actionLabel:'Tham gia'):e.actionLabel;
    host.innerHTML=`<div class="ev-top"><strong>Lịch hôm nay</strong><div class="ev-clock"><span>${p._studioSandbox?'Phòng thử nghiệm':p.cloudOwnerUid?'Lịch tham khảo · chưa nối máy chủ':'Lịch cá nhân · giờ Việt Nam'}</span><b data-ev-clock></b></div></div>
      <div class="ev-group-title"><b>Hoạt động theo giờ</b><span class="ev-count">${open} đang mở</span></div>
      <div class="ev-ribbon" role="group" aria-label="Sự kiện theo giờ">${EVENT_CHALLENGES.map(x=>{const a=statusOf(x);return `<button class="ev-tab ${x.id===selected?'is-current':''}" type="button" aria-pressed="${x.id===selected}" data-ev-id="${x.id}">${art(x)}<div class="ev-tab-copy"><b>${x.name}</b><span class="ev-status ${tone(a)}">${label(a)}</span><small data-ev-timer="${x.id}"></small></div></button>`;}).join('')}</div>
      <div class="ev-feature">
        <div class="ev-hero">${art(e)}<div class="ev-hero-copy"><span class="ev-status ${t?tone(s):'open'}">${t?label(s):'Mở cả ngày'}</span><h3>${e.name}</h3><p>${e.desc}</p>${t?`<div class="ev-timing"><small>${s.open?'Kết thúc sau':'Mở lại sau'}</small><b data-ev-timer="${e.id}"></b><span>${timeRange(e)}</span></div>`:'<div class="ev-timing"><small>Hoạt động thường trực</small></div>'}</div></div>
        <div class="ev-detail"><div class="ev-section-label">Mục tiêu</div><b class="ev-objective">${e.objective}</b>${t?`<div class="ev-progress-text"><span>${s.joined?'Tiến độ hôm nay':'Tham gia để ghi nhận'}</span><b>${s.progress}/${e.goal}</b></div><div class="ev-progress" role="progressbar" aria-valuenow="${s.progress}" aria-valuemin="0" aria-valuemax="${e.goal}"><i style="width:${s.progress/e.goal*100}%"></i></div><div class="ev-section-label">Thưởng thêm · 1 lần/ngày</div><div class="ev-rewards">${Object.entries(e.reward).map(([key,n])=>`<div class="ev-reward"><div><img src="${getUiIconUrl(key)}" alt=""><b>×${n}</b></div><small>${rewardNames[key]}</small></div>`).join('')}</div><p class="ev-note">Chỉ tính chiến tích trong giờ mở sau khi tham gia. Thưởng có thể nhận trước 00:00 ngày kế tiếp.</p>`:e.id==='dungeon'?dungeonDetail:'<p class="ev-note">Sử dụng phần thưởng và điều kiện vốn có của hoạt động, không cấp thêm vật phẩm từ bảng này.</p>'}<button class="ev-action" type="button" data-ev-action ${disabled?'disabled':''}>${action}</button>${e.id==='boss'&&(isAdminTestMode()||p._studioSandbox)&&!p.cloudOwnerUid?'<button class="ev-action ev-test-boss" data-ev-preview>Thử boss (không thưởng)</button>':''}<div class="ev-notice" role="status"></div></div>
      </div>
      <div class="ev-group-title"><b>Hoạt động thường trực</b></div><div class="ev-ribbon ev-permanent" role="group" aria-label="Hoạt động thường trực">${EVENT_ACTIVITIES.map(x=>`<button class="ev-tab ${x.id===selected?'is-current':''}" type="button" aria-pressed="${x.id===selected}" data-ev-id="${x.id}">${art(x)}<div class="ev-tab-copy"><b>${x.name}</b><span class="ev-status open">Cả ngày</span></div></button>`).join('')}</div>`;
    host.querySelector('.ev-notice').textContent=notice;
    host.querySelectorAll('[data-ev-id]').forEach(b=>b.onclick=()=>{selected=b.dataset.evId;world._eventBoardSelected=selected;notice='';render();bodyEl.scrollTop=0;});
    host.querySelector('[data-ev-action]').onclick=()=>act(e);
    host.querySelectorAll('[data-ev-difficulty]').forEach(b=>b.onclick=()=>{dungeonMode=b.dataset.evDifficulty;render();});
    const preview=host.querySelector('[data-ev-preview]');if(preview)preview.onclick=()=>{if(world.startThunderBoss(true))closeModal();else{notice='Không thể vào phòng thử khi đang trong trận.';render();}};
    updateClock();
  }
  function act(e){
    if(timed(e)){
      const s=statusOf(e);
      if(s.ready){const ok=claimEvent(p,e.id,Date.now(),persist);notice=ok?'Đã nhận thưởng vào Túi Đồ.':'Không thể lưu phần thưởng. Hãy thử lại.';if(ok){world.onLootLog?.('Thiên Cơ Lệnh: '+e.name);onRefreshHud?.();}render();return;}
      if(!s.available||!s.open||s.claimed)return;
    }
    if(world.trial||world.arenaMatch||world.tribulation||world.player?.defeatTimer>0){notice='Hãy hoàn tất hoặc rời trận hiện tại trước khi tham gia.';render();return;}
    if(timed(e)&&!statusOf(e).joined){
      const old=p.eventBoard?JSON.parse(JSON.stringify(p.eventBoard)):null;
      if(!joinEvent(p,e.id)||!persist(p)){p.eventBoard=old;notice='Không thể lưu lượt tham gia. Hãy thử lại.';render();return;}
    }
    world._eventBoardSelected=e.id;
    if(e.action==='thunder'){if(world.startThunderBoss(false))closeModal();else{notice='Chưa thể vào Lôi Đình.';render();}}
    else if(e.action==='tower'){closeModal();world.startTowerChallenge();}
    else if(e.action==='dungeon'){if(world.startDungeon(dungeonMode)!==false)closeModal();}
    else if(e.action==='map'){world._hierarchyMapTab='local';world.onOpenModal('map');}
    else world.onOpenModal(e.action);
  }
  function updateClock(){
    const c=host.querySelector('[data-ev-clock]');if(c)c.textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(new Date());
    host.querySelectorAll('[data-ev-timer]').forEach(n=>{const s=eventStatus(p,n.dataset.evTimer);n.textContent=s.claimed?'':eventCountdown(s.remaining);});
  }
  render();
  const timer=setInterval(()=>{if(!host.isConnected||document.getElementById('modal-backdrop')?.classList.contains('hidden')){clearInterval(timer);return;}if(snapshot()!==signature)render();else updateClock();},1000);
}
