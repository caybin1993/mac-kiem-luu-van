import fs from 'node:fs';
import assert from 'node:assert/strict';
import {PLAYER_ACTION_ATLASES,PLAYER_TRANSITION_ATLAS,PLAYER_FLIGHT_ATLAS,PLAYER_FLIGHT_TRANSFER_ATLAS,DASH_DURATION_SECONDS,
  playerActionPack,playerTransitionPack,playerFlightPack,playerFlightTransferPack,selectFlightFrame,selectFlightTransferFrame,
  selectPlayerAction,stepBodyBlend,stepFlightLift,dashPoseAmount} from '../src/playerActions.js';
import {STARTER_CHARACTERS} from '../src/starterCharacters.js';
import {drawFlightTransferVfx} from '../src/flightTransferVfx.js';
import {sampleFlightWake,drawFlightWake,makeMountedCastWave,drawMountedCastWave} from '../src/flightSwords.js';
const ids=[];
for(const atlas of PLAYER_ACTION_ATLASES){
  const png=fs.readFileSync(atlas.file);
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),800);
  assert.equal(png.readUInt32BE(20),320);
  assert.equal(png[25],6,'RGBA PNG required');
  atlas.ids.forEach((id,row)=>{
    ids.push(id);
    const img={width:800,height:320};
    const p=playerActionPack(img,row,({col,row})=>({id,col,row}));
    assert.equal(p.meditate.length,2);
    assert.deepEqual([p.meditate[0].col,p.meditate[1].col,p.hurt.col,p.collapse.col,p.prone.col],[0,1,2,3,4]);
    assert.equal(p.prone.row,row);
    assert.equal(selectPlayerAction(p,{meditating:true,walkPhase:0}).frame,p.meditate[0]);
    assert.equal(selectPlayerAction(p,{meditating:true,walkPhase:3,facing:-1}).frame,p.meditate[1]);
    assert.equal(selectPlayerAction(p,{meditating:true,facing:-1}).flip,1);
    assert.equal(selectPlayerAction(p,{hitFlash:true,meditating:true,facing:-1}).frame,p.hurt);
    assert.equal(selectPlayerAction(p,{hitFlash:true,facing:-1}).flip,-1);
    assert.equal(selectPlayerAction(p,{defeatProgress:.1,hitFlash:true}).frame,p.hurt);
    assert.equal(selectPlayerAction(p,{defeatProgress:.3}).frame,p.collapse);
    assert.equal(selectPlayerAction(p,{defeatProgress:.55}).frame,p.prone);
    assert(selectPlayerAction(p,{defeatProgress:.95}).opacity<1);
    assert.equal(selectPlayerAction(p,{attacking:.4,meditating:true}),null);
    assert.equal(selectPlayerAction(p,{}),null);
  });
}
assert.deepEqual(ids.sort(),STARTER_CHARACTERS.map(x=>x.id).sort());
for(const char of STARTER_CHARACTERS){
  assert.ok(char.back,`${char.id} thiếu ảnh quay lưng`);
  const back=fs.readFileSync(char.back);
  assert.equal(back.readUInt32BE(16)%4,0);
  assert.equal(back.readUInt32BE(20)%3,0);
  assert.equal(back[25],6,'Ảnh quay lưng phải có kênh alpha');
}
assert.equal(playerActionPack(null,0,()=>{}),null);
assert.equal(selectPlayerAction(null,{meditating:true}),null);
const transitionPng=fs.readFileSync(PLAYER_TRANSITION_ATLAS);
assert.equal(transitionPng.readUInt32BE(16),640);
assert.equal(transitionPng.readUInt32BE(20),960);
assert.equal(transitionPng[25],6);
for(const [row,id] of PLAYER_ACTION_ATLASES.flatMap(atlas=>atlas.ids).entries()){
  const transitions=playerTransitionPack({width:640,height:960},id,({col,row})=>({col,row,id}));
  assert.deepEqual([...transitions.lower,transitions.stumble,transitions.fall].map(f=>[f.row,f.col]),[[row,0],[row,1],[row,2],[row,3]]);
  const pack={meditate:['sit','breathe'],hurt:'hurt',collapse:'knee',prone:'ground'};
  const motion={};
  const frame=(now,meditating,opts={})=>selectPlayerAction(pack,{transitions,motion,now,meditating,...opts})?.frame;
  assert.equal(frame(0,true),undefined);
  assert.equal(frame(.05,true),transitions.lower[0]);
  assert.equal(frame(.18,true),transitions.lower[1]);
  assert.equal(frame(.27,false),'sit');
  assert.equal(frame(.32,false),transitions.lower[1]);
  assert.equal(frame(.46,false),transitions.lower[0]);
  assert.equal(frame(.54,false),undefined);
  assert.equal(frame(.55,true),undefined);
  assert.equal(frame(.60,true),transitions.lower[0]);
  assert.equal(frame(.61,true,{hitFlash:true}),'hurt');
  assert.equal(frame(.62,false),undefined);
  assert.deepEqual([.04,.15,.28,.4,.6].map(defeatProgress=>frame(.7,false,{defeatProgress})),
    ['hurt',transitions.stumble,'knee',transitions.fall,'ground']);
}
const state={};
const standing={image:'idle',flip:1,mode:'locomotion',direction:'down'};
const running={...standing,image:'run',direction:'left',flip:-1};
const cast={...running,image:'cast',mode:'cast'};
const followThrough={...cast,image:'follow-through'};
assert.equal(stepBodyBlend(state,standing,0),null);
assert.deepEqual(stepBodyBlend(state,running,.02),{from:standing,mix:0});
assert(stepBodyBlend(state,running,.06).mix>0);
assert.equal(stepBodyBlend(state,running,.11),null);
assert.equal(stepBodyBlend(state,cast,.13).from,running);
assert.equal(stepBodyBlend(state,cast,.20),null);
assert.equal(stepBodyBlend(state,followThrough,.24).from,cast);
assert.equal(stepBodyBlend(state,followThrough,.29),null);
assert.equal(stepBodyBlend(state,running,.31).from,followThrough);
assert.equal(stepBodyBlend(state,{...standing,mode:'special'},.32),null);
assert.equal(stepBodyBlend(state,standing,.33),null);
assert.equal(stepBodyBlend(state,running,.60),null);
assert.equal(stepBodyBlend(state,standing,.62).from,running);
const reversing=stepBodyBlend(state,running,.63);
const part=(.63-.62)/.085;
assert.equal(reversing.from,standing);
assert(Math.abs(reversing.mix-(1-part*part*(3-2*part)))<.000001);
assert.equal(stepBodyBlend(state,running,.65),null);
const flight={};
assert.equal(stepFlightLift(flight,false,0),0);
assert.equal(stepFlightLift(flight,true,.01),0);
const halfway=stepFlightLift(flight,false,.13);
assert(Math.abs(halfway-.5)<.001);
assert(stepFlightLift(flight,true,.19)<halfway);
assert.equal(stepFlightLift(flight,true,.45),1);
assert.equal(stepFlightLift(flight,false,.46),1);
assert.equal(stepFlightLift(flight,false,.71),0);
assert.equal(stepFlightLift({},true,10),1);
assert.equal(dashPoseAmount(DASH_DURATION_SECONDS),0);
assert.equal(dashPoseAmount(DASH_DURATION_SECONDS/2),1);
assert.equal(dashPoseAmount(0),0);
assert.equal(dashPoseAmount(-.01),0);
const flightPng=fs.readFileSync(PLAYER_FLIGHT_ATLAS);
const flightSize={width:480,height:2880};
assert.equal(flightPng.readUInt32BE(16),flightSize.width);
assert.equal(flightPng.readUInt32BE(20),flightSize.height);
assert.equal(flightPng[25],6);
for(const [row,id] of PLAYER_ACTION_ATLASES.flatMap(atlas=>atlas.ids).entries()){
  const pack=playerFlightPack(flightSize,id,({row,col})=>({row,col}));
  assert.deepEqual(selectFlightFrame(pack,'down',0,false),{row:row*3,col:0});
  assert.deepEqual(selectFlightFrame(pack,'left',3,false),{row:row*3+1,col:1});
  assert.equal(selectFlightFrame(pack,'left',3,true),selectFlightFrame(pack,'right',3,true));
  assert.deepEqual(selectFlightFrame(pack,'up',4,true),{row:row*3+2,col:2});
}
assert.equal(selectFlightFrame(null,'down',0,false),undefined);
const transferPng=fs.readFileSync(PLAYER_FLIGHT_TRANSFER_ATLAS);
const transferSize={width:640,height:2880};
assert.equal(transferPng.readUInt32BE(16),transferSize.width);
assert.equal(transferPng.readUInt32BE(20),transferSize.height);
assert.equal(transferPng[25],6);
for(const [i,id] of PLAYER_ACTION_ATLASES.flatMap(atlas=>atlas.ids).entries()){
  const pack=playerFlightTransferPack(transferSize,id,({row,col})=>({row,col}));
  const motion={};
  const frame=(flying,now)=>{
    stepFlightLift(motion,flying,now);
    return selectFlightTransferFrame(pack,'left',motion,now);
  };
  assert.equal(frame(false,0),null);
  assert.deepEqual(frame(true,.01),{row:3*i+1,col:0});
  assert.equal(frame(true,.26),null);
  assert.deepEqual(frame(false,.3),{row:3*i+1,col:1});
  assert.deepEqual(frame(false,.55),{row:3*i+1,col:2});
  assert.deepEqual(frame(false,.64),{row:3*i+1,col:3});
  assert.equal(frame(false,.75),null);
  assert.deepEqual(frame(true,.76),{row:3*i+1,col:0});
  assert.equal(motion.flightContactTime,undefined);
}
const vfxCalls=[];
const layer={
  globalAlpha:1, save(){}, restore(){this.globalAlpha=1;}, scale(){}, rotate(){},
  beginPath(){}, ellipse(){}, stroke(){vfxCalls.push('wind');},
  translate(x,y){vfxCalls.push([x,y]);}, fillRect(){vfxCalls.push('dust');}
};
const motion={};
const drawVfx=(flying,now,x=20)=>{
  vfxCalls.length=0;
  stepFlightLift(motion,flying,now);
  drawFlightTransferVfx(layer,motion,now,x,30,0,1);
};
drawVfx(false,0);assert.equal(vfxCalls.length,0);
drawVfx(true,.01);assert.equal(vfxCalls.length,0);
drawVfx(true,.13);assert.equal(vfxCalls.filter(call=>call==='wind').length,3);
drawVfx(true,.4);assert.equal(vfxCalls.length,0);
drawVfx(false,.41);drawVfx(false,.53);assert.equal(vfxCalls.length,0);
drawVfx(false,.66);assert.equal(vfxCalls.filter(call=>call==='dust').length,6);
drawVfx(false,.73,90);assert.deepEqual(vfxCalls[0],[20,30]);
drawVfx(false,1,100);assert.equal(vfxCalls.length,0);
assert.equal(motion.landingDust,null);
const wake=[];
const addSample=(x,y,time,dash=false,start=false,sword='fox')=>
  sampleFlightWake(wake,{x,y,sword,speed:dash?520:200,dash,start},time);
