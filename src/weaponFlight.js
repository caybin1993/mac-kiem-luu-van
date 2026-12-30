import {equippedWeaponAppearance} from './weaponAppearance.js';
import { weaponFollowPose,drawFlyingWeapon } from './sprites.js';
import { launchBowFlight,tickBowFlight,drawBowFlightForeground } from './bowVfx.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
function rear(w){
 const p=w.player,pose=weaponFollowPose(w.profile.weaponId,{scale:2,weaponSide:p.weaponSide,facing:p.facing,dirMode:p.dirMode,walkPhase:p.walkPhase||0,attacking:0,isMoving:p.isMoving,aimAngle:p.aimAngle,rideX:0,rideY:w.profile.mounts?.mounted?-14:0,bob:0});
 return {x:p.x+pose.x,y:p.y+pose.y};
}
export function launchWeaponFlight(w,weapon,level,skill,point,angle){
 if(weapon==='bow'){launchBowFlight(w,level,skill,point,angle,equippedWeaponAppearance(w.profile,weapon));return;}
 if(!['sword','blade','spear','scythe'].includes(weapon))return;
 const p=w.player,origin=rear(w),r=skill.radius||100;
 const end=point||{x:p.x+Math.cos(angle)*Math.min(105,r),y:p.y+Math.sin(angle)*Math.min(105,r)};
 let x=end.x,y=end.y-12;
 if(Math.hypot(x-p.x,y-p.y)<32){x=p.x+Math.cos(angle)*Math.min(r,75);y=p.y+Math.sin(angle)*Math.min(r,75)-12;}
 const distance=Math.hypot(x-origin.x,y-origin.y);
 const look=equippedWeaponAppearance(w.profile,weapon);
 w.weaponFlight={weapon,level,look,zone:w.zone,age:0,out:clamp(distance/600,.18,.48),hold:.14,back:.32,origin,end:{x,y},angle,color:look?.color||skill.color||'#97f9ea',trail:[],sample:0,last:origin};
}
export function tickWeaponFlight(w,dt){
 const f=w.weaponFlight;if(!f)return;
 if(f.mode==='bowAscend'){tickBowFlight(w,dt);return;}
 if(f.zone!==w.zone||w.player.defeatTimer>0||f.weapon!==w.profile.weaponId||f.look?.uid!==equippedWeaponAppearance(w.profile,f.weapon)?.uid){w.weaponFlight=null;return;}
 f.age+=dt;const end=f.out+f.hold+f.back;
 if(f.age>=end){w.weaponFlight=null;return;}
 let pos,angle=f.angle;
 if(f.age<f.out){const t=ease(f.age/f.out);pos={x:mix(f.origin.x,f.end.x,t),y:mix(f.origin.y,f.end.y,t)-Math.sin(t*Math.PI)*12};angle=Math.atan2(f.end.y-f.origin.y,f.end.x-f.origin.x);}
 else if(f.age<f.out+f.hold){const t=(f.age-f.out)/f.hold;pos={x:f.end.x+Math.cos(angle+t*Math.PI*2)*8,y:f.end.y+Math.sin(angle+t*Math.PI*2)*8};angle+=t*Math.PI*2;}
 else {const t=ease((f.age-f.out-f.hold)/f.back),to=rear(w);pos={x:mix(f.end.x,to.x,t),y:mix(f.end.y,to.y,t)-Math.sin(t*Math.PI)*22};angle=Math.atan2(to.y-f.end.y,to.x-f.end.x);}
 f.pos=pos;f.dir=angle;f.sample+=dt;
 if(f.sample>=.025){f.sample=0;f.trail.push({...pos});const max=f.look?Math.min(8,3+Math.floor(f.look.rank*.7)):8;if(f.trail.length>max)f.trail.shift();}
}
export function drawWeaponFlight(ctx,f){
 if(!f)return;
 if(f.mode==='bowAscend'){drawBowFlightForeground(ctx,f);return;}
 const p=f.pos||f.origin;ctx.save();ctx.lineCap='butt';
 const pts=[...f.trail,p],power=f.look?.intensity>0?Math.min(1.2,.64+f.look.rank*.07):1;
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],t=i/pts.length;ctx.globalAlpha=t*.5;ctx.strokeStyle=f.color;ctx.lineWidth=2+t*8*power;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=t*.85;ctx.strokeStyle='#eaffed';ctx.lineWidth=1+t;ctx.stroke();if(i%2===0){ctx.fillStyle=f.color;ctx.fillRect(a.x-2,a.y-2,3,3);}}
 ctx.globalAlpha=1;drawFlyingWeapon(ctx,f.weapon,f.level,p.x,p.y,f.dir??f.angle,f.color,f.look,f.age);
 if(f.age>=f.out&&f.age<f.out+f.hold){const t=(f.age-f.out)/f.hold;ctx.globalAlpha=(1-t)*.9;ctx.strokeStyle=f.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.end.x,f.end.y,12+28*t,0,Math.PI*2);ctx.stroke();const sparks=f.look?Math.min(12,3+f.look.rank):6;for(let i=0;i<sparks;i++){const a=i*Math.PI*2/sparks+f.angle,r=12+32*t;ctx.fillStyle=i%2?'#fff6c8':f.color;ctx.fillRect(f.end.x+Math.cos(a)*r,f.end.y+Math.sin(a)*r,3,3);}}
 ctx.restore();
}
