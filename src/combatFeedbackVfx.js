import {threatAreas} from './spiritCombat.js';
import {castForHit,castHits,timelineHits} from './studioCombatModel.js';

const TAU=Math.PI*2;

export function visibleThreatAreas(enemies, view) {
 const areas=[];
 for(const enemy of enemies){
  const cast=enemy.rig?.threatArea()||enemy.cast;
  if(enemy.dead||!cast)continue;
  const hits=cast.studio?timelineHits(cast.skill):null;
  const next=hits?.[cast.fired||0];
  if(hits&&!next)continue;
  const left=next?cast.total+next.at-(cast.elapsed||0):cast.left;
  if(!(left>0))continue;
  const warning=next?castForHit(cast,next):cast;
  for(const area of warning.studio?[warning]:threatAreas(warning)){
   const skill=area.studio?area.skill:null;
   const radius=skill?.radius??area.radius;
   const reach=skill?.shape==='line'?Math.hypot(skill.length,skill.width/2):radius;
   const reachX=area.radiusX??reach;
   if(!(reach>0)||area.x+reachX<view.x||area.x-reachX>view.x+view.w||
      area.y+reach<view.y||area.y-reach>view.y+view.h)continue;
   areas.push({x:area.x,y:area.y,radius,radiusX:area.radiusX,skill,angle:area.angle||0,boss:!!enemy.boss,left});
  }
 }
 // Viền boss ở trên, đòn sắp chạm nằm trên các đòn cùng nhóm.
 return areas.sort((a,b)=>Number(a.boss)-Number(b.boss)||b.left-a.left);
}

function traceThreat(ctx, area) {
 const {x,y,radius,radiusX=radius,skill,angle}=area;
 if(skill?.shape==='line'||skill?.shape==='cone'){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  if(skill.shape==='line')ctx.rect(0,-skill.width/2,skill.length,skill.width);
  else{
   const half=skill.angle*Math.PI/360;
   ctx.moveTo(0,0);
   ctx.arc(0,0,radius,-half,half);
   ctx.closePath();
  }
  ctx.restore();
  return;
 }
 ctx.moveTo(x+radiusX,y);
 if(radiusX===radius)ctx.arc(x,y,radius,0,TAU);
 else ctx.ellipse(x,y,radiusX,radius,0,0,TAU);
 if(skill?.shape==='ring'&&skill.innerRadius>0){
  ctx.moveTo(x+skill.innerRadius,y);
  ctx.arc(x,y,skill.innerRadius,0,-TAU,true);
 }
}

export function drawThreatGround(ctx, areas) {
 if(!areas.length)return;
 ctx.save();
 ctx.beginPath();
 for(const area of areas)traceThreat(ctx,area);
 // Tô chung một lần để giao nhau không bị đậm lên và lòng vòng khuyên vẫn rỗng.
 ctx.fillStyle='rgba(220,47,48,.14)';
 ctx.fill();
 ctx.restore();
}

export function drawThreatRims(ctx, areas, zoom, overWater=false) {
 if(!areas.length)return;
 const px=1/zoom;
 ctx.save();
 ctx.lineJoin='round';
 for(const area of areas){
  const urgent=area.left<=.22;
  const width=area.boss?2.5:urgent?2:1.5;
  ctx.setLineDash(area.boss?[]:[6*px,4*px]);
  ctx.beginPath();
  traceThreat(ctx,area);
  ctx.lineWidth=(width+(overWater?3.5:2))*px;ctx.strokeStyle='#281b23';ctx.stroke();
  ctx.lineWidth=width*px;
  ctx.strokeStyle=area.boss?(urgent?'#fff1bc':'#ffbe69'):(urgent?'#ffac9c':'#ff8572');
  ctx.stroke();
 }
 ctx.restore();
}

export const LANDING_MARK_SECONDS=.78;
export const LANDING_GUIDE_RADIUS=192;

export function landingInThreat(point, areas) {
 return areas.some(area=>area.skill?castHits(area,point.x,point.y):
  Math.hypot((point.x-area.x)/(area.radiusX??area.radius),(point.y-area.y)/area.radius)<=1);
}

// Xét điểm lưới 6 đơn vị theo khoảng cách tăng dần, ưu tiên đích gần nhất bay thẳng tới được.
const guideOffsets=[];
for(let y=-LANDING_GUIDE_RADIUS;y<=LANDING_GUIDE_RADIUS;y+=6){
 for(let x=-LANDING_GUIDE_RADIUS;x<=LANDING_GUIDE_RADIUS;x+=6){
  const distance=x*x+y*y;
  if(distance>0&&distance<=LANDING_GUIDE_RADIUS**2)guideOffsets.push({x,y,distance});
 }
}
guideOffsets.sort((a,b)=>a.distance-b.distance);

