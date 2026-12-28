import assert from 'node:assert/strict';
import fs from 'node:fs';
import {landscapeNoticeBounds} from '../src/landscapeHudLayout.js';
import {positionGearPrompt} from '../src/gearPromptUI.js';
import {positionPowerGain} from '../src/combatFeedbackUI.js';

const box=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
const area={clientWidth:844,clientHeight:390,getBoundingClientRect:()=>box(30,12,844,390),closest:()=>({dataset:{display:'landscape'}})};
const elements=new Map();const put=(id,b)=>elements.set(id,{getBoundingClientRect:()=>b});
put('#quest-banner-row',box(251,16,365,25));put('#field-feature-nav',box(251,352,365,46));
put('#hud-top',box(30,12,844,35));put('#hud-bottom',box(30,350,844,52));
area.querySelector=id=>elements.get(id)||null;
let b=landscapeNoticeBounds(area);
assert.deepEqual(b,{top:34,bottom:335,x:404,width:365});
const el=()=>({closest:()=>area,style:{setProperty(k,v){this[k]=v;},getPropertyValue(k){return this[k];}}});
const gear=el(),power=el();
positionGearPrompt(gear);positionPowerGain(power);
assert.equal(gear.style['--equip-top'],'34px');assert.equal(gear.style['--equip-x'],'466px');
assert.equal(gear.style['--equip-lane'],'357px');assert.equal(gear.style['--equip-max-height'],'238px');
assert.equal(power.style['--power-gain-top'],'34px');assert.equal(power.style['--power-gain-x'],'404px');
// Có boss và toast: nội dung nằm dưới HUD thực, không đè thanh điều hướng.
put('#boss-status',box(251,42,365,21));put('#power-gain-toast',box(324,69,226,58));
positionGearPrompt(gear);assert.equal(gear.style['--equip-top'],'119px');assert.equal(gear.style['--equip-max-height'],'216px');
// Màn cực thấp: thân vẫn cuộn, không kéo dài quá khoảng trống tính toán.
area.clientWidth=640;area.clientHeight=200;area.getBoundingClientRect=()=>box(30,12,640,200);
elements.delete('#boss-status');elements.delete('#power-gain-toast');
put('#quest-banner-row',box(180,16,300,25));put('#field-feature-nav',box(180,172,300,34));
positionGearPrompt(gear);assert.equal(gear.style['--equip-max-height'],'121px');assert.equal(gear.style['--equip-x'],'329px');
const main=fs.readFileSync('src/main.js','utf8'),preview=fs.readFileSync('scripts/hud-preview.js','utf8'),css=fs.readFileSync('styles/landscape-hud-compact.css','utf8');
assert(main.includes("syncHudRadar($('#mini-canvas'))")&&preview.includes('syncHudRadar(m)'));
assert(css.includes('#field-feature-nav')&&css.includes('#btn-auto-farm.active')&&css.includes('#btn-skill-edit'));
console.log('PASS: radar thống nhất, dải thông báo ngang theo HUD thực, hàng chờ trang bị và lực chiến không tràn dock, màn ngắn.');
