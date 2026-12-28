import {formatNumber} from './progressionFeedback.js';
import {landscapeNoticeBounds} from './landscapeHudLayout.js';

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const exact=n=>Number(n).toLocaleString('vi-VN');
// Số hiển thị đúng với hệ số combo hiện hành, tuyệt kỹ là hiệu ứng riêng.
export function comboFeedback(count,seconds){
 const hits=clamp(Math.floor(Number(count)||0),0,99);
 const ratio=clamp((Number(seconds)||0)/3.5,0,1);
 return {hits,ratio,visible:hits>=2&&ratio>0,empowered:hits>=6,
  bonus:'+'+(Math.min(hits,10)*2.5).toLocaleString('vi-VN',{maximumFractionDigits:1})+'% sát thương',
  tier:hits>=10?'peak':hits>=6?'surge':'normal'};
}
// Chỉ đổi chữ và kích hoạt hoạt ảnh khi số liên kích thay đổi; thanh dùng transform.
export function syncComboFeedback(el,count,seconds){
 if(!el)return;
 const value=comboFeedback(count,seconds),previous=Number(el.dataset.hits||0);
 el.classList.toggle('hidden',!value.visible);
 if(!value.visible){el.dataset.hits='0';return;}
 if(previous!==value.hits){
  el.dataset.hits=String(value.hits);
  el.dataset.tier=value.tier;
  el.dataset.pulse=el.dataset.pulse==='a'?'b':'a';
  el.querySelector('#combo-count').textContent=String(value.hits);
  el.querySelector('#combo-bonus').textContent=value.bonus;
  el.querySelector('#combo-empowered').hidden=!value.empowered;
 }
 el.querySelector('#combo-fill').style.transform='scaleX('+value.ratio+')';
}
const powerNumber=n=>Math.abs(n)>=1_000_000?formatNumber(n):exact(n);
export function powerFeedback(ev){
 const from=Number(ev?.from),to=Number(ev?.to),delta=Number(ev?.delta);
 if(!Number.isFinite(from)||!Number.isFinite(to)||!Number.isFinite(delta)||delta<=0||to<=from)return null;
 return {from:powerNumber(from),to:powerNumber(to),gain:'+'+powerNumber(delta),
  exact:'Lực chiến tăng '+exact(delta)+' · '+exact(from)+' → '+exact(to)};
}
// Đặt dưới HUD trong màn dọc; màn ngang cố ý dành trung tâm cạnh trên cho thông báo.
export function positionPowerGain(el){
 const area=el?.closest?.('#game-screen'),header=area?.querySelector?.('#hud-top');
 if(!area||!header)return;
 const root=area.getBoundingClientRect(),hud=header.getBoundingClientRect();
 const scale=root.height/Math.max(1,area.clientHeight||root.height);
 const landscape=area.closest?.('#phone-shell')?.dataset.display==='landscape';
 if(landscape){
  const b=landscapeNoticeBounds(area);
  el.style.setProperty('--power-gain-top',b.top+'px');
  if(b.width>0){el.style.setProperty('--power-gain-x',b.x+'px');el.style.setProperty('--power-gain-lane',Math.max(165,b.width-8)+'px');}
  return;
 }
 const top=clamp((hud.bottom-root.top)/Math.max(.01,scale)+8,12,(area.clientHeight||root.height)*.44);
 el.style.setProperty('--power-gain-top',Math.round(top)+'px');
}
export function createPowerGainPresenter(el,{schedule=setTimeout,cancel=clearTimeout}={}){
 let timer=null;
 function clear(){if(timer!==null)cancel(timer);timer=null;el?.classList.add('hidden');}
 function show(ev){
  const data=powerFeedback(ev);if(!el||!data)return false;
  if(timer!==null)cancel(timer);
  el.querySelector('[data-power-from]').textContent=data.from;
  el.querySelector('[data-power-to]').textContent=data.to;
  el.querySelector('[data-power-gain]').textContent=data.gain;
  el.setAttribute('aria-label',data.exact);el.title=data.exact;
  positionPowerGain(el);
  el.dataset.pulse=el.dataset.pulse==='a'?'b':'a';
  el.classList.remove('hidden');
  timer=schedule(()=>{el.classList.add('hidden');timer=null;},2300);
  return true;
 }
 return {show,clear};
}
