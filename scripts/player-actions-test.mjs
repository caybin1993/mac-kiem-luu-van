import fs from 'node:fs';
import assert from 'node:assert/strict';
import {PLAYER_ACTION_ATLASES,playerActionPack,selectPlayerAction} from '../src/playerActions.js';
import {STARTER_CHARACTERS} from '../src/starterCharacters.js';
const ids=[];
for(const atlas of PLAYER_ACTION_ATLASES){
  const png=fs.readFileSync(atlas.file);
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),800);
  assert.equal(png.readUInt32BE(20),320);
  assert.equal(png[25],6,'RGBA PNG required');
  atlas.ids.forEach((id,row)=>{
    ids.push(id);
    const img={width:800,height:320};
    const p=playerActionPack(img,row,({col,row})=>({id,col,row}));
    assert.equal(p.meditate.length,2);
    assert.deepEqual([p.meditate[0].col,p.meditate[1].col,p.hurt.col,p.collapse.col,p.prone.col],[0,1,2,3,4]);
    assert.equal(p.prone.row,row);
    assert.equal(selectPlayerAction(p,{meditating:true,walkPhase:0}).frame,p.meditate[0]);
    assert.equal(selectPlayerAction(p,{meditating:true,walkPhase:3,facing:-1}).frame,p.meditate[1]);
    assert.equal(selectPlayerAction(p,{meditating:true,facing:-1}).flip,1);
    assert.equal(selectPlayerAction(p,{hitFlash:true,meditating:true,facing:-1}).frame,p.hurt);
    assert.equal(selectPlayerAction(p,{hitFlash:true,facing:-1}).flip,-1);
    assert.equal(selectPlayerAction(p,{defeatProgress:.1,hitFlash:true}).frame,p.hurt);
    assert.equal(selectPlayerAction(p,{defeatProgress:.3}).frame,p.collapse);
    assert.equal(selectPlayerAction(p,{defeatProgress:.55}).frame,p.prone);
    assert(selectPlayerAction(p,{defeatProgress:.95}).opacity<1);
    assert.equal(selectPlayerAction(p,{attacking:.4,meditating:true}),null);
    assert.equal(selectPlayerAction(p,{}),null);
  });
}
assert.deepEqual(ids.sort(),STARTER_CHARACTERS.map(x=>x.id).sort());
assert.equal(playerActionPack(null,0,()=>{}),null);
assert.equal(selectPlayerAction(null,{meditating:true}),null);
console.log('PASS: 6 characters, 30 RGBA cells, 2 meditation phases, hurt/collapse/prone, fade, flipX, legacy fallback');
