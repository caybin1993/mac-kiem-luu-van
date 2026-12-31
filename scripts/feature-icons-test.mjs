import assert from 'node:assert/strict';
import fs from 'node:fs';
import {weatherIconUrl} from '../src/featureIcons.js';
import {getOrbIconUrl,getUiIconUrl} from '../src/itemArt.js';
import {cityNpcIdentity} from '../src/cityNpcArt.js';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const base='assets/ui/feature-icons/';
const icons=['bag','weapons','cultivation','flying-sword','quest','alchemy','character','friends','festival','rank','gift','mail','sound','settings','auto','sun','moon','cloud','rain','thunder','mist','snow','wind','dragon','treasure'];
for(const icon of icons){
  const b=fs.readFileSync(new URL(base+icon+'.png',root));
  assert.equal(b.subarray(1,4).toString(),'PNG',icon);
  assert.equal(b.readUInt32BE(16),64,icon);
  assert.equal(b.readUInt32BE(20),64,icon);
  assert.equal(b[25],6,icon+' RGBA');
}
for(const [kind,name] of Object.entries({clear:'sun',rain:'rain',thunder:'thunder',mist:'mist',snow:'snow',ash:'cloud',dust:'wind'})){
  assert.equal(weatherIconUrl(kind),base+name+'.png');
}
assert.equal(weatherIconUrl('clear',true),base+'moon.png');
assert.equal(weatherIconUrl('unknown',true),base+'moon.png');
const html=read('index.html'),modals=read('src/modals.js'),main=read('src/main.js');
for(const name of icons.slice(0,15).filter(name=>name!=='alchemy').concat('dragon','treasure'))assert.ok((html+modals).includes(base+name+'.png'),name);
assert.ok(modals.includes("getWorkshopIconUrl('alchemy')"));
const workshopIcons=[
  'hpPot','mpPot','cultivatePill','breakthroughPill','hpPotBig',
  'mpPotBig','celestialPill','guardTalisman','strikeTalisman','mendTalisman',
  'herb1','herb2','herb3','herb4','herb5','herb6','sand','jade','alchemy','gift'
];
for(const id of workshopIcons){
  const image=fs.readFileSync(new URL(`assets/ui/workshop/${id}.png`,root));
  assert.equal(image.subarray(1,4).toString(),'PNG',id);
  assert.equal(image.readUInt32BE(16),48,id);
  assert.equal(image.readUInt32BE(20),48,id);
  assert.ok(image[25]===6||image.includes(Buffer.from('tRNS')),id+' có alpha');
}
const refinedItems=['frontierSeal','heavenEssence','spiritCore','ascensionShard','hpPotMid'];
const refinedUrls=[
  ...refinedItems.map(id=>getUiIconUrl(id)),
  ...['kim','moc','thuy','hoa','tho'].map(id=>getOrbIconUrl(id)),
  'assets/ui/refined-icons/feedback.png','assets/ui/refined-icons/gift-ticket.png'
];
assert.equal(new Set(refinedUrls).size,12);
for(const url of refinedUrls){
  assert.match(url,/^assets\/ui\/refined-icons\//);
  const icon=fs.readFileSync(new URL(url,root));
  assert.deepEqual([icon.readUInt32BE(16),icon.readUInt32BE(20),icon[25]],[64,64,6],url);
}
const guide=cityNpcIdentity('tea','region_guide_tea','Tuần Du Đạo Nhân');
assert.equal(guide.src,'/assets/npcs-city/tuan-du-dao-nhan.png');
const guideImage=fs.readFileSync(new URL(guide.src.slice(1),root));
assert.deepEqual([guideImage.readUInt32BE(16),guideImage.readUInt32BE(20),guideImage[25]],[80,96,6]);
assert.equal(cityNpcIdentity('tea','region_guide_tea','Tiếp Dẫn Sứ'),null);
assert.equal(cityNpcIdentity('city','region_guide_city','Tiếp Dẫn Sứ').src,'/assets/npcs-city/city-guide.png');
for(const id of ['btn-auto-hunt','btn-auto-farm']){
  assert.match(html,new RegExp('id="'+id+'"[^>]*><img[^>]+><span class="feature-auto-label"'));
}
assert.ok(main.includes("farmBtn.querySelector('.feature-auto-label').textContent"));
assert.ok(main.includes("$('#btn-auto-hunt .feature-auto-label').textContent"));
assert.ok(main.includes('weatherIconUrl(visualWeather.kind,isNight)'));
assert.ok(!main.includes('wIcon.textContent'));
console.log('PASS: icon Menu/HUD, Bách Công, vật phẩm và Linh Châu mới, ảnh riêng Tuần Du Đạo Nhân, thời tiết và trạng thái Auto.');
