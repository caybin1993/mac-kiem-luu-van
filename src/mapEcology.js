// Local-only ambient life. No entities, hitboxes, saves, network or per-object timers.
// Sprite frames are drawn from original tiny pixel matrices, cached in one canvas.
const groups=[
 ['fish butterfly bird lantern smoke cloud','village town trang_vien'],
 ['fish butterfly bird cloud','tea pine marsh sakura valley gorge lotus dewGrove bambooHollow van_moc_khe u_truc_tieu_canh'],
 ['fish bird lantern cloud','city frontierCity spiritCity'],
 ['fish butterfly bird cloud','moonLake emeraldSea glassTideBasin ngan_nguyet_do'],
 ['bird cloud','dragon frost saltDunes ancientSwords cloudTerrace heavenIsle starSanctum nineHeavens dawnSealTerrace astralPalace originPrismCourt'],
 ['lantern smoke cloud','demonCity ma_mon_quan emberBellMonastery'],
 ['cloud','ember huyet_sa_hoang u_minh_ma_uyen'],
 ['lantern','echo ink mine heart huyen_tinh_dong fungalVault bronzeCourt swordTomb voidInkArchive'],
 ['bird cloud','loi_dai']
];
export const ECOLOGY_PROFILES=Object.freeze(Object.fromEntries(groups.flatMap(([types,maps])=>maps.split(' ').map(id=>[id,Object.freeze(types.split(' '))]))));
export const ECOLOGY_LABELS=Object.freeze({fish:'Cá bơi',butterfly:'Bướm bay',bird:'Chim bay',lantern:'Đèn lồng',smoke:'Khói bếp',cloud:'Mây trôi'});
export function ecologyProfile(z){
 if(!z||z.studio?.background||z.studio?.blank||z.studio?.collisionMode==='replace')return [];
 return ECOLOGY_PROFILES[z.id]||ECOLOGY_PROFILES[z.studio?.terrainSource]||[];
}
const sin=Math.sin,cos=Math.cos,TAU=Math.PI*2,fract=n=>n-Math.floor(n);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const seed=(x,y)=>fract(Math.sin(x*12.9898+y*78.233)*43758.5453);
function bounds(o){
 if([o.x1,o.y1,o.x2,o.y2].every(Number.isFinite))return{x:(o.x1+o.x2)/2,y:(o.y1+o.y2)/2,rx:(o.x2-o.x1)/2,ry:(o.y2-o.y1)/2,round:false};
 if([o.x,o.y,o.r].every(Number.isFinite))return{x:o.x,y:o.y,rx:o.r,ry:o.r,round:true};
 return null;
}
function spaced(list,p,min){if(list.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<min))return false;list.push(p);return true;}
function at(z,list,kind,x,y,rx,ry,variant=0,phase=0){
 if(x<20||y<20||x>z.w-20||y>z.h-20)return;
 const p={kind,x,y,rx,ry,variant,phase:phase+seed(x,y)*TAU};
 spaced(list,p,kind==='fish'?48:kind==='lantern'?70:kind==='smoke'?120:kind==='cloud'?460:140);
}
export function createEcologyScene(z,obstacles=[],features=[],sources=[]){
 const profile=ecologyProfile(z),byKind=Object.fromEntries(Object.keys(ECOLOGY_LABELS).map(k=>[k,[]]));
 const list=k=>byKind[k];const has=k=>profile.includes(k);
 if(!profile.length)return {profile,byKind};
 // Water paths stay strictly inside a real water collider; bridge cutouts are excluded.
 if(has('fish'))for(const o of obstacles){
  if(o.kind!=='water')continue;const b=bounds(o);if(!b||Math.min(b.rx,b.ry)<27)continue;
  const count=Math.max(b.rx,b.ry)>160?2:1;
  for(let i=0;i<count;i++){
   const k=count===2?(i?1:-1):0,dx=b.rx>b.ry?k*b.rx*.32:0,dy=b.rx<=b.ry?k*b.ry*.32:0;
   const x=b.x+dx,y=b.y+dy,rx=Math.min(92,b.rx*(count===2&&dx?.24:.43)),ry=Math.min(48,b.ry*(count===2&&dy?.24:.43));
   if(x-rx-14>=0&&x+rx+14<=z.w&&y-ry-10>=0&&y+ry+10<=z.h)at(z,list('fish'),'fish',x,y,rx,ry,i%2,i*2.4);
  }
 }
 // Butterflies follow vegetation (not the camera or player); avoid underground and lava maps.
 if(has('butterfly')){
  const plants=[...features.filter(p=>['grove','flower','pine','bamboo'].includes(p.visual)),...obstacles.filter(o=>o.kind==='tree'||o.kind==='bush'),...sources];
  for(const p of plants){if(!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;at(z,list('butterfly'),'butterfly',p.x,p.y-22,32+seed(p.x,p.y)*25,18,Math.floor(seed(p.y,p.x)*3));if(list('butterfly').length>=24)break;}
 }
 // Anchor roofs/eaves to actual building rectangles. No hanging lights on empty roads.
 if(has('lantern')||has('smoke')){
  const houses=obstacles.filter(o=>o.kind==='building').map(bounds).filter(b=>b&&b.rx>=25&&b.ry>=24&&b.rx<320&&b.ry<280);
  for(const b of houses){
   const x=b.x+b.rx*.52,y=b.y+b.ry*.75;
   if(has('lantern'))at(z,list('lantern'),'lantern',x,y,0,0,z.id==='demonCity'||z.id==='ma_mon_quan'?2:z.id==='spiritCity'?1:0);
   if(has('smoke')&&list('smoke').length<7)at(z,list('smoke'),'smoke',b.x-b.rx*.22,b.y-b.ry*.48,0,0,z.id==='demonCity'?1:0);
   if(list('lantern').length>=16)break;
  }
 }
 // Sparse deterministic sky lanes. Never camera-relative; no spawn in dungeon interiors.
 if(has('bird')||has('cloud')){
  const stride=has('cloud')?820:700;
  for(let y=260;y<z.h-110;y+=stride)for(let x=260;x<z.w-110;x+=stride){
   const q=seed(x,y),px=clamp(x+(q-.5)*160,110,z.w-110),py=clamp(y+(seed(y,x)-.5)*120,100,z.h-100);
   if(has('bird'))at(z,list('bird'),'bird',px,py,Math.min(112,px-30,z.w-px-30),38,Math.floor(q*2));
   if(has('cloud'))at(z,list('cloud'),'cloud',px,Math.max(100,py-95),Math.min(165,px-55,z.w-px-55),24,z.id==='demonCity'||z.id==='ember'||z.id==='huyet_sa_hoang'?1:0);
  }
 }
 // Cache nearby resting anchors at map build time; do not search each frame.
 const roosts=[...features.filter(p=>['grove','pine','bamboo','flower'].includes(p.visual)),...obstacles.filter(o=>o.kind==='tree'||o.kind==='building').map(o=>{const b=bounds(o);return b?{x:b.x,y:b.y,r:b.ry}:null;}).filter(Boolean)];
 for(const p of list('bird')){let best=null,distance=420;for(const a of roosts){if(!Number.isFinite(a.x)||!Number.isFinite(a.y))continue;const d=Math.hypot(a.x-p.x,a.y-p.y);if(d<distance){distance=d;best=a;}}if(best)p.roost={x:best.x,y:clamp(best.y-Math.min(70,Math.max(15,(best.r||45)*.55)),25,z.h-25)};}
 return {profile,byKind};
}
export function ecologyCounts(scene){return Object.fromEntries(Object.entries(scene?.byKind||{}).map(([k,v])=>[k,v.length]));}
// Pixels: transparent '.', dark silhouette 'o', midtone 'm', highlight 'h', warm accent 'a'.
const fish=[
 ['....oo.......','..oommoo...o.','.omhhammo.oo.','omhhammmooao.','.ommmmmoo.oo.','..oooooo...o.','.............'],
 ['....oo.......','..oommoo.....','.omhhammoo.o.','omhhammmooao.','.ommmmmooo.o.','..oooooo.....','.............'],
 ['....oo.......','..oommoo..oo.','.omhhammo.o..','omhhammmooao.','.ommmmmoo.o..','..oooooo..oo.','.............']
];
const butterfly=[
 ['.oo.....oo.','omho...ohmo','ohhmo.omhho','.ommo.ommo.','..oaoooao..','.ohhooohho.','..omooomo..','...o.o.o...'],
 ['...........','...oo.oo...','..ohmomho..','...omo mo..'.replace(' ','.'),'....oao....','...omomo...','....o.o....','...........'],
 ['...o...o...','..oho.oho..','..omha hmo.'.replace(' ','.'),'...oooao...','....oao....','...ohoho...','....o.o....','...........']
];
const bird=[
 ['oo...........oo','.moo.......oom.','..hmoo...oomh..','...hhmooomhh...','....omhmhmo....','.....ommooa....','.......oo......'],
 ['...............','...............','ooo.........ooo','.hhmo.....omh h.'.replace(' ',''),'..hhmmooommhh..','....omhmhmoa...','......oo.......'],
 ['...............','......o........','.....omo.......','....ohhmooa....','..oohhmmoo.....','.omhmoo.oomho..','oo..........oo.']
];
const lantern=[['...ooo...','....o....','..ooooo..','.ommmmm o.'.replace(' ',''),'omahahamo','omahahamo','omahahamo','.ommmmo..','..ooooo..','....a....','...aaa...','....a....']];
const smoke=[['....ooo....','..oommmoo..','.ommhhhmmo.','omhhhhhmmmo','.ommhhhmmo.','...ooooo...'],['...ooo.....','.oommmooo..','omhhhhhmm o'.replace(' ',''),'.ommhhhmmo.','..ooooooo..','...........']];
const cloud=[['........ooooo.............','.....ooommmmmoooo.........','...oommhhhhhhmmmmoooo.....','..omhhhhhhhhhhhhmmmmmooo..','.omhhhhhhhhhhhhhhhmmmmmo..','ommhhhhhhhhhhhhhhmmmmmmmo.','.ommmmmmmmmmmmmmmmmmmmmo..','..ooooooooooooooooooooo...']];
const art={fish,butterfly,bird,lantern,smoke,cloud};
const palettes={fish:[['#604c39','#cb8247','#ffe0b1','#edac51'],['#365a65','#88b3af','#e4f0d6','#d6c38a']],butterfly:[['#513544','#d68eae','#ffe2dd','#ecbb64'],['#334c5b','#729dd0','#d3f1ec','#e4c989'],['#625333','#dbaa5f','#fff1ad','#d1d28b']],bird:[['#43515d','#a3b9bd','#f3e9d4','#e7b773'],['#543e43','#a3847a','#efd0af','#e5b871']],lantern:[['#503533','#a13f37','#ffbc65','#e3a951'],['#5a5146','#bca76b','#fff3b0','#e7bd64'],['#49304c','#9b4f81','#f0b0da','#d48eb7'],['#493733','#793d35','#bd7460','#9a764e'],['#4e493d','#807552','#b6a67b','#a09363'],['#423345','#654064','#aa79a3','#90628a']],smoke:[['#697d7b','#a5b6af','#e5e3ce','#d6cec0'],['#665661','#a58a90','#d6a9a2','#dd9378']],cloud:[['#659299','#b1d0ca','#e5ece0','#c9e3de'],['#704c63','#a48a9b','#ddbec5','#c9a29e']]};
let atlas=null,frameMap=null;
function buildAtlas(){
 if(atlas||typeof document==='undefined')return atlas;
 const c=document.createElement('canvas');c.width=32*12;c.height=16*8;const g=c.getContext('2d');if(!g)return null;
 const map=new Map();let slot=0;
 for(const [kind,frames] of Object.entries(art))for(let v=0;v<palettes[kind].length;v++)for(let f=0;f<frames.length;f++){
  const rows=frames[f],w=Math.max(...rows.map(r=>r.length)),h=rows.length,x=slot%12*32,y=Math.floor(slot/12)*16;slot++;
  const pal=palettes[kind][v];rows.forEach((r,iy)=>[...r].forEach((ch,ix)=>{const k='omha'.indexOf(ch);if(k>=0){g.fillStyle=pal[k];g.fillRect(x+ix,y+iy,1,1);}}));map.set(kind+':'+v+':'+f,{x,y,w,h});
 }
 atlas=c;frameMap=map;return c;
}
function stamp(g,kind,v,f,x,y,scale,flip=false,alpha=1){
 const img=buildAtlas();if(!img)return false;const a=frameMap.get(kind+':'+v%palettes[kind].length+':'+f%art[kind].length);
 if(!a)return false;g.save();g.globalAlpha=alpha;g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);g.drawImage(img,a.x,a.y,a.w,a.h,-a.w*scale/2,-a.h*scale/2,a.w*scale,a.h*scale);g.restore();return true;
}
export const ECOLOGY_BUDGET=Object.freeze({fish:4,butterfly:4,bird:3,lantern:5,smoke:3,cloud:2});
export function ecologyPose(p,t,light=null){
 const q=t*(p.kind==='fish'?.78:p.kind==='bird'?.32:p.kind==='cloud'?.105:1.22)+p.phase;
 if(p.kind==='fish')return{x:p.x+cos(q)*p.rx,y:p.y+sin(q)*p.ry,flip:sin(q)<0,frame:Math.floor(t*7+p.phase)%3};
 if(p.kind==='butterfly')return{x:p.x+sin(q)*p.rx,y:p.y+sin(q*1.7)*p.ry-12,flip:cos(q)>0,frame:Math.floor(t*9+p.phase)%3};
 if(p.kind==='bird'){let x=p.x+sin(q)*p.rx,y=p.y+cos(q*.9)*p.ry-30,flip=cos(q)<0;const rest=light?.roost||0;if(p.roost&&rest>0){flip=p.roost.x<x;x+=(p.roost.x-x)*rest;y+=(p.roost.y-y)*rest;}return{x,y,flip,frame:Math.floor(t*5+p.phase)%3,alpha:1-Math.pow(rest,3)};}
 if(p.kind==='cloud')return{x:p.x+sin(q)*p.rx,y:p.y+cos(q)*p.ry,frame:0,flip:false};
 return{x:p.x,y:p.y,frame:0,flip:false};
}
const visible=(p,v,pad)=>!v||p.x+pad>=v.x&&p.x-pad<=v.x+v.w&&p.y+pad>=v.y&&p.y-pad<=v.y+v.h;
export function drawEcology(g,scene,view,t,{wide=false,enabled=true,only=null,light=null,animate=true}={}){
 const counts=Object.fromEntries(Object.keys(ECOLOGY_LABELS).map(k=>[k,0]));if(!scene||!enabled)return counts;
 // One atlas, capped draw calls. Draw in world ground layer before characters/skills.
 for(const kind of ['cloud','fish','butterfly','bird','lantern','smoke']){
  if(only&&only!==kind)continue;
  if(!animate&&kind!=='lantern')continue;
  const night=light?.night||0;if((kind==='bird'&&(light?.roost||0)>=.999)||(kind==='butterfly'&&Math.max(night,light?.shelter||0)>=.98))continue;
  const budget=ECOLOGY_BUDGET[kind]+(wide?2:0);
  for(const p of scene.byKind[kind]||[]){
   if(counts[kind]>=budget)break;
   if(!visible(p,view,Math.max(p.rx,p.ry)+100))continue;
   const pos=ecologyPose(p,t,light);if(!visible(pos,view,kind==='cloud'?100:kind==='smoke'?65:30))continue;
   let drawn=false;
   if(kind==='lantern'){const a=animate?.10*sin(t*1.9+p.phase):0;g.save();g.translate(p.x,p.y);g.rotate(a);g.fillStyle='#735642';g.fillRect(-1,-3,2,6);if(night<.98)drawn=stamp(g,kind,p.variant+3,0,0,15,2,false,.96);if(night>.02)drawn=stamp(g,kind,p.variant,0,0,15,2,false,.96*night)||drawn;g.restore();}
   else if(kind==='smoke'){
    for(let i=0;i<3;i++){const q=fract(t*.24+i/3+p.phase/TAU);drawn=stamp(g,kind,p.variant,i%2,p.x+q*27+sin(q*5+p.phase)*8,p.y-q*62,1.4+q*1.7,false,(1-q)*.32)||drawn;}
   }else if(kind==='fish'){drawn=stamp(g,kind,p.variant,pos.frame,pos.x,pos.y,1.65,pos.flip,.76);}
   else if(kind==='butterfly'){drawn=stamp(g,kind,p.variant,pos.frame,pos.x,pos.y,1.55,pos.flip,.95*(1-Math.max(night,light?.shelter||0)));}
   else if(kind==='bird'){drawn=stamp(g,kind,p.variant,pos.frame,pos.x,pos.y,1.65,pos.flip,.86*(pos.alpha??1));}
   else if(kind==='cloud'){drawn=stamp(g,kind,p.variant,0,pos.x,pos.y,5,false,.16+.04*night);}
   if(drawn)counts[kind]++;
  }
 }
 return counts;
}
