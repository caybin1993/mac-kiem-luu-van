import {BLOODLINES,ADVANCED_ITEM_NAMES} from './cultivationDepth.js';
import {REALMS} from './data.js';
const names={azure:'Công kích',phoenix:'Sinh lực',turtle:'Phòng thủ'};
const badges={azure:'龙 Thanh Lân',phoenix:'凤 Xích Hoàng',turtle:'玄 Huyền Vũ'};
const realm=i=>REALMS[i]?.name||'Cảnh giới cao';
function bloodlineSvgData(id,color){
 const glyph=id==='phoenix'?'M12 4l4 5 5 1-4 4 1 6-6-3-6 3 1-6-4-4 5-1z':id==='turtle'?'M12 4l7 4v8l-7 4-7-4V8zm0 3v10m-4-5h8':'M7 17c2-6 5-10 10-12-1 5-1 8-4 11 3 0 5-1 7-3-1 5-6 7-13 4z';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#101820"/><circle cx="12" cy="12" r="9.5" fill="none" stroke="${color}" stroke-width="1.2" opacity=".75"/><path d="${glyph}" fill="${color}" fill-opacity=".28" stroke="${color}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
export function bloodlinePanelHtml(p,d){
 return '<div class="bloodline-list">'+BLOODLINES.map(a=>{
  const lv=d.bloodlines[a.id]||0,active=d.activeBlood===a.id,locked=!lv&&p.realmIdx<a.realm,unit=a.id==='azure'?2:3;
  const cost=lv>=5?'Đã đạt viên mãn':lv?120*lv+' Ngọc · '+lv+' '+ADVANCED_ITEM_NAMES['herb'+Math.min(6,lv+3)]:'160 Ngọc · 2 '+ADVANCED_ITEM_NAMES.herb3;
  const fallback=bloodlineSvgData(a.id,a.color);
  return `<article class="blood-card ${active?'blood-active':''} ${locked?'blood-locked':''}" style="--blood-color:${a.color}">
   <div class="blood-portrait"><img src="assets/bloodlines/${a.id}.png" alt="${a.name}" loading="lazy" width="384" height="384" onerror="this.onerror=null;this.src='${fallback}'"><span class="blood-status">${active?'Đang hộ thể':lv?'Đã thức tỉnh':'Chưa thức tỉnh'}</span></div>
   <div class="blood-details"><div class="blood-head-row"><h3>${a.name}</h3><span class="blood-crest">${badges[a.id]||''}</span></div><div class="blood-tiers" aria-label="Tầng ${lv} trên 5">${Array.from({length:5},(_,i)=>`<i class="${i<lv?'lit':''}"></i>`).join('')}<small>${lv}/5</small></div>
   <div class="blood-stat">${names[a.id]} <strong>+${unit*lv}%</strong>${lv<5?'<small> → +'+unit*(lv+1)+'%</small>':''}</div>
   <small class="blood-cost">${lv>=5?cost:realm(a.realm+lv)+' · '+cost}</small>
   <div class="blood-actions"><button class="ui-btn-sm red" data-blood="${a.id}" ${active||locked?'disabled':''}>${active?'Đang kích hoạt':lv?'Kích hoạt':'Thức tỉnh'}</button><button class="ui-btn-sm" data-blood-up="${a.id}" ${!lv||lv>=5||p.realmIdx<a.realm+lv?'disabled':''}>Nâng tầng</button></div></div></article>`;
 }).join('')+'</div>';
}
export function triggerBloodlineVfx(world,id){if(world&&BLOODLINES.some(a=>a.id===id))world._bloodlinePulse={id,until:(world.time||0)+1.4};}
export function drawBloodlineAura(ctx,p,player,t,{safe=false,pulse=null}={}){
 const active=p.depth?.activeBlood,id=pulse?.until>t?pulse.id:active,lv=p.depth?.bloodlines?.[id]||0,a=BLOODLINES.find(b=>b.id===id);if(!a||!lv)return;
 const flash=Math.max(0,Math.min(1,((pulse?.until||0)-t)/1.4)),r=19+lv*2+flash*13, x=player.x,y=player.y+12,alpha=(safe?.24:.46)+flash*.4;
 ctx.save();ctx.translate(x,y);ctx.strokeStyle=a.color;ctx.fillStyle=a.color;ctx.lineWidth=1.5;
 ctx.globalAlpha=alpha*.5;ctx.beginPath();ctx.ellipse(0,0,r+5,r*.45+2,0,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=alpha;ctx.beginPath();ctx.ellipse(0,0,r,r*.42,0,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<5+lv;i++){const u=i*Math.PI*2/(5+lv)+t*(id==='phoenix'?1.8:.75),px=Math.cos(u)*r,py=Math.sin(u)*r*.42;ctx.globalAlpha=alpha*(.5+.5*Math.sin(t*3+i)**2);ctx.beginPath();
  if(id==='turtle'){ctx.moveTo(px-3,py);ctx.lineTo(px,py-3);ctx.lineTo(px+3,py);ctx.lineTo(px,py+3);ctx.closePath();ctx.stroke();}
  else if(id==='phoenix'){ctx.moveTo(px-2,py);ctx.quadraticCurveTo(px-4,py-5,px+1,py-10-lv);ctx.quadraticCurveTo(px+5,py-4,px+2,py);ctx.closePath();ctx.fill();}
  else{ctx.moveTo(px-3,py);ctx.quadraticCurveTo(px,py-6,px+4,py-4);ctx.quadraticCurveTo(px+3,py+1,px-3,py);ctx.fill();}
 }
 if(id==='turtle'){ctx.globalAlpha=alpha*.55;ctx.beginPath();for(let i=0;i<=8;i++){const u=i*Math.PI/4+t*.18,px=Math.cos(u)*r,py=Math.sin(u)*r*.64-9;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.stroke();}
 ctx.restore();
}
