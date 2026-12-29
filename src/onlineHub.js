import {formatNumber} from './progressionFeedback.js';
import {invokeOnlineGame,invokeMarket} from './firebaseService.js?v=20261229outfit1';
import {pushPartyChatEvent} from './onlineFeatures.js?v=20261229secure1';
import {WEAPONS} from './data.js';

const MARKET_MATERIALS=[
 ['frontierSeal','Ấn Ngoại Vực'],
 ['spiritCore','Linh Hạch'],
 ['heavenEssence','Thiên Hoa Tinh Túy'],
 ['ascensionShard','Mảnh Phi Thăng'],
 ['iron','Huyền Thiết'],
 ['sand','Minh Văn Sa'],
 ['enhStone','Cường Hóa Thạch'],
 ['feather','Thanh Vũ']
];
const MAT_NAMES=Object.fromEntries(MARKET_MATERIALS);
const GOODS={spiritToken:'Linh Tín',jadeShard:'Ngọc Tủy',emberSeal:'Viêm Ấn'};
const CUR_LABEL={jade:'Linh Ngọc',nguyenBao:'Nguyên Bảo',coins:'Tiên Tệ'};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function buildSellableOptions(profile){
 const opts=[];
 for(const g of profile?.bag||[]){
  if(g&&(Number(g.rarityIdx)||0)>=2){
   opts.push({
    key:`gear:${g.id}`,category:'gear',item:g.id,maxQty:1,
    label:`[Trang bị · ${g.rarityName||'Hiếm'}] ${g.name} (Lv.${g.level||1})`
   });
  }
 }
 const frags=profile?.inheritance?.fragments||{};
 for(const [wid,cnt] of Object.entries(frags)){
  if((Number(cnt)||0)>0){
   const wName=WEAPONS[wid]?.name||wid;
   opts.push({
    key:`fragment:${wid}`,category:'fragment',item:wid,maxQty:Math.min(50,Number(cnt)),
    label:`[Tàn Trang Bí Tịch] ${wName} (Có: ${cnt})`
   });
  }
 }
 const items=profile?.items||{};
 for(const [mid,mName] of MARKET_MATERIALS){
  const cnt=Number(items[mid])||0;
  if(cnt>0){
   opts.push({
    key:`material:${mid}`,category:'material',item:mid,maxQty:Math.min(999,cnt),
    label:`[Vật liệu] ${mName} (Có: ${cnt})`
   });
  }
 }
 return opts;
}

