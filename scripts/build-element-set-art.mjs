import fs from 'node:fs';import zlib from 'node:zlib';
const dir='assets/gear/sets',src=fs.readFileSync(dir+'/source-atlas.png');
const crc=b=>{let c=~0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=c&1?(c>>>1)^0xedb88320:c>>>1;}return (~c)>>>0;};
const chunk=(type,data)=>{const b=Buffer.concat([Buffer.from(type),data]),h=Buffer.alloc(4),t=Buffer.alloc(4);h.writeUInt32BE(data.length);t.writeUInt32BE(crc(b));return Buffer.concat([h,b,t]);};
function decode(b){
 let w,h,parts=[];for(let i=8;i<b.length;){const len=b.readUInt32BE(i),type=b.toString('ascii',i+4,i+8),d=b.subarray(i+8,i+8+len);if(type==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);if(d[8]!==8||d[9]!==6||d[12]!==0)throw Error('Expected RGBA8 non-interlaced');}if(type==='IDAT')parts.push(d);i+=len+12;}
 const raw=zlib.inflateSync(Buffer.concat(parts)),stride=w*4,out=Buffer.alloc(w*h*4);
 const paeth=(a,b,c)=>{const p=a+b-c,aa=Math.abs(p-a),bb=Math.abs(p-b),cc=Math.abs(p-c);return aa<=bb&&aa<=cc?a:bb<=cc?b:c;};
 for(let y=0;y<h;y++){const f=raw[y*(stride+1)];for(let x=0;x<stride;x++){const i=y*stride+x,a=x>=4?out[i-4]:0,b=y?out[i-stride]:0,c=y&&x>=4?out[i-stride-4]:0;out[i]=(raw[y*(stride+1)+x+1]+(f===1?a:f===2?b:f===3?Math.floor((a+b)/2):f===4?paeth(a,b,c):0))&255;}}
 return {w,h,out};
}
function encode(rgba,w,h){const raw=Buffer.alloc(h*(w*4+1)),ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;for(let y=0;y<h;y++)rgba.copy(raw,y*(w*4+1)+1,y*w*4,(y+1)*w*4);return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);}
const {w,h,out}=decode(src),themes=['kim','moc','thuy','hoa','tho','di'],slots=['head','body','boots','bracer','belt','ring'];
const pal=[[232,199,125],[98,200,138],[105,204,233],[244,128,78],[205,165,106],[200,153,243]];
const yBands=[0,213,453,639,842,1048,1254].map(v=>Math.round(v*h/1254));
const xBands=[0,209,418,627,836,1045,1254].map(v=>Math.round(v*w/1254));
const alpha=(x,y)=>out[(y*w+x)*4+3];
const clamp=n=>Math.max(0,Math.min(255,Math.round(n)));
const size=48;
for(let c=0;c<6;c++)for(let row=0;row<6;row++){
 const id=themes[c],slot=slots[row],x0=xBands[c],x1=xBands[c+1],y0=yBands[row],y1=yBands[row+1];
 let l=x1,t=y1,r=x0,b=y0;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(alpha(x,y)>=190){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
 if(r-l<20||b-t<20)throw Error(id+' '+slot+' empty');
 const bw=r-l+1,bh=b-t+1;
 fs.mkdirSync(dir+'/'+id,{recursive:true});
 for(let rank=0;rank<9;rank++){
  const pix=Buffer.alloc(size*size*4),max=35+Math.floor(rank/2),scale=max/Math.max(bw,bh),dw=Math.max(1,Math.round(bw*scale)),dh=Math.max(1,Math.round(bh*scale)),dx=Math.floor((size-dw)/2),dy=Math.floor((size-dh)/2);
  const set=(x,y,col)=>{if(x<0||x>=size||y<0||y>=size)return;const i=(y*size+x)*4;pix[i]=col[0];pix[i+1]=col[1];pix[i+2]=col[2];pix[i+3]=255;};
  for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){
   const sx=l+Math.min(bw-1,Math.floor((x+.5)*bw/dw)),sy=t+Math.min(bh-1,Math.floor((y+.5)*bh/dh)),i=(sy*w+sx)*4;
   if(out[i+3]<165)continue;
   const rgb=[out[i],out[i+1],out[i+2]],gray=(rgb[0]*.3+rgb[1]*.59+rgb[2]*.11),sat=.73+rank*.038,light=.88+rank*.026;
   set(dx+x,dy+y,rgb.map(v=>clamp((gray+(v-gray)*sat)*light)));
  }
  // Solid 1-pixel charcoal outline on opaque shapes, no blur or alpha fringe.
  const mask=Buffer.from(pix);for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){const i=(y*size+x)*4;if(!mask[i+3]&&[i-4,i+4,i-size*4,i+size*4].some(j=>mask[j+3]))set(x,y,[40,32,47]);}
  // Distinct rank accent pips are isolated elemental motifs, never a border or rarity box.
  const color=pal[c],core=color.map(v=>clamp(v*.45+140));
  const marks=[[6,7],[41,7],[6,40],[41,40],[3,23],[44,23],[23,3],[23,44]];
  for(let n=0;n<rank;n++){const [x,y]=marks[n];if(pix[(y*size+x)*4+3])continue;set(x,y,core);
   if(rank>=3){set(x-1,y,color);set(x+1,y,color);set(x,y-1,color);set(x,y+1,color);}
   if(rank>=6&&n%2===0){set(x,y-2,color);set(x,y+2,color);}
  }
  fs.writeFileSync(dir+'/'+id+'/'+slot+'_'+rank+'.png',encode(pix,size,size));
 }
}
// A compact inspection sheet of the nine rarity levels for one coherent set.
const overview=Buffer.alloc(9*size*6*size*4);for(let row=0;row<6;row++)for(let r=0;r<9;r++){const d=decode(fs.readFileSync(dir+'/kim/'+slots[row]+'_'+r+'.png'));for(let y=0;y<size;y++)d.out.copy(overview,((row*size+y)*9*size+r*size)*4,y*size*4,(y+1)*size*4);}
fs.writeFileSync(dir+'/rarity-preview-kim.png',encode(overview,9*size,6*size));
console.log('324 RGBA 48x48 sprites written; base atlas '+w+'x'+h);
