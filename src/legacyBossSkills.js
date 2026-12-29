import {spiritBossCast} from './spiritCombat.js';
// Each legacy boss uses a distinct elemental palette and two alternating patterns.
// Damage still uses the existing cast power, hit check and cooldown; overlaps never stack.
export const BOSS_SKILL_STYLES={
 marsh_thien_thoa_trach_quan:['Thủy Long Trấn Hải','#72e8ff','wave','orbit'],
 echo_am_vang_thach_khoi:['Thạch Âm Chấn Địa','#7fcaff','cross','thunder'],
 ink_tram_mac_huyen_tuong:['Mặc Linh Phệ Tâm','#ca9cff','orbit','cross'],
 mine_kim_sa_thach_vuong:['Kim Sa Thiên Trảm','#ffd28b','cross','wave'],
 gorge_phan_trieu_ha_ba:['Nghịch Triều Long Nộ','#9bf7e8','wave','thunder'],
 heart_thuy_phu_tuong_quan:['Huyết San Hô Trận','#ff829d','petals','cross'],
 frost_han_nguyet_vuong:['Hàn Nguyệt Băng Vực','#c0eeff','petals','wave'],
 ember_xich_viem_vuong:['Xích Viêm Hỏa Ngục','#ff9256','thunder','orbit'],
 demon_huyet_sa_ma_tuong:['Huyết Sa Vạn Trảm','#ff6478','cross','orbit'],
 demon_u_minh_ma_quan:['U Minh Hồn Kiếp','#cc90ff','orbit','thunder']
};
export function legacyBossCast(zone,e,target,base){
 const entry=BOSS_SKILL_STYLES[e.customAssetKey];if(!entry)return base;
 const [name,color,a,b]=entry,phase=e.phase===2;
 const next=e.legacyCastIndex=(e.legacyCastIndex||0)+1;
 const style={name:next%2?name:name+' · Liên Kích',color,radius:phase?46:38,pattern:next%2?a:b};
 // Retain the existing damage scalar; cap pattern intensity in early maps.
 const cast=spiritBossCast({...zone,bossCast:style},e,target,base);
 if(!phase)cast.zones=cast.zones.slice(0,3);
 cast.legacyBoss=true;return cast;
}
