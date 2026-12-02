// Illustrated 4-Season 28-Day Almanac, 16-Crop Matrix, 8 Synergies & Station Workshop
import { SEASON_DAYS } from './terrace-layout.js';
import { CROPS,CROP_ORDER,SCHEDULES } from './crop-catalog.js';
import { SEASONS,WEATHERS,getSeasonForDay,getActiveMarketEvent } from './weather-fronts.js';
import { SYNERGY_RULES } from './companion-synergy.js';
import { UPGRADES } from './season-orders.js';
import { getCropIconDataUrl } from './botanical-blooms.js';
import { wxIconSvg } from './hud-bar.js';
const ROW_BG = { spring: '#D7EED0',summer: '#FDE7B4',autumn: '#F8D7BA',winter: '#CDE3FA' };
const MAT_BG = { quick: '#ECF7E8',steady: '#FCEFE4',orchard: '#FFF5D8',jackpot: '#F4E8FF' };
export function renderAlmanacModal(state,container,handlers) {
	const season = getSeasonForDay(state.day),activeEv = getActiveMarketEvent(state.day),bd = state.getCrateBreakdown(),fairGain = Math.max(0,bd.total - bd.baseTotal);
	const seasonRibbon = SEASONS.map((s) => `<div class="season-chip${s.id === season.id ? ' cur' : ''}" style="border-color:${s.color};background:${s.bg}"><strong style="color:${s.color}">${s.name}</strong><span>D${s.days[0]}–${s.days[1]} · ${s.tagline}</span></div>`).join('');
	const calCells = state.forecast.map((f) => {
		const wx = WEATHERS[f.weather],sObj = getSeasonForDay(f.day);
		const cls = `alm-day${f.day === state.day ? ' today' : ''}${f.event ? ' fair' : ''}`;
		const bg = f.day === state.day || f.event ? '' : `background:${ROW_BG[sObj.id]};`;
		return `<div class="${cls}" style="${bg}border-top:3.5px solid ${sObj.color}"><div class="alm-day-top"><strong>D${f.day}</strong>${wxIconSvg(f.weather,13)}</div><div class="alm-day-wx" style="color:${wx.color}">${wx.short}</div>${f.event ? `<div class="alm-fair-pill">${f.event.mult}x FAIR</div>` : ''}</div>`;
	}).join('');
	const matrixRows = ['quick','steady','orchard','jackpot'].map((k) => {
		const sc = SCHEDULES[k],crops = CROP_ORDER.filter((id) => CROPS[id].schedule === k);
		return `<div class="matrix-row"><div class="matrix-tag" style="background:${sc.color}"><span>${sc.label}</span><em>${sc.badge}</em></div><div class="matrix-crops">${crops.map((id) => `<div class="mcrop-pill" style="background:${MAT_BG[k]}"><img src="${getCropIconDataUrl(id)}" alt=""/><div><strong>${CROPS[id].short}</strong><span>${CROPS[id].sellBase}g</span></div></div>`).join('')}</div></div>`;
	}).join('');
	const upgradeCards = UPGRADES.map((u) => {
		const owned = !!state.upgrades[u.id],canBuy = !owned && state.gold >= u.cost;
		return `<div class="upg-card${owned ? ' owned' : ''}"><div class="upg-top"><span class="upg-tag">${u.tag}</span><strong>${u.name}</strong></div><div class="upg-desc">${u.desc}</div><button class="ink-btn ${owned ? 'owned-btn' : 'gold-btn'} upg-btn" data-upg="${u.id}" ${!canBuy ? 'disabled' : ''}>${owned ? 'INSTALLED' : `BUY ${u.cost}g`}</button></div>`;
	}).join('');
	container.className = 'ink-panel modal-card almanac-full';
	container.innerHTML = `<div class="modal-banner"><div><div class="modal-h1">4-SEASON ALMANAC · ${season.name} DAY ${state.day} / ${SEASON_DAYS}${activeEv ? ` — ${activeEv.name.toUpperCase()}` : ''}</div><div class="depth-strip">16 HEIRLOOM CROPS · 4 SEASONS · 8 SYNERGIES · STONE RAIN-CISTERN · BEEHIVE APIARY · MARIGOLD BLIGHT-WARD</div></div><div class="banner-right"><div class="purse-badge">GOLD ${state.gold.toLocaleString()}g</div><button class="ink-btn cream-btn" id="btn-close-modal" type="button">BACK TO GARDEN [ESC]</button></div></div>
	<div class="alm-grid"><div class="alm-col-left"><div class="alm-panel"><div class="alm-sec-head"><span>4-SEASON 28-DAY CALENDAR</span><span class="alm-accent">CISTERN ${state.cisternWater}% · STORMS &amp; FROST</span></div><div class="season-ribbon">${seasonRibbon}</div><div class="alm-cal-grid">${calCells}</div></div>
	<div class="alm-panel market-panel"><div class="alm-sec-head"><span>FAIR MARKET CRATE ${activeEv ? `(${activeEv.mult}x LIVE!)` : ''}</span><button class="ink-btn gold-btn" id="btn-modal-sell" ${bd.total === 0 ? 'disabled' : ''}>SELL CRATE (+${bd.total.toLocaleString()}g)</button></div><div class="crate-col-hdr"><span>HARVESTED PRODUCE</span><span>FAIR RATE · VALUE</span></div><div class="crate-ledger-rows">${bd.rows.length ? bd.rows.map((r) => `<div class="ledger-line"><span class="ledger-crop"><img src="${getCropIconDataUrl(r.cropId)}" alt=""/>${CROPS[r.cropId].name} ×${r.count}</span><span class="ledger-val">${r.fair ? `<em class="fair-pill-sm">${activeEv.mult}x FAIR</em> ` : ''}${r.total.toLocaleString()}g</span></div>`).join('') : '<div class="ledger-empty">Harvest ripe crops to sell at the Season Fair!</div>'}</div>${bd.total > 0 ? `<div class="fair-summary-bar"><span>Base Produce: ${bd.baseTotal.toLocaleString()}g</span><strong>${fairGain > 0 ? `FAIR BONUS: +${fairGain.toLocaleString()}g · TOTAL ${bd.total.toLocaleString()}g` : `TOTAL CRATE: ${bd.total.toLocaleString()}g`}</strong></div>` : ''}</div></div>
	<div class="alm-col-right"><div class="alm-panel"><div class="alm-sec-head"><span>16-CROP 4-SEASON BOTANICAL MATRIX</span><span class="alm-accent">4 SCHEDULES × 4 HEIRLOOMS</span></div><div class="matrix-list">${matrixRows}</div></div>
	<div class="alm-panel"><div class="alm-sec-head"><span>8 COMPANION &amp; ECOLOGICAL SYNERGIES</span><span class="alm-accent">WARDS · BEES · SLUICES</span></div><div class="syn-grid">${SYNERGY_RULES.map((s) => `<div class="syn-item"><strong>${s.pair}</strong><span class="syn-bonus">${s.bonus}</span></div>`).join('')}</div></div>
	<div class="alm-panel"><div class="alm-sec-head"><span>COURTYARD STATION WORKSHOP</span><span class="alm-accent">PERSIST ALL 4 SEASONS</span></div><div class="upg-grid">${upgradeCards}</div></div></div></div>`;
	container.querySelector('#btn-close-modal')?.addEventListener('click',handlers.onClose);
	container.querySelector('#btn-modal-sell')?.addEventListener('click',handlers.onSellCrate);
	container.querySelectorAll('[data-upg]').forEach((b) => b.addEventListener('click',() => handlers.onBuyUpgrade(b.dataset.upg)));
}
