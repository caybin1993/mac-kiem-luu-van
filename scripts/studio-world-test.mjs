import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx=new Proxy({}, {get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map();
const env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,URL,window:{devicePixelRatio:1},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class {},setTimeout,clearTimeout});
const cache=new Map();
function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file,initializeImportMeta(meta){meta.url='file:///'+file.replace(/\\/g,'/');}});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace;
const model=ns('studioWorldModel'),data=ns('data'),state=ns('state');
const p=model.emptyProject();for(const id of Object.keys(model.BASE))p.maps[id]=model.fromBase(id);
assert.equal(model.validateProject(p).errors.length,0);
assert.equal(Object.keys(p.maps).length,44);
for(const [id,z] of Object.entries(p.maps)){const x=model.buildRuntimeMap(z);assert.deepEqual(JSON.parse(JSON.stringify(x.spawns)),JSON.parse(JSON.stringify(model.BASE[id].spawns)));assert.equal(x.w,model.BASE[id].w);}
console.log('PASS Studio: all 44 legacy maps round-trip, exact runtime spawn stats (no double scale)');
const draft=model.emptyProject(),z=model.newMap('studio_test','Vân Mộc Cốc',1000,1000);z.isSafeZone=false;z.spawn={x:100,y:100};
z.portals.push({editorId:'gate1',x:100,y:210,target:'village',tx:900,ty:950,label:'Về làng'});
z.colliders.push({editorId:'wall1',shape:'rect',x1:300,y1:100,x2:350,y2:650,kind:'water',flyPassable:true},{editorId:'house1',shape:'rect',x1:600,y1:100,x2:650,y2:650,kind:'building',flyPassable:false});
z.decorations.push({editorId:'tree1',asset:'assets/props/pine.png',x:500,y:300,width:100,height:120,rotation:0,opacity:1,flipX:true,layer:'object',anchorX:.5,anchorY:1,tint:null});
const monster=model.BASE.pine.spawns[0];z.spawnRules.push({editorId:'sp1',monsterId:monster.catalogId,count:2,x:800,y:800,radius:10});
z.loot={map:[{itemId:'iron',chance:100,min:2,max:2}],monsters:{[monster.catalogId]:[{itemId:'sand',chance:100,min:3,max:3}]}};
draft.maps[z.id]=z;
assert.equal(model.validateProject(draft,new Set(['assets/props/pine.png'])).errors.length,0);
const rt=model.buildRuntimeMap(z);assert.equal(rt.spawns[0].hp,monster.hp);assert.equal(rt.spawns[0].atk,monster.atk);
const bad=model.copy(draft);bad.maps[z.id].loot.map[0].chance=100.1;assert(model.validateProject(bad).errors.length);
const duplicate=model.copy(draft);duplicate.maps[z.id].decorations[0].editorId='wall1';assert(model.validateProject(duplicate).errors.length);
const badGate=model.copy(draft);badGate.maps[z.id].portals[0].target='nonexistent';assert(model.validateProject(badGate).errors.length);
const garden=model.emptyProject();garden.maps.trang_vien=model.fromBase('trang_vien');garden.maps.trang_vien.portals=[];assert(model.validateProject(garden).errors.length);
assert.equal(model.rollStudioLoot(z.loot,monster.catalogId,()=>0)[0].itemId,'sand');assert.equal(model.rollStudioLoot(z.loot,'other',()=>0)[0].itemId,'iron');assert.equal(model.rollStudioLoot(null,'other'),null);
model.applyProject(draft);
const profile=state.createDefaultProfile({name:'StudioTest'});Object.defineProperty(profile,'_studioSandbox',{value:true});profile.zoneId=z.id;profile.mounts={unlocked:['fox'],equipped:'fox',mounted:false,levels:{fox:1}};
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});w.resize();w.render();
assert.equal(w.zone.id,z.id);assert.equal(w.enemies.length,2);assert(w.enemies.every(e=>e.maxHp===monster.hp&&Math.hypot(e.x-800,e.y-800)<=20));
assert(!w.terrainField('walk').clear({x:220,y:200},{x:400,y:200}));assert(w.terrainField('fly').clear({x:220,y:200},{x:400,y:200}));assert(!w.terrainField('fly').clear({x:550,y:200},{x:700,y:200}));
w.toggleMount();w.player.x=325;w.player.y=200;w.toggleMount();assert(w.terrainField('walk').free(w.player));
const e=w.enemies[0];w.damageEnemy(e,99999999,state.computeStats(profile),true);assert(w.drops.some(d=>d.itemId==='sand'&&d.amount===3));assert(!w.drops.some(d=>d.itemId==='iron'));
state.saveProfile(profile);assert.equal(storage.size,0);
Object.assign(w.player,{x:100,y:210,vx:0,vy:0});w.update(.01);assert.equal(w.zone.id,'village');
assert.equal(data.ZONES.trang_vien.portals[0].target,'village');
console.log('PASS Studio: custom map, actual GameWorld spawn positions, walk/fly collisions, safe landing, real loot precedence, portal travel, no player save');


