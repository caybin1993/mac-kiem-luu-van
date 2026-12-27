import {BASE,copy,getMap} from './studioWorldModel.js';
// Two additional reciprocal internal routes. Original portal destinations,
// spawn positions and stats are not replaced.
const south={x:1260,y:2520},southIn={x:1260,y:2330},north={x:1260,y:294},northIn={x:1260,y:480};
const sc=(id,pt)=>{const b=BASE[id];return {x:Math.round(pt.x*(b.w/2520)),y:Math.round(pt.y*(b.h/2940))};};
export const REALM_LINKS=[
 ['moonLake','cloudTerrace',south,southIn,south,southIn],
 ['bronzeCourt','cloudTerrace',south,southIn,north,northIn]
];
export function addRealmRoutes(project){
 const next=copy(project);
 for(const [i,[a,b,at,arrivalA,bt,arrivalB]] of REALM_LINKS.entries()){
  const ma=copy(getMap(next,a)),mb=copy(getMap(next,b));
  if(ma.portals.some(p=>p.target===b)||mb.portals.some(p=>p.target===a))throw Error('Tuyến vượt vùng đã có; không ghi đè.');
  const pa=sc(a,at),aa=sc(a,arrivalA),pb=sc(b,bt),ab=sc(b,arrivalB);
  ma.portals.push({editorId:'realm-route-'+i+'-a',target:b,label:'Thiên Môn → '+mb.name,...pa,tx:ab.x,ty:ab.y});
  mb.portals.push({editorId:'realm-route-'+i+'-b',target:a,label:'Ngoại Vực → '+ma.name,...pb,tx:aa.x,ty:aa.y});
  next.maps[a]=ma;next.maps[b]=mb;
 }
 return next;
}
