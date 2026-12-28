import {ELEMENTS,advancedRules,rulesFor,VARIANT_ROOTS} from './elementSystem.js';
export const MAX_ELEMENT_FX=6;
export function createAffinityFx(kind,element,other,x,y,scale=1,variant=null){
 const life=kind==='resonance'?.78:kind==='variant'?.65:.48;
 return {type:'elementAffinity',kind,element,other,x,y,scale,variant,life,maxLife:life};
}
export function emitAffinityFx(world,target,kind,element,other,variant=null){
 const a=advancedRules(rulesFor(world.profile));if(!a.vfxEnabled||!rulesFor(world.profile).enabled||world.arenaMatch||world.zone?.safe)return false;
 if(world.effects.filter(f=>f.type==='elementAffinity').length>=MAX_ELEMENT_FX)return false;
 world._affinityFxTimes||=new WeakMap();const last=world._affinityFxTimes.get(target)||{};
 if(world.time<(last[kind]??-10)+(kind==='variant'?1:.25))return false;
 last[kind]=world.time;world._affinityFxTimes.set(target,last);
 world.effects.push(createAffinityFx(kind,element,other,target.x,target.y-8,a.vfxIntensity,variant));return true;
}
// Deterministic, stepped pixel marks; no textures, filters, gradients or particle allocation per frame.
export function drawAffinityFx(ctx,fx){
 const p=Math.max(0,Math.min(1,fx.life/fx.maxLife)),t=1-p,scale=fx.scale||1;
 const primary=VARIANT_ROOTS[fx.variant]?.color||ELEMENTS[fx.element]?.color||'#f6d9b0',secondary=ELEMENTS[fx.other]?.color||'#ece6ce';
 const size=fx.kind==='resonance'?48:fx.kind==='variant'?40:30,r=(size*(.45+.65*t))*scale;
 ctx.save();ctx.translate(Math.round(fx.x),Math.round(fx.y));ctx.imageSmoothingEnabled=false;ctx.globalAlpha=Math.min(1,p*2.7);
 const dot=(x,y,s,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,s,s);};
 const line=(x,y,xx,yy,c,w=2)=>{const n=Math.max(1,Math.min(24,Math.ceil(Math.hypot(xx-x,yy-y)/3)));for(let j=0;j<=n;j++)dot(x+(xx-x)*j/n,y+(yy-y)*j/n,w,c);};
 const ring=(rad,color,offset=0)=>{for(let j=0;j<24;j++){if(j%3===2)continue;const a=j*Math.PI/12+offset;dot(Math.cos(a)*rad,Math.sin(a)*rad*.65,2,color);}};
 if(fx.kind==='weak'){
  ring(r,secondary,t);for(let j=0;j<5;j++){const a=j*Math.PI*2/5;const x=Math.cos(a)*r,y=Math.sin(a)*r*.65;line(x,y,x*.68,y*.68,primary,3);}ring(r*.66,primary,-t);
 }else{
  ring(r,primary,t*1.6);if(fx.kind==='resonance'||fx.kind==='variant')ring(r*.72,secondary,-t*2);
  for(let j=0;j<(fx.kind==='resonance'?10:6);j++){
   const a=j*Math.PI*2/(fx.kind==='resonance'?10:6)+t*.6,x=Math.cos(a)*r,y=Math.sin(a)*r*.7,c=j%2?primary:secondary;
   if(fx.variant==='loi'){line(x-5,y-8,x+1,y-2,primary,3);line(x+1,y-2,x-3,y+1,'#f1daff',2);line(x-3,y+1,x+6,y+9,primary,2);dot(x+6,y+9,3,'#fff4ff');}
   else if(fx.variant==='phong'){for(let k=0;k<6;k++){const b=a+k*.19,rr=r+3+k;dot(Math.cos(b)*rr,Math.sin(b)*rr*.72,3,k%2?primary:'#d6fff1');}}
   else if(fx.variant==='huyet'){for(let k=0;k<6;k++){const b=a+k*.13;dot(Math.cos(b)*(r+5),Math.sin(b)*(r+5)*.72,4,k%2?primary:'#8f304e');}dot(x,y+8+t*8,3,'#f9a1b6');}
   else if(fx.variant==='nham'){dot(x-4,y-4-t*13,7,'#70482f');dot(x-2,y-6-t*13,5,primary);line(x-4,y+4,x+5,y+4,'#ffe2a5',2);}
   else if(fx.element==='kim'){line(x-5,y+6,x+5,y-6,c,2);line(x-3,y+2,x+5,y-6,'#fff3c8',2);}
   else if(fx.element==='moc'){line(x-4,y+5,x+4,y-5,c,3);dot(x+3,y-5,4,primary);dot(x-3,y,2,secondary);}
   else if(fx.element==='thuy'){for(let k=0;k<4;k++)dot(x+k*2,y+Math.sin(k*1.6+t*5)*4,3,c);if(fx.variant==='bang')line(x,y-6,x,y+6,'#e8ffff');}
   else if(fx.element==='hoa'){line(x,y+5,x+3,y-5-t*8,c,3);dot(x-2,y,3,'#ffe1a0');}
   else {dot(x-2,y-2,5,c);dot(x,y-4,3,secondary);}
   if(fx.kind==='resonance'){const b=a+t*2;dot(Math.cos(b)*r*.55,Math.sin(b)*r*.45,3,j%2?secondary:primary);}
  }
 }
 ctx.restore();
}
