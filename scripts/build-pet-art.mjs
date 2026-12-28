// Bộ sprite linh sủng gốc (bản lưu dự phòng): các mảng pixel vẽ thủ công.
// Mỗi ô 72x64. Sáu cột: đứng, bước A, bước B, thi triển, cử động nhẹ, nghỉ.
// Ba hàng: ngang phải (lật X cho trái), nhìn xuống, nhìn lên.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';

const W=72,H=64;
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// Không ghi đè bộ linh thú mới. Dùng build-pet-premium-art.mjs cho game.
const out=path.join(root,'assets','pets','legacy');
fs.mkdirSync(out,{recursive:true});
const palettes={
 jadeFox:{ink:'#193337',dark:'#235c53',mid:'#388b72',main:'#65c7a0',light:'#a8e6c0',white:'#e4f4d6',gold:'#edc780',shade:'#609d97'},
 frostCrane:{ink:'#28374c',dark:'#3b6481',mid:'#649bb9',main:'#a8d8e4',light:'#d7eef1',white:'#fff8e5',gold:'#e9bc76',shade:'#8eb7ce'},
 emberKirin:{ink:'#492a30',dark:'#8c3e38',mid:'#bc543d',main:'#e57f49',light:'#f3ad60',white:'#ffe1a0',gold:'#efcb72',shade:'#6c3737'}
};
class Pixels{
 constructor(){this.buf=Buffer.alloc(W*H*4);}
 pixel(x,y,c){if(x<0||x>=W||y<0||y>=H)return;const i=(y*W+x)*4,n=parseInt(c.slice(1),16);this.buf[i]=n>>16;this.buf[i+1]=n>>8&255;this.buf[i+2]=n&255;this.buf[i+3]=255;}
 rect(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.pixel(i,j,c);}
 line(x0,y0,x1,y1,c){let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx+dy;for(;;){this.pixel(x0,y0,c);if(x0===x1&&y0===y1)break;let e=2*err;if(e>=dy){err+=dy;x0+=sx;}if(e<=dx){err+=dx;y0+=sy;}}}
 poly(points,c,ink){let min=Math.min(...points.map(p=>p[1])),max=Math.max(...points.map(p=>p[1]));for(let y=min;y<=max;y++){let cross=[];for(let i=0,j=points.length-1;i<points.length;j=i++){let [x1,y1]=points[j],[x2,y2]=points[i];if(y1===y2)continue;if(y+.5>=Math.min(y1,y2)&&y+.5<Math.max(y1,y2))cross.push(x1+(y+.5-y1)*(x2-x1)/(y2-y1));}cross.sort((a,b)=>a-b);for(let i=0;i+1<cross.length;i+=2)for(let x=Math.ceil(cross[i]-.5);x<=Math.floor(cross[i+1]-.5);x++)this.pixel(x,y,c);}if(ink)for(let i=0;i<points.length;i++)this.line(...points[i],...points[(i+1)%points.length],ink);}
}
const draw=(p,c)=>({
 shape:(pts,col)=>p.poly(pts,c[col]||col,c.ink),
 fill:(pts,col)=>p.poly(pts,c[col]||col),
 line:(x,y,x2,y2,col)=>p.line(x,y,x2,y2,c[col]||col),
 rect:(x,y,w,h,col)=>p.rect(x,y,w,h,c[col]||col)
});
const shift=(pts,x=0,y=0)=>pts.map(([a,b])=>[a+x,b+y]);

