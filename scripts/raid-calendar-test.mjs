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


const R=ns('worldRaid'),D=ns('data'),H=ns('worldHierarchy');
const L=ns('raidCalendar');
const day='2026-12-30',s=L.newRaidCalendar(),date=Date.parse(day+'T00:00:00+07:00');assert.equal(L.raidSchedule(date).length,16);assert.equal(new Set(L.RAID_EVENT_DEFS.map(d=>d.realm)).size,4);
for(const def of L.RAID_EVENT_DEFS){
 const id=day+'/'+def.id,e=L.occurrence(id);assert(D.ZONES[e.map]&&!D.ZONES[e.map].safe);assert.equal(H.worldGroup(D.ZONES[e.map]).realm,e.realm);
 assert.equal(L.raidEventStatus(e,e.checkin-1),'upcoming');assert.equal(L.raidEventStatus(e,e.checkin),'checkin');assert.equal(L.raidEventStatus(e,e.start),'open');assert.equal(L.raidEventStatus(e,e.end),'closed');assert.equal(L.checkInRaid(s,id,e.minRealm-1,'sword',e.checkin),false);
 assert(!L.beginRaidEvent(s,id,e.start));assert(L.checkInRaid(s,id,14,'sword',e.checkin));assert(!L.beginRaidEvent(s,id,e.start-1));assert(L.beginRaidEvent(s,id,e.start));assert(!L.beginRaidEvent(s,id,e.start));w.returnToVillage();assert(w.startRaidContest(e.boss,e.map),JSON.stringify({boss:e.boss,map:e.map,trial:w.trial,zone:w.zone.id,profile:p._studioSandbox}));assert.equal(w.zone.id,e.map);
 const st=S.computeStats(p);assert(E.enableEncounterParty(w,st));const b=w.enemies.find(e=>e.boss);assert(b);assert(w.terrainField('walk').free({x:b.x,y:b.y},22),e.map+' boss ground');assert(w.terrainField('walk').free(w.player,14),e.map+' player ground');
 const old=[p.xp,p.kills,p.nguyenBao,w.drops.length];w.damageEnemy(b,1e12,st,true);for(const a of w.enemies.filter(a=>a.encounterAdd===b.id&&!a.dead))w.damageEnemy(a,1e12,st,true);w.damageEnemy(b,1e12,st,true);for(const a of w.enemies.filter(a=>a.encounterAdd===b.id&&!a.dead))w.damageEnemy(a,1e12,st,true);for(let i=0;i<30&&!b.dead;i++)w.damageEnemy(b,1e12,st,true);assert(b.dead);assert.deepEqual([p.xp,p.kills,p.nguyenBao,w.drops.length],old);
 const r=w.worldRaidReport(),before=s.tokens,z=L.settleRaidEvent(s,id,r);assert(z.tokens>0);assert.equal(s.tokens,before+z.tokens);assert(!L.settleRaidEvent(s,id,r));assert(!L.checkInRaid(s,id,14,'sword',e.start));count++;
}
assert.equal(count,8);const spent=s.tokens;assert(L.exchangeRaidToken(s,'weapon',date));assert.equal(s.tokens,spent-10);assert.equal(s.inventory.weapon,1);assert(!L.exchangeRaidToken(s,'weapon',date));assert(L.exchangeRaidToken(s,'weapon',date+86400000));assert.equal(s.inventory.weapon,2);
const timeout=L.newRaidCalendar(),e=L.occurrence(day+'/han-nguyet');assert(L.checkInRaid(timeout,e.occurrenceId,14,'sword',e.start));assert(L.beginRaidEvent(timeout,e.occurrenceId,e.start));assert.equal(L.settleRaidEvent(timeout,e.occurrenceId,{status:'timeout'}).tokens,0);assert.equal(timeout.tokens,0);assert(!L.exchangeRaidToken(timeout,'set',date));assert(!L.occurrence('2026-02-30/han-nguyet'));
assert(![...storage.keys()].some(k=>k.includes('save')));console.log('PASS: 8 scheduled GameWorld maps (4 realms), boundaries UTC+7, party check-in, gate/replay, actual victory, fixed token settlement, daily shop limits and no save.');


