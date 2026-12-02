// TERRACOTTA ALMANAC — Quick-Schedule Heirloom Botanicals (Radish, Cress, Fennel, Snap Pea)

import { PALETTE } from './terrace-layout.js';
import { ink, drawLeaf } from './botanical-primitives.js';

export function drawRootCrop(ctx, cropId, def, ripe) {
  if (cropId === 'radish') {
    const bulbs = ripe ? [[-24, 3], [-8, 10], [8, 2], [24, 9], [1, -8]] : [[-16, 5], [13, 4], [-1, -5]];
    for (const [bx, by] of bulbs) {
      drawLeaf(ctx, bx, by - 7, 17, 6.4, -2.35, def.leaf, 1.9);
      drawLeaf(ctx, bx, by - 7, 19, 7.0, -1.55, PALETTE.leafLight, 1.9);
      drawLeaf(ctx, bx, by - 7, 17, 6.4, -0.75, def.leaf, 1.9);
      const r = ripe ? 10.6 : 7.0;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fillStyle = def.color;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx, by + r * 0.42, r * 0.56, 0, Math.PI);
      ctx.fillStyle = def.accent;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ink(ctx, 2.2);
      ctx.stroke();
    }
    return true;
  }

  if (cropId === 'cress') {
    const hubs = ripe ? [[-22, 6], [0, 8], [22, 6], [-11, -5], [12, -5]] : [[-13, 4], [12, 4]];
    for (const [hx, hy] of hubs) {
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI + (Math.PI * i) / 5;
        drawLeaf(ctx, hx, hy + 4, ripe ? 16 : 13, 5.8, ang, i % 2 ? def.accent : def.leaf, 1.7);
      }
      ctx.beginPath();
      ctx.arc(hx, hy - (ripe ? 8 : 5), ripe ? 6.4 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = def.color;
      ctx.fill();
      ink(ctx, 1.8);
      ctx.stroke();
    }
    return true;
  }

  if (cropId === 'fennel') {
    const stalks = ripe ? [[-21, 7], [0, 9], [21, 7]] : [[-12, 7], [12, 7]];
    for (const [fx, fy] of stalks) {
      for (let i = -2; i <= 2; i++) {
        drawLeaf(ctx, fx, fy - 11, ripe ? 19 : 14, 3.6, -Math.PI * 0.5 + i * 0.34, PALETTE.leafLight, 1.6);
      }
      ctx.beginPath();
      ctx.ellipse(fx, fy, ripe ? 12.2 : 8.5, ripe ? 9.2 : 6.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#E8F0C4';
      ctx.fill();
      ink(ctx, 2.2);
      ctx.stroke();
      if (ripe) {
        ctx.beginPath();
        ctx.arc(fx, fy - 22, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = def.accent;
        ctx.fill();
        ink(ctx, 1.7);
        ctx.stroke();
      }
    }
    return true;
  }

  if (cropId === 'pea') {
    ctx.fillStyle = '#BA824B';
    ink(ctx, 2.0);
    for (const tx of [-24, 0, 24]) {
      ctx.fillRect(tx - 2.6, -24, 5.2, 34);
      ctx.strokeRect(tx - 2.6, -24, 5.2, 34);
    }
    ctx.fillRect(-26, -15, 52, 4.2);
    ctx.strokeRect(-26, -15, 52, 4.2);
    for (const [lx, ly] of [[-22, -7], [-8, -14], [9, -11], [22, -6], [-14, 5], [14, 5]]) {
      drawLeaf(ctx, lx, ly, 14, 5.6, -0.5, def.leaf, 1.7);
      drawLeaf(ctx, lx, ly, 13, 5.2, -2.5, PALETTE.leafLight, 1.7);
    }
    const pods = ripe ? [[-18, -3], [-5, 3], [8, -4], [19, 3], [0, -10]] : [[-12, -2], [11, -2]];
    for (const [px, py] of pods) {
      ctx.beginPath();
      ctx.ellipse(px, py, ripe ? 8.8 : 6, ripe ? 4.4 : 3.2, 0.55, 0, Math.PI * 2);
      ctx.fillStyle = ripe ? def.color : def.accent;
      ctx.fill();
      ink(ctx, 1.9);
      ctx.stroke();
    }
    return true;
  }

  return false;
}