function fox(p,c,f){
 const {shape:s,fill:q,line:l,rect:r}=draw(p,c),bob=f===2?-2:f===5?3:0,head=f===3?1:0,tail=f===1||f===4?2:f===2||f===5?-2:0;
 // Ba đuôi tách nhau, uốn thành hình ngọn linh diệm.
 s(shift([[32,42],[21,39],[11,31],[8,21],[11,11],[18,6],[16,16],[22,24],[31,29],[37,35]],0,tail),'mid');
 q(shift([[10,21],[11,12],[18,7],[16,16],[21,23],[17,25],[14,23]],0,tail),'white');
 q(shift([[14,27],[21,29],[29,34],[31,39],[22,35]],0,tail),'light');
 s(shift([[29,44],[17,45],[7,39],[3,29],[4,21],[11,27],[19,31],[29,31],[35,37]],0,-tail),'main');
 q(shift([[4,23],[11,28],[17,31],[13,34],[11,38],[7,35]],0,-tail),'white');
 q(shift([[12,38],[20,39],[28,36],[31,38],[25,43],[18,43]],0,-tail),'mid');
 s(shift([[33,38],[25,28],[26,19],[32,13],[38,10],[35,19],[38,26],[42,32],[41,38]],0,tail),'dark');
 q(shift([[27,20],[32,14],[38,10],[35,19],[37,25],[31,27]],0,tail),'white');
 // Chân sau, chân phía khuất, thân và chân trước.
 const step=f===1?3:f===2?-3:f===3?-2:0;
 s([[31,43+bob],[37,44+bob],[36-step,50],[38-step,55],[33-step,56],[30-step,51]],'dark');
 s([[49,42+bob],[54,43+bob],[54+step,51],[57+step,55],[51+step,56],[49+step,51]],'dark');
 s(shift([[24,37],[29,29],[39,27],[47,29],[53,35],[56,43],[50,49],[42,50],[34,47],[27,46]],0,bob),'main');
 q(shift([[26,37],[30,32],[40,30],[46,32],[39,35],[34,39],[31,43]],0,bob),'light');
 q(shift([[27,43],[36,42],[42,46],[51,43],[51,47],[42,49],[33,46]],0,bob),'mid');
 s([[29,40+bob],[36,40+bob],[38,43],[34+step,50],[35+step,56],[29+step,56],[28+step,52],[31+step,47]],'main');
 q([[29+step,52],[34+step,52],[35+step,55],[30+step,55]],'white');
 s([[46,40+bob],[52,40+bob],[53,47],[50-step,52],[52-step,57],[46-step,57],[45-step,53]],'light');
 q([[46-step,53],[51-step,53],[51-step,56],[46-step,56]],'white');
 // Đầu hồ ly, tai nhọn, ngực lông trắng và vòng ngọc.
 const h=(pts)=>shift(pts,head,bob);
 s(h([[40,33],[43,26],[52,24],[57,29],[59,38],[55,45],[49,46],[47,42],[43,40]]),'white');
 s(h([[43,29],[39,15],[41,12],[50,19],[54,23],[58,14],[63,12],[62,26],[65,31],[65,35],[69,39],[65,42],[58,42],[54,40],[49,37],[44,35]]),'main');
 q(h([[42,15],[47,20],[49,24],[44,23]]),'shade');
 q(h([[58,22],[61,15],[61,25],[58,28]]),'dark');
 q(h([[45,27],[48,23],[54,25],[58,29],[56,32],[47,32]]),'light');
 q(h([[51,34],[55,31],[59,33],[65,35],[68,39],[65,41],[58,41],[54,38]]),'white');
 q(h([[43,33],[48,31],[51,33],[49,36],[46,37]]),'light');
 r(56+head,30+bob,3,3,'ink');r(57+head,30+bob,1,1,'white');
 if(f===4||f===5){r(56+head,30+bob,3,3,'light');r(56+head,32+bob,3,1,'ink');}
 r(66+head,38+bob,3,2,'ink');
 l(46+head,39+bob,52+head,43+bob,'gold');r(51+head,43+bob,3,3,'gold');r(52+head,44+bob,1,1,'dark');
 q(h([[52,26],[54,24],[56,26],[54,29]]),'gold');
 r(54+head,25+bob,1,2,'white');
 // Các cụm màu lông đuôi và chấm ngọc nhỏ.
 l(20,33,24,35,'light');r(36,34+bob,3,1,'white');r(39,36+bob,2,1,'light');
}

