import { drawSpiritThreat } from './spiritCombat.js';
// Expansion combat and instance settings. Uses the existing pixel-art assets.
export const DUNGEON = {
  name: 'Cổ Mộ Tàng Kiếm',
  waves: [
    { name: 'Hộ vệ cổ mộ', kinds: ['skeleton', 'skeleton', 'spider'], hp: 10, atk: .14 },
    { name: 'Ma linh thức tỉnh', kinds: ['bear', 'wolfBoss', 'spider', 'skeleton'], hp: 14, atk: .18 },
    { name: 'Huyền Giáp Kiếm Chủ', kinds: ['tortoiseBoss'], hp: 48, atk: .28, boss: true }
  ],
  reward: { jade: 160, iron: 3, sand: 2 }
};

export function drawThreat(ctx, e, time) {
  const a = e.cast;
  if (!a) return;
  if(drawSpiritThreat(ctx,e,time))return;
  const progress = Math.min(1, 1 - a.left / a.total);
  ctx.save();
  if(e.role==="ranged"){
    ctx.strokeStyle="rgba(247,170,95,.75)";ctx.lineWidth=2;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(e.x,e.y-10);ctx.lineTo(a.x,a.y);ctx.stroke();ctx.setLineDash([]);
  }
  ctx.translate(a.x, a.y);
  const radius = a.radius;
  ctx.fillStyle = 'rgba(255,68,67,.16)';
  ctx.strokeStyle = 'rgba(255,103,88,.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,79,54,.22)';
  ctx.beginPath(); ctx.arc(0, 0, radius * progress, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffcf83'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2); ctx.stroke();
  if(e.role==='heavy'){
    ctx.strokeStyle='#ffaf73';ctx.lineWidth=2;ctx.strokeRect(-radius*.62,-radius*.62,radius*1.24,radius*1.24);
  }
  if (e.boss) {
    ctx.rotate(time * .65);
    ctx.setLineDash([5, 7]); ctx.strokeStyle = '#fff0b8';
    ctx.beginPath(); ctx.arc(0, 0, radius - 7, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

export function drawImpact(ctx, fx) {
  const p = 1 - fx.life / fx.maxLife;
  const r = 8 + p * fx.radius;
  ctx.save();
  ctx.translate(fx.x, fx.y);
  ctx.rotate(fx.angle || 0);
  ctx.globalAlpha = (1 - p) * .88;
  ctx.strokeStyle = fx.color;
  ctx.lineWidth = Math.max(1, 4 * (1 - p));
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * .65, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + p;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * .65, Math.sin(a) * r * .65);
    ctx.lineTo(Math.cos(a) * (r + 9), Math.sin(a) * (r + 9));
    ctx.stroke();
  }
  ctx.restore();
}

export function drawMonsterAnimated(ctx, spr, e, time, w, h, body=null, motion=null) {
  const dying = e.dead;
  const d = dying ? Math.min(1, 1 - (e.deathAnim || 0) / .7) : 0;
  const phase = e.walkAnim || 0;
  const moving = e.moving && !e.cast;
  const wind = e.cast ? 1 - e.cast.left / e.cast.total : 0;
  const strike = Math.min(1, (e.attackAnim || 0) / .28);
  const hurt = Math.min(1, (e.hitFlash || 0) / .16);
  const step = moving ? Math.abs(Math.sin(phase * 5)) : 0;
  const bob = body?.flying&&!dying?5+Math.sin(time*(moving?6:3.5)+e.id)*4:moving ? step * (body?.heavy?3:5) : Math.sin(time * 3.3 + e.id) * 1.6;
  const sx = dying ? 1 + d * .24 : 1 + strike * .14 - wind * .12;
  const sy = dying ? 1 - d * .65 : 1 - strike * .13 + wind * .1 + step * .045;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(e.facing * (motion?-hurt*5:strike * 9 - wind * 4 - hurt * 5), motion?0:-bob);
  ctx.rotate(dying ? -e.facing * d * 1.1 : e.stablePose||motion?0:moving ? Math.sin(phase * 5) * .055 : -e.facing * wind * .10);
  ctx.scale(e.facing * (motion?1:sx), motion?1:sy);
  if (dying) ctx.globalAlpha = 1 - d * .92;
  const tint = e.variant || '';
  ctx.filter = [tint, hurt ? 'brightness(1.7)' : '', e.boss && e.phase === 2 ? 'saturate(1.45)' : ''].filter(Boolean).join(' ') || 'none';
  if(motion){
    const padX=motion.padding*w/motion.sourceWidth,padY=motion.padding*h/motion.sourceHeight;
    ctx.drawImage(motion.canvas,-w/2-padX,-h*.65-padY,w+padX*2,h+padY*2);
  }else ctx.drawImage(spr, -w / 2, -h * .65, w, h);
  ctx.restore();
}
