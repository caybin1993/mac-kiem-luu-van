import assert from 'node:assert/strict';
import {JADE,JadeDragonEntity} from '../src/jadeDragon.js';
import {visibleThreatAreas} from '../src/combatFeedbackVfx.js';
for(const fps of [30,60,120]){
  const dragon=new JadeDragonEntity(600,600);
  const e={id:7,atk:50}, modes=new Set(), attacks=new Set();
  let hits=0;
  const world={player:{x:740,y:640,defeatTimer:0},zone:{w:1600,h:1400},
    playerDamage(){hits++},spawnRing(){}};
  const b=dragon.segments;
  assert.equal(b.length,20);
  for(let i=0;i<=10;i++)assert.equal(dragon.contact(b[i].x,b[i].y-b[i].z,true).index,i);
  assert.ok(dragon.contact(b[19].x,b[19].y-b[19].z,true).distance>30);
  for(let k=0;k<fps*18;k++){
    const angles=b.map(j=>j.angle);
    dragon.update(world,e,1/fps,{},false);
    modes.add(dragon.mode);
    if(dragon.mode==='dive')attacks.add(dragon.sweep);
    for(let i=1;i<b.length;i++){
      assert.ok(Math.abs(b[i].angle-angles[i])<=6/fps+1e-8);
      assert.ok(Math.abs(Math.hypot(b[i].x-b[i-1].x,b[i].y-b[i-1].y)-JADE.segmentDist)<1e-6);
      assert.ok(b[i].scale<b[i-1].scale && b[i].z>=0);
    }
  }
  assert.equal(modes.size,4);assert.equal(attacks.size,2);assert.equal(hits,2);
  dragon.update(world,e,1/fps,{},true);
  assert.equal(dragon.mode,'patrol');
  console.log('Đạt kiểm tra chuỗi đốt, chọn mục tiêu, giao tranh và bảo hộ ở',fps,'FPS');
}

// Bản chính diện giữ tọa độ trên đài và chỉ sinh sóng sau sát thương hợp lệ.
for(const [scenario,expected] of [['trúng',1],['rời vùng',0],['miễn sát thương',0]]){
  const dragon=new JadeDragonEntity(900,900,{portrait:true});
  const enemy={id:9,atk:50};
  const player={x:900,y:1010,defeatTimer:0};
  const effects=[];
  const frames=new Set();
  const world={player,effects,playerDamage:()=>scenario!=='miễn sát thương'};
  let finished=false;
  for(let k=0;k<240;k++){
    dragon.update(world,enemy,1/60,{},false);
    frames.add(dragon.spriteFrame);
    assert.deepEqual([enemy.x,enemy.y],[900,900]);
    if(scenario==='rời vùng'&&dragon.mode==='charge')player.x=998;
    if(dragon.mode==='retreat'&&dragon.age>.35){finished=true;break;}
  }
  assert.ok(finished);
  assert.equal(new Set([...frames,0]).size,8);
  assert.equal(effects.length,expected);
  assert.equal(dragon.threatArea(),null);
  if(expected)assert.deepEqual([effects[0].x,effects[0].y],[900,1010]);
}
console.log('Đạt kiểm tra rồng giữ vị trí, tám khung và sóng theo kết quả trúng đòn');

const dragon=new JadeDragonEntity(900,900);
const boss={boss:true,rig:dragon};
dragon.mark={x:900,y:1010};
dragon.sweep=true;
dragon.enter('charge');
assert.equal(dragon.threatArea().left,JADE.charge+JADE.dive);
dragon.enter('dive');
dragon.age=JADE.dive-.15;
const mob={cast:{x:1003,y:1010,radius:20,left:.3}};
const visible=visibleThreatAreas([boss,mob],{x:990,y:970,w:120,h:100});
assert.equal(visible.length,2);
assert.equal(visible[0].boss,false);
assert.equal(visible[1].radiusX,JADE.radius*1.8);
assert.ok(Math.abs(visible[1].left-.15)<1e-8);
dragon.enter('retreat');
assert.deepEqual(visibleThreatAreas([boss],{x:800,y:900,w:250,h:250}),[]);
console.log('Đạt kiểm tra vùng báo quét ngang, thời gian còn lại và thứ tự viền Ngọc Long');
