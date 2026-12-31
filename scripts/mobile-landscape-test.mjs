import assert from 'node:assert/strict';
import {mobileVisibleSize,resolveDisplayLayout as r} from '../src/displayLayout.js';
for(const [w,h] of [[640,200],[667,260],[844,390],[932,430]])for(const p of ['wide','near','landscape'])assert.deepEqual(r(p,w,h),{preferred:p,mobileLandscape:true,effective:'landscape'});
for(const [w,h] of [[360,640],[390,844],[320,568]]){assert.equal(r('wide',w,h).effective,'wide');assert.equal(r('near',w,h).effective,'near');assert.deepEqual(r('landscape',w,h),{preferred:'landscape',mobileLandscape:false,effective:'wide'});}
assert.equal(r('landscape',1280,720).effective,'landscape');assert.equal(r('near',1440,900).effective,'near');assert.equal(r('bad',1440,900).preferred,'wide');
assert.deepEqual(mobileVisibleSize(390,914,{width:390,height:843.67,scale:1}),{width:390,height:843});
assert.deepEqual(mobileVisibleSize(844,390,{width:824,height:378}),{width:824,height:378});
assert.deepEqual(mobileVisibleSize(390,844,{width:844,height:390,scale:2}),{width:390,height:844});
assert.deepEqual(mobileVisibleSize(390,844,{width:0,height:0}),{width:390,height:844});
console.log('PASS automatic landscape, portrait restoration and desktop preferences.');
