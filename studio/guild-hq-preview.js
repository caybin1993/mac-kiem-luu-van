import {readSectWar,writeSectWar} from '/src/sectWar.js';
import {guildCan,guildDonate,guildUpgrade,guildBuildingCost,GUILD_BUILDINGS,GUILD_ROLES,guildCapacity} from '/src/guildStudio.js';
import {HQ_FACILITIES,HQ_MANUALS,HQ_RECIPES,HQ_PLANT_COST,HQ_PLANT_SECONDS,HQ_HARVEST_YIELD,headquartersData,hqFacilityByModal,hqNearby,hqPlant,hqHarvest,hqBrew,hqCollectBrew,hqManualStatus,hqCopyManual} from '/src/guildHeadquarters.js';
import {beginHQDefense,settleHQDefense,abandonHQDefense,dailyData} from '/src/guildDaily.js';
import {startGuildDefense,finishGuildDefense,guildDefenseReport} from '/src/guildDefense.js';
import {renderDaily,renderTraining,renderDefense} from '/studio/guild-daily-ui.js';
import {guildHQFloor} from '/src/guildHeadquartersArt.js';
import {cityNpcImage} from '/src/cityNpcArt.js';
import {drawGuildNpcMotion} from '/src/guildNpcMotion.js';
const $=id=>document.getElementById(id),el=(tag,t='')=>{const node=document.createElement(tag);node.textContent=t;return node;};
const day=now=>new Date(now+25200000).toISOString().slice(0,10),remaining=(at,now)=>Math.max(0,Math.ceil((at-now)/1000));
export function createHQController(w){
 let state=readSectWar(sessionStorage),pending=null,active=null,lastTime=0,lastSignature='',notice='',portrait=null;
 if(state.hqDefense){abandonHQDefense(state);writeSectWar(sessionStorage,state);}
 const guild=()=>state.guildStudio?.guild,actor=()=>guild()?.members.find(m=>m.id===guild().actor),now=()=>Date.now();
 const facilities=$('hq-facilities'),panel=$('hq-service'),status=$('hq-status'),overview=$('hq-overview');$('hq-panel').hidden=false;$('hq-hud').hidden=false;
 const frame=$('frame'),stage=el('div'),drawer=el('section'),bar=el('header');
 stage.className='hq-stage';
 drawer.className='hq-drawer';
 drawer.hidden=true;
 drawer.setAttribute('aria-labelledby','hq-drawer-title');
 const drawerTitle=el('b','Dịch vụ Tổng đàn');
 drawerTitle.id='hq-drawer-title';
 const dismiss=el('button','×');
 dismiss.type='button';
 dismiss.setAttribute('aria-label','Đóng bảng NPC');
 const feedback=el('p');
 feedback.className='hq-drawer-status';
 feedback.setAttribute('role','status');
 feedback.hidden=true;
 bar.append(drawerTitle,dismiss);
 frame.before(stage);
 stage.append(frame,drawer);
 drawer.append(bar,feedback,panel);
 const battleButton=el('button','Thủ Tổng đàn');
 battleButton.type='button';
 battleButton.hidden=true;
 frame.querySelector('.attack-grid').prepend(battleButton);
 battleButton.onclick=()=>{drawer.hidden=false;dismiss.focus({preventScroll:true});};
 function closeDrawer(){
  drawer.hidden=true;
  if(!w.guildDefense){active=null;notice='';update(true);}
  (w.guildDefense?battleButton:frame.querySelector('#fly')).focus({preventScroll:true});
 }
 dismiss.onclick=closeDrawer;
 stage.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden){e.preventDefault();closeDrawer();}});
 const g=guild();$('hq-title').textContent=g?g.name:'Tổng đàn Tông Môn · tham quan';$('hq-gate').textContent=g?'Về quản lý Tông Môn':'Khai sơn lập phái';
 const ctx=overview.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(guildHQFloor(),0,0,overview.width,overview.height);
 const label=(title,desc)=>{const row=el('div');row.className='hq-service-row';row.append(el('b',title),el('small',desc));return row;};
 const button=(t,disabled,fn)=>{const b=el('button',t);b.type='button';b.disabled=!!disabled;b.onclick=fn;return b;};
 function paintPortrait(){
  if(!portrait||!active)return;
  const id='guild_'+active,image=cityNpcImage(w.zone.id,id);
  if(!image)return;
  const g=portrait.getContext('2d'),since=w.guildNpcTalk?.id===id?w.guildNpcTalk.since:undefined;
  g.clearRect(0,0,portrait.width,portrait.height);
  drawGuildNpcMotion(g,image,active,since!==undefined,since===undefined?w.time:w.time-since,0,0,portrait.width,portrait.height);
 }
 function renderOverview(){const c=overview.getContext('2d'),sx=overview.width/w.zone.w,sy=overview.height/w.zone.h;c.clearRect(0,0,overview.width,overview.height);c.drawImage(guildHQFloor(),0,0,overview.width,overview.height);for(const f of HQ_FACILITIES){const n=w.zone.npcs.find(n=>n.id==='guild_'+f.id);c.fillStyle=f.id===pending||f.id===active?'#f3d27a':'#d5ecd0';c.fillRect(n.x*sx-2,n.y*sy-2,5,5);}if(w.guildDefense){c.fillStyle='#ed8d70';for(const e of w.enemies){if(!e.dead&&e._hqInvader===w.guildDefense.id)c.fillRect(e.x*sx-2,e.y*sy-2,4,4);}c.strokeStyle='#e8cc88';c.strokeRect(720*sx-5,1070*sy-5,10,10);}c.fillStyle='#fff';c.beginPath();c.arc(w.player.x*sx,w.player.y*sy,3.2,0,Math.PI*2);c.fill();c.strokeStyle='#163b39';c.lineWidth=1;c.stroke();}
 function render(){const g=guild(),m=actor(),h=headquartersData(g),n=now();$('hq-hud').textContent=g?g.name+' · Quỹ '+g.fund:'Tổng đàn · tham quan';status.textContent=notice||(pending?'Đang đến '+HQ_FACILITIES.find(f=>f.id===pending)?.name+'…':active?'Đã đến '+HQ_FACILITIES.find(f=>f.id===active)?.name:'Chạm NPC hoặc chọn điểm đến trên danh sách.');
  const wasHidden=drawer.hidden;
  battleButton.hidden=!w.guildDefense;
  if(!w.guildDefense)drawer.hidden=!active;
  if(wasHidden&&!drawer.hidden){panel.scrollTop=0;dismiss.focus({preventScroll:true});}
  drawerTitle.textContent=w.guildDefense?'Phòng thủ Tổng đàn':HQ_FACILITIES.find(f=>f.id===active)?.name||'Dịch vụ Tổng đàn';
  feedback.hidden=!notice;
  if(feedback.textContent!==notice)feedback.textContent=notice;
  for(const b of facilities.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===(pending||active)));
  renderOverview();panel.replaceChildren();portrait=null;const battle=guildDefenseReport(w);if(w.guildDefense){$('frame').classList.add('guild-hq-defense');$('hq-hud').textContent='Đợt '+battle.wave+'/3 · Trận tâm '+battle.wardHp+'/'+battle.wardMax+' · '+Math.ceil(battle.seconds)+'s';status.textContent='Yêu thú tập kích · giữ trận tâm';panel.append(el('h3','Thủ Tổng đàn'),el('p','Hạ '+battle.kills+'/10 yêu thú · '+Math.ceil(battle.seconds)+' giây'),el('p','Điểm đỏ trên sơ đồ là yêu thú. Chạm quái, bấm Công hoặc Chiêu 1/2. Né vòng báo đòn; hồi 25% HP, 35% MP giữa các đợt.'),button('Dừng trận (không thưởng)',false,()=>finishGuildDefense(w,'abandoned')));return;} $('frame').classList.remove('guild-hq-defense');if(!active){panel.append(el('p','Chọn một công trình để nhân vật tự đi tới.'));return;}
  const f=HQ_FACILITIES.find(f=>f.id===active),near=hqNearby(w,active),allowed=!!(g&&m&&near&&guildCan(state,'donate'));
  const intro=el('div');intro.className='hq-npc-intro';
  portrait=el('canvas');portrait.width=80;portrait.height=96;portrait.setAttribute('aria-hidden','true');
  const identity=el('div');identity.append(el('h3',f.name),el('b',f.npc),el('p',f.desc));
  intro.append(portrait,identity);panel.append(intro);paintPortrait();
  if(!near){panel.append(button('Đi đến NPC',false,()=>request(f.id)));return;}if(!g||!m){const a=el('a','Thành lập Tông Môn để sử dụng');a.className='button';a.href='/studio/guild-studio.html';panel.append(a);return;}if(state.active||state.guildContest){panel.append(el('p','Đang có trận mở. Hãy hoàn tất hoặc hủy trận trong quản lý Tông Môn trước.'));return;}
  panel.append(el('small',GUILD_ROLES[m.role]+' · Ví '+m.wallet+' linh phiếu · Quỹ '+g.fund));
  const upgrade=id=>{const level=g.buildings[id],cost=guildBuildingCost(g,id),locked=id!=='hall'&&level+1>g.buildings.hall,row=label(GUILD_BUILDINGS[id].name+' · Cấp '+level,GUILD_BUILDINGS[id].desc);row.append(button(cost===null?'Đạt tối đa':locked?'Cần Đại điện '+(level+1):'Nâng cấp · '+cost+' quỹ',!allowed||!guildCan(state,'build')||locked||cost===null||g.fund<cost,()=>mutate(s=>guildUpgrade(s,id),'Đã nâng cấp '+GUILD_BUILDINGS[id].name)));panel.append(row);};
  if(active==='hall'){upgrade('hall');panel.append(label('Đồng môn '+g.members.length+'/'+guildCapacity(g),'Cống hiến tối đa 50 linh phiếu/ngày.'));const donated=m.donated[day(n)]||0;const row=el('div');row.className='hq-actions';for(const amount of [10,30,50])row.append(button('Cống hiến '+amount,!allowed||donated+amount>50||m.wallet<amount,()=>mutate(s=>guildDonate(s,amount),'Đã cống hiến '+amount)));panel.append(row);renderDaily(panel,state,mutate,n);const a=el('a','Quản lý thành viên và chiến sự');a.href='/studio/guild-studio.html';a.className='button';panel.append(a);const asc=el('a','Thăng cấp, luận kiếm và liên minh');asc.href='/studio/guild-ascension.html';asc.className='button';panel.append(asc);const celestial=el("a","Đại hội Tứ Giới · Thánh địa");celestial.href="/studio/guild-celestial.html";celestial.className="button";panel.append(celestial);const retreat=el("a","Động phủ & Sư đồ");retreat.href="/studio/guild-retreat.html";retreat.className="button";panel.append(retreat);}
  if(active==='ward'){upgrade('ward');panel.append(label('Hộ trận '+(g.buildings.ward?'đang hoạt động':'chưa kích hoạt'),'Hiệu lực: +'+g.buildings.ward*5+'% HP AI khi thủ lãnh địa.'));renderDefense(panel,state,launch,n);}
  if(active==='vault'){upgrade('vault');panel.append(label('Kho linh thảo: '+h.herbs,'Đan dược mẫu: '+HQ_RECIPES.map(r=>r.name+' ×'+(h.medicine[r.id]||0)).join(' · ')));const a=el('a','Chiến công và kho báu phe');a.href='/studio/sect-war.html';a.className='button';panel.append(a);}
  if(active==='library'){const l=hqManualStatus(g,m.id);panel.append(label('Chiến công còn dùng: '+l.available,'Bí tịch chỉ ghi nhận trong Tổng đàn thử, không mở kỹ năng thật.'));for(const r of HQ_MANUALS){const learned=l.learned.includes(r.id),row=label(r.name,'Đại điện '+r.hall+' · '+r.cost+' chiến công');row.append(button(learned?'Đã chép':'Chép bí tịch',!allowed||learned||r.hall>g.buildings.hall||l.available<r.cost,()=>mutate(s=>hqCopyManual(s,r.id),'Đã chép '+r.name)));panel.append(row);}renderTraining(panel,state,mutate,n);}
  if(active==='garden'){panel.append(label('Kho chung: '+h.herbs+' linh thảo','Gieo '+HQ_PLANT_COST+' linh phiếu · '+HQ_PLANT_SECONDS+' giây · thu '+HQ_HARVEST_YIELD+' linh thảo.'));const grid=el('div');grid.className='hq-plots';for(let i=0;i<4;i++){const plot=h.plots[i],left=plot?remaining(plot.ready,n):0,row=label('Ô '+(i+1),plot?left?'Còn '+left+' giây':'Đã chín':'Đất trống');row.append(button(plot?'Thu hoạch':'Gieo trồng',!allowed||(!plot&&m.wallet<HQ_PLANT_COST)||(plot&&left>0),()=>plot?mutate(s=>hqHarvest(s,i),'Đã thu hoạch linh thảo'):mutate(s=>hqPlant(s,i),'Đã gieo ô '+(i+1))));grid.append(row);}panel.append(grid);}
  if(active==='alchemy'){panel.append(label('Kho linh thảo: '+h.herbs,'Đan dược mẫu chỉ lưu tại kho Tông Môn.'));if(h.brew){const r=HQ_RECIPES.find(x=>x.id===h.brew.id),left=remaining(h.brew.ready,n),row=label(r?.name||'Đan dược',left?'Đang luyện · '+left+' giây':'Đã luyện xong');row.append(button('Thu đan',!allowed||left>0,()=>mutate(hqCollectBrew,'Đã thu đan vào kho')));panel.append(row);}else for(const r of HQ_RECIPES){const row=label(r.name,r.herbs+' linh thảo · '+r.seconds+' giây');row.append(button('Luyện đan',!allowed||h.herbs<r.herbs,()=>mutate(s=>hqBrew(s,r.id),'Đã bắt đầu luyện đan')));panel.append(row);}}
 }
 function launch(){if(active!=='ward'||!hqNearby(w,'ward')||w.guildDefense)return;state=readSectWar(sessionStorage);const t=beginHQDefense(state);if(!t){notice='Không đủ điều kiện mở trận.';render();return;}if(!writeSectWar(sessionStorage,state)){state=readSectWar(sessionStorage);notice='Không lưu được lượt thử.';render();return;}if(!startGuildDefense(w,t)){abandonHQDefense(state);writeSectWar(sessionStorage,state);notice='Không mở được trận.';render();return;}pending=null;notice='';drawer.hidden=true;update(true);}
 function mutate(action,success){if(!active||!hqNearby(w,active)){notice='Bạn cần đến gần NPC.';render();return;}state=readSectWar(sessionStorage);if(!action(state)){notice='Chưa đủ điều kiện hoặc không có quyền.';}else if(!writeSectWar(sessionStorage,state)){state=readSectWar(sessionStorage);notice='Không thể lưu phiên thử.';}else notice=success;lastSignature='';update(true);}
 function request(id){const f=HQ_FACILITIES.find(x=>x.id===id),n=w.zone.npcs.find(n=>n.id==='guild_'+id);if(!f||!n)return false;if(w.guildDefense)return true;notice='';if(hqNearby(w,id)){pending=null;active=id;w.moveTarget=null;update(true);return true;}pending=id;active=null;w.player.meditating=false;w.moveTarget={x:n.x,y:n.y+24};update(true);return true;}
 function handleModal(modal){const f=hqFacilityByModal(modal);return f?request(f.id):false;}
 function update(force=false){const t=now(),r=guildDefenseReport(w);if(r&&r.status!=='active'&&state.hqDefense?.id===r.id){const latest=readSectWar(sessionStorage),result=settleHQDefense(latest,r,t);if(result&&writeSectWar(sessionStorage,latest)){state=latest;notice=result.status==='victory'?'Thắng! +'+result.merit+' chiến công · +'+result.fund+' quỹ.':'Trận đã kết thúc, không thưởng.';force=true;}else if(!latest.hqDefense){state=latest;force=true;}}if(pending){const id=pending;if(hqNearby(w,id)){pending=null;active=id;w.moveTarget=null;notice='';force=true;}else if(!w.moveTarget||w.keys.size){pending=null;notice='Đã dừng dẫn đường.';force=true;}}
  const speaking=active&&!w.guildDefense&&hqNearby(w,active)?'guild_'+active:null;
  if(w.guildNpcTalk?.id!==speaking)w.guildNpcTalk=speaking?{id:speaking,since:w.time}:null;
  if(!force&&t-lastTime<300){paintPortrait();return;}lastTime=t;const g=guild(),h=headquartersData(g);w.guildHQVisual={plots:h.plots,ward:g?.buildings.ward||0,now:t};
  const timers=active==='garden'?h.plots:active==='alchemy'?[h.brew]:active==='library'?[dailyData(g).training]:[];
  const countdown=timers.map(entry=>entry?remaining(entry.ready,t):'').join(',');
  const sig=[pending,active,notice,g?.fund,Boolean(speaking),day(t),countdown,g?.actor,r?.status,r?.wave,r?.kills,r?.wardHp,r?Math.ceil(r.seconds):''].join('|');if(force||sig!==lastSignature){if(!force&&document.activeElement?.tagName==='SELECT'&&panel.contains(document.activeElement)){paintPortrait();return;}lastSignature=sig;render();}else{renderOverview();paintPortrait();}}
 for(const f of HQ_FACILITIES){const b=button(f.name,false,()=>request(f.id));b.dataset.id=f.id;b.setAttribute('aria-pressed','false');facilities.append(b);}
 overview.addEventListener('click',e=>{const r=overview.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*w.zone.w,y=(e.clientY-r.top)/r.height*w.zone.h;const f=HQ_FACILITIES.reduce((best,f)=>Math.hypot(x-f.x*2,y-f.y*2)<Math.hypot(x-best.x*2,y-best.y*2)?f:best);if(Math.hypot(x-f.x*2,y-f.y*2)<210)request(f.id);});
 update(true);const initial=new URLSearchParams(location.search).get('facility');if(HQ_FACILITIES.some(f=>f.id===initial))request(initial);return {handleModal,update,request};
}
