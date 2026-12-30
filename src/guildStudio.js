// Tông Môn tự lập — mô phỏng Studio, không phải xác thực máy chủ.
import {guildLevel,guildBusy} from './guildAscension.js';
import {cleanupRetreatMember} from './guildRetreat.js';
import {cancelTrainingFor} from './guildDaily.js';
import {SECTS} from './sect.js';
export const GUILD_ROLES=Object.freeze({leader:'Tông chủ',deputy:'Phó tông chủ',elder:'Trưởng lão',member:'Đệ tử'});
export const GUILD_BUILDINGS=Object.freeze({hall:{name:'Đại điện',max:5,desc:'Mỗi cấp tăng 2 chỗ thành viên.'},ward:{name:'Hộ sơn đại trận',max:4,desc:'Mỗi cấp tăng 5% HP đồng môn AI khi thủ lãnh địa.'},vault:{name:'Tàng Bảo Các',max:5,desc:'Mỗi cấp sau cấp 1 tăng 5% quỹ xây dựng nhận từ chiến thắng.'}});
export const GUILD_CANDIDATES=Object.freeze(SECTS.flatMap(s=>s.members.map((m,i)=>Object.freeze({id:s.id+'_'+i,name:m.name,school:s.id,realm:m.realm,style:m.role}))));
const day=now=>new Date(now+25200000).toISOString().slice(0,10),validInt=n=>Number.isSafeInteger(n)&&n>=0;
const permissions={leader:['recruit','remove','promote','build','war','boss','defense','donate'],deputy:['recruit','remove','build','war','boss','defense','donate'],elder:['recruit','boss','donate'],member:['donate']};
const cleanName=n=>String(n??'').normalize('NFC').trim().replace(/\s+/g,' ');
const nameOk=n=>n.length>=3&&n.length<=28&&/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(n);
const member=(id,name,role='member',wallet=100)=>({id,name,role,wallet,merit:0,donated:{}});
export function ensureGuildStudio(s){if(!s.guildStudio)s.guildStudio={version:1,founderWallet:250,guild:null};return s.guildStudio;}
export function guildCapacity(g){return 4+2*g.buildings.hall+(guildLevel(g)-1)*2;}
export function guildCan(s,action){const g=s.guildStudio?.guild,m=g?.members.find(m=>m.id===g.actor);return !!m&&permissions[m.role]?.includes(action)&&!guildBusy(s);}
export function guildFound(s,name,school,now=Date.now()){
 const b=ensureGuildStudio(s),n=cleanName(name);if(guildBusy(s)||b.guild||b.founderWallet<100||!nameOk(n)||!SECTS.some(x=>x.id===school)||SECTS.some(x=>x.name.toLocaleLowerCase('vi')===n.toLocaleLowerCase('vi')))return false;
 b.founderWallet-=100;b.guild={id:'guild-'+now,name:n,school,actor:'founder',members:[member('founder','Bản thân','leader',b.founderWallet)],buildings:{hall:1,ward:0,vault:1},fund:40,denied:[],departed:{},territories:{},log:[],victories:0};guildLog(b.guild,'Thành lập Tông Môn',now);return true;
}
function guildLog(g,text,now=Date.now()){g.log.unshift({at:now,text});if(g.log.length>80)g.log.length=80;}
export function guildSetActor(s,id){const g=s.guildStudio?.guild;if(guildBusy(s)||!g?.members.some(m=>m.id===id))return false;g.actor=id;return true;}
export function guildApplications(g){return GUILD_CANDIDATES.filter(c=>!g.members.some(m=>m.id===c.id)&&!g.denied.includes(c.id));}
export function guildRecruit(s,id,accept,now=Date.now()){
 const g=s.guildStudio?.guild;if(!guildCan(s,'recruit'))return false;const c=guildApplications(g).find(x=>x.id===id);if(!c||accept&&g.members.length>=guildCapacity(g))return false;
 if(accept){const prior=g.departed?.[id];g.members.push(prior?{...prior,role:'member'}:{...member(c.id,c.name),style:c.style,school:c.school});if(prior)delete g.departed[id];}else g.denied.push(id);guildLog(g,(accept?'Tiếp nhận ':'Từ chối ')+c.name,now);return true;
}
export function guildReopenApplications(s){if(!guildCan(s,'recruit'))return false;s.guildStudio.guild.denied=[];return true;}
export function guildPromote(s,id,role,now=Date.now()){
 const g=s.guildStudio?.guild;if(!guildCan(s,'promote')||!['deputy','elder','member'].includes(role))return false;const m=g.members.find(x=>x.id===id);if(!m||m.role==='leader'||m.role===role)return false;
 const caps={deputy:1,elder:2,member:Infinity};if(g.members.filter(x=>x.role===role).length>=caps[role])return false;m.role=role;m.duty=null;guildLog(g,m.name+' · '+GUILD_ROLES[role],now);return true;
}
export function guildRemove(s,id,now=Date.now()){
 const g=s.guildStudio?.guild;if(!guildCan(s,'remove')||id===g.actor)return false;const m=g.members.find(x=>x.id===id),actor=g.members.find(x=>x.id===g.actor);if(!m||m.role==='leader'||actor.role==='deputy'&&m.role!=='member')return false;
 cancelTrainingFor(g,id);cleanupRetreatMember(g,id,now);m.duty=null;m.disciple="outer";(g.departed??={})[id]=m;g.members=g.members.filter(x=>x.id!==id);guildLog(g,'Rời Tông Môn: '+m.name,now);return true;
}
export function guildDonate(s,amount,now=Date.now()){
 const g=s.guildStudio?.guild;if(!guildCan(s,'donate')||!validInt(amount)||amount<10||amount%10!==0)return false;const m=g.members.find(x=>x.id===g.actor),d=day(now),used=m.donated[d]||0;if(amount>m.wallet||used+amount>50)return false;
 m.wallet-=amount;m.donated[d]=used+amount;m.merit+=amount;g.fund+=amount;guildLog(g,m.name+' đóng góp '+amount+' linh phiếu',now);return true;
}
export function guildBuildingCost(g,id){const spec=GUILD_BUILDINGS[id],level=g.buildings[id];if(!spec||level>=spec.max)return null;return (id==='hall'?60:id==='ward'?45:50)*(level+1);}
export function guildUpgrade(s,id,now=Date.now()){
 const g=s.guildStudio?.guild;if(!guildCan(s,'build')||!Object.hasOwn(GUILD_BUILDINGS,id))return false;const cost=guildBuildingCost(g,id);if(cost===null||g.fund<cost||id!=='hall'&&g.buildings[id]+1>g.buildings.hall)return false;
 g.fund-=cost;g.buildings[id]++;guildLog(g,GUILD_BUILDINGS[id].name+' lên cấp '+g.buildings[id]+' (−'+cost+')',now);return true;
}
// Snapshot membership/permissions at battle creation. It is part of the same session state as the raid ticket.
export function guildBattleContext(s,purpose,territory){
 const g=s.guildStudio?.guild;if(!guildCan(s,purpose)||!['war','boss','defense'].includes(purpose)||purpose==='defense'&&(!g.territories[territory]||s.owners[territory]!==g.school))return null;
 const squad=g.members.filter(m=>m.id!==g.actor).slice(0,3);if(squad.length!==3)return null;
 return {guildId:g.id,name:g.name,school:g.school,purpose,actor:g.actor,actorName:g.members.find(m=>m.id===g.actor).name,squad:squad.map(m=>({id:m.id,name:m.name})),ward:g.buildings.ward,vault:g.buildings.vault};
}
export function guildApplyBattle(s,a,result,report,now=Date.now()){
 const g=s.guildStudio?.guild;if(!g)return;
 // Any faction battle that actually transfers ownership away invalidates this guild's claim.
 if(a.mode==='war'&&result.winner&&result.winner!==g.school&&g.territories[a.territory]){delete g.territories[a.territory];guildLog(g,'Mất lãnh địa '+a.territory,now);}
 const ticket=a.guild;if(!ticket||ticket.guildId!==g.id)return;
 const won=result.winner===g.school&&result.merit>0&&result.status==='victory';const build=won?Math.round(result.vault*(1+Math.max(0,ticket.vault-1)*.05)):0;
 result.guildFund=build;g.fund+=build;
 const actor=g.members.find(m=>m.id===ticket.actor);if(actor&&result.merit>0){actor.merit+=result.merit;actor.wallet+=Math.min(30,Math.ceil(result.merit/4));}
 if(result.merit>0)for(const [i,key] of ['tank','damage','healer'].entries()){const m=g.members.find(x=>x.id===ticket.squad[i]?.id),r=report.members?.find(x=>x.id===key);if(m&&r?.eligible)m.merit+=Math.max(1,Math.floor(50*Math.min(1,r.score/Math.max(1,report.totalDamage))));}
 if(won){g.victories++;if(a.mode==='war'){const previous=g.territories[a.territory];g.territories[a.territory]={since:previous?.since||now,defended:(previous?.defended||0)+(ticket.purpose==='defense'?1:0),last:now};}}
 guildLog(g,(ticket.purpose==='defense'?'Thủ lãnh địa':ticket.purpose==='war'?'Tranh đoạt':'Boss Tông Môn')+' · '+(won?'Thắng +'+build+' quỹ':result.status==='victory'?'Không đạt điều kiện thắng':'Không thưởng'),now);
}
