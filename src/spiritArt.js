import { SPIRIT_ART } from './spiritRealm.js';
import { EXPANSION_ART } from './worldCatalog.js';

const TAU=Math.PI*2;
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const seedOf=s=>[...s].reduce((n,c)=>(n*37+c.charCodeAt(0))>>>0,31);
const blend=(a,b,t)=>'#'+[16,8,0].map(k=>Math.round(((parseInt(a.slice(1),16)>>k)&255)*(1-t)+((parseInt(b.slice(1),16)>>k)&255)*t).toString(16).padStart(2,'0')).join('');
function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function poly(g,p,c){g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill();}
function ellipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fill();}
function stroke(g,p,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
function ring(g,x,y,rx,ry,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.stroke();}
function light(g,x,y,r,c,a=.22){const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,c+'00');g.save();g.globalAlpha=a;g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);g.restore();}
function diamond(g,x,y,r,c){poly(g,[[x,y-r],[x+r*.67,y],[x,y+r],[x-r*.67,y]],c);}
const PALETTES={
 heaven:{void:'#5c899f',base:'#9cb9ab',shade:'#557e83',path:'#d9e2d0',rock:'#90a6a2',gold:'#dabe82',hi:'#eff7dc',accent:'#b7ffe8'},
 sea:{void:'#174d6b',base:'#5e9993',shade:'#225d70',path:'#9cc3af',rock:'#5ea3a1',gold:'#f5bca3',hi:'#e0f6d1',accent:'#97fff2'},
 swords:{void:'#282939',base:'#626171',shade:'#363546',path:'#8e899b',rock:'#78768a',gold:'#c6b1b0',hi:'#d9d9e7',accent:'#e1c7ff'},
 astral:{void:'#0c172e',base:'#354564',shade:'#18273e',path:'#626f93',rock:'#515f80',gold:'#e9c97d',hi:'#c1d6ed',accent:'#eadb9c'},
 thunder:{void:'#182a46',base:'#506580',shade:'#2d405e',path:'#9cacc3',rock:'#647b9e',gold:'#e3bd78',hi:'#e7e7fc',accent:'#ffe3b0'}
};
const outlines={
 heaven:[[88,70],[238,43],[335,60],[470,43],[613,82],[618,353],[700,362],[700,438],[617,453],[608,724],[446,751],[349,739],[242,750],[88,722],[82,451],[0,438],[0,362],[82,351]],
 sea:[[99,86],[216,63],[345,50],[493,64],[599,94],[602,351],[700,366],[700,434],[599,449],[598,706],[455,747],[350,731],[226,746],[103,717],[96,449],[0,432],[0,368],[98,350]],
 swords:[[75,80],[244,63],[350,74],[455,55],[625,83],[625,350],[700,360],[700,441],[625,451],[623,721],[445,741],[350,727],[246,741],[76,725],[76,448],[0,441],[0,360],[75,350]],
 astral:[[90,87],[255,73],[350,70],[440,72],[610,87],[610,350],[700,361],[700,438],[610,450],[609,712],[441,730],[350,724],[258,730],[91,714],[91,450],[0,438],[0,362],[90,350]],
 thunder:[[100,85],[255,69],[350,67],[443,70],[601,88],[603,350],[700,363],[700,437],[601,449],[603,713],[441,731],[350,725],[259,732],[100,715],[100,450],[0,436],[0,364],[100,351]]
};

