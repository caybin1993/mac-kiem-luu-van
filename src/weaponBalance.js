import {releaseRules} from './releaseRuntime.js';
import {WEAPONS} from './data.js';
import {STAT_SCALE} from './gearStats.js';
import {FIVE,OVERCOMES,rootDefenseElements,rulesFor,weaponElement} from './elementSystem.js';
// Role budgets are per second for basic attacks, and per cast for skills; original data is unchanged.
export const BALANCE_ROLES={sword:['Toàn diện',2.45,1],blade:['Cận chiến diện rộng',2.55,1.07],staff:['Khống chế / hồi phục',2.03,.93],bow:['Xạ thủ thả diều',2.18,.95],spear:['Đâm xuyên / dồn sát thương',2.48,1.05],umbrella:['Hồi phục / đa mục tiêu',2.15,.93],brush:['Trấn áp',2.12,.96],scythe:['Hút sinh lực',2.52,1.02],fist:['Chống chịu / cận chiến',2.53,.98],fan:['Cơ động / hồi phục',2.2,.94],zither:['Diện rộng tầm xa',2.12,.97],banner:['Khống chế / hút sinh lực',2.16,.96],claw:['Liên kích cận chiến',2.72,1.01]};
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n)),round=n=>Math.round(n*1000)/1000;
const slotBudget=[1.72,2.35,2.9,4.18,4.9,5.7,6.75,7.4,7.0,10.1];
const pvpRole={sword:1.15,blade:1.10,staff:.8,bow:.95,spear:.85,umbrella:.8,brush:1.12,scythe:1.05,fist:1.2,fan:1,zither:1.04,banner:.92,claw:1.16};
export function defaultWeaponBalance(){
 const weapons={},skills={};
 for(const [id,w] of Object.entries(WEAPONS)){
  const [,dps,power]=BALANCE_ROLES[id];weapons[id]={basic:round(clamp(dps*w.atkCd/w.mult,.75,1.25)),pvpPower:pvpRole[id]};
  w.skills.forEach((s,i)=>{const utility=s.form==='guard'||s.type==='heal';const tax=utility?.88:s.slow>=3?.95:1;const desired=slotBudget[i]*power*tax;const base=Math.max(.1,s.power*w.mult*(1+(s.primaryBonus||0)));skills[s.id]={power:round(clamp(desired/base,.72,1.28)),cd:1,mp:1,heal:1,control:1};});
 }
 return {version:1,enabled:true,weapons,skills,pvp:{enabled:true,damage:.45,skill:.75,heal:.30,control:.38,advantage:.05,weakness:.03,maxHit:.14,castGap:1.0}};
}
const object=x=>x&&typeof x==='object'&&!Array.isArray(x),finite=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
export function validateWeaponBalance(b){
 if(b===undefined)return [];const errors=[];if(!object(b)||b.version!==1||typeof b.enabled!=='boolean')return ['Cấu hình cân bằng binh khí không hợp lệ.'];
 const ids=Object.keys(WEAPONS),skillIds=Object.values(WEAPONS).flatMap(w=>w.skills.map(s=>s.id));
 if(!object(b.weapons)||Object.keys(b.weapons).length!==ids.length||ids.some(id=>!finite(b.weapons[id]?.basic,.6,1.4)||!finite(b.weapons[id]?.pvpPower,.8,1.2)))errors.push('Cần đủ 13 hệ; đánh thường 60–140%, PvP 80–120%.');
 if(!object(b.skills)||Object.keys(b.skills).length!==skillIds.length||skillIds.some(id=>!object(b.skills[id])||['power','cd','mp','heal','control'].some(k=>!finite(b.skills[id][k],.6,1.4))))errors.push('Cần đủ 130 kỹ năng; các hệ số 60–140%.');
 if(!object(b.pvp)||typeof b.pvp.enabled!=='boolean'||[['damage',.2,1],['skill',.5,1],['heal',.2,1],['control',.2,1],['advantage',0,.1],['weakness',0,.08],['maxHit',.08,.35],['castGap',.3,2]].some(([k,l,h])=>!finite(b.pvp[k],l,h)))errors.push('Giới hạn PvP không hợp lệ.');
 return errors;
}
export function balanceFor(p){const b=p?._studioSandbox?p._weaponBalance:releaseRules(p)?.weaponBalance;return b?.enabled?b:null;}
export function basicFactor(p,wid){return balanceFor(p)?.weapons[wid]?.basic||1;}
export function pvpRules(p,arena,wid=p?.weaponId){const b=balanceFor(p);return arena&&b?.pvp.enabled?{...b.pvp,damage:b.pvp.damage*(b.weapons[wid]?.pvpPower||1)}:null;}
export function balancedSkill(p,s,arena=false){
 const b=balanceFor(p),row=b?.skills[s.id],v=pvpRules(p,arena);if(!row&&!v)return s;
 return {...s,cd:Math.max(.15,s.cd*(row?.cd||1)),mp:Math.max(0,Math.round(s.mp*(row?.mp||1))),healPct:s.healPct?Math.min(1,s.healPct*(row?.heal||1)*(v?.heal||1)):s.healPct,leech:s.leech?Math.min(1,s.leech*(row?.heal||1)*(v?.heal||1)):s.leech,slow:s.slow?s.slow*(row?.control||1)*(v?.control||1):s.slow,guard:s.guard?s.guard*(row?.control||1)*(v?.control||1):s.guard};
}
export function skillDamageFactor(p,id,arena=false){return (balanceFor(p)?.skills[id]?.power||1)*(pvpRules(p,arena)?.skill||1);}
export function duelAffinity(attack,defender,rules,pvp){if(!rules.enabled||!pvp||!FIVE.includes(attack))return 1;const roots=Array.isArray(defender)?defender:rootDefenseElements(defender,rules);return roots.reduce((n,e)=>n+(OVERCOMES[attack]===e?1+pvp.advantage:OVERCOMES[e]===attack?1-pvp.weakness:1),0)/Math.max(1,roots.length);}
export function arenaRivalElement(rival,rules){return weaponElement(rival?.weapon,rules);}
// The shared damage pipeline mirrors the original world formula, with optional sandbox PvP scaling.
export function hitDamage(raw,st,e,{crit=false,combo=0,variance=1,affinity=1,resonance=0,pvp=null}={}){
 const pen=st.armorPen||0,baseCrit=st.critMult||1.65,critMult=crit?Math.max(1.15,baseCrit-(e.critResist||0)*(baseCrit-1)):1;
 const defMit=Math.max(0,(e.def||0)*(1-pen/100))*.25,bossMit=1-Math.min(.65,e.dmgRed||0);
 let dmg=Math.max(8*STAT_SCALE,Math.round(Math.max(1,raw-defMit)*(1+pen*.008)*bossMit*(1+Math.min(combo||0,10)*.025)*critMult*variance*affinity*(1+resonance)*(pvp?.damage||1)));
 if(pvp&&e.maxHp>0)dmg=Math.min(dmg,Math.max(1,Math.round(e.maxHp*pvp.maxHit)));
 return dmg;
}
