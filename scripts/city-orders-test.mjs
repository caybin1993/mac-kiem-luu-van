import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {RELEASE35} from '../src/release35Data.js';
import {applyProject} from '../src/studioWorldModel.js';
import {ZONES} from '../src/data.js';
import {createDefaultProfile,normalizeLoadedProfile} from '../src/state.js';
import {CITY_NPC_ART,cityNpcIdentity} from '../src/cityNpcArt.js';
import {CITY_ORDERS,CITY_ORDER_HUBS,cityOrderState,acceptCityOrder,recordCityOrder,claimCityOrder} from '../src/cityOrders.js';
import {renderCityNpcOrders,renderCityOrderBoard} from '../src/cityOrdersUI.js';
applyProject(RELEASE35);
const hashes=new Set(),names=new Set();
for(const [city,npcs] of Object.entries(CITY_NPC_ART)){
 assert(ZONES[city],city);
 for(const [role,art] of Object.entries(npcs)){
  assert(ZONES[city].npcs.some(n=>n.id===role||role==='guide'&&n.id.startsWith('region_guide_')),city+':'+role);
  const file=fs.readFileSync('.'+art.src);
  assert.equal(file.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(file.readUInt32BE(16),80);assert.equal(file.readUInt32BE(20),96);assert.equal(file[25],6);
  hashes.add(crypto.createHash('sha256').update(file).digest('hex'));names.add(art.name);
 }
}
assert.equal(hashes.size,29);assert.equal(names.size,29);
assert.equal(CITY_ORDER_HUBS.length,7);assert.equal(new Set(CITY_ORDERS.map(q=>q.id)).size,21);
const p=createDefaultProfile();p._studioSandbox=true;p.npcSideQuests={claimed:{sq_elder_1:true}};
for(const q of CITY_ORDERS){
 const zone=ZONES[q.target];assert(zone&&!zone.safe&&!zone.instance,q.id);
 assert(ZONES[q.city].npcs.some(n=>n.id===q.npc||q.npc==='guide'&&n.id.startsWith('region_guide_')),q.id);
 if(q.type==='boss')assert(zone.spawns.some(s=>s.boss),q.id);
 if(q.type==='kill')assert(zone.spawns.some(s=>!s.boss),q.id);
 if(q.type==='herb')assert(zone.props.some(h=>h.herbId),q.id);
 p.zoneId=q.city;
 recordCityOrder(p,q.type,q.target);assert.equal(cityOrderState(p,q.id).progress,0);
 assert(!acceptCityOrder(p,q.id,q.city,'wrong').ok);
 assert(acceptCityOrder(p,q.id,q.city,q.npc).ok);assert(!acceptCityOrder(p,q.id,q.city,q.npc).ok);
 assert(renderCityNpcOrders(p,q.city,q.npc).includes(q.id));
 recordCityOrder(p,q.type,'wrong');recordCityOrder(p,'wrong',q.target);assert.equal(cityOrderState(p,q.id).progress,0);
 p.zoneId=q.target;for(let n=0;n<q.goal+2;n++)recordCityOrder(p,q.type,q.target);
 assert.equal(cityOrderState(p,q.id).status,'ready');assert.equal(cityOrderState(p,q.id).progress,q.goal);
 assert(!claimCityOrder(p,q.id,q.city,q.npc).ok);p.zoneId=q.city;
 const [xp,jade]=[p.xp,p.jade];assert(claimCityOrder(p,q.id,q.city,q.npc).ok);
 assert.equal(p.xp,xp+q.xp);assert.equal(p.jade,jade+q.jade);assert(!claimCityOrder(p,q.id,q.city,q.npc).ok);
}
assert(p.npcSideQuests.claimed.sq_elder_1);assert(renderCityOrderBoard(p,'city').includes('21/21'));
const restored=normalizeLoadedProfile(JSON.parse(JSON.stringify(p)));assert(restored.npcSideQuests.claimed.sq_elder_1);
assert(CITY_ORDERS.every(q=>cityOrderState(restored,q.id).status==='claimed'));
assert(cityNpcIdentity('village','region_guide_village'));
// Kiểm tra lưu thực vào storage giả, lỗi lưu phải hoàn tác nhận hoặc trả.
const writes=new Map();let fail=false;
globalThis.localStorage={getItem:k=>writes.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');writes.set(k,v);},removeItem:k=>writes.delete(k)};
const t=createDefaultProfile();t.zoneId='village';const id='ct_village_chief';
fail=true;assert(!acceptCityOrder(t,id,'village','chief').ok);assert.equal(cityOrderState(t,id).status,'available');
fail=false;assert(acceptCityOrder(t,id,'village','chief').ok);assert(writes.size);
for(let i=0;i<6;i++)recordCityOrder(t,'kill','pine');
const xp=t.xp,jade=t.jade;fail=true;assert(!claimCityOrder(t,id,'village','chief').ok);assert.equal(t.xp,xp);assert.equal(t.jade,jade);assert.equal(cityOrderState(t,id).status,'ready');
fail=false;assert(claimCityOrder(t,id,'village','chief').ok);
console.log('PASS: 29 ảnh và tên NPC riêng, 7 địa phương, 21 nhiệm vụ đúng mục tiêu, lưu cũ, không thưởng lặp, hoàn tác lỗi lưu.');
