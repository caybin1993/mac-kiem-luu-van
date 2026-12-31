import {drawFanSprite} from './flowerFanSprites.js?v=20261230-fan-petals';

const TAU=Math.PI*2;
const clamp=value=>Math.max(0,Math.min(1,value));

export function fanGlint(g,x,y,size,opacity,color='#ffe9ac'){
  g.save();
  g.translate(Math.round(x),Math.round(y));
  g.globalAlpha=opacity;
  g.fillStyle=color;
  g.fillRect(-size,0,2*size+1,1);
  g.fillRect(0,-size,1,2*size+1);
  g.fillStyle='#fff6db';
  g.fillRect(-1,-1,3,3);
  g.restore();
}

export function drawFanGather(g,progress,visibility){
  if(!visibility)return;
  g.save();
  const radius=36-25*progress;
  for(let i=0;i<9;i++){
    const angle=i*TAU/9+progress*3.6;
    const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius*.72;
    const light=visibility*(.22+.35*progress)*(.6+.4*Math.sin(angle+.8)**2);
    if(i%3===0)drawFanSprite(g,'petals',{x,y,size:22,angle:angle+Math.PI,alpha:light});
    fanGlint(g,x,y,i%3===0?3:2,light,i%2?'#ffd695':'#ffacd9');
  }
  g.restore();
}

export function drawFanTrail(g,fx,progress,opacity){
  if(progress<=0||progress>=1)return;
  g.save();
  // Sample the same path as the fan so the ribbon follows its lift.
  const sample=t=>[
    fx.sourceX+(fx.x-fx.sourceX)*t,
    fx.sourceY+(fx.y-13-fx.sourceY)*t-Math.sin(t*Math.PI)*18
  ];
  const head=sample(progress),tail=sample(Math.max(0,progress-.52)),mid=sample(Math.max(0,progress-.26));
  g.globalCompositeOperation='lighter';
  for(const [width,color,alpha] of [[13,'#b83292',.39],[6,'#ff75bb',.62],[1.8,'#fff0b8',.88]]){
    g.globalAlpha=alpha*opacity;
    g.strokeStyle=color;
    g.lineWidth=width;
    g.lineCap='round';
    g.beginPath();g.moveTo(...tail);g.quadraticCurveTo(...mid,...head);g.stroke();
  }
  for(let i=1;i<=4;i++){
    const t=Math.max(0,progress-i*.095);
    if(t<=0)continue;
    const [x,y]=sample(t);
    fanGlint(g,x,y+(i%2?1:-1)*i*3,3,opacity*(1-i*.17),'#ffc3e5');
  }
  g.restore();
}

export function drawFanPetalFall(g,fx,progress){
  const fade=clamp(progress*5)*(1-progress)**1.25;
  const r=fx.radius;
  g.save();
  g.translate(fx.x,fx.y);
  for(let i=0;i<16;i++){
    const angle=i*2.39996+progress*.85;
    const distance=r*(.46+i%5*.11+progress*.12);
    const x=Math.cos(angle)*distance+Math.sin(progress*7+i)*9;
    const y=Math.sin(angle)*distance*.73-50+progress*(42+i%4*7);
    const size=(3+i%4)*(.58+.42*Math.abs(Math.cos(progress*8+i)));
    g.save();g.translate(x,y);g.rotate(angle+progress*3);
    g.globalAlpha=fade;
    g.fillStyle=i%3?'#ff9ccb':'#ffdfa5';
    g.beginPath();g.moveTo(-size,0);g.lineTo(-size*.2,-size*.54);
    g.lineTo(size,0);g.lineTo(size*.12,size*.59);g.closePath();g.fill();
    g.restore();
    if(i%4===0)fanGlint(g,x+4,y-5,2,fade*.7);
  }
  g.restore();
}

