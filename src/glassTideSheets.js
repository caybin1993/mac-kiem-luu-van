import {trackSceneImage} from './sceneArtLoading.js';
// 4x4 Sprite Sheet Animation Loader for Hải Kính Lưu Ly (glassTideBasin)
// Layout (4 rows x 4 cols = 16 RGBA frames, facing RIGHT; engine uses flipX for left):
//   Row 0: glassShellCrab     (Kính Xác Linh Giải)  | 0 Idle, 1-2 Scuttle, 3 Heavy Pinch
//   Row 1: mirrorFinRay       (Ngân Kính Linh Diêu)  | 0 Idle, 1-2 Glide, 3 Mirror-Wave Shot
//   Row 2: tideRibbonSnake    (Triều Văn Ngọc Xà)    | 0 Idle, 1-2 Slither/Lunge, 3 Snap-Bite
//   Row 3: mirrorSeaLeviathan (Kính Uyên Huyền Giao) | 0 Idle, 1 Swim, 2 Coil Charge, 3 Tidal Breath

const SHEET_URL = 'assets/monsters/glass_tide_basin_sheet.png';
const COLS = 4;
const ROWS = 4;

const KIND_ROW = {
  glassShellCrab: 0,
  mirrorFinRay: 1,
  tideRibbonSnake: 2,
  mirrorSeaLeviathan: 3
};

export const GLASS_TIDE_SHEET_KINDS = Object.keys(KIND_ROW);

let sheetImg = null;
let ready = false;
let loading = false;
let pendingImage=null;
const frameCache = new Map();

function sliceCell(col, row) {
  const key = `${row}:${col}`;
  const cached = frameCache.get(key);
  if (cached) return cached;
  if (!ready || !sheetImg || typeof document === 'undefined') return null;

  const x0 = Math.round((col * sheetImg.width) / COLS);
  const x1 = Math.round(((col + 1) * sheetImg.width) / COLS);
  const y0 = Math.round((row * sheetImg.height) / ROWS);
  const y1 = Math.round(((row + 1) * sheetImg.height) / ROWS);
  const sw = Math.max(1, x1 - x0);
  const sh = Math.max(1, y1 - y0);

  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(sheetImg, x0, y0, sw, sh, 0, 0, sw, sh);

  frameCache.set(key, c);
  return c;
}

export function preloadGlassTideSheet() {
  if(loading){trackSceneImage(pendingImage);return;}
  if (ready || typeof Image !== 'function') return;
  loading = true;
  const img = new Image();
  pendingImage=trackSceneImage(img);
  img.onload = () => {
    sheetImg = img;
    ready = true;
    loading = false;
    frameCache.clear();
  };
  img.onerror = () => {
    loading = false;
  };
  img.src = SHEET_URL;
}

preloadGlassTideSheet();

export function getGlassTideFrame(enemy, time = 0) {
  if (!enemy || KIND_ROW[enemy.kind] === undefined) return null;
  if (!ready) {
    preloadGlassTideSheet();
    return null;
  }

  const row = KIND_ROW[enemy.kind];
  const isBoss = enemy.kind === 'mirrorSeaLeviathan';

  if (isBoss && enemy.cast) {
    const progress = Math.max(0, Math.min(0.999, 1 - enemy.cast.left / Math.max(0.01, enemy.cast.total)));
    return sliceCell(progress < 0.55 ? 2 : 3, row);
  }

  if (enemy.attackAnim > 0) {
    return sliceCell(3, row);
  }

  if (enemy.moving && !enemy.dead) {
    if (isBoss) return sliceCell(1, row);
    const step = Math.floor((enemy.walkAnim || time * 5.5) * 4) % 2;
    return sliceCell(1 + step, row);
  }

  return sliceCell(0, row);
}

export function isGlassTideReady() {
  return ready;
}

// Chỉ giữ trạng thái hình ảnh trong bộ nhớ, không ghi vào dữ liệu quái.
const flights = new WeakMap();
const tau = Math.PI * 2;

