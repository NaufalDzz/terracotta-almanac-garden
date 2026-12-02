// Top 4-Season Forecast Bar & Compact Left Terrace Inspector
import { SEASON_DAYS,TIER_META } from './terrace-layout.js';
import { CROPS,STAGE_NAMES,getCropStage,getAffinityBonus } from './crop-catalog.js';
import { WEATHERS,getSeasonForDay,getActiveMarketEvent,getNextMarketEvent } from './weather-fronts.js';
import { evaluateCompanionBonuses,isBedWardedByMarigold } from './companion-synergy.js';
import { classifySoilState } from './soil-microbiome.js';
import { getAqueductSummary } from './terrace-aqueduct.js';

const WX_BODY = {
	monsoon: '<path d="M3 8.5a3.5 3.5 0 0 1 1.2-6.5A4 4 0 0 1 12.6 4a2.8 2.8 0 0 1-.4 4.5H3Z" fill="#3B5EC2" stroke="#221812" stroke-width="1.4"/><path d="M8.5 8.5l-2 3.2h2l-1.3 3" stroke="#FFD648" stroke-width="1.6" fill="none"/><path d="M4.5 11l-1 2.8M12 11l-1 2.8" stroke="#53B8E8" stroke-width="1.4"/>',rain: '<path d="M4 9a3.5 3.5 0 0 1 1-6.8A4 4 0 0 1 12.5 4a2.8 2.8 0 0 1-.5 5H4Z" fill="#5CBCE0" stroke="#221812" stroke-width="1.4"/><path d="M5.5 11.5l-1 2.5M9 11.5l-1 2.5M12 11.5l-1 2.5" stroke="#186E9E" stroke-width="1.5"/>',heatwave: '<circle cx="8" cy="8" r="4.5" fill="#E34B26" stroke="#221812" stroke-width="1.4"/><circle cx="8" cy="8" r="2" fill="#FFE066"/>',frost: '<path d="M8 2v12M2.8 5l10.4 6M13.2 5L2.8 11" stroke="#3574B8" stroke-width="1.7"/><circle cx="8" cy="8" r="2" fill="#D8F0FF" stroke="#221812" stroke-width="1.1"/>',mist: '<path d="M2.5 5.5h11M1.5 8.5h13M3 11.5h10" stroke="#2D6E72" stroke-width="1.9"/>',sun: '<circle cx="8" cy="8" r="3.6" fill="#F2B422" stroke="#221812" stroke-width="1.4"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4" stroke="#221812" stroke-width="1.3"/>',
};
export const wxIconSvg = (id,s = 14) => `<svg width="${s}" height="${s}" viewBox="0 0 16 16">${WX_BODY[id] || WX_BODY.sun}</svg>`;
const bar = (l,p,c) => `<div class="mini-bar-row"><span class="bar-lbl">${l}</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:${p}%;background:${c}"></div></div><span class="bar-pct">${p}%</span></div>`;

export function renderTopBar(state,dom) {
	dom.dayReadout.textContent = `${getSeasonForDay(state.day).name} · DAY ${state.day} / ${SEASON_DAYS}`;
	dom.goldVal.textContent = `${state.gold.toLocaleString()}g`;
	dom.canVal.textContent = `${state.canWater}/${state.canMax}`;
	dom.sluiceVal.textContent = getAqueductSummary(state.sluices,state.upgrades).activeText;
	const start = Math.max(1,Math.min(SEASON_DAYS - 7,state.day - 1)),tiles = [];
	for (let d = start; d < start + 8; d++) {
		const f = state.forecast[d - 1],wx = WEATHERS[f.weather],isT = d === state.day;
		tiles.push(`<div class="cal-day-tile${isT ? ' today' : ''}${f.event ? ' has-fair' : ''}${f.weather === 'monsoon' ? ' storm-tile' : ''}"><span class="cal-dnum">D${d}${isT ? '·NOW' : ''}</span><span class="cal-wx" style="color:${wx.color}">${wxIconSvg(f.weather,12)}${wx.short}</span>${f.event ? `<span class="cal-fair-tag">${f.event.mult}x FAIR</span>` : ''}</div>`);
	}
	dom.calendarStrip.innerHTML = tiles.join('');
}

export function renderLeftInspector(state,dom) {
	const actEv = getActiveMarketEvent(state.day),nextEv = actEv || getNextMarketEvent(state.day),dL = Math.max(0,nextEv.day - state.day),tW = WEATHERS[state.getTodayForecast().weather];
	dom.fairCard.innerHTML = `<div class="sec-kicker"><span>${actEv ? 'TODAY · FAIR LIVE' : 'SEASON FAIR'}</span><span class="pill-mini ${actEv ? 'fair-live' : ''}">${actEv ? `${actEv.mult}x` : `IN ${dL}D`}</span></div><div class="sec-title">${nextEv.short} · Day ${nextEv.day}</div><div class="sec-body">${nextEv.banner}</div><div class="sec-wx-line" style="color:${tW.color}">${wxIconSvg(tW.id,12)} Today: ${tW.label}</div>`;
	const bed = state.beds[state.selectedBedId] || state.beds[0],tier = TIER_META[bed.row],ss = classifySoilState(bed),chips = [];
	let title = 'Empty Loam Bed',sub = `${tier.short} · ${ss.label}`;
	if (bed.hasOlla) { title = 'Terracotta Drip Olla'; sub = `${tier.short} · Auto-irrigates neighbors`; }
	else if (bed.crop) {
		const def = CROPS[bed.crop.id],st = getCropStage(bed.crop.id,bed.crop.age);
		title = def.name; sub = `${STAGE_NAMES[st]} · ${bed.crop.age}/${def.days}d · ${tier.short}`;
		for (const l of evaluateCompanionBonuses(state.beds,bed).labels.slice(0,2)) chips.push(`<span class="tag-chip">${l}</span>`);
		const aff = getAffinityBonus(bed.crop.id,bed.moisture); if (aff.tag) chips.push(`<span class="tag-chip warm">${aff.tag}</span>`);
		if (bed.pollinated) chips.push('<span class="tag-chip warm">Bee +25%</span>');
		if (bed.blighted && !isBedWardedByMarigold(state.beds,bed)) chips.push('<span class="tag-chip danger">Blight -30%</span>');
	}
	if (bed.mulchDays > 0) chips.push(`<span class="tag-chip warm">Mulch ${bed.mulchDays}d</span>`);
	if (bed.fertility >= 78 && !bed.hasOlla && chips.length < 3) chips.push('<span class="tag-chip">Rich +25%</span>');
	dom.bedCard.innerHTML = `<div class="sec-kicker"><span>BED ${bed.label}</span><span>CISTERN ${state.cisternWater}%</span></div><div class="sec-title">${title}</div><div class="sec-body">${sub}</div><div class="mini-bars">${bar('Moist',bed.moisture,'#26A7D8')}${bar('Soil',bed.fertility,'#56A844')}</div>${chips.length ? `<div class="chip-wrap">${chips.slice(0,3).join('')}</div>` : ''}`;
	dom.contractCard.innerHTML = `<div class="sec-kicker"><span>SEASON ORDERS</span><span>[C]</span></div>${state.contracts.map((c) => { const dn = c.claimed || c.progress >= c.targetCount; return `<div class="contract-mini"><span class="ord-name">${c.title}</span><span class="ord-val ${dn ? 'ord-done' : ''}">${c.claimed ? 'DONE' : `${c.progress}/${c.targetCount}`} · ${c.rewardGold}g</span></div>`; }).join('')}`;
}
