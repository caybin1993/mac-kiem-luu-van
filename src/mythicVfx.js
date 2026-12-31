/* Original illustrated spirit atlas with procedural fallback, at world scale. */
import { drawMythicSprite, drawMacTienSkill } from './mythicSprites.js';
import {castFacing,celestialPlan,drawCelestialCreature,isCelestialCreature} from './celestialVfx.js?v=20261230-clear-matte';
const PI=Math.PI, TAU=PI*2;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
const rgb=(c,a)=>c+Math.round(clamp(a)*255).toString(16).padStart(2,'0');
const hash=(a,b)=>{const n=Math.sin(a*12.9898+b*78.233)*43758.5453;return n-Math.floor(n);};
const flightPlans=new WeakMap();

// Individual school palettes feature shaded material, light edges, and contrasting ornamental details.
const SCHOOLS={
 sword:['dragon','phoenix','#2875a2','#58d6f5','#e4ffff','#17354e','#f4db93'],
 blade:['dragon','phoenix','#ac321c','#ff7e2c','#fff4ae','#651731','#ffe074'],
 staff:['dragon','phoenix','#365baa','#93dfff','#ecfdff','#203d7e','#c2c7ff'],
 bow:['dragon','phoenix','#256d4d','#93d45d','#efffbd','#163d46','#ffdf83'],
 spear:['dragon','dragon','#1f727c','#54dfba','#e5ffee','#164750','#f7dfa1'],
 umbrella:['phoenix','dragon','#a24079','#ff9ecb','#fff0df','#512651','#ffd2aa'],
 brush:['dragon','phoenix','#363f76','#a2a0f0','#f6f0e2','#202539','#f3d68b'],
 scythe:['dragon','phoenix','#9d234b','#fd577d','#ffe0db','#421a39','#ffb9bb'],
 fist:['dragon','phoenix','#8c551d','#e9b34a','#fff0b2','#4b3027','#ffcb72'],
 fan:['dragon','phoenix','#308c85','#93ecc5','#f2ffe7','#1b4e57','#fff0bd'],
 zither:['phoenix','phoenix','#a95c42','#ffb660','#fff3d5','#56374a','#ffe3b0'],
 banner:['dragon','phoenix','#50328d','#b49af6','#ede1ff','#251b49','#c6dafa'],
 claw:['dragon','dragon','#813588','#de83ef','#ffdcff','#3d194c','#ffb8d9']
};
export const MYTHIC_SCHOOLS=Object.freeze(SCHOOLS);
function palette(weapon){const [primary,secondary,base,light,shine,dark,gold]=SCHOOLS[weapon]||SCHOOLS.sword;return {primary,secondary,base,light,shine,dark,gold};}
function poly(g,pts,fill,stroke=null,w=1){g.beginPath();for(let i=0;i<pts.length;i++)i?g.lineTo(...pts[i]):g.moveTo(...pts[i]);g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function line(g,pts,col,w){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle=col;g.lineWidth=w;g.stroke();}
function oval(g,x,y,rx,ry,fill,stroke=null,w=1){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function curve(g,from,c1,c2,to,c,w){g.beginPath();g.moveTo(...from);g.bezierCurveTo(...c1,...c2,...to);g.strokeStyle=c;g.lineWidth=w;g.stroke();}
function light(g,x,y,r,c,a){if(a<=0)return;const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,rgb(c,a));grad.addColorStop(.28,rgb(c,a*.55));grad.addColorStop(1,rgb(c,0));g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);}

