// Vân Du Tứ Cảnh — new encounter layouts on the shipped terrain artwork.
// This pack is applied to a copy of the Studio draft, never to the stock ZONES.
import {BASE, copy, getMap, allMapIds, newMapFromTerrain} from './studioWorldModel.js';

const CHAPTER='Ngoại Vực · Vân Du Tứ Cảnh';
export const REGION_MAP_IDS=['van_moc_khe','u_truc_tieu_canh','ngan_nguyet_do','huyen_tinh_dong'];
const [GROVE,BAMBOO,LAKE,CAVE]=REGION_MAP_IDS;
const ENTRANCE='dewGrove', EXIT='fungalVault';
const left={x:133,y:1470},right={x:2387,y:1470};
const leftArrival={x:308,y:1470},rightArrival={x:2212,y:1470};
const anchorGate={x:1260,y:2520},anchorArrival={x:1260,y:2330};
const specs=[
 {id:GROVE,name:'Vân Mộc Khê',source:'dewGrove',weather:'mist',dayNight:'day',
  description:'Khe suối phủ sương, nơi linh thảo tụ khí. Tìm đường qua ba đàn yêu thú tới Lộc Vương giữ rừng phía bắc.',
  groups:[[0,7,680,1370],[0,6,950,2000],[1,8,1840,1010],[1,6,1820,2100],[2,8,1250,1040],[3,1,1260,620]],
  herbs:[[600,850,'herb1'],[900,2380,'herb1'],[1840,650,'herb1'],[2000,2350,'herb1']],
  props:[['pine',570,1630,130],['plum',920,690,150],['pine',1990,1880,130],['shrine',1450,585,104]],
  loot:[['herb1',16,1,2],['hpPot',4,1,1],['gear',3,1,1]],boss:[['herb1',55,2,3],['gear',35,1,1],['frontierSeal',12,1,1],['chest',5,1,1]]},
 {id:BAMBOO,name:'U Trúc Tiểu Cảnh',source:'bambooHollow',weather:'rain',dayNight:'day',
  description:'Trúc lâm mưa nhẹ, đường tắt vắt qua các ổ Đường Lang và linh xà. Hạc Quân trấn giữ bãi đá phía nam.',
  groups:[[0,7,740,930],[0,6,1760,1680],[1,7,810,2000],[1,6,1730,720],[2,9,1420,1160],[3,1,1260,2440]],
  herbs:[[640,1150,'herb1'],[970,2230,'herb2'],[1800,1950,'herb1'],[1960,800,'herb2']],
  props:[['log',730,1550,124],['pine',1470,1830,140],['rock',1700,2350,110],['shrine',1120,2530,104]],
  loot:[['herb1',10,1,2],['herb2',6,1,1],['iron',9,1,2],['gear',4,1,1]],boss:[['iron',65,2,3],['gear',40,1,1],['frontierSeal',15,1,1],['chest',6,1,1]]},
 {id:LAKE,name:'Ngân Nguyệt Độ',source:'moonLake',weather:'clear',dayNight:'night',
  description:'Bến nguyệt về đêm, yêu ngư tụ tập hai bờ. Huyền Châu Linh Quy trấn đầm phía bắc, thích hợp săn linh tài trung cấp.',
  groups:[[0,8,650,1010],[0,7,1930,1900],[1,7,810,2140],[1,7,1800,950],[2,10,1260,2010],[3,1,1260,630]],
  herbs:[[670,1880,'herb2'],[950,840,'herb2'],[1660,2370,'herb2'],[1900,1200,'herb3']],
  props:[['rock',800,1550,105],['plum',1850,2150,142],['crystal',1400,705,88],['shrine',1120,700,98]],
  loot:[['herb2',14,1,2],['herb3',4,1,1],['mpPot',5,1,1],['gear',4.5,1,1]],boss:[['herb2',60,2,3],['gear',45,1,1],['frontierSeal',18,1,1],['chest',7,1,1]]},
 {id:CAVE,name:'Huyền Tinh Động',source:'fungalVault',weather:'mist',dayNight:'night',
  description:'Mạch tinh thạch phát sáng giữa hang sâu. Tử Tinh Giáp Yêu bảo vệ đường nam và Tử Quang Thạch Vương.',
  groups:[[0,8,690,850],[0,6,1760,1160],[1,8,950,1700],[1,7,1910,2040],[2,10,1260,1880],[3,1,1260,2450]],
  herbs:[[650,1220,'herb2'],[870,2470,'herb3'],[1730,780,'herb2'],[1980,2380,'herb3']],
  props:[['crystal',800,1250,115],['crystal',1670,1460,98],['rock',1500,2190,105],['crystal',1120,2530,120]],
  loot:[['iron',16,1,2],['sand',9,1,2],['herb3',6,1,1],['gear',5,1,1]],boss:[['sand',70,2,3],['gear',45,1,1],['frontierSeal',20,1,1],['chest',8,1,1]]}
];
const ratios={pine:80/64,plum:80/64,log:40/64,rock:48/56,shrine:80/64,crystal:56/48};
const table=rows=>rows.map(([itemId,chance,min,max])=>({itemId,chance,min,max}));
const gate=(editorId,target,label,at,arrival)=>({editorId,target,label,...at,tx:arrival.x,ty:arrival.y});