function crane(p,c,f){
 const {shape:s,fill:q,line:l,rect:r}=draw(p,c),mode=f===4?0:f===5?2:f,b=f===2?-3:f===3?-1:f===5?2:0;
 // Cánh xa và dải lông đuôi.
 const wing=f===1?[[34,35],[29,20],[31,10],[37,5],[36,16],[40,23],[44,33]]:
 f===2?[[34,35],[23,27],[17,17],[25,20],[36,24],[43,32]]:
 f===3?[[36,35],[24,19],[20,7],[27,14],[35,17],[44,32]]:
 [[33,36],[25,26],[22,17],[28,19],[35,27],[43,32]];
 s(shift(wing,0,b),'shade');
 q(shift([[33,34],[30,26],[35,29],[40,33]],0,b),'light');
 s(shift([[30,36],[19,35],[8,29],[12,38],[19,43],[9,45],[23,47],[36,42]],0,b),'mid');
 q(shift([[10,31],[19,36],[29,38],[25,40],[19,39]],0,b),'light');
 q(shift([[12,45],[22,42],[29,42],[26,45]],0,b),'white');
 // Hai chân mảnh, khớp gối và ngón chân, bước theo từng khung.
 const step=f===1?4:f===2?-4:0;
 s([[36,42+b],[40,42+b],[39+step,49],[37+step,54],[42+step,55],[42+step,57],[35+step,57],[34+step,54],[36,49]],'dark');
 s([[43,41+b],[47,42+b],[46-step,49],[45-step,55],[50-step,56],[50-step,58],[43-step,58],[42-step,55],[44,49]],'gold');
 l(44,44+b,45-step,49,'white');l(45-step,55,48-step,56,'light');
 // Thân thanh mảnh của hạc và cổ chữ S.
 s(shift([[23,34],[32,29],[43,29],[48,26],[49,18],[50,13],[55,9],[61,10],[64,14],[62,18],[57,19],[55,24],[55,34],[51,42],[43,46],[33,45],[23,41]],0,b),'white');
 q(shift([[26,38],[35,40],[42,40],[48,35],[52,28],[53,22],[56,20],[54,33],[50,41],[42,45],[33,44]],0,b),'main');
 q(shift([[49,26],[51,17],[54,13],[58,14],[55,17],[53,26]],0,b),'light');
 // Cánh gần, khác biệt rõ giữa đứng, vỗ cánh và tung chiêu.
 const wings=[
 [[38,31],[32,28],[24,31],[16,34],[23,39],[17,42],[30,44],[42,40],[44,35]],
 [[39,33],[31,26],[23,17],[20,7],[28,13],[32,18],[39,24],[44,32]],
 [[39,32],[29,33],[17,39],[11,49],[21,47],[29,43],[35,46],[44,38]],
 [[40,31],[33,20],[33,8],[40,2],[42,13],[47,20],[48,30],[45,35]]
 ];
 s(shift(wings[mode],0,b),'main');
 const highlights=[
 [[40,32],[32,30],[26,33],[20,35],[30,36],[25,39],[34,40],[42,37]],
 [[40,31],[32,24],[24,16],[22,9],[28,14],[34,22],[43,31]],
 [[40,34],[30,35],[23,39],[15,46],[25,43],[30,40],[37,40],[43,36]],
 [[40,31],[35,20],[35,9],[40,4],[41,14],[45,22],[46,29]]
 ];
 q(shift(highlights[mode],0,b),'white');
 const tips=[
 [[18,34],[26,37],[21,40],[32,42],[29,44],[17,42],[23,39]],
 [[20,7],[25,10],[29,18],[24,15]],
 [[12,48],[18,41],[22,44],[21,47]],
 [[33,8],[40,2],[41,9],[36,12]]
 ];q(shift(tips[mode],0,b),'dark');
 // Chỏm lông băng, mỏ vàng, mắt.
 s(shift([[52,12],[50,7],[55,9],[59,5],[61,9],[60,12]],0,b),'mid');
 q(shift([[56,10],[59,6],[60,10]],0,b),'light');
 s(shift([[63,13],[69,16],[64,18],[60,16]],0,b),'gold');
 r(59,13+b,2,2,'ink');r(59,13+b,1,1,'white');
 if(f===4||f===5)r(59,13+b,2,1,'mid');
 l(55,19+b,58,19+b,'mid');
 r(51,29+b,1,3,'shade');r(50,33+b,1,2,'main');
}

