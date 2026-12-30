// Chuyển động của 49 sprite riêng. Mỗi mục chọn dáng, điểm tựa và đòn đặc trưng.
const profiles={
 'tea:ape':['fighter','slam',.64,.56,1.04],
 'marsh:spider':['crawler','bite',.69,.51,.95],
 'sakura:ape':['fighter','sweep',.65,.54,1.20],
 'echo:spider':['crawler','slam',.61,.51,.79],
 'valley:spider':['crawler','bite',.68,.52,1.09],
 'valley:bear':['beast','claw',.67,.49,.89],
 'valley:bear:boss':['beast','roar',.64,.44,.70],
 'heart:spider':['crawler','pulse',.68,.53,.86],
 'lotus:tortoiseBoss':['shell','pulse',.76,.53,.60],
 'dragon:skeleton':['fighter','thrust',.66,.51,1.02],
 'dragon:tortoiseBoss':['shell','bite',.76,.55,.64],
 'heavenIsle:jadeFox':['beast','pulse',.73,.42,1.17],
 heavenCrane:['wings','thrust',.63,.39,1.08],
 gateGuardian:['fighter','slam',.66,.50,.65],
 lotusFairy:['float','pulse',.68,.47,1.08],
 cloudQilin:['beast','ram',.69,.46,.89],
 pearlRay:['wings','pulse',.67,.56,.88],
 coralJelly:['jelly','pulse',.57,.50,.77],
 royalCrab:['crawler','claw',.65,.58,.74],
 reefSerpent:['serpent','bite',.71,.42,1.14],
 seaDragonLord:['serpent','roar',.68,.41,.77],
 bladeWisp:['blades','thrust',.66,.49,1.17],
 ironWolf:['beast','bite',.71,.54,1.31],
 spectralKnight:['fighter','sweep',.68,.48,.85],
 bladeSwarm:['blades','sweep',.61,.51,1.36],
 swordSovereign:['fighter','sweep',.65,.41,.78],
 orbitCore:['blades','pulse',.57,.50,.92],
 constellationDeer:['beast','ram',.73,.43,1.05],
 starMoth:['wings','pulse',.63,.48,1.38],
 astralSentinel:['fighter','slam',.66,.48,.75],
 celestialMonarch:['float','pulse',.66,.46,.71],
 lightningFox:['beast','claw',.73,.50,1.40],
 thunderHawk:['wings','claw',.68,.51,1.22],
 skyRyu:['serpent','thrust',.73,.43,1.04],
 thunderAutomaton:['fighter','slam',.70,.49,.70],
 phoenixEmpress:['wings','roar',.68,.43,.90],
 sunGateWarden:['fighter','ram',.69,.49,.74],
 pearlBellJelly:['jelly','pulse',.58,.45,.93],
 bellForgeTitan:['fighter','slam',.68,.56,.66],
 archiveSilentKnight:['fighter','thrust',.72,.50,.96],
 prismRuneObelisk:['blades','pulse',.56,.48,.82],
 'huyet_sa_hoang:scorpion':['crawler','thrust',.69,.57,1.16],
 'huyet_sa_hoang:bandit':['fighter','sweep',.70,.53,1.20],
 'huyet_sa_hoang:cultivator':['float','pulse',.71,.48,1.03],
 'u_minh_ma_uyen:wraith':['float','claw',.72,.46,.88],
 'u_minh_ma_uyen:bat':['wings','bite',.62,.50,1.44],
 'u_minh_ma_uyen:rogue':['fighter','thrust',.70,.55,1.37],
 'tea:studio_region_tea_boss_mon:boss':['fighter','slam',.71,.57,.80],
 'sakura:studio_region_sakura_boss_mon:boss':['fighter','sweep',.73,.49,.82]
};
export const FRONTIER_MOTION_KEYS=Object.freeze(Object.keys(profiles));

const TAU=Math.PI*2, PAD=12, GRID=12, CACHE_LIMIT=216;
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
const square=x=>x*x;
const frameCache=new Map(), sources=new WeakMap();

