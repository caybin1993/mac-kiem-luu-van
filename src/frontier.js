// Original explorable frontier: independent terrain, monster designs and combat roles.
export const FRONTIER = [
  {id:'dewGrove',name:'Linh Lộ Cốc',tier:'Kết Đan · Sơ kỳ',realm:8,anchor:'tea',biome:'orchard',weather:'Sương hoa',ground:'#4a6145',path:'#a38761',accent:'#f4ae70',pos:[18,18],lv:31,hp:7400,atk:290,xp:3050,jade:38,
    beasts:[['dewHare','Linh Thỏ Tai Lá','hare','#d9c9a0','#86e7a2','swift'],['amberBee','Kim Văn Linh Phong','bee','#deb74c','#fff1a6','ranged'],['woodTotem','Mộc Nha Yêu','golem','#847348','#99e698','heavy'],['flowerStag','Hương Mộc Lộc Vương','stag','#a98652','#ffd392','boss']]},
  {id:'bambooHollow',name:'Trúc Ảnh Lâm',tier:'Kết Đan · Trung kỳ',realm:8,anchor:'sakura',biome:'bamboo',weather:'Gió trúc',ground:'#35594b',path:'#85966b',accent:'#81d5c3',pos:[43,18],lv:34,hp:8200,atk:315,xp:3450,jade:42,
    beasts:[['jadeMantis','Thanh Trúc Đường Lang','mantis','#75b870','#d6ffac','swift'],['reedSerpent','Lục Tuyến Xà','snake','#3d9971','#e3d86e','ranged'],['lanternSpirit','Trúc Đăng Linh','lantern','#c8ac56','#8fffc0','ranged'],['bambooOwl','U Trúc Hạc Quân','bird','#718d82','#f0f5c5','boss']]},
  {id:'saltDunes',name:'Hoàng Sa Cổ Đạo',tier:'Nguyên Anh · Sơ kỳ',realm:9,anchor:'mine',biome:'desert',weather:'Sa phong',ground:'#a0784e',path:'#c3a06b',accent:'#e9c77f',pos:[18,41],lv:37,hp:9100,atk:340,xp:3900,jade:47,
    beasts:[['sandScorpion','Sa Tiết Hạt','scorpion','#b47748','#ffdf9c','heavy'],['sunScarab','Kim Sa Giáp Trùng','beetle','#ab8a47','#ffefab','heavy'],['duneHawk','Liệt Nhật Ưng','bird','#9b6448','#ffe0a0','swift'],['sandColossus','Cổ Sa Thạch Tướng','golem','#b19a6c','#ffbb62','boss']]},
  {id:'moonLake',name:'Nguyệt Kính Hồ',tier:'Nguyên Anh · Hậu kỳ',realm:9,anchor:'gorge',biome:'lake',weather:'Khinh vũ',ground:'#46716c',path:'#8f9e83',accent:'#a2ebe0',pos:[43,41],lv:40,hp:10000,atk:365,xp:4400,jade:52,
    beasts:[['moonKoi','Ngân Lân Ngư','fish','#a3c7ed','#f5f1d1','ranged'],['reedFrog','Lục Bối Linh Thiềm','frog','#71b86f','#e5ef98','swift'],['shellCrab','Bích Giáp Hà Giải','crab','#439ab1','#8affea','heavy'],['pearlTurtle','Huyền Châu Linh Quy','turtle','#488f80','#b0f9eb','boss']]},
  {id:'fungalVault',name:'Tử Tinh U Động',tier:'Hóa Thần · Sơ kỳ',realm:10,anchor:'ink',biome:'cavern',weather:'U quang',ground:'#393c55',path:'#65617b',accent:'#b5a4ff',pos:[18,64],lv:43,hp:11000,atk:390,xp:4950,jade:58,
    beasts:[['sporeImp','Tử Tán Nấm Linh','mushroom','#9e6eb9','#f0b5ff','ranged'],['crystalBat','Tinh Dực Bức','bat','#776da6','#b5d5ff','swift'],['violetCrawler','Tử Tinh Giáp Yêu','scorpion','#7765bd','#e4b7ff','heavy'],['crystalWarden','Tử Quang Thạch Vương','golem','#8774be','#b9f2ff','boss']]},
  {id:'bronzeCourt',name:'Thanh Đồng Bí Cung',tier:'Hóa Thần · Hậu kỳ',realm:10,anchor:'heart',biome:'ruins',weather:'Cổ linh',ground:'#535b50',path:'#96947a',accent:'#e7cd8a',pos:[43,64],lv:46,hp:12100,atk:420,xp:5600,jade:64,
    beasts:[['bronzeSentinel','Đồng Giáp Hộ Vệ','golem','#8f976d','#efda9f','heavy'],['sealMask','Ngọc Diện Phù Linh','mask','#77a5a1','#fff2c2','ranged'],['bronzeLion','Kim Đồng Linh Nghê','lion','#bc9a56','#ffde7f','swift'],['imperialIdol','Cổ Ấn Trấn Điện','golem','#758984','#ffe196','boss']]},
  {id:'cloudTerrace',name:'Bạch Vân Thiên Đài',tier:'Luyện Hư · Sơ kỳ',realm:11,anchor:'dragon',biome:'cloud',weather:'Vân khí',ground:'#718a93',path:'#b5c4cc',accent:'#e6fbff',pos:[68,41],lv:49,hp:13400,atk:450,xp:6300,jade:71,
    beasts:[['cloudRay','Vân Tiêu Linh Diêu','fish','#b2d3e7','#fff0cd','ranged'],['whiteCrane','Bạch Vũ Tiên Hạc','bird','#e1e7e8','#8af3ee','swift'],['skyKite','Phong Cốt Linh Điệp','butterfly','#85c5ed','#fbf5dc','ranged'],['azureDragon','Vân Giao Huyền Quân','dragon','#8db9dd','#e7ffff','boss']]},
  {id:'starSanctum',name:'Tinh Lôi Thần Uyên',tier:'Luyện Hư · Viên mãn',realm:11,anchor:'ember',biome:'storm',weather:'Tinh lôi',ground:'#303e5b',path:'#63739a',accent:'#a5bfff',pos:[68,64],lv:52,hp:14800,atk:485,xp:7100,jade:79,
    beasts:[['starWisp','Tinh Quang Hỏa Linh','wisp','#6f9cec','#e1faff','ranged'],['thunderStag','Lôi Giác Linh Lộc','stag','#6479b2','#d4b6ff','swift'],['astralMantis','Thiên Tinh Đường Lang','mantis','#8a8acb','#b6faff','heavy'],['stormDragon','Lôi Cực Thiên Giao','dragon','#6a71d2','#f4dcff','boss']]}
];
export const FRONTIER_ART=Object.fromEntries(FRONTIER.flatMap(z=>z.beasts.map(b=>[b[0],{shape:b[2],main:b[3],light:b[4],role:b[5]}])));
export const ROLE_STATS = {
  swift:{speed:120,range:49,aggro:205,windup:.35,radius:31,power:.85,cd:.82},
  ranged:{speed:66,range:156,aggro:260,windup:.68,radius:39,power:1.04,cd:1.75},
  heavy:{speed:56,range:59,aggro:205,windup:.88,radius:49,power:1.38,cd:1.65},
  boss:{speed:80,range:135,aggro:320,windup:1.05,radius:79,power:1.5,cd:1.65}
};
export function installFrontier(zones){
  const w=1800,h=2100;
  FRONTIER.forEach((spec,i)=>{
    const anchor=zones[spec.anchor];
    const oldX=anchor.w*.5+(i%2?350:-350),oldY=anchor.h-360;
    const pair=FRONTIER[i^1];
    const portal1={x:95,y:h/2,target:spec.anchor,label:'← '+anchor.name,tx:oldX,ty:oldY-100};
    const portal2={x:w-95,y:h/2,target:pair.id,label:pair.name+' →',tx:w-220,ty:h/2};
    zones[spec.id]={...spec,frontier:true,baseMap:spec.biome,safe:false,w,h,
      mapPos:{x:spec.pos[0],y:spec.pos[1]},links:[spec.anchor,pair.id],pathColor:spec.path,
      spawn:{x:220,y:h/2},portals:[portal1,portal2],npcs:[],
      props:[{kind:'herb',x:450,y:750,herbId:spec.realm<5?'herb1':spec.realm<8?'herb2':'herb3'},
        {kind:'herb',x:1350,y:750,herbId:spec.realm<5?'herb1':spec.realm<8?'herb2':'herb3'},
        {kind:'herb',x:450,y:1450,herbId:spec.realm<5?'herb1':spec.realm<8?'herb2':'herb3'},
        {kind:'herb',x:1350,y:1450,herbId:spec.realm<5?'herb1':spec.realm<8?'herb2':'herb3'}],
      spawns:spec.beasts.map((b,j)=>({kind:b[0],name:b[1],role:b[5],boss:j===3,lv:spec.lv+j,
        hp:Math.round(spec.hp*[.8,1,1.25,4.7][j]),atk:Math.round(spec.atk*[.83,.95,1.14,1.7][j]),
        xp:Math.round(spec.xp*[.86,1,1.24,4.9][j]),jade:Math.round(spec.jade*[1,1,1.3,4.7][j]),count:[24,20,18,1][j]}))};
    anchor.links.push(spec.id);
    anchor.portals.push({x:oldX,y:oldY,target:spec.id,label:'Ngoại Vực → '+spec.name,tx:220,ty:h/2});
  });
}
