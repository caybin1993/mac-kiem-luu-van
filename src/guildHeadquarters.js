// Tổng đàn chỉ được đưa vào bản đồ GameWorld trong preview Studio, không sửa danh mục 48 map.
import {newMap} from './studioWorldModel.js';
import {guildCan} from './guildStudio.js';
import {recordGuildDaily} from './guildDaily.js';
export const GUILD_HQ_ID='studio_guild_hq';
export const HQ_SIZE={w:1440,h:1680};
// Tọa độ thiết kế theo pixel 720×840; runtime nhân đôi để đồng bộ tỷ lệ nhân vật.
export const HQ_FACILITIES=Object.freeze([
 {id:'hall',name:'Đại điện',npc:'Chấp sự Đại điện',modal:'cultivation',x:360,y:232,building:{type:'palace',x:360,y:175,w:200,h:94,theme:'spirit'},desc:'Quản lý đồng môn, cống hiến và nâng Đại điện.'},
 {id:'library',name:'Tàng Kinh Các',npc:'Trưởng lão Tàng Kinh',modal:'weapons',x:160,y:447,building:{type:'tower',x:160,y:393,w:138,h:70,theme:'frontier'},desc:'Chép bí tịch mẫu bằng chiến công cá nhân.'},
 {id:'alchemy',name:'Luyện Đan Phòng',npc:'Đan sư',modal:'workshop',x:560,y:447,building:{type:'hall',x:560,y:393,w:138,h:70,theme:'demon'},desc:'Dùng linh thảo thu hoạch tại Linh Điền để luyện đan thử.'},
 {id:'garden',name:'Linh Điền',npc:'Quản sự Linh Điền',modal:'bag',x:160,y:720,desc:'Gieo trồng và thu hoạch linh thảo cho kho chung.'},
 {id:'ward',name:'Hộ Sơn Đại Trận',npc:'Hộ pháp Trấn Sơn',modal:'quests',x:360,y:602,desc:'Nâng cấp đại trận để tăng sinh lực đồng môn khi thủ lãnh địa.'},
 {id:'vault',name:'Tàng Bảo Các',npc:'Thủ kho Tông Môn',modal:'region',x:560,y:678,building:{type:'tower',x:560,y:622,w:132,h:66,theme:'spirit'},desc:'Nâng cấp kho, tăng quỹ xây dựng từ chiến thắng.'}
]);
export const HQ_PLOTS=Object.freeze([{x:108,y:580},{x:214,y:580},{x:108,y:642},{x:214,y:642}]);
export const HQ_POOLS=Object.freeze([{x:160,y:155,rx:62,ry:36},{x:560,y:155,rx:62,ry:36}]);
export const HQ_SPAWN={x:720,y:1520};
const asset=(type,name)=>'assets/props/'+type+'/'+name+'.png';
const trees=[
 [80,96,'ancient-pine',92,118],[640,100,'cherry-tree',94,110],[78,240,'cherry-tree',94,110],[642,238,'ancient-pine',92,118],
 [265,282,'bamboo-cluster',84,94],[458,274,'bamboo-cluster',84,94],[72,465,'ancient-pine',94,116],[646,470,'cherry-tree',94,110],
 [82,535,'bamboo-cluster',78,90],[642,542,'ancient-pine',94,116],[270,690,'cherry-tree',90,104],[455,700,'ancient-pine',92,112],
 [92,775,'cherry-tree',86,102],[633,767,'bamboo-cluster',76,94],[265,100,'ancient-pine',78,100],[456,100,'ancient-pine',78,100]
];
const lamps=[[306,249],[414,249],[306,333],[414,333],[245,432],[475,432],[306,477],[414,477],[304,610],[416,610],[306,729],[414,729]];
export function buildGuildHQMap(name='Tổng đàn Tông Môn'){
 const m=newMap(GUILD_HQ_ID,name,HQ_SIZE.w,HQ_SIZE.h);Object.assign(m,{chapter:'Tông Môn · Tổng đàn',ground:'#486b4c',spawn:{...HQ_SPAWN},description:'Sơn môn, đại điện, Tàng Kinh Các, Luyện Đan Phòng, Linh Điền, hộ trận và kho báu. Bản đồ an toàn cục bộ.'});
 let idx=0;const rect=(x1,y1,x2,y2,kind='building',flyPassable=false)=>m.colliders.push({editorId:'hq-c'+(++idx),shape:'rect',x1:x1*2,y1:y1*2,x2:x2*2,y2:y2*2,kind,flyPassable});
 const circle=(x,y,r,kind='tree',flyPassable=true)=>m.colliders.push({editorId:'hq-c'+(++idx),shape:'circle',x:x*2,y:y*2,r:r*2,kind,flyPassable});
 const deco=(src,x,y,w,h,layer='object')=>m.decorations.push({editorId:'hq-d'+(++idx),asset:src,x:x*2,y:y*2,width:w*2,height:h*2,anchorX:.5,anchorY:1,layer,opacity:1,rotation:0,flipX:false,tint:null});
 for(const [x,y,key,w,h] of trees){deco(asset('realm-materials',key),x,y,w,h);circle(x,y-7,12);}
 for(const [x,y] of lamps){deco(asset('realm-materials','jade-lantern'),x,y,22,37);circle(x,y-4,5,'pillar',false);}
 for(const f of HQ_FACILITIES){if(f.building){const b=f.building;rect(b.x-b.w/2-8,b.y-b.h*1.05,b.x+b.w/2+8,b.y+b.h*.34);}
  m.npcs.push({editorId:'hq-n-'+f.id,id:'guild_'+f.id,name:f.npc,x:f.x*2,y:f.y*2,modal:f.modal,title:f.name});}
 // Lối qua sơn môn mở, ranh giới tường không có cổng sang bản đồ thường.
 rect(30,38,690,48,'wall');rect(30,48,42,805,'wall');rect(678,48,690,805,'wall');rect(30,795,305,808,'wall');rect(415,795,690,808,'wall');
 for(const p of HQ_POOLS)rect(p.x-p.rx,p.y-p.ry,p.x+p.rx,p.y+p.ry,'water',true);
 for(const p of HQ_PLOTS)rect(p.x-39,p.y-19,p.x+39,p.y+19,'garden',true);
 for(const [x,y] of [[304,784],[416,784]]){deco(asset('realm-materials','ruin-column'),x,y,32,76);circle(x,y,10,'pillar',false);}
 for(const [x,y] of [[302,513],[418,513],[302,557],[418,557]]){deco(asset('realm-materials','jade-seal'),x,y,35,46);circle(x,y,7,'pillar',false);}
 return m;
}
const day=now=>new Date(now+25200000).toISOString().slice(0,10);
export const HQ_MANUALS=Object.freeze([{id:'tam',name:'Thanh Tâm Quyết',cost:15,hall:1},{id:'tran',name:'Hộ Sơn Trận Giải',cost:35,hall:2},{id:'ngu',name:'Ngũ Hành Trận Thiên',cost:60,hall:3}]);
export const HQ_RECIPES=Object.freeze([{id:'hoi',name:'Hồi Khí Đan',herbs:3,seconds:20},{id:'linh',name:'Dưỡng Linh Đan',herbs:6,seconds:35}]);
export const HQ_PLANT_COST=5,HQ_PLANT_SECONDS=30,HQ_HARVEST_YIELD=3;
export function headquartersData(g){return g?.headquarters||{version:1,plots:[null,null,null,null],herbs:0,medicine:{},manuals:{},brew:null};}
function context(s){const g=s.guildStudio?.guild,actor=g?.members.find(m=>m.id===g.actor);return g&&actor&&guildCan(s,'donate')?{g,actor,h:headquartersData(g)}:null;}
function save(c){c.g.headquarters=c.h;return true;}
export function hqPlant(s,index,now=Date.now()){const c=context(s);if(!c||!Number.isInteger(index)||index<0||index>=4||c.h.plots[index]||c.actor.wallet<HQ_PLANT_COST)return false;c.actor.wallet-=HQ_PLANT_COST;c.h.plots[index]={by:c.actor.id,ready:now+HQ_PLANT_SECONDS*1000};return save(c);}
export function hqHarvest(s,index,now=Date.now()){const c=context(s);if(!c||!Number.isInteger(index)||index<0||index>=4||!c.h.plots[index]||c.h.plots[index].ready>now)return false;c.h.plots[index]=null;c.h.herbs+=HQ_HARVEST_YIELD;recordGuildDaily(c.g,c.actor.id,'harvest',1,now);return save(c);}
export function hqBrew(s,id,now=Date.now()){const c=context(s),r=HQ_RECIPES.find(v=>v.id===id);if(!c||!r||c.h.brew||c.h.herbs<r.herbs)return false;c.h.herbs-=r.herbs;c.h.brew={id,ready:now+r.seconds*1000};return save(c);}
export function hqCollectBrew(s,now=Date.now()){const c=context(s),b=c?.h.brew;if(!b||b.ready>now||!HQ_RECIPES.some(r=>r.id===b.id))return false;c.h.medicine[b.id]=(c.h.medicine[b.id]||0)+1;c.h.brew=null;recordGuildDaily(c.g,c.actor.id,'brew',1,now);return save(c);}
export function hqManualStatus(g,actorId){const h=headquartersData(g),m=g?.members.find(m=>m.id===actorId),ledger=h.manuals[actorId]||{spent:0,learned:[]};return {available:Math.max(0,(m?.merit||0)-ledger.spent),...ledger};}
export function hqCopyManual(s,id){const c=context(s),r=HQ_MANUALS.find(m=>m.id===id);if(!c||!r||c.g.buildings.hall<r.hall)return false;const ledger=hqManualStatus(c.g,c.actor.id);if(ledger.learned.includes(id)||ledger.available<r.cost)return false;c.h.manuals[c.actor.id]={spent:ledger.spent+r.cost,learned:[...ledger.learned,id]};return save(c);}
export function hqFacilityByModal(modal){return HQ_FACILITIES.find(f=>f.modal===modal);}
export function hqNearby(world,id,radius=75){const n=world.zone?.npcs.find(x=>x.id==='guild_'+id);return !!(world.profile?._studioSandbox&&world.zone.id===GUILD_HQ_ID&&n&&Math.hypot(world.player.x-n.x,world.player.y-n.y)<=radius);}
