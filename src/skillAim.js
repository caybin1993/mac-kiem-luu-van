/** Original skill aiming geometry. World-space, independent of UI and damage. */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function aimSpec(skill,slot){
 const custom=skill.studioSkill;
 if(custom){
  const form=custom.shape==='line'?'line':custom.shape==='cone'?'fan':custom.target==='self'?'self':'point';
  return {form,range:custom.range||140,radius:custom.radius||90,length:custom.length||custom.range||140,width:(custom.width||44)/2,halfAngle:(custom.angle||90)*Math.PI/360,color:skill.color||custom.color};
 }
 const r=skill.radius||100, form=skill.type==='heal'||['guard','orbit'].includes(skill.form)?'self':
  skill.form==='line'?'line':skill.form==='fan'?'fan':skill.form==='chain'?'chain':skill.form==='field'?'point':
  skill.type==='advanced'?'self':skill.type==='proj'?'projectile':'point';
 const range=skill.type==='advanced'?r:r+95;
 return {form,range,radius:r,length:r,width:skill.width||44,halfAngle:Math.acos(.42),color:skill.color||'#8cf5cf'};
}
export function planAim(player,zone,skill,slot,point,enemies=[]){
 const spec=aimSpec(skill,slot),dx=point.x-player.x,dy=point.y-player.y,d=Math.hypot(dx,dy);
 const angle=d>1?Math.atan2(dy,dx):player.aimAngle||0,len=Math.min(spec.range,d);
 const x=clamp(player.x+Math.cos(angle)*len,0,zone.w),y=clamp(player.y+Math.sin(angle)*len,0,zone.h);
 const eligible=enemies.filter(e=>!e.dead&&Math.hypot(e.x-player.x,e.y-player.y)<=spec.range);
 let target=null,best=36;
 for(const e of eligible){const t=Math.hypot(e.x-x,e.y-y);if(t<=best){best=t;target=e;}}
 // A projectile can acquire a creature crossed by the aimed line even if
 // its center is not precisely under the finger. No nearest-enemy fallback.
 if(spec.form==='projectile'&&!target&&len>0){
  let alongBest=Infinity;const ux=Math.cos(angle),uy=Math.sin(angle);
  for(const e of eligible){const ex=e.x-player.x,ey=e.y-player.y,along=ex*ux+ey*uy,side=Math.abs(ex*uy-ey*ux);
   if(along>=0&&along<=len&&side<=24&&along<alongBest){alongBest=along;target=e;}}
 }
 return {...spec,x,y,angle,target,clamped:d>spec.range,sourceX:player.x,sourceY:player.y};
}
export function drawSkillAim(ctx,a,zoom=1){
 if(!a)return;
 const {sourceX:sx,sourceY:sy,x,y,angle,range,radius,form,width,length,halfAngle}=a;
 const col=a.color||'#8cf5cf',scale=1/zoom;
 const circle=(cx,cy,r)=>{ctx.beginPath();ctx.arc(cx,cy,Math.max(1,r),0,Math.PI*2);};
 const line=(x1,y1,x2,y2)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
 ctx.save();ctx.lineWidth=1.4*scale;ctx.strokeStyle='#b1d9c7';ctx.globalAlpha=.58;ctx.setLineDash?.([6*scale,5*scale]);circle(sx,sy,range);ctx.stroke();ctx.setLineDash?.([]);
 ctx.globalAlpha=.20;ctx.fillStyle=col;ctx.strokeStyle=col;
 if(form==='line'||form==='projectile'){
  const l=form==='line'?length:Math.hypot(x-sx,y-sy);ctx.save();ctx.translate(sx,sy);ctx.rotate(angle);ctx.fillRect(0,-(form==='line'?width:14),l,(form==='line'?width:14)*2);ctx.globalAlpha=.88;ctx.strokeRect(0,-(form==='line'?width:14),l,(form==='line'?width:14)*2);ctx.restore();
 }else if(form==='fan'){
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.arc(sx,sy,length,angle-halfAngle,angle+halfAngle);ctx.closePath();ctx.fill();ctx.globalAlpha=.9;ctx.stroke();
 }else{
  const centered=form==='self'||form==='chain';circle(centered?sx:x,centered?sy:y,radius);ctx.fill();ctx.globalAlpha=.88;ctx.stroke();
 }
 if(form!=='self'){
  ctx.globalAlpha=.94;
  ctx.setLineDash?.([4*scale,4*scale]);
  ctx.lineWidth=3.5*scale;ctx.strokeStyle='#142329';line(sx,sy,x,y);
  ctx.lineWidth=1.5*scale;ctx.strokeStyle='#a7f5ee';line(sx,sy,x,y);
  ctx.setLineDash?.([]);
  ctx.beginPath();ctx.arc(x,y,9*scale,0,Math.PI*2);
  ctx.moveTo(x-14*scale,y);ctx.lineTo(x+14*scale,y);
  ctx.moveTo(x,y-14*scale);ctx.lineTo(x,y+14*scale);
  ctx.lineWidth=4*scale;ctx.strokeStyle='#142329';ctx.stroke();
  ctx.lineWidth=1.75*scale;ctx.strokeStyle='#d9fff7';ctx.stroke();
 }
 if(a.target&&form!=='self'){ctx.strokeStyle='#fff0ad';ctx.globalAlpha=.95;circle(a.target.x,a.target.y,19*scale);ctx.stroke();}
 const caption=a.clamped?'Giới hạn tầm đánh':form==='self'?'Chiêu quanh bản thân':'';
 if(caption){
  ctx.globalAlpha=1;ctx.font='bold '+(12*scale)+'px sans-serif';ctx.textAlign='center';
  ctx.lineWidth=3*scale;ctx.strokeStyle='#17252b';ctx.fillStyle='#e8f7dc';
  ctx.strokeText(caption,sx,sy-53*scale);ctx.fillText(caption,sx,sy-53*scale);
 }
 ctx.restore();
}
