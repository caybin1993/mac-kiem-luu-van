import { drawJadeHead3d } from './jadeHead3d.js';
import {trackSceneImage} from './sceneArtLoading.js';

const query=typeof location==='object'&&typeof URLSearchParams==='function'
  ?new URLSearchParams(location.search):null;
const preview3d=query?.get('studio')==='base' && query.get('jade3d')==='1';
export const jadePortraitRun=query?.get('studio')==='base';
export const JADE = {
  count:20, segmentDist:19, waveSpeed:3.5, phase:.42, lateral:14,
  baseHeight:46, high:96, amp:8, hz:2.9, zPhase:.32,
  orbit:156, speed:182, charge:1.25, dive:.62, retreat:1.55, radius:62
};
const tau=2*Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function smoothstep(min,max,value){
  const u=clamp((value-min)/(max-min),0,1);
  return u*u*(3-2*u);
}

// Mỗi đoạn Bézier nối hai trung điểm. Tiếp tuyến chung tại hai đầu
// giúp vảy chạy liên tục qua khớp, kể cả khi đổi thứ tự chiều sâu.
function skin(g,bones,i){
  const b=bones[i],a=bones[i-1]||b,c=bones[i+1]||b;
  const ax=(a.x-b.x)/2,ay=(a.y-a.z-b.y+b.z)/2;
  const cx=(c.x-b.x)/2,cy=(c.y-c.z-b.y+b.z)/2;
  const steps=10;
  function edge(u,side){
    const v=1-u;
    const dx=cx*u-ax*v,dy=cy*u-ay*v;
    const length=Math.hypot(dx,dy);
    const width=19.5*(b.scale+((a.scale-b.scale)*v*v+(c.scale-b.scale)*u*u)/2);
    const offset=side*width/Math.max(length,.001);
    return [ax*v*v+cx*u*u-dy*offset,ay*v*v+cy*u*u+dx*offset];
  }
  // Cắt dải vảy theo đường viền, tránh để đầu dải nhô ra ở lòng cua.
  g.save();
  g.beginPath();
  g.moveTo(...edge(0,1));
  for(let k=1;k<=steps;k++)g.lineTo(...edge(k/steps,1));
  for(let k=steps;k>=0;k--)g.lineTo(...edge(k/steps,-1));
  g.closePath();
  g.clip();
  for(let k=0;k<steps;k++){
    const u=(k+.5)/steps,v=1-u;
    const dx=cx*u-ax*v,dy=cy*u-ay*v;
    const x=ax*v*v+cx*u*u,y=ay*v*v+cy*u*u;
    const width=39*(b.scale+((a.scale-b.scale)*v*v+(c.scale-b.scale)*u*u)/2);
    // Chỉ lấy dải vảy ở giữa ô thân dọc, bỏ toàn bộ mép bo của ảnh gốc.
    const step=(i*steps+k)%24;
    const sy=527+6*(step<12?step:23-step);
    g.save();
    g.translate(x,y);
    g.rotate(Math.atan2(dy,dx)-Math.PI/2);
    const depth=Math.max(3.3,Math.hypot(dx,dy)*2/steps+1.4);
    g.drawImage(sheets[0],418,sy,172,14,-width/2,-depth/2,width,depth);
    if(b.flash>0){
      g.fillStyle='rgba(255,255,255,.32)';
      g.fillRect(-width*.48,-1.1,width*.96,2.2);
    }
    g.restore();
  }
  g.restore();
}
const sheets = [];
const PORTRAIT_TILE=136;
const PORTRAIT_SIZE=224;
let portraitSheet;
function loadPortrait(){
  if(portraitSheet || typeof Image!=='function')return;
  portraitSheet=new Image();
  portraitSheet.src='assets/monsters/jade_dragon/ngoc-long-chinh-dien-16bit.png';
}

export function jadePortraitFrame(mode,age){
  if(mode==='charge'){
    if(age<JADE.charge*.27)return 1;
    return age<JADE.charge*.57?2:3;
  }
  if(mode==='dive')return age<JADE.dive*.63?4:5;
  if(mode==='retreat')return age<.26?6:7;
  return 0;
}