// Feather painted with a curved vane, differentiated underside, shaft and barbs.
function feather(g,x,y,tx,ty,width,p,bright=1,tip=p.shine){
 const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 const pt=(t,w)=>[x+dx*t+nx*w,y+dy*t+ny*w];
 const grad=g.createLinearGradient(x,y,tx,ty);grad.addColorStop(0,p.dark);grad.addColorStop(.24,p.base);grad.addColorStop(.65,p.light);grad.addColorStop(1,tip);
 g.beginPath();g.moveTo(x,y);g.bezierCurveTo(...pt(.24,width),...pt(.68,width*.58),tx,ty);g.bezierCurveTo(...pt(.78,-width*.48),...pt(.38,-width*.76),x,y);g.closePath();g.fillStyle=grad;g.fill();
 g.strokeStyle=rgb(p.dark,.72);g.lineWidth=.8;g.stroke();
 curve(g,[x,y],pt(.29,width*.06),pt(.7,-width*.08),[tx,ty],rgb(p.shine,.65*bright),.82);
 for(let i=1;i<4;i++){const t=.18+i*.16,v=width*Math.sin(t*PI)*.65;line(g,[pt(t-.10,v),pt(t+.10,0),pt(t-.06,-v*.7)],rgb(p.shine,.18+.16*bright),.55);}
}

function flameTongue(g,x,y,len,width,theta,p,phase){
 g.save();g.translate(x,y);g.rotate(theta);const bend=Math.sin(phase)*width*.4;
 const gr=g.createLinearGradient(0,0,-len,0);gr.addColorStop(0,p.shine);gr.addColorStop(.4,p.light);gr.addColorStop(1,rgb(p.base,0));
 g.beginPath();g.moveTo(4,0);g.bezierCurveTo(-len*.22,-width,-len*.72,-width*.2,-len,bend);g.bezierCurveTo(-len*.58,width*.35,-len*.2,width,4,0);g.fillStyle=gr;g.fill();g.restore();
}

