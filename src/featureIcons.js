// Ảnh đại diện cho tính năng và thời tiết, không phụ thuộc hệ thống vật phẩm.
const BASE='assets/ui/feature-icons/';
const weatherNames=Object.freeze({
  clear:'sun',rain:'rain',thunder:'thunder',mist:'mist',snow:'snow',
  ash:'cloud',dust:'wind'
});
export function weatherIconUrl(kind,isNight=false){
  return BASE+(kind==='clear'&&isNight?'moon':weatherNames[kind]||(isNight?'moon':'sun'))+'.png';
}
