// Phản hồi Lực Chiến: vòng linh khí mảnh, sắc kim/ngọc; không thêm hitbox.
const TAU=Math.PI*2;
export function drawPowerGainAura(g,fx,player){
 const p=Math.max(0,Math.min(1,fx.life/fx.maxLife)),q=1-p;
 if(!p)return;
 const x=player.x,y=player.y-3,ease=1-Math.pow(1-q,3);
 const radius=19+37*ease;
 g.save();
 // Linh khí tỏa từ chân, không phủ trắng thân nhân vật.
 const halo=g.createRadialGradient(x,y,2,x,y,48);
 halo.addColorStop(0,'rgba(235,224,150,.16)');halo.addColorStop(.45,'rgba(118,217,175,.08)');halo.addColorStop(1,'rgba(118,217,175,0)');
 g.globalAlpha=p;g.fillStyle=halo;g.fillRect(x-48,y-48,96,96);
 for(let i=0;i<2;i++){
  g.strokeStyle=i?'#8de4bf':'#f2cf80';g.lineWidth=i?.8:1.3;g.globalAlpha=p*(i?.65:.88);
  g.beginPath();g.ellipse(x,y-i*5,radius-i*10,(radius-i*10)*.40,0,q*2.5+i*Math.PI,q*2.5+i*Math.PI+Math.PI*1.45);g.stroke();
 }
 // Tám tinh quang thanh mảnh theo xoắn ốc, biến mất ở cuối hoạt ảnh.
 for(let i=0;i<8;i++){
  const a=i*TAU/8+q*2.4,rr=18+ease*(11+i%3*4);
  const px=Math.round(x+Math.cos(a)*rr),py=Math.round(y+Math.sin(a)*rr*.42-q*(36+i%3*8));
  const len=3+(i%3)*2;
  g.globalAlpha=p*(.6+.4*Math.sin(Math.PI*q));g.fillStyle=i%2?'#f9e2a2':'#9deacb';
  g.fillRect(px,py-len,1,len*2+1);g.fillRect(px-2,py,5,1);
  if(i%2===0){g.fillStyle='#fffae5';g.fillRect(px,py,1,2);}
 }
 g.restore();
}
