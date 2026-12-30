/* Thăng cấp, danh phận, ngoại giao và vé chiến sự — riêng hồ sơ Tông Môn Studio. */
import {mysticStatus,spendMystic,awardMystic,retreatPerson,MYSTIC_FLOORS} from './guildRetreat.js';
import {SECTS} from './sect.js';
import {seasonData,seasonStatus,seasonRival,recordSeasonMatch,seasonEnroll,equippedSeasonPowers,sanctumStatus,recordSanctum,rewardSanctum} from './guildCelestial.js';
export const GUILD_LEVELS=Object.freeze([
 {level:1,name:'Khai Sơn',hall:1,members:1,merit:0,fund:0,duels:0,wars:0},
 {level:2,name:'Linh Môn',hall:1,members:4,merit:40,fund:50,duels:0,wars:0},
 {level:3,name:'Huyền Tông',hall:2,members:6,merit:160,fund:120,duels:2,wars:0},
 {level:4,name:'Thiên Tông',hall:3,members:8,merit:340,fund:240,duels:4,wars:1},
 {level:5,name:'Thánh Tông',hall:4,members:10,merit:650,fund:400,duels:6,wars:3}
]);
export const DISCIPLES=Object.freeze({outer:{name:'Ngoại môn',bonus:0},inner:{name:'Nội môn',bonus:4,level:2,merit:30,wins:1,xp:0},heir:{name:'Chân truyền',bonus:8,level:3,merit:90,wins:3,xp:120}});
export const CONTEST_RULES=Object.freeze({mystic:{seconds:150,merit:0,wallet:0},sanctum:{seconds:60,merit:6,wallet:0},duel:{seconds:60,merit:8,wallet:5,attempts:3},grand:{seconds:90,target:70,merit:35,wallet:15,fund:70,fee:12,attempts:1}});
export const ALLIANCE_FEE=15,ALLIANCE_WAIT=10;
const day=now=>new Date(now+25200000).toISOString().slice(0,10),gOf=s=>s.guildStudio?.guild,aOf=g=>g?.members.find(m=>m.id===g.actor);
export const guildBusy=s=>!!(s.active||s.hqDefense||s.guildContest);
const idle=s=>!guildBusy(s);
function log(g,text,now){g.log.unshift({at:now,text});if(g.log.length>80)g.log.length=80;}
const blank=()=>({version:1,level:1,members:{},duels:0,grandWins:0,alliance:null,offer:null,lastDiplomacy:null,attempts:{},history:[]});
export function ascensionData(g){return g?.ascension||blank();}
const write=g=>g.ascension??=blank();
export function guildLevel(g){return Math.min(5,Math.max(1,Number(ascensionData(g).level)||1));}
export const discipleRank=m=>Object.hasOwn(DISCIPLES,m?.disciple)?m.disciple:'outer';
export const discipleBonus=m=>m?.role==='member'?DISCIPLES[discipleRank(m)].bonus:0;
export const memberContest=(g,id)=>ascensionData(g).members[id]||{wins:0,losses:0,grandWins:0};
export const totalMerit=g=>g?.members.reduce((n,m)=>n+(m.merit||0),0)||0;
const memberRecord=(g,id)=>write(g).members[id]??={wins:0,losses:0,grandWins:0};
export function guildLevelStatus(s){
 const g=gOf(s),a=aOf(g),level=guildLevel(g),h=ascensionData(g),next=GUILD_LEVELS[level];
 const requirements=g&&next?[{label:'Đại điện',value:g.buildings.hall,goal:next.hall},{label:'Thành viên',value:g.members.length,goal:next.members},{label:'Chiến công đồng môn',value:totalMerit(g),goal:next.merit},{label:'Quỹ Tông Môn',value:g.fund,goal:next.fund},{label:'Thắng nội môn',value:h.duels,goal:next.duels},{label:'Thắng đại chiến',value:h.grandWins,goal:next.wars}]:[];
 return {level,name:GUILD_LEVELS[level-1].name,next,requirements,can:!!(g&&next&&a?.role==='leader'&&idle(s)&&requirements.every(r=>r.value>=r.goal))};
}
export function levelUpGuild(s,now=Date.now()){
 const g=gOf(s),l=guildLevelStatus(s);if(!l.can)return false;g.fund-=l.next.fund;write(g).level=l.next.level;log(g,'Tông Môn tấn thăng '+l.next.name,now);return true;
}
export function discipleStatus(s,id){
 const g=gOf(s),a=aOf(g),m=g?.members.find(x=>x.id===id);if(!m)return null;const rank=discipleRank(m),next=rank==='outer'?'inner':rank==='inner'?'heir':null,d=DISCIPLES[next],wins=memberContest(g,id).wins,xp=g.dailyLife?.members?.[id]?.trainingXp||0;
 const caps={inner:Math.max(0,(guildLevel(g)-1)*2),heir:Math.max(0,guildLevel(g)-2)},count=next?g.members.filter(x=>discipleRank(x)===next).length:0;
 const requirements=d?[{label:'Cấp tông',value:guildLevel(g),goal:d.level},{label:'Chiến công',value:m.merit,goal:d.merit},{label:'Trận nội môn thắng',value:wins,goal:d.wins},{label:'Tu vi truyền công mẫu',value:xp,goal:d.xp}]:[];
 return {rank,next,requirements,count,cap:next?caps[next]:0,can:!!(d&&idle(s)&&['leader','deputy'].includes(a?.role)&&m.role==='member'&&count<caps[next]&&requirements.every(r=>r.value>=r.goal))};
}
export function promoteDisciple(s,id,now=Date.now()){
 const g=gOf(s),d=discipleStatus(s,id);if(!d?.can)return false;const m=g.members.find(x=>x.id===id);m.disciple=d.next;log(g,m.name+' trở thành đệ tử '+DISCIPLES[d.next].name,now);return true;
}
const leader=s=>idle(s)&&aOf(gOf(s))?.role==='leader';
export function diplomacyStatus(s,id,now=Date.now()){
 const g=gOf(s),h=ascensionData(g),i=SECTS.findIndex(x=>x.id===id),required=40+Math.max(0,i)*8;
 return {required,can:!!(g&&i>=0&&id!==g.school&&leader(s)&&guildLevel(g)>=2&&!h.alliance&&!h.offer&&h.lastDiplomacy!==day(now)&&g.fund>=ALLIANCE_FEE&&totalMerit(g)>=required)};
}
export function offerAlliance(s,id,now=Date.now()){
 if(!diplomacyStatus(s,id,now).can)return false;const g=gOf(s),h=write(g);g.fund-=ALLIANCE_FEE;h.lastDiplomacy=day(now);h.offer={id,ready:now+ALLIANCE_WAIT*1000};log(g,'Gửi lời kết minh tới '+SECTS.find(x=>x.id===id).name,now);return true;
}
export function resolveAlliance(s,now=Date.now()){
 const g=gOf(s),h=ascensionData(g),o=h.offer;if(!g||!leader(s)||!o||h.alliance||now<o.ready||!SECTS.some(x=>x.id===o.id&&x.id!==g.school))return false;
 h.alliance={id:o.id,since:now};h.offer=null;log(g,'Kết minh thành công với '+SECTS.find(x=>x.id===o.id).name,now);return true;
}
export function dissolveAlliance(s,now=Date.now()){
 const g=gOf(s),h=ascensionData(g);if(!g||!leader(s)||!h.alliance)return false;h.alliance=null;h.lastDiplomacy=day(now);log(g,'Giải trừ liên minh · hôm nay không thể kết minh lại',now);return true;
}
const weapons=['sword','blade','staff','bow','spear','umbrella','brush','scythe','fist','fan','zither','banner','claw'];
const validLoadout=(realm,weapon)=>Number.isInteger(realm)&&realm>=0&&realm<=14&&weapons.includes(weapon);
function attempts(g,id,now){return ascensionData(g).attempts[day(now)]?.[id]||{rivals:[],grand:false};}
function spend(g,id,now){const h=write(g),d=day(now);const a=(h.attempts[d]??={})[id]??={rivals:[],grand:false};for(const key of Object.keys(h.attempts).sort().slice(0,-14))delete h.attempts[key];return a;}
export function duelOptions(s,now=Date.now()){
 const g=gOf(s),a=aOf(g);if(!g||!a||!idle(s))return [];const t=attempts(g,a.id,now);return t.rivals.length>=CONTEST_RULES.duel.attempts?[]:g.members.filter(m=>m.id!==a.id&&m.id!=='founder'&&!t.rivals.includes(m.id));
}
export function duelAttempts(s,now=Date.now()){const g=gOf(s),a=aOf(g);return a?Math.max(0,3-attempts(g,a.id,now).rivals.length):0;}
const opponentMeta=(m,i)=>({id:m.id,name:m.name,rank:discipleRank(m),weapon:weapons[i%weapons.length],gender:i%2?'female':'male'});
function open(s,mode,realm,weapon,extra,now){const g=gOf(s),a=aOf(g);return s.guildContest={id:'guild-'+mode+'-'+day(now)+'-'+(++s.seq),mode,guildId:g.id,actor:a.id,actorName:a.name,realm,weapon,started:false,day:day(now),...extra};}
export function beginDuel(s,id,realm,weapon,now=Date.now()){
 if(!validLoadout(realm,weapon))return null;const g=gOf(s),a=aOf(g),m=duelOptions(s,now).find(x=>x.id===id);if(!m)return null;
 spend(g,a.id,now).rivals.push(id);return open(s,'duel',realm,weapon,{rival:opponentMeta(m,g.members.indexOf(m))},now);
}
export function grandWarOptions(s,now=Date.now()){
 const g=gOf(s),a=aOf(g),h=ascensionData(g);if(!g||!a||!idle(s)||!['leader','deputy'].includes(a.role)||guildLevel(g)<2||!h.alliance||g.members.length<4||g.fund<CONTEST_RULES.grand.fee||attempts(g,'guild',now).grand)return [];
 return SECTS.filter(x=>x.id!==g.school&&x.id!==h.alliance.id);
}
export function beginGrandWar(s,id,realm,weapon,now=Date.now()){
 if(!validLoadout(realm,weapon))return null;const enemy=grandWarOptions(s,now).find(x=>x.id===id);if(!enemy)return null;
 const g=gOf(s),a=aOf(g),ally=SECTS.find(x=>x.id===ascensionData(g).alliance.id);if(!ally)return null;
 const squad=g.members.filter(m=>m.id!==a.id).sort((x,y)=>y.merit-x.merit).slice(0,3).map((m,i)=>opponentMeta(m,i));
 squad.push({...opponentMeta({id:'alliance:'+ally.id,name:ally.members[0].name+' · viện quân'},5),alliance:true});const enemies=enemy.members.map((m,i)=>opponentMeta({id:enemy.id+':'+i,name:m.name},i+4));enemies.push(opponentMeta({id:enemy.id+':leader',name:enemy.name+' · Hộ pháp'},9));
 spend(g,'guild',now).grand=true;g.fund-=CONTEST_RULES.grand.fee;return open(s,'grand',realm,weapon,{squad,enemies,enemy:id,ally:ally.id,guildName:g.name},now);
}
export function beginSeasonMatch(s,realm,weapon,now=Date.now()){
 const g=gOf(s),a=aOf(g),v=seasonStatus(s,now);if(!v.can||!validLoadout(realm,weapon))return null;
 const enemy=seasonRival(g,v.round),ally=SECTS.find(x=>x.id===ascensionData(g).alliance.id);if(!enemy||!ally)return null;
 const squad=g.members.filter(m=>m.id!==a.id).sort((x,y)=>y.merit-x.merit).slice(0,3).map((m,i)=>opponentMeta(m,i));
 squad.push({...opponentMeta({id:'alliance:'+ally.id,name:ally.members[0].name+' · viện quân'},5),alliance:true});
 const enemies=enemy.members.map((m,i)=>opponentMeta({id:enemy.id+':'+i,name:m.name},i+v.round+4));enemies.push(opponentMeta({id:enemy.id+':leader',name:enemy.name+' · Hộ pháp'},9));
 g.fund-=10;seasonEnroll(g,v.key);
 return open(s,'grand',realm,weapon,{squad,enemies,enemy:enemy.id,ally:ally.id,guildName:g.name,season:v.key,round:v.round,...equippedSeasonPowers(g,a.id)},now);
}
export function beginSanctum(s,realm,weapon,now=Date.now()){
 if(!validLoadout(realm,weapon)||!sanctumStatus(s,now).can)return null;
 const g=gOf(s);g.fund-=5;const t=open(s,'sanctum',realm,weapon,{},now);recordSanctum(g,t);return t;
}
export function beginMystic(s,floor,realm,weapon,useFlask=false,now=Date.now()){
 if(!validLoadout(realm,weapon)||!mysticStatus(s,floor,realm,now).can)return null;
 const g=gOf(s),a=aOf(g),flask=spendMystic(g,a.id,floor,day(now),useFlask===true);
 return open(s,'mystic',realm,weapon,{floor,flask,legacy:retreatPerson(g,a.id).equipped},now);
}
export function activateGuildContest(s,id){const a=s.guildContest;if(!a||a.id!==id||a.started||a.guildId!==gOf(s)?.id)return false;a.started=true;return true;}
export function settleGuildContest(s,r,now=Date.now()){
 const a=s.guildContest,g=gOf(s);if(!a||a.id!==r?.id||a.mode!==r.mode||a.guildId!==g?.id||!['victory','defeat','draw','unqualified','abandoned'].includes(r.status)||!a.started&&r.status!=='abandoned')return null;
 if(r.status!=='abandoned'&&(!Number.isFinite(r.elapsed)||r.elapsed<0||r.elapsed>CONTEST_RULES[a.mode].seconds+.1))return null;
 if(a.season&&((seasonData(g).seasons[a.season]?.matches.length||0)!==a.round||seasonData(g).seasons[a.season]?.matches.some(x=>x.id===a.id)))return null;
 const won=r.status==='victory',m=g.members.find(x=>x.id===a.actor),h=write(g),rules=CONTEST_RULES[a.mode];
 if(won&&a.mode==='mystic'&&(!m||r.floor!==a.floor||r.wave!==2||r.kills!==(a.floor<=2?6:7)||r.enemyHp!==0||!Number.isFinite(r.playerHp)||r.playerHp<=0||r.elapsed<3))return null;
 if(won&&a.mode==='sanctum'&&(!Array.isArray(r.nodes)||r.nodes.length!==3||r.nodes.some(n=>!Number.isFinite(n.progress)||n.progress<8)||r.elapsed<24))return null;
 if(won&&a.mode==='duel'&&(!Number.isFinite(r.playerHp)||r.playerHp<=0||r.enemyHp!==0))return null;
 if(won&&a.mode==='grand'&&(!Number.isFinite(r.myScore)||!Number.isFinite(r.enemyScore)||r.myScore<=r.enemyScore||!Number.isFinite(r.damage)||!Number.isFinite(r.capture)||!Number.isFinite(r.maxHp)||r.maxHp<=0||!(r.damage>=r.maxHp*.08||r.capture>=5)||r.elapsed<8))return null;
 const result={id:a.id,mode:a.mode,day:a.day,status:r.status,actor:a.actor,opponent:a.mode==='sanctum'?'Thánh Địa Tứ Linh':a.rival?.name||SECTS.find(x=>x.id===a.enemy)?.name,merit:won?rules.merit:0,wallet:won?rules.wallet:0,fund:won&&a.mode==='grand'?rules.fund:0,myScore:r.myScore||0,enemyScore:r.enemyScore||0};
 if(a.mode==='mystic'){result.opponent=MYSTIC_FLOORS[a.floor-1].name;if(won&&!awardMystic(g,m,a,result,now))return null;}else if(a.mode==='sanctum'){if(won&&m)rewardSanctum(g,m);result.essence=won?3:0;}else if(m&&won){m.merit+=result.merit;m.wallet+=result.wallet;g.fund+=result.fund;const rec=memberRecord(g,m.id);if(a.mode==='duel'){h.duels++;rec.wins++;}else{h.grandWins++;rec.grandWins++;g.victories++;}}
 else if(m&&a.mode==='duel'&&r.status==='defeat')memberRecord(g,m.id).losses++;
 if(a.season){if(!recordSeasonMatch(g,a,result))return null;result.season=a.season;}h.history.unshift(result);h.history.length=Math.min(h.history.length,30);s.guildContest=null;log(g,(a.mode==='mystic'?'Bí cảnh Tông Môn':a.mode==='sanctum'?'Thánh địa':a.season?'Đại hội liên giới':a.mode==='duel'?'Thi đấu nội môn':'Đại chiến Tông Môn')+' · '+(won?'Chiến thắng +'+result.merit+' chiến công':r.status==='draw'?'Hòa':'Không thưởng'),now);return result;
}
export function abandonGuildContest(s,now=Date.now()){const a=s.guildContest;return a?settleGuildContest(s,{id:a.id,mode:a.mode,status:'abandoned'},now):null;}
