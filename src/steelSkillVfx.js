const TILE=160;
const TAU=Math.PI*2;
const FRAME={slash:0,bolt:1,vortex:2,burst:3,spirit:4,column:5};
const SCHOOLS={
  sword:{
    asset:'thanh-tu-kiem-atlas.png',edge:'#d9faff',spark:'#55bdff',
    skills:{
      s1:'slash',s2:'rain',s3:'thunder',s4:'converge',
      'sword-asc-1':'line','sword-asc-2':'orbit',
      'sword-study-1':'line','sword-study-8':'guard',
      'sword-legend-1':'line','sword-legend-2':'orbit',
      'sword-legend-3':'guard','sword-legend-4':'converge'
    }
  },
  blade:{
    asset:'xich-sa-dao-atlas.png',edge:'#ffe6a1',spark:'#ff793a',
    skills:{
      b1:'slash',b2:'projectile',b3:'eruption',b4:'dragon',
      'blade-asc-1':'fan','blade-asc-2':'eruption',
      'blade-study-1':'line','blade-study-8':'guard',
      'blade-legend-1':'fan','blade-legend-2':'orbit',
      'blade-legend-3':'guard','blade-legend-4':'dragon'
    }
  }
};

for(const school of Object.values(SCHOOLS)){
  if(typeof Image!=='function'||typeof URL!=='function')break;
  school.sheet=new Image();
  school.sheet.src=new URL('../assets/vfx/'+school.asset,import.meta.url).href;
}

export function hasSteelSkillArtwork(weapon,id){
  const school=SCHOOLS[weapon],sheet=school?.sheet;
  return Boolean(sheet?.complete&&sheet.naturalWidth===TILE*3&&sheet.naturalHeight===TILE*2&&Object.hasOwn(school.skills,id));
}

const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>1-(1-clamp(t))**3;
const fade=t=>clamp(1-t)**1.5;

function sprite(g,school,frame,x,y,size,angle,alpha,width=1,height=1){
  if(alpha<=0)return;
  g.save();
  g.translate(x,y);
  g.rotate(angle);
  g.globalAlpha=alpha;
  g.imageSmoothingEnabled=false;
  g.drawImage(school.sheet,frame%3*TILE,Math.floor(frame/3)*TILE,TILE,TILE,
    -size*width/2,-size*height/2,size*width,size*height);
  g.restore();
}

function ripple(g,school,x,y,radius,q,weight=.6){
  if(q<0||q>=1)return;
  const r=radius*(.20+.80*ease(q));
  g.globalAlpha=fade(q)*weight;
  g.strokeStyle=school.edge;
  g.lineWidth=1.25;
  g.beginPath();
  g.ellipse(x,y,r,r*.54,0,0,TAU);
  g.stroke();
  g.globalAlpha*=.58;
  g.strokeStyle=school.spark;
  g.lineWidth=3;
  g.beginPath();
  g.ellipse(x,y,r+4,(r+4)*.54,0,0,TAU);
  g.stroke();
}

function motes(g,school,x,y,radius,angle,spread,q,seed){
  if(q<0||q>=1)return;
  const reach=ease(q)*radius;
  for(let i=0;i<12;i++){
    const a=angle+(((i*.618+seed*.37)%1)-.5)*spread;
    const r=reach*(.30+(i*.37%1)*.70);
    const px=Math.cos(a)*r,py=Math.sin(a)*r*.79;
    const tail=3+(i%4)*1.8;
    g.globalAlpha=fade(q)*(.46+i%4*.15);
    g.strokeStyle=i%3===0?school.edge:school.spark;
    g.lineWidth=i%3===0?1.8:1.1;
    g.beginPath();
    g.moveTo(x+px,y+py-q*(12+i%4*5));
    g.lineTo(x+px-Math.cos(a)*tail,y+py-Math.sin(a)*tail-q*(12+i%4*5)+2);
    g.stroke();
  }
}

// Chỉ nhịp đầu và các mốc đánh bồi có ánh lóe. Thời điểm sát thương do hệ giao tranh quản lý.
function phaseAge(fx,age){
  if(fx.legend===4&&age>=1.55)return age-1.55;
  if(fx.legend===4&&age>=.85)return age-.85;
  if(fx.legend===2&&age>=.70)return age-.70;
  return age;
}