const cm=ns('studioCombatModel'),cr=ns('studioCombatRuntime');
const cp=model.emptyProject();cp.combat=cm.emptyCombat();
const skill=cm.makeSkill('studio_fire');Object.assign(skill,{name:'Hỏa trận thử',owner:'both',shape:'circle',target:'target',radius:55,range:220,windup:.3,cooldown:1.2,mp:3,power:1.4});cp.combat.skills[skill.id]=skill;cp.combat.playerSkillIds=[skill.id];
const a=cm.makeAnimation('studio_idle','assets/monsters/dawn_seal_terrace_sheet.png');a.clips.move.frames=[1,2];a.clips.move.fps=5;cp.combat.animations[a.id]=a;
const m=cm.makeMonster('studio_boss',monster.catalogId);Object.assign(m,{hp:1234,atk:200,def:22,role:'boss',animationId:a.id,skillIds:[skill.id],phase2SkillIds:[skill.id],respawn:4});cp.combat.monsters[m.id]=m;
const arena=model.newMap('studio_test_combat','Đấu trường',1100,1100);arena.isSafeZone=false;arena.spawn={x:500,y:550};arena.spawnRules=[{editorId:'m1',monsterId:m.id,count:1,x:650,y:550,radius:0}];arena.loot={map:null,monsters:{[m.id]:[{itemId:'iron',chance:100,min:2,max:2}]}};cp.maps[arena.id]=arena;
assert.equal(model.validateProject(cp,new Set([a.asset])).errors.length,0);
const badSkill=model.copy(cp);badSkill.combat.skills[skill.id].shape='ring';badSkill.combat.skills[skill.id].innerRadius=100;assert(model.validateProject(badSkill).errors.length);
const badFrame=model.copy(cp);badFrame.combat.animations[a.id].clips.idle.frames=[16];assert(model.validateProject(badFrame).errors.length);
const badRef=model.copy(cp);delete badRef.combat.skills[skill.id];assert(model.validateProject(badRef).errors.length);
assert.equal(cm.animationFrame(a.clips.move,.25),2);assert.equal(cm.animationFrame(a.clips.move,.45),1);
for(const shape of ['circle','ring','cone','line']){const s={...skill,shape,target:'self',radius:100,innerRadius:30,length:150,width:50,angle:90},c=cm.makeCast(s,{x:0,y:0},{x:100,y:0});assert(cm.castHits(c,50,0));assert(!cm.castHits(c,300,0));if(shape==='ring')assert(!cm.castHits(c,0,0));if(shape==='cone'||shape==='line')assert(!cm.castHits(c,-50,0));}
model.applyProject(cp);w.loadZone(arena.id,true);w.studioCombat=cp.combat;const boss=w.enemies[0];assert.equal(boss.maxHp,1234);assert.equal(boss.atk,200);assert.equal(boss.def,22);assert.equal(boss.catalogId,m.id);
w.player.invuln=0;w.player.defeatTimer=0;w.player.hp=10000;w.player.x=500;w.player.y=550;boss.atkCd=0;let hit=0;const originalDamage=w.playerDamage.bind(w);w.playerDamage=(raw,st,label)=>{hit+=raw;return true;};const st=state.computeStats(profile);cr.tickStudioMonster(w,boss,.01,st);assert(boss.cast?.studio);assert.equal(hit,0);cr.tickStudioMonster(w,boss,.4,st);assert.equal(hit,280);assert(!boss.cast);boss.hp=400;boss.atkCd=0;w.time+=2;cr.tickStudioMonster(w,boss,.01,st);assert.equal(boss.phase,2);w.player.y=900;cr.tickStudioMonster(w,boss,.4,st);assert.equal(hit,280);w.playerDamage=originalDamage;
w.player.x=500;w.player.y=550;w.player.mp=100;w.player.defeatTimer=0;boss.hp=1234;const before=boss.hp;assert(cr.castStudioPlayerSkill(w,skill.id));assert.equal(w.player.mp,97);assert(!cr.castStudioPlayerSkill(w,skill.id));cr.tickStudioPlayer(w,.4,st);assert(boss.hp<before);w.render();if(!boss.dead)w.damageEnemy(boss,1e9,st,true);assert.equal(boss.respawn,4);assert(w.drops.some(d=>d.itemId==='iron'));state.saveProfile(profile);assert.equal(storage.size,0);
console.log('PASS Studio combat: custom monster exact stats, animation frame validation/loop, 4 attack shapes, windup, dodge, boss phase, player MP/cooldown/damage, respawn and real loot; no save');


const ct=ns('studioContentModel'),crt=ns('studioContentRuntime');
cp.content=ct.emptyContent();const content=cp.content;
const mat=ct.makeContent('items','studio_mineral');mat.name='Tinh Ngọc Thử';content.items[mat.id]=mat;
const pill=ct.makeContent('items','studio_medicine');Object.assign(pill,{type:'hp',value:25});content.items[pill.id]=pill;
const gear=ct.makeContent('items','studio_robe');Object.assign(gear,{type:'equipment',slot:'body',hp:130,atk:20});content.items[gear.id]=gear;
const recipe=ct.makeContent('recipes','studio_recipe');Object.assign(recipe,{ingredients:[{itemId:mat.id,amount:2}],outputId:pill.id,cost:5,success:100});content.recipes[recipe.id]=recipe;
const quest=ct.makeContent('quests','studio_kill');Object.assign(quest,{mapId:arena.id,targetId:m.id,goal:1,rewardXp:123,rewardGold:5,rewards:[{itemId:gear.id,amount:1}]});content.quests[quest.id]=quest;
const collect=ct.makeContent('quests','studio_collect');Object.assign(collect,{mapId:arena.id,objective:'collect',targetId:mat.id,goal:2,prerequisite:quest.id,rewardXp:1,rewardGold:0});content.quests[collect.id]=collect;
const visit=ct.makeContent('quests','studio_visit');Object.assign(visit,{mapId:arena.id,objective:'visit',targetId:'',goal:1,rewardXp:0,rewardGold:0});content.quests[visit.id]=visit;
const costume=ct.makeContent('costumes','studio_costume');costume.animationFront=a.id;content.costumes[costume.id]=costume;
const character=ct.makeContent('characters','studio_character');character.costumeId=costume.id;content.characters[character.id]=character;content.activeCharacterId=character.id;
const event=ct.makeContent('events','studio_event');Object.assign(event,{type:'xp',multiplier:200,start:Date.now()-1000,end:Date.now()+60000});content.events[event.id]=event;
const event2={...event,id:'studio_event2',multiplier:150};content.events[event2.id]=event2;
const lootEvent={...event,id:'studio_lootevent',type:'loot',multiplier:200};content.events[lootEvent.id]=lootEvent;
arena.loot.monsters[m.id]=[{itemId:mat.id,chance:100,min:2,max:2},{itemId:pill.id,chance:100,min:1,max:1},{itemId:gear.id,chance:100,min:1,max:1}];
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(cp,new Set([a.asset])).errors)),[]);
assert.equal(ct.contentRates(content).xp,2);assert.equal(ct.contentRates(content).loot,2);assert.equal(ct.contentRates(content,Date.now()+70000).xp,1);
assert.equal(ct.simulateLoot([{itemId:mat.id,chance:100,min:2,max:2}],100,()=>0)[0].mean,2);
const invalidContent=model.copy(cp);invalidContent.content.quests[quest.id].prerequisite=collect.id;assert(model.validateProject(invalidContent).errors.length);
const invalidLoot=model.copy(cp);invalidLoot.maps[arena.id].loot.monsters[m.id][2].max=2;assert(model.validateProject(invalidLoot).errors.length);
const invalidRecipe=model.copy(cp);invalidRecipe.content.recipes[recipe.id].ingredients[0].itemId='missing';assert(model.validateProject(invalidRecipe).errors.length);
model.applyProject(cp);w.loadZone(arena.id,true);w.studioContent=content;w.studioCharacter=crt.studioProfileConfig(content);assert(w.studioCharacter.costume.animationFront===a.id);
assert(crt.acceptStudioQuest(w,quest.id));assert(!crt.acceptStudioQuest(w,collect.id));assert(crt.acceptStudioQuest(w,visit.id));assert.equal(crt.questState(w,visit.id).state,'ready');assert(crt.claimStudioQuest(w,visit.id));assert(!crt.claimStudioQuest(w,visit.id));
const prevXp=profile.xp;w.damageEnemy(w.enemies[0],1e10,state.computeStats(profile),true);assert.equal(profile.xp-prevXp,m.xp*2);assert.equal(crt.questState(w,quest.id).state,'ready');assert(crt.claimStudioQuest(w,quest.id));assert(!crt.claimStudioQuest(w,quest.id));assert(crt.acceptStudioQuest(w,collect.id));
const materialDrop=w.drops.find(d=>d.itemId===mat.id);assert(materialDrop);w.collectDrop(materialDrop);assert.equal(crt.questState(w,collect.id).state,'ready');assert(crt.claimStudioQuest(w,collect.id));assert(w.drops.some(d=>d.gear?.studioItemId===gear.id));const g=profile.bag.find(g=>g.studioItemId===gear.id);assert(g);assert(crt.equipStudioGear(w,g.uid));assert.equal(profile.equipment.body.stats.hp,130);
const n=profile.items[mat.id],gold=profile.nguyenBao;assert(crt.craftStudio(w,recipe.id,()=>0).ok);assert.equal(profile.items[mat.id],n-2);assert.equal(profile.nguyenBao,gold-5);assert(!crt.craftStudio(w,recipe.id,()=>0).ok);w.player.hp=10;w.player.defeatTimer=0;assert(crt.useStudioItem(w,pill.id));assert(w.player.hp>10);assert(!crt.useStudioItem(w,pill.id));state.saveProfile(profile);assert.equal(storage.size,0);
console.log('PASS Studio content: custom gear/loot, simulation, non-stacking scheduled events, actual XP, quest prerequisites/progress/idempotent claim, crafting consumption, item use/equip, character/costume, no save');




 // Build the exact lab profile in the same VM as GameWorld, then run a real arena battle.
 const labEntry=mod('src/studioLabModel.js');await labEntry.link((spec,p)=>mod(path.resolve(path.dirname(p.identifier),spec)));await labEntry.evaluate();const lab=labEntry.namespace;
 const scenario=model.emptyProject(),labMap=model.newMap('studio_lab_test','Thử nghiệm',1100,1100);labMap.isSafeZone=false;labMap.spawn={x:500,y:550};
 const labMonster=cm.makeMonster('studio_lab_dummy',monster.catalogId);Object.assign(labMonster,{hp:500,atk:10,def:0,role:'normal'});scenario.combat=cm.emptyCombat();scenario.combat.monsters[labMonster.id]=labMonster;labMap.spawnRules=[{editorId:'m1',monsterId:labMonster.id,count:1,x:590,y:550,radius:0}];scenario.maps[labMap.id]=labMap;
 const conf=lab.labConfig(scenario,{realm:3,mastery:4,weapon:'sword',monsterId:labMonster.id,seconds:30,mode:'auto'});const labProfile=lab.buildLabProfile(scenario,conf);labProfile.zoneId=labMap.id;model.applyProject(scenario);const fight=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:labProfile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});fight.studioCombat=scenario.combat;fight.resize();const st0=state.computeStats(labProfile);assert.equal(fight.player.hp,st0.maxHp);assert.equal(fight.enemies[0].maxHp,500);fight.toggleAutoHunt(true);let dealt=0,hits=0;const original=fight.damageEnemy.bind(fight);fight.damageEnemy=(e,raw,stats,isSkill)=>{const hp=e.hp;original(e,raw,stats,isSkill);if(hp>e.hp){dealt+=hp-e.hp;hits++;}};let elapsed=0;for(let i=0;i<1800&&!fight.enemies[0].dead;i++){fight.update(1/60);elapsed+=1/60;}assert(fight.enemies[0].dead,'Configured lab auto-hunt must defeat target');assert.equal(dealt,500);assert(hits>0);assert(lab.battleReport({elapsed,damage:dealt,hits,kills:1}).dps>0);state.saveProfile(labProfile);assert.equal(storage.size,0);console.log('PASS Studio lab: exact configured profile, real auto-combat, damage/HP tracking and no save');

