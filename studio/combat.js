import {STOCK_MONSTERS,STOCK_SKILLS,STOCK_SKILL_MAP,LEGACY_SKILL_TYPES,LEGACY_SKILL_BOUNDS,resolveLegacySkill,CLIPS,CLIP_NAMES,ROLES,SHAPES,EFFECTS,VFX_BLENDS,VFX_BOUNDS,getCombat,emptyCombat,validCombatShape,makeMonster,makeAnimation,makeSkill,frameRect,animationFrame,makeCast,timelineHits,castForHit} from '/src/studioCombatModel.js';
import {copy,validateProject,allMapIds,getMap,LOCKED_MAPS,newId} from '/src/studioWorldModel.js';
import {validateRuntimeTerrain} from '/src/studioTerrainValidation.js';
import {drawAnimation,drawStudioCast} from '/src/studioCombatRuntime.js';
import {setVfxSheetOverrides,getVfxSheetSpec} from '/src/elementalVfxArt.js';
import {studioImage,loadStudioImage} from '/src/studioWorldRender.js';
import {gameAssets,preloadGameAssets} from '/src/assets.js';
import {ZONES,REALMS} from '/src/data.js';
import {getMonsterSprite} from '/src/sprites.js';
import {exactMonsterArtKey,monsterArtKey,tryGetCustomMonsterImage} from '/src/archetypeSprites.js';
import {BOSS_ANIMATION_NAMES,bossAnimationSpec} from '/src/bossAnimationSheets.js';
import {frontierSprite} from '/src/frontierArt.js';
import {getSkillIconUrl} from '/src/skillIcons.js';
import {confirmModal,openAssetPicker,attachOverflowMenu,createStudioSync,initQuickPalette} from '/studio/shared.js';
const $=id=>document.getElementById(id),canvas=$('stage'),g=canvas.getContext('2d'),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const types={monster:'monsters',animation:'animations',skill:'skills'},names={monster:'Yêu quái',animation:'Hoạt ảnh',skill:'Kỹ năng'};
const view=Object.hasOwn(types,new URLSearchParams(location.search).get('view'))?new URLSearchParams(location.search).get('view'):'monster',type=types[view];
let assetQuery='',project,revision=0,assets=[],selected='',filter='all',subFilter='all',dirty=false,undo=[],redo=[],clip='idle',playing=true,started=performance.now(),facing=1,sheetBox=null,selectedFrame=0,gameAssetsState='loading',uploadTarget='default';
const combat=()=>project.combat||=(emptyCombat()),overrides=()=>combat().skillOverrides||={},custom=()=>combat()[type],isCustom=()=>Object.hasOwn(custom(),selected);
const isOverriddenSkill=id=>view==='skill'&&Object.hasOwn(overrides(),id);
const presetAnimId=kind=>'studio_anim_'+String(kind).toLowerCase().replace(/[^a-z0-9_]+/g,'_').replace(/^_+|_+$/g,'').slice(0,48);
const isBaseAnim=id=>typeof id==='string'&&id.startsWith('studio_anim_');
const baseMonsterId=id=>'studio_mon_'+String(id).toLowerCase().replace(/[^a-z0-9_]+/g,'_').replace(/^_+|_+$/g,'').slice(0,48);
const isBaseMonster=id=>typeof id==='string'&&id.startsWith('studio_mon_');
const effectiveStockSkill=s=>view==='skill'&&s?.sourceId?resolveLegacySkill(combat(),s.schoolId,s):s;
const data=()=>isCustom()?custom()[selected]:stock().find(x=>x.id===selected);
function ensureEditableMonster(){
 if(view!=='monster')return null;
 if(isCustom())return custom()[selected];
 const src=stock().find(x=>x.id===selected);if(!src)return null;
 const id=baseMonsterId(src.id);
 if(!combat().monsters[id]){
  const m=makeMonster(id,src.id);
  m.name=src.name;
  combat().monsters[id]=m;
 }
 selected=id;
 return combat().monsters[id];
}
function ensureEditableAnimation(){
 if(view!=='animation')return null;
 if(isCustom())return custom()[selected];
 const src=stock().find(x=>x.id===selected);if(!src)return null;
 const id=presetAnimId(src.kind||src.id.replace(/^preset:/,''));
 if(!combat().animations[id]){
  const copyAnim=copy(src);
  delete copyAnim.kind;
  delete copyAnim.group;
  copyAnim.id=id;
  combat().animations[id]=copyAnim;
 }
 selected=id;
 return combat().animations[id];
}
const nodeId=()=> 'studio_'+newId().replaceAll('-','_').slice(0,48);
const sheetSets=[['linh_lo_coc_sheet.png',12,5,['dewHare','amberBee','woodTotem','flowerStag']],['dawn_seal_terrace_sheet.png',4,4,['sunScriptDeer','sealBladeSprite','amberMistFox','settingSunQilin']],['glass_tide_basin_sheet.png',4,4,['glassShellCrab','mirrorFinRay','tideRibbonSnake','mirrorSeaLeviathan']],['ember_bell_monastery_sheet.png',4,4,['cinderBellWolf','incenseWingMoth','furnaceSparrowhawk','redBellPhoenix']],['void_ink_archive_sheet.png',4,4,['inkLotusSpirit','folioOrbitCore','inkShardSwarm','inkVoidRegent']],['origin_prism_court_sheet.png',4,4,['prismTailFox','originWhiteCrane','splitSkyWyrm','originDualMonarch']]];
const playerSheetPresets=[
 ['playerNuFront','Nữ tu sĩ · Chính diện','assets/player_nu_front_4x3.png'],
 ['playerNuSide','Nữ tu sĩ · 3/4 ngang','assets/player_nu_side_4x3.png'],
 ['playerNamFront','Nam tu sĩ · Chính diện','assets/player_nam_front_4x3.png'],
 ['playerNamSide','Nam tu sĩ · 3/4 ngang','assets/player_nam_side_4x3.png']
].map(([kind,name,asset])=>{const a=makeAnimation('preset:'+kind,asset);a.name=name;a.cols=4;a.rows=3;a.clips.idle.frames=[0,1,2,3];a.clips.move.frames=[4,5,6,7];a.clips.attack.frames=[8,9,10,11];a.clips.cast.frames=[8,9,10,11];a.clips.hurt.frames=[0];a.clips.death.frames=[0];a.clips.spawn.frames=[0];return {...a,kind,group:'player'};});
const presets=[...playerSheetPresets,...sheetSets.flatMap(([file,cols,rows,kinds])=>kinds.map((kind,row)=>{const a=makeAnimation('preset:'+kind,'assets/monsters/'+file),n=row*cols;a.name=STOCK_MONSTERS.get(kind)?.name||[...STOCK_MONSTERS.values()].find(m=>m.spriteKey===kind)?.name||kind;a.cols=cols;a.rows=rows;const frames=(k,v)=>a.clips[k].frames=v;frames('idle',cols===12?[n,n+1,n+2,n+3]:[n]);frames('move',cols===12?[n+4,n+5,n+6,n+7]:[n+1,n+2]);frames('attack',cols===12?[n+8,n+9,n+10,n+11]:[n+3]);frames('cast',a.clips.attack.frames.slice());frames('hurt',[n]);frames('death',[n]);frames('spawn',[n]);return {...a,kind,group:'monster'};}))];
presets.push(...Object.keys(BOSS_ANIMATION_NAMES).map(kind=>({...bossAnimationSpec(kind),kind,group:'monster'})));
const stockRows=view==='animation'?presets:view==='monster'?[...STOCK_MONSTERS.values()].sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name,'vi')):STOCK_SKILLS.map(s=>({...s,id:s.sourceId}));
function stock(){return stockRows;}
const toast=(s,bad=false)=>{const el=$('toast');el.textContent=s;el.className='show'+(bad?' bad':'');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.className='',4500);};
function dialog(t,body){$('dialog-title').textContent=t;$('dialog-body').innerHTML=body;$('dialog').showModal();}
function checkpoint(){undo.push(copy(project));if(undo.length>60)undo.shift();redo=[];dirty=true;status();}
function status(){$('save-state').textContent='Bản nháp '+revision+(dirty?' · Chưa lưu':' · Đã lưu');$('undo').disabled=!undo.length;$('redo').disabled=!redo.length;}
function change(fn){checkpoint();fn();render();}
function restoreStack(from,to){if(!from.length)return;to.push(copy(project));project=from.pop();dirty=true;render();}
async function api(path,body){const r=await fetch('/api/studio/'+path,body?{method:'POST',headers:{'Content-Type':'application/json','x-mklv-studio':'1'},body:JSON.stringify(body)}:{cache:'no-store'});const j=await r.json();if(!r.ok)throw Error(j.error||j.errors?.join('\n')||'Lỗi yêu cầu '+r.status);return j;}
function validate(){const result=validateProject(project,new Set(assets.map(a=>a.id)));if(!result.errors.length)result.errors.push(...validateRuntimeTerrain(project,{server:true}));return result;}
function showValidation(){const v=validate();dialog('Kiểm tra dữ liệu',('<div class="notice">'+(v.errors.length?'Cần sửa '+v.errors.length+' lỗi':'Không phát hiện lỗi')+'</div>')+[...v.errors.map(x=>'<p class="error">'+esc(x)+'</p>'),...v.warnings.map(x=>'<p class="warn">'+esc(x)+'</p>')].join(''));return v;}
const studioSync=createStudioSync('combat');
const palette=initQuickPalette(()=>project);
async function save(publish=false){if(publish){const v=showValidation();if(v.errors.length)return false;$('dialog').close();if(!await confirmModal({title:'Xuất bản local',message:'Xuất bản bản nháp chung của Studio vào bản phát hành local? Không triển khai online.',confirmLabel:'Xuất bản'}))return false;}
 const s=await api(publish?'publish':'draft',{revision,project});revision=s.revision;dirty=false;status();studioSync.notify(publish?'publish':'draft',s.revision,s.releaseRevision);toast(publish?'Đã xuất bản local.':'Đã lưu bản nháp.');return true;}
