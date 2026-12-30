// Original, deterministic landscape composition. No mirrored scene/tile repetition.
// Large features and their collision use the same geometry; all routes are reserved first.
import {drawTerrainLandmark} from './frontierIllustration.js';
import {MAP_REPAINTS} from './mapRepaint.js';
import {landscapeMaterialRevision,landscapeMaterialSpec,materialPattern,drawMaterialProp} from './landscapeMaterials.js';
import {mapSignatureRevision,signatureLandmarks} from './mapSignatureArt.js';
import {isMovingMaterial} from './mapMotion.js';

const palette=(base,light,dark,path,stone,accent,water)=>({base,light,dark,path,stone,accent,water,high:light,rim:accent});
const THEMES={
 forest:palette('#405c42','#83a56d','#223f35','#b39b70','#778a77','#c9d38b','#407d82'),
 bloom:palette('#586b4e','#b1ab83','#38443d','#bca98b','#897d83','#f9b6cf','#588c99'),
 swamp:palette('#3d6556','#8eaa79','#203e3a','#9e9b71','#718079','#a7e6bd','#28696f'),
 river:palette('#596c66','#9db3a2','#354952','#ada991','#7b929b','#9fe7df','#287b9a'),
 cave:palette('#333d4d','#6884a5','#202735','#7a8191','#53647e','#8de8fb','#254b68'),
 ink:palette('#302b40','#71658c','#1a1c2c','#71657f','#554964','#c1a8f3','#403360'),
 sand:palette('#a47b4d','#d6b582','#674d39','#d0ad79','#97744e','#f9d383','#597d83'),
 frost:palette('#9ab2ba','#e3f3f4','#577881','#bfd1d7','#91afc5','#d4fbff','#6098bc'),
 fire:palette('#4f3538','#95644c','#2b252c','#8d6852','#745052','#ffad58','#c64d2f'),
 jade:palette('#4f7268','#9acd9e','#2d4c50','#b2c6a7','#799d91','#acf5cf','#327c81'),
 ruin:palette('#565e57','#a5aa90','#303f40','#aeab91','#7e8e82','#e4c586','#4c7270'),
 cloud:palette('#8ca6ad','#d2e6e4','#567c89','#d6dccc','#9db7be','#f9e6b5','#669bb3'),
 star:palette('#354665','#8399bf','#1d2a45','#8498b4','#62779b','#d1c4ff','#2d4677'),
 sea:palette('#487f82','#9dd8ce','#235661','#9ebfae','#74a9aa','#a8f9ec','#226778'),
 blood:palette('#69434a','#ae715e','#382833','#9f6b61','#805159','#ffb28a','#9f333f'),
 abyss:palette('#332b43','#736182','#1d192e','#74627f','#554464','#e19bfa','#4a3266')
};
// Theme, landscape motif, principal landmark. Existing standalone illustrations are retained.
export const LANDSCAPES=Object.freeze({
 pine:['forest','forest','Rừng tùng cổ'],marsh:['swamp','water','Đầm liễu linh'],sakura:['bloom','grove','Rừng hoa lạc anh'],
 echo:['cave','crystal','Tinh động âm vang'],valley:['ruin','ravine','Bia cổ đổ nát'],ink:['ink','crystal','Hắc thạch phù điện'],
 mine:['sand','mine','Mỏ sa kim'],gorge:['river','water','Hạp nước nghịch lưu'],heart:['jade','crystal','Ngọc tâm bí quật'],
 lotus:['bloom','water','Hồng liên thủy đài'],dragon:['ruin','ridge','Cổ tích long miên'],frost:['frost','ridge','Nguyệt băng cốc'],ember:['fire','water','Hỏa nham tế đàn'],
 dewGrove:['bloom','grove','Vườn linh lộ'],bambooHollow:['forest','bamboo','Trúc lâm u ảnh'],saltDunes:['sand','ridge','Cổ đạo cồn cát'],moonLake:['sea','water','Hồ nguyệt kính'],
 fungalVault:['ink','crystal','Tử tinh linh động'],bronzeCourt:['ruin','ruins','Thanh đồng bí điện'],cloudTerrace:['cloud','temple','Bạch vân thạch đài'],starSanctum:['star','crystal','Tinh lôi vực'],
 heavenIsle:['cloud','temple','Tiên đảo thiên khuyết'],emeraldSea:['sea','water','Bích hải tiều'],ancientSwords:['ruin','ruins','Cổ kiếm mộ'],astralPalace:['star','temple','Tinh tú thần điện'],nineHeavens:['star','ridge','Cửu tiêu lôi đài'],
 dawnSealTerrace:['jade','temple','Đài ấn tịch dương'],glassTideBasin:['sea','crystal','Hải kính lưu ly'],emberBellMonastery:['fire','temple','Tịch chung hỏa lư'],voidInkArchive:['ink','ruins','Mặc không tàn các'],originPrismCourt:['star','crystal','Lưỡng nghi hỗn khư'],
 ma_mon_quan:['blood','ruins','Ma môn cổ quan'],huyet_sa_hoang:['blood','ridge','Huyết sa hoang nguyên'],u_minh_ma_uyen:['abyss','crystal','U minh vực'],
 van_moc_khe:['jade','grove','Vân mộc khe'],u_truc_tieu_canh:['swamp','bamboo','U trúc tiểu cảnh'],ngan_nguyet_do:['sea','water','Ngân nguyệt cổ độ'],huyen_tinh_dong:['cave','crystal','Huyền tinh động']
});
const AUTHORED_MAP_ARTS=new Set(['pine',...Object.keys(MAP_REPAINTS)]);
export const hasLandscape=z=>Boolean(z&&!z.instance&&!z.studio?.background&&z.studio?.collisionMode!=='replace'&&!AUTHORED_MAP_ARTS.has(z.id)&&!AUTHORED_MAP_ARTS.has(z.studio?.terrainSource)&&(LANDSCAPES[z.id]||LANDSCAPES[z.studio?.terrainSource]));
const TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rng(id){let s=[...id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,83)>>>0;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);}
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function segmentDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1):0;return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t);}
export function bossArena(z){
 const boss=z.spawns?.find(s=>s.boss);if(!boss||z.safe||z.instance)return null;
 const h=boss.studioHome||{x:z.w*.5,y:z.h*.25},r=h.radius>0?clamp(h.radius,120,400):Math.max(140,Math.min(370,Math.min(z.w,z.h)*.085));return {x:h.x,y:h.y,r,name:boss.name};
}
export function outsideBossArena(p,z,padding=75){const a=bossArena(z);if(!a||z.studio?.background||z.studio?.collisionMode==='replace')return p;const d=distance(p,a),r=a.r+padding;if(d>=r)return p;const a0=d>1?Math.atan2(p.y-a.y,p.x-a.x):Math.PI/2;return{x:clamp(a.x+Math.cos(a0)*r,90,z.w-90),y:clamp(a.y+Math.sin(a0)*r,100,z.h-100)};}

