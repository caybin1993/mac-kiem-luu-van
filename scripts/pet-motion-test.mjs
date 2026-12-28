import assert from 'node:assert/strict';
import {CollisionField,WALK,FLY} from '../src/collision.js';
import {updatePetMotion,petPose} from '../src/petMotion.js';
import {PETS} from '../src/cultivationDepth.js';

const zone={id:'test',w:640,h:520,spawn:{x:300,y:250},safe:true},open=new CollisionField(zone,[],WALK);
const make=(id,field=open,x=300,y=250)=>({
 profile:{depth:{activePet:id}},zone:field.zone,player:{x,y,isMoving:false,facing:1},
 time:0,terrainField(){return field;}
});
const tick=(w,n,check=()=>{})=>{for(let i=0;i<n;i++){w.time+=.05;const s=updatePetMotion(w,.05);check(s,i);}};
for(const p of PETS){
 const w=make(p.id),seen=new Set(),modes=new Set(),points=new Set(),save=JSON.stringify(w.profile);
 tick(w,620,s=>{
  assert(s.visible);assert(open.free(s,10));
  assert(Math.hypot(s.x-w.player.x,s.y-w.player.y)<=90);
  seen.add(s.direction);modes.add(s.mode);points.add(Math.round(s.x)+','+Math.round(s.y));
 });
 assert(seen.size===4,p.id+' phải có đủ hướng khi tự đi: '+[...seen]);
 assert(modes.has('rest')&&modes.has('roam')&&modes.has('pause'));
 assert(points.size>55);
 assert.equal(JSON.stringify(w.profile),save,'Không sửa save');
 // Người chơi di chuyển theo hướng lên/xuống rồi ngang và dừng.
 w.player.isMoving=true;let max=0;
 tick(w,1);
 for(const [dx,dy] of [[0,-2],[0,2],[2,0],[-2,0]]){
  tick(w,55,s=>{
   assert(s.visible&&open.free(s,10));
   max=Math.max(max,Math.hypot(s.x-w.player.x,s.y-w.player.y));
   w.player.x+=dx;w.player.y+=dy;
  });
 }
 assert(max<100,p.id+' không được bỏ chủ quá xa');
 w.player.isMoving=false;let moved=false;
 tick(w,120,s=>{moved||=s.mode==='roam'&&s.moving;});
 assert(moved,'Dừng di chuyển phải tiếp tục tự đi quanh');
}
// Sát biên, sau tường, rừng cây và bờ nước: không đi xuyên collider.
const blocks=[{x1:220,y1:150,x2:256,y2:400},{x:330,y:220,r:28},{x1:345,y1:270,x2:490,y2:325,flyPassable:true}];
const field=new CollisionField(zone,blocks,WALK),w=make('jadeFox',field,282,255);
let previous=null,moves=0;
tick(w,800,s=>{
 if(!s.visible)return;
 assert(field.free(s,10),'Linh sủng không được chạm vật cản');
 assert(field.inside(s),'Linh sủng không được vượt biên');
 if(previous&&dist(previous,s)<25){assert(field.clear(previous,s,10));moves+=Number(s.moving);}
 previous={x:s.x,y:s.y};
});
assert(moves>0);
const edge=make('emberKirin',field,zone.w-42,zone.h-50);
tick(edge,550,s=>{if(s.visible){assert(field.free(s,10));assert(field.inside(s));}});
// Dịch chuyển xa/chuyển map, đổi linh sủng và thu hồi.
const start=petPose(w);w.player.x=540;w.player.y=430;tick(w,1);
assert.notEqual(petPose(w),start);assert(dist(petPose(w),w.player)<90);
const other={...zone,id:'other'},otherField=new CollisionField(other,[],WALK);
w.zone=other;w.terrainField=()=>otherField;tick(w,1);assert.equal(petPose(w).zone,other);
w.profile.depth.activePet='frostCrane';tick(w,1);assert.equal(petPose(w).id,'frostCrane');
w.profile.depth.activePet=null;assert.equal(updatePetMotion(w,.05),null);assert.equal(petPose(w),null);
// Thay đổi trường walk/fly không tác động tới vị trí hay trạng thái người chơi.
const flying=make('frostCrane',field,282,255);
tick(flying,5);const old=petPose(flying);
const fly=new CollisionField(zone,blocks,FLY);
flying.terrainField=()=>fly;tick(flying,1);
assert.notEqual(old,petPose(flying));assert(fly.free(petPose(flying),10));
assert.deepEqual(flying.player,{x:282,y:255,isMoving:false,facing:1});
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
console.log('PASS: 3 linh sủng tự đi 4 hướng, nghỉ, theo chủ, né vật cản/biên; chuyển map, triệu hồi, thu hồi, walk/fly và save bất biến.');
