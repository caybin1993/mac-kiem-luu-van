import { gameAssets, preloadGameAssets } from '../src/assets.js';
import { drawCharacterSprite, drawHudPortrait } from '../src/sprites.js';
import { getUiIconUrl,getMountIconUrl,getWeaponArtUrl } from '../src/itemArt.js';
const $=s=>document.querySelector(s);
const byId=id=>document.getElementById(id);
const sampleStats={
  'hud-player-name':'Lăng Nhược Khê','hud-realm-name':'Phi Thăng · Chân Tiên','hud-cp-val':'1.39M',
  'hud-hp-text':'99,646 / 99,646','hud-mp-text':'3,071 / 4,199','hud-xp-text':'Tu Vi 1.57M / 1.20M',
  'hud-jade-val':'304.0K','hud-weather-badge':'Ban Ngày · Thanh Minh','hud-zone-badge':'Hoàng Sa Cổ Đạo',
  'hud-quest-text':'Chính Tuyến: Xua Đuổi Sương Lang (0/5)','hud-weapon-name':'Thanh Từ Kiếm'
};
for(const [id,value] of Object.entries(sampleStats))byId(id).textContent=value;
$('#hud-hp-fill').style.width='100%';$('#hud-mp-fill').style.width='73%';$('#hud-xp-fill').style.width='100%';
$('#phone-shell').dataset.display='wide';$('#btn-admin-hud').classList.remove('hidden');$('#btn-admin-hud').classList.add('admin-active');
$('#btn-toggle-mount').classList.add('active');$('#hud-mount-label').textContent='Đang Bay';
$('#legend-row').hidden=false;$('#btn-legend-toggle').classList.add('is-open');$('#btn-legend-toggle').setAttribute('aria-expanded','true');
$('#btn-legend-toggle').onclick=()=>{const row=$('#legend-row');row.hidden=!row.hidden;$('#btn-legend-toggle').classList.toggle('is-open',!row.hidden);};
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
  const m=$('#mini-canvas'),mg=m.getContext('2d');mg.imageSmoothingEnabled=false;
  if(map.complete&&map.naturalWidth)mg.drawImage(map,0,0,m.width,m.height);
  mg.fillStyle='#fffbd7';mg.fillRect(53,31,4,4);mg.strokeStyle='#d6cfac';mg.strokeRect(35,19,40,30);
  const a=$('#hud-avatar-canvas'),ag=a.getContext('2d');
  drawHudPortrait(ag,{gender:'female',hat:'bamboo',robe:'jade',weapon:'sword'});
}
function applyPreviewArt(){
  for(const img of document.querySelectorAll('[data-px-icon],[data-ui-icon]')){
    const id=img.dataset.pxIcon||img.dataset.uiIcon;img.src=gameAssets.icons?.[id]||getUiIconUrl(id);
  }
  $('#nav-mount-wing-icon').src=getMountIconUrl('qilin');$('#hud-weapon-img').src=getWeaponArtUrl('sword');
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