// A long continuous tapered body, shaded ridges and overlapping scales. Four articulated claws.
function dragonBody(g,L,phase,p){
 const n=43,pts=[];
 const shape=u=>[-L*u,(Math.sin(u*8.6-phase)-Math.sin(-phase)*(1-u)*Math.exp(-u*4))*L*.14*Math.sin(Math.min(1,u*5)*PI*.5)];
 for(let i=0;i<=n;i++){
  const u=i/n,[x,y]=shape(u),[a,b]=shape(Math.min(1,u+.009)),[c,d]=shape(Math.max(0,u-.009));
  const angle=Math.atan2(d-b,c-a),nx=-Math.sin(angle),ny=Math.cos(angle),r=(12.7*Math.pow(1-u,.63)+.28)*(1+.16*Math.sin(u*PI));
  pts.push({x,y,nx,ny,r,angle,u});
 }
 const off=(v,s)=>[v.x+v.nx*v.r*s,v.y+v.ny*v.r*s];
 function band(a,b,col){poly(g,[...pts.map(v=>off(v,a)),...pts.slice().reverse().map(v=>off(v,b))],col);}
 band(-1.07,1.07,p.dark);band(-.91,.86,p.base);band(-.91,-.24,p.light);band(-.26,.16,rgb(p.light,.78));band(.42,.88,p.gold);
 // Tiled overlapping scales are anchored to the animated spine.
 for(let i=1;i<n-2;i++){
  const v=pts[i],r=v.r,step=L/n;
  g.save();g.translate(v.x,v.y);g.rotate(v.angle);
  for(let j=-1;j<=1;j++){
   const yy=j*r*.46,xx=j===0?step*.36:0;
   g.beginPath();g.moveTo(xx+step*.72,yy-r*.23);g.quadraticCurveTo(xx-step*.76,yy,xx+step*.72,yy+r*.23);g.strokeStyle=rgb(p.dark,.72);g.lineWidth=.9;g.stroke();
   g.beginPath();g.moveTo(xx+step*.4,yy-r*.19);g.quadraticCurveTo(xx-step*.37,yy-r*.02,xx+step*.25,yy+r*.11);g.strokeStyle=rgb(p.shine,j===-1?.69:.30);g.lineWidth=.72;g.stroke();
  }
  if(i%2===0&&i<n-9){poly(g,[[-step*.58,-r*.84],[-step*.78,-r*(1.65+.2*Math.sin(i))],[step*.88,-r]],p.gold,p.dark,.65);}
  g.restore();
 }
 // Dynamic legs taper into hooked ivory talons.
 for(const [j,side] of [[7,1],[9,-1],[21,1],[23,-1]]){
  const v=pts[j],bend=Math.sin(phase*1.1+j)*5;
  g.save();g.translate(v.x,v.y);g.rotate(v.angle);g.scale(1,side);
  curve(g,[2,v.r*.45],[-8,17],[-12,23+bend],[-1,25+bend],p.dark,7);
  curve(g,[2,v.r*.45],[-8,17],[-12,23+bend],[-1,25+bend],p.light,4.7);
  for(let k=0;k<3;k++)curve(g,[-2,24+bend], [4,20+bend+k*3],[8,25+bend+k*4],[4,29+bend+k*3],p.shine,1.8);
  g.restore();
 }
 const tail=pts[n];g.save();g.translate(tail.x,tail.y);g.rotate(tail.angle);
 for(let j=-2;j<=2;j++)flameTongue(g,2,j*.7,30+5*(2-Math.abs(j)),7, j*.26,p,phase+j);g.restore();
}
function dragonHead(g,p,phase){
 // Antlers and swept-back mane, followed by sculpted muzzle and brow.
 for(const side of [-1,1]){
  g.save();g.scale(1,side);
  for(let i=0;i<6;i++)flameTongue(g,-7+i*.7,-9-i*1.7,27+i*3,6.8,-.12+i*.09,p,phase+i);
  curve(g,[-1,-12],[-9,-21],[-3,-28],[-19,-40],p.dark,5.7);curve(g,[-1,-12],[-9,-21],[-3,-28],[-19,-40],p.gold,3.8);
  curve(g,[-9,-26],[-16,-27],[-15,-33],[-24,-34],p.gold,2.6);
  curve(g,[-12,-31],[-10,-37],[-12,-40],[-17,-45],p.shine,1.8);
  g.restore();
 }
 const gr=g.createLinearGradient(0,-22,0,18);gr.addColorStop(0,p.shine);gr.addColorStop(.28,p.light);gr.addColorStop(.65,p.base);gr.addColorStop(1,p.dark);
 g.beginPath();g.moveTo(-23,-11);g.bezierCurveTo(-18,-21,-1,-23,9,-14);g.lineTo(17,-8);g.quadraticCurveTo(33,-11,34,0);g.quadraticCurveTo(33,9,16,8);g.lineTo(8,14);g.quadraticCurveTo(-8,21,-23,8);g.closePath();g.fillStyle=gr;g.fill();g.strokeStyle=p.dark;g.lineWidth=1.7;g.stroke();
 // Lower jaw hinges independently; teeth, lit tongue and nostril.
 const open=3+3*Math.sin(phase*1.6);
 poly(g,[[-7,7],[9,6],[29,8],[28,10+open],[10,17+open],[-4,15]],p.dark,p.base,1.1);
 poly(g,[[1,13+open],[17,8+open],[29,8+open],[24,14+open],[9,18+open],[-3,15]],p.gold,p.dark,1);
 for(let i=0;i<4;i++)poly(g,[[9+i*5,7],[12+i*5,7],[11+i*5,10+open*.66]],p.shine);
 for(let i=0;i<3;i++)poly(g,[[12+i*5,10+open],[14+i*5,7+open],[16+i*5,10+open]],p.shine);
 poly(g,[[-16,-10],[-3,-17],[13,-10],[5,-7],[-8,-8]],p.gold,p.dark,1.1);
 oval(g,0,-8,5,3.3,p.shine,p.dark,.8);oval(g,1,-8,1.5,2.8,'#202235');
 oval(g,27,-3,3.1,2.2,p.dark);oval(g,27,-4,1.2,.8,p.shine);
 for(let i=0;i<4;i++)curve(g,[-17+i*6,-3],[-19+i*6,4],[-9+i*6,6],[-7+i*6,2],rgb(p.dark,.72),.8);
 // The two long whiskers and chin beard flow separately from the head.
 for(const side of [-1,1]){
  const wobble=Math.sin(phase+side)*10;
  curve(g,[28,side*2],[45,side*10],[6,side*33+wobble],[-43,side*23+wobble],p.dark,3.1);
  curve(g,[28,side*2],[45,side*10],[6,side*33+wobble],[-43,side*23+wobble],p.gold,1.55);
  curve(g,[23,side*5],[32,side*19],[1,side*24+wobble],[-24,side*35+wobble],p.shine,.95);
 }
 for(let j=0;j<4;j++)flameTongue(g,-3+j*3,15,20+j*3,5,-.6+j*.15,p,phase+j);
}
function dragon(g,x,y,angle,size,phase,p,alpha){
 if(alpha<.02)return;g.save();g.globalAlpha=alpha;g.translate(x,y);g.scale(Math.cos(angle)<0?-size:size,size);
 light(g,-70,0,104,p.light,.19);dragonBody(g,205,phase,p);dragonHead(g,p,phase);g.restore();
}

