const TAU=Math.PI*2;

// Mỗi hệ có một hình pixel riêng. 1 là bóng, 2 là thân, 3 là cạnh bắt sáng.
const schools={
  staff:{shape:['...3...','..323..','..321..','.32221.','..221..','...2...','...1...'],rise:-48,aspect:1.15},
  bow:{shape:['......3','....332','..3321.','33221..','.211...','12.....','1......'],rise:10,aspect:.72},
  spear:{shape:['......3','....332','..33221','...221.','..231..','.231...','23.....'],rise:7,aspect:.82},
  umbrella:{shape:['..333..','.32223.','3222223','3212123','...3...','...3...','..32...'],rise:32,aspect:.98},
  scythe:{shape:['...333.','..32...','.32....','.32....','.322...','..322..','...333.'],rise:-18,aspect:1.07},
  fist:{shape:['...33..','.33321.','3222221','3222211','.22211.','..211..','...1...'],rise:-38,aspect:1.21},
  zither:{shape:['....333','...323.','...3...','...3...','.333...','3223...','.33....'],rise:-49,aspect:.88},
  banner:{shape:['...3...','..323..','.32213.','3222113','3331333','.1...1.','...1...'],rise:-52,aspect:.91},
  claw:{shape:['..3.3.3','.323232','3232321','212121.','1.1.1..','.......','.......'],rise:8,aspect:1.08}
};

const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>1-(1-clamp(t))**3;

export const hasSchoolAftermath=weapon=>Object.hasOwn(schools,weapon);

for(const look of Object.values(schools)){
  look.pixels=look.shape.flatMap((row,y)=>Array.from(row,(tone,x)=>
    tone==='.'?null:[x-3.5,y-3.5,Number(tone)-1]).filter(Boolean));
  look.pixels.sort((a,b)=>a[2]-b[2]);
}

function paintGlyph(ctx,pixels,palette,x,y,unit,angle,alpha){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  // Viền tối tách hình nhỏ khỏi nền đá và các quầng sáng ở phía sau.
  ctx.globalAlpha=alpha*.82;
  ctx.fillStyle='#152331';
  for(const [px,py] of pixels)ctx.fillRect(px*unit-.55,py*unit-.55,unit+1.1,unit+1.1);
  ctx.globalAlpha=alpha;
  let last=-1;
  for(const [px,py,tone] of pixels){
    if(last!==tone){ctx.fillStyle=palette[tone];last=tone;}
    ctx.fillRect(px*unit,py*unit,unit,unit);
  }
  ctx.restore();
}

function sweep(ctx,x,y,rx,ry,angle,start,end,width,color,opacity){
  ctx.globalAlpha=opacity;
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,angle,start,end);
  ctx.stroke();
}

function directedEcho(ctx,fx,look,t,tail,radius){
  const {angle,sourceX,sourceY,style,form}=fx;
  const palette=[style.deep,style.color,style.edge];
  const wide=form==='cone'||form==='fan';
  const distance=(.16+.72*ease(t))*radius;
  const span=wide?.78:.19;
  for(let i=-2;i<=2;i++){
    const heading=angle+i*span*.44;
    const travel=distance*(1-Math.abs(i)*.087);
    const x=sourceX+Math.cos(heading)*travel;
    const y=sourceY+Math.sin(heading)*travel-15+look.rise*t*.44;
    const tilt=look.rise<0?Math.sin(t*2+i)*.28:heading+.72;
    if(wide){
      sweep(ctx,x,y,18+36*t,8+15*t,heading,-.78,.78,4*tail+1,style.deep,tail*.68);
      sweep(ctx,x,y,18+36*t,8+15*t,heading,-.70,.63,1.2,style.edge,tail*.76);
    }
    paintGlyph(ctx,look.pixels,palette,x,y,2.15-t*.84,tilt,tail*.84);
  }
}

export function drawSchoolAftermath(ctx,fx,layer){
  if(!hasSchoolAftermath(fx.weapon)||!fx.style||!fx.maxLife)return;
  const look=schools[fx.weapon];
  const age=fx.maxLife-fx.life;
  const beat=fx.legend===4&&age>=1.55?1.55:fx.legend===4&&age>=.85?.85:fx.legend===2&&age>=.70?.70:0;
  const t=clamp((age-beat)/(fx.legend?1.08:fx.maxLife*.91));
  const tail=Math.pow(1-t,1.4)*Math.min(1,(t+.03)*8);
  if(tail<.03)return;
  const defensive=fx.form==='heal'||fx.form==='guard';
  const aimed=['line','fan','cone'].includes(fx.form);
  const x=fx.x,y=fx.y;
  const radius=Math.min(fx.radius,fx.legend?225:170);
  const pulse=radius*(.24+.69*ease(t));
  const {style}=fx;
  ctx.save();
  if(fx.form==='proj'){
    if(layer==='front'){
      const palette=[style.deep,style.color,style.edge];
      const q=ease(t);
      for(let i=-1;i<=1;i++){
        const a=fx.angle+i*.8;
        const distance=10+q*33;
        paintGlyph(ctx,look.pixels,palette,fx.sourceX+Math.cos(a)*distance,
          fx.sourceY+Math.sin(a)*distance-15,2.4-t,0,tail*(1-q));
      }
    }
  }else if(aimed){
    if(layer==='front')directedEcho(ctx,fx,look,t,tail,radius);
  }else if(layer==='ground'){
    const r=defensive?pulse*.72:pulse;
    for(let i=0;i<3;i++){
      const a=i*TAU/3+t*1.3;
      sweep(ctx,x,y,r,r*.55*look.aspect,0,a,a+1.32,5,style.deep,tail*.47);
      sweep(ctx,x,y,r+2,r*.55*look.aspect,0,a+.10,a+1.18,1.4,style.edge,tail*.69);
    }
  }else{
    const palette=[style.deep,style.color,style.edge];
    for(let i=0;i<(fx.slot>=3||fx.legend?9:6);i++){
      const a=i*2.39996+t*(defensive?2.4:1.2);
      const travel=pulse*(.45+(i%3)*.24)*(defensive?.78:1);
      const px=x+Math.cos(a)*travel;
      const py=y+Math.sin(a)*travel*.55-15+look.rise*t;
      const angle=fx.weapon==='fist'?t*2+i:Math.sin(t*3+i)*.35;
      paintGlyph(ctx,look.pixels,palette,px,py,(2.3+(i%3)*.5)*(1-t*.47),angle,tail*.92);
      ctx.globalAlpha=tail*.69;
      ctx.fillStyle=style.edge;
      ctx.fillRect(px+Math.sin(a)*7,py+8,2,2);
    }
  }
  ctx.restore();
}

export function drawSchoolProjectileTrace(ctx,projectile,style){
  if(!projectile.isSkill||(projectile.age||0)<(projectile.releaseDelay||0)||!hasSchoolAftermath(projectile.weaponId)||!style)return;
  const look=schools[projectile.weaponId];
  const a=projectile.angle||0;
  const dx=Math.cos(a),dy=Math.sin(a);
  const palette=[style.deep,style.color,style.edge];
  for(let i=3;i>=1;i--){
    const distance=i*(projectile.weaponId==='bow'?14:11);
    const sway=Math.sin((projectile.age||0)*13-i*.68)*look.aspect*i*2;
    paintGlyph(ctx,look.pixels,palette,projectile.x-dx*distance-dy*sway,projectile.y-dy*distance+dx*sway,
      2.15-i*.26,projectile.weaponId==='bow'?a+.76:0,.81-i*.13);
  }
}
