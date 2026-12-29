import {ZONES,WORLD_MONSTERS,WEAPONS} from './data.js';
const clone=x=>JSON.parse(JSON.stringify(x));
export const STOCK_MONSTERS=new Map(WORLD_MONSTERS.map(m=>[m.id,m]));
const templates=new Map(Object.values(ZONES).flatMap(z=>z.spawns.map(s=>[s.catalogId,clone(s)])));
export const STOCK_SKILLS=Object.values(WEAPONS).flatMap(w=>w.skills.map(s=>({...s,school:w.name,schoolId:w.id,element:w.elem,sourceId:w.id+':'+s.id})));
export const STOCK_SKILL_MAP=new Map(STOCK_SKILLS.map(s=>[s.sourceId,s]));
export const LEGACY_SKILL_TYPES={cone:'Hình quạt / Chém',aoe:'Vùng tròn (AoE)',proj:'Đạn đạo / Bay',lightning:'Lôi giáng',heal:'Trị liệu / Hộ thân'};
export const LEGACY_SKILL_BOUNDS={power:[.1,50],cd:[.1,180],mp:[0,1e5],radius:[10,900],width:[5,500],slow:[0,15],healPct:[0,1],leech:[0,1],guard:[0,.9],maxTargets:[1,30],minRealm:[0,14],minMastery:[0,12]};
export const CLIPS=['idle','move','attack','cast','hurt','death','spawn'];
export const CLIP_NAMES={idle:'Đứng chờ',move:'Di chuyển',attack:'Tấn công',cast:'Niệm chiêu',hurt:'Trúng đòn',death:'Tử vong',spawn:'Xuất hiện'};
export const ROLES={normal:'Thường',ranged:'Bắn xa',agile:'Nhanh nhẹn',elite:'Tinh anh',boss:'Thủ lĩnh'};
export const SHAPES={circle:'Hình tròn',cone:'Hình quạt',line:'Đường thẳng',ring:'Vành khuyên'};
export const EFFECTS={sword:'Kiếm khí',fire:'Hỏa diễm',ice:'Băng tinh',lightning:'Lôi điện',wind:'Phong',ink:'Mặc trận',spirit:'Linh quang',blood:'Huyết sát'};
export const VFX_BLENDS={normal:'Bình thường',lighter:'Cộng sáng (Glow · xóa nền đen)'};
export const VFX_BOUNDS={vfxScale:[.2,5],vfxDuration:[.15,3]};
const validAssetPath=v=>typeof v==='string'&&/^assets\/[A-Za-z0-9_./-]+\.(png|webp|jpe?g)$/i.test(v)&&!v.includes('..')&&!v.includes('//');
export const emptyCombat=()=>({version:1,monsters:{},animations:{},skills:{},playerSkillIds:[],skillOverrides:{},vfxOverrides:{}});
export const getCombat=p=>p?.combat||emptyCombat();
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
export const validCombatShape=c=>c===undefined||plain(c)&&c.version===1&&['monsters','animations','skills'].every(k=>plain(c[k]))&&Array.isArray(c.playerSkillIds)&&(c.skillOverrides===undefined||plain(c.skillOverrides)&&Object.values(c.skillOverrides).every(plain))&&(c.vfxOverrides===undefined||plain(c.vfxOverrides));
export function resolveLegacySkill(combat,schoolId,skill){
 if(!skill||!schoolId||!combat?.skillOverrides)return skill;
 const rawId=String(skill.id||'');
 const key=skill.sourceId||(rawId.includes(':')?rawId:schoolId+':'+rawId);
 const o=combat.skillOverrides[key];
 if(!plain(o))return skill;
 let out={...skill};
 if(typeof o.replaceWith==='string'&&o.replaceWith&&o.replaceWith!==key){
  const customSk=combat.skills?.[o.replaceWith];
  const otherLegacy=STOCK_SKILL_MAP.get(o.replaceWith);
  if(customSk&&customSk.owner!=='monster'){
   const merged=clone(customSk);
   out={...out,name:merged.name,desc:merged.desc||skill.desc||'',color:merged.color||out.color,iconAsset:merged.iconAsset||'',power:merged.power,cd:merged.cooldown,mp:merged.mp,radius:Math.max(merged.range||0,merged.radius||0)||out.radius,maxTargets:merged.maxTargets,effect:merged.effect,vfxAsset:merged.vfxAsset||'',vfxAnimationId:merged.vfxAnimationId||'',vfxScale:merged.vfxScale??1,vfxDuration:merged.vfxDuration??.45,vfxBlend:merged.vfxBlend||'normal',timeline:Array.isArray(merged.timeline)?merged.timeline:undefined,replaceWith:customSk.id,replacedFrom:key,isStudioReplacement:true,studioSkill:merged};
  }else if(otherLegacy){
   const merged=clone(otherLegacy);
   out={...merged,id:skill.id,sourceId:key,schoolId:otherLegacy.schoolId,minRealm:skill.minRealm??0,minMastery:skill.minMastery??0,replaceWith:otherLegacy.sourceId,replacedFrom:key};
  }
 }
 for(const k of ['name','desc','color','iconAsset','type','effect','vfxAsset','vfxAnimationId','vfxBlend'])if(typeof o[k]==='string')out[k]=o[k];
 for(const k of Object.keys(LEGACY_SKILL_BOUNDS))if(typeof o[k]==='number'&&Number.isFinite(o[k]))out[k]=o[k];
 for(const k of Object.keys(VFX_BOUNDS))if(typeof o[k]==='number'&&Number.isFinite(o[k]))out[k]=o[k];
 if(Array.isArray(o.timeline))out.timeline=clone(o.timeline);
 if(o.vfxEditor===true)out.vfxEditor=true;
 if(o.vfxLayered===true)out.vfxLayered=true;
 if(out.vfxLayered&&Array.isArray(out.timeline)&&o.power===undefined){const stock=STOCK_SKILL_MAP.get(key);const ratio=stock?.power?skill.power/stock.power:1;if(Number.isFinite(ratio)&&ratio>0&&ratio!==1)out.timeline=out.timeline.map(h=>({...h,power:h.power*ratio}));}
 if(out.isStudioReplacement&&out.studioSkill){
  for(const k of ['name','color','iconAsset','effect','vfxAsset','vfxAnimationId','vfxBlend','vfxScale','vfxDuration','power','mp','maxTargets'])if(o[k]!==undefined)out.studioSkill[k]=o[k];
  if(o.cd!==undefined)out.studioSkill.cooldown=o.cd;
  if(o.radius!==undefined){out.studioSkill.radius=Math.min(400,o.radius);out.studioSkill.range=Math.min(700,Math.max(out.studioSkill.range||0,o.radius));}
  if(Array.isArray(o.timeline))out.studioSkill.timeline=clone(o.timeline);
 }
 return out;
}
export const combatMonsterCatalog=p=>new Map([...STOCK_MONSTERS,...Object.entries(getCombat(p).monsters||{})]);
export const makeMonster=(id,sourceId)=>{const s=templates.get(sourceId)||templates.values().next().value,m=STOCK_MONSTERS.get(sourceId);return {id,sourceId:s.catalogId,name:(m?.name||s.name)+' · Mới',role:m?.role||'normal',level:s.lv,hp:s.hp,atk:s.atk,def:s.def||0,xp:s.xp||0,jade:s.jade||0,speed:({agile:118,ranged:69,elite:60,boss:72})[m?.role]||84,aggro:s.boss?295:m?.role==='ranged'?290:230,leash:380,size:s.boss?86:55,respawn:s.boss?14:4,animationId:'',skillIds:[],phase2SkillIds:[],phase2At:.5,phase2Power:1.25};};
export const makeAnimation=(id,asset='')=>({id,name:'Hoạt ảnh mới',asset,cols:4,rows:4,anchorX:.5,anchorY:.65,facing:'right',clips:Object.fromEntries(CLIPS.map(k=>[k,{frames:[0],fps:8,loop:['idle','move'].includes(k)}]))});
export const makeSkill=(id,s=null)=>({id,name:s?s.name+' · Mới':'Chiêu thức mới',owner:'both',shape:s&&['circle','cone','line','ring'].includes(s.type)?s.type:'circle',target:'target',range:Math.min(500,s?.radius||140),radius:Math.min(400,s?.radius||85),innerRadius:30,length:180,width:70,angle:90,cooldown:s?.cd||3,windup:.65,recovery:.4,power:s?.power||1.5,mp:s?.mp||8,maxTargets:6,effect:({blade:'fire',staff:'ice',bow:'wind',spear:'wind',umbrella:'spirit',brush:'ink',scythe:'blood',fist:'spirit',fan:'wind',zither:'fire',banner:'spirit',claw:'blood'})[s?.schoolId]||'sword',color:/^#[0-9a-f]{6}$/i.test(s?.color||'')?s.color:'#77ead5'});
export const baseMonsterEditId=id=>'studio_mon_'+String(id).toLowerCase().replace(/[^a-z0-9_]+/g,'_').replace(/^_+|_+$/g,'').slice(0,48);
export const baseAnimEditId=kind=>'studio_anim_'+String(kind).toLowerCase().replace(/[^a-z0-9_]+/g,'_').replace(/^_+|_+$/g,'').slice(0,48);
export function runtimeMonster(project,id){
 const c=getCombat(project),m=c.monsters?.[id]||c.monsters?.[baseMonsterEditId(id)];
 if(!m){
  const s=templates.get(id);if(!s)return undefined;
  const bossAnim=s.boss&&s.customAssetKey&&c.animations?.[baseAnimEditId(s.customAssetKey)];
  if(bossAnim)return {...s,bossAnimationOverride:clone(bossAnim)};
  const anim=c.animations?.[baseAnimEditId(s.kind)];
  if(!anim)return s;
  return {...s,studioMonster:{...makeMonster('studio_anim_wrap',id),name:s.name,spriteKind:s.kind,animation:clone(anim),skills:[],phase2Skills:[]}};
 }
 const s=templates.get(m.sourceId);if(!s)return null;
 const isDirect=Boolean(c.monsters?.[id]);
 const keepId=isDirect?m.id:id;
 const anim=c.animations?.[m.animationId]||(s.customAssetKey&&c.animations?.[baseAnimEditId(s.customAssetKey)])||c.animations?.[baseAnimEditId(s.kind)]||null;
 return {kind:isDirect?m.id:s.kind,catalogId:keepId,spriteKey:s.kind,name:m.name,lv:m.level,hp:m.hp,atk:m.atk,def:m.def,xp:m.xp,jade:m.jade,count:1,boss:m.role==='boss',catalogRole:m.role,role:m.role,scaleWithStatScale:false,studioMonster:{...clone(m),spriteKind:s.kind,animation:anim?clone(anim):null,skills:m.skillIds.map(k=>c.skills[k]).filter(Boolean),phase2Skills:m.phase2SkillIds.map(k=>c.skills[k]).filter(Boolean)}};
}
const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const idOk=id=>/^studio_[a-z0-9_]{2,64}$/.test(id);
const label=s=>typeof s==='string'&&s.trim()&&s.length<=100;
export function validateCombat(project,assetIds=null){
 const errors=[],warnings=[],c=project.combat;if(c===undefined)return {errors,warnings};
 if(!validCombatShape(c))return {errors:['Cấu trúc dữ liệu chiến đấu không hợp lệ.'],warnings};
 const err=(id,t)=>errors.push(id+': '+t);
 for(const k of ['monsters','animations','skills']){if(Object.keys(c[k]).length>250)err(k,'Tối đa 250 mẫu.');for(const [id,o] of Object.entries(c[k]))if(!plain(o)||o.id!==id||!idOk(id)||!label(o.name))err(id,'ID hoặc tên không hợp lệ.');}
 for(const [id,m] of Object.entries(c.monsters)){if(!plain(m))continue;
  if(!templates.has(m.sourceId)||!Object.hasOwn(ROLES,m.role))err(id,'Mẫu gốc hoặc loại quái không hợp lệ.');
  for(const [k,min,max] of [['level',1,999],['hp',1,1e12],['atk',1,1e10],['def',0,1e10],['xp',0,1e10],['jade',0,1e9],['speed',0,500],['aggro',30,900],['leash',60,1600],['size',16,240],['respawn',1,600],['phase2At',.05,.95],['phase2Power',1,5]])if(!num(m[k],min,max))err(id,k+' vượt giới hạn '+min+'–'+max+'.');
  if(!Number.isInteger(m.level))err(id,'Cấp phải là số nguyên.');
  if(m.animationId!==''&&(!Object.hasOwn(c.animations,m.animationId)))err(id,'Hoạt ảnh không tồn tại.');
  for(const k of ['skillIds','phase2SkillIds'])if(!Array.isArray(m[k])||m[k].length>8||new Set(m[k]).size!==m[k].length||m[k].some(s=>!Object.hasOwn(c.skills,s)||!['monster','both'].includes(c.skills[s]?.owner)))err(id,'Danh sách kỹ năng quái không hợp lệ.');
 }
 for(const [id,a] of Object.entries(c.animations)){if(!plain(a))continue;
  if(typeof a.asset!=='string'||!/^assets\/[A-Za-z0-9_./-]+\.(png|webp|jpe?g)$/i.test(a.asset)||a.asset.includes('..')||a.asset.includes('//')||assetIds&&!assetIds.has(a.asset))err(id,'Chưa chọn ảnh hợp lệ.');
  if(!Number.isInteger(a.cols)||!num(a.cols,1,32)||!Number.isInteger(a.rows)||!num(a.rows,1,32)||!num(a.anchorX,0,1)||!num(a.anchorY,0,1)||!['left','right'].includes(a.facing))err(id,'Lưới, điểm neo hoặc hướng ảnh không hợp lệ.');
  for(const k of CLIPS){const t=a.clips?.[k];if(!plain(t)||!Array.isArray(t.frames)||!t.frames.length||t.frames.length>64||t.frames.some(i=>!Number.isInteger(i)||i<0||i>=a.cols*a.rows)||!num(t.fps,1,30)||typeof t.loop!=='boolean')err(id,'Khung hình '+CLIP_NAMES[k]+' không hợp lệ.');}
 }
 for(const [id,s] of Object.entries(c.skills)){if(!plain(s))continue;
  if(!['player','monster','both'].includes(s.owner)||!Object.hasOwn(SHAPES,s.shape)||!Object.hasOwn(EFFECTS,s.effect)||!['self','target'].includes(s.target)||!/^#[0-9a-f]{6}$/i.test(s.color))err(id,'Đối tượng, vùng đánh hoặc hiệu ứng không hợp lệ.');
  for(const [k,min,max] of [['range',20,700],['radius',5,400],['innerRadius',0,399],['length',10,700],['width',5,400],['angle',10,360],['cooldown',.2,120],['windup',.1,10],['recovery',.1,10],['power',.1,20],['mp',0,1e5],['maxTargets',1,12]])if(!num(s[k],min,max))err(id,k+' vượt giới hạn '+min+'–'+max+'.');
  if(s.shape==='ring'&&s.innerRadius>=s.radius)err(id,'Bán kính trong phải nhỏ hơn bán kính ngoài.');
  if(!Number.isInteger(s.maxTargets))err(id,'Số mục tiêu phải là số nguyên.');
  if(s.iconAsset!==undefined&&s.iconAsset!==''&&(!validAssetPath(s.iconAsset)||assetIds&&!assetIds.has(s.iconAsset)))err(id,'Icon kỹ năng không hợp lệ hoặc không tồn tại.');
  if(s.vfxAsset!==undefined&&s.vfxAsset!==''&&(!validAssetPath(s.vfxAsset)||assetIds&&!assetIds.has(s.vfxAsset)))err(id,'Ảnh hiệu ứng VFX không hợp lệ hoặc không tồn tại.');
  if(s.vfxAnimationId!==undefined&&s.vfxAnimationId!==''&&!Object.hasOwn(c.animations,s.vfxAnimationId))err(id,'Hoạt ảnh VFX không tồn tại.');
  if(s.vfxScale!==undefined&&!num(s.vfxScale,VFX_BOUNDS.vfxScale[0],VFX_BOUNDS.vfxScale[1]))err(id,'Hệ số kích thước VFX phải trong khoảng 0.2–5.');
  if(s.vfxDuration!==undefined&&!num(s.vfxDuration,VFX_BOUNDS.vfxDuration[0],VFX_BOUNDS.vfxDuration[1]))err(id,'Thời lượng VFX phải trong khoảng 0.15–3 giây.');
  if(s.vfxBlend!==undefined&&!Object.hasOwn(VFX_BLENDS,s.vfxBlend))err(id,'Chế độ hòa trộn VFX không hợp lệ.');
  if(s.timeline!==undefined){
   if(!Array.isArray(s.timeline)||s.timeline.length>8)err(id,'Dòng thời gian kỹ năng tối đa 8 hit.');
   else for(const h of s.timeline){
    if(!plain(h)||!num(h.at,0,10)||!num(h.power,.05,20)||h.radius!==undefined&&!num(h.radius,5,400)||h.vfxScale!==undefined&&!num(h.vfxScale,VFX_BOUNDS.vfxScale[0],VFX_BOUNDS.vfxScale[1])||h.effect!==undefined&&!Object.hasOwn(EFFECTS,h.effect)||h.color!==undefined&&!/^#[0-9a-f]{6}$/i.test(h.color)||h.offsetX!==undefined&&!num(h.offsetX,-300,300)||h.offsetY!==undefined&&!num(h.offsetY,-300,300))err(id,'Một mốc hit trên timeline không hợp lệ.');
   }
  }
 }
 if(c.playerSkillIds.length>4||new Set(c.playerSkillIds).size!==c.playerSkillIds.length||c.playerSkillIds.some(id=>!Object.hasOwn(c.skills,id)||!['player','both'].includes(c.skills[id]?.owner)))err('Kỹ năng người chơi','Tối đa 4 chiêu hợp lệ trong phòng thử.');
 if(c.skillOverrides!==undefined){
  const entries=Object.entries(c.skillOverrides);
  if(entries.length>200)err('skillOverrides','Tối đa 200 bản chỉnh kỹ năng gốc.');
  for(const [id,o] of entries){
   if(!STOCK_SKILL_MAP.has(id)||!plain(o)){err(id,'Kỹ năng gốc không tồn tại hoặc dữ liệu sai.');continue;}
   if(o.vfxEditor===true&&Array.isArray(o.timeline)&&o.timeline.length){const sk=STOCK_SKILL_MAP.get(id),type=o.type||sk.type;if(type==='heal'||type==='proj'||o.replaceWith)err(id,'Timeline VFX chỉ dùng cho chiêu gây sát thương không phải đạn đạo.');}
   for(const [k,v] of Object.entries(o)){
    if(k==='name'){if(!label(v))err(id,'Tên kỹ năng gốc không hợp lệ.');}
    else if(k==='desc'){if(typeof v!=='string'||v.length>400)err(id,'Mô tả kỹ năng gốc tối đa 400 ký tự.');}
    else if(k==='color'){if(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v))err(id,'Màu hiệu ứng phải là mã #RRGGBB.');}
    else if(k==='iconAsset'){if(v!==''&&(!validAssetPath(v)||assetIds&&!assetIds.has(v)))err(id,'Icon kỹ năng gốc không hợp lệ hoặc không tồn tại.');}
    else if(k==='replaceWith'){if(v!==''&&(typeof v!=='string'||v===id||!(Object.hasOwn(c.skills,v)&&c.skills[v]?.owner!=='monster'||STOCK_SKILL_MAP.has(v))))err(id,'Kỹ năng thay thế không hợp lệ hoặc chỉ dùng cho quái.');}
    else if(k==='vfxAsset'){if(v!==''&&(!validAssetPath(v)||assetIds&&!assetIds.has(v)))err(id,'Ảnh hiệu ứng VFX kỹ năng gốc không hợp lệ hoặc không tồn tại.');}
    else if(k==='vfxAnimationId'){if(v!==''&&!Object.hasOwn(c.animations,v))err(id,'Hoạt ảnh VFX kỹ năng gốc không tồn tại.');}
    else if(k==='vfxBlend'){if(!Object.hasOwn(VFX_BLENDS,v))err(id,'Chế độ hòa trộn VFX không hợp lệ.');}
    else if(Object.hasOwn(VFX_BOUNDS,k)){const [min,max]=VFX_BOUNDS[k];if(!num(v,min,max))err(id,k+' vượt giới hạn '+min+'–'+max+'.');}
    else if(k==='type'){if(!Object.hasOwn(LEGACY_SKILL_TYPES,v)&&v!=='advanced')err(id,'Kiểu kỹ năng gốc không hợp lệ.');}
    else if(k==='effect'){if(!Object.hasOwn(EFFECTS,v))err(id,'Hiệu ứng kỹ năng gốc không hợp lệ.');}
    else if(k==='vfxEditor'||k==='vfxLayered'){if(typeof v!=='boolean')err(id,'Cờ VFX Editor không hợp lệ.');}
    else if(k==='timeline'){
     if(!Array.isArray(v)||v.length>8)err(id,'Dòng thời gian kỹ năng tối đa 8 hit.');
     else for(const h of v){if(!plain(h)||!num(h.at,0,10)||!num(h.power,.05,20)||h.radius!==undefined&&!num(h.radius,5,400)||h.vfxScale!==undefined&&!num(h.vfxScale,VFX_BOUNDS.vfxScale[0],VFX_BOUNDS.vfxScale[1])||h.effect!==undefined&&!Object.hasOwn(EFFECTS,h.effect)||h.color!==undefined&&!/^#[0-9a-f]{6}$/i.test(h.color)||h.offsetX!==undefined&&!num(h.offsetX,-300,300)||h.offsetY!==undefined&&!num(h.offsetY,-300,300))err(id,'Một mốc hit trên timeline kỹ năng gốc không hợp lệ.');}
    }
    else if(Object.hasOwn(LEGACY_SKILL_BOUNDS,k)){
     const [min,max]=LEGACY_SKILL_BOUNDS[k];
     if(!num(v,min,max)||(['maxTargets','minRealm','minMastery'].includes(k)&&!Number.isInteger(v)))err(id,k+' vượt giới hạn '+min+'–'+max+'.');
    }else err(id,'Trường chỉnh sửa không hợp lệ: '+k+'.');
   }
  }
 }
 if(c.vfxOverrides!==undefined){
  for(const [eff,spec] of Object.entries(c.vfxOverrides)){
   if(!Object.hasOwn(EFFECTS,eff)){err('vfxOverrides','Nguyên tố hiệu ứng không hợp lệ: '+eff+'.');continue;}
   if(typeof spec==='string'){
    if(!validAssetPath(spec)||assetIds&&!assetIds.has(spec))err('vfxOverrides.'+eff,'Đường dẫn ảnh sheet VFX không hợp lệ hoặc không tồn tại.');
   }else if(plain(spec)){
    if(!validAssetPath(spec.asset)||assetIds&&!assetIds.has(spec.asset))err('vfxOverrides.'+eff,'Đường dẫn ảnh sheet VFX không hợp lệ hoặc không tồn tại.');
    if(spec.cols!==undefined&&(!Number.isInteger(spec.cols)||!num(spec.cols,1,32)))err('vfxOverrides.'+eff,'Số cột sheet VFX phải là số nguyên 1–32.');
    if(spec.rows!==undefined&&(!Number.isInteger(spec.rows)||!num(spec.rows,1,32)))err('vfxOverrides.'+eff,'Số hàng sheet VFX phải là số nguyên 1–32.');
   }else err('vfxOverrides.'+eff,'Dữ liệu ghi đè VFX không hợp lệ.');
  }
 }
 return {errors,warnings};
}
export function animationFrame(clip,t){if(!clip?.frames?.length)return 0;const n=Math.max(0,Math.floor(t*clip.fps));return clip.frames[clip.loop?n%clip.frames.length:Math.min(n,clip.frames.length-1)];}
export function frameRect(a,image,index){const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,x=index%a.cols,y=Math.floor(index/a.cols),sx=Math.floor(x*w/a.cols),sy=Math.floor(y*h/a.rows);return [sx,sy,Math.floor((x+1)*w/a.cols)-sx,Math.floor((y+1)*h/a.rows)-sy];}
export function makeCast(skill,caster,target){const angle=Math.atan2(target.y-caster.y,target.x-caster.x);const point=skill.target==='self'||['line','cone'].includes(skill.shape)?caster:target;return {studio:true,skill,x:point.x,y:point.y,angle,total:skill.windup,left:skill.windup};}
export function timelineHits(skill){
 if(!Array.isArray(skill?.timeline)||!skill.timeline.length)return null;
 return [...skill.timeline].sort((a,b)=>a.at-b.at).map(h=>({at:h.at,power:h.power,radius:h.radius??skill.radius,vfxScale:h.vfxScale??skill.vfxScale??1,effect:h.effect||skill.effect,color:h.color||skill.color,offsetX:h.offsetX||0,offsetY:h.offsetY||0}));
}
export function castForHit(baseCast,hit){
 const cos=Math.cos(baseCast.angle||0),sin=Math.sin(baseCast.angle||0);
 const x=baseCast.x+(hit.offsetX||0)*cos-(hit.offsetY||0)*sin;
 const y=baseCast.y+(hit.offsetX||0)*sin+(hit.offsetY||0)*cos;
 return {...baseCast,x,y,skill:{...baseCast.skill,power:hit.power,radius:hit.radius??baseCast.skill.radius,vfxScale:hit.vfxScale??baseCast.skill.vfxScale??1,effect:hit.effect||baseCast.skill.effect,color:hit.color||baseCast.skill.color}};
}
export function castHits(c,x,y){const s=c.skill,dx=x-c.x,dy=y-c.y,d=Math.hypot(dx,dy);if(s.shape==='circle')return d<=s.radius;if(s.shape==='ring')return d<=s.radius&&d>=s.innerRadius;const along=dx*Math.cos(c.angle)+dy*Math.sin(c.angle),side=-dx*Math.sin(c.angle)+dy*Math.cos(c.angle);return s.shape==='line'?along>=0&&along<=s.length&&Math.abs(side)<=s.width/2:d<=s.radius&&(d<.001||Math.abs(Math.atan2(side,along))<=s.angle*Math.PI/360);}

