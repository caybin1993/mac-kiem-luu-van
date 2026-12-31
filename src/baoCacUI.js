import { BAO_ITEMS,BAO_PACKS,baoItem,baoArtUrl,baoCollection,baoBase,buyBao,equipBao,creditBaoTest,canBaoTest } from './baoCac.js';
import { saveProfile } from './state.js';
import { drawWardrobeAvatar } from './wardrobe.js';
import { formatNumber } from './progressionFeedback.js?v=20261226p';

const gem='<i class="bc-gem" aria-hidden="true"></i>';
export function renderBaoCac({world,bodyEl,titleEl,onRefreshHud}){
  const p=world.profile;
  let kind=world._baoOpenCharacter?'character':'sword';
  const resume=baoItem(world._baoReturnItem);
  let id=resume?.kind===kind?resume.id:BAO_ITEMS.find(i=>i.kind===kind).id;
  let confirming=false,msg='',error=false,topup=false,packId=null;
  world._baoOpenCharacter=false;
  world._baoReturnItem=null;
  titleEl.textContent='Bảo Các · Tiên Phẩm';
  const currency=n=>formatNumber(Number.isFinite(n)?n:0);
  function render(){
    const item=baoItem(id),s=baoCollection(p),owned=s.owned.includes(id),active=s.equipped[kind]===id;
    const character=kind==='character',base=character?null:baoBase(p,kind);
    const online=!!p.cloudOwnerUid,test=canBaoTest(p),canBuy=test&&!online;
    const action=online?'<span>Giao dịch online chưa mở.</span>':owned
      ? character?'<button data-bc-wardrobe class="bc-buy">Đến ô Ngoại trang</button>'
        : `<button data-bc-equip class="bc-buy">${active?'Về ngoại hình gốc':'Sử dụng ngoại trang'}</button>`
      : confirming?`<button data-bc-buy class="bc-buy">Xác nhận mua</button><button data-bc-cancel>Hủy</button>`
        : `<button class="bc-buy" data-bc-confirm ${!canBuy||s.balance<item.price?'disabled':''}>Mua</button>`;
    bodyEl.innerHTML=`<section class="bc-shop">
      <div class="bc-top"><div class="bc-tabs" role="tablist" aria-label="Loại tiên phẩm"><button role="tab" aria-selected="${!topup&&kind==='sword'}" data-bc-cat="sword">Phi Kiếm</button><button role="tab" aria-selected="${!topup&&kind==='wing'}" data-bc-cat="wing">Vũ Dực</button><button role="tab" aria-selected="${!topup&&character}" data-bc-cat="character">Ngoại trang</button></div><div class="bc-wallet">${gem}<span><b>${currency(online?0:s.balance)}</b> Tiên Ngọc</span><button class="bc-topup-btn" data-bc-topup>${topup?'Về Các':'＋ Nạp'}</button></div></div>
      <div class="bc-scroll">${topup?`<section class="bc-topup-panel">
        <div class="bc-topup-head"><div class="bc-gem-large">${gem}</div><div><h3>Nạp Tiên Ngọc</h3><p>Chỉ dùng Tiên Ngọc để mua tiên phẩm trong Bảo Các. Không quy đổi từ Linh Ngọc hoặc Nguyên Bảo.</p></div></div>
        <div class="bc-topup-note">${test?'CHẾ ĐỘ KIỂM THỬ LOCAL · Không thanh toán tiền thật.':'Cổng nạp chính thức chưa kết nối. Chưa thể thanh toán.'}</div>
        <div class="bc-packs">${BAO_PACKS.map(pack=>`<button class="bc-pack ${packId===pack.id?'selected':''}" data-bc-pack="${pack.id}" ${test?'':'disabled'} aria-pressed="${packId===pack.id}">${gem}<b>${currency(pack.amount)}</b><span>Tiên Ngọc</span><small>${test?'Chọn gói thử':'Chưa mở'}</small></button>`).join('')}</div>
        ${packId&&test?`<div class="bc-topup-confirm"><span>Nạp thử ${currency(BAO_PACKS.find(x=>x.id===packId).amount)} Tiên Ngọc?</span><button class="bc-topup-btn" data-bc-credit>Xác nhận nạp thử</button><button class="bc-topup-btn secondary" data-bc-cancel-pack>Hủy</button></div>`:''}
        ${msg?`<div role="status" class="bc-message ${error?'bad':''}">${msg}</div>`:''}
        ${s.history.length&&!online?`<div class="bc-history"><b>Giao dịch kiểm thử gần đây</b>${s.history.slice(-4).reverse().map(t=>`<div><span>${t.kind==='testCredit'?'Nạp thử':baoItem(t.id).name}</span><strong class="${t.kind==='testCredit'?'plus':'minus'}">${t.kind==='testCredit'?'+':'−'}${currency(t.kind==='testCredit'?BAO_PACKS.find(x=>x.id===t.id).amount:baoItem(t.id).price)} TN</strong></div>`).join('')}</div>`:''}
      </section>`:`<div class="bc-layout">
        <div class="bc-catalog" aria-label="Tiên phẩm">${BAO_ITEMS.filter(i=>i.kind===kind).map(i=>`<button class="bc-card ${i.id===id?'selected':''}" data-bc-item="${i.id}" aria-pressed="${i.id===id}" style="--bc-accent:${i.color}"><img src="${baoArtUrl(i.id)}" alt=""><span><b>${i.name}</b><small>${s.equipped[kind]===i.id?'Đang chọn':s.owned.includes(i.id)?'Đã sở hữu':gem+' '+currency(i.price)}</small></span></button>`).join('')}</div>
        <article class="bc-feature" style="--bc-accent:${item.color}">
          <div class="bc-art"><div class="bc-moon"></div>${character?`<canvas class="bc-character-preview" width="160" height="206" aria-label="Xem trước ${item.name} trên nhân vật"></canvas>`:`<img src="${baoArtUrl(id)}" alt="${item.name}">`}<span class="bc-element">${item.element}</span></div>
          <div class="bc-info"><div class="bc-kicker">Tiên phẩm · Ngoại trang</div><h3>${item.name}</h3><p>${item.desc}</p><div class="bc-rule">Giữ nguyên chỉ số và cấp của trang bị gốc.</div>
          ${!online&&!owned&&s.balance<item.price?`<div class="bc-base">Thiếu ${currency(item.price-s.balance)} Tiên Ngọc. <button data-bc-missing>Nạp Tiên Ngọc</button></div>`:!owned&&!canBuy?'<div class="bc-base">Giao dịch chính thức chưa mở.</div>':''}
          ${character?'<div class="bc-base">Mặc vào ô Ngoại trang trong Trang bị.</div>':!base?`<div class="bc-base">Cần trang bị ${kind==='sword'?'phi kiếm':'vũ dực'} gốc để hiện ngoại trang. <button data-bc-base>Đến Ngự Kiếm</button></div>`:kind==='sword'&&!p.mounts?.mounted?'<div class="bc-base">Ngoại trang sẽ hiện khi ngự kiếm.</div>':''}
          ${msg?`<div role="status" class="bc-message ${error?'bad':''}">${msg}</div>`:''}</div>
        </article>
      </div>`}</div>
      ${topup?'':`<footer class="bc-checkout" aria-label="Thao tác tiên phẩm">
        <div class="bc-checkout-item"><strong>${item.name}</strong><small>${owned?'Đã sở hữu':gem+' '+currency(item.price)+' Tiên Ngọc'}</small></div>
        <div class="bc-actions">${action}</div>
      </footer>`}
    </section>`;
    if(character)drawWardrobeAvatar(bodyEl.querySelector('.bc-character-preview'),p,id);
    bodyEl.querySelectorAll('[data-bc-cat]').forEach(b=>b.onclick=()=>{kind=b.dataset.bcCat;id=BAO_ITEMS.find(i=>i.kind===kind).id;topup=false;packId=null;confirming=false;msg='';render();});
    bodyEl.querySelectorAll('[data-bc-item]').forEach(b=>b.onclick=()=>{id=b.dataset.bcItem;confirming=false;msg='';render();});
    bodyEl.querySelectorAll('[data-bc-pack]').forEach(b=>b.onclick=()=>{packId=b.dataset.bcPack;msg='';render();});
    const on=(sel,fn)=>{const b=bodyEl.querySelector(sel);if(b)b.onclick=fn;};
    const openTopup=()=>{topup=true;packId=null;confirming=false;msg='';render();};
    on('[data-bc-topup]',()=>{if(topup){topup=false;packId=null;msg='';render();}else openTopup();});
    on('[data-bc-missing]',openTopup);
    on('[data-bc-confirm]',()=>{confirming=true;render();});
    on('[data-bc-cancel]',()=>{confirming=false;render();});
    on('[data-bc-cancel-pack]',()=>{packId=null;render();});
    const finish=r=>{confirming=false;packId=null;msg=r.msg;error=!r.ok;if(r.ok)onRefreshHud?.();render();};
    on('[data-bc-credit]',()=>finish(creditBaoTest(p,packId,saveProfile)));
    on('[data-bc-buy]',()=>finish(buyBao(p,id,saveProfile)));
    on('[data-bc-equip]',()=>finish(equipBao(p,active?null:id,kind,saveProfile)));
    on('[data-bc-base]',()=>world.onOpenModal?.('mounts'));
    on('[data-bc-wardrobe]',()=>{
      world._bagOpenCharacter=true;
      world._bagFocusSkin=id;
      world.onOpenModal?.('bag');
    });
  }
  render();
}
