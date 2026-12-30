// Only render layers cut from the same original source as the visible map.
// Decorative only: no changes to terrain, collisions, character data or networking.
import {AUTHORED_SCENES} from './authoredSceneManifest.js';
import {withMapSway,motionTick,reducedMapMotion} from './mapMotion.js';
const images=new Map(),placements=new WeakMap();
export function authoredSceneSpec(z){
 if(!z||z.tiledBiome||z.studio?.background||z.studio?.blank||z.studio?.collisionMode==='replace')return null;
 return AUTHORED_SCENES[z.studio?.terrainSource||z.id]||null;
}
function remember(asset,img){images.delete(asset);images.set(asset,img);while(images.size>3)images.delete(images.keys().next().value);}
export function primeAuthoredScene(spec,img){if(spec&&img)remember(spec.atlas,img);}
function imageFor(spec){
 let img=images.get(spec.atlas);
 if(!img&&typeof Image!=='undefined'){img=new Image();img.src=(typeof location!=='undefined'&&location?.pathname?.includes('/studio/')?'../':'')+spec.atlas;}
 if(img)remember(spec.atlas,img);
 return img?.complete&&img.naturalWidth?img:null;
}
export function authoredScenePlacements(z,bg){
 const spec=authoredSceneSpec(z);if(!spec)return [];
 const scale=Math.min(1,2048/Math.max(z.w,z.h)),bw=bg?.width||Math.round(z.w*scale),bh=bg?.height||Math.round(z.h*scale);
 const key=[spec.atlas,z.w,z.h,bw,bh,z.fullMapArt].join('|');const cached=placements.get(z);if(cached?.key===key)return cached.points;
 const points=[],direct=spec.mode==='direct'||z.fullMapArt,grid=direct?1:z.w>=2600?4:3;
 const overlap=direct?0:(z.w>2940?Math.round(80*z.w/2940):80)*scale;
 const tw=direct?bw:Math.ceil(bw/grid),th=direct?bh:Math.ceil((bh+overlap*(grid-1))/grid);
 const sx=tw/spec.width*z.w/bw,sy=th/spec.height*z.h/bh;
 for(let r=0;r<grid;r++)for(let c=0;c<grid;c++)for(const cut of spec.cuts){
  const flip=!direct&&c%2===0,top=cut.y/spec.height*th,bottom=(cut.y+cut.h)/spec.height*th;
  // Never overwrite the feathered boundary between old repeated art tiles.
  if((r>0&&top<overlap+2)||(r<grid-1&&bottom>th-overlap-2))continue;
  const x=c*tw*z.w/bw+(flip?spec.width-cut.x-cut.w:cut.x)*sx,y=r*(th-overlap)*z.h/bh+cut.y*sy,w=cut.w*sx,h=cut.h*sy;
  if(x<0||y<0||x+w>z.w+.01||y+h>z.h+.01)continue;
  points.push({x,y,w,h,footY:y+cut.foot*sy,flip,cut});
 }
 placements.set(z,{key,points});return points;
}
export function visibleAuthoredScene(z,bg,view,{ready=true,animate=true,max=22}={}){
 if(!ready||!animate||reducedMapMotion())return null;
 const spec=authoredSceneSpec(z);if(!spec)return null;
 const img=imageFor(spec);if(!img)return null;
 const points=authoredScenePlacements(z,bg).filter(p=>!view||p.x+p.w+12>=view.x&&p.x-12<=view.x+view.w&&p.y+p.h+12>=view.y&&p.y-12<=view.y+view.h);
 if(points.length>max&&view){const x=view.x+view.w/2,y=view.y+view.h/2;points.sort((a,b)=>Math.hypot(a.x+a.w/2-x,a.y+a.h/2-y)-Math.hypot(b.x+b.w/2-x,b.y+b.h/2-y));}
 return {spec,img,points:points.slice(0,max)};
}
function drawCut(g,scene,p,repair=false){
 const {cut}=p;g.save();g.imageSmoothingEnabled=true;
 if(p.flip){g.translate(p.x+p.w,p.y);g.scale(-1,1);g.drawImage(scene.img,repair?scene.spec.repairX:0,cut.atlasY,cut.w,cut.h,0,0,p.w,p.h);}
 else g.drawImage(scene.img,repair?scene.spec.repairX:0,cut.atlasY,cut.w,cut.h,p.x,p.y,p.w,p.h);
 g.restore();
}
export function drawAuthoredRepairs(g,scene){if(scene)for(const p of scene.points)if(p.cut.kind==='tree')drawCut(g,scene,p,true);}
export function pushAuthoredScene(g,scene,list,time){
 if(!scene)return;
 const t=motionTick(time);
 for(const p of scene.points)list.push({y:p.footY,fn:()=>{
  if(p.cut.kind==='tree'){withMapSway(g,p.x+p.w/2,p.footY,t,()=>drawCut(g,scene,p),1.05);return;}
  const pulse=.5+.5*Math.sin(t*(p.cut.kind==='flame'?5.3:2)+p.x*.017+p.y*.009);
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=.10+.28*pulse;drawCut(g,scene,p);g.restore();
 }});
}
