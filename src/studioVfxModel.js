// Shared VFX editor geometry and hit schedule. Coordinates are game-world units.
export const supportsVfxTimeline=s=>s.type!=='heal'&&s.type!=='proj';
export const defaultVfxTimeline=s=>{
 const phases=s.legend===4?[[0,.52],[.85,.26],[1.55,.22]]:s.legend===2?[[0,.67],[.70,.33]]:[[0,1]];
 return phases.map(([at,share])=>({at,power:Number((s.power*share).toFixed(4))}));
};
export function equalVfxTimeline(s,count,interval){
 if(!supportsVfxTimeline(s)||!Number.isInteger(count)||count<1||count>8||!Number.isFinite(interval)||interval<.05||interval>2||interval*(count-1)>10)throw Error('Số đợt hoặc khoảng cách không hợp lệ.');
 const power=s.power/count;
 if(power<.05||power>20)throw Error('Hệ số mỗi đợt vượt giới hạn 0,05–20.');
 return Array.from({length:count},(_,i)=>({at:Number((i*interval).toFixed(2)),power:Number((i===count-1?s.power-Number(power.toFixed(4))*(count-1):power).toFixed(4))}));
}
export function editedCastGeometry(s,source,position,angle,slot,aimed=null){
 const advanced=s.type==='advanced',form=advanced?s.form:s.type,r=s.radius||100;
 const validPosition=advanced&&form==='field'&&!aimed&&position&&Math.hypot(position.x-source.x,position.y-source.y)>r?null:position;
 const tx=validPosition?.x??source.x+Math.cos(angle)*Math.min(70,advanced?r:70),ty=validPosition?.y??source.y+Math.sin(angle)*Math.min(70,advanced?r:70);
 const self=advanced?form!=='field':form==='heal'||(form==='aoe'&&slot!==3&&!aimed);
 const shape=form==='line'?'line':form==='fan'?'cone':'circle';
 const point=self?source:{x:tx,y:ty};
 return {x:point.x,y:point.y,angle,total:.05,left:.05,sourceX:source.x,sourceY:source.y,form,
 skill:{...s,shape,radius:r,length:r,width:2*(s.width||44),angle:Math.acos(.42)*360/Math.PI,innerRadius:0,windup:.05,recovery:.2,effect:s.effect||({blade:'fire',staff:'ice',bow:'wind',spear:'wind',umbrella:'spirit',brush:'ink',scythe:'blood',fist:'spirit',fan:'wind',zither:'fire',banner:'spirit',claw:'blood'})[s.schoolId]||'sword',color:s.color||'#77ead5'}};
}
export function editedHitCast(c,h){
 const a=c.angle,dx=h.offsetX||0,dy=h.offsetY||0,r=h.radius??c.skill.radius;
 return {...c,x:c.x+dx*Math.cos(a)-dy*Math.sin(a),y:c.y+dx*Math.sin(a)+dy*Math.cos(a),
 skill:{...c.skill,radius:r,length:r,power:h.power,vfxScale:h.vfxScale??c.skill.vfxScale,effect:h.effect||c.skill.effect,color:h.color||c.skill.color}};
}
export function editedHitTargets(c,enemies,target=null){
 const r=c.skill.radius,u=Math.cos(c.angle),v=Math.sin(c.angle);
 let hits=enemies.filter(e=>{if(e.dead)return false;const dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy),along=dx*u+dy*v;
 if(c.form==='line')return along>=-12&&along<=r&&Math.abs(dx*v-dy*u)<=c.skill.width/2;
 if(c.form==='fan')return d<=r&&along>=d*.42;
 return d<=r;});
 if(c.form==='chain'){hits.sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y));if(hits.includes(target))hits=[target,...hits.filter(e=>e!==target)];hits=hits.slice(0,c.skill.maxTargets||4);}
 if(c.form!=='chain'&&c.skill.vfxLayered&&Number.isInteger(c.skill.maxTargets)&&hits.length>c.skill.maxTargets){hits.sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y));if(hits.includes(target))hits=[target,...hits.filter(e=>e!==target)];hits=hits.slice(0,c.skill.maxTargets);}
 return hits;
}
