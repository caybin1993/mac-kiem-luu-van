// GameWorld + isolated Studio session tests. No live accounts or network.
import fs from 'node:fs';import {pathToFileURL} from 'node:url';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';
const ctx=new Proxy({globalAlpha:1},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):['createLinearGradient','createRadialGradient'].includes(k)?()=>({addColorStop(){}}):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,URL,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',pathname:'/',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage,Image:class{constructor(){this.complete=true;this.width=this.height=this.naturalWidth=this.naturalHeight=384;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file,initializeImportMeta(meta){meta.url=pathToFileURL(file).href;}});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),E=ns('bossEncounter'),T=ns('sectWar'),G=ns('guildStudio'),R=ns('sect'),date=Date.parse('2026-12-30T00:00:00+07:00');

const H=ns('guildHeadquarters'),M=ns('studioWorldModel'),D=ns('data'),A=ns('guildHeadquartersArt'),N=ns('navigation');
const L=ns('guildDaily'),F=ns('guildDefense');
const A2=ns('guildAscension'),C=ns('guildContest');

const B=ns('guildRetreat'), s=T.newSectWar();
assert(G.guildFound(s,'Retreat Lab','thanh_van',date));const g=s.guildStudio.guild,student=G.guildApplications(g)[0].id;
assert(G.guildRecruit(s,student,true,date));assert(!B.mentorOptions(s,date).length);assert(G.guildDonate(s,40,date));
assert(B.upgradeHouse(s,date));assert(!B.upgradeHouse(s,date));assert(B.houseAction(s,'plant',date));assert(!B.houseAction(s,'harvest',date));assert(B.houseAction(s,'harvest',date+30000));assert(!B.houseAction(s,'plant',date+30000));
assert(B.houseAction(s,'meditate',date));assert(B.houseAction(s,'collect',date+30000));assert(!B.houseAction(s,'collect',date+30000));
assert(B.invitePupil(s,student,date));assert(!B.answerMentor(s,true,date));assert(G.guildSetActor(s,student));assert(B.answerMentor(s,true,date));assert.equal(B.retreatPerson(g,student).house,0);assert(G.guildSetActor(s,'founder'));assert(B.startLesson(s,student,date));assert(!B.collectLesson(s,date));assert(B.collectLesson(s,date+20000));assert(!B.startLesson(s,student,date+20000));
const mapMod=mod('src/guildRetreatMaps.js');await mapMod.link((a,b)=>mod(path.resolve(path.dirname(b.identifier),a)));await mapMod.evaluate();const maps=mapMod.namespace,project=M.emptyProject();for(let f=1;f<=5;f++){const map=maps.buildMysticMap(f);project.maps[map.id]=map;}const house=maps.buildPersonalHouse(3);project.maps[house.id]=house;assert.deepEqual(Array.from(M.validateProject(project).errors),[]);M.applyProject(project);
const hp=S.createDefaultProfile({name:'House Test'});hp.zoneId=B.HOUSE_ID;Object.defineProperty(hp,'_studioSandbox',{value:true});const hw=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:hp,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});assert(hw.zone.safe);for(const station of maps.HOUSE_STATIONS){const nav=new N.Navigator(hw.zone,hw.obstacles,'walk',hw.terrainField('walk'));assert(nav.plan(hw.player,station).length);hw.moveTarget={x:station.x,y:station.y};for(let j=0;j<200&&Math.hypot(hw.player.x-station.x,hw.player.y-station.y)>55;j++)hw.update(.05);assert(Math.hypot(hw.player.x-station.x,hw.player.y-station.y)<=85);}hw.render();
for(let f=1;f<=5;f++)D.ZONES[B.mysticId(f)].instance=true;
function world(f,realm){const p=S.createDefaultProfile({name:'Test'});p.zoneId=B.mysticId(f);p.realmIdx=realm;Object.defineProperty(p,'_studioSandbox',{value:true});return new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});}
assert(!A2.beginMystic(s,2,14,'sword',false,date));
let w,rep,t;
function clear(f,now,realm=14){
 t=A2.beginMystic(s,f,realm,'sword',false,now);assert(t);assert(A2.activateGuildContest(s,t.id));w=world(f,realm);assert(C.startGuildContest(w,t));const xp=w.profile.xp;const st=S.computeStats(w.profile);
 for(let k=0;k<34;k++)w.update(.05);assert.equal(w.guildContest.wave,1);assert(w.enemies.length>=3);
 for(const e of w.enemies)w.damageEnemy(e,st.atk*100,st,true);
 for(let k=0;k<45;k++)w.update(.05);assert.equal(w.guildContest.wave,2);assert(w.enemies.some(e=>e.boss));for(const e of w.enemies)w.damageEnemy(e,st.atk*100,st,true);
 w.update(.05);rep=C.guildContestReport(w);assert.equal(rep.status,'victory');assert.equal(w.profile.xp,xp);assert(A2.settleGuildContest(s,rep,now));assert(!A2.settleGuildContest(s,rep,now));w.render();
}
clear(1,date,0);assert(B.retreatPerson(g,'founder').manuals.includes('ward'));assert(!A2.beginMystic(s,1,0,'sword',false,date));assert(!A2.beginMystic(s,2,14,'sword',false,date));
assert(B.offerLegacy(s,student,'ward'));assert(G.guildSetActor(s,student));assert(B.answerLegacy(s,true));assert(!B.answerLegacy(s,true));assert(B.retreatPerson(g,student).manuals.includes('ward'));assert(B.retreatPerson(g,'founder').manuals.includes('ward'));assert(G.guildSetActor(s,'founder'));
g.ascension.level=4;assert(!A2.beginMystic(s,2,0,'sword',false,date));clear(2,date);clear(3,date);assert(!A2.beginMystic(s,4,14,'sword',false,date));
const next=date+86400000;clear(4,next);clear(5,next);assert.equal(B.retreatPerson(g,'founder').floor,5);assert(B.retreatPerson(g,'founder').manuals.includes('seal'));assert(B.upgradeHouse(s,next));assert(B.upgradeHouse(s,next));assert(!B.upgradeHouse(s,next));
assert(B.houseAction(s,'brew',next));assert(B.equipLegacy(s,'ward'));t=A2.beginMystic(s,1,0,'sword',true,next);assert(t.flask);assert(A2.activateGuildContest(s,t.id));w=world(1,0);assert(C.startGuildContest(w,t));w.player.hp*=.5;assert(C.castLegacy(w));assert(!C.castLegacy(w));assert(C.useMysticFlask(w));assert(!C.useMysticFlask(w));w.player.hp=0;w.update(.05);rep=C.guildContestReport(w);assert.equal(rep.status,'defeat');assert(A2.settleGuildContest(s,rep,next));
assert(G.guildRemove(s,student,next));assert(!B.retreatData(g).bonds[student]);assert(T.writeSectWar(localStorage,s));assert.equal(B.retreatPerson(T.readSectWar(localStorage).guildStudio.guild,'founder').floor,5);assert(![...storage.keys()].some(k=>/save/i.test(k)));
console.log('PASS: house levels/timers, mentor consent, lesson, manual copy, five maps/two waves, limits, realm/guild gates, real damage, flask+legacy cooldown, old save isolation.');

