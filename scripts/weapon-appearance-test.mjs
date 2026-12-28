import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createDefaultProfile,equipFromBag,switchActiveWeaponSlot,computeStats} from '../src/state.js';
import {rollGear,WEAPONS} from '../src/data.js';
import {getActiveWeaponLevel} from '../src/weaponLevels.js';
import {appearanceFromTemplate,equippedWeaponAppearance,drawWeaponRarityAura,WEAPON_RARITY_APPEARANCES} from '../src/weaponAppearance.js';
import {defaultWeaponLoot,validateWeaponLoot} from '../src/weaponLoot.js';
import {localRunUrl,createLocalRunSession,localRunAssets} from '../src/studioLocalRun.js';
import {launchWeaponFlight,tickWeaponFlight,drawWeaponFlight} from '../src/weaponFlight.js';
import {drawCharacterSprite} from '../src/sprites.js';
const cfg=defaultWeaponLoot(),state=JSON.parse(fs.readFileSync('.studio-data/world.json','utf8')),project={...state.draft,equipment:{...state.draft.equipment,weaponLoot:cfg}};
assert.equal(new Set(WEAPON_RARITY_APPEARANCES.map(x=>x.style)).size,9);
const ctx=new Proxy({calls:[],drawImage(...a){this.calls.push(['image',...a]);},fillRect(...a){this.calls.push(['pixel',...a]);}}, {get(o,k){return k in o?o[k]:k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{};},set(o,k,v){o[k]=v;return true;}});
for(const w of Object.keys(WEAPONS)){
 const p=createDefaultProfile({weapon:w});p.realmIdx=14;p._studioSandbox=true;p._equipmentRules=project.equipment;p.slotEnhance.weapon=42;p.mastery[w].level=10;p.weaponEvolution[w]=10;
 const old=getActiveWeaponLevel(p,w);
 const images=new Set();
 for(let rarity=0;rarity<9;rarity++){
  const t=cfg.templates['hunt_'+w+'_'+rarity],g=rollGear(10,rarity,{template:t});p.bag.push(g);assert(equipFromBag(p,g.uid));const a=equippedWeaponAppearance(p,w);assert.equal(a.rank,rarity);assert.equal(a.uid,g.uid);assert(fs.existsSync(a.asset));images.add(a.asset);
  const before=computeStats(p).cp;for(const stowed of [true,false])for(const facing of [-1,1])drawCharacterSprite(ctx,0,0,{weapon:w,weaponLevel:old,weaponAppearance:a,weaponStowed:stowed,facing,dirMode:'right',scale:2,walkPhase:1.5});
  assert.equal(computeStats(p).cp,before);assert.equal(p.slotEnhance.weapon,42);assert.equal(getActiveWeaponLevel(p,w),old);
  const mini={...ctx,calls:[]};drawWeaponRarityAura(ctx,a,{stowed:true});
 }
 assert.equal(images.size,9);
 const off=p.dualWeapons[1],g=rollGear(10,2,{template:cfg.templates['hunt_'+off+'_2']});p.bag.push(g);assert(equipFromBag(p,g.uid));switchActiveWeaponSlot(p,'weapon2');assert.equal(equippedWeaponAppearance(p).rank,2);switchActiveWeaponSlot(p,'weapon');assert.equal(equippedWeaponAppearance(p).rank,8);
 const normal=JSON.parse(JSON.stringify(p));delete normal._studioSandbox;assert.equal(equippedWeaponAppearance(normal).rank,8);assert.equal(equippedWeaponAppearance(normal).asset,cfg.templates['hunt_'+w+'_8'].asset);
}
const t=cfg.templates.hunt_sword_8;t.worldAsset='assets/weapons/sword/lv10.png';t.worldScale=1.25;t.vfxColor='#123456';t.vfxStyle='lightning';t.vfxIntensity=.8;
const look=appearanceFromTemplate(t);assert.equal(look.asset,t.worldAsset);assert.equal(look.color,t.vfxColor);assert.equal(look.size,1.25);assert.deepEqual(validateWeaponLoot(cfg),[]);
const invalid=structuredClone(cfg);invalid.templates[t.id].worldAsset='../../private.png';invalid.templates[t.id].vfxIntensity=100;assert(validateWeaponLoot(invalid).length>=2);
const session=createLocalRunSession({...state,draft:project},{source:'draft',map:'tea',weapon:'sword',realm:14,mastery:8,display:'wide',revision:state.revision,hunt:t.id});
assert.equal(session.profile.equipment.weapon.templateId,t.id);assert.equal(equippedWeaponAppearance(session.profile).asset,t.worldAsset);assert(localRunAssets(session).includes(t.worldAsset));assert(localRunUrl({source:'draft',map:'tea',weapon:'sword',realm:14,mastery:8,display:'wide',hunt:t.id},state.revision).includes('hunt=hunt_sword_8'));
const w={profile:session.profile,zone:{id:'tea'},player:{x:20,y:20,facing:1,dirMode:'right',aimAngle:0,walkPhase:0}};
launchWeaponFlight(w,'sword',5,{radius:100,color:'#ffffff'},{x:120,y:20},0);assert.equal(w.weaponFlight.look.rank,8);assert.equal(w.weaponFlight.color,t.vfxColor);tickWeaponFlight(w,.12);drawWeaponFlight(ctx,w.weaponFlight);
const gear=rollGear(1,0,{template:cfg.templates.hunt_sword_0});session.profile.bag.push(gear);assert(equipFromBag(session.profile,gear.uid));tickWeaponFlight(w,.05);assert.equal(w.weaponFlight,null);
console.log('PASS 117 equipped appearances, 9 aura styles, both directions, sheathed/following, dual slot swap, old save/evolution/enhancement, custom sprite validation, local run and live flight cancellation.');
