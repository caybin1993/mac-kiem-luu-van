// Mẫu chibi 3D cho phòng thử Ngọc Long. Chiếu trực giao từ cùng góc nhìn bản đồ.
const jade=[39,145,127], mint=[82,187,151], gold=[236,176,77], bone=[255,235,168];
const dark=[35,27,53], brow=[39,107,94], cream=[227,190,107];
const tau=2*Math.PI;
const shapes=[];
const faces=(a,b,color,jaw,mesh)=>{
  for(let i=0;i<a.length;i++){
    const k=(i+1)%a.length;
    mesh.push({points:[a[i],b[i],b[k],a[k]],color,jaw});
  }
};
function ellipsoid(x,y,z,rx,ry,rz,color,jaw=false){
  function ring(r){
    const lat=Math.PI*r/8;
    return Array.from({length:12},(_,j)=>{
      const a=tau*j/12;
      return [x+rx*Math.cos(lat),y+ry*Math.sin(lat)*Math.cos(a),z+rz*Math.sin(lat)*Math.sin(a)];
    });
  }
  for(let i=0;i<8;i++)faces(ring(i),ring(i+1),color,jaw,shapes);
}
function tube(knots,color,ribs=7,mesh=shapes){
  let prev;
  for(const [x,y,z,r] of knots){
    const ring=Array.from({length:ribs},(_,j)=>[x+r*Math.cos(tau*j/ribs),y+r*Math.sin(tau*j/ribs),z]);
    if(prev)faces(prev,ring,color,false,mesh);
    prev=ring;
  }
}
ellipsoid(0,0,6,29,25,25,jade);
ellipsoid(21,0,-9,25,16,8,dark);
ellipsoid(28,0,1,22,18,12,mint);
ellipsoid(34,0,4,14,20,9,mint);
ellipsoid(25,0,-14,25,17,7,jade,true);
ellipsoid(30,0,-9,20,12,3,[175,69,97],true);
for(const side of [-1,1]){
  // Mắt to, chân mày nặng và má tròn kiểu chibi.
  ellipsoid(13,side*18,10,13,9,12,brow);
  ellipsoid(18,side*22,9,9,7,9,gold);
  ellipsoid(22,side*26,9,3.4,3.7,6,dark);
  ellipsoid(24,side*27,12,2,2,2,[255,255,235]);
  ellipsoid(14,side*18,18,14,7,5,jade);
  ellipsoid(42,side*10,10,4,3,1.7,dark);
  ellipsoid(-2,side*21,-3,14,7,10,mint);
  // Vảy đắp ở gò má và trán để nối chất liệu với thân sprite.
  for(const [x,y,z] of [[-11,24,7],[-5,25,2],[2,26,-1],[-9,23,-5],[-2,25,-7],[7,23,-5]]){
    shapes.push({
      points:[[x-4,side*y,z],[x,side*(y+2.8),z-3],[x+4,side*y,z],[x,side*y,z+3.8]],
      color:mint,jaw:false
    });
  }
  tube([[-13,side*16,21,6],[-22,side*21,35,4.7],[-31,side*26,47,3],[-32,side*29,59,.25]],gold);
  tube([[-22,side*21,34,4],[-26,side*32,43,2.6],[-25,side*34,51,.15]],gold);
  tube([[-24,side*14,16,8],[-36,side*20,24,5],[-49,side*26,22,.2]],brow);
  tube([[-24,side*19,1,6],[-37,side*25,7,4],[-43,side*29,4,.15]],mint);
  for(let i=0;i<4;i++){
    const x=21+i*6.4;
    tube([[x,side*12,-11-i*.2,.25],[x,side*12,-5,2.6]],bone);
  }
}
for(const [x,y,z] of [[2,0,31],[9,0,30],[14,-6,27],[14,6,27],[19,0,25]]){
  shapes.push({points:[[x-4,y,z],[x,y+3,z+1],[x+4,y,z],[x,y-3,z+1]],color:gold,jaw:false});
}
tube([[-18,0,21,7],[-25,0,34,4.3],[-34,0,37,.15]],mint);

