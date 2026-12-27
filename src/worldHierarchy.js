// Geographical atlas only: existing map IDs, coordinates, combat values and
// portal directions remain authoritative. Groups are districts, not new maps.
export const WORLD_REALMS=[
 {id:'spirit',name:'LINH GIỚI',subtitle:'Phi thăng · Tiên lộ',groups:[
  {id:'heaven',name:'Thiên Cung',icon:'☁',ids:['heavenIsle','emeraldSea','ancientSwords']},
  {id:'immortal',name:'Tiên Thành',icon:'宮',ids:['spiritCity','astralPalace','nineHeavens','dawnSealTerrace']},
  {id:'divine',name:'Thần Vực',icon:'✦',ids:['glassTideBasin','emberBellMonastery','voidInkArchive','originPrismCourt']}
 ]},
 {id:'frontier',name:'NGOẠI VỰC',subtitle:'Bát cảnh · Vân Du',groups:[
  {id:'wild',name:'Hoang Vực',icon:'山',ids:['frontierCity','dewGrove','bambooHollow','van_moc_khe','u_truc_tieu_canh','saltDunes','moonLake','ngan_nguyet_do']},
  {id:'gate',name:'Thiên Môn',icon:'門',ids:['cloudTerrace','starSanctum']},
  {id:'dark',name:'U Vực',icon:'◇',ids:['fungalVault','bronzeCourt','huyen_tinh_dong']}
 ]},
 {id:'mortal',name:'PHÀM GIỚI',subtitle:'Nhân gian · Khởi đạo',groups:[
  {id:'green',name:'Thanh Lâm',icon:'木',ids:['pine','tea','marsh','sakura','frost','echo']},
  {id:'home',name:'Nhân Gian',icon:'舍',ids:['village','town','city','trang_vien','loi_dai','swordTomb']},
  {id:'swordland',name:'Kiếm Vực',icon:'劍',ids:['valley','ink','mine','gorge','heart','lotus','dragon','ember']}
 ]},
 {id:'demon',name:'MA GIỚI',subtitle:'Ngoại đạo · Bí cảnh chiến đấu',groups:[
  {id:'blood',name:'Huyết Vực',icon:'火',ids:['huyet_sa_hoang']},
  {id:'demonGate',name:'Ma Môn',icon:'門',ids:['demonCity','ma_mon_quan']},
  {id:'abyss',name:'U Minh',icon:'月',ids:['u_minh_ma_uyen']}
 ]}
];
const groups=WORLD_REALMS.flatMap(realm=>realm.groups.map(group=>({...group,realm:realm.id,realmName:realm.name})));
const byId=new Map(groups.flatMap(g=>g.ids.map(id=>[id,g])));
const norm=s=>String(s||'').toLocaleLowerCase('vi');
export function worldGroup(map){
 const fixed=byId.get(map.id);if(fixed)return fixed;
 const chapter=norm(map.chapter);
 const id=chapter.includes('ma giới')?'abyss':chapter.includes('linh giới')||chapter.includes('tiên lộ')||chapter.includes('hỗn nguyên')||map.spirit?'immortal':
  chapter.includes('ngoại vực')||map.frontier?'wild':map.isSafeZone||map.safe?'home':'green';
 return groups.find(g=>g.id===id);
}
export const worldGroupName=map=>{const g=worldGroup(map);return g.realmName+' · '+g.name;};
export function groupWorldMaps(maps){
 return WORLD_REALMS.map(realm=>({...realm,groups:realm.groups.map(g=>({...g,maps:maps.filter(m=>worldGroup(m).id===g.id)}))}));
}
// Preserve directed edges, including legacy one-way portals.
export function hierarchyEdges(maps){
 const lookup=new Map(maps.map(m=>[m.id,m])),out=[];
 for(const m of maps)for(const p of m.portals||[]){
  const dest=lookup.get(p.target);if(!dest)continue;
  const a=worldGroup(m),b=worldGroup(dest);if(a.id!==b.id)out.push({from:m.id,to:dest.id,fromGroup:a.id,toGroup:b.id,fromRealm:a.realm,toRealm:b.realm});
 }
 return out;
}
export function portalRoute(maps,from,to){
 const lookup=new Map(maps.map(m=>[m.id,m])),seen=new Set([from]),queue=[[from]];
 if(!lookup.has(from)||!lookup.has(to))return [];
 for(let i=0;i<queue.length;i++){
  const path=queue[i],last=path.at(-1);if(last===to)return path;
  for(const p of lookup.get(last)?.portals||[])if(lookup.has(p.target)&&!seen.has(p.target)){seen.add(p.target);queue.push([...path,p.target]);}
 }
 return [];
}
