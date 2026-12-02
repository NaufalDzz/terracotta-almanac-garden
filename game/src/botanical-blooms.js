// TERRACOTTA ALMANAC — Season Jackpot Botanicals (Saffron, Melon, Artichoke, Pumpkin) + Dispatcher

import { PALETTE } from './terrace-layout.js';
import { CROPS } from './crop-catalog.js';
import { ink, drawLeaf, drawGleamStar, drawStageZero, drawStageOne, drawStageTwo } from './botanical-primitives.js';
import { drawRootCrop } from './botanical-roots.js';
import { drawVineCrop } from './botanical-vines.js';

function drawJackpotCrop(ctx, cropId, def, ripe) {
  if (cropId === 'saffron') {
    for (let i = -3; i <= 3; i++) {
      drawLeaf(ctx, i * 9, 12, 23, 3.2, -Math.PI * 0.5 + i * 0.16, def.leaf, 1.7);
    }
    const blooms = ripe ? [[-23, -3], [-8, -11], [8, -11], [23, -3], [0, 3]] : [[-14, -4], [0, -8], [14, -4]];
    for (const [fx, fy] of blooms) {
      const len = ripe ? 15.5 : 10.5;
      drawLeaf(ctx, fx, fy + 4, len, 6.0, -2.25, def.color, 1.9);
      drawLeaf(ctx, fx, fy + 4, len + 2, 6.2, -1.55, '#B074E5', 1.9);
      drawLeaf(ctx, fx, fy + 4, len, 6.0, -0.85, def.color, 1.9);
      if (ripe) {
        ctx.strokeStyle = def.accent;
        ctx.lineWidth = 2.6;
        for (const dx of [-4, 0, 4]) {
          ctx.beginPath();
          ctx.moveTo(fx, fy + 1);
          ctx.lineTo(fx + dx, fy - 11);
          ctx.stroke();
        }
      }
    }
    return;
  }

  if (cropId === 'melon') {
    for (const [lx, ly] of [[-24, -6], [24, -6], [0, -14]]) {
      drawLeaf(ctx, lx, ly, 20, 9.2, -2.3, def.leaf, 1.8);
      drawLeaf(ctx, lx, ly, 19, 8.8, -0.8, PALETTE.leafLight, 1.8);
    }
    const melons = ripe ? [[-14, 6, 15.5], [15, 5, 16.5]] : [[-12, 6, 10.5], [12, 6, 10.5]];
    for (const [mx, my, r] of melons) {
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fillStyle = ripe ? def.color : def.accent;
      ctx.fill();
      ink(ctx, 2.3);
      ctx.stroke();
      ctx.strokeStyle = ripe ? '#92B86B' : '#3C6D44';
      ctx.lineWidth = 2.2;
      for (const rx of [-r * 0.45, 0, r * 0.45]) {
        ctx.beginPath();
        ctx.ellipse(mx, my, Math.max(2, Math.abs(rx)), r - 1.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    return;
  }

  if (cropId === 'artichoke') {
    for (let i = -2; i <= 2; i++) {
      drawLeaf(ctx, i * 11, 10, 23, 7.6, -Math.PI * 0.5 + i * 0.36, def.leaf, 1.9);
    }
    const crowns = ripe ? [[-19, 2, 0.92], [0, -6, 1.15], [19, 2, 0.92]] : [[0, -1, 0.92]];
    for (const [ax, ay, sc] of crowns) {
      ctx.save();
      ctx.translate(ax, ay);
      ctx.scale(sc, sc);
      for (let i = -2; i <= 2; i++) {
        drawLeaf(ctx, i * 4, 8, 18, 6.2, -Math.PI * 0.5 + i * 0.28, i % 2 ? '#7CAF74' : def.color, 1.9);
      }
      if (ripe) {
        ctx.beginPath();
        ctx.ellipse(0, -11, 8.2, 5.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = def.accent;
        ctx.fill();
        ink(ctx, 1.9);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  if (cropId === 'pumpkin') {
    for (const [lx, ly] of [[-26, -6], [26, -6], [0, -14]]) {
      drawLeaf(ctx, lx, ly, 21, 9.5, -2.35, def.leaf, 1.8);
      drawLeaf(ctx, lx, ly, 20, 9.2, -0.75, PALETTE.leafLight, 1.8);
    }
    const gourds = ripe ? [[-15, 7, 16.5], [15, 6, 17.5]] : [[0, 6, 13.5]];
    for (const [px, py, r] of gourds) {
      ctx.beginPath();
      ctx.ellipse(px, py, r * 1.12, r * 0.88, 0, 0, Math.PI * 2);
      ctx.fillStyle = ripe ? def.color : '#83AF4A';
      ctx.fill();
      ink(ctx, 2.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(px, py, r * 0.52, r * 0.86, 0, 0, Math.PI * 2);
      ctx.fillStyle = ripe ? def.accent : '#A1C762';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, py - r * 0.85);
      ctx.quadraticCurveTo(px + 5, py - r * 1.38, px + 9, py - r * 1.2);
      ink(ctx, 3.2);
      ctx.stroke();
    }
  }
}

export function drawBotanicalCrop(ctx, cropId, stage, cx, cy, scale = 1.22, sway = 0) {
  const def = CROPS[cropId];
  if (!def) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (stage === 0) { drawStageZero(ctx, def); ctx.restore(); return; }
  if (stage === 1) { drawStageOne(ctx, sway); ctx.restore(); return; }
  if (stage === 2) { drawStageTwo(ctx, def, sway); ctx.restore(); return; }

  const ripe = stage === 4;
  ctx.rotate(sway * 0.018);
  ctx.beginPath();
  ctx.ellipse(0, 14, ripe ? 38 : 30, ripe ? 12 : 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(24,14,8,0.32)';
  ctx.fill();

  if (!drawRootCrop(ctx, cropId, def, ripe) && !drawVineCrop(ctx, cropId, def, ripe)) {
    drawJackpotCrop(ctx, cropId, def, ripe);
  }

  if (ripe) {
    drawGleamStar(ctx, 27, -18, 7.2);
    drawGleamStar(ctx, -26, -15, 5.2);
  }
  ctx.restore();
}

const iconCache = new Map();
export function getCropIconDataUrl(cropId) {
  if (iconCache.has(cropId)) return iconCache.get(cropId);
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  drawBotanicalCrop(ctx, cropId, 4, 32, 37, 0.78, 0);
  const url = c.toDataURL('image/png');
  iconCache.set(cropId, url);
  return url;
}
