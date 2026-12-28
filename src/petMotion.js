// Chuyển động linh sủng, gồm dạo quanh, theo chủ và tiến vào tầm kỹ năng.
// Không thêm hitbox cản đường hoặc đổi vị trí/tốc độ của người chơi.
import {petIsDown,PET_LEASH} from './petCombatConfig.js';
const states=new WeakMap();
const RADIUS=10, TAU=Math.PI*2;
const BEHAVIOR={
 jadeFox:{roamSpeed:78,orbit:58,pause:.65,rest:1.2},
 frostCrane:{roamSpeed:66,orbit:64,pause:.8,rest:1.1},
 emberKirin:{roamSpeed:65,orbit:60,pause:1,rest:1.45}
};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const polar=(p,a,r)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r});
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function fieldFor(w){
 // Dùng đúng trường va chạm của người chơi theo walk/fly,
 // không tự thay đổi chế độ di chuyển hoặc quy tắc hạ cánh.
 return typeof w.terrainField==='function'?w.terrainField():null;
}
const free=(field,p)=>!field||field.free(p,RADIUS);
const clear=(field,a,b)=>!field||field.clear(a,b,RADIUS);
function awayFromPlayer(a,b,p,min=27){
 const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
 const t=d2?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/d2,0,1):0;
 return Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y)>=min;
}
function chooseNear(w,field,angle,radius=48){
 const p=w.player;
 for(const r of [radius,44,34,27]){
  for(const offset of [0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI,3*Math.PI/4,-3*Math.PI/4]){
   const pos=polar(p,angle+offset,r);
   if(free(field,pos)&&clear(field,p,pos))return pos;
  }
 }
 return null; // lối hẹp không đủ chỗ, tạm ẩn thay vì xuyên vật cản
}
function facingVector(p){
 if(p.dirMode==='up')return {x:0,y:-1};
 if(p.dirMode==='down')return {x:0,y:1};
 return {x:p.facing===-1?-1:1,y:0};
}
export function petDirection(dx,dy,previous='right'){
 if(Math.hypot(dx,dy)<.01)return previous;
 // Tránh nhấp nháy chuyển hướng gần đường chéo.
 const vertical=previous==='up'||previous==='down';
 if(Math.abs(dy)>Math.abs(dx)*(vertical?.84:1.18))return dy<0?'up':'down';
 return dx<0?'left':'right';
}
function create(w,id,field){
 const p=w.player,dir=facingVector(p),a=Math.atan2(-dir.y,-dir.x)+.38;
 const q=chooseNear(w,field,a);
 const s={id,zone:w.zone,field,x:q?.x??p.x,y:q?.y??p.y,visible:!!q,
  direction:petDirection(dir.x,dir.y),moving:false,mode:'pause',
  angle:a,anchorX:p.x,anchorY:p.y,lastX:p.x,lastY:p.y,
  timer:.8,visits:0,target:null,phase:0};
 states.set(w,s);return s;
}
function current(w,field=fieldFor(w)){
 const id=w.profile?.depth?.activePet;
 if(!BEHAVIOR[id]||!w.player){states.delete(w);return null;}
 let s=states.get(w);
 if(!s||s.id!==id||s.zone!==w.zone||s.field!==field||
    Math.hypot(w.player.x-s.lastX,w.player.y-s.lastY)>160||
    dist(s,w.player)>250||(!s.visible&&w.player.isMoving)||
    (s.visible&&!free(field,s)))s=create(w,id,field);
 return s;
}
// Tìm điểm tiếp theo dọc vòng tròn, ưu tiên cùng chiều thay vì giật đổi hướng.
function roamTarget(s,p,field,b){
 const start=Math.atan2(s.y-p.y,s.x-p.x);
 for(const turn of [1,-1,2,-2,3,-3]){
  const a=start+turn*Math.PI/3,q=polar(p,a,b.orbit+(s.visits%2?5:-4));
  if(free(field,q)&&clear(field,s,q)&&awayFromPlayer(s,q,p)){
   s.angle=a;return q;
  }
 }
 return null;
}
function followTarget(w,s,field,dx,dy){
 const p=w.player,rate=Math.hypot(dx,dy);
 const d=rate>.1?{x:dx/rate,y:dy/rate}:facingVector(p);
 const a=Math.atan2(-d.y,-d.x);
 // Theo sau hơi lệch vai, tìm điểm an toàn gần người chơi nếu lối đi bị hẹp.
 return chooseNear(w,field,a+.45,47);
}
function stepToward(s,target,p,field,speed,dt,roam=false){
 if(!target)return false;
 const dx=target.x-s.x,dy=target.y-s.y,len=Math.hypot(dx,dy);
 if(len<1.5)return false;
 const step=Math.min(len,speed*dt);
 // Quét cả đoạn di chuyển, không nhảy xuyên mép tường; thử né ngang nếu bị chặn.
 const a=Math.atan2(dy,dx);
 for(const turn of [0,.65,-.65,1.2,-1.2]){
  const q={x:s.x+Math.cos(a+turn)*step,y:s.y+Math.sin(a+turn)*step};
  if(!free(field,q)||!clear(field,s,q)||(roam&&!awayFromPlayer(s,q,p)))continue;
  s.direction=petDirection(q.x-s.x,q.y-s.y,s.direction);s.x=q.x;s.y=q.y;
  // Nhịp chân/cánh nhanh lên khi đuổi theo chủ, vẫn giới hạn FPS hoạt ảnh.
  s.phase+=dt*clamp(speed/11,5.5,13);
  return true;
 }
 return false;
}
export function updatePetMotion(w,dt){
 const id=w.profile?.depth?.activePet;
 if(!BEHAVIOR[id]||petIsDown(w.profile,id)){states.delete(w);return null;}
 const b=BEHAVIOR[id],field=fieldFor(w),s=current(w,field),p=w.player;
 if(!s)return null;
 dt=clamp(Number(dt)||0,0,.05);
 const dx=p.x-s.lastX,dy=p.y-s.lastY,rate=dt>0?Math.hypot(dx,dy)/dt:0;
 s.lastX=p.x;s.lastY=p.y;s.moving=false;
 if(!s.visible){
  s.timer-=dt;
  if(s.timer<=0)return create(w,id,field);
  return s;
 }
 const fight=w._petCombat;
 if(fight?.id===id&&fight.zone===w.zone&&!w.zone?.safe&&!w.arenaMatch&&!p.defeatTimer&&dist(s,p)<PET_LEASH){
  const cast=fight.cast||((fight.visual?.end||0)>(w.time||0)?fight.visual:null);
  if(cast){
   s.mode='cast';s.target=null;s.timer=.55;s.direction=petDirection(cast.aim.x-s.x,cast.aim.y-s.y,s.direction);return s;
  }
  if(fight.intent){
   const target=fight.intent,dd=dist(s,target);
   s.mode='combat';s.target=null;s.timer=.55;
   if(dd>target.stop){
    const goal=polar(target,Math.atan2(s.y-target.y,s.x-target.x),target.stop);
    if(dist(goal,p)<=PET_LEASH)s.moving=stepToward(s,goal,p,field,146,dt);
   }
   s.direction=petDirection(target.x-s.x,target.y-s.y,s.direction);return s;
  }
  if(s.mode==='cast'||s.mode==='combat'){s.mode='pause';s.timer=.35;}
 }
 const casting=w._petCd>2.48&&!w.arenaMatch&&!w.zone?.safe&&!p.defeatTimer;
 const combat=casting||p.atkAnim>.05||p.atkTimer>.05;
 const following=p.isMoving||rate>12||dist(s,p)>86||!!p.defeatTimer||combat;
 if(following){
  s.mode='follow';s.target=null;s.timer=.7;s.anchorX=p.x;s.anchorY=p.y;
  // Vẫn theo chủ khi người chơi tăng tốc; chỉ diễn hoạt ảnh khi thực sự bước.
  const target=followTarget(w,s,field,dx,dy);
  const speed=clamp(Math.max(130,rate+48,dist(s,p)*2.5),130,560);
  if(target&&dist(s,target)>8)s.moving=stepToward(s,target,p,field,speed,dt);
  if(casting){
   const enemy=w.enemies?.find(e=>e.id===w.targetEnemyId&&!e.dead);
   const q=enemy||{x:p.x+facingVector(p).x*24,y:p.y+facingVector(p).y*24};
   s.direction=petDirection(q.x-s.x,q.y-s.y,s.direction);
  }
  return s;
 }
 if(s.mode==='follow'){s.mode='pause';s.timer=.6;s.target=null;}
 if(s.mode==='roam'){
  if(!s.target||dist(s,s.target)<2){
   s.mode=(++s.visits%3===0)?'rest':'pause';s.timer=s.mode==='rest'?b.rest:b.pause;s.target=null;
  }else{
   s.moving=stepToward(s,s.target,p,field,b.roamSpeed,dt,true);
   if(!s.moving){s.mode='pause';s.timer=.45;s.target=null;}
  }
 }else{
  s.timer-=dt;
  if(s.timer<=0){
   const q=roamTarget(s,p,field,b);
   if(q){s.mode='roam';s.target=q;}else{s.mode='rest';s.timer=b.rest;}
  }
 }
 return s;
}
export function petPose(w){
 if(!BEHAVIOR[w.profile?.depth?.activePet]||petIsDown(w.profile)){states.delete(w);return null;}
 const s=current(w);
 if(!s||!s.visible)return null;
 return s;
}
