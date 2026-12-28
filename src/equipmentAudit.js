import {WEAPONS,rollGear} from './data.js';
import {WEAPON_AFFIX_PRIORITIES} from './gearStats.js';
import {EQUIPMENT_SLOTS,SET_SLOTS,rarityCap,runtimeEquipmentRules,pickStandardSetId,validateEquipmentRules} from './equipmentSystem.js';
import {defaultWeaponLoot,eligibleWeaponTemplates,rollWeaponLoot,normalizeWeaponPity,validateWeaponLoot} from './weaponLoot.js';
import {createDefaultProfile,normalizeLoadedProfile,computeStats,equipFromBag,unequipToBag,gearEligible,calcGearCompare,switchActiveWeaponSlot} from './state.js';
import {normalizeDualSkillConfig,swapDualWeaponsConfig,replaceDualWeapon} from './skillLoadout.js';
import {equippedWeaponAppearance} from './weaponAppearance.js';
import {computeGearSetBonuses} from './gameplayDepth.js';
import {seededRandom} from './studioLabModel.js';
import {makeBalanceFighter,simulatePve,simulateDuel} from './weaponBalanceLab.js';
import {weaponElement,defaultElementRules} from './elementSystem.js';

export function runEquipmentAudit(project,{realm=8,enhance=10,rootKind='single',duels=true}={}){
 const ids=Object.keys(WEAPONS),cfg=project.equipment||runtimeEquipmentRules(),loot=cfg.weaponLoot||defaultWeaponLoot(),checks=[],rows=[],matches=[];
 const check=(label,fn)=>{try{const value=fn();if(value===false)throw Error('FAIL');checks.push({label,ok:true});}catch(e){checks.push({label,ok:false,reason:e.message});}};
 const profile=(wid,other='blade')=>{const p=createDefaultProfile({weapon:wid,weapon2:wid===other?'sword':other});p.realmIdx=14;return p;};
 const fail=msg=>{throw Error(msg);};
 check('117 weapon templates / 9 rarities',()=>validateWeaponLoot(loot).length===0&&validateEquipmentRules(cfg).length===0);
 check('Legacy save, empty offhand and slot enhancement',()=>{
  const p=profile('sword');delete p.gearBalanceVersion;p.slotEnhance.weapon2=23;p.slotEnhance.weapon=35;
  const original=p.equipment.weapon.uid,cp=computeStats(p).cp,s=normalizeLoadedProfile(JSON.parse(JSON.stringify(p)));
  if(!s||computeStats(s).cp!==cp||s.equipment.weapon.uid!==original)fail('Legacy CP/UID');
  const uid=s.equipment.weapon2.uid;if(!unequipToBag(s,'weapon2').ok)fail('Unequip');
  for(let i=0;i<3;i++){switchActiveWeaponSlot(s);normalizeDualSkillConfig(s);}
  const saved=normalizeLoadedProfile(JSON.parse(JSON.stringify(s)));
  return !saved.equipment.weapon2&&saved.bag.filter(i=>i.uid===uid).length===1&&saved.slotEnhance.weapon2===23;
 });
 check('Song Binh swap, replacement and real item identity',()=>{
  const p=profile('sword');const a=p.equipment.weapon.uid,b=p.equipment.weapon2.uid;p.slotEnhance.weapon=20;p.slotEnhance.weapon2=10;
  swapDualWeaponsConfig(p);
  if(p.equipment.weapon.uid!==b||p.equipment.weapon2.uid!==a||p.slotEnhance.weapon!==20||p.slotEnhance.weapon2!==10)fail('Swap');
  if(replaceDualWeapon(p,1,'bow').ok)fail('Free replacement');
  const g=rollGear(8,2,{template:loot.templates.hunt_bow_2});p.bag.unshift(g);
  return replaceDualWeapon(p,1,'bow').ok&&p.equipment.weapon.uid===g.uid&&p.bag.filter(i=>i.uid===b).length===1;
 });
 check('Offhand requirement and CP comparison',()=>{
  const p=profile('sword');const g=rollGear(8,2,{template:loot.templates.hunt_blade_2});g.requiredWeapon='blade';g.requiredElem=WEAPONS.blade.elem;p.bag.push(g);
  const cmp=calcGearCompare(p,g);return gearEligible(p,g)&&cmp.targetSlot==='weapon2'&&equipFromBag(p,g.uid)&&computeStats(p).cp===cmp.nextCp;
 });
 check('Pity retained across save, separate realms and sources',()=>{
  const p=profile('sword'),ctx={realm:8,source:'boss'},saved=normalizeLoadedProfile(JSON.parse(JSON.stringify({...p,weaponDropPity:{'boss|8':loot.pity.boss-1,'normal|8':2}})));
  const counter=normalizeWeaponPity(saved.weaponDropPity);return !!rollWeaponLoot(loot,ctx,['sword'],counter,()=>.999)&&counter['boss|8']===0&&counter['normal|8']===2;
 });
 check('Rarity gates / all schools / both slots / appearance (234 cases)',()=>{
  for(const wid of ids)for(let r=0;r<9;r++){
   const t=loot.templates['hunt_'+wid+'_'+r];for(const off of [false,true]){
    const p=off?profile(wid==='sword'?'blade':'sword',wid):profile(wid),g=rollGear(10,r,{template:t,rng:seededRandom(101+r)});
    p.bag.push(g);if(!gearEligible(p,g)||!equipFromBag(p,g.uid)||p.equipment[off?'weapon2':'weapon']?.uid!==g.uid||equippedWeaponAppearance(p,wid)?.rank!==r)fail(t.id);
    if(t.minRealm>0){p.realmIdx=t.minRealm-1;if(gearEligible(p,g))fail('Realm '+t.id);}
   }
  }return true;
 });
 check('Six elemental sets 2/4/6 pieces',()=>{
  for(const id of Object.keys(cfg.sets)){
   const p=profile('sword');p._studioSandbox=true;p._equipmentRules=cfg;
   for(const [i,slot] of SET_SLOTS.entries()){p.equipment[slot]=rollGear(10,4,{slot,setId:id});if(i%2===1&&!computeGearSetBonuses(p).active.some(x=>x.name===cfg.sets[id].name&&x.tier===i+1))fail(id);}
  }return true;
 });
 check('Chaos gear restricted to late realms and weapon drop gates',()=>{
  for(let i=0;i<100;i++)if(pickStandardSetId(4,true,seededRandom(i),7)==='di')return false;
  for(let r=0;r<15;r++)for(const source of ['normal','elite','boss','dungeon','worldboss','apex'])if(eligibleWeaponTemplates(loot,{realm:r,source}).some(t=>t.rarity>rarityCap(r)||t.minRealm>r))return false;return true;
 });
 const builds={},rarity=rarityCap(realm),elements=project.elements||defaultElementRules();
 for(const wid of ids){
  const other=wid==='blade'?'sword':'blade',equipment={},slotEnhance={},rng=seededRandom(116),root=weaponElement(wid,elements),setId=cfg.sets[root]?root:'kim';
  for(const slot of EQUIPMENT_SLOTS){const w=slot==='weapon'?wid:slot==='weapon2'?other:null;equipment[slot]=rollGear(realm+1,rarity,{slot,weaponType:w,template:w?loot.templates['hunt_'+w+'_'+rarity]:undefined,setId:SET_SLOTS.includes(slot)?setId:undefined,rng});if(slot==='weapon2'){equipment[slot].slot='weapon2';}slotEnhance[slot]=enhance;}
  builds[wid]={equipment,slotEnhance};
  const opts={realm,mastery:12,rootKind,root:['kim','moc','thuy','hoa','tho'].includes(root)?root:'kim',secondary:root==='thuy'?'moc':'thuy',gear:builds[wid]};
  const f=makeBalanceFighter({...project,equipment:cfg},wid,realm,12,opts.rootKind,opts.root,opts.secondary,opts.gear),pve=simulatePve({...project,equipment:cfg},wid,opts);
  rows.push({wid,priority:WEAPON_AFFIX_PRIORITIES[wid],cp:f.st.cp,hp:f.st.maxHp,dps:pve.dps,wins:0,losses:0,draws:0,root:opts.root});
 }
 if(duels)for(const field of ['close','mobile'])for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=rows[i],b=rows[j],d=simulateDuel({...project,equipment:cfg},a.wid,b.wid,{realm,mastery:12,rootKind,root:a.root,secondary:a.root==='thuy'?'moc':'thuy',opponentRoot:b.root,opponentSecondary:b.root==='thuy'?'moc':'thuy',gear:builds[a.wid],opponentGear:builds[b.wid],field});matches.push(d);
  if(d.winner==='draw'){a.draws++;b.draws++;}else if(d.winner==='a'){a.wins++;b.losses++;}else{b.wins++;a.losses++;}
 }
 check('13 equal-tier builds: finite positive CP, HP and DPS',()=>rows.length===13&&rows.every(r=>[r.cp,r.hp,r.dps].every(n=>Number.isFinite(n)&&n>0)));
 return {checks,rows,matches,realm,rarity,enhance,rootKind,warnings:rows.filter(r=>r.wins>=20||r.losses>=20).map(r=>r.wid)};
}