function drawPortrait(g,rig){
  const h=rig.segments[0],travel=rig.mode==='dive'?clamp(rig.age/JADE.dive,0,1):0;
  const progress=Math.sin(Math.PI*travel)**2;
  const dx=(rig.mark?.x??h.x)-h.x,dy=(rig.mark?.y??h.y)-h.y;
  const reach=Math.min(.30,42/Math.max(1,Math.hypot(dx,dy)))*progress;
  const size=PORTRAIT_SIZE*(1+.1*progress);
  const x=h.x+dx*reach,y=h.y-h.z+dy*reach+Math.sin(rig.time*3)*2+34;
  g.save();
  g.imageSmoothingEnabled=false;
  const frame=rig.spriteFrame??0;
  const blend=clamp((rig.time-(rig.frameTime??0))/.085,0,1);
  const paint=index=>g.drawImage(portraitSheet,(index%4)*PORTRAIT_TILE,Math.floor(index/4)*PORTRAIT_TILE,
    PORTRAIT_TILE,PORTRAIT_TILE,x-size/2,y-size*.56,size,size);
  if(blend<1&&rig.previousFrame!=null)paint(rig.previousFrame);
  const alpha=g.globalAlpha;
  g.globalAlpha*=blend<1&&rig.previousFrame!=null?blend:1;
  paint(frame);
  g.globalAlpha=alpha;
  if(rig.mode==='dive'&&travel>.61){
    const stretch=smoothstep(.61,.98,travel);
    const mist=smoothstep(.61,.8,travel);
    const tx=x+((rig.mark?.x??x)-x)*stretch;
    const ty=y-12+((rig.mark?.y??y)-y+12)*stretch;
    g.globalAlpha*=mist;
    g.lineCap='round';
    for(const [width,color] of [[30,'#168ca788'],[21,'#36dececc'],[9,'#b7fff3']]){
      g.strokeStyle=color;
      g.lineWidth=width*(.55+.45*stretch);
      g.beginPath();
      g.moveTo(x,y-12);
      g.quadraticCurveTo((x+tx)/2,(y+ty)/2-13,tx,ty);
      g.stroke();
    }
  }
  g.restore();
}
function load(){
  if(sheets.length || typeof Image!=='function')return;
  for(const name of ['core','limbs_fx']){
    const img=new Image();
    img.src='assets/monsters/jade_dragon/dragon_rig_'+name+'.png';
    sheets.push(img);
  }
}
export function preloadJadeDragonArt(portrait){
  if(portrait){loadPortrait();trackSceneImage(portraitSheet);return;}
  load();
  sheets.forEach(trackSceneImage);
}
// Biên phần có hình trong mỗi ô 336 × 378, bỏ ô cuối.
const boxes=[
  [[0,64,316,284],[19,69,300,279],[26,66,284,294],[12,94,302,243],
   [49,68,237,210],[79,52,178,243],[15,85,307,180]],
  [[60,81,210,261],[12,108,307,182],[59,81,211,262],[86,79,171,251],
   [81,87,172,183],[82,98,169,169],[19,119,296,132]]
];
const masks=new Map();
let headCanvas;
function sprite(g,bank,n,width,ax=.5,ay=.5,flash=false){
  const [x,y,w,h]=boxes[bank][n],sx=n%4*336+x,sy=(n>>2)*378+y;
  const height=width*h/w,img=sheets[bank];
  g.drawImage(img,sx,sy,w,h,-ax*width,-ay*height,width,height);
  if(!flash)return;
  const key=bank*8+n;
  if(!masks.has(key)){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const m=c.getContext('2d');m.drawImage(img,sx,sy,w,h,0,0,w,h);
    m.globalCompositeOperation='source-in';m.fillStyle='#ffffffaa';m.fillRect(0,0,w,h);
    masks.set(key,c);
  }
  g.drawImage(masks.get(key),-ax*width,-ay*height,width,height);
}

