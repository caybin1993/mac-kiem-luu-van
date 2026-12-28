import {REALMS,WEAPONS} from '/src/data.js';
import {getContent} from '/src/studioContentModel.js';
import {BASE,validateProject,allMapIds} from '/src/studioWorldModel.js';
import {FRONTIER_IMAGE_MAPS} from '/src/frontierAssetManifest.js';
import {localRunProject,localRunMaps,localRunUrl} from '/src/studioLocalRun.js';
import {worldGroupName} from '/src/worldHierarchy.js';

const $=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const text=(id,v)=>{$(id).textContent=v;};
const option=(value,label)=>new Option(label,value);
const fill=(id,options,selected)=>{const el=$(id);el.replaceChildren(...options.map(([v,n])=>option(v,n)));if([...el.options].some(o=>o.value===String(selected)))el.value=String(selected);};
const source=()=>document.querySelector('input[name="source"]:checked').value;
let state,assets,audit,run,maps=[],lastMap=q.get('map')||'village';
function thumb(m){
 if(m.background)return m.background;
 const id=m.terrainSource||m.id;
 return id==='village'?'assets/lang-the-ha-map.png':id==='trang_vien'?'assets/trang-vien-map.png':id==='town'?'assets/map-town.png':id==='city'?'assets/map-city.png':FRONTIER_IMAGE_MAPS.includes(id)?'assets/frontier/'+id+'.png':'assets/map-'+(BASE[id]?.baseMap==='peak'?'peak':'pine')+'.jpg';
}
function message(value,error=false){const el=$('run-errors');el.textContent=value;el.classList.toggle('error',error);}
function renderSource(){
 try{
  run=localRunProject(state,source());maps=localRunMaps(run.project);
  const chapterGroups=new Map();
  for(const m of maps){const group=worldGroupName(m);if(!chapterGroups.has(group))chapterGroups.set(group,[]);chapterGroups.get(group).push(m);}
  const select=$('run-map');select.replaceChildren();
  for(const [chapter,ms] of chapterGroups){const group=document.createElement('optgroup');group.label=chapter;for(const m of ms)group.append(option(m.id,m.name));select.append(group);}
  select.value=maps.some(m=>m.id===lastMap)?lastMap:'village';
  const characterOptions=[['','Mẫu mặc định'],...Object.values(getContent(run.project).characters).map(c=>[c.id,c.name])];
  fill('run-character',characterOptions,$('run-character').value);
  render();
 }catch(e){message(e.message,true);$('run-play').removeAttribute('href');$('run-play').setAttribute('aria-disabled','true');}
}
function render(){
 if(!run)return;
 const m=maps.find(x=>x.id===$('run-map').value);
 if(!m)return;
 lastMap=m.id;
 $('run-art').src='/'+thumb(m);$('run-art').alt=m.name;
 text('run-map-name',m.name);text('run-chapter',m.chapter);text('run-version',run.label);
 text('run-cp',Number(m.recommendedCp||0).toLocaleString('vi-VN'));
 text('run-map-count',allMapIds(run.project).length.toLocaleString('vi-VN'));
 const check=validateProject(run.project,new Set(assets.map(a=>a.id)));
 if(source()==='draft'&&audit.revision===state.revision)check.errors.push(...audit.errors.filter(e=>!check.errors.includes(e)));
 if(source()==='draft'&&audit.revision!==state.revision)check.errors.push('Bản nháp thay đổi khi tải trang; hãy tải lại.');
 const play=$('run-play'),disabled=check.errors.length>0;
 play.setAttribute('aria-disabled',String(disabled));
 if(disabled){play.removeAttribute('href');message(check.errors.join('\n'),true);return;}
 const cfg={source:source(),map:m.id,realm:$('run-realm').value,weapon:$('run-weapon').value,mastery:$('run-mastery').value,character:$('run-character').value,display:$('run-display').value};
 play.href=localRunUrl(cfg,run.revision);
 const warnings=source()==='draft'?new Set([...check.warnings,...audit.warnings]):new Set(check.warnings);
 message(warnings.size?'Sẵn sàng chạy thử · '+warnings.size+' cảnh báo dữ liệu (không chặn chạy).':'Sẵn sàng chạy thử · 0 lỗi dữ liệu.');
}
async function get(path){const r=await fetch('/api/studio/'+path,{cache:'no-store'});if(!r.ok)throw Error('Không kết nối được Studio local ('+r.status+').');return r.json();}
async function start(){
 [state,assets,audit]=await Promise.all([get('state'),get('assets').then(a=>a.assets),get('audit')]);
 text('run-status','Đã kết nối local');
 text('run-draft-meta','Revision '+state.revision+' · bao gồm thay đổi chưa xuất bản');
 text('run-release-meta',state.releaseRevision?'Revision '+state.releaseRevision:'Chưa có bản xuất bản');
 const released=document.querySelector('input[name="source"][value="released"]');released.disabled=!state.releaseRevision;
 const want=q.get('source');if(want&&['draft','released','base'].includes(want)&&!(want==='released'&&released.disabled))document.querySelector('input[name="source"][value="'+want+'"]').checked=true;
 fill('run-realm',[['auto','Tự động theo bản đồ'],...REALMS.map((r,i)=>[i,r.name])],q.get('realm')||'auto');
 fill('run-weapon',Object.values(WEAPONS).map(w=>[w.id,w.name]),q.get('weapon')||'sword');
 fill('run-mastery',Array.from({length:12},(_,i)=>[i+1,'Tầng '+(i+1)]),q.get('mastery')||'1');
 document.getElementById('source-options').addEventListener('change',renderSource);
 for(const id of ['run-map','run-realm','run-weapon','run-mastery','run-character','run-display'])$(id).onchange=render;
 renderSource();
}
start().catch(e=>{text('run-status','Chưa kết nối');message(e.message,true);});
