// Game Loop,Input Binding,Interactive Stations,Canvas & HUD Sync
import { TOOLS,WORLD,getBedAtPoint,getStationAtPoint,isPointInFountain } from './terrace-layout.js';
import { getSluiceAtPoint,getSluiceByKey } from './terrace-aqueduct.js';
import { GardenState } from './garden-state.js';
import { drawCourtyardBackdrop } from './courtyard-canvas.js';
import { drawTerraceAqueduct } from './aqueduct-renderer.js';
import { drawTerraceBeds } from './terrace-beds.js';
import { drawGardener } from './gardener-sprite.js';
import { drawWaterAndParticles } from './water-particles.js';
import { renderTopBar,renderLeftInspector } from './hud-bar.js';
import { renderBottomDock,getVisibleSeeds } from './hud-satchel.js';
import { renderAlmanacModal } from './almanac-modal.js';
import { renderWagerDock,renderDebriefModal } from './dawn-debrief.js';
import { applyShotStage } from './shots-director.js';
import { audio } from './audio-foley.js';
const params = new URLSearchParams(window.location.search),seed = Number(params.get('seed')) || 1;
const shotMode = params.get('shot') || '',autostart = params.get('autostart') === '1' || !!shotMode;
const $ = (id) => document.getElementById(id),canvas = $('garden-canvas'),ctx = canvas.getContext('2d');
const IDS = ['day-readout','calendar-strip','gold-val','can-val','can-pill','sluice-val','sluice-pill','btn-almanac','btn-mute','btn-end-day','fair-card','bed-card','contract-card','tool-slots','seed-tier-tabs','seed-slots','crate-slots','crate-bonus-tag','btn-sell-crate','wager-dock','modal-backdrop','modal-card','title-overlay','btn-start-game'];
const dom = Object.fromEntries(IDS.map((id) => [id.replace(/-([a-z])/g, (_,c) => c.toUpperCase()), $(id)]));
let state = new GardenState(seed);
if (shotMode) applyShotStage(state,shotMode);
else if (!autostart) dom.titleOverlay.classList.remove('hidden');
const hud = {
	onSelectTool: (id) => { state.selectedTool = id; syncHud(); },onSelectFilter: (f) => { state.seedFilter = f; syncHud(); },onSelectSeed: (id) => { state.selectedSeed = id; state.selectedTool = 'seed'; syncHud(); },onSellCrate: () => state.sellCrate(),onBuyUpgrade: (id) => state.buyUpgrade(id),onClose: () => state.closeModalAndCheckWager(),onOpenAlmanac: () => { state.modal = 'almanac'; syncHud(); },onContinue: () => state.closeModalAndCheckWager(),onNewSeason: () => { state = new GardenState(seed + 1); state.onChange = syncHud; syncHud(); },
};
function syncHud() {
	renderTopBar(state,dom); renderLeftInspector(state,dom); renderBottomDock(state,dom,hud);
	renderWagerDock(state,dom.wagerDock, (optId) => state.resolveWager(optId));
	if (state.modal === 'almanac') { dom.modalBackdrop.classList.remove('hidden'); renderAlmanacModal(state,dom.modalCard,hud); }
	else if (state.modal === 'debrief' || state.modal === 'seasonEnd') { dom.modalBackdrop.classList.remove('hidden'); renderDebriefModal(state,dom.modalCard,hud); }
	else { dom.modalBackdrop.classList.add('hidden'); dom.modalCard.innerHTML = ''; }
}
state.onChange = syncHud;
const coords = (ev) => { const r = canvas.getBoundingClientRect(); return { x: ((ev.clientX - r.left) / Math.max(1,r.width)) * WORLD.width,y: ((ev.clientY - r.top) / Math.max(1,r.height)) * WORLD.height }; };
canvas.addEventListener('mousemove', (ev) => {
	if (state.modal) return;
	const pt = coords(ev),sl = getSluiceAtPoint(pt.x,pt.y),st = getStationAtPoint(pt.x,pt.y);
	state.hoverSluiceId = sl ? sl.id : null; state.hoverStationId = !sl && st ? st.id : null; state.hoverBedId = sl || st ? -1 : getBedAtPoint(pt.x,pt.y);
});
canvas.addEventListener('click', (ev) => {
	if (state.modal || !dom.titleOverlay.classList.contains('hidden')) return;
	const pt = coords(ev),sl = getSluiceAtPoint(pt.x,pt.y); if (sl) return state.toggleSluice(sl.id);
	const st = getStationAtPoint(pt.x,pt.y); if (st) return state.useStation(st.id);
	if (isPointInFountain(pt.x,pt.y)) return state.refillCan();
	const id = getBedAtPoint(pt.x,pt.y); if (id >= 0) state.interactWithBed(id);
});
const toggleAlm = () => { state.modal = state.modal === 'almanac' ? null : 'almanac'; syncHud(); };
dom.canPill.onclick = () => state.refillCan(); dom.sluicePill.onclick = () => state.toggleSluice('cascade');
dom.calendarStrip.onclick = dom.btnAlmanac.onclick = toggleAlm;
dom.btnEndDay.onclick = () => { if (!state.modal) state.endDay(); };
dom.btnSellCrate.onclick = () => state.sellCrate();
dom.btnMute.onclick = () => { dom.btnMute.textContent = audio.toggleMute() ? '✕' : '♪'; };
dom.btnStartGame.onclick = () => { dom.titleOverlay.classList.add('hidden'); audio.unlock(); syncHud(); };
window.addEventListener('keydown', (ev) => {
	if (!dom.titleOverlay.classList.contains('hidden')) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); dom.btnStartGame.click(); } return; }
	if (state.activeWager && !state.modal) { const o = state.activeWager.options.find((x) => x.key === ev.key.toUpperCase()); if (o) { ev.preventDefault(); return state.resolveWager(o.id); } }
	if (ev.key === 'Escape' && state.modal) return state.closeModalAndCheckWager();
	if (ev.key === ' ' && state.modal === 'debrief') { ev.preventDefault(); return state.closeModalAndCheckWager(); }
	const k = ev.key.toLowerCase();
	if (k === 'c') return toggleAlm(); if (state.modal) return;
	if (ev.key === ' ') { ev.preventDefault(); return state.endDay(); }
	if (k === 'f') return state.refillCan(); if (k === 'r') return state.useStation('cistern');
	if (k === 'b') return state.useStation('beehive'); if (k === 'k') return state.useStation('kiln');
	if (k === 's') return state.sellCrate(); if (k === 'm') return dom.btnMute.click();
	const sl = getSluiceByKey(ev.key); if (sl) return state.toggleSluice(sl.id);
	const tool = TOOLS.find((t) => t.key === ev.key); if (tool) { state.selectedTool = tool.id; return syncHud(); }
	if (k === 'q' || k === 'e') { const sh = getVisibleSeeds(state.seedFilter),i = Math.max(0,sh.indexOf(state.selectedSeed)); state.selectedSeed = sh[(i + (k === 'e' ? 1 : sh.length - 1)) % sh.length]; state.selectedTool = 'seed'; return syncHud(); }
	const c = state.selectedBedId % 6,r = Math.floor(state.selectedBedId / 6);
	if (ev.key === 'ArrowRight' || k === 'd') state.selectedBedId = r * 6 + ((c + 1) % 6);
	else if (ev.key === 'ArrowLeft' || k === 'a') state.selectedBedId = r * 6 + ((c + 5) % 6);
	else if (ev.key === 'ArrowDown') state.selectedBedId = ((r + 1) % 3) * 6 + c;
	else if (ev.key === 'ArrowUp' || k === 'w') state.selectedBedId = ((r + 2) % 3) * 6 + c;
	else if (ev.key === 'Enter') return state.interactWithBed(state.selectedBedId); else return;
	syncHud();
});
let simTime = shotMode ? 2.4 : 0,lastTs = 0;
function renderFrame(ts) {
	const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016; lastTs = ts;
	if (!shotMode) { simTime += dt; state.step(dt); }
	ctx.clearRect(0,0,WORLD.width,WORLD.height);
	drawCourtyardBackdrop(ctx,state,simTime); drawTerraceAqueduct(ctx,state,simTime);
	drawTerraceBeds(ctx,state,simTime); drawGardener(ctx,state,simTime); drawWaterAndParticles(ctx,state,simTime);
	requestAnimationFrame(renderFrame);
}
syncHud(); requestAnimationFrame(renderFrame);
