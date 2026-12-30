// Isolated real GameWorld execution. No browser session, network or disk saves.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const draws=[],ctx=new Proxy({globalAlpha:1},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='drawImage'?im=>draws.push(im?.src):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',pathname:'/',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class{constructor(){this.complete=true;this.width=this.height=this.naturalWidth=this.naturalHeight=384;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),E=ns('bossEncounter'),A=ns('dungeonAtmosphere'),C=ns('spiritCombat');
const p=S.createDefaultProfile({name:'Boss lab'});p.realmIdx=14;Object.defineProperty(p,'_studioSandbox',{value:true});
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});let count=0;

const R=ns('worldRaid');
for(const key of Object.keys(R.RAID_BOSSES)){
 w.returnToVillage();assert(w.startRaidContest(key));const st=S.computeStats(p);assert(E.enableEncounterParty(w,st));
 const boss=w.enemies.find(e=>e.boss),l=w.trial.worldRaid.ledger;assert.equal(w.trial.encounterParty.members.length,5);
 const old=[p.kills,p.xp,p.nguyenBao,w.drops.length];const h=boss.maxHp;
 w.damageEnemy(boss,1e12,st,true,'encounterAlly:jade');assert.equal(boss.hp,Math.ceil(h*.70));assert.equal(l.entries.jade.damage,h-boss.hp);
 const adds=w.enemies.filter(e=>e.encounterAdd===boss.id);assert.equal(adds.length,2);
 for(const a of adds)w.damageEnemy(a,1e12,st,true,'encounterAlly:tank');assert(l.entries.tank.adds>0);
 const safe=w.terrainField('walk').nearest({x:boss.x+40,y:boss.y},16)||boss;w.player.x=safe.x;w.player.y=safe.y;w.player.invuln=100;
 boss.atkCd=0;boss.cast=null;for(let i=0;i<20&&!boss.cast;i++)w.update(.05);assert(boss.cast?.name.includes(R.RAID_BOSSES[key].skill2),key+' phase2 '+boss.cast?.name);assert(boss.cast.zones.length<=5);
 w.damageEnemy(boss,1e12,st,true);assert.equal(boss._encounter.phase,3);
 for(const a of w.enemies.filter(e=>e.encounterAdd===boss.id&&!e.dead))w.damageEnemy(a,1e12,st,true,'encounterAlly:damage');
 for(let i=0;i<30&&!boss.dead;i++)w.damageEnemy(boss,1e12,st,true,'encounterAlly:crimson');
 assert(boss.dead);assert.equal(w.trial,null);const r=w.worldRaidReport();assert.equal(r.status,'victory');assert.equal(r.totalDamage,h);assert.equal(r.members.reduce((s,m)=>s+m.damage,0),h);
 for(const [k,v] of Object.entries(R.RAID_POOL))assert.equal(Object.values(r.rewards).reduce((s,o)=>s+o[k],0),v);
 assert.deepEqual([p.kills,p.xp,p.nguyenBao,w.drops.length],old);assert.equal(R.finalizeRaid(l),l.result);w.render();count++;
}
assert.equal(count,6);w.returnToVillage();assert(w.startRaidContest('river'));w.trial.timer=.001;w.update(.05);assert.equal(w.worldRaidReport().status,'timeout');assert.equal(Object.keys(w.worldRaidReport().rewards).length,0);
const l=R.createRaidLedger(10000);R.recordRaid(l,'player','damage',5000);R.recordRaid(l,'jade','damage',3000);R.recordRaid(l,'healer','healed',1000);assert.equal(R.recordRaid(l,'crimson','damage',1e9),2000);const r=R.finalizeRaid(l);assert(!r.rewards.tank);assert(r.rewards.healer);assert.equal(R.recordRaid(l,'player','damage',1),0);assert.equal(R.finalizeRaid(l),r);
assert(![...storage.keys()].some(k=>k.includes('save')));console.log('PASS: 6 GameWorld contest variants, phases, actual HP accounting, AI allocation, fixed integer pool, no save/progression, timeout, AFK exclusion.');
