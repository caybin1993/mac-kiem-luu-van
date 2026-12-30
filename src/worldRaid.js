// Tranh đoạt Boss local: không lưu hồ sơ, không phát thưởng thật.
export const RAID_POOL=Object.freeze({nguyenBao:12000,iron:36,sand:18});
export const RAID_TEAMS=Object.freeze({player:'Đội của bạn',jade:'Thanh Ngọc',crimson:'Xích Vân'});
const defs=[
 ['river','Phụ Giang Huyền Ngoan',null,'#7bdfe9','Thủy Triều Trấn Hải','Huyền Ngoan Hộ Hải','Nghịch Lưu Diệt Thế','wave','cross','petals','Thủy linh','wolf'],
 ['gold','Kim Sa Thạch Vương','mine_kim_sa_thach_vuong','#ffd28b','Kim Sa Địa Liệt','Thiên Thạch Hộ Giáp','Vạn Kim Băng Ngục','cross','orbit','thunder','Thạch vệ','wolf'],
 ['ice','Hàn Nguyệt Lang Vương','frost_han_nguyet_vuong','#c0eeff','Hàn Nguyệt Băng Nha','Băng Vực Phong Ấn','Cực Hàn Tuyết Kiếp','petals','wave','orbit','Băng linh','wolf'],
 ['fire','Xích Viêm Nham Vương','ember_xich_viem_vuong','#ff9256','Xích Viêm Địa Hỏa','Nham Giáp Hỏa Trận','Hỏa Thiên Diệt Địa','thunder','cross','orbit','Hỏa linh','wolf'],
 ['ink','Trầm Mặc Huyền Tướng','ink_tram_mac_huyen_tuong','#ca9cff','Mặc Linh Phệ Tâm','Thất Tinh Mặc Trận','Vạn Ảnh Trầm Luân','orbit','petals','cross','Mặc linh','skeleton'],
 ['demon','U Minh Ma Quân','demon_u_minh_ma_quan','#d596ff','U Minh Đoạt Hồn','Ma Giới Hộ Trận','Cửu U Hồn Kiếp','cross','thunder','orbit','Ma linh','skeleton']
];
export const RAID_BOSSES=Object.freeze(Object.fromEntries(defs.map(([id,name,asset,color,skill1,skill2,skill3,pattern1,pattern2,pattern3,addName,kind])=>[id,Object.freeze({id,name,asset,color,skill1,skill2,skill3,pattern1,pattern2,pattern3,addName,kind,adds:2,reinforce:1,addHp:.055,guardReduction:.5})])));
export const RAID_ACTORS=Object.freeze([['player','player','Bạn'],['tank','player','Hộ Pháp'],['damage','player','Kiếm Tu'],['healer','player','Dược Sư'],['jade','jade','Thanh Ngọc · AI'],['crimson','crimson','Xích Vân · AI']]);
const clean=n=>Number.isFinite(n)?Math.max(0,Math.round(n)):0;
const scoreSort=(a,b)=>b.score-a.score||b.damage-a.damage||a.id.localeCompare(b.id);
export function createRaidLedger(maxHp,name='Bạn'){
 maxHp=clean(maxHp);if(!maxHp)throw Error('HP Boss không hợp lệ');
 const entries=Object.fromEntries(RAID_ACTORS.map(([id,team,n])=>[id,{id,team,name:id==='player'?String(name):n,damage:0,adds:0,healed:0,tanked:0}]));
 return {maxHp,remaining:maxHp,entries,status:'active',result:null};
}
export function recordRaid(l,id,kind,value){
 if(l?.status!=='active'||!Object.hasOwn(l.entries,id)||!['damage','adds','healed','tanked'].includes(kind))return 0;
 const a=l.entries[id];let n=clean(value);if(kind==='damage'){n=Math.min(n,l.remaining);l.remaining-=n;}else n=Math.min(n,Math.max(0,l.maxHp-a[kind]));a[kind]+=n;return n;
}
export function raidBoard(l){
 const members=Object.values(l.entries).map(a=>{const score=a.damage+Math.min(Math.floor(l.maxHp*.08),Math.floor(a.adds*.3))+Math.min(Math.floor(l.maxHp*.08),Math.floor(a.healed*.45+a.tanked*.18));return {...a,score,eligible:score>=Math.max(1,Math.ceil(l.maxHp*.01))};}).sort((a,b)=>b.damage-a.damage||scoreSort(a,b));
 const teams=Object.entries(RAID_TEAMS).map(([id,name])=>{const a=members.filter(m=>m.team===id);return {id,name,damage:a.reduce((s,m)=>s+m.damage,0),score:a.filter(m=>m.eligible).reduce((s,m)=>s+m.score,0),eligible:a.filter(m=>m.eligible).length};}).sort(scoreSort);
 return {members,teams,totalDamage:l.maxHp-l.remaining};
}
function split(total,weights){
 const sum=weights.reduce((s,a)=>s+a.weight,0),out=Object.create(null);if(!sum||!total)return out;
 const fractions=weights.map(a=>{const exact=total*a.weight/sum,base=Math.floor(exact);out[a.id]=base;return {id:a.id,rest:exact-base};}).sort((a,b)=>b.rest-a.rest||a.id.localeCompare(b.id));
 const left=total-Object.values(out).reduce((s,n)=>s+n,0);for(let i=0;i<left;i++)out[fractions[i%fractions.length].id]++;return out;
}
export function finalizeRaid(l,reason='victory'){
 if(l.result)return l.result;const won=reason==='victory'&&l.remaining===0;l.status=won?'victory':reason==='victory'?'abandoned':reason;
 const board=raidBoard(l),teams=board.teams.filter(t=>t.score>0),members=board.members.filter(m=>m.eligible),rewards=Object.create(null);
 if(won){for(const m of members)rewards[m.id]={};for(const [item,total] of Object.entries(RAID_POOL)){
  const shares=split(total,teams.map(t=>({id:t.id,weight:t.score})));
  for(const t of teams){const group=members.filter(m=>m.team===t.id),allocation=split(shares[t.id]||0,group.map(m=>({id:m.id,weight:.4/group.length+.6*m.score/t.score})));for(const m of group)rewards[m.id][item]=allocation[m.id]||0;}
 }}
 return l.result={...board,status:l.status,winner:won&&teams.length?teams[0].id:null,rewards};
}
export function attachRaid(world,id,st){
 if(world.profile?._studioSandbox!==true||world.trial?.mode!=='worldboss'||!Object.hasOwn(RAID_BOSSES,id))return false;
 const boss=world.enemies.find(e=>e.boss&&!e.dead);if(!boss||!st?.atk)return false;
 const spec=RAID_BOSSES[id];Object.assign(boss,{name:spec.name,customAssetKey:spec.asset||undefined,maxHp:Math.max(9000,Math.round(st.atk*85)),xp:0,jade:0,_encounter:null,phase:1});boss.hp=boss.maxHp;
 world.trial.worldRaid={spec,ledger:createRaidLedger(boss.maxHp,world.profile.name),bossId:boss.id};world.trial.timer=180;world._worldRaidResult=null;return true;
}
export function logRaidDamage(world,e,source,before){const r=world.trial?.worldRaid;if(!r)return;const id=source.startsWith('encounterAlly:')?source.slice('encounterAlly:'.length):source==='encounterAlly'?null:'player';if(!id)return;const damage=Math.max(0,before-Math.max(0,e.hp));if(e.id===r.bossId)recordRaid(r.ledger,id,'damage',damage);else if(e.encounterAdd===r.bossId)recordRaid(r.ledger,id,'adds',damage);}
export function finishRaid(world,reason){const r=world.trial?.worldRaid;if(!r)return null;return world._worldRaidResult={...finalizeRaid(r.ledger,reason),bossName:r.spec.name};}
export function raidReport(world){const r=world.trial?.worldRaid;if(r)return {...raidBoard(r.ledger),status:r.ledger.status,bossName:r.spec.name,hp:r.ledger.remaining,maxHp:r.ledger.maxHp,seconds:Math.max(0,Math.ceil(world.trial.timer))};return world._worldRaidResult||null;}
