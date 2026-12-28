import {appearanceFromTemplate} from '/src/weaponAppearance.js';
import {drawFollowingWeapon,drawSheathedWeapon,drawCharacterSprite} from '/src/sprites.js';
import {drawWeaponFlight} from '/src/weaponFlight.js';
const img=new Image();img.src='/assets/player_nu_side_4x3.png?v=20261227nu1';
export function mountWeaponPreview(canvas,template,modeSelect,facingSelect,evolutionSelect){
 const ctx=canvas.getContext('2d'),look=appearanceFromTemplate(template),weapon=template.weaponType;
 let start=performance.now(),last=0;
 const canFly=['sword','blade','spear','scythe'].includes(weapon);
 function frame(now){
  if(!canvas.isConnected)return;
  requestAnimationFrame(frame);if(now-last<32)return;last=now;
  const t=(now-start)/1000,mode=modeSelect.value,facing=Number(facingSelect.value),stowed=mode==='stowed',attack=mode==='attack',phase=t%1.7,fly=attack&&canFly&&phase<.95;
  const o={scale:2.7,rideX:0,rideY:0,bob:0,facing,dirMode:'right',weaponSide:-facing,walkPhase:t*3,isMoving:false,aimAngle:facing===1?0:Math.PI,attacking:attack&&!fly?Math.max(0,1-phase/.7):0,weaponLevel:Number(evolutionSelect.value),weaponAppearance:look,enhanceLv:0};
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;
  const x=canvas.width/2,y=canvas.height/2+24;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#23352f';ctx.beginPath();ctx.ellipse(0,10,30,8,0,0,Math.PI*2);ctx.fill();
  if(!fly&&(stowed||o.attacking<=.04)){
   if(stowed)drawSheathedWeapon(ctx,weapon,o);else drawFollowingWeapon(ctx,weapon,o);
  }
  if(img.complete&&img.naturalWidth){
   const cw=Math.floor(img.naturalWidth/4),ch=Math.floor(img.naturalHeight/3),h=33*o.scale,w=h*cw/ch,col=attack?Math.min(2,Math.floor(phase/.95*3)):Math.floor(t*2)%4;
   ctx.save();ctx.scale(facing,1);ctx.drawImage(img,cw*col,attack?ch*2:0,cw,ch,-w/2,-h*.75,w,h);ctx.restore();
  }else drawCharacterSprite(ctx,0,0,{scale:2.7,facing,dirMode:'right',showWeapon:false});
  if(!fly&&!stowed&&o.attacking>.04)drawFollowingWeapon(ctx,weapon,o);
  ctx.restore();
  if(fly){
   const a=facing===1?0:Math.PI,p=Math.sin(Math.PI*phase/.95),origin={x:x-facing*42,y:y-30},end={x:x+facing*86,y:y-25},pos={x:origin.x+(end.x-origin.x)*p,y:origin.y-18*p};
   const trail=Array.from({length:Math.min(8,Math.floor(phase/.04))},(_,i)=>{const prev=Math.max(0,phase-(7-i)*.035),q=Math.sin(Math.PI*prev/.95);return {x:origin.x+(end.x-origin.x)*q,y:origin.y-18*q};});
   drawWeaponFlight(ctx,{weapon,level:o.weaponLevel,look,origin,end,pos,trail,age:phase,out:.35,hold:.14,angle:a,dir:phase<.475?a:a+Math.PI,color:look.color});
  }
 }
 requestAnimationFrame(frame);
}
