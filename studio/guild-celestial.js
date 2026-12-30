import {mysticId} from '/src/guildRetreat.js';
import {WEAPONS,REALMS} from '/src/data.js';
import {guildSetActor,GUILD_ROLES} from '/src/guildStudio.js';
import {beginSeasonMatch,beginSanctum,abandonGuildContest,guildBusy,guildLevel} from '/src/guildAscension.js';
import {readSectWar,writeSectWar} from '/src/sectWar.js';
import {SANCTUM_ID,SEASON_ROUNDS,BEASTS,SECRETS,seasonData,seasonStatus,seasonRival,claimSeason,sanctumStatus,beastStatus,raiseBeast,secretStatus,learnSecret} from '/src/guildCelestial.js';
const $=id=>document.getElementById(id),el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n;};
let s=readSectWar(sessionStorage);
const button=(text,disabled,fn)=>{const b=el('button',text);b.type='button';b.disabled=!!disabled;b.onclick=fn;return b;};
const status=x=>({victory:'Thắng',draw:'Hòa',defeat:'Thua',abandoned:'Hủy',unqualified:'Thiếu đóng góp'}[x]||x);
const url=t=>'/studio/preview.html?'+new URLSearchParams({kind:'draft',map:t.mode==='mystic'?mysticId(t.floor):t.mode==='sanctum'?SANCTUM_ID:'loi_dai',realm:t.realm,weapon:t.weapon,guildcontest:t.id});
function tell(msg){$('notice').hidden=false;$('notice').textContent=msg;}
function change(fn,msg){s=readSectWar(sessionStorage);if(fn(s)&&writeSectWar(sessionStorage,s))tell(msg);else{tell('Chưa đủ điều kiện hoặc không lưu được phiên thử.');s=readSectWar(sessionStorage);}render();}
function launch(fn){s=readSectWar(sessionStorage);const t=fn(s,Number($('realm').value),$('weapon').value);if(t&&writeSectWar(sessionStorage,s))location.href=url(t);else{tell('Chưa mở được lượt. Kiểm tra điều kiện.');s=readSectWar(sessionStorage);render();}}
for(const [i,r] of REALMS.entries())$('realm').append(new Option(r.name,i));for(const [id,w] of Object.entries(WEAPONS))$('weapon').append(new Option(w.name,id));
function render(){
 const g=s.guildStudio?.guild;$('visitor').hidden=!!g;$('content').hidden=!g;if(!g)return;
 const m=g.members.find(m=>m.id===g.actor),h=seasonData(g),v=seasonStatus(s),b=beastStatus(s),t=s.guildContest;
 $('guild-name').textContent=g.name+' · cấp '+guildLevel(g);$('resource').textContent='Quỹ '+g.fund+' · Linh lực '+h.essence+' · '+m.merit+' chiến công';
 $('actor').replaceChildren(...g.members.map(a=>new Option(a.name+' · '+GUILD_ROLES[a.role],a.id)));$('actor').value=g.actor;$('actor').disabled=guildBusy(s);
 $('season').textContent=v.key;$('score').textContent=v.round+'/4 vòng · '+v.wins+' thắng · '+v.points+' điểm';
 $('rounds').replaceChildren(...SEASON_ROUNDS.map((name,i)=>{const d=el('div');d.className='cel-round'+(i===v.round?' current':'');const r=v.matches[i];d.append(el('b',name),el('small',r?r.opponent:i===v.round?seasonRival(g,i)?.name||'Chưa có đối thủ':'Vòng '+(i+1)),el('small',r?status(r.status)+' · '+r.myScore+' : '+r.enemyScore:i===v.round?'Đến lượt':'Chưa đấu'));return d;}));
 $('enter').disabled=!v.can;$('sanctum').disabled=!sanctumStatus(s).can;
 $('active').hidden=!t;$('resume').hidden=!t||t.started;$('cancel').hidden=!t;if(t){$('active').textContent=t.started?'Đã mở lượt thử. Hủy nếu đã rời trận.':'Có lượt đang chờ.';$('resume').href=url(t);}
 $('beasts').replaceChildren(...BEASTS.map(d=>{const row=el('div');row.className='cel-beast';const im=el('img');im.src='/assets/pets/'+d.id+'.png';im.alt=d.name;const info=el('div'),own=b.beast?.id===d.id;info.append(el('b',d.name+(own?' · Cấp '+b.beast.level:'')),el('small',d.desc),button(own?(b.beast.level===3?'Đạt tối đa':'Nuôi dưỡng · '+b.cost+' linh lực, '+b.fund+' quỹ'):'Khế ước · '+b.cost+' linh lực, '+b.fund+' quỹ',!b.can||!!b.beast&&!own,()=>change(s=>raiseBeast(s,d.id),'Đã nuôi dưỡng thần thú.')));row.append(im,info);return row;}));
 $('secrets').replaceChildren(...SECRETS.map(d=>{const k=secretStatus(s,d.id),row=el('div');row.className='guild-row';const info=el('span');info.append(el('b',d.name),el('small',d.desc+' · Cấp '+d.level+' · '+d.merit+' chiến công · '+d.cost+' linh lực'));row.append(info,button(k.learned?'Đã lĩnh hội':'Lĩnh hội',!k.can,()=>change(s=>learnSecret(s,d.id),'Đã lĩnh hội '+d.name)));return row;}));
 $('prizes').replaceChildren();$('history').replaceChildren();for(const [key,r] of Object.entries(h.seasons).sort().reverse()){const wins=r.matches.filter(x=>x.status==='victory').length,div=el('div',key+' · '+r.matches.length+'/4 vòng · '+wins+' thắng'+(r.reward?' · '+r.reward.title:''));div.className='guild-prize';if(!r.claimed&&(r.matches.length===4||key<v.key)&&wins)div.append(button('Nhận thưởng mùa',guildBusy(s)||!['leader','deputy'].includes(m.role),()=>change(s=>claimSeason(s,key),'Đã nhận thưởng và danh hiệu mùa.')));$('history').append(div);}
 if(!$('history').children.length)$('history').append(el('p','Chưa có mùa giải.'));
 $('prizes').textContent='Thưởng cuối mùa: 40 quỹ và 3 linh lực mỗi trận thắng khi hoàn thành đủ 4 vòng hoặc mùa kết thúc. Thắng cả 4: Tứ Giới Quán Quân.';
}
$('enter').onclick=()=>launch(beginSeasonMatch);$('sanctum').onclick=()=>launch(beginSanctum);$('actor').onchange=()=>{const id=$('actor').value;change(s=>guildSetActor(s,id),'Đã chuyển vai thử.');};$('cancel').onclick=()=>change(abandonGuildContest,'Đã hủy lượt.');window.addEventListener('pageshow',()=>{s=readSectWar(sessionStorage);render();});render();
