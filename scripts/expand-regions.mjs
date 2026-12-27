import fs from 'node:fs';
import {expandRegions,regionSummary} from '../src/studioRegions.js';
import {buildRuntimeMap,validateProject} from '../src/studioWorldModel.js';
import {validateRuntimeTerrain} from '../src/studioTerrainValidation.js';
import {GameWorld} from '../src/world.js';
import {CollisionField} from '../src/collision.js';
import {gameAssets} from '../src/assets.js';
const file=new URL('../.studio-data/world.json',import.meta.url);
const state=JSON.parse(fs.readFileSync(file,'utf8'));
gameAssets.ready=true;gameAssets.maps={city:{},town:{}};
function place(m,p){
 const z=buildRuntimeMap(m,p),holder={};GameWorld.prototype.buildObstacles.call(holder,z);
 const f=new CollisionField(z,holder.obstacles,'walk');
 const origin=f.nearest(m.spawn)||m.spawn;const around=[...m.npcs,...m.portals,...m.resources];
 for(const r of [100,140,180,220,260,320,400,500])for(let i=0;i<16;i++){
  const a=i*Math.PI/8,x=Math.round(origin.x+Math.cos(a)*r),y=Math.round(origin.y+Math.sin(a)*r),pt={x,y};
  if(!f.free(pt)||around.some(n=>Math.hypot(n.x-x,n.y-y)<74))continue;
  if(!Array.from({length:10},(_,j)=>({x:origin.x+(x-origin.x)*(j+1)/10,y:origin.y+(y-origin.y)*(j+1)/10})).every(q=>f.free(q)))continue;
  return pt;
 }
}
const p=expandRegions(state.draft,place);
const v=validateProject(p);if(!v.errors.length)v.errors.push(...validateRuntimeTerrain(p,{server:true}));
console.log(JSON.stringify(v,null,2));if(v.errors.length)process.exit(1);
const summary=regionSummary(p);console.log(JSON.stringify({maps:summary.length,quests:Object.keys(p.content.quests).length,npcs:summary.flatMap(m=>m.npcs).filter(n=>n.dialogueId).length,dialogues:Object.keys(p.content.dialogues).length,loot:summary.filter(m=>m.loot).length,bosses:summary.reduce((n,m)=>n+m.monsters.filter(s=>s.boss).length,0),customMonsters:Object.keys(p.combat.monsters).length},null,2));
if(process.argv.includes('--save')){
 const res=await fetch('http://127.0.0.1:5280/api/studio/draft',{method:'POST',headers:{'Content-Type':'application/json','x-mklv-studio':'1'},body:JSON.stringify({project:p,revision:state.revision})});if(!res.ok)throw Error(await res.text());console.log('saved revision', (await res.json()).revision);
}
