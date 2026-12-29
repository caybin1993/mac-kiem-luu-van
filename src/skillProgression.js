import {releaseRules} from './releaseRuntime.js';
import {WEAPONS,REALMS} from './data.js';
import {FIVE,weaponElement,rootType,rulesFor,rootDefenseElements} from './elementSystem.js';

// Optional, versioned Studio catalog. The stock catalog and pre-existing saves stay intact.
const NAMES={
 sword:['Bách Kiếm Tụ Linh','Thiên Lôi Kiếm Trận','Băng Hà Kiếm Ấn','Kim Quang Phá Giáp','Thanh Long Ngự Kiếm','Kiếm Ảnh Vô Tung','Vân Bộ Hồi Phong','Thiên Kiếm Hộ Thân','Thái Cổ Tru Tiên Trận','Càn Khôn Vạn Kiếm'],
 blade:['Liệt Dương Đoạn Nhạc','Hỏa Long Trảm','Hàn Nguyệt Đao Luân','Phần Thiên Liệt Diễm','Xích Vân Hóa Đao','Phi Đao Hồi Phong','Thiết Bộ Hoành Sơn','Cửu Dương Hộ Thể','Viêm Đế Trảm Giới','Vạn Hỏa Quy Đao'],
 staff:['Bích Hải Triều Sinh','Huyền Băng Phong Vực','Thủy Long Phiên Hải','Linh Vũ Tịnh Hóa','Ngọc Tuyền Hộ Mệnh','Lưu Ba Hoán Ảnh','Vân Thủy Du Hành','Huyền Vũ Thủy Giới','Bắc Minh Băng Trận','Thiên Hà Đảo Hải'],
 bow:['Lạc Diệp Xuyên Vân','Vạn Tiễn Lâm Vũ','Thanh Đằng Phược Ảnh','Mộc Linh Hồi Sinh','Phong Vũ Xạ Nguyệt','Yến Hồi Tiễn','Thanh Ảnh Bộ','Cổ Thụ Bảo Hộ','Thương Lâm Vạn Tiễn','Thiên Cung Truy Tinh'],
 spear:['Long Thương Xuyên Vực','Hồi Phong Phá Trận','Lôi Vân Trục Ảnh','Thanh Phong Liên Kích','Thương Long Phá Thiên','Du Long Thương Bộ','Vân Ảnh Phi Thân','Long Lân Trấn Thể','Cửu Thiên Long Thương','Thương Đế Định Càn Khôn'],
 umbrella:['Thanh Vũ Liên Hoa','Bích Ba Toàn Tán','Băng Vũ Lạc Hoa','Linh Vũ Dưỡng Sinh','Vũ Linh Tịnh Giới','Tán Ảnh Hồi Vũ','Vũ Yên Bộ','Ngọc Tán Hộ Mệnh','Thiên Vũ Liên Trận','Thái Âm Vũ Giới'],
 brush:['Mặc Long Khai Quyển','Thiên Phù Trấn Vực','Vân Mặc Phong Ấn','Ngọc Phù Khắc Mệnh','Sơn Hà Điểm Linh','Lưu Mặc Hoán Ảnh','Thư Vân Bộ','Thiên Văn Hộ Thể','Cửu Phù Phong Thiên','Vạn Tượng Hóa Mặc'],
 scythe:['Huyết Liêm Đoạn Hồn','Xích Nguyệt Đoạt Phách','U Hỏa Chiếu Minh','Huyết Ấn Hồi Sinh','Ma Liêm Liên Vực','Tàn Ảnh Đoạt Mệnh','U Minh Hành','Huyết Giáp Hộ Hồn','Tu La Huyết Trận','Vạn Hồn Quy Liêm'],
 fist:['Địa Mạch Chấn Sơn','Kim Cương Phá Nhạc','Thổ Linh Trấn Vực','Nham Giáp Hồi Khí','Thiết Quyền Liên Sơn','Bôn Sơn Quyền','Đạp Địa Bộ','Địa Tạng Hộ Thể','Vạn Sơn Trấn Thiên','Càn Khôn Quyền Ấn'],
 fan:['Đào Vũ Phong Hoa','Phiến Phong Lạc Diệp','Phong Linh Truy Ảnh','Thanh Vân Dưỡng Khí','Đào Linh Hóa Vũ','Kinh Hồng Phiến','Lưu Phong Bộ','Ngọc Phiến Hộ Linh','Thiên Phong Hoa Trận','Vạn Hoa Quy Vân'],
 zither:['Hỏa Âm Liên Châu','Xích Phượng Minh','Lôi Âm Chấn Vực','Thanh Âm Dưỡng Hồn','Khúc Hỏa Phần Thiên','Phi Âm Hồi Huyền','Cầm Vân Bộ','Huyền Âm Hộ Mệnh','Cửu Khúc Phượng Trận','Thiên Âm Diệt Vực'],
 banner:['U Phong Chiêu Hồn','Hắc Vân Vạn Phách','Âm Lôi Trấn Hồn','Hồn Quang Hồi Mệnh','Vạn Quỷ Triều Phiên','Hồn Ảnh Truy Mệnh','Dạ Hành Vô Ảnh','U Liên Hộ Hồn','Cửu U Hồn Trận','Minh Vương Triệu Linh'],
 claw:['Tử Điệp Liên Trảo','Huyền Ma Xuyên Ảnh','Tử Lôi Phệ Ảnh','Huyết Trảo Hồi Mệnh','Sát Linh Liên Kích','Vô Ảnh Truy Trảo','Điệp Bộ Hoán Ảnh','Ma Trảo Hộ Thân','Cửu Ảnh Phệ Thiên','Hư Không Vạn Trảo']
};
const rule=(realm=0,mastery=1,method='auto',kills=0,pages=0,root='none')=>({realm,mastery,method,kills,pages,root,dropRate:method==='manual'?35:method==='lineage'?20:0,mapId:'',monsterId:''});
const stockRules=()=>[rule(),rule(),rule(),rule(1,2),rule(5,4,'trial',15),rule(5,5),rule(8,7,'manual',0,3),rule(9,8,'manual',0,4),rule(10,10,'lineage',0,5),rule(10,12,'lineage',0,6)];
const extraRules=()=>[rule(5,4,'manual',0,2),rule(8,6,'manual',0,3),rule(5,5,'auto',0,0,'affinity'),rule(8,7,'auto',0,0,'affinity'),rule(8,8,'auto',0,0,'advanced'),rule(2,3),rule(5,5,'trial',25),rule(9,9,'lineage',0,4),rule(10,10,'lineage',0,5),rule(10,12,'lineage',0,6)];
const FORMS=['line','field','chain','guard','fan','line','orbit','guard','field','field'];
const POWER=[4.3,5.6,4.1,2.6,5.5,3.0,2.9,3.7,7.4,9.1];
const RADIUS=[175,210,165,145,205,150,125,185,250,295];
const CD=[18,26,20,28,27,12,15,38,48,65],MP=[34,50,42,40,60,26,30,80,115,150];
const support=new Set(['staff','umbrella','fan']),drain=new Set(['scythe','banner','claw']);
const makeExtra=(wid,i,id=`${wid}-study-${i+1}`)=>{
 const w=WEAPONS[wid],form=FORMS[i],r=extraRules()[i],v={id,weaponId:wid,name:NAMES[wid][i],rank:i>=8?'Thần Giai':i>=7?'Thiên Giai':i>=2&&i<=4?'Linh Căn':i===5||i===6?'Thân Pháp':'Bí Tịch',type:'advanced',form,color:w.color,pxIcon:form==='guard'?'potion':form==='chain'?'lightning':form==='field'?'swordstorm':'sword',power:Math.round(POWER[i]*(support.has(wid)?.92:1)*100)/100,radius:RADIUS[i]+Math.round((w.range-120)*.35),width:form==='line'?44:56,cd:CD[i],mp:MP[i],slow:i===2?1.5:i===4?2:0,guard:form==='guard'?1.4:0,healPct:form==='guard'&&support.has(wid)?.10:0,leech:drain.has(wid)&&i!==6?.08:0,maxTargets:form==='chain'?4:8,legend:i===9?4:i===8?2:i===7?1:0,desc:`${NAMES[wid][i]} · ${w.school} · ${form==='guard'?'hộ thân':form==='chain'?'liên kích':form==='line'?'đánh xuyên':form==='field'?'tấn công diện rộng':'kiếm khí linh hoạt'}.`,rule:r,vfxSlot:Math.min(9,4+Math.floor(i/2)),iconAsset:'',vfxAsset:'',vfxAnimationId:'',timeline:[]};
 return v;
};
export const STUDY_LIMIT=12;
// Keep old skill IDs and edited definitions. Archive the eight unused extras per weapon;
// the archive is not read by combat, manual drops or loadout assignment.
export function limitSkillProgression(c){
 const next=JSON.parse(JSON.stringify(c)),catalog={...next.archivedExtras,...next.extras},active={},archived={};
 for(const wid of Object.keys(WEAPONS)){
  const choices=Object.values(catalog).filter(s=>s.weaponId===wid);
  const current=Object.values(next.extras).filter(s=>s.weaponId===wid);
  const preferred=[catalog[wid+'-study-1'],catalog[wid+'-study-8'],...current,...choices].filter(Boolean);
  const selected=next.maxSkillsPerWeapon===STUDY_LIMIT&&current.length===2?current:[...new Map(preferred.map(s=>[s.id,s])).values()].slice(0,2);
  for(const index of [0,7])if(selected.length<2&&!selected.some(s=>s.id===wid+'-study-'+(index+1)))selected.push(makeExtra(wid,index));
  for(const sk of selected)active[sk.id]=sk;
 }
 for(const [id,sk] of Object.entries(catalog))if(!Object.hasOwn(active,id))archived[id]=sk;
 return {...next,maxSkillsPerWeapon:STUDY_LIMIT,extras:active,archivedExtras:archived};
}
export function defaultSkillProgression(){return limitSkillProgression({version:1,enabled:true,stockRules:Object.fromEntries(Object.entries(WEAPONS).flatMap(([wid,w])=>w.skills.map((s,i)=>[s.id,stockRules()[i]]))),extras:Object.fromEntries(Object.keys(WEAPONS).flatMap(wid=>Array.from({length:10},(_,i)=>{const s=makeExtra(wid,i);return [s.id,s];})))});}
export function replaceStudyExtra(c,oldId,newId){const old=c.extras[oldId],replacement=c.archivedExtras?.[newId];if(!old||!replacement||replacement.weaponId!==old.weaponId||Object.hasOwn(c.extras,newId))return false;delete c.extras[oldId];delete c.archivedExtras[newId];c.extras[newId]=replacement;c.archivedExtras[oldId]=old;return true;}
export function newStudySkill(wid,id){return {...makeExtra(wid,0,id),name:'Chiêu thức mới'};}
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),num=(n,l,h)=>typeof n==='number'&&Number.isFinite(n)&&n>=l&&n<=h,integer=(n,l,h)=>Number.isInteger(n)&&num(n,l,h),safeText=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[<>&"'\x00-\x1f]/.test(s),idOk=s=>typeof s==='string'&&/^[a-z][a-z0-9_-]{1,63}$/.test(s),asset=s=>s===''||typeof s==='string'&&/^assets\/[A-Za-z0-9_./-]+\.(png|webp|jpe?g)$/i.test(s)&&!s.includes('..')&&!s.includes('//');
function validRule(r){return obj(r)&&integer(r.realm,0,14)&&integer(r.mastery,1,12)&&['auto','trial','manual','lineage'].includes(r.method)&&integer(r.kills,0,10000)&&integer(r.pages,0,100)&&['none','affinity','advanced',...FIVE].includes(r.root)&&num(r.dropRate,0,100)&&(r.mapId===''||idOk(r.mapId))&&(r.monsterId===''||typeof r.monsterId==='string'&&/^[-a-zA-Z0-9_:.]{1,128}$/.test(r.monsterId))&&(!['manual','lineage'].includes(r.method)||r.pages>=1);}
export function validateSkillProgression(c,project=null){if(c===undefined)return [];const errors=[];if(!obj(c)||c.version!==1||typeof c.enabled!=='boolean'||!obj(c.stockRules)||!obj(c.extras))return ['Cấu hình học kỹ năng không hợp lệ.'];
 const stock=Object.values(WEAPONS).flatMap(w=>w.skills.map(s=>s.id));if(Object.keys(c.stockRules).length!==stock.length||stock.some(id=>!validRule(c.stockRules[id])))errors.push('Thiếu điều kiện của 130 chiêu gốc.');
 for(const w of Object.values(WEAPONS))for(let i=0;i<3;i++){const r=c.stockRules[w.skills[i].id];if(!r||r.realm!==0||r.mastery!==1||r.method!=='auto'||r.root!=='none'||r.kills!==0)errors.push(w.id+': ba chiêu đầu phải mở sẵn.');}
 for(const w of Object.values(WEAPONS))for(const s of w.skills.slice(3)){const r=c.stockRules[s.id];if(r&&r.realm===0&&r.mastery===1&&['auto','trial'].includes(r.method)&&r.root==='none'&&r.kills===0)errors.push(s.id+': chỉ ba chiêu đầu được mở sẵn.');}
 if(c.maxSkillsPerWeapon!==undefined){if(c.maxSkillsPerWeapon!==STUDY_LIMIT||!obj(c.archivedExtras))errors.push('Cấu hình giới hạn 12 chiêu không hợp lệ.');else{for(const wid of Object.keys(WEAPONS))if(Object.values(c.extras).filter(s=>s?.weaponId===wid).length!==2)errors.push(wid+': phải có đúng 12 chiêu (10 gốc + 2 bổ sung).');if(Object.keys(c.archivedExtras).some(id=>Object.hasOwn(c.extras,id)||stock.includes(id)))errors.push('Kho lưu trữ trùng ID chiêu đang dùng.');}}
 if(Object.keys(c.extras).length>1000)errors.push('Tối đa 1000 chiêu bổ sung.');
 for(const [id,s] of Object.entries(c.extras)){if(!idOk(id)||stock.includes(id)||!obj(s)||s.id!==id||!Object.hasOwn(WEAPONS,s.weaponId)||!safeText(s.name,70)||!safeText(s.desc,240)||!safeText(s.rank,35)||s.type!=='advanced'||!FORMS.includes(s.form)||!validRule(s.rule)||s.rule.realm===0&&s.rule.mastery===1&&s.rule.method==='auto'&&s.rule.root==='none'||!num(s.power,.1,15)||!num(s.radius,25,400)||!num(s.width,10,180)||!num(s.cd,3,120)||!integer(s.mp,0,500)||!num(s.healPct,0,.3)||!num(s.leech,0,.25)||!num(s.slow,0,5)||!num(s.guard,0,3)||!integer(s.maxTargets,1,12)||!integer(s.legend,0,4)||!integer(s.vfxSlot,4,9)||!/^#[0-9a-f]{6}$/i.test(s.color)||!asset(s.iconAsset)||!asset(s.vfxAsset)||typeof s.vfxAnimationId!=='string'||s.vfxAnimationId!==''&&!project?.combat?.animations?.[s.vfxAnimationId]||!Array.isArray(s.timeline)||s.timeline.length>8||s.timeline.some(h=>!obj(h)||!num(h.at,0,8)||!num(h.power,0,15))||s.timeline.reduce((n,h)=>n+h.power,0)>15){errors.push(id+': dữ liệu chiêu bổ sung không hợp lệ.');}}
 if(c.archivedExtras&&(!obj(c.archivedExtras)||Object.keys(c.archivedExtras).length>1000||Object.entries(c.archivedExtras).some(([id,sk])=>!idOk(id)||!obj(sk)||sk.id!==id||!Object.hasOwn(WEAPONS,sk.weaponId)||!safeText(sk.name,70))))errors.push('Kho kỹ năng lưu trữ không hợp lệ.');
 return errors;
}
export function progressionFor(p){const c=p?._studioSandbox?p._skillProgression:releaseRules(p)?.skillProgression;return c?.enabled?c:null;}
const runtimeSkill=s=>s?.timeline?.length?{...s,vfxEditor:true,vfxLayered:true}:s;
export function studySkills(p,wid){const base=WEAPONS[wid]?.skills||[],c=progressionFor(p);return c?[...base,...Object.values(c.extras).filter(s=>s.weaponId===wid).map(runtimeSkill)]:base;}
export function studySkill(p,wid,id){const base=WEAPONS[wid]?.skills.find(s=>s.id===id);if(base)return base;const s=progressionFor(p)?.extras[id];return s?.weaponId===wid?runtimeSkill(s):null;}
let owners;
export function studyOwner(p,s,wid=p.weaponId){owners??=new Map(Object.entries(WEAPONS).flatMap(([id,w])=>w.skills.map(sk=>[sk.id,id])));return s?.weaponId||owners.get(s?.id)||wid;}
export function studyRule(p,s){const c=progressionFor(p);return c?.stockRules[s?.id]||c?.extras[s?.id]?.rule||null;}
export const studyState=p=>p.skillStudy??={learned:{},pages:{},kills:{},bosses:{},levels:{},practice:{}};
function rootOK(p,wid,r){if(r.root==='none')return true;const roots=rootDefenseElements(p,rulesFor(p));return r.root==='advanced'?['dual','variant'].includes(rootType(p)):r.root==='affinity'?roots.includes(weaponElement(wid,rulesFor(p))):roots.includes(r.root);}
export function studyStatus(p,s,wid=p.weaponId){const r=studyRule(p,s);if(!r)return null;wid=studyOwner(p,s,wid);const st=p.skillStudy||{},level=p.mastery?.[wid]?.level||1,realmOK=p.realmIdx>=r.realm,masteryOK=level>=r.mastery,rootsOK=rootOK(p,wid,r),kills=st.kills?.[wid]||0,pages=st.pages?.[s.id]||0,learned=!!st.learned?.[s.id],manual=['manual','lineage'].includes(r.method),eligible=realmOK&&masteryOK&&rootsOK&&kills>=r.kills,unlocked=learned||eligible&&!manual;
 return {r,wid,unlocked,eligible,learned,manual,pages,kills,canLearn:eligible&&manual&&!learned&&pages>=r.pages};}
export function studyRequirement(p,s,wid){const t=studyStatus(p,s,wid);if(!t)return null;const {r}=t,parts=[REALMS[r.realm]?.name||'Luyện Khí',`Thuần thục ${r.mastery}`];if(r.kills)parts.push(`Thử luyện ${t.kills}/${r.kills} quái`);if(t.manual)parts.push(`${r.method==='lineage'?'Truyền thừa':'Bí tịch'} ${t.pages}/${r.pages} tàn trang`);if(r.root!=='none')parts.push(r.root==='advanced'?'Song/Dị Linh Căn':r.root==='affinity'?'Linh Căn hợp hệ':r.root);return parts.join(' · ');}
export function learnStudy(p,wid,id){const s=studySkills(p,wid).find(x=>x.id===id),t=s&&studyStatus(p,s,wid);if(!t?.canLearn)return {ok:false,msg:'Chưa đủ điều kiện hoặc tàn trang.'};const state=studyState(p);state.pages[id]-=t.r.pages;state.learned[id]=true;return {ok:true,msg:'Đã lĩnh ngộ '+s.name+'!'};}
export function studyLevel(p,id){return Math.max(1,Math.min(5,p.skillStudy?.levels?.[id]||1));}
export function studyTraining(p,s,wid){const t=studyStatus(p,s,wid),level=studyLevel(p,s.id),practice=p.skillStudy?.practice?.[s.id]||0,need=level*30,cost=level*250;return {level,practice,need,cost,canUpgrade:!!t?.unlocked&&level<5&&practice>=need&&(p.nguyenBao||0)>=cost};}
export function upgradeStudy(p,wid,id){const s=studySkill(p,wid,id),t=s&&studyTraining(p,s,wid);if(!t?.canUpgrade)return {ok:false,msg:'Chưa đủ số lần thực chiến hoặc Nguyên Bảo.'};const st=studyState(p);st.levels??={};st.practice??={};p.nguyenBao-=t.cost;st.practice[id]-=t.need;st.levels[id]=t.level+1;return {ok:true,msg:'Tu luyện '+s.name+' lên tầng '+(t.level+1)};}
export function practiceStudy(p,id){if(!progressionFor(p)||!id)return;const st=studyState(p);st.practice??={};st.practice[id]=Math.min(10000,(st.practice[id]||0)+1);}
export function studyDamageFactor(p,id){return progressionFor(p)?1+.05*(studyLevel(p,id)-1):1;}
export function recordStudyKill(p,zone,e,wid,rng=Math.random){if(!progressionFor(p)||!zone||zone.safe||zone.instance||!e||!WEAPONS[wid])return [];const state=studyState(p);state.kills[wid]=Math.min(10000,(state.kills[wid]||0)+1);if(!e.boss)return [];const gained=[];for(const s of studySkills(p,wid)){const t=studyStatus(p,s,wid);if(!t?.manual||t.learned||!t.eligible||t.pages>=t.r.pages||t.r.mapId&&t.r.mapId!==zone.id||t.r.monsterId&&t.r.monsterId!==e.catalogId||(zone.realmTier??zone.realm??0)<Math.max(0,t.r.realm-2))continue;if(rng()*100<t.r.dropRate){state.pages[s.id]=t.pages+1;gained.push(s.name);if(gained.length>=2)break;}}return gained;}
export function studyVfxSlot(p,s,wid){return progressionFor(p)&&Number.isInteger(s?.vfxSlot)?s.vfxSlot:Math.max(0,WEAPONS[wid]?.skills.findIndex(x=>x.id===s?.id)??0);}
