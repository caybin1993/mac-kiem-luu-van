import {allMapIds,getMap,buildRuntimeMap} from '/src/studioWorldModel.js';
import {worldGroup} from '/src/worldHierarchy.js';
import {hierarchyDiagram,hierarchyDistrict,hierarchyDetail} from '/src/worldHierarchyUI.js';
import {realmMaps,realmAtlasMap,realmAtlasSelection} from '/src/realmAtlas.js?v=20261230artfix';
const $=id=>document.getElementById(id);
let maps=[],selected='village',group='home',realm='mortal';
function render(){
 const map=maps.find(m=>m.id===selected);
 for(const b of $('realm-tabs').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.studioRealm===realm));
 $('realm-art-view').innerHTML=realmAtlasMap(maps,realm,selected,null);
 $('realm-overview').innerHTML=hierarchyDiagram(maps,group,null);
 $('realm-maps').innerHTML=hierarchyDistrict(maps,group,null,[],selected);
 $('realm-selection').innerHTML=realmAtlasSelection(maps,realm,selected,null,[],{studio:true});
}
document.querySelector('.realm-studio-workspace').addEventListener('click',e=>{
 const g=e.target.closest('[data-world-group]'),m=e.target.closest('[data-realm-map],[data-world-map]'),tab=e.target.closest('[data-studio-realm]');
 if(m){const z=maps.find(v=>v.id===(m.dataset.realmMap||m.dataset.worldMap));if(!z)return;selected=z.id;group=worldGroup(z).id;realm=worldGroup(z).realm;}
 else if(g){group=g.dataset.worldGroup;const z=maps.find(v=>worldGroup(v).id===group);if(!z)return;selected=z.id;realm=worldGroup(z).realm;}
 else if(tab){realm=tab.dataset.studioRealm;const z=realmMaps(maps,realm)[0];if(z){selected=z.id;group=worldGroup(z).id;}else{selected=null;group=null;}}
 else return;render();
});
try{
 const r=await fetch('/api/studio/state',{cache:'no-store'});if(!r.ok)throw Error('Không kết nối Studio');
 const s=await r.json();maps=allMapIds(s.draft).map(id=>buildRuntimeMap(getMap(s.draft,id),s.draft));
 const want=new URLSearchParams(location.search).get('map'),z=maps.find(m=>m.id===want);if(z){selected=z.id;group=worldGroup(z).id;realm=worldGroup(z).realm;}
 $('realm-revision').textContent='Bản nháp '+s.revision+' · '+maps.length+' bản đồ · 4 giới · chưa triển khai online';
 render();
}catch(e){$('realm-revision').textContent=e.message;}
