/* Original image-generated atlas, 4 dragon key poses + 4 phoenix key poses.
   Each frame is anchored at its head so the same combat choreography remains accurate. */
const ATLAS_URL='assets/mythic-atlas.png';
const PING_PONG=[0,1,2,3,2,1];
const HEAD_Y={dragon:[223,208,189,166],phoenix:[621,613,615,619]};
const cache=new Map();let sheet=null,status='loading';
export const MYTHIC_ATLAS_LAYOUT={width:1774,height:887,columns:4,rows:2,poses:8};
const SKILL_SPRITE_URLS={brush:'assets/skills/mac-tien-brush.png',zither:'assets/skills/mac-tien-zither.png'};
const skillSprites={};

export function preloadMythicSpriteAtlas(){
 if(typeof Image!=='function')return;
 if(!sheet){
  sheet=new Image();sheet.onload=()=>{status='ready';};sheet.onerror=()=>{status='fallback';};sheet.src=ATLAS_URL;
 }
 for(const [key,url] of Object.entries(SKILL_SPRITE_URLS)){
  if(skillSprites[key])continue;
  const img=new Image();
  const entry={img,status:'loading'};
  img.onload=()=>{entry.status='ready';};
  img.onerror=()=>{entry.status='error';};
  img.src=url;
  skillSprites[key]=entry;
 }
}
preloadMythicSpriteAtlas();
export function mythicSpriteStatus(){return status;}

function readySkillSprite(key){
 const entry=skillSprites[key];
 return entry?.status==='ready'&&entry.img?.naturalWidth?entry.img:null;
}

