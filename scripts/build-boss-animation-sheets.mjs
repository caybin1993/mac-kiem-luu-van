// Split the five original 6x5 paired pose atlases into mobile 3x6 boss sheets.
// Usage: node scripts/build-boss-animation-sheets.mjs <directory containing boss-atlas-N.png or .b64 chunks>
import fs from 'node:fs';
import path from 'node:path';
import {inflateSync,deflateSync} from 'node:zlib';
import {BOSS_ANIMATION_NAMES,BOSS_CELL} from '../src/bossAnimationSheets.js';
const keys=Object.keys(BOSS_ANIMATION_NAMES),root=new URL('../assets/monsters/',import.meta.url),input=process.argv[2]||'.';
const paeth=(a,b,c)=>{const p=a+b-c,da=Math.abs(p-a),db=Math.abs(p-b),dc=Math.abs(p-c);return da<=db&&da<=dc?a:db<=dc?b:c;};
const pred=(f,a,b,c)=>f===1?a:f===2?b:f===3?(a+b)>>1:f===4?paeth(a,b,c):0;
export function decode(b){
 const w=b.readUInt32BE(16),h=b.readUInt32BE(20),channels=b[25]===6?4:b[25]===2?3:0;
 if(b[24]!==8||!channels||b[28]!==0)throw Error('Expected non-interlaced RGB/RGBA PNG');
 const idat=[];for(let k=8;k<b.length;){const n=b.readUInt32BE(k);if(b.toString('ascii',k+4,k+8)==='IDAT')idat.push(b.subarray(k+8,k+8+n));k+=n+12;}
 const raw=inflateSync(Buffer.concat(idat)),stride=w*channels,data=Buffer.alloc(stride*h),pixels=Buffer.alloc(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<stride;x++){const k=y*stride+x;data[k]=(raw[y*(stride+1)+1+x]+pred(raw[y*(stride+1)],x>=channels?data[k-channels]:0,y?data[k-stride]:0,y&&x>=channels?data[k-stride-channels]:0))&255;}
 for(let k=0;k<w*h;k++){for(let j=0;j<3;j++)pixels[k*4+j]=data[k*channels+j];pixels[k*4+3]=channels===4?data[k*4+3]:255;}
 return {w,h,pixels};
}
const crcTable=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function chunk(type,data){const b=Buffer.concat([Buffer.from(type),data]);let crc=0xffffffff;for(const p of b)crc=crcTable[(crc^p)&255]^(crc>>>8);const head=Buffer.alloc(4),tail=Buffer.alloc(4);head.writeUInt32BE(data.length);tail.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([head,b,tail]);}
export function encode(w,h,pixels){const stride=w*4,raw=Buffer.alloc(h*(stride+1)),temp=Buffer.alloc(stride);for(let y=0;y<h;y++){let best=Infinity;for(let f=0;f<5;f++){let score=0;for(let x=0;x<stride;x++){const k=y*stride+x,v=(pixels[k]-pred(f,x>=4?pixels[k-4]:0,y?pixels[k-stride]:0,y&&x>=4?pixels[k-stride-4]:0))&255;temp[x]=v;score+=Math.min(v,256-v);}if(score<best){best=score;raw[y*(stride+1)]=f;temp.copy(raw,y*(stride+1)+1);}}}const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);}
function crop(a,x0,y0,x1,y1){
 const w=x1-x0,h=y1-y0,pixels=Buffer.alloc(w*h*4),seen=new Uint8Array(w*h);let components=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=((y+y0)*a.w+x+x0)*4;if(a.pixels[j+3]>=110)a.pixels.copy(pixels,i,j,j+4);}
 // Some source atlases have a soft colored backdrop. Remove only edge-connected
 // pixels close to an interpolated corner background, preserving dark outlines.
 const corners=[[0,0],[w-1,0],[0,h-1],[w-1,h-1]].map(([x,y])=>{const samples=[[],[],[]];for(let dy=0;dy<6;dy++)for(let dx=0;dx<6;dx++){const k=((y===0?dy:h-1-dy)*w+(x===0?dx:w-1-dx))*4;for(let j=0;j<3;j++)samples[j].push(pixels[k+j]);}return samples.map(s=>s.sort((a,b)=>a-b)[Math.floor(s.length/2)]);});
 const edge=[];for(let x=0;x<w;x++)edge.push(x,(h-1)*w+x);for(let y=0;y<h;y++)edge.push(y*w,y*w+w-1);
 if(edge.filter(p=>pixels[p*4+3]>240).length>edge.length*.75){const visited=new Uint8Array(w*h),q=[];const near=p=>{const x=p%w/(w-1),y=Math.floor(p/w)/(h-1);let d=0;for(let j=0;j<3;j++){const bg=(corners[0][j]*(1-x)+corners[1][j]*x)*(1-y)+(corners[2][j]*(1-x)+corners[3][j]*x)*y;d+=(pixels[p*4+j]-bg)**2;}return d<38**2;};const add=p=>{if(!visited[p]){visited[p]=1;if(near(p))q.push(p);}};edge.forEach(add);for(let i=0;i<q.length;i++){const p=q[i],x=p%w,y=Math.floor(p/w);pixels.fill(0,p*4,p*4+4);if(x)add(p-1);if(x<w-1)add(p+1);if(y)add(p-w);if(y<h-1)add(p+w);}}
 // Retain the principal figure and meaningful detached spell fragments, not isolated alpha noise.
 for(let p=0;p<w*h;p++)if(!seen[p]&&pixels[p*4+3]){seen[p]=1;const q=[p];for(let i=0;i<q.length;i++){const n=q[i],x=n%w,y=Math.floor(n/w);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;const m=n+dy*w+dx;if(!seen[m]&&pixels[m*4+3]){seen[m]=1;q.push(m);}}}components.push(q);}
 components.sort((a,b)=>b.length-a.length);if(!components.length||components[0].length<100)throw Error('Empty pose');
 const keep=Math.max(12,components[0].length*.009);for(const q of components.slice(1))if(q.length<keep)for(const p of q)pixels.fill(0,p*4,p*4+4);
 let l=w,r=-1,t=h,b=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 return {w,h,pixels,l,r,t,b,bw:r-l+1,bh:b-t+1};
}
function place(dst,frame,p,scale){
 const n=BOSS_CELL,fw=Math.max(1,Math.round(p.bw*scale)),fh=Math.max(1,Math.round(p.bh*scale)),dx=Math.floor((n-fw)/2),dy=n-4-fh,W=n*3;
 if(dx<0||dy<0)throw Error('Frame exceeds cell');
 for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){const sx=p.l+Math.min(p.bw-1,Math.floor(x/scale)),sy=p.t+Math.min(p.bh-1,Math.floor(y/scale)),i=(sy*p.w+sx)*4,j=((Math.floor(frame/3)*n+dy+y)*W+(frame%3)*n+dx+x)*4;const a=p.pixels[i+3];if(a<110)continue;for(let k=0;k<3;k++)dst[j+k]=Math.min(255,Math.round(p.pixels[i+k]/4)*4);dst[j+3]=a>240?255:a;}
}
function getAtlas(i){const f=path.join(input,`boss-atlas-${i}.png`);if(fs.existsSync(f))return fs.readFileSync(f);const chunks=fs.readdirSync(input).filter(n=>n.startsWith(`boss-atlas-${i}-`)&&n.endsWith('.b64')).sort();if(chunks.length!==[17,18,18,19,15][i])return null;const b=Buffer.from(chunks.map(n=>fs.readFileSync(path.join(input,n),'utf8').trim()).join(''),'base64');if(b.toString('ascii',b.length-8,b.length-4)!=='IEND')return null;return b;}
function build(){fs.mkdirSync(new URL('boss-anim/',root),{recursive:true});for(let i=0;i<5;i++){const src=getAtlas(i);if(!src)continue;const a=decode(src);for(let j=0;j<2;j++){const key=keys[i*2+j],poses=[];for(let r=0;r<5;r++)for(let c=0;c<3;c++){const col=j*3+c;poses.push(crop(a,Math.round(col*a.w/6),Math.round(r*a.h/5),Math.round((col+1)*a.w/6),Math.round((r+1)*a.h/5)));}const n=BOSS_CELL,dst=Buffer.alloc(n*3*n*6*4),scale=Math.min((n-8)/Math.max(...poses.map(p=>p.bw)),(n-8)/Math.max(...poses.map(p=>p.bh)));const idle=poses[1];for(let k=0;k<3;k++)place(dst,k,idle,scale);poses.forEach((p,k)=>place(dst,k+3,p,scale));const result=encode(n*3,n*6,dst);fs.writeFileSync(new URL('boss-anim/'+key+'.png',root),result);console.log(key,a.w+'x'+a.h,'=>',result.length,'bytes');}}}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(new URL(import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/,'')))build();
