// TERRACOTTA ALMANAC — Headwater Fountain, Gravity Aqueducts, Arched Bridges, Cistern & Sluice Gates

import { PALETTE, WORLD } from './terrace-layout.js';
import { SLUICE_GATES, computeAqueductFlow, getSluiceBadgeText } from './terrace-aqueduct.js';
import { ink } from './botanical-primitives.js';

function drawChannelSegment(ctx, x, y, w, h, flow, time, horizontal = true) {
  ctx.fillStyle = '#9D8969'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ink(ctx, 2.0); ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = flow > 0 ? PALETTE.aquaDeep : '#7B684E'; ctx.fillRect(x, y, w, h);

  if (flow > 0) {
    ctx.fillStyle = PALETTE.aquaBright; ctx.fillRect(x + 2, y + 2, Math.max(2, w - 4), Math.max(2, h - 4));
    ctx.strokeStyle = PALETTE.aquaFoam; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
    const shift = (time * 48) % 28;
    ctx.beginPath();
    if (horizontal) {
      for (let rx = x + shift; rx < x + w - 8; rx += 28) {
        ctx.moveTo(rx, y + h * 0.4); ctx.lineTo(rx + 12, y + h * 0.4);
        ctx.moveTo(rx + 6, y + h * 0.72); ctx.lineTo(rx + 15, y + h * 0.72);
      }
    } else {
      for (let ry = y + shift; ry < y + h - 8; ry += 22) {
        ctx.moveTo(x + w * 0.35, ry); ctx.lineTo(x + w * 0.35, ry + 10);
        ctx.moveTo(x + w * 0.68, ry + 6); ctx.lineTo(x + w * 0.68, ry + 14);
      }
    }
    ctx.stroke();
  }
}

