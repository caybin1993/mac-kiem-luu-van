// Thiên Lôi Yêu Vương: phụ bản sự kiện local, sprite và chiêu riêng.
const TAU=Math.PI*2;
export const THUNDER_BOSS_NAME='Thiên Lôi Yêu Vương';
export const THUNDER_BOSS_SIZE=185;
export const THUNDER_SKILLS=Object.freeze([
  {name:'Lôi Đình Trảm',kind:'slash',color:'#bfa1ff',windup:1.05,power:1.25},
  {name:'Cửu Tiêu Lạc Lôi',kind:'bolts',color:'#81d9ff',windup:1.38,power:1.5},
  {name:'Thiên Lôi Diệt Thế',kind:'nova',color:'#efadff',windup:1.75,power:1.75}
].map(Object.freeze));
export function createThunderBoss(st,realm){
  const hp=Math.max(4200,Math.round(st.atk*35));
  return {id:19029,kind:'thunderEventKing',name:THUNDER_BOSS_NAME,thunderBoss:true,lv:Math.max(5,realm*3+5),
    maxHp:hp,hp,atk:Math.max(25,Math.round(st.maxHp*.085+st.def*.42)),xp:0,jade:0,boss:true,
    x:600,y:560,homeX:600,homeY:560,facing:1,dead:false,respawn:9999,atkCd:1.1,slowTimer:0,hitFlash:0,phase:1,walkAnim:0};
}
export function thunderCast(zone,e,target){
  const skill=THUNDER_SKILLS[(e.thunderTurn||0)%3];e.thunderTurn=(e.thunderTurn||0)+1;
  const x=target.x,y=target.y,a=Math.atan2(y-e.y,x-e.x),amp=e.phase===2?1.12:1,zones=[];
  const put=(px,py,r)=>zones.push({x:Math.max(40,Math.min(zone.w-40,px)),y:Math.max(40,Math.min(zone.h-40,py)),radius:r*amp});
  if(skill.kind==='slash'){for(let i=0;i<3;i++)put(e.x+Math.cos(a)*(42+i*43),e.y+Math.sin(a)*(42+i*43),49);}
  else if(skill.kind==='bolts'){put(x,y,53);for(let i=0;i<3;i++){const b=a+i*TAU/3;put(x+Math.cos(b)*99,y+Math.sin(b)*99,42);}}
  else{put(e.x,e.y,103);for(let i=0;i<5;i++){const b=a+i*TAU/5;put(e.x+Math.cos(b)*152,e.y+Math.sin(b)*152,48);}}
  const total=skill.windup*(e.phase===2?.88:1);
  return {x,y,total,left:total,power:skill.power*(e.phase===2?1.18:1),radius:zones[0].radius,zones,thunderStyle:skill.kind,name:skill.name,color:skill.color};
}
const frames=[];
export function preloadThunderBoss(){for(let i=0;i<6;i++)getFrame(i);}
function getFrame(index){
  if(typeof Image!=='function')return null;
  if(!frames[index]){const im=new Image();im.src=`assets/thunder-boss/frame-${index}.png`;frames[index]=im;}
  const im=frames[index];return im.complete&&im.naturalWidth>0?im:null;
}
export function thunderFrame(e,time){
  if(e.dead)return 1;
  if(e.attackAnim>0)return 5;
  if(e.cast)return 4;
  if(e.moving)return 2+Math.floor(time*5)%2;
  return Math.floor(time*2)%2;
}
function arc(g,x,y,r,start,end,color,width=1){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(x,y,r,start,end);g.stroke();
}
function bolt(g,x1,y1,x2,y2,seed,color,width=2){
  const points=[[x1,y1]];for(let i=1;i<8;i++){const t=i/8;points.push([x1+(x2-x1)*t+Math.sin(seed+i*3.74)*16,y1+(y2-y1)*t+Math.cos(seed+i*2.13)*5]);}points.push([x2,y2]);
  for(const [c,w] of [[color,width*3],['#e9e3ff',width]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();}
}
export function drawThunderBoss(g,e,time){
  if(!e.thunderBoss)return false;
  const frame=getFrame(thunderFrame(e,time))||getFrame(0);if(!frame)return false;
  const dying=e.dead,progress=dying?Math.max(0,(e.deathAnim||0)/.7):1;
  g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=progress;
  const c=e.phase===2?'#e8a2ff':'#8fa7ff',bob=e.moving?Math.abs(Math.sin(time*10))*3:Math.sin(time*3)*1.5;
  g.save();g.scale(1,.37);arc(g,0,79,47,0,TAU,'#6153a366',3);arc(g,0,79,44,time, time+4,c,2);
  for(let i=0;i<7;i++){const a=time*.7+i*TAU/7;g.fillStyle=i%2?c:'#dfcdff';g.fillRect(Math.cos(a)*54-2,79+Math.sin(a)*54-2,4,4);}
  g.restore();
  if(!dying){g.globalAlpha*=.6;for(let i=0;i<3;i++){const a=time*.9+i*TAU/3;bolt(g,Math.sin(a)*46,-58+Math.cos(a)*22,Math.sin(a+.8)*55,-24+Math.cos(a+.8)*30,time*7+i,'#7465ec',1);}g.globalAlpha=progress;}
  g.translate(0,-bob);g.scale(e.facing<0?-1:1,1);
  if(e.hitFlash>0)g.filter='brightness(1.45)';
  g.drawImage(frame,-THUNDER_BOSS_SIZE/2,-THUNDER_BOSS_SIZE*.77,THUNDER_BOSS_SIZE,THUNDER_BOSS_SIZE);
  g.restore();return true;
}
export function drawThunderThreat(g,e,time){
  const a=e.cast;if(!a?.thunderStyle)return false;
  const p=Math.min(1,1-a.left/a.total);
  g.save();
  for(const z of a.zones){
    g.fillStyle='#7c48bc35';g.beginPath();g.arc(z.x,z.y,z.radius,0,TAU);g.fill();
    arc(g,z.x,z.y,z.radius,0,TAU,'#ff797f',2);arc(g,z.x,z.y,z.radius-5,-Math.PI/2,-Math.PI/2+TAU*p,a.color,3);
    for(let i=0;i<6;i++){const b=i*TAU/6+time*.65;g.fillStyle=a.color;g.fillRect(z.x+Math.cos(b)*(z.radius-10)-1,z.y+Math.sin(b)*(z.radius-10)-1,3,3);}
  }
  g.font='bold 12px sans-serif';g.textAlign='center';
  const w=g.measureText(a.name).width+14;g.fillStyle='#15203ee6';g.fillRect(a.x-w/2,a.y-10,w,20);g.fillStyle=a.color;g.fillText(a.name,a.x,a.y+4);
  g.restore();return true;
}
export function drawThunderImpact(g,fx){
  const t=1-fx.life/fx.maxLife,alpha=Math.max(0,1-t),r=fx.radius;
  g.save();g.globalAlpha*=alpha;g.translate(fx.x,fx.y);
  arc(g,0,0,r*(.32+t*.68),0,TAU,fx.color,4);arc(g,0,0,r*(.22+t*.55),0,TAU,'#e5e7ff',2);
  if(fx.style==='slash'){for(let i=0;i<3;i++)arc(g,0,-12,r*(.6+i*.12),-.9+t,1.4+t,i===1?'#ffffff':fx.color,3+i);}
  else if(fx.style==='bolts'){bolt(g,-15,-180,0,0,fx.x+fx.y,fx.color,3);bolt(g,32,-105,0,0,fx.x,fx.color,1.5);}
  else{for(let i=0;i<4;i++){const a=i*TAU/4;bolt(g,Math.cos(a)*r*.6,-120+Math.sin(a)*r*.35,0,0,fx.y+i,fx.color,2);}}
  for(let i=0;i<12;i++){const a=i*TAU/12+t;g.fillStyle=i%3===0?'#fff':fx.color;g.fillRect(Math.cos(a)*r*t-2,Math.sin(a)*r*t-2,4,4);}
  g.restore();
}
