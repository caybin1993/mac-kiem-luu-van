import assert from 'node:assert/strict';
import fs from 'node:fs';import zlib from 'node:zlib';import {createHash} from 'node:crypto';
import {STARTER_CHARACTERS} from '../src/starterCharacters.js';
import {PLAYER_ACTION_ATLASES} from '../src/playerActions.js';
import {COSTUME_MATERIALS,costumeLookFromProfile,costumePreviewLook,paintCostumePixels,costumeFrame,costumeCacheInfo} from '../src/gearCostume.js';
import {createDefaultProfile,computeStats,saveProfile} from '../src/state.js';
import {rollGear} from '../src/data.js';
import {defaultEquipmentRules} from '../src/equipmentSystem.js';
import {localRunUrl,parseLocalRun,createLocalRunSession} from '../src/studioLocalRun.js';
import {emptyProject} from '../src/studioWorldModel.js';
function decode(file){
 const buf=fs.readFileSync(new URL('../'+file,import.meta.url)),w=buf.readUInt32BE(16),h=buf.readUInt32BE(20),parts=[];
 assert.equal(buf[25],6);assert.equal(buf[24],8);assert.equal(buf[28],0);
 for(let i=8;i<buf.length;){const len=buf.readUInt32BE(i);if(buf.toString('ascii',i+4,i+8)==='IDAT')parts.push(buf.subarray(i+8,i+8+len));i+=len+12;}
 const raw=zlib.inflateSync(Buffer.concat(parts)),stride=w*4,pixels=new Uint8ClampedArray(w*h*4);
 const paeth=(a,b,c)=>{const p=a+b-c,aa=Math.abs(p-a),bb=Math.abs(p-b),cc=Math.abs(p-c);return aa<=bb&&aa<=cc?a:bb<=cc?b:c;};
 for(let y=0;y<h;y++){const f=raw[y*(stride+1)];for(let x=0;x<stride;x++){const i=y*stride+x,a=x>=4?pixels[i-4]:0,b=y?pixels[i-stride]:0,c=y&&x>=4?pixels[i-stride-4]:0;pixels[i]=(raw[y*(stride+1)+x+1]+(f===1?a:f===2?b:f===3?Math.floor((a+b)/2):f===4?paeth(a,b,c):0))&255;}}
 return {pixels,w,h};
}
function cell(img,cols,rows,col,row){
 const w=img.w/cols,h=img.h/rows,pixels=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++){const offset=((row*h+y)*img.w+col*w)*4;pixels.set(img.pixels.subarray(offset,offset+w*4),y*w*4);}
 return {pixels,w,h};
}
const themes=Object.keys(COSTUME_MATERIALS),hash=p=>createHash('sha256').update(p).digest('hex');
let renders=0,frames=0,min=Infinity;
function verify(ch,frame,pose,full=false){
 const original=hash(frame.pixels),results=new Set();
 for(const theme of themes)for(const r of full?[0,1,2,3,4,5,6,7,8]:[4]){
  const {pixels,changed}=paintCostumePixels(frame.pixels,frame.w,frame.h,costumePreviewLook(theme,r,6),ch.id,pose);
  assert.ok(changed>25,ch.id+' '+pose+' '+theme+' '+changed);min=Math.min(min,changed);results.add(hash(pixels));renders++;
  for(let i=0;i<pixels.length;i+=4)assert.equal(pixels[i+3],frame.pixels[i+3]);
 }
 assert.equal(hash(frame.pixels),original);assert.equal(results.size,themes.length*(full?9:1));frames++;
}
for(const ch of STARTER_CHARACTERS){
 for(const file of [ch.front,ch.side,ch.back].filter(Boolean)){
  const img=decode(file);
  for(let row=0;row<3;row++)for(let col=0;col<(row===2?3:4);col++)verify(ch,cell(img,4,3,col,row),'idle',row===0&&col===0);
 }
 const atlas=PLAYER_ACTION_ATLASES.find(a=>a.ids.includes(ch.id)),act=decode(atlas.file);
 for(let col=0;col<5;col++)verify(ch,cell(act,5,2,col,atlas.ids.indexOf(ch.id)),col===4?'prone':col<=1?'meditate':'hurt',col===0);
}
const p=createDefaultProfile();p.realmIdx=14;assert.equal(costumeLookFromProfile(p),null);
p.equipment.body=rollGear(15,8,{slot:'body',setId:'hoa'});const cp=computeStats(p).cp,snap=JSON.stringify(p);
assert.equal(costumeLookFromProfile(p).element,'hoa');assert.equal(costumeLookFromProfile(p).rank,8);assert.equal(JSON.stringify(p),snap);assert.equal(computeStats(p).cp,cp);
p.equipment.body=null;assert.equal(costumeLookFromProfile(p),null);
assert.equal(costumeFrame(null,null),null);assert.equal(costumeCacheInfo().maxBytes,16*1024*1024);
const draft=emptyProject();draft.equipment=defaultEquipmentRules();const state={draft,revision:1};
const cfg={source:'draft',map:'village',realm:14,weapon:'sword',mastery:8,display:'wide',gearSet:'di',gearRank:8,gearCount:6,starter:'bang_nu'};
const url=localRunUrl(cfg,1),loc=search=>({hostname:'127.0.0.1',search});
let io=0;globalThis.localStorage={getItem(){io++;throw Error('read save');},setItem(){io++;throw Error('write save');}};
const run=createLocalRunSession(state,parseLocalRun(loc(url.slice(1))));
assert.equal(run.profile.characterId,'bang_nu');assert.equal(run.profile.mounts.equipped,'fox');assert.equal(run.profile.mounts.mounted,false);assert.equal(costumeLookFromProfile(run.profile).element,'di');assert.equal(costumeLookFromProfile(run.profile).pieces,6);saveProfile(run.profile);assert.equal(io,0);
assert.throws(()=>parseLocalRun(loc(url.slice(1).replace('gearRank=8','gearRank=9'))));
assert.throws(()=>parseLocalRun(loc(url.slice(1).replace('gearCount=6','gearCount=3'))));
assert.throws(()=>createLocalRunSession(state,{...parseLocalRun(loc(url.slice(1))),realm:1}));
console.log('PASS: '+frames+' original frames, '+renders+' distinct per-frame outfit transforms, min '+min+' clothing pixels; unchanged alpha, source, CP and save; validated local playtest');
