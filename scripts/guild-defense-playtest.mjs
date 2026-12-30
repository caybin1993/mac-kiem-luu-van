// GameWorld + isolated Studio session tests. No live accounts or network.
import fs from 'node:fs';import {pathToFileURL} from 'node:url';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';
const ctx=new Proxy({globalAlpha:1},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):['createLinearGradient','createRadialGradient'].includes(k)?()=>({addColorStop(){}}):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,URL,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',pathname:'/',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage,Image:class{constructor(){this.complete=true;this.width=this.height=this.naturalWidth=this.naturalHeight=384;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file,initializeImportMeta(meta){meta.url=pathToFileURL(file).href;}});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),E=ns('bossEncounter'),T=ns('sectWar'),G=ns('guildStudio'),R=ns('sect'),date=Date.parse('2026-12-30T00:00:00+07:00');

const H=ns('guildHeadquarters'),M=ns('studioWorldModel'),D=ns('data'),A=ns('guildHeadquartersArt'),N=ns('navigation');
const L=ns('guildDaily'),F=ns('guildDefense');
const m=H.buildGuildHQMap('Test');M.applyProject({schemaVersion:1,maps:{[m.id]:m}});
const results=[];
for(const weapon of Object.keys(D.WEAPONS)){
 const profile=S.createDefaultProfile({name:'Lab',weapon});profile.zoneId=m.id;profile.realmIdx=0;profile.weaponId=weapon;Object.defineProperty(profile,'_studioSandbox',{value:true});
 const world=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
 assert(F.startGuildDefense(world,{id:'play-'+weapon,ward:0}));
 // Ordinary basic and skill calls plus walk targets; no direct HP edits, teleport, god mode or simulated kill.
 for(let i=0;i<2402&&world.guildDefense;i++){
   if(i%5===0){const e=world.enemies.filter(e=>!e.dead).sort((a,b)=>Math.hypot(a.x-world.player.x,a.y-world.player.y)-Math.hypot(b.x-world.player.x,b.y-world.player.y))[0];if(e){
     const st=S.computeStats(profile),d=Math.hypot(e.x-world.player.x,e.y-world.player.y);world.targetEnemyId=e.id;
     if(d>st.weapon.range*.92)world.moveTarget={x:e.x,y:e.y};else {world.moveTarget=null;world.useBasicAttack();world.useSkill(i%10===0?0:1);}
   }}
   world.update(.05);
 }
 const r=F.guildDefenseReport(world);results.push({weapon,status:r.status,kills:r.kills,ward:r.wardHp,seconds:Math.round(120-r.seconds)});assert(!world.guildDefense);assert.equal(profile.kills,0);
}
console.log('Ordinary-input playtest:',JSON.stringify(results));assert(results.every(r=>r.status==='victory'),'Not all 13 weapon classes can defend the base; inspect tuning.');