function kirin(p,c,f){
 const {shape:s,fill:q,line:l,rect:r}=draw(p,c),b=f===2?-1:f===5?3:0,step=f===1?3:f===2?-3:f===3?-2:0,head=f===3?1:0;
 // Đuôi vân lửa tách lớp.
 s(shift([[29,40],[17,39],[8,31],[5,20],[8,12],[13,20],[19,15],[18,24],[26,27],[33,33]],0,b),'dark');
 q(shift([[7,19],[8,13],[13,22],[19,17],[17,26],[24,29],[21,34],[13,29]],0,b),'main');
 q(shift([[9,18],[13,25],[17,25],[19,28],[16,29],[12,26]],0,b),'white');
 // Bốn chân và móng guốc có nẹp đồng.
 s([[27,42+b],[34,43+b],[34-step,50],[36-step,55],[28-step,55],[27-step,51]],'dark');
 s([[48,41+b],[54,43+b],[54+step,50],[57+step,55],[50+step,56],[48+step,51]],'dark');
 s(shift([[24,36],[29,28],[38,26],[48,28],[55,34],[57,42],[51,48],[40,49],[30,47],[24,43]],0,b),'main');
 q(shift([[26,35],[30,30],[39,28],[46,31],[40,34],[32,38],[27,41]],0,b),'light');
 q(shift([[27,42],[35,42],[40,45],[50,42],[54,43],[50,47],[40,48],[31,46]],0,b),'mid');
 s([[29,41+b],[36,41+b],[37,45],[33+step,51],[35+step,57],[27+step,57],[27+step,52]],'main');
 s([[46,40+b],[53,41+b],[54,45],[51-step,52],[53-step,58],[45-step,58],[45-step,53]],'main');
 r(27+step,53,7,2,'gold');r(27+step,55,8,2,'shade');r(45-step,54,7,2,'gold');r(45-step,56,8,2,'shade');
 // Vảy vàng đỏ trên sườn, đường sống lưng và bờm lửa.
 s(shift([[26,32],[28,25],[32,28],[36,23],[40,26],[45,20],[49,22],[49,35],[43,38],[35,35]],0,b),'mid');
 q(shift([[28,30],[32,30],[36,26],[39,29],[45,23],[47,25],[44,31],[37,32]],0,b),'gold');
 for(const [x,y] of [[31,36],[37,35],[43,36],[34,40],[40,40],[46,40]]){
  l(x,y+b,x+2,y+1+b,'white');l(x+2,y+1+b,x+4,y+b,'light');r(x+2,y+2+b,1,1,'dark');
 }
 const h=pts=>shift(pts,head,b);
 s(h([[44,36],[41,27],[45,18],[46,12],[51,16],[53,10],[57,17],[60,17],[59,29],[62,34],[56,44],[50,46],[47,40]]),'mid');
 q(h([[44,28],[47,18],[49,22],[52,15],[55,21],[52,29],[57,37],[51,43],[49,36]]),'light');
 q(h([[48,23],[52,20],[52,27],[49,30]]),'white');
 // Sừng phân nhánh màu kim, đầu rồng, mũi và râu.
 s(h([[53,20],[49,12],[46,8],[46,4],[50,8],[53,13],[57,10],[58,4],[61,2],[60,12],[55,19]]),'gold');
 q(h([[47,6],[50,10],[53,14],[54,13],[58,10],[59,5],[60,4],[59,11],[55,17]]),'white');
 s(h([[48,23],[47,17],[51,19],[54,23],[61,21],[65,25],[65,29],[69,32],[69,37],[64,39],[58,36],[54,32],[49,31]]),'main');
 q(h([[52,24],[58,23],[62,25],[61,28],[55,29],[51,28]]),'light');
 q(h([[60,29],[64,29],[68,33],[68,36],[64,38],[58,34]]),'gold');
 r(60+head,25+b,3,3,'ink');r(60+head,25+b,1,1,'white');r(67+head,33+b,2,2,'dark');
 if(f===4||f===5){r(60+head,25+b,3,3,'light');r(60+head,27+b,3,1,'ink');}
 l(62+head,38+b,57+head,43+b,'gold');l(66+head,39+b,63+head,44+b,'light');
 q(h([[55,29],[57,27],[59,29],[57,31]]),'white');
 r(42,30+b,2,2,'white');
}

