import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ZONES} from '../src/data.js';
import {monsterArtKey,CUSTOM_MONSTER_FILES} from '../src/archetypeSprites.js';
import {BOSS_SKILL_STYLES,legacyBossCast} from '../src/legacyBossSkills.js';
import {threatHits} from '../src/spiritCombat.js';
const spawns=Object.values(ZONES).flatMap(z=>z.spawns||[]).filter(s=>s.customAssetKey);
for(const s of spawns){const key=monsterArtKey(s);assert(key,s.customAssetKey);assert(CUSTOM_MONSTER_FILES.has(key));const b=fs.readFileSync('assets/monsters/'+key+'.png');assert.equal(b[25],6);assert(b.readUInt32BE(16)<=512&&b.readUInt32BE(20)<=512);}
let count=0;
for(const z of Object.values(ZONES))for(const s of z.spawns||[]){if(!BOSS_SKILL_STYLES[s.customAssetKey])continue;const e={...s,x:400,y:400,phase:1};const p={x:600,y:600};const base={x:p.x,y:p.y,total:.8,left:.8,power:1.25};const a=legacyBossCast(z,e,p,base),b=legacyBossCast(z,e,p,base);assert(a.legacyBoss&&a.name!==b.name&&a.spiritStyle!==b.spiritStyle);assert.equal(a.power,base.power);assert(a.zones.length<=3&&threatHits(a,p.x,p.y));e.phase=2;const c=legacyBossCast(z,e,p,base);assert(c.zones.length>=a.zones.length);assert(c.zones.every(t=>t.x>=0&&t.x<=z.w&&t.y>=0&&t.y<=z.h));count++;}
assert.equal(count,10);
const rules=fs.readFileSync('firestore.rules','utf8');assert.equal((rules.match(/service cloud\.firestore/g)||[]).length,1);assert.match(rules,/match \/world_chat\/\{id\} \{ allow read, update, delete: if isAdmin\(\)/);assert.match(rules,/owner==uid\(\) \|\| owner==request\.resource\.data\.targetUid/);assert.match(rules,/d.uid==uid\(\) && d.kind=='player'/);
console.log('PASS:',spawns.length,'monster variants,',CUSTOM_MONSTER_FILES.size,'authored PNGs,',count,'boss skill sets; scoped rules static checks');
