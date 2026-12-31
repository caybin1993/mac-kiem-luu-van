/* Original illustrated VFX sprites. Rendering only: no hit or save mutation. */
const BASE='assets/vfx/celestial-v5/';
const ANIMATION_VERSION='?v=20261230-clear-matte';
export const celestialAnimationUrl=file=>BASE+file+ANIMATION_VERSION;
export const CELESTIAL_SPRITES=Object.freeze({
 dragon:{name:'Thanh Long',file:'dragon.png'},phoenix:{name:'Thần Phượng',file:'phoenix.png'},
 lightning:{name:'Tử Lôi Thiên Kiếp',file:'lightning.png'},sword:{name:'Cự Kiếm',file:'sword.png'},
 fireDragon:{name:'Xích Diễm Hỏa Long',file:'fire-dragon.png'},formation:{name:'Cổ Pháp Trận',file:'formation.png'}
});
// Four independently illustrated key poses; living spirits use a ping-pong cycle.
export const CELESTIAL_FRAME_SIZE=192;
export const CELESTIAL_ANIMATIONS=Object.freeze(Object.fromEntries(Object.entries(CELESTIAL_SPRITES).map(([id,s])=>[id,Object.freeze({file:'animated/'+s.file.replace('.png','-sheet.png'),cols:4,rows:1,frames:4,fps:12,sequence:Object.freeze(['dragon','phoenix','fireDragon'].includes(id)?[0,1,2,3,2,1]:[0,1,2,3]),loop:['dragon','phoenix','fireDragon','formation'].includes(id)})])));
const SCHOOL=Object.freeze({
 sword:['sword','dragon','sword'],blade:['fireDragon','fireDragon','phoenix'],staff:['lightning','dragon','lightning'],
 bow:['dragon','phoenix','dragon'],spear:['sword','dragon','dragon'],umbrella:['phoenix','phoenix','formation'],
 brush:['formation','dragon','formation'],scythe:['sword','fireDragon','fireDragon'],fist:['formation','dragon','dragon'],
 fan:['phoenix','dragon','phoenix'],zither:['formation','phoenix','phoenix'],banner:['formation','dragon','lightning'],claw:['lightning','fireDragon','dragon']
});
const images=new Map(),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>1-Math.pow(1-clamp(t),3);
export const isCelestialCreature=id=>['dragon','phoenix','fireDragon'].includes(id);
export function castFacing(angle,dx=0,facing=1){return Math.abs(dx)>6?(dx<0?-1:1):Math.abs(Math.cos(angle))>.12?(Math.cos(angle)<0?-1:1):(facing===-1?-1:1);}
const mobileMode=(typeof navigator!=='undefined'&&Number.isFinite(navigator.deviceMemory)&&navigator.deviceMemory<=4)||(typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches);
export function celestialMobileMode(){return mobileMode;}
function loadStill(id,entry){
 const image=new Image();entry.image=image;entry.animated=false;entry.ready=false;
 image.onload=()=>{entry.ready=!!image.naturalWidth;};image.src=BASE+CELESTIAL_SPRITES[id].file;
}
export function preloadCelestialSprites(){
 if(typeof Image!=='function')return;
 for(const [id,def] of Object.entries(CELESTIAL_ANIMATIONS))if(!images.has(id)){
  const image=new Image(),entry={image,ready:false,animated:false};images.set(id,entry);
  image.onload=()=>{if(image.naturalWidth===CELESTIAL_FRAME_SIZE*def.cols&&image.naturalHeight===CELESTIAL_FRAME_SIZE*def.rows){entry.ready=true;entry.animated=true;}else loadStill(id,entry);};
  image.onerror=()=>loadStill(id,entry);image.src=celestialAnimationUrl(def.file);
 }
}
preloadCelestialSprites();
export function celestialSpriteStatus(){return Object.fromEntries(Object.keys(CELESTIAL_SPRITES).map(id=>[id,!!images.get(id)?.ready]));}
export function celestialAnimationStatus(){return Object.fromEntries(Object.keys(CELESTIAL_SPRITES).map(id=>[id,!!images.get(id)?.animated]));}
export function celestialFrame(id,pose,compact=false){
 const a=CELESTIAL_ANIMATIONS[id];if(!a)return 0;
 if(!a.loop)return Math.min(a.frames-1,Math.floor(clamp(pose.q)*a.frames));
 const tick=Math.max(0,Math.floor((pose.age||0)*(compact?8:a.fps)));
 return a.sequence[tick%a.sequence.length];
}

export function celestialPlan(fx){
 const rank=fx.legend||0,slot=fx.slot||0,level=rank?Math.min(4,rank+1):slot>=5?2:slot>=3?1:0;
 const school=SCHOOL[fx.weapon]||SCHOOL.sword;
 const support=fx.form==='heal'||fx.form==='guard',main=support?'formation':fx.form==='lightning'?'lightning':school[level>=3?2:level>=1?1:0];
 const field=['aoe','field','orbit','guard','heal','lightning'].includes(fx.form),compact=fx.celestialCompact??celestialMobileMode();
 const ground=support||main==='formation'||(field&&level>=2&&!(compact&&fx.grandReduced));
 const radius=Math.max(1,fx.radius||110),size=Math.min([48,88,132,184,230][level],radius*[.52,.75,.88,1.08,1.2][level]);
 const x=fx.x,y=fx.y,sourceX=fx.sourceX,sourceY=fx.sourceY;
 // Aim at the real cast point; for directional moves, highlight one point along the existing reach.
 const directional=['line','fan'].includes(fx.form),angle=fx.angle||0;
 let cx=directional?sourceX+Math.cos(angle)*radius*.72:x,cy=directional?sourceY+Math.sin(angle)*radius*.72:y;
 if(fx.form==='chain'&&fx.points?.length){cx=fx.points[0].x;cy=fx.points[0].y;}
 const times=fx.phaseTimes?.length?fx.phaseTimes:rank===4?[0,.85,1.55]:rank===2?[0,.70]:[0];
 return {main,ground,field,support,directional,level,radius,size,cx,cy,sourceX,sourceY,angle,times,facing:castFacing(angle,cx-sourceX,fx.facing),compact,limit:compact||fx.grandReduced?1:level>=3?2:1};
}

