import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { BASE_MONSTER_ARCHETYPES, EXTRA_ZONE_MONSTERS } from '../src/extraMonsters.js';
import { exactMonsterArtKey } from '../src/archetypeSprites.js';
import { EXTRA_MONSTER_PORTRAITS } from '../src/monsterPortraitManifest.js';

const declaredKeys = [
  ...Object.values(BASE_MONSTER_ARCHETYPES).map(row => row[2]),
  ...Object.values(EXTRA_ZONE_MONSTERS).flat().map(row => row[8])
];
for (const id of declaredKeys) assert.equal(exactMonsterArtKey({customAssetKey:id}), id);
for (const kind of ['jadeMantis','reedSerpent','lanternSpirit','bambooOwl']) {
  assert(EXTRA_MONSTER_PORTRAITS.includes(exactMonsterArtKey({kind})), kind);
}
const seen = new Set();
for (const id of EXTRA_MONSTER_PORTRAITS) {
  const bytes = readFileSync(new URL('../assets/monsters/'+id+'.png',import.meta.url));
  assert.equal(bytes.readUInt32BE(16),48,id);
  assert.equal(bytes.readUInt32BE(20),48,id);
  assert.equal(bytes[25],6,id);
  const pixels = inflateSync(bytes.subarray(41,41+bytes.readUInt32BE(33)));
  let solid = 0;
  for(let y=0;y<48;y++) for(let x=0;x<48;x++){
    const alpha = pixels[y*193+x*4+4];
    assert(alpha===0||alpha===255,id);
    if(alpha)solid++;
    if(x===0||y===0||x===47||y===47)assert.equal(alpha,0,id);
  }
  assert(solid>=180 && solid<1500,id);
  const signature=pixels.toString('base64');
  assert(!seen.has(signature), id);
  seen.add(signature);
}
console.log('Đạt kiểm thử '+seen.size+' sprite yêu quái riêng.');
