import {frontierPortraitKey} from './frontierPortraits.js';
import {castForHit,timelineHits} from './studioCombatModel.js';

// Chủ đề, màu ngoài, màu sáng và số nhánh cho mỗi yêu quái.
const styles={
 'tea:ape':['leaf','#72d658','#fff0ab',5],
 'marsh:spider':['web','#36dca0','#cbfff3',7],
 'sakura:ape':['petal','#ff85b7','#fff1dc',6],
 'echo:spider':['crystal','#8493e0','#e8f2ff',5],
 'valley:spider':['fang','#f38644','#ffe6a4',4],
 'valley:bear':['claw','#9fdd86','#ffffba',3],
 'valley:bear:boss':['quake','#e6a74e','#ffe6a6',8],
 'heart:spider':['web','#29e4d6','#efffff',10],
 'lotus:tortoiseBoss':['wave','#46c9fa','#ffaddb',6],
 'dragon:skeleton':['blade','#c6b279','#f9ffce',3],
 'dragon:tortoiseBoss':['quake','#75c66c','#ffe498',7],
 'heavenIsle:jadeFox':['flame','#6feac7','#ffe9a6',5],
 heavenCrane:['feather','#4ca6fc','#f2fbff',5],
 gateGuardian:['rune','#ddad56','#fdf4bc',4],
 lotusFairy:['petal','#b485ff','#fff1d9',8],
 cloudQilin:['thunder','#58e2bf','#fce49e',5],
 pearlRay:['wave','#839bff','#fff0ef',5],
 coralJelly:['bubble','#bf7cff','#fff8df',7],
 royalCrab:['claw','#ff9257','#fff1bf',2],
 reefSerpent:['fang','#49dbb4','#e1ffad',6],
 seaDragonLord:['wave','#52e9b2','#fff1a7',9],
 bladeWisp:['blade','#b787ff','#e0ffff',3],
 ironWolf:['claw','#a5b7cc','#d4fbff',4],
 spectralKnight:['crescent','#4dabff','#ddedff',3],
 bladeSwarm:['blade','#56d9ef','#fff6ae',7],
 swordSovereign:['crescent','#8558ee','#ffd785',5],
 orbitCore:['orbit','#467af1','#bcfcff',7],
 constellationDeer:['orbit','#beb3ff','#fff592',5],
 starMoth:['feather','#f7c977','#a9dfff',8],
 astralSentinel:['crystal','#9b6afe','#ffd888',7],
 celestialMonarch:['rune','#7760ff','#ffd472',10],
 lightningFox:['thunder','#a168ff','#f6e6ff',6],
 thunderHawk:['feather','#547bff','#ffdc83',7],
 skyRyu:['wave','#974bff','#f9e4ff',7],
 thunderAutomaton:['thunder','#4270ff','#ffc578',8],
 phoenixEmpress:['flame','#b168fa','#ffe3aa',9],
 sunGateWarden:['rune','#f5ae37','#fff3ae',8],
 pearlBellJelly:['bubble','#a674ee','#a4ffff',9],
 bellForgeTitan:['quake','#fe7837','#fff09c',10],
 archiveSilentKnight:['crescent','#727cb7','#fff0ce',4],
 prismRuneObelisk:['crystal','#b480ff','#ffe28b',6],
 'huyet_sa_hoang:scorpion':['fang','#b32445','#ff9a7e',5],
 'huyet_sa_hoang:bandit':['crescent','#ef5843','#ffe4b6',2],
 'huyet_sa_hoang:cultivator':['rune','#ed313d','#ffbb92',7],
 'u_minh_ma_uyen:wraith':['flame','#52bbab','#daffee',7],
 'u_minh_ma_uyen:bat':['feather','#a446cf','#fbc6ff',6],
 'u_minh_ma_uyen:rogue':['blade','#ad4ba1','#f9d0fb',4],
 'tea:studio_region_tea_boss_mon:boss':['leaf','#a3d25a','#ffdc80',9],
 'sakura:studio_region_sakura_boss_mon:boss':['petal','#ed5997','#fff3b8',10]
};
export const FRONTIER_SKILL_KEYS=Object.freeze(Object.keys(styles));

const tau=2*Math.PI;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const radiusOf=cast=>clamp(Number(cast.radius||cast.skill?.radius)||38,24,112);

function cuePoints(cast){
 const skill=cast.skill;
 if(skill?.shape==='line'||skill?.shape==='cone'){
  const range=skill.shape==='line'?skill.length:skill.radius;
  const reach=range*.62;
  return [{x:cast.x+Math.cos(cast.angle)*reach,y:cast.y+Math.sin(cast.angle)*reach,
   radius:skill.shape==='line'?skill.width*.65:range*.30}];
 }
 return cast.zones?.length?cast.zones.slice(0,3):[cast];
}

