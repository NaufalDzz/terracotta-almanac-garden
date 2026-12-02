// TERRACOTTA ALMANAC — Splash Droplets, Pollinating Bees, Fireflies, Golden Pollen & Feedback Popups

import { PALETTE, WORLD } from './terrace-layout.js';
import { ink } from './botanical-primitives.js';

function drawPollinatorBees(ctx, time, count) {
  for (let i = 0; i < count; i++) {
    const bx = 300 + ((i * 217 + time * (26 + i * 4)) % 900);
    const by = 225 + (i % 3) * 150 + Math.sin(time * 3.8 + i * 2.1) * 18;
    const flap = Math.sin(time * 26 + i) * 3.5;
    ctx.save(); ctx.translate(bx, by);
    ctx.fillStyle = 'rgba(255,255,255,0.84)';
    ctx.beginPath(); ctx.ellipse(-2, -5 + flap * 0.3, 4.5, 2.4, -0.4, 0, Math.PI * 2); ctx.ellipse(3, -5 - flap * 0.3, 4.5, 2.4, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 5.2, 3.4, 0, 0, Math.PI * 2); ctx.fillStyle = '#F7C93B'; ctx.fill(); ink(ctx, 1.4); ctx.stroke();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-1, -3); ctx.lineTo(-1, 3); ctx.moveTo(2, -3); ctx.lineTo(2, 3); ctx.stroke();
    ctx.restore();
  }
}

function drawGoldenPollen(ctx, time) {
  for (let i = 0; i < 14; i++) {
    const px = 240 + ((i * 157 + time * 12) % 980);
    const py = 180 + ((i * 83 + Math.sin(time * 1.4 + i) * 20) % 480);
    const a = 0.35 + 0.45 * Math.sin(time * 2.4 + i * 1.3);
    ctx.fillStyle = `rgba(255,244,176,${a.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(px, py, 2.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTwilightFireflies(ctx, time) {
  for (let i = 0; i < 16; i++) {
    const fx = 220 + ((i * 173 + Math.sin(time * 0.7 + i) * 42) % 1020);
    const fy = 170 + ((i * 89 + Math.cos(time * 0.9 + i * 1.4) * 30) % 500);
    const pulse = 0.45 + 0.55 * Math.sin(time * 3.2 + i * 1.7);
    const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12);
    g.addColorStop(0, `rgba(255,240,145,${0.9 * pulse})`); g.addColorStop(1, 'rgba(255,210,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, 12, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawWaterAndParticles(ctx, state, time) {
  const wx = state.getTodayForecast().weather;
  if (wx === 'rain') {
    ctx.strokeStyle = 'rgba(182,238,255,0.45)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 42; i++) {
      const rx = (i * 97 + time * 120) % WORLD.width, ry = (i * 61 + time * 360) % WORLD.height;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18); ctx.stroke();
    }
  } else if (wx === 'mist') {
    ctx.fillStyle = 'rgba(225,242,244,0.14)'; ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  }

  if (state.mood === 'twilight') drawTwilightFireflies(ctx, time);
  else {
    drawPollinatorBees(ctx, time, state.upgrades.pollinatorHive ? 7 : 5);
    if (state.mood === 'golden') drawGoldenPollen(ctx, time);
  }

  for (const p of state.particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.kind === 'water' ? '#7CEBFF' : p.kind === 'gold' ? '#FFE169' : '#8C5C38';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a + 1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.font = '900 12.5px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  for (const f of state.floats) {
    ctx.globalAlpha = Math.min(1, (f.life / f.maxLife) * 1.4);
    const w = ctx.measureText(f.text).width + 16;
    ctx.fillStyle = 'rgba(34,24,18,0.88)'; ctx.beginPath(); ctx.roundRect(f.x - w * 0.5, f.y - 13, w, 20, 5); ctx.fill();
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y + 1);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}
