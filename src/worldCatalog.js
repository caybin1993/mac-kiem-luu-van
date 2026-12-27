// Canonical, original post-ascension content. All hp/atk/CP values here are BASE
// values (STAT_SCALE=1); data.js expands/difficulty-scales runtime spawns once.
// Save files persist only existing map IDs, item counts, and beastKills keys.
import {STAT_SCALE} from './gearStats.js';

export const CATALOG_ROLES=['normal','ranged','agile','elite','boss'];
const ENGINE_ROLE={normal:'normal',ranged:'ranged',agile:'swift',elite:'heavy',boss:'boss'};
const W=2100,H=2400;
const chapters=[
 {id:'dawnSealTerrace',name:'Đài Ấn Tịch Dương',chapter:'Tiên Lộ · Ấn Nhật',realmTier:14,recommendedCp:1250000,lv:65,hp:63000,atk:1400,xp:15800,jade:190,biome:'heaven',weather:'Ánh nhật hồng',ground:'#717c56',path:'#d3c18b',accent:'#ffcf78',motif:'cloud',desc:'Đài đá vàng khắc phù ấn nhật luân, mây sắc hổ phách ôm chân núi.',palette:{void:'#665143',base:'#9d9060',shade:'#594c3d',path:'#d5bf88',rock:'#88794a',gold:'#f0bd5c',hi:'#f9e5bc',accent:'#ffcf78'},cast:{name:'Nhật Ấn Liên Hoàn',color:'#ffd28a',radius:62,pattern:'petals'},beasts:[
  ['sunScriptDeer','Nhật Văn Linh Lộc','normal','deer','#bb984e','#ffe5a1','deer with bronze calligraphy plates on antlers and a chest sun seal'],
  ['sealBladeSprite','Xích Ấn Kiếm Linh','ranged','swordSpirit','#ba6946','#ffc685','floating rectangular bronze seal with a single long blade and red paper tassels'],
  ['amberMistFox','Hổ Phách Vân Hồ','agile','fox','#c69153','#f5e3b7','lean amber fox with three cloud-shaped tails and dark jade paws'],
  ['sunGateWarden','Nhật Môn Thạch Vệ','elite','guardian','#96875f','#ffe088','square stone sentinel with sun-disc shoulder shield and segmented gauntlets'],
  ['settingSunQilin','Tịch Nhật Ấn Lân','boss','qilin','#c89447','#fff2a3','massive armored qilin with forked golden horns, bronze sun crest, jade hooves and trailing silk flames'] ]},
 {id:'glassTideBasin',name:'Hải Kính Lưu Ly',chapter:'Tiên Lộ · Hải Kính',realmTier:14,recommendedCp:1500000,lv:70,hp:78000,atk:1700,xp:19500,jade:235,biome:'sea',weather:'Lưu ly triều',ground:'#2e756d',path:'#9dd6bf',accent:'#84ffeb',motif:'ripple',desc:'Hồ gương thủy tinh giữa rạn san hô ngọc, cầu đá trong suốt dẫn về vực sâu.',palette:{void:'#16485c',base:'#548e8a',shade:'#1b5b65',path:'#a2d9be',rock:'#438c87',gold:'#b0f4d8',hi:'#e1fff4',accent:'#88ffee'},cast:{name:'Kính Hải Phân Triều',color:'#76f7ed',radius:64,pattern:'wave'},beasts:[
  ['glassShellCrab','Kính Xác Linh Giải','normal','crab','#599eab','#cffff2','crab with translucent hexagonal shell, asymmetrical crystal pincers and tiny coral feet'],
  ['mirrorFinRay','Ngân Kính Linh Diêu','ranged','ray','#71babb','#c9fff5','broad diamond-shaped manta ray with mirror scale plates and ribbon tail'],
  ['tideRibbonSnake','Triều Văn Ngọc Xà','agile','serpent','#3b9a89','#baffda','long jade sea snake with silver dorsal frill, spiral tail and pearl eye'],
  ['pearlBellJelly','Châu Linh Thủy Chung','elite','jelly','#9b86c5','#d6f9ff','large bell-shaped jellyfish with a pearl crown, thick armored tentacles and turquoise runes'],
  ['mirrorSeaLeviathan','Kính Uyên Huyền Giao','boss','leviathan','#438da5','#dfffff','coiled deep-ocean dragon with glass fins, pearl antlers, serrated mirror scales and coral crown'] ]},
 {id:'emberBellMonastery',name:'Tịch Chung Hỏa Lư',chapter:'Tiên Lộ · Hỏa Chung',realmTier:14,recommendedCp:1800000,lv:75,hp:95000,atk:2050,xp:24100,jade:285,biome:'thunder',weather:'Tro đỏ',ground:'#6a4b4d',path:'#b78c6e',accent:'#ffc27d',motif:'ember',desc:'Lò cổ dưới chùa đồng, bụi tro lơ lửng, pháp chung khổng lồ và dung nham ngoại vi.',palette:{void:'#39263e',base:'#765555',shade:'#442f39',path:'#b68b73',rock:'#975e50',gold:'#e69c5d',hi:'#ffe1ad',accent:'#ffc27d'},cast:{name:'Hỏa Chung Chấn Địa',color:'#ff9b6c',radius:64,pattern:'thunder'},beasts:[
  ['cinderBellWolf','Tro Chung Hỏa Lang','normal','wolf','#8b534a','#ffb86d','charcoal wolf with a small copper bell collar, ember stripe and cracked lava claws'],
  ['incenseWingMoth','Hương Hỏa Linh Nga','ranged','moth','#b47763','#ffe3ac','moth with incense burner abdomen and cloud-shaped copper wings with eye spots'],
  ['furnaceSparrowhawk','Hỏa Lư Thiết Ưng','agile','hawk','#a85945','#ffd27b','compact iron hawk with furnace breastplate and swept fire feather wings'],
  ['bellForgeTitan','Chung Lôi Thiết Tượng','elite','thunderGuard','#937064','#ffd29d','stocky forging automaton made of bronze bell segments with hammer-like arms'],
  ['redBellPhoenix','Tịch Chung Xích Hoàng','boss','phoenix','#c65348','#ffe190','large copper-red phoenix with a bell-shaped crest, long layered blade feathers and ash plume'] ]},
 {id:'voidInkArchive',name:'Mặc Không Tàn Các',chapter:'Hỗn Nguyên · Mặc Khư',realmTier:14,recommendedCp:2180000,lv:80,hp:115000,atk:2460,xp:29600,jade:345,biome:'swords',weather:'Mặc vũ',ground:'#434355',path:'#817a92',accent:'#d9c5ff',motif:'crystal',desc:'Thư các đổ nát, mực tinh không nổi như tinh thạch, kiếm bia nghiêng quanh pháp đàn.',palette:{void:'#19192e',base:'#4d495f',shade:'#2b2943',path:'#898399',rock:'#655a7d',gold:'#bca9d8',hi:'#d9d6ee',accent:'#d9c5ff'},cast:{name:'Mặc Kiếm Tứ Trấn',color:'#cbb0fa',radius:61,pattern:'cross'},beasts:[
  ['inkLotusSpirit','Mặc Liên Thư Linh','normal','lotus','#7e6d9d','#e7d6ff','ink lotus with torn scroll petals, one jade mask and calligraphy brush stem'],
  ['folioOrbitCore','Cổ Quyển Hồn Hạch','ranged','orbit','#696ba5','#d9e0ff','floating book core with orbiting paper pages, black ink pearl and small brass rings'],
  ['inkShardSwarm','Mặc Phiến Kiếm Điệp','agile','bladeSwarm','#71658f','#f1d3ff','swarm resembling a butterfly of five broken black ink blades and scroll fragments'],
  ['archiveSilentKnight','Tàn Các Vô Ngôn Vệ','elite','knight','#8c7ca0','#e8d8ff','faceless archivist knight with folded-page armor, hooked ink blade and ragged sash'],
  ['inkVoidRegent','Vô Mặc Cổ Các Chủ','boss','swordLord','#6d6086','#f3d9ff','towering ink-robed sword regent, segmented paper mantle, blade crown and brush-shaped greatsword'] ]},
 {id:'originPrismCourt',name:'Lưỡng Nghi Hỗn Khư',chapter:'Hỗn Nguyên · Quy Tịch',realmTier:14,recommendedCp:2600000,lv:85,hp:140000,atk:2950,xp:36200,jade:420,biome:'astral',weather:'Hỗn quang',ground:'#364b66',path:'#778fb0',accent:'#f8dfa0',motif:'spark',desc:'Tàn điện lơ lửng giữa hai dòng âm dương, phù trận lưỡng nghi và cột tinh thạch đa sắc.',palette:{void:'#161f36',base:'#3d506c',shade:'#23324e',path:'#7a8cab',rock:'#62748f',gold:'#eccd99',hi:'#ebf5f3',accent:'#e4d7ff'},cast:{name:'Lưỡng Nghi Tinh Toàn',color:'#f4dfa8',radius:60,pattern:'orbit'},beasts:[
  ['prismTailFox','Lưỡng Sắc Huyền Hồ','normal','thunderFox','#707ba4','#d7f9e8','fox with alternating dark jade and silver prism tails, divided yin-yang forehead marking'],
  ['originWhiteCrane','Nguyên Quang Ngân Hạc','ranged','crane','#bcc5d8','#f8dfaa','silver crane with angular layered wings, jade celestial anklets and glowing paper charm'],
  ['splitSkyWyrm','Lưỡng Khí Vân Long','agile','skyDragon','#657ea8','#e5baff','sleek flying dragon with two-tone split scales, ribbon cloud fins and twin curled horns'],
  ['prismRuneObelisk','Hỗn Phù Tinh Trụ','elite','obelisk','#6f819e','#ffd59c','floating obelisk made of four angular prism blocks and a gold circular rune core'],
  ['originDualMonarch','Lưỡng Nghi Quy Tịch Quân','boss','astralLord','#7782ad','#fff1bb','celestial sovereign in asymmetrical pearl and dark bronze armor, yin-yang halo and four orbiting prism talismans'] ]}
];

