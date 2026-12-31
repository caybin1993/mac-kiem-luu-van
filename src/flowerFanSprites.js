const SIZE=160;
const names=['folded','open','petals','storm','blossom','jade'];
let sheet;

function atlas(){
  if(typeof Image!=='function'||typeof URL!=='function')return null;
  if(!sheet){
    sheet=new Image();
    sheet.src=new URL('../assets/vfx/dao-hoa-phien-atlas.png',import.meta.url).href;
  }
  return sheet.complete&&sheet.naturalWidth===SIZE*3&&sheet.naturalHeight===SIZE*2?sheet:null;
}

atlas();

export function drawFanSprite(ctx,name,{x=0,y=0,size,angle=0,alpha=1,anchorX=.5,anchorY=.5}){
  const source=atlas();
  if(!source)return false;
  if(alpha<=0||size<=0)return true;
  const index=names.indexOf(name);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.globalAlpha=alpha;
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(source,index%3*SIZE,Math.floor(index/3)*SIZE,SIZE,SIZE,-anchorX*size,-anchorY*size,size,size);
  ctx.restore();
  return true;
}