function phoenixWing(g,side,flap,phase,p){
 g.save();g.scale(side,1);g.translate(8,-2);g.rotate(flap*.31);
 // Each primary has its own animated joint; the silhouette is layered, not a flat triangle.
 const stretch=.88+flap*.15;
 for(let i=0;i<12;i++){
  const a=i/11,rx=25+42*a,ry=-18+26*a,tx=(104-65*a)*stretch,ty=-68+109*a+flap*(8+17*a);
  feather(g,rx,ry,tx,ty,6.3+2.4*Math.sin(a*PI),p,1,i%4===0?p.gold:p.shine);
  if(i%3===0)flameTongue(g,tx-2,ty,24+8*Math.sin(phase+i),5,2.3-a*1.55,p,phase+i);
 }
 for(let i=0;i<10;i++){
  const a=i/9;feather(g,9+25*a,-8+6*a,(73-46*a)*stretch,-43+75*a+flap*9,7.1,p,.9,i%2?p.light:p.gold);
 }
 for(let i=0;i<7;i++)feather(g,0,-5+i*2,35-i*2,-23+i*7+flap*4,7,p,.9,p.gold);
 g.restore();
}
function phoenix(g,x,y,angle,size,phase,p,alpha){
 if(alpha<.02)return;g.save();g.globalAlpha=alpha;g.translate(x,y);g.scale(Math.cos(angle)<0?-size:size,size);
 light(g,0,-2,99,p.light,.18);
 // Ribbonlike tail feathers bend and separate in the turbulence behind the bird.
 for(let j=-4;j<=4;j++){
  const len=119-Math.abs(j)*12,wave=Math.sin(phase*1.3+j*.75)*10,w=j*11+wave;
  const grad=g.createLinearGradient(0,20,w,len);grad.addColorStop(0,p.base);grad.addColorStop(.45,p.light);grad.addColorStop(.8,p.gold);grad.addColorStop(1,rgb(p.shine,0));
  g.beginPath();g.moveTo(j*1.8,19);g.bezierCurveTo(j*11-wave,53,w-14,len*.74,w,len);g.bezierCurveTo(w-1,len*.7,j*7+wave,48,j*1.8+5,19);g.fillStyle=grad;g.fill();
  curve(g,[j*1.8,22],[j*10-wave,53],[w-9,len*.74],[w,len-4],rgb(p.shine,.64),1.1);
  oval(g,w*.76,len*.76,3.6,6.2,p.base,p.shine,.8);oval(g,w*.76,len*.76,1.65,3,p.gold);
 }
 const flap=Math.sin(phase*1.8);phoenixWing(g,-1,flap,phase,p);phoenixWing(g,1,flap,phase+1.1,p);
 // Overlapping breast plumage, gold beak and a tall flowing crown.
 const gr=g.createLinearGradient(-12,-14,13,23);gr.addColorStop(0,p.shine);gr.addColorStop(.37,p.light);gr.addColorStop(.73,p.base);gr.addColorStop(1,p.dark);
 g.beginPath();g.moveTo(0,-28);g.bezierCurveTo(15,-23,15,3,9,18);g.quadraticCurveTo(0,34,-9,18);g.bezierCurveTo(-15,3,-15,-23,0,-28);g.fillStyle=gr;g.fill();g.strokeStyle=p.dark;g.lineWidth=1.35;g.stroke();
 for(let i=0;i<7;i++)for(const side of [-1,1]){const yy=-10+i*4;curve(g,[side*3,yy],[side*10,yy+1],[side*5,yy+5],[0,yy+6],rgb(p.shine,.67),.9);}
 for(const side of [-1,1])for(let j=0;j<3;j++)feather(g,side*6,11+j*3,side*(14+j*2),38+j*4,3.6,p,1,p.gold);
 oval(g,0,-29,9,13,p.light,p.dark,1.1);oval(g,-4,-33,2.2,2.2,p.dark);oval(g,4,-33,2.2,2.2,p.dark);oval(g,-4.4,-33.5,.75,.75,p.shine);oval(g,3.6,-33.5,.75,.75,p.shine);
 poly(g,[[-4,-37],[0,-49],[5,-37],[0,-33]],p.gold,p.dark,.9);
 for(let j=-2;j<=2;j++)feather(g,j*1.5,-37,j*8+Math.sin(phase+j)*3,-61+Math.abs(j)*6,2.6,p,1,p.gold);
 g.restore();
}

