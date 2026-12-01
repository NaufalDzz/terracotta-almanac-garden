// TERRACOTTA ALMANAC — Application bootstrap, fixed-step loop, responsive canvas & keyboard/mouse input

import { TOOLS, WORLD } from './constants.js';
import { CROP_ORDER } from './crops.js';
import { GardenGame } from './garden.js';
import { hitTestGarden, renderGardenCanvas } from './renderer.js';
import { GardenHud } from './hud.js';
import { applyShotState } from './shots.js';
import { audio } from './audio.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 1;
const shotName = params.get('shot');
const autoStart = params.get('autostart') === '1';

const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');

let game = shotName ? applyShotState(shotName, seed) : null;
if (!game) {
  game = new GardenGame(seed);
  if (autoStart) game.started = true;
}

const hud = new GardenHud(game);
hud.sync();

// Responsive viewport mapping: uniform letterbox-free cover/contain transform anchored cleanly between HUD bars
let viewScale = 1;
let viewOffX = 0;
let viewOffY = 0;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  // Fit logical 1280x800 courtyard cleanly inside any desktop aspect (1024x640, 1280x800, 1920x1080)
  const scaleX = w / WORLD.width;
  const scaleY = h / WORLD.height;
  viewScale = Math.min(scaleX, scaleY);
  viewOffX = (w - WORLD.width * viewScale) * 0.5;
  viewOffY = (h - WORLD.height * viewScale) * 0.5;
}

function clientToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const lx = clientX - rect.left;
  const ly = clientY - rect.top;
  return {
    x: (lx - viewOffX) / viewScale,
    y: (ly - viewOffY) / viewScale,
  };
}

function drawFrame() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Warm sunlit stone fill behind any ultrawide side margins
  ctx.fillStyle = '#D6BA8A';
  ctx.fillRect(0, 0, w, h);

  ctx.translate(viewOffX, viewOffY);
  ctx.scale(viewScale, viewScale);
  renderGardenCanvas(ctx, game);
  ctx.restore();
}

// Mouse interactions on the courtyard canvas
canvas.addEventListener('mousemove', (e) => {
  if (!game.started || game.modal) return;
  const pt = clientToWorld(e.clientX, e.clientY);
  const hit = hitTestGarden(pt.x, pt.y);
  game.hoveredBedId = hit && hit.type === 'bed' ? hit.id : -1;
});

canvas.addEventListener('mouseleave', () => {
  game.hoveredBedId = -1;
});

canvas.addEventListener('click', (e) => {
  if (!game.started || game.modal) return;
  audio.unlock();
  const pt = clientToWorld(e.clientX, e.clientY);
  const hit = hitTestGarden(pt.x, pt.y);
  if (!hit) return;

  if (hit.type === 'fountain') {
    game.refillCan();
    hud.sync();
  } else if (hit.type === 'bed') {
    game.interactBed(hit.id);
    hud.sync();
  }
});

// Keyboard shortcuts: 1-6 tools, Q/E cycle seeds, F refill fountain, S sell crate, C almanac, Space end/start day, M mute, R restart
window.addEventListener('keydown', (e) => {
  if (!game.started) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      game.started = true;
      audio.unlock();
      hud.sync();
    }
    return;
  }

  if (e.key === 'Escape' && game.modal === 'almanac') {
    game.modal = null;
    hud.sync();
    return;
  }

  if (e.key === ' ' || e.code === 'Space') {
    e.preventDefault();
    if (game.modal === 'dawn') {
      game.modal = null;
      hud.sync();
    } else if (!game.modal) {
      game.endDay({ openModal: true });
      hud.sync();
    }
    return;
  }

  const k = e.key.toLowerCase();
  if (k === 'c') {
    game.modal = game.modal === 'almanac' ? null : 'almanac';
    hud.sync();
    return;
  }
  if (k === 'm') {
    const muted = audio.toggleMute();
    document.getElementById('btn-mute').textContent = muted ? '✕' : '♪';
    return;
  }
  if (k === 'r' && game.modal === 'seasonEnd') {
    game.reset(game.seed + 1);
    game.started = true;
    hud.sync();
    return;
  }

  if (game.modal) return;

  if (k >= '1' && k <= '6') {
    const idx = Number(k) - 1;
    if (TOOLS[idx]) {
      game.setTool(TOOLS[idx].id);
      hud.sync();
    }
  } else if (k === 'f') {
    game.refillCan();
    hud.sync();
  } else if (k === 's') {
    game.sellHarvestCrate();
    hud.sync();
  } else if (k === 'q' || k === 'e') {
    const idx = CROP_ORDER.indexOf(game.selectedSeed);
    const next = (idx + (k === 'e' ? 1 : -1) + CROP_ORDER.length) % CROP_ORDER.length;
    game.selectSeed(CROP_ORDER[next]);
    hud.sync();
  }
});

window.addEventListener('resize', () => {
  resizeCanvas();
  drawFrame();
});

// Expose tiny read-only debug handle for deterministic test/verification scripts
window.__GARDEN__ = { game, hud, drawFrame };

resizeCanvas();
drawFrame();

// Deterministic freeze for screenshot mode (?shot=...), smooth 60fps loop for interactive play
if (!shotName) {
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.step(dt);
    drawFrame();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
