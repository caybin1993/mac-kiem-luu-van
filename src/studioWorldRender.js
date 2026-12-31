import {trackSceneImage} from './sceneArtLoading.js';
// Shared renderer: the editor and actual sandbox GameWorld draw identical placements.
import {withMapSway,signatureMotionKind,reducedMapMotion,drawDecorationGlint} from './mapMotion.js';
import {drawGuildHQBackground} from './guildHeadquartersArt.js';
const cache=new Map(),tinted=new Map();
export function studioImage(id){
 if(!id||typeof Image==='undefined')return null;
 if(!cache.has(id)){const i=new Image();i.src=new URL('../'+id,import.meta.url).href;cache.set(id,i);}
 const i=cache.get(id);trackSceneImage(i);return i.complete&&i.naturalWidth>0?i:null;
}
export async function loadStudioImage(id){
 if(!id)return null;if(cache.has(id)){const v=cache.get(id);if(v.complete&&v.naturalWidth)return v;}
 const i=cache.get(id)||new Image();cache.set(id,i);
 return new Promise((resolve,reject)=>{i.addEventListener('load',()=>resolve(i),{once:true});i.addEventListener('error',()=>reject(Error('Không đọc được ảnh '+id)),{once:true});if(!i.src)i.src=new URL('../'+id,import.meta.url).href;if(i.complete){if(i.naturalWidth)resolve(i);else reject(Error('Không đọc được ảnh '+id));}});
}
export function drawStudioDecoration(ctx,d,time=null){
 const name=d.asset?.split('/').pop()?.replace(/\.[^.]+$/,'')||'',signature=d.asset?.includes('/map-signatures/'),kind=signature?signatureMotionKind(name):null,authored=d.asset?.includes('/authored-motion/');
 const animated=time!==null&&!reducedMapMotion(),sway=animated&&d.layer!=='ground'&&(signature?kind==='tree':authored?/-tree-/.test(name):!/(pavilion|gate|bridge|log)/i.test(name)&&/(?:pine|bamboo|camellia|cherry|willow|blood-tree|tea_bush|tea_hedge|reeds|plum)/i.test(name));
 if(sway)return withMapSway(ctx,d.x,d.y+d.height*(1-d.anchorY),time,()=>drawStudioDecoration(ctx,d));
 const i=studioImage(d.asset);if(!i)return;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=d.opacity;ctx.translate(d.x,d.y);ctx.rotate(d.rotation*Math.PI/180);ctx.scale(d.flipX?-1:1,1);
 const x=-d.width*d.anchorX,y=-d.height*d.anchorY;
 let source=i;
 if(d.tint&&typeof document!=='undefined'){
  const key=d.asset+'|'+d.tint;if(!tinted.has(key)){const c=document.createElement('canvas'),s=Math.min(1,1024/Math.max(i.naturalWidth,i.naturalHeight));c.width=Math.max(1,Math.round(i.naturalWidth*s));c.height=Math.max(1,Math.round(i.naturalHeight*s));const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(i,0,0,c.width,c.height);g.globalCompositeOperation='source-atop';g.globalAlpha=.35;g.fillStyle=d.tint;g.fillRect(0,0,c.width,c.height);if(tinted.size>=64)tinted.delete(tinted.keys().next().value);tinted.set(key,c);}source=tinted.get(key);
 }
 ctx.drawImage(source,x,y,d.width,d.height);
 if(animated&&(signature?kind==='glow':authored?/-(glow|flame)-/.test(name):/crystal|geode|star-obelisk|jade-lantern/i.test(name)))drawDecorationGlint(ctx,x+d.width/2,y+d.height*.42,Math.min(d.width,d.height),time,/amethyst|geode/i.test(name)?'#d5a9ff':'#bdf5ff');
 ctx.restore();
}
export function drawStudioLayer(ctx,zone,layer,view=null){
 for(const d of zone.studio?.decorations||[])if(d.layer===layer&&(!view||d.x+d.width>view.x&&d.x-d.width<view.x+view.w&&d.y+d.height>view.y&&d.y-d.height<view.y+view.h))drawStudioDecoration(ctx,d);
}
export function drawStudioBackground(ctx,z){
 if(z.studio?.blank&&drawGuildHQBackground(ctx,z))return true;
 if(!z.studio?.background&&!z.studio?.blank)return false;
 ctx.fillStyle=z.ground;ctx.fillRect(0,0,z.w,z.h);
 const i=studioImage(z.studio.background);if(i){ctx.imageSmoothingEnabled=false;ctx.drawImage(i,0,0,z.w,z.h);}
 return true;
}

