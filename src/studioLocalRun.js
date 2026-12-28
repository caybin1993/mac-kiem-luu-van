// Full-game local playtest. This module deliberately never loads a saved profile.
import {REALMS,WEAPONS,rollGear} from './data.js';
import {createDefaultProfile,canUseAdminTest,isAdminTestMode,equipFromBag} from './state.js';
import {BASE,emptyProject,getMap,allMapIds,validateProject,assetValid,upgradeLegacyDraftScale} from './studioWorldModel.js';
import {getCombat} from './studioCombatModel.js';
import {getContent} from './studioContentModel.js';
import {studioProfileConfig} from './studioContentRuntime.js';

export const LOCAL_RUN_SOURCES=['draft','released','base'];
export const LOCAL_RUN_DISPLAYS=['wide','near','landscape'];
export const localRunRequested=(loc=globalThis.location)=>canUseAdminTest(loc)&&isAdminTestMode(loc)&&new URLSearchParams(loc.search||'').has('studio');

function intParam(value,min,max,name){
 const n=Number(value);
 if(value===null||value===''||!Number.isSafeInteger(n)||n<min||n>max)throw Error(name+' không hợp lệ.');
 return n;
}
export function parseLocalRun(loc=globalThis.location){
 if(!localRunRequested(loc))return null;
 const q=new URLSearchParams(loc.search||''),source=q.get('studio'),map=q.get('map')||'village';
 if(!LOCAL_RUN_SOURCES.includes(source))throw Error('Nguồn dữ liệu thử không hợp lệ.');
 if(!/^[A-Za-z][A-Za-z0-9_]{1,63}$/.test(map))throw Error('ID bản đồ thử không hợp lệ.');
 const weapon=q.get('weapon')||'sword',display=q.get('display')||'wide';
 if(!Object.hasOwn(WEAPONS,weapon)||!LOCAL_RUN_DISPLAYS.includes(display))throw Error('Binh khí hoặc chế độ màn hình không hợp lệ.');
 const hunt=q.get('hunt')||'';if(hunt&&!/^hunt_[a-z]+_[0-8]$/.test(hunt))throw Error('ID binh khí thử không hợp lệ.');
 return {source,map,weapon,display,character:q.get('character')||'',...(hunt?{hunt}:{}),
  realm:!q.has('realm')||q.get('realm')==='auto'?'auto':intParam(q.get('realm'),0,REALMS.length-1,'Cảnh giới'),
  mastery:q.has('mastery')?intParam(q.get('mastery'),1,12,'Thuần thục'):1,
  revision:q.has('rev')?intParam(q.get('rev'),0,Number.MAX_SAFE_INTEGER,'Phiên bản'):null};
}
export function localRunProject(state,source){
 if(source==='base')return {project:emptyProject(),revision:null,label:'Bản game gốc'};
 if(!state||!LOCAL_RUN_SOURCES.includes(source))throw Error('Không đọc được dữ liệu Studio.');
 const released=source==='released',revision=released?state.releaseRevision:state.revision;
 if(released&&!(revision>0))throw Error('Studio chưa có bản xuất bản local. Hãy chọn bản nháp hoặc game gốc.');
 const project=state[source];
 if(!project||!Number.isSafeInteger(revision))throw Error('Không tìm thấy phiên bản thử.');
 return {project,revision,label:(released?'Bản xuất bản':'Bản nháp')+' '+revision};
}
export function localRunMaps(project){
 return allMapIds(project).map(id=>getMap(project,id)).filter(m=>m&&(m.id==='trang_vien'||(!BASE[m.id]?.instance&&!BASE[m.id]?.arena&&m.id!=='swordTomb'&&m.id!=='loi_dai')));
}
export function localRunUrl(config,revision=null){
 const q=new URLSearchParams({admin:'1',studio:config.source,map:config.map,realm:String(config.realm),weapon:config.weapon,mastery:String(config.mastery),display:config.display});
 if(config.character)q.set('character',config.character);
 if(config.hunt)q.set('hunt',config.hunt);
 if(revision!==null)q.set('rev',String(revision));
 return '/?'+q.toString();
}
// Resolve a single immutable snapshot and fresh player BEFORE GameWorld is created.
export function createLocalRunSession(state,config){
 const run=localRunProject(state,config.source);
 if(config.revision!==null&&run.revision!==config.revision)throw Error('Phiên bản Studio đã thay đổi. Mở lại Chạy game cục bộ để chọn bản mới nhất.');
 upgradeLegacyDraftScale(run.project);
 const v=validateProject(run.project);
 if(v.errors.length)throw Error('Dữ liệu Studio chưa hợp lệ: '+v.errors[0]);
 const map=localRunMaps(run.project).find(m=>m.id===config.map);
 if(!map)throw Error('Bản đồ đã chọn không có trong phiên bản này.');
 const content=getContent(run.project),combat=getCombat(run.project),character=studioProfileConfig(content,config.character);
 if(config.character&&!character)throw Error('Mẫu nhân vật không tồn tại trong bản thử.');
 const profile=createDefaultProfile({...character,name:character?.name||'Đạo Hữu Kiểm Thử',weapon:config.weapon});
 profile.realmIdx=config.realm==='auto'?map.realmTier:config.realm;
 profile.mastery[config.weapon]={level:config.mastery,hits:0};
 profile.zoneId=map.id;
 Object.defineProperties(profile,{_studioSandbox:{value:true},_studioLocalRun:{value:true}});
 if(run.project.equipment?.enabled)Object.defineProperty(profile,'_equipmentRules',{value:run.project.equipment,configurable:true});
 if(config.hunt){const loot=run.project.equipment?.weaponLoot,t=loot?.templates?.[config.hunt];if(!run.project.equipment?.enabled||!loot?.enabled||!t||t.weaponType!==config.weapon)throw Error('Binh khí thử không tồn tại hoặc sai hệ.');const g=rollGear(Math.max(1,profile.realmIdx+1),t.rarity,{template:t});profile.bag.push(g);if(!equipFromBag(profile,g.uid))throw Error('Chưa đủ cảnh giới trang bị binh khí thử.');}
 if(run.project.skillProgression?.enabled)Object.defineProperty(profile,'_skillProgression',{value:run.project.skillProgression,configurable:true});
 return {...run,config,map,profile,content,combat,character,warnings:v.warnings};
}
export function localRunAssets(session){
 const {project,content,combat}=session,p=content.presentation||{};
 return [...new Set([
  ...Object.values(project.maps).flatMap(m=>[m.background,...m.decorations.map(d=>d.asset)]),
  ...Object.values(combat.animations||{}).map(a=>a.asset),
  ...Object.values(combat.skills||{}).flatMap(s=>[s.iconAsset,s.vfxAsset]),
  ...Object.values(combat.skillOverrides||{}).flatMap(s=>[s.iconAsset,s.vfxAsset]),
  ...Object.values(project.equipment?.items||{}).map(i=>i.asset),
  ...Object.values(project.equipment?.weaponLoot?.templates||{}).flatMap(i=>[i.asset,i.worldAsset]),
  ...Object.values(project.skillProgression?.extras||{}).flatMap(s=>[s.iconAsset,s.vfxAsset]),
  ...Object.values(combat.vfxOverrides||{}).map(s=>typeof s==='string'?s:s?.asset),
  ...Object.values(content.items||{}).map(i=>i.asset),
  p.titleBgAsset,p.titleLogoAsset
 ].filter(assetValid))];
}
