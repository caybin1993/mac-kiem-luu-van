import fs from 'node:fs';import zlib from 'node:zlib';
const crc=b=>{let c=~0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=c&1?(c>>>1)^0xedb88320:c>>>1;}return (~c)>>>0;};
const chunk=(type,data)=>{const b=Buffer.concat([Buffer.from(type),data]),h=Buffer.alloc(4),t=Buffer.alloc(4);h.writeUInt32BE(data.length);t.writeUInt32BE(crc(b));return Buffer.concat([h,b,t]);};
const colors=['a5b0b4','54c78d','70bcff','bb8bff','eab95f','f8da85','ef887c','eaaaef','a1f6ed'];
const shapes={
 bracer:['....######......','...#++++++#.....','..#++oooo++#....','..#+o++++o+#....','..#+o+**+o+#....','..#+o+**+o+#....','..#+o++++o+#....','..#++oooo++#....','...#++++++#.....','....######......','................'],
 belt:['................','.##############.','#++++++++++++++#','#++oo####oo++++#','#++o#****#o++++#','#++o#****#o++++#','#++oo####oo++++#','#++++++++++++++#','.##############.','................'],
 ring:['......####......','.....#****#.....','....#******#....','....#**oo**#....','.....#****#.....','....##++++##....','...#++####++#...','...#+#....#+#...','...#+#....#+#...','....#+####+#....','.....######.....']
};
for(const [slot,rows] of Object.entries(shapes))for(let r=0;r<9;r++){
const palette={'#':'28252c','+':colors[r],'o':'9c753c','*':'fff0b8'},w=32,h=32,b=Buffer.alloc(h*(w*4+1)),ih=Buffer.alloc(13);ih.writeUInt32BE(w);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const sy=Math.floor(y/2)-2,sx=Math.floor(x/2),c=palette[rows[sy]?.[sx]];if(c){const n=parseInt(c,16),i=y*(w*4+1)+1+x*4;b[i]=n>>16;b[i+1]=n>>8&255;b[i+2]=n&255;b[i+3]=255;}}
fs.writeFileSync('assets/gear/'+slot+'_'+r+'.png',Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(b)),chunk('IEND',Buffer.alloc(0))]));}
