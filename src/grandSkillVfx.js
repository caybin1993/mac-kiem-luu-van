// Original wide-area spell choreography. Pure Canvas rendering; no simulation or damage changes.
import { drawRealisticFlame,drawRealisticIceCrystal,drawRealisticBloodSlash,drawRealisticSwordQi } from './elementalVfxArt.js';
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n);};
export function grandVfxPlan(fx){
 const form=fx.form,r=Math.max(1,Number(fx.radius)||110),rank=fx.legend||0;
 const shape=form==='line'?'line':form==='fan'?'fan':form==='chain'?'chain':form==='proj'?'projectile':form==='heal'?'heal':'circle';
 const centered=['line','fan','chain','heal'].includes(shape);
 return {shape,radius:r,width:Math.max(1,fx.width||42),cx:centered?fx.sourceX:fx.x,cy:centered?fx.sourceY:fx.y,angle:fx.angle||0,school:fx.weapon,rank,
 count:fx.grandReduced?4:rank===4?20:rank?16:fx.slot>=5?12:7,
 pulses:fx.phaseTimes|| (rank===4?[0,.85,1.55]:rank===2?[0,.70]:[0])};
}
function poly(g,p,color){g.fillStyle=color;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
function line(g,p,color,w=2){g.strokeStyle=color;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
function circle(g,x,y,r,color,w=1){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.arc(x,y,Math.max(.1,r),0,TAU);g.stroke();}
function contour(g,p,k=1){
 const r=p.radius*k;
 g.beginPath();
 if(p.shape==='line'){g.rect(-12,-p.width*k,r+12,p.width*k*2);}
 else if(p.shape==='fan'){g.moveTo(0,0);g.arc(0,0,r,-Math.acos(.42),Math.acos(.42));g.closePath();}
 else g.arc(0,0,r,0,TAU);
}
function mark(g,school,s){
 const c=s.color,e=s.edge,d=s.deep;
 switch(school){
 case 'sword':
  poly(g,[[-24,-4],[15,-5],[28,0],[15,5],[-24,4]],c);poly(g,[[-20,-1],[17,-2],[26,0],[9,2]],e);line(g,[[-15,-9],[-15,9]],d,4);break;
 case 'blade':
  poly(g,[[-11,14],[-17,0],[-7,-15],[-4,-3],[4,-27],[15,-9],[17,6],[7,20]],d);poly(g,[[-8,12],[-10,1],[3,-16],[2,1],[9,-7],[12,7],[5,15]],c);poly(g,[[-3,11],[0,-2],[5,8],[2,13]],e);break;
 case 'staff':
  poly(g,[[-11,11],[-9,-4],[2,-27],[15,-8],[12,13],[0,18]],c);poly(g,[[2,-27],[5,1],[12,13],[15,-8]],e);poly(g,[[-11,11],[5,1],[2,-27],[-9,-4]],d);break;
 case 'bow':
  line(g,[[-30,0],[21,0]],c,3);poly(g,[[12,-6],[29,0],[12,6]],e);line(g,[[-25,-5],[-17,0],[-25,5]],e);break;
 case 'spear':
  poly(g,[[-27,-2],[9,-2],[15,-10],[30,0],[15,10],[9,2],[-27,2]],c);line(g,[[-24,0],[25,0]],e);line(g,[[5,-8],[9,-3],[4,3],[8,11]],d,3);break;
 case 'umbrella':
  poly(g,[[0,-15],[14,-9],[10,5],[0,13],[-10,5],[-14,-9]],c);line(g,[[0,-15],[0,13]],e);line(g,[[-14,-9],[0,0],[14,-9]],d);break;
 case 'brush':
  poly(g,[[-10,-16],[10,-16],[10,15],[-10,15]],d);line(g,[[-8,-13],[8,-13],[8,12],[-8,12],[-8,-13]],e);line(g,[[-4,-7],[5,-7],[0,0],[5,7],[-5,7]],c,3);break;
 case 'scythe':
  poly(g,[[-20,-12],[-6,-18],[12,-15],[22,-5],[13,8],[-7,15],[-19,9],[-3,5],[9,-1],[-2,-6]],c);line(g,[[-20,-12],[-6,-18],[12,-15],[22,-5]],e,2);break;
 case 'fist':
  poly(g,[[-15,12],[-16,-5],[-7,-21],[8,-18],[17,-2],[10,13]],d);poly(g,[[-16,-5],[-7,-21],[8,-18],[3,-2]],e);poly(g,[[3,-2],[8,-18],[17,-2],[10,13]],c);break;
 case 'fan':
  poly(g,[[-19,5],[-7,-14],[19,-10],[8,8],[-6,15]],c);line(g,[[-18,6],[18,-10]],e,2);line(g,[[-8,1],[-7,-8]],d);break;
 case 'zither':
  for(let j=0;j<3;j++)line(g,[[-17+j*5,-10],[0+j*5,-13],[11+j*5,0],[0+j*5,13],[-17+j*5,10]],j===1?e:c,2);break;
 case 'banner':
  poly(g,[[-13,8],[-13,-5],[-7,-15],[7,-15],[13,-5],[12,9],[3,4],[-2,17],[-7,6]],c);poly(g,[[-7,-7],[-2,-7],[-2,-3],[-7,-3]],e);poly(g,[[3,-7],[8,-7],[8,-3],[3,-3]],e);break;
 case 'claw':
  for(let j=-1;j<=1;j++)poly(g,[[-20,j*7+7],[-8,j*7-3],[12,j*7-8],[25,j*7-9],[8,j*7-2],[-9,j*7+5]],j===0?e:c);break;
 }
}
export function drawGrandSkillVfx(g,fx,t,layer){
 const p=grandVfxPlan(fx),s=fx.style,age=t*fx.maxLife;
 const fade=clamp(t*13)*clamp((1-t)*5),r=p.radius,full=p.shape==='circle'||p.shape==='line'||p.shape==='fan';
 if(!fade||!full&&p.shape!=='chain')return;
 const charge=clamp(t/.18),after=clamp((t-.68)/.32);
 let pulse=0;for(const time of p.pulses){const dt=age-time;if(dt>=0&&dt<.44)pulse=Math.max(pulse,1-dt/.44);}
 g.save();g.translate(p.cx,p.cy);g.rotate(p.angle);g.globalCompositeOperation='source-over';
 if(layer==='ground'){
   // Thin accurate footprint, not a larger damage claim. Chains are reach only, not an AoE.
   g.globalAlpha=fade*(p.shape==='chain'?.12:.09+pulse*.05);contour(g,p);g.fillStyle=s.deep;if(full)g.fill();
   g.globalAlpha=fade*(p.rank?.46:.27);if(p.shape==='chain')g.setLineDash?.([5,9]);contour(g,p);g.strokeStyle=s.color;g.lineWidth=p.rank?2:1;g.stroke();g.setLineDash?.([]);
   if(full){
    const k=.18+.82*((age+(p.rank?.09:0))% .8)/.8;
    g.globalAlpha=fade*(.14+pulse*.22);contour(g,p,k);g.strokeStyle=s.edge;g.lineWidth=1.5;g.stroke();
   }
   g.restore();return;
 }
 if(p.shape==='chain'){
   // Render at selected targets only.
   g.restore();g.save();for(const pt of (fx.points||[]).slice(0,p.count)){g.globalAlpha=fade*.56;circle(g,pt.x,pt.y+10,14+10*charge,s.color,2);}g.restore();return;
 }
 for(let i=0;i<p.count;i++){
   const n=rand(fx.seed,i+1),m=rand(i+3,fx.seed),delay=.05+(i%5)*.045;
   const q=clamp((t-delay)/(.72-delay)),a=fade*clamp(q*8)*(1-after*.75);
   if(a<.025)continue;
   let x,y,heading;
   if(p.shape==='line'){x=r*(.14+.83*(i+.5)/p.count);y=(n-.5)*p.width*1.5;heading=0;}
   else {const theta=p.shape==='fan'?(n*2-1)*Math.acos(.42):i*TAU/p.count+(n-.5)*.28;
    const rr=r*(.30+.65*m)*(.70+.30*charge);
    x=Math.cos(theta)*rr;y=Math.sin(theta)*rr;heading=theta;}
   const size=(p.rank?1.14:0.84)*(0.76+n*.48)*Math.min(1.65,Math.max(.65,r/165));
   // Distinct motion for each school: converging blades, falling flames/crystals, rotating petals etc.
   const falling=['blade','staff','fist','brush','banner'].includes(p.school);
   const rotating=['fan','umbrella','scythe','zither','claw'].includes(p.school);
   const travel=(1-clamp(q*2.5))*(p.rank?55:28);
   const mx=x-(falling?0:Math.cos(heading)*travel),my=y-(falling?travel:Math.sin(heading)*travel);
   g.save();g.translate(mx,my);g.rotate(falling?0:heading+(rotating?q*1.65:0));g.scale(size,size);
   g.globalAlpha=a*.77;
   if(p.school==='blade')drawRealisticFlame(g,0,0,18,age+i*.17,a*.88);
   else if(p.school==='staff')drawRealisticIceCrystal(g,0,0,19,age+i*.12,a*.85);
   else if(p.school==='scythe')drawRealisticBloodSlash(g,0,0,0,24,age+i*.12,a*.75);
   else {mark(g,p.school,s);if(p.school==='sword'&&i%4===0)drawRealisticSwordQi(g,0,0,0,23,age+i*.12,a*.4);}
   g.globalAlpha=a*.28;line(g,[[-35,-1],[-17,-1]],s.color,2);
   g.restore();
   if(i%2===0){g.globalAlpha=a*.8;g.fillStyle=s.edge;g.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,2,2);}
   if(pulse>.1&&i%3===0){g.globalAlpha=pulse*fade*.34;circle(g,x,y,7+15*(1-pulse),s.color,2);}
 }
 g.restore();
}