export function frontierMotionPose(enemy,time,rate=1){
 const cycle=(t,n)=>Math.floor(((t%1+1)%1)*n);
 if(enemy.dead)return {state:'idle',frame:0,total:8};
 if(enemy.attackAnim>0){
  return {state:'strike',frame:Math.min(7,Math.floor(clamp(1-enemy.attackAnim/.28)*8)),total:8};
 }
 if(enemy.cast?.total>0){
  const progress=clamp(1-enemy.cast.left/enemy.cast.total);
  return {state:'prepare',frame:Math.min(7,Math.floor(progress*8)),total:8};
 }
 if(enemy.moving)return {state:'move',frame:cycle((enemy.walkAnim||0)*rate*.90,12),total:12};
 return {state:'idle',frame:cycle(time*.68*rate+(enemy.id||0)*.173,8),total:8};
}

// Các điểm x,y dưới đây ở hệ tọa độ của hình gốc (0–1).
// Dịch từng vùng có trọng số, để chân xa và chân gần không cùng nhấc.
export function frontierMotionOffset(key,x,y,pose){
 const [body,attack,hx,hy,rate]=profiles[key];
 const {state,frame,total}=pose;
 const p=frame/(total-1), angle=TAU*frame/total;
 const wave=Math.sin(angle), moving=state==='move';
 const prepare=state==='prepare'?p*p:0;
 const strike=state==='strike'?(p<.24?.36+p/.24*.64:1-(p-.24)/.76):0;
 const action=prepare+strike;
 const nearHead=Math.exp(-22*square(x-hx)-13*square(y-hy+.14));
 const upper=clamp((.62-y)*2.6), lower=clamp((y-.53)*2.35);
 const flank=clamp(Math.abs(x-hx)*2.6);
 const back=clamp((.62-x)*2.1);
 const front=clamp((x-.42)*2.2);
 const alternate=Math.sin(angle+x*7.4);
 let dx=0,dy=0;
 if(body==='fighter'){
  const hand=clamp(1-Math.abs(y-.58)*4)*front;
  dx=lower*alternate*(moving?7:1.2)-prepare*4*hand;
  dy=-lower*Math.max(0,alternate)*(moving?9:1)+wave*upper*.9;
  dx+=strike*12*hand;
  dy+=(prepare*-5+strike*4)*hand;
 }else if(body==='beast'||body==='shell'){
  const heavy=body==='shell';
  dx=lower*alternate*(moving?(heavy?5:9):.8)+back*upper*wave*3;
  dy=-lower*Math.max(0,alternate)*(moving?(heavy?6:10):1)+nearHead*wave*1.7;
  dx+=(strike*10-prepare*5)*nearHead;
  dy+=action*lower*1.8;
 }else if(body==='crawler'){
  const legs=clamp((y-.40)*2.1)*(flank*.7+.3);
  dx=legs*Math.sin(angle+x*14)*(moving?9:2);
  dy=-legs*Math.max(0,Math.sin(angle+x*14))*(moving?11:3);
  dx+=(strike*10-prepare*6)*front*clamp(y+.15);
 }else if(body==='wings'){
  const wings=flank*(.3+upper*.7);
  dx=wave*wings*(moving?4.6:2.6);
  dy=Math.sin(angle-x*2.1)*wings*(moving?16:9);
  dy+=(prepare*-8+strike*11)*wings;
  dx+=strike*7*nearHead;
 }else if(body==='serpent'){
  const tail=back*.6+lower*.4;
  dx=Math.sin(angle-y*5)*tail*(moving?12:5);
  dy=Math.cos(angle-x*4.4)*tail*(moving?9:4);
  dx+=(strike*10-prepare*4)*nearHead;
 }else if(body==='jelly'){
  dx=Math.sin(angle-y*7+x*3)*lower*(moving?12:7);
  dy=lower*(wave*(moving?11:6)+prepare*6-strike*7)-upper*wave*3;
  dx+=(x-.5)*(strike*19-prepare*10)*clamp(1-y);
 }else{
  const trailing=back*.55+lower*.45;
  dx=Math.sin(angle-y*5)*trailing*(moving?10:5);
  dy=Math.cos(angle+x*5)*flank*(moving?8:4);
  if(body==='blades'){
   dx+=(x-.5)*(strike*16-prepare*11);
   dy+=(y-.5)*(strike*16-prepare*11)+alternate*flank*3;
  }else dx+=(strike*8-prepare*4)*front;
 }
 const arm=front*clamp(1-Math.abs(y-.59)*2.6);
 if(attack==='slam')dy+=arm*(-prepare*9+strike*13);
 if(attack==='sweep'){dx+=arm*(strike*9-prepare*6);dy+=arm*(strike*10-prepare*5);}
 if(attack==='thrust')dx+=arm*(strike*12-prepare*6);
 if(attack==='claw'){dx+=arm*strike*8;dy-=arm*strike*7;}
 if(attack==='ram'){dx+=nearHead*(strike*13-prepare*4);dy+=nearHead*strike*5;}
 if(attack==='bite'||attack==='roar'){
  dx+=nearHead*(strike*10-prepare*3);
  dy+=front*clamp((y-hy)*3)*action*(attack==='roar'?12:7)-nearHead*action*4;
 }
 if(attack==='pulse'){
  dx+=(x-.5)*action*(strike>0?12:-8);
  dy+=(y-.48)*action*(strike>0?10:-7);
 }
 return [dx*(.86+rate*.14),dy*(.86+rate*.14)];
}