function nearestOnLane(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
 const t=d2?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/d2,0,1):0;
 return {x:a.x+t*dx,y:a.y+t*dy};
}

function roadNetwork(z,arena){
 const seed=rng(z.id+'-roads'),start=z.spawn,paths=[],roadWidths=[];
 const gates=(z.portals||[]).filter(p=>distance(p,start)>45);
 const services=z.npcs||[];
 const end=arena||[...gates,...services].sort((a,b)=>distance(b,start)-distance(a,start))[0];
 const add=(line,width)=>{paths.push(line);roadWidths.push(width);};
 if(end){
  const dx=end.x-start.x,dy=end.y-start.y,length=Math.hypot(dx,dy);
  const bend=(seed()<.5?-1:1)*Math.min(length*.10,132);
  const trunk=Array.from({length:17},(_,i)=>{
   const t=i/16,sway=Math.sin(t*Math.PI)*bend/Math.max(1,length);
   return {x:clamp(start.x+dx*t-dy*sway,0,z.w),y:clamp(start.y+dy*t+dx*sway,0,z.h)};
  });
  add(trunk,122);
 }
 // Nối đích gần mạng hiện có nhất trước. Các cổng chung một đoạn đường
 // có thể nhập vào nhánh vừa xây thay vì kéo thêm một đường song song về giữa bản đồ.
 const pending=[...gates.map(p=>({p,width:86})),...services.map(p=>({p,width:66}))];
 while(pending.length){
  let best;
  for(const [index,{p,width}] of pending.entries()){
   let joint=start,d=distance(p,start),tangent=null;
   for(const line of paths)for(let j=1;j<line.length;j++){
    const q=nearestOnLane(p,line[j-1],line[j]),gap=distance(p,q);
    if(gap<d || (Math.abs(gap-d)<.01&&!tangent)){
     joint=q;d=gap;
     tangent={x:line[j].x-line[j-1].x,y:line[j].y-line[j-1].y};
    }
   }
   if(!best || d<best.d)best={index,p,width,joint,d,tangent};
  }
  pending.splice(best.index,1);
  if(best.d<=24)continue;
  const {joint,p,tangent,d,width}=best;
  if(!tangent||d<80){add([joint,p],width);continue;}
  const len=Math.hypot(tangent.x,tangent.y);
  const dx=p.x-joint.x,dy=p.y-joint.y;
  const sign=dx*tangent.x+dy*tangent.y<0?-1:1;
  const reach=sign*Math.min(d*.20,70)/Math.max(1,len);
  const control={x:clamp(joint.x+dx*.24+tangent.x*reach,0,z.w),
   y:clamp(joint.y+dy*.24+tangent.y*reach,0,z.h)};
  const branch=Array.from({length:9},(_,i)=>{
   const t=i/8,v=1-t;
   return {x:v*v*joint.x+2*v*t*control.x+t*t*p.x,y:v*v*joint.y+2*v*t*control.y+t*t*p.y};
  });
  add(branch,width);
 }
 const hub=paths[0]?.[8]||start;
 return {paths,roadWidths,hub};
}