function creature(g,kind,x,y,angle,size,phase,p,opacity){if(!drawMythicSprite(g,kind,x,y,angle,size,phase,p,opacity))(kind==='phoenix'?phoenix:dragon)(g,x,y,angle,size,phase,p,opacity);}
function flightTrail(g,head,prior,p,alpha){
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=alpha;
 const points=[];for(let j=0;j<=8;j++){const pt=prior(j/8);points.push([pt.x,pt.y]);}
 line(g,points,rgb(p.light,.09),7);line(g,points,rgb(p.shine,.4),1.3);
 for(let j=1;j<=6;j++){
  const u=j/6,pt=prior(u),r=(1-u)*2+1;
  oval(g,pt.x,pt.y,r*2,r*.7,rgb(p.light,(1-u)*.36));
  if(j%3===0)light(g,pt.x,pt.y,10*(1-u)+4,p.light,.10);
 }
 light(g,head.x,head.y,44,p.light,.3);g.restore();
}

// Time-driven choreography, individual school and tier combinations, common combat/preview renderer.
export function spiritSpec(fx){
 const p=palette(fx.weapon),rank=fx.legend||0;
 if(fx.mythicSuppressed&&!rank)return null;
 if(rank===0&&!(fx.type==='advancedSkill'&&fx.slot>=4))return null;
 const kind=(rank===3?p.secondary:p.primary);
 return {kind,secondary:p.secondary,p,rank,mode:rank===4?'descent':rank===3?'guardian':rank===2?(fx.form==='chain'?'chain':'orbit'):(rank===1?(fx.form==='chain'?'chain':'rush'):fx.form==='field'?'descent':fx.form==='guard'?'guardian':fx.form==='orbit'?'orbit':fx.form==='chain'?'chain':'minor')};
}
// One locked side-view direction per cast. A field/chain has one principal target;
// existing beam/chain/ground layers mark all remaining hits, not extra roaming creatures.
export function spiritFlightPlan(fx,spec=spiritSpec(fx)){
 if(!spec)return null;
 const ang=Number.isFinite(fx.angle)?fx.angle:0,r=Math.min(235,Math.max(1,fx.radius||110)*.8),sx=fx.sourceX,sy=fx.sourceY;
 const ux=Math.cos(ang),uy=Math.sin(ang),self=Math.hypot(fx.x-sx,fx.y-sy)<12;
 let tx=fx.x,ty=fx.y;
 if((spec.mode==='chain'||(self&&!['line','fan','guard','heal'].includes(fx.form)))&&fx.points?.length){tx=fx.points[0].x;ty=fx.points[0].y;}
 else if(['line','fan'].includes(fx.form)||self){const reach=spec.mode==='guardian'?Math.min(32,r*.28):spec.mode==='orbit'?r*.48:r*.74;tx=sx+ux*reach;ty=sy+uy*reach;}
 if(spec.mode==='guardian'){tx=sx+ux*Math.min(24,r*.16);ty=sy+uy*Math.min(24,r*.16);}
 const facing=castFacing(ang,tx-sx,fx.facing),target={x:tx,y:ty-25};
 let from={x:sx,y:sy-26},arc=18;
 if(spec.mode==='guardian'){from={x:target.x,y:target.y-16};target.y-=28;arc=0;}
 else if(spec.mode==='descent'){from={x:tx-facing*Math.min(78,r*.34),y:ty-85-Math.min(25,r*.12)};arc=0;}
 else if(spec.mode==='orbit'){arc=12;}
 const rank=spec.rank,size=rank===4?1.06:rank===3?.93:rank===2?.85:rank===1?.92:.62;
 return {from,target,facing,arc,size,mode:spec.mode};
}
export function spiritFlightPose(plan,t){
 const progress=smooth((t-.04)/.63),hover=t>.67?Math.sin((t-.67)*PI*3)*3:0;
 return {x:lerp(plan.from.x,plan.target.x,progress),y:lerp(plan.from.y,plan.target.y,progress)-plan.arc*Math.sin(PI*progress)-hover,facing:plan.facing,angle:plan.facing<0?PI:0,progress};
}
export function drawMythicVfx(g,fx,t){
 const spec=spiritSpec(fx);if(!spec)return false;
 const {p,kind,mode}=spec;
 const a=smooth(t/.1)*(1-smooth((t-.77)/.23));if(a<.015)return true;
 const elapsed=t*fx.maxLife,phase=elapsed*5.2+(fx.seed%17)*.13;
 g.save();g.globalAlpha=1;g.globalCompositeOperation='source-over';g.lineCap='round';g.lineJoin='round';
 if(mode==='guardian'&&fx.skillId==='brush-legend-3'&&drawMacTienSkill(g,fx,t,p,a)){g.restore();return true;}
 let plan=flightPlans.get(fx);if(!plan){plan=spiritFlightPlan(fx,spec);flightPlans.set(fx,plan);}
 const head=spiritFlightPose(plan,t),previous=spiritFlightPose(plan,Math.max(0,t-.20));
 const s=plan.size*(.84+.16*smooth(t/.17));
 if(mode!=='guardian'&&Math.hypot(head.x-previous.x,head.y-previous.y)>7)flightTrail(g,head,u=>spiritFlightPose(plan,Math.max(0,t-u*.20)),p,a*.8);
 // New or old art follows exactly the same single path. No simultaneous old/new dragons.
 const cp=celestialPlan(fx),newKind=isCelestialCreature(cp.main)?cp.main:kind;
 const useNew=!fx.celestialDisabled&&isCelestialCreature(cp.main)&&drawCelestialCreature(g,newKind,head,Math.min(220,(newKind==='phoenix'?218:247)*s),elapsed,a,cp.compact);
 if(!useNew)creature(g,kind,head.x,head.y,head.angle,s,phase,p,a);
 g.restore();return true;
}