// Legacy skill direct override: validate, non-mutating resolve, real GameWorld sandbox cast, reject invalid, ignore outside sandbox.
const origSkill=model.copy(data.WEAPONS.sword.skills[0]);
const ovProj=model.emptyProject();ovProj.combat=cm.emptyCombat();
ovProj.combat.skillOverrides['sword:s1']={name:'Cô Phong · Cải Biên',power:3.2,cd:4.5,mp:22,radius:160,color:'#ff8844',iconAsset:'assets/skills/sword/2.png'};
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(ovProj).errors)),[]);
const resolved=cm.resolveLegacySkill(ovProj.combat,'sword',data.WEAPONS.sword.skills[0]);
assert.equal(resolved.name,'Cô Phong · Cải Biên');assert.equal(resolved.power,3.2);assert.equal(resolved.cd,4.5);assert.equal(resolved.mp,22);assert.equal(resolved.radius,160);assert.equal(resolved.color,'#ff8844');assert.equal(resolved.iconAsset,'assets/skills/sword/2.png');
const stockEntry={...cm.STOCK_SKILLS.find(s=>s.sourceId==='sword:s1')};stockEntry.id=stockEntry.sourceId;
const resolvedStock=cm.resolveLegacySkill(ovProj.combat,'sword',stockEntry);
assert.equal(resolvedStock.name,'Cô Phong · Cải Biên');assert.equal(resolvedStock.iconAsset,'assets/skills/sword/2.png');assert.equal(resolvedStock.power,3.2);
assert.deepEqual(model.copy(data.WEAPONS.sword.skills[0]),origSkill);
const badOv1=model.copy(ovProj);badOv1.combat.skillOverrides['sword:s1'].color='red';assert(model.validateProject(badOv1).errors.length);
const badOv2=model.copy(ovProj);badOv2.combat.skillOverrides['sword:s1'].power=999;assert(model.validateProject(badOv2).errors.length);
const badOv3=model.copy(ovProj);badOv3.combat.skillOverrides['sword:nope']={power:2};assert(model.validateProject(badOv3).errors.length);
const sbProfile=state.createDefaultProfile({weapon:'sword',name:'Test Ov'});Object.defineProperty(sbProfile,'_studioSandbox',{value:true});sbProfile.zoneId=labMap.id;
const sbWorld=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:sbProfile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
sbWorld.studioCombat=ovProj.combat;sbWorld.player.mp=100;sbWorld.useSkill(0);
assert.equal(sbWorld.player.mp,78);assert.equal(sbWorld.player._lastSkillName,'Cô Phong · Cải Biên');assert.equal(sbWorld.player._lastSkillRadius,160);assert.equal(sbWorld.player._lastAtkColor,'#ff8844');
assert(sbWorld.skillCooldowns['s1']>3);
const normProfile=state.createDefaultProfile({weapon:'sword',name:'Test Normal'});normProfile.zoneId=labMap.id;
const normWorld=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:normProfile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
normWorld.studioCombat=ovProj.combat;normWorld.player.mp=100;normWorld.useSkill(0);
assert.equal(normWorld.player.mp,100-origSkill.mp);assert.equal(normWorld.player._lastSkillName,origSkill.name);
// Legacy skill override with type, effect, minRealm, minMastery, and multi-hit timeline!
const legTlProj=model.emptyProject();legTlProj.combat=cm.emptyCombat();
const legTlMap=model.newMap('studio_leg_tl','Võ đài Legacy TL',1100,1100);legTlMap.isSafeZone=false;legTlMap.spawn={x:500,y:550};
const legDummy=cm.makeMonster('studio_leg_dummy','legacy:pine:wolf:0');Object.assign(legDummy,{hp:100000,atk:1,def:0,speed:0,role:'normal'});
legTlProj.combat.monsters[legDummy.id]=legDummy;
legTlMap.spawnRules=[{editorId:'ld1',monsterId:legDummy.id,count:1,x:550,y:550,radius:0}];
legTlProj.maps[legTlMap.id]=legTlMap;
legTlProj.combat.skillOverrides['sword:s1']={type:'aoe',effect:'lightning',minRealm:0,minMastery:0,radius:180,timeline:[{at:0,power:1,radius:180,effect:'lightning',color:'#77eeff',offsetX:0,offsetY:0},{at:.2,power:1.5,radius:180,effect:'fire',color:'#ff8844',offsetX:0,offsetY:0}]};
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(legTlProj).errors)),[]);
model.applyProject(legTlProj);
const legProf=state.createDefaultProfile({weapon:'sword',name:'Legacy TL'});Object.defineProperty(legProf,'_studioSandbox',{value:true});legProf.zoneId=legTlMap.id;
const legW=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:legProf,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
legW.studioCombat=legTlProj.combat;legW.player.mp=100;
let legHits=0;const origLegDmg=legW.damageEnemy.bind(legW);legW.damageEnemy=(e,raw,st,isSk)=>{const b=e.hp;origLegDmg(e,raw,st,isSk);if(b>e.hp)legHits++;};
legW.useSkill(0);
for(let i=0;i<40;i++)legW.update(1/30);
assert.equal(legHits,2,'Legacy skill override with 2-hit timeline must trigger 2 real hits in sandbox');
console.log('PASS Studio legacy skill overrides: direct edit validation, non-mutating WEAPONS, sandbox cast MP/CD/name/radius/color/timeline, ignored outside sandbox');