function atmosphere(g,p,b,r){
 const grad=g.createLinearGradient(0,0,0,800);grad.addColorStop(0,blend(p.void,p.hi,b==='heaven'?.30:.08));grad.addColorStop(.55,p.void);grad.addColorStop(1,blend(p.void,'#11182d',.46));g.fillStyle=grad;g.fillRect(0,0,700,800);
 for(let i=0;i<250;i++){let x=r()*700,y=r()*800;if(b==='heaven'||b==='thunder'){
  g.globalAlpha=.04+r()*.16;ellipse(g,x,y,20+r()*65,7+r()*17,i%3?p.hi:p.shade);
 }else if(b==='sea'){
  g.globalAlpha=.12+r()*.24;box(g,x,y,3+r()*17,1,i%3?p.hi:p.rock);
 }else{g.globalAlpha=.16+r()*.48;box(g,x,y,i%6===0?2:1,1,p.hi);if(i%20===0)diamond(g,x,y,3,p.accent);}}
 g.globalAlpha=1;
 if(b==='astral'){for(const [x,y,sz] of [[41,164,24],[651,580,34],[61,663,16]]){light(g,x,y,sz*2,p.gold,.19);ellipse(g,x,y,sz,sz,p.rock);ellipse(g,x-5,y-5,sz*.75,sz*.76,blend(p.rock,p.hi,.27));ring(g,x,y,sz*1.4,sz*.34,p.gold,1.5);}}
}
function floorTexture(g,p,b,r){
 box(g,0,0,700,800,p.base);
 for(let i=0;i<1100;i++){g.globalAlpha=.04+r()*.11;ellipse(g,r()*700,r()*800,7+r()*45,3+r()*21,i%4===0?p.hi:p.shade);}g.globalAlpha=1;
 for(let i=0;i<21000;i++){g.globalAlpha=.07+r()*.18;box(g,r()*700,r()*800,1+r()*3,1+r()*2,i%3?p.hi:p.shade);}g.globalAlpha=1;
 if(b==='astral'||b==='heaven'){
  g.globalAlpha=.24;for(let y=62;y<750;y+=22)for(let x=88;x<625;x+=26){const xx=x+(Math.floor(y/22)%2)*13;stroke(g,[[xx,y],[xx+25,y],[xx+25,y+21]],p.shade,.8);box(g,xx+1,y+1,23,1,p.hi);}g.globalAlpha=1;
 }
 if(b==='sea'){for(let i=0;i<340;i++){const x=r()*700,y=r()*800;stroke(g,[[x-12,y],[x-3,y-2],[x+6,y+1],[x+13,y-1]],blend(p.base,p.hi,.28),.8);}}
 if(b==='swords'||b==='thunder')for(let i=0;i<110;i++){const x=r()*700,y=r()*800;stroke(g,[[x,y],[x+7,y-5],[x+12,y+6],[x+24,y+4]],blend(p.shade,p.base,.34),1);}
}
function causeway(g,p,points,width=82,style='tiles',r){
 stroke(g,points,p.shade,width+12);stroke(g,points,p.gold,width+5);stroke(g,points,p.path,width);stroke(g,points,blend(p.path,p.hi,.12),width-10);
 for(let j=1;j<points.length;j++){const [x0,y0]=points[j-1],[x1,y1]=points[j],dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),nx=-dy/d,ny=dx/d;
  for(let k=9;k<d-3;k+=style==='plank'?10:16){const x=x0+dx*k/d,y=y0+dy*k/d;stroke(g,[[x+nx*(width*.44),y+ny*(width*.44)],[x-nx*(width*.44),y-ny*(width*.44)]],blend(p.path,p.shade,.25),1);stroke(g,[[x+nx*(width*.43)+dx/d,y+ny*(width*.43)+dy/d],[x-nx*(width*.43)+dx/d,y-ny*(width*.43)+dy/d]],blend(p.path,p.hi,.4),.6);if(style==='tiles'){for(const off of [-.22,.04,.28].map(v=>v+(Math.floor(k/16)%2?.06:-.04))){stroke(g,[[x+nx*off*width,y+ny*off*width],[x+dx/d*14+nx*off*width,y+dy/d*14+ny*off*width]],blend(p.path,p.shade,.2),.8);}}}
  // Offset stone specks, weathered grooves and glints keep the traveled surface tactile.
  for(let j=0;j<d*2;j++){const k=r()*d,off=(r()-.5)*(width-14),x=x0+dx*k/d+nx*off,y=y0+dy*k/d+ny*off;box(g,x,y,1+r()*3,1,blend(p.path,j%3?p.hi:p.shade,.12+r()*.16));}
  for(let k=14;k<d-12;k+=27){const x=x0+dx*k/d,y=y0+dy*k/d;for(const side of [-1,1]){const xx=x+nx*side*(width*.42),yy=y+ny*side*(width*.42);diamond(g,xx,yy,2.3,p.gold);}}
 }
}
function disc(g,p,x,y,rx,ry,style='sun'){
 const plinth=(scale,col,dy=0)=>{
  if(p===PALETTES.heaven||p===PALETTES.astral){ellipse(g,x,y+dy,rx*scale,ry*scale,col);return;}
  const n=p===PALETTES.sea?40:p===PALETTES.swords?8:16,points=[];
  for(let i=0;i<n;i++){const a=i*TAU/n+(p===PALETTES.swords?Math.PI/8:0),wav=p===PALETTES.sea?(i%4===0?1.025:.98):p===PALETTES.thunder?(i%2? .94:1):1;points.push([x+Math.cos(a)*rx*scale*wav,y+dy+Math.sin(a)*ry*scale*wav]);}poly(g,points,col);
 };
 plinth(1.055,p.shade,7);plinth(1,p.gold);plinth(.956,p.path);plinth(.875,blend(p.path,p.shade,.14));
 ring(g,x,y,rx*.78,ry*.78,p.gold,1.7);ring(g,x,y,rx*.54,ry*.54,p.hi,1.2);
 const pt=(a,k)=>[x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k];
 // Three bands of inlaid cut-stone tiles, with beveled edges and periodic jewel studs.
 for(let j=0;j<3;j++)for(let i=0;i<36;i++){const a=i*TAU/36+j*.025,b=(i+1)*TAU/36+j*.025,lo=.49+j*.133,hi=lo+.111;const color=blend(p.path,i%3===0?p.hi:p.shade,i%3===0?.22:.12+(i%2)*.1);poly(g,[pt(a,lo),pt(a,hi),pt(b,hi),pt(b,lo)],color);stroke(g,[pt(a,lo),pt(a,hi),pt(b,hi)],blend(p.path,p.hi,.33),.55);stroke(g,[pt(b,hi),pt(b,lo)],blend(p.path,p.shade,.3),.6);}
 ring(g,x,y,rx*.89,ry*.89,p.gold,1.3);ring(g,x,y,rx*.64,ry*.64,p.gold,1.1);ring(g,x,y,rx*.48,ry*.48,p.hi,.8);
 for(let i=0;i<24;i++){const a=i*TAU/24,xx=x+Math.cos(a)*(rx-8),yy=y+Math.sin(a)*(ry-8);stroke(g,[[xx,yy],pt(a,.83)],p.shade,1);if(i%3===0){const [gx,gy]=pt(a,.72);diamond(g,gx,gy,4,p.gold);diamond(g,gx,gy,2,p.hi);}}
 if(p===PALETTES.heaven){
  // Eight inlaid jade petals.
  for(let i=0;i<8;i++){const a=i*TAU/8;poly(g,[pt(a,.07),pt(a-.14,.26),pt(a,.43),pt(a+.14,.26)],blend(p.path,p.rock,.35));stroke(g,[pt(a,.07),pt(a-.14,.26),pt(a,.43),pt(a+.14,.26),pt(a,.07)],p.gold,1.2);}
  ring(g,x,y,rx*.2,ry*.2,p.hi,1.1);diamond(g,x,y,9,p.gold);
 }else if(p===PALETTES.sea){
  // Spiral of the tidal pearl and scalloped coral crown.
  let points=[];for(let i=0;i<=65;i++){const t=i/65,a=t*TAU*2.1,k=.035+t*.42;points.push(pt(a,k));}stroke(g,points,p.hi,2.1);
  for(let i=0;i<12;i++){const a=i*TAU/12;poly(g,[pt(a-.1,.36),pt(a,.46),pt(a+.1,.36),pt(a,.27)],p.gold);const [gx,gy]=pt(a,.35);ellipse(g,gx,gy,2.1,2.1,p.hi);}ellipse(g,x,y,7,5,p.hi);
 }else if(p===PALETTES.swords){
  for(let i=0;i<8;i++){const a=i*TAU/8;poly(g,[pt(a-.055,.12),pt(a-.07,.32),pt(a,.45),pt(a+.07,.32),pt(a+.055,.12)],p.hi);stroke(g,[pt(a-.15,.17),pt(a+.15,.17)],p.gold,2);stroke(g,[pt(a,.15),pt(a,.42)],p.shade,.8);}
  diamond(g,x,y,8,p.gold);
 }else if(p===PALETTES.astral){
  for(let i=1;i<=3;i++)ring(g,x,y,rx*.134*i,ry*.134*i,p.gold,1.15);
  const a=[.1,1.8,3.6,5.3,6.1,2.7],k=[.22,.37,.31,.41,.16,.25],pts=a.map((v,i)=>pt(v,k[i]));stroke(g,pts,p.hi,1.6);for(const [xx,yy] of pts)diamond(g,xx,yy,3.2,p.hi);ellipse(g,x,y,6,4,p.gold);
 }else{
  for(let i=0;i<6;i++){const a=i*TAU/6;poly(g,[pt(a-.07,.11),pt(a+.08,.25),pt(a-.065,.23),pt(a+.04,.44),pt(a-.14,.30),pt(a+.01,.30)],p.gold);}
  ring(g,x,y,rx*.17,ry*.17,p.accent,2);diamond(g,x,y,7,p.hi);
 }
 // Pixel grain is deterministic and confined to the disc, including small weathered cracks.
 const rr=rng(Math.round(x*83+y*29+rx*7));for(let i=0;i<Math.round(rx*ry*.12);i++){const a=rr()*TAU,k=Math.sqrt(rr())*.95;const [xx,yy]=pt(a,k);box(g,xx,yy,1+rr()*2,1,blend(p.path,i%3?p.hi:p.shade,.12+rr()*.12));}
}
function boulder(g,x,y,s,p,r){
 ellipse(g,x+3*s,y+3*s,25*s,8*s,p.shade+'a0');poly(g,[[x-23*s,y],[x-26*s,y-12*s],[x-11*s,y-31*s],[x+9*s,y-35*s],[x+23*s,y-20*s],[x+26*s,y-3*s],[x+7*s,y+3*s]],p.shade);
 poly(g,[[x-22*s,y-3*s],[x-22*s,y-13*s],[x-10*s,y-30*s],[x+9*s,y-34*s],[x+4*s,y-13*s]],p.rock);poly(g,[[x-10*s,y-30*s],[x+9*s,y-34*s],[x+23*s,y-20*s],[x+4*s,y-13*s]],blend(p.rock,p.hi,.5));poly(g,[[x+4*s,y-13*s],[x+23*s,y-20*s],[x+25*s,y-4*s],[x+5*s,y]],blend(p.rock,p.shade,.36));
 for(let i=0;i<12;i++)box(g,x+(r()-.5)*32*s,y-(4+r()*19)*s,1+r()*4,1,p.shade+'80');
}
function roof(g,x,y,s,p,kind='jade'){
 ellipse(g,x+2*s,y+2*s,32*s,9*s,p.shade+'b0');box(g,x-24*s,y-6*s,48*s,9*s,p.shade);box(g,x-22*s,y-11*s,44*s,6*s,p.rock);
 for(const dx of [-17,17]){box(g,x+(dx-3)*s,y-41*s,7*s,32*s,p.shade);box(g,x+(dx-2)*s,y-40*s,2*s,31*s,p.gold);}
 box(g,x-16*s,y-34*s,32*s,9*s,p.rock);
 for(let tier=0;tier<2;tier++){
  const yy=y-(35+tier*22)*s,hw=(32-tier*8)*s;
  poly(g,[[x-hw-7*s,yy],[x-hw+2*s,yy-9*s],[x-hw*.52,yy-22*s],[x+hw*.52,yy-22*s],[x+hw-2*s,yy-9*s],[x+hw+7*s,yy]],p.shade);
  poly(g,[[x-hw,yy-3*s],[x-hw*.55,yy-20*s],[x+hw*.55,yy-20*s],[x+hw,yy-3*s]],kind==='dark'?blend(p.rock,p.shade,.5):blend(p.rock,p.hi,.16));
  for(let k=0;k<6;k++){const xx=x-hw+k*hw/3;stroke(g,[[xx,yy-2*s],[x+(xx-x)*.54,yy-20*s]],p.shade,.8*s);}
  stroke(g,[[x-hw-5*s,yy-1*s],[x+hw+5*s,yy-1*s]],p.gold,2*s);stroke(g,[[x-hw*.55,yy-21*s],[x+hw*.55,yy-21*s]],p.hi,1.5*s);
 }
 diamond(g,x,y-83*s,4*s,p.gold);light(g,x,y-18*s,13*s,p.accent,.15);
}
function column(g,x,y,s,p,star=false){
 ellipse(g,x+3*s,y+2*s,13*s,5*s,p.shade+'aa');box(g,x-13*s,y-6*s,26*s,9*s,p.shade);box(g,x-11*s,y-11*s,22*s,6*s,p.rock);box(g,x-8*s,y-57*s,16*s,48*s,p.shade);box(g,x-6*s,y-55*s,12*s,46*s,p.rock);box(g,x-4*s,y-53*s,3*s,43*s,p.hi);
 for(let i=0;i<7;i++)box(g,x-3*s,y-(15+i*5)*s,8*s,1,p.shade);
 box(g,x-12*s,y-61*s,24*s,6*s,p.gold);box(g,x-9*s,y-66*s,18*s,5*s,p.rock);
 if(star){diamond(g,x,y-78*s,9*s,p.accent);light(g,x,y-75*s,20*s,p.accent,.32);}else box(g,x-4*s,y-70*s,8*s,4*s,p.hi);
}
function coral(g,x,y,s,p,r){
 ellipse(g,x,y+3*s,20*s,6*s,p.shade+'99');const c=['#e39b9e','#8ed0c9','#ac8ab9','#efcf9f'][Math.floor(r()*4)];
 for(let k=0;k<7;k++){let a=-Math.PI*.8+k*Math.PI*.6/6,len=(15+r()*24)*s;const ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len;stroke(g,[[x,y],[x+(ex-x)*.48,y+(ey-y)*.52],[ex,ey]],p.shade,6*s);stroke(g,[[x,y],[x+(ex-x)*.48,y+(ey-y)*.52],[ex,ey]],c,4*s);for(let j=0;j<3;j++){let xx=x+(ex-x)*(.45+j*.17),yy=y+(ey-y)*(.45+j*.17);stroke(g,[[xx,yy],[xx+(j%2?1:-1)*5*s,yy-5*s]],blend(c,p.hi,.46),2*s);}ellipse(g,ex,ey,2.9*s,2.9*s,p.hi);}
}
function swordMonument(g,x,y,s,p,r){
 const tilt=(r()-.5)*.38;g.save();g.translate(x,y);g.rotate(tilt);ellipse(g,0,0,20*s,6*s,p.shade+'aa');poly(g,[[-8*s,2*s],[-10*s,-53*s],[0,-82*s],[10*s,-53*s],[8*s,2*s]],p.shade);poly(g,[[-6*s,-1*s],[-7*s,-54*s],[0,-77*s],[0,-1*s]],p.hi);poly(g,[[0,-77*s],[7*s,-54*s],[6*s,-1*s],[0,-1*s]],p.rock);box(g,-12*s,-54*s,24*s,4*s,p.gold);box(g,-3*s,-76*s,6*s,15*s,p.shade);diamond(g,0,-83*s,4*s,p.accent);g.restore();
}
function jadeTree(g,x,y,s,p,r){
 ellipse(g,x,y+2*s,20*s,6*s,p.shade+'bb');stroke(g,[[x,y],[x-1*s,y-22*s],[x+9*s,y-39*s]],'#796e58',5*s);stroke(g,[[x,y-15*s],[x-13*s,y-31*s]],'#9f8c6b',3*s);
 for(let i=0;i<67;i++){const a=r()*TAU,d=Math.sqrt(r())*25*s,xx=x+Math.cos(a)*d,yy=y-36*s+Math.sin(a)*d*.67,c=blend('#4e927e','#d3e5b9',r()*.85);ellipse(g,xx,yy,(3+r()*5)*s,(2+r()*3)*s,c);if(i%5===0)box(g,xx,yy-1,2,1,'#f8ebbb');}
}
function runicCrack(g,x,y,s,p,r){let pts=[[x-26*s,y],[x-10*s,y-8*s],[x,y+1*s],[x+13*s,y-13*s],[x+25*s,y-5*s]];stroke(g,pts,p.shade,4*s);stroke(g,pts,p.accent,1.2*s);light(g,x,y,19*s,p.accent,.14);}

