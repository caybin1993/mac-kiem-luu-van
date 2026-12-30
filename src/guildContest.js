/* Lôi đài nội môn và đại chiến 5v5 — dùng GameWorld, nhân vật và kỹ năng thật, AI cục bộ. */
import {MYSTIC_FLOORS,mysticId,LEGACIES} from './guildRetreat.js';
import {CONTEST_RULES} from './guildAscension.js';
import {computeStats} from './state.js';
import {Navigator} from './navigation.js';
import {SANCTUM_ID,SANCTUM_NODES,BEASTS,SECRETS} from './guildCelestial.js';
const zoneOk=w=>w.profile?._studioSandbox===true&&(['loi_dai',SANCTUM_ID].includes(w.zone?.id)||MYSTIC_FLOORS.some((_,i)=>mysticId(i+1)===w.zone?.id));
const flags=[{x:480,y:180,name:'Bắc kỳ'},{x:480,y:340,name:'Trung kỳ'},{x:480,y:500,name:'Nam kỳ'}];
const orders={capture:'Trấn ba kỳ',focus:'Hợp kích',guard:'Giữ trung kỳ'};
export const GUILD_CONTEST_ORDERS=Object.freeze(orders);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const alive=x=>x&&x.hp>0&&!x.dead;
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const palette=['jade','crimson','obsidian'];
const roundColors=['#9acb8b','#e2b779','#a4ddff','#ce91c7'];
function rivalMeta(m,i){return {...m,rank:i+1,hat:['bamboo','topknot','fox'][i%3],robe:palette[i%3],gender:m.gender||'male',weapon:m.weapon||'sword'};}
// Keep all spawns in the connected arena, including maps with later decorative colliders.
function connectedSpawn(w,x,y,anchor={x:480,y:340}){
 const field=w.terrainField('walk'),nav=new Navigator(w.zone,w.obstacles,'walk',field),safe=field.nearest(anchor,16)||anchor;
 for(const r of [0,24,48,72,96,144,192,240])for(const [dx,dy] of r?[[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]:[[0,0]]){
  const p=field.nearest({x:x+dx*r,y:y+dy*r},16);
  if(p&&nav.plan(p,safe).length)return p;
 }
 return safe;
}
function createActor(w,m,i,team,st,mode){
 const enemy=team==='enemy',grand=mode==='grand',y=grand?160+i*(360/(enemy?4:3)):340,x=enemy?(grand?755:610):(grand?205:300),pos=connectedSpawn(w,x,y);
 const rank=m.rank==='heir'?1.08:m.rank==='inner'?1.04:1,ratio=grand?(enemy?.91:.93):.95,maxHp=Math.round(st.maxHp*ratio*rank);
 return {id:enemy?97000+i:'guild-ally-'+i,name:m.name,kind:'arena_rival',isArenaRival:enemy,rivalMeta:rivalMeta(m,i),gender:m.gender,weapon:m.weapon,color:enemy?'#f6a18b':m.alliance?'#eed18a':'#9ce8c4',team,alliance:!!m.alliance,x:pos.x,y:pos.y,homeX:pos.x,homeY:pos.y,hp:maxHp,maxHp,atk:Math.round(st.def*.42+st.maxHp*(grand?.038:.045)*rank),def:Math.round(st.def*.30),lv:i+1,boss:false,xp:0,jade:0,dead:false,respawn:9999,atkCd:.9+i*.25,slowTimer:0,hitFlash:0,walkPhase:0,walkAnim:0,facing:enemy?-1:1,moving:false,attackAnim:0,_guildContest:true,index:i};
}
export function startGuildContest(w,t){
 if(!zoneOk(w)||(t?.mode==='sanctum')!==(w.zone.id===SANCTUM_ID)||!t?.id||!CONTEST_RULES[t.mode]||w.guildContest||w.trial||w.arenaMatch||w.enemies.some(alive)||t.mode==='grand'&&(t.squad?.length!==4||t.enemies?.length!==5)||t.mode==='duel'&&!t.rival)return false;
 if(MYSTIC_FLOORS.some((_,i)=>mysticId(i+1)===w.zone.id)!==(t.mode==='mystic')||t.mode==='mystic'&&w.zone.id!==mysticId(t.floor))return false;
 if(t.mode==='mystic'){
  const st=computeStats(w.profile);w.guildContest={id:t.id,mode:t.mode,floor:t.floor,flask:t.flask===true,legacy:t.legacy,legacyReady:0,elapsed:0,seconds:CONTEST_RULES.mystic.seconds,status:'active',countdown:0,wave:0,wait:1.5,kills:0,maxHp:st.maxHp,damage:0,capture:0,myScore:0,enemyScore:0,flags:[],allies:[]};
  w._guildContestResult=null;w.autoHunt=false;w.player.meditating=false;w.player.hp=st.maxHp;w.player.mp=st.maxMp;w.player.defeatTimer=0;w.clearSkillCooldowns?.();return true;
 }
 if(t.mode==='sanctum'){
  w.guildContest={id:t.id,mode:'sanctum',elapsed:0,countdown:0,seconds:60,status:'active',damage:0,capture:0,myScore:0,enemyScore:0,allies:[],flags:[],nodes:SANCTUM_NODES.map(n=>({...n,progress:0}))};
  w._guildContestResult=null;w.autoHunt=false;w.player.meditating=false;w.onAlert('Đến từng linh đài và đả tọa đủ 8 giây.');return true;
 }
 // The arena renderer shows a flat fighting floor, not the inherited tiled forest objects.
 // Remove those phantom colliders for this isolated match only; other maps/saves remain unchanged.
 w.obstacles=[];w._movementFields=null;w.navigator=null;
 const st=computeStats(w.profile),grand=t.mode==='grand',b={id:t.id,mode:t.mode,elapsed:0,countdown:2.5,seconds:CONTEST_RULES[t.mode].seconds,status:'active',maxHp:st.maxHp,damage:0,capture:0,myScore:0,enemyScore:0,acc:0,order:'capture',kills:0,deaths:0,flags:grand?flags.map(f=>({...f,holder:null})):[],allies:grand?t.squad.map((m,i)=>createActor(w,m,i,'ally',st,t.mode)):[]};
 if(t.season){b.season=t.season;b.round=t.round;b.beast=t.beast;b.secret=t.secret;b.beastReady=0;b.secretReady=0;}w.guildContest=b;w._guildContestResult=null;w.enemies=(grand?t.enemies:[t.rival]).map((m,i)=>createActor(w,m,i,'enemy',st,t.mode));if(t.season){const scale=1+.035*t.round;for(const e of w.enemies){e.maxHp=Math.round(e.maxHp*scale);e.hp=e.maxHp;e.atk=Math.round(e.atk*scale);}}w.autoHunt=false;w.player.hp=st.maxHp;w.player.mp=st.maxMp;w.player.defeatTimer=0;w.player.meditating=false;Object.assign(w.player,connectedSpawn(w,grand?220:350,340));w.moveTarget=null;w.targetEnemyId=null;w.clearSkillCooldowns?.();w.onAlert(grand?'Đại chiến Tông Môn · chuẩn bị trấn cờ!':'Thi đấu nội môn · chuẩn bị!');return true;
}
export function setGuildContestOrder(w,id){if(!zoneOk(w)||w.guildContest?.mode!=='grand'||!Object.hasOwn(orders,id))return false;w.guildContest.order=id;return true;}
export function guildContestReport(w){const b=w.guildContest;if(!b)return w._guildContestResult||null;return {...b,allies:b.allies.map(m=>({name:m.name,hp:m.hp,maxHp:m.maxHp,alliance:m.alliance})),enemyHp:w.enemies.reduce((n,m)=>n+Math.max(0,m.hp),0),enemyMax:w.enemies.reduce((n,m)=>n+m.maxHp,0),playerHp:w.player.hp};}
export function finishGuildContest(w,status){
 const b=w.guildContest;if(!zoneOk(w)||!b)return null;const r=guildContestReport(w);if(status==='victory'&&b.mode==='grand'&&b.damage<b.maxHp*.08&&b.capture<5)status='unqualified';r.status=status;r.elapsed=Math.min(CONTEST_RULES[b.mode].seconds,b.elapsed);w._guildContestResult=r;w.guildContest=null;w.player.meditating=false;w.enemies=[];w.projectiles=[];w.moveTarget=null;w.targetEnemyId=null;w.autoHunt=false;
 const st=computeStats(w.profile);if(w.player.hp<=0){w.player.hp=st.maxHp;w.player.mp=st.maxMp;w.player.defeatTimer=0;w.player.invuln=1;}w.onAlert(status==='victory'?'Tông Môn luận kiếm · chiến thắng!':status==='unqualified'?'Đội thắng nhưng chưa đủ đóng góp cá nhân.':'Trận đã kết thúc.');return r;
}
export function blockGuildContestHit(w,e){return !!(e._guildContest&&(!w.guildContest||w.guildContest.countdown>0));}
export function recordGuildContestHit(w,e,source,before){
 const b=w.guildContest;if(zoneOk(w)&&b&&e._guildContest&&source==='player')b.damage+=Math.max(0,before-Math.max(0,e.hp));
}
export function defeatGuildContestEnemy(w,e){
 const b=w.guildContest;if(!zoneOk(w)||!b||!e._guildContest)return false;
 e.respawn=9999;e.attackAnim=0;e._guildCast=null;if(!e._contestDown){e._contestDown=true;e._respawn=6;b.kills++;if(b.mode==='grand')b.myScore+=4;}return true;
}
function respawn(w,m){m.hp=m.maxHp;m.dead=false;m.x=m.homeX;m.y=m.homeY;m._contestDown=false;m._guildCast=null;m._respawn=0;m.atkCd=1;m.hitFlash=0;m._guildNav?.reset();}
function step(w,m,target,dt,speed){
 const field=w.terrainField('walk');
 if(!m._guildNav||m._guildNav.field!==field)m._guildNav=new Navigator(w.zone,w.obstacles,'walk',field);
 const next=m._guildNav.next(m,target,w.time);if(!next){m.moving=false;return;}
 const d=dist(m,next);if(d<1){m.moving=false;return;}
 const n=Math.min(d,speed*dt),x=m.x,y=m.y,p=field.move(m,(next.x-m.x)/d*n,(next.y-m.y)/d*n,15);
 m.x=p.x;m.y=p.y;m.facing=next.x>=x?1:-1;m.moving=Math.hypot(m.x-x,m.y-y)>.1;
 if(m.moving){m.walkPhase+=dt*7;m.walkAnim=m.walkPhase;}
}
function nearest(m,list){return list.filter(alive).sort((a,b)=>dist(m,a)-dist(m,b))[0];}
function chooseGoal(w,b,m){if(b.mode==='duel')return w.player;if(m.team==='ally'&&b.order==='focus')return w.player;if(m.team==='ally'&&b.order==='guard')return b.flags[1];return b.flags[m.index%3];}
function strike(w,b,m,c,st){
 const enemy=m.team==='enemy',target=c.target;if(enemy){
  if(alive(w.player)&&dist(w.player,c)<=c.radius)w.playerDamage(m.atk*c.power,st,c.power>1?'Linh Trảm ':'',m);
  for(const ally of b.allies){if(!alive(ally)||dist(ally,c)>c.radius)continue;const taken=Math.max(1,Math.round(st.maxHp*.065*c.power));ally.hp=Math.max(0,ally.hp-taken);w.spawnText(ally.x,ally.y-28,'-'+taken,'#edac93');if(ally.hp===0){ally.dead=true;ally._contestDown=true;ally._respawn=6;b.enemyScore+=4;}}
 }else if(alive(target)&&dist(target,c)<=c.radius+15){w.damageEnemy(target,st.atk*(m.alliance?.48:.45)*c.power,st,false,'encounterAlly:guild');}
 w.spawnRing(c.x,c.y,enemy?'#f2a080':'#a1e8c4',c.radius);m.attackAnim=.28;m.atkCd=c.power>1?2.2:1.2;
}
function tickActor(w,b,m,dt,st){
 if(!alive(m)){if(b.mode==='grand'){m._respawn=(m._respawn||6)-dt;if(m._respawn<=0)respawn(w,m);}return;}
 m.atkCd=Math.max(0,m.atkCd-dt);m.attackAnim=Math.max(0,m.attackAnim-dt);m.slowTimer=Math.max(0,m.slowTimer-dt);m.hitFlash=Math.max(0,m.hitFlash-dt);m.moving=false;
 if(m._guildCast){const c=m._guildCast;c.left-=dt;if(c.left<=0){m._guildCast=null;strike(w,b,m,c,st);}return;}
 const enemy=m.team==='enemy',targets=enemy?[w.player,...b.allies]:w.enemies,target=nearest(m,targets),d=target?dist(m,target):Infinity,goal=chooseGoal(w,b,m);
 const objective=b.mode==='grand'&&(enemy||b.order!=='focus');
 // Contest the assigned banner before chasing a nearby opponent out of its radius.
 if(objective&&goal&&dist(m,goal)>49&&d>50){step(w,m,goal,dt,135);return;}
 if(target&&d<=(b.mode==='duel'?330:158)){
  m.facing=target.x>=m.x?1:-1;
  if(d>49){step(w,m,target,dt,126*(m.slowTimer>0?.55:1));return;}
  if(m.atkCd<=0){m._attacks=(m._attacks||0)+1;const special=m._attacks%3===0;m._guildCast={x:target.x,y:target.y,target,radius:special?69:48,left:special?.78:.46,power:special?1.5:1};}return;
 }
 if(goal)step(w,m,goal,dt,135);
}
function capture(w,b){
 for(const f of b.flags){const ours=[w.player,...b.allies].filter(x=>alive(x)&&dist(x,f)<=70),theirs=w.enemies.filter(x=>alive(x)&&dist(x,f)<=70);f.holder=ours.length&&theirs.length?'contested':ours.length?'ally':theirs.length?'enemy':null;if(f.holder==='ally'){b.myScore++;if(ours.includes(w.player))b.capture++;}else if(f.holder==='enemy')b.enemyScore++;}
}
function endGrand(w,b){
 if(b.myScore>=CONTEST_RULES.grand.target||b.enemyScore>=CONTEST_RULES.grand.target||b.elapsed>=CONTEST_RULES.grand.seconds){finishGuildContest(w,b.myScore===b.enemyScore?'draw':b.myScore>b.enemyScore?'victory':'defeat');return true;}return false;
}
function spawnMysticWave(w,b,st){
 b.wave++;const d=MYSTIC_FLOORS[b.floor-1],count=b.wave===1?(b.floor<=2?3:4):3;
 w.projectiles=[];w.targetEnemyId=null;w.enemies=Array.from({length:count},(_,i)=>{
 const boss=b.wave===2&&i===0, pos=connectedSpawn(w,480+(i-(count-1)/2)*65,385-(boss?45:0),w.player);
 const hp=Math.round(st.atk*(boss?35+b.floor*5:10+b.floor*1.7));
 return {id:98000+b.wave*10+i,kind:boss?d.boss:d.mob,name:boss?d.bossName:'Linh vệ bí cảnh',x:pos.x,y:pos.y,homeX:pos.x,homeY:pos.y,hp,maxHp:hp,atk:Math.round(st.def*.42+st.maxHp*(boss?.055:.022)*(1+b.floor*.07)),def:Math.round(st.def*.18),lv:b.floor*5,boss,xp:0,jade:0,dead:false,respawn:9999,atkCd:1+i*.15,slowTimer:0,hitFlash:0,walkAnim:0,attackAnim:0,facing:1,phase:1,_guildContest:true,_guildMystic:true};
 });
 w.onAlert(b.wave===1?'Linh vệ xuất hiện':'Boss và hai linh vệ xuất hiện!');
}
export function castLegacy(w){
 const b=w.guildContest,d=LEGACIES.find(x=>x.id===b?.legacy);if(!zoneOk(w)||b?.mode!=='mystic'||!d||b.elapsed<b.legacyReady||!alive(w.player))return false;
 const st=computeStats(w.profile),targets=w.enemies.filter(e=>alive(e)&&dist(e,w.player)<=220).sort((a,c)=>dist(a,w.player)-dist(c,w.player)).slice(0,3);
 if(d.id!=='ward'&&!targets.length)return false;b.legacyReady=b.elapsed+20;
 if(d.id==='ward'){w.player.hp=Math.min(st.maxHp,w.player.hp+st.maxHp*.18);}else for(const e of targets){w.damageEnemy(e,st.atk*(d.id==='blade'?2.2:1.3),st,false,'player');if(d.id==='seal')e.slowTimer=Math.max(e.slowTimer,4);}
 w.spawnRing(w.player.x,w.player.y,MYSTIC_FLOORS[b.floor-1].color,130);w.spawnText(w.player.x,w.player.y-45,d.name,'#e8d58e',true);return true;
}
export function useMysticFlask(w){const b=w.guildContest;if(!zoneOk(w)||b?.mode!=='mystic'||!b.flask||!alive(w.player))return false;const st=computeStats(w.profile);b.flask=false;w.player.hp=Math.min(st.maxHp,w.player.hp+st.maxHp*.3);w.player.mp=Math.min(st.maxMp,w.player.mp+st.maxMp*.3);w.spawnRing(w.player.x,w.player.y,'#8ce5ac',90);return true;}
export function tickGuildContest(w,dt){
 const b=w.guildContest;if(!zoneOk(w)||!b)return;
 if(b.mode==='mystic'){
  b.elapsed=Math.min(b.seconds,b.elapsed+dt);
  if(w.player.hp<=0||w.player.defeatTimer>0||b.elapsed>=b.seconds){finishGuildContest(w,'defeat');return;}
  if(!w.enemies.some(alive)){if(b.wave===2){finishGuildContest(w,'victory');return;}b.wait-=dt;if(b.wait<=0){const st=computeStats(w.profile);if(b.wave===1){w.player.hp=Math.min(st.maxHp,w.player.hp+st.maxHp*.2);w.player.mp=Math.min(st.maxMp,w.player.mp+st.maxMp*.2);}spawnMysticWave(w,b,st);b.wait=2;}}return;
 }
 if(b.mode==='sanctum'){
  b.elapsed=Math.min(b.seconds,b.elapsed+dt);let n=b.nodes.find(n=>n.progress<8);
  if(n&&w.player.meditating&&!w.isFlyingOnSword()&&dist(w.player,n)<=55){n.progress=Math.min(8,n.progress+dt);if(n.progress>=8){w.spawnRing(n.x,n.y,'#b5f7c4',65);w.onAlert(n.name+' · viên mãn');w.player.meditating=false;}}
  if(b.nodes.every(n=>n.progress>=8))finishGuildContest(w,'victory');else if(b.elapsed>=b.seconds)finishGuildContest(w,'defeat');return;
 }
 const st=computeStats(w.profile);if(b.countdown>0){b.countdown=Math.max(0,b.countdown-dt);return;}
 if(b.mode==='duel'&&w.enemies.every(e=>!alive(e))){finishGuildContest(w,'victory');return;}
 if(w.player.hp<=0||w.player.defeatTimer>0){
  if(b.mode==='duel'){finishGuildContest(w,'defeat');return;}
  b.deaths++;b.enemyScore+=5;w.player.hp=st.maxHp;w.player.mp=st.maxMp;w.player.defeatTimer=0;w.player.invuln=2;Object.assign(w.player,connectedSpawn(w,220,340));w.moveTarget=null;w.targetEnemyId=null;
 }
 b.elapsed=Math.min(b.seconds,b.elapsed+dt);
 for(const m of b.allies)tickActor(w,b,m,dt,st);for(const e of w.enemies)tickActor(w,b,e,dt,st);
 if(w.player.hp<=0){if(b.mode==='duel')finishGuildContest(w,'defeat');else{b.deaths++;b.enemyScore+=5;w.player.hp=st.maxHp;w.player.mp=st.maxMp;w.player.defeatTimer=0;w.player.invuln=2;Object.assign(w.player,connectedSpawn(w,220,340));w.moveTarget=null;w.targetEnemyId=null;}return;}
 if(b.mode==='duel'){if(b.elapsed>=b.seconds)finishGuildContest(w,'draw');return;}
 b.acc+=dt;if(b.acc>=1){b.acc-=1;capture(w,b);}endGrand(w,b);
}
// Powers are snapshotted from the session ticket, never injected into the character save.
const petImages=new Map();
export function castSeasonPower(w,kind){
 const b=w.guildContest;if(!zoneOk(w)||!b?.season||b.countdown>0||!alive(w.player)||!['beast','secret'].includes(kind))return false;
 const beast=kind==='beast',d=beast?BEASTS.find(x=>x.id===b.beast?.id):SECRETS.find(x=>x.id===b.secret),key=beast?'beastReady':'secretReady';
 if(!d||b.elapsed<b[key])return false;
 const st=computeStats(w.profile),lv=beast?b.beast.level:1,target=w.enemies.filter(alive).sort((a,c)=>dist(a,w.player)-dist(c,w.player))[0],heal=d.id==='jadeFox'||d.id==='jade';
 if(!heal&&(!target||dist(target,w.player)>260))return false;
 b[key]=b.elapsed+(beast?25:20);const p=heal?w.player:target,color=d.color||'#e6d099';
 if(heal){const list=beast?[w.player,...b.allies]:[w.player];for(const a of list.filter(alive)){const max=a.maxHp||st.maxHp;a.hp=Math.min(max,a.hp+max*(beast?.08+.04*lv:.16));w.spawnRing(a.x,a.y,color,58);}}
 else {for(const e of w.enemies.filter(e=>alive(e)&&dist(e,target)<=115).slice(0,3)){w.damageEnemy(e,st.atk*(beast?(d.id==='emberKirin'?1.4+.45*lv:.85+.3*lv):d.id==='swords'?2.2:1.25),st,false,beast?'encounterAlly:guild':'player');if(d.id==='frostCrane'||d.id==='seal')e.slowTimer=Math.max(e.slowTimer||0,beast?1.5+lv*.7:4);}}
 b.powerFx={x:p.x,y:p.y,until:b.elapsed+1.8,color,id:beast?d.id:null};w.spawnRing(p.x,p.y,color,115);w.spawnText(p.x,p.y-45,d.name,color,true);return true;
}
export function drawGuildContest(ctx,w){
 const b=w.guildContest;if(!zoneOk(w)||!b)return;ctx.save();
 if(b.mode==='sanctum'){
  ctx.strokeStyle='#8dbfa57d';ctx.lineWidth=16;ctx.beginPath();ctx.moveTo(480,538);ctx.lineTo(260,340);ctx.lineTo(480,190);ctx.lineTo(700,340);ctx.lineTo(480,538);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#dbcd8b';ctx.stroke();
  const next=b.nodes.find(n=>n.progress<8);for(const n of b.nodes){const color=n.progress>=8?'#94e5ad':n===next?'#e7cf8f':'#739f99';ctx.fillStyle='#142e2a';ctx.beginPath();ctx.arc(n.x,n.y,56,0,Math.PI*2);ctx.fill();ctx.strokeStyle=color;ctx.stroke();ctx.beginPath();ctx.arc(n.x,n.y,47,-Math.PI/2,-Math.PI/2+Math.PI*2*n.progress/8);ctx.lineWidth=5;ctx.stroke();ctx.fillStyle=color;ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText(n.name,n.x,n.y-66);ctx.fillText(Math.floor(n.progress)+' / 8s',n.x,n.y+5);}
  ctx.restore();return;
 }
 if(b.season){const color=roundColors[b.round]||roundColors[0];ctx.strokeStyle=color;ctx.globalAlpha=.45;ctx.lineWidth=5;ctx.strokeRect(90,90,780,500);ctx.lineWidth=2;ctx.beginPath();ctx.arc(480,340,128,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
 if(b.powerFx&&b.elapsed<b.powerFx.until){const f=b.powerFx,alpha=Math.min(1,(f.until-b.elapsed)*2);ctx.globalAlpha=alpha;ctx.strokeStyle=f.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,90+Math.sin(b.elapsed*9)*7,0,Math.PI*2);ctx.stroke();if(f.id){let im=petImages.get(f.id);if(!im&&typeof Image!=='undefined'){im=new Image();im.src='/assets/pets/'+f.id+'.png';petImages.set(f.id,im);}if(im?.complete&&im.naturalWidth){ctx.imageSmoothingEnabled=false;ctx.drawImage(im,f.x-45,f.y-100+Math.sin(b.elapsed*10)*5,90,90);}}ctx.globalAlpha=1;}
 
 for(const f of b.flags){ctx.lineWidth=3;ctx.strokeStyle=f.holder==='ally'?'#8fe4b1':f.holder==='enemy'?'#ef916d':f.holder==='contested'?'#eed27a':'#a99877';ctx.fillStyle='#d5c08b15';ctx.beginPath();ctx.arc(f.x,f.y,70,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(f.x-2,f.y-37,4,37);ctx.fillRect(f.x+2,f.y-37,23,14);ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(f.name,f.x,f.y-47);}
 for(const m of [...b.allies,...w.enemies]){const c=m._guildCast;if(!c||!alive(m))continue;ctx.strokeStyle=m.team==='enemy'?'#f39b77':'#93e5b9';ctx.fillStyle=m.team==='enemy'?'#da67482c':'#88d4a124';ctx.beginPath();ctx.arc(c.x,c.y,c.radius,0,Math.PI*2);ctx.fill();ctx.stroke();}
 ctx.restore();
}
