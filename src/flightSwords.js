import {baoSprite} from './baoCac.js';
// Ten immortal swords. Legacy IDs and combat stats remain unchanged.
export const FLIGHT_SWORDS = {
  fox:    { core:'#edfff0', edge:'#4ee7a9', dark:'#146452', gold:'#e8dc88', shape:'jade',   width:105, effect:'Thanh Diệp Lưu Quang', detail:'Lá linh ngọc, phù văn Mộc hệ và dải gió lục bảo.' },
  wolf:   { core:'#f2fcff', edge:'#82dbff', dark:'#3150a3', gold:'#c6eeff', shape:'frost',  width:111, effect:'Hàn Vân Băng Tinh', detail:'Tinh thể băng, hoa tuyết và màn sương lam.' },
  qilin:  { core:'#fff6b5', edge:'#ff814a', dark:'#a32d25', gold:'#ffe08b', shape:'flame',  width:117, effect:'Xích Diễm Phượng Vũ', detail:'Dải hỏa diễm uốn lượn, lông lửa và tàn tro vàng.' },
  dragon: { core:'#f8eaff', edge:'#a48aff', dark:'#55338d', gold:'#c5bcff', shape:'storm',  width:121, effect:'Cửu Tiêu Lôi Động', detail:'Song mạch tử điện, lôi phù và tia sét phân nhánh.' },
  solar:  { core:'#fffde2', edge:'#ffcf55', dark:'#98621e', gold:'#fff2a1', shape:'solar',  width:129, effect:'Kim Dương Thần Luân', detail:'Nhật luân, tiểu kiếm kim quang và ánh sáng hội tụ.' },
  void:   { core:'#c2ffff', edge:'#8b6aff', dark:'#251d48', gold:'#cde9ef', shape:'void',   width:136, effect:'U Minh Hồn Hỏa', detail:'U hỏa lam tím và hồn ảnh lơ lửng.' },
  taiat:  { core:'#f2ffff', edge:'#9dcffa', dark:'#35516a', gold:'#c6f6e8', shape:'moon',   width:139, effect:'Thái Ất Nguyệt Khí', detail:'Nguyệt cung bạc lam và luồng kiếm khí ngọc.' },
  huyetsat:{core:'#ffd2ae', edge:'#e7444f', dark:'#6a1b2f', gold:'#a7a9b5', shape:'cleaver',width:146, effect:'Huyết Sát Trảm Ảnh', detail:'Trảm ảnh màu huyết thiết và vệt ma hỏa.' },
  langvan:{ core:'#ffffe8', edge:'#ffe19c', dark:'#7584ac', gold:'#abdcff', shape:'celestial',width:150,effect:'Cửu Thiên Tinh Lưu', detail:'Tinh quang trắng kim, cánh thiên vũ và sao bốn cánh.' },
  quynguyen:{core:'#ffefbb', edge:'#70e5b0', dark:'#715229', gold:'#fcd47b', shape:'chaos',width:156,effect:'Quy Nguyên Vạn Kiếm Trận',detail:'Bốn linh kiếm xoay quanh cổ kiếm cùng vòng phù văn ngũ sắc.' }
};
export const flightSpec=id=>FLIGHT_SWORDS[id]||FLIGHT_SWORDS.fox;
const IDS=Object.keys(FLIGHT_SWORDS), bladeCache=new Map(), artCache=new Map();
export const FLIGHT_ASSET_DIR='assets/flight-swords-v38';
export const FLIGHT_ATLAS_COLUMNS=5, FLIGHT_ATLAS_ROWS=2, FLIGHT_TILE_SIZE=48;
export const MAX_FLIGHT_TRAILS=10;
const TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const flightTier=lv=>lv>=8?3:lv>=4?2:1;
export const FLIGHT_TIER_NAMES=['','Linh Quang','Ngưng Linh','Thần Quang'];
let atlas=null,effectAtlas=null,artworkVersion=0;
export const flightArtworkVersion=()=>artworkVersion;
export const flightArtworkReady=()=>artworkVersion>0;
export function preloadFlightSwordAtlas(){
  if(typeof Image!=='function')return;
  if(!atlas){atlas=new Image();atlas.onload=()=>{artworkVersion++;artCache.clear();};atlas.onerror=()=>{atlas=null;};atlas.src=`${FLIGHT_ASSET_DIR}/flight-icons-5x2.png`;}
  if(!effectAtlas){effectAtlas=new Image();effectAtlas.onerror=()=>{effectAtlas=null;};effectAtlas.src=`${FLIGHT_ASSET_DIR}/flight-effects-5x2.png`;}
}
preloadFlightSwordAtlas();
export function flightAtlasRect(id,w,h){
  const i=Math.max(0,IDS.indexOf(id)), col=i%FLIGHT_ATLAS_COLUMNS,row=Math.floor(i/FLIGHT_ATLAS_COLUMNS);
  const x=Math.round(w*col/FLIGHT_ATLAS_COLUMNS),y=Math.round(h*row/FLIGHT_ATLAS_ROWS);
  return {x,y,w:Math.round(w*(col+1)/FLIGHT_ATLAS_COLUMNS)-x,h:Math.round(h*(row+1)/FLIGHT_ATLAS_ROWS)-y};
}
function atlasBlade(id){
  if(!artworkVersion||!atlas?.naturalWidth)return null;
  if(artCache.has(id))return artCache.get(id);
  const r=flightAtlasRect(id,atlas.naturalWidth,atlas.naturalHeight);
  const c=document.createElement('canvas');c.width=r.w;c.height=r.h;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(atlas,r.x,r.y,r.w,r.h,0,0,r.w,r.h);
  artCache.set(id,c);return c;
}
export function drawFlightAuraSprite(g,id,x,y,size,alpha=1,spin=0){
  if(!effectAtlas?.naturalWidth)return false;
  const r=flightAtlasRect(id,effectAtlas.naturalWidth,effectAtlas.naturalHeight);
  g.save();g.translate(x,y);g.rotate(Math.PI/4+spin);g.globalAlpha*=alpha;g.imageSmoothingEnabled=false;
  g.drawImage(effectAtlas,r.x,r.y,r.w,r.h,-size/2,-size/2,size,size);g.restore();return true;
}
function poly(g,points,fill,stroke,width=1){
  g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();
  g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function line(g,points,color,width=1){
  g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);
  g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function ring(g,x,y,rx,ry,color,width=1,from=0,to=TAU){
  g.beginPath();g.ellipse(x,y,rx,ry,0,from,to);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function star(g,x,y,s,color){
  x=Math.round(x);y=Math.round(y);s=Math.max(2,Math.round(s));g.fillStyle=color;
  g.fillRect(x-1,y-s,2,s*2+1);g.fillRect(x-s,y-1,s*2+1,2);g.fillRect(x-2,y-2,4,4);
}
const PRISM=['#ff778c','#ffd979','#7beab2','#7bcdff','#b99afd','#f19bd9'];
function arcPixels(g,x,y,rx,ry,start,span,color,step=2){
  const count=Math.min(36,Math.max(5,Math.ceil(Math.abs(span)*Math.max(rx,ry)/6)));
  g.fillStyle=color;
  for(let i=0;i<=count;i++){const a=start+i*span/count;g.fillRect(Math.round(x+Math.cos(a)*rx),Math.round(y+Math.sin(a)*ry),step,step);}
}
function spiritMini(g,x,y,a,p,size=12){
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);g.fillStyle='#251b2a';g.fillRect(-size*.45,-2,size*.9,4);g.fillStyle=p.core;g.fillRect(-size*.24,-1,size*.72,2);g.fillStyle=p.gold;g.fillRect(-size*.3,-4,2,8);g.fillStyle=p.edge;g.fillRect(-size*.5,-1,3,2);g.restore();
}
function soul(g,x,y,a,s,p){
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);g.fillStyle=p.dark;g.fillRect(-s,-s,s*2,s*2);g.fillStyle=p.edge;g.fillRect(-s+1,-s+1,s*2-2,s+1);g.fillRect(-1,-s-3,3,5);g.fillStyle=p.core;g.fillRect(-1,-1,2,2);g.fillStyle=p.edge;g.fillRect(-2,s,2,3);g.restore();
}
function gem(g,x,y,s,p){
  poly(g,[[x,y-s],[x+s*.7,y],[x,y+s],[x-s*.7,y]],p.dark,p.gold);
  poly(g,[[x,y-s+1],[x+s*.45,y],[x,y+s*.45],[x-s*.35,y]],p.edge);
  star(g,x-.5,y-1,s*.44,p.core);
}
function fallbackBlade(id){
  if(bladeCache.has(id))return bladeCache.get(id);
  const p=flightSpec(id),c=document.createElement('canvas');c.width=180;c.height=74;
  const g=c.getContext('2d');g.translate(90,37);g.imageSmoothingEnabled=false;
  const shapes={
    jade:[[-47,-7],[-30,-10],[6,-9],[51,-7],[83,0],[51,7],[6,9],[-30,10],[-47,7]],
    frost:[[-47,-7],[-34,-16],[-20,-7],[-5,-12],[30,-9],[57,-5],[83,0],[57,5],[30,9],[-5,12],[-20,7],[-34,16],[-47,7]],
    flame:[[-47,-7],[-32,-7],[-24,-15],[-8,-8],[4,-13],[20,-8],[32,-10],[47,-5],[83,0],[41,10],[15,17],[22,6],[-4,12],[-21,8],[-35,14],[-47,7]],
    storm:[[-47,-6],[-34,-12],[-20,-6],[-4,-13],[4,-7],[28,-9],[38,-5],[83,-1],[55,5],[38,7],[23,4],[4,13],[-4,7],[-20,10],[-47,6]],
    solar:[[-47,-9],[-34,-14],[-18,-11],[46,-11],[61,-6],[84,0],[61,6],[46,11],[-18,11],[-34,14],[-47,9]],
    void:[[-47,-6],[-36,-13],[-23,-8],[-9,-15],[5,-9],[23,-12],[40,-5],[61,-8],[83,0],[61,8],[40,5],[23,12],[5,9],[-9,15],[-23,8],[-36,13],[-47,6]],
    moon:[[-47,-7],[-26,-16],[8,-20],[42,-16],[83,-4],[59,2],[23,-3],[-18,2],[-35,11],[-47,7]],
    cleaver:[[-47,-8],[-28,-19],[45,-21],[77,-16],[84,-1],[65,10],[10,16],[-26,13],[-47,8]],
    celestial:[[-47,-7],[-33,-12],[-17,-9],[6,-17],[28,-10],[58,-8],[83,0],[58,8],[28,10],[6,17],[-17,9],[-33,12],[-47,7]],
    chaos:[[-47,-8],[-34,-21],[-9,-12],[4,-18],[35,-12],[57,-17],[84,0],[57,17],[35,12],[4,18],[-9,12],[-34,21],[-47,8]]
  };
  const shape=shapes[p.shape];
  poly(g,shape,p.edge,'#211929',2.4);
  poly(g,[[-45,-5],[-24,-7],[21,-5],[55,-3],[80,0],[52,3],[-25,4],[-45,5]],p.dark,p.edge,.8);
  poly(g,[[-40,-2],[45,-2],[79,0],[45,1],[-40,1]],p.core);
  for(let i=0;i<5;i++){const x=-25+i*15;gem(g,x,0,2.7,p);line(g,[[x-5,-6],[x-2,-3],[x+3,-4]],p.gold,.8);}
  g.fillStyle='#1a2234';g.fillRect(-80,-4,34,8);
  line(g,[[-80,-4],[-47,-4]],p.gold,1.6);line(g,[[-80,4],[-47,4]],p.dark,1.6);
  for(let i=-76;i<-49;i+=5)line(g,[[i,-4],[i+3,4]],p.gold,1.6);
  gem(g,-81,0,6,p);
  if(p.shape==='solar'){
    ring(g,-44,0,20,25,p.gold,4);ring(g,-44,0,15,19,p.dark,3);
    for(let i=0;i<8;i++){const a=i*TAU/8;g.save();g.translate(-44+Math.cos(a)*22,Math.sin(a)*26);g.rotate(a);poly(g,[[0,-3],[9,0],[0,3]],p.gold,p.dark);g.restore();}
  }else if(p.shape==='void'){
    for(const s of [-1,1])poly(g,[[-57,0],[-65,s*18],[-47,s*29],[-27,s*21],[-39,s*13],[-33,s*4]],p.dark,p.edge,1.8);
  }else if(p.shape==='flame'){
    for(const s of [-1,1]){poly(g,[[-67,s*3],[-57,s*12],[-37,s*28],[-31,s*17],[-16,s*18],[-35,s*4]],p.gold,p.dark);line(g,[[-61,s*5],[-42,s*18],[-35,s*8]],p.core,1.8);}
  }else if(p.shape==='frost'||p.shape==='storm'){
    for(const s of [-1,1])poly(g,[[-60,s*3],[-56,s*17],[-42,s*30],[-34,s*13],[-20,s*18],[-29,s*6],[-41,0]],p.edge,p.gold,1.5);
  }else{
    for(const s of [-1,1]){poly(g,[[-62,0],[-57,s*14],[-44,s*21],[-27,s*11],[-36,s*5],[-42,s*2]],p.gold,p.dark,1.5);line(g,[[-57,s*7],[-47,s*14],[-36,s*8]],p.edge,2);}
  }
  gem(g,-44,0,9,p);
  // Highlight facets and grip tassels make the silhouettes legible without glow.
  line(g,[[-30,-7],[10,-8],[50,-6]],p.core,1);
  bladeCache.set(id,c);return c;
}
export function drawBlade(g,id,x,y,w,skin=null){
  const custom=baoSprite(skin),icon=custom||atlasBlade(id);g.save();g.imageSmoothingEnabled=false;
  if(icon){
    // Atlas tip points NE. Rotate its source by +45° to horizontal; the world applies aim separately.
    g.translate(x,y);g.rotate(Math.PI/4);const size=w*(custom?1.18:.97);g.drawImage(icon,-size/2,-size/2,size,size);
  }else{const b=fallbackBlade(id),h=w*b.height/b.width;g.drawImage(b,x-w/2,y-h/2,w,h);}
  g.restore();
}
export function drawSwordIcon(g,id,size=64){
  g.save();g.imageSmoothingEnabled=false;const icon=atlasBlade(id);
  if(icon)g.drawImage(icon,0,0,size,size);
  else{g.translate(size/2,size/2);g.rotate(-Math.PI/4);drawBlade(g,id,0,0,size*.94);}
  g.restore();
}
export function flyMetrics(id,phase){
  const bob=Math.sin(phase*.75)*2.8;
  return {saddleX:0,saddleY:-26-bob,bob,flip:1,hTarget:flightSpec(id).width};
}
function rune(g,x,y,a,s,p){
  g.save();g.translate(x,y);g.rotate(a);line(g,[[-s*.5,-s],[s*.5,-s],[s*.5,0],[0,s*.2],[0,s]],p.edge,1.3);
  line(g,[[-s*.4,s*.4],[s*.5,s*.4]],p.core,1);g.restore();
}
function leaf(g,x,y,a,s,p){
  g.save();g.translate(x,y);g.rotate(a);poly(g,[[0,-s],[s*.55,0],[0,s],[-s*.55,0]],p.edge,p.dark,.7);line(g,[[0,-s*.8],[0,s*.8]],p.core,.8);g.restore();
}
function ice(g,x,y,a,s,p){
  g.save();g.translate(x,y);g.rotate(a);
  poly(g,[[0,-s],[s*.42,-s*.15],[0,s],[-s*.42,s*.18]],p.edge,p.core,.8);
  line(g,[[0,-s],[0,s]],p.core,1);g.restore();
}
function lightning(g,x,y,length,a,p,seed,alpha=1){
  g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=alpha;
  const pts=[[0,0]];for(let i=1;i<7;i++)pts.push([length*i/6,Math.sin(i*12.9+seed)*6*(i===6?.35:1)]);
  line(g,pts,p.edge,3);line(g,pts,p.core,1.1);
  line(g,[pts[3],[pts[3][0]+6,pts[3][1]-9],[pts[3][0]+14,pts[3][1]-6]],p.edge,1.2);g.restore();
}
function windFleck(g,len,width,p,alpha){
  g.globalAlpha=alpha*.72;
  poly(g,[[0,0],[-len*.30,-width],[-len,-width*.32],[-len*.53,width*.62],[-len*.19,width]],p.edge);
  g.globalAlpha=alpha;
  poly(g,[[0,0],[-len*.33,-width*.48],[-len*.66,-width*.28],[-len*.38,width*.2]],p.core);
}
function windFan(g,len,phase,p,alpha){
  const baseAlpha=g.globalAlpha;
  for(const side of [-1,1]){
    g.save();
    g.translate(side<0?0:-len*.16,side*(4+Math.sin(phase)*1.7));
    g.rotate(-side*.13);
    windFleck(g,len*(side<0?1:.73),3.6,p,baseAlpha*alpha);
    g.restore();
  }
}
function floorAura(g,p,w,phase,tier){
  g.save();g.globalAlpha=.20+.04*tier;
  ring(g,0,13,w*.42,13,p.edge,1.5);
  g.globalAlpha=.42;ring(g,0,13,w*.47,16,p.edge,1.6,phase*.32,phase*.32+Math.PI*.64);
  ring(g,0,13,w*.47,16,p.edge,1.6,phase*.32+Math.PI,phase*.32+Math.PI*1.64);
  if(tier>=2)for(let i=0;i<6;i++){const a=phase*.21+i*TAU/6;rune(g,Math.cos(a)*w*.47,13+Math.sin(a)*16,a+Math.PI/2,3.8,p);}
  g.restore();
}
function ornament(g,id,w,phase,tier,moving){
  const p=flightSpec(id), n=5+tier*2;
  g.save();
  if(id==='fox'){
    for(let i=0;i<n;i++){const a=phase*.9+i*TAU/n;g.globalAlpha=.45+.25*Math.sin(a+1);leaf(g,Math.cos(a)*w*.43,Math.sin(a)*13,a+phase*.6,3+i%3,p);}
    if(tier>=2){g.globalAlpha=.35;ring(g,0,0,w*.49,12,p.edge,1,phase*.5,phase*.5+3.6);}
  }else if(id==='wolf'){
    for(let i=0;i<n;i++){const a=phase*.65+i*TAU/n;g.globalAlpha=.58;ice(g,Math.cos(a)*w*.45,Math.sin(a)*17,a,4+i%3,p);}
    if(tier>=2){g.globalAlpha=.65;for(let i=0;i<3;i++){const a=phase*.5+i*TAU/3,x=Math.cos(a)*w*.4,y=Math.sin(a)*23;for(let d=0;d<3;d++){const b=d*Math.PI/3;line(g,[[x-Math.cos(b)*4,y-Math.sin(b)*4],[x+Math.cos(b)*4,y+Math.sin(b)*4]],p.core,1);}}}
  }else if(id==='qilin'){
    for(let i=0;i<n;i++){const z=(phase*.14+i/n)%1,x=-w*.48+z*w*.9,y=Math.sin(z*9+phase)*10;g.globalAlpha=(1-z)*.85;g.save();g.translate(x,y);g.rotate(z*1.4-.65);poly(g,[[0,-8],[-4,2],[0,6],[5,1]],p.edge);poly(g,[[0,-3],[-1,2],[1,4]],p.core);g.restore();}
  }else if(id==='dragon'){
    lightning(g,-w*.45,-7,w*.83,0,p,Math.floor(phase*1.8),.85);
    if(tier>=2)lightning(g,w*.35,9,w*.75,Math.PI,p,phase+12,.65);
    for(let i=0;i<3+tier;i++){const a=phase*.85+i*TAU/(3+tier);g.globalAlpha=.65;star(g,Math.cos(a)*w*.43,Math.sin(a)*18,3.5,p.core);}
  }else if(id==='solar'){
    g.globalAlpha=.78;ring(g,0,0,w*.37,19,p.gold,1.6,phase*.4,phase*.4+5.3);
    for(let i=0;i<4+tier;i++){const a=phase*.7+i*TAU/(4+tier);g.globalAlpha=.85;g.save();g.translate(Math.cos(a)*w*.43,Math.sin(a)*21);g.rotate(a*.5);poly(g,[[-6,-1],[0,-2],[8,0],[0,2],[-6,1]],p.gold,p.dark,.6);star(g,0,0,2.5,p.core);g.restore();}
  }else if(id==='void'){
    for(let i=0;i<4+tier;i++){const a=phase*.56+i*TAU/(4+tier);g.globalAlpha=.62;soul(g,Math.cos(a)*w*.46,Math.sin(a)*20,a*.3,3+i%2,p);}
    g.globalAlpha=.44;arcPixels(g,0,0,w*.49,17,phase*.5,2.3,p.edge);
  }else if(id==='taiat'){
    for(let i=0;i<3;i++){const a=phase*.55+i*TAU/3;g.globalAlpha=.78;arcPixels(g,0,0,w*(.34+i*.07),13+i*4,a,1.05,p.core,2);}
    for(let i=0;i<4+tier;i++){const a=phase*.65+i*TAU/(4+tier);g.globalAlpha=.8;star(g,Math.cos(a)*w*.49,Math.sin(a)*19,2,p.edge);}
  }else if(id==='huyetsat'){
    for(let i=0;i<3+tier;i++){const a=phase*.9+i*TAU/(3+tier);g.globalAlpha=.85;const x=Math.cos(a)*w*.45,y=Math.sin(a)*18;g.fillStyle=p.edge;g.fillRect(Math.round(x),Math.round(y),7,2);g.fillStyle=p.core;g.fillRect(Math.round(x)+4,Math.round(y)-1,3,1);}
    g.globalAlpha=.55;arcPixels(g,0,0,w*.47,19,phase*.72,1.7,p.dark,3);
  }else if(id==='langvan'){
    for(let i=0;i<2+tier;i++){const a=phase*.43+i*TAU/(2+tier);g.globalAlpha=.7;arcPixels(g,0,0,w*.49,18,a,1.25,i%2?p.gold:p.edge,2);}
    for(let i=0;i<6+tier;i++){const a=phase*.58+i*TAU/(6+tier);g.globalAlpha=.9;star(g,Math.cos(a)*w*.53,Math.sin(a)*23,3+i%2,p.core);}
  }else if(id==='quynguyen'){
    g.globalAlpha=.88;for(let i=0;i<6;i++){const a=phase*.33+i*TAU/6;arcPixels(g,0,0,w*.52,25,a,.83,PRISM[i],2);rune(g,Math.cos(a)*w*.52,Math.sin(a)*25,a,3,p);}
    for(let i=0;i<4;i++){const a=phase*.83+i*TAU/4;g.globalAlpha=.92;spiritMini(g,Math.cos(a)*w*.49,Math.sin(a)*24,a+Math.PI/2,{...p,edge:PRISM[i]},15);}
  }
  if(tier===3){g.globalAlpha=.65;for(let i=0;i<4;i++){const a=phase*.42+i*TAU/4;star(g,Math.cos(a)*w*.53,Math.sin(a)*22,5,p.core);}}
  g.restore();
}
export function drawFlyingSword(g,id,phase,moving,angle=0,level=1,skin=null){
  const p=flightSpec(id),tier=flightTier(level),m=flyMetrics(id,phase),w=p.width+(clamp(level,1,10)-1)*1.4;
  g.save();
  floorAura(g,p,w,phase,tier);
  g.translate(0,-8-m.bob);
  // Only mirror X, never flip Y. The handle remains below the edge in both flight directions.
  g.scale(Math.cos(angle)<-.001?-1:1,1);
  g.rotate(Math.atan2(Math.sin(angle)*.62,Math.abs(Math.cos(angle))));
  g.scale(.79+.21*Math.abs(Math.cos(angle)),1);
  // Independent, transparent VFX layer; the blade sprite itself contains no aura.
  drawFlightAuraSprite(g,id,moving?-w*.19:0,0,w*1.18,.64+.11*Math.sin(phase*.8),Math.sin(phase*.55)*.12);
  if(moving){
    g.save();g.translate(-w*.42,0);windFan(g,w*.32,phase,p,.86);g.restore();
    if(id==='void'&&tier>=2){g.save();g.translate(-15,2);g.globalAlpha=.23;drawBlade(g,id,0,0,w,skin);g.translate(-14,1);g.globalAlpha=.13;drawBlade(g,id,0,0,w,skin);g.restore();}
  }
  g.save();g.imageSmoothingEnabled=false;drawBlade(g,id,0,0,w,skin);g.restore();
  ornament(g,id,w,phase,tier,moving);
  g.restore();
}
// One short, world-anchored trail segment per movement sample. Different element geometries.
export function makeFlightTrail(id,x,y,angle,speed,level=1,phase=0,dash=false){
  const tier=flightTier(level),life=dash?.52:.40+tier*.055;
  return {type:'flightTrail',sword:id,x,y,angle,length:Math.min(dash?100:77,34+speed*.135+tier*4),life,maxLife:life,tier,phase,dash};
}
export function enqueueFlightTrail(effects,trail){
  let count=0,old=-1;for(let i=0;i<effects.length;i++)if(effects[i].type==='flightTrail'){count++;if(old<0)old=i;}
  if(count>=MAX_FLIGHT_TRAILS&&old>=0)effects.splice(old,1);
  effects.push(trail);
}
export function drawFlightTrail(g,fx){
  const p=flightSpec(fx.sword),t=clamp(fx.life/fx.maxLife,0,1),len=fx.length||42,tier=fx.tier||1,phase=fx.phase||0;
  g.save();g.translate(fx.x,fx.y);g.rotate(fx.angle);
  const a=t*.72, age=1-t;
  if(fx.dash)drawFlightAuraSprite(g,fx.sword,-len*.28,0,len*1.25,a*.52,0);
  if(fx.sword==='fox'){
    windFan(g,len*.53,phase,p,a);
    for(let i=1;i<=3;i++){g.globalAlpha=a;leaf(g,-len*i/4,Math.sin(phase+i*2)*8+age*12,phase+i,3+i%2,p);}
  }else if(fx.sword==='wolf'){
    g.globalAlpha=a*.35;line(g,[[0,0],[-len*.4,-3],[-len,0]],p.edge,8);
    for(let i=1;i<=4;i++){g.globalAlpha=a;ice(g,-len*i/5,(i%2?1:-1)*(3+age*11),phase+i,3+i%3,p);}
  }else if(fx.sword==='qilin'){
    windFan(g,len*.55,phase,p,a);
    for(let i=0;i<4;i++){g.globalAlpha=a;star(g,-len*(i+1)/5,Math.sin(phase+i*2)*9-age*4,2.1,p.core);}
  }else if(fx.sword==='dragon'){
    lightning(g,0,0,-len,0,p,phase,a);if(tier>=2)lightning(g,-8,5,-len*.75,0,p,phase+10,a*.65);
  }else if(fx.sword==='solar'){
    g.globalAlpha=a;line(g,[[0,0],[-len*.54,-2],[-len,0]],p.gold,2.3);
    for(let i=1;i<=3;i++)star(g,-len*i/4,Math.sin(phase+i*2)*10,3+tier*.6,p.core);
  }else if(fx.sword==='void'){
    for(let i=0;i<4;i++){g.globalAlpha=a*(1-i*.13);soul(g,-len*(i+1)/5,Math.sin(phase+i*2)*(3+age*12),-.25,2+i%2,p);}
  }else if(fx.sword==='taiat'){
    for(let i=0;i<3;i++){g.globalAlpha=a;arcPixels(g,-len*(i+1)/4,0,6+age*5,10+i*2,Math.PI*.6,Math.PI*.8,p.core,2);}
  }else if(fx.sword==='huyetsat'){
    for(let i=0;i<3;i++){g.globalAlpha=a;line(g,[[0,i*6-6],[-len*.52,i*6-8],[-len,i*5+3]],i===1?p.core:p.edge,2+i%2);}
  }else if(fx.sword==='langvan'){
    windFan(g,len*.53,phase,p,a);g.globalAlpha=a;for(let i=0;i<4;i++)star(g,-len*(i+1)/5,Math.sin(phase+i*2)*12,3+i%2,i%2?p.gold:p.core);
  }else if(fx.sword==='quynguyen'){
    g.globalAlpha=a;for(let i=0;i<4;i++){const x=-len*(i+1)/5;spiritMini(g,x,Math.sin(phase+i*1.7)*10,0,{...p,edge:PRISM[i]},10);}
    for(let i=0;i<3;i++)arcPixels(g,-len*(i+1)/4,0,6+age*4,5+age*3,phase+i,2.6,PRISM[i],2);
  }
  g.restore();
}

