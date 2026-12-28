import assert from 'node:assert/strict';
import {createDefaultProfile,saveProfile} from '../src/state.js';
import {rollGear} from '../src/data.js';
import {encodeAppearance,decodeAppearance,remoteAppearance} from '../src/appearanceSync.js';
import {createLocalPeerRoom,openStudioPeerLab} from '../src/studioPeerLab.js';
const make=(id,element,rank)=>{const p=createDefaultProfile({characterId:id});p.realmIdx=14;for(const slot of ['body','head','boots','belt','bracer','ring'])p.equipment[slot]=rollGear(15,rank,{slot,setId:element});return p;};
const a=make('nu','hoa',8),b=make('loi_tu','thuy',2);
let aToken=encodeAppearance(a),bToken=encodeAppearance(b);
assert.equal(decodeAppearance(aToken).characterId,'nu');assert.equal(decodeAppearance(aToken).costumeLook.element,'hoa');assert.equal(decodeAppearance(aToken).costumeLook.rank,8);assert.equal(decodeAppearance(aToken).aura.tier,6);
assert.equal(remoteAppearance({appearanceToken:aToken,_rtdb:{appearanceToken:bToken}}).costumeLook.element,'thuy');
for(const invalid of ['https://bad.png','1:nu:hoa:99:31:hoa:8:6','1:constructor:hoa:8:31:hoa:8:6','1:nu:none:8:31:none:0:0','1:nu:hoa:8:32:hoa:8:6','1:nu:hoa:8:31:hoa:8:0',{},null])assert.equal(decodeAppearance(invalid),null);
assert.equal(remoteAppearance({gender:'male',robe:'jade'}).costumeLook,null);
const channels=[],queue=[],log=[];let time=10000;
function port(){const p={onmessage:null,postMessage(data){log.push(data);for(const x of channels)if(x!==this&&!x.closed)queue.push({to:x,data:structuredClone(data)});},close(){this.closed=true;}};channels.push(p);return p;}
function drain(){let n=0;while(queue.length&&n++<1000){const m=queue.shift();if(!m.to.closed)m.to.onmessage?.({data:m.data});}assert.ok(n<1000);}
const aa=createLocalPeerRoom({channel:port(),id:'A',clock:()=>time}),bb=createLocalPeerRoom({channel:port(),id:'B',clock:()=>time});
const world=(p,x)=>({profile:p,zone:{id:'tea'},player:{x,y:50,dirMode:'right',vx:0,vy:0}});
const wa=world(a,20),wb=world(b,80);
aa.tick(wa,.016);bb.tick(wb,.016);drain();time+=67;
let fromB=bb.tick(wb,.016),fromA=aa.tick(wa,.016);drain();
assert.equal(remoteAppearance({_rtdb:fromB.positions[0]}).costumeLook.element,'hoa');
assert.equal(remoteAppearance({_rtdb:fromA.positions[0]}).costumeLook.element,'thuy');
const count=log.filter(x=>x.kind==='appearance'&&x.id==='A').length;
for(let i=0;i<30;i++){time+=67;wa.player.x+=2;aa.tick(wa,.016);bb.tick(wb,.016);drain();}
assert.equal(log.filter(x=>x.kind==='appearance'&&x.id==='A').length,count);
const moving=bb.tick(wb,.016).positions[0];assert.ok(moving.x>20&&moving.x<=wa.player.x);
a.equipment.body=null;time+=67;aa.tick(wa,.016);drain();assert.equal(remoteAppearance({_rtdb:bb.tick(wb,.016).positions[0]}).costumeLook,null);
wa.zone.id='pine';time+=67;aa.tick(wa,.016);drain();assert.equal(bb.tick(wb,.016).positions.length,0);
wa.zone.id='tea';time+=67;aa.tick(wa,.016);drain();time+=67;bb.tick(wb,.016);drain();assert.equal(aa.tick(wa,.016).positions.length,1);aa.close();drain();assert.equal(bb.tick(wb,.016).positions.length,0);bb.close();
assert.equal(openStudioPeerLab({profile:{}},{hostname:'127.0.0.1',search:'?peerTest=1'}),null);
const before=JSON.stringify(b);encodeAppearance(b);assert.equal(JSON.stringify(b),before);assert.ok(aToken.length<=64&&bToken.length<=64);
console.log('PASS: validated compact look, 2 peers exchange/clear looks, unchanged motion packet frequency, interpolation, room isolation/rejoin, no save mutation');