export function landscapeLayout(z,allZones={}){
 if(!hasLandscape(z))return null;
 const spec=LANDSCAPES[z.id]||LANDSCAPES[z.studio?.terrainSource],t=THEMES[spec[0]],rand=rng(z.id),m=Math.min(z.w,z.h),arena=bossArena(z);
 const spawn=z.spawn,access=[spawn,...(z.portals||[]),...(z.npcs||[]),...(z.props||[]),...(z.spawns||[]).map(s=>s.studioHome).filter(Boolean)];
 for(const other of Object.values(allZones))for(const p of other.portals||[])if(p.target===z.id&&Number.isFinite(p.tx)&&Number.isFinite(p.ty))access.push({x:p.tx,y:p.ty});
 const {hub,paths,roadWidths}=roadNetwork(z,arena);
 const clear=(p,r)=>!access.some(q=>distance(p,q)<r+105)&&(!arena||distance(p,arena)>r+arena.r+100)&&paths.every(line=>line.slice(1).every((q,i)=>segmentDistance(p,line[i],q)>r+105));
 const obstacles=[],features=[];const place=(x,y,r,kind,visual)=>{const p={x,y,r,kind,flyPassable:!['cliff','building'].includes(kind)};if(!clear(p,r)||obstacles.some(o=>distance(p,o)<o.r+r+30))return false;obstacles.push(p);features.push({...p,visual});return true;};
 const motif=spec[1],water=motif==='water',stone=['crystal','mine','ridge','ravine','ruins','temple'].includes(motif);
 // Large geographical features are asymmetrically distributed; no whole scene is ever cloned.
 let large=0;for(let i=0;i<240&&large< (water?4:7);i++){const x=m*.11+rand()*(z.w-m*.22),y=m*.12+rand()*(z.h-m*.24),r=m*(.037+rand()*.044);const k=water?'water':stone?'cliff':'tree',v=water?'pond':stone?'outcrop':'grove';if(place(x,y,r,k,v)){
   large++;if(water){const a=rand()*TAU;let prev={x,y,r};for(let j=0;j<3;j++){const rr=r*(.58+rand()*.23),xx=prev.x+Math.cos(a+j*.42)*prev.r*.89,yy=prev.y+Math.sin(a+j*.42)*prev.r*.89,p={x:xx,y:yy,r:rr,kind:k,flyPassable:true,visual:v};if(xx<rr+55||yy<rr+55||xx>z.w-rr-55||yy>z.h-rr-55||!clear(p,rr)||obstacles.some(o=>o.kind!=='water'&&distance(o,p)<o.r+rr+20))break;obstacles.push(p);features.push(p);prev=p;}}
 }}
 const defaultVisual=motif==='bamboo'?'bamboo':motif==='grove'?'flower':motif==='forest'?'pine':motif==='crystal'?'crystal':motif==='mine'?'crystal':motif==='ruins'||motif==='temple'?'pillar':motif==='ridge'?'mesa':water?(spec[0]==='fire'?'rock':spec[0]==='bloom'?'flower':'rock'):'rock';
 const count=Math.round(45+m/42);for(let i=0;i<count*10&&features.length<count;i++){const x=85+rand()*(z.w-170),y=95+rand()*(z.h-190),r=28+rand()*45,visual=rand()>.79?'rock':defaultVisual;place(x,y,r,['forest','grove','bamboo'].includes(motif)&&visual!=='rock'?'tree':visual==='pillar'?'building':'rock',visual);}
 return {id:z.id,spec,t,arena,hub,paths,roadWidths,features,obstacles};
}
const ellipse=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();};
const stroke=(g,points,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();};
function paintRoads(g,l){
 const t=l.t;
 // Tô hết một lớp trên cả mạng trước khi sang lớp tiếp theo. Màu nền
 // của đường phủ mép ở chỗ nhập làn nên không còn vạch chạy qua giao lộ.
 for(const [extra,color] of [[16,mix(t.base,t.dark,.21)],[7,mix(t.base,t.path,.48)],[0,mix(t.path,t.base,.18)]]){
  l.paths.forEach((line,i)=>stroke(g,line,color,(l.roadWidths?.[i]??86)+extra));
 }
}
function roadTexture(g,l,z,c,scale,textureIndex){
 const layer=document.createElement('canvas');
 layer.width=c.width;layer.height=c.height;
 const mask=layer.getContext('2d');
 const pattern=materialPattern(mask,textureIndex);
 if(!pattern)return;
 mask.scale(scale,scale);
 // Phủ vân một lần trên toàn bộ mặt đường, kể cả các điểm giao nhau.
 mask.fillStyle=pattern;
 mask.fillRect(0,0,z.w,z.h);
 mask.globalCompositeOperation='destination-in';
 const lanes=document.createElement('canvas');
 lanes.width=c.width;lanes.height=c.height;
 const draw=lanes.getContext('2d');
 draw.scale(scale,scale);
 l.paths.forEach((line,i)=>stroke(draw,line,'#fff',l.roadWidths[i]-4));
 mask.drawImage(lanes,0,0,z.w,z.h);
 g.save();
 g.globalAlpha=.34;
 g.drawImage(layer,0,0,z.w,z.h);
 g.restore();
}
function roadMargin(l,p){
 let margin=Infinity;
 for(const [i,line] of l.paths.entries()){
  const halfWidth=(l.roadWidths?.[i]??86)/2;
  for(let j=1;j<line.length;j++)margin=Math.min(margin,segmentDistance(p,line[j-1],line[j])-halfWidth);
 }
 return margin;
}
function roadGrain(g,l,rand){
 const t=l.t;
 const tones=[mix(t.path,t.light,.32),mix(t.path,t.base,.30),mix(t.path,t.dark,.20)];
 for(const [i,line] of l.paths.entries()){
  const halfWidth=l.roadWidths[i]/2;
  for(let j=1;j<line.length;j++){
   const a=line[j-1],b=line[j],len=distance(a,b);
   if(!len)continue;
   const dx=(b.x-a.x)/len,dy=(b.y-a.y)/len;
   for(let d=rand()*10;d<len;d+=3.5+rand()*6){
    const lateral=(rand()*2-1)*halfWidth;
    const x=a.x+dx*d-dy*lateral,y=a.y+dy*d+dx*lateral;
    g.fillStyle=tones[Math.floor(rand()*tones.length)];
    g.globalAlpha=.18+rand()*.22;
    g.fillRect(Math.round(x),Math.round(y),2+rand()*8,1+rand()*4);
    if(d%3<1&&Math.abs(lateral)>halfWidth*.85&&roadMargin(l,{x,y})> -6){
     g.fillStyle=mix(t.stone,t.base,.34);
     g.fillRect(Math.round(x),Math.round(y),4+rand()*10,2+rand()*5);
    }
   }
  }
 }
 g.globalAlpha=1;
}
const ring=(g,x,y,r,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();};
function polygon(g,p,c){g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();g.fill();}
function groundAccents(g,l,z,rand){
 const t=l.t,theme=l.spec[0],plant=['forest','bloom','swamp','river','jade'].includes(theme),spark=['cave','ink','star','sea','abyss','fire','blood'].includes(theme),isRoad=p=>roadMargin(l,p)<15;
 // Small clusters of fallen leaves, moss, stone chips, mineral glints or snow — floor-only.
 for(const f of l.features){const n=f.r>100?22:7;for(let i=0;i<n;i++){const a=rand()*TAU,d=f.r*(1.02+rand()*.40),x=Math.round(f.x+Math.cos(a)*d),y=Math.round(f.y+Math.sin(a)*d);if(x<45||y<55||x>z.w-45||y>z.h-55||isRoad({x,y})||l.arena&&distance({x,y},l.arena)<l.arena.r+30||l.features.some(o=>o.visual==='pond'&&distance({x,y},o)<o.r))continue;
  const p=4+rand()*8;g.globalAlpha=.55+rand()*.25;
  if(plant){const color=theme==='bloom'&&i%3===0?t.accent:mix(t.base,t.light,.65);g.fillStyle=mix(t.base,t.dark,.55);g.fillRect(x-p,y+3,p*2,4);g.fillStyle=color;g.fillRect(x,y-p,p*.45,p);g.fillRect(x-p*.55,y-p*.5,p*.5,p*.5);g.fillRect(x+p*.45,y-p*.7,p*.5,p*.7);}
  else if(spark){polygon(g,[{x:x-p,y},{x,y:y-p*.7},{x:x+p*.8,y:y+p*.2},{x,y:y+p*.5}],mix(t.stone,t.accent,i%5===0?.68:.22));g.fillStyle=t.light;g.fillRect(x,y-p*.5,Math.max(2,p*.28),2);}
  else{g.fillStyle=mix(t.base,t.dark,.28);g.fillRect(x-p,y,p*1.7,p*.63);g.fillStyle=mix(t.stone,t.light,.38);g.fillRect(x-p*.6,y-p*.22,p*1.1,p*.45);}
 }}g.globalAlpha=1;
}
function arenaArt(g,a,t,spec){if(!a)return;const {x,y,r}=a,n=spec[1]==='temple'?8:spec[1]==='water'?16:12,pt=(a,k)=>({x:x+Math.cos(a)*r*k,y:y+Math.sin(a)*r*k});
 const shape=(k,c,dy=0)=>polygon(g,Array.from({length:n},(_,i)=>({...pt(i*TAU/n,k),y:pt(i*TAU/n,k).y+dy})),c);
 shape(1.06,t.dark,13);shape(1,t.accent);shape(.97,t.stone);shape(.90,mix(t.path,t.stone,.43));
 for(let b=0;b<4;b++)for(let i=0;i<48;i++){const a=i*TAU/48+.03*(b%2),b0=a+TAU/48-.012,k=.48+b*.105;polygon(g,[pt(a,k),pt(a,k+.092),pt(b0,k+.092),pt(b0,k)],mix(t.stone,i%4===0?t.light:t.path,.28+(i%3)*.12));}
 ring(g,x,y,r*.91,t.accent,7);ring(g,x,y,r*.72,t.dark,5);ring(g,x,y,r*.68,t.accent,3);ring(g,x,y,r*.37,t.accent,3);
 const sigil=spec[1]==='water'?8:spec[1]==='crystal'?6:spec[1]==='ridge'?5:12;
 for(let i=0;i<sigil;i++){const a=i*TAU/sigil,b=a+TAU/3;stroke(g,[pt(a,.65),pt(b,.65)],mix(t.path,t.accent,.75),5);polygon(g,[pt(a-.09,.26),pt(a,.48),pt(a+.09,.26),pt(a,.10)],mix(t.accent,t.path,.32));const u=x+Math.cos(a)*r*.82,v=y+Math.sin(a)*r*.82;ellipse(g,u,v,13,13,t.dark);ellipse(g,u,v,8,8,t.accent);}
 ring(g,x,y,r*.105,t.accent,4);
}
export function drawLandscapeArena(g,z){const a=bossArena(z);if(!a)return;g.save();g.globalAlpha=.8;ring(g,a.x,a.y,a.r,'#d4a566',4);ring(g,a.x,a.y,a.r-10,'#efd29a',2);g.restore();}
export const REALM_ARENA_ASSET='assets/maps/realm-boss-arenas.png';
let arenaImage=null;
export function primeRealmArena(img){if(img)arenaImage=img;}
export function realmArenaCell(z){const t=(LANDSCAPES[z.id]||LANDSCAPES[z.studio?.terrainSource])?.[0];return z.demon||['fire','blood','abyss'].includes(t)?3:z.spirit||['frost','cloud'].includes(t)?2:z.frontier||['cave','ink','sand'].includes(t)?1:0;}
export function drawRealmArena(g,z,view=null){
 const a=bossArena(z);if(!a||(!hasLandscape(z)&&z.id!=='tea'&&!AUTHORED_MAP_ARTS.has(z.id))||z.studio?.background)return false;
 const r=a.r*1.04;if(view&&(a.x+r<view.x||a.y+r<view.y||a.x-r>view.x+view.w||a.y-r>view.y+view.h))return false;
 if(!arenaImage&&typeof Image!=='undefined'){arenaImage=new Image();arenaImage.src=(typeof location!=='undefined'&&location.pathname?.includes('/studio/')?'../':'')+REALM_ARENA_ASSET;}
 if(!arenaImage?.complete||!arenaImage.naturalWidth)return false;
 const ix=realmArenaCell(z),w=arenaImage.naturalWidth/2,h=arenaImage.naturalHeight/2;g.save();g.imageSmoothingEnabled=false;g.drawImage(arenaImage,ix%2*w,Math.floor(ix/2)*h,w,h,a.x-r,a.y-r,r*2,r*2);g.restore();return true;
}
export function buildLandscapeBackground(z,layout){
 const l=layout||landscapeLayout(z);if(!l)return null;const c=document.createElement('canvas'),scale=Math.min(1,2048/Math.max(z.w,z.h));c.width=Math.round(z.w*scale);c.height=Math.round(z.h*scale);const g=c.getContext('2d'),t=l.t,rand=rng(z.id+'-art');g.imageSmoothingEnabled=true;g.scale(scale,scale);g.fillStyle=t.base;g.fillRect(0,0,z.w,z.h);
 const material=landscapeMaterialSpec(l.spec),rev=landscapeMaterialRevision(),ground=materialPattern(g,material.ground);c.landscapeMaterialRevision=rev;c.mapSignatureRevision=mapSignatureRevision(z);c.signaturePoints=c.mapSignatureRevision?signatureLandmarks(z,l):[];c.motionProps=[];c.motionFeatures=l.features;
 const paintProp=(visual,x,y,r,variant)=>{if((rev&2)&&isMovingMaterial(visual)){c.motionProps.push({spec:l.spec,visual,x,y,r,variant});return true;}return drawMaterialProp(g,l.spec,visual,x,y,r,variant);};
 if(ground){g.imageSmoothingEnabled=false;g.fillStyle=ground;g.fillRect(0,0,z.w,z.h);g.globalAlpha=.20;g.fillStyle=t.base;g.fillRect(0,0,z.w,z.h);g.globalAlpha=1;}
 // Coherent color fields, then crisp fine-grain grass/sand/stone texture. No repeating image tiles or chunky streaks.
 for(let i=0;i<360;i++){const x=rand()*z.w,y=rand()*z.h,r=70+rand()*230;g.globalAlpha=(ground?.025:.10)+rand()*(ground?.05:.10);ellipse(g,x,y,r,r*(.42+rand()*.45),i%3?t.dark:t.light);}g.globalAlpha=1;
 const pixel=Math.max(1,1/scale);for(let i=0;i<48000;i++){const x=rand()*z.w,y=rand()*z.h;g.fillStyle=mix(t.base,i%3?t.light:t.dark,.10+rand()*.22);g.fillRect(x,y,pixel*(1+rand()*1.2),pixel*(1+rand()*1.2));}
 paintRoads(g,l);
 roadTexture(g,l,z,c,scale,material.road);
 roadGrain(g,l,rng(z.id+'-road-grain'));
 // Wetlands and lava are actual collision footprints. Shore edge is the same radius as collider.
 const ponds=l.features.filter(f=>f.visual==='pond');for(const f of ponds){const shore=Array.from({length:38},(_,i)=>{const a=i*TAU/38,rr=f.r+14+Math.sin(i*2.4)*9+Math.cos(i*.8)*8;return{x:f.x+Math.cos(a)*rr,y:f.y+Math.sin(a)*rr};});polygon(g,shore,t.dark);ellipse(g,f.x,f.y,f.r+6,f.r+6,t.stone);}
 for(const f of ponds)ellipse(g,f.x,f.y,f.r,f.r,t.water);
 for(const f of ponds){for(let j=0;j<160;j++){const a=rand()*TAU,d=Math.sqrt(rand())*f.r*.91,x=f.x+Math.cos(a)*d,y=f.y+Math.sin(a)*d;g.fillStyle=mix(t.water,j%3?t.light:t.dark,.21+rand()*.24);g.fillRect(x,y,7+rand()*22,3);}for(let j=0;j<32;j++){const a=j*TAU/32,x=f.x+Math.cos(a)*(f.r+8),y=f.y+Math.sin(a)*(f.r+8);if(ponds.some(q=>q!==f&&Math.hypot(x-q.x,y-q.y)<q.r+15))continue;g.fillStyle=mix(t.stone,t.light,.44);g.fillRect(x-3,y-3,7,4);}}
 groundAccents(g,l,z,rand);
 arenaArt(g,l.arena,t,l.spec);
 for(const f of l.features.filter(f=>f.visual!=='pond').sort((a,b)=>a.y-b.y)){
  if(c.signaturePoints.some(p=>p.x===f.x&&p.y===f.y))continue;
  if(f.visual==='outcrop'||f.visual==='grove'){
   if(!(rev&2))ellipse(g,f.x,f.y,f.r,f.r,mix(t.base,t.dark,.48));const n=f.visual==='grove'?10:7;
   // Organic groupings: two uneven clumps, mixed scale, a little open ground between them.
   const angle=rand()*TAU,lean=.16+rand()*.15,cluster=Array.from({length:n},(_,i)=>{const side=i%3===0?-1:1,a=angle+rand()*TAU,rad=f.r*(.08+rand()*.33);return{x:f.x+Math.cos(angle)*f.r*lean*side+Math.cos(a)*rad,y:f.y+Math.sin(angle)*f.r*lean*side+Math.sin(a)*rad,r:f.r*(.25+rand()*.24)};}).sort((a,b)=>a.y-b.y);
   for(const p of cluster){const visual=f.visual==='grove'?(l.spec[1]==='grove'?'flower':l.spec[1]==='bamboo'?'bamboo':'pine'):l.spec[1]==='crystal'?'crystal':'mesa';if(!paintProp(visual,p.x,p.y,p.r,rand()))drawTerrainLandmark(g,visual,p.x,p.y,f.r/60,t,rand);}
  }else if(!paintProp(f.visual,f.x,f.y,f.r,rand()))drawTerrainLandmark(g,f.visual,f.x,f.y,f.r/11,t,rand);
 }
 return c;
}

