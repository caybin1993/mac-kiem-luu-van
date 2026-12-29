// Used by editor AND local publication endpoint: validate against actual engine masks.
import {BASE,fromBase,getMap,allMapIds,buildRuntimeMap} from './studioWorldModel.js';
import {GameWorld} from './world.js';
import {CollisionField} from './collision.js';
import {gameAssets} from './assets.js';
import {hasLandscape,bossArena} from './seamlessTerrain.js';
import {Navigator} from './navigation.js';
export function validateRuntimeTerrain(project,{server=false}={}){
 const errors=[],fields=new Map(),oldFields=new Map();
 const worldZones=Object.fromEntries(allMapIds(project).map(id=>[id,getMap(project,id)]));
 const prevReady=gameAssets.ready,prevMaps=gameAssets.maps;
 // The original city and town art files ship with the project. The server uses
 // their authored footprints without instantiating a browser image.
 if(server){gameAssets.ready=true;gameAssets.maps={city:{},town:{}};}
 const getField=(id,old=false)=>{const cache=old?oldFields:fields;if(cache.has(id))return cache.get(id);const z=old?BASE[id]:getMap(project,id);if(!z)return null;const rt=old?z:buildRuntimeMap(z,project),holder={};GameWorld.prototype.buildObstacles.call(holder,rt,old?BASE:worldZones);const f=new CollisionField(rt,holder.obstacles,'walk');cache.set(id,f);return f;};
 try{
  for(const [id,z] of Object.entries(project.maps)){
   const old=Object.hasOwn(BASE,id)?fromBase(id):null,f=getField(id),before=getField(id,true);
   const point=(p,previous,name)=>{if(!f.free(p)&&(!previous||previous.x!==p.x||previous.y!==p.y||before?.free(p)))errors.push(id+': '+name+' bị chặn.');};
   point(z.spawn,old?.spawn,'Điểm xuất hiện');
   for(const p of z.portals)point(p,old?.portals.find(a=>a.editorId===p.editorId),'Cổng '+p.label);
   for(const n of z.npcs)point(n,old?.npcs.find(a=>a.editorId===n.editorId),'NPC '+n.name);
   for(const r of z.resources.filter(r=>r.kind==='herb'))point(r,old?.resources.find(a=>a.editorId===r.editorId),'Điểm linh thảo');
   const rt=buildRuntimeMap(z,project),arena=bossArena(rt);
   if(arena&&hasLandscape(rt)){
    if(!f.free(arena,22))errors.push(id+': tâm khu Boss bị chặn.');
    else if(!new Navigator(rt,f.source,'walk',f).plan(rt.spawn,arena).length)errors.push(id+': không có đường đi bộ đến khu Boss.');
   }
  }
  // Check newly authored arrivals into both changed and untouched maps, as well
  // as old arrivals whose previously legal ground became blocked by edits.
  for(const id of allMapIds(project)){const z=getMap(project,id),old=Object.hasOwn(BASE,id)?fromBase(id):null;if(!z)continue;
   for(const p of z.portals){if(!project.maps[id]&&!project.maps[p.target])continue;const previous=old?.portals.find(q=>q.editorId===p.editorId),q={x:p.tx,y:p.ty},f=getField(p.target),b=getField(p.target,true);if(f&&!f.free(q)&&(!previous||previous.target!==p.target||previous.tx!==p.tx||previous.ty!==p.ty||b?.free(q)))errors.push(id+': Điểm đến cổng '+p.label+' bị chặn trong '+p.target+'.');}
  }
 }finally{if(server){gameAssets.ready=prevReady;gameAssets.maps=prevMaps;}}
 return errors;
}

