// Bảo Các local: ngoại trang độc lập, không sửa chỉ số hoặc ID trang bị gốc.
import { MOUNTS, WINGS } from './data.js';
import { CHARACTER_SKINS, getCharacterSkin } from './characterSkins.js';
import { isInterrealmProfile } from './interrealmLocalSave.js';
const BAO_KINDS = ['sword','wing','character'];
export const BAO_ITEMS = Object.freeze([
  {id:'bao-long-uyen',kind:'sword',name:'Vân Hải Long Uyên',element:'Thanh Long',price:800,color:'#72efc5',desc:'Long văn kim ngọc ôm lưỡi kiếm, linh quang xanh tựa mây biển.'},
  {id:'bao-tinh-ha',kind:'sword',name:'Cửu Diệu Tinh Hà',element:'Tinh Quang',price:1200,color:'#a2aaff',desc:'Tinh thạch lam tím hội tụ, kiếm phong sắc như ánh sao trời.'},
  {id:'bao-thien-hoa',kind:'sword',name:'Hồng Liên Thiên Hỏa',element:'Thiên Hỏa',price:1800,color:'#ff9760',desc:'Hỏa vân đỏ rực, chuôi phượng kim nâng linh kiếm niết bàn.'},
  {id:'bao-long-vu',kind:'wing',name:'Thanh Long Phù Vân',element:'Thanh Long',price:900,color:'#72efc5',desc:'Song dực lam ngọc, vảy long vàng điểm trên lớp vũ mềm.'},
  {id:'bao-ngan-ha',kind:'wing',name:'Ngân Hà Tinh Vũ',element:'Tinh Quang',price:1400,color:'#a2aaff',desc:'Lông vũ bạc tím tỏa tinh mang, uyển chuyển như ngân hà.'},
  {id:'bao-phuong-vu',kind:'wing',name:'Hồng Liên Phượng Vũ',element:'Thiên Hỏa',price:2000,color:'#ff9760',desc:'Đôi phượng dực đỏ kim, tầng lông lửa rực sáng khi vỗ cánh.'},
  ...Object.entries(CHARACTER_SKINS).map(([id,skin])=>({
    id, kind:'character', name:skin.name, element:'Ngoại trang nhân vật',
    price:skin.price, color:skin.trim, desc:skin.detail, icon:skin.icon
  }))
].map(Object.freeze));
export const baoItem=id=>BAO_ITEMS.find(i=>i.id===id);
export const baoArtUrl=id=>baoItem(id)?.icon||(baoItem(id)?`assets/bao-cac/${id}.png`:'');
export const BAO_CURRENCY='Tiên Ngọc';
export const BAO_PACKS=Object.freeze([
  {id:'tn500',amount:500},{id:'tn1200',amount:1200},{id:'tn2500',amount:2500},{id:'tn6000',amount:6000}
].map(Object.freeze));
const packById=id=>BAO_PACKS.find(pack=>pack.id===id);
export function canBaoTest(p,loc=globalThis.location){
  if(!p||p.cloudOwnerUid)return false;
  return p._studioSandbox===true||!!loc&&['127.0.0.1','localhost','[::1]','::1'].includes(loc.hostname)&&new URLSearchParams(loc.search||'').get('admin')==='1';
}
export function baoCollection(p){
  const s=p?.baoCac, owned=[...new Set((Array.isArray(s?.owned)?s.owned:[]).filter(id=>baoItem(id)))];
  const legacy=p?._studioLocalRun&&getCharacterSkin(p.characterSkin)?p.characterSkin:null;
  if(legacy&&!owned.includes(legacy))owned.push(legacy);
  const equipped=Object.fromEntries(BAO_KINDS.map(kind=>{
    const id=kind==='character'&&!Object.hasOwn(s?.equipped||{},'character')?legacy:s?.equipped?.[kind];
    return [kind,owned.includes(id)&&baoItem(id)?.kind===kind?id:null];
  }));
  const balance=s?.version===2&&Number.isSafeInteger(s.balance)&&s.balance>=0?s.balance:0;
  const history=(s?.version===2&&Array.isArray(s.history)?s.history:[]).filter(t=>t&&((t.kind==='testCredit'&&packById(t.id))||(t.kind==='purchase'&&baoItem(t.id)))&&Number.isFinite(t.at)).slice(-12).map(t=>({kind:t.kind,id:t.id,at:t.at}));
  return {version:2,balance,history,owned,equipped};
}
export function equippedCharacterSkin(p){
  if(!p||p.cloudOwnerUid)return null;
  const slot=p.baoCac?.equipped;
  if(!Object.hasOwn(slot||{},'character'))return p._studioLocalRun&&getCharacterSkin(p.characterSkin)?p.characterSkin:null;
  const id=slot.character;
  return getCharacterSkin(id)&&Array.isArray(p.baoCac?.owned)&&p.baoCac.owned.includes(id)?id:null;
}
export function baoBase(p,kind){
  const s=kind==='sword'?p?.mounts:p?.wings, list=kind==='sword'?MOUNTS:WINGS;
  return s?.unlocked?.includes(s.equipped)&&list.some(i=>i.id===s.equipped)?s.equipped:null;
}
export function baoSkin(p,kind,baseId){
  if(p?.cloudOwnerUid||!baseId||baoBase(p,kind)!==baseId)return null;
  const s=p?.baoCac,id=s?.equipped?.[kind];
  return Array.isArray(s?.owned)&&s.owned.includes(id)&&baoItem(id)?.kind===kind?id:null;
}
const fail=msg=>({ok:false,msg});
function commit(p,next,persist){
  const prev=p.baoCac;
  p.baoCac=next;
  let ok=false;try{ok=p._studioSandbox===true&&!isInterrealmProfile(p)||persist(p)===true;}catch{}
  if(!ok){if(prev===undefined)delete p.baoCac;else p.baoCac=prev;return fail('Chưa lưu được giao dịch. Đã hoàn lại thay đổi.');}
  return {ok:true};
}
export function creditBaoTest(p,id,persist,loc=globalThis.location){
  if(!canBaoTest(p,loc))return fail('Chỉ được nạp thử trong phòng kiểm thử local.');
  const pack=packById(id),s=baoCollection(p);
  if(!pack||!Number.isSafeInteger(s.balance+pack.amount))return fail('Gói nạp không hợp lệ.');
  s.balance+=pack.amount;
  s.history=[...s.history,{kind:'testCredit',id,at:Date.now()}].slice(-12);
  const r=commit(p,s,persist);
  return r.ok?{ok:true,msg:`Đã nạp thử ${pack.amount} Tiên Ngọc (không thanh toán thật).`}:r;
}
export function buyBao(p,id,persist,loc=globalThis.location){
  if(!canBaoTest(p,loc))return fail('Giao dịch Tiên Ngọc chính thức chưa mở.');
  const item=baoItem(id),s=baoCollection(p);
  if(!item)return fail('Không có tiên phẩm này.');
  if(s.owned.includes(id))return fail('Đã sở hữu ngoại trang này.');
  if(s.balance<item.price)return fail('Không đủ Tiên Ngọc.');
  s.owned.push(id);
  s.balance-=item.price;
  s.history=[...s.history,{kind:'purchase',id,at:Date.now()}].slice(-12);
  const r=commit(p,s,persist);
  return r.ok?{ok:true,msg:'Đã mua '+item.name+'.'}:r;
}
export function equipBao(p,id,kind,persist){
  if(p.cloudOwnerUid)return fail('Bảo Các online chưa mở giao dịch.');
  const s=baoCollection(p);
  if(!BAO_KINDS.includes(kind)||id!==null&&(!s.owned.includes(id)||baoItem(id)?.kind!==kind))return fail('Chưa sở hữu ngoại trang này.');
  s.equipped[kind]=id;
  const r=commit(p,s,persist);
  return r.ok?{ok:true,msg:id?(kind==='character'||baoBase(p,kind)?'Đã áp dụng ngoại trang.':'Đã chọn ngoại trang; sẽ hiện khi trang bị vật phẩm gốc.'):'Đã trở về ngoại hình gốc.'}:r;
}
const images=new Map();
export function baoSprite(id){
  if(!baoItem(id)||typeof Image!=='function')return null;
  if(!images.has(id)){const img=new Image();img.src=baoArtUrl(id);images.set(id,img);}
  const img=images.get(id);return img.complete&&img.naturalWidth>0?img:null;
}
