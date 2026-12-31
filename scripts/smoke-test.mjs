import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
const grad={addColorStop(){}};
const ctx=new Proxy({}, {get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createRadialGradient'||k==='createLinearGradient'?()=>grad:k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map();
const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class {},setTimeout,clearTimeout});
const cache=new Map();
function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js'); await entry.link((specifier,parent)=>mod(path.resolve(path.dirname(parent.identifier),specifier.split('?')[0]))); await entry.evaluate();
const data=cache.get(path.resolve('src/data.js')).namespace;
const state=cache.get(path.resolve('src/state.js')).namespace;
const p=state.createDefaultProfile({name:'Tester'});
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
w.resize();w.update(.05);w.render();assert.equal(w.zone.id,'village');
{
 const qaProfile=state.createDefaultProfile({name:'Thử cân bằng local'});
 Object.defineProperty(qaProfile,'_studioSandbox',{value:true});
 const qa=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:qaProfile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
 for(const map of ['tea','bronzeCourt']){
  w.loadZone(map,true);qa.loadZone(map,true);
  assert.equal(qa.enemies.length,w.enemies.length);
  for(const [i,old] of w.enemies.entries()){
   const mob=qa.enemies[i];
   assert.equal(mob.id,old.id);
   assert.equal(mob.xp,old.xp);
   assert.equal(mob.jade,old.jade);
   assert.ok(old.boss?mob.atk===old.atk:mob.atk<old.atk);
   assert.ok(!old.boss&&map==='bronzeCourt'?mob.maxHp<old.maxHp:mob.maxHp===old.maxHp);
  }
  const rule=qa.localMapDifficulty;
  const hooks=cache.get(path.resolve('src/localMapDifficulty.js')).namespace;
  const others=qa.enemies.filter(e=>!e.boss).slice(0,rule.concurrent+1);
  assert(hooks.mayStartLocalMonsterCast(qa,others.at(-1),qa.time));
  hooks.noteLocalMonsterCast(qa,others[0]);
  assert(!hooks.mayStartLocalMonsterCast(qa,others.at(-1),qa.time));
  for(const mob of others.slice(0,-1))mob.cast={};
  assert(!hooks.mayStartLocalMonsterCast(qa,others.at(-1),qa.time+1));
 }
 qa.loadZone('pine',true);
 assert.equal(qa.localMapDifficulty,null);
 w.loadZone('village',true);
}
{
 const {x,y}=w.player;
 const startTime=w.time;
 w.spawnRing(x,y,'#fff',-10);
 w.spawnRing(x,y,'#fff',44);
 const ring=w.effects.at(-1);
 assert.equal(ring.radius,44);
 assert(!w.effects.some(fx=>fx.type==='ring'&&fx.radius<0));
 w.update(-2);
 assert.equal(w.time,startTime);
 assert.equal(ring.life,.34);
 // Mô phỏng vòng có tuổi thọ bất thường ngay trước khung đầu.
 ring.life=2;
 w.effects.push({...ring,radius:-74.6779});
 const arc=ctx.arc;
 ctx.arc=(px,py,r)=>{
  assert.ok(Number.isFinite(r)&&r>=0,'Canvas không được nhận bán kính âm hoặc NaN');
 };
 try{w.render();}finally{ctx.arc=arc;w.effects.length=0;}
}
for(const id of ['frost','ember']){w.loadZone(id,true);assert(w.enemies.some(e=>e.boss));assert(w.enemies.some(e=>e.variant));w.render();for(const portal of w.zone.portals)assert(data.ZONES[portal.target]);}
w.startDungeon(); assert.equal(w.zone.id,'swordTomb');assert.equal(w.trial.mode,'dungeon');assert.equal(p.zoneId,'village');
const initialJade=p.jade;
const initialNguyenBao=p.nguyenBao||0;
for(let wave=0;wave<3;wave++){
 assert.equal(w.trial.wave,wave);
 for(let step=0;step<12&&w.enemies.some(e=>!e.dead);step++){
  for(const e of w.enemies.slice())if(!e.dead)w.damageEnemy(e,999999,state.computeStats(p),true);
  w.update(.05);
 }
 if(wave<2){for(let i=0;i<40;i++)w.update(.05);assert.equal(w.trial.wave,wave+1);assert(w.enemies.some(e=>!e.dead));}
}
assert.equal(w.trial,null);assert.equal(p.jade,initialJade);assert.equal(p.nguyenBao,initialNguyenBao+160);assert.equal(p.dungeonClears,1);
assert.equal(p.chronicle.weekly.progress.dungeon,1);assert.equal(Object.keys(p.chronicle.codex).length,0,'trial kills must not enter wild bestiary');
w.startDungeon();const e=w.enemies[0];w.player.x=e.x+20;w.player.y=e.y;w.update(.05);assert(e.cast);let hp=w.player.hp;w.player.invuln=2;for(let i=0;i<12;i++)w.update(.05);assert(w.player.hp>=hp);w.render();
w.returnToVillage();assert.equal(w.zone.id,'village');assert.equal(w.combo,0);assert.equal(w.drops.length,0);
console.log('PASS: zone loads, new map links, render fallback, dungeon waves, rewards, dodge invulnerability, return to village');
const navMod=cache.get(path.resolve('src/navigation.js')).namespace;
const nav=new navMod.Navigator({w:600,h:600},[{x:300,y:300,r:75},{x:300,y:190,r:46}]);
const route=nav.plan({x:100,y:300},{x:500,y:300});assert(route.length>1);let pos={x:100,y:300};for(const pt of route){assert(nav.clear(pos,pt));pos=pt;}
w.loadZone('pine',true);
// Hardcore ×3 balance: auto-hunt smoke test runs with a Trúc Cơ cultivator so it tests AI/combat flow
const savedAutoRealm=p.realmIdx;p.realmIdx=4;w.player.hp=state.computeStats(p).maxHp;w.player.mp=state.computeStats(p).maxMp;
w.toggleAutoHunt(true);
const before=p.kills;
let maxUpdate=0;let stagnant=0;let prev={x:w.player.x,y:w.player.y};
for(let i=0;i<2400;i++){let t=Date.now();w.update(.05);maxUpdate=Math.max(maxUpdate,Date.now()-t);if(i%100===0){if(Math.hypot(w.player.x-prev.x,w.player.y-prev.y)<20)stagnant++;prev={x:w.player.x,y:w.player.y};}}
p.realmIdx=savedAutoRealm;
assert(p.kills>before,'auto hunter should kill mobs');
assert(Object.values(p.chronicle.codex).some(r=>r.kills>0),'actual world kills should fill bestiary');
assert(p.chronicle.weekly.progress.kills>0,'actual world kills should fill weekly progress');
console.log('PASS: obstacle route, 120s auto-hunt, '+(p.kills-before)+' kills; longest update '+maxUpdate+'ms');
assert.equal(data.MOUNTS.length,10);
const swords=cache.get(path.resolve('src/flightSwords.js')).namespace;
const old=state.createDefaultProfile();old.mounts={unlocked:['fox'],equipped:'fox',mounted:true,levels:{fox:4}};
assert.equal(swords.flightSpec(old.mounts.equipped).shape,'jade');
const oldStats=state.computeStats(old);old.mounts.mounted=false;assert(oldStats.moveSpd>state.computeStats(old).moveSpd);
w.returnToVillage();w.toggleAutoHunt(false);w.profile.jade=2000000;
for(const sword of data.MOUNTS){
  assert(state.unlockOrEquipMount(w.profile,sword.id).ok);
  assert(state.upgradeMount(w.profile,sword.id).ok);
  assert.equal(w.profile.mounts.equipped,sword.id);
  w.keys.add('KeyD');w.update(.05);w.render();w.keys.clear();
}
w.toggleMount();assert.equal(w.profile.mounts.mounted,false);
// Verify x40 economy/stat tuples and the sixth mount's existing saved ID.
const legacyTuples=[['fox',1400,34,180,14,.5],['wolf',3200,46,360,28,1.5],['qilin',6400,60,720,58,3],['dragon',12000,78,1350,105,5.5],['solar',20800,93,1900,148,7],['void',32000,106,2600,195,9]];
for(const [id,cost,spd,hp,atk,crit] of legacyTuples){const m=data.MOUNTS.find(m=>m.id===id);assert.equal(m.cost,cost);assert.equal(m.spd,spd);assert.equal(m.hp,hp);assert.equal(m.atk,atk);assert.equal(m.crit,crit);}
const legacyMount=state.createDefaultProfile();legacyMount.mounts={unlocked:['void'],equipped:'void',mounted:true,levels:{void:9}};state.saveProfile(legacyMount);const reloaded=state.loadProfile();assert.equal(reloaded.mounts.equipped,'void');assert.equal(reloaded.mounts.levels.void,9);assert.equal(reloaded.mounts.unlocked.length,1);
const atlasIds=Object.keys(swords.FLIGHT_SWORDS);assert.deepEqual(atlasIds,Array.from(data.MOUNTS,m=>m.id));
const assets='assets/flight-swords-v38';
const checkPng=(file,width,height)=>{const png=fs.readFileSync(file);assert.equal(png.readUInt32BE(16),width);assert.equal(png.readUInt32BE(20),height);assert.equal(png[25],6);};
for(const name of ['flight-icons-5x2','flight-vfx-5x2','flight-effects-5x2'])checkPng(`${assets}/${name}.png`,240,96);
for(let i=0;i<atlasIds.length;i++){const id=atlasIds[i],r=swords.flightAtlasRect(id,240,96);assert.equal(r.x,(i%5)*48);assert.equal(r.y,Math.floor(i/5)*48);assert.equal(r.w,48);assert.equal(r.h,48);checkPng(`${assets}/icons/${id}.png`,48,48);checkPng(`${assets}/effects/${id}.png`,48,48);}
const trailBudget=[];for(let i=0;i<40;i++)swords.enqueueFlightTrail(trailBudget,swords.makeFlightTrail('quynguyen',0,0,0,520,10,i,true));assert.equal(trailBudget.length,swords.MAX_FLIGHT_TRAILS);assert(trailBudget.every(t=>t.tier===3));
const scaleCalls=[],directionCtx=new Proxy(ctx,{get(t,k){if(k==='scale')return (x,y)=>scaleCalls.push([x,y]);return t[k];}});
for(const id of atlasIds){for(const angle of [0,Math.PI,Math.PI/2,-Math.PI/2]){swords.drawFlyingSword(directionCtx,id,3,true,angle,10);swords.drawFlightTrail(ctx,swords.makeFlightTrail(id,0,0,angle,520,10,1,true));}}assert(scaleCalls.every(([,y])=>y>=0));assert(scaleCalls.some(([x])=>x<0));
console.log('PASS: ten flight swords, six legacy stats/IDs and save retained, exact RGBA atlas grid, trail budget, X-mirror, unlock/upgrade/flight render');

