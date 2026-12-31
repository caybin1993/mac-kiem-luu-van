import {fanGlow,fanLightRibbon,fanGlint} from './flowerFanLight.js?v=20261230-fan-petals';
import {drawFanSprite} from './flowerFanSprites.js?v=20261230-fan-petals';

const TAU=Math.PI*2;
const clamp=value=>Math.max(0,Math.min(1,value));
const profiles={
  fa1:{shape:'dart',color:'#ffa5d8',petals:8,beats:[0]},
  fa2:{shape:'orbit',color:'#8fe9d3',petals:18,beats:[0],lift:10},
  fa3:{shape:'ward',color:'#a4edc4',petals:14,beats:[0],lift:34},
  'fan-asc-1':{shape:'sweep',color:'#9debdc',petals:20,beats:[0]},
  'fan-asc-2':{shape:'orbit',color:'#f0afed',petals:24,beats:[0],lift:44},
  'fan-legend-1':{shape:'line',color:'#a6f6e3',petals:22,beats:[0]},
  'fan-legend-2':{shape:'orbit',color:'#e9a1ff',petals:24,beats:[0,.70],wheels:true},
  'fan-legend-3':{shape:'ward',color:'#a4e9df',petals:20,beats:[0]},
  'fan-legend-4':{shape:'storm',color:'#ff9bcf',petals:20,beats:[0,.85,1.55],lift:53},
  'fan-study-1':{shape:'line',color:'#ffd2df',petals:14,beats:[0]},
  'fan-study-8':{shape:'ward',color:'#a0eee0',petals:16,beats:[0],lift:48}
};

export const hasFlowerFanVisual=id=>Object.hasOwn(profiles,id);

export function taperPreviousFanVisual(world){
  for(const effect of world.effects){
    if(effect.weapon==='fan'&&hasFlowerFanVisual(effect.skillId)&&!effect.legend&&effect.fanFadeAt===undefined){
      effect.fanFadeAt=effect.life;
    }
  }
}

function arc(g,r,start,end,color,width,opacity){
  g.strokeStyle=color;
  g.globalAlpha=opacity;
  g.lineWidth=width;
  g.beginPath();
  g.arc(0,0,r,start,end);
  g.stroke();
}

function petal(g,x,y,angle,size,color,opacity){
  g.save();
  g.translate(x,y);
  g.rotate(angle);
  g.fillStyle=color;
  g.globalAlpha=opacity;
  g.beginPath();
  g.moveTo(-size,0);
  g.lineTo(-size*.28,-size*.52);
  g.lineTo(size*.42,-size*.48);
  g.lineTo(size,0);
  g.lineTo(-size*.15,size*.38);
  g.closePath();
  g.fill();
  g.restore();
}

function fanFolds(g,r,spread,color,opacity){
  fanGlow(g,r*.48,0,r*.69,opacity*.43);
  g.fillStyle=color;
  g.globalAlpha=opacity*.49;
  g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-spread,spread);g.closePath();g.fill();
  arc(g,r,-spread,spread,'#45203f',6,opacity);
  arc(g,r,-spread,spread,'#ffe4bb',3,opacity);
  fanLightRibbon(g,r,-spread,2*spread,13,opacity,color,'#fff2ca');
  g.strokeStyle=color;
  g.lineWidth=2;
  for(let i=-3;i<=3;i++){
    const angle=i/3*spread;
    g.beginPath();g.moveTo(0,0);g.lineTo(r*Math.cos(angle),r*Math.sin(angle));g.stroke();
  }
}

