/* Hand-authored safe-zone layouts. World coordinates and navigation are kept separate
   from the original repeating village tile. Optional bespoke art uses one full map. */
const TAU=Math.PI*2;
export const SETTLEMENTS={
 city:{art:'map-city.png',seed:38011,ground:'#777e73',road:'#bbb69d',water:'#347e81',accent:'#e6b95c',
  sites:[['palace',300,100,172,82],['tower',80,85,66,62],['tower',520,85,66,62],['hall',117,235,94,62],['hall',483,235,94,62],['hall',107,487,94,65],['hall',493,487,94,65],['tower',65,629,64,56],['tower',535,629,64,56]],
  pools:[[104,157,62,40],[496,157,62,40],[109,574,66,36],[491,574,66,36]]},
 town:{art:'map-town.png',seed:23913,ground:'#678467',road:'#ba9b73',water:'#367e83',accent:'#e8bd83',
  sites:[['inn',180,128,112,68],['inn',420,128,112,68],['shop',145,233,75,50],['shop',455,233,75,50],['shop',130,484,80,49],['shop',470,484,80,49],['inn',191,595,108,60],['shop',408,597,90,52]],
  pools:[]},
 frontierCity:{art:'map-frontier-city.jpg',seed:51209,ground:'#6b8b65',road:'#c4b898',water:'#348b8d',accent:'#9be0bd',
  sites:[['hall',164,98,112,64],['hall',436,98,112,64],['hall',122,216,90,58],['tower',478,216,86,60],['hall',122,468,88,58],['shop',472,472,98,60],['tower',92,592,62,54],['tower',508,592,62,54]],
  pools:[[132,576,72,42],[456,574,72,42]]},
 spiritCity:{art:'map-spirit-city.jpg',seed:74119,ground:'#284f6e',road:'#e4e8f0',water:'#55c4c7',accent:'#ffe29b',
  sites:[['hall',174,96,118,66],['hall',426,96,118,66],['tower',84,96,64,58],['tower',516,96,64,58],['hall',118,228,96,62],['hall',482,228,96,62],['hall',112,482,92,60],['hall',488,482,92,60],['tower',74,622,64,54],['tower',526,622,64,54]],
  pools:[[108,162,64,38],[492,162,64,38],[122,576,68,36],[478,576,68,36]]},
 demonCity:{art:'map-demon-city.jpg',seed:91373,ground:'#2a232b',road:'#4b4048',water:'#b83e26',accent:'#ff8455',
  sites:[['hall',174,96,118,66],['hall',426,96,118,66],['tower',80,94,64,58],['tower',520,94,64,58],['hall',116,232,94,62],['hall',484,232,94,62],['hall',112,486,92,60],['hall',488,486,92,60],['tower',72,624,66,56],['tower',528,624,66,56]],
  pools:[[108,160,64,38],[492,160,64,38],[120,576,70,38],[480,576,70,38]]}
};
export function isSettlement(z){return !!SETTLEMENTS[z.id];}
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
function poly(g,p,c){g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill();}
function ell(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fill();}
function line(g,x1,y1,x2,y2,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();}
function stone(g,x,y,w,h,seed,colors){
 const r=rng(seed),bw=12,bh=8;
 box(g,x,y,w,h,colors[0]);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 for(let iy=0;iy<h;iy+=bh){for(let ix=-bw;ix<w;ix+=bw){const px=x+ix+(iy/bh%2)*6,py=y+iy;
   box(g,px+1,py+1,bw-1,bh-1,colors[1+Math.floor(r()*(colors.length-1))]);
   box(g,px+2,py+2,bw-3,1,'#ffffff16');box(g,px+1,py+bh-1,bw-1,1,'#0000001c');
   if(r()>.62)box(g,px+3+r()*4,py+3,2,1,'#453c3830');
 }}g.restore();
}
function planks(g,x,y,w,h,seed){
 const r=rng(seed);box(g,x-2,y-2,w+4,h+4,'#4c4338');
 for(let j=0;j<h;j+=5){box(g,x,y+j,w,4,['#b48b5b','#c49a66','#a97e52','#d1aa73'][Math.floor(r()*4)]);box(g,x+3,y+j+1,w-6,1,'#f4d3a42c');for(let k=8;k<w;k+=32)box(g,x+k+(j%3)*4,y+j,1,4,'#785539');}
 for(let k=0;k<w;k+=13){box(g,x+k,y,3,3,'#594b3e');box(g,x+k,y+h-3,3,3,'#594b3e');}
}
function foliage(g,x,y,rad,seed,willow=false){
 const r=rng(seed);
 ell(g,x+3,y+3,rad*.9,rad*.42,'#1a362e66');box(g,x-2,y-rad*.8,4,rad*.82,'#614734');box(g,x-1,y-rad*.65,1,rad*.6,'#b89159');
 const colors=willow?['#365e4d','#517e51','#79a267','#a1c171']:['#234c42','#3a6e54','#5e8d5a','#9bb66b'];
 for(let i=0;i<64;i++){const a=r()*TAU,d=Math.sqrt(r())*rad*.86,px=x+Math.cos(a)*d,py=y-rad*.85+Math.sin(a)*d*.69;
   const q=3+r()*rad*.17;ell(g,px,py,q,q*.74,colors[Math.floor(r()*4)]);box(g,px-1,py-1,1+r()*3,1,colors[3]);}
 if(willow)for(let i=0;i<7;i++){const xx=x+(i-3)*rad*.22;line(g,xx,y-rad*.85,xx+2,y-rad*.14,colors[1]);line(g,xx+1,y-rad*.72,xx+2,y-rad*.3,colors[2]);}
}
function lantern(g,x,y,gold=false){
 ell(g,x,y+4,7,3,'#26383466');box(g,x-1,y-15,2,18,'#584638');box(g,x-4,y-15,8,2,'#53352e');
 box(g,x-4,y-12,8,8,gold?'#ba8a38':'#993e30');box(g,x-3,y-11,6,6,gold?'#ffe2a0':'#ffc279');box(g,x-1,y-10,2,4,'#fff2bd');box(g,x-4,y-3,8,1,'#7b4732');
}
function roof(g,x,y,w,h,colors){
 const p=[ [x-w/2-8,y+h/2-6],[x-w/2+3,y+h/2-12],[x-w*.36,y-h*.5],[x+w*.36,y-h*.5],[x+w/2-3,y+h/2-12],[x+w/2+8,y+h/2-6],[x+w*.48,y+h/2+2],[x-w*.48,y+h/2+2]];
 poly(g,p,colors[0]);g.save();g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.clip();
 for(let j=0;j<h;j+=4){const yy=y-h/2+j;box(g,x-w/2-8,yy,w+16,3,colors[1+(Math.floor(j/4)%3)]);box(g,x-w/2-8,yy,w+16,1,'#ffffff16');for(let k=-w/2;k<w/2;k+=6){const xx=x+k;line(g,xx,yy,xx+(k/w)*1.8,yy+3,colors[0],.7);}}
 g.restore();line(g,x-w/2-8,y+h/2-6,x+w/2+8,y+h/2-6,colors[4],2);line(g,x-w*.36,y-h*.5,x+w*.36,y-h*.5,colors[4],3);
 for(const side of [-1,1]){poly(g,[[x+side*w/2,y+h/2-8],[x+side*(w/2+7),y+h/2-14],[x+side*(w/2+2),y+h/2+2]],colors[4]);}
}
function building(g,typ,x,y,w,h,city){
 const gold=city,roofTint=city?['#243f4a','#395560','#4b6670','#607b7e','#d2ac62']:typ==='shop'?['#604c37','#906946','#b68656','#c8a071','#e2bd85']:['#27494a','#376761','#4e7b6f','#638e79','#b99c63'];
 ell(g,x+7,y+6,w*.57,h*.3,'#222e3b48');
 stone(g,x-w/2-7,y-h*.26,w+14,h*.58,Math.floor(x*y),city?['#838778','#b6b2a0','#aaa995','#c7c3a9']:['#715c48','#957658','#ab8965','#baa37e']);
 box(g,x-w*.43,y-h*.45,w*.86,h*.61,city?'#d6c7a6':'#b59069');
 box(g,x-w*.45,y+h*.08,w*.9,5,city?'#676b63':'#73563c');
 const n=typ==='palace'?7:5;
 for(let j=0;j<n;j++){const xx=x-w*.40+j*w*.80/(n-1);
   box(g,xx-2,y-h*.30,4,h*.47,city?'#7e4637':'#604934');box(g,xx-1,y-h*.28,1,h*.42,city?'#c07b51':'#aa8053');
   if(j<n-1){const ww=w*.76/(n-1)-6;box(g,xx+5,y-h*.22,ww,h*.21,city?'#4e625f':'#443e35');
     for(let q=3;q<ww;q+=4)box(g,xx+5+q,y-h*.22,1,h*.21,city?'#b49870':'#c5a170');box(g,xx+5,y-h*.12,ww,1,'#e4bd8a');}
 }
 box(g,x-9,y-h*.27,18,h*.43,city?'#403d37':'#433c2e');box(g,x-1,y-h*.27,2,h*.43,city?'#c19a58':'#ac7b4c');
 for(let j=0;j<3;j++)box(g,x-15-j*3,y+h*.15+j*3,30+j*6,2,city?'#cbc7b4':'#d1ab7d');
 roof(g,x,y-h*.42,w,h*.72,roofTint);
 if(typ==='palace'||typ==='tower'||typ==='inn'){roof(g,x,y-h*.78,w*.65,h*.40,roofTint);if(city){ell(g,x,y-h*1.02,4,4,'#e7c778');box(g,x-1,y-h*1.09,2,7,'#eacb80');}}
 if(typ==='shop'){const yy=y+h*.06;poly(g,[[x-w*.43,yy-3],[x+w*.43,yy-3],[x+w*.49,yy+9],[x-w*.49,yy+9]],'#a26043');for(let k=-w*.4;k<w*.4;k+=13)box(g,x+k,yy,6,8,'#debc8a');box(g,x-w*.49,yy+9,w*.98,2,'#79543c');}
 for(const side of [-1,1])lantern(g,x+side*w*.41,y+h*.17,gold);
}
function pool(g,x,y,rx,ry,seed,city){
 const r=rng(seed);
 ell(g,x,y+3,rx+5,ry+5,city?'#666f64':'#4e6555');ell(g,x,y,rx+3,ry+3,city?'#b5b8a0':'#a0a078');
 ell(g,x,y,rx,ry,'#387a80');ell(g,x,y-2,rx*.90,ry*.89,'#438d91');
 for(let i=0;i<70;i++){const a=r()*TAU,rr=Math.sqrt(r())*.84,xx=x+Math.cos(a)*rx*rr,yy=y+Math.sin(a)*ry*rr;box(g,xx,yy,2+r()*6,1,i%2?'#a6d4c15a':'#2467726b');}
 for(let i=0;i<7;i++){const a=i*TAU/7+seed,xx=x+Math.cos(a)*rx*.66,yy=y+Math.sin(a)*ry*.66;ell(g,xx,yy,6,3,'#689f72');ell(g,xx,yy-1,3,2,'#eaa2a1');box(g,xx,yy-2,1,1,'#fff0be');}
}
function drawWater(g,seed,x0,x1){
 const r=rng(seed);box(g,x0,0,x1-x0,700,'#2f6d79');
 for(let y=0;y<700;y+=4){const v=Math.sin(y*.034)*5;box(g,x0+13+v,y,x1-x0-26,4,'#3d8990');}
 for(let i=0;i<310;i++){const x=x0+r()*(x1-x0-7),y=r()*700;box(g,x,y,3+r()*8,1,i%3?'#85bcb75e':'#1e58647e');}
}
function boat(g,x,y,ang=0){
 g.save();g.translate(x,y);g.rotate(ang);ell(g,1,3,8,22,'#214e5e88');poly(g,[[0,-23],[-8,-13],[-8,15],[0,23],[8,15],[8,-13]],'#4e3e33');poly(g,[[0,-19],[-5,-11],[-5,13],[0,18],[5,13],[5,-11]],'#af8557');for(let i=-11;i<12;i+=5)box(g,-5,i,10,1,'#74543b');box(g,-7,-8,14,14,'#dbc398');box(g,-5,-6,10,10,'#b39872');g.restore();
}
function cityDecor(g){
 const p=['#777c70','#a5a99a','#b0b2a1','#8e9681'];
 stone(g,34,30,532,640,281,p);
 const road=['#94998c','#c4c4b0','#b3b7a4','#d1cdb6'];
 stone(g,245,30,110,640,82,road);stone(g,25,315,550,73,82,road);stone(g,195,252,210,211,92,road);
 for(const [x,y,rx,ry] of SETTLEMENTS.city.pools)pool(g,x,y,rx,ry,x+y,true);
 for(let y=38;y<675;y+=17)if(y<300||y>402){for(const x of [32,555]){box(g,x,y,13,16,'#5b6763');box(g,x,y,13,4,'#b2b1a0');box(g,x+3,y-3,7,5,'#899285');}}
 for(let x=35;x<565;x+=16){if(x>244&&x<355)continue;for(const y of [31,662]){box(g,x,y,14,12,'#5c6964');box(g,x,y-3,14,4,'#b9bba8');box(g,x+3,y-8,8,5,'#7f8b7d');}}
 for(let i=0;i<10;i++){const y=186+i*35;for(const x of [215,385])if(y<257||y>454)lantern(g,x,y,true);}
 for(const [x,y] of [[184,155],[416,155],[179,284],[421,284],[170,447],[430,447],[180,562],[420,562]])foliage(g,x,y,17,x*y);
 // Distinct civic plaza, stone inlay and an uncluttered centre.
 g.strokeStyle='#b08c47';g.lineWidth=2;g.strokeRect(207,265,186,181);g.strokeStyle='#e1d5a9';g.strokeRect(212,270,176,171);
 for(let j=0;j<4;j++){const xx=220+j*53;for(const y of [272,437]){poly(g,[[xx,y-4],[xx+4,y],[xx,y+4],[xx-4,y]],'#b3975b');}}
}
function townDecor(g){
 // Side rivers and walkable bridges. A single riverfront layout, no mirrored repetition.
 drawWater(g,192,0,102);drawWater(g,293,496,600);
 for(let y=0;y<700;y+=4){const d=8*Math.sin(y*.035);box(g,88+d,y,15,4,'#727b62');box(g,101+d,y,6,4,'#a9a77d');box(g,489+d,y,15,4,'#727b62');box(g,484+d,y,6,4,'#a9a77d');}
 const road=['#937b5f','#bca283','#c7ac86','#b09a7b'];
 stone(g,254,0,92,700,299,road);stone(g,100,282,400,66,201,road);stone(g,190,253,220,211,182,road);
 planks(g,0,282,110,62,154);planks(g,490,282,110,62,96);
 planks(g,53,457,77,38,112);planks(g,39,540,91,30,112);planks(g,476,124,82,31,319);
 boat(g,33,484,.05);boat(g,28,570,-.08);boat(g,563,172,.16);boat(g,565,470,-.15);
 for(const [x,y] of [[119,160],[478,161],[118,300],[478,300],[127,412],[471,423],[144,554],[456,550],[217,630],[385,633]])foliage(g,x,y,20,x*y,true);
 for(const [x,y] of [[181,315],[419,315],[186,390],[413,391],[242,180],[358,180],[240,527],[362,526]])lantern(g,x,y,false);
 const r=rng(333);
 for(const [x,y] of [[155,285],[451,289],[161,426],[452,428],[238,550],[362,550]]){
   ell(g,x,y+5,15,7,'#23382f66');
   for(let j=0;j<4;j++){const xx=x-12+(j%2)*12,yy=y-6+Math.floor(j/2)*9;
    box(g,xx,yy,11,9,'#805638');box(g,xx+1,yy+1,9,7,['#bd9763','#d1b17b','#c89a66'][Math.floor(r()*3)]);line(g,xx+1,yy+7,xx+9,yy+1,'#987247');}
 }
}
function spiritCityDecor(g){
 const r=rng(74119);
 // Luminous celestial cloud sea surrounding floating marble citadel
 box(g,0,0,600,700,'#1f3f63');
 for(let i=0;i<95;i++){
  const cx=r()*600,cy=r()*700,rx=28+r()*58,ry=14+r()*24;
  ell(g,cx,cy,rx,ry,i%3?'#4e7eaa4a':'#b8daf52e');
 }
 // Floating white marble island terrace
 stone(g,36,28,528,644,741,['#98a8ba','#d7e0eb','#e8edf5','#c3d0df']);
 const road=['#b3c2d4','#eef2f8','#dde5ef','#f8f6ec'];
 stone(g,244,24,112,652,742,road);stone(g,24,312,552,76,743,road);
 stone(g,190,248,220,214,744,road);
 // Glowing jade spirit pools with white lotus blossoms
 for(const [x,y,rx,ry] of SETTLEMENTS.spiritCity.pools){
  ell(g,x,y+3,rx+6,ry+6,'#6786a3');ell(g,x,y,rx+3,ry+3,'#eef2f8');
  ell(g,x,y,rx,ry,'#2e8e9d');ell(g,x,y-2,rx*.88,ry*.86,'#55c4c7');
  for(let i=0;i<50;i++){const a=r()*TAU,rr=Math.sqrt(r())*.82;box(g,x+Math.cos(a)*rx*rr,y+Math.sin(a)*ry*rr,2+r()*5,1,'#d4fff666');}
  for(let i=0;i<6;i++){const a=i*TAU/6+x*.1,lx=x+Math.cos(a)*rx*.62,ly=y+Math.sin(a)*ry*.62;ell(g,lx,ly,5.5,2.8,'#7ad0b3');ell(g,lx,ly-1,3,2,'#fff7fb');box(g,lx,ly-2,1,1,'#ffd778');}
 }
 // Celestial marble balustrades & gold corner finials
 for(let y=36;y<670;y+=16)if(y<300||y>402){for(const x of [30,558]){box(g,x,y,12,14,'#a9b9ca');box(g,x,y,12,4,'#f1f4f9');box(g,x+3,y-2,6,4,'#d9c083');}}
 for(let x=36;x<564;x+=16){if(x>242&&x<358)continue;for(const y of [28,660]){box(g,x,y,14,12,'#a9b9ca');box(g,x,y-2,14,4,'#f1f4f9');box(g,x+3,y-6,8,4,'#e3c87e');}}
 // Central celestial bagua plaza inlay
 g.save();g.strokeStyle='#d4ad58';g.lineWidth=2.5;
 g.beginPath();g.arc(300,350,74,0,TAU);g.stroke();
 g.strokeStyle='#88d7e8';g.lineWidth=1.5;g.beginPath();g.arc(300,350,58,0,TAU);g.stroke();
 g.strokeStyle='#f3dfa1';g.lineWidth=1.5;
 for(let i=0;i<8;i++){const a=i*TAU/8;line(g,300+Math.cos(a)*26,350+Math.sin(a)*26,300+Math.cos(a)*72,350+Math.sin(a)*72,'#d4ad5899',1.4);}
 ell(g,300,350,22,22,'#e8f3f8');ell(g,300,350,11,11,'#53b6cc');ell(g,300,350,4,4,'#ffe8a3');
 g.restore();
 // Corner lotus basins, peach blossoms & golden lanterns framing central plaza right at spawn
 for(const [lx,ly] of [[226,282],[374,282],[226,418],[374,418]]){
  ell(g,lx,ly+2,19,12,'#8298b0');ell(g,lx,ly,16,10,'#f2f6fb');
  ell(g,lx,ly,13.5,8,'#3da7b3');ell(g,lx,ly-1,11,6.2,'#75e5e8');
  ell(g,lx-4,ly,4.2,2.1,'#7ad0b3');ell(g,lx+4,ly-1,3.2,2.1,'#fff7fb');
  lantern(g,lx+(lx<300?-18:18),ly+8,true);
 }
 // Immortal peach-blossom & silver-willow trees
 for(const [x,y] of [[186,154],[414,154],[182,282],[418,282],[178,448],[422,448],[186,562],[414,562],[204,350],[396,350]]){
  ell(g,x+2,y+3,14,6,'#314e6b55');box(g,x-2,y-14,4,15,'#755a56');
  const cols=x<250||x>350?['#e59db4','#f6b9cc','#ffd7e3','#fff3f6']:['#7bb8c2','#a2d4dc','#cfecef','#f2ffff'];
  for(let i=0;i<42;i++){const a=r()*TAU,d=Math.sqrt(r())*14;ell(g,x+Math.cos(a)*d,y-15+Math.sin(a)*d*.7,3+r()*3,2.4+r()*2,cols[Math.floor(r()*4)]);}
 }
 for(let i=0;i<8;i++){const y=184+i*42;for(const x of [216,384])if(y<252||y>454)lantern(g,x,y,true);}
}
function demonCityDecor(g){
 const r=rng(91373);
 // Scorched obsidian abyssal ground outside demon citadel ramparts
 box(g,0,0,600,700,'#130c15');
 for(let i=0;i<220;i++)box(g,r()*600,r()*700,3+r()*12,2+r()*4,i%4?'#2a182666':'#7520184a');
 // Twin raging blood-lava rivers & moats outside the ramparts
 for(const [x0,w] of [[0,30],[570,30]]){
  box(g,x0,0,w,700,'#631410');
  for(let y=0;y<700;y+=5){
   const d=Math.sin(y*.04)*3;
   box(g,x0+3+d,y,w-6,4,y%10?'#c83c1c':'#ff8a38');
   if(y%20===0)box(g,x0+8-d,y+1,6,2,'#ffd275');
  }
 }
 // Obsidian basalt stronghold floor with subtle purple-crimson tint
 stone(g,32,28,536,644,913,['#1c141f','#2e2230','#392a38','#261c28']);
 // Glowing subterranean magma fissures radiating around the citadel
 g.save();
 for(let i=0;i<18;i++){
  const sx=50+r()*500,sy=40+r()*620,ex=sx+(r()-.5)*65,ey=sy+(r()-.5)*65;
  if(sx>235&&sx<365&&sy>260&&sy<430)continue;
  line(g,sx,sy,ex,ey,'#7e1f1688',3);line(g,sx,sy,ex,ey,'#ff6b35aa',1.1);
 }
 g.restore();
 // Dark ash-slate grand avenues
 const road=['#2d222c','#483844','#55434f','#3d2f3b'];
 stone(g,244,24,112,652,914,road);stone(g,24,312,552,76,915,road);
 stone(g,186,246,228,220,916,road);
 // Bone-and-iron arched bridges crossing outer lava moats
 planks(g,0,318,46,64,917);planks(g,554,318,46,64,918);
 // Blood-lava pools (north) & abyssal violet spirit pools (south)
 for(const [i,[x,y,rx,ry]] of SETTLEMENTS.demonCity.pools.entries()){
  const lava=i<2;
  ell(g,x,y+3,rx+7,ry+7,'#120a13');ell(g,x,y,rx+4,ry+4,'#7a4c3e');
  ell(g,x,y,rx,ry,lava?'#7d1c12':'#301645');
  ell(g,x,y-2,rx*.86,ry*.84,lava?'#d6421d':'#692e94');
  for(let j=0;j<55;j++){const a=r()*TAU,rr=Math.sqrt(r())*.8;box(g,x+Math.cos(a)*rx*rr,y+Math.sin(a)*ry*rr,2+r()*6,1.3,lava?'#ffba5c99':'#e09eff80');}
 }
 // Spiked obsidian basalt walls with crimson iron finials
 for(let y=34;y<670;y+=17)if(y<300||y>402){for(const x of [28,558]){box(g,x,y,14,15,'#19111d');box(g,x,y,14,4,'#694748');box(g,x+4,y-5,6,6,'#b3362e');box(g,x+6,y-7,2,3,'#ff7f50');}}
 for(let x=34;x<566;x+=16){if(x>242&&x<358)continue;for(const y of [26,660]){box(g,x,y,14,13,'#19111d');box(g,x,y-2,14,4,'#694748');box(g,x+4,y-8,6,7,'#c43b30');}}
 // Central Blood-Moon summoning sigil plaza (clearly visible at spawn!)
 g.save();
 ell(g,300,355,86,86,'#1f0e1b');
 g.strokeStyle='#b8322a';g.lineWidth=3;
 g.beginPath();g.arc(300,355,82,0,TAU);g.stroke();
 g.strokeStyle='#e8b366';g.lineWidth=2;
 g.beginPath();g.arc(300,355,70,0,TAU);g.stroke();
 g.strokeStyle='#9d4dffbb';g.lineWidth=1.8;
 g.beginPath();g.arc(300,355,54,0,TAU);g.stroke();
 for(let i=0;i<6;i++){
  const a=i*TAU/6,b=((i+2)%6)*TAU/6;
  line(g,300+Math.cos(a)*68,355+Math.sin(a)*68,300+Math.cos(b)*68,355+Math.sin(b)*68,'#ff6038aa',1.8);
 }
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  ell(g,300+Math.cos(a)*76,355+Math.sin(a)*76,2.2,2.2,i%2?'#ffd275':'#ff5a3d');
 }
 ell(g,300,355,20,20,'#3b1220');ell(g,300,355,11,11,'#a82632');ell(g,300,355,5,5,'#ffab52');
 g.restore();
 // 4 skull-brazier altars, bone pillars & crimson war banners around the plaza corners
 for(const [lx,ly] of [[218,274],[382,274],[218,434],[382,434]]){
  ell(g,lx,ly+3,20,13,'#120811');ell(g,lx,ly,17,11,'#7c5646');
  ell(g,lx,ly,14,8.5,'#8d1f15');ell(g,lx,ly-1,10.5,6,'#f25d24');
  ell(g,lx,ly-1,5,2.8,'#ffcf66');
  // Bone-white demon pillar
  box(g,lx+(lx<300?-22:16),ly-14,6,20,'#bfb3a0');
  box(g,lx+(lx<300?-23:15),ly-16,8,3,'#e6dccb');
  // Tattered crimson war banner
  box(g,lx+(lx<300?-28:22),ly-10,4,14,'#a81e2c');
  box(g,lx+(lx<300?-28:22),ly+3,2,4,'#d9a552');
  lantern(g,lx+(lx<300?-12:12),ly+10,false);
 }
 // Gnarled dark trees with glowing magenta-crimson blood blossoms
 for(const [x,y] of [[184,156],[416,156],[178,280],[422,280],[176,450],[424,450],[184,562],[416,562],[196,355],[404,355]]){
  ell(g,x+2,y+3,16,7,'#0e071199');box(g,x-3,y-17,6,18,'#2e1b22');
  const cols=['#4c122a','#8d1f44','#d43a62','#ff7c98'];
  for(let i=0;i<48;i++){const a=r()*TAU,d=Math.sqrt(r())*16;ell(g,x+Math.cos(a)*d,y-18+Math.sin(a)*d*.72,3.2+r()*3.2,2.4+r()*2.2,cols[Math.floor(r()*4)]);}
 }
 // Purple & ember lanterns lining the main avenues
 for(let i=0;i<8;i++){
  const y=182+i*42;
  for(const x of [214,386])if(y<248||y>458){
   box(g,x-1,y-15,2,18,'#3d2b36');
   box(g,x-4,y-12,8,8,i%2?'#8f2d3a':'#61248f');
   box(g,x-3,y-11,6,6,i%2?'#ffad66':'#dca3ff');
  }
 }
}
function frontierCityDecor(g){
 const p=['#557054','#729269','#678560','#819d70'];
 stone(g,34,30,532,640,512,p);
 const road=['#9a9379','#cac2a3','#bdb496','#d6ceb1'];
 stone(g,246,24,108,652,513,road);stone(g,24,312,552,72,514,road);
 stone(g,194,250,212,206,515,road);
 for(const [x,y,rx,ry] of SETTLEMENTS.frontierCity.pools)pool(g,x,y,rx,ry,x+y,false);
 for(let y=38;y<670;y+=17)if(y<298||y>398){for(const x of [30,556]){box(g,x,y,14,15,'#576659');box(g,x,y,14,4,'#acb39c');}}
 for(const [x,y] of [[186,154],[414,154],[182,282],[418,282],[178,448],[422,448],[184,562],[416,562]])foliage(g,x,y,18,x*y,true);
 for(let i=0;i<8;i++){const y=186+i*42;for(const x of [216,384])if(y<252||y>450)lantern(g,x,y,true);}
 g.strokeStyle='#4d9f85';g.lineWidth=2.5;g.beginPath();g.arc(300,350,64,0,TAU);g.stroke();
 g.strokeStyle='#e1c06f';g.lineWidth=2;g.beginPath();g.arc(300,350,42,0,TAU);g.stroke();
}
function themedBuilding(g,typ,x,y,w,h,theme){
 const roofTint=theme==='spirit'?['#1f4362','#31648c','#4986ad','#79b3cc','#f0cf7b']
  :theme==='demon'?['#23171d','#3e222b','#5e2b33','#87363a','#d78d56']
  :['#214b46','#2f6c5e','#448872','#62a384','#d8b366'];
 const wall=theme==='spirit'?'#edf1f8':theme==='demon'?'#4a3b42':'#d5c8a7';
 const baseC=theme==='spirit'?['#8f9fb4','#cdd8e6','#dce4ee','#eef2f7']:theme==='demon'?['#211b22','#3c313b','#4b3d46','#312732']:['#6b7862','#97a189','#a7b197','#869179'];
 ell(g,x+7,y+6,w*.57,h*.3,'#141d2658');
 stone(g,x-w/2-7,y-h*.26,w+14,h*.58,Math.floor(x*y),baseC);
 box(g,x-w*.43,y-h*.45,w*.86,h*.61,wall);
 box(g,x-w*.45,y+h*.08,w*.9,5,theme==='spirit'?'#8a9eb5':theme==='demon'?'#281e24':'#5b6455');
 const n=typ==='palace'?7:5;
 for(let j=0;j<n;j++){
  const xx=x-w*.40+j*w*.80/(n-1);
  box(g,xx-2,y-h*.30,4,h*.47,theme==='spirit'?'#b58b4e':theme==='demon'?'#6e2c26':'#6c4832');
  if(j<n-1){const ww=w*.76/(n-1)-6;box(g,xx+5,y-h*.22,ww,h*.21,theme==='spirit'?'#3e637f':theme==='demon'?'#2d1a24':'#3d524c');box(g,xx+5,y-h*.12,ww,1,theme==='demon'?'#c96a48':'#e4bd8a');}
 }
 box(g,x-9,y-h*.27,18,h*.43,theme==='demon'?'#241418':'#3d3c37');
 roof(g,x,y-h*.42,w,h*.72,roofTint);
 if(typ==='palace'||typ==='tower'){roof(g,x,y-h*.78,w*.65,h*.40,roofTint);ell(g,x,y-h*1.02,4,4,theme==='demon'?'#ff784c':'#f4d482');}
 for(const side of [-1,1])lantern(g,x+side*w*.41,y+h*.17,theme!=='demon');
}
// Reuse original settlement pixel-art primitives for the independent guild map.
export {themedBuilding as drawSettlementBuilding,stone as drawSettlementStone,pool as drawSettlementPool,lantern as drawSettlementLantern};
export function buildSettlementBackground(z,img=null){
 const spec=SETTLEMENTS[z.id],bg=document.createElement('canvas');bg.width=z.w;bg.height=z.h;
 const g=bg.getContext('2d');g.imageSmoothingEnabled=false;
 if(img){g.drawImage(img,0,0,z.w,z.h);return bg;}
 const low=document.createElement('canvas');low.width=600;low.height=700;const l=low.getContext('2d');l.imageSmoothingEnabled=false;
 const r=rng(spec.seed);
 box(l,0,0,600,700,spec.ground);
 for(let i=0;i<14000;i++)box(l,r()*600,r()*700,1+r()*3,1+r()*2,i%3?'#eacb8c14':'#131c2026');
 if(z.id==='city')cityDecor(l);
 else if(z.id==='town')townDecor(l);
 else if(z.id==='frontierCity')frontierCityDecor(l);
 else if(z.id==='spiritCity')spiritCityDecor(l);
 else if(z.id==='demonCity')demonCityDecor(l);
 if(z.id==='city'||z.id==='town'){
  for(const [typ,x,y,w,h] of spec.sites)building(l,typ,x,y,w,h,z.id==='city');
 } else {
  const theme=z.id==='spiritCity'?'spirit':z.id==='demonCity'?'demon':'frontier';
  for(const [typ,x,y,w,h] of spec.sites)themedBuilding(l,typ,x,y,w,h,theme);
 }
 g.drawImage(low,0,0,z.w,z.h);return bg;
}
// Rectangles are turned into overlapping circular navigation blockers to share the existing A* navigator.
function blockRect(result,x1,y1,x2,y2,scaleX,scaleY,kind='building',flyPassable=false){
 const w=x2-x1,h=y2-y1,rad=Math.max(9,Math.min(26,Math.min(w,h)*.52)),nx=Math.max(1,Math.ceil(w/(rad*1.3))),ny=Math.max(1,Math.ceil(h/(rad*1.3)));
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)result.push({x:(x1+(i+.5)*w/nx)*scaleX,y:(y1+(j+.5)*h/ny)*scaleY,r:rad*Math.min(scaleX,scaleY),kind,flyPassable});
}

