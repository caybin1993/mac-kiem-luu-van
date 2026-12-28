import {equipmentRules,STANDARD_ELEMENT_SETS,SET_SLOTS} from './equipmentSystem.js';

export const SET_VISUALS=Object.freeze({
 kim:{name:'Bạch Hổ',effect:'Kim quang • lưỡi sáng',color:'#e8c77d',core:'#fff7cf',dark:'#9b7539'},
 moc:{name:'Thanh Long',effect:'Mộc linh • lá xoay',color:'#62c88a',core:'#d2ffb1',dark:'#306a49'},
 thuy:{name:'Huyền Băng',effect:'Băng tinh • giọt sương',color:'#69cce9',core:'#e0fbff',dark:'#326a9f'},
 hoa:{name:'Xích Phượng',effect:'Hỏa diễm • tàn lửa',color:'#f4804e',core:'#fff09d',dark:'#aa3838'},
 tho:{name:'Huyền Vũ',effect:'Thổ linh • thạch phiến',color:'#cda56a',core:'#fbe2ad',dark:'#80603e'},
 di:{name:'Hỗn Nguyên',effect:'Hỗn nguyên • phù văn',color:'#c899f3',core:'#fff1c5',dark:'#70508e'}
});
const rankOf=r=>Math.max(0,Math.min(8,Math.floor(Number(r)||0)));
export function gearSetIconPath(slot,rarity,item,context={}){
 if(!item?.setId||!SET_SLOTS.includes(slot))return null;
 const sets=(context.equipment??(context.profile?equipmentRules(context.profile):null))?.sets||STANDARD_ELEMENT_SETS;
 if(!Object.hasOwn(sets,item.setId))return null;
 const element=sets[item.setId].element||item.setId;
 if(!Object.hasOwn(SET_VISUALS,element))return null;
 return 'assets/gear/sets/'+element+'/'+slot+'_'+rankOf(rarity)+'.png';
}
export function setAuraFromProfile(profile){
 const sets=equipmentRules(profile)?.sets||STANDARD_ELEMENT_SETS,counts={};
 for(const slot of SET_SLOTS){
  const item=profile?.equipment?.[slot],id=item?.setId;
  if(!id||!Object.hasOwn(sets,id))continue;
  const element=sets[id].element||id;if(!Object.hasOwn(SET_VISUALS,element))continue;
  const row=counts[id]||=( {id,element,count:0,total:0} );row.count++;row.total+=rankOf(item.rarityIdx);
 }
 // One dominant active set; tie-break by average rarity and stable ID. No extra particle emitters.
 const best=Object.values(counts).filter(s=>s.count>=2).sort((a,b)=>b.count-a.count||b.total/b.count-a.total/a.count||a.id.localeCompare(b.id))[0];
 if(!best)return null;
 return {...best,tier:best.count>=6?6:best.count>=4?4:2,rank:Math.floor(best.total/best.count)};
}

export function drawGearSetAura(g,x,y,look,time=0,{scale=1,quiet=false}={}){
 if(!look||!Object.hasOwn(SET_VISUALS,look.element)||!Number.isFinite(x)||!Number.isFinite(y))return 0;
 const p=SET_VISUALS[look.element],tier=Math.max(2,Math.min(6,look.tier||2)),r=rankOf(look.rank),t=Number.isFinite(time)?time:0;
 const count=quiet?Math.min(4,tier):Math.min(12,tier+Math.floor(r/2)+1);
 const radius=(23+tier*1.5+r*.5)*scale,ry=radius*.37;
 g.save();g.imageSmoothingEnabled=false;
 const px=(a,b,w,h,col,alpha=1)=>{g.globalAlpha=alpha;g.fillStyle=col;g.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));};
 // Segmented ellipse rather than a full glow keeps the ground and character readable.
 for(let i=0;i<16;i++){if((i+Math.floor(t*3))%4===0)continue;const a=i*Math.PI/8;px(x+Math.cos(a)*radius,y+Math.sin(a)*ry,2,1,p.dark,.55);}
 for(let i=0;i<count;i++){
  const a=t*(.65+r*.04)+i*Math.PI*2/count,xx=x+Math.cos(a)*radius,yy=y+Math.sin(a)*ry-(quiet?0:Math.max(0,Math.sin(t*2.1+i))*Math.min(12,tier+r));
  const bright=(i+Math.floor(t*4))%3===0,main=bright?p.core:p.color;
  switch(look.element){
   case 'kim':px(xx-1,yy-3,2,6,main,.9);px(xx-3,yy-1,6,2,p.color,.8);break;
   case 'moc':px(xx-3,yy,4,2,p.dark,.8);px(xx-1,yy-2,4,3,main,.95);px(xx+2,yy-3,2,2,p.core,.85);break;
   case 'thuy':px(xx,yy-4,2,3,p.core,.95);px(xx-2,yy-1,5,3,main,.8);px(xx-1,yy+2,3,1,p.dark,.8);break;
   case 'hoa':px(xx-2,yy-1,5,3,p.dark,.85);px(xx-1,yy-5,3,5,main,.95);px(xx+1,yy-7,1,3,p.core,.9);break;
   case 'tho':px(xx-3,yy-2,6,4,p.dark,.85);px(xx-2,yy-3,4,3,main,.95);px(xx-1,yy-3,2,1,p.core,.9);break;
   case 'di':px(xx-2,yy-3,5,1,main,.9);px(xx-2,yy-2,1,4,p.color,.9);px(xx+2,yy-2,1,4,p.core,.9);px(xx-1,yy+1,3,1,p.color,.85);break;
  }
 }
 g.restore();return count;
}