export function nearestLandingOutsideThreats(origin, areas, walk, fly) {
 for(const offset of guideOffsets){
  const point={x:origin.x+offset.x,y:origin.y+offset.y};
  if(!landingInThreat(point,areas)&&walk.free(point)&&fly.clear(origin,point))return point;
 }
 return null;
}

export function drawLandingGuide(ctx, origin, target, zoom) {
 const dx=target.x-origin.x,dy=target.y-origin.y;
 const distance=Math.hypot(dx,dy)*zoom;
 const tip=Math.min(distance,48);
 const angle=Math.atan2(dy,dx);
 ctx.save();
 ctx.translate(origin.x,origin.y);
 ctx.rotate(angle);
 ctx.scale(1/zoom,1/zoom);
 ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();
 ctx.moveTo(tip-20,0);ctx.lineTo(tip,0);
 ctx.moveTo(tip-9,-7);ctx.lineTo(tip,0);ctx.lineTo(tip-9,7);
 if(distance>58){
  ctx.moveTo(distance-5,0);ctx.lineTo(distance,-5);ctx.lineTo(distance+5,0);
  ctx.lineTo(distance,5);ctx.closePath();
 }
 ctx.lineWidth=6;ctx.strokeStyle='#10252a';ctx.stroke();
 ctx.lineWidth=2.5;ctx.strokeStyle='#79ffdd';ctx.stroke();
 ctx.restore();
 const hitDistance=(tip-5)/zoom;
 return {x:origin.x+Math.cos(angle)*hitDistance,y:origin.y+Math.sin(angle)*hitDistance};
}

export function drawLandingMark(ctx, cue, time, zoom, danger=false, preview=false) {
 const remaining=preview?LANDING_MARK_SECONDS:LANDING_MARK_SECONDS-(time-cue.time);
 if(remaining<=0)return;
 ctx.save();
 ctx.globalAlpha*=Math.min(1,remaining/.23);
 ctx.translate(cue.x,cue.y);
 ctx.scale(1/zoom,1/zoom);
 ctx.lineJoin='round';
 ctx.lineCap='round';
 if(preview)ctx.setLineDash([4,4]);
 ctx.beginPath();
 for(const side of [-1,1])for(const row of [-1,1]){
  ctx.moveTo(19*side,5*row);
  ctx.lineTo(19*side,10*row);
  ctx.lineTo(11*side,10*row);
 }
 ctx.moveTo(-5,1);ctx.lineTo(0,6);ctx.lineTo(5,1);
 ctx.lineWidth=6;ctx.strokeStyle='#10252a';ctx.stroke();
 ctx.lineWidth=2.5;ctx.strokeStyle=danger?'#ffd078':'#b4ffed';ctx.stroke();
 if(danger){
  ctx.fillStyle='#10252a';ctx.fillRect(22,-10,10,17);
  ctx.fillStyle='#ffd078';ctx.fillRect(26,-7,2,7);ctx.fillRect(26,2,2,2);
 }
 ctx.restore();
}

export function drawPowerGainAura(g,fx,player){
 const p=Math.max(0,Math.min(1,fx.life/fx.maxLife)),q=1-p;
 if(!p)return;
 const x=player.x,y=player.y-3,ease=1-Math.pow(1-q,3);
 const radius=19+37*ease;
 g.save();
 // Linh khí tỏa từ chân, không phủ trắng thân nhân vật.
 const halo=g.createRadialGradient(x,y,2,x,y,48);
 halo.addColorStop(0,'rgba(235,224,150,.16)');halo.addColorStop(.45,'rgba(118,217,175,.08)');halo.addColorStop(1,'rgba(118,217,175,0)');
 g.globalAlpha=p;g.fillStyle=halo;g.fillRect(x-48,y-48,96,96);
 for(let i=0;i<2;i++){
  g.strokeStyle=i?'#8de4bf':'#f2cf80';g.lineWidth=i?.8:1.3;g.globalAlpha=p*(i?.65:.88);
  g.beginPath();g.ellipse(x,y-i*5,radius-i*10,(radius-i*10)*.40,0,q*2.5+i*Math.PI,q*2.5+i*Math.PI+Math.PI*1.45);g.stroke();
 }
 // Tám tinh quang thanh mảnh theo xoắn ốc, biến mất ở cuối hoạt ảnh.
 for(let i=0;i<8;i++){
  const a=i*TAU/8+q*2.4,rr=18+ease*(11+i%3*4);
  const px=Math.round(x+Math.cos(a)*rr),py=Math.round(y+Math.sin(a)*rr*.42-q*(36+i%3*8));
  const len=3+(i%3)*2;
  g.globalAlpha=p*(.6+.4*Math.sin(Math.PI*q));g.fillStyle=i%2?'#f9e2a2':'#9deacb';
  g.fillRect(px,py-len,1,len*2+1);g.fillRect(px-2,py,5,1);
  if(i%2===0){g.fillStyle='#fffae5';g.fillRect(px,py,1,2);}
 }
 g.restore();
}
