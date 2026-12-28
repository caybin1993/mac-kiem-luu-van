import assert from 'node:assert/strict';
import {minimapProjection,syncHudRadar} from '../src/minimapProjection.js';
const canvas={width:110,height:62,dataset:{shape:'overview'}};
syncHudRadar(canvas);assert.deepEqual(canvas,{width:112,height:112,dataset:{shape:'round'}});
syncHudRadar(canvas);assert.equal(canvas.dataset.shape,'round');
for(const zone of [{w:2000,h:1600},{w:700,h:2400},{w:1200,h:1200}]){
  for(const player of [{x:0,y:0},{x:zone.w,y:zone.h},{x:zone.w*.23,y:zone.h*.77}]){
    const p=minimapProjection(zone,player,112,112,true);
    assert(Math.abs(p.x+player.x*p.w/zone.w-56)<1e-8);
    assert(Math.abs(p.y+player.y*p.h/zone.h-56)<1e-8);
    assert(Math.abs(p.w/p.h-zone.w/zone.h)<1e-8);
    assert(Object.values(p).every(Number.isFinite));
    assert.deepEqual(minimapProjection(zone,player,110,62,false),{x:0,y:0,w:110,h:62});
  }
}
console.log('PASS circle player-centred at boundaries, isotropic map scale, rectangular overview unchanged.');
