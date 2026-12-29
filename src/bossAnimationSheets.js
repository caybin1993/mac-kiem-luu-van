// Authored boss sprites: 3 columns, six rows, with a shared ground anchor.
// The default art is visual-only: combat timing, hitboxes and persistence stay unchanged.
export const BOSS_ANIMATION_NAMES=Object.freeze({
 marsh_thien_thoa_trach_quan:'Thiên Thoa Trạch Quân',
 echo_am_vang_thach_khoi:'Âm Vang Thạch Hùng',
 ink_tram_mac_huyen_tuong:'Trầm Mặc Huyền Tướng',
 mine_kim_sa_thach_vuong:'Kim Sa Thạch Vương',
 gorge_phan_trieu_ha_ba:'Phản Triều Hà Bá',
 heart_thuy_phu_tuong_quan:'Thủy Phủ Tướng Quân',
 frost_han_nguyet_vuong:'Hàn Nguyệt Lang Vương',
 ember_xich_viem_vuong:'Xích Viêm Nham Vương',
 demon_huyet_sa_ma_tuong:'Huyết Sa Ma Tướng',
 demon_u_minh_ma_quan:'U Minh Ma Quân'
});
export const BOSS_CELL=128;
export const BOSS_CLIPS=Object.freeze({idle:{frames:[0],fps:4,loop:true},move:{frames:[3,4,5,4],fps:8,loop:true},attack:{frames:[6,7,8],fps:11,loop:false},cast:{frames:[9,10,11],fps:5,loop:false},hurt:{frames:[12,13,14],fps:18,loop:false},death:{frames:[15,16,17],fps:5,loop:false},spawn:{frames:[0],fps:4,loop:false}});
export function bossAnimationSpec(key){
 if(!Object.hasOwn(BOSS_ANIMATION_NAMES,key))return null;
 return {id:'preset:'+key,name:BOSS_ANIMATION_NAMES[key],asset:'assets/monsters/boss-anim/'+key+'.png',cols:3,rows:6,anchorX:.5,anchorY:.65,facing:'right',clips:Object.fromEntries(Object.entries(BOSS_CLIPS).map(([k,v])=>[k,{...v,frames:[...v.frames]}]))};
}
const clamp=v=>Math.max(0,Math.min(.999999,v));
export function bossAnimationFrame(e,time=0){
 let clip='idle',progress=0;
 if(e.dead){clip='death';progress=1-(e.deathAnim||0)/.7;}
 else if(e.cast){clip='cast';progress=1-e.cast.left/Math.max(.001,e.cast.total);}
 else if(e.attackAnim>0){clip='attack';progress=1-e.attackAnim/.28;}
 else if(e.hitFlash>0){clip='hurt';progress=1-e.hitFlash/.16;}
 else if(e.moving){clip='move';progress=((Math.max(0,e.walkAnim??time*2.5)*3.2)%4)/4;}
 const frames=BOSS_CLIPS[clip].frames;
 return {clip,index:frames[Math.floor(clamp(Number.isFinite(progress)?progress:0)*frames.length)],progress:clamp(progress)};
}
const images=new Map();
function getImage(key){
 const spec=bossAnimationSpec(key);if(!spec||typeof Image==='undefined')return null;
 if(!images.has(key)){const i=new Image();i.src=`${typeof location!=='undefined'&&location.pathname?.includes('/studio/')?'../':''}${spec.asset}`;images.set(key,i);}
 const i=images.get(key);return i.complete&&i.naturalWidth>0?i:null;
}
export function drawBossSheet(ctx,key,e,time,height){
 const i=getImage(key);if(!i)return false;
 const {clip,index,progress}=bossAnimationFrame(e,time);
 const sw=i.naturalWidth/3,sh=i.naturalHeight/6;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.scale(e.facing<0?-1:1,1);
 if(clip==='death')ctx.globalAlpha=(ctx.globalAlpha??1)*(1-Math.max(0,progress-.72)/.28*.85);
 if(e.phase===2&&clip!=='death')ctx.filter='saturate(1.15)';
 ctx.drawImage(i,index%3*sw,Math.floor(index/3)*sh,sw,sh,-height/2,-height*.65,height,height);
 ctx.restore();return true;
}
