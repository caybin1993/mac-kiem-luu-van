// Isolated real GameWorld execution. No browser session, network or disk saves.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const draws=[],ctx=new Proxy({globalAlpha:1},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='drawImage'?im=>draws.push(im?.src):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class{constructor(){this.complete=true;this.width=this.height=this.naturalWidth=this.naturalHeight=384;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),E=ns('bossEncounter'),A=ns('dungeonAtmosphere'),C=ns('spiritCombat');
const p=S.createDefaultProfile({name:'Boss lab'});p.realmIdx=14;Object.defineProperty(p,'_studioSandbox',{value:true});
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});let count=0;
for(const key of Object.keys(E.BOSS_ENCOUNTERS)){
 w.returnToVillage();assert(A.startTrialPreview(w,key,{floor:3}));if(w.trial.mode==='dungeon'){w.trial.wave=2;w.spawnDungeonWave();}
 const boss=w.enemies.find(e=>e.boss),st=S.computeStats(p);assert(boss);assert.equal(w.bossEncounterReport().phase,1);
 const initialKills=p.kills,initialXp=p.xp,initialGold=p.nguyenBao,initialDrops=w.drops.length;
 w.damageEnemy(boss,1e12,st,true);assert.equal(boss.hp,Math.ceil(boss.maxHp*.70));assert.equal(w.bossEncounterReport().phase,2);assert.equal(boss._encounter.guard,100);
 const adds=w.enemies.filter(e=>e.encounterAdd===boss.id);assert.equal(adds.length,E.BOSS_ENCOUNTERS[key].adds);
 for(const e of adds)w.damageEnemy(e,1e12,st,true);
 assert.equal(p.kills,initialKills);assert.equal(p.xp,initialXp);assert.equal(p.nguyenBao,initialGold);assert.equal(w.drops.length,initialDrops);assert.equal(boss._encounter.guard,0);
 const safe=w.terrainField('walk').nearest({x:boss.x+40,y:boss.y},16)||boss;w.player.x=safe.x;w.player.y=safe.y;w.player.invuln=100;boss.atkCd=0;boss.cast=null;for(let i=0;i<20&&!boss.cast;i++)w.update(.05);assert(boss.cast?.encounter,JSON.stringify({key,boss:{x:boss.x,y:boss.y,atkCd:boss.atkCd,cast:boss.cast},player:{x:w.player.x,y:w.player.y,hp:w.player.hp},zone:w.zone.id}));assert(boss.cast.zones.length<=5);assert(boss.cast.total>=1.4);
 // Strike at the exact gate, without skipping enrage.
 w.damageEnemy(boss,1e12,st,true);assert.equal(boss.hp,Math.ceil(boss.maxHp*.35));assert.equal(boss._encounter.phase,3);assert.equal(w.dungeonAtmosphereFrame().stage,'rage');
 assert(E.enableEncounterParty(w,st));const team=w.trial.encounterParty;assert.equal(team.members.length,3);assert(E.encounterPartyOrder(w,'guard'));
 const tank=team.members[0];tank.x=boss.x+50;tank.y=boss.y;assert.equal(E.encounterTaunt(w,boss,w.player),tank);
 boss.cast=null;boss.atkCd=0;for(let i=0;i<20&&!boss.cast;i++)w.update(.05);assert(boss.cast?.encounter,key+' rage cast');assert(C.threatHits(boss.cast,tank.x,tank.y,20)||boss.cast.zones.length>0);
 w.render();
 // No additional drops or progression from the temporary reinforcements.
 for(const e of w.enemies.filter(e=>e.encounterAdd===boss.id&&!e.dead))w.damageEnemy(e,1e12,st,true);
 assert.equal(p.kills,initialKills);assert.equal(p.xp,initialXp);
 for(let i=0;i<30&&!boss.dead;i++)w.damageEnemy(boss,1e12,st,true);assert(boss.dead);assert(!w.enemies.some(e=>e.encounterAdd===boss.id&&!e.dead));
 if(key==='thunder'){assert(w.trial.clearDelay>0);assert.equal(p.kills,initialKills);assert.equal(p.xp,initialXp);for(let i=0;i<50;i++)w.update(.05);}
 assert.equal(w.trial,null);count++;
}
assert.equal(count,6);assert(![...storage.keys()].some(k=>k.includes('save')),'sandbox must not write save');
console.log('PASS: '+count+' actual GameWorld trial Bosses, no phase skipping, reinforcements no loot/XP/kills, guard break, enrage atmosphere, solo-to-AI, rendering and victory cleanup.');
