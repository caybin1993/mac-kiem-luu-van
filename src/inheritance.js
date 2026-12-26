import { WEAPONS, REALMS, skillUnlocked } from './data.js';

export const MANUAL_FRAGMENT_COST=10, MANUAL_MAX_LEVEL=5, DAILY_FRAGMENT_CAP=10, BRANCH_RESET_COST=2000;
export const MANUALS=Object.freeze(Object.fromEntries(Object.entries(WEAPONS).map(([id,w])=>[id,Object.freeze({id,weaponId:id,skillId:w.skills[6].id,name:`${w.skills[6].name} Bí Quyển`})])));
export const MANUAL_BRANCHES=Object.freeze({
  slayer:{name:'Phá Quân',color:'#ff9b82',description:'Tăng sát thương lên mục tiêu chính, thích hợp săn Boss.'},
  wave:{name:'Vạn Tượng',color:'#f7d996',description:'Mở rộng phạm vi / đường kiếm khí; chiêu liên hoàn đánh thêm mục tiêu.'},
  frost:{name:'Phong Hồn',color:'#a1e7ff',description:'Kéo dài làm chậm yêu thú, thích hợp khống chế.'},
});
export const LINEAGES=Object.freeze([
  {id:'swordImmortal',name:'Kiếm Tiên',realm:5,cost:3,bonus:{atk:.03},description:'Công +3%'},
  {id:'thunderEmperor',name:'Lôi Đế',realm:8,cost:5,bonus:{crit:2},description:'Bạo kích +2 điểm %'},
  {id:'demonLord',name:'Ma Tôn',realm:8,cost:5,bonus:{skill:.05},description:'Hệ số sát thương kỹ năng +5 điểm %'},
  {id:'phoenix',name:'Thiên Phượng',realm:9,cost:7,bonus:{mp:.08},description:'Linh lực tối đa +8%'},
  {id:'blackTortoise',name:'Huyền Vũ',realm:9,cost:7,bonus:{def:.06},description:'Thủ +6%'},
  {id:'dragonGod',name:'Thái Cổ Long Thần',realm:10,cost:10,bonus:{hp:.06,atk:.02},description:'Sinh lực +6% · Công +2%'},
]);
const own=(o,k)=>Object.hasOwn(o,k);
const count=(n,max=99999)=>Math.max(0,Math.min(max,Math.floor(Number(n)||0)));
const dayKey=now=>new Date(now+7*3600000).toISOString().slice(0,10);
export function createInheritanceState(){return {version:1,fragments:{},books:{},learned:{},seals:0,lineages:[],activeLineage:null,daily:{day:'',fragments:0,maps:[],sources:[]}};}
export function normalizeInheritance(p){
  const old=p.inheritance||{},s=createInheritanceState();
  for(const [id,m] of Object.entries(MANUALS)){
    const n=count(old.fragments?.[id]);if(n)s.fragments[id]=n;
    const l=old.learned?.[m.skillId];
    if(l&&own(MANUAL_BRANCHES,l.branch))s.learned[m.skillId]={branch:l.branch,level:Math.max(1,count(l.level,MANUAL_MAX_LEVEL))};
    else if(old.books?.[id]===true)s.books[id]=true;
  }
  s.seals=count(old.seals);s.lineages=LINEAGES.filter(l=>Array.isArray(old.lineages)&&old.lineages.includes(l.id)).map(l=>l.id);
  s.activeLineage=s.lineages.includes(old.activeLineage)?old.activeLineage:null;
  const d=old.daily||{};s.daily={day:/^\d{4}-\d{2}-\d{2}$/.test(d.day)?d.day:'',fragments:count(d.fragments,DAILY_FRAGMENT_CAP),maps:[...new Set((Array.isArray(d.maps)?d.maps:[]).filter(x=>typeof x==='string'))].slice(0,DAILY_FRAGMENT_CAP),sources:['dungeon','worldboss'].filter(x=>Array.isArray(d.sources)&&d.sources.includes(x))};
  p.inheritance=s;return s;
}
export function ensureInheritance(p,now=Date.now()){
  const s=p.inheritance?.version===1?p.inheritance:normalizeInheritance(p);
  const today=dayKey(now);if(!s.daily.day||today>s.daily.day)s.daily={day:today,fragments:0,maps:[],sources:[]};
  return s;
}
export function recordManualBoss(p,zone,enemy,now=Date.now(),wid=p.weaponId){
  if(!enemy?.boss||!zone?.id||zone.safe||zone.instance||!own(MANUALS,wid))return 0;
  const s=ensureInheritance(p,now),d=s.daily;
  if(d.maps.includes(zone.id)||d.fragments>=DAILY_FRAGMENT_CAP)return 0;
  const n=Math.min(2,DAILY_FRAGMENT_CAP-d.fragments,99999-count(s.fragments[wid]));if(n<=0)return 0;
  d.maps.push(zone.id);d.fragments+=n;s.fragments[wid]=count(s.fragments[wid])+n;return n;
}
export function recordLineageClear(p,source,now=Date.now()){
  if(!['dungeon','worldboss'].includes(source))return 0;
  const s=ensureInheritance(p,now);if(s.daily.sources.includes(source)||s.seals>=99999)return 0;
  s.daily.sources.push(source);s.seals++;return 1;
}
const fail=msg=>({ok:false,msg}),ok=msg=>({ok:true,msg});
export function manualStatus(p,id){
  if(!own(MANUALS,id))return null;
  const s=ensureInheritance(p),m=MANUALS[id],skill=WEAPONS[id].skills[6],learned=s.learned[m.skillId]||null;
  const level=learned?.level||0;
  return {m,skill,learned,level,fragments:s.fragments[id]||0,book:!!s.books[id],unlocked:skillUnlocked(p,skill,id),upgradeFragments:2*(level+1),upgradeGold:1000*(level+1)};
}
export function combineManual(p,id){
  const t=manualStatus(p,id);if(!t)return fail('Bí tịch không tồn tại.');
  if(t.book||t.learned)return fail('Đã sở hữu bí tịch này.');
  if(t.fragments<MANUAL_FRAGMENT_COST)return fail('Chưa đủ 10 tàn trang.');
  const s=ensureInheritance(p);s.fragments[id]-=MANUAL_FRAGMENT_COST;s.books[id]=true;return ok(`Hợp thành ${t.m.name}!`);
}
export function learnManual(p,id,branch){
  const t=manualStatus(p,id);if(!t||!own(MANUAL_BRANCHES,branch))return fail('Nhánh không hợp lệ.');
  if(!t.book||t.learned)return fail('Cần bí tịch chưa lĩnh ngộ.');
  if(!t.unlocked)return fail('Cần mở chiêu thứ 7 của binh khí trước.');
  const s=ensureInheritance(p);delete s.books[id];s.learned[t.m.skillId]={branch,level:1};return ok(`Lĩnh ngộ ${MANUAL_BRANCHES[branch].name} · Tầng 1!`);
}
export function upgradeManual(p,id){
  const t=manualStatus(p,id);if(!t?.learned||!t.unlocked)return fail('Chưa lĩnh ngộ hoặc chưa mở chiêu.');
  if(t.level>=MANUAL_MAX_LEVEL)return fail('Đã đạt tầng tối đa.');
  if(t.fragments<t.upgradeFragments||(p.nguyenBao||0)<t.upgradeGold)return fail('Thiếu tàn trang hoặc Nguyên Bảo.');
  const s=ensureInheritance(p);s.fragments[id]-=t.upgradeFragments;p.nguyenBao-=t.upgradeGold;t.learned.level++;
  return ok(`Bí tịch thăng Tầng ${t.learned.level}!`);
}
export function changeManualBranch(p,id,branch){
  const t=manualStatus(p,id);if(!t?.learned||!t.unlocked||!own(MANUAL_BRANCHES,branch)||branch===t.learned.branch)return fail('Không thể đổi sang nhánh này.');
  if((p.nguyenBao||0)<BRANCH_RESET_COST)return fail('Thiếu Nguyên Bảo.');
  p.nguyenBao-=BRANCH_RESET_COST;t.learned.branch=branch;return ok(`Đổi sang ${MANUAL_BRANCHES[branch].name}, giữ nguyên tầng.`);
}
export function lineageStatus(p,id){
  const l=LINEAGES.find(x=>x.id===id);if(!l)return null;
  const s=ensureInheritance(p),owned=s.lineages.includes(id),eligible=p.realmIdx>=l.realm,learned=Object.keys(s.learned).length>0;
  return {l,owned,eligible,learned,active:s.activeLineage===id,canUnlock:!owned&&eligible&&learned&&s.seals>=l.cost};
}
export function unlockLineage(p,id){
  const t=lineageStatus(p,id);if(!t?.canUnlock)return fail('Cần đủ cảnh giới, ấn truyền thừa và một bí tịch đã lĩnh ngộ.');
  const s=ensureInheritance(p);s.seals-=t.l.cost;s.lineages.push(id);return ok(`Tiếp nhận truyền thừa ${t.l.name}!`);
}
export function equipLineage(p,id){
  const s=ensureInheritance(p);if(id===null){s.activeLineage=null;return ok('Đã thu hồi truyền thừa.');}
  const t=lineageStatus(p,id);if(!t?.owned||!t.eligible)return fail('Chưa đủ điều kiện kích hoạt.');
  s.activeLineage=id;return ok(`Kích hoạt ${t.l.name}!`);
}
export function lineageBonus(p){
  const s=p.inheritance,l=LINEAGES.find(x=>x.id===s?.activeLineage);
  return l&&s.lineages?.includes(l.id)&&p.realmIdx>=l.realm?l.bonus:{};
}
export function branchDetail(branch,level){
  if(branch==='slayer')return `+${level*5}% sát thương mục tiêu chính`;
  if(branch==='wave')return `+${level*6}% phạm vi/bề rộng · Liên hoàn +${Math.ceil(level/2)} mục tiêu`;
  if(branch==='frost')return `+${(level*.5).toFixed(1)} giây làm chậm`;
  return '';
}
// Resolve a copy at cast time. No change to catalog IDs, cooldown, MP or base skill.
export function evolvedSkill(p,skill,wid=p.weaponId){
  if(!own(MANUALS,wid)||MANUALS[wid].skillId!==skill?.id||!skillUnlocked(p,skill,wid))return skill;
  const l=p.inheritance?.learned?.[skill.id];if(!l||!own(MANUAL_BRANCHES,l.branch))return skill;
  const level=Math.max(1,count(l.level,MANUAL_MAX_LEVEL)),copy={...skill,manualBranch:l.branch,manualLevel:level,manualName:MANUAL_BRANCHES[l.branch].name};
  if(l.branch==='slayer')copy.primaryBonus=level*.05;
  if(l.branch==='wave'){copy.radius=Math.round(skill.radius*(1+level*.06));if(skill.width)copy.width=Math.round(skill.width*(1+level*.06));if(skill.form==='chain')copy.maxTargets=(skill.maxTargets||4)+Math.ceil(level/2);}
  if(l.branch==='frost')copy.slow=(skill.slow||0)+level*.5;
  return copy;
}
export const lineageRequirement=l=>REALMS[l.realm].name;
