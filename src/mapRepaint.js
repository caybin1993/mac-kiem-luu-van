import {trackSceneImage} from './sceneArtLoading.js';
// Biệt cảnh Phàm Giới. Chỉ thay lớp hình nền của từng địa danh,
// tuyệt đối không đổi kích thước, template va chạm hoặc tọa độ cổng.
export const MAP_REPAINTS=Object.freeze({
 marsh:{base:'pine',name:'Thoa Y Trạch',desc:'Đầm lầy xanh ngọc, liễu cổ, lau sậy và bãi bùn nông.'},
 gorge:{base:'pine',name:'Nghịch Lưu Hạp',desc:'Hẻm đá xám xanh, vệt nước cuộn và cổ miếu thủy long.'},
 echo:{base:'peak',name:'Hồi Thanh Động',desc:'Hang đá âm vang, tinh thạch lam và cổ trận đá.'},
 ink:{base:'peak',name:'Trầm Mặc Quật',desc:'Hang hắc thạch, tinh thể tím và phù ấn mực tối.'},
 mine:{base:'peak',name:'Phong Sa Khoáng Tỉnh',desc:'Mỏ cổ sa thạch, quặng vàng đồng và khoáng trận.'},
 heart:{base:'peak',name:'Ngẫu Tâm Quật',desc:'Hang ngọc lam, tinh thể hồng và phù trận hoa sen.'},
 frost:{base:'peak',name:'Hàn Nguyệt Cốc',desc:'Thung lũng tuyết, vách băng và cổ trận nguyệt quang.'},
 ember:{base:'peak',name:'Xích Viêm Sơn',desc:'Núi dung nham, vách đá bazan, tinh thạch lửa và cổ trận hỏa.'}
});
export const repaintAsset=id=>Object.hasOwn(MAP_REPAINTS,id)?`assets/maps/repaint/map-${id}.png`:null;
const cache=new Map();
function remember(id,img){cache.delete(id);cache.set(id,img);while(cache.size>3)cache.delete(cache.keys().next().value);}
// Studio uses its own image loader, so its preview can await the exact same art.
export function primeRepaintArt(id,img){if(repaintAsset(id)&&img)remember(id,img);}
export function getRepaintArt(id){
 const asset=repaintAsset(id);if(!asset||typeof Image==='undefined')return null;
 let img=cache.get(id);
 if(!img){img=new Image();img.src=`${typeof location!=='undefined'&&location.pathname?.includes('/studio/')?'../':''}${asset}`;}
 remember(id,img);trackSceneImage(img);return img.complete&&img.naturalWidth>0?img:null;
}
