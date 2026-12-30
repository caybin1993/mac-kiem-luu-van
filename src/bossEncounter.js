// Local trial encounter mechanics. State lives on the current trial and enemies,
// never in a player save or shared online monster record.
import {spiritBossCast,threatHits} from './spiritCombat.js';
import {recordRaid} from './worldRaid.js';
const specFor=(world,key)=>key==='worldboss'&&world.trial?.worldRaid?world.trial.worldRaid.spec:BOSS_ENCOUNTERS[key];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const TAU=Math.PI*2;
export const ENCOUNTER_LIMITS=Object.freeze({adds:4,areas:5,allies:3,breakSeconds:6,firstGate:.70,secondGate:.35,guard:100});
const specs=[
 ['normal','Huyền Giáp Kiếm Chủ','Kiếm vệ cổ mộ','skeleton','guard',2,0,.055,.45,'#8de9d6','Huyền Kiếm Phong Ấn','Táng Kiếm Vô Cực','cross','orbit'],
 ['elite','Huyền Giáp Kiếm Chủ · Tinh Anh','Kiếm linh hộ trận','skeleton','spirit',2,1,.06,.50,'#e9cd89','Kim Kiếm Trấn Mộ','Vạn Nhẫn Quy Tông','wave','cross'],
 ['nightmare','Huyền Giáp Kiếm Chủ · Ác Mộng','Ma kiếm u hồn','skeleton','spirit',3,1,.065,.55,'#dcb0ff','U Hồn Kiếm Ngục','Ma Kiếm Phệ Thần','cross','orbit'],
 ['tower','Trấn Ma Tháp Chủ','Tháp vệ','skeleton',null,2,0,.06,.50,'#e8c58c','Trấn Ma Địa Chấn','Thiên Tháp Trấn Áp','cross','wave'],
 ['worldboss','Phụ Giang Huyền Ngoan','Thủy linh hộ vệ','wolf',null,2,1,.055,.48,'#7bdfe9','Thủy Triều Hợp Vây','Huyền Ngoan Nghịch Lưu','wave','petals'],
 ['thunder','Thiên Lôi Yêu Vương','Lôi linh','spider',null,2,1,.06,.50,'#bdc5ff','Tam Tinh Dẫn Lôi','Cửu Tiêu Vô Cực','thunder','orbit']
];
export const BOSS_ENCOUNTERS=Object.freeze(Object.fromEntries(specs.map(([id,name,addName,kind,tombArt,adds,reinforce,addHp,guardReduction,color,skill2,skill3,pattern2,pattern3])=>[id,Object.freeze({id,name,addName,kind,tombArt,adds,reinforce,addHp,guardReduction,color,skill2,skill3,pattern2,pattern3})])));
export const ENCOUNTER_PHASES=Object.freeze(['Thăm dò','Hộ trận · Phá giáp','Cuồng nộ']);
export function encounterKey(trial){const key=trial?.mode==='dungeon'?trial.difficulty||'normal':trial?.mode;return Object.hasOwn(BOSS_ENCOUNTERS,key)?key:null;}
export function ensureEncounter(world,e){
 const key=encounterKey(world.trial);if(!key||!e?.boss||e.isArenaRival||e.studioMonster||e.dead)return null;
 if(e._encounter?.key===key)return e._encounter;
 e._encounter={key,phase:1,guard:0,brokenUntil:0,castTurn:0,serial:0,liveAdds:0,breaks:0,damageTaken:0,phaseAt:world.time||0};
 const ground=point(world,e.x,e.y,22);if(ground&&(ground.x!==e.x||ground.y!==e.y)){e.x=e.homeX=ground.x;e.y=e.homeY=ground.y;}return e._encounter;
}
export function activeEncounter(world){const boss=world.trial&&world.enemies?.find(e=>e.boss&&!e.dead&&!e.isArenaRival);if(!boss)return null;const state=ensureEncounter(world,boss);return state?{boss,state,spec:specFor(world,state.key)}:null;}
function tell(world,boss,text,color){world.spawnText?.(boss.x,boss.y-75,text,color,true);world.onAlert?.(text);}
function point(world,x,y,r=14){
 const p={x:clamp(x,50,world.zone.w-50),y:clamp(y,55,world.zone.h-55)},field=world.terrainField?.('walk');
 if(!field||field.free(p,r))return p;return field.nearest(p,r)||null;
}
export function spawnEncounterAdds(world,boss,count){
 const state=boss._encounter,spec=specFor(world,state?.key);if(!spec||!world.trial)return 0;
 const living=world.enemies.filter(e=>e.encounterAdd===boss.id&&!e.dead).length;
 // Remove expired summoned actors before a second wave; they never respawn.
 for(let i=world.enemies.length-1;i>=0;i--){const e=world.enemies[i];if(e.encounterAdd===boss.id&&e.dead&&!(e.deathAnim>0))world.enemies.splice(i,1);}
 let n=0;for(let i=0;i<Math.min(count,ENCOUNTER_LIMITS.adds-living);i++){
  const a=(state.serial+i)*2.399963+Math.PI/3,p=point(world,boss.x+Math.cos(a)*112,boss.y+Math.sin(a)*112,14);if(!p)continue;
  const hp=Math.max(25,Math.round(boss.maxHp*spec.addHp)),id=200000+(++state.serial);
  const e={id,encounterAdd:boss.id,kind:spec.kind,name:spec.addName,lv:boss.lv,boss:false,tombArt:spec.tombArt||undefined,maxHp:hp,hp,atk:Math.max(4,Math.round(boss.atk*.28)),xp:0,jade:0,def:0,x:p.x,y:p.y,homeX:p.x,homeY:p.y,facing:1,dead:false,respawn:Infinity,atkCd:1.4,slowTimer:0,hitFlash:0,phase:1};
  world.enemies.push(e);world.spawnRing?.(p.x,p.y,spec.color,24);n++;
 }
 state.liveAdds=living+n;return n;
}
export function breakEncounterGuard(world,boss){
 const s=boss._encounter;if(!s||s.guard<=0)return false;
 s.guard=0;s.brokenUntil=(world.time||0)+ENCOUNTER_LIMITS.breakSeconds;s.breaks++;
 tell(world,boss,'PHÁ GIÁP · 6 giây phản công','#f5d794');world.spawnRing?.(boss.x,boss.y,'#f5d794',64);return true;
}
function chipGuard(world,boss,amount){const s=boss._encounter;if(!s||s.guard<=0)return;const next=s.guard-amount;if(next<=0)breakEncounterGuard(world,boss);else s.guard=next;}
export function encounterDamage(world,boss,raw,{isSkill=false,source='player'}={}){
 const s=ensureEncounter(world,boss);if(!s)return raw;const spec=specFor(world,s.key);let dmg=Math.max(0,Number(raw)||0);
 if(s.guard>0){
  // Skill use chips armor faster. High DPS still cannot erase a phase in one hit.
  const chip=clamp((isSkill?12:7)+dmg/Math.max(1,boss.maxHp)*25,5,22)*(source.startsWith('encounterAlly')?.7:1);
  chipGuard(world,boss,chip);dmg*=1-spec.guardReduction;
 }else if((world.time||0)<s.brokenUntil)dmg*=1.16;
 const gate=s.phase===1?ENCOUNTER_LIMITS.firstGate:s.phase===2?ENCOUNTER_LIMITS.secondGate:0;
 if(gate){const threshold=Math.max(1,Math.ceil(boss.maxHp*gate))+(s.phase===2&&s.guard>0?1:0);dmg=Math.min(dmg,Math.max(0,boss.hp-threshold));}
 if(s.phase===3&&s.guard>0)dmg=Math.min(dmg,Math.max(0,boss.hp-1));
 dmg=Math.max(0,Math.min(boss.hp,Math.round(dmg)));s.damageTaken+=dmg;return dmg;
}
export function advanceEncounter(world,boss){
 const s=boss._encounter;if(!s||boss.dead||boss.hp<=0)return false;const spec=specFor(world,s.key);
 const reached=gate=>boss.hp<=Math.ceil(boss.maxHp*gate);
 if(s.phase===1&&reached(ENCOUNTER_LIMITS.firstGate)){
  s.phase=2;s.phaseAt=world.time;s.guard=ENCOUNTER_LIMITS.guard;s.brokenUntil=0;boss.cast=null;boss.atkCd=1.1;spawnEncounterAdds(world,boss,spec.adds);
  tell(world,boss,'HỘ TRẬN · Hạ quái phụ hoặc dùng chiêu phá giáp',spec.color);return true;
 }
 if(s.phase===2&&s.guard<=0&&reached(ENCOUNTER_LIMITS.secondGate)){
  s.phase=3;s.phaseAt=world.time;boss.phase=2;boss.cast=null;boss.atkCd=1.1;
  if(spec.reinforce){const n=spawnEncounterAdds(world,boss,spec.reinforce);if(n){s.guard=Math.max(s.guard,45);s.brokenUntil=0;}}
  tell(world,boss,'CUỒNG NỘ · Né chiêu, tập trung phản công','#ffad83');world.spawnRing?.(boss.x,boss.y,spec.color,85);return true;
 }
 return false;
}
export function encounterAddDefeated(world,e){
 if(e.encounterAdd==null)return false;const boss=world.enemies.find(b=>b.id===e.encounterAdd&&b._encounter&&!b.dead);
 if(boss){const s=boss._encounter;s.liveAdds=Math.max(0,s.liveAdds-1);chipGuard(world,boss,Math.ceil(100/specFor(world,s.key).adds));world.spawnText?.(e.x,e.y-30,'Hộ trận tan vỡ',specFor(world,s.key).color);}
 e.respawn=Infinity;return true;
}
export function clearEncounterAdds(world,boss){if(!boss._encounter)return;for(const e of world.enemies)if(e.encounterAdd===boss.id&&!e.dead){e.hp=0;e.dead=true;e.deathAnim=.35;e.respawn=Infinity;e.cast=null;}boss._encounter.liveAdds=0;}
// Existing early signature casts are retained; later phases use new readable
// silhouettes, limited areas and a single impact hit per actor.
export function encounterCast(world,boss,target,base){
 const s=ensureEncounter(world,boss);if(!s)return base;const p=specFor(world,s.key);
 if(s.phase===1&&s.key!=='worldboss'&&s.key!=='tower'){if(base.zones)base.zones=base.zones.slice(0,ENCOUNTER_LIMITS.areas);base.encounter=true;return base;}
 const later=s.phase===3,pattern=later?p.pattern3:s.phase===1&&p.pattern1?p.pattern1:p.pattern2,name=later?p.skill3:s.phase===1&&p.skill1?p.skill1:p.skill2;
 const alt=++s.castTurn%2===0,mode=alt?(pattern==='wave'?'cross':'wave'):pattern;
 const windup=later?1.55:1.45,style={name:alt?name+' · Liên Kích':name,color:p.color,radius:later?48:43,pattern:mode};
 const a=spiritBossCast({...world.zone,bossCast:style},boss,target,{...base,x:target.x,y:target.y,total:windup,left:windup,power:later?1.50:1.22});
 a.zones=a.zones.slice(0,ENCOUNTER_LIMITS.areas);a.radius=a.zones[0].radius;a.encounter=true;
 // Use the actual existing telegraph and impact art appropriate to the Boss.
 if(boss.tombArt){a.tombStyle=mode==='wave'?'slash':mode==='orbit'?'array':'rain';a.angle=Math.atan2(target.y-boss.y,target.x-boss.x);}
 else if(boss.thunderBoss)a.thunderStyle=mode==='orbit'?'nova':mode==='wave'?'slash':'bolts';
 delete a.legacyBoss;return a;
}
export function encounterReport(world){const a=activeEncounter(world);if(!a)return null;const {boss,state,spec}=a;return {key:spec.id,name:boss.name,phase:state.phase,phaseLabel:ENCOUNTER_PHASES[state.phase-1],hp:boss.hp,maxHp:boss.maxHp,guard:Math.ceil(state.guard),broken:Math.max(0,state.brokenUntil-(world.time||0)),adds:state.liveAdds,breaks:state.breaks,cast:boss.cast?.name||'',windup:boss.cast?Math.max(0,boss.cast.left):0};}

