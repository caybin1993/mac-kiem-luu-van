import {releaseRules} from './releaseRuntime.js';
// Ngũ Hành: immutable identifiers; no flat-stat scaling and no transient combat state in saves.
export const ELEMENTS = Object.freeze({
  kim:{name:'Kim',color:'#e5c980'},moc:{name:'Mộc',color:'#88d297'},
  thuy:{name:'Thủy',color:'#83c9ef'},hoa:{name:'Hỏa',color:'#f89b79'},
  tho:{name:'Thổ',color:'#c8a875'},none:{name:'Vô hệ',color:'#b2b8be'}
});
export const FIVE = ['kim','moc','thuy','hoa','tho'];
export const GENERATES = {kim:'thuy',thuy:'moc',moc:'hoa',hoa:'tho',tho:'kim'};
export const OVERCOMES = {kim:'moc',moc:'tho',tho:'thuy',thuy:'hoa',hoa:'kim'};
export const WEAPON_ELEMENTS = Object.freeze({sword:'kim',claw:'kim',bow:'moc',spear:'moc',fan:'moc',staff:'thuy',umbrella:'thuy',banner:'thuy',blade:'hoa',zither:'hoa',scythe:'hoa',fist:'tho',brush:'tho'});
export const ROOT_INFO = {
  kim:{name:'Kim Linh Căn',stat:'armorPen',label:'Xuyên giáp'},
  moc:{name:'Mộc Linh Căn',stat:'hpPct',label:'Sinh lực tối đa'},
  thuy:{name:'Thủy Linh Căn',stat:'mpPct',label:'Linh lực tối đa'},
  hoa:{name:'Hỏa Linh Căn',stat:'crit',label:'Bạo kích'},
  tho:{name:'Thổ Linh Căn',stat:'defPct',label:'Phòng ngự'}
};
export const VARIANT_ROOTS={
  loi:{name:'Lôi Linh Căn',base:'kim',color:'#d5a4ff',stat:'crit',label:'Bạo kích',bonus:1.5},
  phong:{name:'Phong Linh Căn',base:'moc',color:'#88f1cb',stat:'armorPen',label:'Xuyên giáp',bonus:1.5},
  bang:{name:'Băng Linh Căn',base:'thuy',color:'#c3f7ff',stat:'defPct',label:'Phòng ngự',bonus:.03},
  huyet:{name:'Huyết Linh Căn',base:'hoa',color:'#ff889c',stat:'hpPct',label:'Sinh lực tối đa',bonus:.03},
  nham:{name:'Nham Linh Căn',base:'tho',color:'#ffbd76',stat:'mpPct',label:'Linh lực tối đa',bonus:.03}
};
export function defaultAdvancedRoots(){return {enabled:true,dualRealm:5,variantRealm:8,washRealm:5,dualCost:2400,variantCost:4500,washCost:1200,washHours:24,dualPrimary:.8,dualSecondary:.6,variantPrimary:1.15,variantBonuses:Object.fromEntries(Object.entries(VARIANT_ROOTS).map(([id,v])=>[id,v.bonus])),vfxEnabled:true,vfxIntensity:1};}
const ADVANCED_DEFAULT=defaultAdvancedRoots();
export function advancedRules(rules){return rules?.advancedRoots||ADVANCED_DEFAULT;}
export function variantFor(base){return Object.keys(VARIANT_ROOTS).find(id=>VARIANT_ROOTS[id].base===base)||'none';}
export function normalizeAdvancedRoot(profile){
  const base=normalizeRoot(profile.lingGen),v=profile.lingGenVariant,s=normalizeRoot(profile.lingGenSecondary);
  profile.lingGen=base;profile.lingGenVariant=base!=='none'&&Object.hasOwn(VARIANT_ROOTS,v)&&VARIANT_ROOTS[v].base===base?v:'none';
  profile.lingGenSecondary=base!=='none'&&s!==base&&profile.lingGenVariant==='none'?s:'none';
  profile.lingGenWashAt=Number.isSafeInteger(profile.lingGenWashAt)&&profile.lingGenWashAt>=0?profile.lingGenWashAt:0;
  return profile;
}
export function rootType(p){const base=normalizeRoot(p?.lingGen);if(base==='none')return 'none';if(Object.hasOwn(VARIANT_ROOTS,p.lingGenVariant)&&VARIANT_ROOTS[p.lingGenVariant].base===base)return 'variant';return FIVE.includes(p.lingGenSecondary)&&p.lingGenSecondary!==base?'dual':'single';}
export function rootDefenseElements(p,rules=rulesFor(p)){const base=normalizeRoot(p?.lingGen);return rules.enabled&&advancedRules(rules).enabled&&rootType(p)==='dual'?[base,p.lingGenSecondary]:[base];}
export function rootDefenseMultiplier(attacker,p,rules=rulesFor(p),opts={}){const roots=rootDefenseElements(p,rules);return roots.reduce((s,id)=>s+elementMultiplier(attacker,id,rules,opts),0)/roots.length;}
// All paid operations are deterministic, validate before changing anything, and run only in safe zones.
export function rootActionQuote(p,action,target,{safe=false,now=Date.now()}={}){
  const rules=rulesFor(p),a=advancedRules(rules),type=rootType(p),base=normalizeRoot(p.lingGen);
  const fail=(reason,cost=0)=>({ok:false,reason,cost});
  if(!rules.enabled||!a.enabled)return fail('Linh Căn nâng cao đang tắt.');
  if(!['dual','variant','wash'].includes(action))return fail('Thao tác không hợp lệ.');
  const cost=a[action+'Cost'],realm=a[action+'Realm'];
  if(type==='none')return fail('Cần thức tỉnh Linh Căn trước.',cost);
  if(!safe)return fail('Chỉ thực hiện tại khu vực an toàn.',cost);
  if((p.realmIdx||0)<realm)return fail('Chưa đủ cảnh giới.',cost);
  if(action==='dual'&&(!FIVE.includes(target)||target===base||type==='dual'&&p.lingGenSecondary===target))return fail('Chọn một hành phụ khác hành chính và khác hiện tại.',cost);
  if(action==='variant'&&(target!==variantFor(base)||type==='variant'))return fail('Dị Linh Căn này không phù hợp hoặc đã thức tỉnh.',cost);
  if(action==='wash'){
    if(!FIVE.includes(target)||target===base)return fail('Chọn hành chính mới khác hiện tại.',cost);
    const ready=(Number(p.lingGenWashAt)||0)+a.washHours*3600000;
    if(p.lingGenWashAt>0&&now<ready)return {...fail('Tẩy Linh Căn đang hồi.',cost),ready};
  }
  if(!Number.isSafeInteger(p.nguyenBao)||p.nguyenBao<cost)return fail('Không đủ Nguyên Bảo.',cost);
  return {ok:true,cost,realm};
}
export function applyRootAction(p,action,target,opts={}){
  const q=rootActionQuote(p,action,target,opts);if(!q.ok)return q;
  const type=rootType(p),old=p.lingGen;
  if(action==='dual'){p.lingGenSecondary=target;p.lingGenVariant='none';}
  else if(action==='variant'){p.lingGenSecondary='none';p.lingGenVariant=target;}
  else {p.lingGen=target;if(type==='dual'&&p.lingGenSecondary===target)p.lingGenSecondary=old;if(type==='variant')p.lingGenVariant=variantFor(target);p.lingGenWashAt=opts.now??Date.now();}
  p.nguyenBao-=q.cost;normalizeAdvancedRoot(p);return q;
}
export const PAIRS = {
  'kim-thuy':{name:'Kim Thủy Tương Sinh',damage:.08,mp:.05,hp:0,guard:0},
  'thuy-moc':{name:'Thủy Mộc Trường Sinh',damage:0,mp:0,hp:.05,guard:0},
  'moc-hoa':{name:'Mộc Hỏa Liệu Nguyên',damage:.12,mp:0,hp:0,guard:0},
  'hoa-tho':{name:'Hỏa Thổ Hộ Thân',damage:0,mp:0,hp:0,guard:.12},
  'tho-kim':{name:'Thổ Kim Hóa Phong',damage:.08,mp:0,hp:0,guard:.08}
};
export function defaultElementRules() {
  return {version:1,enabled:true,advantage:.15,weakness:.05,bossAdvantage:.10,
    window:4,cooldown:12,guardDuration:5,weaponElements:{...WEAPON_ELEMENTS},skillElements:{},monsterElements:{},
    roots:{kim:3,moc:.05,thuy:.05,hoa:2,tho:.05},
    pairs:Object.fromEntries(Object.entries(PAIRS).map(([k,v])=>[k,{damage:v.damage,mp:v.mp,hp:v.hp,guard:v.guard}])),advancedRoots:defaultAdvancedRoots()};
}
const DEFAULT=defaultElementRules();
const isElement=x=>Object.hasOwn(ELEMENTS,x);
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
const finite=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
export function validateElementRules(r) {
  if(r===undefined)return [];
  if(!plain(r)||r.version!==1||typeof r.enabled!=='boolean')return ['Ngũ Hành: cấu hình không hợp lệ.'];
  const errors=[];
  for(const [key,max,min=0] of [['advantage',.25],['weakness',.15],['bossAdvantage',.15],['window',8,1],['cooldown',60,8],['guardDuration',8,1]])if(!finite(r[key],min,max))errors.push('Ngũ Hành: '+key+' ngoài giới hạn.');
  if(r.bossAdvantage>r.advantage)errors.push('Khắc hệ Boss không được vượt quái thường.');
  if(!plain(r.weaponElements)||Object.keys(r.weaponElements).length!==13||Object.keys(WEAPON_ELEMENTS).some(k=>!FIVE.includes(r.weaponElements[k])))errors.push('Cần đủ 13 binh khí với hành chính hợp lệ.');
  for(const key of ['skillElements','monsterElements']){
    if(!plain(r[key])||Object.keys(r[key]).length>2000||Object.entries(r[key]).some(([id,e])=>!/^[-a-zA-Z0-9_:.]{1,128}$/.test(id)||['__proto__','constructor','prototype'].includes(id)||!isElement(e)))errors.push('Ngũ Hành: '+key+' có ID/hành không hợp lệ.');
  }
  if(!plain(r.roots)||FIVE.some(k=>!finite(r.roots[k],0,['kim','hoa'].includes(k)?5:.12)))errors.push('Bonus Linh Căn không hợp lệ.');
  if(!plain(r.pairs)||Object.keys(PAIRS).some(k=>!plain(r.pairs[k])||['damage','mp','hp','guard'].some(f=>!finite(r.pairs[k][f],0,f==='guard'?.20:.15))))errors.push('Cộng hưởng Song Binh ngoài giới hạn.');
  if(r.advancedRoots!==undefined){const a=r.advancedRoots;if(!plain(a)||typeof a.enabled!=='boolean'||typeof a.vfxEnabled!=='boolean')errors.push('Cấu hình Linh Căn nâng cao không hợp lệ.');else{
    for(const k of ['dualRealm','variantRealm','washRealm'])if(!Number.isInteger(a[k])||!finite(a[k],0,14))errors.push('Cảnh giới '+k+' không hợp lệ.');
    for(const k of ['dualCost','variantCost','washCost'])if(!Number.isSafeInteger(a[k])||!finite(a[k],0,10000000))errors.push('Chi phí '+k+' không hợp lệ.');
    for(const [k,min,max] of [['washHours',1,168],['dualPrimary',.5,1],['dualSecondary',.2,.8],['variantPrimary',1,1.3],['vfxIntensity',.5,1.5]])if(!finite(a[k],min,max))errors.push('Giá trị '+k+' ngoài giới hạn.');
    if(a.dualPrimary+a.dualSecondary>1.5)errors.push('Tổng hệ số Song Linh Căn không vượt 150%.');
    if(!plain(a.variantBonuses)||Object.entries(VARIANT_ROOTS).some(([id,v])=>!finite(a.variantBonuses[id],0,v.stat.endsWith('Pct')?.06:3)))errors.push('Bonus Dị Linh Căn không hợp lệ.');
  }}
  return errors;
}
export function rulesFor(profile){return profile?._elementRules||releaseRules(profile)?.elements||DEFAULT;}
export function normalizeRoot(value){return FIVE.includes(value)?value:'none';}
export function chooseRoot(profile,id){if(!FIVE.includes(id)||normalizeRoot(profile.lingGen)!=='none')return false;profile.lingGen=id;return true;}
export function rootBonus(profile){
  const rules=rulesFor(profile),id=normalizeRoot(profile?.lingGen);
  if(!rules.enabled||id==='none')return {};
  const a=advancedRules(rules),type=a.enabled?rootType(profile):'single',bonus={};
  const add=(stat,value)=>{bonus[stat]=(bonus[stat]||0)+value;};
  add(ROOT_INFO[id].stat,rules.roots[id]*(type==='dual'?a.dualPrimary:type==='variant'?a.variantPrimary:1));
  if(type==='dual'){const s=profile.lingGenSecondary;add(ROOT_INFO[s].stat,rules.roots[s]*a.dualSecondary);}
  if(type==='variant'){const v=VARIANT_ROOTS[profile.lingGenVariant];add(v.stat,a.variantBonuses[profile.lingGenVariant]);}
  return bonus;
}
export function weaponElement(id,rules=DEFAULT){return Object.hasOwn(rules.weaponElements,id)?rules.weaponElements[id]:'none';}
export function skillElement(weaponId,skillId,rules=DEFAULT){return Object.hasOwn(rules.skillElements,skillId)?rules.skillElements[skillId]:weaponElement(weaponId,rules);}
// Exact catalog ID overrides take precedence. Unknown creatures remain neutral.
const ELEMENT_CACHE=new WeakMap();
export function monsterElement(enemy,rules=DEFAULT){
  const id=enemy?.catalogId||enemy?.kind||'';
  if(Object.hasOwn(rules.monsterElements,id))return rules.monsterElements[id];
  if(enemy&&typeof enemy==='object'){
    const cached=ELEMENT_CACHE.get(enemy);
    if(cached&&cached.id===id&&cached.name===enemy.name&&cached.kind===enemy.kind)return cached.element;
    const element=inferMonsterElement(enemy,id);
    ELEMENT_CACHE.set(enemy,{id,name:enemy.name,kind:enemy.kind,element});
    return element;
  }
  return 'none';
}
function inferMonsterElement(enemy,id){
  const kind=String(enemy?.kind||'').toLowerCase();
  const tags=String(enemy?.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
  const s=(id+' '+kind+' '+tags).toLowerCase();
  if(/\b(bang|han bang|tuyet|thuy|hai|suong|ice|frost|water|tide|marsh|sea)\b|ice|frost|tide|water/.test(s))return 'thuy';
  if(/\b(hoa|viem|nham hoa|xich viem|nhat|lua|ember|flame|fire|lava)\b|ember|flame|fire|lava/.test(s))return 'hoa';
  if(/\b(moc|co thu|truc|thao|hoa yeu|pine|tree|plant|vine)\b|pine|tree|vine/.test(s))return 'moc';
  if(/\b(nham|thach|son|tho|rock|stone|golem|tortoise)\b|stone|golem|tortoise/.test(s))return 'tho';
  if(/\b(kim|thiet|kiem|giap|dong|sword|iron|metal)\b|sword|iron|metal/.test(s))return 'kim';
  return 'none';
}
export function elementMultiplier(attacker,defender,rules=DEFAULT,{boss=false}={}){
  if(!rules.enabled||!FIVE.includes(attacker)||!FIVE.includes(defender))return 1;
  if(OVERCOMES[attacker]===defender)return 1+(boss?rules.bossAdvantage:rules.advantage);
  if(OVERCOMES[defender]===attacker)return 1-rules.weakness;
  return 1;
}
export function resonancePair(first,second,rules=DEFAULT){
  const a=weaponElement(first,rules),b=weaponElement(second,rules);
  const key=GENERATES[a]===b?a+'-'+b:GENERATES[b]===a?b+'-'+a:null;
  return rules.enabled&&key?{key,name:PAIRS[key].name,...rules.pairs[key],a,b}:null;
}
export function armResonance(world,previous,next){
  const rules=rulesFor(world.profile),pair=resonancePair(previous,next,rules);
  if(previous===next||!pair||world.arenaMatch||world.zone?.safe||world.time<(world._elementCooldownUntil||0)){
    if(previous!==next)world._elementPending=null;
    return null;
  }
  return world._elementPending={...pair,next,expires:world.time+rules.window,minCastSerial:world._elementCastSerial||0};
}
export function consumeResonance(world,stats){
  const x=world._elementPending,rules=rulesFor(world.profile);
  if(!x||!rules.enabled||world.arenaMatch||world.zone?.safe||world.time>x.expires||world.time<(world._elementCooldownUntil||0)||stats.weapon?.id!==x.next||!(stats.elementCastSerial>x.minCastSerial))return null;
  world._elementPending=null;world._elementCooldownUntil=world.time+rules.cooldown;
  if(x.guard){world._elementGuardUntil=world.time+rules.guardDuration;world._elementGuard=x.guard;}
  return x;
}
