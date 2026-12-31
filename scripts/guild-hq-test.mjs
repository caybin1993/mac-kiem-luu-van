// GameWorld + isolated Studio session tests. No live accounts or network.
import fs from 'node:fs';import {pathToFileURL} from 'node:url';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';
const ctx=new Proxy({globalAlpha:1},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):['createLinearGradient','createRadialGradient'].includes(k)?()=>({addColorStop(){}}):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,URL,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',pathname:'/',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage,Image:class{constructor(){this.complete=true;this.width=this.height=this.naturalWidth=this.naturalHeight=384;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file,initializeImportMeta(meta){meta.url=pathToFileURL(file).href;}});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),E=ns('bossEncounter'),T=ns('sectWar'),G=ns('guildStudio'),R=ns('sect'),date=Date.parse('2026-12-30T00:00:00+07:00');

const H=ns('guildHeadquarters'),M=ns('studioWorldModel'),D=ns('data'),A=ns('guildHeadquartersArt'),N=ns('navigation');
const originalCount=Object.keys(D.ZONES).length,m=H.buildGuildHQMap('Tong Dan');const assets=new Set(m.decorations.map(d=>d.asset).filter(f=>fs.existsSync(f)));const project={schemaVersion:1,maps:{[m.id]:m}};const v=M.validateProject(project,assets);assert.equal(v.errors.length,0,v.errors.join('; '));assert(!v.warnings.some(x=>/NPC/.test(x)));assert.equal(m.npcs.length,6);assert.equal(m.spawnRules.length,0);M.applyProject(project);assert.equal(Object.keys(D.ZONES).length,originalCount+1);
const p=S.createDefaultProfile({name:'Lab'});p.realmIdx=5;p.zoneId=m.id;Object.defineProperty(p,'_studioSandbox',{value:true});let modal=null;const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal:id=>modal=id,onAlert(){}});assert.equal(w.zone.id,m.id);assert(w.zone.safe);assert.equal(w.enemies.length,0);const field=w.terrainField('walk'),nav=new N.Navigator(w.zone,w.obstacles,'walk',field);assert(field.free(w.player,15));
const {cityNpcIdentity}=ns('cityNpcArt');
const npcSprites=new Set(w.zone.npcs.map(n=>cityNpcIdentity(w.zone.id,n.id,n.name)?.src));
assert.equal(npcSprites.size,6);
for(const src of npcSprites){
 assert.match(src,/^\/assets\/npcs-guild\//);
 const png=fs.readFileSync(src.slice(1));
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[80,96,6]);
}
const drawnNpcSprites=new Set();
const drawnBuildings=new Set();
ctx.drawImage=img=>{
 if(npcSprites.has(img?.src))drawnNpcSprites.add(img.src);
 if(img?.src?.startsWith('/assets/guild-hq/buildings/'))drawnBuildings.add(img.src);
};
w.render();
assert.deepEqual(drawnNpcSprites,npcSprites,'cả sáu NPC phải được vẽ bằng ảnh riêng trên bản đồ');
const buildings=H.HQ_FACILITIES.filter(f=>f.building);
assert.equal(buildings.length,4);
for(const {id,building:b} of buildings){
 const src='/assets/guild-hq/buildings/'+id+'.png';
 assert.ok(drawnBuildings.has(src),src);
 const png=fs.readFileSync(src.slice(1));
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[b.w+14,Math.round(b.h*1.37),6]);
}
const points=[w.player,...w.zone.npcs.map(n=>({x:n.x,y:n.y+24}))];let routes=0;for(const a of points)for(const b of points)if(a!==b){assert(field.free(b,15),JSON.stringify(b));const route=nav.plan(a,b);assert(route.length,'route '+JSON.stringify([a,b]));let pos=a;for(const pt of route){assert(field.clear(pos,pt,15));pos=pt;}routes++;}
for(const f of H.HQ_FACILITIES){const npc=w.zone.npcs.find(n=>n.id==='guild_'+f.id);Object.assign(w.player,{x:npc.x,y:npc.y+24});assert(H.hqNearby(w,f.id));assert.equal(H.hqFacilityByModal(npc.modal).id,f.id);}
assert(!H.hqNearby(w,'hall'));w.guildHQVisual={ward:2,plots:[{ready:date},null,null,null],now:date};w.render();assert.equal(A.guildHQFloor().width,720);assert.equal(A.guildHQFloor().height,840);assert(![...storage.keys()].some(k=>/save/i.test(k)));
const s=T.newSectWar();assert(!H.hqPlant(s,0,date));assert(G.guildFound(s,'Luu Van Kiem Cac','thanh_van',date));const g=s.guildStudio.guild,actor=g.members[0];assert(H.hqPlant(s,0,date));assert.equal(actor.wallet,145);assert(!H.hqPlant(s,0,date));assert(!H.hqHarvest(s,0,date+29000));assert(H.hqHarvest(s,0,date+30000));assert(!H.hqHarvest(s,0,date+30001));assert.equal(H.headquartersData(g).herbs,3);assert(!H.hqBrew(s,'linh',date));assert(H.hqBrew(s,'hoi',date+30000));assert(!H.hqBrew(s,'hoi',date+30000));assert(!H.hqCollectBrew(s,date+49999));assert(H.hqCollectBrew(s,date+50000));assert(!H.hqCollectBrew(s,date+50001));assert.equal(H.headquartersData(g).medicine.hoi,1);assert(!H.hqCopyManual(s,'tam'));assert(G.guildDonate(s,50,date));assert(H.hqCopyManual(s,'tam'));assert(!H.hqCopyManual(s,'tam'));assert(!H.hqCopyManual(s,'tran'));assert.equal(actor.merit,50);assert.equal(H.hqManualStatus(g,actor.id).available,35);s.active={id:'test'};assert(!H.hqPlant(s,1,date));s.active=null;assert(T.writeSectWar(localStorage,s));assert.equal(T.readSectWar(localStorage).guildStudio.guild.headquarters.medicine.hoi,1);assert(![...storage.keys()].some(k=>/save/i.test(k)));console.log('PASS: '+routes+' walkable routes, 6 facilities, actual GameWorld safe zone, map assets, crop/reset/replay, brewing, library merit, session reload, no save.');