// Ghép khớp ở độ phân giải gốc để viền vảy vẫn sắc khi phóng lớn.
let rig;
function dragonRig() {
  if (rig) return rig;
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 640;
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  const ring = document.createElement('canvas');
  ring.width = ring.height = 44;
  const r = ring.getContext('2d');
  const gradient = r.createLinearGradient(0,2,0,42);
  for (const [y,c] of [[0,'#23365a'],[.22,'#579ec0'],[.36,'#84d5dc'],[.55,'#437d9c'],[.73,'#274665'],[.74,'#aec8da'],[.83,'#efffff'],[1,'#718bb1']]) gradient.addColorStop(y,c);
  r.fillStyle = gradient;
  r.beginPath();
  r.arc(22,22,20,0,tau);
  r.fill();
  rig={g,ring,joints:Array.from({length:35},()=>({}))};
  return rig;
}

// Đường viền cơ và vảy dùng chung cho cả bốn chân, trục X dọc theo xương.
const limbPaths = new Map();
function paintLimb(g,path,fill,edge,width=1.5) {
  if (!limbPaths.has(path)) limbPaths.set(path,new Path2D(path));
  const shape=limbPaths.get(path);
  g.fillStyle=fill;
  g.fill(shape);
  if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke(shape);}
}

function muscle(g,upper) {
  const edge='#182343';
  const length=upper?24:26;
  paintLimb(g,upper
    ? 'M-5 7 Q-12 0 -4 -9 C3 -16 14 -12 19 -7 Q33 -4 28 4 Q25 9 17 8 Q3 14 -5 7Z'
    : 'M-3 -6 Q6 -11 14 -6 L27 -4 L28 4 Q16 3 10 7 Q-4 11 -6 2Z',
    '#284869',edge);
  paintLimb(g,upper
    ? 'M-6 2 Q-6 -12 6 -11 Q15 -10 21 -4 Q10 -6 4 2 Q0 6 -6 2 M4 7 Q13 -5 24 -3 Q18 4 4 7'
    : 'M-4 0 Q-1 -11 12 -5 L25 -3 Q13 -3 6 2 Q1 5 -4 0',
    '#538fa8');
  paintLimb(g,upper?'M-4 -3 Q1 -14 13 -8 Q4 -9 -4 -3':'M-2 -3 Q3 -9 12 -4 Q5 -5 -2 -3','#b8f4ee');
  for(let i=0;i<3;i++){
    g.save();
    g.translate(5+i*5,upper? -5+i*.7:-3+i*.5);
    paintLimb(g,'M-3 0 L1 -2 L4 0 Q3 4 0 4Z','#539db3','#263e63',1);
    paintLimb(g,'M-2 0 L1 -2 L3 0 L0 1Z','#abebec');
    g.restore();
  }
  if(!upper)paintLimb(g,'M14 4 Q19 6 26 3 L24 0 Q20 3 14 4','#9ad0d4');
  g.translate(length,0);
}

function talon(g,joints,index,side,t,hind) {
  const j=joints[index];
  const bend=Math.sin(joints[index-3].a-joints[index+3].a)*side;
  // Chân trong cua khép sát bụng. Cổ chân và ngón trễ nhịp so với vai.
  const phase=t*2.85-index*.13+side*.62;
  const flex=.5+.32*Math.sin(phase)+.18*bend;
  const sign=hind?-1:1;
  const shoulder=side*(Math.PI/2+sign*(.3+.65*flex+.12*Math.sin(phase+.7)));
  const elbow=-side*sign*(.93+1.08*flex);
  g.save();
  g.translate(j.x,j.y);
  g.rotate(j.a);
  g.translate(0,side*(j.r*.52));
  g.lineJoin='round';
  g.rotate(shoulder);
  muscle(g,true);
  g.rotate(elbow);
  muscle(g,false);
  g.rotate(side*sign*(.16+.19*Math.sin(phase-.8)-.68*Math.max(0,bend)));
  paintLimb(g,'M-5 -4 Q0 -4 4 -9 L11 -7 L13 5 Q7 10 2 6 L-5 4Z','#437b99','#162342');
  paintLimb(g,'M-3 -3 L5 -7 L9 -5 L3 -4 L0 0Z','#9fe0e2');
  for(const n of [-1,1,0]){
    g.save();
    g.translate(n?6:9,n*5);
    g.rotate(n*(.48-.16*flex)+side*.12*Math.sin(phase-1.1));
    paintLimb(g,'M-2 -3 Q4 -6 8 -2 L7 2 Q3 5 -2 2Z','#6096aa','#192344',1.2);
    paintLimb(g,'M0 -2 L4 -3 L3 -1 L0 0Z','#cdfafa');
    paintLimb(g,'M5 -2 Q15 -5 20 6 Q13 1 6 3Z','#e4b877','#251832',1.3);
    paintLimb(g,'M6 -2 Q13 -4 18 4 Q12 -1 7 1Z','#fffbe1');
    g.restore();
  }
  g.restore();
}

