import {realmCapFor} from './realmProgression.js';
import { REALMS, GEAR_SLOTS } from './data.js';

const num=(n,max=1e9)=>Number.isFinite(Number(n))?Math.min(max,Math.max(0,Math.floor(Number(n)))):0;
export const RUNES=Object.freeze([{id:'atk',name:'Kim Kiếm Văn',stat:'Công kích'},{id:'hp',name:'Mộc Linh Văn',stat:'Sinh lực'},{id:'def',name:'Thổ Giáp Văn',stat:'Phòng thủ'}]);
const runeIds=new Set(RUNES.map(r=>r.id)), slots=new Set(GEAR_SLOTS.map(s=>s.id));
export const RUNE_GATES=[2,5,8,11,13];
export function normalizeForge(p){
 const old=p.forge||{},runes={};
 for(const id of slots){const r=old.runes?.[id];if(runeIds.has(r?.type)&&num(r.level,5)>0)runes[id]={type:r.type,level:num(r.level,5)};}
 p.forge={dust:num(old.dust),runes};return p.forge;
}
export function forgeState(p){return p.forge||normalizeForge(p);}
export function runeBonus(p){
 const result={atk:0,hp:0,def:0};const active=p.activeWeaponSlot==='weapon2'?'weapon2':'weapon';
 for(const id of slots){const r=p.forge?.runes?.[id];if(!p.equipment?.[id]||!runeIds.has(r?.type))continue;
  const resonance=(id==='weapon'||id==='weapon2')&&id!==active?0.3:1;
  result[r.type]+=num(r.level,5)*.004*resonance;
 }
 for(const k of Object.keys(result))result[k]=Math.min(.12,result[k]);return result;
}
export function dustValue(item){return 1+num(item?.rarityIdx,6)*2+Math.min(5,Math.floor(num(item?.level||item?.lv)/15));}
export function extractGear(p,uid){
 const i=p.bag?.findIndex(x=>x.uid===uid)??-1;if(i<0)return {ok:false,msg:'Trang bị không còn trong túi.'};
 const item=p.bag[i];if(item.locked||Object.values(p.equipment||{}).some(x=>x?.uid===uid))return {ok:false,msg:'Không thể tinh luyện trang bị đang khóa hoặc đang mặc.'};
 const amount=dustValue(item),f=forgeState(p);p.bag.splice(i,1);f.dust=num(f.dust+amount);return {ok:true,msg:`Tinh luyện thành công: +${amount} Linh Tinh.`};
}
export function runeCost(level){return {dust:4*level+2,iron:level*2,sand:level,jade:18*level*level};}
export function runeStatus(p,slot,type){
 const r=p.forge?.runes?.[slot],level=(r?.level||0)+1,cost=runeCost(level);
 let reason='';if(!slots.has(slot)||!runeIds.has(type))reason='Linh văn không hợp lệ.';
 else if(!p.equipment?.[slot])reason='Cần trang bị vào ô này.';
 else if(r&&r.type!==type)reason='Ô đã khảm loại linh văn khác.';
 else if(level>5)reason='Đã đạt bậc tối đa.';
 else if(p.realmIdx<RUNE_GATES[level-1])reason=`Cần ${REALMS[RUNE_GATES[level-1]].name}.`;
 else if((p.forge?.dust||0)<cost.dust||(p.items?.iron||0)<cost.iron||(p.items?.sand||0)<cost.sand||(p.jade||0)<cost.jade)reason='Thiếu nguyên liệu.';
 return {ok:!reason,reason,level,cost};
}
export function upgradeRune(p,slot,type){
 const status=runeStatus(p,slot,type);if(!status.ok)return {ok:false,msg:status.reason};
 const f=forgeState(p),c=status.cost;f.dust-=c.dust;p.items.iron-=c.iron;p.items.sand-=c.sand;p.jade-=c.jade;
 f.runes[slot]={type,level:status.level};return {ok:true,msg:`Khảm linh văn bậc ${status.level} thành công!`};
}
export function changeRune(p,slot,type){
 const r=p.forge?.runes?.[slot];if(!slots.has(slot)||!runeIds.has(type)||!r||r.type===type||!p.equipment?.[slot])return {ok:false,msg:'Không thể đổi linh văn.'};
 const cost=20*r.level;if(p.jade<cost)return {ok:false,msg:'Thiếu Linh Ngọc.'};p.jade-=cost;r.type=type;return {ok:true,msg:'Đã đổi linh văn, giữ nguyên bậc.'};
}

