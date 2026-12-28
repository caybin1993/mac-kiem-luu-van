// Original wide-area spell choreography. Pure Canvas rendering; no simulation or damage changes.
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n);};
// Each school has a distinct motion grammar; these are original, cosmetic trajectories.
export const SCHOOL_MOTION=Object.freeze({sword:'converge',blade:'flare',staff:'crystal',bow:'volley',spear:'lance',umbrella:'bloom',brush:'seal',scythe:'reap',fist:'fracture',fan:'gust',zither:'echo',banner:'wisp',claw:'rake'});
export function grandVfxPlan(fx){
 const form=fx.form,r=Math.max(1,Number(fx.radius)||110),rank=fx.legend||0;
 const shape=form==='line'?'line':form==='fan'?'fan':form==='chain'?'chain':form==='proj'?'projectile':form==='heal'?'heal':'circle';
 const centered=['line','fan','chain','heal'].includes(shape);
 return {shape,radius:r,width:Math.max(1,fx.width||42),cx:centered?fx.sourceX:fx.x,cy:centered?fx.sourceY:fx.y,angle:fx.angle||0,school:fx.weapon,rank,
 motion:SCHOOL_MOTION[fx.weapon]||'converge',count:fx.grandReduced?4:rank===4?18:rank?14:fx.slot>=5?10:fx.slot>=3?8:5,
 pulses:fx.phaseTimes|| (rank===4?[0,.85,1.55]:rank===2?[0,.70]:[0])};
}
// Sampling stays in cast-local coordinates; the footprint itself is unchanged.
export function grandMotionSample(p,i,seed,q){
 q=clamp(q);const n=rand(seed,i+1),m=rand(i+3,seed),r=p.radius;
 const fan=p.shape==='fan',linear=p.shape==='line';
 const a=fan?(n*2-1)*Math.acos(.42)*.88:i*TAU/p.count+(n-.5)*.28;
 const distance=r*(.28+.60*m),x0=linear?r*(.12+.77*(i+.5)/p.count):Math.cos(a)*distance,y0=linear?(n-.5)*p.width*1.45:Math.sin(a)*distance;
 const h=linear?0:a,travel=Math.min(64,r*.33),e=1-Math.pow(1-q,3);
 let x=x0,y=y0,heading=h,lift=0;
 switch(p.motion){
 case 'converge': x*=1.09-.09*e;y*=1.09-.09*e;heading=h+Math.PI;lift=(1-e)*travel*.75;break;
 case 'flare': x*=.48+.52*e;y*=.48+.52*e;lift=Math.sin(q*Math.PI)*travel;heading=-Math.PI/2;break;
 case 'crystal': lift=(1-e)*travel*1.4;heading=0;break;
 case 'volley': x-=Math.cos(h)*travel*(1-e);y-=Math.sin(h)*travel*(1-e);heading=h;lift=(1-e)*travel*.7;break;
 case 'lance': x*=.22+.78*e;y*=.8+.2*e;heading=h;break;
 case 'bloom': x*=.24+.76*e;y*=.24+.76*e;heading=h+q*1.6;lift=Math.sin(q*Math.PI)*travel*.45;break;
 case 'seal': lift=(1-e)*travel*.7;heading=0;break;
 case 'reap': heading=h+Math.PI*.5+q*.55;lift=travel*.12;break;
 case 'fracture': x*=.35+.65*e;y*=.35+.65*e;lift=Math.sin(q*Math.PI)*travel*.4;heading=0;break;
 case 'gust': heading=h+Math.PI*.5;lift=Math.sin(q*Math.PI)*travel*.6;break;
 case 'echo': x*=.16+.84*e;y*=.16+.84*e;heading=h;break;
 case 'wisp': lift=(1-e)*travel+Math.sin(q*Math.PI)*travel*.35;heading=0;break;
 case 'rake': heading=h+(i%3-1)*.14;lift=(1-e)*travel*.35;break;
 }
 // Clamp the ground anchor even on narrow channels; lift is purely visual.
 if(linear){x=clamp(x,0,r);y=clamp(y,-p.width*.85,p.width*.85);}else{
 const len=Math.hypot(x,y),factor=Math.min(1,r*.92/Math.max(1,len));x*=factor;y*=factor;
 if(fan){const angle=clamp(Math.atan2(y,x),-Math.acos(.42),Math.acos(.42)),d=Math.hypot(x,y);x=Math.cos(angle)*d;y=Math.sin(angle)*d;}
 }
 return {x,y,heading,lift,size:Math.min(1.35,Math.max(.43,r/165))*(.78+n*.3)*(p.rank?1.1:.83)};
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
 let since=age;for(const at of p.pulses)if(at<=age)since=age-at;
 let pulse=0;for(const time of p.pulses){const dt=age-time;if(dt>=0&&dt<.44)pulse=Math.max(pulse,1-dt/.44);}
 g.save();g.translate(p.cx,p.cy);g.rotate(p.angle);g.globalCompositeOperation='source-over';
 if(layer==='ground'){
   // Thin accurate footprint, not a larger damage claim. Chains are reach only, not an AoE.
   g.globalAlpha=fade*(p.shape==='chain'?.12:.09+pulse*.05);contour(g,p);g.fillStyle=s.deep;if(full)g.fill();
   g.globalAlpha=fade*(p.rank?.46:.27);if(p.shape==='chain')g.setLineDash?.([5,9]);contour(g,p);g.strokeStyle=s.color;g.lineWidth=p.rank?2:1;g.stroke();g.setLineDash?.([]);
   if(full){
    const k=.18+.82*(1-Math.pow(1-clamp(since/.42),2));
    g.globalAlpha=fade*(.14+pulse*.22);contour(g,p,k);g.strokeStyle=s.edge;g.lineWidth=1.5;g.stroke();
    if(pulse>.05){g.globalAlpha=fade*pulse*.48;contour(g,p,Math.min(1,k+.08));g.strokeStyle=s.color;g.lineWidth=p.rank?3:2;g.stroke();}
   }
   g.restore();return;
 }
 if(p.shape==='chain'){
   // Render at selected targets only.
   g.restore();g.save();for(const pt of (fx.points||[]).slice(0,p.count)){g.globalAlpha=fade*.56;circle(g,pt.x,pt.y+10,14+10*charge,s.color,2);}g.restore();return;
 }
 // Re-trigger the burst on actual hit timings, not invented damage ticks. No frame RNG.
 const span=p.rank?.65:.48;
 for(let i=0;i<p.count;i++){
   const delay=(i%4)*.026,q=clamp((since-delay)/span);
   if(since<delay||q>=1)continue;
   const a=fade*clamp(q*12)*(1-q)*(.92-after*.15);
   if(a<.025)continue;
   const point=grandMotionSample(p,i,fx.seed||1,q),prev=grandMotionSample(p,i,fx.seed||1,Math.max(0,q-.19));
   const {x,y,heading,lift,size}=point;
   const lx=Math.sin(p.angle),ly=Math.cos(p.angle);
   const mx=Math.round((x-lx*lift)/2)*2,my=Math.round((y-ly*lift)/2)*2;
   const trail=[[prev.x-lx*prev.lift,prev.y-ly*prev.lift],[mx,my]];
   g.globalAlpha=a*.45;line(g,trail,s.deep,Math.max(2,8*size));
   g.globalAlpha=a*.86;line(g,trail,s.edge,Math.max(1,2*size));
   g.save();g.translate(mx,my);g.rotate(heading);g.scale(size,size);g.globalAlpha=a;mark(g,p.school,s);g.restore();
   // Small angular contact accent below the airborne art.
   if(q>.32&&i%2===0){const k=4+q*12;g.globalAlpha=a*.85;line(g,[[x-k,y],[x-2,y-2],[x,y-k],[x+2,y+2],[x+k,y]],s.edge,2);}
 }
 g.restore();
}
