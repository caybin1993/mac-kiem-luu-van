import {formatNumber} from './progressionFeedback.js';
import {invokeOnlineGame} from './firebaseService.js?v=20261226q';
const GOODS={spiritToken:'Linh Tín',jadeShard:'Ngọc Tủy',emberSeal:'Viêm Ấn'};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderOnlineHub({world,bodyEl,titleEl}){
 titleEl.textContent='Tiên Hội · Máy Chủ';
 const root=document.createElement('div');root.className='online-hub';bodyEl.replaceChildren(root);
 let tab=world._onlineTab||'party',state=null,busy=false,error='',stopped=false,timer;
 const tabs=[['party','Tổ Đội'],['duel','Luận Kiếm'],['rank','Xếp Hạng'],['guild','Tông Môn'],['market','Giao Dịch']];
 const mounted=()=>!stopped&&root.isConnected&&bodyEl.contains(root)&&!bodyEl.closest(".modal-backdrop")?.classList.contains("hidden");
 const send=async(action,args={})=>{
  if(busy||!mounted())return;busy=true;error='';
  try{state=await invokeOnlineGame(world.profile,action,args);}catch(e){error=e?.message||'Máy chủ chưa sẵn sàng.';}
  finally{busy=false;if(mounted())render();}
 };
 const btn=(label,action,args={},disabled=false)=>`<button type="button" class="ui-btn-sm ${disabled?'':'red'}" data-action="${esc(action)}" data-args="${esc(JSON.stringify(args))}" ${disabled?'disabled':''}>${esc(label)}</button>`;
 function render(){
  if(!mounted())return;
  const focused=root.contains(document.activeElement)&&['INPUT','SELECT'].includes(document.activeElement?.tagName);
  if(focused&&state&&!error)return;
  let content='';
  if(!state)content=`<div class="ui-card"><b>Tiên Hội trực tuyến</b><p>Đăng nhập Firebase để kết nối Tiên Hội trên gói miễn phí.</p>${btn('Thử kết nối','snapshot',{},busy)}</div>`;
  else{
   const me=state.me,people=state.people||[],name=uid=>uid===me.uid?me.name:people.find(x=>x.uid===uid)?.name||'Đạo hữu';
   const inInv=(state.invites||[]).filter(i=>i.to===me.uid);
   const invitations=inInv.map(i=>`<div class="ui-card ui-row"><div>${esc(name(i.from))} mời ${i.kind==='party'?'vào tổ đội':'luận kiếm'}.</div><div>${btn('Nhận','accept',{id:i.id})} ${btn('Từ chối','decline',{id:i.id})}</div></div>`).join('');
   if(tab==='party')content=`<div class="ui-card"><b>Tổ đội ${state.party?state.party.members.length+'/4':'chưa tham gia'}</b><small style="display:block">Thành viên và lời mời được lưu trên máy chủ.</small>${state.party?`<p>${state.party.members.map(u=>esc(name(u))+(u===state.party.leader?' (Đội trưởng)':'')).join(' · ')}</p>${btn('Rời đội','partyLeave')}`:''}</div>${invitations}${people.map(x=>`<div class="ui-card ui-row"><div><b>${esc(x.name)}</b><small style="display:block;color:${x.online?'#83e0a8':'#9ea2a7'}">${x.online?'Đang online':'Ngoại tuyến'}</small></div>${btn('Mời','invite',{target:x.uid,kind:'party'},!x.online)}</div>`).join('')||'<div class="ui-card">Chưa có đạo hữu khác vào Tiên Hội.</div>'}`;
   if(tab==='duel'){
    const d=state.duel;const active=d?.status==='active';
    const moveNames={strike:'Kiếm kích',guard:'Hộ thể',spell:'Linh kỹ'};
    content=`<div class="ui-card"><b>Luận Kiếm trực tuyến 1v1</b><p>Hai đạo hữu thay phiên thi triển kỹ năng. Firestore kiểm tra lượt và sinh lực; giao hữu không tính điểm hạng hay thưởng vật phẩm.</p></div>${invitations}`;
    if(d){const other=d.players.find(u=>u!==me.uid),myTurn=d.turn===me.uid;
     content+=`<div class="ui-card"><div class="ui-row"><b>${esc(me.name)}</b><b>${esc(name(other))}</b></div><div class="ui-row"><span>HP ${d.hp[me.uid]}/100 · MP ${d.energy[me.uid]}/5</span><span>HP ${d.hp[other]}/100 · MP ${d.energy[other]}/5</span></div><p>${active?(myTurn?'Đến lượt bạn':'Đang chờ đối thủ'):d.status==='done'?(d.winner===me.uid?'Đại thắng!':'Thất bại')+(d.rated?' · Đã tính hạng':' · Không tính hạng'):'Trận đã kết thúc'}</p>
      ${active?`<small>Hạn lượt: ${Math.max(0,Math.ceil((d.deadline-state.now)/1000))} giây</small><div class="ui-row" style="flex-wrap:wrap">${btn('Kiếm kích','duelAction',{id:d.id,move:'strike'},!myTurn)}${btn('Hộ thể','duelAction',{id:d.id,move:'guard'},!myTurn)}${btn('Linh kỹ','duelAction',{id:d.id,move:'spell'},!myTurn||d.energy[me.uid]<3)}${d.deadline<=state.now?btn('Kết thúc do hết hạn','duelTimeout',{id:d.id}):''}</div>`:''}<div style="font-size:11px">${d.log.slice(-5).map(l=>esc(name(l.uid))+' · '+moveNames[l.move]+(l.damage?' −'+l.damage+' HP':'')).join('<br>')}</div></div>`;
    }
    if(!active)content+=people.map(x=>`<div class="ui-card ui-row"><span>${esc(x.name)}</span>${btn('Thách đấu','invite',{kind:'duel',target:x.uid},!x.online)}</div>`).join('');
   }
   if(tab==='rank')content=`<div class="ui-card"><b>Bảng lực chiến tham khảo</b><p>CP được tài khoản tự đồng bộ từ hồ sơ công khai, không phải điểm PvP đã xác thực.</p></div>${state.leaderboard.map((x,i)=>`<div class="ui-card ui-row"><span>#${i+1} · ${esc(x.name)}</span><b>${formatNumber(x.cp)}</b></div>`).join('')}`;
   if(tab==='guild')content=`<div class="ui-card"><b>Tông môn người chơi</b>${state.guild?`<p>${esc(state.guild.name)} · ${state.guild.members.length}/20</p><small>${state.guild.members.map(u=>esc(name(u))+(u===state.guild.leader?' (Tông chủ)':'')).join(' · ')}</small><div>${btn('Rời tông','guildLeave')}</div>`:`<div class="ui-row"><input id="online-guild-name" maxlength="28" placeholder="Tên tông môn"><button type="button" class="ui-btn-sm red" data-create-guild>Tạo tông môn</button></div>`}</div>${state.guilds.map(g=>`<div class="ui-card ui-row"><span>${esc(g.name)} · ${g.count}/20</span>${btn('Gia nhập','guildJoin',{id:g.id},!!state.guild||g.count>=20)}</div>`).join('')}`;
   if(tab==='market')content=`<div class="ui-card"><b>Tiên Thị — tạm khóa</b><p>Gói miễn phí chưa có dịch vụ xác thực kho và trao đổi tài sản trên máy chủ. Không tự bật gói trả phí.</p></div>`;
  }
  root.innerHTML=`<div class="online-tabs">${tabs.map(([id,n])=>`<button class="ui-btn-sm ${tab===id?'red':''}" data-tab="${id}">${n}</button>`).join('')}</div>${error?`<div class="ui-card" role="alert" style="color:#ffb4a2">${esc(error)}</div>`:''}${content}<div style="text-align:center;margin-top:8px">${btn('Làm mới','snapshot',{},busy)}</div>`;
  root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=world._onlineTab=b.dataset.tab;render();});
  root.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>send(b.dataset.action,JSON.parse(b.dataset.args)));
  root.querySelector('[data-create-guild]')?.addEventListener('click',()=>send('guildCreate',{name:root.querySelector('#online-guild-name').value}));
  root.querySelector('[data-market-create]')?.addEventListener('click',()=>send('offerCreate',{item:root.querySelector('#market-item').value,qty:Number(root.querySelector('#market-qty').value),price:Number(root.querySelector('#market-price').value)}));
 }
 render();send('snapshot');
 const poll=async()=>{if(!mounted()){stopped=true;return;}if(state&&!root.contains(document.activeElement))await send('snapshot');else if(state&&!(root.contains(document.activeElement)&&['INPUT','SELECT'].includes(document.activeElement?.tagName)))await send('snapshot');if(mounted())timer=setTimeout(poll,30000);};
 timer=setTimeout(poll,30000);
}
