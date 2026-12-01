// TERRACOTTA ALMANAC — Sunlit Mediterranean terraced courtyard & richly textured raised-bed canvas renderer

import { BED_COLS, BED_ROWS, PALETTE, WORLD, getBedRect } from './constants.js';
import { CROPS, getCropStage } from './crops.js';
import { evaluateCompanionBonuses } from './soil.js';
import { drawBotanicalCrop, drawGardenerWithCan, drawTerracottaOlla } from './botanicals.js';

const INK = PALETTE.ink;

function lerpHex(hexA, hexB, t) {
  const c = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - c) + ((b >> 16) & 255) * c);
  const g = Math.round(((a >> 8) & 255) * (1 - c) + ((b >> 8) & 255) * c);
  const bl = Math.round((a & 255) * (1 - c) + (b & 255) * c);
  return `rgb(${r},${g},${bl})`;
}

function soilFillForMoisture(moisture, fertility) {
  const base =
    moisture < 42
      ? lerpHex(PALETTE.soilDry, PALETTE.soilMid, moisture / 42)
      : lerpHex(PALETTE.soilMid, PALETTE.soilWet, (moisture - 42) / 58);
  return fertility >= 82 && moisture >= 58 ? PALETTE.soilRich : base;
}

function drawCypress(ctx, x, y, h, w) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.quadraticCurveTo(w, -h * 0.55, w * 0.65, 0);
  ctx.lineTo(-w * 0.65, 0);
  ctx.quadraticCurveTo(-w, -h * 0.55, 0, -h);
  ctx.closePath();
  ctx.fillStyle = PALETTE.cypress;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -h + 4);
  ctx.quadraticCurveTo(w * 0.58, -h * 0.55, w * 0.34, -3);
  ctx.lineTo(0, -3);
  ctx.closePath();
  ctx.fillStyle = PALETTE.cypressLight;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.quadraticCurveTo(w, -h * 0.55, w * 0.65, 0);
  ctx.lineTo(-w * 0.65, 0);
  ctx.quadraticCurveTo(-w, -h * 0.55, 0, -h);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawBougainvillea(ctx, x, y, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  for (const [lx, ly, r] of [[0, 0, 24], [28, 11, 20], [54, 4, 17], [14, 32, 18], [40, 26, 15]]) {
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.fillStyle = '#3D7342';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();
  }
  const blooms = [[12, 8, 10], [36, 15, 9.5], [20, 32, 9], [48, 8, 8], [34, 33, 7.5]];
  for (let i = 0; i < blooms.length; i++) {
    const [bx, by, r] = blooms[i];
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.bougainvillea : PALETTE.bougainvilleaLight;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.stroke();
  }
  ctx.restore();
}

