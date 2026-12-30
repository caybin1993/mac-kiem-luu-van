import {applyCostumeCut} from './gearCostumeCut.js';
import {getCharacterSkin} from './characterSkins.js';
import {equippedCharacterSkin} from './baoCac.js';
// Visual-only armor textile renderer. The selected pose remains the original frame.
import {equipmentRules,STANDARD_ELEMENT_SETS} from './equipmentSystem.js';
import {resolveStarterCharacter} from './starterCharacters.js';
export const COSTUME_MATERIALS=Object.freeze({
 kim:{name:'Bạch Hổ • giáp vảy kim',shade:['#3a3130','#82623c','#c8a359','#eee0a1','#fff9da'],trim:'#ffdf7c',motif:'fang'},
 moc:{name:'Thanh Long • vảy ngọc',shade:['#183a35','#2b705a','#58a879','#b2df9d','#e6ffca'],trim:'#b6f5a4',motif:'scale'},
 thuy:{name:'Huyền Băng • tinh thể',shade:['#233453','#3a6e9a','#75bce0','#bdedfa','#f2ffff'],trim:'#9ff2ff',motif:'crystal'},
 hoa:{name:'Xích Phượng • lông vũ',shade:['#502334','#9b3639','#df6543','#f3ae58','#ffefac'],trim:'#ffd477',motif:'feather'},
 tho:{name:'Huyền Vũ • thạch giáp',shade:['#393339','#756049','#aa8858','#d1b887','#f5e2b5'],trim:'#edd39b',motif:'plate'},
 di:{name:'Hỗn Nguyên • phù văn',shade:['#302b49','#644b86','#a67bc3','#d4b1e9','#fff0d4'],trim:'#f0c76d',motif:'rune'}
});
const rank=r=>Math.max(0,Math.min(8,Math.floor(Number(r)||0)));
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
const validMaterial=id=>Object.hasOwn(COSTUME_MATERIALS,id);
export function costumeLookFromProfile(profile){
 const skin=characterSkinLook(equippedCharacterSkin(profile));
 if(skin)return skin;
 const body=profile?.equipment?.body;if(!body?.setId)return null;
 const rules=equipmentRules(profile);if(profile?._studioSandbox&&!rules)return null;
 const sets=rules?.sets||STANDARD_ELEMENT_SETS;
 const element=sets[body.setId]?.element||sets[body.setId]?.id;
 if(!validMaterial(element))return null;
 const matching=['head','boots','bracer','belt','ring'].filter(slot=>profile.equipment[slot]?.setId===body.setId);
 return {element,rank:rank(body.rarityIdx),pieces:1+matching.length,head:matching.includes('head'),boots:matching.includes('boots'),bracer:matching.includes('bracer'),belt:matching.includes('belt'),ring:matching.includes('ring')};
}
export function characterSkinLook(id){
 const skin=getCharacterSkin(id);
 return skin?{...costumePreviewLook(skin.element,6),skin:id}:null;
}
export function costumePreviewLook(element,r,pieces=6){
 if(!validMaterial(element))return null;
 return {element,rank:rank(r),pieces,head:pieces>=6,boots:pieces>=4,bracer:pieces>=4,belt:pieces>=2,ring:pieces>=6};
}
const isSkin=(r,g,b)=>r>100&&r>g*1.07&&g>b*1.04&&r-b>18&&g>=r*.55&&b>=g*.67&&r-g<75;
const luma=(r,g,b)=>r*.299+g*.587+b*.114;
const materialFor=look=>getCharacterSkin(look.skin)||COSTUME_MATERIALS[look.element];
// Protect portrait, hair, hands and outlines. Coordinates use each frame's own alpha bounds,
// not the world position: attacks, bobbing, meditation, saddle offsets and X-mirroring stay aligned.
function garmentPixel(id,r,g,b,u,v,pose){
 if(isSkin(r,g,b))return false;
 const lum=luma(r,g,b),sat=Math.max(r,g,b)-Math.min(r,g,b);
 if(lum<36)return false;
 const prone=pose==='prone';
 if(prone){
  if(u>.69||v<.18)return false;
 }else{
  if(v<.51||v>.99)return false;
  // Long hair is behind the shoulder; keep outer strands intact.
  if(v<.68&&(u<.22||u>.88))return false;
 }
 if(id==='hoa_tu')return (r>g*1.18&&r>b*1.17&&sat>23)||(!prone&&v>.76&&lum>52&&lum<150);
 if(id==='thanh_nu')return (g>=b*1.07&&r>=b*1.08&&lum>67)||(!prone&&v>.72&&lum>98);
 if(id==='loi_tu')return lum>52&&(!prone?v>.61||u>.38&&u<.75:true);
 if(id==='bang_nu')return b>=r*.96&&lum>74&&(!prone?v>.64||u>.33&&u<.72:true);
 // Blue clothing and white trim; dark purple/black hair is retained.
 return (b>=r*1.03&&g>=r*.91&&lum>58)||(lum>145&&sat<36);
}
function pattern(m,x,y){
 switch(m){
  case 'fang':return (x%8+y%8===8||x%8-y%8===0)&&y%8<5;
  case 'scale':return ((x+(Math.floor(y/4)%2)*3)%6===0&&y%4<3)||y%4===3&&x%3===1;
  case 'crystal':return Math.abs((x%8)-4)+Math.abs((y%8)-4)===3;
  case 'feather':return (x+y*2)%9===0&&y%7<5;
  case 'plate':return (y%6===0&&x%8!==0)||((x+Math.floor(y/6)*4)%8===0);
  case 'rune':return (x%9===2&&y%7>=1&&y%7<=5)||(y%7===1&&x%9>=2&&x%9<=5)||(y%7===4&&x%9>=2&&x%9<=4);
 }
 return false;
}
// Pure raster transform: never writes back to source or edits global character assets.
export function paintCostumePixels(source,width,height,look,characterId,pose='idle'){
 if(!look||!validMaterial(look.element))return {pixels:source,changed:0};
 const output=new Uint8ClampedArray(source),id=resolveStarterCharacter(characterId).id,material=materialFor(look),rnk=rank(look.rank);
 const palette=material.shade.map(hex),trim=hex(material.trim);
 let l=width,t=height,r=0,b=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){if(source[(y*width+x)*4+3]>=160){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}}
 if(r<=l||b<=t)return {pixels:output,changed:0};
 const bw=r-l+1,bh=b-t+1,prone=pose==='prone';
 let changed=0;const mask=new Uint8Array(width*height);let left=width,right=0,top=height,bottom=0;
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  const i=(y*width+x)*4;if(source[i+3]<160)continue;
  const red=source[i],green=source[i+1],blue=source[i+2],u=(x-l)/bw,v=(y-t)/bh;
  // Head ornament uses the existing silhouette and never paints onto the face.
  const crown=look.head&&!prone&&v<.16&&u>.36&&u<.64&&luma(red,green,blue)>58&&!isSkin(red,green,blue);
  if(!crown&&!garmentPixel(id,red,green,blue,u,v,pose))continue;
  if(!crown){mask[y*width+x]=1;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  const lum=luma(red,green,blue);
  // Five stepped values retain original folds; higher grades are more luminous.
  const q=Math.max(0,Math.min(4,Math.floor((lum-(id==='loi_tu'?33:40))/(id==='loi_tu'?24:44))));
  let col=palette[q].map(n=>clamp(n*(.83+rnk*.025)));
  const gx=Math.floor(u*(prone?42:32)),gy=Math.floor(v*40);
  const glint=rnk>=1&&q>=2&&pattern(material.motif,gx,gy);
  const band=!prone&&((look.belt&&v>.70&&v<.76)||(look.boots&&v>.9&&v<.95)||(look.bracer&&v>.63&&v<.73&&(u<.32||u>.72))||(look.ring&&v>.68&&v<.75&&(u<.24||u>.77)));
  const brocade=rnk>=4&&q>=1&&(glint||band);
  if(rnk>=2&&glint||band&&rnk>=1){
   const mix=brocade?.68:.36;col=col.map((n,j)=>clamp(n*(1-mix)+trim[j]*mix));
  }
  // Rank 6–8: edge embroidery in progressively more rows, not a floating glow.
  if(rnk>=6&&q>=2&&gy>=34&&gy<=34+(rnk-5)&&gx%4!==0)col=trim.map(n=>clamp(n*(.88+(rnk-6)*.06)));
  if(crown)col=trim.map(n=>clamp(n*(.72+rnk*.035)));
  output[i]=col[0];output[i+1]=col[1];output[i+2]=col[2];changed++;
 }
 return {pixels:output,changed,mask,bounds:right>left&&bottom>top?{left,right,top,bottom}:null};
}
// Bounded LRU: 16 MiB of generated frames, no per-tick pixel reads after first use.
// One entry per selected original frame and costume; changing equipment cannot accumulate unbounded textures.
const cache=new Map(),MAX_BYTES=16*1024*1024;let used=0;
const identities=new WeakMap();let serial=0;
export function costumeFrame(img,look,characterId,pose='idle',dir='right'){
 if(!img||!look||!validMaterial(look.element)||typeof document==='undefined')return img;
 const width=img.width||img.naturalWidth,height=img.height||img.naturalHeight;
 if(!width||!height||width*height*4>MAX_BYTES)return img;
 if(!identities.has(img))identities.set(img,++serial);
 const key=[identities.get(img),characterId,pose,dir,look.element,look.skin||'',rank(look.rank),+!!look.head,+!!look.boots,+!!look.bracer,+!!look.belt,+!!look.ring].join(':');
 if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);return v.canvas;}
 try{
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const g=canvas.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(img,0,0,width,height);
  const data=g.getImageData(0,0,width,height),paint=paintCostumePixels(data.data,width,height,look,characterId,pose);
  if(!paint.changed)return img;
  const cut=applyCostumeCut(data.data,paint.pixels,paint.mask,width,height,paint.bounds,look,materialFor(look),pose,dir);
  data.data.set(cut.pixels);g.putImageData(data,0,0);
  const bytes=width*height*4;while(used+bytes>MAX_BYTES&&cache.size){const k=cache.keys().next().value;used-=cache.get(k).bytes;cache.delete(k);}
  cache.set(key,{canvas,bytes});used+=bytes;return canvas;
 }catch{return img;}
}
export function costumeCacheInfo(){return {entries:cache.size,bytes:used,maxBytes:MAX_BYTES};}
