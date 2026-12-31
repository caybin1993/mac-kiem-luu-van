import {GameWorld} from '../src/world.js?v=20261230-clear-matte';
import {preloadGameAssets} from '../src/assets.js';
import {WEAPONS} from '../src/data.js';
import {createLocalRunSession} from '../src/studioLocalRun.js';
import {applyAdminPatch,clearTestCooldowns} from '../src/adminTest.js';

const weapons=['staff','bow','spear','umbrella','scythe','fist','zither','banner','claw'];
const sizes=[[390,844,'wide'],[844,390,'landscape']];
const live=document.querySelector('#game');
const status=document.querySelector('#result');
const noop=()=>{};
const storage=()=>JSON.stringify(Object.entries(localStorage).sort());

function compare(ctx,base,ratio){
  const img=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height);
  const close=base.body;
  let cover=0,show=0,bodyPixels=0;
  for(let y=base.y-29;y<base.y+6;y++){
    for(let x=base.x-17;x<base.x+17;x++){
      const ox=Math.round(x*ratio),oy=Math.round(y*ratio),k=(oy*img.width+ox)*4;
      const diff=Math.abs(img.data[k]-close.data[k])+Math.abs(img.data[k+1]-close.data[k+1])+Math.abs(img.data[k+2]-close.data[k+2]);
      if(diff>95)cover++;
      bodyPixels++;
    }
  }
  for(let y=base.y-91;y<base.y+44;y+=2){
    for(let x=base.x-115;x<base.x+75;x+=2){
      const k=(Math.round(y*ratio)*img.width+Math.round(x*ratio))*4;
      if(Math.abs(img.data[k]-close.data[k])+Math.abs(img.data[k+1]-close.data[k+1])+Math.abs(img.data[k+2]-close.data[k+2])>95)show++;
    }
  }
  return {cover:Math.round(100*cover/bodyPixels),show};
}

async function run(){
  const saved=storage();
  await preloadGameAssets();
  const results=[];
  for(const [width,height,display] of sizes){
    for(const weapon of weapons){
      const session=createLocalRunSession(null,{source:'base',map:'glassTideBasin',realm:'auto',weapon,mastery:12,display,revision:null});
      const world=new GameWorld({canvas:live,miniCanvas:document.querySelector('#mini'),profile:session.profile,onHudSync:noop,onLootLog:noop,onOpenModal:noop,onAlert:noop});
      if(!applyAdminPatch(world,{maxSkills:true}))throw Error('Mở trang với ?admin=1 để dùng hồ sơ thử.');
      const selected=world.enemies.find(e=>!e.boss&&!e.dead);
      if(!selected)throw Error('Bản đồ chưa có quái.');
      const others=world.enemies.filter(e=>e!==selected&&!e.boss&&!e.dead).slice(0,2);
      world.enemies=[selected,...others];
      world._spiritArrival=null;
      world.player.x=world.zone.w*.5;
      world.player.y=world.zone.h*.5;
      for(const [i,enemy] of world.enemies.entries()){
        const dx=i===0?92:126+i*20,dy=i===0?-13:i===1?38:-48;
        Object.assign(enemy,{x:world.player.x+dx,y:world.player.y+dy,homeX:world.player.x+dx,homeY:world.player.y+dy,hp:1e8,maxHp:1e8});
      }
      world.targetEnemyId=selected.id;
      Object.assign(live.parentElement.style,{width:width+'px',height:height+'px'});
      world.setDisplayMode(display);
      const ctx=live.getContext('2d'),ratio=world.pixelRatio;
      // Nạp ảnh nền và sprite trước khi chụp khung đầu.
      world.render();
      await new Promise(requestAnimationFrame);
      world.render();
      let best;
      let hits=0;
      for(let slot=0;slot<4;slot++){
        world.effects.length=world.texts.length=world.projectiles.length=0;
        clearTestCooldowns(world);
        world.shake=0;
        world.useSkill(slot,{x:selected.x,y:selected.y});
        if(!world.effects.length&&!world.projectiles.length)throw Error(weapon+' không tung được chiêu '+(slot+1));
        let peak={cover:0,show:0};
        for(let frame=1;frame<=24;frame++){
          world.update(1/60);
          world.shake=0;
          if(frame%6!==0)continue;
          const {texts,effects,projectiles}=world;
          world.texts=[];
          world.effects=[];
          world.projectiles=[];
          world.render();
          const base={x:Math.round((selected.x-Math.round(world.camera.x))*world.zoom),
            y:Math.round((selected.y-Math.round(world.camera.y))*world.zoom),
            body:ctx.getImageData(0,0,live.width,live.height)};
          Object.assign(world,{effects,projectiles});
          world.render();
          const sample=compare(ctx,base,ratio);
          world.texts=texts;
          peak={cover:Math.max(peak.cover,sample.cover),show:Math.max(peak.show,sample.show)};
          if(slot===3&&(!best||sample.show>best.show)){
            const frameCanvas=document.createElement('canvas');
            frameCanvas.width=244;
            frameCanvas.height=154;
            const preview=frameCanvas.getContext('2d');
            preview.imageSmoothingEnabled=false;
            preview.drawImage(live,(base.x-151)*ratio,(base.y-106)*ratio,244*ratio,154*ratio,0,0,244,154);
            best={...sample,canvas:frameCanvas};
          }
        }
        if(selected.hp<1e8){hits++;selected.hp=1e8;}
        results.push({weapon,width,slot:slot+1,...peak});
        // Đặt lại quái và camera cho lần đo sau.
        for(const enemy of world.enemies){enemy.x=enemy.homeX;enemy.y=enemy.homeY;}
        world.snapCamera();
      }
      const cell=document.createElement('article'),title=document.createElement('strong'),detail=document.createElement('small');
      title.textContent=WEAPONS[weapon].name+' · '+(display==='wide'?'Dọc':'Ngang');
      detail.textContent='4 chiêu · '+hits+' lần chạm mục tiêu · đỉnh '+Math.max(...results.slice(-4).map(r=>r.cover))+'% đổi màu quanh quái';
      cell.append(title,best.canvas,detail);
      document.querySelector('main').append(cell);
      await new Promise(requestAnimationFrame);
    }
  }
  if(storage()!==saved)throw Error('Phát hiện thay đổi Local Storage.');
  status.textContent=results.length+' lượt tung chiêu · 390 × 844 và 844 × 390 · hồ sơ trong bộ nhớ';
  const report=document.createElement('pre');
  report.textContent=results.map(r=>r.weapon+' '+r.width+' chiêu '+r.slot+' · '+r.cover+'% · '+r.show).join('\n');
  const details=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Số đo từng lượt';
  details.append(summary,report);
  document.body.append(details);
}
run().catch(error=>{status.textContent=error.message;console.error(error);});