function drawWaterfallDrop(ctx, x, yTop, yBot, flow, time) {
  if (flow <= 0) return;
  ctx.fillStyle = PALETTE.aquaBright; ctx.fillRect(x - 12, yTop, 24, yBot - yTop);
  ink(ctx, 1.9); ctx.strokeRect(x - 12, yTop, 24, yBot - yTop);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.1;
  const off = (time * 65) % 14;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath(); ctx.moveTo(x + dx, yTop + off * 0.5); ctx.lineTo(x + dx, yBot - 4); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(x, yBot + 2, 18 + Math.sin(time * 5) * 2, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(214,250,255,0.86)'; ctx.fill();
}

function drawFootbridge(ctx, cx, cy) {
  // Arched stone & cedar plank footbridge spanning the vertical aqueduct so gardener walks dry!
  ctx.fillStyle = 'rgba(34,24,18,0.28)';
  ctx.beginPath(); ctx.roundRect(cx - 30, cy - 12, 60, 29, 6); ctx.fill();
  ctx.fillStyle = '#C99C6A';
  ctx.beginPath(); ctx.roundRect(cx - 28, cy - 14, 56, 26, 5); ctx.fill(); ink(ctx, 2.1); ctx.stroke();
  ctx.strokeStyle = 'rgba(66,38,18,0.45)'; ctx.lineWidth = 1.6;
  for (let px = cx - 18; px <= cx + 18; px += 9) {
    ctx.beginPath(); ctx.moveTo(px, cy - 13); ctx.lineTo(px, cy + 11); ctx.stroke();
  }
  // Low stone bridge parapets
  ctx.fillStyle = '#E0D1B4';
  ctx.fillRect(cx - 28, cy - 16, 56, 5); ctx.strokeRect(cx - 28, cy - 16, 56, 5);
  ctx.fillRect(cx - 28, cy + 9, 56, 5); ctx.strokeRect(cx - 28, cy + 9, 56, 5);
}

function drawCatchCistern(ctx, sx, flow, time) {
  const cy = 664;
  // Flanking terracotta garden walkway tiles & potted rosemary urns filling lower courtyard cleanly!
  for (const wx of [340, 480, 995, 1135]) {
    ctx.fillStyle = '#D5BC94'; ctx.beginPath(); ctx.roundRect(wx - 44, cy - 12, 88, 28, 6); ctx.fill(); ink(ctx, 1.7); ctx.stroke();
    ctx.strokeStyle = 'rgba(84,56,28,0.26)'; ctx.beginPath(); ctx.moveTo(wx, cy - 12); ctx.lineTo(wx, cy + 16); ctx.stroke();
  }
  for (const [ux, uy] of [[256, cy], [612, cy], [868, cy], [1222, cy]]) {
    ctx.fillStyle = PALETTE.terracotta; ctx.beginPath(); ctx.ellipse(ux, uy + 4, 15, 11, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.0); ctx.stroke();
    ctx.fillStyle = '#4B8A45'; ctx.beginPath(); ctx.arc(ux, uy - 5, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B074E5'; ctx.beginPath(); ctx.arc(ux - 4, uy - 8, 2.8, 0, Math.PI * 2); ctx.arc(ux + 5, uy - 6, 2.8, 0, Math.PI * 2); ctx.fill();
  }

  // Grand carved limestone catch-basin cistern pool
  ctx.fillStyle = 'rgba(34,24,18,0.26)'; ctx.beginPath(); ctx.ellipse(sx, cy + 5, 84, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#CFC09E'; ctx.beginPath(); ctx.ellipse(sx, cy, 82, 26, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.3); ctx.stroke();
  ctx.fillStyle = flow > 0 ? PALETTE.aquaDeep : '#7A6E59'; ctx.beginPath(); ctx.ellipse(sx, cy, 70, 19, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.9); ctx.stroke();
  if (flow > 0) {
    ctx.fillStyle = PALETTE.aquaBright; ctx.beginPath(); ctx.ellipse(sx, cy, 62, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.aquaFoam; ctx.lineWidth = 1.7;
    const rad = 14 + ((time * 18) % 34);
    ctx.beginPath(); ctx.ellipse(sx, cy, rad, rad * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Floating lotus lily pads & blossoms in the cistern
  for (const [lx, ly, pink] of [[sx - 36, cy + 3, true], [sx + 34, cy - 2, false]]) {
    ctx.fillStyle = '#4D994B'; ctx.beginPath(); ctx.ellipse(lx, ly, 10, 5.5, 0, 0.3, Math.PI * 1.9); ctx.lineTo(lx, ly); ctx.fill(); ink(ctx, 1.4); ctx.stroke();
    ctx.fillStyle = pink ? '#F5A3B8' : '#FFF7E0'; ctx.beginPath(); ctx.arc(lx, ly - 3, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

function drawHeadwaterFountain(ctx, time) {
  const f = WORLD.fountain;
  ctx.save(); ctx.translate(f.x, f.y);
  ctx.beginPath(); ctx.ellipse(0, 3, f.rx + 8, f.ry + 6, 0, 0, Math.PI * 2); ctx.fillStyle = '#DCCBB0'; ctx.fill(); ink(ctx, 2.4); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 1, f.rx - 4, f.ry - 3, 0, 0, Math.PI * 2); ctx.fillStyle = PALETTE.aquaBright; ctx.fill(); ink(ctx, 2.0); ctx.stroke();
  ctx.strokeStyle = PALETTE.aquaFoam; ctx.lineWidth = 1.8;
  for (let i = 0; i < 2; i++) {
    const r = ((time * 18 + i * 22) % 42) + 8;
    ctx.globalAlpha = Math.max(0.15, 1 - r / 52);
    ctx.beginPath(); ctx.ellipse(0, 1, r, r * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.brass; ctx.beginPath(); ctx.roundRect(-14, -27, 28, 22, 7); ctx.fill(); ink(ctx, 2.2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -16, 4.5, 0, Math.PI * 2); ctx.fillStyle = PALETTE.ink; ctx.fill();
  ctx.strokeStyle = PALETTE.aquaFoam; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 2); ctx.stroke();
  ctx.restore();
}

function drawBrassSluiceWheel(ctx, gate, isOpen, hovered, time) {
  ctx.save(); ctx.translate(gate.x, gate.y);
  ctx.fillStyle = isOpen ? '#3C8E64' : '#A6462A';
  ctx.beginPath(); ctx.roundRect(-18, -14, 36, 28, 6); ctx.fill(); ink(ctx, 2.2); ctx.stroke();

  ctx.save(); ctx.rotate(isOpen ? 0.55 + Math.sin(time * 2) * 0.04 : 0);
  ctx.beginPath(); ctx.arc(0, 0, 11.2, 0, Math.PI * 2); ctx.fillStyle = hovered ? '#FFF0A8' : PALETTE.brass; ctx.fill(); ink(ctx, 2.0); ctx.stroke();
  for (let a = 0; a < 4; a++) {
    const ang = (a * Math.PI) / 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(ang) * -10, Math.sin(ang) * -10); ctx.lineTo(Math.cos(ang) * 10, Math.sin(ang) * 10); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fillStyle = PALETTE.brassHi; ctx.fill(); ctx.stroke();
  ctx.restore();

  const label = getSluiceBadgeText(gate, isOpen);
  ctx.font = '900 9.8px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(label).width + 13;
  const by = gate.id === 'cascade' ? 18 : -34;
  ctx.fillStyle = isOpen ? '#145D78' : '#5E291C';
  ctx.beginPath(); ctx.roundRect(-tw * 0.5, by, tw, 17, 5); ctx.fill();
  ctx.strokeStyle = hovered ? '#FFE67A' : PALETTE.ink; ctx.lineWidth = hovered ? 2.4 : 1.7; ctx.stroke();
  ctx.fillStyle = '#FFF9E8'; ctx.textAlign = 'center'; ctx.fillText(label, 0, by + 12);
  ctx.restore();
}

export function drawTerraceAqueduct(ctx, state, time) {
  const flow = computeAqueductFlow(state.sluices, state.upgrades);
  const sx = WORLD.spineX;

  drawChannelSegment(ctx, 224, WORLD.trenchY - 6, sx - 224, 12, flow.westFlow, time, true);
  drawChannelSegment(ctx, sx, WORLD.trenchY - 6, 1252 - sx, 12, flow.eastFlow, time, true);
  drawChannelSegment(ctx, sx - 11, WORLD.trenchY - 4, 22, 134, 1.0, time, false);
  drawChannelSegment(ctx, sx - 11, WORLD.walls[0].yBot, 22, 128, flow.cascadeFlow, time, false);
  drawChannelSegment(ctx, sx - 11, WORLD.walls[1].yBot, 22, 148, flow.cascadeFlow, time, false);

  drawChannelSegment(ctx, 224, WORLD.walls[0].rillY, sx - 236, 11, flow.westFlow, time, true);
  drawChannelSegment(ctx, sx + 12, WORLD.walls[0].rillY, 1240 - sx, 11, flow.eastFlow, time, true);
  drawChannelSegment(ctx, 224, WORLD.walls[1].rillY, sx - 236, 11, flow.cascadeFlow, time, true);
  drawChannelSegment(ctx, sx + 12, WORLD.walls[1].rillY, 1240 - sx, 11, flow.cascadeFlow, time, true);

  drawCatchCistern(ctx, sx, flow.cascadeFlow, time);
  drawWaterfallDrop(ctx, sx, WORLD.walls[0].yTop + 2, WORLD.walls[0].yBot, flow.cascadeFlow, time);
  drawWaterfallDrop(ctx, sx, WORLD.walls[1].yTop + 2, WORLD.walls[1].yBot, flow.cascadeFlow, time);
  if (flow.westFlow > 0) drawWaterfallDrop(ctx, 454, WORLD.walls[0].yTop + 6, WORLD.walls[0].yBot, flow.westFlow, time);
  if (flow.eastFlow > 0) drawWaterfallDrop(ctx, 1024, WORLD.walls[0].yTop + 6, WORLD.walls[0].yBot, flow.eastFlow, time);

  // Arched stone & cedar footbridges across central aqueduct at each tier
  drawFootbridge(ctx, sx, 252);
  drawFootbridge(ctx, sx, 414);
  drawFootbridge(ctx, sx, 576);

  drawHeadwaterFountain(ctx, time);
  for (const gate of SLUICE_GATES) drawBrassSluiceWheel(ctx, gate, !!state.sluices[gate.id], state.hoverSluiceId === gate.id, time);
}
