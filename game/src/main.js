// TERRACOTTA ALMANAC — Game Loop, Input Binding, Canvas Rendering & HUD Sync

import { TOOLS, WORLD, getBedAtPoint, isPointInFountain } from './terrace-layout.js';
import { getSluiceAtPoint, getSluiceByKey } from './terrace-aqueduct.js';
import { GardenState } from './garden-state.js';
import { drawCourtyardBackdrop } from './courtyard-canvas.js';
import { drawTerraceAqueduct } from './aqueduct-renderer.js';
import { drawTerraceBeds } from './terrace-beds.js';
import { drawGardener } from './gardener-sprite.js';
import { drawWaterAndParticles } from './water-particles.js';
import { renderTopBar, renderLeftInspector } from './hud-bar.js';
import { renderBottomDock, getVisibleSeeds } from './hud-satchel.js';
import { renderAlmanacModal } from './almanac-modal.js';
import { renderWagerDock, renderDebriefModal } from './dawn-debrief.js';
import { applyShotStage } from './shots-director.js';
import { audio } from './audio-foley.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 1;
const shotMode = params.get('shot') || '';
const autostart = params.get('autostart') === '1' || !!shotMode;
const $ = (id) => document.getElementById(id);

const canvas = $('garden-canvas');
const ctx = canvas.getContext('2d');
const dom = {
  dayReadout: $('day-readout'), calendarStrip: $('calendar-strip'), goldVal: $('gold-val'),
  canVal: $('can-val'), canPill: $('can-pill'), sluiceVal: $('sluice-val'), sluicePill: $('sluice-pill'),
  btnAlmanac: $('btn-almanac'), btnMute: $('btn-mute'), btnEndDay: $('btn-end-day'),
  fairCard: $('fair-card'), bedCard: $('bed-card'), contractCard: $('contract-card'),
  toolSlots: $('tool-slots'), seedTierTabs: $('seed-tier-tabs'), seedSlots: $('seed-slots'),
  crateSlots: $('crate-slots'), crateBonusTag: $('crate-bonus-tag'), btnSellCrate: $('btn-sell-crate'),
  wagerDock: $('wager-dock'), modalBackdrop: $('modal-backdrop'), modalCard: $('modal-card'),
  titleOverlay: $('title-overlay'), btnStartGame: $('btn-start-game'),
};

let state = new GardenState(seed);
if (shotMode) applyShotStage(state, shotMode);
else if (!autostart) dom.titleOverlay.classList.remove('hidden');

const hudHandlers = {
  onSelectTool(id) { state.selectedTool = id; syncHud(); },
  onSelectFilter(f) { state.seedFilter = f; syncHud(); },
  onSelectSeed(id) { state.selectedSeed = id; state.selectedTool = 'seed'; syncHud(); },
  onSellCrate() { state.sellCrate(); },
  onBuyUpgrade(id) { state.buyUpgrade(id); },
  onClose() { state.closeModalAndCheckWager(); },
  onOpenAlmanac() { state.modal = 'almanac'; syncHud(); },
  onContinue() { state.closeModalAndCheckWager(); },
  onNewSeason() { state = new GardenState(seed + 1); state.onChange = syncHud; syncHud(); },
};

function syncHud() {
  renderTopBar(state, dom);
  renderLeftInspector(state, dom);
  renderBottomDock(state, dom, hudHandlers);
  renderWagerDock(state, dom.wagerDock, (optId) => state.resolveWager(optId));
  if (state.modal === 'almanac') { dom.modalBackdrop.classList.remove('hidden'); renderAlmanacModal(state, dom.modalCard, hudHandlers); }
  else if (state.modal === 'debrief' || state.modal === 'seasonEnd') { dom.modalBackdrop.classList.remove('hidden'); renderDebriefModal(state, dom.modalCard, hudHandlers); }
  else { dom.modalBackdrop.classList.add('hidden'); dom.modalCard.innerHTML = ''; }
}
state.onChange = syncHud;

function canvasCoords(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: ((ev.clientX - r.left) / Math.max(1, r.width)) * WORLD.width, y: ((ev.clientY - r.top) / Math.max(1, r.height)) * WORLD.height };
}

canvas.addEventListener('mousemove', (ev) => {
  if (state.modal) return;
  const pt = canvasCoords(ev), sl = getSluiceAtPoint(pt.x, pt.y);
  state.hoverSluiceId = sl ? sl.id : null;
  state.hoverBedId = sl ? -1 : getBedAtPoint(pt.x, pt.y);
});

