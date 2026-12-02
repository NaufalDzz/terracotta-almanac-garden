// 4-Season 28-Day Year,Weather Fronts,Fairs & Atmospheric Moods
import { SEASON_DAYS } from './terrace-layout.js';
export const SEASONS = [
	{ id: 'spring', name: 'SPRING', days: [1, 7], color: '#398A47', bg: '#E6F4E2', tagline: 'Dawn Dew & Herbs' }, { id: 'summer', name: 'SUMMER', days: [8, 14], color: '#C8562F', bg: '#FDECD6', tagline: 'Monsoons & Heat' }, { id: 'autumn', name: 'AUTUMN', days: [15, 21], color: '#9E4C1A', bg: '#F6E2CE', tagline: 'Orchard & Blight' }, { id: 'winter', name: 'WINTER', days: [22, 28], color: '#2B628F', bg: '#DFEEF9', tagline: 'Frost & Auction' }, 
];
export function getSeasonForDay(day) { return SEASONS[Math.min(3, Math.max(0, Math.floor((day - 1) / 7)))]; }
export const WEATHERS = {
	sun: { id: 'sun', label: 'Warm Sun', short: 'SUN', evap: 24, rainGain: 0, cisternGain: 0, color: '#D68918', hint: 'Balanced sun (-24% moist)' }, rain: { id: 'rain', label: 'Spring Rain', short: 'RAIN', evap: 0, rainGain: 52, cisternGain: 45, color: '#1F7FB5', hint: 'Soaks beds (+52%) & Cistern +45%' }, monsoon: { id: 'monsoon', label: 'Monsoon Storm', short: 'STORM', evap: 0, rainGain: 68, cisternGain: 100, color: '#2C4EA8', hint: 'Fills Rain-Cistern 100% · Blight risk!' }, heatwave: { id: 'heatwave', label: 'Sirocco Heat', short: 'HEAT', evap: 48, rainGain: 0, cisternGain: 0, color: '#C93D22', hint: '2x drying (-48%) — use Cistern or Mulch!' }, mist: { id: 'mist', label: 'Coastal Mist', short: 'MIST', evap: 10, rainGain: 18, cisternGain: 18, color: '#2F7578', hint: 'Cool sea dew (+18% moist & Cistern)' }, frost: { id: 'frost', label: 'Winter Frost', short: 'FROST', evap: 16, rainGain: 8, cisternGain: 15, color: '#396FA8', hint: 'Chills unwarded crops — use Rosemary/Mulch!' }, 
};
export const MARKET_EVENTS = [
	{ day: 7, name: 'Spring Herb & Root Fair', short: 'SPRING FAIR', mult: 1.8, crops: ['radish','cress','fennel','basil','marigold'], banner: '1.8x Radish, Cress, Fennel, Basil & Marigold' }, { day: 14, name: 'Summer Solstice Fair', short: 'SUMMER FAIR', mult: 2.2, crops: ['saffron','tomato','basil','melon'], banner: '2.2x Saffron, Sun-Tomato, Basil & Melon' }, { day: 21, name: 'Autumn Orchard Feast', short: 'AUTUMN FEAST', mult: 2.2, crops: ['fig','pepper','artichoke','melon'], banner: '2.2x Crimson Fig, Pepper, Artichoke & Melon' }, { day: 28, name: 'Winter Frost Auction', short: 'FROST AUCTION', mult: 2.5, crops: ['pumpkin','citrus','saffron','rosemary'], banner: '2.5x Pumpkin, Blood-Orange, Saffron & Rosemary!' }, 
];
const BASE_WX = ['sun','sun','rain','sun','heatwave','mist','sun','sun','monsoon','heatwave','monsoon','heatwave','sun','sun','mist','sun','rain','heatwave','sun','monsoon','sun','mist','frost','rain','frost','sun','frost','sun'];
export function buildSeasonForecast(seed = 1) {
	const list = [];
	for (let d = 1; d <= SEASON_DAYS; d++) {
		let weather = BASE_WX[d - 1];
		if (seed > 1 && ![4, 7, 9, 11, 12, 13, 14, 21, 23, 25, 28].includes(d)) {
			const h = (d * 31 + seed * 17) % 11;
			if (h === 0) weather = d >= 22 ? 'frost' : 'rain'; else if (h === 1) weather = 'mist';
		}
		list.push({ day: d, season: getSeasonForDay(d).id, weather, event: MARKET_EVENTS.find((e) => e.day === d) || null });
	}
	return list;
}
export function getActiveMarketEvent(day) { return MARKET_EVENTS.find((e) => e.day === day) || null; }
export function getNextMarketEvent(day) { return MARKET_EVENTS.find((e) => e.day >= day) || MARKET_EVENTS[MARKET_EVENTS.length - 1]; }
export function getCropMarketMultiplier(day, id) { const ev = getActiveMarketEvent(day); return ev && ev.crops.includes(id) ? ev.mult : 1; }
export const MOOD_THEMES = {
	golden: { skyTop: '#6DBBE6', skyBot: '#F8DFAA', tint: 'rgba(255,190,78,0.11)', sunbeams: 'rgba(255,234,148,0.15)', dawnMist: false, lanterns: false, storm: false }, dawn: { skyTop: '#4A6CA4', skyBot: '#E8A99B', tint: 'rgba(72,108,176,0.20)', sunbeams: 'rgba(244,186,170,0.12)', dawnMist: true, lanterns: false, storm: false }, storm: { skyTop: '#16203E', skyBot: '#4A3C58', tint: 'rgba(18,26,64,0.44)', sunbeams: null, dawnMist: false, lanterns: true, storm: true }, twilight: { skyTop: '#1E2748', skyBot: '#8D4958', tint: 'rgba(22,18,52,0.34)',sunbeams: null,dawnMist: false,lanterns: true,storm: false },
};