// 3.9: ten wings, legacy identity and stats, separate point-filtered sprites.
const wingFX=cache.get(path.resolve('src/wingVfx.js')).namespace;
const wingIds=Object.keys(wingFX.WING_SPECS);
assert.equal(data.WINGS.length,10);
assert.deepEqual(wingIds,Array.from(data.WINGS,m=>m.id));
const legacyWings=[['feather',1600,16,220,18,1],['frost',3400,20,480,40,2.5],['thunder',5200,24,680,60,4],['flame',7000,28,950,85,5],['void',8800,30,1150,110,5.5],['celestial',12800,36,1700,145,8]];
assert.deepEqual(Array.from(data.WINGS.slice(0,6),v=>[v.id,v.cost,v.spd,v.hp,v.atk,v.crit]),legacyWings);
const wingProfile=state.createDefaultProfile({name:'Wing Tester'});
wingProfile.wings={unlocked:['feather','frost'],equipped:'frost',levels:{feather:3,frost:7}};
state.saveProfile(wingProfile);
const wingSaved=state.loadProfile();
assert.equal(wingSaved.wings.equipped,'frost');assert.equal(wingSaved.wings.levels.frost,7);assert.equal(wingSaved.wings.levels.feather,3);
assert.equal(wingSaved.wings.unlocked.length,2);
wingSaved.jade=2000000;wingSaved.items.feather=1000;
const wingWorld=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:wingSaved,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
const wingAssets='assets/wings-v39';
for(const name of ['wing-icons-5x2','wing-effects-5x2','wing-vfx-5x2'])checkPng(`${wingAssets}/${name}.png`,320,128);
const wingBudget=[];
for(let i=0;i<wingIds.length;i++){
 const id=wingIds[i],r=wingFX.wingAtlasRect(id);
 assert.equal(r.x,i%5*64);assert.equal(r.y,Math.floor(i/5)*64);assert.equal(r.width,64);assert.equal(r.height,64);
 checkPng(`${wingAssets}/icons/${id}.png`,64,64);checkPng(`${wingAssets}/effects/${id}.png`,64,64);
 assert(state.unlockOrEquipWing(wingSaved,id).ok);
 assert.equal(wingSaved.wings.equipped,id);
 while((wingSaved.wings.levels[id]||1)<10)assert(state.upgradeWing(wingSaved,id).ok);
 assert(!state.upgradeWing(wingSaved,id).ok);
 for(const kind of ['fly','dash','attack','ultimate','upgrade']){
    wingFX.enqueueWingPulse(wingBudget,wingFX.makeWingPulse(id,0,0,0,kind,10));
    wingWorld.emitWingPulse(kind);wingFX.drawWingPulse(ctx,wingBudget.at(-1));
 }
 for(const dir of ['left','right','up','down'])wingFX.drawWingVisual(ctx,id,3,true,dir,10,{dash:true,attacking:1,ultimate:true});
 wingWorld.update(.05);wingWorld.render();
}
assert.equal(wingBudget.length,wingFX.MAX_WING_PULSES);assert(wingWorld.effects.filter(f=>f.type==='wingPulse').length<=wingFX.MAX_WING_PULSES);
assert.equal(new Set(wingIds.map(id=>wingFX.WING_SPECS[id].shape)).size,10);
assert(wingFX.wingPose(2,true,'down',10,{ultimate:true}).scale>wingFX.wingPose(2,false,'down',1).scale);
console.log('PASS: ten wings, six legacy stats and saved levels, unlock and upgrade to Lv10, exact RGBA sprite grids, distinct VFX, bounded pulses and four directions');

// 3.9.1 — render-only labels stay outside the actor silhouette, HUD and one another.
const labelFX=cache.get(path.resolve('src/fieldLabels.js')).namespace;
for(const [width,height] of [[720,1280],[360,640]]){
 const zoom=.76,camera={x:0,y:0},vw=width/zoom,vh=height/zoom,player={x:vw/2,y:vh/2};
 const options={camera,width:vw,height:vh,zoom,player,wing:true,mount:true,insets:{top:height*.22,bottom:height*.27}};
 const labels=[{kind:'player',text:'Player',x:player.x,y:player.y+29+21/zoom,priority:100},
  {kind:'boss',text:'Boss Lv.12',x:player.x,y:player.y-42,priority:80,bar:{fraction:.6,color:'#ffb055'}},
  ...Array.from({length:12},(_,i)=>({kind:i%2?'pickup':'ground-loot',loot:true,text:'Loot '+i,x:player.x+(i%2?1:-1)*(vw*.35),y:player.y-40+i*17,priority:i%2?65:30}))];
 const placed=labelFX.layoutFieldLabels(ctx,labels,options);
 assert.equal(placed.filter(l=>l.loot).length,labelFX.MAX_LOOT_LABELS);
 assert(placed.some(l=>l.kind==='player'));assert(placed.some(l=>l.kind==='boss'));
 const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const body={x:player.x-67,y:player.y-94,w:134,h:123};
 for(let i=0;i<placed.length;i++){
  const r=placed[i].rect;
  assert(!intersects(r,body));
  assert(r.y>=options.insets.top/zoom&&r.y+r.h<=vh-options.insets.bottom/zoom);
  for(let j=0;j<i;j++)assert(!intersects(r,placed[j].rect));
 }
 labelFX.drawFieldLabels(ctx,placed,zoom);
}
assert.equal(feedbackNumberCheck(),true);
function feedbackNumberCheck(){
 const fmt=cache.get(path.resolve('src/progressionFeedback.js')).namespace.formatNumber;
 return fmt(1566224)==='1.57M'&&fmt(1200000)==='1.20M'&&fmt(9999)==='9,999';
}
console.log('PASS: 720x1280 and 360x640 field label bounds, HUD insets, silhouette collision, label overlap, four-loot render budget and compact Tu Vi numbers');

