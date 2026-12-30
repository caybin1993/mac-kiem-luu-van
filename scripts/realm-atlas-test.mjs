import assert from 'node:assert/strict';
import fs from 'node:fs';
import {emptyProject,applyProject} from '../src/studioWorldModel.js';
import {addVanduRegion} from '../src/studioRegionPack.js';
import {addDemonRegion} from '../src/studioDemonRegion.js';
import {addRealmRoutes} from '../src/studioRealmRoutes.js';
import {ZONES} from '../src/data.js';
import {REALM_ART,realmMaps,realmPinPositions,realmAtlasEdges,realmAtlasMarkup,realmAtlasQuick,activateRealmDestination} from '../src/realmAtlas.js';

applyProject(addRealmRoutes(addDemonRegion(addVanduRegion(emptyProject()))));
const maps=Object.values(ZONES);
for(const [realm,count] of Object.entries({mortal:20,frontier:13,spirit:11,demon:4})){
 const list=realmMaps(maps,realm),layout=realmPinPositions(maps,realm);
 assert.equal(list.length,count);assert.equal(Object.keys(layout.positions).length,count);
 assert.equal(new Set(Object.values(layout.positions).map(p=>p.x+'|'+p.y)).size,count);
 for(const p of Object.values(layout.positions))assert(p.x>=10&&p.x<=90&&p.y>=5&&p.y<=95);
 const html=realmAtlasMarkup(maps,realm,list[0].id,'village',['village'],{targetZone:list[0].id});
 assert.equal((html.match(/class="realm-atlas-pin /g)||[]).length,count);
 assert(REALM_ART[realm].startsWith('/assets/realm-atlas/'));
 assert(html.includes('<img class="realm-landscape-art" src="'+REALM_ART[realm]+'"'));
 assert(!html.includes('--realm-art:url('));assert(html.includes('realm-art-frame'));
 assert(!html.includes('data-realm-toggle-routes'));assert(!html.includes('data-world-travel'));assert(!html.includes('realm-atlas-selection-container'));
 assert(realmAtlasMarkup(maps,realm,list[0].id,'village',[],null,{studio:true}).includes('Chỉnh sửa'));
 for(const z of list)assert(html.includes('data-realm-map="'+z.id+'"'));
 for(const {a,b} of realmAtlasEdges(maps,realm))assert(ZONES[a].portals.some(p=>p.target===b)||ZONES[b].portals.some(p=>p.target===a));
}
const extra={id:'new_future_map',name:'Tân Cảnh <thử>',chapter:'Ma Giới · Tân Cảnh',portals:[],spawns:[]};
const custom=[...maps,extra];
const placement=realmPinPositions(custom,'demon');assert.equal(placement.extraRows,1);assert(placement.positions[extra.id].y>placement.positions.u_minh_ma_uyen.y);
assert(realmAtlasMarkup(custom,'demon',extra.id,'village').includes('Tân Cảnh &lt;thử&gt;'));
assert(!realmAtlasQuick(maps,'mortal','swordTomb','village').includes('data-world-travel'));
assert(realmAtlasQuick(maps,'mortal','village','village').includes('disabled'));
const actions=[];const fakeWorld={zone:{id:'village'},toggleAutoHunt(v){actions.push(['auto',v])},loadZone(id,spawn){actions.push(['load',id,spawn])},startDungeon(){actions.push(['dungeon'])},onOpenModal(type){actions.push(['modal',type])},onAlert(msg){actions.push(['alert',msg])}};
const close=()=>actions.push(['close']);
assert(activateRealmDestination(fakeWorld,ZONES.pine,close));assert.deepEqual(actions.splice(0),[['auto',false],['load','pine',true],['close']]);
assert(activateRealmDestination(fakeWorld,ZONES.village,close));assert.deepEqual(actions.splice(0),[['close']]);
assert(activateRealmDestination(fakeWorld,ZONES.trang_vien,close));assert.deepEqual(actions.splice(0),[['auto',false],['load','trang_vien',true],['close']]);
assert(activateRealmDestination(fakeWorld,ZONES.u_minh_ma_uyen,close));assert.deepEqual(actions.splice(0),[['auto',false],['load','u_minh_ma_uyen',true],['close']]);
assert(activateRealmDestination(fakeWorld,ZONES.swordTomb,close));assert.deepEqual(actions.splice(0),[['dungeon'],['close']]);
assert(activateRealmDestination(fakeWorld,ZONES.loi_dai,close));assert.deepEqual(actions.splice(0),[['modal','arena']]);
fakeWorld.startDungeon=()=>false;assert.equal(activateRealmDestination(fakeWorld,ZONES.swordTomb,close),false);assert.equal(actions.length,0);
assert.equal(activateRealmDestination(fakeWorld,{id:'future_instance',instance:true},close),false);assert.equal(actions[0][0],'alert');
for(const src of Object.values(REALM_ART)){
 const file=src.startsWith('/')?'.'+src:src;if(!fs.existsSync(file))throw Error('Thiếu ảnh địa đồ: '+file);
 const b=fs.readFileSync(file);assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');assert(b.readUInt32BE(16)>500&&b.readUInt32BE(20)>500);
}
console.log('PASS illustrated realm atlas: 48 map pins, four original PNG assets, real directed portal data, route markers, dynamic draft map placement, safe special maps, escaped labels.');
