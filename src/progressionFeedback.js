import { computeStats,gearEligible,equipFromBag,resolveWeaponSlotForItem,isWeaponSlot } from './state.js';
export const GEAR_PROMPT_SECONDS=5;
export function formatNumber(n){
 const v=Number(n)||0;
 const abs=Math.abs(v);
 if(abs>=1_000_000)return `${(v/1_000_000).toFixed(2)}M`;
 if(abs>=100_000)return `${(v/1_000).toFixed(1)}K`;
 return Math.round(v).toLocaleString('en-US');
}
// Rút gọn gọn đẹp cho nút mua/HUD hẹp: 1400 -> 1.4K, 40000 -> 40K, 1200000 -> 1.2M
export function formatCompactNumber(n){
 const v=Number(n)||0;
 const abs=Math.abs(v);
 if(abs>=1_000_000)return `${Number((v/1_000_000).toFixed(abs>=10_000_000?1:2))}M`;
 if(abs>=1_000)return `${Number((v/1_000).toFixed(abs>=100_000?0:1))}K`;
 return String(Math.round(v));
}
export const signed=n=>`${n>=0?'+':''}${Math.round(n*10)/10}`;
export function evaluateGear(profile,item){
 if(!gearEligible(profile,item))return null;
 const slot=isWeaponSlot(item.slot)?resolveWeaponSlotForItem(profile,item):item.slot;const old=profile.equipment[slot];if(old?.uid===item.uid)return null;
 const sim={...profile,equipment:{...profile.equipment,[slot]:item}};for(const key of ['_studioSandbox','_equipmentRules','_elementRules','_weaponBalance','_skillProgression','_realmProgression','_powerCurve'])if(key in profile)sim[key]=profile[key];
 const before=computeStats(profile),after=computeStats(sim);
 const cpDiff=after.cp-before.cp;
 // A complete stat replacement simulation includes enhancement, seals and percent bonuses.
 const stats=[['Công',before.atk,after.atk],['Sinh lực',before.maxHp,after.maxHp],['Thủ',before.def,after.def],['Bạo kích',before.crit,after.crit],['Tốc độ',before.moveSpd,after.moveSpd]].map(([label,from,to])=>({label,from,to,delta:Math.round((to-from)*10)/10})).filter(v=>v.delta!==0);
 // Prefer total power. Equal-power gear can still be an upgrade if a stat improves without any stat losing value.
 const statUpgrade=cpDiff===0&&stats.some(s=>s.delta>0)&&stats.every(s=>s.delta>=0);
 if(old&&cpDiff<=0&&!statUpgrade)return null;
 return {item,old,cpDiff,beforeCp:before.cp,afterCp:after.cp,stats,rank:cpDiff,slot,uid:item.uid};
}

export class GearPromptQueue {
 constructor(p){this.seen=new Set([...p.bag,...Object.values(p.equipment).filter(Boolean)].map(i=>i.uid));this.pending=new Map();this.active=null;this.nextScan=0;}
 valid(p,uid){const item=p.bag.find(i=>i.uid===uid);return item?evaluateGear(p,item):null;}
 scan(p,now,force=false){
  if(!force&&now<this.nextScan)return;this.nextScan=now+.15;
  // Include worn gear so swapping it back into the bag never counts as a new pickup.
  for(const i of Object.values(p.equipment))if(i?.uid)this.seen.add(i.uid);
  for(const item of p.bag){if(!item.uid||this.seen.has(item.uid))continue;this.seen.add(item.uid);const entry=evaluateGear(p,item);if(!entry)continue;
   if(this.active?.slot===entry.slot){const cur=this.valid(p,this.active.uid);if(!cur||entry.rank>cur.rank){this.active={uid:entry.uid,slot:entry.slot,started:now};}continue;}
   const old=this.pending.get(entry.slot),prior=old&&this.valid(p,old);
   if(!prior||entry.rank>prior.rank)this.pending.set(entry.slot,entry.uid);
  }
 }
 current(p,now,{expire=true}={}){
  if(this.active&&(!this.valid(p,this.active.uid)||(expire&&p.equipPromptAutoDismiss!==false&&now-this.active.started>=GEAR_PROMPT_SECONDS)))this.active=null;
  if(!this.active){let best=null;for(const [slot,uid] of this.pending){const v=this.valid(p,uid);if(!v){this.pending.delete(slot);continue;}if(!best||v.rank>best.rank)best=v;}
   if(best){this.pending.delete(best.slot);this.active={uid:best.uid,slot:best.slot,started:now};}}
  const value=this.active&&this.valid(p,this.active.uid);return value?{...value,started:this.active.started,remaining:Math.max(0,GEAR_PROMPT_SECONDS-(now-this.active.started)),queued:this.pending.size}:null;
 }
 dismiss(uid){if(this.active?.uid!==uid)return false;this.active=null;return true;}
 restart(now){if(this.active)this.active.started=now;}
 equip(p,uid){if(this.active?.uid!==uid||!this.valid(p,uid))return false;const ok=equipFromBag(p,uid);if(ok)this.active=null;return ok;}
}

export class CombatPowerTracker {
 constructor(cp,delay=.42){this.last=cp;this.delay=delay;this.pending=null;}
 observe(cp,time){
  if(!Number.isFinite(cp))return null;
  if(cp>this.last){if(!this.pending)this.pending={from:this.last,to:cp,due:time+this.delay};else {this.pending.to=cp;this.pending.due=time+this.delay;}}
  else if(cp<this.last&&this.pending){this.pending.to=cp;if(cp<=this.pending.from)this.pending=null;}
  this.last=cp;
  if(this.pending&&time>=this.pending.due){const {from,to}=this.pending;this.pending=null;if(to>from)return {from,to,delta:to-from};}
  return null;
 }
}