function safe(fn){return async(...args)=>{try{await fn(...args);}catch(e){toast(e.message,true);}};}
const opt=(value,label,sel)=>'<option value="'+esc(value)+'"'+(value===sel?' selected':'')+'>'+esc(label)+'</option>';
const field=(key,label,value,kind='text',extra='')=>'<label class="field">'+esc(label)+'<input data-field="'+key+'" type="'+kind+'" value="'+esc(value)+'" '+extra+'></label>';
const select=(key,label,value,opts)=>'<label class="field">'+esc(label)+'<select data-field="'+key+'">'+opts.map(([v,l])=>opt(v,l,value)).join('')+'</select></label>';
const num=(key,label,v,min=0,max=1e12,step=1)=>field(key,label,v,'number','min="'+min+'" max="'+max+'" step="'+step+'"');
const group=(title,body)=>'<section class="group"><h3>'+esc(title)+'</h3>'+body+'</section>';
const grid=s=>'<div class="form-grid">'+s+'</div>';
const skillChecks=(key,ids)=>'<div class="check-list">'+(Object.values(combat().skills).filter(s=>key==='playerSkillIds'?s.owner!=='monster':s.owner!=='player').map(s=>'<label><input type="checkbox" data-check="'+key+'" value="'+esc(s.id)+'" '+(ids.includes(s.id)?'checked':'')+'>'+esc(s.name)+'</label>').join('')||'<span class="compact">Chưa có kỹ năng phù hợp. Tạo ở mục Kỹ năng.</span>')+'</div>';
const assetOptions=d=>[['','Chọn ảnh'],...assets.filter(a=>a.id===d.asset||(assetQuery?[a.id,a.name].join(' ').toLowerCase().includes(assetQuery):a.type==='monster'||a.type==='import'||/player_|hero-|monsters-sheet|skill.*sheet/.test(a.id))).map(a=>[a.id,a.id.replace('assets/','')])];
function create(source=null){const id=nodeId();change(()=>{let v;if(view==='monster')v=makeMonster(id,source?.sourceId||source?.id||stockRows[0].id);else if(view==='skill')v=makeSkill(id,source);else v=makeAnimation(id,assets.find(a=>a.type==='monster')?.id||'');if(source&&isCustom())v={...copy(source),id,name:source.name+' · Bản sao'};else if(view==='animation'&&source)v={...copy(source),id,name:source.name+' · Mới'};custom()[id]=v;selected=id;filter='all';$('search').value='';});}
function setupSubFilter(){
 const wrap=$('sub-filter-wrap'),sel=$('sub-filter');if(!wrap||!sel)return;
 if(view==='monster'){
  wrap.hidden=false;
  sel.innerHTML=opt('all','Tất cả loại quái',subFilter)+Object.entries(ROLES).map(([k,n])=>opt(k,n,subFilter)).join('');
 }else if(view==='skill'){
  const schools=[...new Map(STOCK_SKILLS.map(s=>[s.schoolId,s.school])).entries()];
  wrap.hidden=false;
  sel.innerHTML=opt('all','Tất cả 13 hệ binh khí',subFilter)+schools.map(([id,name])=>opt(id,name,subFilter)).join('');
 }else if(view==='animation'){
  wrap.hidden=false;
  sel.innerHTML=opt('all','Tất cả hoạt ảnh',subFilter)+opt('player','Nhân vật',subFilter)+opt('monster','Yêu quái',subFilter);
 }else{wrap.hidden=true;}
 sel.onchange=()=>{subFilter=sel.value;list();};
}
function list(){const q=$('search').value.toLowerCase().trim(),baseRows=stock().filter(v=>(view!=='animation'||!Object.hasOwn(custom(),presetAnimId(v.kind||v.id.replace(/^preset:/,''))))&&(view!=='monster'||!Object.hasOwn(custom(),baseMonsterId(v.id)))),allRows=[...Object.values(custom()).map(v=>[v,true]),...baseRows.map(v=>[effectiveStockSkill(v),false])],rows=allRows.filter(([v,c])=>{
 if(!(filter==='all'||(filter==='custom')===(c||isOverriddenSkill(v.id))))return false;
 if(subFilter!=='all'){if(view==='monster'&&v.role!==subFilter)return false;if(view==='skill'&&!c&&v.schoolId!==subFilter)return false;if(view==='animation'&&!c&&v.group!==subFilter)return false;}
 return [v.name,v.id,v.school].join(' ').toLowerCase().includes(q);
});
 if($('list-count'))$('list-count').textContent='Hiển thị '+rows.length+' / '+allRows.length+' mục';
 $('list').innerHTML=rows.map(([v,c])=>{const ov=!c&&isOverriddenSkill(v.id);const rep=ov&&overrides()[v.id]?.replaceWith;const sub=c?((isBaseAnim(v.id)||isBaseMonster(v.id))?'Đã chỉnh từ gốc':'Bản chỉnh sửa'):view==='monster'?(ROLES[v.role]||v.role)+' · Lv.'+v.level+' · Chỉnh trực tiếp':view==='skill'?(v.school||'Binh khí')+(rep?' · Đã thay chiêu':ov?' · Đã chỉnh':' · Gốc'):(v.group==='player'?'Nhân vật':'Yêu quái')+' · Chỉnh trực tiếp';return '<button class="catalog-row '+(v.id===selected?'active':'')+'" data-id="'+esc(v.id)+'">'+esc(v.name)+'<small>'+esc(sub)+'</small></button>';}).join('')||'<p class="compact">Không có nội dung phù hợp.</p>';
 document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));}
