import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
let reduced=false,calls=[];
const env=vm.createContext({console,Math,Map,Set,WeakMap,matchMedia:()=>({get matches(){return reduced}})});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/authoredSceneMotion.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s)));await entry.evaluate();
const A=entry.namespace,M=cache.get(path.resolve('src/authoredSceneManifest.js')).namespace.AUTHORED_SCENES;
const g=new Proxy({},{get:(o,k)=>k in o?o[k]:(...args)=>calls.push([k,...args]),set:(o,k,v)=>(o[k]=v,true)});
function png(file){const b=fs.readFileSync(file);assert.equal(b.readUInt32BE(0),0x89504e47);assert.equal(b[25],6,file+' not RGBA');return {w:b.readUInt32BE(16),h:b.readUInt32BE(20)};}
let cuts=0,trees=0,glow=0;
for(const [id,s] of Object.entries(M)){
 const atlas=png(s.atlas);assert(fs.existsSync(s.source));
 const z={id,w:3000,h:2400},bg={width:2048,height:1638};
 for(const p of s.cuts){const image=png(p.sprite);assert.equal(image.w,p.w);assert.equal(image.h,p.h);assert(p.x>=0&&p.x+p.w<=s.width&&p.y>=0&&p.y+p.h<=s.height);assert(p.atlasY+p.h<=atlas.h&&p.w+s.repairX<=atlas.w);cuts++;if(p.kind==='tree')trees++;else glow++;}
 const points=A.authoredScenePlacements(z,bg);assert(points.length>=s.cuts.length,id);
 assert.equal(A.authoredScenePlacements(z,bg),points);
 assert(points.every(p=>p.x>=0&&p.y>=0&&p.x+p.w<=z.w+.01&&p.y+p.h<=z.h+.01));
 if(s.mode==='direct'){assert.equal(points.length,s.cuts.length);assert(points.every(p=>!p.flip));}
 else assert(points.some(p=>p.flip)&&points.some(p=>!p.flip));
 A.primeAuthoredScene(s,{complete:true,naturalWidth:atlas.w});
 assert.equal(A.visibleAuthoredScene(z,bg,null,{ready:false}),null);
 assert.equal(A.visibleAuthoredScene(z,bg,null,{animate:false}),null);
 reduced=true;assert.equal(A.visibleAuthoredScene(z,bg,null),null);reduced=false;
 assert.equal(A.visibleAuthoredScene(z,bg,{x:-10000,y:-10000,w:1,h:1}).points.length,0);
 const scene=A.visibleAuthoredScene(z,bg,null,{max:4});assert(scene.points.length<=4);
 calls=[];A.drawAuthoredRepairs(g,scene);assert.equal(calls.filter(c=>c[0]==='drawImage').length,scene.points.filter(p=>p.cut.kind==='tree').length);
 calls=[];const list=[];A.pushAuthoredScene(g,scene,list,2);list.forEach(p=>p.fn());
 assert.equal(calls.filter(c=>c[0]==='drawImage').length,scene.points.length);
 assert(calls.filter(c=>c[0]==='scale').every(c=>c[1]===-1&&c[2]===1));
 assert.equal(A.authoredSceneSpec({...z,studio:{background:'custom.png'}}),null);
}
assert.equal(Object.keys(M).length,16);assert.equal(cuts,82);
console.log('PASS: '+cuts+' original crops ('+trees+' canopies, '+glow+' light layers), 16 atlas maps; placement, culling, budget, pause, reduced motion, repair/sprite pairing, horizontal-only flip, custom backgrounds excluded.');
