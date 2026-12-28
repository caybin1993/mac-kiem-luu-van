import {WEAPONS,REALMS} from '/src/data.js';
import {getCombat,resolveLegacySkill,validateCombat,makeAnimation,STOCK_SKILL_MAP} from '/src/studioCombatModel.js';
import {defaultVfxTimeline,equalVfxTimeline,supportsVfxTimeline,editedCastGeometry,editedHitCast,editedHitTargets} from '/src/studioVfxModel.js';
import {drawStudioCast} from '/src/studioCombatRuntime.js';
import {makeLayeredVfx} from '/src/studioVfxRuntime.js';
import {loadStudioImage} from '/src/studioWorldRender.js';
import {drawCharacterSprite,getMonsterSprite} from '/src/sprites.js';
import {makeSkillVfx,drawSkillVfx} from '/src/skillVfx.js';
import {CELESTIAL_SPRITES,CELESTIAL_ANIMATIONS,CELESTIAL_FRAME_SIZE} from '/src/celestialVfx.js';
import {openAssetPicker,createStudioSync} from '/studio/shared.js';
const $=id=>document.getElementById(id),g=$('stage').getContext('2d'),W=800,H=510,copy=v=>structuredClone(v);
let project,revision,baseline="",assets=[],weapon='sword',slot=9,dirty=false,undo=[],redo=[],pendingAsset='',mode='default',time=0,playing=false,last=performance.now(),preview=null;
const api=async(path,body)=>{const r=await fetch('/api/studio/'+path,body?{method:'POST',headers:{'Content-Type':'application/json','x-mklv-studio':'1'},body:JSON.stringify(body)}:{cache:'no-store'});const j=await r.json();if(!r.ok)throw Error(j.error||j.errors?.join('\n')||r.status);return j;};
const base=()=>WEAPONS[weapon].skills[slot],key=()=>weapon+':'+base().id,combat=()=>project.combat||=(getCombat(project)),ov=()=>combat().skillOverrides?.[key()]||{},effective=()=>resolveLegacySkill(combat(),weapon,base());
const msg=(t,b=false)=>{$('message').textContent=t;$('message').classList.toggle('bad',b);};
const safe=fn=>async(...a)=>{try{await fn(...a);}catch(e){msg(e.message,true);}};
const sync=createStudioSync('vfx-editor',()=>msg('Bản nháp đã được chỉnh ở tab khác. Hãy xuất JSON nếu cần giữ bản sửa, sau đó tải lại.',true));
function status(){dirty=JSON.stringify(combat())!==baseline; $('save-state').textContent='Bản nháp '+revision+(dirty?' · Chưa lưu':' · Đã lưu');$('save').disabled=!dirty;$('undo').disabled=!undo.length;$('redo').disabled=!redo.length; }
function snapshot(){undo.push(copy(combat()));if(undo.length>35)undo.shift();redo=[];}
function change(fn){snapshot();fn();dirty=true;refresh();}
function setOverride(patch,remove=[]){change(()=>{const c=combat();c.skillOverrides||={};const o={...ov(),...patch,vfxEditor:true};for(const k of remove)delete o[k];c.skillOverrides[key()]=o;});}
function restore(from,to){if(!from.length)return;to.push(copy(combat()));project.combat=from.pop();dirty=true;refresh();}
function list(){ $('skills').replaceChildren();WEAPONS[weapon].skills.forEach((s,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+s.name+(combat().skillOverrides?.[weapon+':'+s.id]?' •':'');b.setAttribute('aria-pressed',String(i===slot));b.onclick=()=>{slot=i;refresh();};$('skills').append(b);});}
function currentMode(o){if(o.vfxAnimationId){const a=combat().animations[o.vfxAnimationId];return a?.id?.startsWith('studio_vfx_')?'sheet':'animation';}return o.vfxAsset?'image':'default';}
function refresh(){
 if(!project)return;const s=effective(),o=ov(),c=combat();status();list();$('weapon').value=weapon;$('name').textContent=s.name;$('meta').textContent=(base().rank||'Chiêu thức')+' · '+(s.form||s.type)+' · '+(o.replaceWith?'Đã thay thế trong Skill Editor':'ID '+base().id);
 $('radius').value=s.radius||100;$('width').value=s.width||44;$('width-label').hidden=s.form!=='line';$('size').value=s.vfxScale??1;$('duration').value=s.vfxDuration??.45;$('blend').value=s.vfxBlend||'normal';
 layered.checked=!!s.vfxLayered;mode=currentMode(s);$('mode').value=mode;const a=c.animations[s.vfxAnimationId];pendingAsset=s.vfxAsset||a?.asset||'';if(a&&mode==='sheet'){$('cols').value=a.cols;$('rows').value=a.rows;$('fps').value=a.clips.attack.fps;$('frames').value=a.clips.attack.frames.length;}
 $('animation').replaceChildren(new Option('Chọn hoạt ảnh',''));for(const a of Object.values(c.animations))$('animation').append(new Option(a.name,a.id));$('animation').value=s.vfxAnimationId||'';assetPanel();
 const editable=supportsVfxTimeline(s)&&!s.isStudioReplacement&&!o.replaceWith;
 $('generate').disabled=!editable;$('reset-timeline').disabled=!editable;$('count').disabled=!editable;$('interval').disabled=!editable;$('timeline-note').textContent=!editable?'Chiêu đạn đạo, trị liệu hoặc kỹ năng thay thế giữ cơ chế gốc; chỉnh VFX tại đây, chỉnh kỹ năng thay thế ở Skill Editor.':s.timeline?.length?'Timeline tùy chỉnh: mỗi đợt gây sát thương thật trong game thử.':'Đang dùng số đợt gốc. Tạo đợt đều để chỉnh từng mốc riêng.';
 const tl=s.timeline?.length?s.timeline:defaultVfxTimeline(s);$('count').value=tl.length;$('hits').replaceChildren();tl.forEach((h,i)=>{const row=document.createElement('div');row.className='ve-hit';const tag=document.createElement('strong');tag.textContent=String(i+1).padStart(2,'0');row.append(tag);for(const [k,label,min,max,step,value] of [['at','Thời điểm (s)',0,10,.05,h.at],['power','Hệ số sát thương',.05,20,.05,h.power],['radius','Bán kính riêng',5,400,1,h.radius??'']]){const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type='number';input.min=min;input.max=max;input.step=step;input.value=value;input.placeholder=k==='radius'?'Theo chiêu':'';input.disabled=!editable||!s.timeline?.length;input.onchange=safe(()=>{const v=input.value;if(k==='radius'&&v===''){const hits=copy(s.timeline);delete hits[i][k];setOverride({timeline:hits});return;}if(v===''||!Number.isFinite(+v)||+v<min||+v>max)throw Error('Giá trị phải trong '+min+'–'+max);const hits=copy(s.timeline);hits[i][k]=+v;setOverride({timeline:hits});});l.append(input);row.append(l);}$('hits').append(row);});
 const sum=tl.reduce((n,h)=>n+h.power,0);$('total').textContent='Tổng hệ số: '+sum.toFixed(3)+' · Gốc: '+Number(base().power).toFixed(3);
 $('radius').disabled=Boolean(s.isStudioReplacement);$('width').disabled=Boolean(s.isStudioReplacement);
 prepare(); 
}
function assetPanel(){ $('asset-box').hidden=!['image','sheet'].includes(mode);$('sheet-fields').hidden=mode!=='sheet';$('animation-box').hidden=mode!=='animation';$('asset-name').textContent=pendingAsset||'Chưa chọn ảnh';$('asset-preview').hidden=!pendingAsset;if(pendingAsset)$('asset-preview').src='/'+pendingAsset; }
function check(){const v=validateCombat(project,new Set(assets.map(x=>x.id)));if(v.errors.length){msg(v.errors.slice(0,7).join('\n'),true);return false;}msg('Dữ liệu chiến đấu hợp lệ.');return true;}
async function save(){if(!check())return false;if(!dirty)return true;const r=await api('draft',{revision,project});revision=r.revision;baseline=JSON.stringify(combat());dirty=false;status();sync.notify('draft',revision,r.releaseRevision);msg('Đã lưu bản nháp '+revision+'. Không xuất bản.');return true;}
function prepare(){
 const s=effective(),r=s.radius||100,source={x:-Math.min(100,r*.35),y:0},position={x:Math.min(90,r*.3),y:0};
 const cast=editedCastGeometry({...s,schoolId:weapon},source,position,0,slot,{x:position.x,y:0});
 const hits=(s.timeline?.length?s.timeline:defaultVfxTimeline(s)).slice().sort((a,b)=>a.at-b.at);
 const maxR=Math.max(r,...hits.map(h=>h.radius||r)),scale=Math.min(1.5,(W-55)/(2*maxR+200),(H-50)/(2*maxR+75));
 const explicit=Boolean(s.timeline?.length||s.vfxAsset||s.vfxAnimationId||s.vfxScale!==undefined||s.vfxDuration!==undefined);
 const fx=s.vfxLayered?makeLayeredVfx(cast,weapon,slot,72+slot):makeSkillVfx({weapon,skill:s,slot,sourceX:source.x,sourceY:source.y,x:cast.x,y:cast.y,angle:0,points:[],seed:72+slot,advanced:s.type==='advanced'});
 const d=s.vfxLayered?Math.max(fx.maxLife,Math.max(...hits.map(h=>h.at))+(s.vfxDuration||.45)+.35):explicit?Math.max(...hits.map(h=>h.at))+(s.vfxDuration||.45)+.35:fx.maxLife;
 const mobs=[{x:cast.x+r*.28,y:-r*.16},{x:cast.x+r*.58,y:r*.23},{x:cast.x-r*.24,y:r*.43}];
 preview={s,cast,source,hits,scale,fx,d,mobs,explicit};time=0;playing=true;last=performance.now();render();
}
function render(){
 if(!preview)return;const {s,cast,source,hits,scale,fx,d,mobs,explicit}=preview;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#14252a';g.fillRect(0,0,W,H);g.strokeStyle='#294044';for(let x=0;x<W;x+=25){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();}for(let y=0;y<H;y+=25){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
 g.save();g.translate(W/2,H*.53);g.scale(scale,scale);g.imageSmoothingEnabled=false;
 if($('area').checked&&s.type!=='heal'&&s.type!=='proj')drawStudioCast(g,cast,false);
 const active=hits.filter(h=>time>=h.at&&time<h.at+(s.vfxDuration||.45));const touched=new Set(active.flatMap(h=>editedHitTargets(editedHitCast(cast,h),mobs)));
 if(!explicit||s.vfxLayered){fx.life=Math.max(0,fx.maxLife-time);drawSkillVfx(g,fx,'ground');}
 drawCharacterSprite(g,source.x,source.y,{gender:'female',weapon,facing:1,dirMode:'right',scale:1.6,attacking:time<.45?1-time/.45:0});
 const mon=getMonsterSprite('wolf');for(const m of mobs){g.drawImage(mon,m.x-23,m.y-30,46,46);if(touched.has(m)){g.strokeStyle='#ffb66c';g.beginPath();g.arc(m.x,m.y,21,0,Math.PI*2);g.stroke();}}
 if(!explicit||s.vfxLayered)drawSkillVfx(g,fx,'front');
 if(explicit)for(const h of active)drawStudioCast(g,editedHitCast(cast,h),true,(time-h.at)/(s.vfxDuration||.45),combat().animations,$('area').checked);

 g.restore();$('time').textContent=time.toFixed(2)+' / '+d.toFixed(2)+' s';$('progress').value=Math.round(time/d*1000);$('phase').textContent='Đợt '+hits.filter(h=>h.at<=time).length+'/'+hits.length;$('pause').textContent=playing?'Tạm dừng':'Tiếp tục';
}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(preview&&playing){time=Math.min(preview.d,time+dt*Number($('speed').value));if(time>=preview.d)playing=false;render();}requestAnimationFrame(frame);}
async function assignAsset(id){await loadStudioImage(id);pendingAsset=id;if(mode==='sheet'){assetPanel();msg('Đã chọn sheet. Nhập cột, hàng, FPS rồi áp dụng lưới.');}else setOverride({vfxAsset:id,vfxAnimationId:'',vfxBlend:'normal'});}
async function applySheet(){if(!pendingAsset)throw Error('Hãy chọn ảnh sheet trước.');const cols=+$('cols').value,rows=+$('rows').value,fps=+$('fps').value,n=+$('frames').value;
 if(![cols,rows,fps,n].every(Number.isInteger)||cols<1||cols>32||rows<1||rows>32||fps<1||fps>30||n<1||n>64||n>cols*rows)throw Error('Lưới hoặc số frame không hợp lệ.');
 const img=await loadStudioImage(pendingAsset);if(img.naturalWidth%cols||img.naturalHeight%rows)throw Error('Kích thước ảnh không chia hết cho số cột/hàng.');
 const id='studio_vfx_'+key().replace(/[^a-z0-9_]/gi,'_').toLowerCase().slice(0,49);
 change(()=>{const a=makeAnimation(id,pendingAsset);a.name=('VFX · '+base().name).slice(0,100);a.cols=cols;a.rows=rows;for(const clip of Object.values(a.clips)){clip.frames=Array.from({length:n},(_,i)=>i);clip.fps=fps;clip.loop=false;}combat().animations[id]=a;combat().skillOverrides[key()]={...ov(),vfxEditor:true,vfxAsset:'',vfxAnimationId:id,vfxDuration:Math.max(.15,Math.min(3,n/fps)),vfxBlend:'normal'};});msg('Đã áp dụng sprite sheet. Lưu bản nháp để chạy thử.');
}
$('weapon').onchange=()=>{weapon=$('weapon').value;slot=9;refresh();};
for(const [id,k,min,max] of [['radius','radius',10,900],['width','width',5,500],['size','vfxScale',.2,5],['duration','vfxDuration',.15,3]])$(id).onchange=safe(()=>{const v=Number($(id).value);if(!Number.isFinite(v)||v<min||v>max)throw Error('Giá trị phải trong '+min+'–'+max);setOverride({[k]:v});});
$('blend').onchange=()=>setOverride({vfxBlend:$('blend').value});
$('mode').onchange=()=>{mode=$('mode').value;if(mode==='default'){setOverride({},['vfxAsset','vfxAnimationId','vfxBlend','vfxDuration','vfxScale']);return;}assetPanel();};
$('animation').onchange=()=>{if($('animation').value)setOverride({vfxAnimationId:$('animation').value,vfxAsset:''});};
$('pick').onclick=()=>openAssetPicker({assets,currentId:pendingAsset,title:'Chọn sprite VFX',defaultCategory:'all',onUploadClick:()=>$('file').click(),onSelect:id=>safe(()=>assignAsset(id))()});
for(const [id,sprite] of Object.entries(CELESTIAL_SPRITES))$('celestial-preset').append(new Option(sprite.name,id));
$('apply-celestial-preset').onclick=safe(async()=>{
 const selected=$('celestial-preset').value,sprite=CELESTIAL_SPRITES[selected],def=CELESTIAL_ANIMATIONS[selected];if(!sprite||!def)return;
 const asset='assets/vfx/celestial-v5/'+def.file;if(!assets.some(a=>a.id===asset))throw Error('Chưa tìm thấy sprite sheet trong kho. Hãy tải lại Studio.');
 const img=await loadStudioImage(asset);if(img.naturalWidth!==CELESTIAL_FRAME_SIZE*def.cols||img.naturalHeight!==CELESTIAL_FRAME_SIZE*def.rows)throw Error('Kích thước sprite sheet không đúng.');
 const a=makeAnimation('studio_celestial_'+selected.toLowerCase(),asset);a.name=sprite.name+' · Linh ảnh động';a.cols=def.cols;a.rows=def.rows;a.anchorX=.5;a.anchorY=.5;
 for(const clip of Object.values(a.clips)){clip.frames=[...def.sequence];clip.fps=def.fps;clip.loop=false;}
 change(()=>{const c=combat();let id=a.id;while(c.animations[id]&&JSON.stringify(c.animations[id])!==JSON.stringify({...a,id}))id+='_v';c.animations[id]={...a,id};c.skillOverrides[key()]={...ov(),vfxEditor:true,vfxAsset:'',vfxAnimationId:id,vfxDuration:def.sequence.length/def.fps,vfxBlend:'normal',vfxLayered:false};});
 msg('Đã chọn '+sprite.name+' · '+def.frames+' khung hình. Chưa lưu bản nháp.');
});
$('upload').onclick=()=>$('file').click();
$('file').onchange=safe(async()=>{const f=$('file').files[0];if(!f)return;if(!['image/png','image/webp'].includes(f.type)||f.size>8*1024*1024)throw Error('Chọn PNG/WebP tối đa 8 MB.');const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(f);});const x=await api('upload',{name:f.name,data});assets=(await api('assets')).assets;await assignAsset(x.id);$('file').value='';});
$('apply-sheet').onclick=safe(applySheet);
$('generate').onclick=safe(()=>setOverride({timeline:equalVfxTimeline(effective(),+$('count').value,+$('interval').value)}));
$('reset-timeline').onclick=()=>setOverride({},['timeline']);
$('reset').onclick=()=>{if(!confirm('Khôi phục bán kính, số đợt và VFX của chiêu này? Các chỉnh sửa khác giữ nguyên.'))return;change(()=>{const o={...ov()};for(const k of ['radius','width','timeline','vfxAsset','vfxAnimationId','vfxScale','vfxDuration','vfxBlend','vfxEditor','vfxLayered'])delete o[k];if(Object.keys(o).length)combat().skillOverrides[key()]=o;else delete combat().skillOverrides[key()];});};
$('undo').onclick=()=>restore(undo,redo);$('redo').onclick=()=>restore(redo,undo);$('validate').onclick=check;$('save').onclick=safe(save);
$('play').onclick=()=>{time=0;playing=true;render();};$('pause').onclick=()=>{if(time>=preview.d)time=0;playing=!playing;render();};$('area').onchange=render;$('progress').oninput=()=>{playing=false;time=+$('progress').value/1000*preview.d;render();};
$('run').onclick=safe(async()=>{if(!await save())return;location.href='/?admin=1&studio=draft&map=tea&realm='+(REALMS.length-1)+'&weapon='+encodeURIComponent(weapon)+'&mastery=12&display=wide&rev='+revision;});
$('export').onclick=()=>{const o=ov(),anim=combat().animations[o.vfxAnimationId];const b=new Blob([JSON.stringify({format:'mklv-vfx',version:1,skill:key(),override:o,animation:anim||null},null,2)],{type:'application/json'}),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download=key().replace(':','-')+'.vfx.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);};
$('import').onclick=()=>$('import-file').click();$('import-file').onchange=safe(async()=>{const f=$('import-file').files[0];if(!f)return;const x=JSON.parse(await f.text());if(x.format!=='mklv-vfx'||x.version!==1||x.skill!==key()||!x.override||typeof x.override!=='object')throw Error('JSON không đúng kỹ năng hiện tại.');const candidate={combat:copy(combat())};candidate.combat.skillOverrides[key()]=x.override;if(x.animation){if(x.animation.id!==x.override.vfxAnimationId)throw Error('ID hoạt ảnh không khớp.');candidate.combat.animations[x.animation.id]=x.animation;}const v=validateCombat(candidate,new Set(assets.map(a=>a.id)));if(v.errors.length)throw Error(v.errors.join('\n'));change(()=>{project.combat=candidate.combat;});$('import-file').value='';msg('Đã nhập cấu hình; chưa lưu.');});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
async function start(){const [s,a]=await Promise.all([api('state'),api('assets')]);project=s.draft;revision=s.revision;assets=a.assets;combat().skillOverrides||={};baseline=JSON.stringify(combat());for(const w of Object.values(WEAPONS))$('weapon').append(new Option(w.name,w.id));const q=new URLSearchParams(location.search),id=q.get('id');if(id&&STOCK_SKILL_MAP.has(id)){const v=STOCK_SKILL_MAP.get(id);weapon=v.schoolId;slot=WEAPONS[weapon].skills.findIndex(a=>a.id===v.id);}refresh();requestAnimationFrame(frame);}
safe(start)();
