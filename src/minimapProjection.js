// Presentation-only projection for the circular local radar and rectangular overview.
// Cả hai hướng màn hình dùng cùng radar tròn, giữ đúng tỷ lệ pixel.
export function syncHudRadar(canvas){
  if(!canvas)return;
  if(canvas.width!==112||canvas.height!==112){canvas.width=112;canvas.height=112;}
  canvas.dataset.shape='round';
}
export function minimapProjection(zone, player, width, height, round=false){
  if(!round)return {x:0,y:0,w:width,h:height};
  const span=Math.max(1,Math.min(zone.w,zone.h)*.68);
  const scale=Math.min(width,height)/span;
  const w=zone.w*scale,h=zone.h*scale;
  // Keep the player at the centre even at a map edge; unmapped area is dark.
  return {x:width/2-player.x*scale,y:height/2-player.y*scale,w,h};
}