// Lightweight map-list/atlas preview, drawn from the actual generated layout (no full map decode).
const previews=new Map();
export function landscapeThumbnail(z,allZones={}){
 if(!hasLandscape(z)||typeof document==='undefined')return null;
 const signature=JSON.stringify([z.id,z.w,z.h,z.spawn,z.portals,z.npcs,z.props,z.spawns?.map(s=>[s.boss,s.studioHome]),Object.values(allZones).flatMap(o=>(o.portals||[]).filter(p=>p.target===z.id).map(p=>[p.tx,p.ty]))]);
 if(previews.has(signature))return previews.get(signature);
 const l=landscapeLayout(z,allZones),c=document.createElement('canvas');c.width=112;c.height=Math.round(112*z.h/z.w);const g=c.getContext('2d');g.scale(c.width/z.w,c.height/z.h);g.fillStyle=l.t.base;g.fillRect(0,0,z.w,z.h);
 paintRoads(g,l);
 for(const f of l.features)ellipse(g,f.x,f.y,f.r,f.r,f.visual==='pond'?l.t.water:f.kind==='tree'?l.t.light:l.t.dark);
 if(l.arena){ellipse(g,l.arena.x,l.arena.y,l.arena.r,l.arena.r,l.t.stone);ring(g,l.arena.x,l.arena.y,l.arena.r,l.t.accent,40);}
 const url=c.toDataURL('image/png');previews.set(signature,url);while(previews.size>64)previews.delete(previews.keys().next().value);return url;
}
