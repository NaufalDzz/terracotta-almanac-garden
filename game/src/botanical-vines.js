// TERRACOTTA ALMANAC — Multi-Harvest Regrow Botanicals (Sun-Tomato, Sweet Basil, Eggplant, Pepper)

import { PALETTE } from './terrace-layout.js';
import { ink, drawLeaf } from './botanical-primitives.js';

export function drawVineCrop(ctx, cropId, def, ripe) {
  if (cropId === 'tomato') {
    ctx.fillStyle = '#B87F49';
    ink(ctx, 2.0);
    ctx.fillRect(-23, -24, 5, 34);
    ctx.strokeRect(-23, -24, 5, 34);
    ctx.fillRect(18, -24, 5, 34);
    ctx.strokeRect(18, -24, 5, 34);
    for (const [lx, ly] of [[-17, -11], [0, -15], [16, -11], [-19, 3], [0, 2], [19, 3]]) {
      drawLeaf(ctx, lx, ly, 16, 6.6, -2.3, def.leaf, 1.8);
      drawLeaf(ctx, lx, ly, 15, 6.2, -0.7, PALETTE.leafLight, 1.8);
    }
    const fruits = ripe
      ? [[-21, -2], [-9, 7], [4, -4], [18, 4], [-5, -13], [14, -12]]
      : [[-13, -1], [11, 1], [0, -10]];
    for (const [fx, fy] of fruits) {
      const r = ripe ? 8.6 : 5.4;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fillStyle = ripe ? def.color : '#8DC255';
      ctx.fill();
      ink(ctx, 2.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fx - r * 0.3, fy - r * 0.28, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#FFBC9E';
      ctx.fill();
    }
    return true;
  }

  if (cropId === 'basil') {
    const clumps = ripe ? [[-21, 5], [0, 8], [21, 5], [-10, -5], [11, -5]] : [[-12, 4], [12, 4], [0, -3]];
    for (const [bx, by] of clumps) {
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI + (Math.PI * (i + 0.5)) / 5;
        drawLeaf(ctx, bx, by + 3, ripe ? 17.5 : 13.5, 7.6, ang, i % 2 ? def.accent : def.color, 1.9);
      }
    }
    if (ripe) {
      for (const [fx, fy] of [[-12, -16], [1, -19], [14, -16]]) {
        ctx.beginPath();
        ctx.ellipse(fx, fy, 4.2, 6.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF7DE';
        ctx.fill();
        ink(ctx, 1.7);
        ctx.stroke();
      }
    }
    return true;
  }

  if (cropId === 'eggplant') {
    for (const [lx, ly] of [[-18, -7], [0, -11], [18, -7]]) {
      drawLeaf(ctx, lx, ly, 19, 8.2, -2.35, def.leaf, 1.8);
      drawLeaf(ctx, lx, ly, 19, 8.2, -0.75, PALETTE.leafLight, 1.8);
    }
    const fruits = ripe ? [[-20, 6], [-7, 10], [7, 5], [20, 9]] : [[-12, 7], [12, 7]];
    for (const [fx, fy] of fruits) {
      ctx.beginPath();
      ctx.ellipse(fx, fy, ripe ? 8.2 : 5.8, ripe ? 12.2 : 8.5, 0.14, 0, Math.PI * 2);
      ctx.fillStyle = def.color;
      ctx.fill();
      ink(ctx, 2.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(fx - 2.6, fy - 3.2, 2.2, 4.6, 0.15, 0, Math.PI * 2);
      ctx.fillStyle = def.accent;
      ctx.fill();
      drawLeaf(ctx, fx, fy - (ripe ? 10 : 7), 8, 4.5, -1.55, def.leaf, 1.6);
    }
    return true;
  }

  if (cropId === 'pepper') {
    for (const [lx, ly] of [[-17, -10], [0, -13], [17, -10]]) {
      drawLeaf(ctx, lx, ly, 17, 6.6, -2.4, def.leaf, 1.8);
      drawLeaf(ctx, lx, ly, 17, 6.6, -0.7, PALETTE.leafLight, 1.8);
    }
    const fruits = ripe ? [[-20, 4], [-6, 8], [7, 3], [20, 8], [0, -6]] : [[-12, 4], [12, 4]];
    for (const [fx, fy] of fruits) {
      ctx.beginPath();
      ctx.roundRect(fx - (ripe ? 7.4 : 5), fy - (ripe ? 8.6 : 6), ripe ? 14.8 : 10, ripe ? 16.5 : 12, 5.5);
      ctx.fillStyle = ripe ? def.color : '#83BC51';
      ctx.fill();
      ink(ctx, 2.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fx - 2.5, fy - 2.6, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = def.accent;
      ctx.fill();
    }
    return true;
  }

  return false;
}
