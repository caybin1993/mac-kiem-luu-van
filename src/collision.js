// Terrain collision is independent of equipment, combat hitboxes and saved state.
export const PLAYER_RADIUS=15;
export const WALK='walk',FLY='fly';
const BUCKET=128,EPS=.001;
export const isRect=o=>Number.isFinite(o.x1)&&Number.isFinite(o.x2)&&Number.isFinite(o.y1)&&Number.isFinite(o.y2);
export const blocksMode=(o,mode)=>mode!==FLY||o.flyPassable!==true;
export const movementBounds=z=>({left:42,right:z.w-42,top:50,bottom:z.h-50});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const extent=o=>isRect(o)?[o.x1,o.y1,o.x2,o.y2]:[o.x-o.r,o.y-o.r,o.x+o.r,o.y+o.r];

// Segment vs expanded AABB (conservative at corners), and exact circle tests.
function segmentBox(a,b,l,t,r,d){
 let enter=0,exit=1;
 for(const [p,v,lo,hi] of [[a.x,b.x-a.x,l,r],[a.y,b.y-a.y,t,d]]){
  if(Math.abs(v)<EPS){if(p<=lo||p>=hi)return false;continue;}
  const u=(lo-p)/v,w=(hi-p)/v;enter=Math.max(enter,Math.min(u,w));exit=Math.min(exit,Math.max(u,w));
  if(enter>=exit)return false;
 }
 return enter<exit;
}

export class CollisionField{
 constructor(zone,obstacles,mode=WALK){
  this.zone=zone;this.source=obstacles;this.mode=mode;this.bounds=movementBounds(zone);this.cells=new Map();
  this.obstacles=obstacles.filter(o=>blocksMode(o,mode));
  for(const o of this.obstacles){
   const [x1,y1,x2,y2]=extent(o);
   for(let y=Math.floor(y1/BUCKET);y<=Math.floor(y2/BUCKET);y++)for(let x=Math.floor(x1/BUCKET);x<=Math.floor(x2/BUCKET);x++){
    const key=x+','+y;if(!this.cells.has(key))this.cells.set(key,[]);this.cells.get(key).push(o);
   }
  }
 }
 clamp(p){const b=this.bounds;return {x:clamp(p.x,b.left,b.right),y:clamp(p.y,b.top,b.bottom)};}
 inside(p){const b=this.bounds;return p.x>=b.left&&p.x<=b.right&&p.y>=b.top&&p.y<=b.bottom;}
 nearby(x1,y1,x2,y2){
  const out=new Set();
  for(let y=Math.floor(y1/BUCKET);y<=Math.floor(y2/BUCKET);y++)for(let x=Math.floor(x1/BUCKET);x<=Math.floor(x2/BUCKET);x++){
   for(const o of this.cells.get(x+','+y)||[])out.add(o);
  }
  return out;
 }
 free(p,r=PLAYER_RADIUS){
  if(!this.inside(p))return false;
  for(const o of this.nearby(p.x-r,p.y-r,p.x+r,p.y+r)){
   if(isRect(o)){
    if(p.x>o.x1-r+EPS&&p.x<o.x2+r-EPS&&p.y>o.y1-r+EPS&&p.y<o.y2+r-EPS)return false;
   }else if((p.x-o.x)**2+(p.y-o.y)**2<(o.r+r-EPS)**2)return false;
  }
  return true;
 }
 clear(a,b,r=PLAYER_RADIUS){
  if(!this.inside(a)||!this.inside(b))return false;
  const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
  if(d2<EPS*EPS)return this.free(a,r);
  for(const o of this.nearby(Math.min(a.x,b.x)-r,Math.min(a.y,b.y)-r,Math.max(a.x,b.x)+r,Math.max(a.y,b.y)+r)){
   if(isRect(o)){
    if(segmentBox(a,b,o.x1-r+EPS,o.y1-r+EPS,o.x2+r-EPS,o.y2+r-EPS))return false;
   }else{
    const ax=a.x-o.x,ay=a.y-o.y,t=clamp(-(ax*dx+ay*dy)/d2,0,1);
    if((ax+t*dx)**2+(ay+t*dy)**2<(o.r+r-EPS)**2)return false;
   }
  }
  return true;
 }
 // Find a legal point close to the rejected position, including overlapping solids.
 // Test candidate edges first, then rings at 6px resolution; fallback only if needed.
 nearest(p,r=PLAYER_RADIUS,fallback=this.zone.spawn){
  const c=this.clamp(p);if(this.free(c,r))return c;
  let best=null,bestD=Infinity;
  const offer=q=>{q=this.clamp(q);const d=Math.hypot(q.x-c.x,q.y-c.y);if(d<bestD&&this.free(q,r)){best=q;bestD=d;}};
  for(const o of this.nearby(c.x-r,c.y-r,c.x+r,c.y+r)){
   if(isRect(o)){
    offer({x:o.x1-r-.1,y:c.y});offer({x:o.x2+r+.1,y:c.y});
    offer({x:c.x,y:o.y1-r-.1});offer({x:c.x,y:o.y2+r+.1});
   }else{
    const a=Math.atan2(c.y-o.y,c.x-o.x),rad=o.r+r+.1;
    for(let i=0;i<8;i++)offer({x:o.x+Math.cos(a+i*Math.PI/4)*rad,y:o.y+Math.sin(a+i*Math.PI/4)*rad});
   }
  }
  const max=Math.min(384,Math.hypot(this.zone.w,this.zone.h));
  for(let d=6;d<=max&&d<bestD;d+=6){
   const count=Math.max(8,Math.ceil(2*Math.PI*d/9));
   for(let i=0;i<count;i++){const a=i*2*Math.PI/count;offer({x:c.x+Math.cos(a)*d,y:c.y+Math.sin(a)*d});}
  }
  if(best)return best;
  if(fallback){const q=this.clamp(fallback);if(this.free(q,r))return q;}
  // Rare malformed/legacy spawn: select nearest legal grid point, never place inside solids.
  const b=this.bounds;for(let y=b.top;y<=b.bottom;y+=24)for(let x=b.left;x<=b.right;x+=24)offer({x,y});
  return best;
 }
 // Sweep each axis, alternating order by dominant movement. Axis clipping provides
 // wall slide; the segment check prevents crossing even a very thin collider at dash speed.
 move(p,dx,dy,r=PLAYER_RADIUS){
  let q=this.nearest(p,r);if(!q)return {x:p.x,y:p.y};
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/8)),sx=dx/count,sy=dy/count;
  const advance=(axis,delta)=>{
   if(Math.abs(delta)<EPS)return;
   const end=this.clamp({...q,[axis]:q[axis]+delta});if(this.clear(q,end,r)){q=end;return;}
   let lo=0,hi=1;
   for(let i=0;i<9;i++){
    const mid=(lo+hi)/2,m={...q,[axis]:q[axis]+(end[axis]-q[axis])*mid};
    if(this.clear(q,m,r))lo=mid;else hi=mid;
   }
   if(lo>0)q={...q,[axis]:q[axis]+(end[axis]-q[axis])*lo};
  };
  for(let i=0;i<count;i++){
   // An unobstructed exact diagonal is cheaper, and avoids stair-step motion.
   const end=this.clamp({x:q.x+sx,y:q.y+sy});
   if(this.clear(q,end,r)){q=end;continue;}
   if(Math.abs(sx)>=Math.abs(sy)){advance('x',sx);advance('y',sy);}else{advance('y',sy);advance('x',sx);}
  }
  return q;
 }
}
