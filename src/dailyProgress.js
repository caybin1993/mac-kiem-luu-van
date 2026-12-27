// Nhật khóa dùng ngày Việt Nam; thành tích phụ tuyến tích lũy độc lập.
import {DAILY_TASKS} from './data.js';
const keys=['kills','skills','dashes','herbs','tower'];
const validIds=new Set(DAILY_TASKS.map(t=>t.id));
const count=v=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
export const vietnamDay=(now=Date.now())=>new Date(now+7*3600000).toISOString().slice(0,10);
const claims=d=>[...new Set((Array.isArray(d?.claimed)?d.claimed:[]).filter(id=>validIds.has(id)))];
export function freshDaily(now=Date.now()){
 return {dayKey:vietnamDay(now),timezone:'Asia/Ho_Chi_Minh',progress:Object.fromEntries(keys.map(k=>[k,0])),claimed:[]};
}
export function ensureDailyProgress(p,now=Date.now()){
 const old=p.dailies,day=vietnamDay(now),utc=new Date(now).toISOString().slice(0,10);
 // Recover the available historical counters once. Earlier days were not recorded.
 if(!p.questTotals||typeof p.questTotals!=='object'||Array.isArray(p.questTotals)){
  p.questTotals=Object.fromEntries(keys.map(k=>[k,count(old?.progress?.[k])]));
  p.questTotals.dailyClaimed=claims(old).length;
 }
 // Legacy UTC saves made in the current UTC day are retained once at migration
 // (00:00–07:00) to avoid re-granting already claimed rewards.
 if(!old||old.dayKey!==day&&!(old.timezone!=='Asia/Ho_Chi_Minh'&&old.dayKey===utc))p.dailies=freshDaily(now);
 else{
  old.dayKey=day;old.timezone='Asia/Ho_Chi_Minh';
  if(!old.progress||typeof old.progress!=='object')old.progress={};
  for(const k of keys)old.progress[k]=count(old.progress[k]);
  old.claimed=claims(old);
 }
 return p.dailies;
}
export function trackDailyProgress(p,key,amount=1,now=Date.now()){
 const d=ensureDailyProgress(p,now);if(!keys.includes(key))return;
 const n=count(amount);d.progress[key]+=n;p.questTotals[key]=count(p.questTotals[key])+n;
}
export function totalQuestProgress(p,key){
 ensureDailyProgress(p);
 return key==='kills'?Math.max(count(p.kills),count(p.questTotals.kills)):count(p.questTotals[key]);
}