// Lưu đường bay trong tọa độ thế giới. Lấy mẫu theo quãng đường, không theo số khung hình.
function traceFlight(s,t,unit) {
  const a=t*1.18;
  const x=s.cx+unit*(96*Math.sin(a)+9*Math.sin(3*a));
  const y=s.cy+unit*(-66*Math.cos(a)+12*Math.sin(3*a+.7));
  const path=s.path;
  if(!path.length){
    for(let k=0;k<180;k++){
      const b=a-k*.025;
      path.push({x:s.cx+unit*(96*Math.sin(b)+9*Math.sin(3*b)),
        y:s.cy+unit*(-66*Math.cos(b)+12*Math.sin(3*b+.7))});
    }
  }
  if(Math.hypot(x-path[0].x,y-path[0].y)>=unit*1.5) path.unshift({x,y});
  const {joints}=dragonRig();
  let px=x,py=y,index=0;
  for(let i=0;i<joints.length;i++){
    const j=joints[i],u=i/34;
    j.x=(px-x)/unit; j.y=(py-y)/unit;
    j.r=4+14*(1-u*u)+2*Math.sin(u*Math.PI);
    let left=6*unit;
    while(left>0 && index<path.length){
      const q=path[index],dx=q.x-px,dy=q.y-py,d=Math.hypot(dx,dy);
      if(d>left){px+=dx*left/d;py+=dy*left/d;break;}
      px=q.x;py=q.y;left-=d;index++;
    }
    j.a=Math.atan2(j.y-(py-y)/unit,j.x-(px-x)/unit);
  }
  path.length=Math.min(path.length,Math.max(index+5,185));
  return {x,y};
}

// Từng lọn thuôn nhỏ dần. Gốc bám đầu, ngọn trễ theo chiều gió.
function streamer(g,x,y,dx,dy,width,t,seed,mane) {
  g.save();
  g.translate(x,y);
  g.beginPath();
  for(const side of [1,-1]){
    for(let k=0;k<=20;k++){
      const u=side===1?k/20:1-k/20;
      const wave=Math.sin(t*5.3-7*u+seed)*9+Math.sin(t*8-12*u+seed)*3;
      const h=dy*Math.sin(u*2.35)+u*wave+side*width*(1-u*.92);
      g.lineTo(dx*u,h);
    }
  }
  g.closePath();
  g.lineJoin='round';
  g.strokeStyle=mane?'#301b50':'#37234c';
  g.lineWidth=mane?2.5:1.7;
  g.stroke();
  g.fillStyle=mane?['#8862bc','#c78ddf','#ffd0ed'][seed%3]:'#ffe2af';
  g.fill();
  g.restore();
}

function waterJet(g,t,reach,power) {
  if(power<=.01 || reach<=43)return;
  g.save();
  g.globalAlpha=power;
  g.translate(43,0);
  const length=(reach-43)*Math.min(1,power*1.6);
  for(const [w,color] of [[27,'#175abbd9'],[23,'#1eabef'],[18,'#62edff'],[11,'#baffff'],[5,'#fff']]){
    g.fillStyle=color;
    g.beginPath();
    for(const side of [1,-1]){
      for(let k=0;k<=18;k++){
        const u=side===1?k/18:1-k/18;
        const foam=1+.1*Math.sin(17*u-t*29+side);
        g.lineTo(length*u,side*w*(.35+u*.78)*foam+u*3*Math.sin(13*u-t*24));
      }
    }
    g.fill();
  }
  // Vệt bọt chạy dọc dòng nước. Sóng va chạm chỉ xuất hiện khi trúng đòn.
  for(let k=0;k<24;k++){
    const u=(t*3.5+k*.37)%1;
    const y=Math.sin(k*8.1)*(.35+u*.78)*27;
    g.fillStyle=k%2?'#ffffff':'#97faff';
    g.fillRect(length*u,y,Math.min(length*(1-u),5+k%9),2);
  }
  g.restore();
}