// Hướng dọc vẽ nguyên bản: không xoay/lật hình ngang.
// Đầu, bờm, đuôi và cánh được phân lớp khác nhau ở mặt trước/mặt sau.
function foxVertical(p,c,f,back){
 const {shape:s,fill:q,line:l,rect:r}=draw(p,c);
 const step=f===1?3:f===2?-3:0,b=f===5?3:f===2?-1:f===3?-2:0,blink=f>=4,t=f===4?2:f===1?-2:0;
 const body=()=>{
  s([[25,27+b],[34,23+b],[43,25+b],[50,35+b],[48,47+b],[42,51+b],[28,50+b],[23,44+b]],'main');
  q([[25,31+b],[30,27+b],[36,28+b],[32,39+b],[25,43+b]],'light');
  q([[39,31+b],[47,35+b],[47,45+b],[41,49+b],[37,46+b]],'mid');
  for(const [x,d] of [[25,step],[40,-step]]){
   s([[x,42+b],[x+8,42+b],[x+9,49+d],[x+8,55+d],[x,55+d],[x-1,50+d]],'main');
   q([[x,51+d],[x+8,51+d],[x+8,54+d],[x,54+d]],'white');
  }
 };
 const tails=(behind)=>{
  const dy=behind?0:15;
  s(shift([[28,39],[16,35],[7,26],[6,16],[12,8],[12,18],[19,23],[30,28]],0,dy+t),'mid');
  q(shift([[7,16],[12,9],[12,18],[19,23],[13,25],[8,21]],0,dy+t),'white');
  s(shift([[43,39],[55,35],[64,26],[65,16],[59,8],[59,18],[52,23],[41,28]],0,dy-t),'main');
  q(shift([[64,16],[59,9],[59,18],[52,23],[58,25],[63,21]],0,dy-t),'white');
  if(behind){
   s(shift([[28,39],[27,24],[31,10],[38,4],[37,16],[44,25],[43,38]],0,t),'dark');
   q(shift([[31,11],[38,5],[37,16],[42,24],[35,26],[30,20]],0,t),'white');
  }else{
   s(shift([[32,39],[28,45],[30,53],[36,60],[43,55],[45,46],[41,38]],0,Math.min(1,b)),'dark');
   q(shift([[31,52],[36,59],[42,54],[43,49],[37,51]],0,Math.min(1,b)),'white');
  }
 };
 const head=()=>{
  const y=back?-8:5+b+(f===3?2:0);
  const h=pts=>shift(pts,0,y);
  s(h([[20,23],[16,12],[19,9],[29,16],[36,15],[43,16],[53,9],[56,12],[52,24],[54,32],[47,39],[36,42],[25,39],[18,32]]),'main');
  q(h([[19,13],[24,18],[22,21],[19,19]]),'dark');
  q(h([[53,13],[47,19],[50,22],[53,19]]),'dark');
  q(h([[23,24],[28,19],[36,18],[44,19],[49,24],[43,29],[29,29]]),'light');
  if(!back){
   q(h([[20,31],[26,29],[32,34],[36,32],[40,34],[46,29],[52,31],[46,37],[36,41],[26,37]]),'white');
   r(28,27+y,3,blink?1:3,'ink');r(41,27+y,3,blink?1:3,'ink');
   if(!blink){r(28,27+y,1,1,'white');r(41,27+y,1,1,'white');}
   r(34,35+y,4,2,'ink');l(36,37+y,36,38+y,'dark');
   q(h([[33,23],[36,19],[39,23],[36,26]]),'gold');r(36,21+y,1,2,'white');
   l(28,40+y,36,44+y,'gold');l(36,44+y,44,40+y,'gold');r(35,43+y,3,3,'gold');
  }else{
   q(h([[23,30],[29,27],[36,30],[43,27],[49,30],[44,36],[36,39],[28,36]]),'mid');
   l(30,29+y,35,33+y,'light');l(42,29+y,37,33+y,'light');
  }
 };
 if(!back){tails(true);body();head();}
 else{head();body();tails(false);}
}

