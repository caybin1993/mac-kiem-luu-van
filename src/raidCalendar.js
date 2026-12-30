// Lịch và kinh tế thử nghiệm riêng của Studio. Không truy cập tài khoản/save.
export const RAID_CLOCK_KEY='mklv_studio_raid_calendar_v1';
const MIN=60000,DAY=86400000,VN=7*3600000;
export const RAID_EVENT_DEFS=Object.freeze([
 ['han-nguyet','ice','mortal','frost',8,0,5],
 ['phu-giang','river','mortal','dragon',12,0,7],
 ['xich-viem','fire','mortal','ember',14,0,8],
 ['thanh-dong','gold','frontier','bronzeCourt',16,0,10],
 ['mac-uy','ink','frontier','fungalVault',18,0,10],
 ['u-minh','demon','demon','u_minh_ma_uyen',20,0,10],
 ['mac-khong','ink','spirit','voidInkArchive',21,0,14],
 ['tich-chung','fire','spirit','emberBellMonastery',22,0,14]
].map(([id,boss,realm,map,hour,minute,minRealm])=>Object.freeze({id,boss,realm,map,hour,minute,minRealm})));
export const RAID_REALM_NAMES=Object.freeze({mortal:'Phàm Giới',frontier:'Ngoại Vực',spirit:'Linh Giới',demon:'Ma Giới'});
export const RAID_SHOP=Object.freeze([
 {id:'iron',name:'Túi Huyền Thiết',amount:10,cost:3,cap:3},
 {id:'sand',name:'Túi Minh Văn Sa',amount:6,cost:3,cap:3},
 {id:'manual',name:'Phiếu đổi Tàn Trang Bí Tịch',amount:1,cost:6,cap:2},
 {id:'weapon',name:'Phiếu đổi binh khí phẩm Tím',amount:1,cost:10,cap:1},
 {id:'set',name:'Phiếu đổi trang bị Ngũ Hành',amount:1,cost:12,cap:1}
].map(Object.freeze));
const dayStr=ms=>new Date(ms+VN).toISOString().slice(0,10);
export function occurrence(id){const [day,key,...rest]=String(id).split('/'),def=RAID_EVENT_DEFS.find(d=>d.id===key);if(rest.length||!def||!/^\d{4}-\d{2}-\d{2}$/.test(day))return null;const midnight=Date.parse(day+'T00:00:00+07:00');if(!Number.isFinite(midnight)||dayStr(midnight)!==day)return null;const start=midnight+(def.hour*60+def.minute)*MIN;return {...def,occurrenceId:id,day,start,checkin:start-10*MIN,end:start+15*MIN};}
export function raidEventStatus(e,now){return now<e.checkin?'upcoming':now<e.start?'checkin':now<e.end?'open':'closed';}
export function raidSchedule(now){return [dayStr(now),dayStr(now+DAY)].flatMap(day=>RAID_EVENT_DEFS.map(d=>{const e=occurrence(day+'/'+d.id);return {...e,status:raidEventStatus(e,now)};}));}
export function newRaidCalendar(){return {version:1,simulated:null,registrations:{},attempt:null,results:{},tokens:0,inventory:{},purchases:{}};}
export function raidClock(s,now=Date.now()){return Number.isFinite(s.simulated)?s.simulated:now;}
export function readRaidCalendar(storage){try{const s=JSON.parse(storage.getItem(RAID_CLOCK_KEY)||'null');if(s?.version===1&&s.registrations&&s.results&&s.inventory&&s.purchases&&Number.isInteger(s.tokens)&&s.tokens>=0)return s;}catch{}return newRaidCalendar();}
export function writeRaidCalendar(storage,s){try{storage.setItem(RAID_CLOCK_KEY,JSON.stringify(s));return true;}catch{return false;}}
export function checkInRaid(s,id,realm,weapon,now=raidClock(s)){
 const e=occurrence(id),status=e&&raidEventStatus(e,now);if(!e||!['checkin','open'].includes(status)||s.results[id]||s.attempt||!Number.isInteger(realm)||realm<e.minRealm||realm>14||typeof weapon!=='string'||!weapon)return false;
 s.registrations[id]={realm,weapon,ready:['player','tank','damage','healer'],at:now};return true;
}
export function cancelRaidCheckIn(s,id){if(!s.registrations[id]||s.attempt?.id===id||s.results[id])return false;delete s.registrations[id];return true;}
export function beginRaidEvent(s,id,now=raidClock(s)){
 const e=occurrence(id),reg=s.registrations[id];if(!e||raidEventStatus(e,now)!=='open'||!reg||s.attempt||s.results[id]||reg.realm<e.minRealm)return null;
 return s.attempt={id,boss:e.boss,map:e.map,realm:reg.realm,weapon:reg.weapon,at:now};
}
export function abandonRaidEvent(s){if(!s.attempt)return false;const {id}=s.attempt;s.results[id]={status:'abandoned',tokens:0};s.attempt=null;return true;}
// Chỉ nhận kết quả GameWorld của lượt đang hoạt động; điểm nào cũng chỉ đổi một lần.
// Đây KHÔNG phải xác thực server: sessionStorage có thể sửa được, không dùng production.
export function settleRaidEvent(s,id,report){
 const a=s.attempt;if(!a||a.id!==id||s.results[id]||!report||!['victory','timeout','abandoned'].includes(report.status))return null;
 const player=Array.isArray(report.members)?report.members.find(m=>m.id==='player'):null;
 const won=report.status==='victory'&&player?.eligible===true&&Number.isFinite(report.totalDamage)&&report.totalDamage>0&&Number.isFinite(player.score)&&player.score>=Math.ceil(report.totalDamage*.01);
 const tokens=won?Math.min(12,2+Math.floor(10*Math.min(1,player.score/report.totalDamage))):0;
 s.tokens+=tokens;s.results[id]={status:report.status,tokens,score:won?player.score:0};s.attempt=null;return s.results[id];
}
export function exchangeRaidToken(s,id,now=raidClock(s)){
 const item=RAID_SHOP.find(x=>x.id===id);if(!item)return false;const key=dayStr(now)+'/'+id,count=s.purchases[key]||0;
 if(s.tokens<item.cost||count>=item.cap)return false;s.tokens-=item.cost;s.purchases[key]=count+1;s.inventory[id]=(s.inventory[id]||0)+item.amount;return true;
}
export function raidShopRemaining(s,id,now=raidClock(s)){const item=RAID_SHOP.find(x=>x.id===id);return item?Math.max(0,item.cap-(s.purchases[dayStr(now)+'/'+id]||0)):0;}
