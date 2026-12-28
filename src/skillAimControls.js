/** Pointer capture keeps a single skill gesture separate from canvas movement. */
export function bindSkillAimButtons({buttons,canvas,getWorld,onEmpty,onSound}){
 let active=null,lastPointerAt=0;
 const clear=()=>{
  const a=active;if(!a)return null;
  active=null;a.button.classList.remove('is-aiming');if(a.world.skillAim?.pointerId===a.pointerId)a.world.skillAim=null;
  if(a.button.hasPointerCapture?.(a.pointerId))a.button.releasePointerCapture(a.pointerId);
  return a;
 };
 const valid=a=>a.world===getWorld()&&a.world.zone===a.zone&&a.world.profile.weaponId===a.weapon&&a.world.player.defeatTimer<=0;
 const tap=(w,i)=>{if(!w)return;onSound?.();if(!w.profile)return;if(onEmpty?.(i))return;w.useSkill(i);};
 for(const button of buttons){
  const slot=Number(button.dataset.skill);
  button.addEventListener('pointerdown',e=>{
   if(active||e.button!==0)return;
   const w=getWorld();if(!w)return;e.preventDefault();e.stopPropagation();onSound?.();
   const info=w.skillAimInfo(slot);
   active={button,pointerId:e.pointerId,world:w,zone:w.zone,weapon:w.profile.weaponId,slot,x:e.clientX,y:e.clientY,moved:false,ready:!!info};
   button.setPointerCapture(e.pointerId);
   if(info){button.classList.add('is-aiming');w.skillAim={pointerId:e.pointerId,slot,zone:w.zone,weapon:w.profile.weaponId,plan:w.aimAt(slot,e.clientX,e.clientY)};}
  });
  button.addEventListener('pointermove',e=>{
   const a=active;if(!a||a.pointerId!==e.pointerId)return;
   if(!valid(a)||a.ready&&!a.world.skillAim){clear();return;}
   if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>9)a.moved=true;
   if(a.ready&&a.world.skillAim)a.world.skillAim.plan=a.world.aimAt(slot,e.clientX,e.clientY);
  });
  button.addEventListener('pointerup',e=>{
   const a=active;if(!a||a.pointerId!==e.pointerId)return;
   e.preventDefault();e.stopPropagation();lastPointerAt=Date.now();
   const ok=valid(a),moved=a.moved||Math.hypot(e.clientX-a.x,e.clientY-a.y)>9;
   const rect=canvas.getBoundingClientRect(),own=button.getBoundingClientRect();
   const inRect=r=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
   const hit=document.elementFromPoint(e.clientX,e.clientY);
   const blocked=!!hit?.closest?.('button,input,select,textarea,[role="dialog"],#modal-backdrop');
   const plan=ok&&moved&&a.ready&&inRect(rect)&&!inRect(own)&&!blocked?a.world.aimAt(slot,e.clientX,e.clientY):null;
   clear();if(!ok)return;
   if(!moved){tap(a.world,slot);return;}
   if(plan)a.world.useSkill(slot,{x:plan.x,y:plan.y});
  });
  button.addEventListener('pointercancel',e=>{if(active?.pointerId===e.pointerId){lastPointerAt=Date.now();clear();}});
  button.addEventListener('lostpointercapture',e=>{if(active?.pointerId===e.pointerId)clear();});
  button.addEventListener('dragstart',e=>e.preventDefault());
  button.addEventListener('contextmenu',e=>e.preventDefault());
  button.addEventListener('click',e=>{e.preventDefault();if(e.detail===0&&Date.now()-lastPointerAt>350&&!active)tap(getWorld(),slot);});
 }
 window.addEventListener('blur',clear);
 window.addEventListener('mklv-layoutchange',()=>{if(active){lastPointerAt=Date.now();clear();}});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){e.preventDefault();clear();}},true);
 return clear;
}
