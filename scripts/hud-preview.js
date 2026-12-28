import { gameAssets, preloadGameAssets } from '../src/assets.js';
import { drawCharacterSprite, drawHudPortrait } from '../src/sprites.js';
import { getUiIconUrl,getMountIconUrl,getWeaponArtUrl } from '../src/itemArt.js';
import { minimapProjection,syncHudRadar } from '../src/minimapProjection.js';
import {resolveDisplayLayout} from '../src/displayLayout.js';
import {syncComboFeedback,createPowerGainPresenter} from '../src/combatFeedbackUI.js';
import {renderGearPrompt,updateGearPromptStatus,positionGearPrompt} from '../src/gearPromptUI.js';
const $=s=>document.querySelector(s);
const byId=id=>document.getElementById(id);
const sampleStats={
  'hud-player-name':'Lăng Nhược Khê','hud-realm-name':'Phi Thăng · Chân Tiên','hud-cp-val':'1.39M',
  'hud-hp-text':'99,646 / 99,646','hud-mp-text':'3,071 / 4,199','hud-xp-text':'1.57M / 1.20M',
  'hud-jade-val':'304.0K','hud-weather-badge':'Ban Ngày · Thanh Minh','hud-zone-badge':'Hoàng Sa Cổ Đạo',
  'hud-quest-text':'Chính Tuyến: Xua Đuổi Sương Lang (0/5)','hud-weapon-name':'Thanh Từ Kiếm'
};
for(const [id,value] of Object.entries(sampleStats))if(byId(id))byId(id).textContent=value;
$('#hud-hp-fill').style.width='100%';$('#hud-mp-fill').style.width='73%';$('#hud-xp-fill').style.width='100%';
const previewMode=new URLSearchParams(location.search).get('display');
// Chỉ minh họa phản hồi chiến đấu khi được yêu cầu rõ ràng; không nhập main/game save.
if(new URLSearchParams(location.search).get('feedback')==='1'){
 const toast=createPowerGainPresenter($('#power-gain-toast'));
 let phase=0,combo=2,start=performance.now(),nextPower=0;
 const demo=now=>{
   const t=(now-start)/1000;
   const next=Math.floor(t/.65);
   if(next!==phase){phase=next;combo=2+phase%11;}
   const pause=phase%11===10;
   syncComboFeedback($('#combo-status'),pause?0:combo,pause?0:3.5-(t%.65));
   if(t>=nextPower){toast.show({from:1390400,to:1424980,delta:34580});nextPower=t+5.5;}
   requestAnimationFrame(demo);
 };
 requestAnimationFrame(demo);
}
function previewLayout(){const layout=resolveDisplayLayout(previewMode||'wide',innerWidth,innerHeight),landscape=layout.effective==='landscape';$('#phone-shell').dataset.display=layout.effective;$('#phone-shell').dataset.mobileLandscape=String(layout.mobileLandscape);(landscape?$('#hud-bottom'):$('#field-nav-anchor'))?.append($('.bottom-nav-dock'));syncHudRadar($('#mini-canvas'));}
previewLayout();window.addEventListener('resize',previewLayout);$('#game-loading-overlay')?.classList.add('hidden');
// Mẫu minh họa trang bị, nút điều khiển chỉ đổi dữ liệu mẫu trong tab preview.
if(new URLSearchParams(location.search).get('gear')==='1'){
 document.title='Xem trước trang bị · Không lưu hồ sơ';
 const el=$('#equip-prompt'),toast=createPowerGainPresenter($('#power-gain-toast'));
 const samples=[
  {uid:'ring-preview',item:{uid:'ring-preview',slot:'ring',slotName:'Linh Giới',rarityIdx:3,rarityName:'Huyền Giai',name:'Thanh Sương Linh Giới'},old:{uid:'ring-old',slot:'ring',rarityIdx:2,name:'Thanh Sương Ngọc Giới'},cpDiff:106,beforeCp:145100,afterCp:145206,queued:0,stats:[{label:'Công',from:1379,to:1385,delta:6},{label:'Bạo kích',from:36.4,to:38.7,delta:2.3}]},
  {uid:'belt-preview',item:{uid:'belt-preview',slot:'belt',slotName:'Đai Lưng',rarityIdx:4,rarityName:'Địa Giai',name:'Thái Hư Huyền Đai'},old:{uid:'belt-old',slot:'belt',rarityIdx:3,name:'Lưu Vân Linh Đai'},cpDiff:384,beforeCp:145206,afterCp:145590,queued:1,stats:[{label:'Sinh lực',from:18255,to:18540,delta:285},{label:'Thủ',from:241,to:263,delta:22},{label:'Bạo kích',from:38.7,to:38.1,delta:-.6}]},
  {uid:'bracer-preview',item:{uid:'bracer-preview',slot:'bracer',slotName:'Hộ Uyển',rarityIdx:5,rarityName:'Thiên Giai',name:'Cửu Thiên Hộ Uyển'},old:null,cpDiff:1250,beforeCp:145590,afterCp:146840,queued:0,stats:[{label:'Công',from:1385,to:1442,delta:57},{label:'Sinh lực',from:18540,to:19120,delta:580},{label:'Thủ',from:263,to:278,delta:15},{label:'Bạo kích',from:38.1,to:40.1,delta:2},{label:'Tốc độ',from:160,to:162,delta:2}]}
 ];
 let active=0,auto=new URLSearchParams(location.search).get('hold')!=='1',started=performance.now(),nextAt=0;
 function showNext(now){
  const q=samples[active];q.remaining=5;started=now;nextAt=0;
  const advance=wear=>{
   el.classList.add('hidden');nextAt=performance.now()+(wear?2450:450);active=(active+1)%samples.length;
   if(wear){toast.show({from:q.beforeCp,to:q.afterCp,delta:q.cpDiff});$('#hud-cp-val').textContent=(q.afterCp/1000).toFixed(1)+'K';}
  };
  renderGearPrompt(el,q,{level:0,auto},{wear:()=>advance(true),skip:()=>advance(false),auto:checked=>{auto=checked;started=performance.now();}});
  positionGearPrompt(el);
 }
 function tick(now){
  if(nextAt){if(now>=nextAt)showNext(now);}
  else{
   const q=samples[active];q.remaining=auto?Math.max(0,5-(now-started)/1000):5;
   if(auto&&q.remaining<=0){active=(active+1)%samples.length;showNext(now);}
   else {updateGearPromptStatus(el,q,auto);positionGearPrompt(el);}
  }
  requestAnimationFrame(tick);
 }
 showNext(started);requestAnimationFrame(tick);
}
$('#btn-toggle-mount').classList.add('active');$('#hud-mount-label').textContent='Đang Bay';
for(const btn of document.querySelectorAll('.dual-hud-btn'))btn.onclick=()=>{for(const other of document.querySelectorAll('.dual-hud-btn')){other.classList.toggle('active',other===btn);other.setAttribute('aria-pressed',String(other===btn));}};
$('#legend-row').hidden=true;$('#btn-legend-toggle').classList.remove('is-open');$('#btn-legend-toggle').setAttribute('aria-expanded','false');
$('#btn-legend-toggle').onclick=()=>{const row=$('#legend-row'),button=$('#btn-legend-toggle');row.hidden=!row.hidden;button.classList.toggle('is-open',!row.hidden);button.setAttribute('aria-expanded',String(!row.hidden));};
const map = new Image();map.src='assets/map-village.jpg';
function paintScene(){
  const c=$('#world-canvas'),g=c.getContext('2d'),r=c.parentElement.getBoundingClientRect();
  c.width=Math.round(r.width);c.height=Math.round(r.height);g.imageSmoothingEnabled=false;
  g.fillStyle='#384839';g.fillRect(0,0,c.width,c.height);
  if(map.complete&&map.naturalWidth){
    const scale=Math.max(c.width/map.naturalWidth,c.height/map.naturalHeight);
    g.drawImage(map,(c.width-map.naturalWidth*scale)/2,(c.height-map.naturalHeight*scale)/2,map.naturalWidth*scale,map.naturalHeight*scale);
  }
  drawCharacterSprite(g,c.width/2,c.height*.48,{gender:'female',hat:'bamboo',robe:'jade',weapon:'sword',dirMode:'down',
    mountId:'fox',wingId:'celestial',wingLv:1,scale:2.0});
  const m=$('#mini-canvas');syncHudRadar(m);
  const mg=m.getContext('2d');mg.imageSmoothingEnabled=false;mg.fillStyle='#142b28';mg.fillRect(0,0,m.width,m.height);
  if(map.complete&&map.naturalWidth){const zone={w:map.naturalWidth,h:map.naturalHeight};const p=minimapProjection(zone,{x:zone.w/2,y:zone.h/2},112,112,true);mg.drawImage(map,p.x,p.y,p.w,p.h);}
  mg.fillStyle='#17332c';mg.fillRect(53,53,6,6);mg.fillStyle='#fff1af';mg.fillRect(54,54,4,4);
  const a=$('#hud-avatar-canvas'),ag=a.getContext('2d');
  drawHudPortrait(ag,{gender:'female',hat:'bamboo',robe:'jade',weapon:'sword'});
}
function applyPreviewArt(){
  for(const img of document.querySelectorAll('[data-px-icon],[data-ui-icon]')){
    const id=img.dataset.pxIcon||img.dataset.uiIcon;img.src=gameAssets.icons?.[id]||getUiIconUrl(id);
  }
  $('#nav-mount-wing-icon').src='assets/ui/hud-v392/fly.png';$('#hud-dual-img-0').src=getWeaponArtUrl('sword');$('#hud-dual-img-1').src=getWeaponArtUrl('blade');
  const skills=['sword','lightning','potion','sword','herb1','sword','sword','lightning','potion','sword'];
  for(let i=0;i<10;i++){
    const slot=byId('sk-icon-'+i),icon=document.createElement('img');icon.className='px-icon lg';icon.alt='';
    icon.src=gameAssets.icons?.[skills[i]]||getUiIconUrl(skills[i]);slot.replaceChildren(icon);
  }
  $('#sk-cd-1').textContent='3.8';$('#sk-cd-1').classList.add('cooling');
  paintScene();
}
map.onload=paintScene;window.addEventListener('resize',paintScene);
applyPreviewArt();
preloadGameAssets().then(applyPreviewArt).catch(()=>{});