// 3.9.2: actual PNG icons and isolated HUD fixture.
const hudArt='assets/ui/hud-v392';
checkPng(hudArt+'/hud-actions-4x2.png',192,96);
for(const name of ['meditate','fly','town','auto-heal','view','sound','mute','admin']) checkPng(hudArt+'/'+name+'.png',48,48);
const hudHtml=fs.readFileSync('index.html','utf8');
for(const id of ['btn-meditate','btn-toggle-mount','btn-return-town','btn-hud-auto-pot','btn-hud-menu','hud-weather-icon','hud-jade-pill','btn-quest-collapse','mini-canvas']) {assert.equal(hudHtml.split('id="'+id+'"').length-1,1,id);}
for(const name of ['meditate','fly','town']) assert(hudHtml.includes(hudArt+'/'+name+'.png'));
const hudPreview=fs.readFileSync('hud-preview.html','utf8');assert(hudPreview.includes('scripts/hud-preview.js'));assert(!hudPreview.includes('src/main.js'));
assert(!/localStorage|sessionStorage|saveProfile|loadProfile|GameWorld/.test(fs.readFileSync('scripts/hud-preview.js','utf8')));
console.log('PASS: eight 48x48 RGBA HUD icons, unique action and header controls, save-free HUD preview');

w.returnToVillage(); w.canvas.getBoundingClientRect=()=>({left:20,top:30,width:420,height:800});
w.setDisplayMode('wide');assert(w.zoom<1);assert(w.viewW>420);
const tx=w.camera.x+180/w.zoom,ty=w.camera.y+380/w.zoom;
w.handleTapCanvas(200,410);
assert(w.moveTarget && Math.abs(w.moveTarget.x-tx)<1 && Math.abs(w.moveTarget.y-ty)<1);
w.setDisplayMode('near');assert.equal(w.zoom,1);w.render();
w.setDisplayMode('landscape');w.startDungeon();assert(w.viewW<=w.zone.w+1);assert(w.viewH<=w.zone.h+1);w.render();
console.log('PASS: camera modes, screen-to-world pointer conversion and small-map viewport bounds');
const follow=cache.get(path.resolve('src/sprites.js')).namespace.weaponFollowPose;
const base={scale:2,facing:1,dirMode:'right',walkPhase:2,isMoving:true,aimAngle:0,attacking:0,weaponSide:-1,rideX:0,rideY:0,bob:0};
w.returnToVillage();
for(const id of Object.keys(data.WEAPONS)){
  p.weaponId=id;
  const rest=follow(id,base),strike=follow(id,{...base,attacking:.5});
  assert(rest.x<0&&strike.x>0&&Number.isFinite(rest.y));
  assert.equal(follow(id,{...base,rideY:-30}).y,rest.y-30);
  w.player.atkAnim=.5;w.update(.05);w.render();w.player.atkAnim=0;w.render();
}
console.log('PASS: all weapon types, rear follower, attack extension, mounted offset and rendering');
const {sheathedWeaponPose,shouldStowWeapon,drawSheathedWeapon}=cache.get(path.resolve('src/sprites.js')).namespace;
assert(shouldStowWeapon(w.zone),'village stows weapons');
assert(shouldStowWeapon(data.ZONES.trang_vien),'estate stows weapons');
assert(!shouldStowWeapon(data.ZONES.pine),'combat map keeps follower');
assert(!shouldStowWeapon(w.zone,true),'active combat can draw weapon');
assert(!shouldStowWeapon({safe:true,instance:true}),'combat instance never stows');
assert(!shouldStowWeapon({isSafeZone:true,arena:true}),'arena never stows');
const carryScales=[],carryCalls=[];
const carryCtx=new Proxy({},{
 get(o,k){if(k==='scale')return (x,y)=>carryScales.push([x,y]);if(k==='fillRect'||k==='drawImage')return (...args)=>carryCalls.push([k,...args]);if(k==='createRadialGradient')throw Error('stowed weapon must not glow');return ()=>{};},
 set(){return true;}
});
for(const id of Object.keys(data.WEAPONS)){
 const right=sheathedWeaponPose(id,{...base,dirMode:'right',facing:1});
 const left=sheathedWeaponPose(id,{...base,dirMode:'left',facing:-1});
 assert(right.x<0&&left.x===-right.x&&right.y===left.y&&right.flipX===-left.flipX);
 assert(Math.abs(right.x)<=22&&right.size<=56);
 assert.equal(sheathedWeaponPose(id,{...base,walkPhase:99}).x,right.x);
 assert.equal(sheathedWeaponPose(id,{...base,rideY:-30}).y,right.y-30);
 assert.equal(sheathedWeaponPose(id,{...base,dirMode:'up'}).layer,'front');
 assert.equal(sheathedWeaponPose(id,{...base,dirMode:'down'}).layer,'back');
 drawSheathedWeapon(carryCtx,id,{...base,weaponLevel:10});
 p.weaponId=id;w.player.atkAnim=0;w.render();
}
assert(carryCalls.length>0&&carryScales.every(([,y])=>y>0),'render 13 carried weapons without Y flip');
w.loadZone('trang_vien',true);assert(shouldStowWeapon(w.zone));w.render();
w.loadZone('pine',true);assert(!shouldStowWeapon(w.zone));w.render();
w.returnToVillage();
console.log('PASS: safe-zone shoulder carry for all 13 weapon types, X-mirror, normal combat follower, estate and city return');