const mapCache=new Map();
export function drawSpiritMap(z,preview=false){
 if(!mapCache.has(z.id)){
  const b=z.biome,p=z.artPalette||PALETTES[b],r=rng(seedOf(z.id)),c=document.createElement('canvas');c.width=700;c.height=800;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  atmosphere(g,p,b,r);const outline=outlines[b];poly(g,outline.map(([x,y])=>[x,y+13]),p.shade);g.save();g.beginPath();outline.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();floorTexture(g,p,b,r);
  if(b==='heaven'){
   causeway(g,p,[[0,400],[150,400],[259,330],[350,400],[441,330],[550,400],[700,400]],72,'tiles',r);causeway(g,p,[[350,78],[350,200],[350,400],[350,585],[350,735]],72,'tiles',r);disc(g,p,350,400,112,76);disc(g,p,350,200,112,70);disc(g,p,350,615,84,47);
  }else if(b==='sea'){
   causeway(g,p,[[0,400],[145,400],[230,454],[350,411],[486,454],[555,400],[700,400]],63,'plank',r);causeway(g,p,[[350,78],[350,200],[280,312],[350,411],[421,536],[350,725]],68,'plank',r);disc(g,p,350,200,104,75);disc(g,p,350,412,81,54);disc(g,p,350,620,112,60);
  }else if(b==='swords'){
   causeway(g,p,[[0,400],[144,400],[256,460],[350,400],[478,345],[558,400],[700,400]],77,'tiles',r);causeway(g,p,[[350,75],[350,200],[245,325],[350,400],[452,530],[350,732]],58,'tiles',r);disc(g,p,350,200,110,68,'star');disc(g,p,350,400,74,55,'star');disc(g,p,350,625,89,57,'star');
  }else if(b==='astral'){
   causeway(g,p,[[0,400],[350,400],[700,400]],65,'tiles',r);causeway(g,p,[[350,78],[350,735]],60,'tiles',r);disc(g,p,350,400,185,125,'star');disc(g,p,350,200,102,61,'star');disc(g,p,350,630,86,43,'star');
   for(let i=0;i<4;i++){const a=i*TAU/4+Math.PI/4,xx=350+Math.cos(a)*159,yy=400+Math.sin(a)*110;ring(g,xx,yy,21,15,p.gold,1.3);diamond(g,xx,yy,7,p.accent);}
  }else{
   causeway(g,p,[[0,400],[180,400],[245,330],[350,400],[455,470],[520,400],[700,400]],70,'tiles',r);causeway(g,p,[[350,75],[350,200],[408,300],[350,400],[300,528],[350,735]],75,'tiles',r);disc(g,p,350,200,128,79,'star');disc(g,p,350,400,103,68,'star');disc(g,p,350,630,119,65,'star');
  }
  // Floor gardens and engravings inside walkways: decorative and intentionally non-blocking.
  for(let i=0;i<200;i++){const x=130+r()*440,y=100+r()*600;if(Math.abs(y-400)<60||Math.abs(x-350)<115||Math.hypot(x-350,(y-200)*1.4)<125)continue;
   if(b==='heaven'){box(g,x,y,1,3,p.shade);box(g,x-2,y-3,2,2,'#ffdfb1');box(g,x+1,y-3,2,2,'#e0f7d2');}
   else if(b==='sea'){ellipse(g,x,y,4,2,p.shade+'80');ellipse(g,x,y-1,3,1.5,p.hi);}
   else if(b==='swords'){box(g,x,y,3+r()*5,1,p.shade);if(i%7===0)stroke(g,[[x-5,y-3],[x,y],[x+6,y-4]],p.hi,.8);}
   else{diamond(g,x,y,i%5===0?3:1.4,p.accent);if(i%7===0)light(g,x,y,9,p.accent,.11);}
  }
  g.restore();stroke(g,[...outline,outline[0]],p.shade,2);
  // Render local landmarks in blocking perimeter bands, not in the broad combat arena.
  const decor=[];for(let i=0;i<78;i++){let x,y;if(i<56){x=i%2?39+r()*42:614+r()*42;y=65+r()*682;if(y>335&&y<460)continue;}else{x=105+r()*490;y=i%2?38+r()*30:742+r()*30;if(Math.abs(x-350)<95)continue;}decor.push([x,y,.65+r()*.65]);}decor.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,s] of decor){if(b==='heaven'){if(r()<.19)roof(g,x,y,s*.7,p);else if(r()<.62)jadeTree(g,x,y,s,p,r);else boulder(g,x,y,s,p,r);}
   else if(b==='sea'){if(r()<.8)coral(g,x,y,s,p,r);else boulder(g,x,y,s,p,r);}
   else if(b==='swords'){if(r()<.65)swordMonument(g,x,y,s,p,r);else boulder(g,x,y,s,p,r);}
   else if(b==='astral'){if(r()<.66)column(g,x,y,s,p,true);else boulder(g,x,y,s,p,r);}
   else{if(r()<.42)column(g,x,y,s,p,true);else if(r()<.39)roof(g,x,y,s*.7,p,'dark');else boulder(g,x,y,s,p,r);}}
  for(const x of [205,495]){if(b==='heaven')roof(g,x,79,1.05,p);else if(b==='sea'){coral(g,x,90,1.55,p,r);coral(g,x+24,725,1.4,p,r);}else if(b==='swords')swordMonument(g,x,85,1.25,p,r);else column(g,x,80,1.18,p,true);}
  // Two tiny entry lanterns and a colored gate sigil; all portal pads stay unobstructed.
  for(const x of [33,667]){ring(g,x,400,20,12,p.gold,1.5);ring(g,x,400,13,8,p.accent,1);light(g,x,400,34,p.accent,.18);diamond(g,x,400,5,p.accent);}
  if(b==='thunder'||b==='astral')for(const [x,y] of [[170,265],[527,267],[170,575],[530,576]]){runicCrack(g,x,y,1.2,p,r);ring(g,x,y,24,14,p.gold,1.2);}
  mapCache.set(z.id,c);
 }
 const source=mapCache.get(z.id);if(preview)return source;
 const sc=Math.min(1,2048/Math.max(z.w,z.h));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(z.w*sc));c.height=Math.max(1,Math.round(z.h*sc));const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(source,0,0,c.width,c.height);return c;
}