function craneVertical(p,c,f,back){
 const {shape:s,fill:q,line:l,rect:r}=draw(p,c);
 const b=f===2?-2:f===5?3:0,step=f===1?3:f===2?-3:0,flap=f===1||f===3,low=f===2||f===5;
 // Hai chân, lông đuôi và thân.
 for(const [x,d] of [[30,step],[40,-step]]){
  s([[x,41+b],[x+3,41+b],[x+2,53+d],[x+6,55+d],[x+6,57+d],[x-1,57+d],[x-2,54+d]],'gold');
  l(x,46+b,x,53+d,'white');
 }
 if(!back)s([[27,28],[28,17],[34,12],[39,12],[45,18],[46,28],[40,31],[31,31]],'mid');
 s([[27,27+b],[36,23+b],[45,27+b],[49,38+b],[44,49+b],[36,52+b],[28,49+b],[23,38+b]],'white');
 q([[27,32+b],[36,28+b],[44,32+b],[46,42+b],[41,49+b],[35,50+b],[27,44+b]],'light');
 q([[36,35+b],[42,36+b],[46,42+b],[41,49+b],[36,51+b]],'main');
 // Hai cánh riêng, không dùng flipY. Vỗ cánh mở mạnh khi bước/thi triển.
 const wing=flap?[[29,29],[20,20],[11,7],[6,5],[9,20],[15,33],[24,41],[32,37]]:
 low?[[30,30],[20,33],[10,45],[6,52],[15,49],[22,47],[31,41]]:
 [[29,29],[21,27],[14,31],[11,38],[19,43],[28,46],[33,37]];
 for(const side of [-1,1]){
  const m=pts=>pts.map(([x,y])=>[side===-1?x:72-x,y+b]);
  s(m(wing),'main');
  const highlight=flap?[[28,30],[20,23],[12,12],[11,20],[17,31],[25,38]]:
  low?[[29,33],[21,36],[12,47],[20,44],[28,40]]:
  [[28,30],[21,29],[16,33],[15,37],[23,39],[29,38]];
  q(m(highlight),'white');
  q(m(flap?[[6,5],[12,10],[15,20],[10,17]]:low?[[6,52],[10,45],[15,45],[12,50]]:[[11,38],[18,40],[24,43],[18,43]]),'dark');
 }
 const h=f===5?4:f===4?1:0;
 if(back){
  s([[31,31+b],[31,18+h],[34,11+h],[40,11+h],[43,17+h],[41,30+b],[38,36+b],[34,36+b]],'light');
  q([[36,15+h],[40,14+h],[41,20+h],[38,30+b],[35,32+b]],'main');
  s([[33,12+h],[30,7+h],[35,9+h],[39,5+h],[42,9+h],[40,13+h]],'mid');
  s([[31,43+b],[41,43+b],[45,52+b],[36,49+b],[27,52+b]],'dark');
  q([[31,44+b],[41,44+b],[42,49+b],[36,47+b],[30,49+b]],'white');
 }else{
  s([[31,39+b],[30,26+h],[29,17+h],[32,12+h],[40,12+h],[43,17+h],[42,26+h],[40,39+b],[36,42+b]],'white');
  q([[31,18+h],[34,16+h],[36,20+h],[36,38+b],[32,36+b]],'light');
  s([[33,12+h],[31,7+h],[35,9+h],[39,5+h],[41,10+h],[40,13+h]],'mid');
  q([[34,12+h],[38,7+h],[39,11+h]],'white');
  r(31,17+h,2,f>=4?1:2,'ink');r(40,17+h,2,f>=4?1:2,'ink');
  s([[33,20+h],[39,20+h],[36,28+h]],'gold');r(35,21+h,2,2,'white');
 }
}