export function addVanduRegion(project){
 const next=copy(project),ids=new Set(allMapIds(next));
 if(REGION_MAP_IDS.some(id=>ids.has(id)))throw Error('Vân Du Tứ Cảnh đã tồn tại hoặc trùng ID; không ghi đè.');
 const sc=(id,x,y)=>{const b=BASE[id];return {x:Math.round(x*(b.w/2520)),y:Math.round(y*(b.h/2940))};};
 for(const [i,s] of specs.entries()){
  const m=newMapFromTerrain(s.id,s.name,s.source);
  const k=BASE[s.source].w/2520,ky=BASE[s.source].h/2940;
  Object.assign(m,{chapter:CHAPTER,weather:s.weather,dayNight:s.dayNight,description:s.description,spawn:sc(s.source,leftArrival.x,leftArrival.y)});
  const source=BASE[s.source],bossId=source.spawns.find(x=>x.boss)?.catalogId||source.spawns[3].catalogId;
  m.spawnRules=s.groups.map(([kIdx,count,x,y],j)=>({editorId:'van-mob-'+j,monsterId:source.spawns[kIdx].catalogId,count,x:Math.round(x*k),y:Math.round(y*ky),radius:kIdx===3?0:Math.round(100*k)}));
  m.resources=s.herbs.map(([x,y,herbId],j)=>({editorId:'van-herb-'+j,kind:'herb',x:Math.round(x*k),y:Math.round(y*ky),herbId}));
  m.decorations=s.props.map(([kind,x,y,width],j)=>({editorId:'van-prop-'+j,asset:'assets/props/'+kind+'.png',x:Math.round(x*k),y:Math.round(y*ky),width,height:Math.round(width*ratios[kind]),layer:'object',rotation:0,opacity:1,flipX:j%2===1,anchorX:.5,anchorY:1,tint:null}));
  m.colliders=s.props.map(([kind,x,y,width],j)=>({editorId:'van-wall-'+j,shape:'circle',x:Math.round(x*k),y:Math.round(y*ky)-10,r:Math.round(width*.2),kind:kind==='pine'||kind==='plum'?'tree':kind==='shrine'?'building':'rock',flyPassable:kind!=='shrine'}));
  m.loot={map:table(s.loot),monsters:{[bossId]:table(s.boss)},modes:{map:'independent',monsters:{[bossId]:'independent'}}};
  const prev=i?specs[i-1]:null, following=specs[i+1];
  m.portals=[
   gate('van-left',prev?.id||ENTRANCE,'← '+(prev?.name||BASE[ENTRANCE].name),sc(s.source,left.x,left.y),prev?sc(prev.source,rightArrival.x,rightArrival.y):sc(ENTRANCE,anchorArrival.x,anchorArrival.y)),
   gate('van-right',following?.id||EXIT,(following?.name||BASE[EXIT].name)+' →',sc(s.source,right.x,right.y),following?sc(following.source,leftArrival.x,leftArrival.y):sc(EXIT,anchorArrival.x,anchorArrival.y))
  ];
  next.maps[m.id]=m;
 }
 for(const [anchor,dest,at,arrival] of [[ENTRANCE,specs[0],anchorGate,leftArrival],[EXIT,specs.at(-1),anchorGate,rightArrival]]){
  const m=copy(getMap(next,anchor));
  if(m.portals.some(p=>p.editorId==='van-du-entry'||p.target===dest.id))throw Error('Cổng Vân Du đã tồn tại.');
  m.portals.push(gate('van-du-entry',dest.id,'Vân Du → '+dest.name,sc(anchor,at.x,at.y),sc(dest.source,arrival.x,arrival.y)));
  next.maps[anchor]=m;
 }
 return next;
}
