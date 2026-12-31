import {drawFlowerFanVisual,drawFlowerFanProjectile,hasFlowerFanVisual,taperPreviousFanVisual} from './flowerFanVfx.js?v=20261230-fan-petals';
import {drawSteelSkillArtwork,drawSteelProjectile} from './steelSkillVfx.js?v=20261230-steel-art';
import {drawSchoolAftermath,drawSchoolProjectileTrace,hasSchoolAftermath} from './schoolAftermathVfx.js?v=20261230-vfx-clarity';
/* Original effects for the 13 weapon schools. Rendering only: the existing combat rules remain authoritative. */
import { drawGrandSkillVfx } from './grandSkillVfx.js';
import { drawMythicVfx, drawMythicImpacts } from './mythicVfx.js?v=20261230-clear-matte';
import { drawCelestialVfx } from './celestialVfx.js?v=20261230-clear-matte';
import { drawRealisticFlame, drawRealisticIceCrystal, drawRealisticFlameBurst, drawRealisticIceBurst, drawRealisticLightning, drawRealisticSwordQi, drawRealisticBloodSlash, drawRealisticWindVortex, drawRealisticSpiritBurst, drawRealisticInkSeal } from './elementalVfxArt.js';
const TAU=Math.PI*2;
const STYLE={
 sword:{color:'#79e8ff',edge:'#e8fdff',deep:'#2381dd',symbol:'blade',field:'swords'},
 blade:{color:'#ff9b48',edge:'#fff0a1',deep:'#d6442d',symbol:'flame',field:'fire'},
 staff:{color:'#7bdcff',edge:'#e6ffff',deep:'#4274e2',symbol:'crystal',field:'ice'},
 bow:{color:'#9eea77',edge:'#eeffba',deep:'#49a668',symbol:'arrow',field:'arrows'},
 spear:{color:'#84e6ca',edge:'#f1ffdc',deep:'#1fa9b4',symbol:'lance',field:'vortex'},
 umbrella:{color:'#f3a7cd',edge:'#fff1ed',deep:'#a071dc',symbol:'petal',field:'canopy'},
 brush:{color:'#bbb5ff',edge:'#fff2cc',deep:'#524f93',symbol:'seal',field:'runes'},
 scythe:{color:'#ff7799',edge:'#ffe3df',deep:'#b32968',symbol:'crescent',field:'moons'},
 fist:{color:'#f4bc64',edge:'#fff0b2',deep:'#ba7938',symbol:'stone',field:'earth'},
 fan:{color:'#a5f2cd',edge:'#fff3d9',deep:'#50b8ab',symbol:'leaf',field:'petals'},
 zither:{color:'#ffd18b',edge:'#fff4d0',deep:'#db805b',symbol:'tone',field:'waves'},
 banner:{color:'#ae9cff',edge:'#eee3ff',deep:'#6442c4',symbol:'wisp',field:'spirits'},
 claw:{color:'#e88aff',edge:'#ffe6fb',deep:'#af42cf',symbol:'claw',field:'rifts'}
};
export const VFX_SCHOOLS=Object.freeze(STYLE);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>1-Math.pow(1-clamp(v),3);
const fade=t=>Math.min(1,t*10)*Math.pow(1-clamp(t),.68);
const hash=(a,b)=>{let n=Math.sin(a*127.1+b*311.7)*43758.5453123;return n-Math.floor(n);};
function rgb(hex,a){if(typeof hex!=='string'||hex.length!==7)return 'rgba(125,225,255,'+a+')';return hex+Math.round(clamp(a)*255).toString(16).padStart(2,'0');}
const mix=(a,b,t)=>a+(b-a)*t;
function path(g,pts,close=false){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath();}
function stroke(g,pts,col,width,alpha=1){g.globalAlpha=clamp(alpha);g.strokeStyle=col;g.lineWidth=width;path(g,pts);g.stroke();}
function ellipse(g,x,y,rx,ry,color,a=1){g.globalAlpha=clamp(a);g.fillStyle=color;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fill();}
function radial(g,x,y,r,c,a){const gr=g.createRadialGradient(x,y,0,x,y,Math.max(1,r));gr.addColorStop(0,rgb(c,a));gr.addColorStop(.45,rgb(c,a*.35));gr.addColorStop(1,rgb(c,0));g.globalAlpha=1;g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
function polygon(g,pts,c,a=1){g.globalAlpha=clamp(a);g.fillStyle=c;path(g,pts,true);g.fill();}
function arc(g,x,y,r,ry,start,end,c,w,a=1){g.globalAlpha=clamp(a);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,Math.max(.1,r),Math.max(.1,ry),0,start,end);g.stroke();}
function spark(g,x,y,s,c,a){g.save();g.translate(x,y);polygon(g,[[0,-s],[s*.22,-s*.2],[s,0],[s*.22,s*.2],[0,s],[-s*.22,s*.2],[-s,0],[-s*.22,-s*.2]],c,a);g.restore();}
function ribbon(g,cx,cy,angle,r,width,span,color,edge,alpha){
  g.save();g.translate(cx,cy);g.rotate(angle);
  const grad=g.createLinearGradient(-r,-r,r,r);grad.addColorStop(0,rgb(color,.02));grad.addColorStop(.35,rgb(color,.7));grad.addColorStop(.75,edge);grad.addColorStop(1,rgb(color,.04));
  g.globalAlpha=clamp(alpha);g.fillStyle=grad;g.beginPath();g.arc(0,0,r,-span,span);g.arc(0,0,Math.max(2,r-width),span,-span,true);g.closePath();g.fill();
  arc(g,0,0,r,r,-span*.84,span*.84,edge,1.6,alpha*.9);
  arc(g,0,0,r-width*.3,r-width*.3,-span*.86,span*.76,color,2.2,alpha*.75);
  g.restore();
}
function symbol(g,kind,x,y,size,angle,style,alpha){
  const c=style.color,e=style.edge,d=style.deep;
  g.save();g.globalCompositeOperation="source-over";g.translate(x,y);g.rotate(angle);g.scale(size/24,size/24);
  if(kind==='blade'||kind==='lance'||kind==='arrow'){
    const long=kind==='lance'?1.3:1;
    polygon(g,[[-13*long,-2],[10*long,-3],[18*long,0],[10*long,3],[-13*long,2]],c,alpha*.9);
    polygon(g,[[-12*long,0],[15*long,0],[9*long,-1.2]],e,alpha);
    if(kind==='arrow'){polygon(g,[[-17,-5],[-8,-1],[-8,1],[-17,5],[-13,0]],e,alpha*.85);}
    else{stroke(g,[[-8,-5],[-8,5]],e,2,alpha);stroke(g,[[-14,0],[-9,0]],d,3,alpha);}
  }else if(kind==='flame'){
    drawRealisticFlame(g,0,2,20,(x+y)*0.013+Date.now()*0.001,alpha);
  }else if(kind==='crystal'){
    drawRealisticIceCrystal(g,0,0,18,(x+y)*0.011+Date.now()*0.001,alpha);
  }else if(kind==='stone'){
    polygon(g,[[-8,9],[-9,-1],[-2,-14],[5,-9],[10,1],[5,9]],d,alpha);
    polygon(g,[[-8,9],[-9,-1],[-2,-14],[1,2]],c,alpha);
    polygon(g,[[-2,-14],[5,-9],[10,1],[1,2]],e,alpha*.95);
    polygon(g,[[1,2],[10,1],[5,9],[-8,9]],c,alpha*.65);
  }else if(kind==='leaf'||kind==='petal'){
    g.globalAlpha=alpha;g.fillStyle=c;g.beginPath();g.moveTo(-11,0);g.quadraticCurveTo(0,-12,12,-1);g.quadraticCurveTo(3,11,-11,0);g.fill();
    stroke(g,[[-8,0],[8,-1]],e,1.2,alpha*.9);
  }else if(kind==='seal'){
    polygon(g,[[-8,-12],[8,-12],[8,12],[-8,12]],e,alpha*.9);polygon(g,[[-6,-10],[6,-10],[6,10],[-6,10]],c,alpha*.8);
    stroke(g,[[-4,-4],[4,-4],[0,0],[4,4],[-4,4]],d,1.6,alpha);stroke(g,[[0,-8],[0,8]],d,1.3,alpha);
  }else if(kind==='crescent'){
    ribbon(g,0,0,0,12,5,1.35,c,e,alpha);
  }else if(kind==='tone'){
    for(let i=0;i<3;i++)arc(g,-4,0,5+i*4,8+i*4,-1.18,1.18,i%2?c:e,1.6,alpha*(1-i*.15));
  }else if(kind==='wisp'){
    radial(g,0,0,12,c,alpha*.45);ellipse(g,0,-2,6,8,c,alpha*.85);polygon(g,[[-4,3],[-9,11],[0,7],[7,12],[4,3]],c,alpha*.65);ellipse(g,-1,-5,2,2,e,alpha);
  }else if(kind==='claw'){
    for(let i=-1;i<=1;i++)stroke(g,[[-12,i*5+4],[3,i*5-3],[14,i*5-6]],i===0?e:c,2.5,alpha);
  }
  g.restore();
}
function sparkField(g,fx,x,y,r,t,count=18){
  const st=fx.style,f=fade(t);
  for(let i=0;i<count;i++){
    const a=hash(fx.seed,i+2)*TAU, rr=(.3+hash(i+4,fx.seed)*.7)*r*(.45+.62*ease(t));
    const xx=x+Math.cos(a+t*.4)*rr, yy=y+Math.sin(a+t*.4)*rr*.7-t*(10+hash(i,7)*35);
    const s=(1.4+hash(i,fx.seed+1)*3.9)*(1-t*.6);
    if(i%5===0)spark(g,xx,yy,s*1.8,st.edge,f*.85);
    else ellipse(g,xx,yy,s,s*.65,(i%3?st.color:st.edge),f*(.3+hash(i,3)*.65));
  }
}
export function makeSkillVfx({weapon,skill,slot=0,sourceX,sourceY,x,y,angle=0,facing=1,points=[],seed=1,advanced=false}){
  const style=STYLE[weapon]||STYLE.sword;
  const form=advanced?skill.form:skill.type;
  const big=slot>=3;
  const duration=skill.legend?[2.15,2.45,2.8,3.3][skill.legend-1]:big?1.47+Math.max(0,slot-3)*.16:form==='heal'?1.15:form==='proj'?.78:.92+slot*.07;
  return {type:advanced?'advancedSkill':'signatureSkill',weapon,skillId:skill.id,slot,legend:skill.legend||0,form,sourceX,sourceY,x,y,angle,
    radius:skill.radius||110,width:skill.width||42,style,points,seed,facing,life:duration,maxLife:duration};
}
export function enqueueSkillVfx(world,fx){
  if(fx.weapon==='fan'&&hasFlowerFanVisual(fx.skillId)&&!fx.suppressedByCustom)taperPreviousFanVisual(world);
  // At most ten simultaneous full effects. This preserves auto-hunt frame rate on low-end devices.
  const kinds=new Set(['advancedSkill','signatureSkill']);
  const active=world.effects.filter(e=>kinds.has(e.type));
  if(fx.legend&&active.filter(e=>e.legend).length>=3){const i=world.effects.findIndex(e=>e.legend);if(i>=0)world.effects.splice(i,1);}
  // Budget complex animated creatures separately from ordinary spell particles.
  if(fx.type==='advancedSkill'&&fx.slot>=4){
    const spirits=world.effects.filter(e=>e.type==='advancedSkill'&&e.slot>=4&&!e.mythicSuppressed);
    if(spirits.length>=3){
      const minor=spirits.find(e=>!e.legend);
      if(fx.legend&&minor)minor.mythicSuppressed=true;
      else if(!fx.legend)fx.mythicSuppressed=true;
    }
  }
  if(active.length>=10){const i=world.effects.findIndex(e=>kinds.has(e.type));if(i>=0)world.effects.splice(i,1);}
  fx.grandReduced=world.effects.filter(e=>kinds.has(e.type)&&!e.grandReduced).length>=3;
  world.effects.push(fx);
}
export function skillVfxForCast(world,weapon,skill,slot,target,angle,aimed=null){
  const sx=world.player.x,sy=world.player.y;
  const tx=target?target.x:sx+Math.cos(angle)*70;
  const ty=target?target.y:sy+Math.sin(angle)*70;
  const useSelf=skill.type==='heal'||(skill.type==='aoe'&&slot!==3&&!aimed);
  // A manually placed legacy slash strikes at the point shown by the reticle.
  const remoteSlash=aimed&&skill.type==='cone';
  const fx=makeSkillVfx({weapon:weapon.id,skill,slot,sourceX:remoteSlash?tx-Math.cos(angle)*Math.min(45,skill.radius*.45):sx,sourceY:remoteSlash?ty-Math.sin(angle)*Math.min(45,skill.radius*.45):sy,x:useSelf?sx:tx,y:useSelf?sy:ty,angle,facing:world.player.facing,seed:Math.floor(world.time*911)+slot*83+17});
  if(world.profile?._studioSandbox&&skill.timeline?.length)fx.skipSchoolAccent=true;
  return fx;
}
function sigil(g,fx,t){
  const {style:s,form,slot}=fx;
  const field=['aoe','field','orbit','guard','heal','lightning','cone','fan'].includes(form);
  if(!field)return;
  const r=fx.radius*(form==='heal'||form==='guard'?.66:form==='cone'?.71:1);
  const x=(form==='fan'?fx.sourceX:fx.x),y=(form==='fan'?fx.sourceY:fx.y);
  const f=fade(t),z=r*(.35+.65*ease(t*1.8));
  radial(g,x,y,z,s.deep,.3*f);radial(g,x,y,z*.65,s.color,.13*f);
  const n=slot>=3?12:8,rot=t*(slot>=3?1.8:1.05);
  arc(g,x,y,z,z*.76,0,TAU,s.color,2.3,f*.62);
  arc(g,x,y,z*.89,z*.68,0,TAU,s.edge,1.1,f*.45);
  for(let i=0;i<n;i++){
    const a=i*TAU/n+rot;arc(g,x,y,z*.74,z*.56,a,a+.14,s.edge,2.3,f*.75);
    const px=x+Math.cos(a)*z*.91,py=y+Math.sin(a)*z*.69;
    const size=slot>=3?4.6:2.8;polygon(g,[[px,py-size],[px+size,py],[px,py+size],[px-size,py]],s.color,f*.6);
  }
  if(slot>=3||form==='field'||form==='guard'){
    for(let i=0;i<6;i++){const a=rot+i*TAU/6,b=a+TAU/3;stroke(g,[[x+Math.cos(a)*z*.7,y+Math.sin(a)*z*.52],[x+Math.cos(b)*z*.7,y+Math.sin(b)*z*.52]],s.color,.9,f*.28);}
  }
}
function lightning(g,fx,t,x,y,scale=1){
  const s=fx.style,f=fade(t),flash=Math.max(0,1-Math.abs(t-.23)*2.4);
  for(let j=0;j<(fx.slot>=3?4:2);j++){
    const offset=(j-(fx.slot>=3?1.5:.5))*28*scale;
    const pts=[[x+offset-35*scale,y-170*scale]];
    for(let i=1;i<6;i++)pts.push([x+offset*(1-i/6)+(hash(i+j*7,fx.seed)*2-1)*21*scale,y-170*scale+i*28*scale]);
    pts.push([x+offset*.23,y]);
    stroke(g,pts,s.deep,18*scale,f*flash*.24);stroke(g,pts,s.color,7*scale,f*flash*.86);stroke(g,pts,s.edge,2.3*scale,f*flash);
    const a=pts[3],b=pts[4];stroke(g,[a,[a[0]+(j%2?36:-36),a[1]-12],[b[0]+(j%2?48:-48),b[1]]],s.color,2.4,f*flash*.85);
  }
  radial(g,x,y,54*scale,s.color,f*flash*.5);
  drawRealisticLightning(g,x,y-26*scale,58*scale,t,f*flash);
}
function beam(g,fx,t){
  const s=fx.style,f=fade(t),a=fx.angle;
  const dist=fx.form==='line'?fx.radius:Math.max(52,Math.hypot(fx.x-fx.sourceX,fx.y-fx.sourceY));
  g.save();g.translate(fx.sourceX,fx.sourceY-12);g.rotate(a);
  const p=ease(t*2.15),head=dist*p,len=Math.min(dist*(fx.form==='line'?.85:.38),head),width=fx.slot>=3?20:11;
  const gr=g.createLinearGradient(head-len,0,head+12,0);gr.addColorStop(0,rgb(s.deep,0));gr.addColorStop(.4,rgb(s.color,.5));gr.addColorStop(1,s.edge);
  polygon(g,[[head-len,-width*.38],[head-12,-width],[head+18,0],[head-12,width],[head-len,width*.38]],gr,f*.7);
  stroke(g,[[head-len,0],[head+10,0]],s.edge,2.4,f*.85);
  for(let i=0;i<(fx.slot>=3?7:4);i++){
    const q=head-i*12,side=(i%2?1:-1)*(5+i*1.7);if(q<0)continue;
    symbol(g,s.symbol,q,side,fx.slot>=3?33:25,0,s,f*(1-i*.08));
  }
  g.restore();
}
function slash(g,fx,t){
  const s=fx.style,f=fade(t),p=ease(t*1.6),r=fx.radius*(fx.form==='fan'?.88:.77);
  const srcX=fx.sourceX,srcY=fx.sourceY-12;
  const multi=fx.weapon==='claw'?3:fx.weapon==='scythe'?2:fx.slot>=3?3:1;
  for(let i=0;i<multi;i++){
    const delay=i*.1,lp=clamp((t-delay)/(1-delay));if(t<delay)continue;
    const a=fx.angle-.26+lp*.52+(i-(multi-1)/2)*.32;
    ribbon(g,srcX+Math.cos(fx.angle)*r*.18,srcY+Math.sin(fx.angle)*r*.18,a,r*(.62+.35*ease(lp*2)),(fx.weapon==='blade'?26:15)*(1-lp*.45),fx.form==='fan'?1.12:.84,s.color,s.edge,fade(lp));
    if(fx.weapon==='claw'||fx.weapon==='scythe')ribbon(g,srcX,srcY,a+.22,r*.72,9,.75,s.deep,s.edge,fade(lp)*.65);
  }
  for(let i=0;i<12;i++){
    const ra=fx.angle+(hash(i,fx.seed)-.5)*1.8, rr=r*(.25+p*.85)*(.6+hash(fx.seed,i)*.4);
    symbol(g,s.symbol,srcX+Math.cos(ra)*rr,srcY+Math.sin(ra)*rr,9+hash(i,15)*15,ra+t*2,s,f*.55);
  }
}
function chain(g,fx,t){
  const s=fx.style,f=fade(t);
  const pts=[{x:fx.sourceX,y:fx.sourceY-10},...fx.points];
  if(pts.length<2)pts.push({x:fx.sourceX+Math.cos(fx.angle)*fx.radius*.8,y:fx.sourceY+Math.sin(fx.angle)*fx.radius*.8});
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],p=clamp((t-i*.045)*4),ang=Math.atan2(b.y-a.y,b.x-a.x);
    if(p<=0)continue;
    const qx=mix(a.x,b.x,p),qy=mix(a.y,b.y,p),midX=mix(a.x,qx,.5),midY=mix(a.y,qy,.5)-12;
    stroke(g,[[a.x,a.y],[midX,midY],[qx,qy]],s.deep,13,f*.33);
    stroke(g,[[a.x,a.y],[midX,midY],[qx,qy]],s.color,4.4,f*.9);stroke(g,[[a.x,a.y],[midX,midY],[qx,qy]],s.edge,1.2,f);
    symbol(g,s.symbol,qx,qy,28,ang,s,f);radial(g,qx,qy,26,s.color,f*.25);
  }
}
function field(g,fx,t){
  const s=fx.style,f=fade(t),r=fx.radius,x=fx.x,y=fx.y;
  const style=s.field,large=fx.slot>=3;
  const count=large?20+Math.max(0,fx.slot-3)*2:11+fx.slot*2,rotation=t*(large?2.3:1.4);
  if(style==='fire'){drawRealisticFlameBurst(g,x,y,r,t,f);}
  else if(style==='ice'){drawRealisticIceBurst(g,x,y,r,t,f);}
  else if(style==='wind'||style==='leaves'||style==='petals'||style==='vortex'){drawRealisticWindVortex(g,x,y,Math.min(92,r*.8),t,f);}
  else if(style==='swords'){drawRealisticSwordQi(g,x,y,fx.angle||0,Math.min(86,r*.68),t,f);}
  else if(style==='blood'||style==='slash'||style==='moons'||style==='rifts'){drawRealisticBloodSlash(g,x,y,fx.angle||0,Math.min(88,r*.7),t,f);}
  else if(style==='spirits'||style==='canopy'){drawRealisticSpiritBurst(g,x,y,Math.min(92,r*.78),t,f);}
  else if(style==='runes'||style==='waves'){drawRealisticInkSeal(g,x,y,Math.min(92,r*.78),t,f);}
  if(style==='swords'||style==='arrows'||style==='ice'||style==='fire'||style==='earth'){
    for(let i=0;i<count;i++){
      const delay=i*(large?.018:.023),p=clamp((t-delay)*1.6);if(t<delay)continue;
      const a=hash(fx.seed,i)*TAU,rr=r*Math.sqrt(hash(i,fx.seed+2))*.83;
      const xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.8;
      const fall=style==='swords'||style==='arrows';
      if(fall){
        const drop=1-ease(p),dx=xx+drop*42,dy=yy-drop*(95+hash(i,7)*75);
        stroke(g,[[dx+15,dy-40],[dx,dy]],s.color,3.8,fade(p)*.65);
        symbol(g,s.symbol,dx,dy,large?44:30,1.93,s,fade(p));
        if(p>.75){arc(g,xx,yy,9+12*p,5+6*p,0,TAU,s.edge,1.4,(1-p)*2);}
      }else{
        const height=(large?54:38)*Math.sin(p*Math.PI),sy=yy-height*.36;
        radial(g,xx,yy,24,s.color,fade(p)*.23);
        symbol(g,s.symbol,xx,sy,(15+height)*(.65+hash(i,9)*.45),style==='earth'?hash(i,6)*.3:0,s,fade(p));
      }
    }
  }else if(style==='vortex'||style==='moons'||style==='petals'||style==='rifts'){
    for(let i=0;i<(large?5:3);i++){
      const a=rotation*1.8+i*TAU/(large?5:3);
      ribbon(g,x,y-9,a,r*(.37+i*.10+.18*ease(t)),style==='moons'?19:10,style==='rifts'?.62:1.12,s.color,s.edge,f*.75);
    }
    for(let i=0;i<count;i++){
      const a=i*TAU/count+rotation*1.65,rr=r*(.54+.24*hash(i,fx.seed));
      symbol(g,s.symbol,x+Math.cos(a)*rr,y+Math.sin(a)*rr*.65-12,large?28:19,a+Math.PI*.5,s,f*.86);
    }
  }else if(style==='canopy'){
    const rr=r*(.42+.45*ease(t));
    g.save();g.translate(x,y-28);for(let i=0;i<8;i++){
      const a=rotation+i*TAU/8,b=a+TAU/8;
      polygon(g,[[0,-24],[Math.cos(a)*rr,Math.sin(a)*rr*.46],[Math.cos(b)*rr,Math.sin(b)*rr*.46]],i%2?s.deep:s.color,f*.22);
      stroke(g,[[0,-24],[Math.cos(a)*rr,Math.sin(a)*rr*.46]],s.edge,1.5,f*.45);
    }arc(g,0,0,rr,rr*.46,0,TAU,s.edge,2,f*.9);g.restore();
    for(let i=0;i<count;i++){const a=i*TAU/count+rotation,rr=r*.77;symbol(g,'petal',x+Math.cos(a)*rr,y+Math.sin(a)*rr*.6-20-Math.sin(t*TAU+i)*14,23,a,s,f*.83);}
  }else if(style==='runes'||style==='spirits'){
    for(let i=0;i<count;i++){
      const a=i*TAU/count+rotation,rr=r*(.48+.34*hash(i,fx.seed)),yy=y+Math.sin(a)*rr*.65-16-Math.sin(t*TAU+i)*12;
      const xx=x+Math.cos(a)*rr;
      if(i%3===0)stroke(g,[[x,y-10],[xx,yy]],s.color,1.4,f*.38);
      symbol(g,s.symbol,xx,yy,large?35:25,style==='runes'?Math.sin(a)*.25:0,s,f*.9);
    }
  }else if(style==='waves'){
    for(let i=0;i<5;i++){
      const p=clamp(t*1.3-i*.11),rr=r*(.18+.8*ease(p));
      if(p<=0)continue;
      arc(g,x,y-6,rr,rr*.63,0,TAU,i%2?s.edge:s.color,3.2,fade(p)*.82);
      arc(g,x,y-6,rr+6,rr*.63+4,0,TAU,s.deep,8,fade(p)*.23);
    }
    for(let i=0;i<8;i++){const a=i*TAU/8+rotation;symbol(g,'tone',x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.48-18,26,a,s,f*.68);}
  }
  sparkField(g,fx,x,y,r,t,large?22:15);
}
function guard(g,fx,t){
  const s=fx.style,f=fade(t),x=fx.x,y=fx.y,rr=fx.radius*.55*(.4+.6*ease(t*2));
  radial(g,x,y-22,rr,s.color,.32*f);
  arc(g,x,y-20,rr,rr*.75,Math.PI,TAU,s.edge,3.2,f*.8);
  arc(g,x,y-20,rr+4,rr*.79,0,TAU,s.color,6,f*.24);
  for(let i=0;i<9;i++){
    const a=i*TAU/9+t*1.5,px=x+Math.cos(a)*rr*.92,py=y+Math.sin(a)*rr*.52-10;
    symbol(g,s.symbol==='stone'?'stone':'petal',px,py,18,a,s,f*.8);
    stroke(g,[[px,py],[px,py-12-28*t]],s.edge,1.5,f*.58);
  }
  sparkField(g,fx,x,y-16,rr,t,14);
}
export function drawSkillVfx(g,fx,layer='front'){
  const split=!fx.skipSchoolAccent&&hasSchoolAftermath(fx.weapon);
  if(split&&layer!=='behind')drawSchoolAftermath(g,fx,layer==='accent'?'front':layer);
  if(layer==='accent'||fx.suppressedByCustom)return;
  if(layer==='behind'){
    if(!split)return;
    layer='front';
  }
  if(drawSteelSkillArtwork(g,fx,layer))return;
  if(drawFlowerFanVisual(g,fx,layer))return;
  if(!fx.style)return;const t=clamp(1-fx.life/fx.maxLife),f=fade(t);if(f<.01)return;
  g.save();g.lineCap='round';g.lineJoin='round';
  if(layer==='ground'){drawGrandSkillVfx(g,fx,t,'ground');if(fx.legend)legendGround(g,fx,t);else sigil(g,fx,t);drawCelestialVfx(g,fx,t,'ground');g.restore();return;}
  // Restrained additive light on the bright spell layer; no full-screen flashing.
  g.globalCompositeOperation='lighter';
  const s=fx.style;
  drawGrandSkillVfx(g,fx,t,'front');
  if(fx.legend){
    // Keep the school's elemental signature behind the actual spirit, not over its silhouette.
    if(t<.23){const q=t/.23;radial(g,fx.sourceX,fx.sourceY-16,34+40*q,s.color,(1-q)*.24);}
    if(t>.20&&t<.94)legendElement(g,fx,t);
    if(t>.35&&t<.93)sparkField(g,fx,fx.x,fx.y,fx.radius*.86,(t-.35)/.58,fx.legend===4?28:16);
    if(fx.form==='chain'&&t<.65)chain(g,fx,t);
    if(fx.legend===3)arc(g,fx.x,fx.y-22,fx.radius*.63,fx.radius*.46,Math.PI,TAU,s.color,2.6,f*.58);
    drawMythicImpacts(g,fx,t);const spiritHandled=drawMythicVfx(g,fx,t);drawCelestialVfx(g,fx,t,'front',spiritHandled);g.restore();return;
  }
  if(fx.form==='proj'||fx.form==='line'){beam(g,fx,t);if(t>.32){radial(g,fx.x,fx.y-8,35,s.color,f*.24);sparkField(g,fx,fx.x,fx.y-8,50,t,11);}}
  else if(fx.form==='cone'||fx.form==='fan'){slash(g,fx,t);sparkField(g,fx,fx.x,fx.y-8,Math.min(fx.radius,115),t,12);}
  else if(fx.form==='chain'){chain(g,fx,t);}
  else if(fx.form==='heal'||fx.form==='guard'){guard(g,fx,t);if(fx.form==='guard'&&fx.slot>=4)field(g,fx,t);}
  else if(fx.form==='lightning'){lightning(g,fx,t,fx.x,fx.y,fx.slot>=3?1.2:1);field(g,fx,t);}
  else {field(g,fx,t);}
  // A small crystalline opening flash near the caster, fading before the main animation.
  if(t<.33){const p=t/.33;radial(g,fx.sourceX,fx.sourceY-18,35+28*p,s.color,(1-p)*.3);spark(g,fx.sourceX,fx.sourceY-18,9*(1-p),s.edge,(1-p)*.8);}
  const spiritHandled=drawMythicVfx(g,fx,t);
  drawCelestialVfx(g,fx,t,'front',spiritHandled);
  g.restore();
}
export function drawSkillBehindActors(fx){
  return !fx.skipSchoolAccent&&hasSchoolAftermath(fx.weapon??fx.weaponId);
}
export function drawSkillProjectileTrace(g,pr){
  drawSchoolProjectileTrace(g,pr,STYLE[pr.weaponId]);
}
export function drawStyledProjectile(g,pr){
  if(drawSteelProjectile(g,pr))return;
  if(pr.weaponId==='fan'&&pr.skillId==='fa1'){drawFlowerFanProjectile(g,pr);return;}
  const s=STYLE[pr.weaponId]||STYLE.sword,sz=pr.isSkill?28:19;
  g.save();g.translate(pr.x,pr.y);g.rotate(pr.angle||0);g.globalCompositeOperation='lighter';
  radial(g,0,0,pr.isSkill?25:15,s.color,.38);
  const gr=g.createLinearGradient(-sz*1.8,0,3,0);gr.addColorStop(0,rgb(s.color,0));gr.addColorStop(1,s.color);
  polygon(g,[[-sz*1.8,0],[-5,-sz*.15],[8,0],[-5,sz*.15]],gr,.8);
  symbol(g,s.symbol,2,0,sz,0,s,1);
  g.restore();
}
export function emitSteelProjectileImpact(world,pr,x,y,angle){
  if(pr.weaponId!=='blade'||pr.skillId!=='b2'||!hasSteelSkillArtwork('blade','b2'))return false;
  const fx=makeSkillVfx({weapon:'blade',skill:{id:'b2',type:'proj',radius:78},sourceX:x,sourceY:y,x,y,angle,seed:world.time});
  fx.projectileImpact=true;
  fx.life=fx.maxLife=.54;
  enqueueSkillVfx(world,fx);
  return true;
}
/* Late-game choreography: gather → manifestation → impact → falling embers.
   Symbols and colors are school-specific; no screen-filling white flash. */