// P0 global propagation: edited stock monster (studio_mon_*) applies automatically to untouched maps in applyProject().
const origPineWolf=model.copy(model.BASE.pine.spawns.find(s=>s.catalogId==='legacy:pine:wolf:0'));
const globProj=model.emptyProject();globProj.combat=cm.emptyCombat();
const editId=cm.baseMonsterEditId('legacy:pine:wolf:0');
const editedWolf=cm.makeMonster(editId,'legacy:pine:wolf:0');
Object.assign(editedWolf,{name:'Sương Lang · Siêu Cấp',hp:99999,atk:1234});
globProj.combat.monsters[editId]=editedWolf;
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(globProj).errors)),[]);
model.applyProject(globProj);
const pineWolf=data.ZONES.pine.spawns.find(s=>s.catalogId==='legacy:pine:wolf:0');
assert.ok(pineWolf,'Edited wolf must remain addressable by original catalogId on untouched pine map');
assert.equal(pineWolf.name,'Sương Lang · Siêu Cấp');assert.equal(pineWolf.hp,99999);assert.equal(pineWolf.atk,1234);assert.equal(pineWolf.kind,'wolf');
assert.deepEqual(model.copy(model.BASE.pine.spawns.find(s=>s.catalogId==='legacy:pine:wolf:0')),origPineWolf);
console.log('PASS Studio P0 global sync: edited stock monster propagates automatically to untouched maps without mutating BASE');

// Stage 4.4: weighted pool, pity guarantee, daily cap, and drop conditions.
const advMap=model.newMap('studio_adv_loot','Bãi Loot 4.4',1000,1000);advMap.isSafeZone=false;
advMap.spawnRules=[{editorId:'sl1',monsterId:'legacy:pine:wolf:0',count:1,x:500,y:500,radius:0}];
advMap.loot={
 modes:{map:'weighted',monsters:{}},
 map:[
  {itemId:'iron',chance:50,weight:90,min:1,max:1,pity:0,dailyCap:0,minRealm:0,weather:'',timeOfDay:'',firstKillOnly:false},
  {itemId:'chest',chance:1,weight:10,min:1,max:1,pity:3,dailyCap:2,minRealm:0,weather:'',timeOfDay:'',firstKillOnly:false},
  {itemId:'sand',chance:100,weight:100,min:1,max:1,pity:0,dailyCap:0,minRealm:2,weather:'',timeOfDay:'night',firstKillOnly:true}
 ],
 monsters:{}
};
const advProj=model.emptyProject();advProj.maps[advMap.id]=advMap;
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(advProj).errors)),[]);
const advState={pity:{},daily:{}};
const r1=model.rollStudioLoot(advMap.loot,'legacy:pine:wolf:0',()=>0,1,{realmIdx:0,weatherId:'',isNight:false,isFirstKill:false,dayKey:'2026-12-27',state:advState});
assert.equal(r1.length,1);assert.equal(r1[0].itemId,'iron'); // weighted picks 1 item; sand filtered out by realm/night/firstKill
const r2=model.rollStudioLoot(advMap.loot,'legacy:pine:wolf:0',()=>0,1,{realmIdx:0,weatherId:'',isNight:false,isFirstKill:false,dayKey:'2026-12-27',state:advState});
assert.equal(r2[0].itemId,'iron');
const r3=model.rollStudioLoot(advMap.loot,'legacy:pine:wolf:0',()=>0,1,{realmIdx:0,weatherId:'',isNight:false,isFirstKill:false,dayKey:'2026-12-27',state:advState});
assert.equal(r3[0].itemId,'chest');assert.equal(r3[0].pityTriggered,true); // 3rd kill triggers pity!
// Daily cap: trigger pity once more to reach cap=2, then chest becomes ineligible
advState.pity['map|chest']=2;
const r4=model.rollStudioLoot(advMap.loot,'legacy:pine:wolf:0',()=>0,1,{realmIdx:0,weatherId:'',isNight:false,isFirstKill:false,dayKey:'2026-12-27',state:advState});
assert.equal(r4[0].itemId,'chest');
advState.pity['map|chest']=2;
const r5=model.rollStudioLoot(advMap.loot,'legacy:pine:wolf:0',()=>0,1,{realmIdx:0,weatherId:'',isNight:false,isFirstKill:false,dayKey:'2026-12-27',state:advState});
assert.equal(r5[0].itemId,'iron'); // blocked by dailyCap=2
const badLoot=model.copy(advProj);badLoot.maps[advMap.id].loot.modes.map='invalid';assert(model.validateProject(badLoot).errors.length);
const badPity=model.copy(advProj);badPity.maps[advMap.id].loot.map[0].pity=-1;assert(model.validateProject(badPity).errors.length);
console.log('PASS Studio 4.4 loot: weighted pool, pity guarantee, daily cap, realm/night/firstKill filters and validation');

