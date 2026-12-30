/* Sinh hoạt Tông Môn — kho và tiến trình chỉ dành cho Studio. */
import {guildBusy,discipleBonus} from "./guildAscension.js";
export const guildDay=now=>new Date(now+25200000).toISOString().slice(0,10);
export const ELDER_DUTIES=Object.freeze({training:'Trưởng lão Truyền Công',guard:'Trưởng lão Hộ Sơn'});
export const DAILY_QUESTS=Object.freeze([
 {id:'donate',name:'Đồng tâm kiến thiết',detail:'Cống hiến 10 linh phiếu',goal:10,merit:5,wallet:4},
 {id:'harvest',name:'Dưỡng linh điền',detail:'Thu hoạch một luống linh thảo',goal:1,merit:8,wallet:6},
 {id:'brew',name:'Đan hương nhập môn',detail:'Thu một mẻ đan tại Luyện Đan Phòng',goal:1,merit:10,wallet:8},
 {id:'training',name:'Sư môn tương trợ',detail:'Tham gia một lần truyền công',goal:1,merit:8,wallet:5},
 {id:'defense',name:'Hộ sơn vệ đạo',detail:'Thắng một trận yêu thú tấn công Tổng đàn',goal:1,merit:15,wallet:10}
]);
export const STIPEND=Object.freeze({member:12,elder:20,deputy:24,leader:28});
export const TRAIN_COST=8,TRAIN_SECONDS=15,TRAIN_XP=120;
export const DEFENSE_SECONDS=120,DEFENSE_WAVES=Object.freeze([3,4,3]);
const guild=s=>s.guildStudio?.guild;
const actor=g=>g?.members.find(m=>m.id===g.actor);
const idle=s=>!guildBusy(s);
function log(g,text,now){g.log.unshift({at:now,text});if(g.log.length>80)g.log.length=80;}
export function dailyData(g){return g?.dailyLife||{version:1,members:{},days:{},training:null,lastDefense:null};}
function data(g){return g.dailyLife??=dailyData(g);}
function dayRecord(g,id,now,write=false){
 const d=guildDay(now),h=write?data(g):dailyData(g),b=write?(h.days[d]??={}):h.days[d],m=write?(b[id]??={progress:{},claimed:{},stipend:false,mentored:false,received:false}):b?.[id];
 if(write){for(const k of Object.keys(h.days).sort().slice(0,-14))delete h.days[k];}
 return m||{progress:{},claimed:{},stipend:false,mentored:false,received:false};
}
export function recordGuildDaily(g,id,event,amount=1,now=Date.now()){
 if(!g?.members.some(m=>m.id===id)||!DAILY_QUESTS.some(q=>q.id===event)||!Number.isSafeInteger(amount)||amount<1)return false;
 const r=dayRecord(g,id,now,true),q=DAILY_QUESTS.find(q=>q.id===event);
 r.progress[event]=Math.min(q.goal,(r.progress[event]||0)+amount);return true;
}
export function dailyStatus(g,id,now=Date.now()){
 const r=dayRecord(g,id,now),m=g?.members.find(m=>m.id===id),donated=m?.donated?.[guildDay(now)]||0;
 const quests=DAILY_QUESTS.map(q=>({...q,progress:Math.min(q.goal,q.id==='donate'?donated:r.progress[q.id]||0),claimed:!!r.claimed[q.id]}));
 return {quests,claimed:quests.filter(q=>q.claimed).length,stipend:r.stipend,stipendAmount:(STIPEND[m?.role]||0)+discipleBonus(m),mentored:r.mentored,received:r.received,xp:dailyData(g).members[id]?.trainingXp||0};
}
export function claimDaily(s,id,now=Date.now()){
 const g=guild(s),m=actor(g);if(!idle(s)||!m)return false;const q=dailyStatus(g,m.id,now).quests.find(x=>x.id===id);if(!q||q.claimed||q.progress<q.goal)return false;
 const r=dayRecord(g,m.id,now,true);r.claimed[id]=true;m.merit+=q.merit;m.wallet+=q.wallet;log(g,m.name+' hoàn thành '+q.name,now);return true;
}
export function claimStipend(s,now=Date.now()){
 const g=guild(s),m=actor(g);if(!idle(s)||!m)return false;const d=dailyStatus(g,m.id,now);if(d.stipend||d.claimed<1||d.stipendAmount<1)return false;
 dayRecord(g,m.id,now,true).stipend=true;m.wallet+=d.stipendAmount;log(g,m.name+' nhận '+d.stipendAmount+' bổng lộc',now);return true;
}
export function elderDuty(g,id){const m=g?.members.find(m=>m.id===id);return m?.role==='elder'&&Object.hasOwn(ELDER_DUTIES,m.duty)?m.duty:null;}
export function setElderDuty(s,id,duty,now=Date.now()){
 const g=guild(s),a=actor(g),m=g?.members.find(m=>m.id===id);
 if(!idle(s)||a?.role!=='leader'||m?.role!=='elder'||duty!==''&&!Object.hasOwn(ELDER_DUTIES,duty)||duty&&g.members.some(x=>x.id!==id&&elderDuty(g,x.id)===duty))return false;
 m.duty=duty||null;log(g,m.name+' · '+(ELDER_DUTIES[duty]||'Trưởng lão không phân nhiệm'),now);return true;
}
function authorized(g,m,duty){return !!m&&(['leader','deputy'].includes(m.role)||elderDuty(g,m.id)===duty);}
export function trainingOptions(s,now=Date.now()){
 const g=guild(s),m=actor(g),h=dailyData(g);if(!g||!idle(s)||!authorized(g,m,'training')||h.training||g.fund<TRAIN_COST||dailyStatus(g,m.id,now).mentored)return [];
 return g.members.filter(x=>x.id!==m.id&&x.role==='member'&&!dailyStatus(g,x.id,now).received);
}
export function beginTraining(s,id,now=Date.now()){
 const g=guild(s),a=actor(g),m=trainingOptions(s,now).find(x=>x.id===id);if(!m)return false;
 g.fund-=TRAIN_COST;dayRecord(g,a.id,now,true).mentored=true;dayRecord(g,m.id,now,true).received=true;
 data(g).training={mentor:a.id,pupil:m.id,day:guildDay(now),ready:now+TRAIN_SECONDS*1000};log(g,a.name+' truyền công cho '+m.name,now);return true;
}
export function collectTraining(s,now=Date.now()){
 const g=guild(s),a=actor(g),h=dailyData(g),t=h.training;if(!idle(s)||!a||!t||a.id!==t.mentor&&a.id!==t.pupil||now<t.ready)return false;
 const m=g.members.find(x=>x.id===t.mentor),p=g.members.find(x=>x.id===t.pupil);if(!m||!p){data(g).training=null;return false;}
 const l=data(g).members[p.id]??={trainingXp:0};l.trainingXp+=TRAIN_XP;data(g).training=null;
 recordGuildDaily(g,m.id,'training',1,now);recordGuildDaily(g,p.id,'training',1,now);log(g,p.name+' nhận '+TRAIN_XP+' tu vi truyền công mẫu',now);return true;
}
export function cancelTrainingFor(g,id){const t=dailyData(g).training;if(t&&(t.mentor===id||t.pupil===id))data(g).training=null;}
export function defenseAvailable(s,now=Date.now()){
 const g=guild(s),m=actor(g);return !!(g&&idle(s)&&authorized(g,m,'guard')&&dailyData(g).lastDefense?.day!==guildDay(now));
}
export function beginHQDefense(s,now=Date.now()){
 if(!defenseAvailable(s,now))return null;const g=guild(s),m=actor(g),day=guildDay(now),id='hq-defense-'+day+'-'+(++s.seq);
 const ticket={id,day,guildId:g.id,actor:m.id,ward:g.buildings.ward,started:now};data(g).lastDefense={id,day,status:'active'};s.hqDefense=ticket;log(g,'Yêu thú tập kích Tổng đàn',now);return ticket;
}
export function settleHQDefense(s,report,now=Date.now()){
 const g=guild(s),a=s.hqDefense;if(!a||a.id!==report?.id||a.guildId!==g?.id||dailyData(g).lastDefense?.status!=='active'||!['victory','defeat','timeout','abandoned'].includes(report.status))return null;
 const total=DEFENSE_WAVES.reduce((n,x)=>n+x,0),won=report.status==='victory';
 if(won&&(report.kills!==total||report.wave!==DEFENSE_WAVES.length||!Number.isFinite(report.wardHp)||report.wardHp<=0||!Number.isFinite(report.seconds)||report.seconds<0||report.seconds>DEFENSE_SECONDS))return null;
 const m=g.members.find(x=>x.id===a.actor),result={id:a.id,day:a.day,status:report.status,kills:Math.max(0,Math.min(total,Number(report.kills)||0)),fund:won?35:0,merit:won?25:0,wallet:won?12:0};
 if(won&&m){g.fund+=result.fund;m.merit+=result.merit;m.wallet+=result.wallet;recordGuildDaily(g,m.id,'defense',1,now);}
 data(g).lastDefense=result;s.hqDefense=null;log(g,won?'Thủ Tổng đàn thành công · +35 quỹ':'Thủ Tổng đàn kết thúc · không thưởng',now);return result;
}
export function abandonHQDefense(s,now=Date.now()){return s.hqDefense?settleHQDefense(s,{id:s.hqDefense.id,status:'abandoned'},now):null;}