canvas.addEventListener('click', (ev) => {
  if (state.modal || !dom.titleOverlay.classList.contains('hidden')) return;
  const pt = canvasCoords(ev), sl = getSluiceAtPoint(pt.x, pt.y);
  if (sl) return state.toggleSluice(sl.id);
  if (isPointInFountain(pt.x, pt.y)) return state.refillCan();
  const bedId = getBedAtPoint(pt.x, pt.y);
  if (bedId >= 0) state.interactWithBed(bedId);
});

dom.canPill.addEventListener('click', () => state.refillCan());
dom.sluicePill.addEventListener('click', () => state.toggleSluice('cascade'));
dom.calendarStrip.addEventListener('click', () => { state.modal = state.modal === 'almanac' ? null : 'almanac'; syncHud(); });
dom.btnAlmanac.addEventListener('click', () => { state.modal = state.modal === 'almanac' ? null : 'almanac'; syncHud(); });
dom.btnEndDay.addEventListener('click', () => { if (!state.modal) state.endDay(); });
dom.btnSellCrate.addEventListener('click', () => state.sellCrate());
dom.btnMute.addEventListener('click', () => { dom.btnMute.textContent = audio.toggleMute() ? '✕' : '♪'; });
dom.btnStartGame.addEventListener('click', () => { dom.titleOverlay.classList.add('hidden'); audio.unlock(); syncHud(); });

window.addEventListener('keydown', (ev) => {
  if (!dom.titleOverlay.classList.contains('hidden')) {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); dom.btnStartGame.click(); }
    return;
  }
  if (state.activeWager && !state.modal) {
    const opt = state.activeWager.options.find((o) => o.key === ev.key.toUpperCase());
    if (opt) { ev.preventDefault(); return state.resolveWager(opt.id); }
  }
  if (ev.key === 'Escape' && state.modal) return state.closeModalAndCheckWager();
  if (ev.key === ' ' && state.modal === 'debrief') { ev.preventDefault(); return state.closeModalAndCheckWager(); }
  if (ev.key.toLowerCase() === 'c') { state.modal = state.modal === 'almanac' ? null : 'almanac'; return syncHud(); }
  if (state.modal) return;
  if (ev.key === ' ') { ev.preventDefault(); return state.endDay(); }
  if (ev.key.toLowerCase() === 'f') return state.refillCan();
  if (ev.key.toLowerCase() === 's') return state.sellCrate();
  if (ev.key.toLowerCase() === 'm') return dom.btnMute.click();

  const sl = getSluiceByKey(ev.key);
  if (sl) return state.toggleSluice(sl.id);
  const tool = TOOLS.find((t) => t.key === ev.key);
  if (tool) { state.selectedTool = tool.id; return syncHud(); }
  if (ev.key.toLowerCase() === 'q' || ev.key.toLowerCase() === 'e') {
    const shown = getVisibleSeeds(state.seedFilter);
    const idx = Math.max(0, shown.indexOf(state.selectedSeed));
    state.selectedSeed = shown[(idx + (ev.key.toLowerCase() === 'e' ? 1 : shown.length - 1)) % shown.length];
    state.selectedTool = 'seed';
    return syncHud();
  }
  const col = state.selectedBedId % 6, row = Math.floor(state.selectedBedId / 6);
  if (ev.key === 'ArrowRight' || ev.key === 'd') state.selectedBedId = row * 6 + ((col + 1) % 6);
  else if (ev.key === 'ArrowLeft' || ev.key === 'a') state.selectedBedId = row * 6 + ((col + 5) % 6);
  else if (ev.key === 'ArrowDown') state.selectedBedId = ((row + 1) % 3) * 6 + col;
  else if (ev.key === 'ArrowUp' || ev.key === 'w') state.selectedBedId = ((row + 2) % 3) * 6 + col;
  else if (ev.key === 'Enter') return state.interactWithBed(state.selectedBedId);
  else return;
  syncHud();
});

let simTime = shotMode ? 2.4 : 0, lastTs = 0;
function renderFrame(ts) {
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
  lastTs = ts;
  if (!shotMode) { simTime += dt; state.step(dt); }
  ctx.clearRect(0, 0, WORLD.width, WORLD.height);
  drawCourtyardBackdrop(ctx, state, simTime);
  drawTerraceAqueduct(ctx, state, simTime);
  drawTerraceBeds(ctx, state, simTime);
  drawGardener(ctx, state, simTime);
  drawWaterAndParticles(ctx, state, simTime);
  requestAnimationFrame(renderFrame);
}

syncHud();
requestAnimationFrame(renderFrame);
