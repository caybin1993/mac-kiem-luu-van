import {regionSummary,regionDialogueId} from '/src/studioRegions.js';
import {STOCK_ITEMS} from '/src/studioContentModel.js';
import {REALMS} from '/src/data.js';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),enc=encodeURIComponent;
const realm=m=>['demonCity','ma_mon_quan','huyet_sa_hoang','u_minh_ma_uyen'].includes(m.id)?'Ma Giới':/Linh Giới|Tiên Lộ|Hỗn Nguyên/.test(m.chapter)?'Linh Giới':m.chapter.includes('Ngoại Vực')?'Ngoại Vực':'Phàm Giới';
const link=(url,label)=>'<a class="button" href="'+esc(url)+'">'+esc(label)+'</a>';
const content=(v,id,extra='')=>'/studio/content.html?view='+v+'&id='+enc(id)+extra;
let data=[],project,selected='';
const fmt=n=>Number(n||0).toLocaleString('vi-VN');
function lootTable(rows){return Array.isArray(rows)?'<table class="region-table"><thead><tr><th>Vật phẩm</th><th>Tỷ lệ / trọng số</th><th>Số lượng</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(project.content?.items?.[r.itemId]?.name||STOCK_ITEMS[r.itemId]||r.itemId)+(r.firstKillOnly?' · lần đầu':'')+(r.rarityMin!=null?' · '+r.rarityMin+'–'+r.rarityMax:'')+'</td><td>'+fmt(r.chance)+'%'+(r.weight!=null?' / '+r.weight:'')+'</td><td>'+r.min+'–'+r.max+'</td></tr>').join('')+'</tbody></table>':'<p class="region-empty">Dùng luật rơi gốc / bảng bản đồ.</p>';}
function show(){
 const q=$('query').value.toLocaleLowerCase('vi'),r=$('realm').value,filtered=data.filter(m=>(!r||realm(m)===r)&&(!q||(m.id+' '+m.name).toLocaleLowerCase('vi').includes(q)));
 if(!filtered.some(m=>m.id===selected))selected=filtered[0]?.id||'';
 $('maps').innerHTML=filtered.map(m=>'<button class="region-entry '+(m.id===selected?'active':'')+'" data-map="'+esc(m.id)+'"><span>'+esc(m.name)+'<small>'+realm(m)+' · '+(m.safe?'An toàn':m.special?'Đặc biệt':m.monsters.length+' loại quái')+'</small></span><small>'+m.quests.length+' NV</small></button>').join('')||'<p>Không tìm thấy.</p>';
 $('maps').querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=b.dataset.map;show();});
 const m=data.find(x=>x.id===selected);if(!m){$('detail').textContent='Chọn bản đồ';return;}
 const actors=m.monsters.map(s=>'<div class="region-card"><div><b class="'+(s.boss?'region-boss':'')+'">'+esc(s.name)+(s.boss?' · Boss':'')+'</b><small>Lv '+s.lv+' · HP '+fmt(s.hp)+' · ATK '+fmt(s.atk)+'</small></div><div class="region-actions">'+link('/studio/combat.html?view=monster&id='+enc(s.id),'Chỉnh quái')+(!m.special&&!m.safe?link(content('loot',m.id,'&scope='+enc(s.id)),'Bảng rơi'):'')+'</div></div>').join('');
 $('detail').innerHTML='<div class="region-heading"><div><h2>'+esc(m.name)+'</h2><small>'+realm(m)+' · '+(m.safe?'Khu an toàn':m.special?'Khu đặc biệt':esc(REALMS[m.realm]?.name)+' · CP '+fmt(m.cp))+'</small></div><div class="region-actions">'+link('/studio/index.html?map='+enc(m.id),'Sửa bản đồ')+link('/studio/run.html?map='+enc(m.id),'Chạy thử')+'</div></div>'+
 '<section class="region-section"><h3>Nhiệm vụ ('+m.quests.length+')</h3>'+m.quests.map(q=>'<div class="region-card"><div><b>'+esc(q.name)+'</b><small>'+esc(q.description)+' · '+q.goal+' mục tiêu · '+fmt(q.rewardXp)+' Tu Vi</small></div>'+link(content('quests',q.id),'Chỉnh nhiệm vụ')+'</div>').join('')+'</section>'+
 '<section class="region-section"><h3>NPC & hội thoại ('+m.npcs.length+')</h3>'+(m.npcs.map(n=>'<div class="region-card"><div><b>'+esc(n.name)+'</b><small>'+esc(n.id)+' · '+n.x+', '+n.y+'</small></div>'+(n.dialogueId?link(content('dialogues',n.dialogueId),'Chỉnh hội thoại'):link('/studio/index.html?map='+enc(m.id),'Chỉnh NPC'))+'</div>').join('')||'<p class="region-empty">Khu đặc biệt, giữ NPC/cơ chế gốc.</p>')+'</section>'+
 '<section class="region-section"><h3>Quái vật & Boss ('+m.monsters.length+')</h3>'+(actors||'<p class="region-empty">Không sinh quái tự do.</p>')+'</section>'+
 '<section class="region-section"><h3>Bảng vật phẩm rơi</h3>'+(m.safe||m.special?'<p class="region-empty">Không thay đổi cơ chế rơi riêng của khu an toàn / phó bản / Lôi Đài.</p>':link(content('loot',m.id),'Chỉnh tỷ lệ bản đồ')+'<div class="region-loot"><b>Toàn bản đồ</b>'+lootTable(m.loot?.map)+'</div>'+m.monsters.map(s=>Object.hasOwn(m.loot?.monsters||{},s.id)?'<details class="region-loot"><summary>'+esc(s.name)+' · bảng riêng</summary>'+lootTable(m.loot.monsters[s.id])+link(content('loot',m.id,'&scope='+enc(s.id)),'Chỉnh tỷ lệ riêng')+'</details>':'').join(''))+'</section>';
}
$('query').oninput=show;$('realm').onchange=show;
try{const res=await fetch('/api/studio/state',{cache:'no-store'});if(!res.ok)throw Error('Không tải được dữ liệu Studio');const s=await res.json();project=s.draft;data=regionSummary(project);selected=new URLSearchParams(location.search).get('map')||data[0]?.id;$('revision').textContent='Bản nháp '+s.revision;
 const stats=[[data.length,'Bản đồ'],[data.reduce((n,m)=>n+m.quests.length,0),'Nhiệm vụ Studio'],[data.reduce((n,m)=>n+m.npcs.filter(n=>n.dialogueId).length,0),'NPC hội thoại'],[data.reduce((n,m)=>n+m.monsters.filter(s=>s.boss).length,0),'Boss địa vực'],[data.filter(m=>m.loot).length,'Bảng rơi bản đồ']];
 $('stats').innerHTML=stats.map(([n,l])=>'<div class="region-stat"><b>'+n+'</b><small>'+l+'</small></div>').join('');show();
}catch(e){$('detail').textContent=e.message;}
