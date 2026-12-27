// Linh Giới is a contiguous, original end-game route. Coordinates use a 700 × 800 art grid.
export const SPIRIT_REALM = [
 {id:'heavenIsle',name:'Thiên Khuyết Tiên Đảo',tier:'Hợp Thể · Sơ kỳ',realm:12,biome:'heaven',weather:'Vân hà',ground:'#789ca4',path:'#d1dfce',accent:'#b8ffe1',lv:56,hp:19500,atk:540,xp:7900,jade:88,motif:'cloud',desc:'Quần đảo nổi giữa biển mây, tiên môn ngọc và linh thảo phát sáng.',
  beasts:[['jadeFox','Ngọc Vân Linh Hồ','fox','#8fc9c2','#eaffdf','swift'],['heavenCrane','Tinh Vũ Tiên Hạc','crane','#c9e9f0','#fff0ba','ranged'],['gateGuardian','Thiên Môn Thạch Vệ','guardian','#9bbeb0','#ffdf92','heavy'],['lotusFairy','Tử Liên Tiên Linh','lotus','#b197cf','#ffe3fd','ranged'],['cloudQilin','Vân Giác Kỳ Lân','qilin','#8bc8b2','#fff4a2','boss']]},
 {id:'emeraldSea',name:'Bích Lạc Linh Hải',tier:'Hợp Thể · Hậu kỳ',realm:12,biome:'sea',weather:'Triều linh',ground:'#236b78',path:'#82c0ae',accent:'#8ff5f2',lv:58,hp:25000,atk:650,xp:9100,jade:102,motif:'ripple',desc:'Rạn san hô linh ngọc, cầu vỏ sò và hải đàn của cổ giao.',
  beasts:[['pearlRay','Ngọc Quang Linh Diêu','ray','#76b9d5','#c4ffff','ranged'],['coralJelly','Tử San Linh Sứa','jelly','#b289cd','#ffcee4','ranged'],['royalCrab','Kim San Huyền Giáp','crab','#cd8768','#ffdc92','heavy'],['reefSerpent','Thanh Lân Hải Xà','serpent','#3f9697','#affff0','swift'],['seaDragonLord','Bích Hải Long Quân','leviathan','#4ab8bb','#c1f9ff','boss']]},
 {id:'ancientSwords',name:'Thái Cổ Kiếm Mộ',tier:'Đại Thừa · Sơ kỳ',realm:13,biome:'swords',weather:'Kiếm ý',ground:'#575365',path:'#817f92',accent:'#d9ccff',lv:60,hp:32500,atk:790,xp:10500,jade:120,motif:'ember',desc:'Bia đá, vạn kiếm gãy và kiếm trận khắc trên nền thạch cổ.',
  beasts:[['bladeWisp','Huyền Kiếm Tinh Linh','swordSpirit','#aeb1d0','#e9efff','ranged'],['ironWolf','Thiết Nha Kiếm Lang','wolf','#6d7895','#d0e7ff','swift'],['spectralKnight','Vô Diện Kiếm Vệ','knight','#7a7599','#e1c9ff','heavy'],['bladeSwarm','Thiên Nhẫn Kiếm Điệp','bladeSwarm','#bb97ba','#ffdbef','ranged'],['swordSovereign','Vô Tướng Kiếm Tôn','swordLord','#8175a5','#f2e9ff','boss']]},
 {id:'astralPalace',name:'Tinh Thần Cổ Điện',tier:'Đại Thừa · Trung kỳ',realm:13,biome:'astral',weather:'Tinh lưu',ground:'#222f54',path:'#526181',accent:'#e9d692',lv:62,hp:43000,atk:970,xp:12200,jade:142,motif:'crystal',desc:'Cung điện thiên văn, hành tinh linh quang và tàn tích tinh tú.',
  beasts:[['orbitCore','Vẫn Tinh Hạch','orbit','#6c91d2','#ffe9a5','ranged'],['constellationDeer','Tinh Tú Linh Lộc','deer','#87a2cd','#ffdeb2','swift'],['starMoth','Ngân Hà Huyễn Điệp','moth','#a597cf','#e3eeff','ranged'],['astralSentinel','Tinh Thạch Trấn Vệ','obelisk','#6f83a7','#ffdc8c','heavy'],['celestialMonarch','Tinh Hà Thiên Tôn','astralLord','#7794d1','#fff3c5','boss']]},
 {id:'nineHeavens',name:'Cửu Tiêu Lăng Vân Đài',tier:'Đại Thừa · Phi Thăng',realm:13,biome:'thunder',weather:'Cửu thiên lôi',ground:'#3e526f',path:'#8098b8',accent:'#ffdcad',lv:64,hp:56000,atk:1210,xp:14200,jade:166,motif:'spark',desc:'Thiên đài trên mây đen, cột lôi kim và pháp đàn phi thăng.',
  beasts:[['lightningFox','Lôi Vĩ Thiên Hồ','thunderFox','#8997d1','#ffdc8c','swift'],['thunderHawk','Huyền Lôi Kim Ưng','hawk','#806d9d','#ffe6a2','ranged'],['skyRyu','Tử Điện Vân Giao','skyDragon','#8279c3','#d2bcff','ranged'],['thunderAutomaton','Cửu Lôi Trấn Tướng','thunderGuard','#647a9c','#ffe39c','heavy'],['phoenixEmpress','Cửu Thiên Lôi Phượng','phoenix','#b575ca','#ffe8a6','boss']]}
];