export function tribulationSpec(realm){
 if(!REALMS[realm]?.tribulation)return null;
 const rank=realm===4?0:Math.max(1,realm-6);
 return {name:rank===0?'Tam Lôi Trúc Cơ':rank<4?'Lục Lôi Thiên Kiếp':'Cửu Thiên Lôi Kiếp',duration:9+Math.min(9,rank*1.2),damage:.18+Math.min(.04,rank*.006),rank,interval:Math.max(.7,1.1-rank*.047)};
}
export function normalizeTribulation(p,loaded=false){
 const old=p.tribulationHistory||{},records={};
 for(const realm of REALMS.filter(r=>r.tribulation)){
  const r=old.records?.[realm.id];if(r)records[realm.id]={attempts:num(r.attempts),clears:num(r.clears),fails:num(r.fails),best:num(r.best,3),rewarded:r.rewarded===true};
 }
 const active=tribulationSpec(old.active)?Number(old.active):null;
 if(loaded&&active!==null){const r=records[active];if(r&&r.attempts>r.clears+r.fails)r.fails++;}
 p.tribulationHistory={records,active:loaded?null:active};return p.tribulationHistory;
}
export function beginTribulation(p){
 const spec=tribulationSpec(p.realmIdx);if(!spec||p.xp<realmCapFor(p))return null;
 const h=p.tribulationHistory||normalizeTribulation(p);if(h.active!==null)return null;
 const realm=p.realmIdx,r=h.records[realm]||={attempts:0,clears:0,fails:0,best:0,rewarded:false};r.attempts++;h.active=realm;
 const hasPill=(p.items.breakthroughPill||0)>0;if(hasPill)p.items.breakthroughPill--;
 return {...spec,realm,timer:spec.duration,spawnTimer:.35,strikes:[],scorch:[],flash:0,fieldRadius:210,shield:hasPill?.55:1,hits:0,volleys:0,phase:1};
}
export function finishTribulation(p,tr,success){
 const h=p.tribulationHistory;if(!h||h.active!==tr?.realm||h.active===null)return null;
 const r=h.records[tr.realm];h.active=null;if(!r)return null;
 if(!success||p.realmIdx!==tr.realm||p.xp<realmCapFor(p,tr.realm)){r.fails++;return {success:false,dust:0};}
 const grade=tr.hits===0?3:tr.hits<=2?2:1;r.clears++;r.best=Math.max(r.best,grade);
 const dust=r.rewarded?0:6+tr.rank*2+grade;r.rewarded=true;const f=forgeState(p);f.dust=num(f.dust+dust);return {success:true,grade,dust};
}
export function strikeVolley(tr,player,zone,random=Math.random){
 const phase=Math.min(3,1+Math.floor((1-Math.max(0,tr.timer)/tr.duration)*3));tr.phase=phase;tr.volleys++;
 const ang=random()*Math.PI*2,warning=phase===3?.85:1.05,rad=phase===3?58:53;
 const spots=phase===1?[[0,0]]:phase===2?[[0,0],[Math.cos(ang)*92,Math.sin(ang)*92]]:[[0,0],[-Math.sin(ang)*95,Math.cos(ang)*95],[Math.sin(ang)*95,-Math.cos(ang)*95]];
 const make=([dx,dy])=>({x:Math.max(40,Math.min(zone.w-40,player.x+dx)),y:Math.max(60,Math.min(zone.h-40,player.y+dy)),delay:warning,totalDelay:warning,radius:rad});
 return spots.slice(0,Math.max(0,6-tr.strikes.length)).map(make);
}
