import {getWeaponLevelIconUrl,getWeaponLevelSprite} from './weaponLevels.js';

// Purely visual: no effect on damage, hitbox, cooldown, mastery or equipment stats.
export const WEAPON_AURA_STYLES={auto:'Theo phẩm chất',none:'Tắt hào quang phẩm',spark:'Linh quang',leaf:'Linh diệp',shard:'Tinh thể',rune:'Phù văn',flame:'Diễm quang',orbit:'Nhật hoàn',star:'Tinh hà',lightning:'Thiên lôi',prism:'Vạn tượng'};
export const WEAPON_RARITY_APPEARANCES=[
 {style:'spark',color:'#9eacb1',core:'#e4ebdc',count:2},
 {style:'leaf',color:'#69d79a',core:'#c5f5bd',count:3},
 {style:'shard',color:'#5dc8ff',core:'#c4eeff',count:4},
 {style:'rune',color:'#bb83ff',core:'#f0c9ff',count:5},
 {style:'flame',color:'#f7b55b',core:'#fff1af',count:6},
 {style:'orbit',color:'#f7dc75',core:'#fffbd4',count:7},
 {style:'star',color:'#ff91c7',core:'#fff5ff',count:8},
 {style:'lightning',color:'#f76e58',core:'#fff1ba',count:9},
 {style:'prism',color:'#ffd978',core:'#fff9df',count:12}
];
const safeAsset=a=>typeof a==='string'&&/^assets\/[a-z0-9_./-]+\.(png|webp)$/i.test(a)&&!a.includes('..')&&!a.includes('//');
const hex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function appearanceFromTemplate(t){
 if(!t||!Number.isInteger(t.rarity)||t.rarity<0||t.rarity>8||!getWeaponLevelIconUrl(t.weaponType,1))return null;
 const rank=t.rarity,p=WEAPON_RARITY_APPEARANCES[rank],level=rank+1;
 return {rank,level,style:t.vfxStyle&&Object.hasOwn(WEAPON_AURA_STYLES,t.vfxStyle)&&t.vfxStyle!=='auto'?t.vfxStyle:p.style,color:hex(t.vfxColor)?t.vfxColor:p.color,core:p.core,count:p.count,asset:safeAsset(t.worldAsset)?t.worldAsset:safeAsset(t.asset)?t.asset:getWeaponLevelIconUrl(t.weaponType,level),
  size:clamp(Number.isFinite(t.worldScale)?t.worldScale:1,.65,1.4),intensity:clamp(Number.isFinite(t.vfxIntensity)?t.vfxIntensity:1,0,1.5),weapon:t.weaponType};
}
export function equippedWeaponAppearance(profile,weapon=profile?.weaponId){
 const rules=profile?._studioSandbox&&profile._equipmentRules?.enabled?profile._equipmentRules.weaponLoot:null;
 if(!rules?.enabled||!weapon)return null;
 const slot=profile.dualWeapons?.[1]===weapon&&profile.dualWeapons?.[0]!==weapon?'weapon2':'weapon';
 const item=profile.equipment?.[slot];
 if(!item||item.weaponType!==weapon||!/^hunt_[a-z]+_[0-8]$/.test(item.templateId||''))return null;
 const t=rules.templates?.[item.templateId];
 if(!t||t.weaponType!==weapon||t.rarity!==item.rarityIdx)return null;
 const look=appearanceFromTemplate(t);
 return look?{...look,uid:item.uid,templateId:t.id}:null;
}
const images=new Map();
export function getAppearanceImage(look){
 if(!look||!safeAsset(look.asset)||typeof Image!=='function')return null;
 const fallback=getWeaponLevelIconUrl(look.weapon,look.level);
 if(look.asset===fallback){const cached=getWeaponLevelSprite(look.weapon,look.level);if(cached)return cached;}
 let entry=images.get(look.asset);
 if(!entry){
  if(images.size>=160)images.delete(images.keys().next().value);
  const img=new Image();entry={img,ready:false};images.set(look.asset,entry);
  img.onload=()=>{entry.ready=true;};img.onerror=()=>{entry.ready=false;};
  img.src=typeof URL==='function'&&import.meta.url?new URL('../'+look.asset,import.meta.url).href:look.asset;
 }
 return entry.ready&&entry.img.naturalWidth?entry.img:null;
}

// Crisp deterministic pixel effects, no per-frame allocations of particles or shadowBlur.
// Safe zones use only up to 3 little sparks. Rank never expands the combat AoE.
export function drawWeaponRarityAura(ctx,look,{size=48,time=0,layer='front',stowed=false,flight=false}={}){
 if(!look||look.style==='none'||look.intensity<=0)return;
 const r=look.rank,col=look.color,core=look.core,rad=size*(.38+r*.018),alpha=Math.min(1,look.intensity),n=stowed?Math.min(3,look.count):Math.min(12,Math.max(1,Math.round(look.count*look.intensity)));
 const t=time*(flight?2:1),style=stowed?'spark':look.style;
 const pixel=(x,y,s=2,c=col)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);};
 const line=(x,y,dx,dy,c=col)=>{ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(Math.round(x),Math.round(y));ctx.lineTo(Math.round(x+dx),Math.round(y+dy));ctx.stroke();};
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.lineWidth=1;ctx.globalAlpha=(stowed?.40:layer==='back'?.34:.80)*alpha;
 if(layer==='back'){
  if(!stowed&&['rune','orbit','star','lightning','prism'].includes(style)){
   const count=style==='prism'?8:style==='rune'?6:4;
   for(let i=0;i<count;i++){const a=t*.7+i*Math.PI*2/count,x=Math.cos(a)*rad,y=Math.sin(a)*rad*.73;line(x,y,Math.cos(a+.6)*5,Math.sin(a+.6)*5);if(style==='rune')pixel(x,y,3,core);}
   if(r>=5&&style!=='rune'){ctx.strokeStyle=col;ctx.beginPath();ctx.ellipse(0,0,rad,rad*.57,t*.35,0,Math.PI*2);ctx.stroke();}
  }
 }else for(let i=0;i<n;i++){
  const a=i*Math.PI*2/n+t*(i%2?.85:-.62),pulse=.78+.22*Math.sin(t*2+i*2.2),x=Math.cos(a)*rad*pulse,y=Math.sin(a)*rad*pulse*.92;
  const c=style==='prism'?['#7ff7e4','#ff8fd2','#c3a6ff','#ffd978','#8be0ff','#ff9675'][i%6]:i%3===0?core:col;
  switch(style){
   case 'leaf': pixel(x,y,3,c);pixel(x+2,y-2,2,core);break;
   case 'shard': pixel(x,y,2,c);line(x,y,2,-5,c);break;
   case 'flame': pixel(x,y,3,c);pixel(x,y-3,2,core);break;
   case 'rune': pixel(x,y,2,c);line(x-2,y,4,0,c);break;
   case 'orbit': pixel(x,y,3,c);line(x-3,y,6,0,core);break;
   case 'star': case 'prism': pixel(x,y,2,core);line(x-3,y,6,0,c);line(x,y-3,0,6,c);break;
   case 'lightning': line(x-3,y-3,3,2,c);line(x,y-1,-2,4,core);break;
   default: pixel(x,y,i%2?1:2,c);
  }
 }
 ctx.restore();
}
