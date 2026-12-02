// TERRACOTTA ALMANAC — Hero Mediterranean Gardener Sprite with Gleaming Brass Watering Can

import { PALETTE, getBedRect } from './terrace-layout.js';
import { ink } from './botanical-primitives.js';

export function drawGardener(ctx, state, time) {
  const g = state.gardener, pouring = g.action === 'water' && g.targetBedId >= 0;
  const bob = Math.sin(time * 3.6) * 1.6, dir = g.facing || 1;

  ctx.save(); ctx.translate(g.x, g.y + bob);
  ctx.beginPath(); ctx.ellipse(0, 26, 20, 7.5, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(34,24,18,0.34)'; ctx.fill();

  ctx.fillStyle = '#57331E'; ctx.beginPath(); ctx.roundRect(-11, 14, 9, 12, 4); ctx.roundRect(2, 14, 9, 12, 4); ctx.fill(); ink(ctx, 2.1); ctx.stroke();
  ctx.fillStyle = '#C8562F'; ctx.beginPath(); ctx.roundRect(-14, -8, 28, 25, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#F7EFE0'; ctx.beginPath(); ctx.roundRect(-9, -2, 18, 18, 4); ctx.fill(); ctx.stroke();
  ctx.strokeRect(-4, 4, 8, 6);

  ctx.beginPath(); ctx.arc(0, -16, 11.5, 0, Math.PI * 2); ctx.fillStyle = '#E8B88E'; ctx.fill(); ink(ctx, 2.2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -24, 23, 7.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#ECC45A'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -26, 12.5, Math.PI, 0); ctx.fillStyle = '#E0B243'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3B6F42'; ctx.fillRect(-12, -28, 24, 4); ctx.strokeRect(-12, -28, 24, 4);

  // Gleaming Brass Watering Can in hand
  ctx.save(); ctx.translate(dir * 20, 2); ctx.scale(dir, 1); ctx.rotate(pouring ? 0.42 : -0.08);
  ctx.beginPath(); ctx.arc(-8, -4, 9, Math.PI * 0.4, Math.PI * 1.75); ink(ctx, 3.4); ctx.strokeStyle = PALETTE.brassDark; ctx.stroke();
  ctx.fillStyle = PALETTE.brass; ctx.beginPath(); ctx.roundRect(-10, -9, 22, 19, 5); ctx.fill(); ink(ctx, 2.2); ctx.stroke();
  ctx.fillStyle = PALETTE.brassHi; ctx.fillRect(-5, -6, 5, 13);
  ctx.beginPath(); ctx.moveTo(11, 2); ctx.lineTo(27, -7); ctx.lineTo(29, -2); ctx.lineTo(11, 7); ctx.closePath();
  ctx.fillStyle = PALETTE.brass; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(29, -5, 4.2, 6.2, -0.45, 0, Math.PI * 2); ctx.fillStyle = '#E07A48'; ctx.fill(); ctx.stroke();
  ctx.restore(); ctx.restore();

  if (pouring) {
    const bed = state.beds[g.targetBedId];
    if (!bed) return;
    const r = getBedRect(bed.col, bed.row), sx = g.x + dir * 48, sy = g.y + bob + 8;
    ctx.save();
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = i % 2 === 0 ? '#9DF2FF' : PALETTE.aquaBright;
      ctx.lineWidth = i === 0 ? 3.2 : 2.1; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -time * 52 + i * 3;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + r.cx) * 0.5, sy - 8 + i * 3, r.cx + i * 7, r.cy + 4); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let k = 0; k < 2; k++) {
      const rad = 11 + ((time * 24 + k * 14) % 24);
      ctx.strokeStyle = '#C9F8FF'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(r.cx, r.cy + 4, rad, rad * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
}