// Collision silhouettes measured against the two full-map illustrations (600×700 reference).
// Leave all four avenues/gates and service plaza unobstructed.
const AUTHORED_BLOCKS={
 city:[
  [12,6,26,326],[12,374,26,687],[574,6,588,326],[574,374,588,687],
  [40,14,259,77],[341,14,560,77],[166,12,434,82],
  [35,82,152,137],[448,82,565,137],
  [28,141,258,166],[342,141,572,166],
  [34,174,193,278],[407,174,566,278],
  [46,282,147,318],[453,282,554,318],
  [34,379,146,455],[454,379,566,455],
  [32,466,105,606],[495,466,568,606],
  [111,476,229,574],[371,476,489,574],
  [34,617,250,650],[350,617,566,650],[28,656,239,690],[361,656,572,690]
 ],
 town:[
  [0,0,37,182],[0,182,51,275],[0,347,48,518],[0,528,91,616],[0,619,205,700],
  [563,0,600,182],[552,182,600,275],[552,347,600,540],[532,543,600,619],[395,622,600,700],
  [62,61,241,171],[360,61,538,171],
  [78,201,184,280],[204,190,254,232],
  [416,201,522,280],[346,190,397,232],
  [108,340,163,370],[437,340,492,370],
  [163,376,249,424],[351,376,437,424],
  [83,403,249,513],[428,403,526,462],
  [81,525,140,570],[183,543,237,596],
  [399,476,501,542],[350,540,397,598],[465,561,526,608],
  [150,635,240,683],[360,635,450,683]
 ],
 frontierCity:[
  [0,0,48,268],[0,362,48,700],[552,0,600,268],[552,362,600,700],
  [44,0,256,82],[344,0,556,82],[44,618,256,700],[344,618,556,700],
  [76,120,218,248],[392,130,516,264],
  [82,390,224,522],[376,396,522,520],
  [124,548,248,616],[352,548,476,616]
 ],
 demonCity:[
  // Outer obsidian walls (keep N/S/E/W gates & avenues open)
  [0,0,252,110],[348,0,600,110],
  [0,0,52,272],[0,366,52,700],
  [548,0,600,272],[548,366,600,700],
  [0,602,248,700],[352,602,600,700],
  // NW: Ma Sư Điện (demon cult hall)
  [52,110,252,258],
  // NE: Độc Dược Các (alchemy pavilion & garden beds)
  [352,112,548,258],
  // SW: Hắc Thị outer wall/corner stalls + inner lava strip
  [52,374,180,418],[56,524,186,604],
  // SE: Huyết Lô Rèn (volcanic demon forge) & magma pool
  [364,394,548,546],[372,546,512,604]
 ],
 spiritCity:[
  // Outer white-marble walls & floating cloud cliffs (keep N/S/E/W gates & avenues open)
  [0,0,252,118],[348,0,600,118],
  [0,0,50,278],[0,368,50,700],
  [550,0,600,278],[550,368,600,700],
  [0,590,248,700],[352,590,600,700],
  // NW: Tinh Đài Tiên Điện (multi-tiered sapphire hall)
  [52,126,232,262],
  // NE: Bạch Liên Tiên Dược Các (alchemy pavilion & upper stream)
  [366,126,548,266],
  // Southern twin turquoise lotus ponds (inside curved walls)
  [124,520,244,586],[356,520,476,586],
  // SE: Star-forge furnace corner (keep open courtyard & anvil approachable)
  [448,404,548,480]
 ]
};