function styleFor(enemy,zoneId){
 const key=frontierPortraitKey(enemy.kind,zoneId,enemy.boss);
 return styles[key]||null;
}

function pushEffect(world,enemy,cast,stage,x,y){
 const style=styleFor(enemy,world.zone.id);
 if(!style)return false;
 // Giới hạn chi phí vẽ trong bầy quái. Va chạm ưu tiên hơn vệt phóng.
 const effects=world.effects;
 const active=effects.filter(effect=>effect.type==='frontierSkill');
 if(active.length>=26){
  if(stage!=='hit')return true;
  const oldest=active.find(effect=>effect.stage==='release')||active[0];
  effects.splice(effects.indexOf(oldest),1);
 }
 const life=stage==='hit'?.58:.42;
 const fromX=enemy.x,fromY=enemy.y-16;
 effects.push({type:'frontierSkill',stage,style,x,y,fromX,fromY,radius:radiusOf(cast),
  heading:Math.atan2(y-enemy.y,x-enemy.x),life,maxLife:life});
 return true;
}

export function emitFrontierRelease(world,enemy,cast){
 let emitted=false;
 for(const point of cuePoints(cast)){
  if(pushEffect(world,enemy,point,'release',point.x,point.y))emitted=true;
 }
 return emitted;
}

export function applyFrontierTargetHit(world,enemy,cast,raw,stats,label){
 // Chỉ sinh hiệu ứng trên nhân vật khi playerDamage chấp nhận đòn.
 const x=world.player.x,y=world.player.y;
 const hit=world.playerDamage(raw,stats,label,enemy);
 if(hit)pushEffect(world,enemy,cast,'hit',x,y);
 return hit;
}

function ring(ctx,r,start=0,end=tau,ground=1){
 ctx.beginPath();ctx.ellipse(0,0,r,r*ground,0,start,end);ctx.stroke();
}
function line(ctx,...coords){
 ctx.beginPath();ctx.moveTo(coords[0],coords[1]);
 for(let i=2;i<coords.length;i+=2)ctx.lineTo(coords[i],coords[i+1]);
 ctx.stroke();
}
function token(ctx,kind,r,phase){
 const jitter=Math.sin(phase*9)*r*.13;
 switch(kind){
  case 'web':
   line(ctx,-r,-r*.56,0,-r,r,-r*.56,r,r*.56,0,r,-r,r*.56,-r,-r*.56);
   line(ctx,-r,-r*.56,r,r*.56);line(ctx,0,-r,0,r);line(ctx,r,-r*.56,-r,r*.56);
   break;
  case 'blade': case 'fang': case 'crystal':
   line(ctx,0,-r*1.6,r*.53,0,0,r*.67,-r*.53,0,0,-r*1.6);
   line(ctx,0,-r*1.6,0,r*.67);
   break;
  case 'thunder':
   line(ctx,-r*.55,-r*1.35,r*.28,-r*.24,-r*.23,r*.11,r*.55,r*1.28);
   break;
  case 'flame': case 'leaf': case 'feather': case 'petal':
   ctx.beginPath();ctx.moveTo(0,-r*1.4);
   ctx.quadraticCurveTo(r*1.36,-r*.2,jitter,r);
   ctx.quadraticCurveTo(-r*1.42,r*.25,0,-r*1.4);ctx.stroke();
   if(kind==='leaf'||kind==='feather')line(ctx,0,-r,r*.12,r*.9);
   break;
  case 'rune':
   line(ctx,0,-r,r,0,0,r,-r,0,0,-r);
   line(ctx,-r*.48,0,r*.48,0);line(ctx,0,-r*.48,0,r*.48);
   break;
  case 'claw': case 'crescent':
   ctx.beginPath();ctx.moveTo(-r,r);
   ctx.quadraticCurveTo(r*.92,-r*.3,r*.64,-r*1.4);ctx.stroke();
   if(kind==='claw')line(ctx,-r*.58,r*.76,r*.9,-r*.72);
   break;
  case 'quake':
   line(ctx,-r,r,-r*.32,-r*.45,r*.22,-r*.12,r*.48,-r*1.3);
   line(ctx,-r*.32,-r*.45,-r*.72,-r*.98);
   break;
  default:
   ring(ctx,r,kind==='bubble'?0:.24,kind==='bubble'?tau:tau-.60,.72);
   ctx.fillRect(-r*.13,-r*.72,Math.max(2,r*.28),2);
 }
}

