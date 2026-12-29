// Sự kiện cá nhân ngoại tuyến; không phải lịch máy chủ hoặc phần thưởng online.
// Khung giờ lặp theo giờ Việt Nam. Tích lũy trong các khung mở cùng ngày,
// nhận thưởng một lần/ngày, kể cả khi khung giờ đã đóng.
export const EVENT_CHALLENGES = Object.freeze([
  {id:'hunt',name:'Thanh Vân Trừ Yêu',art:'jade',start:0,end:20,goal:20,objective:'Hạ 20 yêu thú ngoài bản đồ săn',desc:'Yêu khí tràn qua sơn môn. Hãy trừ yêu, bảo vệ đường tu hành.',reward:{iron:2,sand:1},action:'map',actionLabel:'Tìm bản đồ săn'},
  {id:'boss',name:'Thiên Lôi Yêu Vương',art:'thunder',start:15,end:35,goal:1,objective:'Hạ Thiên Lôi Yêu Vương trong Lôi Đình',desc:'Yêu Vương thức tỉnh trong lôi vân. Né ba đại lôi pháp và hạ boss trong 150 giây.',reward:{iron:3,sand:1},action:'thunder',actionLabel:'Khiêu chiến'},
  {id:'herbs',name:'Linh Dược Tầm Tung',art:'herb',start:30,end:50,goal:3,objective:'Thu thập 3 cụm Linh Thảo ngoài đồng',desc:'Linh khí đánh thức dược thảo. Du ngoạn các vùng săn để thu hái.',reward:{sand:3},action:'map',actionLabel:'Tìm linh thảo'},
  {id:'tower',name:'Trấn Ma Thiên Tháp',art:'tower',start:45,end:60,goal:1,objective:'Vượt 1 tầng Trấn Ma Tháp',desc:'Tháp cổ mở lối thử tâm. Vượt tầng hiện tại để chứng minh đạo hạnh.',reward:{iron:3,sand:2},action:'tower',actionLabel:'Khiêu chiến'}
]);

export const EVENT_ACTIVITIES = Object.freeze([
  {id:'dungeon',name:'Cổ Mộ Tàng Kiếm',art:'tomb',desc:'Đột nhập kiếm mộ cổ, phá Kiếm Vệ và U Hồn, khiêu chiến Huyền Giáp Kiếm Chủ tại đại trận.',objective:'Vượt 3 đợt yêu quái và hạ Kiếm Chủ.',action:'dungeon',actionLabel:'Vào phụ bản',minRealm:0},
  {id:'arena',name:'Lôi Đài Luận Kiếm',art:'arena',desc:'So tài, thử phối hợp Song Binh và kỹ năng. Lôi đài có luật và lượt đấu riêng.',objective:'Xem đối thủ, lượt đấu và phần thưởng tại Lôi Đài.',action:'arena',actionLabel:'Mở Lôi Đài'},
  {id:'garden',name:'Linh Điền Vấn Đạo',art:'herb',desc:'Trở về trang viên, vun trồng linh dược và chăm sóc tiên điền.',objective:'Trồng và thu hoạch theo cơ chế Trang Viên.',action:'garden',actionLabel:'Mở Trang Viên'},
  {id:'daily',name:'Tiên Đồ Nhật Khóa',art:'jade',desc:'Hoàn thành nhiệm vụ thường ngày, tích lũy tài nguyên trên con đường tu tiên.',objective:'Theo dõi và nhận thưởng nhiệm vụ trong bảng Nhiệm Vụ.',action:'quests',actionLabel:'Mở Nhiệm Vụ'}
]);
const byId=id=>EVENT_CHALLENGES.find(e=>e.id===id);
const clock=now=>new Date(now+7*3600000);
export const eventDay=now=>clock(now).toISOString().slice(0,10);
const local=p=>!!p&&!p.cloudOwnerUid;
const integer=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
export function eventWindow(e,now=Date.now()){
  const date=clock(now),minute=date.getUTCMinutes(),elapsed=minute*60000+date.getUTCSeconds()*1000+date.getUTCMilliseconds();
  const open=minute>=e.start&&minute<e.end;
  const remaining=open?e.end*60000-elapsed:(minute<e.start?e.start*60000-elapsed:(60+e.start)*60000-elapsed);
  return {open,remaining:Math.ceil(remaining/1000)};
}
function ledger(p,now,create=false){
  const day=eventDay(now),old=p.eventBoard;
  if(old?.day===day&&old.entries&&typeof old.entries==='object'&&!Array.isArray(old.entries))return old;
  // A backwards clock must not reset and re-grant an already recorded day.
  if(typeof old?.day==='string'&&old.day>day)return null;
  if(!create)return null;
  return p.eventBoard={version:1,day,entries:{}};
}
export function eventStatus(p,id,now=Date.now()){
  const e=byId(id);if(!e)return null;
  const row=ledger(p,now)?.entries[id],progress=Math.min(e.goal,integer(row?.progress));
  return {...eventWindow(e,now),progress,joined:row?.joined===true,claimed:row?.claimed===true,ready:progress>=e.goal&&!row?.claimed,available:local(p)&&!(p.eventBoard?.day>eventDay(now))};
}
export function joinEvent(p,id,now=Date.now()){
  const e=byId(id),s=eventStatus(p,id,now);
  if(!e||!s?.available||!s.open||s.claimed||s.ready)return false;
  const l=ledger(p,now,true);if(!l)return false;
  l.entries[id]??={progress:0,claimed:false};l.entries[id].joined=true;return true;
}
export function recordEventProgress(p,id,amount=1,now=Date.now()){
  const s=eventStatus(p,id,now),e=byId(id);
  if(!s?.available||!s.joined||!s.open||s.claimed||s.ready)return false;
  const row=ledger(p,now).entries[id];row.progress=Math.min(e.goal,s.progress+integer(amount));return row.progress>s.progress;
}
export function claimEvent(p,id,now=Date.now(),persist=()=>false){
  const e=byId(id),s=eventStatus(p,id,now);
  if(!e||!s?.available||!s.joined||!s.ready)return false;
  const row=ledger(p,now).entries[id],previous={...p.items};p.items??={};
  for(const [key,n] of Object.entries(e.reward))p.items[key]=integer(p.items[key])+n;
  row.claimed=true;
  // Sandbox may accept in-memory rewards, normal game must persist before success.
  let saved=false;try{saved=p._studioSandbox===true||persist(p)===true;}catch{}
  if(!saved){p.items=previous;row.claimed=false;return false;}return true;
}
export const eventCountdown=s=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');
