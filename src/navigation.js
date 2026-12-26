// A* shares the same circle/rectangle terrain rules as manual movement.
import { CollisionField,PLAYER_RADIUS,WALK } from './collision.js';
const CELL=24, CLEARANCE=PLAYER_RADIUS;
export class Navigator {
  constructor(zone, obstacles,mode=WALK,field=null) {
    this.zone=zone; this.obstacles=obstacles;this.mode=mode;
    this.field=field||new CollisionField(zone,obstacles,mode);
    this.cols=Math.max(1,Math.floor((zone.w-84)/CELL)+1);
    this.rows=Math.max(1,Math.floor((zone.h-100)/CELL)+1);
    this.blocked=new Uint8Array(this.cols*this.rows);
    for(let i=0;i<this.blocked.length;i++)if(!this.field.free(this.point(i),CLEARANCE))this.blocked[i]=1;
    this.reset();
  }
  reset(){this.route=[];this.goal=null;this.retryAt=0;}
  point(i){return {x:42+(i%this.cols)*CELL,y:50+Math.floor(i/this.cols)*CELL};}
  clear(a,b){return this.field.clear(a,b,CLEARANCE);}
  near(p){
    const cx=Math.max(0,Math.min(this.cols-1,Math.round((p.x-42)/CELL)));
    const cy=Math.max(0,Math.min(this.rows-1,Math.round((p.y-50)/CELL)));
    let best=-1, bd=Infinity;
    for(let y=Math.max(0,cy-3);y<=Math.min(this.rows-1,cy+3);y++)for(let x=Math.max(0,cx-3);x<=Math.min(this.cols-1,cx+3);x++){
      const i=y*this.cols+x;if(this.blocked[i])continue;
      const pt=this.point(i),d=Math.hypot(pt.x-p.x,pt.y-p.y);
      if(d<bd&&this.clear(p,pt)){best=i;bd=d;}
    }
    return best;
  }
  plan(a,b){
    if(!this.field.free(a,CLEARANCE))a=this.field.nearest(a,CLEARANCE);
    if(!this.field.free(b,CLEARANCE))b=this.field.nearest(b,CLEARANCE);
    if(!a||!b)return [];
    if(this.clear(a,b))return [b];
    const start=this.near(a),end=this.near(b);
    if(start<0||end<0)return [];
    const n=this.blocked.length,g=new Float64Array(n);g.fill(Infinity);
    const parent=new Int32Array(n);parent.fill(-1);
    const done=new Uint8Array(n),open=[{i:start,f:0}];g[start]=0;
    const endP=this.point(end);
    const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    while(open.length){
      let j=0;for(let k=1;k<open.length;k++)if(open[k].f<open[j].f)j=k;
      const i=open[j].i;open[j]=open[open.length-1];open.pop();
      if(done[i])continue;done[i]=1;
      if(i===end){
        const raw=[b];let cur=end;
        while(cur!==start&&cur>=0){raw.push(this.point(cur));cur=parent[cur];}
        raw.push(this.point(start));raw.reverse();
        const smooth=[];let pos=a;
        for(let k=0;k<raw.length;){
          let j=raw.length-1;while(j>k&&!this.clear(pos,raw[j]))j--;
          if(!this.clear(pos,raw[j]))return [];
          smooth.push(raw[j]);pos=raw[j];k=j+1;
        }
        return smooth;
      }
      const x=i%this.cols,y=Math.floor(i/this.cols);
      for(const [dx,dy] of dirs){
        const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=this.cols||ny>=this.rows)continue;
        const ni=ny*this.cols+nx;if(done[ni]||this.blocked[ni])continue;
        if(dx&&dy&&(this.blocked[y*this.cols+nx]||this.blocked[ny*this.cols+x]))continue;
        if(!this.clear(this.point(i),this.point(ni)))continue;
        const ng=g[i]+(dx&&dy?Math.SQRT2:1);
        if(ng>=g[ni])continue;g[ni]=ng;parent[ni]=i;
        const p=this.point(ni);open.push({i:ni,f:ng+Math.hypot(p.x-endP.x,p.y-endP.y)/CELL});
      }
    }
    return [];
  }
  next(a,b,time){
    if(this.clear(a,b)){this.goal={...b};this.route=[{...b}];return b;}
    const changed=!this.goal||Math.hypot(b.x-this.goal.x,b.y-this.goal.y)>52;
    while(this.route.length&&Math.hypot(a.x-this.route[0].x,a.y-this.route[0].y)<9)this.route.shift();
    if(changed||(!this.route.length&&time>=this.retryAt)|| (this.route.length&&!this.clear(a,this.route[0]))){
      this.goal={...b};this.route=this.plan(a,b);this.retryAt=time+.65;
    }
    return this.route[0]||null;
  }
}