export function renderOnlineHub({world,bodyEl,titleEl,onRefreshHud}){
 titleEl.textContent='Tiên Hội · Máy Chủ';
 const root=document.createElement('div');root.className='online-hub';bodyEl.replaceChildren(root);
 let tab=world._onlineTab||'party',state=null,marketState=null,marketFilter='all',busy=false,error='',stopped=false,timer;
 const tabs=[['party','Tổ Đội'],['duel','Luận Kiếm'],['rank','Xếp Hạng'],['guild','Tông Môn'],['market','Tiên Thị']];
 const mounted=()=>!stopped&&root.isConnected&&bodyEl.contains(root)&&!bodyEl.closest(".modal-backdrop")?.classList.contains("hidden");

 const send=async(action,args={})=>{
  if(busy||!mounted())return;busy=true;error='';
  try{
   if(tab==='market'||action.startsWith('offer')||action==='claimPayouts'){
    marketState=await invokeMarket(world.profile,action,args);
    onRefreshHud?.();
   }else{
    state=await invokeOnlineGame(world.profile,action,args);
    world.refreshPartyHud?.(state);
    if(action==='partyLeave')pushPartyChatEvent(world.profile,`${world.profile?.name||'Đạo hữu'} đã rời tổ đội.`);
    else if(action==='accept'&&state?.party)pushPartyChatEvent(world.profile,`${world.profile?.name||'Đạo hữu'} đã gia nhập tổ đội.`);
   }
  }catch(e){error=e?.message||'Máy chủ chưa sẵn sàng.';}
  finally{busy=false;if(mounted())render();}
 };

 const btn=(label,action,args={},disabled=false)=>`<button type="button" class="ui-btn-sm ${disabled?'':'red'}" data-action="${esc(action)}" data-args="${esc(JSON.stringify(args))}" ${disabled?'disabled':''}>${esc(label)}</button>`;

 function renderMarket(){
  const p=world.profile;
  const sellOpts=buildSellableOptions(p);
  if(!marketState){
   return `<div class="ui-card">
    <b>Tiên Thị · Ký Gửi & Đấu Giá (Escrow)</b>
    <p>Giao dịch <b>Trang bị hiếm</b>, <b>Tàn Trang Bí Tịch</b> và <b>Vật liệu Boss</b> bằng Linh Ngọc / Nguyên Bảo qua ký gửi Cloud Functions (phí sàn 5%).</p>
    ${btn('Kết nối Tiên Thị','snapshot',{},busy)}
   </div>`;
  }
  const me=marketState.me,offers=marketState.offers||[],now=marketState.now||Date.now();
  const filtered=offers.filter(o=>{
   if(marketFilter==='mine')return o.seller===me.uid||o.highBidder===me.uid;
   if(marketFilter!=='all')return o.category===marketFilter;
   return true;
  });
  const sellHtml=sellOpts.length?`
   <div style="display:grid;gap:6px;margin-top:6px">
    <select id="mk-item" class="ol-input">${sellOpts.map(o=>`<option value="${esc(o.key)}" data-cat="${esc(o.category)}" data-id="${esc(o.item)}" data-max="${o.maxQty}">${esc(o.label)}</option>`).join('')}</select>
    <div class="ui-row" style="gap:6px;flex-wrap:wrap">
     <input id="mk-qty" class="ol-input" type="number" min="1" max="999" value="1" style="width:68px" title="Số lượng">
     <select id="mk-cur" class="ol-input" style="width:110px"><option value="jade">Linh Ngọc</option><option value="nguyenBao">Nguyên Bảo</option></select>
     <select id="mk-mode" class="ol-input" style="width:104px"><option value="buyout">Mua ngay</option><option value="auction">Đấu giá</option></select>
     <input id="mk-price" class="ol-input" type="number" min="1" value="50" style="width:90px" placeholder="Giá">
     <input id="mk-buyout" class="ol-input" type="number" min="0" value="0" style="width:96px;display:none" placeholder="Mua đứt">
     <button type="button" class="ui-btn-sm gold" data-market-create>Đăng Ký Gửi</button>
    </div>
   </div>`
   :'<small style="color:#a7baba">Túi chưa có Trang bị Hiếm (≥ Hiếm), Tàn Trang Bí Tịch hoặc Vật liệu Boss để rao bán.</small>';

  const offersHtml=filtered.map(o=>{
   const cur=CUR_LABEL[o.currency]||o.currency;
   const isMine=o.seller===me.uid;
   const remMin=Math.max(1,Math.ceil((o.expires-now)/60000));
   const remLabel=remMin>=60?`${Math.floor(remMin/60)}h${remMin%60}p`:`${remMin}p`;
   const gearDesc=o.gear?`<div style="font-size:10px;color:#a8e6cf">${Object.entries(o.gear.stats||{}).map(([k,v])=>`${k.toUpperCase()} +${v}`).join(' · ')}</div>`:'';
   const bidInfo=o.mode==='auction'
    ?`<small style="color:#ffd87a">Đấu giá: ${o.highBid>0?`Cao nhất <b>${formatNumber(o.highBid)}</b> (${esc(o.highBidderName)})`:`Khởi điểm <b>${formatNumber(o.price)}</b>`} ${o.buyoutPrice>0?`· Mua đứt ${formatNumber(o.buyoutPrice)}`:''} ${cur}</small>`
    :`<small style="color:#7ef0be">Mua ngay: <b>${formatNumber(o.price)} ${cur}</b></small>`;
   const nextBid=o.highBid>0?Math.max(o.highBid+1,Math.ceil(o.highBid*1.05)):o.price;
   const actions=isMine
    ?btn('Hủy tin','offerCancel',{id:o.id},o.mode==='auction'&&o.highBid>0)
    :`${o.mode==='auction'?`<span style="display:inline-flex;gap:4px;align-items:center"><input class="ol-input" data-bid-input="${esc(o.id)}" type="number" min="${nextBid}" value="${nextBid}" style="width:72px">${btn('Trả giá','offerBid',{id:o.id},o.highBidder===me.uid)}</span>`:''}${(o.mode!=='auction'||o.buyoutPrice>0)?btn('Mua','offerBuy',{id:o.id},busy):''}`;
   return `<div class="ui-card" style="margin-bottom:6px">
    <div class="ui-row"><b>${esc(o.label||GOODS[o.item]||MAT_NAMES[o.item]||o.item)} ×${o.qty}</b><small style="color:#9eb6c4">${esc(o.sellerName||'Đạo hữu')} · Còn ${remLabel}</small></div>
    ${gearDesc}
    <div class="ui-row" style="margin-top:4px;flex-wrap:wrap;gap:6px">${bidInfo}<div style="display:flex;gap:4px;flex-wrap:wrap">${actions}</div></div>
   </div>`;
  }).join('')||'<div class="ui-card">Chưa có vật phẩm nào trong mục này.</div>';

  return `
   <div class="ui-card">
    <div class="ui-row"><b>Tiên Thị · Chợ Ký Gửi & Đấu Giá</b><small style="color:#ffe28a">💎 ${formatNumber(p.jade||0)} Ngọc · 🪙 ${formatNumber(p.nguyenBao||0)} NB</small></div>
    ${sellHtml}
   </div>
   <div class="dudo-tabs" style="margin:6px 0">
    ${[['all','Tất cả'],['gear','Trang Bị'],['fragment','Bí Tịch'],['material','Vật Liệu'],['mine','Của Tôi']].map(([fid,fl])=>`<button type="button" class="ui-btn-sm ${marketFilter===fid?'red':''}" data-mfilter="${fid}">${fl}</button>`).join('')}
   </div>
   ${offersHtml}
  `;
 }

 function render(){
  if(!mounted())return;
  const focused=root.contains(document.activeElement)&&['INPUT','SELECT'].includes(document.activeElement?.tagName);
  if(focused&&((tab==='market'&&marketState)||state)&&!error)return;
  let content='';
  if(tab==='market'){
   content=renderMarket();
  }else if(!state){
   content=`<div class="ui-card"><b>Tiên Hội trực tuyến</b><p>Đăng nhập Firebase để kết nối Tiên Hội.</p>${btn('Thử kết nối','snapshot',{},busy)}</div>`;
  }else{
   const me=state.me,people=state.people||[],name=uid=>uid===me.uid?me.name:people.find(x=>x.uid===uid)?.name||'Đạo hữu';
   const inInv=(state.invites||[]).filter(i=>i.to===me.uid);
   const outInv=(state.outgoingInvites||[]).filter(i=>i.from===me.uid);
   const invitations=inInv.map(i=>`<div class="ui-card ui-row"><div>${esc(name(i.from))} mời ${i.kind==='party'?'vào tổ đội':'luận kiếm'}.</div><div>${btn('Nhận','accept',{id:i.id})} ${btn('Từ chối','decline',{id:i.id})}</div></div>`).join('');
   const waitingParty=outInv.filter(i=>i.kind==='party').map(i=>`<div class="ui-card"><small style="color:#ffd87a">⏳ Đang chờ ${esc(name(i.to))} đồng ý vào tổ đội...</small></div>`).join('');
   const waitingDuel=outInv.filter(i=>i.kind==='duel').map(i=>`<div class="ui-card"><small style="color:#ffd87a">⏳ Đang chờ ${esc(name(i.to))} đồng ý tỷ thí...</small></div>`).join('');
   if(tab==='party')content=`<div class="ui-card"><b>Tổ đội ${state.party?state.party.members.length+'/4':'chưa tham gia'}</b><small style="display:block">Thành viên và lời mời được lưu trên máy chủ.</small>${state.party?`<p>${state.party.members.map(u=>esc(name(u))+(u===state.party.leader?' (Đội trưởng)':'')).join(' · ')}</p>${btn('Rời đội','partyLeave')}`:''}</div>${waitingParty}${invitations}${people.map(x=>`<div class="ui-card ui-row"><div><b>${esc(x.name)}</b><small style="display:block;color:${x.online?'#83e0a8':'#9ea2a7'}">${x.online?'Đang online':'Ngoại tuyến'}</small></div>${btn('Mời','invite',{target:x.uid,kind:'party'},!x.online)}</div>`).join('')||'<div class="ui-card">Chưa có đạo hữu khác vào Tiên Hội.</div>'}`;
   if(tab==='duel'){
    const d=state.duel;const active=d?.status==='active';
    const moveNames={strike:'Kiếm kích',guard:'Hộ thể',spell:'Linh kỹ'};
    content=`<div class="ui-card"><b>Luận Kiếm trực tuyến 1v1</b><p>Hai đạo hữu thay phiên thi triển kỹ năng. Firestore kiểm tra lượt và sinh lực.</p></div>${waitingDuel}${invitations}`;
    if(d){const other=d.players.find(u=>u!==me.uid),myTurn=d.turn===me.uid;
     content+=`<div class="ui-card"><div class="ui-row"><b>${esc(me.name)}</b><b>${esc(name(other))}</b></div><div class="ui-row"><span>HP ${d.hp[me.uid]}/100 · MP ${d.energy[me.uid]}/5</span><span>HP ${d.hp[other]}/100 · MP ${d.energy[other]}/5</span></div><p>${active?(myTurn?'Đến lượt bạn':'Đang chờ đối thủ'):d.status==='done'?(d.winner===me.uid?'Đại thắng!':'Thất bại')+(d.rated?' · Đã tính hạng':' · Không tính hạng'):'Trận đã kết thúc'}</p>
      ${active?`<small>Hạn lượt: ${Math.max(0,Math.ceil((d.deadline-state.now)/1000))} giây</small><div class="ui-row" style="flex-wrap:wrap">${btn('Kiếm kích','duelAction',{id:d.id,move:'strike'},!myTurn)}${btn('Hộ thể','duelAction',{id:d.id,move:'guard'},!myTurn)}${btn('Linh kỹ','duelAction',{id:d.id,move:'spell'},!myTurn||d.energy[me.uid]<3)}${d.deadline<=state.now?btn('Kết thúc do hết hạn','duelTimeout',{id:d.id}):''}</div>`:''}<div style="font-size:11px">${d.log.slice(-5).map(l=>esc(name(l.uid))+' · '+moveNames[l.move]+(l.damage?' −'+l.damage+' HP':'')).join('<br>')}</div></div>`;
    }
    if(!active)content+=people.map(x=>`<div class="ui-card ui-row"><span>${esc(x.name)}</span>${btn('Thách đấu','invite',{kind:'duel',target:x.uid},!x.online)}</div>`).join('');
   }
   if(tab==='rank')content=`<div class="ui-card"><b>Bảng lực chiến tham khảo</b><p>CP được kiểm chứng giới hạn cảnh giới trên máy chủ.</p></div>${state.leaderboard.map((x,i)=>`<div class="ui-card ui-row"><span>#${i+1} · ${esc(x.name)}</span><b>${formatNumber(x.cp)}</b></div>`).join('')}`;
   if(tab==='guild')content=`<div class="ui-card"><b>Tông môn người chơi</b>${state.guild?`<p>${esc(state.guild.name)} · ${state.guild.members.length}/20</p><small>${state.guild.members.map(u=>esc(name(u))+(u===state.guild.leader?' (Tông chủ)':'')).join(' · ')}</small><div>${btn('Rời tông','guildLeave')}</div>`:`<div class="ui-row"><input id="online-guild-name" maxlength="28" placeholder="Tên tông môn"><button type="button" class="ui-btn-sm red" data-create-guild>Tạo tông môn</button></div>`}</div>${state.guilds.map(g=>`<div class="ui-card ui-row"><span>${esc(g.name)} · ${g.count}/20</span>${btn('Gia nhập','guildJoin',{id:g.id},!!state.guild||g.count>=20)}</div>`).join('')}`;
  }
  root.innerHTML=`<div class="online-tabs">${tabs.map(([id,n])=>`<button class="ui-btn-sm ${tab===id?'red':''}" data-tab="${id}">${n}</button>`).join('')}</div>${error?`<div class="ui-card" role="alert" style="color:#ffb4a2">${esc(error)}</div>`:''}${content}<div style="text-align:center;margin-top:8px">${btn('Làm mới','snapshot',{},busy)}</div>`;
  root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=world._onlineTab=b.dataset.tab;render();if(tab==='market'&&!marketState)send('snapshot');});
  root.querySelectorAll('[data-mfilter]').forEach(b=>b.onclick=()=>{marketFilter=b.dataset.mfilter;render();});
  root.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
   const act=b.dataset.action,args=JSON.parse(b.dataset.args);
   if(act==='offerBid'){
    const inp=root.querySelector(`[data-bid-input="${args.id}"]`);
    args.bid=Number(inp?.value||0);
   }
   send(act,args);
  });
  root.querySelector('[data-create-guild]')?.addEventListener('click',()=>send('guildCreate',{name:root.querySelector('#online-guild-name').value}));
  const modeSel=root.querySelector('#mk-mode'),buyoutInp=root.querySelector('#mk-buyout');
  if(modeSel&&buyoutInp){
   modeSel.onchange=()=>{buyoutInp.style.display=modeSel.value==='auction'?'':'none';};
  }
  root.querySelector('[data-market-create]')?.addEventListener('click',()=>{
   const sel=root.querySelector('#mk-item');const opt=sel?.selectedOptions?.[0];if(!opt)return;
   const category=opt.dataset.cat,item=opt.dataset.id,qty=category==='gear'?1:Math.max(1,Number(root.querySelector('#mk-qty')?.value||1));
   const currency=root.querySelector('#mk-cur')?.value||'jade';
   const mode=root.querySelector('#mk-mode')?.value||'buyout';
   const price=Number(root.querySelector('#mk-price')?.value||0);
   const buyoutPrice=mode==='auction'?Number(root.querySelector('#mk-buyout')?.value||0):0;
   const gear=category==='gear'?(world.profile.bag||[]).find(g=>g.id===item):null;
   send('offerCreate',{category,item,qty,label:opt.textContent,currency,mode,price,buyoutPrice,gear});
  });
 }
 render();send('snapshot');
 const poll=async()=>{if(!mounted()){stopped=true;return;}if((state||marketState)&&!root.contains(document.activeElement))await send('snapshot');else if((state||marketState)&&!(root.contains(document.activeElement)&&['INPUT','SELECT'].includes(document.activeElement?.tagName)))await send('snapshot');if(mounted())timer=setTimeout(poll,tab==='duel'?3500:30000);};
 timer=setTimeout(poll,tab==='duel'?3500:30000);
}
