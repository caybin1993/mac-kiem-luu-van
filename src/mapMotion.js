// Decorative, deterministic world motion. No gameplay state, collision, timers, or network.
import {drawMaterialProp} from './landscapeMaterials.js';
import {createEcologyScene,drawEcology} from './mapEcology.js';
import {createNightLife} from './mapDaylight.js';

const themes={
 blossom:{label:'Hoa rơi · gió nhẹ',particle:'petal',color:'#ffd0e4',water:'#b6ecf4'},
 forest:{label:'Lá bay · cây lay',particle:'leaf',color:'#b7dc86',water:'#a6e9da'},
 marsh:{label:'Đom đóm · nước gợn',particle:'wisp',color:'#b0f9c0',water:'#a2eada'},
 river:{label:'Nước chảy · bọt thác',particle:'mist',color:'#d5faff',water:'#c9f7ff',fall:true},
 crystal:{label:'Tinh thể phát sáng',particle:'spark',color:'#a9dfff',water:'#bce9ff'},
 violet:{label:'Tử tinh · linh quang',particle:'spark',color:'#d5a9ff',water:'#d4bbff'},
 gold:{label:'Kim quang · bụi linh',particle:'spark',color:'#ffe3a2',water:'#d7e5ba'},
 frost:{label:'Tuyết rơi · băng quang',particle:'snow',color:'#e0f8ff',water:'#b9e8ff'},
 fire:{label:'Tàn lửa · dòng nham',particle:'ember',color:'#ffba65',water:'#ffbd62',lava:true},
 cloud:{label:'Mây nhẹ · tiên quang',particle:'mist',color:'#e8f8f3',water:'#d5f6ff'},
 sea:{label:'Linh thủy · sóng sáng',particle:'mist',color:'#b5f7ec',water:'#bdf6ff',fall:true},
 abyss:{label:'Ma tinh · hồn quang',particle:'wisp',color:'#da9bff',water:'#c399ef'},
 blood:{label:'Huyết diệp · ma hỏa',particle:'ember',color:'#ff9b91',water:'#ff916c',lava:true}
};
const groups={
 blossom:['village','tea','sakura','lotus','dewGrove','trang_vien'],
 forest:['pine','bambooHollow','van_moc_khe','u_truc_tieu_canh'],
 marsh:['marsh','heart'],
 river:['gorge','valley'],
 crystal:['echo','huyen_tinh_dong','starSanctum','nineHeavens'],
 violet:['ink','fungalVault','voidInkArchive','astralPalace','originPrismCourt'],
 gold:['mine','dragon','city','town','saltDunes','bronzeCourt','ancientSwords','swordTomb','loi_dai','dawnSealTerrace'],
 frost:['frost'],
 fire:['ember','emberBellMonastery'],
 cloud:['frontierCity','spiritCity','cloudTerrace','heavenIsle'],
 sea:['moonLake','emeraldSea','glassTideBasin','ngan_nguyet_do'],
 abyss:['demonCity','ma_mon_quan','u_minh_ma_uyen'],
 blood:['huyet_sa_hoang']
};
export const MAP_MOTION_PROFILES=Object.freeze(Object.fromEntries(Object.entries(groups).flatMap(([id,maps])=>maps.map(map=>[map,Object.freeze({...themes[id],theme:id})]))));
export function mapMotionProfile(z){if(!z||z.studio?.background||z.studio?.blank||z.studio?.collisionMode==='replace')return null;return MAP_MOTION_PROFILES[z.id]||MAP_MOTION_PROFILES[z.studio?.terrainSource]||null;}
const sin=Math.sin,TAU=Math.PI*2,fract=n=>n-Math.floor(n);
let preference;
export function reducedMapMotion(){if(preference===undefined)preference=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;return Boolean(preference?.matches);}
export function motionTick(t){return Math.max(0,Math.floor((Number.isFinite(t)?t:0)*20)/20);}
export function motionVisible(p,v,pad=0){return !v||p.x+pad>=v.x&&p.x-pad<=v.x+v.w&&p.y+pad>=v.y&&p.y-pad<=v.y+v.h;}
export function isMovingMaterial(visual){return ['pine','flower','bamboo','crystal'].includes(visual);}
const wind=(x,y,t)=>.018*sin(t*1.6+x*.012+y*.006)+.009*sin(t*2.9+y*.008);
// Shear only the upper silhouette, preserving the foot at x/y. No rotation of the ground.
export function withMapSway(g,x,y,t,draw,strength=1){g.save();g.translate(x,y);g.transform(1,0,wind(x,y,motionTick(t))*strength,1,0,0);g.translate(-x,-y);try{return draw();}finally{g.restore();}}
const signatureTrees=new Set(['sakura','dewGrove','huyet_sa_hoang','van_moc_khe']);
const signatureGlow=new Set(['echo','ink','heart','frost','ember','lotus','starSanctum','nineHeavens','dawnSealTerrace','glassTideBasin','emberBellMonastery','originPrismCourt','fungalVault','emeraldSea','astralPalace','heavenIsle','u_minh_ma_uyen','ngan_nguyet_do','huyen_tinh_dong','u_truc_tieu_canh']);
export function signatureMotionKind(id){return signatureTrees.has(id)?'tree':signatureGlow.has(id)?'glow':null;}
function pixelGlow(g,x,y,r,color,t,phase=0){
 const pulse=.5+.5*sin(t*2.1+phase),q=Math.round(r*(.28+pulse*.18));
 g.save();g.fillStyle=color;g.globalAlpha=.10+.10*pulse;g.fillRect(Math.round(x-q),Math.round(y-q*.6),2*q,Math.max(2,q*1.2));g.globalAlpha=.38+.40*pulse;
 const k=Math.max(2,Math.round(r*.09));g.fillRect(Math.round(x-k*2),Math.round(y-k/2),k*4,k);g.fillRect(Math.round(x-k/2),Math.round(y-k*2),k,k*4);g.globalAlpha=.85;g.fillStyle='#fff6e3';g.fillRect(Math.round(x),Math.round(y),k,k);g.restore();
}
export function drawDecorationGlint(g,x,y,size,time,color='#bfedff'){if(!reducedMapMotion())pixelGlow(g,x,y,Math.min(19,size*.13),color,motionTick(time),x*.015);}
export function drawSignatureGlint(g,z,p,t){const theme=mapMotionProfile(z);if(theme&&signatureMotionKind(p.signature)==='glow'&&!reducedMapMotion())pixelGlow(g,p.x,p.y-p.size*.42,Math.min(25,p.size*.13),theme.color,motionTick(t),p.x*.013);}
export function pushMotionProps(g,z,points,list,view,time,animate=true){
 const theme=mapMotionProfile(z),t=motionTick(time),budget=view&&view.w*view.h>1800000?14:22;
 let animated=0;
 for(const p of points||[]){const size=Math.max(44,Math.min(300,p.r*2.9));if(!motionVisible(p,view,size))continue;const active=Boolean(theme&&animate&&!reducedMapMotion()&&animated<budget);if(active)animated++;
 list.push({y:p.y,fn:()=>{const draw=()=>drawMaterialProp(g,p.spec,p.visual,p.x,p.y,p.r,p.variant);if(active&&p.visual!=='crystal')withMapSway(g,p.x,p.y,t,draw,p.visual==='bamboo'?1.5:1);else draw();if(active&&p.visual==='crystal')pixelGlow(g,p.x,p.y-size*.55,Math.min(20,size*.17),theme.color,t,p.x*.012);}});
 }
 return animated;
}
function waterAnchor(o){
 if(o.kind!=='water')return null;
 if(Number.isFinite(o.r)&&o.r>30)return{x:o.x,y:o.y,r:o.r,w:o.r*1.35,h:o.r*1.35,round:true};
 if([o.x1,o.x2,o.y1,o.y2].every(Number.isFinite)&&o.x2-o.x1>34&&o.y2-o.y1>34)return{x:(o.x1+o.x2)/2,y:(o.y1+o.y2)/2,w:o.x2-o.x1-16,h:o.y2-o.y1-16,round:false};
 return null;
}
// Build only when the map/obstacles/background changes, never in the frame loop.
export function createMapMotionScene(z,obstacles=[],features=[],signatures=[]){
 const profile=mapMotionProfile(z);if(!profile)return null;
 const water=obstacles.map(waterAnchor).filter(Boolean).filter(a=>a.x>0&&a.y>0&&a.x<z.w&&a.y<z.h);
 // A cascade belongs to a real water feature. Never draw it on roads or the arena.
 const waterfall=z.id==='tea'||profile.fall&&!z.tiledBiome;
 const falls=waterfall?water.filter(a=>a.h>100&&a.w>70).sort((a,b)=>Math.hypot(a.x-z.spawn.x,a.y-z.spawn.y)-Math.hypot(b.x-z.spawn.x,b.y-z.spawn.y)).slice(0,1):[];
 const sources=[...features.filter(f=>['grove','flower','pine','bamboo','crystal'].includes(f.visual)),...obstacles.filter(o=>o.kind==='tree'&&Number.isFinite(o.x)&&Number.isFinite(o.y)),...signatures].filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
 // A few local emitters near the entrance ensure that the atmosphere is visible even in sparse maps.
 sources.push({x:z.spawn.x,y:z.spawn.y,r:85});
 const unique=[];for(const p of sources){if(unique.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<65))continue;unique.push({x:p.x,y:p.y,r:Math.min(150,Math.max(35,p.r||p.size||55))});}
 const ecology=createEcologyScene(z,obstacles,features,unique);return {profile,water,falls,sources:unique,ecology,nightLife:createNightLife(z,obstacles,features,ecology)};
}
function ripple(g,a,t,c,lava=false){
 const n=6;
 g.save();g.fillStyle=c;
 for(let i=0;i<n;i++){const phase=fract(i/n+t*(lava?.12:.21));const ox=(fract(i*.618+t*.045)-.5)*a.w*.62,oy=(phase-.5)*a.h*.64;const len=Math.min(30,a.w*.18)*(1+sin(phase*Math.PI));g.globalAlpha=(.13+.24*sin(phase*Math.PI));g.fillRect(Math.round(a.x+ox-len/2),Math.round(a.y+oy),Math.round(len),lava?3:2);}
 g.restore();
}
function cascade(g,a,t,c){
 const w=Math.min(76,a.w*.57),h=Math.min(108,a.h*.60),x=Math.round(a.x-w/2),y=Math.round(a.y-h/2);
 g.save();g.imageSmoothingEnabled=false;
 // An irregular dark ledge and layered translucent blue-white streams. The base stays inside water.
 for(let i=0;i<9;i++){const dx=Math.round(i*w/9),edge=3+(i*7%5);g.globalAlpha=.62;g.fillStyle='#284d62';g.fillRect(x+dx,y-edge,Math.ceil(w/9)+1,edge+6);g.globalAlpha=.7;g.fillStyle='#6d9fa1';g.fillRect(x+dx,y-edge,Math.ceil(w/9),2);}
 for(let i=0;i<8;i++){const dx=Math.round(i*w/8),top=2+i%3,depth=h-8+(i*3%7);g.globalAlpha=.22+(i%3)*.06;g.fillStyle=i%2?'#b5e8f2':'#57a8c9';g.fillRect(x+dx,y+top,Math.ceil(w/8),depth);g.fillStyle=c;for(let j=0;j<3;j++){const yy=y+top+fract(t*.78+i*.31+j/3)*(depth-10);g.globalAlpha=.44+(i%3)*.13;g.fillRect(x+dx+2,Math.round(yy),2+(i%2),Math.min(11,depth-yy+y+top));}}
 // White foam at the foot spreads in short stepped fragments and fades out.
 g.fillStyle=c;for(let i=0;i<10;i++){const p=fract(t*.7+i*.1),dx=(i-4.5)*w*.10;g.globalAlpha=.54*(1-p);g.fillRect(Math.round(a.x+dx-p*5),Math.round(y+h-5+p*10),5+Math.round(p*9),2+(i%2));}
 g.restore();
}
export function drawMapMotion(g,scene,view,time,{animate=true,wide=false,ecology=true,light=null,weatherDynamic=false}={}){
 const stats={water:0,falls:0,particles:0};if(!scene)return stats;if(!animate||reducedMapMotion()){if(light&&ecology!==false)stats.ecology=drawEcology(g,scene.ecology,view,0,{wide,light,animate:false,only:typeof ecology==='string'?ecology:null});return stats;}
 const t=motionTick(time),{profile,water,falls,sources}=scene,limit=wide?4:3,particleBudget=wide?28:18;
 for(const a of water){if(stats.water>=limit)break;if(!motionVisible(a,view,Math.max(a.w,a.h)/2))continue;ripple(g,a,t,profile.water,profile.lava);stats.water++;}
 for(const a of falls){if(!motionVisible(a,view,Math.max(a.w,a.h)/2))continue;cascade(g,a,t,profile.water);stats.falls++;}
 // Limit particles independently of world size. Positions derive from fixed map anchors,
 // not the camera; walking or panning never drags them along.
 g.save();g.fillStyle=profile.color;
 for(let i=0;i<sources.length&&stats.particles<particleBudget&&!(weatherDynamic&&profile.particle==='snow');i++){const a=sources[i];if(!motionVisible(a,view,a.r+100))continue;for(let j=0;j<4&&stats.particles<particleBudget;j++){
 const k=i*4+j,phase=fract(k*.381966+t*(profile.particle==='snow'?.12:.18)),alpha=sin(phase*Math.PI);
 let x=a.x+(fract(k*.618)-.5)*a.r*1.6+sin(t*1.15+k)*20, y=a.y-a.r*.75+(phase-.5)*a.r*1.8;
 if(profile.particle==='ember'||profile.particle==='wisp')y=a.y+a.r*.35-phase*a.r*1.55;
 if(profile.particle==='spark')y=a.y-a.r*.35+sin(t*1.4+k)*14;
 if(!motionVisible({x,y},view,8))continue;
 x=Math.round(x);y=Math.round(y);g.globalAlpha=(.22+.56*alpha);
 if(profile.particle==='petal'||profile.particle==='leaf'){const s=2+Math.round(Math.abs(sin(t*2+k))*3);g.fillRect(x,y,s,3);g.fillRect(x+1,y-2,Math.max(1,s-2),2);}
 else if(profile.particle==='mist'){g.globalAlpha=.14+.12*alpha;g.fillRect(x-8,y,16+Math.round(alpha*12),2);}
 else if(profile.particle==='spark'){g.fillRect(x-3,y,7,2);g.fillRect(x,y-3,2,7);}
 else {g.fillRect(x,y,3,3);if(profile.particle==='wisp'){g.globalAlpha=.12;g.fillRect(x-3,y-3,9,9);}}
 stats.particles++;
 }}
 g.restore();stats.ecology=drawEcology(g,scene.ecology,view,t,{wide,enabled:ecology!==false,only:typeof ecology==='string'?ecology:null,light});return stats;
}
