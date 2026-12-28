import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getMap,allMapIds,buildRuntimeMap,copy,validateProject,LOCKED_MAPS} from '../src/studioWorldModel.js';
import {validateRuntimeTerrain} from '../src/studioTerrainValidation.js';
import {CollisionField} from '../src/collision.js';
import {GameWorld} from '../src/world.js';
import {gameAssets} from '../src/assets.js';

const state=JSON.parse(await fs.readFile('.studio-data/world.json','utf8'));
const p=copy(state.draft),changes=[];
const savedAssets={ready:gameAssets.ready,maps:gameAssets.maps};
gameAssets.ready=true;gameAssets.maps={city:{},town:{}};
const fields=new Map();
for(const id of allMapIds(p)){
 const rt=buildRuntimeMap(getMap(p,id),p),h={};
 GameWorld.prototype.buildObstacles.call(h,rt);
 fields.set(id,new CollisionField(rt,h.obstacles));
}
const field=id=>fields.get(id),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const map=id=>getMap(p,id),edit=id=>{
 assert(!LOCKED_MAPS.has(id),'Protected map '+id);
 return p.maps[id]??=(copy(map(id)));
};
// Integer coordinates with extra clearance, never land inside a trigger.
function near(id,origin,{gate=null,min=0,max=384,avoid=[]}={}){
 const f=field(id),m=map(id);
 const accept=q=>f.free(q,20)&&m.portals.every(g=>dist(q,g)>=60)&&avoid.every(a=>dist(q,a)>=75)&&(!gate||dist(q,gate)>=min&&f.clear(q,gate));
 let best=null,bestD=Infinity;
 for(let r=0;r<=max;r+=4){
  const count=r?Math.max(16,Math.ceil(2*Math.PI*r/8)):1;
  for(let i=0;i<count;i++){
   const a=i*2*Math.PI/count,q={x:Math.round(origin.x+r*Math.cos(a)),y:Math.round(origin.y+r*Math.sin(a))};
   const d=dist(q,origin);if(d<bestD&&accept(q)){best=q;bestD=d;}
  }
  if(best&&r>bestD+3)break;
 }
 assert(best,'No safe point: '+id+' '+JSON.stringify(origin));return best;
}
function restorePortal(source,target,portalId,label){
 const out=map(source).portals.find(q=>q.target===target);
 assert(out);
 if(map(target).portals.some(q=>q.target===source))return;
 const arrival={x:out.tx,y:out.ty},f=field(target);
 const gate=near(target,{x:arrival.x+110,y:arrival.y},{avoid:[arrival,...map(target).npcs]});
 assert(f.clear(arrival,gate),'Return gate is not accessible from landing: '+target);
 const back=near(source,{x:out.x+(out.x<map(source).w/2?120:-120),y:out.y},{gate:out,min:65});
 edit(target).portals.push({editorId:portalId,target:source,label,...gate,tx:back.x,ty:back.y});
 changes.push({type:'return',map:target,target:source,gate,arrival:back});
}
restorePortal('van_moc_khe','dewGrove','repair-return-van-moc','Vân Mộc Khê →');
restorePortal('nineHeavens','heavenIsle','repair-return-nine-heavens','Cửu Tiêu Lăng Vân Đài →');