export function drawFlowerFanVisual(g,fx,layer){
  if(fx.weapon!=='fan'||!hasFlowerFanVisual(fx.skillId))return false;
  const {shape,color,petals,beats,lift=17,wheels}=profiles[fx.skillId];
  const age=fx.maxLife-fx.life, r=fx.skillId==='fa3'?fx.radius*.56:fx.radius;
  const fade=fx.fanFadeAt===undefined?1:clamp(1-(fx.fanFadeAt-fx.life)/.22);
  if(!fade)return true;
  const ground=layer==='ground';
  const directional=shape==='dart'||shape==='line'||shape==='sweep';
  const x=directional?fx.sourceX:fx.x, y=directional?fx.sourceY:fx.y;
  g.save();
  g.translate(x,y);
  if(directional)g.rotate(fx.angle);
  if(ground&&shape==='storm'){
    const opacity=.54*fade*clamp(fx.life/.35);
    arc(g,r,0,TAU,'#2d1829',4,opacity);
    arc(g,r,0,TAU,'#f8c685',1.5,opacity);
  }
  for(const beat of beats){
    const p=(age-beat)/.78;
    if(p<0||p>=1)continue;
    const opacity=(1-p**1.55)*fade, travel=1-(1-p)**2;
    if(ground){
      if(shape==='dart')continue;
      if(shape==='line'){
        const reach=r*(.14+.86*travel);
        g.fillStyle=color;g.globalAlpha=opacity*.12;
        g.fillRect(-12,-fx.width,reach+12,2*fx.width);
      }else if(shape==='sweep'){
        arc(g,r*(.55+.45*travel),-Math.acos(.42),Math.acos(.42),'#f8c685',1.5,opacity*.65);
      }else arc(g,r*(.30+.70*travel),0,TAU,color,shape==='ward'?2.5:1.5,opacity*.65);
      continue;
    }
    if(shape==='dart'||shape==='sweep'){
      const reach=(shape==='dart'?67:r)*(.45+.55*travel);
      const artSize=(shape==='dart'?reach:reach*.89)*1.8;
      if(!drawFanSprite(g,'open',{y:-14,size:artSize,anchorX:.20,alpha:.92*opacity})){
        g.save();g.translate(0,-14);fanFolds(g,reach,shape==='dart'?.22+.57*travel:Math.acos(.42),color,opacity);g.restore();
      }
    }else if(shape==='line'){
      fanGlow(g,r*travel,-12,32+fx.width*.24,opacity*.58,false);
      for(let i=0;i<3;i++){
        g.strokeStyle=i===1?'#ffdfb5':color;
        g.globalAlpha=opacity*(i===1?.76:.49);
        g.lineWidth=i===1?4:2.5;
        g.beginPath();g.moveTo(0,-12);
        g.quadraticCurveTo(r*.48*travel,(i-1)*fx.width*.9-12,r*travel,-12);
        g.stroke();
      }
      for(let i=1;i<=3;i++){
        const distance=r*travel*i/3;
        drawFanSprite(g,'petals',{x:distance,y:-12+(i-2)*7,size:48+9*i,angle:(i-2)*.16,alpha:opacity*.76});
      }
    }else{
      const radius=r*(.30+.70*travel), angle=age*(shape==='ward'?1.8:3.8)+beat;
      fanGlow(g,0,-12,r*.62,opacity*.38,shape==='storm'||color==='#e9a1ff'||color==='#f0afed');
      const asset=shape==='ward'||fx.skillId==='fa2'?'jade':'storm';
      const painted=drawFanSprite(g,asset,{y:-12,size:radius*2.05,angle,alpha:opacity*.91});
      for(let i=0;i<(painted?1:3);i++){
        const a=angle+i*TAU/3;
        fanLightRibbon(g,radius,a,1.72,shape==='storm'?22:14,opacity,color,'#fff0cf');
      }
      for(let i=0;i<5;i++){
        const a=angle+i*TAU/5;
        fanGlint(g,Math.cos(a)*radius,Math.sin(a)*radius-9,3,opacity*.62);
      }
      if(wheels){
        for(let i=0;i<12;i++){
          const a=angle+i*TAU/12;
          g.save();g.translate(Math.cos(a)*radius,Math.sin(a)*radius-12);
          arc(g,5,0,TAU,'#ffe2b6',1.2,opacity*.8);g.restore();
        }
      }
    }
    for(let i=0;i<petals;i++){
      const a=i*2.39996+(shape==='ward'?-1:1)*(age*3+beat);
      const d=r*(.25+.75*travel)*(.45+.11*(i%6));
      const dx=directional?(shape==='dart'?48:r)*travel*((i+1)/petals):Math.cos(a)*d;
      const dy=directional?Math.sin(a)*(shape==='line'?fx.width*.65:dx*.47):Math.sin(a)*d;
      petal(g,dx,dy-8-lift*Math.sin(p*Math.PI),a,4+i%4,i%4===0?'#ffedbc':color,opacity);
    }
  }
  g.restore();
  return true;
}

export function drawFlowerFanProjectile(g,projectile){
  g.save();
  g.translate(projectile.x,projectile.y);
  g.rotate(projectile.angle||0);
  const painted=drawFanSprite(g,'petals',{x:-7,size:60,alpha:.98});
  for(let i=painted?1:3;i>=0;i--){
    petal(g,-i*7,(i%2?1:-1)*i*1.8,i*.28,6-i*.7,i?'#f991c7':'#fff0ce',1-i*.21);
  }
  g.restore();
}
