// TERRACOTTA ALMANAC — 3-Tier Stepped Mediterranean Courtyard, Potting Bench, Retaining Walls & Lighting

import { PALETTE, TIER_META, WORLD } from './terrace-layout.js';
import { MOOD_THEMES } from './weather-fronts.js';
import { ink } from './botanical-primitives.js';

function drawCypress(ctx, x, y, h, w) {
  ctx.beginPath();
  ctx.moveTo(x, y - h); ctx.quadraticCurveTo(x + w, y - h * 0.45, x + w * 0.72, y);
  ctx.lineTo(x - w * 0.72, y); ctx.quadraticCurveTo(x - w, y - h * 0.45, x, y - h);
  ctx.closePath(); ctx.fillStyle = PALETTE.cypress; ctx.fill(); ink(ctx, 2.1); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 1, y - h * 0.88); ctx.quadraticCurveTo(x + w * 0.42, y - h * 0.45, x + w * 0.25, y - 4);
  ctx.lineTo(x - w * 0.15, y - 4); ctx.closePath(); ctx.fillStyle = PALETTE.cypressLight; ctx.fill();
}

function drawTierTag(ctx, x, y, text) {
  ctx.fillStyle = 'rgba(34,24,18,0.84)';
  ctx.beginPath(); ctx.roundRect(x, y, 94, 15, 4); ctx.fill();
  ctx.fillStyle = '#FAECC8'; ctx.font = '900 9px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.fillText(text, x + 47, y + 10.5); ctx.textAlign = 'left';
}