export function settlementObstacles(z,illustrated=false){
 const spec=SETTLEMENTS[z.id],a=[],sx=z.w/600,sy=z.h/700;
 const block=(x1,y1,x2,y2,kind='building',flyPassable=false)=>blockRect(a,x1,y1,x2,y2,sx,sy,kind,flyPassable);
 if(illustrated && AUTHORED_BLOCKS[z.id]){for(const [i,b] of AUTHORED_BLOCKS[z.id].entries()){
  // The waterfront strips are low terrain, not the settlement's central buildings.
  const wet=z.id==='town'&&i<10;
  block(...b,wet?'water':'building',wet);
 }
  const waterAreas=z.id==='city'?[[55,216,188,273],[409,216,543,273],[132,518,182,572],[382,510,476,566]]:z.id==='town'?[[408,485,476,535]]:z.id==='demonCity'?[[56,524,186,604],[372,546,512,604]]:z.id==='spiritCity'?[[124,520,244,586],[356,520,476,586]]:[];
  for(const o of a)if(waterAreas.some(([x1,y1,x2,y2])=>o.x/sx>x1&&o.x/sx<x2&&o.y/sy>y1&&o.y/sy<y2)){
   o.kind='water';o.flyPassable=true;
  }
 }
 else {
  for(const [,x,y,w,h] of spec.sites)block(x-w*.43,y-h*.52,x+w*.43,y+h*.17);
  for(const [x,y,rx,ry] of spec.pools)block(x-rx*.82,y-ry*.78,x+rx*.82,y+ry*.78,'water',true);
  if(z.id==='town'){block(0,0,92,265,'water',true);block(0,355,92,700,'water',true);block(508,0,600,265,'water',true);block(508,355,600,700,'water',true);}
  else{block(24,22,245,45);block(355,22,576,45);block(24,652,245,678);block(355,652,576,678);block(20,25,40,302);block(20,401,40,676);block(560,25,580,302);block(560,401,580,676);}
 }
 const important=[z.spawn,...z.npcs,...z.portals,...z.props.filter(p=>p.kind==='herb'||p.kind==='portal')];
 return a.filter(o=>!important.some(p=>Math.hypot(o.x-p.x,o.y-p.y)<o.r+45));
}

