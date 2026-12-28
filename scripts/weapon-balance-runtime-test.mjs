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
const S=get('state'),D=get('data'),B=get('weaponBalance'),cfg=B.defaultWeaponBalance();
const draft=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')).draft;
const C=get('studioCombatModel');
let count=0;
for(const [wid,weapon] of Object.entries(D.WEAPONS)){
 const p=S.createDefaultProfile({name:'Balance runtime',weapon:wid});
 Object.defineProperty(p,'_studioSandbox',{value:true});
 Object.defineProperty(p,'_weaponBalance',{value:cfg});
 p.realmIdx=14;p.mastery[wid].level=12;
 const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
 w.resize();w.loadZone('tea',true);w.enemies=[];w.studioCombat=C.getCombat(draft);const st=S.computeStats(p);
 for(let i=0;i<weapon.skills.length;i++){
  const s=weapon.skills[i],scaled=B.balancedSkill(p,C.resolveLegacySkill(w.studioCombat,wid,s));
  w.player.castLock=0;w.clearSkillCooldowns();w.player.mp=100000;w.player.hp=st.maxHp*.5;
  const serial=w._elementCastSerial||0;
  w.useSkill(i);
  assert.equal(w._elementCastSerial,serial+1,wid+' '+s.id);
  assert.equal(w.getSkillCooldown(s.id),Number((scaled.cd*st.cdMult).toFixed(2)));
  assert.equal(w.player.mp,100000-scaled.mp);
  count++;
 }
 w.arenaMatch={rival:{weapon:'bow'}};
 const enemy={name:'Training rival',kind:'test',x:w.player.x+20,y:w.player.y,maxHp:100000,hp:100000,dead:false};
 w.combo=0;w.damageEnemy(enemy,1e9,{...st,crit:0},false);
 assert.equal(enemy.maxHp-enemy.hp,14000);
 w.player.hp=st.maxHp;w.player.invuln=0;w.player.defeatTimer=0;
 w.playerDamage(1e9,{...st,dodge:0},'',enemy);
 assert.equal(st.maxHp-w.player.hp,Math.round(st.maxHp*cfg.pvp.maxHit));
 w.player.castLock=0;w.clearSkillCooldowns();w.player.mp=100000;
 w.useSkill(0);assert.equal(w.player.castLock,cfg.pvp.castGap);
 S.saveProfile(p);
}
assert.equal(count,130);assert.equal(storage.size,0);
console.log('PASS: all 130 skill casts in real GameWorld; MP, cooldown, 13 PvP gap and incoming/outgoing hit caps; no save writes.');
