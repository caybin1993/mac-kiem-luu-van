import {taperPreviousFanVisual} from './flowerFanVfx.js?v=20261230-fan-petals';
import {drawFanBurst,fanGlow,fanLightRibbon,drawFanGather,drawFanTrail,drawFanPetalFall} from './flowerFanLight.js?v=20261230-fan-petals';
import {formatNumber} from './progressionFeedback.js?v=20261226p';
import {drawFanSprite} from './flowerFanSprites.js?v=20261230-fan-petals';
const OPEN_TIME=.30;
const RELEASE_TIME=.38;
const PULSES=[{time:.54,share:.42},{time:.90,share:.58}];
const DURATION=2.30;
const TAU=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n));

export function startFlowerFanCast(world,skill,stats,x,y,angle){
  taperPreviousFanVisual(world);
  world.player.castLock=Math.max(world.player.castLock||0,RELEASE_TIME);
  world.effects.push({type:'flowerFanCast',x,y,sourceX:world.player.x,sourceY:world.player.y-15,
    angle,radius:skill.radius,power:skill.power,slow:skill.slow,stats,life:DURATION,maxLife:DURATION,next:0});
}

export function tickFlowerFanCast(world,fx,dt){
  if(world.player.defeatTimer>0){fx.life=0;return;}
  const elapsed=fx.maxLife-fx.life+dt;
  const zone=world.zone;
  while(fx.next<PULSES.length&&elapsed>=PULSES[fx.next].time){
    const beat=fx.next++,pulse=PULSES[beat];
    let damage=0,crits=0;
    const onDamageText=(amount,critical)=>{damage+=amount;if(critical)crits++;};
    for(const enemy of world.enemies){
      if(world.zone!==zone)break;
      if(enemy.dead)continue;
      const distance=enemy.rig?enemy.rig.target(enemy,fx.x,fx.y):Math.hypot(enemy.x-fx.x,enemy.y-fx.y);
      if(distance>fx.radius)continue;
      if(fx.slow)enemy.slowTimer=Math.max(enemy.slowTimer||0,fx.slow);
      world.damageEnemy(enemy,fx.stats.atk*fx.stats.skillDmgMult*fx.power*pulse.share,fx.stats,true,'player',onDamageText);
    }
    if(damage>0&&world.zone===zone){
      const label=world.spawnText(fx.x,fx.y,formatNumber(damage)+(crits?'!':''),crits?'#ffe3a2':'#fff0fc',false,'fanDamage');
      label.fanRadius=fx.radius;
      label.fanBeat=beat;
      label.vy=0;
    }
    world.shake=Math.max(world.shake||0,fx.next===2?3:2);
  }
}

export function drawFanDamageText(g,label,camera,width,height,zoom,insets){
  const age=.85-label.life;
  const opacity=clamp((age-.07)/.12)*clamp(label.life/.27);
  if(!opacity)return;
  g.save();
  g.font='bold '+(12/zoom)+'px sans-serif';
  g.textAlign='center';
  const margin=(g.measureText(label.text).width/2)+8/zoom;
  const top=camera.y+((insets?.top||0)+15)/zoom;
  const bottom=camera.y+height-((insets?.bottom||0)+10)/zoom;
  const spacing=(12+age*16)/zoom,offset=label.fanBeat*15/zoom;
  const above=label.y-label.fanRadius-spacing,below=label.y+label.fanRadius+spacing;
  const upper=above>=top||label.y-top>=bottom-label.y;
  const x=Math.max(camera.x+margin,Math.min(camera.x+width-margin,label.x));
  const y=upper?Math.max(top+offset,Math.min(bottom,above+offset)):Math.min(bottom-offset,Math.max(top,below-offset));
  g.globalAlpha=opacity;
  g.strokeStyle='#19111f';
  g.lineWidth=2.5/zoom;
  g.lineJoin='round';
  g.fillStyle=label.color;
  g.strokeText(label.text,x,y);
  g.fillText(label.text,x,y);
  g.restore();
}

function ring(g,x,y,r,color,width,alpha){
  g.globalAlpha=alpha;
  g.strokeStyle=color;
  g.lineWidth=width;
  g.beginPath();
  g.arc(x,y,Math.max(1,r),0,TAU);
  g.stroke();
}

