import {newMap} from './studioWorldModel.js';
import {SANCTUM_ID} from './guildCelestial.js';
export function buildGuildSanctum(){
 const m=newMap(SANCTUM_ID,'Thánh Địa Tứ Linh',960,680);Object.assign(m,{chapter:'Tông Môn · Thánh địa',ground:'#294741',spawn:{x:480,y:538},description:'Tam đài dẫn linh, tập trung đả tọa trên từng linh đài.'});
 const props=[['ancient-pine',100,145,144,160],['cherry-tree',860,145,144,160],['star-obelisk',480,94,70,100],['amethyst-geode',470,376,70,80],['jade-lantern',175,475,40,60],['jade-lantern',785,475,40,60],['ruin-column',100,550,56,90],['ruin-column',860,550,56,90],['ice-crystals',95,300,70,75],['ice-crystals',865,300,70,75],['jade-seal',480,580,65,65]];
 for(const [i,[name,x,y,width,height]] of props.entries()){
 m.decorations.push({editorId:'sanctum-d'+i,asset:'assets/props/realm-materials/'+name+'.png',x,y,width,height,anchorX:.5,anchorY:1,layer:'object',opacity:1,rotation:0,flipX:false,tint:null});
 if(name!=='jade-seal')m.colliders.push({editorId:'sanctum-c'+i,shape:'circle',x,y:y-8,r:Math.max(10,width*.18),kind:'pillar',flyPassable:false});
 }
 return m;
}
