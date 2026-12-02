// TERRACOTTA ALMANAC — Terraced Raised Beds, Organic Soil Tones, Botanicals & Golden Companion Arcs

import { PALETTE, getBedRect } from './terrace-layout.js';
import { CROPS, getCropStage, getAffinityBonus } from './crop-catalog.js';
import { collectActiveSynergyArcs } from './companion-synergy.js';
import { drawBotanicalCrop } from './botanical-blooms.js';
import { drawDripOlla, ink } from './botanical-primitives.js';

function getSoilFill(bed) {
  if (bed.hasOlla) return '#8C623E';
  if (bed.moisture >= 74 && bed.fertility >= 78) return PALETTE.soilRich;
  if (bed.moisture >= 58) return PALETTE.soilWet;
  if (bed.moisture >= 34) return PALETTE.soilMid;
  return PALETTE.soilDry;
}

function drawSoilTexture(ctx, bed, r) {
  const ix = r.x + 8, iy = r.y + 8, iw = r.w - 16, ih = r.h - 20;
  ctx.fillStyle = getSoilFill(bed);
  ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 4); ctx.fill();

  ctx.strokeStyle = bed.moisture < 34 ? 'rgba(66,42,22,0.28)' : 'rgba(20,10,5,0.28)';
  ctx.lineWidth = 1.6;
  for (let fy = iy + 14; fy < iy + ih - 8; fy += 16) {
    ctx.beginPath(); ctx.moveTo(ix + 6, fy); ctx.lineTo(ix + iw - 6, fy); ctx.stroke();
  }
  if (bed.moisture < 34 && !bed.hasOlla) {
    ctx.strokeStyle = 'rgba(72,46,24,0.44)'; ctx.lineWidth = 1.4; ctx.beginPath();
    ctx.moveTo(ix + 16, iy + 14); ctx.lineTo(ix + 28, iy + 26); ctx.lineTo(ix + 21, iy + 40);
    ctx.moveTo(ix + iw - 26, iy + 18); ctx.lineTo(ix + iw - 15, iy + 32); ctx.stroke();
  }
  if (bed.mulchDays > 0) {
    ctx.strokeStyle = PALETTE.soilMulch; ctx.lineWidth = 2.3; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const mx = ix + 10 + (i % 4) * 28, my = iy + 12 + Math.floor(i / 4) * 38;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 14, my + (i % 2 ? 4 : -4)); ctx.stroke();
    }
  }
  if (bed.fertility >= 82 && !bed.hasOlla) {
    ctx.fillStyle = 'rgba(130,198,92,0.34)';
    for (const [dx, dy] of [[18, 12], [iw - 22, 16], [24, ih - 12], [iw - 28, ih - 10]]) {
      ctx.beginPath(); ctx.arc(ix + dx, iy + dy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawMicroGauges(ctx, bed, r) {
  const gy = r.y + r.h - 10, barW = (r.w - 28) * 0.5;
  ctx.fillStyle = '#2A1D15'; ctx.fillRect(r.x + 10, gy, barW, 5.5);
  ctx.fillStyle = bed.moisture < 30 ? '#E8763C' : PALETTE.aquaBright;
  ctx.fillRect(r.x + 11, gy + 1, Math.max(2, ((barW - 2) * bed.moisture) / 100), 3.5);
  const fx = r.x + r.w - 10 - barW;
  ctx.fillStyle = '#2A1D15'; ctx.fillRect(fx, gy, barW, 5.5);
  ctx.fillStyle = bed.fertility >= 78 ? '#7AD957' : '#D9A738';
  ctx.fillRect(fx + 1, gy + 1, Math.max(2, ((barW - 2) * bed.fertility) / 100), 3.5);
}

function drawBadgePill(ctx, cx, cy, text, bg, border, fg = '#FFF7D6') {
  ctx.font = '900 9.5px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width + 12;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(cx - tw * 0.5, cy - 8.5, tw, 17, 5); ctx.fill();
  ctx.strokeStyle = border; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, cx, cy + 3.2); ctx.textAlign = 'left';
}

function drawSynergyArcs(ctx, state, time) {
  const arcs = collectActiveSynergyArcs(state.beds).slice(0, 3);
  for (let i = 0; i < arcs.length; i++) {
    const a = arcs[i], r1 = getBedRect(a.from.col, a.from.row), r2 = getBedRect(a.to.col, a.to.row);
    const isHoriz = a.from.row === a.to.row;
    const mx = (r1.cx + r2.cx) * 0.5;
    const my = isHoriz ? (r1.cy + r2.cy) * 0.5 + 22 : (r1.cy + r2.cy) * 0.5;

    ctx.save();
    ctx.strokeStyle = a.color; ctx.lineWidth = 2.8; ctx.setLineDash([6, 4]); ctx.lineDashOffset = -time * 18;
    ctx.beginPath();
    ctx.moveTo(r1.cx, r1.cy + (isHoriz ? 10 : 0));
    ctx.quadraticCurveTo(mx, my + (isHoriz ? 10 : 0), r2.cx, r2.cy + (isHoriz ? 10 : 0));
    ctx.stroke(); ctx.setLineDash([]);

    for (const pt of [[r1.cx, r1.cy + (isHoriz ? 10 : 0)], [r2.cx, r2.cy + (isHoriz ? 10 : 0)]]) {
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 4, 0, Math.PI * 2); ctx.fillStyle = a.color; ctx.fill(); ink(ctx, 1.5); ctx.stroke();
    }
    // Place pill cleanly clear of BOTH top-right X/Yd badges AND horizontal turquoise aqueduct channels!
    if (i < 2) {
      const py = isHoriz ? my + 7 : Math.max(r1.y, r2.y) + 18;
      const px = isHoriz ? mx : mx - 14;
      drawBadgePill(ctx, px, py, a.tag, '#2B1F14', a.color);
    }
    ctx.restore();
  }

  // Telegraph WHY shutting the East Sluice is smart: crisp DRY AROMA +20% callout on East T1 Saffron!
  if (!state.sluices.east) {
    const saffronBed = state.beds.find((b) => b.row === 0 && b.col >= 4 && b.crop && getAffinityBonus(b.crop.id, b.moisture).mult > 1.15);
    if (saffronBed) {
      const sr = getBedRect(saffronBed.col, saffronBed.row);
      drawBadgePill(ctx, sr.cx, sr.y - 6, 'DRY AROMA +20%', '#57287A', '#F9DA78', '#FFF6CC');
    }
  }
}

export function drawTerraceBeds(ctx, state, time) {
  for (const bed of state.beds) {
    const r = getBedRect(bed.col, bed.row);
    const stage = bed.crop ? getCropStage(bed.crop.id, bed.crop.age) : -1;
    const isRipe = stage === 4, isSel = state.selectedBedId === bed.id, isHov = state.hoverBedId === bed.id;

    ctx.fillStyle = 'rgba(34,24,18,0.28)'; ctx.beginPath(); ctx.roundRect(r.x + 3, r.y + 5, r.w, r.h, 8); ctx.fill();
    ctx.fillStyle = isRipe ? '#C9872C' : PALETTE.cedar; ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = isSel ? '#FFE97D' : isRipe ? '#FFDC5E' : PALETTE.ink;
    ctx.lineWidth = isSel || isHov ? 3.2 : isRipe ? 2.8 : 2.3; ctx.stroke();

    ctx.fillStyle = isRipe ? '#FFE47A' : PALETTE.cedarLight;
    for (const [cx, cy] of [[r.x + 5, r.y + 5], [r.x + r.w - 5, r.y + 5], [r.x + 5, r.y + r.h - 5], [r.x + r.w - 5, r.y + r.h - 5]]) {
      ctx.beginPath(); ctx.arc(cx, cy, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    drawSoilTexture(ctx, bed, r);

    if (isRipe) {
      const halo = ctx.createRadialGradient(r.cx, r.cy - 2, 6, r.cx, r.cy - 2, 54);
      halo.addColorStop(0, 'rgba(255,232,128,0.34)'); halo.addColorStop(1, 'rgba(255,232,128,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.ellipse(r.cx, r.cy - 2, 56, 36, 0, 0, Math.PI * 2); ctx.fill();
    }

    if (bed.hasOlla) {
      drawDripOlla(ctx, r.cx, r.cy - 3, time);
      drawBadgePill(ctx, r.cx, r.y + r.h - 17, 'DRIP OLLA · +42%', 'rgba(34,24,18,0.86)', '#62D8F2', '#B8F3FF');
    } else if (bed.crop) {
      drawBotanicalCrop(ctx, bed.crop.id, stage, r.cx, r.cy - 2, 1.24, Math.sin(time * 2.1 + bed.id * 0.9));
      if (!isRipe) {
        const tag = `${bed.crop.age}/${CROPS[bed.crop.id].days}d`;
        ctx.fillStyle = 'rgba(249,242,226,0.94)'; ctx.beginPath(); ctx.roundRect(r.x + r.w - 37, r.y + 4, 32, 15, 4); ctx.fill();
        ink(ctx, 1.4); ctx.stroke();
        ctx.fillStyle = PALETTE.ink; ctx.font = '900 9.5px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(tag, r.x + r.w - 21, r.y + 14.5); ctx.textAlign = 'left';
      }
    }

    if (!bed.hasOlla) drawMicroGauges(ctx, bed, r);

    if (state.gardener.action === 'water' && state.gardener.targetBedId === bed.id) {
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#9BF0FF'; ctx.lineWidth = 2.4;
      ctx.strokeRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10); ctx.restore();
      drawBadgePill(ctx, r.x + 54, r.y - 6, `WATERING · ${bed.moisture}%`, '#146282', '#A8F2FF', '#FFFFFF');
    }
  }
  drawSynergyArcs(ctx, state, time);
}
