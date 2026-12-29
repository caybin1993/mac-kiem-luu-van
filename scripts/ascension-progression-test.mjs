import fs from 'node:fs';
import assert from 'node:assert/strict';
import {REALMS,WEAPONS} from '../src/data.js';
import {createDefaultProfile,computeStats,getOfflineCultivationGain} from '../src/state.js';
import {auditProgression} from '../src/progressionAudit.js';
import {realmCapFor,meditationGainFor,validRealmProgression} from '../src/realmProgression.js';
import {createLocalRunSession} from '../src/studioLocalRun.js';
import {beginTribulation,finishTribulation} from '../src/forgeTribulation.js';
import {BLOODLINES,normalizeDepth,awakenBlood,levelBlood} from '../src/cultivationDepth.js';
import {bloodlinePanelHtml,drawBloodlineAura} from '../src/bloodlineVisual.js';
const state=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')),p=state.draft;
assert(validRealmProgression(p.realmProgression));assert(!state.released.realmProgression);
const cfg={source:'draft',revision:state.revision,map:'village',realm:0,weapon:'sword',mastery:1,display:'wide',character:''};
const player=createLocalRunSession(state,cfg).profile,legacy=createDefaultProfile({weapon:'sword'});
assert.equal(computeStats(player).realm.xpCap,1700);assert.equal(computeStats(legacy).realm.xpCap,800);
assert(!JSON.stringify(player).includes('_realmProgression'));assert.equal(meditationGainFor(legacy),12);assert.equal(meditationGainFor(player),1);
player.offlinePendingSec=3600;legacy.offlinePendingSec=3600;assert.equal(getOfflineCultivationGain(legacy).xp,1440);assert.equal(getOfflineCultivationGain(player).xp,1500);
player.realmIdx=REALMS.find(r=>r.tribulation).id;player.xp=REALMS[player.realmIdx].xpCap;assert.equal(beginTribulation(player),null);player.xp=realmCapFor(player);const tr=beginTribulation(player);assert(tr);assert(finishTribulation(player,tr,true).success);
const results=[];for(const id of Object.keys(WEAPONS)){const a=auditProgression(p,id);assert(a.valid&&a.farmMinutes/60>=78&&a.farmMinutes/60<=100);results.push([id,Math.round(a.farmMinutes/6)/10]);}
player.realmIdx=14;player.jade=10000;for(let i=3;i<=6;i++)player.items['herb'+i]=100;
const mock=new Proxy({},{get:(o,k)=>o[k]??(()=>{})});
for(const b of BLOODLINES){assert(awakenBlood(player,b.id).ok);assert(levelBlood(player,b.id).ok);assert.match(bloodlinePanelHtml(player,normalizeDepth(player)),new RegExp('assets/bloodlines/'+b.id+'.png'));assert(fs.existsSync('assets/bloodlines/'+b.id+'.png'));drawBloodlineAura(mock,player,{x:0,y:0},1);}
console.log('PASS: legacy save, sandbox caps, meditation/offline, tribulation, 3 bloodlines, 13 weapon progression estimates',JSON.stringify(results));
