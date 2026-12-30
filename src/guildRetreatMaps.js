import {newMap} from './studioWorldModel.js';
import {HOUSE_ID,HOUSE_LEVELS,MYSTIC_FLOORS,mysticId} from './guildRetreat.js';
export const HOUSE_STATIONS=[{id:'meditate',name:'Tĩnh thất',x:480,y:220},{id:'garden',name:'Linh điền',x:260,y:450},{id:'brew',name:'Đan phòng',x:700,y:450}];
function prop(m,name,x,y,width,height,solid=true){
 const i=m.decorations.length;m.decorations.push({editorId:'retreat-d'+i,asset:'assets/props/realm-materials/'+name+'.png',x,y,width,height,anchorX:.5,anchorY:1,layer:'object',opacity:1,rotation:0,flipX:false,tint:null});
 if(solid)m.colliders.push({editorId:'retreat-c'+i,shape:'circle',x,y:y-8,r:Math.max(10,width*.18),kind:'pillar',flyPassable:false});
}
export function buildPersonalHouse(level){
 const m=newMap(HOUSE_ID,HOUSE_LEVELS[level-1].name,960,680);Object.assign(m,{ground:'#355447',isSafeZone:true,chapter:'Động phủ',spawn:{x:480,y:550}});
 for(const x of [100,860])for(const y of [145,360,590])prop(m,'bamboo-cluster',x,y,105,130);
 prop(m,'jade-seal',480,220,100,100,false);prop(m,'cherry-tree',260,390,125,140);prop(m,'jade-lantern',700,400,55,80);prop(m,'ancient-pine',480,115,150,170);
 if(level>=2){prop(m,'amethyst-geode',340,165,65,70);prop(m,'amethyst-geode',620,165,65,70);}
 if(level>=3){prop(m,'star-obelisk',380,510,65,86);prop(m,'star-obelisk',580,510,65,86);}
 return m;
}
export function buildMysticMap(f){
 const d=MYSTIC_FLOORS[f-1],m=newMap(mysticId(f),d.name,960,680);Object.assign(m,{chapter:'Bí cảnh Tông Môn',ground:d.ground,isSafeZone:false,spawn:{x:480,y:520}});
 for(const x of [100,860])for(const y of [130,330,580])prop(m,d.prop,x,y,105,130);
 prop(m,'ruin-column',310,110,65,100);prop(m,'ruin-column',650,110,65,100);prop(m,'jade-seal',480,210,100,100,false);
 return m;
}