// Stage 4.5: multi-hit Skill/VFX timeline validation and timed firing in GameWorld sandbox.
const tlProj=model.emptyProject();tlProj.combat=cm.emptyCombat();
const tlMap=model.newMap('studio_tl_arena','Võ đài Timeline',1100,1100);tlMap.isSafeZone=false;tlMap.spawn={x:500,y:550};
const tlDummy=cm.makeMonster('studio_tl_dummy','legacy:pine:wolf:0');Object.assign(tlDummy,{hp:100000,atk:1,def:0,speed:0,role:'normal'});
tlProj.combat.monsters[tlDummy.id]=tlDummy;
tlMap.spawnRules=[{editorId:'td1',monsterId:tlDummy.id,count:1,x:550,y:550,radius:0}];
tlProj.maps[tlMap.id]=tlMap;
const tlSkill=cm.makeSkill('studio_tl_skill');
Object.assign(tlSkill,{owner:'player',shape:'circle',target:'target',range:300,radius:140,windup:.2,recovery:.2,cooldown:2,mp:10,power:1,effect:'fire',color:'#ff8844',timeline:[
 {at:0,power:1,radius:140,effect:'fire',color:'#ff8844',offsetX:0,offsetY:0},
 {at:.2,power:1.5,radius:140,effect:'lightning',color:'#77eeff',offsetX:0,offsetY:0},
 {at:.4,power:2,radius:140,effect:'sword',color:'#ffdd77',offsetX:0,offsetY:0}
]});
tlProj.combat.skills[tlSkill.id]=tlSkill;tlProj.combat.playerSkillIds=[tlSkill.id];
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(tlProj).errors)),[]);
const badTl=model.copy(tlProj);badTl.combat.skills[tlSkill.id].timeline.push({at:99,power:1});assert(model.validateProject(badTl).errors.length);
model.applyProject(tlProj);
const tlProfile=state.createDefaultProfile({weapon:'sword',name:'Timeline Test'});Object.defineProperty(tlProfile,'_studioSandbox',{value:true});tlProfile.zoneId=tlMap.id;
const tlWorld=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:tlProfile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
tlWorld.studioCombat=tlProj.combat;tlWorld.player.mp=100;
let tlHits=0;const origDmg=tlWorld.damageEnemy.bind(tlWorld);tlWorld.damageEnemy=(e,raw,st,isSk)=>{const b=e.hp;origDmg(e,raw,st,isSk);if(b>e.hp)tlHits++;};
const crtMod=ns('studioCombatRuntime');
assert.equal(crtMod.castStudioPlayerSkill(tlWorld,tlSkill.id),true);
for(let i=0;i<60;i++)tlWorld.update(1/30);
assert.equal(tlHits,3,'3-hit timeline skill must trigger exactly 3 hits');
console.log('PASS Studio 4.5 timeline: validation, reject bad hit, real 3-hit timed firing in GameWorld sandbox');

// Stage 4.6: branching NPC dialogues & quest graph validation.
const dgProj=model.emptyProject();dgProj.content=ct.emptyContent();
const dq1=ct.makeContent('quests','studio_dq1');Object.assign(dq1,{name:'Diệt sói',objective:'kill',mapId:'pine',targetId:'legacy:pine:wolf:0',goal:2});
const dq2=ct.makeContent('quests','studio_dq2');Object.assign(dq2,{name:'Thu thập',objective:'collect',mapId:'pine',targetId:'herb1',goal:3,prerequisite:dq1.id});
dgProj.content.quests[dq1.id]=dq1;dgProj.content.quests[dq2.id]=dq2;
const dlg=ct.makeDialogue('studio_dlg_test','Lão Phu');
dlg.nodes.start={id:'start',text:'Chào đạo hữu',choices:[{label:'Nhận Q1',next:'done',questId:dq1.id,action:'acceptQuest'}]};
dlg.nodes.done={id:'done',text:'Đi đi',choices:[{label:'Trả Q1',next:'',questId:dq1.id,action:'claimQuest'}]};
dgProj.content.dialogues[dlg.id]=dlg;
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(dgProj).errors)),[]);
const graph=ct.buildQuestGraph(dgProj.content);
assert.equal(graph.nodes.length,2);assert.equal(graph.edges.length,1);assert.equal(graph.dlgLinks.length,2);assert.equal(graph.issues.length,0);
assert.equal(graph.nodes.find(n=>n.id===dq2.id).depth,1);
const badDlg=model.copy(dgProj);badDlg.content.dialogues[dlg.id].nodes.start.choices[0].next='ghost_node';assert(model.validateProject(badDlg).errors.length);
const badDlgQ=model.copy(dgProj);badDlgQ.content.dialogues[dlg.id].nodes.start.choices[0].questId='missing_q';assert(model.validateProject(badDlgQ).errors.length);
console.log('PASS Studio 4.6 dialogues & quest graph: valid tree, prerequisite depth, dialogue links, reject broken next/questId');