const quantize=n=>Math.round(Math.max(0,Math.min(255,n))/4)*4;
function project(x,y,z){return [x,y*.73-z*.82,y*.82+z*.73];}
export function drawJadeHead3d(ctx,{yaw,pitch,jaw,neck,flash,time}){
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const cj=Math.cos(jaw),sj=Math.sin(jaw);
  function modelPoint([x,y,z],isJaw){
    if(isJaw){
      const u=x-4,v=z+10;
      x=4+u*cj+v*sj;z=-10-u*sj+v*cj;
    }
    const u=x*cp+z*sp;
    const chibi=1.35;
    return [chibi*(u*ca-y*sa),chibi*(u*sa+y*ca),chibi*(-x*sp+z*cp)+23];
  }
  const polys=[];
  function add(points,color,shadeFlash=flash){
    const projected=points.map(p=>project(...p));
    const [a,b,c]=projected;
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
    const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    const norm=Math.hypot(nx,ny,nz)||1;
    const light=.72+.36*Math.abs((nx*.37-ny*.55+nz*.73)/norm);
    const rgb=color.map(n=>quantize(n*light*(1-shadeFlash)+240*shadeFlash));
    polys.push({projected,depth:projected.reduce((s,p)=>s+p[2],0)/projected.length,fill:'rgb('+rgb.join(',')+')'});
  }
  function neckRing(i){
    const u=i/8,v=1-u;
    const [hx,hy,hz]=modelPoint([-19,0,-10],false);
    const [tx,ty,deltaZ]=neck;
    // Đầu dưới của cổ bám theo đốt thân đầu tiên.
    const x=v*v*hx+2*u*v*(hx-ca*27)+u*u*tx;
    const y=v*v*hy+2*u*v*(hy-sa*27)+u*u*ty;
    const z=v*v*hz+2*u*v*5+u*u*deltaZ;
    const txDir=tx-hx,tyDir=ty-hy;
    const length=Math.hypot(txDir,tyDir)||1;
    const r=21+4*Math.sin(u*Math.PI)-7*u;
    return Array.from({length:12},(_,j)=>{
      const a=j*tau/12;
      return [x-r*Math.cos(a)*tyDir/length,y+r*Math.cos(a)*txDir/length,z+r*.82*Math.sin(a)];
    });
  }
  let prev=neckRing(0);
  for(let i=1;i<=8;i++){
    const ring=neckRing(i);
    for(let j=0;j<12;j++){
      const k=(j+1)%12;
      const color=j>=7&&j<=10?cream:((j+i)%3===0?mint:jade);
      add([prev[j],ring[j],ring[k],prev[k]],color,flash*.5);
    }
    prev=ring;
  }
  for(const shape of shapes)add(shape.points.map(point=>modelPoint(point,shape.jaw)),shape.color);
  ctx.save();
  for(const p of polys.sort((a,b)=>a.depth-b.depth)){
    ctx.beginPath();
    for(const [x,y] of p.projected)ctx.lineTo(Math.round(x),Math.round(y));
    ctx.closePath();
    ctx.fillStyle=ctx.strokeStyle=p.fill;
    ctx.lineWidth=.68;
    ctx.stroke();ctx.fill();
  }
  // Hai dải râu kéo dài, cong nhẹ theo nhịp bay.
  ctx.lineCap='round';
  for(const side of [-1,1]){
    const pts=[[40,side*13,3],[54,side*27,7],[-5,side*46,6+Math.sin(time*4+side)*6],[-34,side*38,14]];
    const [a,b,c,d]=pts.map(p=>project(...modelPoint(p,false)));
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.bezierCurveTo(b[0],b[1],c[0],c[1],d[0],d[1]);
    ctx.lineWidth=3.8;ctx.strokeStyle='#604044';ctx.stroke();
    ctx.lineWidth=2;ctx.strokeStyle='#ffe7a0';ctx.stroke();
  }
  ctx.restore();
}