export function drawFrontierTell(ctx,enemy,zoneId,time,view){
 const cast=enemy.cast,style=styleFor(enemy,zoneId);
 if(!cast||!style)return;
 const [kind,color,light,count]=style;
 const timeline=cast.studio?timelineHits(cast.skill):null;
 const index=cast.fired||0;
 const next=timeline?.[index];
 if(!next&&cast.left<=0)return;
 const warning=next?castForHit(cast,next):cast;
 const remaining=next?cast.total+next.at-(cast.elapsed??0):cast.left;
 const interval=next&&index>0?next.at-timeline[index-1].at:cast.total+(next?.at??0);
 const p=clamp(1-remaining/Math.max(.01,interval),0,1);
 for(const point of cuePoints(warning)){
  const {x,y}=point;
  if(view&&(x<view.x-130||y<view.y-130||x>view.x+view.w+130||y>view.y+view.h+130))continue;
  const r=radiusOf(point);
  ctx.save();ctx.translate(x,y);
  ctx.globalAlpha=.46+p*.38;
  ctx.strokeStyle=color;ctx.fillStyle=light;ctx.lineWidth=2;
  // Dấu hiệu bên trong, giữ nguyên đường bao báo vùng trúng đòn của game.
  for(let i=0;i<count;i++){
   const a=i*tau/count+(time*.8+p*.42);
   ctx.save();ctx.translate(Math.cos(a)*r*.61,Math.sin(a)*r*.46);
   ctx.rotate(a+Math.PI/2);
   token(ctx,kind,3+p*4,i+p);
   ctx.restore();
  }
  ctx.strokeStyle=light;
  ring(ctx,Math.max(4,r*.43*p),-.5,-.5+tau*p,.66);
  ctx.restore();
 }
}

function releaseTrail(ctx,fx,kind,color,light,p){
 const dx=fx.x-fx.fromX,dy=fx.y-fx.fromY;
 const length=Math.hypot(dx,dy);
 if(length<18)return;
 ctx.save();
 ctx.strokeStyle=color;ctx.lineWidth=kind==='wave'?7:4;ctx.globalAlpha*=1-p*.73;
 ctx.beginPath();ctx.moveTo(fx.fromX,fx.fromY);
 for(let i=1;i<=10;i++){
  const t=i/10,shake=(kind==='thunder'?Math.sin(i*8.37)*12:Math.sin(t*Math.PI)*-16)*(1-t);
  ctx.lineTo(fx.fromX+dx*t,fx.fromY+dy*t+shake);
 }
 ctx.stroke();
 ctx.fillStyle=light;
 for(let i=0;i<8;i++){
  const t=(i*.137+p*.67)%1;
  ctx.fillRect(fx.fromX+dx*t-2,fx.fromY+dy*t-5-8*Math.sin(t*Math.PI),4,3);
 }
 ctx.restore();
}

export function drawFrontierSkill(ctx,fx){
 const [kind,color,light,count]=fx.style;
 const p=clamp(1-fx.life/fx.maxLife,0,1),hit=fx.stage==='hit';
 const radius=fx.radius*(hit?.91:1);
 ctx.save();
 if(!hit)releaseTrail(ctx,fx,kind,color,light,p);
 ctx.translate(fx.x,fx.y);
 ctx.globalAlpha*=Math.min(1,(1-p)*1.8);
 ctx.strokeStyle=color;ctx.fillStyle=light;ctx.lineWidth=hit?3:2;
 const flow=1-(1-p)**2;
 if(kind==='wave'||kind==='bubble'||kind==='quake'||kind==='rune'||kind==='orbit'){
  for(let i=0;i<(hit?3:2);i++){
   const q=flow-i*.18;
   if(q>.06)ring(ctx,8+radius*q*(hit?1.27:.91),-.9,tau-.9,.65);
  }
 }
 const rays=count+(hit?4:0);
 for(let i=0;i<rays;i++){
  const a=i*tau/rays+fx.heading+p*.27;
  const d=(.28+flow*.76)*radius*(i%2?.76:1);
  const loft=Math.sin(Math.PI*p)*(hit?20:9)*((i%3)+1)/3;
  ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d*.72-loft);
  ctx.rotate(a+Math.PI/2);
  ctx.strokeStyle=i%2?color:light;
  token(ctx,kind,(hit?10:8)*(1-.55*p)+i%3,i+flow);
  ctx.fillRect(-2,2+p*7,3,3);
  ctx.restore();
 }
 if(hit&&p<.30){
  ctx.strokeStyle=light;ctx.lineWidth=3;
  for(let i=0;i<5;i++){
   const a=fx.heading+i*tau/5;
   line(ctx,Math.cos(a)*7,Math.sin(a)*7,Math.cos(a)*(17+45*p),Math.sin(a)*(17+45*p));
  }
 }
 ctx.restore();
}
