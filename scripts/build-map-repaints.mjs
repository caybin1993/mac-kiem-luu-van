// Cắt 4 diptych ảnh gốc thành 8 tile bản đồ riêng, giữ chính xác bố cục chuẩn 3:4.
// Chạy: node scripts/build-map-repaints.mjs .studio-data/map-repaint-source
import fs from 'node:fs';
import path from 'node:path';
import {decode,encode} from './build-boss-animation-sheets.mjs';
import {MAP_REPAINTS,repaintAsset} from '../src/mapRepaint.js';
const input=process.argv[2]||'.',keys=Object.keys(MAP_REPAINTS),root=new URL('../',import.meta.url);
function getAtlas(i){const f=path.join(input,`map-atlas-${i}.png`);if(fs.existsSync(f))return fs.readFileSync(f);const chunks=fs.readdirSync(input).filter(n=>new RegExp(`^map-atlas-${i}-\\d{3}\\.b64$`).test(n)).sort();if(!chunks.length)return null;const b=Buffer.from(chunks.map(n=>fs.readFileSync(path.join(input,n),'utf8').trim()).join(''),'base64');if(b.toString('ascii',b.length-8,b.length-4)!=='IEND')return null;return b;}
fs.mkdirSync(new URL('assets/maps/repaint/',root),{recursive:true});
for(let i=0;i<4;i++){const src=getAtlas(i);if(!src)continue;const {w,h,pixels}=decode(src);if(Math.abs(w/h-1.5)>.08)throw Error(`Invalid diptych aspect ratio ${w}x${h}`);for(let j=0;j<2;j++){
 const key=keys[i*2+j],x0=Math.round(j*w/2),x1=Math.round((j+1)*w/2),nw=x1-x0,nh=h,out=Buffer.alloc(nw*nh*4);
 for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){const k=(y*nw+x)*4,p=(y*w+x+x0)*4;for(let c=0;c<3;c++)out[k+c]=Math.min(255,Math.round(pixels[p+c]/4)*4);out[k+3]=255;}
 const data=encode(nw,nh,out);fs.writeFileSync(new URL(repaintAsset(key),root),data);console.log(key,`${nw}x${nh}`,data.length);
}}