function drawAmphoraPlanter(ctx, x, y, hasLemons = true) {
  ctx.save();
  ctx.translate(x, y);
  // Shadow
  ctx.beginPath();
  ctx.ellipse(2, 24, 20, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(35,22,12,0.22)';
  ctx.fill();
  // Terracotta amphora pot
  ctx.beginPath();
  ctx.moveTo(-17, -2);
  ctx.lineTo(17, -2);
  ctx.quadraticCurveTo(19, 14, 11, 23);
  ctx.lineTo(-11, 23);
  ctx.quadraticCurveTo(-19, 14, -17, -2);
  ctx.closePath();
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.terracottaLight;
  ctx.fillRect(-19, -8, 38, 7);
  ctx.strokeRect(-19, -8, 38, 7);

  if (hasLemons) {
    ctx.beginPath();
    ctx.arc(0, -24, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#3F7D40';
    ctx.fill();
    ctx.stroke();
    for (const [lx, ly] of [[-8, -26], [7, -20], [1, -33]]) {
      ctx.beginPath();
      ctx.arc(lx, ly, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = '#F5CF47';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else {
    // Cascading rosemary & lavender sprigs
    for (const [rx, ry, col] of [[-12, -16, '#4E7D54'], [0, -22, '#629464'], [12, -16, '#4E7D54']]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 11, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.stroke();
    }
    for (const [fx, fy] of [[-10, -22], [-2, -29], [8, -24], [14, -18]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#9D6AC9';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPottingBench(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Cedar workbench with stacked clay pots & seed burlap sack
  ctx.fillStyle = 'rgba(35,22,12,0.22)';
  ctx.fillRect(-52, 22, 108, 9);
  ctx.fillStyle = PALETTE.cedar;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillRect(-46, 4, 8, 20);
  ctx.strokeRect(-46, 4, 8, 20);
  ctx.fillRect(38, 4, 8, 20);
  ctx.strokeRect(38, 4, 8, 20);
  ctx.fillStyle = PALETTE.cedarLight;
  ctx.beginPath();
  ctx.roundRect(-52, -6, 104, 13, 3);
  ctx.fill();
  ctx.stroke();
  // Stacked clay pots on left of bench
  for (const [px, py] of [[-32, -18], [-16, -18]]) {
    ctx.fillStyle = PALETTE.terracotta;
    ctx.beginPath();
    ctx.moveTo(px - 7, py);
    ctx.lineTo(px + 7, py);
    ctx.lineTo(px + 5, py + 12);
    ctx.lineTo(px - 5, py + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Burlap seed sack on right of bench
  ctx.beginPath();
  ctx.roundRect(10, -23, 24, 18, 6);
  ctx.fillStyle = '#E6D2A8';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4E8C43';
  ctx.beginPath();
  ctx.arc(22, -14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCourtyardBackdrop(ctx, game) {
  const weather = game.getTodayWeather();
  const isDawn = game.modal === 'dawn';

  // 1. Mediterranean sky above the garden wall
  const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD.wallBottom);
  if (isDawn) {
    skyGrad.addColorStop(0, '#E89566');
    skyGrad.addColorStop(1, '#F9DB9E');
  } else if (weather === 'rain') {
    skyGrad.addColorStop(0, '#7FA2B8');
    skyGrad.addColorStop(1, '#B8D0DC');
  } else if (weather === 'heatwave') {
    skyGrad.addColorStop(0, '#E6A04E');
    skyGrad.addColorStop(1, '#FCE0A2');
  } else if (weather === 'mist') {
    skyGrad.addColorStop(0, '#A8C5C4');
    skyGrad.addColorStop(1, '#DDEAE5');
  } else {
    skyGrad.addColorStop(0, '#7ABBE0');
    skyGrad.addColorStop(1, '#DFF1F8');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.wallBottom);

  // Rolling olive hillside + cypress silhouettes
  ctx.fillStyle = isDawn ? '#9E8A6E' : '#7C9E74';
  ctx.beginPath();
  ctx.moveTo(0, 118);
  ctx.quadraticCurveTo(280, 68, 560, 106);
  ctx.quadraticCurveTo(880, 64, 1280, 108);
  ctx.lineTo(1280, WORLD.wallBottom);
  ctx.lineTo(0, WORLD.wallBottom);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.stroke();

  for (const [cx, cy, ch, cw] of [[96, 108, 72, 16], [148, 110, 56, 13], [326, 102, 62, 14], [964, 104, 68, 15], [1138, 108, 74, 17], [1190, 110, 56, 13]]) {
    drawCypress(ctx, cx, cy, ch, cw);
  }

  // 2. Limestone courtyard wall + terracotta barrel tiles
  ctx.fillStyle = PALETTE.limestone;
  ctx.fillRect(0, 102, WORLD.width, WORLD.wallBottom - 102);
  ctx.strokeStyle = 'rgba(130,104,74,0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 123);
  ctx.lineTo(WORLD.width, 123);
  for (let x = 44; x < WORLD.width; x += 88) {
    ctx.moveTo(x, 102);
    ctx.lineTo(x, 123);
    ctx.moveTo(x - 44, 123);
    ctx.lineTo(x - 44, WORLD.wallBottom);
  }
  ctx.stroke();

  for (let x = -4; x < WORLD.width + 20; x += 32) {
    ctx.beginPath();
    ctx.roundRect(x, 90, 30, 15, [8, 8, 2, 2]);
    ctx.fillStyle = Math.floor(x / 32) % 2 === 0 ? PALETTE.terracotta : PALETTE.terracottaLight;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.7;
  ctx.beginPath();
  ctx.moveTo(0, WORLD.wallBottom);
  ctx.lineTo(WORLD.width, WORLD.wallBottom);
  ctx.stroke();

  // 3. Sunlit ochre flagstone terrace
  const floorGrad = ctx.createLinearGradient(0, WORLD.wallBottom, 0, WORLD.height);
  floorGrad.addColorStop(0, '#E2C99E');
  floorGrad.addColorStop(1, '#CEAE7D');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, WORLD.wallBottom, WORLD.width, WORLD.height - WORLD.wallBottom);

  ctx.fillStyle = 'rgba(54,36,18,0.14)';
  ctx.fillRect(0, WORLD.wallBottom, WORLD.width, 13);

  // Subtle sunlit pergola diagonal dappled bands across the stone patio
  ctx.fillStyle = game.upgrades.shadePergola ? 'rgba(92,56,28,0.16)' : 'rgba(255,244,210,0.12)';
  for (let x = 200; x < 1160; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, WORLD.wallBottom);
    ctx.lineTo(x + 28, WORLD.wallBottom);
    ctx.lineTo(x - 14, WORLD.wallBottom + 78);
    ctx.lineTo(x - 42, WORLD.wallBottom + 78);
    ctx.closePath();
    ctx.fill();
  }

  // Flagstone seams
  ctx.strokeStyle = 'rgba(128,98,64,0.32)';
  ctx.lineWidth = 1.5;
  for (let y = WORLD.wallBottom + 34; y < WORLD.height; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD.width, y);
    ctx.stroke();
    const rowOff = (Math.floor(y / 44) % 2) * 48;
    for (let x = rowOff; x < WORLD.width; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, y - 44);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }

  // Central terracotta herringbone walkway
  ctx.fillStyle = '#C97B55';
  ctx.fillRect(638, 202, 54, 474);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(638, 202, 54, 474);
  ctx.strokeStyle = 'rgba(65,30,14,0.44)';
  ctx.lineWidth = 1.5;
  for (let y = 218; y < 672; y += 22) {
    ctx.beginPath();
    ctx.moveTo(638, y);
    ctx.lineTo(692, y);
    ctx.stroke();
    const mid = Math.floor(y / 22) % 2 === 0 ? 665 : 651;
    ctx.beginPath();
    ctx.moveTo(mid, y - 22);
    ctx.lineTo(mid, y);
    ctx.stroke();
  }

  // Terrace stone aprons framing left & right 3x4 raised-bed gardens
  for (const tx of [216, 722]) {
    ctx.fillStyle = 'rgba(130,96,60,0.16)';
    ctx.beginPath();
    ctx.roundRect(tx, 222, 434, 446, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(72,48,28,0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Soft sunlit courtyard hero glow spotlighting the terraced garden beds
  const sunGlow = ctx.createRadialGradient(664, 440, 80, 664, 440, 520);
  sunGlow.addColorStop(0, 'rgba(255,244,205,0.22)');
  sunGlow.addColorStop(0.68, 'rgba(255,232,175,0.06)');
  sunGlow.addColorStop(1, 'rgba(66,42,22,0.12)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, WORLD.wallBottom, WORLD.width, WORLD.height - WORLD.wallBottom);

  // Enriched Mediterranean courtyard wall props (zero dead beige space!)
  drawBougainvillea(ctx, 18, 86, 1);
  drawBougainvillea(ctx, WORLD.width - 18, 86, -1);
  drawAmphoraPlanter(ctx, 266, 168, true);
  drawPottingBench(ctx, 456, 174);
  drawAmphoraPlanter(ctx, 868, 168, false);
  drawAmphoraPlanter(ctx, 1094, 168, true);

  // Courtyard Bee Hive upgrade when owned (or quaint clay beehive silhouette on right wall)
  if (game.upgrades.pollinatorHive) {
    ctx.save();
    ctx.translate(972, 172);
    ctx.fillStyle = '#E6B84C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.roundRect(-16 + r * 2, -r * 9, 32 - r * 4, 10, 5);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawStoneFountain(ctx, game) {
  const { x, y, rx, ry } = WORLD.fountain;
  ctx.save();
  ctx.translate(x, y);

  ctx.beginPath();
  ctx.ellipse(0, 9, rx + 7, ry + 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(35,24,14,0.24)';
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#EAE0CB';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.7;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, -1, rx - 10, ry - 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.water;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();

  const r1 = 10 + ((game.time * 18) % 22);
  const r2 = 10 + (((game.time * 18) + 11) % 22);
  ctx.strokeStyle = 'rgba(220,247,255,0.75)';
  ctx.lineWidth = 2;
  for (const r of [r1, r2]) {
    ctx.beginPath();
    ctx.ellipse(0, -1, r * 1.38, r * 0.58, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.roundRect(-21, -43, 42, 32, [11, 11, 4, 4]);
  ctx.fillStyle = '#DFD2B7';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -28, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brass;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.quadraticCurveTo(2, -11, 0, -2);
  ctx.strokeStyle = PALETTE.waterLight;
  ctx.lineWidth = 4.2;
  ctx.stroke();

  const tag = game.canWater < game.canMax ? 'FOUNTAIN · REFILL [F]' : 'FOUNTAIN · FULL';
  ctx.font = 'bold 10.5px system-ui, sans-serif';
  const tw = ctx.measureText(tag).width + 14;
  ctx.fillStyle = game.canWater < game.canMax ? '#DEF1FA' : '#F7F0DF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-tw * 0.5, ry + 3, tw, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = game.canWater < game.canMax ? '#155478' : INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag, 0, ry + 12.5);
  ctx.restore();
}

function drawRaisedBed(ctx, game, bed, isHovered, isSelected) {
  const rect = getBedRect(bed.col, bed.row);
  const { x, y, w, h } = rect;
  const ripe = bed.crop && getCropStage(bed.crop.id, bed.crop.age) === 4;

  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(35,22,12,0.28)';
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 6, w, h, 8);
  ctx.fill();

  // Cedar raised timber frame
  ctx.fillStyle = PALETTE.cedar;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Sunlit top cedar highlight rail
  ctx.fillStyle = PALETTE.cedarLight;
  ctx.fillRect(x + 5, y + 3, w - 10, 4.5);

  // Terracotta corner brackets
  ctx.fillStyle = PALETTE.terracotta;
  for (const [cx, cy] of [[x + 2, y + 2], [x + w - 11, y + 2], [x + 2, y + h - 11], [x + w - 11, y + h - 11]]) {
    ctx.fillRect(cx, cy, 9, 9);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx, cy, 9, 9);
  }

  // Inner loam plot
  const sx = x + 8;
  const sy = y + 8;
  const sw = w - 16;
  const sh = h - 21;

  ctx.fillStyle = soilFillForMoisture(bed.moisture, bed.fertility);
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 4);
  ctx.fill();

  // Tactile tilled loam furrow ridges across every bed (eliminates flat-box look!)
  for (let row = 0; row < 4; row++) {
    const fy = sy + 11 + row * 15;
    ctx.strokeStyle = bed.moisture < 30 ? 'rgba(92,58,28,0.34)' : 'rgba(20,10,5,0.36)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sx + 5, fy);
    ctx.lineTo(sx + sw - 5, fy);
    ctx.stroke();
    ctx.strokeStyle = bed.moisture < 30 ? 'rgba(242,212,158,0.28)' : 'rgba(165,112,72,0.18)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx + 6, fy - 2.2);
    ctx.lineTo(sx + sw - 6, fy - 2.2);
    ctx.stroke();
  }

  // Dry cracked ochre fissures (<30% moist) vs wet glossy sheen (>=58% moist)
  if (bed.moisture < 30) {
    ctx.strokeStyle = 'rgba(72,44,20,0.68)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + 10);
    ctx.lineTo(sx + 24, sy + 22);
    ctx.lineTo(sx + 17, sy + 38);
    ctx.lineTo(sx + 30, sy + 52);
    ctx.moveTo(sx + sw - 12, sy + 14);
    ctx.lineTo(sx + sw - 26, sy + 28);
    ctx.lineTo(sx + sw - 18, sy + 48);
    ctx.stroke();
  } else if (bed.moisture >= 58) {
    ctx.fillStyle = 'rgba(178,232,255,0.26)';
    for (const [dx, dy] of [[15, 11], [sw - 18, 14], [20, sh - 10], [sw - 22, sh - 11], [sw * 0.5, 9]]) {
      ctx.beginPath();
      ctx.ellipse(sx + dx, sy + dy, 5.5, 2, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Woven golden Straw Mulch strips along soil perimeter when mulched
  if (bed.mulchDays > 0) {
    ctx.strokeStyle = '#EBC465';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 4]);
    ctx.strokeRect(sx + 3.5, sy + 3.5, sw - 7, sh - 7);
    ctx.setLineDash([]);
    ctx.strokeStyle = '#9C7326';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(sx + 6, sy + 6, sw - 12, sh - 12);
  }

  // Crisp soil box ink border
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 4);
  ctx.stroke();

  if (ripe) {
    ctx.strokeStyle = '#FFD952';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 2, y - 2, w + 4, h + 4, 10);
    ctx.stroke();
  }

  if (isHovered || isSelected) {
    ctx.strokeStyle = isHovered ? '#FFF3B0' : '#F4C95D';
    ctx.lineWidth = isHovered ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 11);
    ctx.stroke();
  }

  // Lush multi-plant botanical cluster or Terracotta Drip Olla
  if (bed.hasOlla) {
    drawTerracottaOlla(ctx, rect.cx, sy + sh * 0.54, game.time);
  } else if (bed.crop) {
    const stage = getCropStage(bed.crop.id, bed.crop.age);
    const sway = Math.sin(game.time * 2.2 + bed.id * 1.1);
    drawBotanicalCrop(ctx, bed.crop.id, stage, rect.cx, sy + sh * 0.57, 1.24, sway);
  }

  // Bottom cedar rail compact Moisture (blue) & Soil Fertility (emerald/gold) gauges + brass label on selected bed
  if (!bed.hasOlla) {
    const barY = y + h - 9.5;
    const barW = 38;
    ctx.fillStyle = '#332014';
    ctx.fillRect(x + 12, barY, barW, 5.2);
    ctx.fillStyle = bed.moisture < 30 ? '#E66335' : PALETTE.water;
    ctx.fillRect(x + 12, barY, Math.round((barW * bed.moisture) / 100), 5.2);

    ctx.fillStyle = '#332014';
    ctx.fillRect(x + w - 12 - barW, barY, barW, 5.2);
    ctx.fillStyle = bed.fertility >= 75 ? '#8AD457' : bed.fertility < 35 ? '#C76542' : '#D9B24C';
    ctx.fillRect(x + w - 12 - barW, barY, Math.round((barW * bed.fertility) / 100), 5.2);

    if (isSelected) {
      ctx.fillStyle = '#F6D978';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(rect.cx - 11, y + h - 12.5, 22, 11.5, 3);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 8.5px system-ui, sans-serif';
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bed.label, rect.cx, y + h - 6.5);
    }
  } else {
    ctx.font = 'bold 9.5px system-ui, sans-serif';
    ctx.fillStyle = '#F7E7C6';
    ctx.textAlign = 'center';
    ctx.fillText('DRIP OLLA · +4 BEDS', rect.cx, y + h - 4);
  }

  // Diegetic rim badge when this bed is actively being watered (zero overlap on adjacent beds or RIPE pills!)
  if (game.gardener.pourTimer > 0 && game.gardener.pourBedId === bed.id) {
    const wTag = `WATERING · ${bed.moisture}%`;
    ctx.font = 'bold 9.2px system-ui, sans-serif';
    const wtw = ctx.measureText(wTag).width + 9;
    ctx.fillStyle = '#DEF1FA';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(x + 4, y - 7, wtw, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#135378';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(wTag, x + 8.5, y + 1.5);
  }

  // Crisp top-right growth stage / RIPE! pill
  if (bed.crop) {
    const def = CROPS[bed.crop.id];
    const stage = getCropStage(bed.crop.id, bed.crop.age);
    const tag = stage === 4 ? 'RIPE!' : `${bed.crop.age}/${def.days}d`;
    ctx.font = 'bold 10px system-ui, sans-serif';
    const tw = ctx.measureText(tag).width + 10;
    ctx.fillStyle = stage === 4 ? '#FFE46B' : 'rgba(247,240,223,0.95)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x + w - tw - 4, y - 7, tw, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = stage === 4 ? '#5E2B07' : INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, x + w - tw * 0.5 - 4, y + 1.5);
  }

  ctx.restore();
}

function drawCompanionBadges(ctx, game) {
  let shown = 0;
  for (const bed of game.beds) {
    if (!bed.crop || shown >= 3) continue;
    const comp = evaluateCompanionBonuses(game.beds, bed);
    if (comp.labels.length === 0) continue;
    if (getCropStage(bed.crop.id, bed.crop.age) < 2) continue;
    const rect = getBedRect(bed.col, bed.row);
    const text = comp.labels[0].toUpperCase();
    ctx.save();
    ctx.font = 'bold 9.5px system-ui, sans-serif';
    const tw = ctx.measureText(text).width + 10;
    const bx = rect.x + 5;
    const by = rect.y - 7;
    ctx.fillStyle = '#E5F5DC';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#215426';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 5, by + 8.5);
    ctx.restore();
    shown++;
  }
}

function drawParticlesAndToasts(ctx, game) {
  for (const p of game.particles) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.kind === 'water' ? PALETTE.waterLight : p.kind === 'sparkle' ? '#FFE46B' : p.kind === 'straw' ? '#E8BE5A' : '#6E4629';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();
  }

  for (const t of game.toasts) {
    const a = Math.min(1, t.life * 2.2);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = 'bold 12px system-ui, sans-serif';
    const tw = ctx.measureText(t.text).width + 18;
    const rx = Math.max(16, Math.min(WORLD.width - tw - 16, t.x - tw * 0.5));
    const ry = t.y - 12;
    ctx.fillStyle = t.bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(rx, ry, tw, 24, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = t.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.text, rx + tw * 0.5, ry + 12.5);
    ctx.restore();
  }
}

function drawWeatherAtmosphere(ctx, game) {
  const weather = game.getTodayWeather();
  if (weather === 'rain') {
    ctx.save();
    ctx.strokeStyle = 'rgba(190,232,250,0.45)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 40; i++) {
      const rx = ((i * 97 + game.time * 160) % (WORLD.width + 80)) - 40;
      const ry = (i * 71 + game.time * 420) % WORLD.height;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 9, ry + 22);
      ctx.stroke();
    }
    ctx.restore();
  } else if (weather === 'heatwave') {
    ctx.save();
    const g = ctx.createRadialGradient(WORLD.width * 0.5, 90, 40, WORLD.width * 0.5, 260, 620);
    g.addColorStop(0, 'rgba(255,204,102,0.18)');
    g.addColorStop(1, 'rgba(255,140,66,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.restore();
  } else if (game.modal === 'dawn') {
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, WORLD.height);
    g.addColorStop(0, 'rgba(255,176,94,0.22)');
    g.addColorStop(1, 'rgba(84,48,28,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.restore();
  }
}

function drawSwallowtailButterfly(ctx, game) {
  // Subtle hand-inked Mediterranean swallowtail fluttering near the Basil/Tomato beds for storybook life
  const wx = 418 + Math.sin(game.time * 1.1) * 18;
  const wy = 368 + Math.cos(game.time * 2.1) * 7;
  const flap = 0.62 + Math.abs(Math.sin(game.time * 6.5)) * 0.38;
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(-0.22);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir * flap, 1);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(11, -12, 14, -2);
    ctx.quadraticCurveTo(13, 6, 0, 3);
    ctx.closePath();
    ctx.fillStyle = '#FCE179';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(8, -2, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#3FA4D6';
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, 6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

export function renderGardenCanvas(ctx, game) {
  ctx.save();
  drawCourtyardBackdrop(ctx, game);
  drawStoneFountain(ctx, game);

  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      const bed = game.beds[row * BED_COLS + col];
      drawRaisedBed(ctx, game, bed, bed.id === game.hoveredBedId, bed.id === game.selectedBedId);
    }
  }

  drawCompanionBadges(ctx, game);

  const pourBed = game.gardener.pourBedId >= 0 ? game.beds[game.gardener.pourBedId] : null;
  const pourTarget = pourBed ? getBedRect(pourBed.col, pourBed.row) : null;
  drawGardenerWithCan(ctx, game.gardener, game.activeTool, pourTarget, game.time);

  if (game.getTodayWeather() !== 'rain' && game.day >= 6) {
    drawSwallowtailButterfly(ctx, game);
  }

  drawWeatherAtmosphere(ctx, game);
  drawParticlesAndToasts(ctx, game);
  ctx.restore();
}

export function hitTestGarden(worldX, worldY) {
  const f = WORLD.fountain;
  const fx = (worldX - f.x) / (f.rx + 8);
  const fy = (worldY - f.y) / (f.ry + 12);
  if (fx * fx + fy * fy <= 1) return { type: 'fountain' };

  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      const r = getBedRect(col, row);
      if (worldX >= r.x && worldX <= r.x + r.w && worldY >= r.y && worldY <= r.y + r.h) {
        return { type: 'bed', id: row * BED_COLS + col };
      }
    }
  }
  return null;
}
