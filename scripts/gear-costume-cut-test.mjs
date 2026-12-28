import assert from 'node:assert/strict';
import fs from 'node:fs';import zlib from 'node:zlib';import {createHash} from 'node:crypto';
import {STARTER_CHARACTERS} from '../src/starterCharacters.js';
import {PLAYER_ACTION_ATLASES} from '../src/playerActions.js';
import {COSTUME_MATERIALS,costumeLookFromProfile,costumePreviewLook,paintCostumePixels,costumeFrame,costumeCacheInfo} from '../src/gearCostume.js';
import {createDefaultProfile,computeStats,saveProfile} from '../src/state.js';
import {rollGear} from '../src/data.js';
import {defaultEquipmentRules} from '../src/equipmentSystem.js';
import {applyCostumeCut} from '../src/gearCostumeCut.js';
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
let checked=0,extra=0,decorated=0;
const signatures=new Map();
for(const ch of STARTER_CHARACTERS){
 for(const file of [ch.front,ch.side,ch.back].filter(Boolean)){
  const img=decode(file),dir=file===ch.front?'down':file===ch.back?'up':'right';
  for(let row=0;row<3;row++)for(let col=0;col<(row===2?3:4);col++){
   const frame=cell(img,4,3,col,row),sourceHash=hash(frame.pixels);
   for(const element of themes){
    const look=costumePreviewLook(element,8,6),paint=paintCostumePixels(frame.pixels,frame.w,frame.h,look,ch.id);
    const result=applyCostumeCut(frame.pixels,paint.pixels,paint.mask,frame.w,frame.h,paint.bounds,look,COSTUME_MATERIALS[element],'idle',dir);
    assert.ok(result.decorated>0,ch.id+':'+element);extra+=result.added;decorated+=result.decorated;checked++;
    for(let i=0;i<result.pixels.length;i+=4){const a=frame.pixels[i+3],b=result.pixels[i+3];assert.ok(a===b||a===0&&b===255);if(a&&!paint.mask[i/4])assert.equal(result.pixels[i+3],a);}
    assert.equal(hash(frame.pixels),sourceHash);
    if(ch.id==='nu'&&row===0&&col===0&&dir==='down'){
     const alpha=Buffer.from(result.pixels.filter((_,i)=>i%4===3));signatures.set(element,hash(alpha));
    }
   }
  }
 }
}
assert.ok(extra>0);assert.ok(new Set(signatures.values()).size>=5,'distinct silhouette masks');
console.log('PASS: '+checked+' tailored poses, '+extra+' added silhouette pixels, '+decorated+' plate pixels; '+new Set(signatures.values()).size+' unique front silhouette masks');

// Optional local design contact sheet for inspecting actual rasterized game frames.
if(process.argv.includes('--preview')){
 const outFile=process.argv[process.argv.indexOf('--preview')+1];assert.ok(outFile);
 const size=128,W=size*6,H=size*2,pixels=Buffer.alloc(W*H*4);
 for(let row=0;row<2;row++){
  const ch=STARTER_CHARACTERS[row],frame=cell(decode(ch.front),4,3,0,0);
  for(let col=0;col<6;col++){
   const elem=themes[col],look=costumePreviewLook(elem,8,6),p=paintCostumePixels(frame.pixels,frame.w,frame.h,look,ch.id);
   const v=applyCostumeCut(frame.pixels,p.pixels,p.mask,frame.w,frame.h,p.bounds,look,COSTUME_MATERIALS[elem],'idle','down').pixels;
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){const j=(Math.floor(y/size*frame.h)*frame.w+Math.floor(x/size*frame.w))*4,i=((row*size+y)*W+col*size+x)*4;const a=v[j+3]/255;pixels[i]=v[j]*a+22*(1-a);pixels[i+1]=v[j+1]*a+29*(1-a);pixels[i+2]=v[j+2]*a+36*(1-a);pixels[i+3]=255;}
  }
 }
 const crc=b=>{let c=~0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=c&1?(c>>>1)^0xedb88320:c>>>1;}return (~c)>>>0;};
 const chunk=(type,data)=>{const b=Buffer.concat([Buffer.from(type),data]),h=Buffer.alloc(4),t=Buffer.alloc(4);h.writeUInt32BE(data.length);t.writeUInt32BE(crc(b));return Buffer.concat([h,b,t]);};
 const raw=Buffer.alloc(H*(W*4+1)),ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=6;for(let y=0;y<H;y++)pixels.copy(raw,y*(W*4+1)+1,y*W*4,(y+1)*W*4);
 fs.writeFileSync(outFile,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
