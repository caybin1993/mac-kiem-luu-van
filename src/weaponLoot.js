import {WEAPON_LEVEL_SCHOOLS,getWeaponLevelIconUrl} from './weaponLevels.js';
import {WEAPON_AURA_STYLES} from './weaponAppearance.js';
import {RARITY_REALMS,rarityCap} from './equipmentSystem.js';

export const WEAPON_DROP_SOURCES=['normal','elite','boss','dungeon','worldboss','apex'];
export const WEAPON_DROP_LABELS={normal:'Quái thường',elite:'Tinh anh',boss:'Boss bản đồ',dungeon:'Boss phó bản',worldboss:'Yêu Vương thử thách',apex:'Boss tối cao'};
const themes={
 sword:['Thiết Vũ','Thanh Phong','Ngọc Hàn','Tử Điện','Lạc Tinh','Thiên Quang','Vân Long','Thái Hư','Quy Nguyên'],
 blade:['Hồng Thiết','Xích Sa','Viêm Nha','Liệt Dương','Phá Sơn','Kim Ô','Phượng Hoàng','Hỏa Thần','Phần Thiên'],
 staff:['Thủy Mộc','Lưu Huỳnh','Bích Ba','Huyền Băng','Hàn Nguyệt','Thiên Hà','Long Tuyền','Hải Thần','Thái Âm'],
 bow:['Trúc Vũ','Thanh Kinh','Lục Ảnh','Lạc Diệp','Xuyên Vân','Truy Nhật','Thanh Long','Tinh Thần','Vạn Mộc'],
 spear:['Thiết Phong','Đan Anh','Phi Hạc','Lôi Phong','Phá Trận','Thiên Tướng','Long Đằng','Chiến Thần','Khai Thiên'],
 umbrella:['Trúc Tán','Yên Vũ','Giang Vân','Bích Lộ','Vũ Mạc','Thiên Vũ','Ngọc Hư','Vạn Vũ','Hỗn Nguyên'],
 brush:['Mộc Mặc','Lưu Vân','Đan Thanh','Phong Phù','Sơn Hà','Thiên Thư','Cửu Văn','Thần Bút','Vô Tự'],
 scythe:['Thiết Liêm','Mộ Hà','Huyết Nha','Hồn Vũ','Tu La','Huyết Nguyệt','U Minh','Diêm La','Diệt Thế'],
 fist:['Thạch Giáp','Bàn Sơn','Hậu Thổ','Huyền Nham','Trấn Nhạc','Thiên Cương','Huyền Vũ','Địa Thần','Càn Khôn'],
 fan:['Trúc Vũ','Đào Hoa','Thanh Phong','Bạch Vũ','Lạc Hà','Thiên Phong','Phượng Vũ','Phong Thần','Vô Cực'],
 zither:['Mộc Âm','Xích Hà','Ngọc Huyền','Phục Hỏa','Ly Âm','Thiên Âm','Phượng Minh','Thần Khúc','Vạn Tượng'],
 banner:['Hắc Bố','Dạ Độ','Âm Phong','Bạch Cốt','Hồn Hà','Thiên Ma','Vạn Quỷ','Minh Đế','Vô Sinh'],
 claw:['Thiết Trảo','Tử Điệp','Ảnh Sát','Huyết Ảnh','Đoạt Hồn','Thiên Sát','Ma Điệp','Sát Thần','Vô Ảnh']
};
const suffix={sword:'Kiếm',blade:'Đao',staff:'Trượng',bow:'Cung',spear:'Thương',umbrella:'Tán',brush:'Bút',scythe:'Liêm',fist:'Quyền Sáo',fan:'Phiến',zither:'Cầm',banner:'Hồn Phiên',claw:'Trảo'};
export const weaponTemplateId=(school,rarity)=>'hunt_'+school+'_'+rarity;
export const isHuntWeapon=item=>/^hunt_[a-z]+_[0-8]$/.test(item?.templateId||'');
export function defaultWeaponLoot(){
 const templates={};
 for(const school of WEAPON_LEVEL_SCHOOLS)for(let r=0;r<9;r++){
  const id=weaponTemplateId(school,r);
  templates[id]={id,name:themes[school][r]+' '+suffix[school],weaponType:school,slot:'weapon',setId:'',rarity:r,minRealm:RARITY_REALMS[r],level:0,statMult:1,stats:{},asset:getWeaponLevelIconUrl(school,r+1),worldAsset:'',worldScale:1,vfxStyle:'auto',vfxColor:'',vfxIntensity:1,mapId:'',monsterId:'',source:'any',weight:1};
 }
 return {enabled:true,rates:{normal:3,elite:12,boss:30,dungeon:50,worldboss:70,apex:100},pity:{normal:70,elite:20,boss:8,dungeon:5,worldboss:3,apex:1},affinity:65,rarityWeights:[12,25,63],templates};
}
export function weaponDropContext(zone,enemy,trial,arena,trialRealm=0){
 if(!zone||arena||!enemy)return null;
 const boss=!!enemy.boss,realm=zone.realmTier??zone.realm??0;
 if(trial){
  if(!boss||!['dungeon','worldboss'].includes(trial.mode))return null;
  return {realm:trial.mode==='dungeon'?trialRealm:realm,mapId:zone.id,monsterId:enemy.catalogId||enemy.kind,source:trial.mode};
 }
 if(zone.safe||zone.isSafeZone||zone.instance)return null;
 return {realm,mapId:zone.id,monsterId:enemy.catalogId||enemy.kind,source:boss?(realm>=14?'apex':'boss'):(enemy.role||enemy.catalogRole)==='elite'?'elite':'normal'};
}
export function eligibleWeaponTemplates(cfg,ctx){
 if(!cfg?.enabled||!ctx||!WEAPON_DROP_SOURCES.includes(ctx.source))return [];
 const cap=rarityCap(ctx.realm),high=ctx.source==='normal'?Math.max(1,cap-2):ctx.source==='elite'?Math.max(1,cap-1):cap;
 return Object.values(cfg.templates).filter(t=>t.weight>0&&t.rarity<=high&&t.rarity>=Math.max(0,high-2)&&ctx.realm>=t.minRealm&&(!t.mapId||t.mapId===ctx.mapId)&&(!t.monsterId||t.monsterId===ctx.monsterId)&&(t.source==='any'||t.source===ctx.source));
}
function weighted(items,weight,rng){const total=items.reduce((s,t)=>s+weight(t),0);if(!total)return null;let n=rng()*total;for(const t of items){n-=weight(t);if(n<0)return t;}return items.at(-1);}
export function normalizeWeaponPity(raw){const out={};for(const [k,v] of Object.entries(raw&&typeof raw==='object'?raw:{})){const [source,realm]=k.split('|');if(WEAPON_DROP_SOURCES.includes(source)&&/^(?:[0-9]|1[0-4])$/.test(realm)&&k===source+'|'+realm&&Number.isFinite(v))out[k]=Math.min(10000,Math.max(0,Math.floor(v)));}return out;}
export function rollWeaponLoot(cfg,ctx,schools=[],pityState={},rng=Math.random){
 const eligible=eligibleWeaponTemplates(cfg,ctx);if(!eligible.length)return null;
 const source=ctx.source,rate=cfg.rates[source],pity=cfg.pity[source];
 if(!rate)return null;
 // Separate counters per source and realm, so easy monsters cannot pre-charge a higher realm.
 const key=source+'|'+ctx.realm,miss=pityState[key]||0;
 if(!(pity>0&&miss+1>=pity)&&rng()*100>=rate){pityState[key]=miss+1;return null;}
 pityState[key]=0;
 const cap=Math.max(...eligible.map(t=>t.rarity)),fav=eligible.filter(t=>schools.includes(t.weaponType));
 const pool=fav.length&&rng()*100<cfg.affinity?fav:eligible;
 return weighted(pool,t=>t.weight*cfg.rarityWeights[Math.max(0,2-(cap-t.rarity))],rng);
}
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x),num=(x,a,b,int=false)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b&&(!int||Number.isInteger(x));
export function validateWeaponLoot(c,{maps=null,monsters=null,assets=null}={}){
 if(c==null)return [];
 if(!plain(c)||typeof c.enabled!=='boolean'||!plain(c.templates)||!plain(c.rates)||!plain(c.pity))return ['Bảng săn binh khí không hợp lệ.'];
 const errors=[],bad=(id,msg)=>errors.push('Binh khí '+id+': '+msg);
 if(Object.keys(c.templates).length!==117)bad('','Cần đúng 117 mẫu (13 hệ × 9 phẩm).');
 if(!num(c.affinity,0,100)||!Array.isArray(c.rarityWeights)||c.rarityWeights.length!==3||c.rarityWeights.some(v=>!num(v,.01,100)))bad('','Trọng số hoặc ưu tiên Song Binh sai.');
 for(const s of WEAPON_DROP_SOURCES)if(!num(c.rates[s],0,100)||!num(c.pity[s],0,10000,true))bad(s,'Tỷ lệ hoặc bảo hiểm không hợp lệ.');
 for(const school of WEAPON_LEVEL_SCHOOLS)for(let r=0;r<9;r++){
  const id=weaponTemplateId(school,r),t=c.templates[id];
  if(!plain(t)||t.id!==id||t.weaponType!==school||t.rarity!==r||t.slot!=='weapon'||t.setId!==''||typeof t.name!=='string'||!t.name.trim()||t.name.length>100||/[<>&"']/.test(t.name)){bad(id,'ID, tên, hệ hoặc phẩm sai.');continue;}
  if(!num(t.minRealm,RARITY_REALMS[r],14,true)||!num(t.level,0,100,true)||!num(t.statMult,.5,1.5)||!num(t.weight,0,100)||!plain(t.stats)||Object.keys(t.stats).length)bad(id,'Chỉ số hoặc trọng số không hợp lệ.');
  if(typeof t.asset!=='string'||!/^assets\/[a-z0-9_./-]+\.(png|webp)$/i.test(t.asset)||t.asset.includes('..')||t.asset.includes('//')||assets&&!assets.has(t.asset))bad(id,'Ảnh không tồn tại hoặc không hợp lệ.');
  if(t.worldAsset!==undefined&&(typeof t.worldAsset!=='string'||t.worldAsset&&(!/^assets\/[a-z0-9_./-]+\.(png|webp)$/i.test(t.worldAsset)||t.worldAsset.includes('..')||t.worldAsset.includes('//')||assets&&!assets.has(t.worldAsset))))bad(id,'Sprite trên nhân vật không hợp lệ.');
  if(t.worldScale!==undefined&&!num(t.worldScale,.65,1.4)||t.vfxIntensity!==undefined&&!num(t.vfxIntensity,0,1.5)||t.vfxStyle!==undefined&&!Object.hasOwn(WEAPON_AURA_STYLES,t.vfxStyle)||t.vfxColor!==undefined&&(typeof t.vfxColor!=='string'||t.vfxColor&&!/^#[0-9a-f]{6}$/i.test(t.vfxColor)))bad(id,'Thiết lập ngoại hình/VFX không hợp lệ.');
  if(typeof t.mapId!=='string'||t.mapId&&maps&&!maps.has(t.mapId)||typeof t.monsterId!=='string'||t.monsterId&&monsters&&!monsters.has(t.monsterId)||!['any',...WEAPON_DROP_SOURCES].includes(t.source))bad(id,'Nguồn rơi không hợp lệ.');
 }
 return errors;
}