// Custom VFX upload & skill size scaling (both custom skills and legacy skill overrides).
const vfxProj=model.emptyProject();vfxProj.combat=cm.emptyCombat();
const vfxAnim=cm.makeAnimation('studio_vfx_burst','assets/monsters/dawn_seal_terrace_sheet.png');
vfxAnim.clips.attack.frames=[0,1,2,3];vfxProj.combat.animations[vfxAnim.id]=vfxAnim;
const vfxSkill=cm.makeSkill('studio_vfx_skill');
Object.assign(vfxSkill,{owner:'player',shape:'circle',target:'target',range:300,radius:220,vfxAsset:'assets/skills/sword/2.png',vfxAnimationId:'',vfxScale:2.4,vfxDuration:.9,vfxBlend:'lighter',timeline:[{at:0,power:1,radius:180,vfxScale:1.2,effect:'fire',color:'#ff8844',offsetX:0,offsetY:0},{at:.2,power:2,radius:260,vfxScale:3,effect:'sword',color:'#ffdd77',offsetX:0,offsetY:0}]});
vfxProj.combat.skills[vfxSkill.id]=vfxSkill;vfxProj.combat.playerSkillIds=[vfxSkill.id];
vfxProj.combat.skillOverrides['sword:s1']={vfxAnimationId:vfxAnim.id,vfxScale:2,vfxDuration:1.1,vfxBlend:'lighter',radius:210};
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(vfxProj,new Set([vfxAnim.asset,vfxSkill.vfxAsset])).errors)),[]);
const resVfx=cm.resolveLegacySkill(vfxProj.combat,'sword',data.WEAPONS.sword.skills[0]);
assert.equal(resVfx.vfxAnimationId,vfxAnim.id);assert.equal(resVfx.vfxScale,2);assert.equal(resVfx.vfxDuration,1.1);assert.equal(resVfx.vfxBlend,'lighter');assert.equal(resVfx.radius,210);
const badVfx1=model.copy(vfxProj);badVfx1.combat.skills[vfxSkill.id].vfxAsset='https://evil.example/x.png';assert(model.validateProject(badVfx1).errors.length);
const badVfx2=model.copy(vfxProj);badVfx2.combat.skills[vfxSkill.id].vfxScale=9;assert(model.validateProject(badVfx2).errors.length);
const badVfx3=model.copy(vfxProj);badVfx3.combat.skills[vfxSkill.id].vfxDuration=5;assert(model.validateProject(badVfx3).errors.length);
const badVfx4=model.copy(vfxProj);badVfx4.combat.skills[vfxSkill.id].vfxBlend='multiply';assert(model.validateProject(badVfx4).errors.length);
const badVfx5=model.copy(vfxProj);badVfx5.combat.skillOverrides['sword:s1'].vfxAnimationId='studio_missing_anim';assert(model.validateProject(badVfx5).errors.length);
const vfxProf=state.createDefaultProfile({weapon:'sword',name:'VFX Test'});Object.defineProperty(vfxProf,'_studioSandbox',{value:true});vfxProf.zoneId=labMap.id;
const vfxW=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:vfxProf,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
vfxW.studioCombat=vfxProj.combat;vfxW.player.mp=100;vfxW.useSkill(0);
const imp=vfxW.effects.find(f=>f.type==='studioImpact');
assert.ok(imp,'Legacy skill override with custom vfxAnimationId must emit studioImpact in sandbox');
assert.equal(imp.maxLife,1.1);assert.equal(imp.cast.vfxAnimation?.id,vfxAnim.id);
assert.doesNotThrow(()=>cr.drawStudioCast(canvas().getContext('2d'),imp.cast,true,.5,vfxProj.combat.animations));
assert.doesNotThrow(()=>cr.drawStudioCast(canvas().getContext('2d'),cm.castForHit(cm.makeCast(vfxSkill,{x:0,y:0},{x:100,y:0}),cm.timelineHits(vfxSkill)[1]),true,.4,vfxProj.combat.animations));
console.log('PASS Studio custom VFX & size scaling: vfxAsset/vfxAnimationId/vfxScale/vfxDuration/vfxBlend validation, legacy emit, timeline per-hit scale');

// Direct legacy skill slot replacement (replaceWith custom Studio skill or another legacy skill).
const repProj=model.emptyProject();repProj.combat=cm.emptyCombat();
const repMap=model.newMap('studio_rep_arena','Võ đài Thay Chiêu',1100,1100);repMap.isSafeZone=false;repMap.spawn={x:500,y:550};
const repDummy=cm.makeMonster('studio_rep_dummy','legacy:pine:wolf:0');Object.assign(repDummy,{hp:100000,atk:1,def:0,speed:0,role:'normal'});
repProj.combat.monsters[repDummy.id]=repDummy;
repMap.spawnRules=[{editorId:'rd1',monsterId:repDummy.id,count:1,x:560,y:550,radius:0}];
repProj.maps[repMap.id]=repMap;
const repCustom=cm.makeSkill('studio_rep_custom');
Object.assign(repCustom,{name:'Hỏa Liên Tuyệt Kỹ',owner:'player',shape:'circle',target:'target',range:250,radius:140,windup:.1,recovery:.1,cooldown:3.5,mp:15,power:2.5,effect:'fire',color:'#ff6633',timeline:[{at:0,power:1,radius:140,effect:'fire',color:'#ff6633',offsetX:0,offsetY:0},{at:.15,power:1.5,radius:160,effect:'lightning',color:'#77eeff',offsetX:0,offsetY:0}]});
const repMobOnly=cm.makeSkill('studio_rep_mob');repMobOnly.owner='monster';
repProj.combat.skills[repCustom.id]=repCustom;repProj.combat.skills[repMobOnly.id]=repMobOnly;
repProj.combat.skillOverrides['sword:s1']={replaceWith:repCustom.id};
repProj.combat.skillOverrides['sword:s2']={replaceWith:'blade:b3'};
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(repProj).errors)),[]);
const badRep1=model.copy(repProj);badRep1.combat.skillOverrides['sword:s1'].replaceWith='sword:s1';assert(model.validateProject(badRep1).errors.length);
const badRep2=model.copy(repProj);badRep2.combat.skillOverrides['sword:s1'].replaceWith=repMobOnly.id;assert(model.validateProject(badRep2).errors.length);
const badRep3=model.copy(repProj);badRep3.combat.skillOverrides['sword:s1'].replaceWith='studio_nope';assert(model.validateProject(badRep3).errors.length);
const resRepCustom=cm.resolveLegacySkill(repProj.combat,'sword',data.WEAPONS.sword.skills[0]);
assert.equal(resRepCustom.id,'s1');assert.equal(resRepCustom.isStudioReplacement,true);assert.equal(resRepCustom.name,'Hỏa Liên Tuyệt Kỹ');assert.equal(resRepCustom.mp,15);
const resRepLegacy=cm.resolveLegacySkill(repProj.combat,'sword',data.WEAPONS.sword.skills[1]);
assert.equal(resRepLegacy.id,'s2');assert.equal(resRepLegacy.name,data.WEAPONS.blade.skills[2].name);assert.equal(resRepLegacy.schoolId,'blade');assert.equal(resRepLegacy.replaceWith,'blade:b3');
const iconEntry=mod('src/skillIcons.js');await iconEntry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s)));await iconEntry.evaluate();const iconMod=iconEntry.namespace;
assert.equal(iconMod.getSkillIconUrl(resRepLegacy,'sword'),'assets/skills/blade/3.png');
model.applyProject(repProj);
const repProf=state.createDefaultProfile({weapon:'sword',name:'Rep Test'});Object.defineProperty(repProf,'_studioSandbox',{value:true});repProf.zoneId=repMap.id;
const repW=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:repProf,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
repW.studioCombat=repProj.combat;repW.player.mp=100;
let repHits=0;const origRepDmg=repW.damageEnemy.bind(repW);repW.damageEnemy=(e,raw,st,isSk)=>{const b=e.hp;origRepDmg(e,raw,st,isSk);if(b>e.hp)repHits++;};
repW.useSkill(0);
assert.equal(repW.player.mp,85);assert.equal(repW.player._lastSkillName,'Hỏa Liên Tuyệt Kỹ');assert(repW.skillCooldowns['s1']>2.5);
for(let i=0;i<30;i++)repW.update(1/30);
assert.equal(repHits,2,'Replaced custom Studio skill in slot s1 must fire both timeline hits');
console.log('PASS Studio skill replacement: swap legacy slot to custom Studio skill or other legacy skill, keep cooldown ID, icon resolver, real 2-hit sandbox cast');