const MAX_WAKE_POINTS = 32;
const WAKE_LIFETIME = .22;
const DASH_WAKE_LIFETIME = .30;

export function makeMountedCastWave(sword,x,y,angle,reach) {
  const life = .34;
  return {type:'mountedCastWave',sword,x,y,angle,length:clamp(reach,20,115),life,maxLife:life};
}

export function drawMountedCastWave(g,effect) {
  const t = clamp(1-effect.life/effect.maxLife,0,1);
  const opacity = Math.min(1,t*9)*(1-t)*(1-t);
  const travel = 1-(1-t)*(1-t);
  const {edge,core} = flightSpec(effect.sword);
  g.save();
  const alpha = g.globalAlpha;
  g.translate(effect.x,effect.y);
  g.rotate(effect.angle);
  g.lineCap = 'round';
  for (let i=0;i<3;i++) {
    const head = effect.length*travel*(1-i*.17);
    const tail = head*(.23+i*.12);
    const spread = (i-1)*(3+19*travel);
    g.beginPath();
    g.moveTo(tail,spread*.2);
    g.quadraticCurveTo((tail+head)*.52,spread*1.35,head,spread);
    g.strokeStyle = edge;
    g.lineWidth = (i===0||i===2?5:8)*(1-.58*t);
    g.globalAlpha = alpha*opacity*.42;
    g.stroke();
    g.strokeStyle = core;
    g.lineWidth *= .28;
    g.globalAlpha = alpha*opacity*.92;
    g.stroke();
  }
  g.restore();
}