const natural=world(1,0);assert(C.startGuildContest(natural,{id:'natural',mode:'mystic',floor:1,legacy:'ward'}));
for(const k of ['hp','mp'])if(natural.profile.autoHeal?.[k])natural.profile.autoHeal[k].enabled=false;
let hurt=false,hit=false;
for(let i=0;i<3000&&natural.guildContest;i++){const live=natural.enemies.filter(e=>!e.dead&&e.hp>0).sort((a,b)=>Math.hypot(a.x-natural.player.x,a.y-natural.player.y)-Math.hypot(b.x-natural.player.x,b.y-natural.player.y));const e=live[0];if(e){const d=Math.hypot(e.x-natural.player.x,e.y-natural.player.y);if(d>70)natural.moveTarget={x:e.x,y:e.y};else{natural.moveTarget=null;natural.targetEnemyId=e.id;natural.useBasicAttack();natural.useSkill(0);natural.useSkill(1);}if(e.hp<e.maxHp)hit=true;}if(natural.player.hp<S.computeStats(natural.profile).maxHp){hurt=true;if(natural.player.hp<S.computeStats(natural.profile).maxHp*.7)C.castLegacy(natural);}natural.update(.05);}
const naturalResult=C.guildContestReport(natural);assert(hit&&hurt,'normal combat both sides');console.log('Natural floor 1:',naturalResult.status,naturalResult.kills,Math.round(naturalResult.elapsed));assert.equal(naturalResult.status,'victory');
