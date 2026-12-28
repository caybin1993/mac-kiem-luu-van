// Hoạt ảnh chiến đấu riêng của 9 chiêu thức; cùng timeline với lần gây sát thương.
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const point=(x,y,a,r)=>({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r});
function effect(w,fx){
 w.effects??=[];
 // Giới hạn tài nguyên phụ, không xóa hiệu ứng nhân vật hoặc quái.
 const mine=w.effects.filter(e=>e.type==='petSkill'||e.type==='petSoul');
 if(mine.length>=10){const at=w.effects.indexOf(mine[0]);if(at>=0)w.effects.splice(at,1);}
 w.effects.push(fx);return fx;
}
export function emitPetSkill(w,c,k,origin,aim){
 return effect(w,{type:'petSkill',style:k.style,skillId:k.id,x:origin.x,y:origin.y,tx:aim.x,ty:aim.y,
  color:c.color,light:c.light,radius:k.radius||28,impact:k.wind,life:k.wind+.55,maxLife:k.wind+.55});
}
export function cancelPetSkill(fx){if(fx)fx.cancelled=true;}
export function emitPetSoul(w,c,pos,revive){
 return effect(w,{type:'petSoul',style:revive?'revive':'death',x:pos.x,y:pos.y,color:c.color,light:c.light,life:.9,maxLife:.9});
}
function ellipse(g,x,y,rx,ry,color,alpha=1,width=1){
 g.globalAlpha=clamp(alpha);g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.stroke();
}
function line(g,pts,color,width=1,alpha=1){
 if(pts.length<2)return;g.globalAlpha=clamp(alpha);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);g.stroke();
}
function spark(g,x,y,color,r=3,alpha=1){
 g.globalAlpha=clamp(alpha);g.fillStyle=color;g.beginPath();g.moveTo(x,y-r*1.8);g.lineTo(x+r*.65,y);g.lineTo(x,y+r*1.3);g.lineTo(x-r*.65,y);g.closePath();g.fill();
}
function orb(g,x,y,r,color,light,alpha=1){
 g.globalAlpha=clamp(alpha)*.18;g.fillStyle=color;g.beginPath();g.arc(x,y,r*1.8,0,TAU);g.fill();
 g.globalAlpha=clamp(alpha)*.85;g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
 g.fillStyle=light;g.beginPath();g.arc(x-r*.2,y-r*.2,r*.48,0,TAU);g.fill();
}
function crescent(g,x,y,a,r,color,light,alpha=1){
 g.save();g.translate(x,y);g.rotate(a);
 g.globalAlpha=clamp(alpha)*.7;g.strokeStyle=color;g.lineWidth=5;g.beginPath();g.arc(-8,0,r,-1.1,1.1);g.stroke();
 g.globalAlpha=clamp(alpha);g.strokeStyle=light;g.lineWidth=1.4;g.beginPath();g.arc(-7,0,r,-.95,.95);g.stroke();
 g.restore();
}
function feather(g,x,y,a,len,color,light,alpha=1){
 g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=clamp(alpha);
 g.fillStyle=color;g.beginPath();g.moveTo(len*.62,0);g.quadraticCurveTo(-len*.25,-len*.3,-len*.6,0);g.quadraticCurveTo(-len*.25,len*.3,len*.62,0);g.fill();
 line(g,[{x:-len*.55,y:0},{x:len*.58,y:0}],light,1,alpha);
 g.restore();
}
function flame(g,x,y,angle,size,color,light,alpha){
 g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=clamp(alpha);
 g.fillStyle=color;g.beginPath();g.moveTo(-size,0);g.quadraticCurveTo(-size*.25,-size*.75,size*.9,-size*.23);g.quadraticCurveTo(size*.35,0,size*.60,size*.22);g.quadraticCurveTo(-size*.25,size*.66,-size,0);g.fill();
 g.fillStyle=light;g.beginPath();g.moveTo(-size*.6,0);g.quadraticCurveTo(-size*.1,-size*.35,size*.5,0);g.quadraticCurveTo(-size*.1,size*.3,-size*.6,0);g.fill();
 g.restore();
}
function ground(g,fx,elapsed){
 const k=fx.style,x=fx.tx,y=fx.ty,r=fx.radius,progress=clamp(elapsed/fx.impact),after=elapsed>=fx.impact?clamp((elapsed-fx.impact)/.55):0;
 const alpha=elapsed<fx.impact?.22+progress*.35:(1-after)*.58;
 if(!['lotus','iceArray','quake'].includes(k)){
  const radius=10+progress*10;
  ellipse(g,fx.x,fx.y,radius,radius*.55,fx.color,alpha*.65,1.2);
  return;
 }
 ellipse(g,x,y,r,r*.72,fx.color,alpha,2);ellipse(g,x,y,r*.72,r*.51,fx.light,alpha*.82,1);
 if(k==='lotus'){
  g.save();g.translate(x,y);g.scale(1,.72);g.rotate(progress*.65+after);
  g.globalAlpha=alpha;g.strokeStyle=fx.color;g.lineWidth=1.5;
  for(let i=0;i<6;i++){
   g.save();g.rotate(i*TAU/6);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.27,-r*.44,r*.8,0);g.quadraticCurveTo(r*.27,r*.44,0,0);g.stroke();g.restore();
  }
  g.restore();
 }else if(k==='iceArray'){
  for(let i=0;i<6;i++){
   const a=i*TAU/6,tip={x:x+Math.cos(a)*r*.85,y:y+Math.sin(a)*r*.63};
   line(g,[{x,y},tip],fx.light,1.2,alpha);
   for(const s of [-1,1])line(g,[{x:mix(x,tip.x,.68),y:mix(y,tip.y,.68)},point(tip.x,tip.y,a+s*2.5,r*.24)],fx.color,1,alpha);
  }
 }else{
  for(let i=0;i<7;i++){
   const a=i*TAU/7,b=point(x,y,a,r*.43),c=point(x,y,a+.17,r*.66),j=point(x,y,a-.08,r*.94);
   line(g,[{x,y},b,c,j],fx.color,2,alpha);line(g,[b,c],fx.light,1,alpha);
  }
 }
}
export function drawPetCombatVfx(g,fx,layer='front'){
 if(fx.cancelled||!(fx.life>0))return;
 const e=clamp(fx.maxLife-fx.life,0,fx.maxLife);
 g.save();
 if(fx.type==='petSoul'){
  const q=clamp(e/fx.maxLife);
  if(layer==='ground')ellipse(g,fx.x,fx.y,14+q*28,(14+q*28)*.5,fx.color,(1-q)*.7,2);
  else{
   for(let i=0;i<12;i++){
    const a=i*TAU/12+q*1.2,r=fx.style==='death'?8+q*31:8+(1-q)*31;
    spark(g,fx.x+Math.cos(a)*r,fx.y-20-Math.sin(q*Math.PI*.8)*36+Math.sin(a)*r*.53,i%3?fx.color:fx.light,2+q,(1-q)*.8);
   }
   if(fx.style==='revive')line(g,[{x:fx.x,y:fx.y-65*(1-q)},{x:fx.x,y:fx.y}],fx.light,3,(1-q)*.9);
  }
  g.restore();return;
 }
 if(layer==='ground'){ground(g,fx,e);g.restore();return;}
 const f=fx.style,ang=Math.atan2(fx.ty-fx.y,fx.tx-fx.x),travel=clamp((e-fx.impact*.32)/(fx.impact*.68)),hit=e>=fx.impact,fade=hit?1-clamp((e-fx.impact)/.55):1;
 const x=mix(fx.x,fx.tx,travel),y=mix(fx.y-24,fx.ty-13,travel);
 const px=fx.tx,py=fx.ty-12,charge=clamp(e/(fx.impact*.32));
 if(e<fx.impact*.32){
  // Năng lượng tập trung ở thân linh thú trước khi phóng chiêu.
  for(let i=0;i<4;i++){const a=i*TAU/4+e*10,p=point(fx.x,fx.y-25,a,20-13*charge);spark(g,p.x,p.y,fx.light,2,charge*.8);}
 }
 if(f==='claw'){
  if(travel>.12)for(let i=-1;i<=1;i++)crescent(g,x-8*Math.cos(ang),y+i*8,ang+i*.19,16+i*2,fx.color,fx.light,fade*travel);
 }else if(f==='orb'){
  for(let i=0;i<3;i++){
   const p=clamp(travel-i*.12),ox=mix(fx.x,fx.tx,p),oy=mix(fx.y-26,py,p)+Math.sin(p*Math.PI)*(-15+i*9);
   orb(g,ox,oy,4-i*.55,fx.color,fx.light,fade*(.6+.4*travel));
  }
 }else if(f==='lotus'){
  if(hit)for(let i=0;i<8;i++){
   const a=i*TAU/8+travel,rr=fx.radius*.25+(1-fade)*fx.radius*.65,p=point(px,py,a,rr);
   feather(g,p.x,py+(p.y-py)*.65,a,13,fx.color,fx.light,fade);
  }
  else for(let i=0;i<3;i++){const p=point(x,y,ang+i*TAU/3,8+6*travel);orb(g,p.x,p.y,3,fx.color,fx.light,travel);}
 }else if(f==='feather'){
  for(let i=-2;i<=2;i++){
   const q=clamp(travel-Math.abs(i)*.045),j=point(mix(fx.x,px,q),mix(fx.y-24,py,q),ang+Math.PI/2,i*9*q);
   feather(g,j.x,j.y,ang+i*.12,17,fx.color,fx.light,fade*travel);
  }
 }else if(f==='iceArrow'){
  for(let i=-1;i<=1;i++){
   const q=clamp(travel-Math.abs(i)*.07),j=point(mix(fx.x,px,q),mix(fx.y-30,py,q),ang+Math.PI/2,i*7);
   line(g,[point(j.x,j.y,ang+Math.PI,20),j],fx.color,3,fade*q);feather(g,j.x,j.y,ang,19,fx.light,fx.color,fade*q);
  }
 }else if(f==='iceArray'){
  if(hit)for(let i=0;i<7;i++){
   const a=i*TAU/7,p=point(px,py,a,fx.radius*.63);g.globalAlpha=fade*.85;g.fillStyle=fx.color;g.beginPath();g.moveTo(p.x-4,p.y);g.lineTo(p.x+1,p.y-26*(1-fade+.2));g.lineTo(p.x+5,p.y);g.closePath();g.fill();spark(g,p.x+1,p.y-18,fx.light,3,fade);
  }
  else{orb(g,x,y,7,fx.color,fx.light,travel);spark(g,x,y,fx.light,9,travel);}
 }else if(f==='rush'){
  for(let i=0;i<5;i++){
   const q=clamp(travel-i*.13),j={x:mix(fx.x,px,q),y:mix(fx.y-18,py,q)};
   flame(g,j.x,j.y,ang,12-i,fx.color,fx.light,fade*travel*(1-i*.13));
  }
  if(hit)crescent(g,px,py,ang,28,fx.color,fx.light,fade);
 }else if(f==='breath'){
  for(let i=0;i<9;i++){
   const q=clamp(travel-i*.075),widen=6+q*10,j=point(mix(fx.x,px,q),mix(fx.y-28,py,q),ang+Math.PI/2,Math.sin(i*2.2)*widen);
   flame(g,j.x,j.y,ang,10+5*q,fx.color,fx.light,fade*q*.88);
  }
 }else if(f==='quake'){
  if(hit){
   const p=1-fade,r=18+p*fx.radius;
   ellipse(g,px,fx.ty,r,r*.70,fx.color,fade,3);ellipse(g,px,fx.ty,r*.72,r*.51,fx.light,fade,1.5);
   for(let i=0;i<9;i++){const a=i*TAU/9,j=point(px,fx.ty,a,r*.8);flame(g,j.x,j.y-Math.sin(p*Math.PI)*12,a-Math.PI/2,10,fx.color,fx.light,fade);}
  }else{orb(g,fx.x,fx.y-7,6+travel*8,fx.color,fx.light,travel*.7);}
 }
 // Điểm chạm & phóng hạt chớp: cùng thời điểm sát thương; không sinh hit mới.
 if(hit){
  for(let i=0;i<6;i++){const a=i*TAU/6+e*3,p=point(px,py,a,5+(1-fade)*26);spark(g,p.x,p.y,fx.light,3,fade*.8);}
 }
 g.restore();
}