export function drawMacTienSkill(g,fx,t,p,alpha){
 const brush=readySkillSprite('brush'),zither=readySkillSprite('zither');
 if(!brush||!zither||alpha<.015)return false;
 const smooth=n=>{const v=Math.max(0,Math.min(1,n));return v*v*(3-2*v);};
 const sx=fx.sourceX,sy=fx.sourceY-12,ang=fx.angle||0,radius=fx.radius||235,maxLife=fx.maxLife||2.8;
 const pts=fx.points?.length?fx.points:[];
 let destX,destY,cluster=[];
 if(pts.length){
  const primary=pts[0];
  cluster=pts.filter(pt=>Math.hypot(pt.x-primary.x,pt.y-primary.y)<=120);
  if(!cluster.length)cluster=[primary];
  destX=cluster.reduce((s,pt)=>s+pt.x,0)/cluster.length;
  destY=cluster.reduce((s,pt)=>s+pt.y,0)/cluster.length;
 }else{
  const dist=Math.min(155,radius*.65);
  destX=sx+Math.cos(ang)*dist;
  destY=sy+Math.sin(ang)*dist;
  cluster=[{x:destX,y:destY}];
 }

 const elapsed=t*maxLife;
 const posAt=q=>{
  const m=smooth((q-.03)/.30),arcLift=Math.sin(m*Math.PI)*34;
  return {
   m,
   x:sx+(destX-sx)*m,
   y:sy+(destY-sy)*m-arcLift
  };
 };
 const cur=posAt(t);
 const dirSign=destX>=sx?1:-1;
 const hover=Math.sin(elapsed*2.8)*4.5;
 const zx=cur.x,zy=cur.y-46+hover;
 const zw=Math.min(206,Math.max(168,radius*.82))*(.66+.34*cur.m);
 const zh=zw*zither.naturalHeight/zither.naturalWidth;
 const bw=zw*.46,bh=bw*brush.naturalHeight/brush.naturalWidth;

 const tipPos=q=>{
  const e=q*maxLife,c=posAt(q),hv=Math.sin(e*2.8)*4.5;
  const sweep=smooth((q-.22)/.22);
  const baseZitherY=c.y-46+hv;
  return {
   x:c.x+Math.sin(e*3.8)*62*sweep+dirSign*12*(1-sweep),
   y:baseZitherY-8-Math.cos(e*7.6)*16*sweep-18*(1-c.m),
   tilt:Math.cos(e*3.8)*.18*sweep+dirSign*.22*(1-sweep)
  };
 };

 g.save();
 g.globalCompositeOperation='source-over';
 g.imageSmoothingEnabled=true;
 g.imageSmoothingQuality='high';

 // Dash wake from player to the moving skill destination.
 const wakeSpan=Math.min(t,.24);
 if(wakeSpan>.01&&cur.m<.98){
  const steps=10;
  g.save();
  g.lineCap='round';
  for(let i=1;i<=steps;i++){
   const q0=t-wakeSpan*(1-(i-1)/steps),q1=t-wakeSpan*(1-i/steps);
   const a=posAt(q0),b=posAt(q1),u=i/steps;
   g.globalAlpha=alpha*(1-cur.m*.6)*u*.55;
   g.strokeStyle=p.light;
   g.lineWidth=3+14*u;
   g.beginPath();g.moveTo(a.x,a.y-24);g.lineTo(b.x,b.y-24);g.stroke();
   g.globalAlpha=alpha*(1-cur.m*.6)*u*.8;
   g.strokeStyle=p.gold;
   g.lineWidth=1+4*u;
   g.beginPath();g.moveTo(a.x,a.y-24);g.lineTo(b.x,b.y-24);g.stroke();
  }
  g.restore();
 }

 // Ink-violet & gold aura moving with the zither over the monsters.
 const auraR=zw*.68;
 const aura=g.createRadialGradient(zx,zy,0,zx,zy,auraR);
 aura.addColorStop(0,p.light+'55');
 aura.addColorStop(.48,p.base+'30');
 aura.addColorStop(1,p.base+'00');
 g.globalAlpha=alpha;
 g.fillStyle=aura;
 g.fillRect(zx-auraR,zy-auraR,auraR*2,auraR*2);

 // Suppression ink-seal waves pulsing directly onto the target monster cluster.
 if(cur.m>.28){
  const hitScale=smooth((cur.m-.28)/.72);
  for(let i=0;i<3;i++){
   const wave=((t*2.2+i/3)%1),wr=zw*(.28+.44*wave)*hitScale,wa=alpha*(1-wave)*.62*hitScale;
   g.globalAlpha=wa;
   g.strokeStyle=i%2?p.gold:p.light;
   g.lineWidth=2.4*(1-wave)+.8;
   g.beginPath();
   g.ellipse(cur.x,cur.y+8,wr,wr*.42,0,0,Math.PI*2);
   g.stroke();
  }
  for(const pt of cluster.slice(0,4)){
   const pulse=((t*2.6)%1),rr=16+pulse*28;
   g.globalAlpha=alpha*(1-pulse)*.5*hitScale;
   g.strokeStyle=p.gold;
   g.lineWidth=1.8;
   g.beginPath();
   g.ellipse(pt.x,pt.y+10,rr,rr*.44,0,0,Math.PI*2);
   g.stroke();
  }
 }

 // Draw the floating zither (tách nền).
 g.save();
 g.globalAlpha=alpha;
 g.translate(zx,zy);
 g.rotate(Math.sin(elapsed*2.1)*.035+(1-cur.m)*dirSign*.08);
 g.drawImage(zither,-zw/2,-zh/2,zw,zh);
 g.restore();

 // Calligraphic brushstroke trail behind the brush tip.
 const steps=14,span=Math.min(t,.26);
 if(span>.01){
  const trail=[];
  for(let i=0;i<=steps;i++)trail.push(tipPos(t-span*(1-i/steps)));
  g.save();
  g.lineCap='round';
  g.lineJoin='round';
  for(let i=1;i<trail.length;i++){
   const u=i/trail.length,a=trail[i-1],b=trail[i];
   g.globalAlpha=alpha*u*.52;
   g.strokeStyle=p.light;
   g.lineWidth=2+11*u;
   g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   g.globalAlpha=alpha*u*.85;
   g.strokeStyle=p.dark;
   g.lineWidth=1.2+5.2*u;
   g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   g.globalAlpha=alpha*u*.94;
   g.strokeStyle=p.gold;
   g.lineWidth=.8+2.2*u;
   g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
  }
  g.restore();
 }

 // Draw the calligraphy brush anchored at its bristle tip (tách nền).
 const tip=tipPos(t);
 g.save();
 g.globalCompositeOperation='lighter';
 g.globalAlpha=alpha*.65;
 const tipGlow=g.createRadialGradient(tip.x,tip.y,0,tip.x,tip.y,26);
 tipGlow.addColorStop(0,p.shine+'dd');
 tipGlow.addColorStop(.45,p.light+'66');
 tipGlow.addColorStop(1,p.light+'00');
 g.fillStyle=tipGlow;
 g.fillRect(tip.x-26,tip.y-26,52,52);
 g.restore();

 g.save();
 g.globalAlpha=alpha;
 g.translate(tip.x,tip.y);
 g.rotate(tip.tilt);
 g.drawImage(brush,-bw*.06,-bh*.94,bw,bh);
 g.restore();

 g.restore();
 return true;
}