export function drawSteelSkillArtwork(g,fx,layer){
  if(!hasSteelSkillArtwork(fx.weapon,fx.skillId))return false;
  const school=SCHOOLS[fx.weapon],motion=fx.projectileImpact?'impact':school.skills[fx.skillId],sword=fx.weapon==='sword';
  const age=fx.maxLife-fx.life,t=clamp(age/fx.maxLife),beat=phaseAge(fx,age);
  const sx=fx.sourceX,sy=fx.sourceY,a=fx.angle,dx=Math.cos(a),dy=Math.sin(a);
  const r=fx.radius,x=fx.x,y=fx.y;
  const directed=['slash','line','projectile','fan'].includes(motion);
  const endX=directed?sx+dx*r*.65:x,endY=directed?sy+dy*r*.65:y;
  g.save();
  if(layer==='ground'){
    if(!directed){
      ripple(g,school,x,y,r,beat/.65);
      ripple(g,school,x,y,r*.82,(beat-.10)/.75,.35);
    }
    g.restore();
    return true;
  }

  if(motion==='slash'||motion==='fan'){
    const q=age/.55,p=ease(q);
    const count=motion==='fan'?3:1;
    for(let i=0;i<count;i++){
      const heading=a+(i-(count-1)/2)*.52;
      // The blade atlas opens to the left. Rotate its arc, keeping travel on the aim vector.
      const turn=heading+(sword?0:Math.PI);
      const distance=r*(.34+.26*p);
      const px=sx+Math.cos(heading)*distance,py=sy+Math.sin(heading)*distance-17;
      sprite(g,school,FRAME.slash,px,py,r*(1+.38*p),turn,fade(q)*.96);
    }
  }else if(motion==='line'||motion==='projectile'){
    const p=ease(age/.33),size=Math.min(170,Math.max(95,fx.width*2.5));
    if(motion==='line'){
      for(let i=2;i>=0;i--){
        const q=clamp(p-i*.09);
        sprite(g,school,FRAME.bolt,sx+dx*r*q,sy+dy*r*q-17,size,a,fade(age/.53)*(1-i*.26));
      }
    }else{
      // The projectile itself is rendered at its simulated position.
      sprite(g,school,FRAME.slash,sx+dx*24,sy+dy*24-17,92,a+Math.PI,fade(age/.27)*.72);
    }
  }else if(motion==='orbit'||motion==='guard'){
    const orbitRadius=r*(motion==='guard'?.45:.67),turn=t*(motion==='guard'?4.6:7.5);
    sprite(g,school,FRAME.vortex,x,y-14,orbitRadius*2.4,turn,fade(t)*.9,1,.8);
    for(let i=0;i<3;i++){
      const heading=turn+i*TAU/3;
      sprite(g,school,FRAME.bolt,x+Math.cos(heading)*orbitRadius,y+Math.sin(heading)*orbitRadius*.55-17,
        67,heading+Math.PI/2,fade(t)*.88);
    }
  }else if(motion==='rain'||motion==='converge'){
    const large=motion==='converge',count=large?5:3;
    for(let i=0;i<count;i++){
      const launch=(beat-i*.062)/.40;
      if(launch<0||launch>=1)continue;
      const offset=(i-(count-1)/2)*r*.25,drop=(1-ease(launch))*(large?147:105);
      sprite(g,school,FRAME.spirit,x+offset*(1+.45*(1-launch)),y-33-drop+Math.abs(offset)*.19,
        large?129:101,-offset*.005,Math.sin(launch*Math.PI)**.55);
    }
    const impact=(beat-.17)/.78;
    if(impact>=0)sprite(g,school,FRAME.burst,x,y-12,r*(.87+.85*ease(impact)),t*.24,fade(impact)*.92,1,.85);
  }else if(motion==='impact'){
    sprite(g,school,FRAME.burst,x,y-8,r*(.8+.8*ease(t)),a,fade(t)*.92);
  }else if(motion==='dragon'){
    const travel=ease(beat/.36);
    const distance=Math.hypot(x-sx,y-sy);
    const faceX=Math.cos(a)<0?-1:1;
    // Lật ngang theo hướng bay để đầu rồng luôn đứng thẳng.
    sprite(g,school,FRAME.spirit,sx+(x-sx)*travel+faceX*(!distance?32:0),sy+(y-sy)*travel-47,
      r*(.91+.43*travel),0,fade(beat/.67),faceX);
    const impact=(beat-.17)/.85;
    if(impact>=0)sprite(g,school,FRAME.burst,x,y-16,r*(.90+.95*ease(impact)),t*.38,fade(impact)*.9,1,.8);
  }else{
    const thunder=motion==='thunder',count=thunder?1:3;
    for(let i=0;i<count;i++){
      const q=(beat-i*.072)/.57;
      if(q<0||q>=1)continue;
      const offset=(i-(count-1)/2)*r*.37;
      const size=(thunder?230:133)*(.85+.15*ease(q));
      sprite(g,school,FRAME.column,x+offset,y-size*.40+Math.abs(offset)*.18,size,0,
        fade(q)*clamp((q+.05)*10),thunder?.95:1,1);
    }
    sprite(g,school,FRAME.burst,x,y-14,r*(.84+.85*ease(beat/.6)),0,fade(beat/.83)*.82,1,.73);
  }
  if(motion!=='projectile')motes(g,school,endX,endY-14,r*(directed?.52:.87),a,directed?Math.PI:TAU,beat/.95,fx.seed);
  g.restore();
  return true;
}

export function drawSteelProjectile(g,pr){
  if(pr.weaponId!=='blade'||pr.skillId!=='b2'||!hasSteelSkillArtwork('blade','b2'))return false;
  sprite(g,SCHOOLS.blade,FRAME.bolt,pr.x,pr.y,116,pr.angle||0,.97,1.18,.84);
  return true;
}
