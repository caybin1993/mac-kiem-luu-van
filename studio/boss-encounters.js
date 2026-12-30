import {BOSS_ENCOUNTERS as SPECS,ENCOUNTER_LIMITS as LIMITS,ensureEncounter,encounterDamage,advanceEncounter,encounterAddDefeated,encounterCast,clearEncounterAdds} from '/src/bossEncounter.js';
import {DUNGEON_ATMOSPHERES} from '/src/dungeonAtmosphere.js';
import {WEAPONS,ZONES,REALMS} from '/src/data.js';
import {threatHits} from '/src/spiritCombat.js';
const $=id=>document.getElementById(id);let key='normal';
for(const spec of Object.values(SPECS)){const b=document.createElement('button'),dot=document.createElement('i');dot.style.background=spec.color;b.dataset.key=spec.id;b.append(dot,document.createTextNode(DUNGEON_ATMOSPHERES[spec.id].label));b.onclick=()=>{key=spec.id;refresh();};$('boss-list').append(b);}
for(const w of Object.values(WEAPONS)){const o=document.createElement('option');o.value=w.id;o.textContent=w.name;$('weapon').append(o);}
$('realm').replaceChildren(...REALMS.map(r=>{const o=document.createElement('option');o.value=r.id;o.textContent=r.name;return o;}));$('realm').value='14';
function link(direct){const p=DUNGEON_ATMOSPHERES[key],q=new URLSearchParams({kind:'draft',map:p.map,trial:key,realm:$('realm').value,weapon:$('weapon').value,party:$('party').value,floor:$('floor').value,bossOnly:direct?'1':'0'});return '/studio/preview.html?'+q;}
function refresh(){const s=SPECS[key],p=DUNGEON_ATMOSPHERES[key];for(const b of $('boss-list').children)b.setAttribute('aria-pressed',String(b.dataset.key===key));
 $('boss-name').textContent=s.name;$('boss-sub').textContent=p.label;$('boss-element').style.background=s.color;
 $('guard-description').textContent=s.adds+' '+s.addName+' xuất hiện. Giáp giảm '+Math.round(s.guardReduction*100)+'% sát thương; hạ quái phụ hoặc dùng kỹ năng để phá giáp. Cửa phản công: 6 giây, sát thương +16%.';
 $('rage-description').textContent=(s.reinforce?'Triệu hồi thêm tối đa '+s.reinforce+' quái phụ, giáp tái tạo một phần. ':'Boss không gọi thêm quái phụ. ')+'Tăng áp lực giao tranh nhưng giữ thời gian cảnh báo tối thiểu trước khi đánh.';
 $('skill2').textContent=s.skill2;$('skill3').textContent=s.skill3;$('floor-label').hidden=key!=='tower';
 if(Number($('realm').value)<p.realm)$('realm').value='14';$('launch').href=link(true);$('full-run').href=link(false);$('full-run').hidden=!['normal','elite','nightmare'].includes(key);
 $('config-note').textContent=$('party').value==='1'?'Đội AI chỉ được cấp cho hồ sơ thử nghiệm trong bộ nhớ. Có bốn lệnh điều phối trong trận.':'Độc hành: vẫn có cơ chế phá giáp, quái phụ và né chiêu.';
}
for(const id of ['realm','weapon','party','floor'])$(id).onchange=refresh;
window.addEventListener('pageshow',refresh);for(const id of ['launch','full-run'])$(id).addEventListener('click',refresh);
$('audit').onclick=()=>{const failures=[];let passed=0;for(const p of Object.values(SPECS))try{
 const d=DUNGEON_ATMOSPHERES[p.id],boss={id:1,boss:true,hp:1000,maxHp:1000,atk:100,x:p.id==='tower'||p.id==='worldboss'?1050:600,y:p.id==='tower'||p.id==='worldboss'?1120:660,lv:60,phase:1};
 const w={trial:{mode:d.mode,difficulty:p.id},enemies:[boss],zone:ZONES[d.map],time:0};const s=ensureEncounter(w,boss);
 const hit=n=>{boss.hp-=encounterDamage(w,boss,n,{isSkill:true});advanceEncounter(w,boss);};
 hit(100000);if(s.phase!==2||boss.hp!==700||s.guard!==100||s.liveAdds!==p.adds)throw Error('Ngưỡng 70%');
 for(const e of w.enemies.filter(e=>e.encounterAdd===boss.id)){e.dead=true;encounterAddDefeated(w,e);}
 if(s.guard!==0||s.breaks!==1)throw Error('Phá giáp');hit(100000);if(s.phase!==3||boss.hp!==350)throw Error('Ngưỡng 35%');
 const cast=encounterCast(w,boss,{x:boss.x+80,y:boss.y},{total:1,left:1,power:1});if(cast.zones.length>LIMITS.areas||cast.total<1.4||!threatHits(cast,cast.zones[0].x,cast.zones[0].y))throw Error('Cảnh báo');
 for(let i=0;i<25&&boss.hp>0;i++)hit(5000);if(boss.hp!==0)throw Error('Không kết thúc được');clearEncounterAdds(w,boss);if(w.enemies.some(e=>e.encounterAdd===boss.id&&!e.dead))throw Error('Còn quái phụ');passed++;
 }catch(e){failures.push(p.id+': '+e.message);}
 $('audit-result').textContent='Đạt '+passed+'/'+Object.keys(SPECS).length+' hồ sơ. '+(failures.length?'\n'+failures.join('\n'):'Ngưỡng máu, phá giáp, triệu hồi, cảnh báo sát thương và dọn quái phụ đều đạt.');
};
refresh();
