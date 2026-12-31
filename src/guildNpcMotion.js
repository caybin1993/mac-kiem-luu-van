// Cắt và xoay đạo cụ từ sprite gốc trên canvas nhỏ, giữ nguyên thân và điểm chân.
const WIDTH=80,HEIGHT=96,FRAMES=12,TAU=Math.PI*2;
const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const rendered=new WeakMap();

const roles={
 hall:{period:3.4,offset:.8,mouth:[44,30,'#8c422e'],pivot:[55,42],
  mask:[[51,42],[54,34],[55,25],[64,25],[63,33],[58,42]],swing:.09},
 library:{period:4.4,offset:1.5,mouth:[42,31,'#87533d']},
 alchemy:{period:3.2,offset:.5,mouth:[39,29,'#84382c'],pivot:[59,40],
  mask:[[52,40],[51,32],[52,26],[55,19],[64,19],[68,29],[67,35],[63,40]],swing:.06},
 garden:{period:3.8,offset:1.3,mouth:[44,27,'#77422f'],pivot:[17,35],
  mask:[[2,35],[2,20],[9,14],[21,14],[24,21],[27,30],[23,35]],swing:.09},
 ward:{period:3.5,offset:.3,mouth:[42,29,'#8a4732'],pivot:[61,36],
  mask:[[53,35],[50,27],[52,18],[57,13],[66,12],[72,16],[74,23],[73,30],[67,36]],swing:.045},
 vault:{period:4,offset:1.7,mouth:[42,23,'#713b31'],pivot:[66,36],
  mask:[[66,36],[73,37],[76,43],[79,48],[79,64],[66,64],[64,54],[63,45]],swing:.10}
};

function polygon(ctx,points){
 ctx.beginPath();
 ctx.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
 ctx.closePath();
}

function spritePart(ctx,image,pose,angle){
 const [x,y]=pose.pivot;
 ctx.save();
 ctx.globalCompositeOperation='destination-out';
 polygon(ctx,pose.mask);ctx.fillStyle='#000';ctx.fill();
 ctx.restore();
 ctx.save();
 ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);
 polygon(ctx,pose.mask);ctx.clip();ctx.drawImage(image,0,0);
 ctx.restore();
}

function pixel(ctx,x,y,w,h,color){
 ctx.fillStyle=color;
 ctx.fillRect(x,y,w,h);
}

const gestures={
 hall(ctx,step,talk){
  if(step>=4&&step<=8)pixel(ctx,56,32-step%3,2,2,'#d2ffbb');
  if(talk&&step%4<2)pixel(ctx,34,49,4,1,'#edd3a6');
 },
 library(ctx,step,talk){
  if((!talk&&step>5)||step===0)return;
  const x=67-step*(talk?1.7:2.2);
  polygon(ctx,[[57,43],[55,39],[x,34],[x+2,36],[x,39]]);
  ctx.fillStyle='#f4deb0';ctx.fill();
  pixel(ctx,Math.round(x)-1,36,2,1,'#b98959');
 },
 alchemy(ctx,step,talk){
  const y=35-step%6*2;
  pixel(ctx,58,y,2,2,'#ffdc7d');
  pixel(ctx,61,34-(step+2)%5*2,1,1,'#fff0b2');
  if(talk&&step>=3&&step<=8)pixel(ctx,61,20-(step-3)*2,2,2,'#ffdd94');
 },
 garden(ctx,step,talk){
  if(step>4&&step<10)pixel(ctx,9+step,22-step%4,2,1,'#8ee7c2');
  if(talk&&step>=3&&step<=6){
   pixel(ctx,14-step,41-step,2,2,'#d6ed93');
   pixel(ctx,15-step,40-step,2,1,'#86c77f');
  }
 },
 ward(ctx,step,talk){
  if(talk&&step>=2&&step<=8){
   const color=step<6?'#fff1a2':'#adeccd';
   pixel(ctx,60,21,2,7,color);pixel(ctx,58,24,6,2,color);
   if(step>=4&&step<=6)pixel(ctx,72,18,2,2,'#ffe3a0');
  }else if(step===4||step===5)pixel(ctx,60,24,2,2,'#f6d079');
 },
 vault(ctx,step,talk){
  if(step===2||step===7)pixel(ctx,69,48,2,2,'#ffe4a1');
  if(talk&&step%4<2)pixel(ctx,24,42+step%2,5,1,'#dec68c');
 }
};

function npcFrame(image,role,talking,time){
 const pose=roles[role];
 const elapsed=talking?time:time+pose.offset;
 const period=talking?1.25:pose.period;
 const step=Math.floor((Math.max(0,elapsed)%period)/period*FRAMES);
 let cache=rendered.get(image);
 if(!cache){cache=new Map();rendered.set(image,cache);}
 const key=role+':'+Number(talking)+':'+step;
 if(cache.has(key))return cache.get(key);
 const sheet=document.createElement('canvas');
 sheet.width=WIDTH;sheet.height=HEIGHT;
 const g=sheet.getContext('2d');
 g.imageSmoothingEnabled=false;
 g.drawImage(image,0,0);
 const torque=Math.sin(step/FRAMES*TAU)*(talking?1.9:1);
 if(pose.mask&&Math.abs(torque)>.01)spritePart(g,image,pose,torque*pose.swing);
 gestures[role](g,step,talking);
 if(talking&&[1,2,5,8,9].includes(step)){
  const [x,y,color]=pose.mouth;
  pixel(g,x,y,step%2?3:2,step%3===2?2:1,color);
 }
 cache.set(key,sheet);
 return sheet;
}

export function drawGuildNpcMotion(ctx,image,role,talking,time,x,y,w,h){
 const frame=reducedMotion?.matches?image:npcFrame(image,role,talking,time);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(frame,x,y,w,h);
}
