import {GUILD_HQ_ID,HQ_FACILITIES,HQ_PLOTS,HQ_POOLS} from './guildHeadquarters.js';
import {drawSettlementBuilding,drawSettlementStone,drawSettlementPool,drawSettlementLantern} from './settlementArt.js';
const TAU=Math.PI*2;let canvas=null;
const buildingImages=new Map();
function buildingImage(id){
 if(typeof Image==='undefined')return null;
 if(!buildingImages.has(id)){
  const image=new Image();
  image.onload=()=>{canvas=null;};
  image.src=`/assets/guild-hq/buildings/${id}.png`;
  buildingImages.set(id,image);
 }
 const image=buildingImages.get(id);
 return image.complete&&image.naturalWidth>0?image:null;
}
const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function oval(g,x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();}
function ring(g,x,y,r,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();}
function path(g,points,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();for(const [i,p] of points.entries())i?g.lineTo(...p):g.moveTo(...p);g.stroke();}
function terrace(g,x,y,w,h,seed){box(g,x-4,y-4,w+8,h+8,'#283f37');box(g,x-2,y-2,w+4,h+4,'#9caa91');drawSettlementStone(g,x,y,w,h,seed,['#6c786c','#a4ad9b','#b9bdab','#909d88']);}
function wall(g,x,y,w,h){drawSettlementStone(g,x,y,w,h,Math.round(x+y+251),['#46594f','#67796c','#8b9b88','#798c7c']);box(g,x,y-3,w,4,'#c1bc98');box(g,x,y+h-3,w,3,'#36473f');}
export function guildHQFloor(){
 if(canvas)return canvas;if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=720;c.height=840;const g=c.getContext('2d');if(!g)return null;g.imageSmoothingEnabled=false;
 const r=rng(12990);box(g,0,0,720,840,'#304635');box(g,21,27,678,792,'#4d6b4e');
 // Dappled mountain garden. Ground remains flat/legible under characters.
 for(let i=0;i<19000;i++){const x=22+r()*676,y=28+r()*790;box(g,x,y,1+r()*3,1+r()*2,['#698b61','#36543f','#52764d','#7c9260'][i%4]);}
 for(let i=0;i<220;i++){const x=48+r()*624,y=52+r()*731;if(Math.abs(x-360)<74)continue;box(g,x,y,2,4,'#395a3b');box(g,x+2,y-2,1,3,'#a9b77c');if(i%6===0)box(g,x+3,y-3,2,2,'#d4b7a8');}
 // Wall enclosure and open entrance.
 wall(g,30,38,660,10);wall(g,30,48,12,757);wall(g,678,48,12,757);wall(g,30,795,275,13);wall(g,415,795,275,13);
 for(let x=48;x<679;x+=32){box(g,x,31,13,7,'#899484');box(g,x-2,35,17,3,'#c3bc9b');}
 for(let y=65;y<790;y+=34){for(const x of [30,678]){box(g,x-3,y,18,9,'#697d70');box(g,x-3,y,18,3,'#b7b99c');}}
 // Stone spine / courtyard and links. Roads meet at the same coordinates as NPC positions.
 terrace(g,322,209,76,585,12);terrace(g,239,250,242,116,14);terrace(g,83,412,554,65,16);terrace(g,122,474,76,251,18);terrace(g,523,474,76,205,22);terrace(g,100,685,520,56,23);
 terrace(g,232,73,256,143,41);terrace(g,78,314,165,100,42);terrace(g,477,314,165,100,43);terrace(g,476,545,166,110,44);
 for(let y=255;y<781;y+=24){box(g,324,y,3,3,'#dfc483');box(g,393,y,3,3,'#dfc483');}
 // Courtyard mosaic and flagstones.
 g.strokeStyle='#b58e52';g.lineWidth=2;g.strokeRect(249,258,222,100);g.strokeStyle='#d8d2b8';g.strokeRect(254,263,212,90);ring(g,360,308,34,'#597b71',2);ring(g,360,308,28,'#c7a364',2);path(g,[[360,282],[384,308],[360,334],[336,308],[360,282]],'#6c8e84',2);oval(g,360,308,8,8,'#8b9b80');
 for(const [i,p] of HQ_POOLS.entries())drawSettlementPool(g,p.x,p.y,p.rx,p.ry,42+i,true);
 // Garden soil beds with walkable space between them.
 box(g,61,545,198,125,'#384d38');g.strokeStyle='#99805a';g.lineWidth=2;g.strokeRect(62,546,196,123);
 // Make lanes visibly tiled, not blocked by the outer field boundary.
 terrace(g,147,552,27,111,67);terrace(g,65,602,190,17,68);
 for(const p of HQ_PLOTS){box(g,p.x-42,p.y-22,84,44,'#82754b');box(g,p.x-39,p.y-19,78,38,'#654938');for(let yy=p.y-16;yy<p.y+18;yy+=8){box(g,p.x-37,yy,74,2,'#946d48');box(g,p.x-37,yy+3,74,2,'#49372c');}for(let x=p.x-36;x<p.x+37;x+=12)box(g,x,p.y-18,1,36,'#98795055');}
 // Open ward circle with inscribed geometry, clear fight-free standing area.
 oval(g,360,535,67,64,'#69827a');oval(g,360,535,61,60,'#829b87');ring(g,360,535,58,'#ccb477',3);ring(g,360,535,43,'#536a62',2);const vertices=Array.from({length:6},(_,i)=>[360+Math.cos(i*TAU/6-Math.PI/2)*50,535+Math.sin(i*TAU/6-Math.PI/2)*50]);path(g,[vertices[0],vertices[2],vertices[4],vertices[0]],'#b39c61',2);path(g,[vertices[1],vertices[3],vertices[5],vertices[1]],'#b39c61',2);oval(g,360,535,15,15,'#517b73');
 for(const {id,building:b} of HQ_FACILITIES){
  if(!b)continue;
  const image=buildingImage(id);
  if(image){
   // Cùng bề ngang và cao độ bậc cửa với công trình cũ để khớp nền đá.
   const width=b.w+14,height=Math.round(b.h*1.37);
   g.drawImage(image,b.x-width/2,Math.round(b.y+b.h*.32)-height,width,height);
  }else drawSettlementBuilding(g,b.type,b.x,b.y,b.w,b.h,b.theme);
 }
 // Paired ornamental gate pillars and lintel drawn behind the walkable entry.
 for(const x of [304,416]){box(g,x-10,764,20,20,'#5e6558');box(g,x-9,760,18,8,'#b9b6a1');}
 box(g,308,757,104,5,'#92734c');box(g,304,752,112,6,'#355e55');box(g,317,748,86,5,'#7b9d84');
 for(const [x,y] of [[251,193],[469,193],[248,352],[472,352],[135,225],[585,225],[86,704],[634,704]])drawSettlementLantern(g,x,y,true);
 canvas=c;return c;
}
export function drawGuildHQBackground(ctx,z){if(z.id!==GUILD_HQ_ID)return false;const image=guildHQFloor();if(!image)return false;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(image,0,0,z.w,z.h);ctx.restore();return true;}
export function drawGuildHQLive(ctx,world){if(world.zone.id!==GUILD_HQ_ID||world.profile?._studioSandbox!==true)return;const v=world.guildHQVisual||{},now=v.now||0;ctx.save();ctx.scale(2,2);
 // Four beds, each plant uses three pixel foliage tones. State only changes at service operations/timer boundaries.
 for(const [i,p] of HQ_PLOTS.entries()){const plot=v.plots?.[i];if(!plot)continue;const ready=plot.ready<=now;for(let row=0;row<2;row++)for(let col=0;col<4;col++){const x=p.x-30+col*19,y=p.y-9+row*18;box(ctx,x,y+1,2,ready?8:4,'#30583d');box(ctx,x-4,y-2,7,4,ready?'#4b985b':'#72985d');box(ctx,x+1,y-5,5,4,'#a2ca78');if(ready){box(ctx,x-1,y-7,3,3,'#edd5a1');box(ctx,x,y-8,1,1,'#fff2c0');}}}
 const lvl=Math.max(0,Math.min(4,v.ward||0));if(lvl){const time=world.time||0,alpha=.5+.15*Math.sin(time*2);ctx.globalAlpha=alpha;ring(ctx,360,535,57,'#e0efa6',2);ring(ctx,360,535,26+Math.sin(time*1.7)*3,'#94dfcf',2);for(let i=0;i<6;i++){const a=i*TAU/6+time*.22,x=360+Math.cos(a)*47,y=535+Math.sin(a)*47;box(ctx,x-2,y-2,4,4,'#d7ffd0');}}
 ctx.restore();
}