export function fanGlow(g,x,y,r,opacity,pink=true){
  if(opacity<=0||r<=0)return;
  g.save();
  g.globalCompositeOperation='lighter';
  g.globalAlpha=opacity;
  const light=g.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,'#fff3d4');
  light.addColorStop(.16,pink?'#ffa2ee':'#c8ffe0');
  light.addColorStop(.43,pink?'rgba(226,46,143,.48)':'rgba(38,205,169,.44)');
  light.addColorStop(1,pink?'rgba(186,39,151,0)':'rgba(30,191,181,0)');
  g.fillStyle=light;
  g.fillRect(x-r,y-r,2*r,2*r);
  g.restore();
}

// A widening ribbon with a colored body, bright edge and fading ends.
export function fanLightRibbon(g,r,angle,span,width,opacity,color,edge){
  if(r<=0||opacity<=0)return;
  g.save();
  g.rotate(angle);
  g.globalCompositeOperation='lighter';
  g.fillStyle=color;
  g.globalAlpha=opacity*.56;
  g.beginPath();
  g.arc(0,0,r,0,span);
  g.quadraticCurveTo(Math.cos(span*.48)*(r-width*1.6),Math.sin(span*.48)*(r-width*1.6),r,0);
  g.fill();
  g.strokeStyle=color;
  g.lineWidth=width*.46;
  g.globalAlpha=opacity*.36;
  g.beginPath();g.arc(0,0,r,.08,span*.94);g.stroke();
  g.strokeStyle=edge;
  g.lineWidth=Math.max(1.5,width*.16);
  g.globalAlpha=opacity*.96;
  g.beginPath();g.arc(0,0,r,span*.13,span*.88);g.stroke();
  g.restore();
}

export function drawFanBurst(g,fx,beat,p,ground){
  const r=fx.radius,travel=1-(1-p)**2,fade=(1-p)**1.10;
  const main=beat===1, color=main?'#ff56bf':'#ac6bff';
  g.save();
  g.translate(fx.x,fx.y);
  if(ground){
    fanGlow(g,0,0,r*(.48+.48*travel),.68*fade);
    const wave=r*(.18+.88*travel);
    for(let i=0;i<3;i++){
      fanLightRibbon(g,wave,fx.angle+p*4.8+i*TAU/3,1.67,22-16*p,fade,color,'#ffe1b1');
    }
    g.restore();
    return;
  }
  g.translate(0,-14-13*Math.sin(p*Math.PI));
  const flash=(1-clamp(p/.38))**1.3;
  fanGlow(g,0,0,r*(.22+.29*travel),.90*flash);
  const painted=drawFanSprite(g,'storm',{
    size:2*r*(.22+.85*travel),angle:fx.angle+p*5.15+beat*1.18,alpha:fade*.92
  });
  for(let i=0;i<(painted?2:4);i++){
    const rr=r*(.25+.84*travel)-i*r*.052;
    fanLightRibbon(g,rr,fx.angle+p*(4.3+i*.45)+i*TAU/4,1.58,(main?27:22)*(1-.68*p),fade,i%2?'#df52fb':color,'#fff3d2');
  }
  g.globalCompositeOperation='lighter';
  for(let i=0;i<30;i++){
    const a=i*2.39996+beat*.4+p*(main?5.6:4.7);
    const d=r*(.12+1.03*travel)*(.40+(i%7)*.11);
    const len=(7+i%5*2)*(1-.65*p);
    g.save();
    g.translate(Math.cos(a)*d,Math.sin(a)*d-19*Math.sin(p*Math.PI));
    g.rotate(a+.26);
    g.globalAlpha=fade*.52;
    g.fillStyle=i%3?'#ff4abf':'#a267ff';
    g.fillRect(-len*1.6,-2,len*2.3,4);
    g.globalAlpha=fade;
    g.fillStyle=i%4?'#ffd1eb':'#ffebad';
    g.fillRect(-len*.6,-1,len*1.2,2);
    g.fillRect(0,-3,3,6);
    g.restore();
  }
  g.restore();
}
