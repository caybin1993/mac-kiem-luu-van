import assert from 'node:assert/strict';
import {resolveDisplayLayout as r} from '../src/displayLayout.js';
for(const [w,h] of [[640,200],[667,260],[844,390],[932,430]])for(const p of ['wide','near','landscape'])assert.deepEqual(r(p,w,h),{preferred:p,mobileLandscape:true,effective:'landscape'});
for(const [w,h] of [[360,640],[390,844],[320,568]]){assert.equal(r('wide',w,h).effective,'wide');assert.equal(r('near',w,h).effective,'near');assert.deepEqual(r('landscape',w,h),{preferred:'landscape',mobileLandscape:false,effective:'wide'});}
assert.equal(r('landscape',1280,720).effective,'landscape');assert.equal(r('near',1440,900).effective,'near');assert.equal(r('bad',1440,900).preferred,'wide');
console.log('PASS automatic landscape, portrait restoration and desktop preferences.');