export function sampleFlightWake(points,sample,now) {
  // Retain at most one lifetime of samples, including a dash's narrower tail.
  while (points.length && now-points[0].time>=DASH_WAKE_LIFETIME) points.shift();
  if (!sample) return;
  const last = points.at(-1);
  const distance = last ? Math.hypot(sample.x-last.x,sample.y-last.y) : Infinity;
  const joinWindow = sample.castGlow ? .22 : .10;
  const start = !last || last.sword!==sample.sword || now-last.time>joinWindow || distance>48 || Boolean(sample.start);
  if (!start && distance<3 && last.dash===sample.dash) return;
  points.push({...sample,time:now,start});
  if (points.length>MAX_WAKE_POINTS) points.shift();
}

export function drawFlightWake(g,points,now) {
  if (points.length<2) return;
  const alpha = g.globalAlpha;
  let drawn=null;
  for (let i=points.length-1;i>=0;i--) {
    const point = points[i], prev = point.start ? null : points[i-1];
    const next = points[i+1]?.start ? null : points[i+1];
    if(!next)drawn=null;
    if (!prev && !next) continue;
    const glow = point.castGlow || 0;
    const lifetime = point.dash ? DASH_WAKE_LIFETIME : WAKE_LIFETIME+.06*glow;
    const fade = clamp(1-(now-point.time)/lifetime,0,1);
    if (fade===0 || (drawn&&Math.hypot(point.x-drawn.x,point.y-drawn.y)<15)) continue;
    drawn=point;
    const from=prev??point,to=next??point;
    const angle=Math.atan2(to.y-from.y,to.x-from.x);
    const strength = clamp(point.speed/390,.15,1);
    const palette = flightSpec(point.sword);
    const len=(point.dash?22:11+6*strength)*(.65+.35*fade);
    const spread=8+9*(1-fade);
    g.save();
    g.translate(point.x,point.y);
    g.rotate(angle);
    g.translate(-34,0);
    for(const side of [-1,1]){
      g.save();
      g.translate(side<0?-5:2,side*spread);
      g.rotate(-side*.18);
      windFleck(g,len*(side<0?.8:1),(point.dash?4.6:3.6)*fade,palette,
        alpha*fade*(point.dash?.88:.62+.14*strength+.12*glow));
      g.restore();
    }
    g.restore();
  }
}

