import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {PETS,drawPet} from '../src/cultivationDepth.js';
import {petFrame,petPortrait} from '../src/petSprites.js';
import {petDirection} from '../src/petMotion.js';

function readPng(file){
 const raw=fs.readFileSync(file);
 const w=raw.readUInt32BE(16),h=raw.readUInt32BE(20),chunks=[];
 for(let i=8;i<raw.length;){const n=raw.readUInt32BE(i);if(raw.toString('ascii',i+4,i+8)==='IDAT')chunks.push(raw.subarray(i+8,i+8+n));i+=n+12;}
 const data=zlib.inflateSync(Buffer.concat(chunks)),rgba=Buffer.alloc(w*h*4);
 for(let y=0;y<h;y++){assert.equal(data[y*(w*4+1)],0);data.copy(rgba,y*w*4,y*(w*4+1)+1,(y+1)*(w*4+1));}
 return {w,h,rgba};
}
for(const p of PETS){
 const portrait=readPng(petPortrait(p.id).split('?')[0]),sheet=readPng('assets/pets/'+p.id+'-sheet.png');
 assert.deepEqual([portrait.w,portrait.h,sheet.w,sheet.h],[144,128,864,384]);
 const frames=[];
 for(let f=0;f<18;f++){
  const frame=Buffer.alloc(144*128*4);
  for(let y=0;y<128;y++){const start=((Math.floor(f/6)*128+y)*864+f%6*144)*4;sheet.rgba.copy(frame,y*144*4,start,start+144*4);}
  let pixels=0;
  for(let y=0;y<128;y++)for(let x=0;x<144;x++){
   const alpha=frame[(y*144+x)*4+3];
   if(alpha)pixels++;
   if(x===0||x===143||y===0||y===127)assert.equal(alpha,0,'Sprite không được chạm mép ô: '+p.id+' khung '+f);
  }
  assert(pixels>1400&&pixels<13500);
  frames.push(frame);
 }
 assert.deepEqual(frames[0],portrait.rgba);
 assert.equal(new Set(frames.map(f=>f.toString('base64'))).size,18,p.id+' phải đủ 18 khung riêng');
}
assert.equal(petFrame({player:{},time:0},{}),0);
assert.equal(petFrame({player:{},time:0},{moving:true,phase:0}),1);
assert.equal(petFrame({player:{},time:.2},{moving:true,phase:1}),2);
assert.equal(petFrame({player:{},time:0,_petCd:2.8},{}),3);
assert.equal(petFrame({player:{},time:2.5},{}),4);
assert.equal(petFrame({player:{},time:0},{mode:'rest'}),5);
assert.equal(petDirection(0,-1),'up');assert.equal(petDirection(0,1),'down');assert.equal(petDirection(-1,0),'left');assert.equal(petDirection(1,0),'right');
globalThis.Image=class{complete=true;naturalWidth=864;naturalHeight=384;};
for(const p of PETS)for(const direction of ['right','left','down','up']){
 const calls=[];
 const ctx=new Proxy({},{
  get(o,k){return k in o?o[k]:(...args)=>calls.push([k,...args]);},
  set(o,k,v){o[k]=v;return true;}
 });
 const world={profile:{depth:{activePet:p.id}},player:{x:100,y:100},time:.2};
 drawPet(ctx,world,{x:60,y:100,moving:true,phase:1,direction});
 assert.deepEqual(calls.find(c=>c[0]==='scale'),['scale',direction==='left'?-1:1,1]);
 assert.equal(calls.find(c=>c[0]==='drawImage')[2],288);
 assert.equal(calls.find(c=>c[0]==='drawImage')[3],direction==='up'?256:direction==='down'?128:0);
 assert.equal(calls.filter(c=>c[0]==='drawImage').length,1);
}
console.log('PASS: 3 linh sủng, 54 khung không trùng; alpha, ảnh đại diện, 4 hướng, 6 tư thế và flipX.');