for(const id of allMapIds(p)){
 const m=map(id),f=field(id);
 if(!f.free(m.spawn)){
  const q=near(id,m.spawn);
  changes.push({type:'spawn',map:id,from:m.spawn,to:q});edit(id).spawn=q;
 }
 for(const g of m.portals){
  const pt={x:g.tx,y:g.ty},dest=map(g.target),df=field(g.target);
  assert(df,'Missing destination '+g.target);
  const reverse=dest.portals.find(r=>r.target===id);
  // Two Vụ Trà Bình links still use arrival coordinates of its previous map.
  const staleTea=g.target==='tea'&&['sakura','frost'].includes(id)&&reverse&&dist(pt,reverse)>500;
  if(df.free(pt)&&!staleTea)continue;
  let q;
  if(staleTea){
   const origin={x:reverse.x+(reverse.x>dest.w/2?-120:0),y:reverse.y+(reverse.y<dest.h/2?120:0)};
   q=near(g.target,origin,{gate:reverse,min:65});
  }else {
   // Preserve the previous point whenever possible; if the nearest legal spot
   // is separated from the local return gate, prefer the gate-side corridor.
   try{q=reverse&&dist(pt,reverse)<420?near(g.target,pt,{gate:reverse,min:65}):near(g.target,pt);}
   catch{q=near(g.target,pt);}
  }
  changes.push({type:'arrival',map:id,portal:g.editorId,target:g.target,from:pt,to:q});
  Object.assign(edit(id).portals.find(v=>v.editorId===g.editorId),{tx:q.x,ty:q.y});
 }
}
// Restore the pre-update quest guide lost when Vụ Trà Bình was resized.
// Reuse the original ID/dialogue; do not regenerate quests or change rewards.
if(!map('tea').npcs.some(n=>n.id==='region_guide_tea')){
 const template=state.history.map(h=>h.project&&getMap(h.project,'tea')?.npcs.find(n=>n.id==='region_guide_tea')).find(Boolean);
 assert(template&&p.content.dialogues[template.dialogueId],'Missing original quest NPC/dialogue');
 const t=map('tea'),pos=near('tea',{x:t.spawn.x+100,y:t.spawn.y},{avoid:t.npcs});
 edit('tea').npcs.push({...copy(template),...pos});
 changes.push({type:'npc',map:'tea',id:template.id,to:pos});
}
for(const id of allMapIds(p)){
 const m=map(id),f=field(id);
 assert(f.free(m.spawn),id+' spawn');
 for(const g of m.portals){assert(f.free(g),id+' gate '+g.label);assert(field(g.target).free({x:g.tx,y:g.ty}),id+' arrival '+g.label);}
}
gameAssets.ready=savedAssets.ready;gameAssets.maps=savedAssets.maps;
assert.deepEqual(validateProject(p),{errors:[],warnings:[]});
assert.deepEqual(validateRuntimeTerrain(p,{server:true}),[]);
assert.deepEqual(p.combat,state.draft.combat,'VFX/skills/monsters untouched');
assert.deepEqual(p.content,state.draft.content,'quests/rewards/content untouched');
for(const id of allMapIds(p)){
 const before=getMap(state.draft,id),after=map(id);
 for(const k of ['spawnRules','loot','balance','resources','colliders','decorations','w','h','background'])assert.deepEqual(after[k],before[k],id+' '+k);
}
console.log(JSON.stringify({revision:state.revision,changes},null,2));
if(process.argv.includes('--apply')&&changes.length){
 const base='http://127.0.0.1:5280/api/studio/';
 const active=await (await fetch(base+'state')).json();
 assert.equal(active.revision,state.revision);
 assert.deepEqual(active.draft,state.draft);
 const dir='.studio-data/antigravity-repair-rev'+state.revision;
 await fs.mkdir(dir,{recursive:true});
 await fs.writeFile(dir+'/world.json',JSON.stringify(state,null,2),{flag:'wx'});
 const response=await fetch(base+'draft',{method:'POST',headers:{'Content-Type':'application/json','X-MKLV-Studio':'1'},body:JSON.stringify({revision:state.revision,project:p})});
 const result=await response.json();assert(response.ok,JSON.stringify(result));
 assert.equal(result.revision,state.revision+1);assert.equal(result.releaseRevision,state.releaseRevision);
 assert.deepEqual(result.released,state.released);assert.deepEqual(result.draft,p);
 const audit=await (await fetch(base+'audit')).json();assert.deepEqual(audit.errors,[]);assert.deepEqual(audit.warnings,[]);
 console.log('PASS saved draft '+result.revision+'; release '+result.releaseRevision+' untouched; audit 0/0.');
}
