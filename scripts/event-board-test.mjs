import assert from 'node:assert/strict';
import {EVENT_CHALLENGES,EVENT_ACTIVITIES,eventDay,eventWindow,eventStatus,joinEvent,recordEventProgress,claimEvent,eventCountdown} from '../src/eventBoard.js';
const now=m=>Date.parse(`2026-12-29T09:${String(m).padStart(2,'0')}:00+07:00`);
const p={items:{iron:4,sand:1}};
assert.equal(EVENT_CHALLENGES.length,4);assert.equal(EVENT_ACTIVITIES.length,4);
assert.equal(eventDay(Date.parse('2026-12-28T17:00:00Z')),'2026-12-29');
assert.deepEqual(eventWindow(EVENT_CHALLENGES[0],now(0)),{open:true,remaining:1200});
assert.deepEqual(eventWindow(EVENT_CHALLENGES[0],now(20)),{open:false,remaining:2400});
assert.equal(eventCountdown(1200),'00:20:00');
assert(!recordEventProgress(p,'hunt',20,now(0)));assert(!joinEvent(p,'hunt',now(20)));
assert(joinEvent(p,'hunt',now(0)));assert(recordEventProgress(p,'hunt',10,now(15)));
assert(!recordEventProgress(p,'hunt',10,now(20)));assert.equal(eventStatus(p,'hunt',now(21)).progress,10);
assert(recordEventProgress(p,'hunt',15,now(5)+3600000));assert(eventStatus(p,'hunt',now(20)+3600000).ready);
assert(!claimEvent(p,'hunt',now(21)+3600000,()=>false));assert.deepEqual(p.items,{iron:4,sand:1});
let snapshot;assert(claimEvent(p,'hunt',now(21)+3600000,x=>{snapshot=JSON.parse(JSON.stringify(x));return true;}));
assert.deepEqual(p.items,{iron:6,sand:2});assert(!claimEvent(snapshot,'hunt',now(22)+3600000,()=>true));
assert(!eventStatus(snapshot,'hunt',now(0)+86400000).claimed);assert(!recordEventProgress(snapshot,'hunt',20,now(0)+86400000));
assert(joinEvent(snapshot,'hunt',now(0)+86400000));assert(!joinEvent(snapshot,'hunt',now(0))); // clock rollback
for(const e of EVENT_CHALLENGES.slice(1)){const x={items:{}};assert(joinEvent(x,e.id,now(e.start)));assert(recordEventProgress(x,e.id,e.goal,now(e.start)));assert(claimEvent(x,e.id,now(e.start),()=>true));assert.deepEqual(x.items,e.reward);}
const online={cloudOwnerUid:'real',items:{}};assert(!joinEvent(online,'hunt',now(1)));assert(!claimEvent(online,'hunt',now(1),()=>true));
const sandbox={_studioSandbox:true,items:{}};assert(joinEvent(sandbox,'hunt',now(1)));assert(recordEventProgress(sandbox,'hunt',20,now(1)));assert(claimEvent(sandbox,'hunt',now(1),()=>{throw Error('Không ghi save thật');}));
console.log('PASS: 4 scheduled events, Vietnam time, enrollment, open-window progress, daily claim, save rollback/reload, cloud isolation and sandbox.');