// Small water ripples & atmospheric particles provide life without obscuring streets.
const WATER_POINTS={
 city:[[110,238],[144,243],[474,239],[506,251],[170,530],[442,549]],
 town:[[17,135],[40,231],[16,384],[29,458],[28,627],[166,666],[576,133],[569,230],[579,390],[562,578],[428,667],[445,501]],
 frontierCity:[[182,566],[214,578],[392,562],[448,574],[372,188],[194,432]],
 spiritCity:[[182,556],[416,556],[462,258],[114,274],[228,452]],
 demonCity:[[182,584],[410,584],[118,546],[470,566]]
};
export function drawSettlementAmbient(g,z,time,illustrated){
 const points=WATER_POINTS[z.id];if(!points)return;
 if(!illustrated && (z.id==='city'||z.id==='town'))return;
 const sx=z.w/600,sy=z.h/700;
 g.save();g.lineCap='round';
 const rippleColor=z.id==='demonCity'?'#ffaa66':z.id==='spiritCity'?'#dffeff':'#b6fbeb';
 for(let i=0;i<points.length;i++){const [x,y]=points[i],p=(time*.28+i*.173)%1,fade=Math.sin(Math.PI*p),xx=(x+Math.sin(i*1.7+time*.27)*2)*sx,yy=y*sy;
  g.globalAlpha=fade*.46;g.strokeStyle=rippleColor;g.lineWidth=1.1;g.beginPath();g.ellipse(xx,yy,(1+p*7)*sx,(.5+p*1.8)*sy,0,0,TAU);g.stroke();
 }
 if(z.id==='demonCity'||z.id==='spiritCity'||z.id==='frontierCity'){
  const count=16,col=z.id==='demonCity'?'#ff8652':z.id==='spiritCity'?'#fff1b8':'#ffe5ea';
  for(let i=0;i<count;i++){
   const px=((i*97+time*(z.id==='demonCity'?8:14))%600)*sx;
   const py=((i*131-time*(z.id==='demonCity'?24:10)+7000)%700)*sy;
   g.globalAlpha=.35+Math.sin(time*2+i)*.22;
   g.fillStyle=col;g.beginPath();g.arc(px,py,z.id==='spiritCity'?2.4:2,0,TAU);g.fill();
  }
 }
 g.restore();
}