w.returnToVillage();w.loadZone('pine',true);w.toggleAutoHunt(false);
const originalRealm=p.realmIdx;
const advanced=cache.get(path.resolve('src/advancedSkills.js')).namespace;
const origin={x:500,y:500};
w.player.x=origin.x;w.player.y=origin.y;
const testEnemy={id:'test-advanced',x:580,y:500,hp:99999999,dead:false,slowTimer:0};
w.enemies=[testEnemy];w.targetEnemyId=testEnemy.id;
p.realmIdx=0;p.mastery.sword={level:1,hits:0};p.weaponId='sword';
w.player.mp=1000;w.player.castLock=0;w.clearSkillCooldowns();
w.useSkill(4);assert.equal(w.player.mp,1000);assert.equal(w.skillCooldownAt(4),0);
p.mastery.sword.level=4;assert(data.skillUnlocked(p,data.WEAPONS.sword.skills[4]));
p.realmIdx=8;
for(const [id,weapon] of Object.entries(data.WEAPONS)){
  assert.equal(weapon.skills.length,10);p.weaponId=id;
  for(let slot=4;slot<6;slot++){
    const skill=weapon.skills[slot];const stats=state.computeStats(p);
    assert(data.skillUnlocked(p,skill,id));
    w.player.hp=stats.maxHp*.5;w.player.mp=stats.maxMp;w.player.castLock=0;w.clearSkillCooldowns();w.player.invuln=0;
    const hp=testEnemy.hp,mp=w.player.mp;
    w.useSkill(slot);
    assert(testEnemy.hp<hp,id+' '+slot+' damages target');
    assert.equal(w.player.mp,mp-skill.mp);
    assert(w.skillCooldownAt(slot)>0);
    if(skill.guard)assert(w.player.invuln>0);
    if(skill.healPct||skill.leech)assert(w.player.hp>stats.maxHp*.5);
    assert(w.effects.some(f=>f.type==='advancedSkill'&&f.weapon===id));
    w.render();
    const cd=w.skillCooldownAt(slot);w.update(.05);assert(w.skillCooldownAt(slot)<cd);
  }
}
p.realmIdx=originalRealm;
console.log('PASS: 26 advanced skills, mastery/realm unlock, damage/utility, MP, cooldowns and render');
const frontier=cache.get(path.resolve('src/frontier.js')).namespace;
const art=cache.get(path.resolve('src/frontierArt.js')).namespace;
assert.equal(frontier.FRONTIER.length,8);assert.equal(Object.keys(frontier.FRONTIER_ART).length,32);
w.toggleAutoHunt(false);
for(const region of frontier.FRONTIER){
 const z=data.ZONES[region.id];assert(z.frontier);assert(z.spawns.length>=4);assert.equal(z.spawns.filter(s=>s.boss).length,1);
 for(const pt of z.portals){assert(data.ZONES[pt.target].portals.some(q=>q.target===z.id));assert(pt.tx>0&&pt.tx<data.ZONES[pt.target].w);}
 w.loadZone(z.id,true);w.render();assert.equal(w.zoneBgCanvas.width,Math.round(z.w*Math.min(1,2048/Math.max(z.w,z.h))));assert(w.obstacles.length>15);
 assert(w.enemies.length>=63);assert(new Set(w.enemies.map(e=>e.kind)).size>=4);
 for(const sp of z.spawns.filter(s=>!s.extraVariety)){const spr=art.frontierSprite(sp.kind,1);assert.equal(spr.width,96);assert(spr!==art.frontierSprite(sp.kind,0));}
 const first=w.enemies[0], role=frontier.ROLE_STATS[first.role];assert(role);
 w.player.x=first.x+Math.min(role.range-2,38);w.player.y=first.y;w.player.hp=99999;w.player.defeatTimer=0;w.player.invuln=10;w.update(.05);
 assert(first.cast||first.moving,'new enemy combat triggered');
 const n=p.beastKills?.[first.kind]||0;w.damageEnemy(first,999999,state.computeStats(p),true);assert.equal(p.beastKills[first.kind],n+1);
 assert(p.unlockedMaps.includes(z.id));
}
w.returnToVillage();
console.log('PASS: 8 unique maps, 32 species, 8 bosses, reciprocal portals, terrain, animated sprite frames, combat and bestiary persistence');
w.loadZone('dewGrove',true);p.realmIdx=12;p.weaponId='sword';w.player.hp=state.computeStats(p).maxHp;w.player.mp=state.computeStats(p).maxMp;
w.toggleAutoHunt(true);const frontierKills=p.kills;
for(let i=0;i<1200;i++)w.update(.05);
assert(p.kills>frontierKills,'auto hunt on new terrain');
w.toggleAutoHunt(false);w.returnToVillage();
console.log('PASS: auto-hunt on new frontier terrain, '+(p.kills-frontierKills)+' kills in 60s');
const atlasModule=mod('src/atlas.js');await atlasModule.link((specifier,parent)=>mod(path.resolve(path.dirname(parent.identifier),specifier.split('?')[0])));await atlasModule.evaluate();
const atlas=atlasModule.namespace;
const mortal=Object.values(data.ZONES).filter(z=>!z.instance&&!z.frontier&&!z.spirit&&!z.demon);
assert.equal(mortal.length,17);
let coords=new Set(mortal.map(z=>JSON.stringify(atlas.atlasCoordinates(z.id))));assert.equal(coords.size,17);
let paths=atlas.atlasRoutes(mortal);
for(const e of paths){assert(mortal.some(z=>z.id===e.from&&z.portals.some(p=>p.target===e.to))||mortal.some(z=>z.id===e.to&&z.portals.some(p=>p.target===e.from)));assert(atlas.atlasRoutePath(e.from,e.to).startsWith('M '));}
w.returnToVillage();
let markup=atlas.mortalAtlasMarkup(mortal,p,w,state.getActiveQuest(p));assert.equal((markup.match(/data-atlas-select=/g)||[]).length,34);assert(markup.includes('id="atlas-travel"'));assert(markup.includes('Đang ở đây'));
const nn=atlas.atlasNeighbors(mortal,'village');assert(nn.has('tea')&&nn.has('pine')&&nn.has('marsh'));
console.log('PASS: 17 atlas destinations, portal route data, list/map parity, position and travel card');
const vfx=cache.get(path.resolve('src/skillVfx.js')).namespace;
w.returnToVillage();p.realmIdx=10;
let tested=0;
for(const weapon of Object.values(data.WEAPONS)){
 p.weaponId=weapon.id;p.mastery[weapon.id]={level:12,hits:0};
 for(let i=0;i<weapon.skills.length;i++){
  w.effects=[];w.player.castLock=0;w.clearSkillCooldowns();w.player.mp=99999;w.player.defeatTimer=0;
  w.useSkill(i);
  if(weapon.skills[i].id==='fa4'){
   const fan=w.effects.find(e=>e.type==='flowerFanCast');
   assert(fan&&fan.radius===weapon.skills[i].radius);
   for(const t of [.12,.35,.58,.82]){fan.life=fan.maxLife*(1-t);w.render();}
   tested++;
   continue;
  }
  const fx=w.effects.find(e=>e.type==='signatureSkill'||e.type==='advancedSkill');
  assert(fx,'missing VFX '+weapon.id+' '+i);assert.equal(fx.weapon,weapon.id);assert(fx.maxLife>0);
  for(const t of [.12,.35,.58,.82]){fx.life=fx.maxLife*(1-t);vfx.drawSkillVfx(ctx,fx,'ground');vfx.drawSkillVfx(ctx,fx,'front');}
  w.render();tested++;
 }
 vfx.drawStyledProjectile(ctx,{weaponId:weapon.id,x:200,y:100,angle:1,isSkill:true});
}
assert.equal(tested,130);
console.log('PASS: all 130 real skill casts, four animation stages, 13 projectile styles');

let legends=0;for(const weapon of Object.values(data.WEAPONS)){
 const ultimate=weapon.skills[9];p.weaponId=weapon.id;p.realmIdx=9;p.mastery[weapon.id]={level:12,hits:0};assert(!data.skillUnlocked(p,ultimate));p.realmIdx=10;p.mastery[weapon.id].level=11;assert(!data.skillUnlocked(p,ultimate));p.mastery[weapon.id].level=12;assert(data.skillUnlocked(p,ultimate));
 for(let slot=6;slot<10;slot++){const sk=weapon.skills[slot];assert.equal(sk.legend,slot-5);assert(sk.mp>0&&sk.cd>=30&&sk.rank);w.player.castLock=0;w.clearSkillCooldowns();w.player.mp=99999;w.effects=[];w.useSkill(slot);const fx=w.effects.find(e=>e.legend===slot-5);assert(fx&&fx.maxLife>=2);assert(w.skillCooldownAt(slot)>0);for(const t of [.1,.26,.47,.65,.81,.95]){fx.life=fx.maxLife*(1-t);vfx.drawSkillVfx(ctx,fx,'ground');vfx.drawSkillVfx(ctx,fx,'front');}legends++;}
}assert.equal(legends,52);console.log('PASS: 52 legend skills, 4 levels, final realm AND mastery gate, 6 choreography phases and cooldowns');
const adv=cache.get(path.resolve('src/advancedSkills.js')).namespace;
w.returnToVillage();p.realmIdx=10;p.weaponId='sword';p.mastery.sword={level:12,hits:0};w.player.x=400;w.player.y=400;w.player.castLock=0;w.player.mp=99999;w.clearSkillCooldowns();
const legendEnemy={id:'legend-test',x:470,y:400,hp:99999999,dead:false,slowTimer:0};
w.enemies=[legendEnemy];w.targetEnemyId=legendEnemy.id;
const hp0=legendEnemy.hp;w.useSkill(9);const hp1=legendEnemy.hp;assert(hp1<hp0);assert.equal(w.legendHits.length,2);
adv.tickLegendHits(w,.9);const hp2=legendEnemy.hp;assert(hp2<hp1);assert.equal(w.legendHits.length,1);
adv.tickLegendHits(w,.8);assert(legendEnemy.hp<hp2);assert.equal(w.legendHits.length,0);
w.player.castLock=0;w.clearSkillCooldowns();w.player.mp=99999;w.useSkill(9);assert(w.legendHits.length===2);w.returnToVillage();assert.equal(w.legendHits.length,0);
console.log('PASS: real three-hit ultimate, delayed damage, map transfer cancellation');
const settlement=cache.get(path.resolve('src/settlementArt.js')).namespace;
for(const id of ['city','town']){
 const z=data.ZONES[id];assert(settlement.isSettlement(z));assert.equal(z.baseMap,id);w.loadZone(id,true);w.render();
 assert.equal(w.zoneBgCanvas.width,z.w);assert.equal(w.zoneBgCanvas.height,z.h);assert(w.obstacles.length>20);
 const nav=new navMod.Navigator(z,w.obstacles);
 for(const target of [...z.npcs,...z.portals,...z.props.filter(q=>q.kind==='herb'||q.kind==='portal')]){
   const route=nav.plan(z.spawn,target);assert(route.length,id+' path '+(target.label||target.name||target.kind));
 }
}
w.returnToVillage();
console.log('PASS: unique settlement maps, full-canvas build and routes to all service NPCs, herbs and gates');
for(const id of ['city','town']){
 const z=data.ZONES[id],colliders=settlement.settlementObstacles(z,true);
 const nav=new navMod.Navigator(z,colliders);
 for(const target of [...z.npcs,...z.portals,...z.props.filter(q=>q.kind==='herb'||q.kind==='portal')]){
  const route=nav.plan(z.spawn,target);assert(route.length,id+' illustrated path '+(target.label||target.name||target.kind));
 }
 for(const region of Object.values(data.ZONES))for(const pt of region.portals||[])if(pt.target===id){const route=nav.plan({x:pt.tx,y:pt.ty},z.spawn);assert(route.length,id+' incoming from '+region.id);}
}
console.log('PASS: illustrated collision silhouettes and all incoming travel positions');
const visual=cache.get(path.resolve('src/frontierVisuals.js')).namespace;
const assetsModule=cache.get(path.resolve('src/assets.js')).namespace;
const generatedAssets=assetsModule.gameAssets;
for(const id of Object.keys(visual.FRONTIER_LOOKS)){
 const z=data.ZONES[id],obstacles=visual.illustratedFrontierObstacles(z),nav=new navMod.Navigator(z,obstacles);
 assert(obstacles.length>20);
 for(const target of [...z.portals,...z.props,{x:z.w*.5,y:z.h*.25}])assert(nav.plan(z.spawn,target).length,id+' illustrated navigation');
 generatedAssets.frontierMaps[id]={width:768,height:896};
 for(const sp of z.spawns)generatedAssets.frontierBeasts[sp.kind]={width:96,height:96};
 w.loadZone(id,true);w.render();assert.equal(w.zoneBgArt,'landscape');assert(w.enemies.length>=63);
 const designed=cache.get(path.resolve('src/seamlessTerrain.js')).namespace.landscapeLayout(w.zone,data.ZONES);
 assert.equal(w.obstacles.length,designed.obstacles.length);
 for(const target of [...z.portals,...z.props,designed.arena])assert(new navMod.Navigator(z,w.obstacles).plan(z.spawn,target).length,id+' seamless navigation');
 for(const sp of z.spawns)assert.equal(art.frontierSprite(sp.kind),generatedAssets.frontierBeasts[sp.kind]);
 visual.drawFrontierAmbience(ctx,z,3,{x:0,y:0},w.zone.w,w.zone.h);
}
w.loadZone('dewGrove',true);p.realmIdx=12;p.weaponId='sword';w.player.hp=state.computeStats(p).maxHp;w.player.mp=state.computeStats(p).maxMp;w.toggleAutoHunt(true);const illustratedKills=p.kills;
for(let i=0;i<1200;i++)w.update(.05);
assert(p.kills>illustratedKills,'auto hunt on illustrated terrain');
w.toggleAutoHunt(false);w.returnToVillage();
console.log('PASS: 8 illustrated backgrounds, 32 sprite lookups, portal/herb/boss routes, auto-hunt '+(p.kills-illustratedKills)+' kills in 60s');
for(const id of Object.keys(visual.FRONTIER_LOOKS)){
 w.loadZone(id,true);
 const nav=new navMod.Navigator(w.zone,w.obstacles);
 const inaccessible=w.enemies.filter(e=>!nav.plan(w.zone.spawn,{x:e.x,y:e.y}).length);
 assert(inaccessible.length<8,id+' should keep most mobs accessible: '+inaccessible.length);
}
w.returnToVillage();
console.log('PASS: monster home positions remain navigable on all 8 new terrain masks');

