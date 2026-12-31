import { WEAPONS } from '/src/data.js';
import { makeSkillVfx,drawSkillVfx } from '/src/skillVfx.js?v=20261230-clear-matte';
import { grandVfxPlan } from '/src/grandSkillVfx.js';
import { CELESTIAL_SPRITES,CELESTIAL_ANIMATIONS,celestialAnimationUrl,celestialPlan,celestialPose,celestialFrame,celestialMobileMode,celestialAnimationStatus,isCelestialCreature } from '/src/celestialVfx.js?v=20261230-clear-matte';
import { spiritSpec } from '/src/mythicVfx.js?v=20261230-clear-matte';
import { defaultSkillProgression,studySkills,studyVfxSlot } from '/src/skillProgression.js';
import { getMonsterSprite,drawCharacterSprite } from '/src/sprites.js';

const $=id=>document.getElementById(id), canvas=$('stage'),g=canvas.getContext('2d');
const formName={line:'Đường thẳng',fan:'Hình quạt',chain:'Liên kết mục tiêu',projectile:'Đạn kiếm khí',heal:'Hồi phục',circle:'Vòng tròn'};
let w=WEAPONS.sword,slot=9,fx,elapsed=0,playing=true,last=performance.now(),scale=1,monsters=[];
const previewProfile={_studioSandbox:true,_skillProgression:defaultSkillProgression()};
const skills=()=>studySkills(previewProfile,w.id);
for(const k of Object.values(WEAPONS))$('weapon').append(new Option(k.name,k.id));
function list(){
 $('skills').replaceChildren();
 skills().forEach((s,i)=>{const b=document.createElement('button'),name=document.createElement('span'),meta=document.createElement('small');name.textContent=(i+1)+'. '+s.name;meta.textContent=s.rank||'Chiêu thức';b.append(name,meta);b.setAttribute('aria-pressed',String(i===slot));b.onclick=()=>{slot=i;list();reset();};$('skills').append(b);});
}
function reset(){
 const s=skills()[slot],vfxSlot=studyVfxSlot(previewProfile,s,w.id),form=s.type==='advanced'?s.form:s.type,r=s.radius||110;
 const sx=-Math.min(125,r*.40),tx=Math.min(100,r*.35);
 const self=['heal','guard','orbit','chain','fan','line'].includes(form)||(form==='aoe'&&slot!==3);
 const cx=self?sx:tx;
 monsters=[[cx+r*.23,-r*.20],[cx+r*.45,r*.22],[cx-r*.18,r*.37]];
 if(['line','fan','chain','proj'].includes(form))monsters=[[sx+r*.40,0],[sx+r*.77,-Math.min(r*.18,s.width||40)],[sx+r*.84,Math.min(r*.17,s.width||40)]];
 const angle=Number($('aim-direction').value),cos=Math.cos(angle),sin=Math.sin(angle),rot=(x,y)=>[x*cos-y*sin,x*sin+y*cos];
 const [sourceX,sourceY]=rot(sx,0),[x,y]=rot(cx,0);monsters=monsters.map(([mx,my])=>rot(mx,my));
 fx=makeSkillVfx({weapon:w.id,skill:s,slot:vfxSlot,sourceX,sourceY,x,y,angle,facing:cos<-.12?-1:1,points:monsters.map(([x,y])=>({x,y:y-10})),seed:129+slot*39,advanced:s.type==='advanced'});
 if(form==='proj')[fx.x,fx.y]=monsters[0];
 const p=grandVfxPlan(fx);
 const celestial=celestialPlan(fx);$('celestial-name').textContent=CELESTIAL_SPRITES[celestial.main].name+(celestial.ground&&celestial.main!=='formation'?' + Cổ Pháp Trận':'');
 $('celestial-sheet').src='/'+celestialAnimationUrl(CELESTIAL_ANIMATIONS[celestial.main].file);
 scale=Math.min(1.45, (canvas.width-60)/(2*r+Math.abs(sx)+Math.abs(cx)+44),(canvas.height-90)/(2*r+65));
 $('name').textContent=s.name;$('name').style.color=fx.style.edge;
 $('meta').textContent=(s.rank||'')+' · '+formName[p.shape]+' · Tầm '+r+' · Hồi '+s.cd+'s · '+s.mp+' linh lực';
 $('desc').textContent=s.desc||'';elapsed=0;playing=true;last=performance.now();render();
}
function render(){
 if(!fx)return;
 const W=canvas.width,H=canvas.height,t=Math.min(elapsed,fx.maxLife),p=grandVfxPlan(fx);
 fx.life=fx.maxLife-t;
 fx.celestialDisabled=!$('celestial').checked;
 fx.celestialCompact=$('celestial-mobile').checked;
 const cp=celestialPlan(fx),pose=celestialPose(cp,t),animation=CELESTIAL_ANIMATIONS[cp.main];
 if(spiritSpec(fx)&&isCelestialCreature(cp.main))pose.age=t;
 const frameInfo=fx.celestialDisabled?'Đang dùng linh ảnh cũ':celestialAnimationStatus()[cp.main]?`Khung ${celestialFrame(cp.main,pose,cp.compact)+1}/${animation.frames} · ${animation.loop?(cp.compact?8:12)+' FPS':'Theo nhịp đòn'}`:'Đang dùng ảnh dự phòng';
 if($('celestial-frame').textContent!==frameInfo)$('celestial-frame').textContent=frameInfo;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#14252a';g.fillRect(0,0,W,H);
 g.fillStyle='#192f32';for(let y=0;y<H;y+=32)for(let x=0;x<W;x+=32){if((x/32+y/32)%2===0)g.fillRect(x+1,y+1,30,30);}
 g.strokeStyle='#3d5350';g.strokeRect(10,10,W-20,H-20);g.strokeStyle='#273e40';g.strokeRect(17,17,W-34,H-34);
 g.save();g.translate(W/2,H*.52);g.scale(scale,scale);g.imageSmoothingEnabled=false;
 if($('area').checked){
  g.save();g.strokeStyle=fx.style.color;g.fillStyle=fx.style.deep;g.lineWidth=1.5/scale;g.translate(p.cx,p.cy);g.rotate(p.angle);
  g.beginPath();
  if(p.shape==='line')g.rect(-12,-p.width,p.radius+12,p.width*2);
  else if(p.shape==='fan'){g.moveTo(0,0);g.arc(0,0,p.radius,-Math.acos(.42),Math.acos(.42));g.closePath();}
  else if(p.shape==='projectile'){g.moveTo(fx.sourceX-p.cx,fx.sourceY-p.cy);g.lineTo(0,0);g.setLineDash([4,5]);}
  else{g.arc(0,0,p.radius,0,Math.PI*2);if(p.shape==='chain'||p.shape==='heal')g.setLineDash([5,8]);}
  if(['line','fan','circle'].includes(p.shape)){g.globalAlpha=.13;g.fill();}
  g.globalAlpha=.75;g.stroke();g.restore();
 }
 drawSkillVfx(g,fx,'ground');
 drawCharacterSprite(g,fx.sourceX,fx.sourceY,{gender:'female',weapon:w.id,facing:fx.facing,dirMode:Math.abs(Math.cos(fx.angle))<.2?(Math.sin(fx.angle)<0?'up':'down'):fx.facing<0?'left':'right',aimAngle:fx.angle,attacking:t>0&&t<.68?1-t/.68:0,scale:1.65});
 const mon=getMonsterSprite('wolf');for(const [x,y] of monsters){g.fillStyle='#0007';g.beginPath();g.ellipse(x,y+8,19,6,0,0,Math.PI*2);g.fill();g.drawImage(mon,x-24,y-35,48,48);}
 drawSkillVfx(g,fx,'front');g.restore();
 $('progress').value=Math.round(t/fx.maxLife*1000);$('time').textContent=t.toFixed(2)+' / '+fx.maxLife.toFixed(2)+' s';
 $('phase').textContent=t===fx.maxLife?'Kết thúc':t<.16?'Khai chiêu':t/fx.maxLife<.70?'Thi triển':'Dư âm';
 $('pause').textContent=playing?'Tạm dừng':'Tiếp tục';
}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(playing){elapsed=Math.min(fx.maxLife,elapsed+dt*Number($('speed').value));if(elapsed>=fx.maxLife)playing=false;render();}requestAnimationFrame(frame);}
$('weapon').onchange=()=>{w=WEAPONS[$('weapon').value];slot=9;list();reset();};
$('play').onclick=()=>{elapsed=0;playing=true;render();};
$('pause').onclick=()=>{if(elapsed>=fx.maxLife)elapsed=0;playing=!playing;render();};
$('progress').oninput=()=>{playing=false;elapsed=Number($('progress').value)/1000*fx.maxLife;render();};
$('area').onchange=render;
$('aim-direction').onchange=reset;
$('celestial').onchange=render;
$('celestial-mobile').checked=celestialMobileMode();$('celestial-mobile').onchange=render;
list();reset();requestAnimationFrame(frame);
