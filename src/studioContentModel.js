import {ZONES,REALMS,WEAPONS,GEAR_SLOTS,RARITIES,MOUNTS,WINGS,WORLD_MONSTERS} from './data.js';
import {getCombat,combatMonsterCatalog} from './studioCombatModel.js';
import {normalizeOpsEvent,eventStatus,eventRates} from './gameOps.js';
export const STOCK_ITEMS={gear:'Trang bị ngẫu nhiên',hpPot:'Hồi Xuân Đan',hpPotMid:'Trung Hoàn Đan',mpPot:'Hồi Linh Đan',cultivatePill:'Tụ Khí Đan',breakthroughPill:'Trúc Cơ Đan',herb1:'Linh thảo cấp 1',herb2:'Linh thảo cấp 2',herb3:'Linh thảo cấp 3',iron:'Huyền Thiết',sand:'Minh Văn Sa',feather:'Vũ Linh',chest:'Bảo Rương',frontierSeal:'Ngoại Vực Linh Ấn',heavenEssence:'Thiên Quang Tinh Hoa',spiritCore:'Linh Giới Hồn Hạch',ascensionShard:'Phi Thăng Thần Thạch'};
export const ITEM_TYPES={material:'Nguyên liệu',hp:'Đan hồi sinh lực',mp:'Đan hồi linh lực',xp:'Đan tu vi',equipment:'Trang bị'};
export const CONTENT_TYPES={characters:'Nhân vật',costumes:'Trang phục',items:'Vật phẩm',recipes:'Chế tạo',quests:'Nhiệm vụ',events:'Sự kiện'};
export const HATS={bamboo:'Đấu lạp',topknot:'Búi tóc',fox:'Mặt nạ hồ ly',none:'Không đội'};
export const ROBES={jade:'Thanh Ngọc',crimson:'Xích Diễm',obsidian:'Huyền Mặc'};
export const HUD_BLOCKS={
 charCard:{label:'Thẻ nhân vật (HP/MP/Tu Vi)',selector:'.hud-top-left-cluster'},
 minimap:{label:'Bản đồ nhỏ & Thời tiết',selector:'.hud-top-right'},
 questBar:{label:'Thanh nhiệm vụ',selector:'.quest-wrap'},
 topRightTools:{label:'Cụm Tự Động / Chat / Cài đặt',selector:'.hud-action-group'},
 log:{label:'Nhật ký rơi đồ / hệ thống',selector:'#loot-feed'},
 leftUtils:{label:'Tiện ích trái (Song Binh / Ngự Kiếm)',selector:'.left-thumb-utils'},
 skillBar:{label:'Cụm kỹ năng & Tấn công',selector:'.combat-cluster'},
 navDock:{label:'Thanh menu dưới',selector:'.bottom-nav-dock'}
};
export const defaultPresentation=()=>({
 minimap:true,log:true,controls:true,hudScale:100,bgm:35,sfx:65,
 charCard:true,questBar:true,topRightTools:true,skillBar:true,navDock:true,miniChat:true,
 hudOpacity:100,accentColor:'#d8be85',cameraZoom:1,layout:{},
 titleLogoAsset:'',titleBgAsset:'',
 titleText:'Mặc Kiếm Lưu Vân',
 titleSubtitle:'Nhất Mặc Định Càn Khôn · Lưu Vân Kiếm Khí Trường Tồn',
 titleTagline:'◆ THỦY MẶC GIANG HỒ · SONG BINH TU TIÊN ◆',
 titleSeal:'墨',
 titleVersion:'Mặc Kiếm Lưu Vân · 5.0 phát triển (nền 4.2.1)',
 titlePetals:true
});
export const emptyContent=()=>({version:1,characters:{},costumes:{},items:{},recipes:{},quests:{},events:{},dialogues:{},activeCharacterId:'',presentation:defaultPresentation()});
export const getContent=p=>p?.content||emptyContent();
const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
export const validContentShape=c=>c===undefined||plain(c)&&c.version===1&&Object.keys(CONTENT_TYPES).every(k=>plain(c[k])&&Object.values(c[k]).every(plain))&&(c.dialogues===undefined||plain(c.dialogues)&&Object.values(c.dialogues).every(plain))&&plain(c.presentation)&&typeof c.activeCharacterId==='string';
export const DIALOGUE_ACTIONS={'':'Chuyển lời thoại',acceptQuest:'Nhận nhiệm vụ',claimQuest:'Trả / nhận thưởng nhiệm vụ',openShop:'Mở cửa hàng'};
export const makeDialogue=(id,npcName='NPC mới')=>({id,name:npcName,npcName,startNodeId:'start',nodes:{start:{id:'start',text:'Đạo hữu tìm lão phu có việc gì?',choices:[{label:'Chào hỏi rồi rời đi',next:'',questId:'',action:''}]}}});
export function buildQuestGraph(content){
 const qs=content?.quests||{},dlgs=content?.dialogues||{};
 const questList=Object.values(qs),edges=[],dlgLinks=[],issues=[],depth=new Map();
 const computeDepth=(id,seen=new Set())=>{
  if(depth.has(id))return depth.get(id);
  if(seen.has(id)){issues.push('Chu trình nhiệm vụ tại '+id);return 0;}
  const q=qs[id];if(!q)return 0;
  if(!q.prerequisite){depth.set(id,0);return 0;}
  if(!qs[q.prerequisite]){issues.push(q.name+': thiếu nhiệm vụ tiền đề '+q.prerequisite);depth.set(id,0);return 0;}
  seen.add(id);
  const d=computeDepth(q.prerequisite,seen)+1;
  depth.set(id,d);
  return d;
 };
 for(const q of questList){
  computeDepth(q.id);
  if(q.prerequisite&&qs[q.prerequisite])edges.push({from:q.prerequisite,to:q.id});
 }
 for(const d of Object.values(dlgs)){
  for(const n of Object.values(d.nodes||{})){
   for(const ch of n.choices||[]){
    if(ch.questId&&qs[ch.questId])dlgLinks.push({dialogueId:d.id,dialogueName:d.name,nodeId:n.id,questId:ch.questId,action:ch.action||''});
   }
  }
 }
 return {nodes:questList.map(q=>({id:q.id,name:q.name,objective:q.objective,goal:q.goal,mapId:q.mapId,realm:q.realm,depth:depth.get(q.id)||0,prerequisite:q.prerequisite||'',dialogues:dlgLinks.filter(l=>l.questId===q.id)})),edges,dlgLinks,issues};
}
export const lootItems=p=>({...STOCK_ITEMS,...Object.fromEntries(Object.values(getContent(p).items||{}).map(i=>[i.id,i.name]))});
export const itemExists=(p,id)=>Object.hasOwn(STOCK_ITEMS,id)||Object.hasOwn(getContent(p).items||{},id);
export const makeContent=(type,id)=>({characters:{id,name:'Đạo hữu mới',gender:'female',hat:'bamboo',robe:'jade',weapon:'sword',realm:0,costumeId:''},costumes:{id,name:'Đạo bào mới',hat:'none',robe:'jade',wingId:'',animationFront:'',animationSide:'',size:64},items:{id,name:'Linh vật mới',description:'',type:'material',rarity:1,asset:'',value:35,slot:'body',weapon:'sword',level:1,hp:100,mp:0,atk:10,def:5},recipes:{id,name:'Công thức mới',ingredients:[{itemId:'herb1',amount:2}],outputId:'hpPot',outputAmount:1,cost:2,success:100,realm:0},quests:{id,name:'Nhiệm vụ mới',description:'',objective:'kill',mapId:'pine',targetId:'legacy:pine:wolf:0',goal:3,prerequisite:'',realm:0,rewardXp:200,rewardGold:20,rewards:[]},events:{id,name:'Sự kiện mới',description:'',type:'xp',start:Date.now(),end:Date.now()+86400000,multiplier:150,enabled:true}}[type]);
const number=(v,a,b,integer=false)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b&&(!integer||Number.isInteger(v));
const name=v=>typeof v==='string'&&v.trim().length>0&&v.length<=100;
const itemStack=(p,id)=>itemExists(p,id)&&id!=='gear'&&getContent(p).items[id]?.type!=='equipment';
const validItemList=(p,list,max=10)=>Array.isArray(list)&&list.length<=max&&new Set(list.map(i=>i?.itemId)).size===list.length&&list.every(i=>plain(i)&&itemExists(p,i.itemId)&&i.itemId!=='gear'&&number(i.amount,1,99,true)&& (getContent(p).items[i.itemId]?.type!=='equipment'||i.amount===1));
export function validateContent(p,assetIds=null){
 const errors=[],warnings=[],c=p.content;if(c===undefined)return {errors,warnings};if(!validContentShape(c))return {errors:['Cấu trúc nội dung Studio không hợp lệ.'],warnings};
 const err=(id,m)=>errors.push(id+': '+m),existsMap=id=>Object.hasOwn(ZONES,id)||Object.hasOwn(p.maps||{},id),anim=getCombat(p).animations,monster=combatMonsterCatalog(p);
 for(const k of Object.keys(CONTENT_TYPES)){const rows=Object.entries(c[k]);if(rows.length>250)err(k,'Tối đa 250 mẫu.');for(const [id,a] of rows)if(a.id!==id||!/^studio_[a-z0-9_]{2,64}$/.test(id)||!name(a.name))err(id,'Tên hoặc ID không hợp lệ.');}
 if(c.activeCharacterId&&!Object.hasOwn(c.characters,c.activeCharacterId))err('Nhân vật','Mẫu thử không tồn tại.');
 for(const [id,a] of Object.entries(c.characters))if(!['male','female'].includes(a.gender)||!Object.hasOwn(HATS,a.hat)||!Object.hasOwn(ROBES,a.robe)||!Object.hasOwn(WEAPONS,a.weapon)||!number(a.realm,0,REALMS.length-1,true)||a.costumeId!==''&&!Object.hasOwn(c.costumes,a.costumeId))err(id,'Giới tính, ngoại hình, binh khí, cảnh giới hoặc trang phục sai.');
 for(const [id,a] of Object.entries(c.costumes))if(!Object.hasOwn(HATS,a.hat)||!Object.hasOwn(ROBES,a.robe)||a.wingId!==''&&!WINGS.some(w=>w.id===a.wingId)||[a.animationFront,a.animationSide].some(v=>v!==''&&!Object.hasOwn(anim,v))||!number(a.size,24,180))err(id,'Trang phục hoặc hoạt ảnh không hợp lệ.');
 for(const [id,a] of Object.entries(c.items)){if(!Object.hasOwn(ITEM_TYPES,a.type)||typeof a.description!=='string'||a.description.length>500||!number(a.rarity,0,RARITIES.length-1,true)||a.asset!==''&&(typeof a.asset!=='string'||!/^assets\/[A-Za-z0-9_./-]+\.(png|webp|jpe?g)$/i.test(a.asset)||a.asset.includes('..')||a.asset.includes('//')||assetIds&&!assetIds.has(a.asset)))err(id,'Loại, phẩm chất, mô tả hoặc ảnh sai.');if(!number(a.value,1,a.type==='xp'?1e8:100)||!GEAR_SLOTS.some(s=>s.id===a.slot)||!Object.hasOwn(WEAPONS,a.weapon)||!number(a.level,1,999,true)||['hp','mp','atk','def'].some(k=>!number(a[k],0,1e8,true)))err(id,'Chỉ số vật phẩm ngoài giới hạn.');}
 for(const [id,a] of Object.entries(c.recipes)){if(!validItemList(p,a.ingredients)||!a.ingredients.length||a.ingredients.some(i=>!itemStack(p,i.itemId))||!itemExists(p,a.outputId)||a.outputId==='gear'||!number(a.outputAmount,1,99,true)||c.items[a.outputId]?.type==='equipment'&&a.outputAmount!==1||!number(a.cost,0,1e8,true)||!number(a.success,0,100)||!number(a.realm,0,REALMS.length-1,true))err(id,'Công thức, nguyên liệu, đầu ra hoặc tỷ lệ không hợp lệ.');if(Array.isArray(a.ingredients)&&a.ingredients.some(i=>i?.itemId===a.outputId))err(id,'Không dùng chính đầu ra làm nguyên liệu.');}
 for(const [id,a] of Object.entries(c.quests)){if(!['kill','collect','visit'].includes(a.objective)||!existsMap(a.mapId)||!number(a.goal,1,10000,true)||a.objective==='visit'&&a.goal!==1||a.objective==='kill'&&!monster.has(a.targetId)||a.objective==='collect'&&!itemStack(p,a.targetId)||a.prerequisite!==''&&!Object.hasOwn(c.quests,a.prerequisite)||!number(a.realm,0,REALMS.length-1,true)||!number(a.rewardXp,0,1e9,true)||!number(a.rewardGold,0,1e8,true)||!validItemList(p,a.rewards)||typeof a.description!=='string'||a.description.length>500)err(id,'Mục tiêu, điều kiện hoặc phần thưởng không hợp lệ.');
  if(a.objective==='kill'&&existsMap(a.mapId)){const sp=p.maps[a.mapId]?.spawnRules||ZONES[a.mapId]?.spawns||[];if(!sp.some(s=>(s.monsterId||s.catalogId)===a.targetId))err(id,'Quái mục tiêu không xuất hiện tại bản đồ đã chọn.');}
  let next=a.prerequisite,seen=new Set([id]);while(next&&c.quests[next]){if(seen.has(next)){err(id,'Vòng lặp nhiệm vụ tiền đề.');break;}seen.add(next);next=c.quests[next].prerequisite;}
 }
 for(const [id,a] of Object.entries(c.events)){if(!normalizeOpsEvent({...a,title:a.name,type:a.type==='loot'?'announcement':a.type})||!['announcement','xp','jade','loot'].includes(a.type)||!number(a.multiplier,100,300)||typeof a.enabled!=='boolean'||typeof a.description!=='string'||a.description.length>250)err(id,'Lịch hoặc tỷ lệ sự kiện không hợp lệ (tối đa 30 ngày).');}
 if(c.dialogues!==undefined){
  const dlgs=Object.entries(c.dialogues);if(dlgs.length>250)err('dialogues','Tối đa 250 cây hội thoại.');
  for(const [id,d] of dlgs){
   if(!plain(d)||d.id!==id||!/^studio_[a-z0-9_]{2,64}$/.test(id)||!name(d.name)||!name(d.npcName)||!plain(d.nodes)){err(id,'Cây hội thoại không hợp lệ.');continue;}
   const nodeEntries=Object.entries(d.nodes);
   if(!nodeEntries.length||nodeEntries.length>30){err(id,'Mỗi cây hội thoại cần 1–30 node.');continue;}
   if(!Object.hasOwn(d.nodes,d.startNodeId))err(id,'Node mở đầu không tồn tại: '+d.startNodeId);
   for(const [nid,n] of nodeEntries){
    if(!plain(n)||n.id!==nid||!/^[a-zA-Z0-9_]{1,40}$/.test(nid)||typeof n.text!=='string'||n.text.length>600||!Array.isArray(n.choices)||n.choices.length>6){err(id,'Node hội thoại '+nid+' không hợp lệ.');continue;}
    for(const ch of n.choices){
     if(!plain(ch)||!name(ch.label)||typeof ch.next!=='string'||(ch.next!==''&&!Object.hasOwn(d.nodes,ch.next))||!Object.hasOwn(DIALOGUE_ACTIONS,ch.action??'')||(ch.questId??'')!==''&&!Object.hasOwn(c.quests,ch.questId)){err(id,'Lựa chọn trong node '+nid+' không hợp lệ.');}
    }
   }
  }
 }
 const h=c.presentation;if(['minimap','log','controls'].some(k=>typeof h[k]!=='boolean')||!number(h.hudScale,80,130)||!number(h.bgm,0,100)||!number(h.sfx,0,100))err('HUD','Cấu hình hiển thị hoặc âm lượng không hợp lệ.');
 for(const bk of ['charCard','questBar','topRightTools','skillBar','navDock','miniChat','titlePetals'])if(h[bk]!==undefined&&typeof h[bk]!=='boolean')err('HUD','Tùy chọn bật/tắt '+bk+' không hợp lệ.');
 if(h.hudOpacity!==undefined&&!number(h.hudOpacity,40,100))err('HUD','Độ mờ HUD phải từ 40% đến 100%.');
 if(h.cameraZoom!==undefined&&!number(h.cameraZoom,.7,1.6))err('HUD','Zoom camera phải từ 0.7 đến 1.6.');
 if(h.accentColor!==undefined&&(typeof h.accentColor!=='string'||!/^#[0-9a-f]{6}$/i.test(h.accentColor)))err('HUD','Màu chủ đạo HUD phải là mã #RRGGBB.');
 for(const ak of ['titleLogoAsset','titleBgAsset'])if(h[ak]!==undefined&&h[ak]!==''&&(typeof h[ak]!=='string'||!/^assets\/[A-Za-z0-9_./-]+\.(png|webp|jpe?g)$/i.test(h[ak])||h[ak].includes('..')||h[ak].includes('//')||assetIds&&!assetIds.has(h[ak])))err('HUD','Ảnh màn hình đăng nhập ('+ak+') không hợp lệ hoặc không tồn tại.');
 for(const [tk,max] of [['titleText',60],['titleSubtitle',120],['titleTagline',100],['titleSeal',6],['titleVersion',80]])if(h[tk]!==undefined&&(typeof h[tk]!=='string'||h[tk].length>max))err('HUD','Chữ màn hình đăng nhập ('+tk+') vượt quá '+max+' ký tự.');
 if(h.layout!==undefined){
  if(!plain(h.layout))err('HUD','Dữ liệu bố cục kéo thả không hợp lệ.');
  else for(const [id,pos] of Object.entries(h.layout)){
   if(!Object.hasOwn(HUD_BLOCKS,id)||!plain(pos)||!number(pos.x,-300,300)||!number(pos.y,-500,500))err('HUD','Vị trí khung '+id+' không hợp lệ.');
  }
 }
 return {errors,warnings};
}
export function contentRates(c,now=Date.now()){const events=Object.values(c?.events||{}).map(e=>({...e,title:e.name})),active=events.filter(e=>eventStatus(e,now)==='active');return {...eventRates({events},now),loot:Math.max(100,...active.filter(e=>e.type==='loot').map(e=>e.multiplier))/100,active};}
export function simulateLoot(table,runs=10000,rng=Math.random){return table.map(r=>{let hits=0,sum=0;for(let n=0;n<runs;n++)if(rng()*100<r.chance){hits++;sum+=r.min+Math.floor(rng()*(r.max-r.min+1));}return {itemId:r.itemId,chance:r.chance,observed:hits/runs*100,mean:sum/runs,expected:r.chance/100*(r.min+r.max)/2};});}