function bake(source,key,pose){
 const w=source.width,h=source.height,dw=w+2*PAD,dh=h+2*PAD;
 let original=sources.get(source);
 if(!original){
  original=source.getContext('2d').getImageData(0,0,w,h).data;
  sources.set(source,original);
 }
 const canvas=document.createElement('canvas');
 canvas.width=dw;canvas.height=dh;
 const ctx=canvas.getContext('2d');
 const result=ctx.createImageData(dw,dh);
 const size=GRID+1;
 const points=Array.from({length:size*size},(_,i)=>frontierMotionOffset(key,
   (i%size*dw/GRID-PAD)/w,(Math.floor(i/size)*dh/GRID-PAD)/h,pose));
 // Lấy mẫu ngược theo lưới, giữ pixel sắc và tránh vết hở giữa các phần.
 for(let y=0;y<dh;y++){
  const gy=y*GRID/dh,iy=Math.floor(gy),v=gy-iy;
  for(let x=0;x<dw;x++){
   const gx=x*GRID/dw,ix=Math.floor(gx),u=gx-ix,i=iy*size+ix;
   const a=points[i],b=points[i+1],c=points[i+size],d=points[i+size+1];
   const sx=Math.round(x-PAD-((a[0]*(1-u)+b[0]*u)*(1-v)+(c[0]*(1-u)+d[0]*u)*v));
   const sy=Math.round(y-PAD-((a[1]*(1-u)+b[1]*u)*(1-v)+(c[1]*(1-u)+d[1]*u)*v));
   if(sx<0||sy<0||sx>=w||sy>=h)continue;
   const from=(sy*w+sx)*4,to=(y*dw+x)*4;
   if(!original[from+3])continue;
   for(let ch=0;ch<4;ch++)result.data[to+ch]=original[from+ch];
  }
 }
 ctx.putImageData(result,0,0);
 return {canvas,padding:PAD,sourceWidth:w,sourceHeight:h,state:pose.state,frame:pose.frame};
}

export function getFrontierMotionFrame(source,key,enemy,time){
 if(!source||!profiles[key]||typeof document==='undefined'||enemy.dead)return null;
 const pose=frontierMotionPose(enemy,time,profiles[key][4]);
 const id=key+':'+pose.state+':'+pose.frame;
 let frame=frameCache.get(id);
 if(frame)frameCache.delete(id);
 else frame=bake(source,key,pose);
 frameCache.set(id,frame);
 if(frameCache.size>CACHE_LIMIT)frameCache.delete(frameCache.keys().next().value);
 return frame;
}