const gate=(x,y,target,label,tx,ty)=>({x,y,target,label,tx,ty});
const item=(itemId,chance,min,max=min,firstKill=false)=>({kind:'item',itemId,chance,min,max,firstKill});
const gear=(chance,rarityMin=null,rarityMax=null)=>({kind:'gear',chance,rarityMin,rarityMax});
export const NEXT_LOOT_TABLES=Object.fromEntries(chapters.flatMap((z,i)=>[
 [`${z.id}:normal`,{id:`${z.id}:normal`,entries:[gear(.43+i*.025),item('hpPot',.21,1),item('mpPot',.14,1),item(i%2?'sand':'iron',.17+i*.015,1),item('feather',.16,1)]}],
 [`${z.id}:boss`,{id:`${z.id}:boss`,entries:[gear(1,3,4),item('spiritCore',1,2,3),item('heavenEssence',1,1,2),item('ascensionShard',.25+i*.1,1),item('chest',1,1,1,true),item('iron',1,3),item('sand',1,2)]}]
]));

export const NEXT_MONSTERS=chapters.flatMap((z,i)=>z.beasts.map(([id,name,role,shape,main,light,design],j)=>({
 id,name,role,level:z.lv+j,hp:Math.round(z.hp*[.72,.93,1.03,1.28,4.2][j]),atk:Math.round(z.atk*[.78,.96,1.06,1.25,1.65][j]),scaleWithStatScale:true,
 spriteKey:id,lootTableId:`${z.id}:${role==='boss'?'boss':'normal'}`,xp:Math.round(z.xp*[.8,1,1.12,1.38,5.15][j]),jade:Math.round(z.jade*[.85,1,1.1,1.3,5][j]),mapId:z.id,statBasis:'base',art:{shape,main,light,design,role:ENGINE_ROLE[role],biome:z.biome,accent:z.accent}
})));
export const NEXT_MONSTER_BY_ID=Object.fromEntries(NEXT_MONSTERS.map(m=>[m.id,m]));
export const EXPANSION_ART=Object.fromEntries(NEXT_MONSTERS.map(m=>[m.spriteKey,m.art]));

