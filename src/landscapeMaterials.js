import {trackSceneImage} from './sceneArtLoading.js';
// Original pixel-art material library. Terrain images are cached independently of gameplay.
export const MATERIAL_ASSETS={ground:'assets/terrain/realm-ground-atlas.png',prop:'assets/props/realm-prop-atlas.png'};
export const MATERIAL_NAMES=['meadow','bamboo','petals','marsh','cave','obsidian','sand','frost','lava','jade','ruins','cloud','astral','sea','blood','abyss'];
const THEME_CELLS={forest:0,bloom:2,swamp:3,river:3,cave:4,ink:5,sand:6,frost:7,fire:8,jade:9,ruin:10,cloud:11,star:12,sea:13,blood:14,abyss:15};
const ART_PROP={forest:0,bloom:2,swamp:3,river:3,cave:4,ink:5,sand:6,frost:7,fire:8,jade:9,ruin:10,cloud:11,star:12,sea:13,blood:14,abyss:15};
const images={}, started=new Set(), patterns=new Map();
const ready=i=>i?.complete&&i.naturalWidth>0&&i.naturalHeight>0;
export function primeLandscapeMaterials(ground,prop){if(ground)images.ground=ground;if(prop)images.prop=prop;patterns.clear();}
function request(){if(typeof Image==='undefined')return;for(const [k,url] of Object.entries(MATERIAL_ASSETS)){if(images[k]||started.has(k))continue;started.add(k);const img=new Image();img.src=(typeof location!=='undefined'&&location.pathname?.includes('/studio/')?'../':'')+url+'?v=1';images[k]=img;}}
export function landscapeMaterialRevision(){request();Object.values(images).forEach(trackSceneImage);return (ready(images.ground)?1:0)+(ready(images.prop)?2:0);}
export function landscapeMaterialSpec(spec){const [theme,motif]=spec;return {ground:motif==='bamboo'?1:THEME_CELLS[theme]??0,road:['temple','ruins','crystal','ravine'].includes(motif)?(theme==='jade'?11:theme==='cloud'?9:theme==='star'?11:theme==='sea'?9:theme==='ink'||theme==='abyss'?12:theme==='fire'?10:theme==='ruin'?9:10):theme==='frost'?7:theme==='fire'?8:6,prop:motif==='bamboo'?1:ART_PROP[theme]??0};}
function cellRect(img,index){const w=img.naturalWidth/4,h=img.naturalHeight/4;return [index%4*w,Math.floor(index/4)*h,w,h];}
function materialCanvas(index){if(!ready(images.ground)||typeof document==='undefined')return null;if(patterns.has(index))return patterns.get(index);const c=document.createElement('canvas');c.width=c.height=384;const g=c.getContext('2d'),r=cellRect(images.ground,index);g.imageSmoothingEnabled=false;
 // Only surface micro-texture repeats; a mirror pair makes boundaries seamless.
 for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.save();g.translate(x*192+(x?192:0),y*192+(y?192:0));g.scale(x?-1:1,y?-1:1);g.drawImage(images.ground,...r,0,0,192,192);g.restore();}patterns.set(index,c);return c;}
export function materialPattern(g,index){request();const c=materialCanvas(index);return c&&typeof g.createPattern==='function'?g.createPattern(c,'repeat'):null;}
export function drawMaterialProp(g,spec,visual,x,y,r,variant=0){request();const img=images.prop;if(!ready(img))return false;const [theme,motif]=spec;let i=landscapeMaterialSpec(spec).prop;
 if(visual==='flower')i=2;else if(visual==='pine')i=theme==='frost'?7:0;else if(visual==='bamboo')i=1;else if(visual==='rock'||visual==='mesa'){if(!['fire','frost','sand','blood','abyss','cave','ink','star','sea'].includes(theme))i=variant>.5?10:6;}else if(visual==='pillar'){i=theme==='jade'?9:theme==='cloud'?11:theme==='star'?12:theme==='blood'||theme==='abyss'||theme==='fire'?15:10;}else if(visual==='crystal'){i=theme==='sea'?13:theme==='jade'?9:theme==='star'?12:theme==='ink'||theme==='abyss'?5:theme==='fire'?8:theme==='sand'?6:4;}
 const size=Math.max(44,Math.min(300,r*2.9)),foot=size*.92;g.save();g.imageSmoothingEnabled=false;g.drawImage(img,...cellRect(img,i),x-size/2,y-foot,size,size);g.restore();return true;
}
