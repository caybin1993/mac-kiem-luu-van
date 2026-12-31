import {trackSceneImage} from './sceneArtLoading.js';
// One original, named landmark per existing map. Source sprite files can also be placed manually in Studio.
// Tall landmarks occupy an existing obstacle; authored maps get low-profile floor ornaments only.
import {CollisionField} from './collision.js';
import {mapMotionProfile,signatureMotionKind,withMapSway,drawSignatureGlint,reducedMapMotion} from './mapMotion.js';
const entries=[
 ['village','Thạch hoa làng cổ','floor'],['tea','Giỏ trà trên chiếu tre','floor'],['pine','Cổ tùng ngã','floor'],['marsh','Bèo sen đầm liễu','floor'],
 ['sakura','Cổ anh linh thụ','tall'],['echo','Phù vang tinh lam','floor'],['town','Thảm hoa văn thương trấn','floor'],['valley','Bia đá đoạn bi','tall'],
 ['ink','Mặc phù hắc thạch','floor'],['mine','Xe quặng kim sa','floor'],['gorge','Thủy long thạch văn','floor'],['heart','Ngọc liên tâm','floor'],
 ['lotus','Hồng liên linh trì','tall'],['dragon','Long đầu cổ tượng','tall'],['city','La bàn Hà Lĩnh','floor'],['frost','Băng nguyệt phù','floor'],
 ['ember','Hỏa văn bazan','floor'],['swordTomb','Phù cổ song kiếm','floor'],['trang_vien','Khay ươm linh mầm','floor'],['loi_dai','Đấu văn đồng cổ','floor'],
 ['dewGrove','Linh lộ cổ thụ','tall'],['bambooHollow','Trúc nguyệt thạch môn','tall'],['saltDunes','Sa nham linh môn','tall'],['moonLake','Nguyệt thạch linh hoa','tall'],
 ['fungalVault','Tử tán tinh động','tall'],['bronzeCourt','Đỉnh đồng tế đàn','tall'],['cloudTerrace','Bạch vân đăng tháp','tall'],['starSanctum','Lôi tinh thạch trụ','tall'],
 ['heavenIsle','Thiên khuyết ngọc đình','tall'],['emeraldSea','Bích hải minh châu','tall'],['ancientSwords','Thiên kiếm tàn tích','tall'],['astralPalace','Tinh tú hồn nghi','tall'],
 ['nineHeavens','Cửu tiêu lôi hoàn','tall'],['dawnSealTerrace','Tịch dương ấn trụ','tall'],['glassTideBasin','Lưu ly hải kính','tall'],['emberBellMonastery','Tịch chung hỏa đỉnh','tall'],
 ['voidInkArchive','Mặc không thư các','tall'],['originPrismCourt','Lưỡng nghi tinh trụ','tall'],['frontierCity','Vân Khê thủy văn','floor'],['spiritCity','Thiên Khuyết vân văn','floor'],
 ['demonCity','Ma thành hỏa ấn','floor'],['ma_mon_quan','Ma môn chiến trụ','tall'],['huyet_sa_hoang','Huyết sa khô thụ','tall'],['u_minh_ma_uyen','U minh tỏa hồn đăng','tall'],
 ['van_moc_khe','Vân mộc lan thụ','tall'],['u_truc_tieu_canh','U trúc linh đăng','tall'],['ngan_nguyet_do','Ngân nguyệt liên thạch','tall'],['huyen_tinh_dong','Huyền tinh địa ngọc','tall']
];
export const MAP_SIGNATURES=Object.freeze(Object.fromEntries(entries.map(([id,name,kind],i)=>[id,Object.freeze({id,name,kind,index:i,asset:`assets/props/map-signatures/${id}.png`})])));
export const mapSignature=z=>z&&(!z.instance||['swordTomb','loi_dai','trang_vien'].includes(z.id))&&!z.studio?.background&&!z.studio?.blank&&z.studio?.collisionMode!=='replace'?MAP_SIGNATURES[z.id]||null:null;
const images=new Map();const ready=img=>Boolean(img?.complete&&img.naturalWidth>0&&img.naturalHeight>0);
export function primeMapSignature(id,img){if(MAP_SIGNATURES[id]&&img){images.delete(id);images.set(id,img);while(images.size>8)images.delete(images.keys().next().value);}}
function picture(z){const s=mapSignature(z);if(!s)return null;let img=images.get(s.id);if(!img&&typeof Image!=='undefined'){img=new Image();img.src=(typeof location!=='undefined'&&location.pathname?.includes('/studio/')?'../':'')+s.asset+'?v=1';primeMapSignature(s.id,img);}trackSceneImage(img);return ready(img)?img:null;}
export const mapSignatureRevision=z=>picture(z)?1:0;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function signatureLandmarks(z,l){
 const s=mapSignature(z);if(!s||s.kind!=='tall'||!l)return[];
 const options=l.features.filter(f=>f.visual!=='pond'&&f.r<96&&f.r>=30),out=[];
 const goals=[z.spawn,l.arena||l.hub,l.hub];
 for(const goal of goals){const nearby=options.filter(f=>out.every(o=>distance(o,f)>Math.min(z.w,z.h)*.13));nearby.sort((a,b)=>distance(a,goal)-distance(b,goal));const f=nearby[0];if(f)out.push({...f,size:Math.min(210,f.r*2.65),signature:s.id});}
 return out;
}
// Authored scenes use ground ornaments, never new invisible walls. Candidates are
// outside NPC, portal, resource and actual walk collision footprints, near travel points.
const floorCache=new WeakMap();
export function floorSignaturePoints(z,obstacles=[]){
 const s=mapSignature(z);if(!s||s.kind!=='floor')return[];
 const prior=floorCache.get(z);if(prior?.obstacles===obstacles)return prior.points;
 const field=new CollisionField(z,obstacles,'walk');const reserve=[z.spawn,...(z.portals||[]),...(z.npcs||[]),...(z.props||[]),...(z.spawns||[]).map(v=>v.studioHome).filter(Boolean)],points=[];
 const size=['tea','pine','mine','trang_vien','swordTomb','loi_dai'].includes(z.id)?60:z.safe?76:104,r=size*.50,goals=[z.spawn,...(z.portals||[]).slice(0,z.safe?1:2)];
 for(const anchor of goals){let chosen=null;for(const d of [118,165,220,290,365,460]){for(let i=0;i<12;i++){const a=(i+s.index*.37)*Math.PI/6,p={x:Math.round(anchor.x+Math.cos(a)*d),y:Math.round(anchor.y+Math.sin(a)*d)};if(p.x<r+50||p.y<r+50||p.x>z.w-r-50||p.y>z.h-r-50||!field.free(p,r+15)||reserve.some(q=>distance(p,q)<r+65)||points.some(q=>distance(p,q)<size*2.4)||z.garden&&p.x>650&&p.x<1320&&p.y>300&&p.y<770)continue;chosen={...p,size,signature:s.id};break;}if(chosen)break;}if(chosen)points.push(chosen);}
 // A compact arena or instance can have narrow corridors; choose a smaller flat inlay.
 if(!points.length){let nearest=null,best=Infinity;const small=42;for(let y=75;y<z.h-75;y+=24)for(let x=75;x<z.w-75;x+=24){const p={x,y},d=distance(p,z.spawn);if(d<45||d>best||!field.free(p,small/2+15)||reserve.slice(1).some(q=>distance(p,q)<65)||z.garden&&x>650&&x<1320&&y>300&&y<770)continue;nearest={...p,size:small,signature:s.id};best=d;}if(nearest)points.push(nearest);}
 floorCache.set(z,{obstacles,points});return points;
}
export function drawMapSignature(g,z,p,view=null,time=null){const img=picture(z);if(!img||!p)return false;const size=p.size;if(view&&(p.x+size<view.x||p.x-size>view.x+view.w||p.y+size<view.y||p.y-size>view.y+view.h))return false;g.save();g.imageSmoothingEnabled=false;const ground=mapSignature(z).kind==='floor';g.globalAlpha=ground?.90:1;const draw=()=>g.drawImage(img,p.x-size/2,p.y-size*(ground?.54:.92),size,size);const animated=time!==null&&mapMotionProfile(z)&&!reducedMapMotion();if(animated&&!ground&&signatureMotionKind(p.signature)==='tree')withMapSway(g,p.x,p.y,time,draw);else draw();g.restore();if(animated)drawSignatureGlint(g,z,p,time);return true;}
export function drawFloorSignatures(g,z,obstacles,view,time=null){for(const p of floorSignaturePoints(z,obstacles))drawMapSignature(g,z,p,view,time);}
