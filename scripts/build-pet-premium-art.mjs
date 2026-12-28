// Cắt atlas tranh linh thú mới thành 18 ô RGBA đồng nhất.
// Nguồn ảnh minh họa gốc được giữ tại assets/pets/source; không lấy tài nguyên bên ngoài.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const directory=path.join(root,'assets','pets');
const W=144,H=128,COLS=6,ROWS=3;
const IDS=['jadeFox','frostCrane','emberKirin'];
function decodePng(raw){
 const w=raw.readUInt32BE(16),h=raw.readUInt32BE(20);
 if(raw[24]!==8||raw[25]!==6||raw[28]!==0)throw Error('Cần PNG RGBA 8-bit không interlace');
 const chunks=[];for(let p=8;p<raw.length;){const n=raw.readUInt32BE(p);if(raw.toString('ascii',p+4,p+8)==='IDAT')chunks.push(raw.subarray(p+8,p+8+n));p+=n+12;}
 const data=zlib.inflateSync(Buffer.concat(chunks)),rgba=Buffer.alloc(w*h*4),stride=w*4;
 const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
 for(let y=0;y<h;y++){
  const type=data[y*(stride+1)];
  for(let x=0;x<stride;x++){
   const i=y*stride+x,a=x>=4?rgba[i-4]:0,b=y?rgba[i-stride]:0,c=y&&x>=4?rgba[i-stride-4]:0;
   const pred=type===0?0:type===1?a:type===2?b:type===3?Math.floor((a+b)/2):type===4?paeth(a,b,c):NaN;
   if(!Number.isFinite(pred))throw Error('Bộ lọc PNG không hợp lệ');
   rgba[i]=(data[y*(stride+1)+1+x]+pred)&255;
  }
 }
 return {w,h,rgba};
}
function crc32(buf){let c=0xffffffff;for(const n of buf){c^=n;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type),h=Buffer.alloc(4),crc=Buffer.alloc(4);h.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([t,data])));return Buffer.concat([h,t,data,crc]);}
function png(w,h,rgba){
 const head=Buffer.alloc(13),raw=Buffer.alloc((w*4+1)*h);
 head.writeUInt32BE(w,0);head.writeUInt32BE(h,4);head[8]=8;head[9]=6;
 for(let y=0;y<h;y++)rgba.copy(raw,y*(w*4+1)+1,y*w*4,(y+1)*w*4);
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
// Tìm ranh giới thực gần mỗi vạch lưới bằng độ phủ alpha đậm.
// Không giả định ảnh tạo sinh chừa lề bằng nhau tuyệt đối.
function cuts(counts,parts){
 const n=counts.length,result=[0];
 for(let i=1;i<parts;i++){
  const pos=n*i/parts,range=n/parts*.20;let best=Math.round(pos),value=Infinity;
  for(let x=Math.max(1,Math.floor(pos-range));x<Math.min(n-1,pos+range);x++){
   let density=0;for(let j=-2;j<=2;j++)density+=counts[x+j]||0;
   const score=density+Math.abs(x-pos)*.18;
   if(score<value){best=x;value=score;}
  }
  result.push(best);
 }
 result.push(n);return result;
}
function analyze(img){
 const {w,h,rgba}=img,row=new Float64Array(h),col=new Float64Array(w),hist=Array(6).fill(0);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=rgba[(y*w+x)*4+3];hist[a===0?0:a<25?1:a<90?2:a<155?3:a<220?4:5]++;
  if(a>=155){row[y]++;col[x]++;}
 }
 return {ys:cuts(row,ROWS),xs:cuts(col,COLS),hist};
}
function bounding(img,box){
 const {w,rgba}=img;
 let l=box.r,t=box.b,r=box.l,b=box.t,n=0;
 for(let y=box.t;y<box.b;y++)for(let x=box.l;x<box.r;x++){
  // Chỉ lõi nét đậm tạo giới hạn; phần quang mỏng được bảo toàn có kiểm soát sau.
  if(rgba[(y*w+x)*4+3]<155)continue;
  n++;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);
 }
 if(n<1000)throw Error('Ô ảnh thiếu hình linh thú');
 return {l,t,r,b,n,w:r-l,h:b-t};
}
function pixel(img,box,x,y){
 if(x<box.l||x>=box.r||y<box.t||y>=box.b)return [0,0,0,0];
 const i=(y*img.w+x)*4,a=img.rgba[i+3];
 // Làm sạch hạt alpha cực yếu từ nền ảnh nguồn, vẫn giữ viền ánh sáng liên tục.
 if(a<44)return [0,0,0,0];
 return [img.rgba[i],img.rgba[i+1],img.rgba[i+2],a];
}
function resample(img,box,bounds,scale,anchorX,anchorY){
 const frame=Buffer.alloc(W*H*4);
 // Dùng cùng tỷ lệ cho mọi tư thế của một loài, căn trọng tâm ngang và chân dưới.
 const sx=(bounds.l+bounds.r)/2,sy=bounds.b;
 // Lọc box theo alpha (không trộn màu RGB của pixel trong suốt vào cơ thể).
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  const px=sx+(x+.5-anchorX)/scale,py=sy+(y+.5-anchorY)/scale;
  let alpha=0,r=0,g=0,b=0;
  for(const dy of [-.28,.28])for(const dx of [-.28,.28]){
   const q=pixel(img,box,Math.floor(px+dx/scale),Math.floor(py+dy/scale));
   alpha+=q[3];r+=q[0]*q[3];g+=q[1]*q[3];b+=q[2]*q[3];
  }
  if(alpha<125)continue;
  const i=(y*W+x)*4;
  frame[i]=Math.round(r/alpha);frame[i+1]=Math.round(g/alpha);frame[i+2]=Math.round(b/alpha);
  const a=alpha/4;frame[i+3]=a>=230?255:Math.round(a);
 }
 return frame;
}
for(const id of IDS){
 const img=decodePng(fs.readFileSync(path.join(directory,'source',id+'.png')));
 const scan=analyze(img),{xs,ys,hist}=scan;
 const boxes=[];
 for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
  const box={l:xs[col],r:xs[col+1],t:ys[row],b:ys[row+1]};
  boxes.push({box,bounds:bounding(img,box)});
 }
 console.log(id,JSON.stringify({xs,ys,hist,bounds:boxes.map(v=>[v.bounds.w,v.bounds.h,v.bounds.n])}));
 if(process.argv.includes('--inspect'))continue;
 const scale=Math.min((W-12)/Math.max(...boxes.map(v=>v.bounds.w)),(H-11)/Math.max(...boxes.map(v=>v.bounds.h)));
 const frames=boxes.map(({box,bounds})=>resample(img,box,bounds,scale,W/2,H-5));
 const atlas=Buffer.alloc(W*COLS*H*ROWS*4);
 for(let i=0;i<frames.length;i++)for(let y=0;y<H;y++){
  frames[i].copy(atlas,((Math.floor(i/COLS)*H+y)*W*COLS+(i%COLS)*W)*4,y*W*4,(y+1)*W*4);
 }
 fs.writeFileSync(path.join(directory,id+'.png'),png(W,H,frames[0]));
 fs.writeFileSync(path.join(directory,id+'-sheet.png'),png(W*COLS,H*ROWS,atlas));
}