addSample(0,0,0);
addSample(15,0,.04);
addSample(15,12,.08,true);
addSample(300,300,.12);
addSample(315,300,.16);
assert.deepEqual(wake.map(p=>p.start),[true,false,false,true,false]);
const curves=[];
const brush={
  globalAlpha:1,save(){},restore(){},beginPath(){},stroke(){},
  moveTo(x,y){curves.push([x,y]);},quadraticCurveTo(...points){curves.at(-1).push(...points);}
};
const anchors=[],angles=[];
let flecks=0;
const windBrush={...brush,moveTo(){},lineTo(){},closePath(){},fill(){flecks++;},
  translate(x,y){if(x>=0&&y>=0)anchors.push([x,y]);},rotate(angle){angles.push(angle);}};
drawFlightWake(windBrush,wake,.17);
assert.deepEqual(anchors.filter(([x])=>x!==2),[[315,300],[300,300],[15,12],[0,0]]);
assert.ok(angles.includes(Math.PI/2));
assert.equal(flecks,16);
drawFlightWake(windBrush,wake,.47);
assert.equal(flecks,16);
addSample(330,300,.19,false,true);
addSample(345,300,.22,false,false,'wolf');
assert(wake.at(-2).start&&wake.at(-1).start);
for(let i=0;i<48;i++)addSample(350+i*4,300,.23+i*.006);
assert(wake.length<=32);
sampleFlightWake(wake,null,1.1);assert.equal(wake.length,0);
sampleFlightWake(wake,{x:20,y:0,sword:'fox',speed:200},2);
sampleFlightWake(wake,{x:35,y:5,sword:'fox',speed:150,castGlow:.5},2.16);
assert.equal(wake.at(-1).start,false);
sampleFlightWake(wake,{x:135,y:5,sword:'fox',speed:150,castGlow:.5},2.21);
assert.equal(wake.at(-1).start,true);
for(const angle of [0,Math.PI,-Math.PI/2,Math.PI/4]){
  const wave=makeMountedCastWave('fox',90,70,angle,60);
  const rotations=[];
  wave.life*=.5;
  curves.length=0;
  drawMountedCastWave({...brush,translate(){},rotate(value){rotations.push(value);}},wave);
  assert.deepEqual(rotations,[angle]);
  assert.equal(curves.length,3);
  assert(curves.every(([from,,control,,end])=>0<=from&&from<control&&control<end&&end<=wave.length));
}
console.log('PASS: 6 nhân vật, hoạt ảnh ngự kiếm, kiếm khí theo hướng đánh và vệt gió thu chiêu.');
