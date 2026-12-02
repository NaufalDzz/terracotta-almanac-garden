// Harvest Crate Ledger,Fair Multipliers,Contracts & Day-End Telemetry
import { SEASON_DAYS,WORLD } from './terrace-layout.js';
import { CROPS } from './crop-catalog.js';
import { simulateOvernightTerrace } from './soil-microbiome.js';
import { getCropMarketMultiplier } from './weather-fronts.js';
import { UPGRADES,claimSeasonContract } from './season-orders.js';
import { audio } from './audio-foley.js';
export function getCrateBreakdown(state) {
	const map = new Map(); let baseTotal = 0,total = 0;
	for (const item of state.crate) {
		const m = getCropMarketMultiplier(state.day,item.cropId),v = item.fairApplied ? item.value : Math.round(item.value * m);
		baseTotal += item.fairApplied ? Math.round(item.value / Math.max(1,m)) : item.value; total += v;
		const cur = map.get(item.cropId) || { cropId: item.cropId,count: 0,total: 0,fair: m > 1 };
		cur.count++; cur.total += v; cur.fair = cur.fair || m > 1; map.set(item.cropId,cur);
	}
	return { rows: [...map.values()],total,baseTotal };
}
export function sellHarvestCrate(state) {
	if (!state.crate.length) return 0;
	const bd = getCrateBreakdown(state);
	for (const r of bd.rows) { const s = CROPS[r.cropId]?.schedule || 'quick'; state.scheduleEarnings[s] = (state.scheduleEarnings[s] || 0) + r.total; }
	state.gold += bd.total; state.dayGoldEarned += bd.total; state.totalGoldEarned += bd.total; state.crate = [];
	audio.playSell(); state.spawnFloat(WORLD.spineX,580, `CRATE SOLD +${bd.total.toLocaleString()}g!`,'#FFE87A'); state.emit();
	return bd.total;
}
export function buyCourtyardUpgrade(state,id) {
	const up = UPGRADES.find((u) => u.id === id);
	if (!up || state.upgrades[id] || state.gold < up.cost) return false;
	state.gold -= up.cost; state.upgrades[id] = true; audio.playSell(); state.emit(); return true;
}
export function claimOrderReward(state,id) { const c = claimSeasonContract(state,id); if (c) audio.playSell(); state.emit(); return !!c; }
export function advanceGardenDay(state) {
	if (state.crate.length > 0) sellHarvestCrate(state);
	const sim = simulateOvernightTerrace(state,state.getTodayForecast().weather,state.getTomorrowForecast().weather);
	const prevDay = state.day,earned = state.dayGoldEarned; state.dayGoldEarned = 0;
	if (state.day >= SEASON_DAYS) {
		state.lastDebrief = { ...sim,prevDay,nextDay: SEASON_DAYS,earned,nextWeather: state.getTomorrowForecast() };
		state.mood = 'twilight'; state.modal = 'seasonEnd'; audio.playDawn(); state.emit(); return;
	}
	state.day++; state.canWater = state.canMax; state.kilnReady = true; state.beeSwarmReady = true;
	state.dayHistory.push({ day: state.day,gold: state.gold,earned,moist: sim.moistAfter,soil: sim.soilAfter });
	state.lastDebrief = { ...sim,prevDay,nextDay: state.day,earned,nextWeather: state.getTodayForecast() };
	const nw = state.getTodayForecast().weather;
	state.mood = nw === 'monsoon' ? 'storm' : [7,14,21].includes(prevDay) ? 'twilight' : 'golden';
	state.modal = 'debrief'; audio.playDawn(); state.emit();
}
