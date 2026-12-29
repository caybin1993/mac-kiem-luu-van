import {attachPowerCurve} from './powerCurve.js';
import {attachRealmProgression} from './realmProgression.js';
import {WEAPONS,REALMS,skillUnlocked} from './data.js';
import {createDefaultProfile,computeStats} from './state.js';
import {defaultElementRules,FIVE,OVERCOMES,weaponElement,skillElement,elementMultiplier,rootDefenseMultiplier,variantFor} from './elementSystem.js';
import {defaultWeaponBalance,validateWeaponBalance,basicFactor,balancedSkill,skillDamageFactor,pvpRules,duelAffinity,hitDamage,BALANCE_ROLES} from './weaponBalance.js';
import {getCombat,resolveLegacySkill} from './studioCombatModel.js';
import {studySkills,studyStatus,studyState} from './skillProgression.js';
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
export function makeBalanceFighter(project,wid,realm=8,mastery=12,rootKind='single',root='kim',secondary='thuy',loadout=null){
 if(!Object.hasOwn(WEAPONS,wid)||!Number.isInteger(realm)||!REALMS[realm]||!Number.isInteger(mastery)||mastery<1||mastery>12||!['none','single','dual','variant'].includes(rootKind)||!FIVE.includes(root)||!FIVE.includes(secondary))throw Error('Thiết lập kiểm thử không hợp lệ.');
 const p=createDefaultProfile({name:'Thử nghiệm',weapon:wid,lingGen:rootKind==='none'?'none':root});p.realmIdx=realm;p.mastery[wid].level=mastery;p._studioSandbox=true;attachRealmProgression(p,project.realmProgression);attachPowerCurve(p,project.powerCurve);
 // Equal benchmark gear: do not let randomly rolled starter affixes bias the duel.
 for(const slot of Object.keys(p.equipment))p.equipment[slot]=null;
 if(loadout&&project.equipment?.enabled){p._equipmentRules=project.equipment;for(const k of Object.keys(p.equipment)){p.equipment[k]=loadout.equipment?.[k]?{...loadout.equipment[k],stats:{...loadout.equipment[k].stats}}:null;p.slotEnhance[k]=Math.max(0,Math.min(50,Number(loadout.slotEnhance?.[k])||0));}}
 p.bag=[];
 p._elementRules=project.elements||defaultElementRules();p._weaponBalance=project.weaponBalance||defaultWeaponBalance();
 if(rootKind==='dual'&&root!==secondary&&realm>=(p._elementRules.advancedRoots?.dualRealm??5))p.lingGenSecondary=secondary;
 if(rootKind==='variant'&&realm>=(p._elementRules.advancedRoots?.variantRealm??8))p.lingGenVariant=variantFor(root);
 if(project.skillProgression?.enabled){
  p._skillProgression=project.skillProgression;
  const study=studyState(p);study.kills[wid]=10000;
  for(const s of studySkills(p,wid)){const t=studyStatus(p,s,wid);if(t?.eligible&&t.manual)study.learned[s.id]=true;}
 }
 const st=computeStats(p),combat=getCombat(project);
 let skills=studySkills(p,wid).filter(s=>skillUnlocked(p,s,wid)).map(s=>resolveLegacySkill(combat,wid,s));
 if(project.skillProgression?.enabled){const ranked=[...skills].sort((a,b)=>effectivePower(b)-effectivePower(a)),support=skills.filter(s=>s.healPct||s.guard||s.leech).sort((a,b)=>((b.healPct||0)+(b.leech||0)+(b.guard||0)*.06)-((a.healPct||0)+(a.leech||0)+(a.guard||0)*.06))[0],quick=[...skills].sort((a,b)=>a.cd-b.cd)[0];skills=[...new Set([support,quick,...ranked].filter(Boolean))].slice(0,5);}
 return {p,st,skills,wid,hp:st.maxHp,mp:st.maxMp,ready:0,basicReady:0,cds:{},guardUntil:0,damage:0,healed:0,casts:0,basics:0,control:0,mpStarved:0};
}
function effectivePower(s){const timeline=s.studioSkill?.timeline||s.timeline;if(Array.isArray(timeline)&&timeline.length)return timeline.reduce((sum,h)=>sum+(h.power||0),0);return s.power||0;}
function phases(s){const timeline=s.studioSkill?.timeline||s.timeline;if(Array.isArray(timeline)&&timeline.length)return timeline.map(h=>({at:h.at||0,power:h.power||0}));const power=s.power||0;return s.legend===4?[{at:0,power:power*.52},{at:.85,power:power*.26},{at:1.55,power:power*.22}]:s.legend===2?[{at:0,power:power*.67},{at:.7,power:power*.33}]:[{at:0,power}];}
function pureHeal(s){return s.type==='heal'&&!s.timeline?.length;}
function expected(raw,st,target,opts){const c=clamp(st.crit/100,0,1);return Math.round(hitDamage(raw,st,target,{...opts,crit:false})*(1-c)+hitDamage(raw,st,target,{...opts,crit:true})*c);}
export function inspectBalanceSkills(project,options={}){
 const rows=[];for(const wid of Object.keys(WEAPONS)){const f=makeBalanceFighter(project,wid,options.realm??14,options.mastery??12,options.rootKind??'single',options.root??'kim',options.secondary??'thuy');
  for(const base of studySkills(f.p,wid)){const resolved=resolveLegacySkill(getCombat(project),wid,base),skill=balancedSkill(f.p,resolved,!!options.pvp),factor=skillDamageFactor(f.p,base.id,!!options.pvp),power=pureHeal(skill)?0:effectivePower(skill)*(1+(skill.primaryBonus||0))*factor;
   rows.push({wid,id:base.id,name:base.name,role:BALANCE_ROLES[wid][0],element:skillElement(wid,base.id,f.p._elementRules),unlocked:skillUnlocked(f.p,base,wid),originalPower:base.power,effectivePower:power,cd:skill.cd,mp:skill.mp,heal:skill.healPct||0,control:skill.slow||0,guard:skill.guard||0,phases:phases(skill).length});}
 }return rows;
}
function heal(f,n){const amount=Math.max(0,Math.min(f.st.maxHp-f.hp,n));f.hp+=amount;f.healed+=amount;}
function regen(f,dt){f.mp=Math.min(f.st.maxMp,f.mp+3.5*dt);heal(f,2*dt*(f.st.hpRegenMult||1));}
function plan(f,time,pvp,distance=0){
 if(f.hp<=0)return null;
 const avail=time>=f.ready?f.skills.map(s=>balancedSkill(f.p,s,pvp)).filter(s=>(f.cds[s.id]||0)<=time):[];
 const ranked=avail.filter(s=>pureHeal(s)?f.hp<f.st.maxHp*.75:distance<=Math.max(s.radius||0,WEAPONS[f.wid].range)).sort((a,b)=>(pureHeal(b)?100:effectivePower(b)*skillDamageFactor(f.p,b.id,pvp))-(pureHeal(a)?100:effectivePower(a)*skillDamageFactor(f.p,a.id,pvp)));
 const s=ranked.find(k=>f.mp>=k.mp);
 if(s){f.mp-=s.mp;f.cds[s.id]=time+s.cd*f.st.cdMult;f.ready=time+Math.max(s.legend?.38+s.legend*.08:.22,pvpRules(f.p,pvp)?.castGap||0);f.casts++;heal(f,f.st.maxHp*(s.healPct||0));if(s.guard)f.guardUntil=Math.max(f.guardUntil,time+s.guard);f.control+=s.slow||0;const el=skillElement(f.wid,s.id,f.p._elementRules);return pureHeal(s)?null:{skill:s,element:el,rawFactor:f.st.atk*f.st.skillDmgMult*skillDamageFactor(f.p,s.id,pvp)*(1+(s.primaryBonus||0)),hits:phases(s)};}
 if(ranked.length)f.mpStarved++;
 if(time<f.basicReady||distance>WEAPONS[f.wid].range)return null;f.basicReady=time+WEAPONS[f.wid].atkCd;f.basics++;return {skill:null,element:weaponElement(f.wid,f.p._elementRules),rawFactor:f.st.atk*basicFactor(f.p,f.wid),hits:[{at:0,power:1}]};
}
function queueHit(queue,action,source,target,time){if(action)for(const h of action.hits)queue.push({source,target,action,at:time+h.at,raw:action.rawFactor*h.power});}
const result=(f,elapsed)=>({damage:Math.round(f.damage),dps:Math.round(f.damage/Math.max(.1,elapsed)),hpPct:Math.round(100*Math.max(0,f.hp)/f.st.maxHp),mpPct:Math.round(100*f.mp/f.st.maxMp),healed:Math.round(f.healed),casts:f.casts,basics:f.basics,control:Math.round(f.control*10)/10,mpStarved:f.mpStarved});
export function simulatePve(project,wid,options={}){
 const {realm=8,mastery=12,rootKind='single',root='kim',secondary='thuy',seconds=30,scenario='neutral'}=options;
 const f=makeBalanceFighter(project,wid,realm,mastery,rootKind,root,secondary,options.gear),ref=makeBalanceFighter(project,'sword',realm,mastery,'none'),rules=f.p._elementRules;
 const element=weaponElement(wid,rules),defender=scenario==='advantage'?OVERCOMES[element]:scenario==='weak'?FIVE.find(e=>OVERCOMES[e]===element):scenario==='boss'?OVERCOMES[element]:'none',boss=scenario==='boss';
 const target={def:ref.st.def*(boss?1.35:1),dmgRed:boss?.15:0,critResist:boss?.1:0,maxHp:ref.st.maxHp*(boss?4:1.5),hp:Infinity},q=[];
 let time=0,firstKill=null;
 for(;time<seconds&&f.hp>0;time+=.1){regen(f,.1);queueHit(q,plan(f,time,false),f,target,time);
  for(const hit of q.filter(h=>h.at<=time+1e-6)){const dmg=expected(hit.raw,f.st,target,{affinity:elementMultiplier(hit.action.element,defender,rules,{boss}),combo:0});f.damage+=dmg;if(hit.action.skill?.leech)heal(f,Math.min(f.st.maxHp*.28,dmg*hit.action.skill.leech));if(firstKill===null&&f.damage>=target.maxHp)firstKill=Math.round(time*10)/10;}
  for(let i=q.length-1;i>=0;i--)if(q[i].at<=time+1e-6)q.splice(i,1);
  if(Math.round(time*10)%15===0&&time>=f.guardUntil){const raw=ref.st.atk*(boss?1.3:.65),aff=rootDefenseMultiplier(defender,f.p,rules,{boss});f.hp-=Math.max(40,Math.round((raw-f.st.def*.42)*f.st.dmgTakenMult*aff));}
 }
 return {wid,scenario,firstKill,elapsed:Math.round(time*10)/10,...result(f,time)};
}
export function simulateDuel(project,aId,bId,options={}){
 const {realm=8,mastery=12,rootKind='single',root='kim',secondary='thuy',opponentRootKind=rootKind,opponentRoot=root,opponentSecondary=secondary,seconds=30,field='close'}=options;
 const a=makeBalanceFighter(project,aId,realm,mastery,rootKind,root,secondary,options.gear),b=makeBalanceFighter(project,bId,realm,mastery,opponentRootKind,opponentRoot,opponentSecondary,options.opponentGear),q=[];let time=0;
 for(;time<seconds&&a.hp>0&&b.hp>0;time+=.1){const distance=field==='mobile'?60+155*(.5+.5*Math.cos(time*1.5)):40;for(const f of [a,b])regen(f,.1);queueHit(q,plan(a,time,true,distance),a,b,time);queueHit(q,plan(b,time,true,distance),b,a,time);
  const due=q.filter(h=>h.at<=time+1e-6),damage=new Map([[a,0],[b,0]]);
  for(const h of due){if(time<h.target.guardUntil)continue;const source=h.source,target=h.target,pvp=pvpRules(source.p,true),aff=duelAffinity(h.action.element,target.p,source.p._elementRules,pvp),dmg=expected(h.raw,source.st,{def:target.st.def,dmgRed:1-target.st.dmgTakenMult,maxHp:target.st.maxHp},{affinity:aff,combo:0,pvp});source.damage+=dmg;damage.set(target,damage.get(target)+dmg);if(h.action.skill?.leech)heal(source,Math.min(source.st.maxHp*.28,dmg*h.action.skill.leech));}
  for(const f of [a,b])f.hp-=damage.get(f);for(let i=q.length-1;i>=0;i--)if(q[i].at<=time+1e-6)q.splice(i,1);
 }
 const ar=result(a,time),br=result(b,time),delta=ar.hpPct-br.hpPct,winner=Math.abs(delta)<=1?'draw':delta>0?'a':'b';return {a:aId,b:bId,field,winner,elapsed:Math.round(time*10)/10,aResult:ar,bResult:br};
}
export function runBalanceSuite(project,options={}){
 const errors=validateWeaponBalance(project.weaponBalance);if(errors.length)throw Error(errors.join('\n'));
 const ids=Object.keys(WEAPONS),pve=ids.map(wid=>({wid,role:BALANCE_ROLES[wid][0],...Object.fromEntries(['neutral','advantage','weak','boss'].map(s=>[s,simulatePve(project,wid,{...options,scenario:s})]))}));
 const duels=[];for(const field of ['close','mobile'])for(let a=0;a<ids.length;a++)for(let b=a;b<ids.length;b++)duels.push(simulateDuel(project,ids[a],ids[b],{...options,field}));
 const ranking=ids.map(wid=>{const matches=duels.filter(d=>d.a!==d.b&&(d.a===wid||d.b===wid)),wins=matches.filter(d=>d.a===wid&&d.winner==='a'||d.b===wid&&d.winner==='b').length,draws=matches.filter(d=>d.winner==='draw').length;return {wid,wins,draws,losses:matches.length-wins-draws};});
 return {pve,duels,ranking,skills:inspectBalanceSkills(project,options),warnings:ranking.filter(r=>r.wins>=20||r.losses>=20).map(r=>`${WEAPONS[r.wid].name}: ${r.wins} thắng / ${r.losses} thua — cần kiểm tra thêm`)};
}
