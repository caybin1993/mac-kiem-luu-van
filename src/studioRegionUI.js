import {questState,acceptStudioQuest,claimStudioQuest,itemLabel} from './studioContentRuntime.js';
import {REALMS,ZONES} from './data.js';
import {cityNpcIdentity} from './cityNpcArt.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status={available:'Chưa nhận',active:'Đang làm',ready:'Chờ nhận thưởng',claimed:'Đã nhận thưởng'};
const count=n=>Number(n||0).toLocaleString('vi-VN');
function canAccept(w,q){return w.profile.realmIdx>=q.realm&&(!q.prerequisite||questState(w,q.prerequisite).state==='claimed')&&w.zone.id===q.mapId;}
function card(w,q){
 const s=questState(w,q.id),eligible=canAccept(w,q),rewards=q.rewards.map(r=>count(r.amount)+' '+itemLabel(w,r.itemId));
 return '<div class="ui-card"><div class="ui-row"><b>'+esc(q.name)+'</b><span style="color:#cbb98c">'+status[s.state]+'</span></div><p>'+esc(q.description)+'</p><small>'+esc(ZONES[q.mapId]?.name||q.mapId)+' · '+esc(REALMS[q.realm]?.name||'')+' · '+s.progress+'/'+q.goal+'</small><div class="quest-track"><span style="width:'+Math.min(100,100*s.progress/q.goal)+'%"></span></div><p style="color:#e6cb86">+'+count(q.rewardXp)+' Tu Vi · +'+count(q.rewardGold)+' Nguyên Bảo'+(rewards.length?' · '+esc(rewards.join(', ')):'')+'</p>'+ (s.state==='available'?'<button class="ui-btn-sm red" data-region-accept="'+esc(q.id)+'" '+(eligible?'':'disabled')+'>'+(eligible?'Nhận nhiệm vụ':'Chưa đủ điều kiện')+'</button>':s.state==='ready'?'<button class="ui-btn-sm red" data-region-claim="'+esc(q.id)+'">Nhận thưởng</button>':'')+'</div>';
}
export function renderRegionPanel({world:w,bodyEl:b,titleEl:t,onRefreshHud,closeModal}){
 t.textContent='Nhiệm Vụ Địa Vực';
 if(!w.profile._studioSandbox||!w.studioContent){b.textContent='Nội dung địa vực đang ở bản nháp cục bộ.';return;}
 const qs=w.studioContent.quests,dlg=w.studioContent.dialogues?.[w._regionDialogueId],npc=w.zone.npcs.find(n=>n.dialogueId===w._regionDialogueId);
 const render=()=>renderRegionPanel({world:w,bodyEl:b,titleEl:t,onRefreshHud,closeModal});
 const node=dlg&&npc?dlg.nodes[w._regionDialogueNode||dlg.startNodeId]:null;
 const local=Object.values(qs).filter(q=>q.mapId===w.zone.id);
 const tracked=Object.values(qs).filter(q=>q.mapId!==w.zone.id&&['active','ready'].includes(questState(w,q.id).state));
 if(node){
  t.textContent=dlg.npcName;
  const art=cityNpcIdentity(w.zone.id,npc.id,npc.name);
  const portrait=art?'<img src="'+esc(art.src)+'" alt="" width="64" height="76">':'';
  b.innerHTML='<div class="ui-card"><div class="region-npc-intro">'+portrait+'<p>'+esc(node.text)+'</p></div>'+node.choices.map((c,i)=>{const q=qs[c.questId],s=q?questState(w,q.id):null,blocked=c.action==='acceptQuest'&&(!q||s.state!=='available'||!canAccept(w,q))||c.action==='claimQuest'&&(!q||s.state!=='ready');return '<p><button class="ui-btn-sm" data-region-choice="'+i+'" '+(blocked?'disabled':'')+'>'+esc(c.label)+(s?' · '+status[s.state]:'')+'</button></p>';}).join('')+'<button class="ui-btn-sm" data-region-board>Danh sách nhiệm vụ</button></div>';
  b.querySelectorAll('[data-region-choice]').forEach(el=>el.onclick=()=>{const c=node.choices[Number(el.dataset.regionChoice)];let ok=true;if(c.action==='acceptQuest')ok=acceptStudioQuest(w,c.questId);if(c.action==='claimQuest')ok=claimStudioQuest(w,c.questId);if(c.action==='openShop'){w.onOpenModal(npc.modal==='region'?'bag':npc.modal);return;}if(!ok){w.onAlert('Chưa đủ điều kiện hoặc túi đồ đầy.');return;}w._regionDialogueNode=c.next||dlg.startNodeId;onRefreshHud();render();});
  b.querySelector('[data-region-board]').onclick=()=>{w._regionDialogueId='';render();};return;
 }
 b.innerHTML='<div class="ui-card"><b>'+esc(w.zone.name)+'</b><p>Nhiệm vụ tại địa vực hiện tại. Nhận tại đây hoặc từ NPC dẫn đường. Tiến độ được giữ trong phiên kiểm thử cục bộ.</p></div>'+ (local.map(q=>card(w,q)).join('')||'<div class="ui-card">Chưa có nhiệm vụ địa vực.</div>')+(tracked.length?'<div class="ui-card"><b>Đã nhận ở địa vực khác</b></div>'+tracked.map(q=>card(w,q)).join(''):'')+'<button class="ui-btn-sm" data-region-back>Quay lại nhiệm vụ</button>';
 for(const el of b.querySelectorAll('[data-region-accept]'))el.onclick=()=>{if(!acceptStudioQuest(w,el.dataset.regionAccept))w.onAlert('Chưa đủ điều kiện nhận.');onRefreshHud();render();};
 for(const el of b.querySelectorAll('[data-region-claim]'))el.onclick=()=>{if(!claimStudioQuest(w,el.dataset.regionClaim))w.onAlert('Chưa đủ điều kiện nhận thưởng.');onRefreshHud();render();};
 b.querySelector('[data-region-back]').onclick=()=>w.onOpenModal('quests');
}