export function makeFlightBurst(id,x,y,level=1,kind='rise'){
  return {type:'flightBurst',sword:id,x,y,kind,tier:flightTier(level),life:.85,maxLife:.85};
}
export function drawFlightBurst(g,fx){
  const p=flightSpec(fx.sword),t=clamp(fx.life/fx.maxLife,0,1),u=1-t,r=fx.kind==='land'?60-u*42:16+u*75;
  g.save();g.translate(fx.x,fx.y);g.globalAlpha=t*.85;
  ring(g,0,7,r,r*.33,p.edge,2.5);ring(g,0,7,r*.77,r*.26,p.core,1.2,TAU*u,TAU*u+4.5);
  for(let i=0;i<8+fx.tier*2;i++){
    const a=i*TAU/(8+fx.tier*2)+u*.6,x=Math.cos(a)*r,y=Math.sin(a)*r*.36-u*27;
    if(fx.sword==='fox')leaf(g,x,y,a,5*t+1,p);
    else if(fx.sword==='wolf')ice(g,x,y,a,5*t+1,p);
    else if(fx.sword==='dragon')lightning(g,x,y,13*t,a,p,i+u*5,.7);
    else star(g,x,y,3+t*4,p.core);
  }
  if(fx.kind==='rise'&&fx.tier>=2){g.globalAlpha=t*.35;line(g,[[0,-64*u],[0,8]],p.edge,4);}
  g.restore();
}
