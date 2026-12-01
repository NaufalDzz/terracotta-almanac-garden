// TERRACOTTA ALMANAC — Lush multi-plant hand-inked botanicals (12 crops x 5 stages), Drip Olla & Hero Gardener with Brass Can

import { PALETTE } from './constants.js';
import { CROPS } from './crops.js';

const INK = PALETTE.ink;

function ink(ctx, w = 2.4) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function leaf(ctx, x, y, len, wid, ang, fill, lw = 2.1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ink(ctx, lw);
  ctx.stroke();
  ctx.restore();
}

function gleamStar(ctx, sx, sy, r = 7.5) {
  ctx.beginPath();
  ctx.moveTo(sx, sy - r);
  ctx.lineTo(sx + r * 0.32, sy - r * 0.32);
  ctx.lineTo(sx + r, sy);
  ctx.lineTo(sx + r * 0.32, sy + r * 0.32);
  ctx.lineTo(sx, sy + r);
  ctx.lineTo(sx - r * 0.32, sy + r * 0.32);
  ctx.lineTo(sx - r, sy);
  ctx.lineTo(sx - r * 0.32, sy - r * 0.32);
  ctx.closePath();
  ctx.fillStyle = '#FFE46B';
  ctx.fill();
  ink(ctx, 1.8);
  ctx.stroke();
}

