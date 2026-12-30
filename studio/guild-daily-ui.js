import {guildBusy} from '/src/guildAscension.js';
import {DAILY_QUESTS,ELDER_DUTIES,dailyStatus,dailyData,claimDaily,claimStipend,trainingOptions,beginTraining,collectTraining,TRAIN_COST,TRAIN_SECONDS,TRAIN_XP,elderDuty,defenseAvailable,DEFENSE_SECONDS,DEFENSE_WAVES} from '/src/guildDaily.js';
import {GUILD_ROLES} from '/src/guildStudio.js';
const el=(t,x='')=>{const n=document.createElement(t);n.textContent=x;return n;};
const card=(title,desc)=>{const n=el('div');n.className='daily-card';n.append(el('b',title),el('small',desc));return n;};
const b=(text,disabled,fn)=>{const n=el('button',text);n.type='button';n.disabled=!!disabled;n.onclick=fn;return n;};
const section=(panel,title)=>{const box=el('section');box.className='daily-section';box.append(el('h3',title));panel.append(box);return box;};
const name=(g,id)=>g.members.find(m=>m.id===id)?.name||'Đồng môn';
export function renderDaily(panel,state,mutate,now=Date.now()){
 const g=state.guildStudio?.guild,m=g?.members.find(x=>x.id===g.actor);if(!m)return;
 const d=dailyStatus(g,m.id,now),locked=guildBusy(state),box=section(panel,'Nhiệm vụ hôm nay');
 box.append(el('small','Giờ Việt Nam · Đã nhận '+d.claimed+'/'+DAILY_QUESTS.length+' nhiệm vụ'));
 for(const q of d.quests){const c=card(q.name,q.detail+' · '+q.progress+'/'+q.goal+' · +'+q.merit+' chiến công, +'+q.wallet+' linh phiếu');const bar=el('progress');bar.max=q.goal;bar.value=q.progress;bar.setAttribute('aria-label',q.name);c.append(bar,b(q.claimed?'Đã nhận':q.progress>=q.goal?'Nhận thưởng':'Chưa hoàn thành',q.claimed||q.progress<q.goal||locked,()=>mutate(s=>claimDaily(s,q.id),'Đã nhận '+q.name)));box.append(c);}
 const salary=section(panel,'Bổng lộc đệ tử'),c=card(GUILD_ROLES[m.role]+' · '+d.stipendAmount+' linh phiếu','Nhận một lần/ngày sau khi nhận thưởng ít nhất một nhiệm vụ.');c.append(b(d.stipend?'Đã nhận hôm nay':'Nhận bổng lộc',d.stipend||!d.claimed||locked,()=>mutate(claimStipend,'Đã nhận bổng lộc')));salary.append(c);
}
export function renderTraining(panel,state,mutate,now=Date.now()){
 const g=state.guildStudio?.guild,m=g?.members.find(x=>x.id===g.actor);if(!m)return;const t=dailyData(g).training,d=dailyStatus(g,m.id,now),box=section(panel,'Truyền công');
 box.append(el('small','Tu vi truyền công mẫu của bạn: '+d.xp+' · không cộng vào cảnh giới thật.'));
 if(t){const left=Math.max(0,Math.ceil((t.ready-now)/1000)),c=card(name(g,t.mentor)+' → '+name(g,t.pupil),left?'Đang truyền công · '+left+' giây':'Đã hoàn tất · nhận tu vi mẫu');c.append(b('Hoàn tất truyền công',left>0||![t.mentor,t.pupil].includes(m.id)||guildBusy(state),()=>mutate(collectTraining,'Đã truyền công thành công')));box.append(c);return;}
 const options=trainingOptions(state,now); box.append(el('small','Tông chủ, Phó tông chủ hoặc Trưởng lão Truyền Công hướng dẫn đệ tử. Mỗi người cho/nhận một lần/ngày · '+TRAIN_COST+' quỹ · '+TRAIN_SECONDS+'s · '+TRAIN_XP+' tu vi mẫu.'));
 if(options.length){const select=el('select');select.setAttribute('aria-label','Đệ tử nhận truyền công');for(const x of options){const o=el('option',x.name);o.value=x.id;select.append(o);}const c=card('Chọn đệ tử','Quỹ hiện có '+g.fund);c.append(select,b('Bắt đầu truyền công',false,()=>mutate(s=>beginTraining(s,select.value),'Đã bắt đầu truyền công')));box.append(c);}
 else box.append(el('p',d.mentored?'Bạn đã truyền công hôm nay.':d.received?'Bạn đã tham gia truyền công hôm nay.':'Chưa đủ quyền, quỹ hoặc chưa có đệ tử phù hợp.'));
}
export function renderDefense(panel,state,start,now=Date.now()){
 const g=state.guildStudio?.guild,m=g?.members.find(x=>x.id===g.actor);if(!m)return;
 const box=section(panel,'Yêu thú tập kích'),last=dailyData(g).lastDefense,info=card('Thủ Tổng đàn · '+DEFENSE_WAVES.length+' đợt','Bảo vệ trận tâm trong '+DEFENSE_SECONDS+' giây. Hộ trận cấp '+g.buildings.ward+' · +35 quỹ, +25 chiến công, +12 linh phiếu nếu thắng.');
 info.append(b('Mở trận thủ Tổng đàn',!defenseAvailable(state,now),start));box.append(info);if(last)box.append(el('small','Lượt gần nhất '+last.day+': '+({active:'Đang chiến đấu',victory:'Chiến thắng',defeat:'Thất bại',timeout:'Hết giờ',abandoned:'Đã hủy'}[last.status]||last.status)));
 if(!['leader','deputy'].includes(m.role)&&elderDuty(g,m.id)!=='guard')box.append(el('small','Chỉ Tông chủ, Phó tông chủ hoặc Trưởng lão Hộ Sơn có quyền mở trận.'));
}