export function drawFlowerFanCast(g,fx,ground){
  const age=fx.maxLife-fx.life, r=fx.radius;
  const wind=clamp(age/OPEN_TIME);
  const tail=1-clamp((age-PULSES[1].time)/1.04);
  g.save();
  if(ground){
    ring(g,fx.x,fx.y,r,'#29162b',6,.82*tail);
    ring(g,fx.x,fx.y,r,'#f8c685',2.4,.96*tail);
    for(const [beat,pulse] of PULSES.entries()){
      const p=(age-pulse.time)/.82;
      if(p>=0&&p<1)drawFanBurst(g,fx,beat,p,true);
    }
  }else{
    if(age>1.31)drawFanPetalFall(g,fx,clamp((age-1.31)/(DURATION-1.31)));
    if(age<PULSES[0].time+.13){
      const openness=.13+1.24*(1-(1-wind)**2);
      const release=clamp((age-RELEASE_TIME)/(PULSES[0].time-RELEASE_TIME)), lift=Math.sin(release*Math.PI)*18;
      drawFanTrail(g,fx,release,1);
      g.save();
      g.translate(fx.sourceX+(fx.x-fx.sourceX)*release,fx.sourceY+(fx.y-13-fx.sourceY)*release-lift);
      g.rotate(fx.angle+Math.PI*.20*(1-release));
      const energy=1-clamp((age-PULSES[0].time)/.13);
      const reach=53+52*wind;
      fanGlow(g,reach*.45,0,reach*.75,energy*.38);
      drawFanGather(g,wind,energy*(1-release));
      const open=clamp((wind-.30)/.52);
      const art={size:reach*1.84,anchorX:.20,angle:0};
      const drawn=drawFanSprite(g,'folded',{...art,alpha:energy*(1-open)});
      drawFanSprite(g,'open',{...art,alpha:energy*open});
      if(!drawn){
        g.globalAlpha=energy;
        const fabric=g.createLinearGradient(0,0,reach,0);
        fabric.addColorStop(0,'#642551');fabric.addColorStop(.48,'#cf4eab');fabric.addColorStop(1,'#ffade9');
        g.fillStyle=fabric;
        g.strokeStyle='#ffe1b7';
        g.lineWidth=3;
        g.beginPath();g.moveTo(-8,0);g.arc(0,0,reach,-openness,openness);g.closePath();g.fill();g.stroke();
        fanLightRibbon(g,reach,-openness,2*openness,13,energy,'#ff4ed5','#fff2c5');
        for(let i=-4;i<=4;i++){
          const a=i*openness/4.3;
          g.strokeStyle=i%2?'#ffd098':'#7e3d61';
          g.lineWidth=i%2?2.2:1.4;
          g.beginPath();g.moveTo(-7,0);g.lineTo(Math.cos(a)*reach,Math.sin(a)*reach);g.stroke();
        }
        g.fillStyle='#ffdfa1';g.fillRect(-14,-3,16,6);
      }
      g.restore();
    }
    for(const [beat,pulse] of PULSES.entries()){
      const p=(age-pulse.time)/(beat?.99:.85);
      if(p<0||p>=1)continue;
      drawFanBurst(g,fx,beat,p,false);
      const core=1-clamp(p/.48);
      const bloomDrawn=drawFanSprite(g,'blossom',{
        x:fx.x,y:fx.y-13,size:r*(.40+.82*p),angle:beat*.42+p*1.3,alpha:core*.92
      });
      if(!bloomDrawn){
        for(let i=0;i<6;i++){
          const a=i*TAU/6+beat*.6+p;
          const length=r*(.12+.47*p);
          g.save();
          g.translate(fx.x,fx.y-11);
          g.rotate(a);
          g.globalAlpha=core*.85;
          g.fillStyle=beat?'#ff99d4':'#f6bddf';
          g.strokeStyle='#ffe7b7';
          g.lineWidth=1.5;
          g.beginPath();g.moveTo(0,0);
          g.quadraticCurveTo(length*.57,-length*.27,length,0);
          g.quadraticCurveTo(length*.57,length*.27,0,0);g.fill();g.stroke();
          g.restore();
        }
      }
      for(let i=0;i<24;i++){
        const angle=i*2.39996+beat*.9;
        const a=angle+p*(beat?5.5:4.8),dist=r*(.14+1.01*(1-(1-p)**2))*(.54+(i%5)*.115);
        g.save();
        g.translate(fx.x+Math.cos(a)*dist,fx.y+Math.sin(a)*dist-24*Math.sin(p*Math.PI));
        g.rotate(a+p*3);
        g.globalAlpha=(1-p)**.9;
        g.strokeStyle=i%3?'#ff8eda':'#d6a2ff';
        g.lineWidth=1.6;
        g.beginPath();g.moveTo(-4,0);g.quadraticCurveTo(-11,1,-17,5);g.stroke();
        g.fillStyle=i%5===0?'#ffe2aa':i%3===0?'#d9a4ff':'#ffa6df';
        g.beginPath();g.moveTo(-7,-1);g.lineTo(-1,-4);g.lineTo(7,0);g.lineTo(0,4);g.closePath();g.fill();
        g.restore();
      }
    }
  }
  g.restore();
}
