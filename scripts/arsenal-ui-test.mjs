import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createDefaultProfile } from '../src/state.js';
import { renderModalContent } from '../src/modals.js';
import { inheritanceMarkup } from '../src/inheritanceUI.js';
import { ensureInheritance,combineManual,learnManual } from '../src/inheritance.js';
const noop=()=>{};
globalThis.document={createElement:()=>({getContext:()=>new Proxy({}, {get:(_,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):noop,set:()=>true}),toDataURL:()=> 'data:image/png;base64,'})};
const p=createDefaultProfile();p.realmIdx=10;p.nguyenBao=35000;p.mastery.sword.level=12;
const world={profile:p};const body={classList:{toggle:noop},closest:()=>null,querySelector:()=>null,querySelectorAll:()=>[],innerHTML:''};const title={closest:()=>null,textContent:''};
for(const pane of ['enhance','forge','skills','loadout'])for(const slot of ['weapon','weapon2']){
  world._vbcPane=pane;world._vbcFocusSlot=slot;renderModalContent({type:'weapons',world,bodyEl:body,titleEl:title,closeModal:noop,onRefreshHud:noop});const h=body.innerHTML;
  assert(h.includes('class="arsenal-screen"'));assert(h.includes(`data-vbc-pane="${pane}" class="is-current"`));assert(!h.includes('undefined'));
  if(pane==='enhance'){assert(h.includes(`data-vbc-enh="${slot}"`));assert(!h.includes('data-wlv-weapon='));}
  if(pane==='forge'){assert.equal((h.match(/data-wlv-weapon=/g)||[]).length,10);assert(!h.includes('data-vbc-enh='));}
  if(pane==='skills'){assert.equal((h.match(/<details class="arsenal-skill /g)||[]).length,10);assert(h.includes('data-vbc-library='));}
  if(pane==='loadout'){assert.equal((h.match(/data-dslot-i=/g)||[]).length,10);assert(!h.includes('data-vbc-enh='));}
}
const s=ensureInheritance(p);s.fragments.sword=32;s.seals=12;assert(combineManual(p,'sword').ok);assert(learnManual(p,'sword','slayer').ok);
const h=inheritanceMarkup(p,{weapon:'sword'});assert.equal((h.match(/data-inh-weapon=/g)||[]).length,13);assert(h.includes('Phong Hồn'));assert(h.includes('data-inh-action="upgrade"'));assert.equal((h.match(/class="library-branch /g)||[]).length,3);
const l=inheritanceMarkup(p,{tab:'lineages'});assert.equal((l.match(/class="library-lineage /g)||[]).length,6);
for(const path of [...h.matchAll(/src="(assets\/[^"\s]+)"/g),...l.matchAll(/src="(assets\/[^"\s]+)"/g)])assert(fs.existsSync(path[1]),path[1]);
console.log('PASS: 8 arsenal pane/slot cases, 10 skill slots, 13 manual tiles, 3 branches, 6 lineages, asset paths.');