export const SPIRIT_ART=Object.fromEntries(SPIRIT_REALM.flatMap(z=>z.beasts.map(b=>[b[0],{shape:b[2],main:b[3],light:b[4],role:b[5],biome:z.biome,accent:z.accent}])));
// Collision for cliffs and deep scenery. A continuous central fighting area remains traversable.
export const SPIRIT_BLOCKS={
 heavenIsle:[[0,0,88,355],[0,445,88,800],[612,0,700,355],[612,445,700,800],[88,0,270,60],[430,0,612,60],[88,740,260,800],[440,740,612,800]],
 emeraldSea:[[0,0,105,354],[0,446,105,800],[595,0,700,354],[595,446,700,800],[105,0,276,62],[424,0,595,62],[105,738,265,800],[435,738,595,800]],
 ancientSwords:[[0,0,76,353],[0,447,76,800],[624,0,700,353],[624,447,700,800],[76,0,257,70],[443,0,624,70],[76,730,250,800],[450,730,624,800]],
 astralPalace:[[0,0,92,351],[0,449,92,800],[608,0,700,351],[608,449,700,800],[92,0,265,78],[435,0,608,78],[92,722,261,800],[439,722,608,800]],
 nineHeavens:[[0,0,100,351],[0,449,100,800],[600,0,700,351],[600,449,700,800],[100,0,260,72],[440,0,600,72],[100,728,255,800],[445,728,600,800]]
};

export function installSpiritRealm(zones){
 const w=2100,h=2400;
 const gate=(x,y,target,label,tx,ty)=>({x,y,target,label,tx,ty});
 SPIRIT_REALM.forEach((spec,i)=>{
  const prev=SPIRIT_REALM[i-1],next=SPIRIT_REALM[i+1];
  const portals=[gate(96,h/2,prev?.id||'starSanctum','← '+(prev?.name||zones.starSanctum.name),prev?w-220:900,prev?h/2:175)];
  if(next)portals.push(gate(w-96,h/2,next.id,next.name+' →',225,h/2));
  else portals.push(gate(w-96,h/2,'heavenIsle','Hồi Thiên Khuyết →',225,h/2));
  const groups=spec.beasts.map((b,j)=>({kind:b[0],name:b[1],role:b[5],boss:j===4,lv:spec.lv+j,
   hp:Math.round(spec.hp*[.72,.9,1.22,1.02,4.2][j]),atk:Math.round(spec.atk*[.78,.95,1.15,1,1.65][j]),xp:Math.round(spec.xp*[.8,1,1.2,1.1,5.2][j]),jade:Math.round(spec.jade*[.85,1,1.3,1.15,5][j]),count:[20,17,15,17,1][j]}));
  zones[spec.id]={...spec,spirit:true,frontier:true,baseMap:spec.biome,safe:false,w,h,mapPos:{x:50,y:15+i*17},pathColor:spec.path,
   links:portals.map(pt=>pt.target),anchor:prev?.id||'starSanctum',spawn:{x:225,y:h/2},portals,npcs:[],
   props:[{kind:'herb',x:510,y:850,herbId:'herb3'},{kind:'herb',x:1590,y:850,herbId:'herb3'},{kind:'herb',x:510,y:1700,herbId:'herb3'},{kind:'herb',x:1590,y:1700,herbId:'herb3'}],spawns:groups};
 });
 const anchor=zones.starSanctum;anchor.links.push(SPIRIT_REALM[0].id);
 anchor.portals.push(gate(anchor.w/2,85,SPIRIT_REALM[0].id,'Linh Giới ↑ Thiên Khuyết Tiên Đảo',225,h/2));
 // End-of-route return gate is a one-way shortcut; all consecutive regions have reciprocal gates.
}
