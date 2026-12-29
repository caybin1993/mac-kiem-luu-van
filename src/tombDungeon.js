// Cổ Mộ Tàng Kiếm: hình ảnh và hình học kỹ năng riêng; không đổi ID quái gốc.
const TAU=Math.PI*2;
export const TOMB_MONSTERS=Object.freeze({
  guard:{name:'Cổ Mộ Kiếm Vệ',size:92,color:'#a8d6be'},
  spirit:{name:'U Hồn Kiếm Linh',size:98,color:'#8be4ff'},
  master:{name:'Huyền Giáp Kiếm Chủ',size:165,color:'#d7d88a'}
});
export const TOMB_ARTS=[['guard','guard','spirit'],['guard','spirit','spirit','guard'],['master']];
export const TOMB_WAVE_NAMES=['Kiếm Vệ Canh Mộ','U Hồn Thức Tỉnh','Huyền Giáp Kiếm Chủ'];
let mapImg;
const frames=new Map();
export function tombMapArt(){
  if(typeof Image!=='function')return null;
  if(!mapImg){mapImg=new Image();mapImg.src='assets/sword-tomb/map.jpg';}
  return mapImg.complete&&mapImg.naturalWidth>0?mapImg:null;
}
function frame(kind,index){
  if(!TOMB_MONSTERS[kind]||typeof Image!=='function')return null;
  const key=kind+'-'+index;
  if(!frames.has(key)){const im=new Image();im.src=`assets/sword-tomb/${key}.png`;frames.set(key,im);}
  const im=frames.get(key);return im?.complete&&im.naturalWidth>0?im:null;
}
export function preloadTomb(){tombMapArt();for(const k of Object.keys(TOMB_MONSTERS))for(let n=0;n<3;n++)frame(k,n);}
export function tombObstacles(zone){
  const w=zone.w,h=zone.h;
  return [
    {kind:'wall',x1:0,y1:0,x2:w,y2:h*.175},
    {kind:'wall',x1:0,y1:h*.175,x2:w*.105,y2:h},
    {kind:'wall',x1:w*.895,y1:h*.175,x2:w,y2:h},
    {kind:'wall',x1:w*.105,y1:h*.925,x2:w*.895,y2:h}
  ];
}
export function tombFrame(e,time){return e.cast||e.attackAnim>0?2:e.moving?Math.floor(time*6)%2:0;}
export function drawTombAmbience(g,zone,time){
  const w=zone.w,h=zone.h;
  g.save();
  const cx=w*.5,cy=h*.50;
  // Linh khí thấp, không che cảnh báo sát thương.
  g.globalAlpha=.22+.08*Math.sin(time*2);
  ring(g,cx,cy,w*.13,time*.45,time*.45+TAU*.76,'#b4f4dc',2);
  for(let i=0;i<8;i++){
    const a=i*TAU/8+time*.25;const x=cx+Math.cos(a)*w*.14,y=cy+Math.sin(a)*h*.103;
    g.fillStyle='#ceeed0';g.fillRect(Math.round(x),Math.round(y),3,3);
  }
  for(const [nx,ny] of [[.065,.29],[.94,.29],[.065,.59],[.94,.59],[.32,.14],[.67,.14],[.30,.90],[.69,.90]]){
    const x=w*nx,y=h*ny;
    g.globalAlpha=.12+.05*Math.sin(time*3+nx*10);g.fillStyle='#66e7cd';g.beginPath();g.arc(x,y,22,0,TAU);g.fill();
    for(let j=0;j<3;j++){const t=(time*.6+j/3)%1;g.globalAlpha=(1-t)*.5;g.fillRect(Math.round(x+Math.sin(t*7+j)*7),Math.round(y-t*24),2,2);}
  }
  g.restore();
}
function ring(g,x,y,r,a,b,stroke,width=1){
  g.strokeStyle=stroke;g.lineWidth=width;g.beginPath();g.arc(x,y,r,a,b);g.stroke();
}
function sword(g,x,y,angle,len,c){
  g.save();g.translate(x,y);g.rotate(angle);g.fillStyle='#152c39';g.fillRect(-2,-len*.19,4,len*.18);
  g.fillStyle='#c6aa69';g.fillRect(-7,-2,14,4);
  g.beginPath();g.moveTo(0,len);g.lineTo(-3,3);g.lineTo(3,3);g.closePath();g.fillStyle=c;g.fill();
  g.fillStyle='#f4ffed';g.fillRect(-.75,4,1.5,len*.75);g.restore();
}
export function drawTombMonster(g,e,time){
  const info=TOMB_MONSTERS[e.tombArt];if(!info)return false;
  const im=frame(e.tombArt,tombFrame(e,time))||frame(e.tombArt,0);if(!im)return false;
  const life=e.dead?Math.max(0,Math.min(1,(e.deathAnim||0)/.7)):1;
  const s=info.size,bob=e.tombArt==='spirit'?Math.sin(time*4+e.id)*4:e.moving?Math.abs(Math.sin(time*12))*2:Math.sin(time*3+e.id);
  g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=life;
  if(e.tombArt==='master'||e.tombArt==='spirit'){
    g.save();g.translate(0,s*.31);g.scale(1,.42);
    ring(g,0,0,s*.35,0,TAU,e.tombArt==='master'?'#d4bc6b80':'#7fcaff70',2);
    ring(g,0,0,s*.40,time*.8,time*.8+4,info.color,1.5);g.restore();
    for(let i=0;i<(e.boss?7:4);i++){const a=i*TAU/(e.boss?7:4)+time*.8;g.fillStyle=info.color;g.fillRect(Math.round(Math.cos(a)*s*.39),Math.round(Math.sin(a)*s*.32-14),2,2);}
  }
  g.translate((e.attackAnim||0)*e.facing*19,-bob);g.scale(e.facing<0?-1:1,1);
  if(e.hitFlash>0)g.filter='brightness(1.35)';else if(e.phase===2)g.filter='saturate(1.3)';
  g.drawImage(im,-s/2,-s*.68,s,s);
  g.restore();return true;
}
export function tombCast(zone,e,target,base,difficulty='normal'){
  if(!TOMB_MONSTERS[e.tombArt])return base;
  const x=target.x,y=target.y,a=Math.atan2(y-e.y,x-e.x),amp=difficulty==='nightmare'?1.18:difficulty==='elite'?1.08:1;
  const zones=[],put=(px,py,r)=>zones.push({x:Math.max(40,Math.min(zone.w-40,px)),y:Math.max(40,Math.min(zone.h-40,py)),radius:r*amp});
  let style,name,color,windup;
  if(e.tombArt==='guard'){style='slash';name='Cổ Kiếm Trảm';color='#e2c888';windup=.68;put(x,y,34);}
  else if(e.tombArt==='spirit'){style='spirit';name='U Hồn Kiếm Khí';color='#91d8ff';windup=.88;put(x,y,42);}
  else{
    const turn=(e.tombTurn||0)%3;e.tombTurn=(e.tombTurn||0)+1;
    const rage=e.phase===2?1.15:1;
    if(turn===0){style='slash';name='Huyền Giáp Trảm';color='#e9cd89';windup=1.05;for(let i=0;i<3;i++)put(e.x+Math.cos(a)*(43+i*45),e.y+Math.sin(a)*(43+i*45),48*rage);}
    else if(turn===1){style='rain';name='Vạn Kiếm Quy Tông';color='#8de9d6';windup=1.35;put(x,y,56*rage);for(let i=0;i<4;i++){const b=a+i*TAU/4;put(x+Math.cos(b)*92,y+Math.sin(b)*92,38*rage);}}
    else{style='array';name='Táng Kiếm Huyền Trận';color='#cfb0ff';windup=1.5;put(e.x,e.y,86*rage);for(let i=0;i<5;i++){const b=a+i*TAU/5;put(e.x+Math.cos(b)*145,e.y+Math.sin(b)*145,43*rage);}}
    if(e.phase===2)windup*=.88;
  }
  return {...base,x,y,total:windup,left:windup,zones,radius:zones[0].radius,tombStyle:style,name,color,angle:a};
}
export function drawTombThreat(g,e,time){
  const a=e.cast;if(!a?.tombStyle)return false;
  const p=Math.min(1,1-a.left/a.total);
  g.save();
  for(const z of a.zones){
    g.fillStyle='#df765b24';g.beginPath();g.arc(z.x,z.y,z.radius,0,TAU);g.fill();
    ring(g,z.x,z.y,z.radius,0,TAU,'#fa8572',2);ring(g,z.x,z.y,z.radius-5,-Math.PI/2,-Math.PI/2+p*TAU,a.color,3);
    if(e.boss)for(let i=0;i<6;i++){const b=time*.55+i*TAU/6;g.fillStyle=a.color;g.fillRect(Math.cos(b)*(z.radius-9)+z.x-1,Math.sin(b)*(z.radius-9)+z.y-1,3,3);}
  }
  if(e.boss){g.font='bold 12px sans-serif';g.textAlign='center';const w=g.measureText(a.name).width+14;g.fillStyle='#11252feb';g.fillRect(a.x-w/2,a.y-12,w,19);g.fillStyle=a.color;g.fillText(a.name,a.x,a.y+2);}
  g.restore();return true;
}
export function drawTombImpact(g,fx){
  const t=1-fx.life/fx.maxLife,r=fx.radius;
  g.save();g.translate(fx.x,fx.y);g.globalAlpha*=Math.max(0,1-t);
  ring(g,0,0,r*(.35+.65*t),0,TAU,fx.color,2.5);
  if(fx.style==='slash'){g.rotate(fx.angle||0);for(let i=0;i<2;i++)ring(g,-r*.24,0,r*(.65+i*.2),-.9+t*.4,.9+t*.4,i?'#fff0c0':fx.color,3+i*3);}
  else if(fx.style==='spirit'){g.rotate(fx.angle||0);sword(g,0,-r*.55+t*r,0,r*1.25,fx.color);}
  else if(fx.style==='rain'){for(let i=0;i<3;i++){const dx=(i-1)*r*.38;sword(g,dx,-100+t*85,0,48,fx.color);}}
  else{for(let i=0;i<6;i++){const a=i*TAU/6+t*.8;sword(g,Math.cos(a)*r*.7,Math.sin(a)*r*.7,a-Math.PI/2,r*.42,fx.color);}}
  for(let i=0;i<8;i++){const a=i*TAU/8;g.fillStyle=i%2?fx.color:'#fff7c5';g.fillRect(Math.cos(a)*r*t-1,Math.sin(a)*r*t-1,3,3);}
  g.restore();
}
