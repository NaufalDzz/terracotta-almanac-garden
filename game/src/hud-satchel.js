// Bottom Tools,16-Crop Seed Satchel & Harvest Crate Dock
import { TOOLS } from './terrace-layout.js';
import { CROPS,CROP_ORDER } from './crop-catalog.js';
import { getCropIconDataUrl } from './botanical-blooms.js';
const TOOL_SVG = {
	water: '<svg viewBox="0 0 28 28"><rect x="6" y="10" width="12" height="11" rx="2.5" fill="#DFA234" stroke="#221812" stroke-width="2"/><path d="M18 14l6-4v4l-6 3" fill="#DFA234" stroke="#221812" stroke-width="1.8"/><path d="M6 12c-3 0-3 6 0 6" fill="none" stroke="#875714" stroke-width="2.2"/></svg>',seed: '<svg viewBox="0 0 28 28"><path d="M9 21l10-13" stroke="#7A4628" stroke-width="3" stroke-linecap="round"/><path d="M15 8c5-4 8 0 4 5-3-1-4-2-4-5Z" fill="#64AE44" stroke="#221812" stroke-width="1.6"/></svg>',harvest: '<svg viewBox="0 0 28 28"><path d="M8 21l4-5" stroke="#7A4628" stroke-width="3" stroke-linecap="round"/><path d="M11 16c-2-7 5-12 11-8-4 2-6 5-6 9" fill="#DCE5EC" stroke="#221812" stroke-width="1.8"/></svg>',compost: '<svg viewBox="0 0 28 28"><path d="M5 20c2-7 7-11 9-11s7 4 9 11Z" fill="#59351E" stroke="#221812" stroke-width="2"/><circle cx="11" cy="16" r="1.5" fill="#8CD45A"/><circle cx="17" cy="17" r="1.5" fill="#8CD45A"/></svg>',mulch: '<svg viewBox="0 0 28 28"><rect x="5" y="10" width="18" height="11" rx="2.5" fill="#E3B954" stroke="#221812" stroke-width="2"/><path d="M8 14h12M8 17h12" stroke="#8F6018" stroke-width="1.6"/></svg>',olla: '<svg viewBox="0 0 28 28"><ellipse cx="14" cy="16" rx="8" ry="7" fill="#C8562F" stroke="#221812" stroke-width="2"/><ellipse cx="14" cy="9" rx="5" ry="2.6" fill="#3EC4E3" stroke="#221812" stroke-width="1.8"/></svg>',
};
const TABS = [['mix','MIX'],['quick','QUICK'],['steady','REGROW'],['orchard','WARDS'],['jackpot','JACKPOT']];
export function getVisibleSeeds(filter) {
	return filter === 'mix' ? ['radish','marigold','tomato','basil','fig','saffron'] : CROP_ORDER.filter((id) => CROPS[id].schedule === filter);
}
export function renderBottomDock(state,dom,handlers) {
	dom.toolSlots.innerHTML = TOOLS.map((t) => {
		const b = t.id === 'water' ? `${state.canWater}/${state.canMax}` : t.cost ? `${t.cost}g` : '';
		return `<button class="slot-btn${state.selectedTool === t.id ? ' active' : ''}" data-tool="${t.id}" type="button" title="${t.name} [${t.key}]: ${t.desc}"><span class="slot-key">${t.key}</span>${b ? `<span class="slot-badge">${b}</span>` : ''}<span class="tool-ico">${TOOL_SVG[t.id]}</span><span class="slot-name">${t.name.split(' ').pop()}</span></button>`;
	}).join('');
	dom.toolSlots.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => handlers.onSelectTool(b.dataset.tool)));
	dom.seedTierTabs.innerHTML = TABS.map(([id,lbl]) => `<button class="tier-tab${state.seedFilter === id ? ' active' : ''}" data-filter="${id}" type="button">${lbl}</button>`).join('');
	dom.seedTierTabs.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => handlers.onSelectFilter(b.dataset.filter)));
	dom.seedSlots.innerHTML = getVisibleSeeds(state.seedFilter).map((id) => {
		const d = CROPS[id],own = state.seeds[id] || 0;
		return `<button class="slot-btn seed-slot${state.selectedSeed === id && state.selectedTool === 'seed' ? ' active' : ''}" data-seed="${id}" type="button" title="${d.name}: ${d.note}"><span class="slot-badge ${own > 0 ? 'owned' : ''}">${own > 0 ? `x${own}` : `${d.seedCost}g`}</span><img src="${getCropIconDataUrl(id)}" alt="${d.short}"/><span class="slot-name">${d.short}</span><span class="slot-sub">${d.regrowDays ? `${d.days}d·Reg` : `${d.days}d·${d.sellBase}g`}</span></button>`;
	}).join('');
	dom.seedSlots.querySelectorAll('[data-seed]').forEach((b) => b.addEventListener('click', () => handlers.onSelectSeed(b.dataset.seed)));
	const bd = state.getCrateBreakdown();
	dom.crateSlots.innerHTML = bd.rows.length ? bd.rows.slice(0,4).map((r) => `<div class="crate-chip${r.fair ? ' fair' : ''}"><img src="${getCropIconDataUrl(r.cropId)}" alt="${r.cropId}"/><span>x${r.count}</span></div>`).join('') : '<div class="crate-empty">Harvest ripe crops to fill crate</div>';
	dom.crateBonusTag.textContent = bd.total > bd.baseTotal ? `FAIR BONUS +${(bd.total - bd.baseTotal).toLocaleString()}g!` : `${state.crate.length} ITEMS`;
	dom.btnSellCrate.textContent = bd.total > 0 ? `SELL +${bd.total.toLocaleString()}g` : 'SELL 0g';
	dom.btnSellCrate.disabled = bd.total === 0;
}