// Canonical atlas map schema. Portal/arrival coordinates use the same pre-expand
// art grid as the existing Linh Giới installer. Reciprocal connections are explicit.
export const NEXT_REALM_MAPS=chapters.map((s,i)=>{
 const prev=chapters[i-1],next=chapters[i+1],portals=[gate(96,H/2,prev?.id||'nineHeavens',`← ${prev?.name||'Cửu Tiêu Lăng Vân Đài'}`,W-225,H/2)];
 if(next)portals.push(gate(W-96,H/2,next.id,`${next.name} →`,225,H/2));
 return {id:s.id,name:s.name,chapter:s.chapter,realmTier:s.realmTier,recommendedCp:s.recommendedCp,isSafeZone:false,w:W,h:H,spawn:{x:225,y:H/2},portals,
  ambience:{biome:s.biome,weather:s.weather,motif:s.motif,ground:s.ground,path:s.path,accent:s.accent,palette:s.palette,description:s.desc},
  bossCast:s.cast,spawnRules:s.beasts.map((b,j)=>({monsterId:b[0],count:[22,16,18,12,1][j]})),drops:[`${s.id}:normal`,`${s.id}:boss`],levelRange:[s.lv,s.lv+4]};
});

export const EXPANSION_BLOCKS=Object.fromEntries(chapters.map((s,i)=>[s.id,[[0,0,90,350],[0,450,90,800],[610,0,700,350],[610,450,700,800],[90,0,265,72],[435,0,610,72],[90,728,265,800],[435,728,610,800]]]));

