import {SECTS} from './sect.js';
export const SANCTUM_ID='studio_guild_sanctum';
export const SANCTUM_NODES=Object.freeze([{x:260,y:340,name:'Mộc Linh Đài'},{x:480,y:190,name:'Tinh Tú Đài'},{x:700,y:340,name:'Thiên Ngọc Đài'}]);
export const SEASON_ROUNDS=['Nhân Giới','Ngoại Vực','Linh Giới','Ma Giới'];
export const BEASTS=Object.freeze([{id:'jadeFox',name:'Thanh Ngọc Linh Hồ',desc:'Hồi 12–20% sinh lực cho đội',color:'#79dfaf'},{id:'emberKirin',name:'Xích Diệm Kỳ Lân',desc:'Hỏa kích tối đa 3 đối thủ quanh đích',color:'#f6a56b'},{id:'frostCrane',name:'Hàn Nguyệt Tiên Hạc',desc:'Băng kích và làm chậm đối thủ',color:'#91daff'}]);
export const SECRETS=Object.freeze([{id:'jade',name:'Thanh Linh Hộ Mạch',level:2,merit:45,cost:4,desc:'Hồi 16% sinh lực bản thân'},{id:'swords',name:'Vạn Kiếm Trấn Thiên',level:3,merit:90,cost:7,desc:'Kiếm trận tối đa 3 địch gần mục tiêu'},{id:'seal',name:'Thiên Địa Phong Ấn',level:4,merit:150,cost:10,desc:'Phong ấn, làm chậm 4 giây trong phạm vi'}]);
export const vnDay=now=>new Date(now+25200000).toISOString().slice(0,10);
export const seasonKey=now=>vnDay(now).slice(0,7);
const blank=()=>({version:1,essence:0,training:{},beast:null,manuals:{},seasons:{}});
export const seasonData=g=>g?.celestial||blank();
export const ensureCelestial=g=>g.celestial??=blank();
const gOf=s=>s.guildStudio?.guild, actor=g=>g?.members.find(m=>m.id===g.actor),level=g=>g?.ascension?.level||1;
const idle=s=>!(s.active||s.hqDefense||s.guildContest),officer=m=>['leader','deputy'].includes(m?.role);
const rec=(g,key)=>seasonData(g).seasons[key]||{matches:[],claimed:false};
export function seasonStatus(s,now=Date.now()){
 const g=gOf(s),m=actor(g),key=seasonKey(now),r=rec(g,key),round=r.matches.length,wins=r.matches.filter(x=>x.status==='victory').length,points=r.matches.reduce((n,x)=>n+(x.status==='victory'?3:x.status==='draw'?1:0),0);
 return {key,round,wins,points,matches:r.matches,claimed:r.claimed,can:!!(g&&officer(m)&&idle(s)&&level(g)>=2&&g.members.length>=4&&g.ascension?.alliance&&g.fund>=10&&round<4&&!r.matches.some(x=>x.day===vnDay(now)))};
}
export function seasonRival(g,round){const pool=SECTS.filter(x=>x.id!==g.school&&x.id!==g.ascension?.alliance?.id);return pool[round%pool.length];}
export function seasonEnroll(g,key){return ensureCelestial(g).seasons[key]??={matches:[],claimed:false};}
export function recordSeasonMatch(g,t,result){const r=seasonEnroll(g,t.season);if(r.matches.some(x=>x.id===t.id)||r.matches.length!==t.round)return false;r.matches.push({...result,day:t.day,realmName:SEASON_ROUNDS[t.round]});return true;}
export function claimSeason(s,key,now=Date.now()){
 const g=gOf(s),m=actor(g),r=g&&seasonData(g).seasons[key];if(!g||!officer(m)||!idle(s)||!r||r.claimed||(r.matches.length!==4&&key>=seasonKey(now)))return false;
 const wins=r.matches.filter(x=>x.status==='victory').length;if(!wins)return false;const reward={fund:40*wins,essence:3*wins,title:wins===4?'Tứ Giới Quán Quân':wins===3?'Thiên Hạ Kiệt Xuất':'Liên Giới Chiến Tướng'};
 r.claimed=true;r.reward=reward;g.fund+=reward.fund;ensureCelestial(g).essence+=reward.essence;return reward;
}
export function sanctumStatus(s,now=Date.now()){const g=gOf(s),m=actor(g);return {can:!!(g&&m&&idle(s)&&level(g)>=2&&g.fund>=5&&seasonData(g).training[m.id]!==vnDay(now)),seconds:60,required:8};}
export function recordSanctum(g,t){ensureCelestial(g).training[t.actor]=t.day;}
export function rewardSanctum(g,m){ensureCelestial(g).essence+=3;m.merit+=6;}
export function beastStatus(s){const g=gOf(s),m=actor(g),b=seasonData(g).beast,lv=b?.level||0,cost=lv?lv*5:3,fund=lv?lv*20:20;return {beast:b,cost,fund,can:!!(g&&officer(m)&&idle(s)&&level(g)>=2&&lv<3&&g.fund>=fund&&seasonData(g).essence>=cost)};}
export function raiseBeast(s,id){const g=gOf(s),b=beastStatus(s);if(!b.can||!BEASTS.some(x=>x.id===id)||b.beast&&b.beast.id!==id)return false;const h=ensureCelestial(g);h.essence-=b.cost;g.fund-=b.fund;h.beast={id,level:(b.beast?.level||0)+1};return true;}
export function secretStatus(s,id){const g=gOf(s),m=actor(g),d=SECRETS.find(x=>x.id===id),learned=!!(m&&seasonData(g).manuals[m.id]?.includes(id));return {learned,can:!!(g&&m&&d&&idle(s)&&!learned&&level(g)>=d.level&&m.merit>=d.merit&&(m.role!=='member'||['inner','heir'].includes(m.disciple))&&seasonData(g).essence>=d.cost)};}
export function learnSecret(s,id){const g=gOf(s),m=actor(g);if(!secretStatus(s,id).can)return false;const h=ensureCelestial(g);h.essence-=SECRETS.find(x=>x.id===id).cost;(h.manuals[m.id]??=[]).push(id);return true;}
export function equippedSeasonPowers(g,id){const h=seasonData(g);return {beast:h.beast?{...h.beast}:null,secret:h.manuals[id]?.at(-1)||null};}