function ensureMonsterAnimation(m,assetId,resetGrid=false){
 const existing=m.animationId&&combat().animations[m.animationId];
 if(existing){existing.asset=assetId;if(resetGrid){existing.cols=1;existing.rows=1;for(const k of CLIPS)existing.clips[k].frames=[0];}return existing;}
 const animId=presetAnimId('img_'+m.id).slice(0,64);
 let anim=combat().animations[animId];
 if(!anim){anim=makeAnimation(animId,assetId);anim.name=m.name+' · Ảnh';anim.cols=1;anim.rows=1;combat().animations[animId]=anim;}
 else{anim.asset=assetId;if(resetGrid){anim.cols=1;anim.rows=1;for(const k of CLIPS)anim.clips[k].frames=[0];}}
 m.animationId=animId;
 return anim;
}
async function applyMonsterImage(rawPath,resetGrid=false){
 const p=String(rawPath||'').trim();
 if(!p){toast('Nhập đường dẫn ảnh assets/... hoặc bấm Tải ảnh từ máy.',true);return;}
 if(/^https?:\/\//i.test(p)){
  toast('Studio lưu ảnh cục bộ trong assets/studio/ để chạy offline và sao lưu ZIP. Hãy tải ảnh về máy rồi bấm "＋ Tải ảnh PNG / WebP từ máy".',true);
  return;
 }
 const clean=p.replace(/^\/+/,'').split('?')[0];
 const found=assets.find(x=>x.id===clean);
 if(!found){toast('Không tìm thấy ảnh trong kho: '+clean+'\nHãy dùng đường dẫn bắt đầu bằng assets/ hoặc bấm Tải ảnh từ máy.',true);return;}
 await loadStudioImage(clean);
 change(()=>{const m=ensureEditableMonster();if(m)ensureMonsterAnimation(m,clean,resetGrid);});
 toast('Đã gắn ảnh cho yêu quái: '+clean);
}
async function applySkillImage(rawPath){
 const d=data();if(!d)return;
 const p=String(rawPath||'').trim();
 if(!p){toast('Nhập đường dẫn ảnh assets/... hoặc bấm Tải PNG/WebP.',true);return;}
 if(/^https?:\/\//i.test(p)){
  toast('Studio lưu ảnh cục bộ trong assets/studio/ để chạy offline và sao lưu ZIP. Hãy tải ảnh về máy rồi bấm "＋ Tải PNG/WebP".',true);
  return;
 }
 const clean=p.replace(/^\/+/,'').split('?')[0];
 if(!assets.some(x=>x.id===clean)){toast('Không tìm thấy ảnh trong kho: '+clean+'\nHãy dùng đường dẫn bắt đầu bằng assets/ hoặc bấm Tải PNG/WebP.',true);return;}
 await loadStudioImage(clean);
 change(()=>{
  if(isCustom()){d.iconAsset=clean;}
  else{const map=overrides(),id=d.sourceId||d.id;const next={...(map[id]||{})};next.iconAsset=clean;map[id]=next;}
 });
 toast('Đã gắn ảnh icon cho kỹ năng: '+clean);
}
function clearSkillImage(){
 const d=data();if(!d)return;
 change(()=>{
  if(isCustom()){delete d.iconAsset;}
  else{const map=overrides(),id=d.sourceId||d.id;if(!map[id])return;const next={...map[id]};delete next.iconAsset;if(Object.keys(next).length)map[id]=next;else delete map[id];}
 });
}
async function applySkillVfx(rawPath){
 const d=data();if(!d)return;
 const p=String(rawPath||'').trim();
 if(!p){toast('Nhập đường dẫn ảnh VFX assets/... hoặc bấm Tải VFX PNG/WebP.',true);return;}
 if(/^https?:\/\//i.test(p)){
  toast('Studio lưu ảnh cục bộ trong assets/studio/ để chạy offline và sao lưu ZIP. Hãy tải ảnh về máy rồi bấm "＋ Tải VFX PNG/WebP".',true);
  return;
 }
 const clean=p.replace(/^\/+/,'').split('?')[0];
 if(!assets.some(x=>x.id===clean)){toast('Không tìm thấy ảnh trong kho: '+clean+'\nHãy dùng đường dẫn bắt đầu bằng assets/ hoặc bấm Tải VFX PNG/WebP.',true);return;}
 await loadStudioImage(clean);
 change(()=>{
  if(isCustom()){d.vfxAsset=clean;d.vfxAnimationId='';if(!d.vfxBlend)d.vfxBlend='lighter';}
  else{const map=overrides(),id=d.sourceId||d.id;const next={...(map[id]||{})};next.vfxAsset=clean;next.vfxAnimationId='';if(!next.vfxBlend)next.vfxBlend='lighter';map[id]=next;}
 });
 toast('Đã gắn ảnh hiệu ứng VFX: '+clean);
}
function clearSkillVfx(){
 const d=data();if(!d)return;
 change(()=>{
  if(isCustom()){delete d.vfxAsset;delete d.vfxAnimationId;}
  else{const map=overrides(),id=d.sourceId||d.id;if(!map[id])return;const next={...map[id]};delete next.vfxAsset;delete next.vfxAnimationId;if(Object.keys(next).length)map[id]=next;else delete map[id];}
 });
}
function skillVfxBox(cur,isLegacy,base){
 const vfxOvMap=()=>combat().vfxOverrides||={};
 const effKey=cur.effect||({blade:'fire',staff:'ice',bow:'wind',spear:'wind',umbrella:'spirit',brush:'ink',scythe:'blood',fist:'spirit',fan:'wind',zither:'fire',banner:'spirit',claw:'blood'})[base?.schoolId]||'sword';
 const sheetSpec=getVfxSheetSpec(effKey);
 const sheetOv=vfxOvMap()[effKey];
 const anim=cur.vfxAnimationId&&combat().animations[cur.vfxAnimationId]||null;
 const previewPath=anim?.asset||cur.vfxAsset||sheetSpec?.asset||'';
 const preview=previewPath?'<img src="/'+esc(previewPath)+'" alt="" style="width:68px;height:44px;object-fit:contain;image-rendering:pixelated;border:1px solid #496058;border-radius:4px;background:#091111;flex-shrink:0">':'<div style="width:56px;height:56px;display:grid;place-items:center;border:1px dashed #496058;border-radius:4px;color:#8fa6a0;font-size:10px;text-align:center;flex-shrink:0;padding:2px">VFX<br>gốc</div>';
 const vfxScale=Number.isFinite(cur.vfxScale)?cur.vfxScale:1;
 const vfxDuration=Number.isFinite(cur.vfxDuration)?cur.vfxDuration:.45;
 const vfxBlend=Object.hasOwn(VFX_BLENDS,cur.vfxBlend)?cur.vfxBlend:'normal';
 const animOpts=[['','Không dùng (ưu tiên ảnh đơn / sheet nguyên tố)'],...Object.values(combat().animations).map(x=>[x.id,x.name])];
 const effLabel=EFFECTS[effKey]||effKey;
 const sheetBox='<div style="margin-top:8px;padding:8px;background:#132020;border:1px solid #35494a;border-radius:4px"><div style="font-size:11px;color:#e6d5a9;margin-bottom:5px"><b>Thay sheet hiệu ứng gốc “'+esc(effLabel)+'”</b> <small style="color:#8fa6a0">('+esc(sheetSpec?.asset||'mặc định')+(sheetOv?' · ĐÃ THAY':' · 4×2 mặc định')+')</small></div><div class="inline-form"><button id="sheet-ov-upload" type="button" class="small filled">＋ Tải sheet mới (4×2)</button><button id="sheet-ov-pick" type="button" class="small">▦ Chọn từ kho</button>'+(sheetOv?'<button id="sheet-ov-reset" type="button" class="small">× Khôi phục gốc</button>':'')+'</div></div>';
 return group('Hiệu ứng chém / VFX & Kích thước chiêu',
  '<div class="inline-form" style="margin-bottom:8px;align-items:center">'+preview+'<div style="flex:1;min-width:0"><label class="field" style="margin:0">Ảnh VFX đơn (assets/...)<div class="inline-form" style="flex-wrap:nowrap"><input id="skill-vfx-path" placeholder="assets/studio/... hoặc assets/vfx/..." value="'+esc(cur.vfxAsset||'')+'"><button id="skill-vfx-apply" type="button" class="small">Áp dụng</button></div></label></div></div>'+
  '<div class="inline-form" style="margin-bottom:8px"><button id="skill-vfx-pick" type="button" class="small">▦ Chọn VFX từ kho</button><button id="skill-vfx-upload" type="button" class="small filled">＋ Tải ảnh VFX</button>'+(cur.vfxAsset||cur.vfxAnimationId?'<button id="skill-vfx-reset" type="button" class="small">× Bỏ VFX riêng</button>':'')+'</div>'+
  sheetBox+
  select('vfxAnimationId','Hoạt ảnh VFX (sprite sheet nhiều khung)',cur.vfxAnimationId||'',animOpts)+
  '<p class="compact" style="margin:2px 0 8px">'+(anim?'<a href="/studio/combat.html?view=animation&amp;id='+encodeURIComponent(anim.id)+'">✎ Chỉnh khung hoạt ảnh này ↗</a> · ':'')+'<a href="/studio/slicer.html">◫ Cắt sprite sheet mới ở Cắt Atlas ↗</a></p>'+
  '<div class="field"><span>Hệ số kích thước VFX (<b id="vfx-scale-lbl" style="display:inline;color:#ffe1a0">'+vfxScale.toFixed(1)+'×</b>)</span><div class="inline-form" style="flex-wrap:nowrap;align-items:center"><input id="vfx-scale-range" type="range" min="0.2" max="5" step="0.1" value="'+vfxScale+'" style="flex:1"><input data-field="vfxScale" type="number" min="0.2" max="5" step="0.1" value="'+vfxScale+'" style="width:68px"></div></div>'+
  grid(num('vfxDuration','Thời lượng VFX (giây)',vfxDuration,.15,3,.05)+select('vfxBlend','Hòa trộn ánh sáng',vfxBlend,Object.entries(VFX_BLENDS)))+
  '<p class="compact" style="margin:4px 0 0">'+(isLegacy?'Mẹo: nếu ảnh VFX có nền đen, chọn <b>Cộng sáng (Glow · xóa nền đen)</b>. Muốn tăng vùng trúng đòn hãy chỉnh <b>Bán kính / tầm (px)</b> ở bên dưới.':'Mẹo: nếu ảnh VFX có nền đen, chọn <b>Cộng sáng (Glow · xóa nền đen)</b>. Muốn chiêu đánh rộng hơn hãy tăng <b>Bán kính / Chiều dài / Chiều rộng</b>.')+'</p>'
 );
}
function skillIconBox(cur,isLegacy,base){
 const origSkill=isLegacy?{...base,replaceWith:cur.replaceWith,id:String(base.id||'').includes(':')?base.id.split(':').slice(1).join(':'):base.id}:base;
 const rawUrl=cur.iconAsset?'/'+cur.iconAsset:isLegacy?getSkillIconUrl(origSkill,cur.schoolId||base.schoolId):'';
 const src=rawUrl&&!/^(data:|https?:|\/)/i.test(rawUrl)?'/'+rawUrl:rawUrl;
 const preview=src?'<img src="'+esc(src)+'" alt="" style="width:56px;height:56px;object-fit:contain;image-rendering:pixelated;border:1px solid #496058;border-radius:4px;background:repeating-conic-gradient(#243734 0 25%,#1b2b29 0 50%) 50%/12px 12px;flex-shrink:0">':'<div style="width:56px;height:56px;display:grid;place-items:center;border:1px dashed #496058;border-radius:4px;color:#8fa6a0;font-size:10px;flex-shrink:0">Chưa có</div>';
 return group('Hình ảnh / Icon kỹ năng','<div class="inline-form" style="margin-bottom:8px;align-items:center">'+preview+'<div style="flex:1;min-width:0"><label class="field" style="margin:0">Đường dẫn ảnh (assets/...)<div class="inline-form" style="flex-wrap:nowrap"><input id="skill-asset-path" placeholder="assets/skills/... hoặc assets/studio/..." value="'+esc(cur.iconAsset||'')+'"><button id="skill-asset-apply" type="button" class="small">Áp dụng</button></div></label></div></div><div class="inline-form"><button id="skill-asset-pick" type="button" class="small">▦ Chọn từ kho</button><button id="skill-asset-upload" type="button" class="small filled">＋ Tải PNG/WebP</button>'+(cur.iconAsset?'<button id="skill-asset-reset" type="button" class="small">× '+(isLegacy?'Dùng icon gốc':'Bỏ ảnh')+'</button>':'')+'</div>');
}
function syncUrl(){if(typeof window!=='undefined'&&window.history?.replaceState){const q=new URLSearchParams({view});if(selected)q.set('id',selected);window.history.replaceState(null,'','/studio/combat.html?'+q.toString());}}
function render(){if(!project)return;setVfxSheetOverrides(combat().vfxOverrides);if(!data())selected=Object.keys(custom())[0]||stock()[0]?.id||'';syncUrl();const raw=data(),editable=isCustom(),legacySkill=view==='skill'&&!editable&&!!raw,directAnim=view==='animation'&&!!raw,directMonster=view==='monster'&&!!raw,effSkill=legacySkill?effectiveStockSkill(raw):raw,d=effSkill,ov=legacySkill&&isOverriddenSkill(raw.id),baseAnim=view==='animation'&&editable&&isBaseAnim(raw?.id),baseMon=view==='monster'&&editable&&isBaseMonster(raw?.id);status();list();$('title').textContent=d?.name||'Chưa có nội dung';$('subtitle').textContent=baseAnim?'HOẠT ẢNH GỐC · ĐÃ CHỈNH SỬA':baseMon?'YÊU QUÁI GỐC · ĐÃ CHỈNH SỬA':editable?'BẢN NHÁP · '+names[view].toUpperCase():legacySkill?'KỸ NĂNG GỐC · '+raw.school.toUpperCase()+(ov?' · ĐÃ CHỈNH SỬA':''):directAnim?'HOẠT ẢNH MẪU · CHỈNH TRỰC TIẾP':directMonster?'YÊU QUÁI GỐC · CHỈNH TRỰC TIẾP':'THƯ VIỆN GỐC · '+names[view].toUpperCase();$('clone').textContent=editable?'Nhân bản':(legacySkill||directAnim||directMonster)?'Nhân bản tạo bản sao':'Nhân bản để chỉnh';$('clone').disabled=!d;$('remove').textContent=(legacySkill||baseAnim||baseMon)?'Khôi phục gốc':'Xóa mẫu';$('remove').disabled=legacySkill?!ov:!editable;$('props').innerHTML='';$('details').innerHTML='';$('timeline').innerHTML='';$('preview-tools').innerHTML='';if(!d)return;
 const a=editable?d:view==='monster'?{...makeMonster('studio_readonly',d.id),name:d.name}:view==='skill'?makeSkill('studio_readonly',d):d;
 if(view==='monster'){
  const linkedAnim=a.animationId&&combat().animations[a.animationId]||null;
  const monNote=baseMon?'<div class="notice">Đang chỉnh sửa quái gốc trong bản nháp. Nhấn <b>Khôi phục gốc</b> để quay về mặc định.</div>':!editable?'<div class="notice">Chỉnh trực tiếp chỉ số, tốc độ, hoạt ảnh và kỹ năng của quái này. Khi sửa, Studio tự lưu vào bản nháp (không làm hỏng dữ liệu game gốc).</div>':'';
  const imgBox='<label class="field">Đường dẫn ảnh (assets/...)<div class="inline-form" style="flex-wrap:nowrap"><input id="mon-asset-path" placeholder="assets/studio/... hoặc assets/monsters/..." value="'+esc(linkedAnim?.asset||'')+'"><button id="mon-asset-apply" type="button" class="small">Áp dụng</button></div></label>'+
   '<div class="inline-form" style="margin-bottom:8px"><button id="mon-asset-pick" type="button" class="small">▦ Chọn từ kho</button><button id="mon-asset-upload" type="button" class="small filled">＋ Tải PNG/WebP</button>'+(linkedAnim?'<button id="mon-asset-reset" type="button" class="small">× Hình gốc</button>':'')+'</div>'+
   select('animationId','Bộ hoạt ảnh',a.animationId,[['','Dùng hình quái gốc'],...Object.values(combat().animations).map(x=>[x.id,x.name])])+
   (linkedAnim?'<p class="compact" style="margin:2px 0 0"><a href="/studio/combat.html?view=animation&amp;id='+encodeURIComponent(linkedAnim.id)+'">✎ Chỉnh lưới / khung hoạt ảnh ↗</a></p>':'');
  $('props').innerHTML+=monNote+field('name','Tên yêu quái',d.name)+select('role','Loại yêu quái',a.role,Object.entries(ROLES))+group('Hình ảnh',imgBox)+group('Chỉ số thực tế (đã quy đổi)',grid(num('level','Cấp',a.level,1,999)+num('hp','Sinh lực',a.hp,1)+num('atk','Công kích',a.atk,1)+num('def','Phòng ngự',a.def)+num('xp','Tu vi thưởng',a.xp)+num('jade','Linh thạch',a.jade)))+group('Di chuyển và hồi sinh',grid(num('speed','Tốc độ (px/s)',a.speed,0,500)+num('aggro','Tầm phát hiện',a.aggro,30,900)+num('leash','Tầm đuổi',a.leash,60,1600)+num('size','Cỡ hình (px)',a.size,16,240)+num('respawn','Hồi sinh (giây)',a.respawn,1,600)))+group('Kỹ năng',skillChecks('skillIds',a.skillIds))+group('Giai đoạn 2 (Boss)',grid(num('phase2At','Ngưỡng HP (0–1)',a.phase2At,.05,.95,.05)+num('phase2Power','Hệ số sát thương',a.phase2Power,1,5,.05))+skillChecks('phase2SkillIds',a.phase2SkillIds));
  $('preview-tools').innerHTML='<select id="clip">'+CLIPS.map(k=>opt(k,CLIP_NAMES[k],clip)).join('')+'</select><button id="flip">↔ Đổi hướng</button><button id="play" class="active">⏸ Tạm dừng</button>';
  $('details-title').textContent='Đưa yêu quái vào thế giới';$('details').innerHTML='<div class="stat-strip"><span>HP <b>'+a.hp.toLocaleString('vi-VN')+'</b></span><span>ATK <b>'+a.atk.toLocaleString('vi-VN')+'</b></span><span>'+ROLES[a.role]+'</span></div><div class="inline-form" style="margin-top:12px"><select id="map-placement">'+allMapIds(project).map(id=>getMap(project,id)).filter(z=>!z.isSafeZone&&!LOCKED_MAPS.has(z.id)).map(z=>opt(z.id,z.name,'')).join('')+'</select><button id="place">＋ Thêm điểm sinh quái</button><button id="test" class="primary">▶ Đấu thử</button></div><p class="compact">Điểm tự động theo cơ chế sinh quái gốc. Chỉnh tọa độ, số lượng và bảng rơi trong Bản đồ.</p>';
 }else if(view==='animation'){
  const animNote=baseAnim?'<div class="notice">Đang chỉnh hoạt ảnh mẫu trong bản nháp. Nhấn <b>Khôi phục gốc</b> để quay về mặc định.</div>':!editable?'<div class="notice">Chỉnh trực tiếp ô khung, FPS, điểm neo hoặc đổi ảnh sprite sheet. Khi sửa, Studio tự lưu vào bản nháp (không làm hỏng ảnh gốc).</div>':'';
  $('props').innerHTML+=animNote+field('name','Tên bộ hoạt ảnh',d.name)+group('Ảnh và lưới cắt','<label class="field">Tìm ảnh trong kho<input id="asset-search-combat" placeholder="Tên hoặc đường dẫn PNG" value="'+esc(assetQuery)+'"></label>'+select('asset','Tài nguyên',d.asset,assetOptions(d))+'<div class="inline-form" style="margin-bottom:8px"><button id="anim-asset-pick" type="button" class="small">▦ Chọn từ kho</button><button id="upload" type="button" class="small filled">＋ Nhập PNG / WebP</button></div>'+grid(num('cols','Số cột',d.cols,1,32)+num('rows','Số hàng',d.rows,1,32)+num('anchorX','Điểm neo X',d.anchorX,0,1,.05)+num('anchorY','Điểm neo Y',d.anchorY,0,1,.05))+select('facing','Hướng hình gốc',d.facing,[['right','Phải'],['left','Trái']]))+group(CLIP_NAMES[clip],field('frames','Thứ tự khung hình (bắt đầu từ 0)',d.clips[clip].frames.join(', '))+num('fps','Khung hình/giây',d.clips[clip].fps,1,30)+ '<label class="check"><input type="checkbox" data-field="loop" '+(d.clips[clip].loop?'checked':'')+'> Lặp lại</label>');
  $('preview-tools').innerHTML='<select id="clip">'+CLIPS.map(k=>opt(k,CLIP_NAMES[k],clip)).join('')+'</select><button id="flip">↔ Đổi hướng</button><button id="play" class="active">⏸ Tạm dừng</button><button id="clear-frames">Xóa chuỗi</button>';
  $('timeline').innerHTML=d.clips[clip].frames.map((i,n)=>'<button data-frame="'+n+'">'+i+'</button>').join('');
  $('details-title').textContent='Cách cắt sprite sheet';$('details').innerHTML='<p class="compact">Chọn trạng thái ở trên, bấm trực tiếp từng ô ảnh để thêm vào chuỗi theo thứ tự. Bấm nút số khung trên dòng thời gian để xóa khung đó. Hướng chỉ lật ngang, không lật dọc.</p><p class="compact">Mẫu gốc chưa có riêng Hurt, Death hoặc Spawn sẽ dùng lại khung đứng chờ; bạn có thể nhập sheet mới đủ động tác.</p>';
 }else if(legacySkill){
  const base=raw,cur=effSkill,optNum=(k,label,def,step=1)=>{const [min,max]=LEGACY_SKILL_BOUNDS[k];return num(k,label,cur[k]??def,min,max,step);};
  const baseEffect=({blade:'fire',staff:'ice',bow:'wind',spear:'wind',umbrella:'spirit',brush:'ink',scythe:'blood',fist:'spirit',fan:'wind',zither:'fire',banner:'spirit',claw:'blood'})[base.schoolId]||'sword';
  const curEffect=cur.effect||baseEffect;
  const tl=Array.isArray(cur.timeline)?cur.timeline:[];
  const tlHtml='<div style="margin-top:12px;border-top:1px solid #35494a;padding-top:10px"><div class="inline-form" style="justify-content:space-between;margin-bottom:6px"><b>Dòng thời gian VFX nhiều hit ('+tl.length+'/8)</b><button id="tl-add" type="button" class="small filled"'+(tl.length>=8?' disabled':'')+'>＋ Thêm hit</button></div>'+(tl.length?tl.map((h,i)=>'<div class="inline-form" style="margin:5px 0;padding:6px;background:#162224;border:1px solid #35494a;border-radius:3px;font-size:11px"><b style="min-width:34px">Hit '+(i+1)+'</b><label>Mốc (s) <input style="width:60px;min-height:26px;padding:3px" type="number" min="0" max="10" step="0.05" data-tl="'+i+'" data-k="at" value="'+h.at+'"></label><label>Công× <input style="width:58px;min-height:26px;padding:3px" type="number" min="0.05" max="20" step="0.05" data-tl="'+i+'" data-k="power" value="'+h.power+'"></label><label>Bán kính <input style="width:60px;min-height:26px;padding:3px" type="number" min="5" max="400" step="1" data-tl="'+i+'" data-k="radius" value="'+(h.radius??Math.min(400,cur.radius||90))+'"></label><label>Cỡ× <input style="width:52px;min-height:26px;padding:3px" type="number" min="0.2" max="5" step="0.1" data-tl="'+i+'" data-k="vfxScale" value="'+(h.vfxScale??cur.vfxScale??1)+'"></label><label>X <input style="width:52px;min-height:26px;padding:3px" type="number" min="-300" max="300" step="5" data-tl="'+i+'" data-k="offsetX" value="'+(h.offsetX??0)+'"></label><label>Y <input style="width:52px;min-height:26px;padding:3px" type="number" min="-300" max="300" step="5" data-tl="'+i+'" data-k="offsetY" value="'+(h.offsetY??0)+'"></label><select style="width:auto;min-height:26px;padding:2px 4px" data-tl="'+i+'" data-k="effect">'+Object.entries(EFFECTS).map(([ek,el])=>opt(ek,el,h.effect||curEffect)).join('')+'</select><input style="width:30px;min-height:26px;padding:1px" type="color" data-tl="'+i+'" data-k="color" value="'+esc(h.color||cur.color)+'"><button type="button" class="small danger" data-tl-del="'+i+'">×</button></div>').join(''):'<p class="compact">Chưa có hit phụ (đang dùng chiêu gốc mặc định). Bấm <b>＋ Thêm hit</b> để biến kỹ năng này thành chuỗi liên kích nhiều hit trong sandbox.</p>')+'</div>';
  const typeSel=base.type==='advanced'?'':select('type','Kiểu chiêu / vùng đánh',Object.hasOwn(LEGACY_SKILL_TYPES,cur.type)?cur.type:'cone',Object.entries(LEGACY_SKILL_TYPES));
  const repId=overrides()[base.sourceId||base.id]?.replaceWith||'';
  const customSkOpts=Object.values(combat().skills).filter(x=>x.owner!=='monster').map(x=>opt(x.id,x.name+' (Tự tạo)',repId)).join('');
  const schoolGroups=[...new Map(STOCK_SKILLS.map(x=>[x.schoolId,x.school])).entries()].map(([wid,wname])=>'<optgroup label="'+esc(wname)+'">'+STOCK_SKILLS.filter(x=>x.schoolId===wid&&x.sourceId!==(base.sourceId||base.id)).map(x=>opt(x.sourceId,x.name,repId)).join('')+'</optgroup>').join('');
  const repBox=group('Thay thế bằng kỹ năng khác',
   '<label class="field">Kỹ năng dùng thay cho ô này<select data-field="replaceWith">'+opt('','Giữ kỹ năng gốc ('+base.name+')',repId)+(customSkOpts?'<optgroup label="Kỹ năng tự tạo trong Studio">'+customSkOpts+'</optgroup>':'')+schoolGroups+'</select></label>'+
   '<div class="inline-form" style="margin-top:6px"><button id="replace-create-new" type="button" class="small filled">＋ Tạo chiêu mới &amp; thay vào đây</button>'+(repId?'<a class="button small" href="/studio/combat.html?view=skill&amp;id='+encodeURIComponent(repId)+'">✎ Mở chiêu thay thế ↗</a><button id="replace-clear" type="button" class="small">× Gỡ thay thế</button>':'')+'</div>'+
   (repId?'<p class="compact" style="margin:6px 0 0">Đang thay thế <b>'+esc(base.name)+'</b> bằng <b>'+esc(cur.name)+'</b> (vẫn giữ đúng ô phím và ID hồi chiêu <code>'+esc(base.id)+'</code>).</p>':'<p class="compact" style="margin:6px 0 0">Chọn bất kỳ chiêu tự tạo hoặc chiêu nào trong 130 kỹ năng gốc để thay thẳng vào ô này trong bản nháp/sandbox.</p>')
  );
  $('props').innerHTML='<div class="notice">Chỉnh trực tiếp kỹ năng gốc <b>'+esc(base.id)+'</b>. Thay đổi lưu vào bản nháp (bấm <b>Lưu bản nháp</b> rồi <b>▶ Thử kỹ năng</b> để xem trong sandbox; bấm <b>Khôi phục gốc</b> để quay về mặc định).</div>'+
   repBox+
   field('name','Tên kỹ năng (gốc: '+base.name+')',cur.name)+
   skillIconBox(cur,true,base)+
   skillVfxBox(cur,true,base)+
   field('desc','Mô tả',cur.desc||'')+
   group('Hình dạng & Hiệu ứng nguyên tố mặc định',typeSel+select('effect','Hiệu ứng nguyên tố',curEffect,Object.entries(EFFECTS))+field('color','Màu hiệu ứng & chữ',/^#[0-9a-f]{6}$/i.test(cur.color||'')?cur.color:'#77ead5','color'))+
   group('Chỉ số & Kích thước vùng trúng đòn (Hitbox)',grid(optNum('power','Hệ số công kích',1,.05)+optNum('cd','Hồi chiêu (giây)',1,.1)+optNum('mp','Linh lực (MP)',0,1)+optNum('radius','Bán kính / tầm (px)',90,1)))+
   group('Yêu cầu mở khóa',grid(select('minRealm','Cảnh giới',cur.minRealm??0,REALMS.map((r,ri)=>[ri,r.name]))+optNum('minMastery','Thuần thục (0–12)',0,1)))+
   group('Thuộc tính mở rộng',grid(optNum('slow','Làm chậm (giây)',0,.1)+optNum('healPct','Hồi HP (0–1)',0,.05)+optNum('leech','Hút HP (0–1)',0,.05)+optNum('guard','Giảm sát thương (0–0.9)',0,.05)+optNum('maxTargets','Tối đa mục tiêu',base.maxTargets??6,1)+(base.width!==undefined||cur.width!==undefined?optNum('width','Độ rộng (px)',base.width??40,1):'')));
  $('preview-tools').innerHTML='<button id="play">▶ Phát chiêu</button><span class="compact">Xem trước vùng ảnh hưởng, màu &amp; chuỗi hit kỹ năng gốc</span>';
  $('details-title').textContent='Kiểm thử & Timeline kỹ năng gốc';
  $('details').innerHTML='<div class="stat-strip"><span>Công <b>'+cur.power+'×</b> <small>(gốc '+base.power+'×)</small></span><span>Hồi <b>'+cur.cd+'s</b> <small>(gốc '+base.cd+'s)</small></span><span>MP <b>'+cur.mp+'</b> <small>(gốc '+base.mp+')</small></span><span>Tầm <b>'+cur.radius+'px</b> <small>(gốc '+base.radius+'px)</small></span></div><div class="inline-form" style="margin-top:10px"><button id="test-legacy" class="primary">▶ Thử kỹ năng với binh khí '+esc(base.school)+'</button>'+(ov?'<span class="compact">Đã lưu ghi đè cho '+esc(base.sourceId)+'</span>':'<span class="compact">Đang dùng chỉ số mặc định gốc</span>')+'</div>'+tlHtml;
  const ensureOv=()=>{const map=overrides(),id=base.sourceId||base.id;map[id]||={};return map[id];};
  if($('tl-add'))$('tl-add').onclick=()=>change(()=>{const o=ensureOv();o.timeline=Array.isArray(o.timeline)?copy(o.timeline):[];if(o.timeline.length>=8)return;const lastAt=o.timeline.length?Math.max(...o.timeline.map(x=>x.at)):0;o.timeline.push({at:Math.min(10,Number((o.timeline.length?lastAt+.25:0).toFixed(2))),power:Number((cur.power/Math.max(1,o.timeline.length+1)).toFixed(2)),radius:Math.min(400,cur.radius||90),effect:curEffect,color:/^#[0-9a-f]{6}$/i.test(cur.color||'')?cur.color:'#77ead5',offsetX:0,offsetY:0});});
  $('details').onchange=e=>{const el=e.target;if(el.dataset.tl===undefined)return;const i=Number(el.dataset.tl),k=el.dataset.k;const v=el.type==='number'?Number(el.value):el.value;if(el.type==='number'&&!Number.isFinite(v)){toast('Giá trị không hợp lệ.',true);render();return;}change(()=>{const o=ensureOv();if(!o.timeline?.[i])return;o.timeline[i][k]=v;});};
  $('details').onclick=e=>{const b=e.target.closest('[data-tl-del]');if(!b)return;change(()=>{const o=ensureOv();if(!o.timeline)return;o.timeline.splice(Number(b.dataset.tlDel),1);if(!o.timeline.length){delete o.timeline;if(!Object.keys(o).length)delete overrides()[base.sourceId||base.id];}});};
  if($('test-legacy'))$('test-legacy').onclick=safe(async()=>{const v=validate();if(v.errors.length){showValidation();return;}if(dirty&&!await save())return;location.href='/studio/preview.html?combat=1&weapon='+encodeURIComponent(base.schoolId);});
 }else{
  $('props').innerHTML+=field('name','Tên chiêu thức',d.name)+skillIconBox(a,false,a)+skillVfxBox(a,false,a)+select('owner','Dùng bởi',a.owner,[['both','Quái và nhân vật'],['monster','Yêu quái'],['player','Nhân vật']])+group('Kích thước vùng trúng đòn (Hitbox)',select('shape','Hình dạng',a.shape,Object.entries(SHAPES))+select('target','Tâm vùng đánh',a.target,[['target','Mục tiêu'],['self','Người thi triển']])+grid(num('range','Tầm thi triển',a.range,20,700)+num('radius','Bán kính',a.radius,5,400)+num('innerRadius','Bán kính trong',a.innerRadius,0,399)+num('length','Chiều dài',a.length,10,700)+num('width','Chiều rộng',a.width,5,400)+num('angle','Góc quạt (°)',a.angle,10,360)))+group('Thời gian và sát thương',grid(num('cooldown','Hồi chiêu (s)',a.cooldown,.2,120,.1)+num('windup','Niệm chiêu (s)',a.windup,.1,10,.1)+num('recovery','Hồi động tác (s)',a.recovery,.1,10,.1)+num('power','Hệ số công kích',a.power,.1,20,.1)+num('mp','Linh lực (nhân vật)',a.mp)+num('maxTargets','Tối đa mục tiêu',a.maxTargets,1,12)))+group('Hiệu ứng nguyên tố mặc định',select('effect','Nguyên tố',a.effect,Object.entries(EFFECTS))+field('color','Màu cảnh báo',a.color,'color'));
  $('preview-tools').innerHTML='<button id="play">▶ Phát chiêu</button><span class="compact">Vùng báo trước → sát thương → hồi động tác</span>';
  $('details-title').textContent='Thanh kỹ năng & Dòng thời gian nhiều hit';
  const tl=Array.isArray(d.timeline)?d.timeline:[];
  const tlHtml=editable?'<div style="margin-top:12px;border-top:1px solid #35494a;padding-top:10px"><div class="inline-form" style="justify-content:space-between;margin-bottom:6px"><b>Dòng thời gian VFX nhiều hit ('+tl.length+'/8)</b><button id="tl-add" type="button" class="small filled"'+(tl.length>=8?' disabled':'')+'>＋ Thêm hit</button></div>'+(tl.length?tl.map((h,i)=>'<div class="inline-form" style="margin:5px 0;padding:6px;background:#162224;border:1px solid #35494a;border-radius:3px;font-size:11px"><b style="min-width:34px">Hit '+(i+1)+'</b><label>Mốc (s) <input style="width:60px;min-height:26px;padding:3px" type="number" min="0" max="10" step="0.05" data-tl="'+i+'" data-k="at" value="'+h.at+'"></label><label>Công× <input style="width:58px;min-height:26px;padding:3px" type="number" min="0.05" max="20" step="0.05" data-tl="'+i+'" data-k="power" value="'+h.power+'"></label><label>Bán kính <input style="width:60px;min-height:26px;padding:3px" type="number" min="5" max="400" step="1" data-tl="'+i+'" data-k="radius" value="'+(h.radius??d.radius)+'"></label><label>Cỡ× <input style="width:52px;min-height:26px;padding:3px" type="number" min="0.2" max="5" step="0.1" data-tl="'+i+'" data-k="vfxScale" value="'+(h.vfxScale??d.vfxScale??1)+'"></label><label>X <input style="width:52px;min-height:26px;padding:3px" type="number" min="-300" max="300" step="5" data-tl="'+i+'" data-k="offsetX" value="'+(h.offsetX??0)+'"></label><label>Y <input style="width:52px;min-height:26px;padding:3px" type="number" min="-300" max="300" step="5" data-tl="'+i+'" data-k="offsetY" value="'+(h.offsetY??0)+'"></label><select style="width:auto;min-height:26px;padding:2px 4px" data-tl="'+i+'" data-k="effect">'+Object.entries(EFFECTS).map(([ek,el])=>opt(ek,el,h.effect||d.effect)).join('')+'</select><input style="width:30px;min-height:26px;padding:1px" type="color" data-tl="'+i+'" data-k="color" value="'+esc(h.color||d.color)+'"><button type="button" class="small danger" data-tl-del="'+i+'">×</button></div>').join(''):'<p class="compact">Chưa có hit phụ (đang dùng 1 hit đơn ở mốc niệm chiêu). Bấm <b>＋ Thêm hit</b> để tạo chiêu nhiều hit / VFX lệch vị trí.</p>')+'</div>':'';
  $('details').innerHTML=(editable?'<div class="inline-form"><label class="check"><input id="player-equip" type="checkbox" '+(combat().playerSkillIds.includes(d.id)?'checked':'')+' '+(d.owner==='monster'?'disabled':'')+'> Gắn vào thanh thử nghiệm nhân vật (tối đa 4)</label><button id="test" class="primary">▶ Thử trong chiến đấu</button></div>':'<p class="compact">130 chiêu gốc có thể dùng làm mẫu. Bản sao chuyển sang dạng vùng đánh Studio, không thay thế chiêu gốc.</p>')+'<p class="compact">Đã gắn: '+combat().playerSkillIds.map(id=>esc(combat().skills[id]?.name||id)).join(' · ')+'</p>'+tlHtml;
  if($('tl-add'))$('tl-add').onclick=()=>change(()=>{d.timeline||=[];if(d.timeline.length>=8)return;const lastAt=d.timeline.length?Math.max(...d.timeline.map(x=>x.at)):0;d.timeline.push({at:Math.min(10,Number((d.timeline.length?lastAt+.25:0).toFixed(2))),power:Number((d.power/Math.max(1,d.timeline.length+1)).toFixed(2)),radius:d.radius,effect:d.effect,color:d.color,offsetX:0,offsetY:0});});
  $('details').onchange=e=>{const el=e.target;if(el.dataset.tl===undefined||!editable)return;const i=Number(el.dataset.tl),k=el.dataset.k,hit=d.timeline?.[i];if(!hit)return;const v=el.type==='number'?Number(el.value):el.value;if(el.type==='number'&&!Number.isFinite(v)){toast('Giá trị không hợp lệ.',true);render();return;}change(()=>{hit[k]=v;});};
  $('details').onclick=e=>{const b=e.target.closest('[data-tl-del]');if(!b||!editable)return;change(()=>{d.timeline.splice(Number(b.dataset.tlDel),1);if(!d.timeline.length)delete d.timeline;});};
 }
 if(!editable&&!legacySkill&&!directAnim&&!directMonster)$('props').querySelectorAll('input,select,button').forEach(el=>el.disabled=true);
 if($('preview-tools')){$('preview-tools').insertAdjacentHTML('beforeend','<button id="copy-link" type="button" title="Sao chép đường dẫn mở thẳng mục này">🔗 Link</button>');$('copy-link').onclick=safe(async()=>{syncUrl();await navigator.clipboard.writeText(location.href);toast('Đã sao chép link: '+location.href);});}
 if($('mon-asset-upload'))$('mon-asset-upload').onclick=()=>{uploadTarget='monster';$('asset-file').click();};
 if($('mon-asset-pick'))$('mon-asset-pick').onclick=()=>openAssetPicker({assets,currentId:a.animationId&&combat().animations[a.animationId]?.asset||'',title:'Chọn ảnh yêu quái',defaultCategory:'monster',onUploadClick:()=>{uploadTarget='monster';$('asset-file').click();},onSelect:id=>safe(()=>applyMonsterImage(id,false))()});
 if($('anim-asset-pick'))$('anim-asset-pick').onclick=()=>openAssetPicker({assets,currentId:d.asset,title:'Chọn sprite sheet hoạt ảnh',defaultCategory:'monster',onUploadClick:()=>{uploadTarget='animation';$('asset-file').click();},onSelect:async id=>{await loadStudioImage(id);change(()=>{const t=ensureEditableAnimation();if(t)t.asset=id;});}});
 if($('mon-asset-apply'))$('mon-asset-apply').onclick=safe(()=>applyMonsterImage($('mon-asset-path').value,false));
 if($('mon-asset-path'))$('mon-asset-path').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();safe(()=>applyMonsterImage($('mon-asset-path').value,false))();}};
 if($('mon-asset-reset'))$('mon-asset-reset').onclick=()=>change(()=>{const m=ensureEditableMonster();if(m)m.animationId='';});
 if($('skill-asset-upload'))$('skill-asset-upload').onclick=()=>{uploadTarget='skill-icon';$('asset-file').click();};
 if($('skill-asset-pick'))$('skill-asset-pick').onclick=()=>openAssetPicker({assets,currentId:(isCustom()?d.iconAsset:effSkill.iconAsset)||'',title:'Chọn icon kỹ năng',defaultCategory:'other',onUploadClick:()=>{uploadTarget='skill-icon';$('asset-file').click();},onSelect:id=>safe(()=>applySkillImage(id))()});
 if($('skill-asset-apply'))$('skill-asset-apply').onclick=safe(()=>applySkillImage($('skill-asset-path').value));
 if($('skill-asset-path'))$('skill-asset-path').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();safe(()=>applySkillImage($('skill-asset-path').value))();}};
 if($('skill-asset-reset'))$('skill-asset-reset').onclick=clearSkillImage;
 if($('replace-clear'))$('replace-clear').onclick=()=>change(()=>{const id=data().sourceId||data().id;const next={...(overrides()[id]||{})};delete next.replaceWith;if(Object.keys(next).length)overrides()[id]=next;else delete overrides()[id];});
 if($('replace-create-new'))$('replace-create-new').onclick=()=>change(()=>{const base=data(),origKey=base.sourceId||base.id,newSkId=nodeId(),sk=makeSkill(newSkId,base);sk.owner='player';sk.name=base.name+' · Mới';combat().skills[newSkId]=sk;overrides()[origKey]={replaceWith:newSkId};selected=newSkId;filter='all';toast('Đã tạo kỹ năng mới và gắn thay thế vào ô '+base.name+'!');});
 if($('skill-vfx-upload'))$('skill-vfx-upload').onclick=()=>{uploadTarget='skill-vfx';$('asset-file').click();};
 if($('sheet-ov-upload'))$('sheet-ov-upload').onclick=()=>{uploadTarget='vfx-sheet';$('asset-file').click();};
 if($('sheet-ov-pick'))$('sheet-ov-pick').onclick=()=>{const cur=view==='skill'&&!isCustom()?effectiveStockSkill(data()):data();const effKey=cur?.effect||({blade:'fire',staff:'ice',bow:'wind',spear:'wind',umbrella:'spirit',brush:'ink',scythe:'blood',fist:'spirit',fan:'wind',zither:'fire',banner:'spirit',claw:'blood'})[data()?.schoolId]||'sword';openAssetPicker({assets,currentId:getVfxSheetSpec(effKey)?.asset||'',title:'Chọn sheet VFX thay thế cho '+EFFECTS[effKey],defaultCategory:'all',onUploadClick:()=>{uploadTarget='vfx-sheet';$('asset-file').click();},onSelect:async id=>{await loadStudioImage(id);change(()=>{combat().vfxOverrides||={};combat().vfxOverrides[effKey]={asset:id,cols:4,rows:2};setVfxSheetOverrides(combat().vfxOverrides);});toast('Đã thay sheet '+EFFECTS[effKey]+' bằng '+id);}});};
 if($('sheet-ov-reset'))$('sheet-ov-reset').onclick=()=>{const cur=view==='skill'&&!isCustom()?effectiveStockSkill(data()):data();const effKey=cur?.effect||({blade:'fire',staff:'ice',bow:'wind',spear:'wind',umbrella:'spirit',brush:'ink',scythe:'blood',fist:'spirit',fan:'wind',zither:'fire',banner:'spirit',claw:'blood'})[data()?.schoolId]||'sword';change(()=>{if(combat().vfxOverrides)delete combat().vfxOverrides[effKey];setVfxSheetOverrides(combat().vfxOverrides);});toast('Đã khôi phục sheet '+EFFECTS[effKey]+' gốc.');};
 if($('skill-vfx-pick'))$('skill-vfx-pick').onclick=()=>openAssetPicker({assets,currentId:(isCustom()?d.vfxAsset:effSkill.vfxAsset)||'',title:'Chọn ảnh hiệu ứng VFX',defaultCategory:'all',onUploadClick:()=>{uploadTarget='skill-vfx';$('asset-file').click();},onSelect:id=>safe(()=>applySkillVfx(id))()});
 if($('skill-vfx-apply'))$('skill-vfx-apply').onclick=safe(()=>applySkillVfx($('skill-vfx-path').value));
 if($('skill-vfx-path'))$('skill-vfx-path').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();safe(()=>applySkillVfx($('skill-vfx-path').value))();}};
 if($('skill-vfx-reset'))$('skill-vfx-reset').onclick=clearSkillVfx;
 if($('vfx-scale-range'))$('vfx-scale-range').oninput=e=>{const val=Number(e.target.value);if($('vfx-scale-lbl'))$('vfx-scale-lbl').textContent=val.toFixed(1)+'×';const numEl=$('props').querySelector('[data-field=vfxScale]');if(numEl)numEl.value=val;};
 if($('vfx-scale-range'))$('vfx-scale-range').onchange=e=>{const val=Number(e.target.value);if(!Number.isFinite(val))return;if(legacySkill){change(()=>{const map=overrides(),id=d.sourceId||d.id;const next={...(map[id]||{})};if(val===1)delete next.vfxScale;else next.vfxScale=val;if(Object.keys(next).length)map[id]=next;else delete map[id];});}else{change(()=>{d.vfxScale=val;});}};
 if($('clip'))$('clip').onchange=e=>{clip=e.target.value;started=performance.now();render();};
 if($('flip'))$('flip').onclick=()=>facing*=-1;
 if($('play'))$('play').onclick=()=>{if(view==='skill'){started=performance.now();playing=true;}else{playing=!playing;$('play').textContent=playing?'⏸ Tạm dừng':'▶ Phát';}};
 if($('clear-frames'))$('clear-frames').onclick=()=>change(()=>{const t=ensureEditableAnimation();if(t)t.clips[clip].frames=[];});
 if($('asset-search-combat'))$('asset-search-combat').oninput=e=>{assetQuery=e.target.value.toLowerCase().trim();$('props').querySelector('[data-field=asset]').innerHTML=assetOptions(d).map(([v,l])=>opt(v,l,d.asset)).join('');};
 if($('upload'))$('upload').onclick=()=>{uploadTarget='animation';$('asset-file').click();};
 if($('place'))$('place').onclick=()=>change(()=>{const target=view==='monster'?ensureEditableMonster():d;if(!target)return;const id=$('map-placement').value,z=copy(getMap(project,id));z.spawnRules.push({editorId:newId(),monsterId:target.id,count:1,x:null,y:null,radius:90});project.maps[id]=z;toast('Đã thêm vào '+z.name+'. Lưu rồi mở Bản đồ để chỉnh vị trí.');});
 if($('test'))$('test').onclick=safe(async()=>{const target=view==='monster'?ensureEditableMonster():d;const v=validate();if(v.errors.length){showValidation();return;}if(view==='skill'&&!combat().playerSkillIds.includes(target.id)){toast('Hãy gắn kỹ năng vào thanh thử trước.',true);return;}if(dirty&&!await save())return;location.href='/studio/preview.html?'+(view==='monster'?'monster='+encodeURIComponent(target.id):'combat=1');});
 if($('player-equip'))$('player-equip').onchange=e=>{if(e.target.checked&&combat().playerSkillIds.length>=4){e.target.checked=false;toast('Thanh thử chỉ có 4 ô.',true);return;}change(()=>{combat().playerSkillIds=e.target.checked?[...combat().playerSkillIds,d.id]:combat().playerSkillIds.filter(x=>x!==d.id);});};
}


