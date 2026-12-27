// Thiên Đạo Ký: local progression only. Stable catalog keys, no combat stat multipliers.
import { ZONES } from './data.js';

const LIMIT = 1_000_000_000;
const count = n => Number.isFinite(Number(n)) ? Math.max(0, Math.min(LIMIT, Math.floor(Number(n)))) : 0;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86400000;
const dateKey = ms => new Date(ms).toISOString().slice(0, 10);
export function chroniclePeriods(now = Date.now()) {
  const local = new Date(now + 7 * 3600000); // Vietnam, independent of the browser time zone.
  return { day: dateKey(+local), week: dateKey(+local - ((local.getUTCDay()+6)%7)*DAY) };
}

const buildCatalog=()=>Object.freeze([...new Map(Object.values(ZONES)
  .filter(z => !z.safe && !z.isSafeZone && !z.instance)
  .flatMap(z => z.spawns.map(s => Object.freeze({
    id: `${z.id}|${s.catalogId}`, zoneId:z.id, zoneName:z.name,
    catalogId:s.catalogId, name:s.name, kind:s.kind, lv:s.lv, boss:!!s.boss,
    role:s.catalogRole||s.role||'normal', cp:z.recommendedCp||0
  }))).map(e=>[e.id,e])).values()]);
export let CHRONICLE_CATALOG=buildCatalog();
let byId = new Map(CHRONICLE_CATALOG.map(e=>[e.id,e]));
export function refreshChronicleCatalog(){
 CHRONICLE_CATALOG=buildCatalog();byId=new Map(CHRONICLE_CATALOG.map(e=>[e.id,e]));
}
export const codexGoals = entry => entry.boss ? [1,3,6] : [1,10,30];
export const codexReward = (entry,tier) => ({ jade:(entry.boss?8:3)*(tier+1), xp:(entry.boss?120:35)*(tier+1) });
export const bountyGoal = entry => entry.boss ? 1 : 10;
export const bountyReward = entry => entry.boss ? {jade:24,xp:350,iron:1} : {jade:12,xp:180};

export const WEEKLY_TASKS = Object.freeze([
  {id:'kills', name:'Trừ yêu hộ đạo', desc:'Hạ yêu thú ngoài thế giới', goal:100, reward:{jade:30,xp:450}},
  {id:'bosses', name:'Phục ma lệnh', desc:'Hạ yêu vương ngoài thế giới', goal:5, reward:{jade:40,iron:2}},
  {id:'herbs', name:'Tầm linh vấn dược', desc:'Thu thập linh thảo ngoài bản đồ', goal:25, reward:{jade:20,herb2:3}},
  {id:'dungeon', name:'Thám cổ di tích', desc:'Hoàn tất một lượt Cổ Mộ Tàng Kiếm', goal:2, reward:{jade:45,sand:2}},
  {id:'tower', name:'Vượt Trấn Ma Tháp', desc:'Vượt các tầng tháp', goal:3, reward:{jade:40,iron:2}},
  {id:'worldboss', name:'Trấn yêu thiên hạ', desc:'Hoàn thành thử thách Yêu Vương', goal:1, reward:{jade:50,feather:2}}
]);
const weekIds = new Set(WEEKLY_TASKS.map(t=>t.id));
const knownMaps = p => new Set((Array.isArray(p.unlockedMaps)?p.unlockedMaps:[]).filter(id=>Object.hasOwn(ZONES,id)));
const discovered = p => CHRONICLE_CATALOG.filter(e=>count(p.chronicle?.codex?.[e.id]?.kills)>0);
export const ACHIEVEMENTS = Object.freeze([
  {id:'firstBlood',name:'Sơ Nhập Giang Hồ',title:'Tân Du Hiệp',desc:'Hạ tổng cộng 30 quái',goal:30,progress:p=>p.kills,reward:{jade:12}},
  {id:'slayer',name:'Bách Yêu Thoái Tán',title:'Bách Yêu Trảm',desc:'Hạ tổng cộng 500 quái',goal:500,progress:p=>p.kills,reward:{jade:45,iron:2}},
  {id:'realm',name:'Đạo Tâm Sơ Thành',title:'Vấn Đạo Giả',desc:'Đột phá 5 lần cảnh giới',goal:5,progress:p=>p.realmIdx,reward:{jade:30,xp:250}},
  {id:'story',name:'Hành Trình Chính Đạo',title:'Thiên Lý Hành',desc:'Hoàn thành 8 nhiệm vụ chính tuyến',goal:8,progress:p=>p.questIdx,reward:{jade:35,sand:2}},
  {id:'explore',name:'Tứ Hải Ngao Du',title:'Vân Du Khách',desc:'Khám phá 12 bản đồ',goal:12,progress:p=>knownMaps(p).size,reward:{jade:35}},
  {id:'bestiary',name:'Sơn Hải Kỳ Văn',title:'Bách Thú Thông',desc:'Ghi nhận 20 loại yêu thú tại các địa vực',goal:20,progress:p=>discovered(p).length,reward:{jade:50,feather:2}},
  {id:'bosses',name:'Yêu Vương Phục Thủ',title:'Phục Ma Chân Nhân',desc:'Ghi nhận 8 loại yêu vương',goal:8,progress:p=>discovered(p).filter(e=>e.boss).length,reward:{jade:60,iron:3}},
  {id:'tower',name:'Tháp Trấn Cửu Thiên',title:'Trấn Ma Vệ',desc:'Vượt tầng 10 Trấn Ma Tháp',goal:10,progress:p=>count(p.towerFloor)-1,reward:{jade:50,sand:2}},
  {id:'dungeon',name:'Bí Cảnh Thủ Hộ',title:'Tàng Kiếm Khách',desc:'Hoàn tất 5 lượt phó bản',goal:5,progress:p=>p.dungeonClears,reward:{jade:45,iron:2}},
  {id:'forge',name:'Bách Luyện Thành Khí',title:'Luyện Khí Sư',desc:'Cường hóa một ô trang bị lên +10',goal:10,progress:p=>Math.max(0,...Object.values(p.slotEnhance||{}).map(count)),reward:{jade:30,iron:2}},
  {id:'mounts',name:'Vạn Kiếm Quy Tông',title:'Ngự Kiếm Hành',desc:'Mở khóa 5 phi kiếm',goal:5,progress:p=>new Set(p.mounts?.unlocked||[]).size,reward:{jade:35,feather:2}},
  {id:'wings',name:'Vũ Hóa Lăng Vân',title:'Lăng Vân Tiên',desc:'Mở khóa 5 vũ dực',goal:5,progress:p=>new Set(p.wings?.unlocked||[]).size,reward:{jade:35,feather:2}}
]);
const achievementIds = new Set(ACHIEVEMENTS.map(t=>t.id));
const uniqueValid = (ids,valid) => [...new Set(Array.isArray(ids)?ids.filter(x=>valid.has(x)):[])];
const freshWeekly = key => ({key,progress:Object.fromEntries(WEEKLY_TASKS.map(t=>[t.id,0])),claimed:[]});
const freshDaily = day => ({day,entries:[]});
export function createChronicleState() {
  return {version:1,codex:{},daily:null,weekly:null,achievements:[],title:null};
}

