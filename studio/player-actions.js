import {STARTER_CHARACTERS} from '../src/starterCharacters.js';
import {preloadGameAssets,gameAssets} from '../src/assets.js';
import {drawCharacterSprite} from '../src/sprites.js';
const byId=id=>document.getElementById(id);
const el=byId('roster'),status=byId('status');
const cards=STARTER_CHARACTERS.map(char=>{
  const card=document.createElement('article'),h=document.createElement('h2'),canvas=document.createElement('canvas');
  card.className='hero';h.textContent=char.name;canvas.width=160;canvas.height=160;canvas.setAttribute('aria-label',char.name);
  card.append(h,canvas);el.append(card);return {char,ctx:canvas.getContext('2d')};
});
let paused=false,start=performance.now(),frozen=0;
const reset=()=>{start=performance.now();frozen=0;};
byId('pose').addEventListener('change',reset);byId('restart').addEventListener('click',reset);
byId('pause').addEventListener('click',()=>{paused=!paused;if(paused)frozen=performance.now()-start;else start=performance.now()-frozen;byId('pause').textContent=paused?'Tiếp tục':'Tạm dừng';});
try{
 await preloadGameAssets(p=>{status.textContent='Đang tải '+p+'%';});
 const loaded=STARTER_CHARACTERS.filter(c=>gameAssets.playerSide?.[c.id]?.actions).length;
 status.textContent=loaded===6?'Đã tải đủ 6/6 bộ hoạt ảnh mới. Xem trước không thay đổi save.':'Đã tải '+loaded+'/6 bộ mới; dùng hoạt ảnh cũ nếu thiếu.';
 byId('pause').disabled=byId('restart').disabled=false;reset();
 const tick=now=>{
   const t=(paused?frozen:now-start)/1000,pose=byId('pose').value,dir=byId('dir').value,weapon=byId('weapon').value;
   for(const {char,ctx} of cards){
    ctx.clearRect(0,0,160,160);
    drawCharacterSprite(ctx,80,110,{characterId:char.id,gender:char.gender,weapon:weapon||'sword',showWeapon:!!weapon,
      dirMode:pose==='meditate'?'down':dir,facing:dir==='left'?-1:1,aimAngle:dir==='left'?Math.PI:dir==='up'?-Math.PI/2:dir==='down'?Math.PI/2:0,
      walkPhase:t*(pose==='walk'?9:3),isMoving:pose==='walk',meditating:pose==='meditate',
      attacking:pose==='attack'?Math.max(0,1-(t%1.2)/.65):0,hitFlash:pose==='hurt'&&t%1<.34,
      defeatProgress:pose==='defeat'?Math.max(.001,(t%2.5)/2.5):0,scale:3});
   }
   requestAnimationFrame(tick);
 };
 requestAnimationFrame(tick);
}catch(e){status.textContent='Không tải được tài nguyên: '+e.message;}