export function drawTidalSplash(ctx,fx){
  const age=fx.maxLife-fx.life;
  ctx.save();
  ctx.translate(fx.x,fx.y);
  const alpha=ctx.globalAlpha;
  // Ba đợt sóng loang trên mặt đất, chậm dần khi ra xa.
  for(let i=0;i<3;i++){
    const p=(age-i*.13)/.89;
    if(p<0 || p>=1)continue;
    const radius=14+245*(1-(1-p)**2);
    ctx.globalAlpha=alpha*(1-p);
    for(const [width,color] of [[19,'#118dec88'],[10,'#52deffbb'],[3,'#ebffff']]){
      ctx.lineWidth=width*(1-.55*p);
      ctx.strokeStyle=color;
      ctx.beginPath();
      ctx.ellipse(0,0,radius,radius*.65,0,0,tau);
      ctx.stroke();
    }
    ctx.lineWidth=4;
    ctx.beginPath();
    for(let n=0;n<18;n++){
      const a=n*tau/18+i+p*.22;
      const r=radius+8+4*Math.sin(n*7);
      ctx.moveTo(r*Math.cos(a),r*.65*Math.sin(a));
      ctx.ellipse(0,0,r,r*.65,0,a,a+.12);
    }
    ctx.stroke();
  }
  // Giọt nước văng theo cung, rơi xuống ở các khoảng cách khác nhau.
  for(let k=0;k<76;k++){
    const p=age/(.48+(k%11)*.042);
    if(p>=1)continue;
    const a=k*2.39996, distance=65+(k*73)%158;
    const dx=Math.cos(a)*distance,dy=Math.sin(a)*distance*.65;
    const h=45+(k*31)%106;
    const x=dx*p,y=dy*p-4*h*p*(1-p);
    const q=Math.max(0,p-.075);
    ctx.globalAlpha=alpha*Math.min(1,(1-p)*4);
    ctx.strokeStyle=k%2?'#27bbff':'#95faff';
    ctx.lineWidth=(4+k%6)*(1-p*.7);
    ctx.beginPath();
    ctx.moveTo(dx*q,dy*q-4*h*q*(1-q));
    ctx.lineTo(x,y);
    ctx.stroke();
    ctx.fillStyle='#f3ffff';
    ctx.fillRect(x-2,y-2,4,4);
  }
  ctx.restore();
}

