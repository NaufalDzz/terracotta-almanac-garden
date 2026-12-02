// Soil Microbiome, Rain-Cistern, Beehive Pollination, Aphid-Blight & Winter Frost Simulation
import { BED_COLS,BED_ROWS,TIER_META } from './terrace-layout.js';
import { CROPS,getAffinityBonus } from './crop-catalog.js';
import { evaluateCompanionBonuses,getOrthogonalNeighbors,isBedWardedByMarigold,isBedFrostShielded } from './companion-synergy.js';
import { computeAqueductFlow } from './terrace-aqueduct.js';
import { WEATHERS } from './weather-fronts.js';
export function createInitialBeds(rng) {
	const beds = [];
	for (let row = 0; row < BED_ROWS; row++) for (let col = 0; col < BED_COLS; col++) {
		const base = row === 2 ? 62 : row === 1 ? 52 : 38;
		beds.push({ id: row * BED_COLS + col,col,row,label: `T${row + 1}-${col + 1}`,moisture: Math.round(base + rng() * 16),fertility: Math.round(74 + rng() * 14),mulchDays: 0,composted: false,hasOlla: false,lastFamily: null,fatigued: false,wateredToday: false,pollinated: false,blighted: false,crop: null });
	}
	return beds;
}
export function classifySoilState(b) {
	if (b.hasOlla) return { label: 'Drip Olla',tone: 'olla' };
	if (b.blighted) return { label: 'Aphid-Blighted!',tone: 'blight' };
	if (b.mulchDays > 0) return { label: `Straw Mulch (${b.mulchDays}d)`,tone: 'mulch' };
	if (b.moisture >= 72 && b.fertility >= 78) return { label: 'Rich Living Humus',tone: 'rich' };
	if (b.moisture >= 60) return { label: 'Dark Moist Loam',tone: 'wet' };
	return b.moisture >= 34 ? { label: 'Warm Dry Loam',tone: 'mid' } : { label: 'Parched Sandy Loam',tone: 'dry' };
}
export function computeHarvestValue(beds,bed,marketMult,hasHive,wagerBonus = 0) {
	if (!bed.crop) return 0;
	const def = CROPS[bed.crop.id]; let m = marketMult || 1;
	if (bed.fertility >= 78) m *= 1.25; else if (bed.fertility < 35) m *= 0.8;
	m *= (1 + evaluateCompanionBonuses(beds,bed).bonus) * getAffinityBonus(bed.crop.id,bed.moisture).mult;
	if (bed.pollinated) m *= 1.25; else if (hasHive) m *= 1.15;
	if (bed.blighted && !isBedWardedByMarigold(beds,bed)) m *= 0.7;
	if (wagerBonus && bed.crop.id === 'saffron') m *= 1 + wagerBonus;
	return Math.round(def.sellBase * m);
}
export function computeTerraceAverages(beds) {
	const act = beds.filter((b) => !b.hasOlla),n = Math.max(1,act.length);
	return { moisture: Math.round(act.reduce((s,b) => s + b.moisture,0) / n),fertility: Math.round(act.reduce((s,b) => s + b.fertility,0) / n) };
}
export function simulateOvernightTerrace(state,todayWxId,nextWxId) {
	const { beds,sluices,upgrades } = state,before = computeTerraceAverages(beds),cisternBefore = state.cisternWater;
	const todayW = WEATHERS[todayWxId] || WEATHERS.sun,nextW = WEATHERS[nextWxId] || WEATHERS.sun,flow = computeAqueductFlow(sluices,upgrades);
	let grownCount = 0,newlyRipeCount = 0,stalledDryCount = 0,aqueductBeds = 0,pollinatedCount = 0,blightBlocked = 0;
	const newlyRipeNames = [];
	for (const bed of beds) {
		if (!bed.crop) continue;
		const def = CROPS[bed.crop.id];
		if (bed.blighted && isBedWardedByMarigold(beds,bed)) { bed.blighted = false; blightBlocked++; }
		const chilled = todayWxId === 'frost' && !isBedFrostShielded(beds,bed),need = Math.max(12,def.waterNeed - (bed.crop.id === 'artichoke' ? 5 : 0));
		if (bed.crop.age < def.days) {
			if (bed.moisture >= need && !chilled) {
				bed.crop.age = Math.min(def.days,bed.crop.age + 1); bed.crop.wateredDays = (bed.crop.wateredDays || 0) + 1; grownCount++;
				if (bed.crop.age >= def.days) { newlyRipeCount++; newlyRipeNames.push(def.short); }
			} else stalledDryCount++;
		}
	}
	state.cisternWater = Math.min(100,state.cisternWater + (nextW.cisternGain || 0));
	if (upgrades.cisternSpillway && state.cisternWater >= 25) {
		let used = false;
		for (const b of beds) if (!b.hasOlla && b.moisture < 55) { b.moisture = Math.min(100,b.moisture + 24); used = true; }
		if (used) state.cisternWater = Math.max(0,state.cisternWater - 20);
	}
	for (const b of beds) {
		let ev = Math.round(todayW.evap * (TIER_META[b.row]?.evapMult || 1));
		if (todayWxId === 'heatwave' && upgrades.roseSpout) ev = Math.round(ev * 0.6);
		if (b.mulchDays > 0) { ev = Math.round(ev * 0.5); b.mulchDays--; }
		if (b.crop) ev += 5;
		b.moisture = Math.max(0,Math.min(100,b.moisture - ev + nextW.rainGain));
		const ag = flow.bedGain(b); if (ag > 0) { b.moisture = Math.min(100,b.moisture + ag); aqueductBeds++; }
		if (!b.crop && !b.hasOlla) { b.fertility = Math.min(100,b.fertility + 5); b.fatigued = false; b.blighted = false; }
		b.wateredToday = nextW.rainGain >= 30 || ag >= 25;
	}
	const ollaSet = new Set();
	for (const b of beds) if (b.hasOlla) for (const nb of getOrthogonalNeighbors(beds,b.col,b.row)) if (!nb.hasOlla) { nb.moisture = Math.min(100,nb.moisture + 42); nb.wateredToday = true; ollaSet.add(nb.id); }
	const maxP = upgrades.pollinatorHive ? 6 : 3;
	for (const b of beds) {
		if (!b.crop) { b.pollinated = false; continue; }
		const def = CROPS[b.crop.id];
		if (def.bloomPollinate && pollinatedCount < maxP) { b.pollinated = true; pollinatedCount++; }
		if (def.blightRisk && (nextWxId === 'monsoon' || state.day >= 10) && !b.blighted) {
			if (isBedWardedByMarigold(beds,b)) blightBlocked++;
			else if (((b.id * 17 + state.day * 13) % 11) === 0) b.blighted = true;
		}
	}
	const after = computeTerraceAverages(beds);
	return { grownCount,newlyRipeCount,newlyRipeNames: [...new Set(newlyRipeNames)],stalledDryCount,aqueductBeds,ollaIrrigated: ollaSet.size,pollinatedCount,blightBlocked,moistBefore: before.moisture,moistAfter: after.moisture,soilBefore: before.fertility,soilAfter: after.fertility,cisternBefore,cisternAfter: state.cisternWater };
}
