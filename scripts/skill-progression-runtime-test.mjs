import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
const grad={addColorStop(){}};
const ctx=new Proxy({}, {get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createRadialGradient'||k==='createLinearGradient'?()=>grad:k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),math=Object.create(Math);math.random=()=>.5;
const env=vm.createContext({console,Math:math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class {},setTimeout,clearTimeout});
const cache=new Map();
function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const get=f=>cache.get(path.resolve('src/'+f+'.js')).namespace;
const S=get('state'),D=get('data'),P=get('skillProgression'),L=get('skillLoadout'),E=get('elementSystem');
const cfg=P.defaultSkillProgression(),draft=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')).draft;
let cast=0;
for(const wid of Object.keys(D.WEAPONS)){
 const p=S.createDefaultProfile({name:'Study runtime',weapon:wid});
 Object.defineProperties(p,{_studioSandbox:{value:true},_skillProgression:{value:cfg},_elementRules:{value:draft.elements||E.defaultElementRules()}});
 const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
 w.resize();w.loadZone('tea',true);w.studioCombat=get('studioCombatModel').getCombat(draft);
 assert.equal(L.skillAtSlot(p,3),null);assert.equal(L.skillAtSlot(p,4),null);
 w.player.mp=99999;w.useSkill(5);assert.equal(p.weaponId,p.dualWeapons[1]);assert.equal(w._elementCastSerial,1);
 w.switchDualSlot('weapon');p.realmIdx=14;p.mastery[wid].level=12;p.lingGen=E.weaponElement(wid,p._elementRules);p.lingGenSecondary=E.FIVE.find(x=>x!==p.lingGen);
 const state=P.studyState(p);state.kills[wid]=10000;
 for(const skill of P.studySkills(p,wid)){
  const a=P.studyStatus(p,skill,wid);assert(a.eligible,skill.id);
  if(a.manual){state.pages[skill.id]=a.r.pages;assert(P.learnStudy(p,wid,skill.id).ok);}
  assert(L.assignDualSkill(p,1,skill.id,0),skill.id);
  w.player.castLock=0;w.clearSkillCooldowns();w.player.mp=100000;w.player.hp=S.computeStats(p).maxHp*.6;
  const serial=w._elementCastSerial;
  w.useSkill(0);assert.equal(w._elementCastSerial,serial+1,skill.id);
  assert(w.getSkillCooldown(skill.id)>0);assert(w.player.mp<100000);
  if(skill.weaponId)cast++;
 }
 S.saveProfile(p);
}
assert.equal(cast,26);assert.equal(storage.size,0);
console.log('PASS GameWorld: 26 new + 130 stock casts, starter slots, actual weapon switch, learned checks, MP/CD and sandbox save isolation.');
