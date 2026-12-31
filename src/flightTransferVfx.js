const DUST_SECONDS = .28;

/** Draw at the ground anchor, independently of the rider and the sword. */
export function drawFlightTransferVfx(ctx, motion, now, x, groundY, angle, scale) {
  const contactTime = motion.flightContactTime;
  if (contactTime === now && motion.landingDust?.time !== contactTime) {
    motion.landingDust = {time:contactTime,x,y:groundY};
  }

  const lift = motion.flightProgress;
  if (motion.flying && lift > 0 && lift < 1) {
    ctx.save();
    ctx.translate(x,groundY - 12*lift*scale);
    ctx.scale(scale,scale);
    ctx.rotate(.25*Math.sin(angle*2));
    ctx.globalAlpha *= .65*Math.sin(Math.PI*lift);
    ctx.strokeStyle = '#bbf5ec';
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    for (let i=0;i<3;i++) {
      const radius = 10 + lift*13 + i*3;
      const phase = lift*2.2 + i*2.1;
      ctx.beginPath();
      ctx.ellipse(0,-i*3,radius,radius*.28,0,phase,phase+1.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  const dust = motion.landingDust;
  if (!dust) return;
  const age = (now-dust.time)/DUST_SECONDS;
  if (age >= 1) {
    motion.landingDust = null;
    return;
  }
  ctx.save();
  ctx.translate(dust.x,dust.y);
  ctx.scale(scale,scale);
  ctx.globalAlpha *= .38*(1-age)*(1-age);
  ctx.fillStyle = '#c7b9a0';
  for (let i=0;i<6;i++) {
    const side = i%2 ? 1 : -1;
    const spread = Math.floor(i/2);
    const x = side*(4+spread*3+age*(11+spread*5));
    const y = -Math.sin(age*Math.PI*.75)*(3+spread*2);
    const size = spread===2 ? 2 : 3;
    ctx.fillRect(Math.round(x),Math.round(y),size,size);
  }
  ctx.restore();
}
