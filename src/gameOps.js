// Shared, bounded configuration model; local drafts cannot affect production saves.
export const OPS_KEY='mklv_game_operations_local_v1';
export const OPS_DEFAULT=Object.freeze({name:'Mặc Kiếm Lưu Vân',status:'open',notice:'',xpRate:100,jadeRate:100});
const str=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const int=(v,lo,hi,fallback)=>Number.isFinite(Number(v))?Math.max(lo,Math.min(hi,Math.round(Number(v)))):fallback;
export const localOpsAllowed=(loc=globalThis.location)=>!!loc&&['localhost','127.0.0.1','[::1]','::1'].includes(loc.hostname);
export function normalizeOpsSettings(d){return {name:str(d?.name,60)||OPS_DEFAULT.name,status:d?.status==='maintenance'?'maintenance':'open',notice:str(d?.notice,250),xpRate:int(d?.xpRate,100,200,100),jadeRate:int(d?.jadeRate,100,200,100)};}
export const EVENT_TYPES={announcement:'Thông báo',xp:'Tăng Tu Vi',jade:'Tăng Nguyên Bảo'};
export function normalizeOpsEvent(d){
 if(!d||typeof d.id!=='string'||!/^[a-zA-Z0-9_-]{1,64}$/.test(d.id)||!Object.hasOwn(EVENT_TYPES,d.type)||!str(d.title,80)||!Number.isSafeInteger(d.start)||!Number.isSafeInteger(d.end)||d.start<=0||d.end>4102444800000||d.end<=d.start||d.end-d.start>30*86400000)return null;
 return {id:d.id,title:str(d.title,80),description:str(d.description,250),type:d.type,multiplier:d.type==='announcement'?100:int(d.multiplier,100,300,100),start:d.start,end:d.end,enabled:d.enabled===true};
}
export function normalizeOps(d){return {settings:normalizeOpsSettings(d?.settings),events:(Array.isArray(d?.events)?d.events:[]).map(normalizeOpsEvent).filter(Boolean).filter((e,i,a)=>a.findIndex(x=>x.id===e.id)===i).slice(0,100),history:(Array.isArray(d?.history)?d.history:[]).filter(x=>typeof x?.text==='string'&&Number.isFinite(x.time)).slice(0,50)};}
export function loadLocalOps(storage=globalThis.localStorage,loc=globalThis.location){if(!localOpsAllowed(loc))return normalizeOps(null);try{return normalizeOps(JSON.parse(storage.getItem(OPS_KEY)));}catch{return normalizeOps(null);}}
export function saveLocalOps(d,storage=globalThis.localStorage,loc=globalThis.location){if(!localOpsAllowed(loc))throw Error('Bản nháp local chỉ dùng tại localhost.');storage.setItem(OPS_KEY,JSON.stringify(normalizeOps(d)));}
export const eventStatus=(e,now=Date.now())=>!e.enabled?'disabled':now<e.start?'scheduled':now>=e.end?'ended':'active';
export const activeEvents=(d,now=Date.now())=>(d?.events||[]).filter(e=>eventStatus(e,now)==='active');
export function eventRates(d,now=Date.now()){
 const s=d?.settings||OPS_DEFAULT;let xp=int(s.xpRate,100,200,100),jade=int(s.jadeRate,100,200,100);
 for(const e of activeEvents(d,now)){if(e.type==='xp')xp=Math.max(xp,int(e.multiplier,100,300,100));if(e.type==='jade')jade=Math.max(jade,int(e.multiplier,100,300,100));}
 return {xp:xp/100,jade:jade/100};
}
export function vnDateInput(ms){return new Date(ms+7*3600000).toISOString().slice(0,16);}
export function parseVnDate(s){if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s))return NaN;const n=Date.parse(s+':00+07:00');return Number.isFinite(n)&&vnDateInput(n)===s?n:NaN;}
export const formatVnDate=ms=>new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'}).format(ms);