function hash(s) { let h=2166136261; for(const ch of s) h=Math.imul(h^ch.codePointAt(0),16777619); return h>>>0; }
function chooseBounties(p, day, cp) {
  const unlocked=knownMaps(p); unlocked.add('pine');
  // Never assign an unexplored high-tier map, or one far beyond current combat power.
  const candidates=CHRONICLE_CATALOG.filter(e=>unlocked.has(e.zoneId) && (e.zoneId==='pine'||!Number.isFinite(cp)||e.cp<=cp*1.25));
  const sorted = boss => candidates.filter(e=>e.boss===boss).sort((a,b)=>hash(day+a.id)-hash(day+b.id)||a.id.localeCompare(b.id));
  return [...sorted(false).slice(0,2),...sorted(true).slice(0,1)].map(e=>({id:e.id,progress:0,claimed:false}));
}

// Call on save import, not each frame. Old economy and all existing profile keys are untouched.
export function normalizeChronicle(p) {
  const old=p.chronicle||{};
  const c=createChronicleState();
  for(const e of CHRONICLE_CATALOG) {
    const rec=old.codex?.[e.id];
    if(rec && count(rec.kills)>0) {
      const kills=count(rec.kills);
      c.codex[e.id]={kills,claimed:Math.min(count(rec.claimed),codexGoals(e).filter(goal=>kills>=goal).length)};
    }
  }
  if(datePattern.test(old.daily?.day||'')&&Array.isArray(old.daily.entries)) {
    c.daily=freshDaily(old.daily.day);
    const seen=new Set(); let bosses=0,normals=0;
    for(const rec of old.daily.entries) {
      const e=byId.get(rec?.id); if(!e||seen.has(e.id)||(e.boss?bosses>=1:normals>=2))continue;
      seen.add(e.id);if(e.boss)bosses++;else normals++;
      const progress=Math.min(count(rec.progress),bountyGoal(e));
      c.daily.entries.push({id:e.id,progress,claimed:!!rec.claimed&&progress>=bountyGoal(e)});
    }
  }
  if(datePattern.test(old.weekly?.key||'')) {
    c.weekly=freshWeekly(old.weekly.key);
    for(const t of WEEKLY_TASKS)c.weekly.progress[t.id]=Math.min(count(old.weekly.progress?.[t.id]),t.goal);
    c.weekly.claimed=uniqueValid(old.weekly.claimed,weekIds).filter(id=>c.weekly.progress[id]>=WEEKLY_TASKS.find(t=>t.id===id).goal);
  }
  c.achievements=uniqueValid(old.achievements,achievementIds);
  c.title=c.achievements.includes(old.title)?old.title:null;
  p.chronicle=c;return c;
}

