import { FRONTIER_ART } from './frontier.js';
const TAU=Math.PI*2;
const rnd=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const hash=s=>[...s].reduce((a,c)=>((a*31+c.charCodeAt(0))>>>0),17);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>{const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);const c=[16,8,0].map(k=>Math.round(((x>>k)&255)*(1-t)+((y>>k)&255)*t).toString(16).padStart(2,'0'));return '#'+c.join('');};
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function poly(g,p,c){g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill();}
function ell(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fill();}
function line(g,p,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
function glow(g,x,y,r,c,a=.32){const t=g.createRadialGradient(x,y,0,x,y,r);t.addColorStop(0,c);t.addColorStop(1,c+'00');g.save();g.globalAlpha=a;g.fillStyle=t;g.fillRect(x-r,y-r,r*2,r*2);g.restore();}
const THEMES={
 orchard:{base:'#51694f',light:'#8ea66c',dark:'#293e37',path:'#c6aa7a',rim:'#cbaa83',stone:'#778682',high:'#b8cbba',water:'#347c86',accent:'#f3c7a7'},
 bamboo:{base:'#456856',light:'#82a579',dark:'#25443c',path:'#a6ac86',rim:'#a4b38a',stone:'#617f71',high:'#b4cbb2',water:'#276c66',accent:'#bbf0bd'},
 desert:{base:'#ad865b',light:'#e4c694',dark:'#70503d',path:'#d6b781',rim:'#e9c795',stone:'#ab8259',high:'#f0d8a6',water:'#6a9291',accent:'#ffe0a1'},
 lake:{base:'#5b8979',light:'#a8c5a1',dark:'#2c5556',path:'#b4c2ac',rim:'#a9c7bb',stone:'#9daeb0',high:'#dfecdc',water:'#327a86',accent:'#baf8ef'},
 cavern:{base:'#40374e',light:'#716184',dark:'#22253e',path:'#8b7d96',rim:'#9b81b9',stone:'#5b516e',high:'#baa1e5',water:'#473d83',accent:'#d7a6ff'},
 ruins:{base:'#66776c',light:'#a8b197',dark:'#344b4e',path:'#a9b6a1',rim:'#b89f75',stone:'#7e938b',high:'#cad8b9',water:'#39766e',accent:'#e9c57e'},
 cloud:{base:'#a4bcc5',light:'#e1edef',dark:'#678795',path:'#e5ece4',rim:'#d1d9c8',stone:'#aebec4',high:'#ffffff',water:'#8dbfcf',accent:'#fff2c9'},
 storm:{base:'#344769',light:'#6378a5',dark:'#1e2a49',path:'#657597',rim:'#7388bc',stone:'#45577a',high:'#a3b5df',water:'#344791',accent:'#a5d1ff'}
};
function noiseGround(g,t,r){
 rect(g,0,0,600,700,t.base);
 for(let i=0;i<1200;i++){const x=r()*600,y=r()*700,sz=10+r()*48;g.globalAlpha=.045+r()*.085;ell(g,x,y,sz,sz*(.27+r()*.5),i%3?t.dark:t.light);}
 g.globalAlpha=1;
 for(let i=0;i<32000;i++){const x=r()*600,y=r()*700;g.globalAlpha=.09+r()*.18;rect(g,x,y,1+Math.floor(r()*3),1+Math.floor(r()*2),i%4?t.light:t.dark);}
 g.globalAlpha=1;
}
function tiles(g,x,y,w,h,t,r,brick=false){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 rect(g,x,y,w,h,t.dark);
 const tw=brick?14:21,th=brick?10:16;
 for(let yy=y;yy<y+h;yy+=th)for(let xx=x-tw;xx<x+w;xx+=tw){
  const px=xx+((Math.round((yy-y)/th)%2)*tw/2),c=mix(t.stone,t.high,.13+r()*.40);
  rect(g,px+1,yy+1,tw-1,th-1,c);rect(g,px+2,yy+2,tw-3,1,mix(c,t.high,.40));rect(g,px+1,yy+th-1,tw-1,1,mix(c,t.dark,.46));
  if(r()>.45){rect(g,px+3+r()*(tw-6),yy+4+r()*(th-7),r()*5+1,1,mix(c,t.dark,.24));}
  if(r()>.94)line(g,[[px+5,yy+2],[px+9,yy+6],[px+6,yy+10]],mix(c,t.dark,.55),.8);
 }
 g.restore();
}
function paths(g,t,biome,r){
 const main=[[0,350],[94,350],[175,338],[300,352],[427,338],[512,350],[600,350]],v=[[300,0],[300,175],[286,268],[300,352],[315,455],[300,545],[300,700]];
 for(const p of [main,v]){
  line(g,p,t.dark,72);line(g,p,t.rim,64);line(g,p,t.path,56);line(g,p,mix(t.path,t.light,.25),42);
 }
 for(let i=0;i<2800;i++){let x=r()*600,y=r()*700;if(Math.abs(y-350)<25||Math.abs(x-300)<24){rect(g,x,y,1+r()*4,1,i%2?mix(t.path,t.dark,.18):mix(t.path,t.high,.32));}}
 if(['ruins','cloud','storm'].includes(biome)){
  tiles(g,0,325,600,50,t,r);tiles(g,275,0,50,700,t,r);
  for(let k=0;k<600;k+=25){rect(g,k,326,12,2,t.rim);rect(g,k,372,12,2,t.rim);}
 }
 if(biome==='desert')for(let i=0;i<120;i++){let x=r()*600,y=r()*700;if(Math.abs(y-350)>32&&Math.abs(x-300)>30)line(g,[[x-8,y+2],[x,y-2],[x+8,y+1]],mix(t.base,t.light,.3),1);}
}
function altar(g,t,biome,r){
 const x=300,y=175;
 ell(g,x,y+5,84,61,t.dark);ell(g,x,y,78,57,mix(t.stone,t.light,.35));
 ell(g,x,y,72,51,t.rim);ell(g,x,y,69,49,mix(t.path,t.stone,.30));ell(g,x,y,58,40,mix(t.path,t.stone,.40));
 for(let j=0;j<32;j++){const a=j*TAU/32,b=(j+1)*TAU/32;line(g,[[x+Math.cos(a)*75,y+Math.sin(a)*54],[x+Math.cos(a)*67,y+Math.sin(a)*46]],t.dark,1);if(j%4===0)poly(g,[[x+Math.cos(a)*63,y+Math.sin(a)*44-4],[x+Math.cos(a)*63+4,y+Math.sin(a)*44],[x+Math.cos(a)*63,y+Math.sin(a)*44+4],[x+Math.cos(a)*63-4,y+Math.sin(a)*44]],t.accent);}
 g.save();g.globalAlpha=.65;for(let i=0;i<8;i++){const a=i*TAU/8,b=a+TAU/3;line(g,[[x+Math.cos(a)*39,y+Math.sin(a)*27],[x+Math.cos(b)*39,y+Math.sin(b)*27]],t.rim,1.4);}g.restore();
 for(let i=0;i<55;i++){const a=r()*TAU,d=r()*48;rect(g,x+Math.cos(a)*d,y+Math.sin(a)*d*.7,1+r()*3,1,mix(t.path,t.dark,.12));}
}
function rock(g,x,y,s,t,r,faced=false){
 ell(g,x+2*s,y+3*s,14*s,5*s,t.dark+'99');
 const p=[[x-12*s,y],[x-15*s,y-8*s],[x-6*s,y-18*s],[x+5*s,y-21*s],[x+14*s,y-9*s],[x+13*s,y-1*s]];
 poly(g,p,t.dark);poly(g,[[x-12*s,y-2*s],[x-14*s,y-8*s],[x-6*s,y-17*s],[x+5*s,y-20*s],[x+4*s,y-6*s]],t.stone);
 poly(g,[[x-6*s,y-17*s],[x+5*s,y-20*s],[x+13*s,y-9*s],[x+4*s,y-6*s]],t.high);
 poly(g,[[x+4*s,y-6*s],[x+13*s,y-9*s],[x+12*s,y-2*s],[x-3*s,y-1*s]],mix(t.stone,t.dark,.24));
 for(let i=0;i<7;i++){const yy=y-10*s+r()*7*s;rect(g,x+(r()-.5)*13*s,yy,2*s,1,mix(t.stone,t.dark,.28));}
 if(faced)line(g,[[x-9*s,y-12*s],[x-5*s,y-8*s],[x-7*s,y-5*s]],t.accent,1);
}
function flowerTree(g,x,y,s,t,r){
 ell(g,x+3*s,y+1*s,21*s,7*s,t.dark+'99');
 poly(g,[[x-4*s,y],[x-3*s,y-26*s],[x-11*s,y-38*s],[x-4*s,y-40*s],[x+3*s,y-27*s],[x+13*s,y-34*s],[x+14*s,y-30*s],[x+5*s,y-20*s],[x+5*s,y]],'#795946');rect(g,x-2*s,y-26*s,2*s,25*s,'#c4976c');
 const p=['#835666','#b56c7f','#d692a1','#f4bfc0','#ffe4cb'];
 for(let i=0;i<80;i++){const a=r()*TAU,d=Math.sqrt(r())*25*s,px=x+Math.cos(a)*d,py=y-35*s+Math.sin(a)*d*.69;const q=(3+r()*5)*s;ell(g,px,py,q,q*.7,p[Math.min(4,Math.floor(r()*p.length))]);if(i%3===0)rect(g,px-1,py-2,2,1,p[4]);}
}
function bamboo(g,x,y,s,t,r){
 ell(g,x,y+2*s,16*s,6*s,t.dark+'99');
 for(let i=-2;i<=2;i++){
  const xx=x+i*5.5*s,hh=(28+r()*23)*s,bend=(r()-.5)*8*s;
  line(g,[[xx,y],[xx+bend*.5,y-hh*.48],[xx+bend,y-hh]],t.dark,4.8*s);
  line(g,[[xx,y-1*s],[xx+bend*.5,y-hh*.48],[xx+bend,y-hh]],'#6eab70',3.1*s);
  line(g,[[xx+1*s,y],[xx+bend*.5+1*s,y-hh*.48],[xx+bend+1*s,y-hh]],'#c0d89a',.8*s);
  for(let k=8*s;k<hh;k+=9*s)rect(g,xx+bend*k/hh-2*s,y-k,4*s,1.4*s,'#c2d4a1');
  for(let j=0;j<6;j++){const yy=y-hh*.45-j*hh*.09,side=j%2?1:-1;poly(g,[[xx,yy],[xx+side*14*s,yy-6*s],[xx+side*6*s,yy+3*s]],j%2?'#90b87f':'#4e8c60');}
 }
}
function crystal(g,x,y,s,t,r){
 ell(g,x,y+1*s,16*s,6*s,t.dark+'bb');glow(g,x,y-8*s,34*s,t.accent,.16);
 for(let j=-2;j<=2;j++){const xx=x+j*5*s,hh=(j===0?33:13+r()*16)*s,ww=(4+r()*3)*s;
  poly(g,[[xx-ww,y],[xx-ww,y-hh*.63],[xx-ww*.3,y-hh],[xx+ww*.85,y-hh*.74],[xx+ww,y-3*s],[xx,y+2*s]],t.dark);
  poly(g,[[xx-ww*.8,y-1*s],[xx-ww*.8,y-hh*.63],[xx-ww*.3,y-hh],[xx,y-hh*.45],[xx,y]],mix(t.stone,t.accent,.36));
  poly(g,[[xx-ww*.3,y-hh],[xx+ww*.85,y-hh*.74],[xx+ww*.7,y-3*s],[xx,y]],mix(t.accent,t.high,.38));
  line(g,[[xx-ww*.3,y-hh+3*s],[xx-ww*.4,y-hh*.50]],'#e3e9ff',.8*s);
 }
}
function water(g,t,r,biome){
 const w=biome==='lake'?86:biome==='cloud'?86:70;
 for(const side of [0,1]){
  for(let y=0;y<700;y+=2){if(y>314&&y<386)continue;const q=w+Math.sin(y*.024)*12+Math.cos(y*.043)*6,x=side?600-q:0;
   rect(g,x,y,q,2,biome==='cloud'?'#84b1cb':t.water);
   rect(g,side?x:x+q-4,y,4,2,biome==='cloud'?'#728d9c':mix(t.dark,t.stone,.3));
   rect(g,side?x-3:x+q,y,3,2,t.high);
  }
  for(let i=0;i<370;i++){let x=side?600-r()*(w-12):r()*(w-12),y=r()*700;if(y>306&&y<394)continue;
   if(biome==='cloud'){ell(g,x,y,12+r()*28,5+r()*11,i%2?'#d7e7e7':'#b4d6e3');}
   else{rect(g,x,y,3+r()*11,1,i%2?mix(t.water,t.high,.45):mix(t.water,t.dark,.4));if(biome==='lake'&&i%11===0){ell(g,x,y,5,3,'#83b685');ell(g,x,y-1,2,1.5,'#e6cbdd');}}
  }
 }
}
function pillar(g,x,y,s,t,r){
 ell(g,x+3*s,y+2*s,13*s,5*s,t.dark+'aa');rect(g,x-12*s,y-6*s,24*s,8*s,t.stone);rect(g,x-10*s,y-10*s,20*s,5*s,t.high);
 rect(g,x-7*s,y-37*s,14*s,27*s,t.dark);rect(g,x-6*s,y-36*s,12*s,26*s,t.stone);rect(g,x-4*s,y-35*s,3*s,25*s,t.high);
 for(let i=0;i<5;i++)rect(g,x-3*s,y-(13+i*4)*s,8*s,1,mix(t.stone,t.dark,.4));
 rect(g,x-10*s,y-40*s,20*s,5*s,t.high);rect(g,x-8*s,y-44*s,16*s,4*s,t.stone);
 poly(g,[[x-4*s,y-34*s],[x+4*s,y-34*s],[x+4*s,y-24*s],[x,y-20*s],[x-4*s,y-24*s]],t.dark);rect(g,x-1*s,y-31*s,2*s,7*s,t.accent);
}
function desertMesa(g,x,y,s,t,r){
 ell(g,x,y+2*s,32*s,8*s,t.dark+'90');
 poly(g,[[x-32*s,y],[x-29*s,y-17*s],[x-20*s,y-22*s],[x-18*s,y-38*s],[x+4*s,y-43*s],[x+19*s,y-34*s],[x+24*s,y-16*s],[x+33*s,y-3*s]],t.dark);
 for(let j=0;j<5;j++){const yy=y-36*s+j*7*s;poly(g,[[x-19*s-j*2.5*s,yy],[x+11*s+j*3*s,yy-3*s],[x+16*s+j*2*s,yy+3*s],[x-21*s-j*2*s,yy+5*s]],mix(t.stone,t.high,.18+j*.04));}
 poly(g,[[x-18*s,y-38*s],[x+4*s,y-43*s],[x+19*s,y-34*s],[x-9*s,y-29*s]],t.high);
}
function mushroom(g,x,y,s,t,r){
 ell(g,x,y+2*s,10*s,4*s,t.dark+'99');rect(g,x-3*s,y-20*s,6*s,21*s,mix(t.high,t.base,.24));rect(g,x-2*s,y-18*s,2*s,17*s,t.high);
 const c=mix(t.stone,t.accent,.35);ell(g,x,y-21*s,12*s,7*s,t.dark);ell(g,x,y-23*s,11*s,7*s,c);ell(g,x-2*s,y-25*s,7*s,3*s,t.accent);
 for(let j=0;j<5;j++)rect(g,x+(r()-.5)*15*s,y-22*s-r()*4*s,2*s,1.5*s,t.high);
 glow(g,x,y-24*s,18*s,t.accent,.17);
}
function miniRoof(g,x,y,s,t){
 ell(g,x,y+1*s,27*s,7*s,t.dark+'77');for(const dx of [-17,17]){rect(g,x+dx*s-2*s,y-22*s,4*s,24*s,t.dark);rect(g,x+dx*s,y-21*s,1*s,22*s,t.accent);}
 poly(g,[[x-29*s,y-24*s],[x-22*s,y-29*s],[x-13*s,y-43*s],[x+13*s,y-43*s],[x+22*s,y-29*s],[x+29*s,y-24*s]],t.dark);
 poly(g,[[x-24*s,y-26*s],[x-15*s,y-40*s],[x+15*s,y-40*s],[x+24*s,y-26*s]],t.stone);
 for(let j=0;j<4;j++)line(g,[[x-17*s-j*2*s,y-(37-j*3)*s],[x+17*s+j*2*s,y-(37-j*3)*s]],t.high,1*s);
 line(g,[[x-29*s,y-25*s],[x+29*s,y-25*s]],t.accent,2*s);line(g,[[x-14*s,y-43*s],[x+14*s,y-43*s]],t.accent,2*s);
}
function edgeDecor(g,z,t,r){
 const b=z.biome,watered=['lake','cloud','orchard'].includes(b);
 if(watered)water(g,t,r,b);
 const pts=[];
 for(let i=0;i<105;i++){
  let x,y;
  if(i<75){x=i%2?25+r()*43:532+r()*43;y=22+r()*656;if(y>310&&y<390)continue;}
  else{x=85+r()*430;y=i%2?17+r()*42:644+r()*40;if(Math.abs(x-300)<66)continue;}
  pts.push([x,y,.65+r()*.68]);
 }
 pts.sort((a,b)=>a[1]-b[1]);
 for(const [x,y,s] of pts){
  if(b==='orchard')flowerTree(g,x,y,s,t,r);
  else if(b==='bamboo')bamboo(g,x,y,s,t,r);
  else if(b==='desert'){if(r()>.4)desertMesa(g,x,y,s*.85,t,r);else rock(g,x,y,s,t,r,true);}
  else if(b==='lake'){if(r()>.45)bamboo(g,x,y,s*.75,t,r);else rock(g,x,y,s,t,r);}
  else if(b==='cavern'){if(r()>.29)crystal(g,x,y,s,t,r);else mushroom(g,x,y,s,t,r);}
  else if(b==='ruins'){if(r()>.6)pillar(g,x,y,s,t,r);else rock(g,x,y,s,t,r,true);}
  else if(b==='cloud'){if(r()>.82)miniRoof(g,x,y,s*.8,t);else rock(g,x,y,s,t,r);}
  else if(b==='storm')crystal(g,x,y,s,t,r);
 }
 // Visible gate roads stay open; monumental features mark northern and southern corners.
 if(b==='ruins'||b==='cloud'||b==='desert'){for(const x of [220,380]){pillar(g,x,75,1.2,t,r);pillar(g,x,660,1.1,t,r);}}
 if(b==='bamboo'||b==='orchard'){for(const x of [230,370])miniRoof(g,x,55,.85,t);}
}
function detailGround(g,z,t,r){
 for(let i=0;i<1600;i++){
  const x=85+r()*430,y=70+r()*560;if(Math.abs(x-300)<39||Math.abs(y-350)<35||Math.hypot(x-300,(y-175)*1.3)<86)continue;
  const b=z.biome;
  if(b==='orchard'||b==='bamboo'||b==='lake'){
   if(i%7===0){rect(g,x,y-2,1,3,t.dark);rect(g,x-2,y-4,2,2,b==='orchard'?'#ffe0b9':t.accent);rect(g,x+1,y-4,2,2,b==='orchard'?'#e7a8a5':t.light);}
   else{line(g,[[x-2,y],[x,y-3],[x+2,y]],mix(t.base,t.light,.35),1);}
  }else if(b==='desert'){rect(g,x,y,2+r()*3,1,mix(t.base,t.light,.45));}
  else if(b==='cavern'||b==='storm'){
   if(i%13===0){poly(g,[[x,y-4],[x+2,y],[x,y+1],[x-2,y]],t.accent);glow(g,x,y,7,t.accent,.12);}
   else{rect(g,x,y,2,1,mix(t.base,t.light,.45));}
  }else{rect(g,x,y,2+r()*4,1,mix(t.base,t.dark,.18));if(i%17===0)rect(g,x,y-1,3,1,t.high);}
 }
 if(z.biome==='storm'||z.biome==='cavern')for(let i=0;i<19;i++){
  const x=100+r()*400,y=80+r()*540;if(Math.abs(y-350)<40||Math.abs(x-300)<50)continue;const p=[[x,y],[x+7,y-5],[x+11,y+4],[x+18,y-4],[x+24,y-2]];
  line(g,p,t.dark,3);line(g,p,mix(t.accent,t.base,.42),.8);
 }
}
function terrainLandmarks(g,z,t,r){
 // Small walkable relief patterns break up the identical grass and road surfaces without moving established gates.
 const b=z.biome, patches=[[167,133],[431,135],[156,262],[443,250],[169,465],[438,468],[165,576],[435,580]];
 for(const [x,y] of patches){
  const sx=29+r()*22,sy=13+r()*12;
  if(b==='orchard'){
   ell(g,x,y,sx,sy,mix(t.base,t.light,.14));ell(g,x+3,y-2,sx*.8,sy*.74,mix(t.base,t.light,.21));
   for(let i=0;i<60;i++){const a=r()*TAU,d=Math.sqrt(r()),xx=x+Math.cos(a)*sx*d,yy=y+Math.sin(a)*sy*d;rect(g,xx,yy,1,3,t.dark);rect(g,xx-1,yy-2,2,2,i%3?'#dca8a8':'#f8dfb8');}
  }else if(b==='bamboo'){
   for(let i=0;i<9;i++){const yy=y-22+i*5;line(g,[[x-sx,yy+10],[x-9,yy],[x+sx,yy-12]],mix(t.base,t.dark,.28),3);}
   for(let i=0;i<34;i++){const xx=x+(r()-.5)*sx*2,yy=y+(r()-.5)*sy*2;poly(g,[[xx-4,yy+2],[xx+4,yy-1],[xx+1,yy+3]],mix(t.light,t.base,.3));}
  }else if(b==='desert'){
   for(let i=0;i<6;i++){const yy=y-20+i*8;line(g,[[x-sx,yy+5],[x-sx*.5,yy-3],[x,yy-5],[x+sx*.5,yy-2],[x+sx,yy+5]],mix(t.base,t.dark,.18),2);line(g,[[x-sx,yy+3],[x-sx*.5,yy-5],[x,yy-7],[x+sx*.5,yy-4],[x+sx,yy+3]],mix(t.base,t.high,.31),1);}
  }else if(b==='lake'){
   ell(g,x,y,sx,sy,mix(t.base,t.water,.3));ell(g,x,y,sx*.92,sy*.8,mix(t.base,t.water,.5));
   for(let i=0;i<26;i++){const a=r()*TAU,d=Math.sqrt(r());rect(g,x+Math.cos(a)*sx*d,y+Math.sin(a)*sy*d,2+r()*5,1,mix(t.water,t.high,.48));}
  }else if(b==='cavern'||b==='storm'){
   const col=b==='storm'?'#a5d1ff':'#d7a6ff';
   for(let i=0;i<4;i++){let xx=x-28+r()*30,yy=y-8+r()*17;const q=[[xx,yy],[xx+9,yy-5],[xx+17,yy+4],[xx+31,yy-3],[xx+41,yy+4]];line(g,q,t.dark,3);line(g,q,mix(t.base,col,.47),1);if(i%2)glow(g,xx+17,yy+4,11,col,.11);}
  }else{
   // Low engraved mosaics in ruins and cloud courts are flat, not collision objects.
   const c=mix(t.stone,t.dark,.22);g.strokeStyle=c;g.lineWidth=1.4;g.beginPath();g.ellipse(x,y,38,24,0,0,TAU);g.stroke();
   for(let i=0;i<8;i++){const a=i*TAU/8;poly(g,[[x+Math.cos(a)*28,y+Math.sin(a)*18],[x+Math.cos(a+.12)*16,y+Math.sin(a+.12)*12],[x+Math.cos(a)*7,y+Math.sin(a)*4],[x+Math.cos(a-.12)*16,y+Math.sin(a-.12)*12]],mix(t.rim,t.stone,.3));}
  }
 }
 // Surface details of the travel lanes are styled independently for every region.
 if(b==='orchard'||b==='bamboo'){
  for(let i=0;i<30;i++){const x=17+i*19,y=350+Math.sin(i*.63)*5;ell(g,x,y,6+r()*3,3+r()*2,mix(t.path,t.dark,.18));ell(g,x,y-1,5,2,mix(t.path,t.high,.31));}
  for(let i=0;i<110;i++){const x=r()*600,y=350+(r()-.5)*42;rect(g,x,y,1+r()*2,1,b==='orchard'?'#e9b8a8':mix(t.path,t.dark,.25));}
 }else if(b==='lake'){
  for(let x=0;x<600;x+=12){line(g,[[x,331],[x,369]],mix(t.path,t.dark,.21),1);rect(g,x+1,333,10,1,t.high);}
  for(let y=0;y<700;y+=12){line(g,[[283,y],[317,y]],mix(t.path,t.dark,.18),1);rect(g,285,y+1,31,1,t.high);}
 }else if(b==='desert'){
  for(let i=0;i<20;i++){const x=20+i*29,y=350+Math.sin(i)*8;rect(g,x,y,3,2,mix(t.path,t.dark,.28));rect(g,x+6,y+8,3,2,mix(t.path,t.dark,.28));}
 }else if(b==='cavern'){
  for(let i=0;i<25;i++){const x=10+i*24,y=350+(i%2?18:-18);poly(g,[[x,y-4],[x+3,y],[x,y+3],[x-3,y]],t.accent);glow(g,x,y,9,t.accent,.18);}
 }else if(b==='cloud'||b==='storm'||b==='ruins'){
  for(let i=0;i<13;i++){const x=23+i*46;poly(g,[[x-5,350],[x,345],[x+5,350],[x,355]],t.rim);rect(g,x-1,349,2,2,t.accent);}
 }
}
const terrainCache=new Map();
// Shared original pixel-art landmark brushes. Scale/position are determined by the map designer.
export function drawTerrainLandmark(g,kind,x,y,s,t,r){
 if(kind==='flower')flowerTree(g,x,y,s,t,r);
 else if(kind==='bamboo')bamboo(g,x,y,s,t,r);
 else if(kind==='crystal')crystal(g,x,y,s,t,r);
 else if(kind==='mushroom')mushroom(g,x,y,s,t,r);
 else if(kind==='pillar')pillar(g,x,y,s,t,r);
 else if(kind==='mesa')desertMesa(g,x,y,s,t,r);
 else if(kind==='roof')miniRoof(g,x,y,s,t);
 else if(kind==='pine'){
  ell(g,x+2*s,y,18*s,5*s,t.dark+'99');rect(g,x-3*s,y-24*s,6*s,24*s,'#584138');
  for(let q=0;q<4;q++){let yy=y-(12+q*11)*s,w=(21-q*3.3)*s;poly(g,[[x-w,yy],[x-w*.6,yy-9*s],[x,yy-24*s],[x+w*.6,yy-9*s],[x+w,yy]],t.dark);poly(g,[[x-w*.83,yy-2*s],[x,yy-22*s],[x+w*.68,yy-3*s],[x,yy-8*s]],q%2?t.light:mix(t.light,t.base,.5));rect(g,x-w*.45,yy-6*s,w*.45,1.4*s,t.high);}
 }else rock(g,x,y,s,t,r,true);
}
export function drawNewFrontierMap(z,preview=false){
 const toBg=low=>{const sc=Math.min(1,2048/Math.max(z.w,z.h));const bg=document.createElement('canvas');bg.width=Math.max(1,Math.round(z.w*sc));bg.height=Math.max(1,Math.round(z.h*sc));const c=bg.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(low,0,0,bg.width,bg.height);return bg;};
 if(terrainCache.has(z.id)){const low=terrainCache.get(z.id);return preview?low:toBg(low);}
 const t=THEMES[z.biome],r=rnd(hash(z.id)+6629),low=document.createElement('canvas');low.width=600;low.height=700;const g=low.getContext('2d');g.imageSmoothingEnabled=false;
 noiseGround(g,t,r);if(['ruins','cloud'].includes(z.biome))tiles(g,76,61,448,574,t,r);paths(g,t,z.biome,r);detailGround(g,z,t,r);terrainLandmarks(g,z,t,r);altar(g,t,z.biome,r);edgeDecor(g,z,t,r);
 // Tiny light flecks / leaf litter around the entrances, but untouched walkable roads.
 for(const [x,y] of [[95,350],[505,350]]){g.strokeStyle=t.accent;g.lineWidth=1.4;g.beginPath();g.ellipse(x,y,14,10,0,0,TAU);g.stroke();}
 terrainCache.set(z.id,low);if(preview)return low;
 return toBg(low);
}
const monsterCache=new Map();
export function drawNewFrontierSprite(kind,frame=0){
 const a=FRONTIER_ART[kind];if(!a)return null;const key=kind+':'+(frame%2);
 if(monsterCache.has(key))return monsterCache.get(key);
 const cv=document.createElement('canvas');cv.width=96;cv.height=96;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 const {shape,main:m,light:l,role}=a, boss=role==='boss',r=rnd(hash(kind)+31),d=mix(m,'#182130',.78),s=mix(m,'#243342',.43),h=mix(m,l,.65),bright=mix(l,'#fff3dc',.35),step=frame%2?2:-2;
 const B=(x,y,rx,ry,c=m)=>{ell(g,x,y,rx+1.6,ry+1.6,d);ell(g,x,y,rx,ry,mix(c,d,.24));ell(g,x-1,y-1,rx*.92,ry*.91,c);ell(g,x-rx*.20,y-ry*.34,rx*.67,ry*.44,mix(c,l,.28));};
 const P=(pts,c=m)=>{poly(g,pts,d);const cx=pts.reduce((v,p)=>v+p[0],0)/pts.length,cy=pts.reduce((v,p)=>v+p[1],0)/pts.length;poly(g,pts.map(([x,y])=>[cx+(x-cx)*.87,cy+(y-cy)*.87]),c);};
 const L=(pts,c=m,w=5)=>{line(g,pts,d,w+2.5);line(g,pts,c,w);line(g,pts.map(([x,y])=>[x-1,y-1]),mix(c,l,.33),Math.max(1,w*.32));};
 const E=(x,y,size=3)=>{ell(g,x,y,size+2,size+1.5,d);ell(g,x,y,size,size,l);rect(g,x,y-1,1.5,2.5,'#151e2b');rect(g,x-2,y-2,1,1,'#fffbea');};
 const gem=(x,y,k=6)=>{P([[x,y-k],[x+k*.76,y-1],[x,y+k],[x-k*.76,y-1]],l);poly(g,[[x,y-k+1],[x+1,y-1],[x,y+k-1],[x-k*.65,y-1]],bright);rect(g,x-1,y-3,1,2,'#fff');};
 const tuft=(x,y,k=6,c=m)=>P([[x-k,y+2],[x-k*.5,y-k],[x,y-k*.7],[x+k*.35,y-k*1.35],[x+k,y+2]],c);
 const tail=(pts,w=8)=>L(pts,m,w);
 const paw=(x,y,shift=0,k=6)=>{B(x+shift,y,k,k*.76,s);rect(g,x+shift-3,y+2,2,2,h);rect(g,x+shift+1,y+2,2,2,h);};
 const scaleRows=(x,y,n=5)=>{for(let j=0;j<3;j++)for(let i=0;i<n;i++){let xx=x+i*5+(j%2)*2,yy=y+j*4;line(g,[[xx-2,yy],[xx,yy+2],[xx+2,yy]],mix(m,l,.35),.9);}};
 const crown=(x,y,k=1)=>{P([[x-11*k,y+4*k],[x-12*k,y-6*k],[x-5*k,y-1*k],[x,y-10*k],[x+5*k,y-1*k],[x+12*k,y-7*k],[x+10*k,y+4*k]],mix('#c9a45d',l,.23));gem(x,y-1*k,3.7*k);};
 if(shape==='hare'){
  B(23,61,9,9,l);B(39,61,25,17);B(61,43,19,20);B(74,51,10,9,h);E(66,40,4);rect(g,80,51,4,2,d);
  P([[48,27],[43,7],[46,3],[55,5],[58,27]],m);P([[57,28],[66,4],[74,3],[76,9],[65,32]],m);
  poly(g,[[48,9],[52,7],[55,25],[51,24]],l);poly(g,[[68,8],[72,7],[65,28],[61,27]],l);
  paw(27,77,step,10);paw(57,77,-step,9);tuft(54,30,8,l);gem(58,30,3);for(let i=0;i<5;i++)rect(g,32+i*5,57-i%2*3,3,1,h);
 }else if(shape==='bee'||shape==='butterfly'){
  const wig=frame%2?4:0,wingC=shape==='bee'?'#e7d38f':mix(l,'#a9d4ef',.43);
  for(const side of [-1,1]){
   const x=48+side*19;
   P([[48,39],[x+side*8,12+wig],[x+side*19,12+wig],[x+side*22,29+wig],[x+side*11,50],[48,55]],wingC);
   line(g,[[48,43],[x+side*12,20+wig],[x+side*18,23+wig]],bright,1.4);P([[48,48],[x+side*20,53],[x+side*14,69],[x,67],[48,57]],h);
   if(shape==='butterfly'){gem(x+side*9,31+wig,7);ell(g,x+side*11,55,5,5,l);}
  }
  B(48,58,shape==='bee'?14:7,22);B(48,31,11,11);E(52,30,3.5);
  if(shape==='bee'){for(let j=0;j<3;j++){const yy=46+j*10;line(g,[[36,yy],[48,yy+3],[60,yy]],d,4);line(g,[[39,yy+4],[56,yy+4]],h,1);};P([[43,77],[49,88],[54,77]],l);}
  else gem(48,48,5);
  L([[42,25],[38,12],[32,10]],s,2.5);L([[53,25],[59,11],[65,9]],s,2.5);
 }else if(shape==='golem'){
  const wood=kind==='woodTotem',sand=kind==='sandColossus',br=kind==='bronzeSentinel'||kind==='imperialIdol',cr=kind==='crystalWarden';
  B(31,79,12,9,s);B(63,79,12,9,s);P([[20,61],[38,61],[39,82],[22,86]],m);P([[56,60],[72,61],[76,83],[57,86]],m);
  P([[23,32],[71,32],[79,53],[67,70],[29,70],[17,51]],m);P([[30,34],[64,34],[59,49],[36,51]],h);
  for(const side of [-1,1]){
   const xx=48+side*26;P([[xx-12,31],[xx+10,27],[xx+14,43],[xx,55],[xx-13,45]],s);
   P([[xx-10,47],[xx+10,47],[xx+13,67+side*step],[xx-11,70+side*step]],m);rect(g,xx-8,62+side*step,14,2,h);
   if(boss)P([[xx-13,32],[xx,18],[xx+13,32]],h);
  }
  P([[33,15],[62,15],[70,27],[63,42],[34,41],[27,27]],m);P([[34,17],[60,17],[62,25],[31,25]],h);E(42,29,3);E(56,29,3);
  P([[39,34],[58,34],[55,39],[42,39]],d);gem(48,56,boss?10:6);
  if(wood){for(let i=0;i<7;i++){const xx=28+i*6;line(g,[[xx,36],[xx+2,48],[xx-1,57]],s,1.5);}for(let i=-1;i<=1;i++)tuft(48+i*10,19,12-i*2,l);}
  if(sand){for(let i=0;i<4;i++)line(g,[[27,40+i*6],[69,42+i*6]],s,1.4);crown(48,16,1.1);}
  if(cr){for(const [x,y] of [[25,33],[72,32],[38,16],[59,16]]){P([[x-7,y],[x-6,y-15],[x,y-24],[x+8,y-10],[x+7,y]],l);line(g,[[x,y-22],[x+2,y-3]],bright,1.3);}}
  if(br){crown(48,16,boss?1.16:.78);for(const x of [27,69]){gem(x,37,5);line(g,[[x-5,55],[x,59],[x+5,55]],l,1.8);}if(!boss){L([[80,73],[80,12]],s,3.2);P([[80,10],[87,15],[81,32],[76,20]],h);}}
 }else if(shape==='stag'||shape==='lion'){
  tail([[17,56],[8,44],[5,39],[9,32]],5);B(38,54,26,17);B(58,48,15,20);B(70,37,16,16);B(81,44,10,8,h);E(75,35,3.5);
  for(let j=0;j<4;j++){const xx=24+j*12,dy=j%2?step:-step;L([[xx,63],[xx+dy,76],[xx+dy+1,83]],s,7);paw(xx+dy,83,0,4);}
  if(shape==='stag'){
   for(const side of [-1,1]){
    const x=68+side*7;L([[x,25],[x+side*10,13],[x+side*11,4]],l,3);L([[x+side*7,16],[x+side*15,13],[x+side*18,7]],l,2.2);L([[x+side*10,12],[x+side*6,4]],l,2);
    for(let j=0;j<3;j++){const xx=x+side*(7+j*4),yy=11-j*3;if(kind==='flowerStag'){ell(g,xx,yy,3.5,3.5,'#e99c9d');rect(g,xx-1,yy-1,2,2,'#fff1b5');}else line(g,[[xx,yy],[xx+side*3,yy-5]],bright,1.5);}
   }
   P([[59,32],[48,22],[49,35],[61,40]],h);gem(68,29,4);
  }else {for(let j=0;j<11;j++){const ang=j*TAU/11;tuft(68+Math.cos(ang)*18,39+Math.sin(ang)*16,7,l);}B(72,38,12,12);B(82,45,9,7,h);E(76,33,3);gem(62,22,4);}
  for(let j=0;j<6;j++){const xx=22+j*6;rect(g,xx,49+(j%2)*3,3,2,h);}
 }else if(shape==='mantis'){
  for(const side of [-1,1]){const x=48+side*10;L([[x,60],[x+side*12,74],[x+side*18,89]],s,4);L([[x,55],[x+side*19,64],[x+side*23,78]],m,3);}
  B(48,61,13,20);for(let j=0;j<5;j++)line(g,[[38,46+j*6],[48,49+j*6],[58,46+j*6]],s,2.3);
  P([[35,28],[47,17],[61,26],[58,43],[46,47],[35,39]],m);E(42,29,4);E(55,29,4);
  for(const side of [-1,1]){const x=48+side*10;L([[x,41],[x+side*17,50],[x+side*28,28+step]],m,6);P([[x+side*28,28+step],[x+side*35,11],[x+side*38,35],[x+side*17,57]],l);line(g,[[x+side*32,23],[x+side*20,42]],bright,1.6);}
  gem(48,40,4);L([[42,20],[32,9]],s,2);L([[55,20],[65,9]],s,2);
 }else if(shape==='snake'||shape==='dragon'){
  const pts=[[15,75],[28,82],[46,80],[57,70],[51,59],[30,56],[21,46],[31,34],[48,31],[60,37],[66,41]];
  line(g,pts,d,boss?18:15);line(g,pts,m,boss?15:12);line(g,pts.map(([x,y])=>[x,y-3]),h,4);
  for(let i=1;i<pts.length-1;i++){const [x,y]=pts[i];line(g,[[x-3,y-4],[x,y+1],[x+4,y-3]],s,1.6);}
  if(shape==='dragon'){
   for(const side of [-1,1]){const x=48+side*16;P([[48,48],[x,18+step],[x+side*18,8+step],[x+side*23,25],[x+side*17,45],[48,55]],m);line(g,[[48,47],[x+side*15,17+step]],l,2);}
   for(let j=0;j<5;j++)tuft(24+j*7,31+(j%2)*4,8,l);
  }
  B(69,35,16,13);B(83,42,9,7,h);E(74,30,3.8);rect(g,89,42,3,2,d);line(g,[[78,47],[87,48]],d,1.2);
  if(shape==='dragon'){for(const side of [-1,1])P([[63+side*6,23],[62+side*12,4],[69+side*8,10],[70+side*5,26]],l);gem(67,26,5);line(g,[[78,43],[87,48],[93,45]],bright,1.3);}
  else{tuft(64,23,8,l);line(g,[[88,45],[94,48],[92,51]],'#f693a2',1.5);}
 }else if(shape==='lantern'||shape==='mask'||shape==='wisp'){
  const cy=47+step*.6;glow(g,48,cy,36,l,.19);
  if(shape==='lantern'){
   L([[48,11],[48,18]],s,4);P([[30,16],[66,16],[71,24],[25,24]],m);P([[28,26],[68,26],[73,54],[65,64],[31,64],[23,53]],s);
   P([[34,27],[62,27],[65,55],[59,60],[37,60],[31,55]],l);for(let i=0;i<4;i++)rect(g,34+i*8,29,2,28,m);E(54,39,3);gem(48,48,4);P([[27,63],[69,63],[65,70],[31,70]],m);
   L([[48,69],[48,79],[42,86]],l,4);
  }else if(shape==='mask'){
   P([[48,12],[68,19],[78,37],[72,62],[48,80],[24,62],[18,37],[28,19]],m);P([[48,17],[65,24],[71,40],[49,31],[26,40],[31,24]],h);
   E(36,43,5);E(60,43,5);P([[48,39],[43,56],[48,61],[53,56]],l);P([[37,63],[59,63],[53,71],[43,71]],d);crown(48,19,1);gem(48,29,5);
   for(const x of [23,73])L([[x,56],[x-2,70],[x+2,86]],l,3);
  }else{
   P([[48,5],[59,29],[73,16],[72,38],[87,47],[70,62],[64,76],[48,88],[34,76],[17,65],[9,46],[26,34],[23,20],[38,30]],m);
   P([[48,16],[55,36],[66,30],[61,47],[73,49],[58,66],[48,78],[34,64],[27,49],[37,36]],h);B(48,50,14,14,l);E(53,46,3);gem(48,63,5);
  }
 }else if(shape==='bird'||shape==='bat'){
  const flap=frame%2?5:0;
  for(const side of [-1,1]){
   const x=48+side*23;
   P([[48,40],[x,15+flap],[x+side*18,7+flap],[x+side*22,13+flap],[x+side*17,41],[x+side*8,61],[x,65],[48,56]],m);
   for(let j=0;j<5;j++){const dx=side*(j*5+2);P([[x+dx,26+j*5+flap*.4],[x+dx+side*10,20+j*5+flap*.4],[x+dx+side*5,48+j*3]],j%2?h:s);}
   line(g,[[48,44],[x+side*13,19+flap]],h,1.4);
  }
  B(48,53,15,21);B(54,31,14,14);E(58,28,4);
  if(shape==='bat'){P([[43,23],[39,8],[51,19]],h);P([[57,20],[67,8],[67,26]],h);P([[54,39],[57,45],[60,39]],bright);}
  else{P([[63,30],[82,36],[63,41]],l);line(g,[[67,35],[79,36]],s,1.4);if(kind==='whiteCrane')ell(g,52,19,5,3,'#ba554b');}
  if(boss){crown(51,21,.78);gem(48,48,7);}
  for(const x of [42,55])L([[x,67],[x+step,82],[x+step+5,83]],h,3);
  P([[39,67],[31,85],[46,80],[49,86],[61,74],[57,65]],m);
 }else if(['scorpion','crab','beetle','turtle'].includes(shape)){
  for(const side of [-1,1])for(let j=0;j<3;j++){const x=48+side*19,y=52+j*8;L([[x,y],[x+side*12,y-5],[x+side*20,y+7+step]],s,4);}
  if(shape==='scorpion'){const pts=[[38,41],[27,28],[29,16],[46,10],[62,17]];L(pts,m,9);for(const [x,y] of pts.slice(1,4))B(x,y,5,4,s);P([[59,12],[73,14],[67,24],[60,20]],l);}
  B(48,54,25,23);B(48,48,21,18,h);line(g,[[48,32],[48,66]],s,2.3);scaleRows(34,41,6);
  if(shape==='turtle'){B(73,56,13,12,m);E(78,53,3.2);B(21,68,8,5,m);for(let i=0;i<6;i++){const angle=i*TAU/6;gem(48+Math.cos(angle)*14,48+Math.sin(angle)*12,4);}gem(48,44,12);}
  else{
   B(48,72,12,10,m);E(44,68,3);E(55,68,3);
   if(shape!=='beetle'){for(const side of [-1,1]){const x=48+side*30;L([[48+side*15,72],[x,67]],s,6);P([[x-9,60],[x+side*6,52],[x+side*13,64],[x+side*7,73],[x+side*1,68],[x-side*4,79],[x-side*13,71]],h);}}
   else{for(const side of [-1,1])P([[48+side*7,70],[48+side*20,83],[48+side*11,90],[48+side*2,76]],l);gem(48,48,8);}
  }
 }else if(shape==='fish'){
  const ray=kind==='cloudRay';
  P([[34,47],[13,25+step],[6,35],[14,55],[7,66],[30,62],[39,55]],h);
  if(ray){for(const side of [-1,1])P([[49,42],[49+side*36,23+step],[49+side*27,56],[49+side*9,62]],l);}
  B(53,49,25,16);B(66,52,15,11,h);E(71,44,4);rect(g,80,53,3,1.5,d);
  P([[41,36],[47,19],[58,26],[63,37]],l);P([[47,62],[42,74],[61,66]],h);
  scaleRows(32,40,5);if(ray){line(g,[[30,55],[15,70],[22,83],[10,89]],l,2.8);gem(53,39,4);}
 }else if(shape==='frog'){
  B(22,72,15,11,m);B(74,72,15,11,m);B(48,58,28,24);B(48,67,20,12,h);B(33,34,13,13,m);B(63,34,13,13,m);E(35,30,5);E(64,30,5);line(g,[[33,53],[48,57],[63,53]],s,2.8);
  for(let i=0;i<10;i++)ell(g,26+r()*44,45+r()*21,2.3,1.7,s);paw(35,78,step,7);paw(61,78,-step,7);P([[47,30],[41,19],[48,12],[57,23],[51,32]],l);
 }else if(shape==='mushroom'){
  paw(37,81,step,7);paw(59,81,-step,7);B(48,61,18,20,l);E(43,58,3.5);E(55,58,3.5);line(g,[[42,67],[48,70],[54,67]],s,2);for(const side of [-1,1])L([[48+side*14,61],[48+side*23,69]],m,5);
  P([[13,42],[22,24],[34,14],[62,14],[76,24],[85,42],[74,49],[25,49]],m);P([[19,38],[29,23],[41,17],[58,17],[69,25],[79,39],[65,44],[32,44]],h);
  for(const [x,y,k] of [[31,31,5],[48,23,6],[65,33,5],[51,37,3]]){ell(g,x,y,k,k*.6,l);rect(g,x-1,y-2,2,1,bright);}
  gem(48,42,4);glow(g,48,29,37,l,.11);
 }else B(48,48,24,24);
 // Controlled pixel shading clipped to the silhouette; sprite is transparent outside.
 g.save();g.globalCompositeOperation='source-atop';for(let i=0;i<540;i++){g.globalAlpha=.08+r()*.12;rect(g,8+r()*80,7+r()*81,1+(i%6===0?1:0),1,i%3?d:bright);}g.restore();
 monsterCache.set(key,cv);return cv;
}
