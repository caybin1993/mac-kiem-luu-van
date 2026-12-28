// Cấu hình chiến đấu linh sủng. Tỉ lệ dựa trên chỉ số đã STAT_SCALE của chủ nhân.
const skill=(id,name,style,range,cd,wind,power,scale,extra={})=>Object.freeze({id,name,style,range,cd,wind,power,scale,...extra});
export const PET_COMBAT=Object.freeze({
 jadeFox:Object.freeze({name:'Thanh Linh Hồ',element:'moc',color:'#80e9bf',light:'#e9fff3',hp:.50,hpGrowth:.022,guard:.90,revive:30,skills:Object.freeze([
  skill('jadeClaw','Thanh Hồ Trảo','claw',76,3,.34,.22,.035,{desc:'Ba vệt trảo ngọc, đơn mục tiêu.'}),
  skill('jadeOrb','Linh Diễm Phi Châu','orb',162,6,.56,.31,.04,{desc:'Linh châu bay tới yêu thú.'}),
  skill('jadeLotus','Tam Vĩ Thanh Liên','lotus',134,10,.78,.43,.04,{radius:65,maxTargets:3,desc:'Liên trận mộc linh, tối đa 3 mục tiêu.'})
 ])}),
 frostCrane:Object.freeze({name:'Hàn Nguyệt Hạc',element:'thuy',color:'#8ddfff',light:'#edfcff',hp:.46,hpGrowth:.022,guard:.94,revive:35,skills:Object.freeze([
  skill('frostFeather','Băng Vũ Trảm','feather',112,3,.39,.23,.035,{desc:'Vỗ cánh chém bằng băng vũ.'}),
  skill('frostArrow','Hàn Nguyệt Tiễn','iceArrow',174,6.5,.60,.32,.04,{slow:1.2,desc:'Băng tiễn xuyên tới mục tiêu, làm chậm.'}),
  skill('frostArray','Thiên Hạc Băng Trận','iceArray',138,11,.84,.42,.04,{radius:70,maxTargets:3,slow:1.5,desc:'Băng trận làm chậm tối đa 3 yêu thú.'})
 ])}),
 emberKirin:Object.freeze({name:'Xích Ngọc Kỳ Lân',element:'hoa',color:'#ffad6b',light:'#ffe6a1',hp:.67,hpGrowth:.026,guard:.78,revive:45,skills:Object.freeze([
  skill('emberRush','Xích Lân Xung','rush',82,3.2,.42,.25,.035,{desc:'Lao tới bằng sừng và linh hỏa.'}),
  skill('emberBreath','Phần Diễm Long Tức','breath',148,6.5,.63,.34,.04,{desc:'Thổ tức hỏa linh vào mục tiêu.'}),
  skill('emberQuake','Kỳ Lân Chấn Địa','quake',82,11,.86,.45,.04,{radius:74,maxTargets:3,desc:'Dậm chân phát nổ hỏa trận, tối đa 3 yêu thú.'})
 ])})
});
export const PET_SHARED_GAP=2.6;
export const PET_LEASH=215;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function normalizePetLife(entry,id,now=Date.now()){
 const config=PET_COMBAT[id];if(!entry||!config)return entry;
 const ratio=Number(entry.hpRatio),at=Number(entry.reviveAt);
 entry.hpRatio=Number.isFinite(ratio)?clamp(ratio,0,1):1;
 entry.reviveAt=Number.isFinite(at)&&at>0?Math.min(Math.floor(at),now+config.revive*1000):0;
 // Dữ liệu cũ chưa có HP sẽ bắt đầu đầy máu. Trạng thái chết không thể hồi nhờ chuyển thú.
 if(entry.reviveAt>0)entry.hpRatio=0;
 if(entry.hpRatio===0&&!entry.reviveAt)entry.reviveAt=now+config.revive*1000;
 return entry;
}
export function petIsDown(profile,id=profile?.depth?.activePet){
 const e=profile?.depth?.pets?.[id];
 return !!e&&(e.hpRatio===0||Number(e.reviveAt)>0);
}
export function petMaxHp(id,level,ownerHp){
 const c=PET_COMBAT[id];return c?Math.max(1,Math.round((Number(ownerHp)||1)*(c.hp+c.hpGrowth*(clamp(Number(level)||1,1,10)-1)))):0;
}
export function petLife(profile,id,now=Date.now(),ownerHp=0){
 const entry=profile?.depth?.pets?.[id],c=PET_COMBAT[id];if(!entry||!c)return null;
 const reviveAt=Number(entry.reviveAt)||0,waiting=reviveAt>now;
 const ratio=waiting?0:reviveAt>0?1:clamp(Number.isFinite(entry.hpRatio)?entry.hpRatio:1,0,1);
 const maxHp=ownerHp>0?petMaxHp(id,entry.level,ownerHp):0;
 return {id,name:c.name,level:entry.level,ratio,maxHp,hp:Math.round(maxHp*ratio),waiting,seconds:waiting?Math.ceil((reviveAt-now)/1000):0,revive:c.revive};
}