const beastCache=new Map();
export function drawSpiritSprite(kind,frame=0){
 const a=SPIRIT_ART[kind]||EXPANSION_ART[kind];if(!a)return null;const key=kind+':'+(frame%3);if(beastCache.has(key))return beastCache.get(key);
 const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const m=a.main,h=a.light,d=blend(m,'#142239',.84),s=blend(m,d,.34),hi=blend(m,h,.58),r=rng(seedOf(kind)),step=[-3,0,3][frame%3],boss=a.role==='boss';
 // Polygonal dark outline plus layered highlights; no background so the sprites composite on maps.
 const Q=(p,col=m)=>{poly(g,p,d);const cx=p.reduce((n,q)=>n+q[0],0)/p.length,cy=p.reduce((n,q)=>n+q[1],0)/p.length;poly(g,p.map(([x,y])=>[cx+(x-cx)*.90,cy+(y-cy)*.9]),col);};
 const B=(x,y,rx,ry,col=m)=>{ellipse(g,x,y,rx+1.9,ry+1.9,d);ellipse(g,x,y,rx,ry,col);ellipse(g,x-rx*.16,y-ry*.27,rx*.68,ry*.54,blend(col,h,.30));};
 const L=(p,col=m,w=5)=>{stroke(g,p,d,w+3);stroke(g,p,col,w);};
 const gem=(x,y,size,col=h)=>{diamond(g,x,y,size+2,d);diamond(g,x,y,size,col);diamond(g,x-1,y-size*.18,size*.46,'#fffae6');};
 const eye=(x,y)=>{box(g,x-3,y-3,7,6,d);box(g,x-2,y-2,4,3,h);box(g,x-1,y-2,1,1,'#ffffff');};
 const blade=(x,y,len,ang=0)=>{g.save();g.translate(x,y);g.rotate(ang);Q([[-5,10],[-5,-len*.64],[0,-len],[5,-len*.64],[5,10]],hi);poly(g,[[0,-len],[0,7],[4,5],[4,-len*.64]],s);stroke(g,[[0,-len+3],[0,7]],h,1);box(g,-9,7,18,3,h);box(g,-2,11,4,10,d);gem(0,23,3);g.restore();};
 const paws=(x,y,sz=1)=>{B(x,y,7*sz,4*sz,s);box(g,x+3*sz,y-1,3*sz,2,h);};
 const tail=(points,col=m,w=10)=>{L(points,col,w);stroke(g,points.map(([x,y])=>[x,y-2]),hi,Math.max(2,w*.3));};
 const shape=a.shape;
 if(['fox','wolf','thunderFox','qilin','deer'].includes(shape)){
  const tall=shape==='deer'||shape==='qilin',fox=shape==='fox'||shape==='thunderFox';
  for(let i=0;i<(shape==='qilin'?3:shape==='thunderFox'?5:fox?2:1);i++){const yy=66-i*7;Q([[44,84],[20-i*2,yy+6],[6+i*4,yy-12-step],[19+i*6,yy-25-step],[31+i*2,yy-9],[48,69]],i%2?hi:m);stroke(g,[[12+i*4,yy-12-step],[26+i*4,yy-9],[43,76]],h,2);}
  B(58,75,27,17);B(77,60,16,17);B(89,47,15,13);Q([[86,38],[84,12],[97,32],[101,42]],m);Q([[98,43],[110,24],[110,49]],hi);B(102,52,12,7,hi);eye(96,45);box(g,112,48,4,3,d);
  for(let i=0;i<4;i++){const x=40+i*16,y=tall?111:103,bob=i%2?step:-step;L([[x,80],[x+(i%2?5:-2),93],[x+bob,y]],m,6);paws(x+bob,y,1);}
  for(let i=0;i<9;i++){const xx=36+i*6,yy=65+Math.sin(i)*5;Q([[xx,yy],[xx+5,yy-11],[xx+10,yy+3]],i%2?hi:s);}
  if(tall){for(const side of [-1,1]){const x=90+side*5;L([[x,32],[x+side*8,14],[x+side*5,3]],h,3);L([[x+side*8,17],[x+side*14,11],[x+side*17,15]],h,2);}gem(90,34,6);}
  if(shape==='thunderFox'){for(let i=0;i<4;i++)stroke(g,[[17+i*8,44-i*5],[24+i*8,39-i*5],[21+i*8,30-i*5],[30+i*8,22-i*5]],h,2);}
  if(shape==='qilin'){for(let i=0;i<7;i++){gem(37+i*8,68+Math.sin(i)*5,3);Q([[40+i*7,61],[45+i*7,48],[49+i*7,62]],h);}light(g,78,50,24,h,.19);}
 }else if(['crane','hawk','moth','phoenix','bladeSwarm'].includes(shape)){
  const phoenix=shape==='phoenix',moth=shape==='moth',crane=shape==='crane',swarm=shape==='bladeSwarm';
  for(const side of [-1,1]){const x=64+side*12;for(let i=0;i<7;i++){const xx=x+side*(13+i*5),yy=50+i*5-step;Q([[64+side*10,72],[xx,yy-23-i*2],[xx+side*9,yy-12],[xx+side*13,yy+8],[63+side*14,85]],i%2?hi:m);stroke(g,[[64+side*13,72],[xx+side*3,yy-8]],h,1);}
   if(moth){B(64+side*34,53-step,23,24,hi);B(64+side*35,82-step,20,17);gem(64+side*36,55-step,9);gem(64+side*35,82-step,5);}
  }
  if(swarm){for(let i=0;i<5;i++)blade(22+i*21,81+Math.abs(i-2)*5,34+10*(2-Math.abs(i-2)),(i-2)*.32);gem(64,62,13);}
  else {B(64,76,15,22);if(crane){L([[65,68],[68,49],[79,33],[88,30]],hi,10);B(88,29,9,9,hi);Q([[94,28],[117,32],[95,35]],h);eye(89,27);L([[57,94],[52,113+step]],h,2);L([[69,94],[74,113-step]],h,2);}else{B(64,44,15,14);Q([[76,40],[93,47],[77,52]],h);eye(70,41);Q([[57,35],[53,17],[70,29]],hi);}
   for(let i=0;i<(phoenix?7:3);i++){const dx=(i-(phoenix?3:1))*8;Q([[60+dx*.4,86],[63+dx,108+Math.abs(dx)*.38+step],[67+dx,125-Math.abs(dx)*.35],[72+dx*.3,92]],i%2?hi:m);stroke(g,[[64+dx*.4,91],[65+dx,114]],h,2);}
  }
  if(phoenix){light(g,64,49,42,h,.22);gem(65,37,7);for(let i=0;i<5;i++){const x=44+i*10;gem(x,20-Math.abs(i-2)*3,4);}}
 }else if(['guardian','knight','thunderGuard','swordLord','astralLord','obelisk'].includes(shape)){
  const king=shape==='swordLord'||shape==='astralLord',pillar=shape==='obelisk';
  if(pillar){Q([[29,101],[22,49],[42,19],[64,7],[85,19],[106,49],[99,101],[64,116]],m);Q([[39,94],[34,48],[64,18],[94,48],[89,94],[64,108]],s);gem(64,52,20);for(let i=0;i<5;i++)gem(64,76+i*6,3);for(const side of [-1,1]){Q([[64+side*29,61],[64+side*44,41],[64+side*52,66],[64+side*44,91]],hi);gem(64+side*43,67,5);}}
  else{
   if(king){Q([[44,40],[16,70],[15,116],[64,100],[113,116],[112,70],[84,40]],s);for(let i=0;i<5;i++)stroke(g,[[44+i*10,61],[31+i*16,105]],hi,2);}
   for(const side of [-1,1]){const x=64+side*15;Q([[x-10,83],[x-9,106],[x-14,117],[x+14,117],[x+10,104],[x+10,83]],s);B(x,104,10,12);paws(x,116,1.5);Q([[64+side*18,39],[64+side*34,30],[64+side*52,42],[64+side*50,60],[64+side*26,67]],hi);L([[64+side*36,59],[64+side*43,77],[64+side*38,89+step]],m,13);B(64+side*38,91+step,10,9,hi);gem(64+side*35,44,5);}
   Q([[43,42],[85,42],[96,66],[84,93],[44,93],[32,66]],m);Q([[46,49],[82,49],[85,69],[64,83],[43,69]],s);gem(64,62,12);for(let i=0;i<4;i++)box(g,49+i*9,84,5,3,h);
   Q([[43,30],[48,12],[64,6],[81,13],[87,30],[80,45],[48,45]],hi);Q([[47,27],[81,27],[77,39],[51,39]],d);box(g,52,29,10,3,h);box(g,67,29,10,3,h);gem(64,18,5);
   if(shape==='knight'||shape==='swordLord'){blade(110,73,47,-.18);if(king)for(let i=0;i<5;i++)blade(13+i*25,41,27+(i%2)*6,(i-2)*.25);}
   if(shape==='guardian'){Q([[21,62],[9,68],[12,102],[27,111],[40,92],[37,67]],s);gem(24,83,9);}
   if(shape==='thunderGuard'){for(const x of [21,105]){stroke(g,[[x,25],[x+8,38],[x-3,49],[x+5,67]],h,3);light(g,x,39,14,h,.22);}}
   if(shape==='astralLord'){ring(g,64,20,45,16,h,2);for(let i=0;i<6;i++){const ag=i*TAU/6;gem(64+Math.cos(ag)*46,20+Math.sin(ag)*16,4);}}
  }
 }else if(['serpent','leviathan','skyDragon'].includes(shape)){
  const dragon=shape!=='serpent';const pts=[[14,103],[27,94-step],[50,94],[72,79],[77,62],[62,50],[48,57],[62,72],[92,58]];tail(pts,m,dragon?15:10);for(let i=0;i<pts.length;i++){const [x,y]=pts[i];gem(x,y,3,hi);if(dragon&&i%2===0)Q([[x-3,y-6],[x+2,y-18],[x+8,y-5]],h);}
  if(dragon)for(const side of [-1,1]){Q([[70,77],[70+side*25,46],[70+side*44,32-step],[70+side*42,55],[70+side*28,78]],m);stroke(g,[[70,76],[70+side*25,48],[70+side*42,32-step]],h,2);}
  B(89,49,18,14);Q([[78,42],[75,18],[89,33],[96,41]],h);Q([[98,42],[112,20],[110,46]],hi);B(107,52,12,8,hi);eye(98,45);Q([[110,57],[115,65],[117,56]],h);gem(90,34,5);
  if(dragon){L([[86,57],[78,66],[66,66]],h,2);L([[103,60],[119,69],[125,65]],h,2);for(let i=0;i<5;i++)gem(46+i*12,28+Math.sin(i)*7,3);}
 }else if(['ray','jelly','crab'].includes(shape)){
  if(shape==='ray'){
   tail([[58,88],[67,104],[87,112],[104,104+step]],m,6);Q([[64,25],[42,32],[13,53-step],[4,75-step],[31,72],[48,94],[64,85],[80,94],[97,72],[124,75-step],[115,53-step],[86,32]],m);Q([[64,32],[40,43],[13,65-step],[44,59],[64,76],[84,59],[115,65-step],[87,43]],hi);gem(64,48,10);eye(48,52);eye(79,52);
  }else if(shape==='jelly'){
   for(let i=0;i<8;i++){const x=30+i*10;L([[x,70],[x+Math.sin(i)*5,86],[x+step,112],[x+7,121]],i%2?hi:m,3);gem(x+7,121,3);}
   B(64,56,42,30);ellipse(g,64,44,34,19,hi);ring(g,64,56,36,24,h,1.6);for(let i=0;i<6;i++)gem(36+i*11,55+Math.sin(i)*7,4);eye(49,62);eye(78,62);light(g,64,50,34,h,.12);
  }else{
   for(const side of [-1,1]){for(let i=0;i<4;i++)L([[64+side*18,76],[64+side*(27+i*3),86],[64+side*(35+i*5),99+step]],m,5);L([[64+side*15,63],[64+side*35,54],[64+side*48,34]],m,8);Q([[64+side*43,51],[64+side*60,44],[64+side*59,20],[64+side*46,28],[64+side*41,16],[64+side*33,34]],hi);}
   B(64,73,31,25);Q([[38,62],[48,48],[80,48],[90,64],[78,89],[50,89]],s);gem(64,65,16);eye(48,49);eye(79,49);for(let i=0;i<5;i++)gem(40+i*12,82,3);
  }
 }else if(shape==='lotus'||shape==='orbit'||shape==='swordSpirit'){
  if(shape==='lotus'){
   for(let i=0;i<10;i++){const ag=i*TAU/10,xx=64+Math.cos(ag)*31,yy=68+Math.sin(ag)*23;Q([[64,66],[xx+Math.cos(ag)*17,yy+Math.sin(ag)*15],[xx+Math.sin(ag)*12,yy-Math.cos(ag)*12],[xx,yy]],i%2?hi:m);}
   B(64,61,21,24);gem(64,55,15);B(64,33,11,11,hi);eye(68,33);for(let i=0;i<4;i++)gem(27+i*25,105+step,3);
  }else if(shape==='orbit'){
   light(g,64,64,54,h,.18);B(64,64,31,31);gem(64,64,20);for(let i=0;i<3;i++)ring(g,64,64,49-i*5,22+i*6,i%2?hi:h,1.6);for(let i=0;i<5;i++){const ag=i*TAU/5+step*.08;gem(64+Math.cos(ag)*47,64+Math.sin(ag)*28,7);}
  }else{
   light(g,64,62,47,h,.2);blade(64,88,70,step*.025);for(const side of [-1,1]){Q([[64,59],[64+side*34,38],[64+side*45,66],[64+side*24,90]],m);blade(64+side*39,86,35,side*.6);}gem(64,74,8);
  }
 }
 // Individual, pixel-sized runes, scales and highlights. Bosses receive extra luminous crests.
 if(boss){for(let i=0;i<5;i++){let x=43+i*10,y=14+Math.abs(i-2)*3;gem(x,y,3,h);}for(let i=0;i<6;i++){const ag=i*TAU/6;diamond(g,64+Math.cos(ag)*55,69+Math.sin(ag)*36,2,h);}}
 for(let i=0;i<8;i++){const x=40+r()*49,y=45+r()*43;if(i%3===0)box(g,x,y,1,1,h);}
 beastCache.set(key,c);return c;
}