// Global elemental VFX sheet overrides (vfxOverrides: replace built-in assets/vfx/*_sheet.png non-destructively).
const sheetProj=model.emptyProject();sheetProj.combat=cm.emptyCombat();
sheetProj.combat.vfxOverrides={sword:{asset:'assets/vfx/fire_sheet.png',cols:4,rows:2}};
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(sheetProj,new Set(['assets/vfx/fire_sheet.png'])).errors)),[]);
const badSheet1=model.copy(sheetProj);badSheet1.combat.vfxOverrides.unknown_elem='assets/vfx/fire_sheet.png';assert(model.validateProject(badSheet1).errors.length);
const badSheet2=model.copy(sheetProj);badSheet2.combat.vfxOverrides.sword={asset:'https://evil.example/s.png',cols:4,rows:2};assert(model.validateProject(badSheet2).errors.length);
const badSheet3=model.copy(sheetProj);badSheet3.combat.vfxOverrides.sword={asset:'assets/vfx/fire_sheet.png',cols:0,rows:2};assert(model.validateProject(badSheet3).errors.length);
const vfxArt=ns('elementalVfxArt');
vfxArt.setVfxSheetOverrides(sheetProj.combat.vfxOverrides);
assert.equal(vfxArt.getVfxSheetSpec('sword').asset,'assets/vfx/fire_sheet.png');
vfxArt.setVfxSheetOverrides(null);
assert.equal(vfxArt.getVfxSheetSpec('sword').asset,'assets/vfx/sword_sheet.png');
console.log('PASS Studio vfxOverrides: non-destructive 4x2 sheet override, validation, restore default');

// Game Screen / HUD 9:16 & Title Screen presentation customization validation + backward compatibility.
const scrProj=model.emptyProject();scrProj.content=ct.emptyContent();
// Legacy 6-field presentation must still validate cleanly.
scrProj.content.presentation={minimap:true,log:true,controls:true,hudScale:100,bgm:35,sfx:65};
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(scrProj).errors)),[]);
// Extended presentation with layout offsets, zoom, opacity, accentColor, and Title Screen assets/text.
scrProj.content.presentation={...ct.defaultPresentation(),hudOpacity:85,cameraZoom:1.25,accentColor:'#77ead5',charCard:true,miniChat:false,layout:{minimap:{x:-16,y:24},skillBar:{x:-8,y:-16}},titleLogoAsset:'assets/ui/mklv-title-logo.png',titleBgAsset:'assets/title-bg.jpg',titleText:'Kiếm Đạo Thử',titlePetals:false};
assert.deepEqual(JSON.parse(JSON.stringify(model.validateProject(scrProj,new Set(['assets/ui/mklv-title-logo.png','assets/title-bg.jpg'])).errors)),[]);
const badScr1=model.copy(scrProj);badScr1.content.presentation.hudOpacity=10;assert(model.validateProject(badScr1).errors.length);
const badScr2=model.copy(scrProj);badScr2.content.presentation.cameraZoom=3;assert(model.validateProject(badScr2).errors.length);
const badScr3=model.copy(scrProj);badScr3.content.presentation.accentColor='blue';assert(model.validateProject(badScr3).errors.length);
const badScr4=model.copy(scrProj);badScr4.content.presentation.layout.ghost={x:0,y:0};assert(model.validateProject(badScr4).errors.length);
const badScr5=model.copy(scrProj);badScr5.content.presentation.titleBgAsset='https://evil.example/bg.jpg';assert(model.validateProject(badScr5).errors.length);
console.log('PASS Studio game screen editor: legacy compatibility, HUD layout/opacity/zoom/accent, Title Screen validation');

// Vân Du Tứ Cảnh: actual runtime uses the retained art/footprint, while map IDs,
// spawn rules, two-way travel and loot are independent of the original maps.
const regionModule=mod('src/studioRegionPack.js');
await regionModule.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s)));
await regionModule.evaluate();
const region=regionModule.namespace,rp=region.addVanduRegion(model.emptyProject());
assert.equal(model.allMapIds(rp).length,48);
assert.equal(model.validateProject(rp).errors.length,0);
assert.equal(model.validateProject(rp).warnings.length,0);
assert.throws(()=>region.addVanduRegion(rp));
for(const sourceId of ['dewGrove','fungalVault']){
 const before=model.fromBase(sourceId);
 assert.equal(rp.maps[sourceId].portals.length,before.portals.length+1);
 assert.deepEqual(JSON.parse(JSON.stringify(rp.maps[sourceId].portals.slice(0,-1))),JSON.parse(JSON.stringify(before.portals)));
}
const badTemplate=model.copy(rp);badTemplate.maps[region.REGION_MAP_IDS[0]].terrainSource='trang_vien';
assert(model.validateProject(badTemplate).errors.length);
const badSize=model.copy(rp);badSize.maps[region.REGION_MAP_IDS[0]].w++;
assert(model.validateProject(badSize).errors.length);
model.applyProject(rp);
const regionProfile=state.createDefaultProfile({name:'Vân Du Test'});
Object.defineProperty(regionProfile,'_studioSandbox',{value:true});
regionProfile.realmIdx=14;regionProfile.zoneId='dewGrove';
const rw=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:regionProfile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
rw.resize();
const nav=ns('navigation'),regionAssets=ns('assets').gameAssets;
for(const id of region.REGION_MAP_IDS){
 const m=rp.maps[id],source=model.BASE[m.terrainSource],fakeImg={width:600,height:700};
 regionAssets.frontierMaps[m.terrainSource]=fakeImg;
 rw.loadZone(id,true);rw.render();
 assert.equal(rw.zone.id,id);assert.equal(rw.zoneBgArt,'landscape');assert.equal(rw.zoneBgKey,id);
 const designed=ns('seamlessTerrain').landscapeLayout(rw.zone,ns('data').ZONES);
 assert.equal(rw.obstacles.length,designed.obstacles.length+m.colliders.length);
 assert.deepEqual(JSON.parse(JSON.stringify(rw.obstacles.slice(0,designed.obstacles.length))),JSON.parse(JSON.stringify(designed.obstacles)));
 const walk=rw.terrainField('walk'),fly=rw.terrainField('fly');
 for(const c of m.colliders){assert(!walk.free(c));assert.equal(fly.free(c),c.flyPassable);}
 const route=new nav.Navigator(rw.zone,rw.obstacles,'walk',walk);
 for(const point of [...m.portals,...m.resources,...m.spawnRules])assert(route.plan(m.spawn,point).length,'no walk path '+id+' '+point.editorId);
 assert.equal(rw.enemies.length,m.spawnRules.reduce((n,r)=>n+r.count,0));
 assert.equal(rw.enemies.filter(e=>e.boss).length,1);
 assert(rw.enemies.every(e=>walk.free(e,e.boss?22:14)));
 assert.equal(rw.enemies.find(e=>e.boss).maxHp,source.spawns.find(e=>e.boss).hp);
 assert.equal(model.rollStudioLoot(m.loot,source.spawns.find(e=>e.boss).catalogId,()=>0)[0].itemId,m.loot.monsters[source.spawns.find(e=>e.boss).catalogId][0].itemId);
}
const traverse=target=>{const p=rw.zone.portals.find(g=>g.target===target);assert(p);rw._arrivalPortalLock=null;Object.assign(rw.player,{x:p.x,y:p.y,vx:0,vy:0});rw.update(.01);assert.equal(rw.zone.id,target);};
rw.loadZone('dewGrove',true);
for(const id of [...region.REGION_MAP_IDS,'fungalVault'])traverse(id);
for(const id of [...region.REGION_MAP_IDS].reverse().concat('dewGrove'))traverse(id);
state.saveProfile(regionProfile);assert.equal(storage.size,0);
console.log('PASS Studio Vân Du Tứ Cảnh: 4 maps, source art/masks, all walk routes, flight, 4 bosses, exact stats, loot and 10 actual two-way portal traversals, no save');

