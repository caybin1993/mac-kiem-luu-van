// Footprint masks in source-art pixels (864x1152). Same tile transform as world.js.
// Rectangles trace buildings and deep water; only trunks/rock bases block circular footprints.
const R=(x1,y1,x2,y2,kind,flyPassable=false)=>({x1,y1,x2,y2,kind,flyPassable});
const C=(x,y,r,kind='tree',flyPassable=true)=>({x,y,r,kind,flyPassable});
const water=(x1,y1,x2,y2)=>R(x1,y1,x2,y2,'water',true);
const house=(x1,y1,x2,y2)=>R(x1,y1,x2,y2,'building');
const mirror=o=>({...o,x1:864-o.x2,x2:864-o.x1});

// Four bridges are intentionally left clear (N/S x=375..489; E/W y=510..638).
const villageLeftWater=[
 water(276,290,375,333),water(213,313,282,355),water(163,348,226,405),
 water(137,390,184,450),water(106,436,156,510),
 water(103,638,154,722),water(121,707,170,775),water(154,759,204,832),
 water(177,811,251,860),water(226,845,323,890),water(309,865,375,909)
];
const villageLeftHouses=[house(0,0,194,120),house(0,203,87,410),house(0,681,84,865),house(0,872,92,1070),house(70,1090,233,1152),house(220,1040,332,1152)];
const village=[...villageLeftWater,...villageLeftWater.map(mirror),...villageLeftHouses,...villageLeftHouses.map(mirror),
 C(262,141,23),C(156,334,25),C(255,436,26),C(609,435,26),C(693,495,24),
 C(256,781,24),C(600,781,24),C(266,951,24),C(603,951,24),C(36,670,21),C(826,667,21),
 C(184,481,19,'rock'),C(344,835,21,'rock'),C(807,507,22,'rock'),
 R(300,126,362,150,'bench',true),R(503,126,563,150,'bench',true),C(598,141,19,'well'),
 R(140,940,201,962,'bench',true),C(309,799,18,'well'),
 // Bridge lanterns/pillars do not extend across their passage.
 C(347,397,12,'lantern'),C(515,397,12,'lantern'),C(223,507,12,'lantern'),C(641,507,12,'lantern')
];
const pine=[
 ...[[60,77],[139,98],[194,125],[277,79],[42,201],[97,218],[170,199],[226,145],[36,322],[42,478],
 [305,338],[482,465],[564,366],[566,102],[613,133],[685,184],[745,193],[819,174],[753,270],[831,269],
 [788,398],[715,457],[757,492],[639,540],[832,621],[30,776],[92,820],[146,729],[197,800],[236,776],
 [492,799],[837,879],[719,1017],[635,1009],[789,1060],[302,998],[65,949],[28,1046],[213,1060],
 [17,1128],[437,1130],[655,1130],[808,1137]].map(([x,y])=>C(x,y,24)),
 ...[[210,201,28],[99,464,15],[115,845,30],[591,1038,36],[706,341,10],[669,1060,17]].map(([x,y,r])=>C(x,y,r,'rock')),
 R(680,562,767,666,'statue'),R(235,108,319,153,'fallen-log',true),R(103,214,242,270,'fallen-log',true),R(94,780,194,836,'fallen-log',true)
];
const peak=[
 // Rock precipices are hard even in flight; the horizontal causeway and central stairs stay open.
 R(0,0,332,145,'cliff'),R(532,0,864,145,'cliff'),R(0,144,102,345,'cliff'),R(762,144,864,345,'cliff'),
 R(0,345,78,468,'cliff'),R(786,345,864,468,'cliff'),R(0,702,62,930,'cliff'),R(802,702,864,930,'cliff'),
 R(0,925,170,1152,'cliff'),R(694,925,864,1152,'cliff'),R(170,1045,310,1152,'cliff'),R(554,1045,694,1152,'cliff'),
 C(211,330,32),C(577,311,26),C(690,842,32),C(270,1000,27),C(581,997,27),
 C(144,351,26,'rock'),C(645,320,43,'rock'),C(172,838,43,'rock'),C(778,663,24,'rock'),
 C(295,440,22,'stone'),C(570,443,22,'stone'),C(294,700,22,'stone'),C(575,700,22,'stone')
];
const MASKS={village,pine,peak};

export function tiledTerrainObstacles(zone){
 const grid=zone.w>=2600?4:3,overlap=zone.w>2940?Math.round(80*(zone.w/2940)):80,tw=Math.ceil(zone.w/grid),th=Math.ceil((zone.h+overlap*(grid-1))/grid),sx=tw/864,sy=th/1152;
 const source=MASKS[zone.baseMap]||pine,out=[];
 // Circles around service points cannot cover the interaction point. Do not erase
 // water/buildings just because a monster spawns nearby: spawns are resolved instead.
 const bossPt=zone.spawns?.find(s=>s.boss);
 const bossAccess=bossPt?{x:bossPt.studioHome?.x??zone.w*.5,y:bossPt.studioHome?.y??zone.h*.25,clearance:85}:null;
 const access=[{...zone.spawn,clearance:75},...zone.portals.map(p=>({...p,clearance:75})),...zone.npcs.map(p=>({...p,clearance:55})),...zone.props.filter(p=>p.kind==='herb'||p.kind==='portal').map(p=>({...p,clearance:48})),...(bossAccess?[bossAccess]:[])];
 for(let row=0;row<grid;row++)for(let col=0;col<grid;col++){
  const ox=col*tw,oy=row*(th-overlap),flip=col%2===0;
  const minY=oy+(row>0?overlap/2:0),maxY=oy+th-(row<grid-1?overlap/2:0);
  const X=x=>ox+(flip?864-x:x)*sx,Y=y=>oy+y*sy;
  for(const o of source){
   if(o.x1!==undefined){
    const a=X(o.x1),b=X(o.x2),x1=Math.min(a,b),x2=Math.max(a,b),y1=Math.max(minY,Y(o.y1)),y2=Math.min(maxY,Y(o.y2));
    if(y2>y1&&(!bossAccess||x1>bossAccess.x+60||x2<bossAccess.x-60||y1>bossAccess.y+60||y2<bossAccess.y-60))out.push({...o,x1,x2,y1,y2});
   }else{
    const x=X(o.x),y=Y(o.y),r=o.r*Math.min(sx,sy);
    if(y<minY||y>maxY||access.some(p=>Math.hypot(p.x-x,p.y-y)<r+p.clearance))continue;
    out.push({...o,x,y,r});
   }
  }
 }
 return out;
}