// Compact impact flashes are keyed to the existing damage times (initial, second, third hit).
export function drawMythicImpacts(g,fx,t){
 if(!fx.legend)return;const {p}=spiritSpec(fx),elapsed=t*fx.maxLife;
 const times=fx.phaseTimes||(fx.legend===4?[0,.85,1.55]:fx.legend===2?[0,.70]:[0]);
 const targets=fx.points?.length?fx.points.slice(0,6):[{x:fx.x,y:fx.y}];
 g.save();g.globalAlpha=1;g.globalCompositeOperation='lighter';
 for(const at of times){const e=elapsed-at;if(e<0||e>.42)continue;const q=e/.42,f=(1-q)*Math.min(1,e*30+.25);
  for(const target of targets){const x=target.x,y=target.y-4,r=16+q*47;light(g,x,y,45+q*32,p.light,f*.32);
   g.strokeStyle=rgb(p.shine,f*.86);g.lineWidth=2.5*(1-q)+.5;g.beginPath();g.ellipse(x,y,r,r*.45,0,0,TAU);g.stroke();
   for(let j=0;j<8;j++){const k=TAU*j/8+hash(j,fx.seed)*.3,dist=r*(.64+hash(j,32)*.42),xx=x+Math.cos(k)*dist,yy=y+Math.sin(k)*dist*.7-q*22;
    line(g,[[xx,yy],[xx+Math.cos(k)*11*(1-q),yy+Math.sin(k)*11*(1-q)]],rgb(p.gold,f),1.8);}
  }
 }
 g.restore();
}