function drawHead(g,h,front,high,roar){
  headCanvas??=document.createElement('canvas');
  if(headCanvas.width!==144 || headCanvas.height!==144){
    headCanvas.width=headCanvas.height=144;
  }
  const context=headCanvas.getContext('2d');
  context.clearRect(0,0,144,144);
  const pitch=Math.sin(h.angle)*.45;
  const right=smoothstep(-.42,.42,Math.cos(h.angle));
  const profile=(1-front)*(1-high);
  const poses=[];
  function pose(frame,weight,transform){
    if(weight>=.002)poses.push({frame,weight,transform});
  }
  pose(2,front,()=>context.rotate(pitch*.22));
  pose(3,(1-front)*high,()=>context.rotate(h.angle));
  for(const side of [-1,1]){
    const weight=profile*(side===1?right:1-right);
    const turn=()=>{context.scale(side,1);context.rotate(pitch);};
    pose(0,weight*(1-roar),turn);
    pose(1,weight*roar,turn);
  }
  function paintPose(pose,top,bottom,alpha){
    context.save();
    context.beginPath();
    context.rect(0,top,144,bottom-top);
    context.clip();
    context.translate(72,72);
    pose.transform();
    context.globalAlpha=alpha;
    context.globalCompositeOperation='lighter';
    sprite(context,0,pose.frame,86);
    context.restore();
  }
  // Vùng sừng dùng các dải loại trừ nhau, vùng mõm giữ hòa ảnh.
  // Chạy ranh giới qua tán sừng theo trọng số để tránh vẽ hai viền tại cùng độ cao.
  const crownTop=19,crownBottom=69;
  const weightSum=poses.reduce((sum,pose)=>sum+pose.weight,0);
  let crown=crownTop;
  for(const [i,pose] of poses.entries()){
    const edge=i===poses.length-1?crownBottom:crown+(crownBottom-crownTop)*pose.weight/weightSum;
    paintPose(pose,crown===crownTop?0:crown,edge,1);
    paintPose(pose,crownBottom,144,pose.weight);
    crown=edge;
  }
  g.drawImage(headCanvas,-72,-77);
  if(h.flash>0){
    g.save();
    g.globalAlpha*=.6;
    g.globalCompositeOperation='screen';
    g.drawImage(headCanvas,-72,-77);
    g.restore();
  }
}

