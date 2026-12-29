import {baoSprite} from './baoCac.js';
// 3.9: separate pixel-art silhouettes and elemental auras; no vertical flip.
export const WING_ASSET_DIR = 'assets/wings-v39';
export const WING_SPECS = Object.freeze({
  feather:   { index:0, color:'#61d99b', light:'#d6ffe7', shape:'leaf',   size:84 },
  frost:     { index:1, color:'#63c9ff', light:'#e3faff', shape:'ice',    size:86 },
  thunder:   { index:2, color:'#b563ff', light:'#ffe1ff', shape:'bolt',   size:88 },
  flame:     { index:3, color:'#ff7132', light:'#ffde73', shape:'ember',  size:90 },
  void:      { index:4, color:'#7954ce', light:'#73edff', shape:'soul',   size:92 },
  celestial: { index:5, color:'#f4bc49', light:'#fff6c7', shape:'sun',    size:94 },
  huyetsat:  { index:6, color:'#ed3755', light:'#ffb8a1', shape:'slash',  size:98 },
  moon:      { index:7, color:'#818fe9', light:'#e9ecff', shape:'moon',   size:100 },
  starlight: { index:8, color:'#716fff', light:'#d5f4ff', shape:'star',   size:104 },
  chaos:     { index:9, color:'#ebc569', light:'#b4ffdf', shape:'rune',   size:108 }
});
export const MAX_WING_PULSES = 7;
const TILE=64, PRISM=['#ff7965','#f7d66c','#77e1a1','#79dffa','#ab89ff'];
export function wingAtlasRect(id) {
  const i=(WING_SPECS[id]||WING_SPECS.feather).index;
  return {x:i%5*TILE,y:Math.floor(i/5)*TILE,width:TILE,height:TILE};
}
export function wingIconUrl(id) {return `${WING_ASSET_DIR}/icons/${WING_SPECS[id]?id:'feather'}.png`;}
let icons,effects;
export function preloadWingAtlases() {
  if(typeof Image==='undefined'||icons)return;
  icons=new Image(); effects=new Image();
  icons.src=`${WING_ASSET_DIR}/wing-icons-5x2.png`;
  effects.src=`${WING_ASSET_DIR}/wing-effects-5x2.png`;
}
const ready=img=>!!(img?.complete&&img.naturalWidth>=320);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function wingPose(phase,moving,dir,level=1,action={}) {
  const side=dir==='left'||dir==='right';
  const cast=!!action.ultimate, dash=!!action.dash, attack=action.attacking>0.04;
  const speed=cast?1.55:dash?1.9:moving?1.05:.65;
  const flap=Math.sin(phase*speed), power=cast?1.17:dash?1.09:attack?1.06:1;
  return {flap,spread:(side?.78:1)*(.94+flap*.10)*power,
    tilt:flap*(moving?.11:.065)+(dash?.11:attack?-.07:0),
    bob:Math.round(flap*(moving?3:2)),scale:(1+clamp(level-1,0,9)*.019)*power,
    aura:cast?.83:dash?.68:attack?.58:moving?.48:.36, count:cast?12:dash?10:moving?8:5};
}
function pixel(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function mote(ctx,s,x,y,n,i) {
  const c=s.shape==='rune'?PRISM[i%PRISM.length]:s.color, l=s.light;
  pixel(ctx,x,y,n,n,c);
  switch(s.shape){
    case 'leaf':pixel(ctx,x+1,y-1,n,1,l);pixel(ctx,x-2,y+1,2,1,c);break;
    case 'ice': case 'star':case 'sun':case 'rune':
      pixel(ctx,x-2,y+1,n+4,1,l);pixel(ctx,x+1,y-2,1,n+4,l);break;
    case 'bolt':pixel(ctx,x-2,y-2,2,1,l);pixel(ctx,x+1,y+2,2,1,l);break;
    case 'ember':pixel(ctx,x+1,y-2,1,2,l);break;
    case 'soul':pixel(ctx,x-2,y+2,2,2,c);pixel(ctx,x+1,y,1,1,l);break;
    case 'slash':pixel(ctx,x-3,y+2,3,1,c);pixel(ctx,x+2,y-1,3,1,l);break;
    case 'moon':pixel(ctx,x-1,y-1,2,1,l);pixel(ctx,x-1,y+n,2,1,l);break;
  }
}
function atlas(ctx,img,r,x,y,w,h){
  ctx.drawImage(img,r.x,r.y,r.width,r.height,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
export function drawWingVisual(ctx,id,phase=0,moving=false,dir='down',level=1,action={},fallback=null,skin=null){
  if(!WING_SPECS[id])return;
  preloadWingAtlases();
  const s=WING_SPECS[id],r=wingAtlasRect(id),p=wingPose(phase,moving,dir,level,action);
  const size=Math.round(s.size*p.scale), w=size*p.spread;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.translate(0,-21+p.bob);
  // Aura renders behind the two independent hinged wing planes.
  ctx.save();ctx.globalAlpha*=p.aura*(.85+.15*Math.sin(phase*1.3));
  if(ready(effects))atlas(ctx,effects,r,-w*.69,-size*.65,w*1.38,size*1.30);
  for(let i=0;i<p.count;i++){
    const side=i%2?1:-1,t=(phase*.18+i*.231)%1;
    const x=side*(w*.28+t*w*.29), y=-size*.36+((i*17)%31)*size/50+t*10;
    mote(ctx,s,x,y,i%3===0?3:2,i);
  }
  ctx.restore();
  const custom=baoSprite(skin);
  if(custom){
    const half=custom.naturalWidth/2;
    for(const side of [-1,1]){ctx.save();ctx.rotate(side*p.tilt);atlas(ctx,custom,{x:side===1?half:0,y:0,width:half,height:custom.naturalHeight},side===1?0:-w*.60,-size*.60,w*.60,size*1.20);ctx.restore();}
  } else if(ready(icons)){
    for(const side of [-1,1]){
      ctx.save();ctx.rotate(side*p.tilt);
      const half={x:r.x+(side===1?32:0),y:r.y,width:32,height:64};
      atlas(ctx,icons,half,side===1?0:-w/2,-size*.50,w/2,size);
      ctx.restore();
    }
  } else if(fallback?.complete) {
    ctx.drawImage(fallback,-w/2,-size/2,w,size);
  } else {
    // Safe initial frame while local atlas is loading (never draws a placeholder box).
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const x=side*(5+i*5),y=-Math.abs(i-2)*4;
      pixel(ctx,x-3,y-3,6,12,s.color);pixel(ctx,x-1,y-3,2,7,s.light);
    }
  }
  ctx.restore();
}
export function makeWingPulse(id,x,y,angle=0,kind='fly',level=1){
  if(!WING_SPECS[id])return null;
  const life={fly:.33,dash:.50,attack:.34,ultimate:.72,upgrade:.92}[kind]||.33;
  return {type:'wingPulse',id,x,y,angle,kind,level,life,maxLife:life};
}
export function enqueueWingPulse(list,pulse){
  if(!pulse)return;
  const indices=[]; for(let i=0;i<list.length;i++)if(list[i].type==='wingPulse')indices.push(i);
  if(indices.length>=MAX_WING_PULSES)list.splice(indices[0],1);
  list.push(pulse);
}
export function drawWingPulse(ctx,fx){
  const s=WING_SPECS[fx.id];if(!s)return;
  const p=clamp(fx.life/fx.maxLife,0,1),t=1-p;
  const big=fx.kind==='ultimate'||fx.kind==='upgrade',dash=fx.kind==='dash';
  const size=s.size*(big?1.25:dash?1.03:.70)*(1+t*.28);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha*=p*(big?.76:.49);
  ctx.translate(Math.round(fx.x),Math.round(fx.y));
  if(ready(effects))atlas(ctx,effects,wingAtlasRect(fx.id),-size/2,-size/2,size,size);
  const count=big?11:dash?8:5;
  for(let i=0;i<count;i++){
    const a=big?i*Math.PI*2/count:fx.angle+Math.PI+(i-(count-1)/2)*.27;
    const dist=14+t*(big?59:dash?45:30)+(i%3)*4;
    mote(ctx,s,Math.cos(a)*dist,Math.sin(a)*dist,i%3?2:3,i);
  }
  ctx.restore();
}
preloadWingAtlases();
