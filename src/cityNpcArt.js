import {trackSceneImage} from './sceneArtLoading.js';
// NPC dịch vụ giữ nguyên ID và vị trí, chỉ có nhân dạng hiển thị theo địa phương.
const base='/assets/npcs-city/';
const entry=(name,role,color)=>({name,role,roleColor:color});
const city={
 town:{
  smith:entry('Hàn Thiết','Thợ Rèn Dịch Trạm','#eac48a'),alchemist:entry('Tô Vận','Dược Quán','#9de5a4'),
  merchant:entry('Chu Đại Quản Sự','Thương Hội','#ffd17b'),swordmaster:entry('Lý Phi Kiếm','Kiếm Khách','#f3b26c'),
  chief:entry('Tần Trấn Nam','Trấn Trưởng','#ffe3a1'),guide:entry('Tiêu Vân','Sứ Giả Chiếu Xuyên','#ffba9a')
 },
 city:{
  smith:entry('Kỷ Hàn Phong','Chủ Phủ Rèn','#a9cbec'),alchemist:entry('Vân Cẩm','Dược Sư','#94e9df'),
  elder:entry('Bạch Tử Mặc','Thiên Sư','#d9eecf'),merchant:entry('Lạc Ngọc','Chưởng Quỹ','#eac87a'),
  swordmaster:entry('Thẩm Kiếm Tôn','Hộ Thành Kiếm Tôn','#99c9f3'),guide:entry('Đỗ Thanh Hà','Thành Sứ','#a6c9e9')
 },
 frontierCity:{
  elder:entry('Lâm Hạc','Dẫn Lộ','#d0e8aa'),smith:entry('Thiết Chùy','Đoán Lư','#d4ab76'),
  alchemist:entry('Lục Diệp','Dược Sư','#9fe49f'),merchant:entry('Vân Thương','Khách Sạn','#e6ca8e'),
  chief:entry('Mộc Vân Tướng','Thành Chủ','#c7ed9b'),guide:entry('Trúc Linh','Sứ Giả Hoang Vực','#a8e8b9')
 },
 spiritCity:{
  elder:entry('Nguyệt Bạch Tiên Sư','Tinh Đài','#e2d7ff'),smith:entry('Âu Dã','Tiên Lò','#aecdfd'),
  alchemist:entry('Bạch Liên','Tiên Dược','#c9eafa'),merchant:entry('Thiên Bảo','Tiên Các','#ffe0a1'),
  swordmaster:entry('Tinh Thần Kiếm Chủ','Kiếm Chủ','#c2e8ff'),guide:entry('Lưu Ly Tiên Sứ','Tiếp Dẫn Tiên Đài','#c7e4ff')
 },
 village:{guide:entry('Thanh Miêu','Tiếp Dẫn Sứ','#b8efa1')},
 demonCity:{guide:entry('Dạ Ảnh','U Minh Sứ','#d3a8ff')},
 ma_mon_quan:{
  chief:entry('Huyết Giáp Hiệu Úy','Trấn Quan','#ffa17a'),merchant:entry('Quỷ Thị Thương Nhân','Hắc Thị','#f6c574'),
  guide:entry('Xích Phù','Ma Môn Sứ','#ff9a8d')
 }
};
export const CITY_NPC_ART=Object.freeze(Object.fromEntries(Object.entries(city).map(([z,roles])=>[z,Object.freeze(Object.fromEntries(Object.entries(roles).map(([role,v])=>[role,Object.freeze({...v,src:base+z+'-'+role+'.png'})])))])));
const travelingGuide=Object.freeze({
 ...entry('Tuần Du Đạo Nhân','Dẫn đường địa vực','#ecc481'),
 src:base+'tuan-du-dao-nhan.png',nameplateLift:14
});
const hqPortraits=Object.fromEntries([
 ['hall','Đại điện','#e7c282'],['library','Tàng Kinh Các','#d4b7f1'],
 ['alchemy','Luyện Đan Phòng','#ffc19b'],['garden','Linh Điền','#afe1a5'],
 ['ward','Hộ Sơn Đại Trận','#a5dfd5'],['vault','Tàng Bảo Các','#f4ce91']
].map(([id,role,roleColor])=>['guild_'+id,Object.freeze({
 role,roleColor,src:'/assets/npcs-guild/'+id+'.png',nameplateLift:14,motion:id
})]));
export function cityNpcRole(npcId){return String(npcId||'').startsWith('region_guide_')?'guide':npcId;}
export function cityNpcIdentity(zoneId,npcId,npcName){
 if(zoneId==='studio_guild_hq'&&Object.hasOwn(hqPortraits,npcId))return hqPortraits[npcId];
 if(npcName===travelingGuide.name&&cityNpcRole(npcId)==='guide')return travelingGuide;
 return CITY_NPC_ART[zoneId]?.[cityNpcRole(npcId)]||null;
}
const images=new Map();
export function cityNpcImage(zoneId,npcId,npcName){
 const art=cityNpcIdentity(zoneId,npcId,npcName);if(!art||typeof Image==='undefined')return null;
 let img=images.get(art.src);if(!img){img=new Image();images.set(art.src,img);img.src=art.src;}
 trackSceneImage(img);
 return img.complete&&img.naturalWidth>0?img:null;
}
export function preloadCityNpcs(zoneId,npcs=[]){
 for(const npc of npcs)cityNpcImage(zoneId,npc.id,npc.name);
}