function legendGround(g,fx,t){
 const s=fx.style,r=fx.radius,x=fx.x,y=fx.y,rank=fx.legend;
 const p=ease(t*4),f=fade(t),rot=t*(rank===2?3.6:1.5);
 const directed=rank===1&&['line','fan','chain'].includes(fx.form);
 const radius=r*(directed?.36:.88)*(.23+.77*p);
 g.save();g.globalCompositeOperation='source-over';
 radial(g,x,y,radius,s.deep,.18*f);
 for(let j=0;j<3;j++){const rr=radius*(1-j*.14);arc(g,x,y,rr,rr*.64,0,TAU,j===1?s.edge:s.color,j===0?2.5:1.2,f*(.46-j*.08));}
 for(let i=0;i<12;i++){
  const a=rot+i*TAU/12,b=a+TAU/3;
  const p1=[x+Math.cos(a)*radius*.93,y+Math.sin(a)*radius*.59],p2=[x+Math.cos(b)*radius*.93,y+Math.sin(b)*radius*.59];
  if(i%2===0)stroke(g,[p1,p2],s.color,1.1,f*.19);
  symbol(g,s.symbol,p1[0],p1[1],rank===4?19:13,a,s,f*.48);
 }
 if(!directed&&t>.34){const q=clamp((t-.34)*2.5),rr=r*(.12+q);arc(g,x,y,rr,rr*.65,0,TAU,s.edge,3.5*(1-q)+1,fade(q)*.66);}
 g.restore();
}
// Secondary school-specific magic: ice shards, fire, blades, petals, talismans, etc.
function legendElement(g,fx,t){
 const s=fx.style,q=clamp((t-.20)/.74),a=fade(q),r=Math.min(170,fx.radius*.71),rank=fx.legend;
 const cx=rank===1?fx.sourceX+Math.cos(fx.angle)*r:fx.x,cy=rank===1?fx.sourceY+Math.sin(fx.angle)*r:fx.y;
 const n=rank===4?15:rank===2?10:7;
 for(let i=0;i<n;i++){
  const z=(i/n*TAU+t*(rank===2?6.2:2.1)),rr=r*(.42+.5*hash(i,fx.seed)),px=cx+Math.cos(z)*rr,py=cy+Math.sin(z)*rr*.57-12;
  const life=clamp((q-i*.018)*1.35),h=(1-ease(life))*72;
  if(s.field==='swords'||s.field==='arrows'||s.field==='ice'||s.field==='fire'||s.field==='earth'){
   const yy=py-h;stroke(g,[[px+4,yy-25],[px,yy]],s.color,2.1,a*.38);
   symbol(g,s.symbol,px,yy,18+(rank===4?10:3),s.field==='swords'||s.field==='arrows'?Math.PI*.56:z*.17,s,a*.72);
  }else{
   symbol(g,s.symbol,px,py-15*Math.sin(q*TAU+i),17+rank*2,z,s,a*.65);
   if(i%3===0)ribbon(g,cx,cy-12,z,r*.66,5+rank, .43,s.color,s.edge,a*.32);
  }
 }
}