let freezeTime=0;
// Repeat one-shot boss clips in the editor only, with a short pause at the end.
const bossPreviewTime=(a,k,t)=>{const c=a?.clips?.[k];return a?.asset?.includes('/boss-anim/')&&c&&!c.loop&&c.frames.length>1?t%(c.frames.length/c.fps+.4):t;};
function paint(t){requestAnimationFrame(paint);if(!project)return;const d=data();if(!d)return;g.fillStyle='#101b1b';g.fillRect(0,0,760,420);g.strokeStyle='#1d2e2d';g.lineWidth=1;for(let gx=0;gx<760;gx+=32){g.beginPath();g.moveTo(gx,0);g.lineTo(gx,420);g.stroke();}for(let gy=0;gy<420;gy+=32){g.beginPath();g.moveTo(0,gy);g.lineTo(760,gy);g.stroke();}g.imageSmoothingEnabled=false;if(playing)freezeTime=(t-started)/1000;const time=Math.max(0,freezeTime);sheetBox=null;
 g.fillStyle='#82998c';g.font='12px system-ui';g.textAlign='center';
 if(view==='animation'){
  const i=studioImage(d.asset);if(!i||!Number.isInteger(d.cols)||!Number.isInteger(d.rows)||d.cols<1||d.rows<1||d.cols>32||d.rows>32){$('stage-note').textContent='Chọn hoặc nhập ảnh để xem lưới.';return;}
  const maxW=480,maxH=355,scale=Math.min(maxW/i.naturalWidth,maxH/i.naturalHeight),w=i.naturalWidth*scale,h=i.naturalHeight*scale,x=12,y=(420-h)/2;sheetBox={x,y,w,h};g.drawImage(i,x,y,w,h);g.strokeStyle='#809d8ac0';g.lineWidth=1;for(let c=0;c<=d.cols;c++){g.beginPath();g.moveTo(x+c*w/d.cols,y);g.lineTo(x+c*w/d.cols,y+h);g.stroke();}for(let r=0;r<=d.rows;r++){g.beginPath();g.moveTo(x,y+r*h/d.rows);g.lineTo(x+w,y+r*h/d.rows);g.stroke();}
  const c=d.clips[clip],pt=bossPreviewTime(d,clip,time),idx=animationFrame(c,pt);for(let n=0;n<d.cols*d.rows;n++){const xx=x+(n%d.cols)*w/d.cols,yy=y+Math.floor(n/d.cols)*h/d.rows;if(c.frames.includes(n)){g.fillStyle='#7ec5a826';g.fillRect(xx,yy,w/d.cols,h/d.rows);}if(idx===n){g.strokeStyle='#ffe1a0';g.lineWidth=2;g.strokeRect(xx+1,yy+1,w/d.cols-2,h/d.rows-2);}if(w/d.cols>21&&h/d.rows>16){g.fillStyle='#16282ae0';g.fillRect(xx,yy,22,15);g.fillStyle='#e4d7b3';g.font='10px monospace';g.textAlign='left';g.fillText(n,xx+2,yy+11);}}
  drawAnimation(g,d,clip,pt,620,220,160,facing);g.textAlign='center';g.fillStyle='#d6c49a';g.font='13px system-ui';g.fillText(CLIP_NAMES[clip]+'  ·  Khung '+idx,620,355);$('stage-note').textContent=i.naturalWidth+' × '+i.naturalHeight+' px · '+d.cols+' × '+d.rows+' ô';document.querySelectorAll('[data-frame]').forEach(b=>b.classList.toggle('active',Number(b.textContent)===idx));
 }else if(view==='monster'){
  const m=isCustom()?d:makeMonster('studio_Read',d.id),source=STOCK_MONSTERS.get(m.sourceId),kind=source?.spriteKey||source?.id,anim=combat().animations[m.animationId]||combat().animations[presetAnimId(kind)]||presets.find(a=>a.kind===kind),isSpirit=!!(source?.mapId&&ZONES[source.mapId]?.spirit);
  g.strokeStyle='#7d9a8960';g.beginPath();g.ellipse(380,285,110,22,0,0,Math.PI*2);g.stroke();
  let note='Dùng hình gốc trong game';
  const stockTemplate=ZONES[source?.mapId]?.spawns?.find(x=>x.catalogId===source.id);
  const stockAuthored=!isCustom()&&source?.mapId!=='pine'&&monsterArtKey(stockTemplate);
  const bossKey=stockTemplate?.customAssetKey,bossAnim=bossAnimationSpec(bossKey);
  const activeAnim=combat().animations[m.animationId]||(bossAnim&&(combat().animations[presetAnimId(bossKey)]||bossAnim))||anim;
  if((bossAnim||!stockAuthored)&&drawAnimation(g,activeAnim,clip,bossPreviewTime(activeAnim,clip,time),380,230,Math.min(220,m.size*2.4),facing)){
   note='Sprite sheet · '+CLIP_NAMES[clip];
  }else if(anim&&!stockAuthored){
   note='Đang tải sprite sheet…';
   g.fillText(note,380,215);
  }else if(!gameAssets.ready&&gameAssetsState==='loading'){
   note='Đang tải hình gốc từ game…';
   g.fillText(note,380,215);
  }else{
   try{
    const frontSpr=frontierSprite(kind,Math.floor(time*4)%(isSpirit?3:2));
    const stockSpr=gameAssets.ready?gameAssets.monsters[kind]:null;
    const template=ZONES[source?.mapId]?.spawns?.find(x=>x.catalogId===source.id);
    const key=monsterArtKey(template),authored=tryGetCustomMonsterImage(key);
    const spr=authored||frontSpr||stockSpr||getMonsterSprite(kind,template);
    const exact=key===exactMonsterArtKey(template);
    if(authored&&!exact)g.filter=template.variant||"none";
    g.save();g.translate(380,230);g.scale(facing,1);const h=Math.min(220,m.size*2.4),w=h*spr.width/spr.height;g.drawImage(spr,-w/2,-h*.65,w,h);g.restore();
    g.filter='none';
    note=authored?(exact?'Sprite riêng 16-bit':'Sprite biến thể theo chủng loại'):(frontSpr||stockSpr)?'Hình gốc trong game':gameAssetsState==='error'?'Lỗi tải ảnh game · Hình tạm':'Chưa có sprite gốc · Hình tạm';
   }catch{note='Hình ảnh nạp trong game';g.fillText(note,380,215);}
  }
  g.fillStyle='#e9d9af';g.font='600 17px Segoe UI, system-ui, sans-serif';g.textAlign='center';g.fillText(d.name,380,54);g.fillStyle='#44574e';g.fillRect(272,76,216,8);g.fillStyle='#b25c4b';g.fillRect(272,76,216,8);$('stage-note').textContent=note;
 }else{
  const base=isCustom()?d:effectiveStockSkill(d),s=isCustom()?d:base.isStudioReplacement&&base.studioSkill?copy(base.studioSkill):makeSkill('studio_preview',base);
  if(!isCustom()&&!(base.isStudioReplacement&&base.studioSkill)){
   s.cooldown=base.cd;
   if(base.effect)s.effect=base.effect;
   if(Array.isArray(base.timeline))s.timeline=base.timeline;
   for(const fk of ['vfxAsset','vfxAnimationId','vfxBlend','vfxScale','vfxDuration'])if(base[fk]!==undefined)s[fk]=base[fk];
  }
  const vfxDur=(Number.isFinite(s.vfxDuration)&&s.vfxDuration>0)?s.vfxDuration:.45;
  const vfxScale=(Number.isFinite(s.vfxScale)&&s.vfxScale>0)?s.vfxScale:1;
  const tl=timelineHits(s),tail=tl?tl[tl.length-1].at:0,dur=s.windup+tail+vfxDur+s.recovery,p=time%dur;
  const visualExtent=Math.max(s.range,s.radius*Math.max(1,vfxScale*.9),s.length,1);
  const scale=Math.min(1.4,Math.max(.22,260/visualExtent));
  g.save();g.translate(200,210);g.scale(scale,scale);
  const caster={x:0,y:0},target={x:Math.min(s.range,150),y:0},c=makeCast(s,caster,target);
  c.left=Math.max(0,s.windup-p);
  if(tl){
   drawStudioCast(g,c,false,0,combat().animations);
   for(const hit of tl){
    const start=s.windup+hit.at;
    if(p>=start&&p<start+vfxDur){
     drawStudioCast(g,castForHit(c,hit),true,(p-start)/vfxDur,combat().animations);
    }
   }
  }else{
   drawStudioCast(g,c,p>=s.windup&&p<s.windup+vfxDur,Math.max(0,(p-s.windup)/vfxDur),combat().animations);
  }
  g.fillStyle='#e7d5a3';g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.fill();
  g.fillStyle='#e9a092';g.beginPath();g.arc(target.x,target.y,7,0,Math.PI*2);g.fill();
  g.restore();
  g.fillStyle='#b5d9bc';g.textAlign='left';g.font='12px system-ui';g.fillText('● Người thi triển',16,24);g.fillStyle='#e9a092';g.fillText('● Mục tiêu',16,44);
  g.fillStyle='#ddc595';g.fillRect(40,368,680*p/dur,6);g.strokeStyle='#627768';g.strokeRect(40,368,680,6);
  if(tl)for(const hit of tl){const mx=40+680*Math.min(1,(s.windup+hit.at)/dur);g.fillStyle=hit.color||'#ffe28e';g.fillRect(mx-2,363,4,16);}
  const stageIconAsset=base.iconAsset;
  if(stageIconAsset){const im=studioImage(stageIconAsset);if(im){g.save();g.imageSmoothingEnabled=false;g.drawImage(im,684,14,60,60);g.strokeStyle='#7b9a87';g.strokeRect(684,14,60,60);g.restore();}}
  g.fillStyle='#e6dab6';g.textAlign='center';
  const stageLabel=p<s.windup?'Niệm chiêu':p<s.windup+tail+vfxDur?(tl?'Liên kích ('+tl.length+' hit)':'Trúng đòn'):'Hồi động tác';
  g.fillText(stageLabel,380,397);
  const vfxTag=s.vfxAnimationId?' · VFX hoạt ảnh':s.vfxAsset?' · VFX ảnh tải lên':'';
  $('stage-note').textContent=(!isCustom()&&overrides()[base.sourceId||base.id]?.replaceWith?'[Đã thay chiêu] ':!isCustom()&&isOverriddenSkill(base.id)?'[Đã chỉnh] ':'')+SHAPES[s.shape]+' · '+(tl?tl.length+' hit':'1 hit')+' · Cỡ VFX '+vfxScale.toFixed(1)+'×'+vfxTag+' · Hồi '+s.cooldown+'s';
 }
}
$('props').addEventListener('change',e=>{
 const el=e.target,d=data(),k=el.dataset.field,check=el.dataset.check;
 const legacySkill=view==='skill'&&!isCustom()&&!!d;
 const directAnim=view==='animation'&&!!d;
 const directMonster=view==='monster'&&!!d;
 if(!isCustom()&&!legacySkill&&!directAnim&&!directMonster)return;
 if(check){const cur=(directMonster?makeMonster('studio_tmp',d.id):d);const a=isCustom()?d[check]:cur[check];if(el.checked&&a.length>=8){toast('Tối đa 8 chiêu.',true);render();return;}change(()=>{const target=directMonster?ensureEditableMonster():d;if(!target)return;target[check]=el.checked?[...new Set([...target[check],el.value])]:target[check].filter(v=>v!==el.value);});return;}
 if(!k)return;
 if(el.type==='number'&&(!el.value||!Number.isFinite(Number(el.value))||el.min!==''&&Number(el.value)<Number(el.min)||el.max!==''&&Number(el.value)>Number(el.max))){toast('Giá trị nằm ngoài giới hạn.',true);render();return;}
 let v=el.type==='number'?Number(el.value):el.type==='checkbox'?el.checked:el.value;
 if(legacySkill){
  if(k==='name'&&!String(v).trim()){toast('Tên kỹ năng không được để trống.',true);render();return;}
  if(k==='minRealm')v=Number(v);
  change(()=>{
   const map=overrides(),id=d.sourceId||d.id,base=STOCK_SKILL_MAP.get(id)||d;
   if(k==='replaceWith'){
    if(!v){const next={...(map[id]||{})};delete next.replaceWith;if(Object.keys(next).length)map[id]=next;else delete map[id];}
    else{map[id]={replaceWith:v};toast('Đã thay kỹ năng trong ô '+base.name+'. Bấm Lưu bản nháp để ghi lại.');}
    return;
   }
   const next={...(map[id]||{})};
   const isSame=(base[k]===v)||(k==='desc'&&!base.desc&&!v)||(base[k]===undefined&&['slow','healPct','leech','guard','minRealm','minMastery'].includes(k)&&v===0)||(k==='vfxScale'&&v===1)||(k==='vfxDuration'&&v===.45)||(k==='vfxBlend'&&v==='normal')||(k==='vfxAnimationId'&&v==='');
   if(isSame)delete next[k];else next[k]=v;
   if(k==='vfxAnimationId'&&v)delete next.vfxAsset;
   if(Object.keys(next).length)map[id]=next;else delete map[id];
  });
  return;
 }
 if(k==='frames'){if(!/^\s*\d+(\s*,\s*\d+)*\s*$/.test(v)){toast('Nhập các số khung cách nhau bằng dấu phẩy.',true);return;}v=v.split(',').map(Number);}
 change(()=>{const target=directAnim?ensureEditableAnimation():directMonster?ensureEditableMonster():d;if(!target)return;if(view==='animation'&&['frames','fps','loop'].includes(k))target.clips[clip][k]=v;else target[k]=v;if(view==='skill'&&k==='vfxAnimationId'&&v)target.vfxAsset='';if(view==='skill'&&k==='owner'&&v==='monster')combat().playerSkillIds=combat().playerSkillIds.filter(x=>x!==target.id);if(view==='animation'&&k==='asset'&&v)loadStudioImage(v).catch(()=>{});});
});
canvas.addEventListener('click',e=>{if(view!=='animation'||!sheetBox)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*760/r.width,y=(e.clientY-r.top)*420/r.height,b=sheetBox,d=data();if(!d||x<b.x||x>=b.x+b.w||y<b.y||y>=b.y+b.h)return;const idx=Math.floor((y-b.y)/b.h*d.rows)*d.cols+Math.floor((x-b.x)/b.w*d.cols);if(d.clips[clip].frames.length>=64){toast('Chuỗi tối đa 64 khung.',true);return;}change(()=>{const t=ensureEditableAnimation();if(t)t.clips[clip].frames.push(idx);});});
$('timeline').onclick=async e=>{const b=e.target.closest('[data-frame]');if(!b||view!=='animation')return;if(await confirmModal({title:'Xóa khung hình',message:'Xóa khung '+b.textContent+' khỏi chuỗi '+CLIP_NAMES[clip]+'?',confirmLabel:'Xóa khung',danger:true}))change(()=>{const t=ensureEditableAnimation();if(t)t.clips[clip].frames.splice(Number(b.dataset.frame),1);});};
$('list').onclick=e=>{const b=e.target.closest('[data-id]');if(b){selected=b.dataset.id;started=performance.now();render();}};
$('filters').onclick=e=>{const b=e.target.closest('[data-filter]');if(b){filter=b.dataset.filter;list();}};$('search').oninput=list;
$('create').onclick=()=>create();$('clone').onclick=()=>create(effectiveStockSkill(data()));
$('remove').onclick=safe(async()=>{if(view==='skill'&&!isCustom()&&isOverriddenSkill(selected)){if(await confirmModal({title:'Khôi phục kỹ năng gốc',message:'Khôi phục '+effectiveStockSkill(data()).name+' về chỉ số gốc mặc định?',confirmLabel:'Khôi phục gốc'}))change(()=>{delete overrides()[selected];});return;}if(!isCustom())return;const id=selected,c=combat();const used=view==='monster'?Object.values(project.maps).some(z=>z.spawnRules.some(s=>s.monsterId===id)):view==='animation'?Object.values(c.monsters).some(m=>m.animationId===id)||Object.values(c.skills).some(s=>s.vfxAnimationId===id)||Object.values(c.skillOverrides||{}).some(s=>s.vfxAnimationId===id)||Object.values(project.content?.costumes||{}).some(ct=>ct.animationFront===id||ct.animationSide===id):c.playerSkillIds.includes(id)||Object.values(c.skillOverrides||{}).some(s=>s.replaceWith===id)||Object.values(c.monsters).some(m=>[...m.skillIds,...m.phase2SkillIds].includes(id));if(used){toast('Mẫu đang được sử dụng. Hãy gỡ liên kết trước khi xóa.',true);return;}const isRestore=(view==='animation'&&isBaseAnim(id))||(view==='monster'&&isBaseMonster(id));if(await confirmModal({title:isRestore?'Khôi phục mặc định':'Xóa mẫu',message:isRestore?'Khôi phục '+data().name+' về mặc định gốc?':'Xóa '+data().name+' khỏi bản nháp?',confirmLabel:isRestore?'Khôi phục':'Xóa',danger:!isRestore}))change(()=>{delete custom()[id];selected='';});});
$('undo').onclick=()=>restoreStack(undo,redo);$('redo').onclick=()=>restoreStack(redo,undo);$('validate').onclick=safe(showValidation);$('save').onclick=safe(()=>save());$('publish').onclick=safe(()=>save(true));
const doExport=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}));a.href=url;a.download='mac-kiem-studio-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);};
attachOverflowMenu($('more'),()=>[
 {label:'⌕ Tìm nhanh (Ctrl+K)',onClick:()=>palette.open()},
 {sep:true},
 {label:'↓ Xuất JSON bản nháp',onClick:doExport},
 {label:'↑ Nhập JSON',onClick:()=>$('json-file').click()},
 {sep:true},
 {label:'◫ Cắt Atlas / Sprite',href:'/studio/slicer.html'},
 {label:'↗ Game Test bản xuất bản',href:'/?admin=1&studio=released',target:'_blank'}
]);
$('json-file').onchange=safe(async e=>{const f=e.target.files[0];if(!f)return;if(f.size>5*1024*1024)throw Error('JSON tối đa 5 MB.');const p=JSON.parse(await f.text());if(p.schemaVersion!==1||!p.maps||!validCombatShape(p.combat))throw Error('Sai định dạng dự án.');const v=validateProject(p,new Set(assets.map(a=>a.id)));if(v.errors.length)throw Error(v.errors.slice(0,6).join('\n'));if(await confirmModal({title:'Nhập JSON bản nháp',message:'Thay bản nháp đang mở bằng JSON đã nhập?',confirmLabel:'Thay thế'}))change(()=>{project=p;selected='';});e.target.value='';});
$('asset-file').onchange=safe(async e=>{const f=e.target.files[0];if(!f)return;if(f.size>8*1024*1024)throw Error('Ảnh tối đa 8 MB.');const reader=new FileReader(),encoded=await new Promise((res,rej)=>{reader.onload=()=>res(reader.result.split(',')[1]);reader.onerror=rej;reader.readAsDataURL(f);});const {id}=await api('upload',{name:f.name,data:encoded});assets=(await api('assets')).assets;await loadStudioImage(id);const mode=uploadTarget;uploadTarget='default';if(view==='monster'||mode==='monster'){change(()=>{const m=ensureEditableMonster();if(m)ensureMonsterAnimation(m,id,true);});toast('Đã tải và gắn ảnh mới cho yêu quái.');}else if(view==='skill'&&mode==='vfx-sheet'){const cur=isCustom()?data():effectiveStockSkill(data());const effKey=cur?.effect||({blade:'fire',staff:'ice',bow:'wind',spear:'wind',umbrella:'spirit',brush:'ink',scythe:'blood',fist:'spirit',fan:'wind',zither:'fire',banner:'spirit',claw:'blood'})[data()?.schoolId]||'sword';change(()=>{combat().vfxOverrides||={};combat().vfxOverrides[effKey]={asset:id,cols:4,rows:2};setVfxSheetOverrides(combat().vfxOverrides);});toast('Đã thay sheet hiệu ứng gốc '+EFFECTS[effKey]+' (4×2)!');}else if(view==='skill'&&mode==='skill-vfx'){change(()=>{if(isCustom()){data().vfxAsset=id;data().vfxAnimationId='';if(!data().vfxBlend)data().vfxBlend='lighter';}else{const d=data(),map=overrides(),sid=d.sourceId||d.id;map[sid]={...(map[sid]||{}),vfxAsset:id,vfxAnimationId:'',vfxBlend:map[sid]?.vfxBlend||'lighter'};}});toast('Đã tải và gắn hiệu ứng VFX mới (tự bật Cộng sáng xóa nền đen).');}else if(view==='skill'){change(()=>{if(isCustom()){data().iconAsset=id;}else{const d=data(),map=overrides(),sid=d.sourceId||d.id;map[sid]={...(map[sid]||{}),iconAsset:id};}});toast('Đã tải và gắn icon mới cho kỹ năng.');}else change(()=>{const target=view==='animation'?ensureEditableAnimation():data();if(target)target.asset=id;});e.target.value='';});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['s','z','y'].includes(e.key.toLowerCase())){e.preventDefault();if(e.key.toLowerCase()==='s')safe(()=>save())();else if(e.key.toLowerCase()==='z')restoreStack(undo,redo);else restoreStack(redo,undo);}});
async function start(){const [s,a]=await Promise.all([api('state'),api('assets')]);project=s.draft;revision=s.revision;assets=a.assets;combat();const q=new URLSearchParams(location.search);selected=q.get('id')||'';
 if(view==='animation'&&q.get('fromSlicer')==='1'){
  const assetId=q.get('asset')||'',cols=Math.floor(Number(q.get('cols'))),rows=Math.floor(Number(q.get('rows')));
  const rawFrames=(q.get('frames')||'').split(',').map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<cols*rows).slice(0,64);
  if(assets.some(x=>x.id===assetId)&&cols>=1&&cols<=32&&rows>=1&&rows<=32&&rawFrames.length){
   const id=nodeId(),anim=makeAnimation(id,assetId);
   anim.name=String(q.get('name')||'Hoạt ảnh từ Atlas').trim().slice(0,90)||'Hoạt ảnh từ Atlas';
   anim.cols=cols;anim.rows=rows;
   anim.clips.idle.frames=rawFrames.slice();
   anim.clips.move.frames=rawFrames.slice();
   anim.clips.attack.frames=[rawFrames[rawFrames.length-1]];
   anim.clips.cast.frames=[rawFrames[rawFrames.length-1]];
   anim.clips.hurt.frames=[rawFrames[0]];
   anim.clips.death.frames=[rawFrames[0]];
   anim.clips.spawn.frames=[rawFrames[0]];
   combat().animations[id]=anim;
   selected=id;dirty=true;
   await loadStudioImage(assetId).catch(()=>{});
   toast('Đã tạo hoạt ảnh từ Cắt Atlas ('+rawFrames.length+' khung) — bấm Lưu bản nháp để ghi lại.');
  }else{
   toast('Dữ liệu chuyển từ Cắt Atlas không hợp lệ.',true);
  }
 }
 $('library-title').textContent=names[view];document.querySelector('[data-view="'+view+'"]').classList.add('active');setupSubFilter();render();requestAnimationFrame(paint);
 setVfxSheetOverrides(combat().vfxOverrides);
 const sheetAssets=[...new Set([...playerSheetPresets.map(p=>p.asset),...sheetSets.map(([f])=>'assets/monsters/'+f),...Object.values(combat().animations).map(x=>x.asset),...Object.values(combat().skills).flatMap(x=>[x.iconAsset,x.vfxAsset]),...Object.values(combat().skillOverrides||{}).flatMap(x=>[x.iconAsset,x.vfxAsset]),...Object.values(combat().vfxOverrides||{}).map(x=>typeof x==='string'?x:x?.asset)].filter(Boolean))];
 Promise.allSettled(sheetAssets.map(id=>loadStudioImage(id)));
 preloadGameAssets().then(()=>{gameAssetsState='ready';}).catch(e=>{gameAssetsState='error';toast('Không tải được bộ ảnh game gốc: '+e.message,true);});
}
start().catch(e=>{$('title').textContent='Không mở được Studio';toast(e.message,true);});



