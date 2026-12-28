import {drawPetSprite} from './petSprites.js';
import {petPose} from './petMotion.js';
import {normalizePetLife,petIsDown} from './petCombatConfig.js';
import {tickPetCombat,petCombatStatus} from './petCombat.js';
// Additive progression; all legacy save IDs remain intact.
export const PETS=[
 {id:'jadeFox',name:'Thanh Linh Hồ',realm:2,cost:120,color:'#66d6ab',shape:'fox',bonus:'Công kích',atk:.018,hp:0,crit:0},
 {id:'frostCrane',name:'Hàn Nguyệt Hạc',realm:5,cost:260,color:'#a5e3ff',shape:'crane',bonus:'Bạo kích',atk:.009,hp:0,crit:.8},
 {id:'emberKirin',name:'Xích Ngọc Kỳ Lân',realm:8,cost:520,color:'#ec9162',shape:'kirin',bonus:'Sinh lực',atk:.007,hp:.025,crit:0}
];
export const BLOODLINES=[
 {id:'azure',name:'Thanh Lân Huyết Mạch',realm:3,color:'#74e0a8',desc:'Công +2% mỗi tầng',atk:.02,hp:0,def:0},
 {id:'phoenix',name:'Xích Hoàng Huyết Mạch',realm:6,color:'#f0a16d',desc:'Sinh lực +3% mỗi tầng',atk:0,hp:.03,def:0},
 {id:'turtle',name:'Huyền Vũ Huyết Mạch',realm:8,color:'#a5b5ee',desc:'Phòng thủ +3% mỗi tầng',atk:0,hp:0,def:.03}
];
export const TALENTS=[
 {id:'strike',name:'Kiếm Tâm',max:5,desc:'Công kích +2% mỗi điểm',atk:.02},
 {id:'vigor',name:'Đạo Thể',max:5,desc:'Sinh lực +3% mỗi điểm',hp:.03},
 {id:'armor',name:'Hộ Mạch',max:5,desc:'Phòng thủ +3% mỗi điểm',def:.03},
 {id:'focus',name:'Ngưng Thần',max:5,desc:'Sát thương kỹ năng +2% mỗi điểm',skill:.02},
 {id:'swift',name:'Vân Bộ',max:5,desc:'Tốc chạy +3 mỗi điểm',spd:3}
];
export const ADVANCED_RECIPES=[
 {id:'hpPotBig',name:'Hồi Xuân Đan · Đại',desc:'Hồi phục 75% sinh lực (theo hệ Tự Hồi)',costHerb:{herb4:2,herb1:2},costJade:24,successRate:.9,realm:5},
 {id:'mpPotBig',name:'Hồi Linh Đan · Đại',desc:'Hồi phục 85% linh lực (theo hệ Tự Hồi)',costHerb:{herb4:1,herb5:1},costJade:24,successRate:.9,realm:5},
 {id:'celestialPill',name:'Tinh Hà Tụ Đạo Đan',desc:'Nhận 6.000 Tu Vi',costHerb:{herb5:2,herb6:2},costJade:65,successRate:.8,realm:8},
 {id:'guardTalisman',name:'Huyền Giáp Linh Phù',desc:'Giảm 25% sát thương nhận trong 20 giây',costHerb:{herb4:1,sand:2},costJade:35,successRate:1,realm:4},
 {id:'strikeTalisman',name:'Thiên Lôi Linh Phù',desc:'Tăng 20% công kích trong 20 giây',costHerb:{herb5:1,sand:2},costJade:40,successRate:1,realm:6},
 {id:'mendTalisman',name:'Thanh Mộc Hồi Sinh Phù',desc:'Hồi 40% HP và MP ngay lập tức',costHerb:{herb6:1,sand:1},costJade:38,successRate:1,realm:8}
];
export const ADVANCED_ITEM_NAMES={herb1:'Thanh Lộ Thảo',herb2:'Tử Linh Hoa',herb3:'Cửu Diệp Liên',herb4:'Hàn Băng Quả',herb5:'Hỏa Diệm Chi',herb6:'Tinh Thần Đạo Quả',sand:'Minh Văn Sa',iron:'Huyền Thiết'};
const clamp=(n,max)=>Math.max(0,Math.min(max,Math.floor(Number(n)||0)));
export function normalizeDepth(p){
 const d=p.depth&&typeof p.depth==='object'?p.depth:(p.depth={});
 d.pets=d.pets&&typeof d.pets==='object'?d.pets:{};
 for(const pet of PETS)if(d.pets[pet.id]){
  let entry=d.pets[pet.id]; if(typeof entry!=='object')entry=d.pets[pet.id]={level:1,xp:0};
  entry.level=Math.max(1,clamp(entry.level,10));entry.xp=clamp(entry.xp,999999);
  normalizePetLife(entry,pet.id);
 }
 if(!PETS.some(x=>x.id===d.activePet&&d.pets[x.id]))d.activePet=null;
 d.bloodlines=d.bloodlines&&typeof d.bloodlines==='object'?d.bloodlines:{};
 for(const b of BLOODLINES)d.bloodlines[b.id]=clamp(d.bloodlines[b.id],5);
 if(!BLOODLINES.some(x=>x.id===d.activeBlood&&d.bloodlines[x.id]))d.activeBlood=null;
 d.talents=d.talents&&typeof d.talents==='object'?d.talents:{};
 for(const t of TALENTS)d.talents[t.id]=clamp(d.talents[t.id],t.max);
 d.dungeonClears=d.dungeonClears&&typeof d.dungeonClears==='object'?d.dungeonClears:{};
 return d;
}
const ok=msg=>({ok:true,msg}),fail=msg=>({ok:false,msg});
function spend(p,cost,item=null,count=0){
 if(p.jade<cost || (item&&(p.items?.[item]||0)<count))return false;
 p.jade-=cost;if(item)p.items[item]-=count;return true;
}
export function selectPet(p,id){
 const a=PETS.find(x=>x.id===id),d=normalizeDepth(p);if(!a)return fail('Linh sủng không hợp lệ.');
 if(d.activePet===id){d.activePet=null;return ok('Đã cho Linh Sủng nghỉ.');}
 if(!d.pets[id]){
  if(p.realmIdx<a.realm)return fail('Chưa đủ cảnh giới.');
  if(!spend(p,a.cost))return fail('Không đủ Linh Ngọc.');
  d.pets[id]={level:1,xp:0,hpRatio:1,reviveAt:0};
 }
 d.activePet=id;return ok(petIsDown(p,id)?a.name+' đang chờ hồi sinh.':'Đã triệu hồi '+a.name);
}
export function petExperience(p,boss=false){
 const d=normalizeDepth(p),pet=d.pets[d.activePet];if(!pet||pet.level>=10||petIsDown(p))return false;
 pet.xp+=boss?15:1;let leveled=false;
 while(pet.level<10&&pet.xp>=pet.level*25){pet.xp-=pet.level*25;pet.level++;leveled=true;}
 return leveled;
}
export function awakenBlood(p,id){
 const a=BLOODLINES.find(x=>x.id===id),d=normalizeDepth(p);if(!a)return fail('Huyết mạch không hợp lệ.');
 if(!d.bloodlines[id]){
  if(p.realmIdx<a.realm)return fail('Chưa đủ cảnh giới.');
  if(!spend(p,160,'herb3',2))return fail('Cần 160 Ngọc và 2 Cửu Diệp Liên.');
  d.bloodlines[id]=1;
 }
 d.activeBlood=id;return ok('Đã kích hoạt '+a.name);
}
export function levelBlood(p,id){
 const d=normalizeDepth(p),b=BLOODLINES.find(x=>x.id===id),lv=d.bloodlines[id]||0;
 if(!b||!lv||lv>=5)return fail('Chưa thức tỉnh hoặc đã đạt tối đa.');
 if(p.realmIdx<b.realm+lv)return fail('Cần cảnh giới cao hơn.');
 if(!spend(p,120*lv,'herb'+Math.min(6,lv+3),lv))return fail('Thiếu Ngọc hoặc linh thảo.');
 d.bloodlines[id]++;return ok(b.name+' tầng '+d.bloodlines[id]);
}
export function talentPoints(p){
 const d=normalizeDepth(p);return Math.max(0,Math.min(28,(p.realmIdx||0)*2)-TALENTS.reduce((s,t)=>s+d.talents[t.id],0));
}
export function levelTalent(p,id){
 const d=normalizeDepth(p),t=TALENTS.find(x=>x.id===id);
 if(!t||d.talents[id]>=t.max||talentPoints(p)<1)return fail('Không đủ điểm hoặc đã đạt tối đa.');
 d.talents[id]++;return ok(t.name+' cấp '+d.talents[id]);
}
export function resetTalents(p){const d=normalizeDepth(p);if(!spend(p,80))return fail('Cần 80 Linh Ngọc.');for(const t of TALENTS)d.talents[t.id]=0;return ok('Đã hoàn lại điểm Thiên Phú.');}
export function depthBonuses(p){
 const d=normalizeDepth(p),a=PETS.find(x=>x.id===d.activePet),b=BLOODLINES.find(x=>x.id===d.activeBlood);
 const result={atk:0,hp:0,def:0,crit:0,skill:0,spd:0};
 if(a){const l=d.pets[a.id].level;result.atk+=a.atk*l;result.hp+=a.hp*l;result.crit+=a.crit*l;}
 if(b){const l=d.bloodlines[b.id];result.atk+=b.atk*l;result.hp+=b.hp*l;result.def+=b.def*l;}
 for(const t of TALENTS)for(const k of Object.keys(result))result[k]+=(t[k]||0)*d.talents[t.id];
 return result;
}
export function useDepthItem(p,id,world,st){
 if(!['celestialPill','guardTalisman','strikeTalisman','mendTalisman','hpPotBig','mpPotBig'].includes(id))return null;
 if((p.items[id]||0)<1)return fail('Đã hết vật phẩm.');
 if(id==='celestialPill'){p.items[id]--;p.xp+=6000;return ok('+6.000 Tu Vi');}
 if(!world?.player||world.arenaMatch)return fail('Không dùng được trong Lôi Đài.');
 if(id==='guardTalisman'){if(world._guardTalisman>0)return fail('Linh Phù đang hiệu lực.');world._guardTalisman=20;}
 if(id==='strikeTalisman'){if(world._strikeTalisman>0)return fail('Linh Phù đang hiệu lực.');world._strikeTalisman=20;}
 if(id==='mendTalisman'||id==='hpPotBig')world.player.hp=Math.min(st.maxHp,world.player.hp+Math.round(st.maxHp*(id==='hpPotBig'?.75:.4)));
 if(id==='mendTalisman'||id==='mpPotBig')world.player.mp=Math.min(st.maxMp,world.player.mp+Math.round(st.maxMp*(id==='mpPotBig'?.85:.4)));
 p.items[id]--;return ok('Đã sử dụng '+(ADVANCED_RECIPES.find(x=>x.id===id)?.name||'Đan dược'));
}
export function tickPet(w,st,dt,options){return tickPetCombat(w,st,dt,options);}
function drawPetHealth(ctx,w,a,pose){
 const info=petCombatStatus(w,a.id);if(!info||info.waiting)return;
 const x=Math.round(pose.x),y=Math.round(pose.y-73),width=44,ratio=info.ratio;
 ctx.save();ctx.fillStyle='#102320e6';ctx.fillRect(x-width/2-1,y-1,width+2,6);
 ctx.fillStyle=ratio>.5?'#6ed7a1':ratio>.25?'#efc36a':'#ef7772';ctx.fillRect(x-width/2,y,width*ratio,4);
 ctx.strokeStyle='#d5c59b88';ctx.lineWidth=.6;ctx.strokeRect(x-width/2-1,y-1,width+2,6);
 ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.lineWidth=2;ctx.strokeStyle='#142423';ctx.strokeText('Lv.'+info.level,x,y-3);ctx.fillStyle=a.color;ctx.fillText('Lv.'+info.level,x,y-3);
 ctx.restore();
}
// Sprite pixel art; giữ hình dự phòng khi tài nguyên chưa tải xong.
export function drawPet(ctx,w,pose=petPose(w)){
 const a=PETS.find(x=>x.id===w.profile.depth?.activePet);if(!a)return;
 if(!pose||petIsDown(w.profile,a.id))return;
 if(drawPetSprite(ctx,w,a,pose)){drawPetHealth(ctx,w,a,pose);return;}
 const x=Math.round(pose.x),y=Math.round(pose.y);
 ctx.save();ctx.translate(x,y);ctx.scale(pose.direction==='left'?-1:1,1);
 const px=(x,y,ww,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(x*2,y*2,ww*2,hh*2);};
 px(-6,-6,10,5,'#352d3c');px(-5,-5,8,3,a.color);px(2,-8,5,5,'#352d3c');px(3,-7,3,3,a.color);px(5,-6,1,1,'#fff4c8');
 if(a.shape==='crane'){px(-7,-9,5,3,'#352d3c');px(-6,-8,4,2,'#def6ff');px(-8,-4,3,2,a.color);px(7,-6,2,1,'#ecc77c');}
 else {px(2,-10,2,3,'#352d3c');px(5,-10,2,3,'#352d3c');px(3,-9,1,2,a.color);px(-9,-7,4,3,'#352d3c');px(-8,-6,3,1,a.color);if(a.shape==='kirin')px(4,-12,1,3,'#fbe0a1');}
 px(-4,-2,2,2,'#352d3c');px(1,-2,2,2,'#352d3c');ctx.restore();drawPetHealth(ctx,w,a,pose);
}
export const DUNGEON_MODES={
 normal:{name:'Thường',realm:0,hp:1,atk:1,reward:1,timer:150},
 elite:{name:'Tinh Anh',realm:5,hp:1.65,atk:1.25,reward:2,timer:185},
 nightmare:{name:'Huyền Cảnh',realm:10,hp:2.35,atk:1.55,reward:3,timer:220}
};