export class JadeDragonEntity {
  constructor(x,y,{portrait=false}={}){
    load();
    this.portrait=portrait;
    if(portrait)loadPortrait();
    this.home={x,y};this.mode='patrol';this.age=0;this.time=0;this.cycle=0;
    this.segments=Array.from({length:JADE.count},(_,i)=>({
      x:x-i*JADE.segmentDist,y,z:JADE.baseHeight,angle:0,scale:1-.58*(i/(JADE.count-1))**1.65,flash:0
    }));
    if(portrait)this.segments[0].z=28;
  }
  contact(x,y,screen=false){
    if(this.usesPortrait()){
      const h=this.segments[0];
      const center=screen?h.y-h.z+34:h.y;
      const radius=screen?PORTRAIT_SIZE*.32:32;
      return {index:0,distance:Math.max(0,Math.hypot(h.x-x,center-y)-radius)};
    }
    let best=Infinity,index=0,distance=Infinity;
    for(let i=0;i<=10;i++){
      const b=this.segments[i];
      const d=Math.max(0,Math.hypot(b.x-x,b.y-(screen?b.z:0)-y)-(i?15:32));
      const score=d+b.z*.038+(screen ? .15*Math.hypot(b.x-x,b.y-b.z-y) : 0);
      if(score<best){best=score;distance=d;index=i;}
    }
    return {index,distance};
  }
  usesPortrait(){
    return !!(this.portrait && portraitSheet?.complete && portraitSheet.naturalWidth===PORTRAIT_TILE*4 &&
      portraitSheet.naturalHeight===PORTRAIT_TILE*2);
  }
  labelOffset(){
    return this.usesPortrait()?PORTRAIT_SIZE*.58-34:54;
  }
  target(e,x,y){
    const hit=this.contact(x,y);
    this.focus=hit.index;
    const b=this.segments[hit.index];
    e.x=b.x;e.y=b.y;
    return hit.distance;
  }
  enter(mode){
    this.mode=mode;this.age=0;
    const h=this.segments[0];
    this.start={x:h.x,y:h.y};
  }
  threatArea(){
    if(!this.mark||(this.mode!=='charge'&&this.mode!=='dive'))return null;
    const left=this.mode==='charge'?JADE.charge-this.age+JADE.dive:JADE.dive-this.age;
    return {...this.mark,radius:JADE.radius,radiusX:JADE.radius*(this.sweep?1.8:1),left};
  }
  updatePortrait(world,e,dt,stats,safe){
    this.time+=dt;
    this.age+=dt;
    const p=world.player,h=this.segments[0];
    h.flash=Math.max(0,h.flash-dt);
    const canAttack=!safe && !(p.defeatTimer>0);
    const near=Math.hypot(p.x-h.x,p.y-h.y)<=195;
    if(!canAttack){
      if(this.mode!=='patrol')this.enter('patrol');
    }else if(this.mode==='patrol'&&near){
      this.mark={x:p.x,y:p.y};
      this.sweep=false;
      this.enter('charge');
    }else if(this.mode==='charge'&&this.age>=JADE.charge){
      this.enter('dive');
    }else if(this.mode==='dive'&&this.age>=JADE.dive){
      const mark=this.mark;
      if(Math.hypot(p.x-mark.x,p.y-mark.y)<=JADE.radius &&
        world.playerDamage(e.atk*1.35,stats,'Ngọc Long ',e)){
        world.effects.push({type:'tidalSplash',x:p.x,y:p.y,life:1.15,maxLife:1.15});
      }
      this.enter('retreat');
    }else if(this.mode==='retreat'&&this.age>=JADE.retreat){
      this.enter('patrol');
    }
    const frame=jadePortraitFrame(this.mode,this.age);
    if(frame!==this.spriteFrame){
      this.previousFrame=this.spriteFrame;
      this.spriteFrame=frame;
      this.frameTime=this.time;
    }
    this.focus=0;
    e.x=h.x;
    e.y=h.y;
  }
  update(world,e,dt,stats,safe){
    if(this.portrait){
      this.updatePortrait(world,e,dt,stats,safe);
      return;
    }
    const p=world.player,h=this.segments[0],c=JADE;
    const dist=Math.hypot(p.x-this.home.x,p.y-this.home.y);
    const active=!safe && p.defeatTimer<=0 && dist<(this.mode==='patrol'?310:510);
    if(!active && this.mode!=='patrol')this.enter('patrol');
    if(active && this.mode==='patrol'){
      this.theta=Math.atan2(h.y-p.y,h.x-p.x);this.enter('orbit');
    }
    this.time+=dt;this.age+=dt;
    const t=this.time,slow=e.slowTimer>0?.55:1;
    let x=h.x,y=h.y,z=c.baseHeight;
    if(this.mode==='patrol'||this.mode==='orbit'||this.mode==='retreat'){
      const patrol=this.mode==='patrol',r=patrol?66:c.orbit,center=patrol?this.home:p;
      if(!patrol)this.theta+=dt*slow*.94;
      const a=patrol?t*.65:this.theta;
      x=center.x+r*Math.cos(a);y=center.y+r*.78*Math.sin(a);
      if(this.mode==='retreat'){
        z=c.high;
        if(this.age>=c.retreat)this.enter('orbit');
      }else if(!patrol && this.age>3.6 && Math.hypot(h.x-p.x,h.y-p.y)<235){
        this.mark={x:p.x,y:p.y};this.sweep=!!(this.cycle++%2);
        this.enter('charge');
      }
    }
    if(this.mode==='charge'){
      x=h.x;y=h.y;
      h.angle+=wrap(Math.atan2(this.mark.y-y,this.mark.x-x)-h.angle)*(1-Math.exp(-7*dt));
      if(this.age>=c.charge)this.enter('dive');
    }
    if(this.mode==='dive'){
      const u=clamp(this.age/c.dive,0,1),f=u*u*(3-2*u);
      const dx=this.mark.x-this.start.x,dy=this.mark.y-this.start.y;
      const curve=this.sweep?.42*Math.sin(f*tau):0;
      x=this.start.x+dx*f*1.28-dy*curve;
      y=this.start.y+dy*f*1.28+dx*curve;
      z=12;
      if(u>=1){
        const dx=p.x-this.mark.x,dy=p.y-this.mark.y;
        if(Math.hypot(dx/(this.sweep?1.8:1),dy)<=c.radius)
          world.playerDamage(e.atk*(this.sweep?1.1:1.35),stats,'Ngọc Long ',e);
        world.spawnRing(this.mark.x,this.mark.y,'#98ffed',c.radius);
        this.theta=Math.atan2(y-p.y,x-p.x);this.enter('retreat');
      }
    }else if(this.mode!=='charge'){
      const a=Math.atan2(y-h.y,x-h.x),wave=c.lateral*Math.sin(t*c.waveSpeed);
      x-=Math.sin(a)*wave;y+=Math.cos(a)*wave;
      const f=Math.min(1,dt*c.speed*slow/Math.max(1,Math.hypot(x-h.x,y-h.y)));
      x=h.x+(x-h.x)*f;y=h.y+(y-h.y)*f;
    }
    x=clamp(x,45,world.zone.w-45);y=clamp(y,45,world.zone.h-45);
    if(Math.hypot(x-h.x,y-h.y)>.01){
      const turn=Math.atan2(y-h.y,x-h.x)-h.angle;
      h.angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*14);
    }
    h.x=x;h.y=y;
    this.altitude=(this.altitude??c.baseHeight)+(z-(this.altitude??c.baseHeight))*(1-Math.exp(-6*dt));
    for(let i=0;i<this.segments.length;i++){
      const b=this.segments[i];
      b.flash=Math.max(0,b.flash-dt);
      b.z=this.altitude+c.amp*Math.sin(t*c.hz-i*c.zPhase);
      if(!i)continue;
      const prev=this.segments[i-1],a=Math.atan2(prev.y-b.y,prev.x-b.x);
      const lateralWave=Math.sin(t*c.waveSpeed-i*c.phase);
      const desired=a+lateralWave*c.lateral*dt*.09;
      const bend=wrap(desired-prev.angle);
      const limit=i<=3?.58:.42;
      const correction=bend-clamp(bend,-limit,limit);
      const relaxed=desired-correction*(1-Math.exp(-dt*(i<=3?12:8)));
      b.angle+=clamp(wrap(relaxed-b.angle),-dt*6,dt*6);
      b.x=prev.x-c.segmentDist*Math.cos(b.angle);
      b.y=prev.y-c.segmentDist*Math.sin(b.angle);
    }
    const side=Math.cos(h.angle);
    const blend=1-Math.exp(-12*dt);
    const charge=this.mode==='charge';
    this.front=(this.front??0)*(1-blend)+smoothstep(.47,.89,Math.sin(h.angle))*Number(!charge)*blend;
    this.high=(this.high??0)*(1-blend)+smoothstep(58,80,h.z)*Number(!charge)*blend;
    this.roar=(this.roar??0)*(1-blend)+Number(charge)*blend;
    if(preview3d){
      const diving=this.mode==='dive';
      const jaw=charge?.67:diving?.88:.08;
      const pitch=charge?-.24:diving?.68:this.mode==='retreat'?-.33:.02;
      this.headYaw=(this.headYaw??h.angle)+wrap(h.angle-(this.headYaw??h.angle))*blend;
      this.headPitch=(this.headPitch??0)*(1-blend)+pitch*blend;
      this.headJaw=(this.headJaw??.08)*(1-blend)+jaw*blend;
    }
    const neck=(18-5*this.front)*(1-this.high);
    this.neckX=(this.neckX??0)*(1-blend)-clamp(side*2,-1,1)*neck*.48*blend;
    this.neckY=(this.neckY??0)*(1-blend)+neck*blend;
    if(world.targetEnemyId===e.id && this.lock!=null){
      const b=this.segments[this.lock];
      this.focus=this.lock;e.x=b.x;e.y=b.y;
    }else{
      this.lock=null;
      this.target(e,p.x,p.y);
    }
  }
  draw(g,{showThreat=true}={}){
    const bones=this.segments,h=bones[0],t=this.time;
    const portrait=this.usesPortrait();
    g.save();
    for(const b of (portrait?[h]:bones)){
      const r=(23- .09*b.z)*b.scale;
      g.fillStyle='rgba(25,32,38,'+Math.max(.045,.26-b.z*.002)+')';
      g.beginPath();g.ellipse(b.x,b.y,portrait?49:r,portrait?24:r*.56,portrait?0:b.angle,0,tau);g.fill();
    }
    const threat=showThreat?this.threatArea():null;
    if(threat){
      g.fillStyle='rgba(255,50,30,.22)';g.strokeStyle='#ff483c';g.lineWidth=3;
      g.beginPath();g.ellipse(threat.x,threat.y,threat.radiusX,threat.radius,0,0,tau);g.fill();g.stroke();
      g.beginPath();g.moveTo(h.x,h.y);g.lineTo(threat.x,threat.y);g.stroke();
    }
    if(portrait){
      drawPortrait(g,this);
      g.restore();
      return;
    }
    if(sheets.length<2||!sheets.every(i=>i.complete&&i.naturalWidth)){
      for(const b of bones){g.fillStyle=b.flash?'white':'#26b197';g.beginPath();g.arc(b.x,b.y-b.z,16*b.scale,0,tau);g.fill();}
      g.restore();return;
    }
    const list=[];
    function add(b,kind,i,bias=0){list.push({b,kind,i,key:b.y+b.z*.08+bias});}
    for(let i=bones.length-1;i>=(preview3d?1:0);i--)add(bones[i],'body',i);
    add(h,'head',0,42);
    add(bones[bones.length-1],'tail',bones.length-1,-2);
    for(const i of [3,4,11,12])add(bones[i],'leg',i,i%2?-24:24);
    for(let k=0;k<4;k++){
      const b=bones[3+k*4],a=t*1.6+k*2;
      add({x:b.x+Math.cos(a)*36,y:b.y+Math.sin(a)*27,z:b.z+Math.cos(a)*20},'cloud',k);
    }
    const front=Math.sin(h.angle)>.72,charge=this.mode==='charge';
    const sign=Math.cos(h.angle)<0?-1:1;
    const pitch=clamp(Math.sin(h.angle)*.45,-.45,.45);
    // Neo da cổ vào gốc hàm thay vì tâm ảnh, không dịch vùng nhận đòn.
    const spine=bones.slice();
    if(!preview3d)spine[0]={...h,x:h.x+(this.neckX??0),y:h.y+(this.neckY??0)};
    if(charge){
      const dx=34*Math.cos(pitch)+15*Math.sin(pitch);
      const yaw=this.headYaw??h.angle;
      const orb=preview3d
        ?{x:h.x+73*Math.cos(yaw),y:h.y+53*Math.sin(yaw),z:h.z+30}
        :{x:h.x+sign*dx,y:h.y,z:h.z+15*Math.cos(pitch)-34*Math.sin(pitch)};
      add(orb,'orb',0,55);
    }
    for(const {b,kind,i} of list.sort((a,b)=>a.key-b.key)){
      g.save();g.translate(b.x,b.y-b.z);
      const flip=Math.cos(b.angle)<0?-1:1;
      if(kind==='cloud'){
        g.globalAlpha=.65;sprite(g,1,6,59);
      }else if(kind==='orb'){
        const diameter=14+25*this.age/JADE.charge+3*Math.sin(t*15);
        g.save();
        g.globalCompositeOperation='lighter';g.shadowColor='#ffe475';g.shadowBlur=14;
        g.globalAlpha=.65;
        sprite(g,1,5,diameter*1.1);
        g.restore();
        sprite(g,1,5,diameter);
      }else if(kind==='head'){
        if(preview3d){
          const next=bones[1],dy=next.y-h.y;
          drawJadeHead3d(g,{
            yaw:this.headYaw??h.angle,pitch:this.headPitch??0,jaw:this.headJaw??.08,
            neck:[next.x-h.x,dy,((next.z-h.z)-dy*.27)/.82],
            flash:b.flash>0?.32:0,time:t
          });
        }else drawHead(g,h,this.front??0,this.high??0,this.roar??0);
      }else if(kind==='leg'){
        const far=i%2,fore=i<8;
        g.scale(flip,1);g.translate(far?-8:7,far?-6:5);
        g.rotate((far?.42:-.36)+.19*Math.sin(t*4-i));
        const frame=fore?(this.mode==='dive'?1:front?3:0):2;
        sprite(g,1,frame,frame===1?76:49,frame===1?.16:.56,.17);
      }else if(kind==='tail'){
        g.rotate(b.angle+Math.PI-.34+.12*Math.sin(t*JADE.waveSpeed-i*JADE.phase));
        sprite(g,0,6,78,.14,.26);
      }else{
        if(!i)g.translate(spine[0].x-h.x,spine[0].y-h.y);
        skin(g,spine,i);
      }
      g.restore();
    }
    g.restore();
  }
}

export function jadeEnemy(id,base,home){
  return {id,kind:'jadeDragon',name:'Bích Vân Ngọc Long',lv:base.lv,boss:false,
    maxHp:base.maxHp*6,hp:base.maxHp*6,atk:base.atk,def:base.def||0,xp:base.xp,jade:base.jade,
    homeX:home.x,homeY:home.y,x:home.x,y:home.y,facing:1,dead:false,respawn:0,
    atkCd:0,slowTimer:0,hitFlash:0,rig:new JadeDragonEntity(home.x,home.y)};
}
