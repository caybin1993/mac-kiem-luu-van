/* Long-term sect life; all state belongs to the Studio guild session only. */
import {vnDay} from './guildCelestial.js';
export const HOUSE_ID='studio_personal_retreat';
export const HOUSE_LEVELS=[{name:'Thanh Trúc Động',cost:15,relic:0},{name:'Ngọc Tuyền Động',cost:25,relic:3},{name:'Tử Tiêu Động Phủ',cost:40,relic:6}];
export const MYSTIC_FLOORS=Object.freeze([
 {name:'Tầng 1 · Mộc Linh Cốc',guild:1,realm:0,mob:'wolf',boss:'wolfBoss',bossName:'Mộc Linh Lang Vương',ground:'#355145',prop:'ancient-pine',color:'#8cd5a1',manual:'ward'},
 {name:'Tầng 2 · Hàn Nguyệt Uyên',guild:2,realm:3,mob:'spider',boss:'wolfBoss',bossName:'Hàn Nguyệt Lang Chủ',ground:'#304951',prop:'ice-crystals',color:'#9ee1ff'},
 {name:'Tầng 3 · Xích Viêm Động',guild:2,realm:5,mob:'bear',boss:'tortoiseBoss',bossName:'Xích Viêm Nham Vương',ground:'#533d34',prop:'lava-rock',color:'#ffad77',manual:'blade'},
 {name:'Tầng 4 · Tinh Vân Thạch Điện',guild:3,realm:8,mob:'skeleton',boss:'tortoiseBoss',bossName:'Tinh Vân Thạch Quân',ground:'#34394f',prop:'star-obelisk',color:'#c5c2ff'},
 {name:'Tầng 5 · U Minh Thiên Môn',guild:4,realm:10,mob:'ape',boss:'tortoiseBoss',bossName:'U Minh Huyền Tôn',ground:'#433046',prop:'blood-tree',color:'#e7a0db',manual:'seal'}
]);
export const mysticId=f=>'studio_guild_mystic_'+f;
export const LEGACIES=Object.freeze([{id:'ward',name:'Huyền Mạch Hộ Thể',desc:'Hồi 18% sinh lực',lessons:1,cost:2},{id:'blade',name:'Tinh Vân Kiếm Ấn',desc:'Sát thương vùng tối đa 3 địch',lessons:2,cost:4},{id:'seal',name:'U Minh Trấn Hồn',desc:'Sát thương và làm chậm 4 giây',lessons:3,cost:6}]);
const blank=()=>({version:1,people:{},bonds:{},invites:{},offers:{},lesson:null,lessonDays:{},cooldown:{}});
export const retreatData=g=>g?.retreat||blank();
const write=g=>g.retreat??=blank();
const personBlank=()=>({house:0,insight:0,relic:0,herbs:0,flasks:0,crop:null,meditation:null,medDay:null,plantDay:null,floor:0,attempts:{},manuals:[],equipped:null,history:[]});
export const retreatPerson=(g,id)=>retreatData(g).people[id]||personBlank();
const person=(g,id)=>write(g).people[id]??=personBlank();
const guild=s=>s.guildStudio?.guild,actor=g=>g?.members.find(x=>x.id===g.actor),member=(g,id)=>g?.members.find(x=>x.id===id),idle=s=>!(s.active||s.hqDefense||s.guildContest),level=g=>g?.ascension?.level||1;
const ctx=s=>{const g=guild(s),a=actor(g);return g&&a&&idle(s)?{g,a,p:retreatPerson(g,a.id)}:null;};
function say(g,msg,now){g.log.unshift({at:now,text:msg});g.log.length=Math.min(80,g.log.length);}
export function houseStatus(s,now=Date.now()){
 const c=ctx(s);const g=guild(s),a=actor(g),p=retreatPerson(g,a?.id),d=HOUSE_LEVELS[p.house];return {p,next:d,canUpgrade:!!(c&&d&&a.wallet>=d.cost&&p.relic>=d.relic),canPlant:!!(c&&p.house&&!p.crop&&p.plantDay!==vnDay(now)&&a.wallet>=2),canHarvest:!!(c&&p.crop&&now>=p.crop.ready),canMeditate:!!(c&&p.house&&!p.meditation&&p.medDay!==vnDay(now)),canCollect:!!(c&&p.meditation&&now>=p.meditation.ready),canBrew:!!(c&&p.house>=2&&p.herbs>=3&&p.flasks<5)};
}
export function upgradeHouse(s,now=Date.now()){const c=ctx(s),v=houseStatus(s,now);if(!c||!v.canUpgrade)return false;const p=person(c.g,c.a.id);c.a.wallet-=v.next.cost;p.relic-=v.next.relic;p.house++;say(c.g,c.a.name+' mở '+HOUSE_LEVELS[p.house-1].name,now);return true;}
export function houseAction(s,action,now=Date.now()){
 const c=ctx(s);if(!c)return false;const v=houseStatus(s,now);
 const gate={plant:v.canPlant,harvest:v.canHarvest,meditate:v.canMeditate,collect:v.canCollect,brew:v.canBrew};if(!Object.hasOwn(gate,action)||!gate[action])return false;const p=person(c.g,c.a.id);
 if(action==='plant'){c.a.wallet-=2;p.plantDay=vnDay(now);p.crop={ready:now+30000,yield:2+p.house};}
 if(action==='harvest'){p.herbs+=p.crop.yield;p.crop=null;}
 if(action==='meditate'){p.medDay=vnDay(now);p.meditation={ready:now+30000,yield:p.house*2};}
 if(action==='collect'){p.insight+=p.meditation.yield;p.meditation=null;}
 if(action==='brew'){p.herbs-=3;p.flasks++;}
 return true;
}
const teacher=m=>m&&(['leader','deputy','elder'].includes(m.role)||m.disciple==='heir')&&m.merit>=30;
const pupils=(h,id)=>Object.entries(h.bonds).filter(([,b])=>b.mentor===id);
export function mentorOptions(s,now=Date.now()){
 const c=ctx(s);if(!c)return [];const h=retreatData(c.g),a=c.a;if(!teacher(a)||h.bonds[a.id]||pupils(h,a.id).length>=3||h.cooldown[a.id]===vnDay(now))return [];
 return c.g.members.filter(m=>m.id!==a.id&&m.role==='member'&&!h.bonds[m.id]&&!h.invites[m.id]&&!pupils(h,m.id).length&&h.cooldown[m.id]!==vnDay(now)&&m.merit<a.merit);
}
export function invitePupil(s,id,now=Date.now()){const c=ctx(s);if(!c||!mentorOptions(s,now).some(x=>x.id===id))return false;write(c.g).invites[id]={mentor:c.a.id,day:vnDay(now)};return true;}
export function answerMentor(s,accept,now=Date.now()){
 const c=ctx(s);if(!c)return false;const h=retreatData(c.g),a=c.a,i=h.invites[a.id];if(!i)return false;
 const m=member(c.g,i.mentor);if(accept&&(!teacher(m)||m.merit<=a.merit||a.role!=='member'||h.bonds[a.id]||h.bonds[m.id]||pupils(h,a.id).length||pupils(h,m.id).length>=3||h.cooldown[a.id]===vnDay(now)||h.cooldown[m.id]===vnDay(now)))return false;
 const d=write(c.g);delete d.invites[a.id];if(accept)d.bonds[a.id]={mentor:m.id,since:now,lessons:0};else d.cooldown[a.id]=vnDay(now);return true;
}
export function cancelBond(s,id,now=Date.now()){
 const c=ctx(s);if(!c)return false;const h=retreatData(c.g),b=h.bonds[id];if(!b||![id,b.mentor].includes(c.a.id))return false;const d=write(c.g);delete d.bonds[id];delete d.offers[id];d.cooldown[id]=d.cooldown[b.mentor]=vnDay(now);if(d.lesson?.pupil===id)d.lesson=null;return true;
}
export function cleanupRetreatMember(g,id,now=Date.now()){
 if(!g.retreat)return;const h=write(g);for(const [p,b] of Object.entries(h.bonds)){if(p===id||b.mentor===id){delete h.bonds[p];delete h.offers[p];h.cooldown[p]=h.cooldown[b.mentor]=vnDay(now);}}
 for(const [p,i] of Object.entries(h.invites))if(p===id||i.mentor===id)delete h.invites[p];if(h.lesson&&(h.lesson.pupil===id||h.lesson.mentor===id))h.lesson=null;
}
export function startLesson(s,id,now=Date.now()){
 const c=ctx(s);if(!c)return false;const h=retreatData(c.g),b=h.bonds[id],d=vnDay(now);if(!b||b.mentor!==c.a.id||!member(c.g,id)||h.lesson||h.lessonDays[id]===d||c.a.wallet<3)return false;
 c.a.wallet-=3;const x=write(c.g);x.lessonDays[id]=d;x.lesson={pupil:id,mentor:c.a.id,ready:now+20000};return true;
}
export function collectLesson(s,now=Date.now()){
 const c=ctx(s);if(!c)return false;const h=retreatData(c.g),t=h.lesson;if(!t||![t.mentor,t.pupil].includes(c.a.id)||now<t.ready||h.bonds[t.pupil]?.mentor!==t.mentor||!member(c.g,t.pupil)||!member(c.g,t.mentor))return false;
 h.lesson=null;h.bonds[t.pupil].lessons++;person(c.g,t.pupil).insight+=3;person(c.g,t.mentor).insight+=1;member(c.g,t.mentor).merit+=2;return true;
}
export function offerLegacy(s,id,manual){const c=ctx(s);if(!c)return false;const h=retreatData(c.g),b=h.bonds[id],d=LEGACIES.find(x=>x.id===manual);if(!b||b.mentor!==c.a.id||!d||b.lessons<d.lessons||!c.p.manuals.includes(manual)||retreatPerson(c.g,id).manuals.includes(manual)||h.offers[id]||!member(c.g,id))return false;write(c.g).offers[id]={mentor:c.a.id,manual};return true;}
export function answerLegacy(s,accept){const c=ctx(s);if(!c)return false;const h=retreatData(c.g),o=h.offers[c.a.id],d=LEGACIES.find(x=>x.id===o?.manual);if(!o||!d)return false;if(accept&&(h.bonds[c.a.id]?.mentor!==o.mentor||!member(c.g,o.mentor)||!retreatPerson(c.g,o.mentor).manuals.includes(o.manual)||c.p.manuals.includes(o.manual)||c.p.insight<d.cost))return false;delete write(c.g).offers[c.a.id];if(accept){const p=person(c.g,c.a.id);p.insight-=d.cost;p.manuals.push(o.manual);p.equipped=o.manual;}return true;}
export function equipLegacy(s,id){const c=ctx(s);if(!c||!c.p.manuals.includes(id))return false;person(c.g,c.a.id).equipped=id;return true;}
export function mysticStatus(s,f,realm,now=Date.now()){const c=ctx(s),g=guild(s),a=actor(g),p=retreatPerson(g,a?.id),d=MYSTIC_FLOORS[f-1],r=p.attempts[vnDay(now)]||{used:0,won:[]};return {p,d,left:Math.max(0,3-r.used),can:!!(c&&d&&Number.isInteger(f)&&f<=p.floor+1&&level(g)>=d.guild&&Number.isInteger(realm)&&realm>=d.realm&&realm<=14&&r.used<3&&!r.won.includes(f))};}
export function spendMystic(g,actorId,f,day,useFlask){const p=person(g,actorId);(p.attempts[day]??={used:0,won:[]}).used++;for(const k of Object.keys(p.attempts).sort().slice(0,-14))delete p.attempts[k];if(useFlask&&p.flasks>0){p.flasks--;return true;}return false;}
export function awardMystic(g,a,t,r,now){const p=person(g,a.id),f=t.floor,d=MYSTIC_FLOORS[f-1],attempt=p.attempts[t.day];if(!attempt||attempt.won.includes(f))return false;attempt.won.push(f);const first=f>p.floor;p.floor=Math.max(p.floor,f);p.relic+=f+1;p.insight+=f;a.merit+=4+f*2;if(first&&d.manual&&!p.manuals.includes(d.manual)){p.manuals.push(d.manual);p.equipped??=d.manual;r.manual=d.manual;}r.relic=f+1;r.insight=f;r.merit=4+2*f;p.history.unshift({floor:f,day:t.day,status:'victory'});p.history.length=Math.min(20,p.history.length);return true;}
