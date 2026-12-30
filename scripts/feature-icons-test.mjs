import assert from 'node:assert/strict';
import fs from 'node:fs';
import {weatherIconUrl} from '../src/featureIcons.js';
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
for(const name of icons.slice(0,15).concat('dragon','treasure'))assert.ok((html+modals).includes(base+name+'.png'),name);
for(const id of ['btn-auto-hunt','btn-auto-farm']){
  assert.match(html,new RegExp('id="'+id+'"[^>]*><img[^>]+><span class="feature-auto-label"'));
}
assert.ok(main.includes("farmBtn.querySelector('.feature-auto-label').textContent"));
assert.ok(main.includes("$('#btn-auto-hunt .feature-auto-label').textContent"));
assert.ok(main.includes('weatherIconUrl(visualWeather.kind,isNight)'));
assert.ok(!main.includes('wIcon.textContent'));
console.log('PASS: 25 ảnh PNG RGBA, 7 trạng thái thời tiết và ngày/đêm, liên kết Menu/HUD, cập nhật nhãn Auto giữ ảnh.');
