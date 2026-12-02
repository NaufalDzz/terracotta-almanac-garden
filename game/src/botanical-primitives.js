// TERRACOTTA ALMANAC — Shared Hand-Inked Botanical Primitives, Early Stages & Drip Olla

import { PALETTE } from './terrace-layout.js';

export const INK = PALETTE.ink;

export function ink(ctx, w = 2.3) {
  ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
}

export function drawLeaf(ctx, x, y, len, wid, ang, fill, lw = 2.0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.46, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.46, wid, 0, 0);
  ctx.fillStyle = fill; ctx.fill(); ink(ctx, lw); ctx.stroke(); ctx.restore();
}

export function drawGleamStar(ctx, sx, sy, r = 7.5) {
  ctx.beginPath();
  ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r * 0.3, sy - r * 0.3); ctx.lineTo(sx + r, sy); ctx.lineTo(sx + r * 0.3, sy + r * 0.3);
  ctx.lineTo(sx, sy + r); ctx.lineTo(sx - r * 0.3, sy + r * 0.3); ctx.lineTo(sx - r, sy); ctx.lineTo(sx - r * 0.3, sy - r * 0.3);
  ctx.closePath(); ctx.fillStyle = '#FFE66D'; ctx.fill(); ink(ctx, 1.7); ctx.stroke();
}

export function drawStageZero(ctx, def) {
  ctx.strokeStyle = 'rgba(34,24,18,0.48)'; ctx.lineWidth = 2.1;
  for (let r = -1; r <= 1; r++) { ctx.beginPath(); ctx.moveTo(-34, r * 11 + 3); ctx.lineTo(24, r * 11 + 3); ctx.stroke(); }
  for (const [sx, sy] of [[-24, -8], [-8, -9], [8, -7], [-18, 4], [-2, 3], [13, 5], [-12, 14], [5, 13]]) {
    ctx.beginPath(); ctx.ellipse(sx, sy, 3.8, 2.4, 0.3, 0, Math.PI * 2); ctx.fillStyle = '#F3DFA4'; ctx.fill(); ink(ctx, 1.5); ctx.stroke();
  }
  ctx.fillStyle = '#EBD09B'; ink(ctx, 1.9); ctx.fillRect(23, -22, 10, 24); ctx.strokeRect(23, -22, 10, 24);
  ctx.beginPath(); ctx.arc(28, -14, 3.7, 0, Math.PI * 2); ctx.fillStyle = def.color; ctx.fill(); ctx.stroke();
}

export function drawStageOne(ctx, sway) {
  for (const [sx, sy, sc] of [[-26, -7, 0.94], [-5, -10, 1.06], [16, -6, 0.98], [-15, 10, 1.02], [11, 11, 0.96]]) {
    ctx.save(); ctx.translate(sx, sy); ctx.scale(sc, sc);
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(sway * 1.2, -4, sway * 1.8, -10); ink(ctx, 2.1); ctx.stroke();
    drawLeaf(ctx, sway * 1.6, -9, 11.5, 5.4, -2.55, '#8CD45A', 1.8);
    drawLeaf(ctx, sway * 1.6, -9, 11.5, 5.4, -0.55, '#64AE44', 1.8);
    ctx.restore();
  }
}

export function drawStageTwo(ctx, def, sway) {
  ctx.rotate(sway * 0.024);
  for (const [hx, hy] of [[-19, 4], [17, 5], [-1, -5]]) {
    const n = def.family === 'bulb' ? 4 : 5;
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI + (Math.PI * (i + 0.5)) / n;
      drawLeaf(ctx, hx, hy + 5, def.family === 'bulb' ? 20 : 18 + (i % 2) * 3, def.family === 'bulb' ? 4.0 : 7.4, ang, i % 2 ? PALETTE.leafLight : def.leaf, 1.9);
    }
  }
  if (def.family === 'nightshade' || def.family === 'legume') {
    ctx.fillStyle = '#BA824B'; ink(ctx, 1.9);
    ctx.fillRect(-19, -22, 5.5, 30); ctx.strokeRect(-19, -22, 5.5, 30);
    ctx.fillRect(14, -22, 5.5, 30); ctx.strokeRect(14, -22, 5.5, 30);
  }
}

export function drawDripOlla(ctx, cx, cy, time = 0) {
  ctx.save(); ctx.translate(cx, cy);
  const pulse = 1 + Math.sin(time * 2.2) * 0.05;
  ctx.beginPath(); ctx.ellipse(0, 8, 28 * pulse, 12 * pulse, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(62,196,227,0.24)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 6, 17, 14, 0, 0, Math.PI * 2); ctx.fillStyle = PALETTE.terracotta; ctx.fill(); ink(ctx, 2.3); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -6, 11, 5.5, 0, 0, Math.PI * 2); ctx.fillStyle = PALETTE.terracottaLight; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -6, 6.5, 3.1, 0, 0, Math.PI * 2); ctx.fillStyle = PALETTE.aquaBright; ctx.fill(); ink(ctx, 1.5); ctx.stroke();
  ctx.restore();
}