// Optional local AI party ONLY in Studio. No network, saved members, invitations,
// party rewards, or authoritative multiplayer claims. Three actual actors with HP.
const roles=[
 ['tank','Hộ Pháp','loi_tu','male','fist','#d9bd85',1.15],
 ['damage','Kiếm Tu','nam','male','sword','#8dcde9',.75],
 ['healer','Dược Sư','thanh_nu','female','umbrella','#8ee0a6',.65]
];
import {sectCaptureTarget} from './sectWar.js';
export const ENCOUNTER_ORDERS=Object.freeze({capture:'Trấn cờ',focus:'Tập trung Boss',adds:'Dọn quái phụ',guard:'Hộ Pháp chịu đòn',retreat:'Tản ra né chiêu'});
export function enableEncounterParty(world,st){
 if(world.profile?._studioSandbox!==true||!encounterKey(world.trial)||!st?.maxHp)return false;
 const members=roles.map(([role,name,characterId,gender,weapon,color,ratio],i)=>{const pos=point(world,world.player.x+(i-1)*48,world.player.y+38)||world.player;const maxHp=Math.max(1,Math.round(st.maxHp*ratio));return {id:role,team:'player',role,name,characterId,gender,weapon,color,x:pos.x,y:pos.y,hp:maxHp,maxHp,cd:1+i*.45,attackAnim:0,walkPhase:0,facing:1,moving:false};});
 if(world.trial.worldRaid){for(const [id,name,color,offset] of [['jade','Thanh Ngọc','#80e5a8',-105],['crimson','Xích Vân','#ff9b85',105]]){const pos=point(world,world.player.x+offset,world.player.y-40)||world.player;members.push({id,team:id,role:'damage',name,characterId:'nam',gender:'male',weapon:id==='jade'?'spear':'blade',color,x:pos.x,y:pos.y,hp:Math.round(st.maxHp*.85),maxHp:Math.round(st.maxHp*.85),cd:1.4,attackAnim:0,walkPhase:0,facing:1,moving:false});}}
 world.trial.encounterParty={members,order:'adds',heals:0,damage:0,dodges:0};return true;
}
export function encounterPartyOrder(world,order){const p=world.trial?.encounterParty;if(world.profile?._studioSandbox!==true||!p||!Object.hasOwn(ENCOUNTER_ORDERS,order)||(order==='capture'&&world.trial?.sectBattle?.mode!=='war'))return false;p.order=order;return true;}
export function encounterTaunt(world,boss,normal){const p=world.trial?.encounterParty;if(!boss?._encounter||!p||p.order!=='guard')return normal;const tank=p.members.find(m=>m.role==='tank'&&m.hp>0);return tank&&Math.hypot(tank.x-boss.x,tank.y-boss.y)<220?tank:normal;}
export function resolveEncounterPartyHit(world,enemy,cast){
 const p=world.trial?.encounterParty;if(!p)return;
 for(const m of p.members){if(m.hp<=0)continue;if(!threatHits(cast,m.x,m.y)){if(enemy.boss&&m._evadeCast===cast&&m._evadePoint)p.dodges++;continue;}
  const damage=Math.max(1,Math.round(enemy.atk*cast.power*(m.role==='tank'?.62:.92)));const before=m.hp;m.hp=Math.max(0,m.hp-damage);if(m.role==='tank'&&enemy.boss)recordRaid(world.trial?.worldRaid?.ledger,m.id,'tanked',before-m.hp);world.spawnText?.(m.x,m.y-30,'-'+damage,'#ff9b91');}
}
function steer(world,m,target,dt,speed){const dx=target.x-m.x,dy=target.y-m.y,d=Math.hypot(dx,dy);if(d<4){m.moving=false;return;}const step=Math.min(d,speed*dt),field=world.terrainField?.('walk'),a=field?field.move(m,dx/d*step,dy/d*step,14):{x:m.x+dx/d*step,y:m.y+dy/d*step};m.facing=dx<0?-1:1;m.moving=Math.hypot(a.x-m.x,a.y-m.y)>.1;m.x=a.x;m.y=a.y;if(m.moving)m.walkPhase+=dt*10;}
function dodgePoint(world,m,cast){
 if(!cast||!threatHits(cast,m.x,m.y,12))return null;
 for(const r of [90,155,210])for(let i=0;i<8;i++){const a=i*TAU/8,p=point(world,m.x+Math.cos(a)*r,m.y+Math.sin(a)*r,14);if(p&&!threatHits(cast,p.x,p.y,18))return p;}return null;
}
export function tickEncounterParty(world,st,dt){
 const party=world.trial?.encounterParty;if(!party||world.profile?._studioSandbox!==true||world.player.hp<=0)return;
 const a=activeEncounter(world),boss=a?.boss;
 for(const m of party.members){m.attackAnim=Math.max(0,m.attackAnim-dt);m.cd=Math.max(0,m.cd-dt);if(m.hp<=0)continue;
  if(!boss){steer(world,m,{x:world.player.x+(roles.findIndex(r=>r[0]===m.role)-1)*48,y:world.player.y+48},dt,125);continue;}
  if(m._evadeCast!==boss.cast){m._evadeCast=boss.cast;m._evadePoint=null;m._evadeTried=false;}if(boss.cast&&threatHits(boss.cast,m.x,m.y,12)&&!m._evadeTried){m._evadeTried=true;m._evadePoint=dodgePoint(world,m,boss.cast);}if(m._evadePoint&&boss.cast){steer(world,m,m._evadePoint,dt,175);continue;}
  const capture=sectCaptureTarget(world,m);if(capture){steer(world,m,capture,dt,145);continue;}
   const order=m.team==='player'?party.order:'focus';
  if(order==='retreat'){const angle=Math.atan2(m.y-boss.y,m.x-boss.x)||0;steer(world,m,point(world,boss.x+Math.cos(angle)*210,boss.y+Math.sin(angle)*210)||world.player,dt,150);continue;}
  if(m.role==='healer'){
   const target=party.members.filter(v=>v.team==='player'&&v.hp>0&&v.hp/v.maxHp<.82).sort((x,y)=>x.hp/x.maxHp-y.hp/y.maxHp)[0],playerLow=world.player.hp<st.maxHp*.78;
   if(m.cd===0&&Math.hypot(world.player.x-m.x,world.player.y-m.y)<220&&(playerLow||target)){if(playerLow){const before=world.player.hp;world.player.hp=Math.min(st.maxHp,world.player.hp+Math.ceil(st.maxHp*.075));recordRaid(world.trial?.worldRaid?.ledger,m.id,'healed',world.player.hp-before);world.spawnRing?.(world.player.x,world.player.y,'#9ae8ac',28);}else{const before=target.hp;target.hp=Math.min(target.maxHp,target.hp+Math.ceil(target.maxHp*.12));recordRaid(world.trial?.worldRaid?.ledger,m.id,'healed',target.hp-before);world.spawnRing?.(target.x,target.y,'#9ae8ac',28);}party.heals++;m.cd=6;m.attackAnim=.25;}
   const ang=Math.atan2(world.player.y-boss.y,world.player.x-boss.x)+.6;steer(world,m,point(world,boss.x+Math.cos(ang)*165,boss.y+Math.sin(ang)*165)||world.player,dt,125);continue;
  }
  const adds=world.enemies.filter(e=>e.encounterAdd===boss.id&&!e.dead);
  const target=order==='adds'&&adds.length?adds.reduce((best,e)=>Math.hypot(e.x-m.x,e.y-m.y)<Math.hypot(best.x-m.x,best.y-m.y)?e:best):boss;
  const range=m.role==='tank'?65:94,d=Math.hypot(target.x-m.x,target.y-m.y);
  if(d>range)steer(world,m,target,dt,135);else{m.moving=false;if(m.cd===0&&world.trial&&!target.dead){m.cd=m.role==='tank'?1.8:1.35;m.attackAnim=.27;const hit=st.atk*(m.team!=='player'?.60:m.role==='tank'?.29:.50);const before=target.hp;world.damageEnemy(target,hit,st,true,world.trial?.worldRaid?'encounterAlly:'+m.id:'encounterAlly');party.damage+=Math.max(0,before-target.hp);if(!world.trial)return;}}
 }
}