function kirinVertical(p,c,f,back){
 const {shape:s,fill:q,line:l,rect:r}=draw(p,c),b=f===2?-1:f===5?3:f===3?-2:0,step=f===1?3:f===2?-3:0;
 const body=()=>{
  s([[23,30+b],[28,24+b],[43,24+b],[49,30+b],[50,44+b],[44,51+b],[28,51+b],[22,44+b]],'main');
  q([[25,32+b],[31,27+b],[36,31+b],[33,43+b],[25,44+b]],'light');
  q([[39,31+b],[46,31+b],[48,43+b],[43,49+b],[38,46+b]],'mid');
  for(const [x,d] of [[25,step],[40,-step]]){
   s([[x,39+b],[x+8,39+b],[x+8,50+d],[x+9,55+d],[x-1,55+d],[x-1,50+d]],'main');
   r(x,51+d,8,2,'gold');r(x-1,53+d,10,2,'shade');
  }
  for(const [x,y] of [[28,34],[35,34],[42,34],[31,39],[38,39],[34,44]]){
   l(x,y+b,x+2,y+2+b,'white');l(x+2,y+2+b,x+4,y+b,'gold');
  }
 };
 const head=()=>{
  const dy=back?-4:3+b;
  const h=pts=>shift(pts,0,dy);
  // Bờm lửa, sừng đối xứng phân nhánh.
  s(h([[19,30],[18,22],[23,17],[22,12],[29,16],[33,12],[39,12],[43,16],[50,12],[49,18],[54,23],[53,32],[45,41],[36,44],[27,41]]),'mid');
  q(h([[21,29],[24,20],[28,23],[33,16],[36,20],[40,16],[44,23],[48,20],[51,29],[46,38],[36,41],[26,38]]),'light');
  for(const side of [-1,1]){
   const m=pts=>pts.map(([x,y])=>[side===-1?x:72-x,y+dy]);
   s(m([[29,20],[24,14],[19,10],[19,5],[23,8],[27,13],[28,6],[31,5],[31,14],[34,19]]),'gold');
   q(m([[20,6],[23,9],[27,14],[29,8],[30,6],[30,14],[32,18],[28,17]]),'white');
  }
  s(h([[25,24],[29,20],[43,20],[47,24],[49,33],[43,39],[36,41],[29,39],[23,33]]),'main');
  q(h([[27,24],[33,22],[39,22],[45,24],[42,29],[30,29]]),'light');
  if(!back){
   s(h([[29,31],[36,29],[43,31],[46,36],[42,40],[30,40],[26,36]]),'gold');
   r(28,27+dy,3,f>=4?1:3,'ink');r(41,27+dy,3,f>=4?1:3,'ink');
   if(f<4){r(28,27+dy,1,1,'white');r(41,27+dy,1,1,'white');}
   r(31,35+dy,2,2,'dark');r(39,35+dy,2,2,'dark');
   l(32,39+dy,40,39+dy,'dark');l(27,37+dy,23,43+dy,'gold');l(45,37+dy,49,43+dy,'gold');
   q(h([[33,24],[36,20],[39,24],[36,27]]),'white');
  }else{
   q(h([[25,30],[30,28],[36,31],[42,28],[47,30],[43,37],[36,40],[29,37]]),'dark');
   l(30,31+dy,35,35+dy,'light');l(42,31+dy,37,35+dy,'light');
  }
 };
 if(back){
  head();body();
  const d=f===4?3:f===1?-3:0;
  s(shift([[33,42],[29,46],[31,51],[25,56],[33,60],[42,56],[46,49],[41,42]],d,0),'dark');
  q(shift([[31,46],[35,43],[40,45],[42,50],[37,54],[32,57],[34,51]],d,0),'main');
  q(shift([[34,47],[37,46],[39,50],[35,54],[36,50]],d,0),'white');
 }else{
  s([[39,35],[48,26],[53,16],[59,9],[60,18],[65,24],[59,32],[51,39]],'mid');
  q([[54,17],[59,10],[59,18],[63,24],[57,28],[53,25]],'white');
  body();head();
 }
}

function crc32(buf){let c=0xffffffff;for(const n of buf){c^=n;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type),h=Buffer.alloc(4),crc=Buffer.alloc(4);h.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([t,data])));return Buffer.concat([h,t,data,crc]);}
function png(w,h,rgba){const head=Buffer.alloc(13),raw=Buffer.alloc((w*4+1)*h);head.writeUInt32BE(w,0);head.writeUInt32BE(h,4);head[8]=8;head[9]=6;for(let y=0;y<h;y++)rgba.copy(raw,y*(w*4+1)+1,y*w*4,(y+1)*w*4);return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);}
for(const [id,drawPet,vertical] of [['jadeFox',fox,foxVertical],['frostCrane',crane,craneVertical],['emberKirin',kirin,kirinVertical]]){
 const cols=6,rows=3;
 const frames=Array.from({length:cols*rows},(_,i)=>{const p=new Pixels(),row=Math.floor(i/cols),f=i%cols;if(!row)drawPet(p,palettes[id],f);else vertical(p,palettes[id],f,row===2);return p.buf;});
 const atlas=Buffer.alloc(W*cols*H*rows*4);
 for(let i=0;i<frames.length;i++)for(let y=0;y<H;y++)frames[i].copy(atlas,((Math.floor(i/cols)*H+y)*W*cols+i%cols*W)*4,y*W*4,(y+1)*W*4);
 fs.writeFileSync(path.join(out,id+'.png'),png(W,H,frames[0]));
 fs.writeFileSync(path.join(out,id+'-sheet.png'),png(W*cols,H*rows,atlas));
}
console.log('Đã vẽ 3 linh sủng, mỗi loại 18 khung ở 3 góc nhìn và 1 ảnh đại diện.');