function swim(t, aim, breath, jet, tx, ty) {
  const {g,ring,joints} = dragonRig();
  const pose = sliceCell(1,3);
  const phase = t*3.45;
  const tangent=joints[0].a;
  const delta=Math.atan2(ty,tx)-tangent;
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta))*aim;
  const angle=tangent+turn;
  // Rụt cổ lấy đà, tránh để mõm vượt qua mục tiêu ở cự ly gần.
  const back=aim*Math.max(0,Math.min(28,92-Math.hypot(tx,ty)));
  for(let i=0;i<7;i++){
    const f=(1-i/7)**2;
    joints[i].x-=back*Math.cos(angle)*f;
    joints[i].y-=back*Math.sin(angle)*f;
    joints[i].a+=turn*f;
  }
  g.setTransform(1,0,0,1,0,0);
  g.clearRect(0,0,640,640);
  g.translate(320,320);
  talon(g,joints,8,-1,t,false);
  talon(g,joints,23,-1,t,true);
  g.fillStyle='#14213f';
  for (const j of joints) {
    g.beginPath();
    g.arc(j.x,j.y,j.r+1.6,0,tau);
    g.fill();
  }
  const tail=joints[34];
  g.save();
  g.translate(tail.x,tail.y);
  g.rotate(tail.a-.69+.22*Math.sin(phase-10.5));
  g.drawImage(pose,5,79,43,66,-42,-57,43,66);
  g.restore();
  for (let i=34;i>=0;i--) {
    const j=joints[i], d=j.r*1.1;
    g.save();
    g.translate(j.x,j.y);
    g.rotate(j.a);
    if (i%3===1 && i<30) {
      g.fillStyle='#93d5ee';
      g.strokeStyle='#282951';
      g.lineWidth=1.5;
      g.beginPath();
      g.moveTo(6,-d*.72);
      g.quadraticCurveTo(2,-d*1.28,-11,-d*1.42);
      g.lineTo(-7,-d*.74);
      g.closePath();
      g.fill(); g.stroke();
    }
    g.drawImage(ring,-d,-d,d*2,d*2);
    g.restore();
  }
  for (let i=1;i<32;i++) {
    const j=joints[i];
    g.save();
    g.translate(j.x,j.y);
    g.rotate(j.a);
    g.scale(1,j.r/20);
    for(let k=0;k<5;k++){
      const offset=(k%2)*3, row=-14+k*5;
      g.fillStyle='#284969a6';
      g.fillRect(offset-2,row,2,4);
      g.fillRect(offset,row+3,4,2);
      g.fillStyle=k===1?'#dcffff':'#95d3deaa';
      g.fillRect(offset,row,3,2);
    }
    g.fillStyle='#546989';
    g.fillRect(0,10,1,9);
    g.restore();
  }
  talon(g,joints,7,1,t,false);
  talon(g,joints,22,1,t,true);
  // Chỉ đổi góc nhìn phần mặt khi đi qua tiếp tuyến thẳng đứng.
  g.translate(joints[0].x,joints[0].y);
  const right=Math.max(0,Math.min(1,.5+Math.cos(angle)*2.2));
  g.save();
  g.rotate(angle);
  for(const side of [-1,1]){
    for(let k=0;k<6;k++){
      streamer(g,6-k*2,side*(8+k*2),-85+k*8,side*(11+k*3),8-k*.65,t,k,true);
    }
    streamer(g,52,side*7,-119,side*51,2.3,t,side,false);
  }
  g.restore();
  if(right<1) drawHead(g,pose,angle,-1,1-right,breath);
  if(right>0) drawHead(g,pose,angle,1,right,breath);
  g.rotate(angle);
  for(const side of [-1,1]){
    streamer(g,52,side*8,-87,side*36,1.6,t,side+2,false);
  }
  waterJet(g,t,Math.hypot(tx,ty)+back,jet);
  return g.canvas;
}

function drawHead(g,pose,angle,side,weight,breath){
  g.save();
  g.rotate(angle+(side<0?Math.PI:0));
  g.scale(side,1);
  if(weight<1){
    // Hai nửa mặt gặp nhau ở sống mũi khi nhìn dọc đường bay.
    g.beginPath();
    g.rect(-100,-120,300,121+(weight-.5)*200);
    g.clip();
  }
  g.rotate(-.32-.08*breath);
  g.save();
  g.beginPath();
  g.moveTo(-31,-71);
  g.lineTo(68,-71);
  g.lineTo(68,38);
  g.lineTo(0,38);
  g.lineTo(-4,14);
  g.lineTo(-21,8);
  g.lineTo(-19,-15);
  g.lineTo(-31,-27);
  g.closePath();
  g.clip();
  g.drawImage(pose,157,65,99,109,-31,-71,99,109);
  g.restore();
  // Mắt lửa, chân mày xếch và nanh nhọn.
  g.fillStyle='#2c102b';
  g.beginPath();g.moveTo(9,-22);g.lineTo(38,-9);g.lineTo(24,-7);g.closePath();g.fill();
  g.fillStyle='#ff331b';g.fillRect(22,-15,10,5);
  g.fillStyle='#fff899';g.fillRect(27,-15,3,4);
  g.fillStyle='#fff4de';g.strokeStyle='#331c3a';g.lineWidth=1;
  if(breath>.01){
    g.save();
    g.translate(24,11);
    g.beginPath();
    g.moveTo(0,0);
    g.lineTo(37,3);
    g.lineTo(33,5+21*breath);
    g.lineTo(4,7);
    g.fillStyle='#471335';g.fill();
    g.rotate(.61*breath);
    paintLimb(g,'M0 1 Q14 6 39 2 L34 10 Q17 16 0 7Z','#85c7db','#1b2949');
    paintLimb(g,'M11 4 L14 -2 L17 5 M28 4 L31 -3 L34 4','#fff6d9','#39233c',1);
    g.restore();
  }
  g.fillStyle='#fff4de';g.strokeStyle='#331c3a';g.lineWidth=1;
  for(const x of [34,47]){
    g.beginPath();g.moveTo(x,15);g.lineTo(x+4,27);g.lineTo(x+6,17);g.closePath();g.fill();g.stroke();
  }
  g.restore();
}

