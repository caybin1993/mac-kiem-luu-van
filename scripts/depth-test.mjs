import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx=new Proxy({}, {get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class {},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),D=ns('cultivationDepth');
const p=S.createDefaultProfile({name:'Depth test'});p.realmIdx=10;p.jade=20000;p.items.herb3=20;p.items.herb4=20;p.items.herb5=20;p.items.herb6=20;p.items.sand=20;
p.lastSeenAt=Date.now()-3600000;S.captureOfflineCultivation(p);const offline=S.getOfflineCultivationGain(p);assert(offline.xp>=1439);S.saveProfile(p);assert.equal(S.getOfflineCultivationGain(p).xp,offline.xp);assert(S.claimOfflineCultivation(p).ok);assert.equal(S.getOfflineCultivationGain(p).xp,0);
const before=S.computeStats(p).cp;assert(D.selectPet(p,'jadeFox').ok);assert(S.computeStats(p).cp>before);for(let i=0;i<25;i++)D.petExperience(p);assert.equal(p.depth.pets.jadeFox.level,2);
const cp=S.computeStats(p).cp;assert(D.awakenBlood(p,'azure').ok);assert(D.levelBlood(p,'azure').ok);assert(S.computeStats(p).cp>cp);const points=D.talentPoints(p);assert(D.levelTalent(p,'strike').ok);assert.equal(D.talentPoints(p),points-1);assert(D.resetTalents(p).ok);assert.equal(D.talentPoints(p),points);
assert(S.brewAlchemy(p,'guardTalisman').ok);const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});assert(S.useBagConsumable(p,'guardTalisman',w).ok);assert(w._guardTalisman>0);assert.equal(p.items.guardTalisman,0);
const old=S.createDefaultProfile();old.realmIdx=0;assert(!D.selectPet(old,'emberKirin').ok);assert(!S.brewAlchemy(old,'guardTalisman').ok);
const a=S.computeStats(p);p.equipment.head={uid:'head',slot:'head',rarityIdx:2,stats:{hp:10}};p.equipment.body={uid:'body',slot:'body',rarityIdx:2,stats:{hp:10}};const b=S.computeStats(p);p.equipment.body.rarityIdx=1;const c=S.computeStats(p);assert(b.cp>c.cp&&b.atk>c.atk);
w.startDungeon('normal');const base=w.enemies[0].maxHp;w.trial=null;w.startDungeon('elite');assert(w.enemies[0].maxHp>base);const j=p.jade,gold=p.nguyenBao||0;
for(let wave=0;wave<3;wave++){for(let round=0;round<6&&w.trial&&w.enemies.length;round++){for(const e of w.enemies.slice())w.damageEnemy(e,1e9,S.computeStats(p),true);if(w.enemies.length)w.update(.05);}if(wave<2)for(let i=0;i<40;i++)w.update(.05);}
assert.equal(w.trial,null);assert.equal(p.jade,j,'dungeon no longer awards Linh Ngọc');assert.equal(p.nguyenBao,gold+320);assert.equal(p.depth.dungeonClears.elite,1);
S.saveProfile(p);const loaded=S.loadProfile();assert.equal(loaded.depth.activePet,'jadeFox');assert.equal(loaded.depth.bloodlines.azure,2);assert.equal(loaded.depth.dungeonClears.elite,1);
console.log('PASS: offline escrow, CP set bonus, pet XP, bloodline, talent, crafting, talisman effect, elite dungeon, save migration');

const accA=S.createDefaultProfile({name:'Account A'});accA.cloudOwnerUid='alice';accA.cloudRevision=2;S.saveProfile(accA);const accB=S.createDefaultProfile({name:'Account B'});accB.cloudOwnerUid='bob';accB.cloudRevision=1;S.saveProfile(accB);assert.equal(S.loadAccountLocalProfile('alice').name,'Account A');assert.equal(S.loadAccountLocalProfile('bob').cloudRevision,1);assert.equal(S.loadAccountLocalProfile('unknown'),null);
const arena=ns('arena');accA.arena.arenaPoints=100;assert(arena.buyArenaReward(accA,'gear_box').ok);const prize=accA.bag.at(-1);assert(ns('data').GEAR_SLOTS.some(s=>s.id===prize.slot));assert(S.gearEligible(accA,prize));console.log('PASS: separate account snapshots, valid arena reward gear schema');
