/* Phòng thủ thực tế trong GameWorld tại Tổng đàn thử. Không tạo loot hoặc XP nhân vật. */
import {GUILD_HQ_ID} from './guildHeadquarters.js';
import {DEFENSE_SECONDS,DEFENSE_WAVES} from './guildDaily.js';
import {computeStats} from './state.js';
const WARD={x:720,y:1070},TOTAL=DEFENSE_WAVES.reduce((n,x)=>n+x,0);
const valid=w=>w.profile?._studioSandbox===true&&w.zone?.id===GUILD_HQ_ID;
export function startGuildDefense(w,ticket){
 if(!valid(w)||!ticket?.id||w.guildDefense||w.trial||w.arenaMatch||w.player.hp<=0||w.enemies.some(e=>!e.dead))return false;
 const max=100+Math.max(0,Math.min(4,ticket.ward||0))*20;
 w.guildDefense={id:ticket.id,seconds:DEFENSE_SECONDS,wardHp:max,wardMax:max,wave:0,kills:0,wait:1.5,status:'active'};
 w.autoHunt=false;w.moveTarget=null;w.player.meditating=false;w.targetEnemyId=null;w.player.x=720;w.player.y=1190;
 const st=computeStats(w.profile);w.player.hp=st.maxHp;w.player.mp=st.maxMp;w.clearSkillCooldowns?.();w._guildDefenseResult=null;
 w.spawnRing(WARD.x,WARD.y,'#f4cf80',100);w.onAlert('Yêu thú tập kích! Bảo vệ trận tâm, tiêu diệt ba đợt.');return true;
}
function spawnWave(w,b){
 b.wave++;const count=DEFENSE_WAVES[b.wave-1],st=computeStats(w.profile),field=w.terrainField('walk'),fresh=[];
 if(b.wave>1){w.player.hp=Math.min(st.maxHp,w.player.hp+Math.round(st.maxHp*.25));w.player.mp=Math.min(st.maxMp,w.player.mp+Math.round(st.maxMp*.35));w.spawnRing(w.player.x,w.player.y,'#9cdec1',65);}
 for(let i=0;i<count;i++){
  const boss=b.wave===3&&i===0,raw={x:720+(i-(count-1)/2)*48,y:1400+Math.floor(i/2)*90},p=field.nearest(raw,boss?22:14);
  if(!p)continue;
  const hp=Math.max(20,Math.round(st.atk*(boss?16:b.wave===1?3.2:b.wave===2?4.4:5.2))),atk=Math.max(5,Math.round(st.def*.42+st.maxHp*(boss?.07:.026)));
  fresh.push({id:88000+b.wave*10+i,kind:boss?'tortoiseBoss':b.wave===1?'wolf':b.wave===2?'ape':'bear',name:boss?'Hắc Nham Yêu Vương':b.wave===1?'Sơn Lâm Yêu Lang':b.wave===2?'Hắc Phong Yêu Viên':'Trấn Sơn Yêu Hùng',lv:Math.max(1,w.profile.realmIdx||0)*3+1,maxHp:hp,hp,atk,def:Math.round(st.atk*.06),xp:0,jade:0,boss,homeX:p.x,homeY:p.y,x:p.x,y:p.y,facing:1,dead:false,respawn:9999,atkCd:.6+i*.28,slowTimer:0,hitFlash:0,_hqInvader:b.id});
  w.spawnRing(p.x,p.y,boss?'#e7a56a':'#e8c58d',boss?55:32);
 }
 if(fresh.length!==count){finishGuildDefense(w,'abandoned');return;}
 w.enemies=fresh;w.targetEnemyId=null;w.onAlert('Yêu thú tập kích · đợt '+b.wave+'/'+DEFENSE_WAVES.length);
}
export function finishGuildDefense(w,status){
 const b=w.guildDefense;if(!valid(w)||!b)return null;
 const result={id:b.id,status,wave:b.wave,kills:b.kills,wardHp:Math.max(0,b.wardHp),wardMax:b.wardMax,seconds:Math.max(0,b.seconds)};
 w._guildDefenseResult=result;w.guildDefense=null;w.enemies=w.enemies.filter(e=>e._hqInvader!==b.id);w.projectiles=[];w.targetEnemyId=null;w.moveTarget=null;w.autoHunt=false;w.player.meditating=false;
 if(w.player.hp<=0||w.player.defeatTimer>0){const st=computeStats(w.profile);w.player.hp=st.maxHp;w.player.mp=st.maxMp;w.player.defeatTimer=0;w.player.invuln=1;w.player.x=720;w.player.y=1520;}
 w.onAlert(status==='victory'?'Đã bảo vệ Tổng đàn!':'Trận thủ Tổng đàn kết thúc · không thưởng.');return result;
}
export function guildDefenseReport(w){const b=w.guildDefense;return b?{...b}:w._guildDefenseResult||null;}
export function tickGuildDefense(w,dt){
 const b=w.guildDefense;if(!valid(w)||!b||!Number.isFinite(dt)||dt<0)return;
 if(w.player.hp<=0||w.player.defeatTimer>0||b.wardHp<=0){finishGuildDefense(w,'defeat');return;}
 b.seconds=Math.max(0,b.seconds-dt);if(!b.seconds){finishGuildDefense(w,'timeout');return;}
 if(w.enemies.some(e=>e._hqInvader===b.id&&!e.dead))return;
 if(b.wave===DEFENSE_WAVES.length){finishGuildDefense(w,b.kills===TOTAL?'victory':'abandoned');return;}
 b.wait-=dt;if(b.wait<=0){b.wait=2.2;spawnWave(w,b);}
}
export function countGuildInvader(w,e){
 const b=w.guildDefense;if(!valid(w)||!b||e._hqInvader!==b.id)return false;
 if(!e._hqCounted){e._hqCounted=true;b.kills++;e.respawn=9999;w.spawnBurstShards(e.x,e.y-10,'#f0c87b',4,0,Math.PI*2);}
 return true;
}
// When unopposed, monsters advance along the central path and damage the formation.
export function marchGuildInvader(w,e,dt){
 const b=w.guildDefense;if(!valid(w)||!b||e._hqInvader!==b.id)return false;
 const d=Math.hypot(WARD.x-e.x,WARD.y-e.y),pd=Math.hypot(w.player.x-e.x,w.player.y-e.y);
 if(e.cast||pd<145)return false;
 if(d<=55){if(e.atkCd<=0){e.attackAnim=.28;e.atkCd=e.boss?1.65:1.4;b.wardHp=Math.max(0,b.wardHp-(e.boss?9:4));w.spawnRing(WARD.x,WARD.y,'#e07960',55);w.spawnText(WARD.x,WARD.y-40,'Trận tâm −'+(e.boss?9:4),'#ffc093',false);}return true;}
 const step=Math.min(d,dt*(e.boss?70:85)*(e.slowTimer>0?.45:1));e.facing=WARD.x>=e.x?1:-1;e.x+=(WARD.x-e.x)/d*step;e.y+=(WARD.y-e.y)/d*step;e.moving=true;e.walkAnim=(e.walkAnim||0)+dt*2.5;w.resolveObstacleCollision(e,e.boss?22:14);return true;
}
export function drawGuildDefense(ctx,w){
 const b=w.guildDefense;if(!valid(w)||!b)return;ctx.save();ctx.lineWidth=3;ctx.strokeStyle=b.wardHp/b.wardMax>.35?'#88e4bb':'#ef8f70';ctx.beginPath();ctx.arc(WARD.x,WARD.y,58,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#14251f';ctx.fillRect(WARD.x-52,WARD.y-71,104,10);ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(WARD.x-50,WARD.y-69,100*Math.max(0,b.wardHp/b.wardMax),6);ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffe2a3';ctx.fillText('Trận tâm '+Math.ceil(b.wardHp)+'/'+b.wardMax,WARD.x,WARD.y-77);ctx.restore();
}