// Tứ Giới: retain all 42 map IDs, add a real 3-map demon branch and
// two reciprocal internal Thiên Môn routes without overwriting legacy gates.
const loadExtra=async f=>{const m=mod('src/'+f+'.js');if(m.status==='unlinked')await m.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s)));if(m.status==='linked')await m.evaluate();return m.namespace;};
const demon=await loadExtra('studioDemonRegion'),routes=await loadExtra('studioRealmRoutes'),hier=await loadExtra('worldHierarchy');
const dp=routes.addRealmRoutes(demon.addDemonRegion(rp));
assert.equal(model.allMapIds(dp).length,48);
assert.equal(model.validateProject(dp).errors.length,0);
assert.equal(model.validateProject(dp).warnings.length,0);
assert.equal(model.allMapIds(demon.addDemonRegion(dp)).length,48);
assert.throws(()=>routes.addRealmRoutes(dp));
for(const id of model.allMapIds(rp)){
 const prev=model.getMap(rp,id),now=model.getMap(dp,id);
 assert.deepEqual(JSON.parse(JSON.stringify(now.portals.slice(0,prev.portals.length))),JSON.parse(JSON.stringify(prev.portals)));
 assert.deepEqual(JSON.parse(JSON.stringify(now.spawnRules)),JSON.parse(JSON.stringify(prev.spawnRules)));
}
model.applyProject(dp);
const all=model.allMapIds(dp).map(id=>data.ZONES[id]),tree=hier.groupWorldMaps(all);
assert.equal(tree.map(r=>r.groups.reduce((n,g)=>n+g.maps.length,0)).join(','),'11,13,20,4');
assert.equal(new Set(tree.flatMap(r=>r.groups.flatMap(g=>g.maps.map(m=>m.id)))).size,48);
assert.equal(hier.portalRoute(all,'ink','u_minh_ma_uyen').join(','),'ink,ma_mon_quan,u_minh_ma_uyen');
assert(hier.hierarchyEdges(all).some(e=>e.fromGroup==='wild'&&e.toGroup==='gate'));
assert(hier.hierarchyEdges(all).some(e=>e.fromGroup==='dark'&&e.toGroup==='gate'));
const demonProfile=state.createDefaultProfile({name:'Ma Giới Test'});
Object.defineProperty(demonProfile,'_studioSandbox',{value:true});demonProfile.realmIdx=14;demonProfile.zoneId='ink';
const dw=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:demonProfile,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
dw.studioCombat=dp.combat;dw.resize();
for(const id of demon.DEMON_MAP_IDS){
 const m=dp.maps[id]||model.getMap(dp,id),srcKey=m.terrainSource||model.BASE[id]?.studio?.terrainSource,img={width:600,height:700};
 if(srcKey)regionAssets.frontierMaps[srcKey]=img;
 dw.loadZone(id,true);dw.render();if(srcKey)assert.equal(dw.zoneBgArt,'landscape');
 const walk=dw.terrainField('walk'),fly=dw.terrainField('fly'),naver=new nav.Navigator(dw.zone,dw.obstacles,'walk',walk);
 for(const a of [...m.portals,...m.spawnRules])assert(naver.plan(m.spawn,a).length,id+' '+a.editorId);
 for(const c of m.colliders){assert(!walk.free(c));assert.equal(fly.free(c),c.flyPassable);}
 assert.equal(dw.enemies.length,m.spawnRules.reduce((n,r)=>n+r.count,0));
 if(m.isSafeZone){assert.equal(dw.enemies.length,0);continue;}
 if(!dp.maps[id]){assert(dw.enemies.some(x=>x.boss));continue;}
 const b=dw.enemies.find(x=>x.boss),bossCfg=dp.combat.monsters[b.catalogId];
 assert.equal(b.maxHp,bossCfg.hp);assert.equal(b.atk,bossCfg.atk);
 assert.equal(b.studioMonster.skills.length,1);assert.equal(b.studioMonster.phase2Skills.length,1);
 dw.player.x=b.x+90;dw.player.y=b.y;dw.player.invuln=0;b.atkCd=0;
 cr.tickStudioMonster(dw,b,.01,state.computeStats(demonProfile));assert(b.cast?.studio);
 b.cast=null;b.hp=b.maxHp*.4;b.atkCd=0;dw.time+=2;
 cr.tickStudioMonster(dw,b,.01,state.computeStats(demonProfile));assert.equal(b.phase,2);assert(b.cast?.studio);
 dw.damageEnemy(b,1e12,state.computeStats(demonProfile),true);
 assert(dw.drops.some(d=>d.itemId==='sand'));
}
const cross=target=>{const g=dw.zone.portals.find(p=>p.target===target);assert(g);dw._arrivalPortalLock=null;Object.assign(dw.player,{x:g.x,y:g.y,vx:0,vy:0});dw.update(.01);assert.equal(dw.zone.id,target);assert(dw.terrainField('walk').free(dw.player));};
dw.loadZone('ink',true);for(const id of ['ma_mon_quan','huyet_sa_hoang','ma_mon_quan','u_minh_ma_uyen','ma_mon_quan','ink'])cross(id);
dw.loadZone('moonLake',true);cross('cloudTerrace');cross('moonLake');
dw.loadZone('bronzeCourt',true);cross('cloudTerrace');cross('bronzeCourt');
state.saveProfile(demonProfile);assert.equal(storage.size,0);
console.log('PASS Studio Tứ Giới: 45 maps, exact retained portal/spawn data, 4 realms, 8 new monster IDs, 2 boss phases, loot, walk/fly masks, 10 actual portal traversals and no save');