export function installNextRealms(zones){
 const anchor=zones.nineHeavens;if(!anchor)throw Error('Missing nineHeavens expansion anchor');
 for(const [i,s] of NEXT_REALM_MAPS.entries()){
  if(zones[s.id])throw Error(`Duplicate zone ${s.id}`);
  const a=s.ambience;
  zones[s.id]={...s,realm:s.realmTier,tier:'Phi Thăng · Chân Tiên',recommendedCp:Math.round(s.recommendedCp*STAT_SCALE),expansion:true,spirit:true,frontier:true,safe:false,
   baseMap:a.biome,biome:a.biome,weather:a.weather,motif:a.motif,ground:a.ground,pathColor:a.path,accent:a.accent,desc:a.description,artPalette:a.palette,lv:s.levelRange[0],
   mapPos:{x:50,y:12+i*18},links:s.portals.map(p=>p.target),anchor:s.portals[0].target,portals:s.portals.map(p=>({...p})),spawn:{...s.spawn},npcs:[],
   props:[{kind:'herb',x:510,y:850,herbId:'herb3'},{kind:'herb',x:1590,y:1700,herbId:'herb3'}],
   spawns:s.spawnRules.map(r=>{const m=NEXT_MONSTER_BY_ID[r.monsterId];return {kind:m.id,catalogId:m.id,catalogRole:m.role,role:ENGINE_ROLE[m.role],name:m.name,lv:m.level,hp:m.hp,atk:m.atk,scaleWithStatScale:m.scaleWithStatScale,spriteKey:m.spriteKey,lootTableId:m.lootTableId,boss:m.role==='boss',xp:m.xp,jade:m.jade,count:r.count};})};
 }
 // Preserve the previous shortcut from nineHeavens back to heavenIsle. The
 // new northern gate is separate from the old western/eastern gates.
 anchor.links.push(NEXT_REALM_MAPS[0].id);
 anchor.portals.push(gate(anchor.w/2,270,NEXT_REALM_MAPS[0].id,'Tiên Lộ → '+NEXT_REALM_MAPS[0].name,225,H/2));
 // Return position below the northern gate; not on the trigger or boss pad.
 zones[NEXT_REALM_MAPS[0].id].portals[0].tx=anchor.w/2;zones[NEXT_REALM_MAPS[0].id].portals[0].ty=430;
}

