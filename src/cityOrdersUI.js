import {ZONES} from './data.js';
import {formatNumber} from './progressionFeedback.js';
import {cityNpcIdentity} from './cityNpcArt.js';
import {CITY_ORDERS,cityOrderState,cityOrdersFor,acceptCityOrder,claimCityOrder} from './cityOrders.js';
const label={visit:'Đặt chân đến',kill:'Hạ yêu thú thường',boss:'Hạ yêu vương',herb:'Thu hoạch linh thảo'};
const cityName=id=>ZONES[id]?.name||id;
function card(s,atNpc=false){
 const q=s.order,loc=cityName(q.target),owner=cityNpcIdentity(q.city,q.npc)?.name||({chief:'Trưởng làng',alchemist:'Dược sư'}[q.npc]||'NPC địa phương');
 const place=cityName(q.city);
 const pct=Math.round(s.progress/q.goal*100);
 const action=s.status==='claimed'?'':s.status==='available'?(atNpc?`<button class="sq-claim-btn" data-city-act="accept" data-city-order="${q.id}">Nhận nhiệm vụ</button>`:`<button class="sq-claim-btn" data-city-act="npc" data-city-order="${q.id}">Gặp NPC</button>`):s.status==='ready'?(atNpc?`<button class="sq-claim-btn" data-city-act="claim" data-city-order="${q.id}">Trả nhiệm vụ</button>`:`<button class="sq-claim-btn" data-city-act="npc" data-city-order="${q.id}">Về gặp NPC</button>`):`<button class="sq-claim-btn" data-city-act="travel" data-city-order="${q.id}">Đi tới</button>`;
 return `<div class="side-quest-card city-order-card ${s.status==='ready'?'is-ready':s.status==='claimed'?'is-done':''}"><div class="sq-top"><b>${q.title}</b><span class="sq-step">${({available:'Chưa nhận',active:'Đang làm',ready:'Chờ trả',claimed:'Đã xong'})[s.status]}</span></div><small>${place} · ${owner}</small><div class="sq-title">${label[q.type]} tại ${loc} · ${s.progress}/${q.goal}</div><div class="sq-bar"><i style="width:${pct}%"></i></div><div class="sq-foot"><div class="sq-rewards"><span class="sq-chip">+${formatNumber(q.xp)} Tu Vi</span><span class="sq-chip">+${formatNumber(q.jade)} Linh Ngọc</span></div>${action}</div></div>`;
}
export function renderCityNpcOrders(p,city,npcId){
 const rows=cityOrdersFor(p,city,npcId);return rows.length?`<div class="city-order-panel"><div class="sq-section-head">Nhiệm vụ địa phương</div>${rows.map(s=>card(s,true)).join('')}</div>`:'';
}
export function renderCityOrderBoard(p,city){
 const current=CITY_ORDERS.map(q=>cityOrderState(p,q.id));
 const rows=current.filter(s=>s.status==='ready'||s.status==='active'||s.order.city===city&&s.status!=='claimed');
 const done=current.filter(s=>s.status==='claimed').length;
 return `<div class="ui-card city-order-panel"><div class="sq-section-head">Địa phương · ${done}/${current.length} hoàn thành</div>${rows.length?rows.sort((a,b)=>({ready:0,active:1,available:2}[a.status]-{ready:0,active:1,available:2}[b.status])).map(s=>card(s)).join(''):'<small>Gặp NPC tại các thành để nhận nhiệm vụ địa phương.</small>'}</div>`;
}
export function bindCityOrders({world,bodyEl,closeModal,onRefreshHud,rerender,npcId=null}){
 bodyEl.querySelectorAll('[data-city-act]').forEach(btn=>btn.onclick=()=>{
  const s=cityOrderState(world.profile,btn.dataset.cityOrder);if(!s)return;
  const q=s.order,act=btn.dataset.cityAct,city=world.zone?.id;
  if(act==='accept'||act==='claim'){
   const result=(act==='accept'?acceptCityOrder:claimCityOrder)(world.profile,q.id,city,npcId);
   world.onAlert?.(result.msg);if(result.ok)world.onLootLog?.(result.msg);onRefreshHud?.();rerender?.();return;
  }
  const target=act==='npc'?q.city:q.target;
  if(act==='npc'&&city===target){
   const npc=world.zone.npcs?.find(n=>n.id===q.npc||q.npc==='guide'&&n.id.startsWith('region_guide_'));
   if(npc){world._activeNpcId=npc.id;world._activeNpcZoneId=city;world.onOpenModal?.('npc');return;}
  }
  if(city===target){closeModal?.();return;}
  if(world.startAutoTravel?.(target,{autoQuest:false})===true)closeModal?.();
  else world.onAlert?.('Chưa thể đi tới địa danh này.');
 });
}
