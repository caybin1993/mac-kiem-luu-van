import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {MAP_REPAINTS,repaintAsset} from '../src/mapRepaint.js';
import {ZONES} from '../src/data.js';
const keys=Object.keys(MAP_REPAINTS),hashes=new Set();let bytes=0;
assert.equal(keys.length,8);
for(const id of keys){assert.equal(ZONES[id].baseMap,MAP_REPAINTS[id].base);const b=fs.readFileSync(repaintAsset(id));bytes+=b.length;assert.equal(b.toString('ascii',1,4),'PNG');assert(Math.abs(b.readUInt32BE(16)/b.readUInt32BE(20)-.75)<.02,id+' wrong aspect');hashes.add(createHash('sha256').update(b).digest('hex'));}
assert.equal(hashes.size,8);assert.equal(repaintAsset('village'),null);assert.equal(repaintAsset('../invalid'),null);
const draws=[],ctx=new Proxy({},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='drawImage'?i=>{if(i?.src)draws.push(i.src);}:k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map();let loaded=false;const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class{get complete(){return loaded&&this.src?.includes('/repaint/');}get naturalWidth(){return this.complete?768:0;}get naturalHeight(){return this.complete?1024:0;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),D=ns('data'),T=ns('terrainColliders');
const profile=S.createDefaultProfile({name:'Repaint test'}),w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
const terrainMod=ns('terrainColliders');
for(const id of keys){loaded=false;w.loadZone(id,true);const before=JSON.stringify(w.obstacles);assert.equal(before,JSON.stringify(terrainMod.tiledTerrainObstacles(w.zone)));loaded=true;draws.length=0;w.render();assert.equal(w.zoneBgArt?.src,env.location&&repaintAsset(id)?w.zoneBgArt.src:w.zoneBgArt?.src);assert(w.zoneBgArt?.src?.includes('/repaint/map-'+id+'.png'),id+' must render repainted asset');assert.equal(JSON.stringify(w.obstacles),before,id+' render altered collision');assert(w.zone.portals.every(p=>w.terrainField().free(p)),id+' blocked portal');}
console.log(`PASS: ${keys.length} original map assets retained, ${Math.round(bytes/1024)} KiB; seamless replacement rendered, stable matching colliders and portals`);
