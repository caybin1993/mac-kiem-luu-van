// Rendering-only field label layout: stable priority, compact dark outlines, no save/gameplay changes.
export const MAX_LOOT_LABELS = 4;
const overlaps = (a,b,gap=0) =>
  a.x < b.x+b.w+gap && a.x+a.w+gap > b.x &&
  a.y < b.y+b.h+gap && a.y+a.h+gap > b.y;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const font=(px,z)=>`bold ${px/z}px sans-serif`;

export function layoutFieldLabels(ctx, labels, {camera, width, height, zoom=1, player, wing=false, mount=false,insets={}}){
  const z=Math.max(.1,zoom), pad=4/z, gap=2/z;
  // Limit exclusion for very short landscape viewports so names still have a playable band.
  const top=Math.min(height*.36,Math.max(0,insets.top||0)/z);
  const bottom=Math.min(height*.36,Math.max(0,insets.bottom||0)/z);
  const bounds={x:camera.x+pad,y:camera.y+top+pad,w:Math.max(1,width-pad*2),h:Math.max(1,height-top-bottom-pad*2)};
  const half=wing?67:mount?49:24;
  const body={x:player.x-half,y:player.y-(wing?94:mount?76:51),w:half*2,h:(wing?94:mount?76:51)+29};
  const occupied=[body], placed=[];
  let lootCount=0;
  // Pickups beat ground gear; target and boss beat ordinary enemy names.
  const sorted=labels.map((l,i)=>({...l,order:i})).sort((a,b)=>(b.priority||0)-(a.priority||0)||a.order-b.order);
  ctx.save();
  for(const l of sorted){
    if(l.loot&&lootCount>=MAX_LOOT_LABELS)continue;
    if(l.x<bounds.x-45/z||l.x>bounds.x+bounds.w+45/z||l.y<bounds.y-110/z||l.y>bounds.y+bounds.h+50/z)continue;
    const f=l.fontPx||10, h=(f+6+(l.bar?5:0))/z;
    if(h>bounds.h)continue;
    ctx.font=font(f,z);
    const maxText=Math.max(20/z,Math.min(165/z,bounds.w-8/z));
    let display=String(l.text);
    if(ctx.measureText(display).width>maxText){
      while(display.length>1&&ctx.measureText(display+'…').width>maxText)display=display.slice(0,-1);
      display+='…';
    }
    const w=Math.min(bounds.w,ctx.measureText(display).width+8/z);
    const x=clamp(l.x-w/2,bounds.x,bounds.x+bounds.w-w);
    const firstY=l.y-h;
    // Try the intended position, then nearby rows above; try below only as fallback.
    const ys=[firstY,firstY-(h+gap),firstY-2*(h+gap),firstY-3*(h+gap),firstY-4*(h+gap)];
    if(overlaps({x,y:firstY,w,h},body,gap))ys.push(body.y-h-gap,body.y-h*2-gap*2);
    if(l.kind!=='player')ys.push(firstY+h+gap,firstY+2*(h+gap));
    let position=null;
    for(const y0 of ys){
      const rect={x,y:clamp(y0,bounds.y,bounds.y+bounds.h-h),w,h};
      if(!occupied.some(other=>overlaps(rect,other,gap))){position=rect;break;}
    }
    if(!position)continue;
    occupied.push(position);
    placed.push({...l,text:display,rect:position,fontPx:f});
    if(l.loot)lootCount++;
  }
  ctx.restore();
  return placed;
}

export function drawFieldLabels(ctx, placed, zoom=1){
  const z=Math.max(.1,zoom);
  ctx.save();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  // Paint the most important labels last when visual effects overlap.
  for(const l of [...placed].reverse()){
    const r=l.rect, border=1/z;
    ctx.globalAlpha=l.alpha??1;
    ctx.fillStyle='rgba(18,22,28,.86)';
    ctx.fillRect(r.x,r.y,r.w,r.h);
    ctx.strokeStyle=l.kind==='player'?'#6c9a85':l.kind==='boss'?'#a9874d':'#574a37';
    ctx.lineWidth=border;
    ctx.strokeRect(r.x+border/2,r.y+border/2,r.w-border,r.h-border);
    const textH=r.h-(l.bar?5/z:0);
    const tx=r.x+r.w/2, ty=r.y+textH/2;
    ctx.font=font(l.fontPx,z);ctx.strokeStyle='#0a0c10';ctx.lineWidth=2.8/z;
    ctx.strokeText(l.text,tx,ty);ctx.fillStyle=l.color||'#f4e6ce';ctx.fillText(l.text,tx,ty);
    if(l.bar){
      const bw=r.w-4/z, by=r.y+r.h-4/z;
      ctx.fillStyle='#111318';ctx.fillRect(r.x+2/z,by,bw,3/z);
      ctx.fillStyle=l.bar.color;ctx.fillRect(r.x+2/z,by,bw*clamp(l.bar.fraction,0,1),3/z);
    }
  }
  ctx.restore();
}
