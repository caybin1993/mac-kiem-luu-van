import {bloodlinePanelHtml,drawBloodlineAura,triggerBloodlineVfx} from '/src/bloodlineVisual.js';
const profile={realmIdx:14,depth:{activeBlood:'azure',bloodlines:{azure:3,phoenix:3,turtle:3}}};
const world={time:0,profile},canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),tier=document.querySelector('#tier');
const set=id=>{profile.depth.activeBlood=id;tier.value=profile.depth.bloodlines[id];document.querySelector('#tier-label').value=tier.value;triggerBloodlineVfx(world,id);render();};
function render(){const cards=document.querySelector('#cards');cards.innerHTML=bloodlinePanelHtml(profile,profile.depth);cards.querySelectorAll('[data-blood]').forEach(b=>b.onclick=()=>set(b.dataset.blood));cards.querySelectorAll('[data-blood-up]').forEach(b=>b.onclick=()=>{const id=b.dataset.bloodUp;profile.depth.bloodlines[id]=Math.min(5,profile.depth.bloodlines[id]+1);set(id);});}
document.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>set(b.dataset.preview));
tier.oninput=()=>{profile.depth.bloodlines[profile.depth.activeBlood]=+tier.value;document.querySelector('#tier-label').value=tier.value;render();};
document.querySelector('#pulse').onclick=()=>triggerBloodlineVfx(world,profile.depth.activeBlood);
render();function frame(t){world.time=t/1000;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.translate(240,185);ctx.scale(3.4,3.4);drawBloodlineAura(ctx,profile,{x:0,y:-12},world.time,{pulse:world._bloodlinePulse});ctx.restore();requestAnimationFrame(frame);}requestAnimationFrame(frame);
