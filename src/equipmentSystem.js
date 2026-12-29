import {releaseRules} from './releaseRuntime.js';
import {defaultWeaponLoot} from './weaponLoot.js';
import {GEAR_STAT_DEFS} from './gearStats.js';
export const EQUIPMENT_SLOTS=['head','body','boots','back','weapon','weapon2','treasure','bracer','belt','ring'];
export const SET_SLOTS=['head','body','boots','bracer','belt','ring'];
export const SLOT_NAMES={head:'Đầu Khôi',body:'Đạo Bào',boots:'Linh Hài',back:'Ngọc Bội',weapon:'Vũ Khí 1',weapon2:'Vũ Khí 2',treasure:'Pháp Bảo',bracer:'Hộ Uyển',belt:'Yêu Đái',ring:'Linh Giới'};
export const RARITY_REALMS=[0,0,2,5,8,10,11,13,14];
export const rarityCap=realm=>RARITY_REALMS.reduce((n,r,i)=>realm>=r?i:n,0);
let runtimeRules;
export function runtimeEquipmentRules(){return runtimeRules??={...defaultEquipmentRules(),weaponLoot:defaultWeaponLoot()};}
export const equipmentRules=p=>p?._studioSandbox?(p._equipmentRules?.enabled?p._equipmentRules:null):releaseRules(p)?.equipment||runtimeEquipmentRules();
export const equipmentEnhanceRules=p=>p?._studioSandbox||releaseRules(p)||p?.gearBalanceVersion===2?equipmentRules(p):null;
const seeds=[
 ['kim','Bạch Hổ Chiến Khải','#f2d581',{atkPct:.035},{critAdd:3},{skillDmgAdd:.07}],
 ['moc','Thanh Long Linh Bào','#77dba2',{hpPct:.05},{defPct:.04},{hpPct:.09}],
 ['thuy','Huyền Băng Tiên Y','#79d9f5',{defPct:.035},{hpPct:.06},{skillDmgAdd:.07}],
 ['hoa','Xích Phượng Thần Giáp','#ff8768',{critAdd:2},{skillDmgAdd:.055},{atkPct:.08}],
 ['tho','Huyền Vũ Trấn Giáp','#d6ac76',{defPct:.05},{hpPct:.065},{defPct:.09}],
 ['di','Hỗn Nguyên Tiên Bảo','#d6a8ff',{atkPct:.035},{hpPct:.05},{defPct:.05,skillDmgAdd:.05}]
];
export const ELEMENT_LABELS={kim:'Hệ Kim',moc:'Hệ Mộc',thuy:'Hệ Thủy',hoa:'Hệ Hỏa',tho:'Hệ Thổ',di:'Hệ Hỗn Nguyên'};
export const SHORT_ELEMENT_LABELS={kim:'Kim',moc:'Mộc',thuy:'Thủy',hoa:'Hỏa',tho:'Thổ',di:'Dị'};
export const STANDARD_ELEMENT_SETS=Object.fromEntries(seeds.map(([id,name,color,bonus2,bonus4,bonus6])=>[id,{id,name,elementLabel:ELEMENT_LABELS[id]||id,color,element:id,bonus2,bonus4,bonus6}]));
const FIVE_ELEMENTS=['kim','moc','thuy','hoa','tho'];
export function pickStandardSetId(rarityIdx,boss=false,rng=Math.random,realm=0){
 if(rarityIdx<1)return '';
 if(rarityIdx===1&&!boss&&rng()>=0.45)return '';
 if(realm>=8&&rarityIdx>=3&&rng()<(boss ? .20 : .06))return 'di';
 return FIVE_ELEMENTS[Math.floor(rng()*FIVE_ELEMENTS.length)];
}
export function defaultEquipmentRules(){
 const sets=Object.fromEntries(seeds.map(([id,name,color,bonus2,bonus4,bonus6])=>[id,{id,name,color,element:id,bonus2,bonus4,bonus6}]));
 const items={};
 for(const s of Object.values(sets))for(const slot of SET_SLOTS){
  const id=s.id+'_'+slot;
  items[id]={id,name:s.name+' · '+SLOT_NAMES[slot],slot,setId:s.id,rarity:2,minRealm:s.id==='di'?8:2,level:0,statMult:1,stats:{},asset:'',mapId:'',monsterId:'',bossOnly:s.id==='di',rate:2,craftIron: s.id==='di'?16:8,craftCost:s.id==='di'?1600:400};
 }
 return {enabled:true,sets,items,enhanceMult:[1,1.7,2.25,2.7,3.1,3.4],rarityWeights:[30,30,22,12,6,3,1.5,.6,.2]};
}
export function balancedEnhance(level,rules){const l=Math.max(0,Math.min(50,Number(level)||0)),i=Math.min(4,Math.floor(l/10));return rules.enhanceMult[i]+(rules.enhanceMult[i+1]-rules.enhanceMult[i])*(l-i*10)/10;}
export function rollEquipmentRarity(rules,realm,rng=Math.random){const weights=rules.rarityWeights.slice(0,rarityCap(realm)+1),total=weights.reduce((s,x)=>s+x,0);let roll=rng()*total;for(let i=0;i<weights.length;i++){roll-=weights[i];if(roll<0)return i;}return 0;}
export function eligibleEquipmentTemplates(rules,context){if(!rules?.enabled||context.safe)return [];return Object.values(rules.items).filter(t=>context.realm>=t.minRealm&&context.realm>=RARITY_REALMS[t.rarity]&&(!t.mapId||t.mapId===context.mapId)&&(!t.monsterId||t.monsterId===context.monsterId)&&(!t.bossOnly||context.boss));}
export function pickEquipmentTemplate(rules,context,rng=Math.random,excludeWeapon=false){let n=rng()*100;for(const t of eligibleEquipmentTemplates(rules,context)){if(excludeWeapon&&t.slot==='weapon')continue;n-=t.rate;if(n<0)return t;}return null;}
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x),num=(x,a,b,int=false)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b&&(!int||Number.isInteger(x)),idValid=x=>typeof x==='string'&&/^[a-z][a-z0-9_]{1,63}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x),label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=100&&!/[<>&"']/.test(x);
export function validateEquipmentRules(c,{maps=null,monsters=null,assets=null}={}){
 if(c==null)return [];const errors=[],err=(id,msg)=>errors.push('Trang bị '+id+': '+msg);
 if(!plain(c)||typeof c.enabled!=='boolean'||!plain(c.sets)||!plain(c.items))return ['Danh mục trang bị không hợp lệ.'];
 if(Object.keys(c.sets).length>24||Object.keys(c.items).length>180)err('','Tối đa 24 bộ và 180 mẫu.');
 if(!Array.isArray(c.enhanceMult)||c.enhanceMult.length!==6||c.enhanceMult[0]!==1||c.enhanceMult.some((x,i)=>!num(x,1,5)||i&&x<c.enhanceMult[i-1]))err('','Hệ số cường hóa phải tăng dần 1–5.');
 if(!Array.isArray(c.rarityWeights)||c.rarityWeights.length!==9||c.rarityWeights.some(x=>!num(x,.01,100)))err('','Trọng số 9 phẩm cấp phải từ 0,01–100.');
 for(const [id,s] of Object.entries(c.sets)){
  if(!idValid(id)||!plain(s)||s.id!==id||!label(s.name)||!/^#[0-9a-f]{6}$/i.test(s.color)){err(id,'Tên/ID/màu bộ sai.');continue;}
  if(s.element!==undefined&&!['none','kim','moc','thuy','hoa','tho','di'].includes(s.element))err(id,'Hệ bộ không hợp lệ.');
  for(const k of ['bonus2','bonus4','bonus6'])if(!plain(s[k])||Object.entries(s[k]).some(([b,v])=>!['atkPct','hpPct','defPct','critAdd','skillDmgAdd'].includes(b)||!num(v,0,b==='critAdd'?5:.15)))err(id,'Thưởng bộ vượt giới hạn.');
 }
 let sum=0;
 for(const [id,t] of Object.entries(c.items)){
  if(!idValid(id)||!plain(t)||t.id!==id||!label(t.name)){err(id,'Tên hoặc ID sai.');continue;}
  if(!EQUIPMENT_SLOTS.includes(t.slot)||t.slot==='weapon2'||t.setId!==''&&(!Object.hasOwn(c.sets,t.setId)||!SET_SLOTS.includes(t.slot)))err(id,'Ô hoặc bộ không hợp lệ.');
  if(!num(t.rarity,0,8,true)||!num(t.minRealm,0,14,true)||t.minRealm<RARITY_REALMS[t.rarity]||!num(t.level,0,100,true)||!num(t.statMult,.5,1.5)||!num(t.rate,0,100)||typeof t.bossOnly!=='boolean')err(id,'Phẩm cấp, cảnh giới, bậc, hệ số hoặc tỷ lệ sai.');
  if(!plain(t.stats)||Object.entries(t.stats).some(([k,v])=>!GEAR_STAT_DEFS.some(d=>d.key===k)||!num(v,0,GEAR_STAT_DEFS.find(d=>d.key===k)?.unit==='%'?25:3000)))err(id,'Chỉ số cố định không hợp lệ.');
  if(typeof t.asset!=='string'||t.asset&&(!/^assets\/[a-z0-9_./-]+\.(png|webp)$/i.test(t.asset)||t.asset.includes('..')||t.asset.includes('//')||assets&&!assets.has(t.asset)))err(id,'Ảnh không hợp lệ hoặc không tồn tại.');
  if(typeof t.mapId!=='string'||t.mapId&&maps&&!maps.has(t.mapId)||typeof t.monsterId!=='string'||t.monsterId&&monsters&&!monsters.has(t.monsterId))err(id,'Nguồn rơi không tồn tại.');
  if(t.craftIron!==undefined&&!num(t.craftIron,0,999,true)||t.craftCost!==undefined&&!num(t.craftCost,0,1e6,true))err(id,'Chi phí chế tạo sai.');
  sum+=Number(t.rate)||0;
 }
 if(sum>100.00001)err('','Tổng tỷ lệ mẫu không được quá 100% (mỗi lượt rơi trang bị tối đa 1 mẫu).');
 return errors;
}
export function equipmentSetInfo(item,rules){return item?.setId&&(rules?.sets?.[item.setId]||STANDARD_ELEMENT_SETS[item.setId])||null;}
export function equipmentRequirement(item){return item?.minRealm??0;}