const wardrobeMod=mod('src/wardrobe.js');
await wardrobeMod.link((specifier,parent)=>mod(path.resolve(path.dirname(parent.identifier),specifier)));
await wardrobeMod.evaluate();
const wardrobe=wardrobeMod.namespace,wp=state.createDefaultProfile({name:'<Tester>'});
const worn=wp.equipment.weapon, countBefore=wp.bag.length;
wp.bagCapacity=countBefore;
assert.equal(state.unequipToBag(wp,'weapon').ok,false);
assert.equal(wp.equipment.weapon,worn);
wp.bagCapacity=60;
assert.equal(state.unequipToBag(wp,'weapon').ok,true);
assert.equal(wp.equipment.weapon,null);
assert.equal(wp.bag.length,countBefore+1);
assert.equal(state.equipFromBag(wp,worn.uid),true);
assert.equal(wp.equipment.weapon,worn);
assert.equal(wp.bag.length,countBefore);
const panel=wardrobe.wardrobePanel(wp,state.computeStats(wp),'eq:weapon',null);
assert.equal((panel.match(/class="wardrobe-gear /g)||[]).length,8);
assert.equal((panel.match(/class="dual-wep-slot /g)||[]).length,2);
assert(panel.includes('data-bkey="eq:weapon"'));
assert(panel.includes('data-bkey="eq:weapon2"'));
assert(panel.includes('data-empty-slot="head"'));
assert(panel.includes('&lt;Tester&gt;'));
const bagHtml=wardrobe.wardrobeMarkup({p:wp,st:state.computeStats(wp),sel:null,slotFilter:'head',cat:'equip',sortBy:'rarity',search:'',filtered:[],cap:60,totalUsed:2,stackCount:4,emptyCellsCount:20,detailHtml:'',pf:'all'});
assert.equal((bagHtml.match(/class="bag-slot empty"/g)||[]).length,20);
assert(bagHtml.includes('b-clear-slot'));
assert(!bagHtml.includes('id="bag-search"'));
assert(!bagHtml.includes('id="bag-sort"'));
assert(!bagHtml.includes('id="bag-element"'));
wardrobe.drawWardrobeAvatar(canvas(),wp);
console.log('PASS: ten gear slots, separate inventory, empty-slot filtering, safe equip/unequip and full-bag protection');

const spirit=cache.get(path.resolve('src/spiritRealm.js')).namespace;
const spiritCombat=cache.get(path.resolve('src/spiritCombat.js')).namespace;
assert.equal(spirit.SPIRIT_REALM.length,5);
assert.equal(Object.keys(spirit.SPIRIT_ART).length,25);
assert.equal(data.REALMS.length,15);
const images=new Set(),patterns=new Set();
for(const zspec of spirit.SPIRIT_REALM){
 const z=data.ZONES[zspec.id];assert(z.spirit&&z.frontier);assert(z.spawns.length>=5);assert.equal(z.spawns.filter(s=>s.boss).length,1);
 assert(z.portals.every(pt=>data.ZONES[pt.target]));
 for(const pt of z.portals){if(z.id==='nineHeavens'&&pt.target==='heavenIsle')continue;assert(data.ZONES[pt.target].portals.some(b=>b.target===z.id),'reciprocal portal '+z.id);}
 const obstacles=art.frontierObstacles(z);const nav=new navMod.Navigator(z,obstacles);assert(obstacles.length>20);
 const preview=art.frontierPreview(z);assert.equal(preview.width,700);assert.equal(preview.height,800);images.add(preview);
 for(const target of [...z.portals,...z.props,{x:z.w*.5,y:z.h*.25}])assert(nav.plan(z.spawn,target).length,z.id+' reachable target');
 for(const origin of Object.values(data.ZONES))for(const pt of origin.portals||[])if(pt.target===z.id)assert(nav.plan({x:pt.tx,y:pt.ty},z.spawn).length,z.id+' incoming gate');
 w.loadZone(z.id,true);w.render();assert(w.enemies.length>=70);assert.equal(w._mapSubTab,'spirit');
 for(const sp of z.spawns.filter(s=>!s.extraVariety)){const a=art.frontierSprite(sp.kind,0),b=art.frontierSprite(sp.kind,1),c=art.frontierSprite(sp.kind,2);assert.equal(a.width,128);assert.equal(a.height,128);assert(a!==b&&b!==c);}
 const boss=w.enemies.find(e=>e.boss);w.player.x=boss.x+75;w.player.y=boss.y;
 const cast=spiritCombat.spiritBossCast(z,boss,w.player,{x:w.player.x,y:w.player.y,total:1.1,left:1.1,radius:66,power:1.5});
 assert(cast.zones.length>=4&&spiritCombat.threatHits(cast,w.player.x,w.player.y));assert(!spiritCombat.threatHits(cast,50,2300));patterns.add(cast.spiritStyle);boss.cast=cast;w.render();
 boss.cast=null;const prior=p.beastKills?.[boss.kind]||0;const s=state.computeStats(p);w.damageEnemy(boss,boss.maxHp*5,s,true);assert(boss.dead);assert.equal(p.beastKills[boss.kind],prior+1);assert(w.drops.some(d=>d.itemId==='sand'));assert(w.drops.some(d=>d.itemId==='iron'));
}
assert.equal(images.size,5);assert.equal(patterns.size,5);
w.loadZone('heavenIsle',true);p.realmIdx=0;w.player.hp=state.computeStats(p).maxHp;const arrivalHp=w.player.hp;w.toggleAutoHunt(false);
for(let i=0;i<250;i++)w.update(.05);
assert(w._spiritArrival&&w.player.hp>=arrivalHp,'low-realm visitor can idle safely at entry');
w.player.x+=200;w.update(.05);assert.equal(w._spiritArrival,null,'ward expires outside arrival radius');
w.loadZone('heavenIsle',true);w.useSkill(0);assert.equal(w._spiritArrival,null,'casting cancels ward');
w.loadZone('heavenIsle',true);p.realmIdx=14;p.weaponId='sword';w.player.hp=state.computeStats(p).maxHp;w.player.mp=state.computeStats(p).maxMp;w.toggleAutoHunt(true);const spiritKills=p.kills;
for(let i=0;i<1200;i++)w.update(.05);
assert(p.kills>spiritKills,'high-realm auto-hunt');w.toggleAutoHunt(false);w.returnToVillage();
console.log('PASS: 5 Spirit Realm maps, 25 species, 75 frames, 5 unique boss casts, high realms, reciprocal route, first-kill rewards, auto-hunt '+(p.kills-spiritKills)+' kills in 60s');

const mythic=cache.get(path.resolve('src/mythicVfx.js')).namespace;
assert.equal(Object.keys(mythic.MYTHIC_SCHOOLS).length,13);
const spiritTypes=new Set(),spiritModes=new Set(),spiritPalettes=new Set();let mythicCount=0;
for(const weapon of Object.values(data.WEAPONS))for(const [i,skill] of weapon.skills.entries()){
 const fx=vfx.makeSkillVfx({weapon:weapon.id,skill,slot:i,sourceX:130,sourceY:180,x:280,y:240,angle:0.63,points:[{x:280,y:240},{x:330,y:270}],seed:42,advanced:skill.type==='advanced'});
 const spec=mythic.spiritSpec(fx);
 if(i<4){assert.equal(spec,null);continue;}
 assert(spec);mythicCount++;spiritTypes.add(spec.kind);spiritModes.add(spec.mode);spiritPalettes.add(spec.p.base);
 // Each full life cycle uses the same painter as the world and the preview.
 for(const t of [.035,.15,.27,.42,.55,.75,.94]){
  fx.life=fx.maxLife*(1-t);assert.equal(mythic.drawMythicVfx(ctx,fx,t),true);
  mythic.drawMythicImpacts(ctx,fx,t);vfx.drawSkillVfx(ctx,fx,'ground');vfx.drawSkillVfx(ctx,fx,'front');
 }
}
assert.equal(mythicCount,78);assert.equal(spiritTypes.size,2);assert.equal(spiritPalettes.size,13);
assert(spiritModes.has('rush')&&spiritModes.has('chain')&&spiritModes.has('orbit')&&spiritModes.has('guardian')&&spiritModes.has('descent'));
const budget={effects:[]};
for(let i=0;i<7;i++)vfx.enqueueSkillVfx(budget,vfx.makeSkillVfx({weapon:'sword',skill:data.WEAPONS.sword.skills[4],slot:4,sourceX:0,sourceY:0,x:100,y:100,advanced:true}));
assert.equal(budget.effects.filter(f=>mythic.spiritSpec(f)).length,3);
vfx.enqueueSkillVfx(budget,vfx.makeSkillVfx({weapon:'staff',skill:data.WEAPONS.staff.skills[8],slot:8,sourceX:0,sourceY:0,x:100,y:100,advanced:true}));
assert.equal(budget.effects.filter(f=>mythic.spiritSpec(f)).length,3);assert(budget.effects.some(f=>f.legend===3&&!f.mythicSuppressed));
console.log('PASS: 78 mythic skill effects, both animated spirit creatures, 13 school palettes, '+spiritModes.size+' choreographies, seven timing samples per effect');

const spriteAtlas=cache.get(path.resolve('src/mythicSprites.js')).namespace;
assert.equal(spriteAtlas.MYTHIC_ATLAS_LAYOUT.poses,8);
const png=fs.readFileSync('assets/mythic-atlas.png');assert.equal(png.readUInt32BE(16),1774);assert.equal(png.readUInt32BE(20),887);assert.equal(png[25],6);
const frames=new Set();for(const kind of ['dragon','phoenix'])for(let i=0;i<4;i++){const r=spriteAtlas.mythicFrameRect(kind,i);assert(r.x>=0&&r.y>=0&&r.x+r.w<=1774&&r.y+r.h<=887);assert(r.anchorX>0&&r.anchorX<1&&r.anchorY>0&&r.anchorY<1);frames.add(kind+':'+i);}
assert.equal(frames.size,8);assert.deepEqual(Array.from({length:6},(_,i)=>spriteAtlas.mythicFrameIndex(i/2.02+.01)),[0,1,2,3,2,1]);
console.log('PASS: illustrated PNG RGBA atlas, eight valid cells, six-step ping-pong animation and head anchors');

const adminModule=mod('src/adminTest.js');await adminModule.link((specifier,parent)=>mod(path.resolve(path.dirname(parent.identifier),specifier)));await adminModule.evaluate();const admin=adminModule.namespace;
state.saveProfile(p);const normalRaw=storage.get('vbvd_portrait_save_v1');
assert(!state.isAdminTestMode({hostname:'example.com',search:'?admin=1'}));assert(state.isAdminTestMode({hostname:'127.0.0.1',search:'?admin=1'}));
assert(!admin.applyAdminPatch(w,{maxSkills:true}),'admin commands disabled in normal save');
env.location={hostname:'127.0.0.1',search:'?admin=1'};assert(state.isAdminTestMode());
const testClone=state.loadProfile();assert.equal(testClone.name,p.name);
const tw=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:testClone,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
assert(admin.applyAdminPatch(tw,{maxSkills:true,jade:9999999,materials:true,unlockTravel:true,unlockFlight:true,zone:'heavenIsle'}));
assert.equal(tw.profile.realmIdx,data.REALMS.length-1);assert.equal(tw.profile.jade,9999999);assert.equal(tw.zone.id,'heavenIsle');
for(const weap of Object.values(data.WEAPONS))for(const skill of weap.skills){const old=tw.profile.weaponId;tw.profile.weaponId=weap.id;assert(data.skillUnlocked(tw.profile,skill));tw.profile.weaponId=old;}
assert(tw.profile.items.hpPot>=500);assert.equal(tw.profile.mounts.unlocked.length,data.MOUNTS.length);
tw.testOptions={god:true,energy:true,cooldowns:true};tw.player.hp=1;tw.player.mp=0;tw.skillCooldowns.s1=40;tw.update(.05);assert.equal(tw.player.hp,state.computeStats(tw.profile).maxHp);assert.equal(tw.player.mp,state.computeStats(tw.profile).maxMp);assert(Object.values(tw.skillCooldowns).every(x=>x===0));assert(tw.player.invuln>0);
assert.equal(storage.get('vbvd_portrait_save_v1'),normalRaw);assert(storage.get('vbvd_portrait_admin_test_v1'));
assert(state.resetAdminTestSave());assert(!storage.get('vbvd_portrait_admin_test_v1'));assert.equal(storage.get('vbvd_portrait_save_v1'),normalRaw);
env.location={hostname:'example.com',search:'?admin=1'};assert(!admin.applyAdminPatch(tw,{maxSkills:true}));delete env.location;
console.log('PASS: local-only admin console, separate save, max all 130 skills, resources, teleport, god/MP/CD toggles, reset without altering normal save');

const feedback=cache.get(path.resolve('src/progressionFeedback.js')).namespace,loadout=cache.get(path.resolve('src/skillLoadout.js')).namespace;
const fp=state.createDefaultProfile({name:'Feedback Tester'}),gq=new feedback.GearPromptQueue(fp);
const mk=(uid,slot,atk,extra={})=>({uid,slot,slotName:slot,name:uid,rarityIdx:2,rarityName:'Huyền',stats:{atk},enhance:0,...extra});
const headWeak=mk('head-a','head',10),headStrong=mk('head-b','head',55),boot=mk('boot-a','boots',30),invalid=mk('bad','body',999,{minRealm:12}),wrongSchool=mk('bad2','body',999,{requiredWeapon:'staff'});
fp.bag.push(headWeak,headStrong,boot,invalid,wrongSchool);gq.scan(fp,0,true);
assert.equal(gq.current(fp,0).uid,'head-b');assert.equal(gq.current(fp,0).queued,1);assert(!state.gearEligible(fp,invalid));assert(!state.equipFromBag(fp,wrongSchool.uid));
const beforeGearCP=state.computeStats(fp).cp;assert(gq.equip(fp,'head-b'));assert.equal(fp.equipment.head.uid,'head-b');assert(state.computeStats(fp).cp>beforeGearCP);
assert.equal(gq.current(fp,.2).uid,'boot-a');assert(gq.dismiss('boot-a'));assert.equal(gq.current(fp,.3),null);
const replacement=mk('head-c','head',90);fp.bag.push(replacement);gq.scan(fp,1,true);assert.equal(gq.current(fp,1).uid,'head-c');
const oldHead=fp.equipment.head;fp.bagCapacity=fp.bag.length;assert(gq.equip(fp,'head-c'));assert(fp.bag.some(i=>i.uid===oldHead.uid));assert.equal(fp.bag.length,fp.bagCapacity);gq.scan(fp,1.2,true);assert.equal(gq.current(fp,1.2),null);
const timed=mk('body-a','body',12);fp.bag.push(timed);gq.scan(fp,2,true);assert(gq.current(fp,2));assert.equal(gq.current(fp,7.1),null);
fp.equipPromptAutoDismiss=false;fp.bag.push(mk('back-a','back',11));gq.scan(fp,8,true);assert(gq.current(fp,8));assert(gq.current(fp,20));
const queued=mk('new-weapon','weapon',999);fp.bag.push(queued);gq.scan(fp,20,true);fp.bag=fp.bag.filter(i=>i.uid!==queued.uid);gq.dismiss('back-a');assert.equal(gq.current(fp,21),null);
console.log('PASS: valid gear gate, empty slot, strongest item per slot, queue, full-bag swap, worn gear ignored, dismiss, expiry, stale item removal');

const cpTrack=new feedback.CombatPowerTracker(100);
assert.equal(cpTrack.observe(110,0),null);assert.equal(cpTrack.observe(125,.2),null);assert.equal(cpTrack.observe(124,.3),null);const gain=cpTrack.observe(124,.65);assert.equal(gain.from,100);assert.equal(gain.to,124);assert.equal(gain.delta,24);assert.equal(cpTrack.observe(124,1),null);assert.equal(cpTrack.observe(130,1.1),null);assert.equal(cpTrack.observe(104,1.2),null);assert.equal(cpTrack.observe(104,2),null);
const seenPower=[];const fw=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:fp,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){},onPowerGain:e=>seenPower.push(e)});
fp.temper.swordBone+=1;fw.update(.05);fp.temper.swordBone+=2;for(let i=0;i<14;i++)fw.update(.05);assert.equal(seenPower.length,1);assert(seenPower[0].delta>0);assert(fw.texts.some(t=>t.powerGain));fw.render();
console.log('PASS: debounced net CP increase, no duplicates on flat/decrease, actual world VFX/text callback');

const lp=state.createDefaultProfile({name:'Loadout Tester'}),lw=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:lp,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
assert.equal(loadout.skillAtSlot(lp,0).id,'s1');assert(!loadout.assignSkill(lp,'sword','staff-legend-1',0));assert(!loadout.assignSkill(lp,'sword','sword-legend-4',0));
lp.realmIdx=14;lp.mastery.sword.level=12;lw.player.mp=99999;lw.useSkill(0);const cooldown=lw.getSkillCooldown('s1');assert(cooldown>0);assert(loadout.assignSkill(lp,'sword','s1',7));assert.equal(loadout.skillAtSlot(lp,7).id,'s1');assert.notEqual(loadout.skillAtSlot(lp,0).id,'s1');assert.equal(lw.skillCooldownAt(7),cooldown);assert.equal(new Set(loadout.skillSlots(lp).filter(Boolean)).size,10);
lw.player.castLock=0;const mp0=lw.player.mp;lw.useSkill(7);assert.equal(lw.player.mp,mp0);lp.weaponId='staff';assert.notEqual(loadout.skillAtSlot(lp,7)?.id,'s1');lw.update(.05);lp.weaponId='sword';assert(lw.skillCooldownAt(7)>0&&lw.skillCooldownAt(7)<cooldown);
assert(loadout.removeSkill(lp,'sword',7));assert.equal(loadout.skillAtSlot(lp,7),null);assert(loadout.assignSkill(lp,'sword','s1',4));assert(lw.skillCooldownAt(4)>0);
lw.player.stunTimer=1;lw.player.castLock=0;lw.player.mp=99999;lw.useSkill(1);assert.equal(lw.player.mp,99999);lw.player.stunTimer=0;
state.saveProfile(lp);const lp2=state.loadProfile();assert.equal(loadout.skillAtSlot(lp2,4).id,'s1');assert.equal(loadout.skillAtSlot(lp2,7),null);lp2.skillLoadouts.sword=['s1','s1','st1',null];loadout.normalizeSkillLoadouts(lp2);assert.equal(loadout.skillAtSlot(lp2,0).id,'s1');assert.equal(loadout.skillAtSlot(lp2,1),null);assert.equal(loadout.skillAtSlot(lp2,2),null);
console.log('PASS: 10-slot per-weapon config, learned/weapon guards, swap without duplicates, cooldown follows skillId through move/remove/reassign/weapon switch, CC and saved migration');

// 3.7: all endgame quests are tied to actual boss spawns; progress and rewards occur once.
const forge=cache.get(path.resolve('src/weaponLevels.js')).namespace;
const qp=state.createDefaultProfile({name:'Endgame Tester'});
qp.questIdx=7;
assert.equal(data.QUEST_CHAIN.length,25);assert.equal(state.getActiveQuest(qp).id,'q8');
for(const q of data.QUEST_CHAIN.slice(7)){
 assert(data.ZONES[q.targetZone].spawns.some(s=>s.kind===q.targetKind&&s.boss));
 assert.equal(state.advanceQuestProgress(qp,q.targetKind,'village'),null);
 const j=qp.jade,x=qp.xp;const result=state.advanceQuestProgress(qp,q.targetKind,q.targetZone);
 assert.equal(result.completed.id,q.id);assert.equal(qp.jade,j+q.rewardJade);assert.equal(qp.xp,x+q.rewardXp);
 assert.equal(state.advanceQuestProgress(qp,q.targetKind,q.targetZone),null);
}
assert.equal(state.getActiveQuest(qp),null);assert.equal(qp.items.frontierSeal,16);assert.equal(qp.items.spiritCore,20);assert.equal(qp.items.ascensionShard,9);
console.log('PASS: 25 story quests, all 18 frontier/spirit/expansion bosses, zone validation, progression, no duplicate rewards');

const rp=state.createDefaultProfile({name:'Forge Tester'});rp.mastery.sword.level=10;rp.nguyenBao=99999;rp.jade=123;
assert.equal(forge.getUnlockedWeaponLevel(rp,'sword'),5);assert(!forge.setActiveWeaponLevel(rp,'sword',6));
assert(!forge.forgeWeaponLevel(rp,'sword').ok);assert.equal(rp.nguyenBao,99999);assert.equal(rp.jade,123);
for(const id of Object.keys(forge.FORGE_MATERIALS))rp.items[id]=100;
for(let lv=6;lv<=10;lv++){
 const recipe=forge.getForgeStatus(rp,'sword');assert.equal(recipe.level,lv);const nb=rp.nguyenBao;
 assert(forge.forgeWeaponLevel(rp,'sword').ok);assert.equal(rp.nguyenBao,nb-recipe.jade);assert.equal(rp.jade,123);assert.equal(forge.getActiveWeaponLevel(rp,'sword'),lv);
 for(const m of recipe.materials)assert.equal(rp.items[m.id],m.have-m.need);
}
assert(!forge.forgeWeaponLevel(rp,'sword').ok);assert.equal(forge.getUnlockedWeaponLevel(rp,'staff'),1);assert(forge.setActiveWeaponLevel(rp,'sword',3));
state.saveProfile(rp);assert.equal(forge.getActiveWeaponLevel(state.loadProfile(),'sword'),3);assert.equal(forge.getUnlockedWeaponLevel(state.loadProfile(),'sword'),10);
const legacy=state.createDefaultProfile();delete legacy.weaponEvolution;legacy.mastery.sword.level=8;state.saveProfile(legacy);assert.equal(forge.getUnlockedWeaponLevel(state.loadProfile(),'sword'),8);
console.log('PASS: sequential Lv.6–10 forging, mastery/material gates, exact costs, school isolation, selection and old-save migration');

const ep=state.createDefaultProfile();ep.questIdx=7;ep.realmIdx=8;const ew=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:ep,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
assert(ew.startAutoQuest());assert.equal(ew.zone.id,'dewGrove');assert(ew.autoQuestMode);
ew.damageEnemy(ew.enemies.find(e=>e.boss),1e12,state.computeStats(ep),true);
assert.equal(ep.questIdx,8);assert.equal(ep.items.frontierSeal,2);assert(ew.drops.some(d=>d.itemId==='frontierSeal'));
for(let i=0;i<90;i++){ew.player.hp=999999;ew.player.invuln=5;ew.update(.05);}
assert.equal(ep.items.frontierSeal,4);assert(ew.autoTravel && ew.autoTravel.targetZone==='bambooHollow');
for(let i=0;i<1800&&ew.zone.id!=='bambooHollow';i++){ew.player.hp=999999;ew.player.invuln=5;ew.update(.05);}
assert.equal(ew.zone.id,'bambooHollow');ew.toggleAutoHunt(false);assert(!ew.autoQuestMode);
ew.damageEnemy(ew.enemies.find(e=>e.boss),1e12,state.computeStats(ep),true);assert.equal(ep.items.frontierSeal,6);ew.loadZone('saltDunes',true);assert.equal(ep.items.frontierSeal,8);
console.log('PASS: auto-quest travel, real boss defeat and automatic crafting loot pickup');

const kp=state.createDefaultProfile();kp.realmIdx=4;kp.xp=data.REALMS[4].xpCap;kp.items.breakthroughPill=1;
const kw=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:kp,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
kw.resize();kw.startBreakthrough();assert(kw.tribulation);assert.equal(kp.items.breakthroughPill,0);kw.loadZone('pine',true);assert.equal(kw.tribulation,null);assert.equal(kp.tribulationHistory.records[4].fails,1);assert.equal(kp.realmIdx,4);
kw.returnToVillage();kw.startBreakthrough();assert(kw.tribulation);
// Simulate repeated successful dodges, then allow every final warning to resolve.
for(let i=0;i<300&&kw.tribulation;i++){kw.player.invuln=2;kw.update(.05);}
assert.equal(kp.realmIdx,5);assert.equal(kp.tribulationHistory.records[4].clears,1);assert.equal(kp.tribulationHistory.records[4].best,3);assert(kp.forge.dust>0);assert.equal(kp.xp,0);
console.log('PASS: actual three-phase world tribulation, portal cancellation, successful survival, one-time forge reward and realm advance');

// 2-Currency Economy Verification (Linh Ngọc + Nguyên Bảo, merged Ngân Bảo)
const econP=state.createDefaultProfile({name:'Econ Tester'});
econP.jade=50; econP.nguyenBao=0;
const econW=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:econP,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
econW.loadZone('pine',true);
const mob=econW.enemies.find(e=>!e.boss);
assert(mob,'starter mob exists');
econW.damageEnemy(mob,999999,state.computeStats(econP),true);
for(let i=0;i<60;i++)econW.update(.05);
assert.equal(econP.jade,50,'monster drop must NOT grant Linh Ngọc');
assert(econW.drops.some(d=>d.kind==='nguyenBao')||econP.nguyenBao>0,'monster drop must grant Nguyên Bảo');
econP.nguyenBao=0;
const salItem={uid:'sal-test-1',slot:'boots',slotName:'Giày',name:'Giày Đỏ',rarityIdx:5,rarityName:'Đỏ',level:1,stats:{spd:10}};
econP.bag.push(salItem);
assert.equal(state.calcSalvageSilver(salItem),600);
assert.equal(state.salvageItem(econP,'sal-test-1'),600);
assert.equal(econP.nguyenBao,600);
econP.bag=[];
const wrongWep={uid:'wrong-wep-1',slot:'weapon',slotName:'Binh Khí',name:'Cung Khác Hệ',rarityIdx:2,rarityName:'Lam',level:1,weaponType:'bow',stats:{atk:10}};
econP.bag.push(wrongWep);
const wrongRes=state.salvageWrongClassWeapons(econP);
assert.equal(wrongRes.count,1);assert.equal(wrongRes.gain,40);assert.equal(econP.nguyenBao,640);
const enhRes=state.enhanceEquipped(econP,'weapon');
assert(enhRes.ok,'enhance should spend Nguyên Bảo');
assert(econP.nguyenBao<640,'enhance must deduct Nguyên Bảo');
assert.equal(econP.jade,50,'enhance must NOT deduct Linh Ngọc');
// Verify FEATURE_TEST_ARENA hides Võ đài thử chiêu while keeping Lôi Đài 1v1 untouched
assert.equal(data.FEATURE_TEST_ARENA,false,'FEATURE_TEST_ARENA should be disabled');
const previewMod=mod('src/skillPreview.js');await previewMod.link((specifier,parent)=>mod(path.resolve(path.dirname(parent.identifier),specifier)));await previewMod.evaluate();
assert.equal(previewMod.namespace.skillPreviewMarkup('sword'),'','skillPreviewMarkup must return empty when disabled');
// Verify legacy save with nganBao merges cleanly into nguyenBao on load
const legacySave=state.createDefaultProfile({name:'Legacy NB'});
legacySave.nganBao=200; legacySave.nguyenBao=100;
state.saveProfile(legacySave);
const migrated=state.loadProfile();
assert.equal(migrated.nguyenBao,300,'legacy nganBao must merge into nguyenBao');
assert.equal(migrated.nganBao,undefined,'nganBao field should be removed after migration');
const op=state.createDefaultProfile({name:'Event integration tester'});const ow=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:op,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
ow.loadZone('pine',true);const ot=Date.now();ow.gameOps={settings:{xpRate:150,jadeRate:120},events:[{id:'exp',type:'xp',enabled:true,start:ot-1000,end:ot+60000,multiplier:200},{id:'gold',type:'jade',enabled:true,start:ot-1000,end:ot+60000,multiplier:300}]};
const oe=ow.enemies.find(e=>!e.boss&&e.jade>0);const ox=op.xp;ow.damageEnemy(oe,1e12,state.computeStats(op),true);assert.equal(op.xp,ox+oe.xp*2);assert(ow.drops.some(d=>d.kind==='nguyenBao'&&d.amount===oe.jade*3),'world event gold rate must affect actual drop');
console.log('PASS: administrative event rates apply to actual wild XP and Nguyên Bảo drops, without stacking');
console.log('PASS: 2-currency overhaul (Linh Ngọc + Nguyên Bảo, mob/salvage/enhance/reforge/forge→Nguyên Bảo, legacy Ngân Bảo merged, mounts/wings ×40)');
// Real cast and loot integration for Tàng Kinh Các, not only catalog math.
const inherit=cache.get(path.resolve('src/inheritance.js')).namespace;
assert.equal(p.inheritance.daily.sources.includes('dungeon'),true,'clear grants a lineage seal');
const ip=state.createDefaultProfile({name:'Inheritance combat'});ip.realmIdx=8;ip.mastery.sword.level=12;ip.nguyenBao=20000;
const iw=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:ip,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
iw.loadZone('pine',true);const ib=iw.enemies.find(e=>e.boss);assert(ib);iw.damageEnemy(ib,1e12,state.computeStats(ip),true);assert.equal(ip.inheritance.fragments.sword,2);iw.damageEnemy(ib,1e12,state.computeStats(ip),true);assert.equal(ip.inheritance.fragments.sword,2);
ip.inheritance.fragments.sword=10;assert(inherit.combineManual(ip,'sword').ok);assert(inherit.learnManual(ip,'sword','slayer').ok);
const baseSkill=data.WEAPONS.sword.skills[6];iw.player.x=400;iw.player.y=400;
const ie1={...iw.enemies.find(e=>!e.dead),x:480,y:400,hp:1e9,dead:false,slowTimer:0};const ie2={...ie1,x:500,y:400};
iw.enemies=[ie1,ie2];let hits=[];iw.damageEnemy=(e,raw)=>hits.push({e,raw});
const cast=()=>{hits=[];iw.player.mp=99999;iw.player.castLock=0;iw.clearSkillCooldowns();iw.useSkill(6);assert(iw.getSkillCooldown(baseSkill.id)>0);return hits;};
assert.equal(cast().length,2);assert(Math.abs(hits[0].raw/hits[1].raw-1.05)<1e-8,'primary only bonus');
assert(inherit.changeManualBranch(ip,'sword','wave').ok);ie2.x=400+baseSkill.radius+5;assert.equal(cast().length,2,'range bonus reaches farther enemy');
assert(inherit.changeManualBranch(ip,'sword','frost').ok);ie1.slowTimer=0;cast();assert.equal(ie1.slowTimer,baseSkill.slow+.5,'frost applied on real cast');
console.log('PASS: actual boss fragment drop once, dungeon seal, evolved skill damage/range/slow and unchanged cooldown ID');
