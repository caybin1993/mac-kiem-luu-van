// Studio-only territorial battles. No character save, network or online reward access.
import {SECTS} from './sect.js';
import {RAID_EVENT_DEFS} from './raidCalendar.js';
import {WEAPONS} from './data.js';
import {guildBattleContext,guildApplyBattle} from './guildStudio.js';
export const SECT_WAR_KEY='mklv_studio_sect_war_v1';
export const TERRITORIES=Object.freeze(RAID_EVENT_DEFS.map(x=>Object.freeze({...x})));
export const SECT_GUARDIANS=Object.freeze(Object.fromEntries(SECTS.map((s,i)=>[s.id,TERRITORIES[[4,0,1,2,5,3][i]]])));
export const SECT_TREASURES=Object.freeze([
 {id:'iron',name:'Túi Huyền Thiết',amount:10,merit:15,vault:10,cap:3},
 {id:'sand',name:'Túi Minh Văn Sa',amount:6,merit:15,vault:10,cap:3},
 {id:'manual',name:'Phiếu Bí Tịch',amount:1,merit:30,vault:20,cap:2},
 {id:'gear',name:'Phiếu trang bị Ngũ Hành',amount:1,merit:50,vault:35,cap:1}
]);
const teams=['player','jade','crimson'],sect=id=>SECTS.find(s=>s.id===id),day=now=>new Date(now+25200000).toISOString().slice(0,10);
export const sectName=id=>sect(id)?.name||'Vô chủ';
export function newSectWar(){return {version:1,selected:SECTS[0].id,owners:{},active:null,results:{},attempts:{},seq:0,factions:Object.fromEntries(SECTS.map(s=>[s.id,{merit:0,vault:0,members:{},inventory:{},purchases:{}}]))};}
export function readSectWar(storage){try{const s=JSON.parse(storage.getItem(SECT_WAR_KEY)||'null');if(s?.version===1&&sect(s.selected)&&s.owners&&s.results&&s.attempts&&Number.isInteger(s.seq)&&SECTS.every(x=>s.factions?.[x.id]?.members&&s.factions[x.id].inventory&&s.factions[x.id].purchases))return s;}catch{}return newSectWar();}
export function writeSectWar(storage,s){try{storage.setItem(SECT_WAR_KEY,JSON.stringify(s));return true;}catch{return false;}}
export function selectSectWar(s,id){if(s.active||s.hqDefense||s.guildContest||!sect(id))return false;s.selected=id;return true;}
export function sectAttemptsLeft(s,mode,now=Date.now()){return Math.max(0,(mode==='war'?2:3)-(s.attempts[day(now)+'/'+mode]||0));}
export function beginSectBattle(s,mode,territory,realm,weapon,now=Date.now()){
 if(s.active||s.hqDefense||s.guildContest||!['war','boss'].includes(mode)||!sect(s.selected)||!sectAttemptsLeft(s,mode,now)||!Object.hasOwn(WEAPONS,weapon))return null;
 const d=mode==='war'?TERRITORIES.find(t=>t.id===territory):SECT_GUARDIANS[s.selected];if(!d||!Number.isInteger(realm)||realm<d.minRealm||realm>14)return null;
 const next=SECTS.filter(a=>a.id!==s.selected),owner=s.owners[d.id],rivals=[...new Set([...(owner&&owner!==s.selected&&sect(owner)?[owner]:[]),...next.map(a=>a.id)])];
 const key=day(now)+'/'+mode;s.attempts[key]=(s.attempts[key]||0)+1;
 return s.active={id:'sect-'+day(now)+'-'+(++s.seq),mode,territory:d.id,boss:d.boss,map:d.map,realm,weapon,sect:s.selected,factions:{player:s.selected,jade:rivals[0],crimson:rivals[1]}};
}
export function beginGuildBattle(s,purpose,territory,realm,weapon,now=Date.now()){
 const g=guildBattleContext(s,purpose,territory);if(!g)return null;const previous=s.selected;s.selected=g.school;
 const a=beginSectBattle(s,purpose==='boss'?'boss':'war',territory,realm,weapon,now);if(!a){s.selected=previous;return null;}a.guild=g;return a;
}
export function abandonSectBattle(s){if(!s.active)return false;const a=s.active;const result={...a,status:'abandoned',merit:0,vault:0,winner:null};guildApplyBattle(s,a,result,{members:[]});s.results[a.id]=result;s.active=null;return true;}
// 60% combat contribution + 40% uncontested control. A faction must actually hold the flag.
export function sectRanking(report,control){const rows=teams.map(id=>({id,combat:Math.max(0,report.teams?.find(t=>t.id===id)?.score||0),control:Math.max(0,control?.[id]||0)}));const c=rows.reduce((n,t)=>n+t.combat,0)||1,h=rows.reduce((n,t)=>n+t.control,0)||1;return rows.map(t=>({...t,score:60*t.combat/c+40*t.control/h})).sort((a,b)=>b.score-a.score||b.control-a.control||a.id.localeCompare(b.id));}
export function settleSectBattle(s,id,r){
 const a=s.active;if(!a||a.id!==id||s.results[id]||r?.id!==id||r.mode!==a.mode||!['victory','timeout','abandoned'].includes(r.status))return null;
 const victory=r.status==='victory'&&Number.isFinite(r.totalDamage)&&r.totalDamage>0,ranking=sectRanking(r,r.control),winner=victory?(a.mode==='boss'?'player':ranking.find(t=>t.control>=3&&t.combat>0)?.id||null):null;
 const me=r.members?.find(m=>m.id==='player'),participated=victory&&(me?.eligible===true||a.mode==='war'&&r.playerCapture>=3),won=winner==='player';
 const merit=participated?Math.min(100,Math.floor((10+70*Math.min(1,(me?.score||0)/r.totalDamage)+Math.min(20,(r.playerCapture||0)*2))*(won?1:.4))):0;
 const vault=won&&participated?30+Math.min(30,Math.floor(30*(r.teams?.find(t=>t.id==='player')?.damage||0)/r.totalDamage)):0;
 if(a.mode==='war'&&winner)s.owners[a.territory]=a.factions[winner];
 const f=s.factions[a.sect];f.merit+=merit;f.vault+=vault;if(merit){for(const m of r.members||[]){if(m.team!=='player'||(!m.eligible&&m.id!=='player'))continue;const points=m.id==='player'?merit:Math.max(1,Math.floor(50*Math.min(1,m.score/r.totalDamage)));const name=m.id==='player'?'Bản thân':String(m.name);f.members[name]=(f.members[name]||0)+points;}}
 const result={...a,status:r.status,merit,vault,winner:winner?a.factions[winner]:null,ranking,playerCapture:r.playerCapture||0};guildApplyBattle(s,a,result,r);s.results[id]=result;s.active=null;return result;
}
export function sectTreasureLeft(s,id,now=Date.now()){const item=SECT_TREASURES.find(x=>x.id===id);return item?Math.max(0,item.cap-(s.factions[s.selected].purchases[day(now)+'/'+id]||0)):0;}
export function exchangeSectTreasure(s,id,now=Date.now()){
 const f=s.factions[s.selected],item=SECT_TREASURES.find(x=>x.id===id);if(s.active||s.hqDefense||s.guildContest||!item||!sectTreasureLeft(s,id,now)||f.merit<item.merit||f.vault<item.vault)return false;
 f.merit-=item.merit;f.vault-=item.vault;const k=day(now)+'/'+id;f.purchases[k]=(f.purchases[k]||0)+1;f.inventory[id]=(f.inventory[id]||0)+item.amount;return true;
}
export function attachSectBattle(world,a){
 const raid=world.trial?.worldRaid,party=world.trial?.encounterParty;if(world.profile?._studioSandbox!==true||!a||!raid||!party||raid.spec.id!==a.boss||world.zone.id!==a.map||!sect(a.sect)||!['war','boss'].includes(a.mode))return false;
 const boss=world.enemies.find(e=>e.id===raid.bossId),field=world.terrainField('walk');if(!boss)return false;
 const flags=[];if(a.mode==='war'){for(let i=0;i<16&&flags.length<3;i++){const angle=i*Math.PI/4,r=i<8?170:260,p=field.nearest({x:Math.max(60,Math.min(world.zone.w-60,boss.x+Math.cos(angle)*r)),y:Math.max(60,Math.min(world.zone.h-60,boss.y+Math.sin(angle)*r))},18);if(p&&Math.hypot(p.x-boss.x,p.y-boss.y)>90&&flags.every(f=>Math.hypot(f.x-p.x,f.y-p.y)>140))flags.push({x:p.x,y:p.y});}if(!flags.length)flags.push({x:world.player.x,y:world.player.y});}
 if(a.mode==='boss')party.members=party.members.filter(m=>m.team==='player');
 const own=sect(a.sect);for(const [i,m] of party.members.entries()){const fac=sect(a.factions[m.team]);m.name=m.team==='player'?a.guild?.squad[i]?.name||own.members[i]?.name||m.name:fac?.name+' · AI';m.color=fac?.color||m.color;raid.ledger.entries[m.id].name=m.name;if(m.team==='player'&&a.guild?.purpose==='defense'){const factor=1+.05*Math.min(4,Math.max(0,a.guild.ward||0));m.maxHp=Math.round(m.maxHp*factor);m.hp=m.maxHp;}}
 if(a.guild)raid.ledger.entries.player.name=a.guild.actorName;
 world.trial.sectBattle={...a,flags,elapsed:0,acc:0,control:{player:0,jade:0,crimson:0},playerCapture:0,holder:null};world._sectBattleResult=null;return true;
}
const flagOf=b=>b.flags[Math.floor(b.elapsed/25)%b.flags.length];
const inFlag=(p,f)=>p&&p.hp>0&&Math.hypot(p.x-f.x,p.y-f.y)<=72;
export function sectCaptureTarget(world,m){const b=world.trial?.sectBattle;if(b?.mode!=='war')return null;if(m.team==='player')return world.trial.encounterParty.order==='capture'&&m.role!=='healer'?flagOf(b):null;return (b.elapsed+(m.team==='jade'?0:9))%20<9?flagOf(b):null;}
export function tickSectWar(world,dt){const b=world.trial?.sectBattle;if(b?.mode!=='war')return;b.elapsed+=dt;b.acc+=dt;if(b.acc<1)return;b.acc-=1;const f=flagOf(b),present=new Set();if(inFlag(world.player,f))present.add('player');for(const m of world.trial.encounterParty.members)if(inFlag(m,f))present.add(m.team);b.holder=present.size===1?[...present][0]:present.size?'contested':null;if(teams.includes(b.holder)){b.control[b.holder]++;if(b.holder==='player'&&inFlag(world.player,f))b.playerCapture++;}}
export function finishSectBattle(world,r){const b=world.trial?.sectBattle;if(!b||!r)return null;return world._sectBattleResult={...r,id:b.id,mode:b.mode,control:{...b.control},playerCapture:b.playerCapture,factions:b.factions};}
export function sectBattleReport(world){const b=world.trial?.sectBattle;return b?{id:b.id,mode:b.mode,status:'active',control:b.control,playerCapture:b.playerCapture,factions:b.factions,flag:b.mode==='war'?flagOf(b):null,next:25-Math.floor(b.elapsed%25),holder:b.holder,index:b.flags.length?Math.floor(b.elapsed/25)%b.flags.length+1:0,count:b.flags.length}:world._sectBattleResult||null;}
export function drawSectFlag(ctx,world){const b=world.trial?.sectBattle;if(b?.mode!=='war')return;const f=flagOf(b);ctx.save();ctx.strokeStyle=b.holder==='contested'?'#eeb568':sect(b.factions[b.holder])?.color||'#e9da98';ctx.fillStyle='#c9ae5020';ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,72,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#e7d29a';ctx.fillRect(f.x-2,f.y-39,4,41);ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(f.x+2,f.y-39,27,17);ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff0bc';ctx.fillText('Trấn cờ',f.x,f.y-48);ctx.restore();}
