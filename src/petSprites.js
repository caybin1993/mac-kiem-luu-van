// Sprite trang trí duy nhất; không can thiệp trạng thái/cơ chế linh sủng.
import {petPose} from './petMotion.js';
const VERSION='20261228pets3';
const CELL_W=144,CELL_H=128,COLS=6,ROWS=3;
const ASSETS=Object.freeze({
 jadeFox:{size:79,portrait:'jadeFox.png',sheet:'jadeFox-sheet.png',aura:'#8de8c5',glint:'#f5e7ad'},
 frostCrane:{size:77,portrait:'frostCrane.png',sheet:'frostCrane-sheet.png',aura:'#a5dfff',glint:'#e9f6ff'},
 emberKirin:{size:81,portrait:'emberKirin.png',sheet:'emberKirin-sheet.png',aura:'#ffad68',glint:'#ffe0a2'}
});
const images=new Map();
function url(file){return 'assets/pets/'+file+'?v='+VERSION;}
export function petPortrait(id){return ASSETS[id]?url(ASSETS[id].portrait):'';}
export function petFrame(w,pose=petPose(w)){
 const action=w._petCombat?.visual,t=Number(w.time)||0;
 if(action&&t<action.end){
  const p=(t-action.started)/(action.hitAt-action.started);
  if(p<.28)return 4;
  if(p<1.55)return 3;
  return 0;
 }
 // Đọc hồi chiêu có sẵn để đồng bộ động tác tung chiêu, không tạo lượt đánh mới.
 if(w._petCd>2.48&&!w.zone?.safe&&!w.arenaMatch&&!w.player.defeatTimer)return 3;
 if(pose?.moving)return 1+Math.floor(pose.phase)%2;
 if(pose?.mode==='rest')return 5;
 // Thỉnh thoảng chớp mắt, vẫy đuôi hoặc rũ lông, không đứng bất động.
 return (w.time||0)%2.7>2.4?4:0;
}
// Linh quang rất nhẹ, chỉ trang trí. Ngân sách cố định: một vòng đất và năm hạt.
function drawPetAura(ctx,a,time,casting){
 const t=Number(time)||0,sw=a.size;
 ctx.save();
 ctx.strokeStyle=a.aura;ctx.lineWidth=.8;
 ctx.globalAlpha=casting?.44:.14+.055*Math.sin(t*2.2);
 ctx.beginPath();ctx.ellipse(0,-2,sw*.27,5,0,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<5;i++){
  const phase=(t*(.46+i*.025)+i*.219)%1;
  const ang=t*.65+i*Math.PI*2/5;
  const x=Math.round(Math.cos(ang)*(sw*.32+phase*3));
  const y=Math.round(-5-phase*sw*.49+Math.sin(ang)*5);
  ctx.globalAlpha=(casting?.75:.4)*Math.sin(phase*Math.PI);
  ctx.fillStyle=i%3===0?a.glint:a.aura;ctx.fillRect(x,y,2,2);
  if(i===0||casting&&i===2){ctx.fillRect(x-1,y,4,1);ctx.fillRect(x,y-1,1,4);}
 }
 ctx.restore();
}
export function drawPetSprite(ctx,w,pet,pose=petPose(w)){
 if(!pose)return true;
 const a=ASSETS[pet.id];if(!a||typeof Image!=='function')return false;
 let img=images.get(pet.id);
 if(!img){img=new Image();images.set(pet.id,img);img.src=url(a.sheet);}
 if(!img.complete||img.naturalWidth!==CELL_W*COLS||img.naturalHeight!==CELL_H*ROWS)return false;
 const y=Math.round(pose.y),x=Math.round(pose.x);
 const sw=a.size,sh=Math.round(sw*CELL_H/CELL_W);
 const frame=petFrame(w,pose),row=pose.direction==='up'?2:pose.direction==='down'?1:0;
 ctx.save();ctx.translate(x,y);
 // Bóng chân nhỏ, không thay đổi vị trí/va chạm trên bản đồ.
 ctx.fillStyle='rgba(23,33,34,.25)';
 ctx.beginPath();ctx.ellipse(0,-1,sw*(row?.14:.24),3.5,0,0,Math.PI*2);ctx.fill();
 drawPetAura(ctx,a,w.time,frame===3);
 // Tư thế tấn công riêng kết hợp với VFX đồng bộ thời điểm gây sát thương.
 const action=w._petCombat?.visual;
 let extraLift=0;
 if(action&&w.time<action.end){
  const progress=Math.max(0,Math.min(1,(w.time-action.started)/(action.end-action.started)));
  const arc=Math.sin(progress*Math.PI),angle=Math.atan2(action.aim.y-pose.y,action.aim.x-pose.x),style=action.skill.style;
  const thrust=style==='rush'?16:style==='claw'?10:style==='breath'?5:style==='iceArrow'?3:0;
  ctx.translate(Math.round(Math.cos(angle)*thrust*arc),Math.round(Math.sin(angle)*thrust*arc));
  extraLift=Math.round(arc*(style==='quake'?12:style==='feather'||style==='iceArray'?9:style==='rush'?5:style==='lotus'?4:1));
 }
 if((w._petCombat?.hitUntil||0)>w.time)ctx.globalAlpha=.64+.36*Math.abs(Math.sin(w.time*34));
 ctx.scale(pose.direction==='left'?-1:1,1);
 ctx.imageSmoothingEnabled=false;
 const lift=pet.id==='frostCrane'&&pose.moving?Math.round(2+Math.sin(pose.phase*Math.PI)*2):0;
 ctx.drawImage(img,frame*CELL_W,row*CELL_H,CELL_W,CELL_H,Math.round(-sw/2),-sh+4-lift-extraLift,sw,sh);
 ctx.restore();return true;
}