export function mythicFrameIndex(phase){const n=Math.floor(phase*2.02);return PING_PONG[((n%PING_PONG.length)+PING_PONG.length)%PING_PONG.length];}
export function mythicFrameRect(kind,index,width=1774,height=887){
 const x=Math.round(width*index/4),right=Math.round(width*(index+1)/4),y=kind==='dragon'?0:Math.round(height*365/887),bottom=kind==='dragon'?Math.round(height*370/887):height;
 const anchorY=(HEAD_Y[kind][index]*height/887-y)/(bottom-y);
 return {x,y,w:right-x,h:bottom-y,anchorX:.956,anchorY};
}
function hue(hex){
 const r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255;
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo;if(!d)return 0;
 return 60*((hi===r?(g-b)/d+(g<b?6:0):hi===g?(b-r)/d+2:(r-g)/d+4));
}
function frameFor(kind,index,style){
 if(status!=='ready'||!sheet?.naturalWidth)return null;
 // Keep a natural jade/amber base, with element-specific tinting at modest saturation.
 const targetHue=hue(style.light),baseHue=kind==='dragon'?163:28;
 const tint=Math.round((targetHue-baseHue)/10)*10,key=kind+':'+index+':'+tint;
 if(cache.has(key)){const f=cache.get(key);cache.delete(key);cache.set(key,f);return f;}
 const rect=mythicFrameRect(kind,index,sheet.naturalWidth,sheet.naturalHeight);
 const c=document.createElement('canvas');c.width=320;c.height=Math.round(320*rect.h/rect.w);const g=c.getContext('2d');
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.filter=`hue-rotate(${tint}deg) saturate(1.10) contrast(1.035)`;
 g.drawImage(sheet,rect.x,rect.y,rect.w,rect.h,0,0,c.width,c.height);g.filter='none';
 // Four poses per color variant; bound cache memory when changing schools frequently.
 const f={image:c,anchorX:rect.anchorX,anchorY:rect.anchorY};cache.set(key,f);
 if(cache.size>40)cache.delete(cache.keys().next().value);return f;
}

export function drawMythicSprite(g,kind,x,y,angle,size,phase,style,opacity){
 const f=frameFor(kind,mythicFrameIndex(phase),style);if(!f)return false;
 const width=(kind==='dragon'?271:244)*size,height=width*f.image.height/f.image.width;
 let direction=Math.atan2(Math.sin(angle),Math.cos(angle));const flip=direction>Math.PI/2||direction<-Math.PI/2;
 if(flip)direction+=direction>0?-Math.PI:Math.PI;
 g.save();g.globalAlpha=Math.max(0,Math.min(1,opacity));g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.translate(x,y);g.rotate(direction);if(flip)g.scale(-1,1);
 // A soft halo underneath the illustrated body, never replacing the image details.
 const gx=-width*.43,gr=g.createRadialGradient(gx,0,0,gx,0,width*.61);gr.addColorStop(0,style.light+'32');gr.addColorStop(1,style.light+'00');
 g.fillStyle=gr;g.fillRect(gx-width*.65,-width*.65,width*1.3,width*1.3);
 g.drawImage(f.image,-width*f.anchorX,-height*f.anchorY,width,height);
 g.restore();return true;
}