export function drawGlassDragon(ctx, e, t, base, camera, vw, vh, player=e) {
  const size = base * Math.sqrt(20);
  if (!ready || Math.abs(e.x-camera.x-vw/2) > vw/2+size ||
      Math.abs(e.y-camera.y-vh/2) > vh/2+size) return false;
  const distance=Math.hypot(player.x-e.x,player.y-e.y);
  const blend=Math.min(1,Math.max(0,(520-distance)/200));
  const cx=e.x+(player.x-e.x)*blend, cy=e.y+(player.y-e.y)*blend;
  const targetUnit=Math.min(size/256,vw/282,vh/238);
  let s = flights.get(e);
  if (!s || t-s.t > .5 || t < s.t || Math.hypot(s.x-e.x,s.y-e.y) > base) {
    s = {x:e.x, y:e.y, t, cx, cy, unit:targetUnit, path:[], breath:0, pulse:-10, attacking:false};
    flights.set(e,s);
  }
  const dt = t-s.t;
  s.t = t;
  const follow = 1-Math.exp(-14*dt);
  s.x += (e.x-s.x)*follow;
  s.y += (e.y-s.y)*follow;
  const drift=1-Math.exp(-4*dt);
  s.cx+=(cx-s.cx)*drift;
  s.cy+=(cy-s.cy)*drift;
  const attacking = e.attackAnim > 0 || (e.cast && e.cast.left < e.cast.total*.42);
  if (attacking && !s.attacking) s.pulse = t;
  s.attacking = attacking;
  const age=t-s.pulse;
  const charge=e.cast && e.cast.left<e.cast.total*.78;
  const firing=age<.72 || !!attacking;
  const ramp=u=>Math.max(0,Math.min(1,u));
  s.aim=firing?Math.max(s.aim||0,ramp(age/.24)):charge?Math.min(1,(s.aim||0)+dt*4):Math.max(0,(s.aim||0)-dt*3);
  s.breath=firing?ramp((age-.11)/.16):Math.max(0,s.breath-dt*6);
  s.jet=firing?ramp((age-.27)/.13):Math.max(0,(s.jet||0)-dt*12);
  const life = e.dead ? Math.min(1,e.deathAnim/.7) : 1;
  s.unit+=(targetUnit-s.unit)*drift;
  const unit=s.unit;
  const head=traceFlight(s,t,unit);
  ctx.save();
  ctx.translate(s.x,s.y);
  ctx.globalAlpha *= life;
  const opacity = ctx.globalAlpha;
  ctx.save();
  ctx.translate(head.x-s.x,head.y-s.y);
  ctx.globalAlpha *= .95;
  const sprite=swim(t,s.aim,s.breath,s.jet,(player.x-head.x)/unit,(player.y-head.y)/unit);
  ctx.drawImage(sprite,-320*unit,-320*unit,640*unit,640*unit);
  ctx.restore();
  // Sóng triều và tia nước lan đủ một vòng, không thay đổi vùng trúng đòn.
  for (let i=0; i<32; i++) {
    const burst = t-s.pulse;
    const active = i%2 && burst < 1.15;
    const p = active ? burst/1.15 : (t*.48+i*.618)%1;
    const angle = tau*i/32 + (active ? .22*p : t*.24);
    const radius = size*(.07+(active ? .62 : .38)*p);
    ctx.save();
    ctx.scale(1,.68);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity*Math.sin(Math.PI*p)*(active ? .98 : .62);
    ctx.strokeStyle = i%3 ? '#77f6ff' : '#baa0ff';
    ctx.lineWidth = active ? 4 : 2;
    ctx.beginPath();
    ctx.arc(0,0,radius,-.14,0);
    ctx.stroke();
    ctx.fillStyle = '#ebffff';
    ctx.fillRect(radius-3,-3,6,6);
    ctx.restore();
  }
  ctx.restore();
  return true;
}