export function ensureChronicle(p, now=Date.now(), cp) {
  const c=p.chronicle?.version===1?p.chronicle:normalizeChronicle(p);
  const period=chroniclePeriods(now);
  if(!c.daily || period.day>c.daily.day) c.daily=freshDaily(period.day);
  if(!c.weekly || period.week>c.weekly.key)c.weekly=freshWeekly(period.week);
  if(!c.daily.entries.length)c.daily.entries=chooseBounties(p,c.daily.day,cp);
  return c;
}
export function recordChronicleActivity(p,id,amount=1,now=Date.now(),cp) {
  const t=WEEKLY_TASKS.find(x=>x.id===id);if(!t)return false;
  const c=ensureChronicle(p,now,cp);
  c.weekly.progress[id]=Math.min(t.goal,count(c.weekly.progress[id])+count(amount));return true;
}
export function recordChronicleKill(p,zone,e,now=Date.now(),cp) {
  if(!zone||zone.safe||zone.isSafeZone||zone.instance||!e?.catalogId)return null;
  const entry=byId.get(`${zone.id}|${e.catalogId}`);if(!entry||entry.kind!==e.kind||entry.boss!==!!e.boss)return null;
  const c=ensureChronicle(p,now,cp);
  const rec=c.codex[entry.id] ||= {kills:0,claimed:0};
  const first=!rec.kills;rec.kills=count(rec.kills+1);
  const target=c.daily.entries.find(t=>t.id===entry.id);
  if(target)target.progress=Math.min(bountyGoal(entry),target.progress+1);
  recordChronicleActivity(p,'kills',1,now,cp);
  if(entry.boss)recordChronicleActivity(p,'bosses',1,now,cp);
  return {entry,first};
}

function grant(p,reward) {
  for(const [id,n] of Object.entries(reward)) {
    if(id==='jade'||id==='xp') p[id]=(Number(p[id])||0)+n;
    else {p.items ||= {};p.items[id]=(Number(p.items[id])||0)+n;}
  }
  return {ok:true,reward,msg:'Đã nhận thưởng Thiên Đạo Ký!'};
}
const denied = () => ({ok:false,msg:'Chưa đủ điều kiện hoặc đã nhận thưởng.'});
export function achievementProgress(p,t) {return Math.min(t.goal,count(t.progress(p)));}
export function claimChronicle(p,type,id,now=Date.now(),cp) {
  const c=ensureChronicle(p,now,cp);
  if(type==='codex') {
    const e=byId.get(id),r=c.codex[id];if(!e||!r)return denied();
    const tier=r.claimed,goal=codexGoals(e)[tier];if(!goal||r.kills<goal)return denied();
    r.claimed++;return grant(p,codexReward(e,tier));
  }
  if(type==='daily') {
    const e=byId.get(id),r=c.daily.entries.find(t=>t.id===id);
    if(!e||!r||r.claimed||r.progress<bountyGoal(e))return denied();
    r.claimed=true;return grant(p,bountyReward(e));
  }
  if(type==='weekly') {
    const t=WEEKLY_TASKS.find(t=>t.id===id);
    if(!t||c.weekly.claimed.includes(id)||c.weekly.progress[id]<t.goal)return denied();
    c.weekly.claimed.push(id);return grant(p,t.reward);
  }
  if(type==='achievement') {
    const t=ACHIEVEMENTS.find(t=>t.id===id);
    if(!t||c.achievements.includes(id)||achievementProgress(p,t)<t.goal)return denied();
    c.achievements.push(id);return {...grant(p,t.reward),msg:`Mở khóa danh hiệu: ${t.title}!`};
  }
  return denied();
}
export function equipChronicleTitle(p,id) {
  const c=p.chronicle;if(!c)return false;
  if(id!==null&&(!achievementIds.has(id)||!c.achievements.includes(id)))return false;
  c.title=id;return true;
}
export function getChronicleTitle(p) {
  const c=p.chronicle;return c?.achievements?.includes(c.title)?ACHIEVEMENTS.find(t=>t.id===c.title)?.title||'':'';
}
