// Six original pixel-cut garment silhouettes. Shapes are defined on a 32x32 tailoring grid,
// then rasterized directly into the actual animated frame with nearest-neighbor pixels.
const mirror=poly=>poly.map(([x,y])=>[32-x,y]);
const pair=poly=>[poly,mirror(poly)];
const cuts={
 kim:{shoulder:[[0,8],[1,3],[6,0],[10,4],[13,10],[7,12],[3,10]],hem:[[1,20],[11,17],[15,25],[9,31],[6,27],[1,30]],chest:[[11,5],[16,2],[21,5],[19,12],[16,16],[13,12]],pattern:'fang'},
 moc:{shoulder:[[0,9],[3,1],[9,3],[13,8],[9,14],[5,10]],hem:[[0,18],[9,16],[15,23],[10,31],[4,27],[1,29]],chest:[[10,4],[16,8],[22,4],[20,14],[16,18],[12,14]],pattern:'scale'},
 thuy:{shoulder:[[0,8],[3,0],[5,5],[8,1],[12,9],[9,13],[4,11]],hem:[[1,20],[9,17],[14,23],[11,31],[7,26],[3,31]],chest:[[16,2],[23,8],[16,17],[9,8]],pattern:'ice'},
 hoa:{shoulder:[[0,10],[0,3],[5,6],[4,0],[10,4],[14,9],[9,14],[5,13]],hem:[[0,19],[7,17],[15,23],[12,31],[8,26],[4,31],[4,24]],chest:[[10,3],[16,6],[22,3],[20,12],[16,18],[12,12]],pattern:'plume'},
 tho:{shoulder:[[0,2],[10,2],[13,6],[13,12],[4,14],[0,10]],hem:[[1,18],[12,18],[14,27],[9,31],[1,29]],chest:[[9,4],[23,4],[23,12],[16,16],[9,12]],pattern:'plate'},
 di:{shoulder:[[0,1],[7,3],[12,8],[14,13],[7,12],[3,8],[3,4]],hem:[[0,17],[8,16],[14,23],[10,31],[7,26],[2,31],[4,22]],chest:[[16,2],[22,5],[24,10],[16,17],[8,10],[10,5]],pattern:'rune'}
};
export const COSTUME_CUTS=Object.freeze(cuts);
const inside=(x,y,p)=>{let ok=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)ok=!ok;}return ok;};
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((x,i)=>Math.round(x*(1-t)+b[i]*t));
function tile(element,x,y){
 switch(element){
 case 'kim':return (x+y)%7===0||y===5;
 case 'moc':return (x+Math.floor(y/3)*2)%5===0&&y%3!==0;
 case 'thuy':return (x+y)%6===0||(x-y+64)%6===0;
 case 'hoa':return (x+y*2)%7===0;
 case 'tho':return y%5===0||(x+Math.floor(y/5)*4)%8===0;
 case 'di':return (x%7===2&&y%7<5)||(y%7===1&&x%7<5);
 }
 return false;
}
// New silhouette pixels are allowed only immediately adjoining real clothing.
// The foreground plate artwork is clipped to the clothing mask, protecting skin/hair/hands.
export function applyCostumeCut(original,dressed,mask,w,h,bounds,look,material,pose='idle',dir='right'){
 if(!bounds||!look||!Object.hasOwn(cuts,look.element)||pose==='prone')return {pixels:dressed,added:0,decorated:0};
 const {left:l,right:r,top:t,bottom:b}=bounds,bw=r-l+1,bh=b-t+1;
 if(bw<5||bh<6)return {pixels:dressed,added:0,decorated:0};
 const design=cuts[look.element],rank=Math.max(0,Math.min(8,look.rank|0)),palette=material.shade.map(hex),trim=hex(material.trim);
 const px=Math.max(1,Math.round(Math.min(bw,bh)/24)),reach=px*(rank>=6?3:rank>=3?2:1);
 const side=dir==='right'||dir==='left',xx=l-reach,yy=t,ww=bw+reach*2,hh=bh;
 const shoulders=pair(design.shoulder),hems=pair(design.hem);
 const shape=(x,y)=>shoulders.some(p=>inside(x,y,p))?1:hems.some(p=>inside(x,y,p))?2:inside(x,y,design.chest)?3:0;
 let added=0,decorated=0;
 const closeToGarment=(x,y)=>{for(let dy=-reach;dy<=reach;dy+=px)for(let dx=-reach;dx<=reach;dx+=px){const sx=x+dx,sy=y+dy;if(sx>=0&&sx<w&&sy>=0&&sy<h&&mask[sy*w+sx])return true;}return false;};
 for(let y=Math.max(0,t);y<=Math.min(h-1,b);y++)for(let x=Math.max(0,xx);x<=Math.min(w-1,r+reach);x++){
  const i=(y*w+x)*4,old=original[i+3],cloth=!!mask[y*w+x];
  if(old>0&&!cloth)continue;
  const gx=Math.floor((x-xx)/ww*32),gy=Math.floor((y-yy)/hh*32);
  const part=shape(gx+.5,gy+.5);if(!part)continue;
  // Do not cover extended arms/skin or append shapes beyond the nearby garment.
  if(!cloth&&(part===3||old!==0||!closeToGarment(x,y)))continue;
  if(side&&part===1&&gx>25&&gy<5)continue;
  const edge=shape(gx-1+.5,gy+.5)!==part||shape(gx+1+.5,gy+.5)!==part||shape(gx+.5,gy-1+.5)!==part||shape(gx+.5,gy+1+.5)!==part;
  let col=edge?palette[0]:palette[part===3?2:((gx+gy)%5===0?2:1)];
  if(!edge&&tile(look.element,gx,gy))col=rank>=3?mix(palette[3],trim,.25+rank*.055):palette[2];
  if(!edge&&rank>=6&&(gy===7||gy===21||part===3&&gx===16))col=trim;
  if(cloth&&part!==3&&rank<2&&!edge)col=mix(col,[dressed[i],dressed[i+1],dressed[i+2]],.48);
  dressed[i]=col[0];dressed[i+1]=col[1];dressed[i+2]=col[2];
  if(!old){dressed[i+3]=255;added++;}else decorated++;
 }
 return {pixels:dressed,added,decorated};
}