function drawRetainingWall(ctx, wall, tierIndex, isTwilight) {
  const { yTop, yBot } = wall, h = yBot - yTop;
  const sh = ctx.createLinearGradient(0, yBot, 0, yBot + 24);
  sh.addColorStop(0, isTwilight ? 'rgba(12,10,28,0.58)' : 'rgba(48,30,14,0.4)');
  sh.addColorStop(1, 'rgba(48,30,14,0)');
  ctx.fillStyle = sh; ctx.fillRect(198, yBot, WORLD.width - 198, 24);

  const wg = ctx.createLinearGradient(0, yTop, 0, yBot);
  wg.addColorStop(0, '#D2BD96'); wg.addColorStop(0.55, '#B0956C'); wg.addColorStop(1, '#8A6F49');
  ctx.fillStyle = wg; ctx.fillRect(200, yTop, WORLD.width - 200, h);

  ctx.strokeStyle = 'rgba(34,24,18,0.34)'; ctx.lineWidth = 1.6; ctx.beginPath();
  ctx.moveTo(200, yTop + h * 0.52); ctx.lineTo(WORLD.width, yTop + h * 0.52);
  for (let x = 224; x < WORLD.width; x += 64) {
    ctx.moveTo(x, yTop + 6); ctx.lineTo(x, yTop + h * 0.52);
    ctx.moveTo(x + 32, yTop + h * 0.52); ctx.lineTo(x + 32, yBot);
  }
  ctx.stroke();

  ctx.fillStyle = '#D6885A'; ctx.fillRect(200, yTop, WORLD.width - 200, 6);
  ink(ctx, 2.2); ctx.beginPath();
  ctx.moveTo(200, yTop); ctx.lineTo(WORLD.width, yTop);
  ctx.moveTo(200, yBot); ctx.lineTo(WORLD.width, yBot); ctx.stroke();

  // Flanking outer & central stone staircases connecting the stepped terraces
  for (const sx of [200, 688, 764, 1254]) {
    const sw = sx === 200 || sx === 1254 ? 22 : 28;
    for (let s = 0; s < 3; s++) {
      ctx.fillStyle = s % 2 ? '#E1D4B8' : '#CFC0A0';
      ctx.fillRect(sx, yTop + 4 + s * 10, sw, 10); ink(ctx, 1.6); ctx.strokeRect(sx, yTop + 4 + s * 10, sw, 10);
    }
  }

  ctx.fillStyle = tierIndex === 1 ? '#4E8B42' : '#65964B';
  for (const mx of [248, 412, 594, 892, 1072, 1218]) {
    ctx.beginPath(); ctx.ellipse(mx, yBot - 2, 10, 4.5, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  drawTierTag(ctx, 1152, yBot - 16, TIER_META[tierIndex + 1].short);
}

function drawLeftGardenApron(ctx) {
  // Hand-inked Mediterranean potting bench, straw bales, olive urn & stone stepping path under left rail
  ctx.fillStyle = 'rgba(34,24,18,0.22)';
  ctx.beginPath(); ctx.roundRect(22, 514, 152, 52, 8); ctx.fill();
  ctx.fillStyle = '#8F5732'; ctx.beginPath(); ctx.roundRect(18, 508, 152, 48, 6); ctx.fill(); ink(ctx, 2.2); ctx.stroke();
  ctx.fillStyle = '#B27244'; ctx.fillRect(22, 512, 144, 16); ink(ctx, 1.6); ctx.strokeRect(22, 512, 144, 16);

  // Terracotta pots, brass jug & woven harvest basket on potting bench
  for (const [px, py, c] of [[40, 520, '#C8562F'], [62, 520, '#DF764C'], [88, 520, '#DFA234']]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(px - 7.5, py - 8, 15, 14, 3); ctx.fill(); ink(ctx, 1.7); ctx.stroke();
  }
  ctx.fillStyle = '#D6A65C'; ctx.beginPath(); ctx.roundRect(114, 513, 44, 17, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E0422B'; ctx.beginPath(); ctx.arc(127, 518, 4.5, 0, Math.PI * 2); ctx.arc(138, 519, 4.5, 0, Math.PI * 2); ctx.fill();

  // Golden straw mulch bales stacked below bench
  for (const [bx, by] of [[20, 578], [80, 582]]) {
    ctx.fillStyle = '#E0B24C'; ctx.beginPath(); ctx.roundRect(bx, by, 52, 30, 6); ctx.fill(); ink(ctx, 2.0); ctx.stroke();
    ctx.strokeStyle = '#9E6E1A'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(bx + 13, by); ctx.lineTo(bx + 13, by + 30); ctx.moveTo(bx + 39, by); ctx.lineTo(bx + 39, by + 30); ctx.stroke();
  }

  // Potted Olive Tree in turquoise ceramic urn + stepping stones angled neatly toward T3 left terrace steps
  ctx.fillStyle = '#2B7D96'; ctx.beginPath(); ctx.ellipse(48, 658, 22, 17, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.1); ctx.stroke();
  ctx.fillStyle = '#3E7A44';
  for (const [ox, oy, r] of [[36, 634, 17], [60, 636, 16], [48, 620, 19]]) {
    ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.8); ctx.stroke();
  }
  for (const [sx, sy, ang] of [[96, 656, -0.25], [134, 636, -0.32], [166, 608, -0.38], [190, 572, -0.28]]) {
    ctx.fillStyle = '#DFD0B0'; ctx.beginPath(); ctx.ellipse(sx, sy, 16, 9, ang, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.7); ctx.stroke();
  }
}

function drawFestivalLanterns(ctx, time) {
  for (const s of [{ x1: 196, y1: 64, x2: 738, y2: 94 }, { x1: 742, y1: 94, x2: 1274, y2: 64 }]) {
    ctx.strokeStyle = '#241812'; ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.moveTo(s.x1, s.y1); ctx.quadraticCurveTo((s.x1 + s.x2) * 0.5, (s.y1 + s.y2) * 0.5 + 20, s.x2, s.y2); ctx.stroke();
    for (let i = 1; i <= 6; i++) {
      const t = i / 7, lx = s.x1 + (s.x2 - s.x1) * t, ly = s.y1 + (s.y2 - s.y1) * t + Math.sin(t * Math.PI) * 15;
      const glow = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 44 + Math.sin(time * 2 + i) * 4);
      glow.addColorStop(0, 'rgba(255,228,130,0.94)'); glow.addColorStop(0.45, 'rgba(248,150,52,0.34)'); glow.addColorStop(1, 'rgba(248,150,52,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly + 8, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i % 2 ? '#FFD05B' : '#F48C42';
      ctx.beginPath(); ctx.roundRect(lx - 6.5, ly + 2, 13, 16, 5); ctx.fill(); ink(ctx, 1.8); ctx.stroke();
    }
  }
  for (const [lx, ly] of [[42, 230], [42, 420], [1238, 230], [1238, 420], [1238, 600]]) {
    const g = ctx.createRadialGradient(lx, ly, 3, lx, ly, 48);
    g.addColorStop(0, 'rgba(255,222,120,0.88)'); g.addColorStop(1, 'rgba(248,144,48,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFCE58'; ctx.beginPath(); ctx.roundRect(lx - 7, ly - 9, 14, 18, 5); ctx.fill(); ink(ctx, 1.8); ctx.stroke();
  }
}

export function drawCourtyardBackdrop(ctx, state, time) {
  const mood = MOOD_THEMES[state.mood] || MOOD_THEMES.golden;
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD.wallBottom);
  sky.addColorStop(0, mood.skyTop); sky.addColorStop(1, mood.skyBot);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WORLD.width, WORLD.wallBottom);

  for (const [cx, cy, h, w] of [[245, 106, 72, 14], [322, 106, 60, 12], [608, 106, 76, 15], [872, 106, 74, 14], [1110, 106, 68, 13], [1228, 106, 82, 17]]) {
    drawCypress(ctx, cx, cy, h, w);
  }

  ctx.fillStyle = '#E8D5B0'; ctx.fillRect(0, 94, WORLD.width, 24);
  for (let x = -4; x < WORLD.width + 20; x += 32) {
    ctx.beginPath(); ctx.roundRect(x, 84, 30, 15, [7, 7, 2, 2]);
    ctx.fillStyle = Math.floor(x / 32) % 2 ? PALETTE.terracotta : PALETTE.terracottaLight;
    ctx.fill(); ink(ctx, 2.0); ctx.stroke();
  }
  ink(ctx, 2.4); ctx.beginPath(); ctx.moveTo(0, WORLD.wallBottom); ctx.lineTo(WORLD.width, WORLD.wallBottom); ctx.stroke();

  for (const [bx, by, r, c] of [[1255, 100, 15, PALETTE.cypress], [1226, 108, 13, PALETTE.cypressLight], [1246, 112, 9, PALETTE.bougainvillea], [1218, 116, 8, PALETTE.bougainvilleaLight], [1262, 122, 8, PALETTE.bougainvillea]]) {
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ink(ctx, 1.9); ctx.stroke();
  }

  // Distinct 3-tier Mediterranean paving: Sun-Bleached Limestone T1 -> Warm Terracotta T2 -> Cool Mossy Travertine T3
  ctx.fillStyle = '#EFE0BC'; ctx.fillRect(0, WORLD.wallBottom, WORLD.width, WORLD.tiers[0].floorTop - WORLD.wallBottom);
  for (let i = 0; i < WORLD.tiers.length; i++) {
    const t = WORLD.tiers[i], m = TIER_META[i];
    ctx.fillStyle = m.color; ctx.fillRect(0, t.floorTop, WORLD.width, t.floorBot - t.floorTop);
    ctx.strokeStyle = i === 2 ? 'rgba(42,66,46,0.18)' : 'rgba(72,48,28,0.15)'; ctx.lineWidth = 1.4;
    for (let y = t.floorTop + 26; y < t.floorBot; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD.width, y); ctx.stroke(); }
    for (let x = 204 + i * 22; x < WORLD.width; x += 64) { ctx.beginPath(); ctx.moveTo(x, t.floorTop); ctx.lineTo(x, t.floorBot); ctx.stroke(); }
  }
  ctx.fillStyle = '#A8B092'; ctx.fillRect(0, 702, WORLD.width, 98);

  drawTierTag(ctx, 1066, 150, TIER_META[0].short);
  for (let i = 0; i < WORLD.walls.length; i++) drawRetainingWall(ctx, WORLD.walls[i], i, mood.lanterns);
  drawLeftGardenApron(ctx);

  // Diagonal golden-hour sunlight shafts or soft rose-dawn beams
  if (mood.sunbeams) {
    ctx.fillStyle = mood.sunbeams;
    for (let x = 230; x < 1260; x += 175) {
      ctx.beginPath(); ctx.moveTo(x, WORLD.wallBottom); ctx.lineTo(x + 48, WORLD.wallBottom);
      ctx.lineTo(x - 36, 706); ctx.lineTo(x - 84, 706); ctx.closePath(); ctx.fill();
    }
  }
  if (mood.dawnMist) {
    const mg = ctx.createLinearGradient(0, WORLD.wallBottom, 0, 340);
    mg.addColorStop(0, 'rgba(210,224,248,0.28)'); mg.addColorStop(1, 'rgba(210,224,248,0)');
    ctx.fillStyle = mg; ctx.fillRect(0, WORLD.wallBottom, WORLD.width, 224);
  }

  // Potted citrus trees along the crest terrace
  for (const [px, py, col] of [[282, 144, '#488A3F'], [458, 144, '#5D9850'], [1024, 144, '#8757A8'], [1192, 144, '#488A3F']]) {
    ctx.fillStyle = PALETTE.terracotta; ctx.beginPath();
    ctx.moveTo(px - 15, py); ctx.lineTo(px + 15, py); ctx.lineTo(px + 11, py + 20); ctx.lineTo(px - 11, py + 20);
    ctx.closePath(); ctx.fill(); ink(ctx, 2.0); ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py - 9, 15, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(px - 5, py - 12, 3.2, 0, Math.PI * 2); ctx.arc(px + 6, py - 8, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#F6B83B'; ctx.fill();
  }

  if (mood.tint) { ctx.fillStyle = mood.tint; ctx.fillRect(0, 0, WORLD.width, WORLD.height); }
  if (mood.lanterns) drawFestivalLanterns(ctx, time);
}