// Render lush multi-plant botanical clusters filling 65-85% of each ripe raised bed
export function drawBotanicalCrop(ctx, cropId, stage, cx, cy, scale = 1.24, sway = 0) {
  const def = CROPS[cropId];
  if (!def) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Stage 0: Tilled seed furrows + plump sown seeds + painted cedar marker stake
  if (stage === 0) {
    ctx.strokeStyle = 'rgba(35,26,20,0.5)';
    ctx.lineWidth = 2;
    for (let r = -1; r <= 1; r++) {
      ctx.beginPath();
      ctx.moveTo(-30, r * 11 + 3);
      ctx.lineTo(26, r * 11 + 3);
      ctx.stroke();
    }
    for (const [sx, sy] of [[-21, -8], [-6, -9], [9, -7], [-16, 4], [0, 3], [14, 5], [-10, 14], [6, 13]]) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3.6, 2.3, 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#F0DA9E';
      ctx.fill();
      ink(ctx, 1.5);
      ctx.stroke();
    }
    ctx.fillStyle = '#E8CC96';
    ink(ctx, 1.8);
    ctx.fillRect(21, -21, 9.5, 22);
    ctx.strokeRect(21, -21, 9.5, 22);
    ctx.beginPath();
    ctx.arc(25.8, -14, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = def.color;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Stage 1: Crisp rows of twin bright cotyledon sprouts
  if (stage === 1) {
    for (const [sx, sy, sc] of [[-23, -6, 0.92], [-4, -10, 1.04], [15, -5, 0.96], [-14, 10, 1.0], [10, 11, 0.95]]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.moveTo(0, 5);
      ctx.quadraticCurveTo(sway * 1.2, -4, sway * 1.8, -9);
      ink(ctx, 2.1);
      ctx.stroke();
      leaf(ctx, sway * 1.6, -8, 10.5, 5, -2.55, '#89CF59', 1.8);
      leaf(ctx, sway * 1.6, -8, 10.5, 5, -0.55, '#66AE46', 1.8);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // Stage 2: Structured multi-plant leafy foliage cluster
  if (stage === 2) {
    ctx.rotate(sway * 0.025);
    const hubs = [[-16, 4], [14, 5], [-1, -4]];
    for (const [hx, hy] of hubs) {
      const n = def.family === 'bulb' ? 4 : 5;
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI + (Math.PI * (i + 0.5)) / n;
        const len = def.family === 'bulb' ? 19 : 17 + (i % 2) * 3;
        const wid = def.family === 'bulb' ? 3.8 : 7;
        leaf(ctx, hx, hy + 5, len, wid, ang, i % 2 ? PALETTE.leafLight : def.leaf, 1.9);
      }
    }
    if (def.family === 'nightshade' || def.family === 'legume') {
      ctx.fillStyle = '#B8814B';
      ink(ctx, 1.9);
      ctx.fillRect(-17, -21, 5, 29);
      ctx.strokeRect(-17, -21, 5, 29);
      ctx.fillRect(12, -21, 5, 29);
      ctx.strokeRect(12, -21, 5, 29);
    }
    ctx.restore();
    return;
  }

  // Stage 3 (Budding) & Stage 4 (Bursting Multi-Plant Ripe Harvest!)
  const ripe = stage === 4;
  ctx.rotate(sway * 0.02);

  // Soft canopy shadow grounding the lush cluster in loam
  ctx.beginPath();
  ctx.ellipse(0, 13, ripe ? 36 : 29, ripe ? 12 : 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(24,14,8,0.32)';
  ctx.fill();

  switch (cropId) {
    case 'radish': {
      const bulbs = ripe ? [[-22, 2], [-7, 9], [8, 2], [23, 8], [1, -7]] : [[-15, 5], [12, 4], [-1, -4]];
      for (const [bx, by] of bulbs) {
        leaf(ctx, bx, by - 7, 17, 6.2, -2.35, def.leaf, 1.9);
        leaf(ctx, bx, by - 7, 19, 6.8, -1.55, PALETTE.leafLight, 1.9);
        leaf(ctx, bx, by - 7, 17, 6.2, -0.75, def.leaf, 1.9);
        const r = ripe ? 10.2 : 6.8;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fillStyle = def.color;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bx, by + r * 0.42, r * 0.54, 0, Math.PI);
        ctx.fillStyle = def.accent;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ink(ctx, 2.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx - r * 0.3, by - r * 0.3, r * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fill();
      }
      break;
    }

    case 'cress': {
      for (const [hx, hy] of [[-16, 8], [16, 8], [0, 4]]) {
        for (let i = 0; i < 6; i++) {
          leaf(ctx, hx, hy, ripe ? 22 : 17, 7.2, -Math.PI + (Math.PI * (i + 0.5)) / 6, i % 2 ? '#6EC04C' : '#4C8F3F', 1.9);
        }
      }
      const blooms = ripe
        ? [[-24, -4], [-13, -15], [0, -18], [14, -14], [25, -4], [-8, 1], [10, 2], [2, -6]]
        : [[-14, -8], [12, -9], [0, -2]];
      for (const [fx, fy] of blooms) {
        ctx.beginPath();
        ctx.arc(fx, fy, ripe ? 6.2 : 4, 0, Math.PI * 2);
        ctx.fillStyle = def.color;
        ctx.fill();
        ink(ctx, 1.9);
        ctx.stroke();
      }
      break;
    }

    case 'fennel': {
      const trio = ripe ? [[-17, 8, 0.85], [17, 8, 0.85], [0, 5, 1.05]] : [[-12, 7, 0.78], [12, 7, 0.78]];
      for (const [fx, fy, sc] of trio) {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(sc, sc);
        ctx.beginPath();
        ctx.ellipse(0, 2, 14, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#BDE39E';
        ctx.fill();
        ink(ctx, 2.2);
        ctx.stroke();
        for (const [ux, uy] of [[-10, -20], [0, -25], [10, -19]]) {
          ctx.beginPath();
          ctx.moveTo(0, -4);
          ctx.lineTo(ux, uy);
          ink(ctx, 2.1);
          ctx.stroke();
          if (ripe || ux === 0) {
            ctx.beginPath();
            ctx.ellipse(ux, uy, ripe ? 9.5 : 6, 4.8, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#F5DF6C';
            ctx.fill();
            ink(ctx, 1.8);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      break;
    }

    case 'pea': {
      // Wide bamboo A-frame trellis draped in leafy vines & 6 crisp snap-pea pods
      ink(ctx, 2.5);
      ctx.beginPath();
      ctx.moveTo(-29, 14);
      ctx.lineTo(-10, -24);
      ctx.lineTo(10, -24);
      ctx.lineTo(29, 14);
      ctx.moveTo(-21, -4);
      ctx.lineTo(21, -4);
      ctx.stroke();
      for (const [lx, ly, ang] of [[-20, 4, -2.5], [20, 4, -0.6], [-12, -10, -2.6], [12, -10, -0.5], [0, -18, -1.6]]) {
        leaf(ctx, lx, ly, 19, 8, ang, ang < -1.5 ? def.leaf : PALETTE.leafLight, 1.9);
      }
      const pods = ripe ? [[-18, 1, -0.35], [-7, -8, 0.2], [7, -8, -0.2], [18, 2, 0.35], [0, 6, 0.1]] : [[-12, -2, -0.3], [12, -2, 0.3]];
      for (const [px, py, rot] of pods) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.8, ripe ? 11.5 : 7.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = ripe ? '#7FE054' : '#B7E88B';
        ctx.fill();
        ink(ctx, 2);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'tomato': {
      // Twin staked heirloom tomato bushes heavy with glossy crimson-orange globes!
      ctx.fillStyle = '#A66F3D';
      ink(ctx, 2.1);
      for (const sx of [-16, 14]) {
        ctx.fillRect(sx - 2.5, -25, 5.5, 38);
        ctx.strokeRect(sx - 2.5, -25, 5.5, 38);
      }
      for (const [lx, ly, ang] of [
        [-16, 6, -2.6], [-14, -8, -2.3], [-12, -17, -1.7],
        [14, 6, -0.5], [14, -8, -0.7], [12, -17, -1.4], [0, -2, -1.57],
      ]) {
        leaf(ctx, lx, ly, 22, 9.5, ang, ang < -1.6 ? def.leaf : PALETTE.leafLight, 2);
      }
      const fruits = ripe
        ? [[-24, 5, 9.2], [-9, 8, 9.8], [-15, -9, 8.8], [6, 4, 9.6], [22, 5, 9.2], [14, -10, 8.8]]
        : [[-16, 3, 6.2], [15, 2, 6.2], [0, -5, 5.6]];
      for (const [fx, fy, r] of fruits) {
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fillStyle = ripe ? def.color : '#8EC752';
        ctx.fill();
        ink(ctx, 2.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fx - r * 0.3, fy - r * 0.3, r * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,244,210,0.72)';
        ctx.fill();
      }
      break;
    }

    case 'basil': {
      // Overflowing cupped glossy basil hedge filling the raised bed
      const hubs = ripe ? [[-17, 7], [17, 7], [0, 3]] : [[-12, 7], [12, 7]];
      for (const [hx, hy] of hubs) {
        for (let i = 0; i < 6; i++) {
          const ang = -Math.PI + (Math.PI * (i + 0.5)) / 6;
          leaf(ctx, hx, hy, ripe ? 21 : 16, ripe ? 10.5 : 8, ang, i % 2 ? '#5CB553' : '#38873E', 2);
        }
      }
      if (ripe) {
        for (const [sx, sy] of [[-14, -15], [0, -20], [14, -15]]) {
          ctx.fillStyle = '#F7F0D4';
          ink(ctx, 1.8);
          ctx.beginPath();
          ctx.ellipse(sx, sy, 4.2, 7.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      break;
    }

    case 'eggplant': {
      for (const [lx, ly, ang] of [[-16, 7, -2.6], [16, 7, -0.5], [-8, -8, -2.1], [8, -8, -1.0], [0, -14, -1.57]]) {
        leaf(ctx, lx, ly, 24, 10.5, ang, ang < -1.5 ? '#3D6E48' : '#578F5B', 2);
      }
      const fruits = ripe ? [[-21, 5, -0.28], [-6, 7, -0.05], [10, 6, 0.12], [23, 4, 0.28]] : [[-14, 4, -0.2], [14, 4, 0.2]];
      for (const [ex, ey, rot] of fruits) {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 3, ripe ? 8.5 : 5.8, ripe ? 12.8 : 8.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = ripe ? def.color : '#8E5CA8';
        ctx.fill();
        ink(ctx, 2.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, ripe ? -8.5 : -5, 5, 0, Math.PI);
        ctx.fillStyle = '#5CA04E';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-3, 1, 2, 5, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(244,218,255,0.62)';
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'pepper': {
      for (const [lx, ly, ang] of [[-16, 7, -2.5], [16, 7, -0.6], [-8, -7, -2.1], [8, -7, -1.0], [0, -13, -1.57]]) {
        leaf(ctx, lx, ly, 23, 9.5, ang, ang < -1.5 ? def.leaf : PALETTE.leafLight, 2);
      }
      const peps = ripe ? [[-21, 4, -0.22], [-7, 6, -0.05], [8, 5, 0.08], [22, 3, 0.22], [1, -9, 0]] : [[-14, 3, -0.15], [14, 3, 0.15]];
      for (const [px, py, rot] of peps) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.roundRect(-7.5, -8.5, 15, 17.5, 5.5);
        ctx.fillStyle = ripe ? def.color : '#94C94E';
        ctx.fill();
        ink(ctx, 2.2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,252,210,0.65)';
        ctx.fillRect(-4, -5, 2.8, 8.5);
        ctx.restore();
      }
      break;
    }

    case 'saffron': {
      // Rich tuft of sword-grass blades bursting with 5 royal-violet crocus goblets & glowing crimson threads!
      for (let i = -5; i <= 5; i++) {
        leaf(ctx, i * 5.2, 12, 27, 3.2, -1.57 + i * 0.18, i % 2 ? '#599457' : '#3E7344', 1.7);
      }
      const blooms = ripe
        ? [[-24, -4, 0.92], [-12, -14, 1.05], [2, -8, 1.1], [15, -14, 1.02], [25, -4, 0.92]]
        : [[-13, -8, 0.85], [12, -9, 0.88]];
      for (const [fx, fy, sc] of blooms) {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(sc, sc);
        for (const [ang, col] of [[-0.5, '#7A3EB5'], [0.5, '#7A3EB5'], [0, '#AC70E8']]) {
          ctx.save();
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.ellipse(0, -4, 6.8, 11.8, 0, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          ink(ctx, 2);
          ctx.stroke();
          ctx.restore();
        }
        if (ripe) {
          ctx.strokeStyle = '#F23A1D';
          ctx.lineWidth = 2.6;
          for (const dx of [-4.5, 0, 4.5]) {
            ctx.beginPath();
            ctx.moveTo(0, 1);
            ctx.quadraticCurveTo(dx * 0.7, -9, dx * 1.4, -15);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      break;
    }

    case 'melon': {
      for (const [lx, ly, ang] of [[-22, 8, -2.7], [22, 8, -0.4], [-12, -7, -2.2], [12, -7, -0.9]]) {
        leaf(ctx, lx, ly, 23, 10.5, ang, ang < -1.5 ? '#3E7A4A' : '#5CA35C', 2);
      }
      const melons = ripe ? [[-13, 4, 15.5], [15, 2, 16.5]] : [[0, 3, 13]];
      for (const [mx, my, r] of melons) {
        ctx.beginPath();
        ctx.ellipse(mx, my, r * 1.12, r * 0.94, 0, 0, Math.PI * 2);
        ctx.fillStyle = ripe ? '#F0E4B2' : '#9DC284';
        ctx.fill();
        ink(ctx, 2.3);
        ctx.stroke();
        ctx.strokeStyle = '#6A9E5A';
        ctx.lineWidth = 2;
        for (const rx of [-r * 0.42, 0, r * 0.42]) {
          ctx.beginPath();
          ctx.ellipse(mx + rx * 0.35, my, Math.abs(rx) + 2, r * 0.9, 0, -1.3, 1.3);
          ctx.stroke();
        }
      }
      break;
    }

    case 'artichoke': {
      for (let i = -3; i <= 3; i++) {
        leaf(ctx, i * 7, 11, 27, 7.5, -1.57 + i * 0.36, i % 2 ? '#5E8C66' : '#43694C', 2);
      }
      const crowns = ripe ? [[-18, 0, 0.85], [18, 0, 0.85], [0, -7, 1.05]] : [[-12, 0, 0.78], [12, 0, 0.78]];
      for (const [ax, ay, sc] of crowns) {
        ctx.save();
        ctx.translate(ax, ay);
        ctx.scale(sc, sc);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14.5, 16.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#6FA369';
        ctx.fill();
        ink(ctx, 2.2);
        ctx.stroke();
        for (let r = -1; r <= 1; r++) {
          for (let c = -1; c <= 1; c++) {
            ctx.beginPath();
            ctx.arc(c * 5.8, r * 5.8, 4.8, Math.PI * 1.05, Math.PI * 1.95);
            ink(ctx, 1.7);
            ctx.stroke();
          }
        }
        if (ripe) {
          ctx.beginPath();
          ctx.ellipse(0, -15, 7.5, 6, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#A454BF';
          ctx.fill();
          ink(ctx, 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case 'pumpkin': {
      for (const [lx, ly, ang] of [[-24, 9, -2.75], [24, 9, -0.35], [-10, -7, -2.2], [12, -7, -0.9]]) {
        leaf(ctx, lx, ly, 23, 10.5, ang, ang < -1.5 ? '#3E703D' : '#5B9650', 2);
      }
      const gourds = ripe ? [[-14, 5, 17, 13.5], [15, 3, 19, 15]] : [[0, 4, 15, 11.5]];
      for (const [gx, gy, w, h] of gourds) {
        for (const [ox, rw, col] of [[-w * 0.48, w * 0.56, '#CC5B1B'], [w * 0.48, w * 0.56, '#CC5B1B'], [0, w * 0.62, '#F08326']]) {
          ctx.beginPath();
          ctx.ellipse(gx + ox, gy, rw, h, 0, 0, Math.PI * 2);
          ctx.fillStyle = ripe ? col : '#8BB555';
          ctx.fill();
          ink(ctx, 2.3);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(gx - 1, gy - h + 3);
        ctx.quadraticCurveTo(gx + 3, gy - h - 9, gx + 10, gy - h - 5);
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = '#5E4226';
        ctx.stroke();
        ink(ctx, 2);
        ctx.stroke();
      }
      break;
    }
  }

  if (ripe) gleamStar(ctx, 27, -18, 6.8);
  ctx.restore();
}

export function drawTerracottaOlla(ctx, cx, cy, pulse = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.ellipse(0, 8, 34, 19, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(54,163,220,0.25)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 4, 24, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fill();
  ink(ctx, 2.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-7, 0, 11, Math.PI * 1.1, Math.PI * 1.6);
  ctx.strokeStyle = PALETTE.terracottaLight;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -11, 13.5, 6.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#E8A072';
  ctx.fill();
  ink(ctx, 2.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -11, 9, 3.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.water;
  ctx.fill();
  const s = 3 + Math.sin(pulse * 4) * 1;
  ctx.beginPath();
  ctx.arc(-2.5, -11, s * 0.65, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.waterLight;
  ctx.fill();
  ctx.restore();
}

// HERO Gardener holding a gleaming, unmistakable Hammered Brass Watering Can (scaled 1.36x for 300px readability!)
export function drawGardenerWithCan(ctx, gardener, activeTool, pourTarget, time) {
  ctx.save();
  const bob = Math.sin(gardener.bobPhase) * 1.5;
  ctx.translate(gardener.x, gardener.y + bob);
  const f = gardener.facing >= 0 ? 1 : -1;

  // Ground shadow
  ctx.beginPath();
  ctx.ellipse(4 * f, 32, 30, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(28,18,12,0.34)';
  ctx.fill();

  ctx.save();
  ctx.scale(f * 1.36, 1.36);

  // Boots
  ctx.fillStyle = '#5E3B24';
  ink(ctx, 2.3);
  ctx.beginPath();
  ctx.roundRect(-12, 13, 10, 11, 4);
  ctx.roundRect(2, 13, 10, 11, 4);
  ctx.fill();
  ctx.stroke();

  // Terracotta tunic & cream linen apron
  ctx.beginPath();
  ctx.roundRect(-15, -14, 30, 31, 9);
  ctx.fillStyle = '#B85432';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-10, -7, 20, 23, 5);
  ctx.fillStyle = '#F7F0DF';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#E5D5B4';
  ctx.fillRect(-5, 3, 10, 7);
  ctx.strokeRect(-5, 3, 10, 7);

  // Head & expression
  ctx.beginPath();
  ctx.arc(0, -25, 12.2, 0, Math.PI * 2);
  ctx.fillStyle = '#F2C69B';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(4.5, -25, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(216,102,82,0.48)';
  ctx.beginPath();
  ctx.arc(7, -22, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Woven straw sunhat with deep sage ribbon
  ctx.beginPath();
  ctx.ellipse(0, -33, 24, 7.5, -0.05, 0, Math.PI * 2);
  ctx.fillStyle = '#EBC86E';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -34, 13, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#E0B752';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-12.5, -34);
  ctx.lineTo(12.5, -34);
  ctx.strokeStyle = '#3F7843';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Arm & hand
  const isPouring = gardener.pourTimer > 0;
  const tilt = isPouring ? 0.44 : activeTool === 'water' ? 0.1 : 0;
  ctx.beginPath();
  ctx.moveTo(9, -6);
  ctx.lineTo(22, -1);
  ctx.strokeStyle = '#B85432';
  ctx.lineWidth = 6;
  ctx.stroke();
  ink(ctx, 2.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(23, 0, 4.4, 0, Math.PI * 2);
  ctx.fillStyle = '#F2C69B';
  ctx.fill();
  ctx.stroke();

  if (activeTool === 'water' || isPouring) {
    // Gleaming burnished Copper-Brass Watering Can — bold silhouette readable even at 300px!
    ctx.save();
    ctx.translate(31, 2);
    ctx.rotate(tilt);

    // Rear curved handle
    ctx.beginPath();
    ctx.arc(-13, -2, 11, Math.PI * 0.52, Math.PI * 1.65);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.stroke();
    ink(ctx, 1.9);
    ctx.stroke();

    // Long tapering spout
    ctx.beginPath();
    ctx.moveTo(11, 5);
    ctx.lineTo(35, -10);
    ctx.lineTo(37, -4);
    ctx.lineTo(12, 12);
    ctx.closePath();
    ctx.fillStyle = PALETTE.brass;
    ctx.fill();
    ink(ctx, 2.3);
    ctx.stroke();

    // Burnished copper rose sprinkler head
    ctx.beginPath();
    ctx.ellipse(37, -7.5, 5.5, 8.2, 0.55, 0, Math.PI * 2);
    ctx.fillStyle = '#E88356';
    ctx.fill();
    ctx.stroke();

    // Main hammered brass tank body
    ctx.beginPath();
    ctx.roundRect(-14, -12, 28, 26, 6);
    ctx.fillStyle = PALETTE.brass;
    ctx.fill();
    ctx.stroke();

    // Bright sunlit brass highlight + lower copper band
    ctx.fillStyle = PALETTE.brassHighlight;
    ctx.fillRect(-9, -9, 7, 19);
    ctx.fillStyle = 'rgba(143,96,24,0.28)';
    ctx.fillRect(-13, 6, 26, 7);

    // Top arched carry handle + fill rim
    ctx.beginPath();
    ctx.arc(0, -12, 11, Math.PI, Math.PI * 2);
    ink(ctx, 2.6);
    ctx.stroke();
    ctx.restore();
  } else if (activeTool === 'harvest') {
    ctx.save();
    ctx.translate(26, -1);
    ctx.rotate(-0.35 + Math.sin(time * 8) * 0.08);
    ctx.beginPath();
    ctx.arc(8, -8, 12, Math.PI * 0.15, Math.PI * 1.35);
    ctx.strokeStyle = '#DCE4E8';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ink(ctx, 2);
    ctx.stroke();
    ctx.fillStyle = '#7E4A2D';
    ctx.fillRect(-3, 0, 6, 12);
    ctx.strokeRect(-3, 0, 6, 12);
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(27, 2);
    ctx.beginPath();
    ctx.roundRect(-7, -8, 15, 17, 4);
    ctx.fillStyle = '#EBD8B0';
    ctx.fill();
    ink(ctx, 2.2);
    ctx.stroke();
    ctx.fillStyle = '#4E8C43';
    ctx.beginPath();
    ctx.arc(0.5, 0.5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // Vivid sparkling cerulean-white water arc pouring from the rose sprinkler head onto the bed!
  if (gardener.pourTimer > 0 && pourTarget) {
    const spoutX = f * 86;
    const spoutY = 12;
    const tx = pourTarget.cx - gardener.x;
    const ty = pourTarget.cy - gardener.y - bob + 4;

    // 5 luminous streams (alternating vivid cyan and crisp white-aqua highlights with ink edges for 300px pop!)
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY + s * 2);
      ctx.quadraticCurveTo(
        (spoutX + tx) * 0.54,
        Math.min(spoutY, ty) - 24 + s * 3.5,
        tx + s * 7.5,
        ty + s * 3,
      );
      if (s === 0) {
        ctx.strokeStyle = 'rgba(20,76,112,0.55)';
        ctx.lineWidth = 6.2;
        ctx.stroke();
      }
      ctx.strokeStyle = s % 2 === 0 ? '#27A6EB' : '#EEFBFF';
      ctx.lineWidth = s % 2 === 0 ? 4.0 : 2.5;
      ctx.setLineDash([9, 5]);
      ctx.lineDashOffset = -time * 130;
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Crisp dark-inked water droplets along the arc + jumping splash beads
    for (let d = 0; d < 12; d++) {
      const u = (time * 2.1 + d / 12) % 1;
      const midX = (spoutX + tx) * 0.54;
      const midY = Math.min(spoutY, ty) - 22;
      const bx = (1 - u) * (1 - u) * spoutX + 2 * (1 - u) * u * midX + u * u * (tx + ((d % 3) - 1) * 10);
      const by = (1 - u) * (1 - u) * spoutY + 2 * (1 - u) * u * midY + u * u * (ty + (d % 2) * 5);
      ctx.beginPath();
      ctx.arc(bx, by, 3.9, 0, Math.PI * 2);
      ctx.fillStyle = d % 2 === 0 ? '#D9F6FF' : '#2DA3E6';
      ctx.fill();
      ink(ctx, 1.7);
      ctx.stroke();
    }

    // Concentric sparkling splash rings + flying crown drops on the wet loam
    const r = 13 + ((time * 36) % 16);
    ctx.beginPath();
    ctx.ellipse(tx, ty + 2, r * 1.24, r * 0.56, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#E6FAFF';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    for (const [dx, dy] of [[-16, -6], [17, -5], [-9, -12], [11, -11]]) {
      ctx.beginPath();
      ctx.arc(tx + dx, ty + dy, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = '#D9F6FF';
      ctx.fill();
      ink(ctx, 1.4);
      ctx.stroke();
    }
  }

  ctx.restore();
}

const iconCache = new Map();

export function getCropIconDataUrl(cropId) {
  if (iconCache.has(cropId)) return iconCache.get(cropId);
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const ctx = c.getContext('2d');
  drawBotanicalCrop(ctx, cropId, 4, 24, 28, 0.58, 0);
  const url = c.toDataURL('image/png');
  iconCache.set(cropId, url);
  return url;
}

export function getToolIconDataUrl(toolId) {
  const key = `tool:${toolId}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const c = document.createElement('canvas');
  c.width = 44;
  c.height = 44;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.translate(22, 24);
  ink(ctx, 2.2);

  if (toolId === 'water') {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.roundRect(-11, -8, 18, 17, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassHighlight;
    ctx.fillRect(-7, -5, 4, 11);
    ctx.beginPath();
    ctx.moveTo(6, 2);
    ctx.lineTo(17, -7);
    ctx.lineTo(18, -3);
    ctx.lineTo(7, 6);
    ctx.closePath();
    ctx.fillStyle = PALETTE.brass;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-11, 0, 6, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(17, 4, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.water;
    ctx.fill();
  } else if (toolId === 'seed') {
    ctx.fillStyle = '#EBD8B0';
    ctx.beginPath();
    ctx.roundRect(-11, -13, 22, 25, 4);
    ctx.fill();
    ctx.stroke();
    leaf(ctx, 0, 5, 11, 5, -2.2, '#4E8C43', 1.8);
    leaf(ctx, 0, 5, 11, 5, -0.9, '#82BD5C', 1.8);
  } else if (toolId === 'harvest') {
    ctx.beginPath();
    ctx.arc(3, -3, 12, Math.PI * 0.15, Math.PI * 1.4);
    ctx.strokeStyle = '#DCE4E8';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ink(ctx, 2);
    ctx.stroke();
    ctx.fillStyle = '#7E4A2D';
    ctx.fillRect(-10, 4, 6, 11);
    ctx.strokeRect(-10, 4, 6, 11);
  } else if (toolId === 'compost') {
    ctx.beginPath();
    ctx.ellipse(0, 6, 15, 9, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#4B2D1A';
    ctx.fill();
    ctx.stroke();
    for (const [sx, sy] of [[-5, 2], [4, 1], [0, -3], [7, 4]]) {
      ctx.fillStyle = '#82BD5C';
      ctx.fillRect(sx, sy, 3, 3);
    }
  } else if (toolId === 'mulch') {
    ctx.strokeStyle = '#DFB45E';
    ctx.lineWidth = 4;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(-13, i * 4);
      ctx.lineTo(13, i * 4 - 4);
      ctx.stroke();
    }
    ink(ctx, 1.5);
    ctx.strokeRect(-13, -9, 26, 18);
  } else if (toolId === 'olla') {
    drawTerracottaOlla(ctx, 0, 2, 0);
  }
  ctx.restore();
  const url = c.toDataURL('image/png');
  iconCache.set(key, url);
  return url;
}
