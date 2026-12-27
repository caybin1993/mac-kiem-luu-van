import { FRONTIER, FRONTIER_ART } from './frontier.js';
import { SPIRIT_REALM,SPIRIT_ART,SPIRIT_BLOCKS } from './spiritRealm.js';
import { EXPANSION_ART,EXPANSION_BLOCKS,NEXT_REALM_MAPS } from './worldCatalog.js';
const TAU=Math.PI*2;
export const FRONTIER_LOOKS=Object.fromEntries(FRONTIER.map((z,i)=>[z.id,{
 id:z.id,art:'assets/frontier/'+z.id+'.png',
 motif:['petal','leaf','sand','ripple','crystal','ember','cloud','spark'][i],
 accent:z.accent
}]));
const FLYING=new Set(['bee','butterfly','bird','bat','fish','wisp','lantern','mask','dragon','crane','ray','jelly','moth','orbit','swordSpirit','bladeSwarm','hawk','skyDragon','phoenix','leviathan','lotus']);
export function frontierBody(kind){
 const spec=FRONTIER_ART[kind]||SPIRIT_ART[kind]||EXPANSION_ART[kind];if(!spec)return null;
 return {boss:spec.role==='boss',flying:FLYING.has(spec.shape),heavy:spec.role==='heavy',accent:spec.light,shape:spec.shape,
  size:(SPIRIT_ART[kind]||EXPANSION_ART[kind])?(spec.role==='boss'?156:spec.role==='heavy'?92:spec.role==='swift'?78:83):(spec.role==='boss'?112:spec.role==='heavy'?70:spec.role==='swift'?62:64)};
}
// Illustrated terrain masks are normalized to 600 x 700, independent of resolution.
export const FRONTIER_BLOCKS={
 dewGrove:[[0,0,68,310],[0,388,74,700],[530,0,600,310],[528,388,600,700],[80,0,240,62],[360,0,520,62],[80,642,250,700],[350,642,520,700]],
 bambooHollow:[[0,0,80,307],[0,392,82,700],[520,0,600,307],[520,392,600,700],[90,0,234,70],[366,0,510,70],[86,638,226,700],[374,638,520,700]],
 saltDunes:[[0,0,70,306],[0,394,70,700],[530,0,600,306],[530,394,600,700],[74,0,235,65],[365,0,526,65],[80,640,225,700],[375,640,520,700]],
 moonLake:[[0,0,85,305],[0,395,85,700],[515,0,600,305],[515,395,600,700],[90,0,235,67],[365,0,510,67],[90,640,235,700],[365,640,510,700]],
 fungalVault:[[0,0,75,305],[0,395,75,700],[525,0,600,305],[525,395,600,700],[80,0,232,65],[368,0,520,65],[90,642,230,700],[370,642,510,700]],
 bronzeCourt:[[0,0,72,306],[0,394,72,700],[528,0,600,306],[528,394,600,700],[78,0,233,62],[367,0,522,62],[80,642,236,700],[364,642,520,700]],
 cloudTerrace:[[0,0,86,306],[0,394,86,700],[514,0,600,306],[514,394,600,700],[90,0,235,67],[365,0,510,67],[90,640,235,700],[365,640,510,700]],
 starSanctum:[[0,0,80,306],[0,394,80,700],[520,0,600,306],[520,394,600,700],[84,0,235,65],[365,0,516,65],[88,640,235,700],[365,640,512,700]]
};
export function illustratedFrontierObstacles(z){
 const rects=(z.spirit?(SPIRIT_BLOCKS[z.id]||EXPANSION_BLOCKS[z.id]):FRONTIER_BLOCKS[z.id])||[],sx=z.w/(z.spirit?700:600),sy=z.h/(z.spirit?800:700),pts=[];
 const lowTerrain={dewGrove:'tree',bambooHollow:'tree',moonLake:'water',fungalVault:'tree',saltDunes:'rock'}[z.id];
 for(const [x1,y1,x2,y2] of rects){
  const w=x2-x1,h=y2-y1,r=Math.max(8,Math.min(23,Math.min(w,h)*.48));
  const nx=Math.max(1,Math.ceil(w/(r*1.3))),ny=Math.max(1,Math.ceil(h/(r*1.3)));
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)pts.push({x:(x1+(i+.5)*w/nx)*sx,y:(y1+(j+.5)*h/ny)*sy,r:r*Math.min(sx,sy),seed:pts.length,kind:lowTerrain||'terrain',flyPassable:!!lowTerrain});
 }
 const keyPoints=[z.spawn,...z.portals,...z.props,{x:z.w*.5,y:z.h*.25}];
 return pts.filter(o=>!keyPoints.some(p=>Math.hypot(o.x-p.x,o.y-p.y)<o.r+52));
}
export function drawIllustratedFrontier(z,img){
 const s=Math.min(1,2048/Math.max(z.w,z.h));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(z.w*s));c.height=Math.max(1,Math.round(z.h*s));
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(img,0,0,c.width,c.height);return c;
}
function petal(g,x,y,sz,angle,color){
 g.save();g.translate(x,y);g.rotate(angle);g.fillStyle=color;g.beginPath();g.ellipse(0,0,sz,sz*.43,0,0,TAU);g.fill();g.restore();
}
function diamond(g,x,y,r,c){
 g.fillStyle=c;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.55,y);g.lineTo(x,y+r);g.lineTo(x-r*.55,y);g.closePath();g.fill();
}
const fract=x=>x-Math.floor(x);
export function drawFrontierAmbience(g,z,t,camera,vw,vh){
 const look=FRONTIER_LOOKS[z.id]||SPIRIT_REALM.find(s=>s.id===z.id)||NEXT_REALM_MAPS.find(s=>s.id===z.id)?.ambience;if(!look)return;
 const m=look.motif;
 g.save();g.lineCap='round';
 for(let i=0;i<72;i++){
  const phase=fract(i*.618033+t*(m==='sand'?.13:.045));
  const x=(fract(i*.381966+t*(m==='sand'?.033:.006))*z.w);
  const y=fract(i*.7231+(m==='petal'||m==='leaf'?t*.008:0))*z.h;
  if(x<camera.x-25||x>camera.x+vw+25||y<camera.y-25||y>camera.y+vh+25)continue;
  const fade=Math.sin(phase*Math.PI),s=2+(i%4)*.7;
  g.globalAlpha=fade*(m==='sand'?.34:.56);
  if(m==='petal'||m==='leaf'){
   petal(g,x+Math.sin(t+i)*10,y+Math.cos(t*.7+i)*6,s,t+i,m==='leaf'?'#a9df95':'#ffd0bc');
   if(m==='leaf'){g.strokeStyle='#b1e2a0';g.lineWidth=.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y-3);g.stroke();}
  }else if(m==='sand'){
   g.strokeStyle='#ffe4b2';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+8+phase*15,y+1);g.stroke();
  }else if(m==='cloud'){
   g.globalAlpha=fade*.19;g.fillStyle='#e0f7ff';g.beginPath();g.ellipse(x,y,12+s*2,2.4,0,0,TAU);g.fill();
  }else if(m==='ripple'){
   // Tiny floating silver motes rather than broad water circles on walkable ground.
   diamond(g,x,y,1.5+s*.4,'#c8fff5');
  }else{
   diamond(g,x,y-8*phase,s*.74,m==='ember'?'#ffe2a1':m==='crystal'?'#e4b6ff':'#c2dcff');
   if(m==='spark'&&i%7===0){g.strokeStyle='#9bb5ff';g.lineWidth=1;g.beginPath();g.moveTo(x-3,y-4);g.lineTo(x+2,y);g.lineTo(x-1,y+3);g.lineTo(x+5,y+5);g.stroke();}
  }
 }
 g.restore();
}
export function drawFrontierBossAura(g,e,t,w,h){
 const spec=FRONTIER_ART[e.kind]||SPIRIT_ART[e.kind]||EXPANSION_ART[e.kind];if(!spec||!e.boss||e.dead)return;
 const c=spec.light,a=e.phase===2?.92:.56,rot=t*.45,rx=w*.38,ry=h*.12,yy=h*.34;
 g.save();g.globalAlpha=a;g.lineWidth=1.4;g.strokeStyle=c;
 g.beginPath();g.ellipse(0,yy,rx,ry,0,0,TAU);g.stroke();
 g.globalAlpha=a*.38;g.beginPath();g.ellipse(0,yy,rx+6,ry+3,0,0,TAU);g.stroke();
 for(let i=0;i<6;i++){
  const theta=i*TAU/6+rot,p=Math.sin(theta+t*.65)*2;g.globalAlpha=(.45+.2*p)*a;
  diamond(g,Math.cos(theta)*rx,yy+Math.sin(theta)*ry,2.8,c);
  if(e.phase===2&&i%2===0){g.globalAlpha=.5*a;diamond(g,Math.cos(theta)*rx*.9,yy-9-(t*15+i*9)%35,2.4,c);}
 }
 g.restore();
}
