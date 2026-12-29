import {repaintAsset} from './mapRepaint.js';
import {landscapeThumbnail} from './seamlessTerrain.js';
import {ZONES} from './data.js';
const layout = {
  frost:[0,0],ember:[1,0],dragon:[2,0],
  tea:[0,1],sakura:[1,1],mine:[2,1],
  city:[0,2],pine:[1,2],ink:[2,2],
  village:[0,3],echo:[1,3],valley:[2,3],
  marsh:[0,4],town:[1,4],lotus:[2,4],
  gorge:[1,5],heart:[2,5]
};
const groups=[
  {name:'Khu an toàn',ids:['village','town','city']},
  {name:'Luyện Khí',ids:['pine','tea','marsh','sakura','frost','echo']},
  {name:'Trúc Cơ',ids:['valley','ink','mine','ember']},
  {name:'Kết Đan',ids:['gorge','heart','lotus']},
  {name:'Nguyên Anh – Hóa Thần',ids:['dragon']}
];
const terrainArt = {city:'map-city.png',town:'map-town.png',village:'map-village.jpg',pine:'map-pine.jpg',peak:'map-peak.jpg'};
export function atlasCoordinates(id,index=0){
  const [col,row]=layout[id]||[index%3,Math.floor(index/3)];
  return {x:16.8+col*33.2,y:8.4+row*16.6};
}
export function atlasRoutes(zones){
  const ids=new Set(zones.map(z=>z.id)),pairs=new Map();
  for(const z of zones)for(const p of z.portals||[]){
    if(!ids.has(p.target))continue;
    const key=[z.id,p.target].sort().join('|');
    if(!pairs.has(key))pairs.set(key,{from:z.id,to:p.target});
  }
  return [...pairs.values()];
}
// Route along gaps between cards; never draw a line through an unrelated destination.
export function atlasRoutePath(from,to){
  const a=atlasCoordinates(from),b=atlasCoordinates(to);
  const dc=b.x-a.x,dr=b.y-a.y;
  const direct=Math.abs(dc)<.01&&Math.abs(dr)<17||Math.abs(dr)<.01&&Math.abs(dc)<34;
  if(direct)return 'M '+a.x+' '+a.y+' L '+b.x+' '+b.y;
  if(Math.abs(dc)<.01){
    const lane=a.x<48?a.x+16.6:a.x-16.6;
    return 'M '+a.x+' '+a.y+' H '+lane+' V '+b.y+' H '+b.x;
  }
  if(Math.abs(dr)<.01){
    const lane=a.y<50?a.y+8.3:a.y-8.3;
    return 'M '+a.x+' '+a.y+' V '+lane+' H '+b.x+' V '+b.y;
  }
  const lane=a.x+Math.sign(dc)*16.6;
  if(Math.abs(dc)<34)return 'M '+a.x+' '+a.y+' H '+lane+' V '+b.y+' H '+b.x;
  const rowLane=b.y-Math.sign(dr)*8.3;
  return 'M '+a.x+' '+a.y+' H '+lane+' V '+rowLane+' H '+b.x+' V '+b.y;
}
export function atlasNeighbors(zones,id){
  return new Set(atlasRoutes(zones).flatMap(e=>e.from===id?[e.to]:e.to===id?[e.from]:[]));
}
function status(z,p,world,quest){
  const here=z.id===world.zone.id&&!world.trial;
  const visited=!!p.unlockedMaps?.includes(z.id);
  return {here,visited,quest:quest?.targetZone===z.id,boss:z.spawns.some(s=>s.boss)};
}
function statusClass(s){
  return [s.here?'is-here':'',s.quest?'is-quest':'',s.visited?'visited':'',s.boss?'has-boss':''].filter(Boolean).join(' ');
}
function marker(z,s){
  return '<span class="atlas-marker '+(z.safe?'safe':'')+'"><i></i></span>'+ (s.boss?'<span class="atlas-boss-dot" aria-label="Có yêu vương"></span>':'');
}
export function atlasDetail(z,p,world,quest){
  const s=status(z,p,world,quest);
  const bosses=z.spawns.filter(b=>b.boss);
  const marks=[s.here?'Vị trí hiện tại':s.visited?'Đã khám phá':'Chưa khám phá',z.safe?'An toàn':bosses.length?'Có yêu vương':'Khu săn quái'];
  if(s.quest)marks.push('Chính tuyến');
  const art=landscapeThumbnail(z,ZONES)||`assets/${repaintAsset(z.id)?.slice(7)||terrainArt[z.baseMap]||terrainArt.pine}`;
  return `<div class="atlas-detail-art" style="background-image: linear-gradient(90deg,rgba(10,26,32,.04),rgba(10,26,32,.21)),url('${art}')"></div>
    <div class="atlas-detail-copy">
      <strong id="atlas-selection-name">${z.name}</strong>
      <span class="atlas-tier">${z.tier}</span>
      <div class="atlas-detail-tags">${marks.map((m,i)=>`<span class="${i===0&&s.here?'current':''}">${m}</span>`).join('')}</div>
    </div>
    <button class="atlas-travel" id="atlas-travel" data-zone="${z.id}" ${s.here?'disabled':''}>${s.here?'Đang ở đây':'Đi tới'} <span aria-hidden="true">${s.here?'':'›'}</span></button>`;
}
export function mortalAtlasMarkup(zones,p,world,quest){
  const byId=new Map(zones.map(z=>[z.id,z]));
  if(world._atlasZone!==world.zone.id){
    world._atlasZone=world.zone.id;
    world._atlasSelected=byId.has(world.zone.id)?world.zone.id:(byId.has(quest?.targetZone)?quest.targetZone:'village');
  }
  const selected=byId.get(world._atlasSelected)||zones[0];
  world._atlasSelected=selected.id;
  const view=world._atlasView==='list'?'list':'map';
  const unlocked=zones.filter(z=>p.unlockedMaps?.includes(z.id)).length;
  const neighbors=atlasNeighbors(zones,selected.id);
  const paths=atlasRoutes(zones).map(e=>{
    const active=e.from===selected.id||e.to===selected.id;
    return `<path data-edge-a="${e.from}" data-edge-b="${e.to}" class="atlas-route ${active?'highlight':''}" d="${atlasRoutePath(e.from,e.to)}"/>`;
  }).join('');
  const nodes=zones.map((z,i)=>{
    const c=atlasCoordinates(z.id,i),s=status(z,p,world,quest),on=z.id===selected.id;
    return `<button type="button" class="atlas-node ${statusClass(s)} ${on?'selected':''} ${neighbors.has(z.id)?'route-neighbor':''}" style="--ax:${c.x}%;--ay:${c.y}%" data-atlas-select="${z.id}" aria-pressed="${on}" title="${z.name} · ${z.tier}">
      <span class="atlas-node-top">${marker(z,s)}${s.here?'<span class="atlas-node-note">Đang ở</span>':s.quest?'<span class="atlas-node-note">Nhiệm vụ</span>':''}</span>
      <span class="atlas-node-name">${z.name}</span>
    </button>`;
  }).join('');
  const list=groups.map(g=>`<section class="atlas-list-group"><h3>${g.name}</h3><div>${g.ids.filter(id=>byId.has(id)).map(id=>{
    const z=byId.get(id),s=status(z,p,world,quest);
    return `<button type="button" data-atlas-select="${id}" aria-pressed="${id===selected.id}" class="atlas-list-tile ${statusClass(s)} ${id===selected.id?'selected':''}">
      ${marker(z,s)}<span><b>${z.name}</b><small>${z.tier}</small></span><span class="atlas-list-chevron">›</span>
    </button>`;
  }).join('')}</div></section>`).join('');
  return `<section class="atlas-wrap">
      <div class="atlas-heading">
        <div><h3>Nhân Giới</h3><p>${unlocked}/${zones.length} vùng đã khám phá <span class="atlas-progress"><i style="width:${unlocked/zones.length*100}%"></i></span></p></div>
        <div class="atlas-switch"><button type="button" data-atlas-view="map" aria-pressed="${view==='map'}" class="${view==='map'?'active':''}">Sơ đồ</button><button type="button" data-atlas-view="list" aria-pressed="${view==='list'}" class="${view==='list'?'active':''}">Danh sách</button></div>
      </div>
      ${!byId.has(world.zone.id)?`<div class="atlas-location-note">Đang ở: <b>${world.zone.name}</b></div>`:''}
      <div class="atlas-detail" id="atlas-detail">${atlasDetail(selected,p,world,quest)}</div>
      <div class="atlas-map-view ${view==='map'?'':'hidden'}" id="atlas-map-view">
        <div class="atlas-canvas" aria-label="Sơ đồ tuyến cổng Nhân Giới">
          <div class="atlas-landscape atlas-north"></div><div class="atlas-landscape atlas-middle"></div><div class="atlas-landscape atlas-south"></div>
          <svg class="atlas-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>
          ${nodes}
        </div>
        <div class="atlas-legend"><span><i class="atlas-key current"></i> Vị trí</span><span><i class="atlas-key quest"></i> Chính tuyến</span><span><i class="atlas-key visited"></i> Đã mở</span><span><i class="atlas-key boss"></i> Yêu vương</span></div>
        <div class="atlas-hint">Chọn vùng để xem thông tin và dịch chuyển. Tuyến cổng của vùng đang chọn được làm nổi bật.</div>
      </div>
      <div class="atlas-list-view ${view==='list'?'':'hidden'}" id="atlas-list-view">${list}</div>
    </section>`;
}
