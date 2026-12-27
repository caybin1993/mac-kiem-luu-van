import { WEAPONS, FEATURE_TEST_ARENA } from './data.js';
import { getMonsterSprite,drawCharacterSprite } from './sprites.js';
import { makeSkillVfx,drawSkillVfx,VFX_SCHOOLS } from './skillVfx.js';
import { getActiveWeaponLevel } from './weaponLevels.js';
const options=w=>w.skills.map((s,i)=>`<option value="${i}" ${i===6?'selected':''}>${i+1}. ${s.rank?s.rank+' · ':''}${s.name}</option>`).join('');
export function skillPreviewMarkup(id){
 if(!FEATURE_TEST_ARENA)return '';
 const w=WEAPONS[id]||WEAPONS.sword;
 return `<details class="skill-preview" open>
 <summary><span>✦ Võ Đài Thử Chiêu</span><small>130 kỹ năng</small></summary>
 <div class="skill-preview-inner">
 <div class="preview-controls"><label>Binh khí<select id="pv-weapon">${Object.values(WEAPONS).map(k=>`<option value="${k.id}" ${k.id===w.id?'selected':''}>${k.name}</option>`).join('')}</select></label><label>Chiêu thức<select id="pv-skill">${options(w)}</select></label></div>
 <div class="preview-canvas-wrap"><canvas id="pv-canvas" width="660" height="420" aria-label="Hoạt ảnh trình diễn kỹ năng"></canvas><span class="preview-live">● THỬ CHIÊU</span><button class="ui-btn-sm red preview-replay" id="pv-play">▶ Trình diễn</button></div>
 <div class="preview-bottom"><div><b id="pv-name"></b><small id="pv-meta"></small></div></div>
 <p id="pv-desc"></p><small class="preview-note">Thử cả kỹ năng chưa mở khóa · Không tiêu hao linh lực</small>
 </div></details>`;
}
export function bindSkillPreview(root,profile){
 if(!FEATURE_TEST_ARENA)return;
 const el=root.querySelector('.skill-preview'),canvas=root.querySelector('#pv-canvas'),weapon=root.querySelector('#pv-weapon'),slot=root.querySelector('#pv-skill');
 if(!canvas)return;
 const g=canvas.getContext('2d');let raf=0;
 function play(){
  cancelAnimationFrame(raf);
  const w=WEAPONS[weapon.value],i=Number(slot.value),s=w.skills[i],style=VFX_SCHOOLS[w.id];
  root.querySelector('#pv-name').textContent=(s.rank?s.rank+' · ':'')+s.name;root.querySelector('#pv-name').style.color=style.color;
  root.querySelector('#pv-meta').textContent=`${s.mp} linh lực · Hồi ${s.cd}s · Tầm ${s.radius}`;
  root.querySelector('#pv-desc').textContent=(s.desc||'')+(s.legend===2?' · Hai đợt sát thương.':s.legend===4?' · Ba đợt sát thương.':'');
  const W=canvas.width,H=canvas.height,form=s.type==='advanced'?s.form:s.type,advanced=s.type==='advanced';
  const scale=Math.min(1.07,(H-50)/(Math.max(100,s.radius)*2+70),(W-40)/(Math.max(100,s.radius)*2+150));
  const sx=-Math.min(s.radius*.54,135),sy=0,tx=Math.min(s.radius*.38,90),ty=0;
  const self=['heal','guard','orbit','chain','fan','line'].includes(form)||(form==='aoe'&&i!==3);
  const fx=makeSkillVfx({weapon:w.id,skill:s,slot:i,sourceX:sx,sourceY:sy,x:self?sx:tx,y:0,angle:0,points:[{x:tx,y:-10},{x:tx+36,y:-44},{x:tx+64,y:22}],seed:83+i*43,advanced});
  const duration=fx.maxLife,start=performance.now();
  function frame(now){
   if(!canvas.isConnected||!el.open)return;
   const elapsed=(now-start)/1000;const t=elapsed>duration+.38?duration*.48+.13:elapsed;fx.life=Math.max(0,duration-(t-.13));
   g.setTransform(1,0,0,1,0,0);
   const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#091525');bg.addColorStop(1,'#183d3c');g.fillStyle=bg;g.fillRect(0,0,W,H);
   g.save();g.translate(W/2,H*(s.legend===4?.65:s.legend===3?.60:.52));g.scale(scale,scale);
   g.strokeStyle='#83b8b018';g.lineWidth=1;
   for(let y=-100;y<220;y+=28){g.beginPath();g.moveTo(-800,y);g.lineTo(800,y);g.stroke();}
   for(let x=-500;x<=500;x+=50){g.beginPath();g.moveTo(x,-100);g.lineTo(x,250);g.stroke();}
   if(t>.13&&t<duration+.13)drawSkillVfx(g,fx,'ground');
   g.imageSmoothingEnabled=false;
   drawCharacterSprite(g,sx,sy,{characterId:profile.characterId||'',gender:profile.gender,robe:profile.robe,hat:profile.hat,weapon:w.id,weaponLevel:getActiveWeaponLevel(profile,w.id),facing:1,dirMode:'right',attacking:t>.13&&t<.75?Math.max(0,1-(t-.13)/.62):0,scale:1.75});
   const mon=getMonsterSprite('wolf');
   for(const [mx,my] of [[tx,ty],[tx+45,-44],[tx+68,28]]){
    g.fillStyle='#0005';g.beginPath();g.ellipse(mx,my+8,20,7,0,0,Math.PI*2);g.fill();
    g.drawImage(mon,mx-24,my-35,48,48);
   }
   if(t>.13&&t<duration+.13)drawSkillVfx(g,fx,'front');g.restore();
   if(elapsed<=duration+.38)raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
 }
 weapon.addEventListener('change',()=>{slot.innerHTML=options(WEAPONS[weapon.value]);play();});
 slot.addEventListener('change',play);root.querySelector('#pv-play').addEventListener('click',()=>{canvas.scrollIntoView({block:'center',behavior:'auto'});play();});
 el.addEventListener('toggle',()=>{if(el.open)play();else cancelAnimationFrame(raf);});
 play();
}