// Attach canonical metadata to existing maps without changing their IDs, spawn
// stats, portal records, or save representation. Old kinds may repeat across
// maps, so only the new catalogue ID is namespaced by map and group index.
const realmFor=z=>Number.isInteger(z.realm)?z.realm:z.safe?0:({'pine':0,'tea':1,'marsh':2,'sakura':3,'frost':3,'echo':4,'town':5,'valley':5,'ink':7,'ember':7,'mine':8,'gorge':8,'heart':8,'lotus':8,'dragon':10,'swordTomb':5}[z.id]??0);
const cpCurve=[1200,2200,3800,6500,11000,19000,28000,44000,70000,105000,170000,270000,420000,650000,950000];
const standardRole=s=>s.boss?'boss':s.role==='swift'?'agile':s.role==='heavy'?'elite':s.role==='ranged'?'ranged':'normal';
export function attachLegacyCatalog(zones){
 const monsters=[...NEXT_MONSTERS];
 for(const z of Object.values(zones)){
  if(z.expansion){
   for(const s of z.spawns||[]){
    if(!s.extraVariety||!s.catalogId||monsters.some(m=>m.id===s.catalogId))continue;
    const role=standardRole(s);
    monsters.push({id:s.catalogId,name:s.name,role,level:s.lv,hp:s.hp,atk:s.atk,scaleWithStatScale:true,spriteKey:s.kind,lootTableId:s.lootTableId||`${z.id}:normal`,mapId:z.id,statBasis:'base'});
    if(Array.isArray(z.spawnRules)&&!z.spawnRules.some(r=>r.monsterId===s.catalogId))z.spawnRules.push({monsterId:s.catalogId,count:s.count});
   }
   continue;
  }
  z.realmTier=realmFor(z);z.recommendedCp=z.safe?0:Math.round(cpCurve[z.realmTier]*STAT_SCALE);z.isSafeZone=!!z.safe;
  z.chapter=z.garden?'Nhân Giới · Trang Viên':z.spirit?'Linh Giới · Ngũ Cảnh':z.frontier?'Ngoại Vực · Bát Cảnh':'Nhân Giới';
  z.ambience={weather:z.weather||'Thanh Minh',biome:z.biome||z.baseMap,ground:z.ground,accent:z.accent||z.pathColor,motif:z.motif||'ambient'};
  z.spawnRules=z.spawns.map((s,i)=>{
   const id=`legacy:${z.id}:${s.kind}:${i}`;const role=standardRole(s);const lootTableId=`legacy:${z.spirit?'spirit':z.frontier?'frontier':'mortal'}:${s.boss?'boss':'normal'}`;
   s.catalogId=id;s.catalogRole=role;s.scaleWithStatScale=true;s.spriteKey=s.kind;
   monsters.push({id,name:s.name,role,level:s.lv,hp:s.hp,atk:s.atk,scaleWithStatScale:true,spriteKey:s.kind,lootTableId,mapId:z.id,statBasis:'base'});
   return {monsterId:id,count:s.count};
  });
  z.drops=[...new Set(z.spawns.map(s=>`legacy:${z.spirit?'spirit':z.frontier?'frontier':'mortal'}:${s.boss?'boss':'normal'}`))];
 }
 return monsters;
}

// One data-boundary multiplication, never in save/load or on respawn.
export function scaledSpawnStats(sp,balance,regionSlope,scale=STAT_SCALE){
 const f=sp.scaleWithStatScale===false?1:scale,elite=!!sp.boss;
 return {hp:Math.round(sp.hp*(elite?balance.BOSS_HP_MULT:balance.MONSTER_HP_MULT)*regionSlope*f),atk:Math.round(sp.atk*(elite?balance.BOSS_ATK_MULT:balance.MONSTER_ATK_MULT)*(1+(regionSlope-1)*.5)*f),def:Math.round((sp.lv||1)*4*balance.MONSTER_DEF_MULT*regionSlope*(elite?1.8:1)*f)};
}

// Legacy loot remains handled by GameWorld's existing logic; expose its schema
// identifiers without routing old monsters through the new loot implementation.
export const LEGACY_LOOT_TABLES=Object.fromEntries(['mortal','frontier','spirit'].flatMap(region=>['normal','boss'].map(role=>{
 const id=`legacy:${region}:${role}`;return [id,{id,legacy:true,description:'Existing GameWorld loot rules (unchanged).'}];
})));
export const WORLD_LOOT_TABLES={...LEGACY_LOOT_TABLES,...NEXT_LOOT_TABLES};
export function canonicalMapView(z){return {id:z.id,name:z.name,chapter:z.chapter,realmTier:z.realmTier,recommendedCp:z.recommendedCp,isSafeZone:z.isSafeZone,portals:z.portals.map(p=>({...p})),ambience:{...z.ambience},spawnRules:z.spawnRules.map(s=>({...s})),drops:[...z.drops],w:z.w,h:z.h,spawn:{...z.spawn}};}

export function rollNextLoot(id,{firstKill=false,dropBonus=0,rng=Math.random}={}){
 const table=NEXT_LOOT_TABLES[id];if(!table)return [];
 return table.entries.filter(e=>(!e.firstKill||firstKill)&&rng()<Math.min(1,e.chance+(e.kind==='gear'&&e.chance<1?dropBonus:0))).map(e=> e.kind==='gear'?{kind:'gear',rarity:e.rarityMin==null?null:e.rarityMin+Math.floor(rng()*(e.rarityMax-e.rarityMin+1))}:{kind:'item',itemId:e.itemId,amount:e.min+Math.floor(rng()*(e.max-e.min+1))});
}
