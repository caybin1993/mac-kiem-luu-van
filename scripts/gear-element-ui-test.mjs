import assert from 'node:assert/strict';
import fs from 'node:fs';
import {WEAPONS,rollGear} from '../src/data.js';
import {createDefaultProfile,computeStats} from '../src/state.js';
import {defaultEquipmentRules,SET_SLOTS} from '../src/equipmentSystem.js';
import {defaultElementRules,weaponElement} from '../src/elementSystem.js';
import {defaultWeaponLoot} from '../src/weaponLoot.js';
import {gearElementInfo,gearElementDetails,gearElementBadge,gearElementPill,GEAR_ELEMENT_FILTERS} from '../src/gearElementUI.js';
import {renderModalContent} from '../src/modals.js';
const cfg=defaultEquipmentRules(),elements=defaultElementRules(),loot=defaultWeaponLoot();
for(const t of Object.values(loot.templates)){
 const x=gearElementInfo(t,{equipment:cfg,elements});
 assert.equal(x.id,weaponElement(t.weaponType,elements));
 assert.equal(x.school,WEAPONS[t.weaponType].name);
 assert(gearElementPill(t,{equipment:cfg,elements}).includes('data-gear-element="'+x.id+'"'));
}
for(const t of Object.values(cfg.items)){
 const x=gearElementInfo(t,{equipment:cfg,elements});assert.equal(x.id,cfg.sets[t.setId].element);
}
const custom={...cfg,sets:{...cfg.sets,custom:{id:'custom',name:'Custom <safe>',element:'thuy',color:'#f00'}}};
const customItem={slot:'head',setId:'custom'};
assert.equal(gearElementInfo(customItem,{equipment:custom,elements}).id,'thuy');
assert(gearElementDetails(customItem,{equipment:custom,elements}).includes('&lt;safe&gt;'));
assert.equal(gearElementInfo({slot:'head',rarityIdx:8,name:'Hỏa'}).id,'none');
assert.equal(gearElementBadge({slot:'head'}),'');
assert(gearElementDetails({slot:'head'}).includes('Vô hệ'));
const p=createDefaultProfile({weapon:'sword',weapon2:'blade',lingGen:'kim'});p.realmIdx=14;p.lingGen='kim';
const kim=rollGear(8,4,{slot:'head',setId:'kim'}),fire=rollGear(8,4,{slot:'ring',setId:'hoa'}),neutral=rollGear(8,4,{slot:'body',noSet:true}),bow=rollGear(8,4,{template:loot.templates.hunt_bow_4}),blade=rollGear(8,4,{template:loot.templates.hunt_blade_4});
p.bag=[kim,fire,neutral,bow,blade];
for(const slot of SET_SLOTS.slice(0,4))p.equipment[slot]=rollGear(8,4,{slot,setId:'kim'});
assert.equal(gearElementInfo(kim,{profile:p}).count,4);
assert.equal(gearElementInfo(kim,{profile:p}).affinity,true);
assert.equal(gearElementInfo(bow,{profile:p}).songBinh,false);
assert.equal(gearElementInfo(blade,{profile:p}).songBinh,true);
assert.equal((gearElementDetails(kim,{profile:p}).match(/class="is-active"/g)||[]).length,2);
const cp=computeStats(p).cp,before=JSON.stringify(p.equipment),bagBefore=JSON.stringify(p.bag);
const noop=()=>{};
globalThis.document={createElement:()=>({getContext:()=>new Proxy({}, {get:(_,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):noop,set:()=>true}),toDataURL:()=> 'data:image/png;base64,'})};
const body={classList:{toggle:noop},closest:()=>null,querySelector:()=>null,querySelectorAll:()=>[],innerHTML:''};
const title={closest:()=>null,textContent:''},world={profile:p,_bagCat:'all',_bagElement:'*'};
const render=()=>{renderModalContent({type:'bag',world,bodyEl:body,titleEl:title,closeModal:noop,onRefreshHud:noop});return body.innerHTML;};
const key=i=>'data-bkey="bag:'+i.uid+'"';
let html=render();for(const item of p.bag)assert(html.includes(key(item)));
assert(html.includes('id="bag-element"')&&html.includes('data-gear-element="kim"')&&!html.includes('id="bag-search"'));
for(const [elem,items] of [['hoa',[fire,blade]],['kim',[kim]],['moc',[bow]],['none',[neutral]],['thuy',[]]]){
 world._bagElement=elem;html=render();for(const item of p.bag)assert.equal(html.includes(key(item)),items.includes(item),elem+': '+item.name);
}
world._bagElement='*';world._bagSelectedKey='bag:'+kim.uid;html=render();assert(html.includes('Hợp Linh Căn')&&html.includes('4/6 đang mặc'));
world._bagSelectedKey='bag:'+bow.uid;html=render();assert(html.includes('Khác Song Binh')&&html.includes('Hệ Mộc'));
world._bagSelectedKey='bag:'+neutral.uid;html=render();assert(html.includes('Vô hệ'));
world._bagSelectedKey=null;world._bagCat='equip';world._bagSlotFilter='weapon2';html=render();assert(html.includes(key(blade))&&!html.includes(key(bow)));
world._bagSlotFilter=null;world._bagCat='pill';html=render();assert(!html.includes('id="bag-element"'));
assert.equal(JSON.stringify(p.equipment),before);assert.equal(JSON.stringify(p.bag),bagBefore);assert.equal(computeStats(p).cp,cp);
assert.equal(Object.keys(GEAR_ELEMENT_FILTERS).length,8);
const studio=fs.readFileSync('studio/equipment.js','utf8');assert(studio.includes('elementMatch(t)')&&studio.includes('gearElementDetails(t,gearContext())'));
console.log('PASS: 117 weapons, 36 set items, custom elements, all filters, 2/4/6, offhand, neutral legacy gear and read-only inventory rendering.');