// Pure motion sampler used by the game, preview, and regression tests.
export function celestialPose(p,elapsed,kind=p.main){
 let latest=-Infinity;for(const time of p.times)if(time<=elapsed)latest=Math.max(latest,time);
 const duration=p.level>=3?.74:p.level>=2?.58:.45;
 const q=clamp((elapsed-latest)/duration),a=clamp(q*12+.22)*(1-q)**.72;
 const e=ease(q),facing=p.facing??castFacing(p.angle,p.cx-p.sourceX);
 let x=p.cx,y=p.cy,size=p.size*(.72+.28*Math.sin(Math.PI*q)),rotation=0,mirror=false,squash=1;
 if(kind==='dragon'||kind==='fireDragon'){
  const fromX=p.sourceX,fromY=p.sourceY;const vx=p.cx-fromX,vy=p.cy-fromY;
  x=mix(fromX,p.cx,e);y=mix(fromY,p.cy,e)-size*(.18+.32*Math.sin(q*Math.PI));
  if(Math.hypot(vx,vy)<12){x+=Math.cos(p.angle)*size*.15;y-=size*.19;}
  mirror=facing<0;rotation=0;squash=1;
 }else if(kind==='phoenix'){
  x=mix(p.sourceX,p.cx,e);y=mix(p.sourceY,p.cy,e)-size*(.21+.37*Math.sin(q*Math.PI));
  mirror=facing<0;rotation=0;squash=1;
 }else if(kind==='sword'){
  y=p.cy-size*(.46+.64*(1-e));rotation=p.directional?Math.PI/2+p.angle:0;
 }else if(kind==='lightning'){
  y=p.cy-size*.53;size*=.92+.08*Math.sin(q*Math.PI*4);squash=.85+.15*e;
 }else{size=p.field?Math.min(p.radius*1.65,255):Math.min(66,p.size);y=p.cy;squash=.64;rotation=0;}
 return {x,y,size,rotation,mirror,squash,alpha:clamp(a),q,age:q*duration};
}

// The advanced spirit renderer may use these new frames on its single, stable path.
export function drawCelestialCreature(g,id,head,size,age,opacity,compact){
 if(!isCelestialCreature(id))return false;
 const facing=head.facing===-1?-1:1;
 return drawSprite(g,id,{x:head.x-facing*size*(id==='phoenix'?.06:.27),y:head.y+size*(id==='phoenix'?.27:.11),size,age,q:0,alpha:opacity,mirror:facing<0,rotation:0,squash:1},1,compact);
}

function drawSprite(g,id,pos,alpha=1,compact=false){
 const entry=images.get(id);if(!entry?.ready||pos.alpha<.015)return false;
 const img=entry.image,w=pos.size,h=w*(entry.animated?1:img.naturalHeight/img.naturalWidth)*pos.squash;
 g.save();g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;g.globalAlpha=pos.alpha*alpha;
 g.translate(pos.x,pos.y);if(pos.rotation)g.rotate(pos.rotation);if(pos.mirror)g.scale(-1,1);
 if(entry.animated){const f=celestialFrame(id,pos,compact),n=CELESTIAL_FRAME_SIZE;g.drawImage(img,f*n,0,n,n,-w/2,-h/2,w,h);}
 else g.drawImage(img,-w/2,-h/2,w,h);
 g.restore();return true;
}

export function drawCelestialVfx(g,fx,t,layer,spiritHandled=false){
 if(fx.celestialDisabled)return false;
 const p=celestialPlan(fx),elapsed=t*fx.maxLife;
 if(layer==='ground'){
  if(!p.ground)return false;
  const pose=celestialPose(p,elapsed,'formation');
  // Ground decoration is deliberately translucent and respects existing cast footprint.
  pose.size=p.field?Math.min(p.radius*1.68,270):Math.min(p.size,58);pose.alpha=Math.min(.38,pose.alpha*.48);pose.squash=.69;
  return drawSprite(g,'formation',pose,1,p.compact);
 }
 if(p.main==='formation'||(spiritHandled&&isCelestialCreature(p.main)))return false;
 const pose=celestialPose(p,elapsed),drawn=drawSprite(g,p.main,pose,p.level===0?.66:.94,p.compact);
 // A second image only at the highest ranks, never when the scene is crowded.
 if(drawn&&!spiritHandled&&p.limit===2&&p.level>=4&&!isCelestialCreature(p.main)&&p.main!=='lightning'){
  const kind=p.main==='phoenix'?'dragon':p.main==='fireDragon'?'phoenix':'lightning';
  const alt=celestialPose(p,elapsed,kind);alt.x+=p.radius*.17;alt.size*=.67;
  drawSprite(g,kind,alt,.67,p.compact);
 }
 return drawn;
}
