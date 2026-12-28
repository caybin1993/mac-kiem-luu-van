import {WEAPONS} from './data.js';
import {equipmentRules,STANDARD_ELEMENT_SETS,SET_SLOTS} from './equipmentSystem.js';
import {ELEMENTS,FIVE,rulesFor,weaponElement,rootType} from './elementSystem.js';

// Read-only presentation model. Never infer an element from rarity, name or color.
export const GEAR_ELEMENT_DISPLAY=Object.freeze({
 ...ELEMENTS,
 di:{name:'Hỗn Nguyên',color:'#d6a8ff'}
});
export const GEAR_ELEMENT_FILTERS=Object.freeze({'*':'Mọi hệ',...Object.fromEntries([...FIVE,'di','none'].map(id=>[id,GEAR_ELEMENT_DISPLAY[id].name]))});
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const known=id=>Object.hasOwn(GEAR_ELEMENT_DISPLAY,id)?id:'none';
const isWeapon=item=>item?.slot==='weapon'||item?.slot==='weapon2';

export function gearElementInfo(item,{profile=null,equipment=null,elements=null}={}){
 const sets=(equipment??(profile?equipmentRules(profile):null))?.sets||STANDARD_ELEMENT_SETS;
 const setId=SET_SLOTS.includes(item?.slot)&&item?.setId&&Object.hasOwn(sets,item.setId)?item.setId:'';
 const set=setId?sets[setId]:null;
 const school=isWeapon(item)&&Object.hasOwn(WEAPONS,item?.weaponType||'')?WEAPONS[item.weaponType]:null;
 const id=known(school?weaponElement(school.id,elements||rulesFor(profile)):set?.element||setId||'none');
 const root=profile?rootType(profile):'none';
 const affinity=!!profile&&id!=='none'&&(id==='di'?root==='variant':id===profile.lingGen||root==='dual'&&id===profile.lingGenSecondary);
 const songBinh=!!school&&!!profile&&(profile.dualWeapons||[profile.weaponId]).includes(school.id);
 const count=set&&profile?SET_SLOTS.filter(slot=>profile.equipment?.[slot]?.setId===setId).length:0;
 const name=GEAR_ELEMENT_DISPLAY[id].name;
 return {id,name,color:GEAR_ELEMENT_DISPLAY[id].color,short:id==='di'?'HN':id==='none'?'VH':name,setId:setId||null,setName:set?.name||null,school:school?.name||null,schoolLabel:school?.elem||null,affinity,songBinh,count};
}

export function gearElementLabel(item,ctx){
 const x=gearElementInfo(item,ctx);
 return x.id==='none'?x.name:'Hệ '+x.name;
}

export function gearElementBadge(item,ctx){
 if(!item)return '';
 const x=gearElementInfo(item,ctx);
 // Neutral items remain visually quiet but still have a full label in their detail.
 if(x.id==='none')return '';
 return '<span aria-hidden="true" class="gear-element-corner" data-gear-element="'+x.id+'" style="--gear-element:'+x.color+'">'+esc(x.short)+'</span>';
}

export function gearElementPill(item,ctx){
 const x=gearElementInfo(item,ctx);
 return '<span class="gear-element-pill" data-gear-element="'+x.id+'" style="--gear-element:'+x.color+'">'+esc(gearElementLabel(item,ctx))+'</span>';
}

export function gearElementDetails(item,ctx={}){
 if(!item)return '';
 const x=gearElementInfo(item,ctx),p=ctx.profile;
 const tags=[gearElementPill(item,ctx)];
 if(x.school)tags.push('<span class="gear-element-caption">'+esc(x.school)+(x.schoolLabel&&x.schoolLabel!==x.name?' · '+esc(x.schoolLabel):'')+'</span>');
 if(x.school&&p)tags.push('<span class="gear-element-fit'+(x.songBinh?' is-fit':'')+'">'+(x.songBinh?'Đúng Song Binh':'Khác Song Binh')+'</span>');
 if(x.affinity)tags.push('<span class="gear-element-fit is-fit">'+(x.setId?'Hợp Linh Căn':'Cùng Linh Căn')+'</span>');
 const set=x.setId?'<div class="gear-element-set"><span>'+esc(x.setName)+'</span>'+(p?'<b>'+x.count+'/6 đang mặc</b><span class="gear-element-milestones">'+[2,4,6].map(n=>'<i class="'+(x.count>=n?'is-active':'')+'">'+n+'</i>').join('')+'</span>':'')+'</div>':'';
 return '<div class="gear-element-details"><div class="gear-element-line">'+tags.join('')+'</div>'+set+'</div>';
}
