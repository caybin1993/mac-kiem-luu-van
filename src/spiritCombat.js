const TAU=Math.PI*2;
const styles={
 heaven:{name:'Vân Liên Thiên Trận',color:'#b8ffe1',radius:55,pattern:'petals'},
 sea:{name:'Bích Hải Triều Tịch',color:'#86f2ff',radius:58,pattern:'wave'},
 swords:{name:'Vạn Nhẫn Kiếm Tuyến',color:'#e2caff',radius:48,pattern:'cross'},
 astral:{name:'Tinh Hà Toàn Chuyển',color:'#ffdf9e',radius:52,pattern:'orbit'},
 thunder:{name:'Cửu Tiêu Lạc Lôi',color:'#ffe1a7',radius:62,pattern:'thunder'}
};
// Every marked circle is visible before impact; players are damaged at most once per cast.
export function spiritBossCast(zone,e,player,base){
 const style=zone.bossCast||styles[zone.biome];if(!style)return base;
 const x=player.x,y=player.y,amp=e.phase===2?1.2:1,rr=style.radius*amp,angle=Math.atan2(y-e.y,x-e.x),zones=[];
 const put=(dx,dy,r=rr)=>zones.push({x:x+dx,y:y+dy,radius:r});
 if(style.pattern==='petals'){
  put(0,0,rr);for(let i=0;i<4;i++){const a=i*TAU/4+Math.PI/4;put(Math.cos(a)*80,Math.sin(a)*80,rr*.69);}
 }else if(style.pattern==='wave'){
  for(let i=-2;i<=2;i++)put(Math.cos(angle+Math.PI/2)*i*57,Math.sin(angle+Math.PI/2)*i*57,rr*.92);
 }else if(style.pattern==='cross'){
  put(0,0,rr);for(let i=0;i<4;i++){const a=i*TAU/4+angle;put(Math.cos(a)*85,Math.sin(a)*85,rr*.8);}
 }else if(style.pattern==='orbit'){
  put(0,0,rr*.9);for(let i=0;i<6;i++){const a=i*TAU/6+angle;put(Math.cos(a)*106,Math.sin(a)*106,rr*.66);}
 }else{
  put(0,0,rr);for(let i=0;i<3;i++){const a=i*TAU/3+angle;put(Math.cos(a)*105,Math.sin(a)*105,rr*.77);}
 }
 const valid=zones.map(a=>({...a,x:Math.max(45,Math.min(zone.w-45,a.x)),y:Math.max(55,Math.min(zone.h-55,a.y))}));
 return {...base,total:Math.max(1.02,base.total),left:Math.max(1.02,base.left),radius:rr,zones:valid,spiritStyle:style.pattern,color:style.color,name:style.name};
}
export const threatAreas=cast=>cast?.zones?.length?cast.zones:cast?[cast]:[];
export const threatHits=(cast,x,y,padding=0)=>threatAreas(cast).some(a=>Math.hypot(x-a.x,y-a.y)<=a.radius+padding);
export function drawSpiritThreat(g,e,t){
 const a=e.cast;if(!a?.spiritStyle)return false;const progress=Math.min(1,1-a.left/a.total);
 g.save();g.lineJoin='round';g.lineWidth=2;g.strokeStyle='#ff746e';g.fillStyle='#ed55472c';
 for(const z of a.zones){g.globalAlpha=.85;g.beginPath();g.arc(z.x,z.y,z.radius,0,TAU);g.fill();g.stroke();g.strokeStyle=a.color;g.globalAlpha=.85;g.beginPath();g.arc(z.x,z.y,z.radius-4,-Math.PI/2,-Math.PI/2+TAU*progress);g.stroke();g.strokeStyle='#ff746e';}
 g.globalAlpha=.52;g.strokeStyle=a.color;g.setLineDash([6,6]);g.beginPath();g.moveTo(e.x,e.y);g.lineTo(a.x,a.y);g.stroke();g.setLineDash([]);
 g.globalAlpha=.9;g.font='bold 12px sans-serif';g.textAlign='center';g.fillStyle='#101d30db';const width=g.measureText(a.name).width+16;g.fillRect(a.x-width/2,a.y-12,width,20);g.fillStyle=a.color;g.fillText(a.name,a.x,a.y+2);g.restore();return true;
}
