// TERRACOTTA ALMANAC V3 — 4-Season Orders & Courtyard Station Workshop Upgrades
export const UPGRADES = [
	{ id: 'pressureWheel', name: 'Brass Pressure Wheel', cost: 90, tag: 'AQUEDUCT', desc: 'Run all 3 Sluice Gates at 100% flow with zero pressure drop.' }, { id: 'cisternSpillway', name: 'Cistern Spillway Valve', cost: 100, tag: 'CISTERN', desc: 'Auto-feeds stored rain to dry beds overnight (+24% reserve surge).' }, { id: 'pollinatorHive', name: 'Golden Apiary Super', cost: 120, tag: 'APIARY', desc: 'Doubles live bee flights; Pollinated blooms pay +25% harvest value.' }, { id: 'roseSpout', name: 'Copper Rose & Arbor', cost: 95, tag: 'CAN+SHADE', desc: 'Can waters 3 neighbor beds & Olive Arbor cuts Heat evaporation 40%.' }, 
];
export function createSeasonContracts() {
	return [
		{ id: 'early-cash', title: 'Spring Root Cart', strategy: 'QUICK 2d', deadline: 10, targetCrop: 'radish', targetCount: 4, rewardGold: 115, desc: 'Harvest 4 Radishes by Day 10.', progress: 0, claimed: false }, { id: 'fair-saffron', title: 'Summer Saffron', strategy: 'JACKPOT 8d', deadline: 14, targetCrop: 'saffron', targetCount: 2, rewardGold: 270, desc: 'Harvest 2 Saffron by Day 14.', progress: 0, claimed: false }, { id: 'blight-ward', title: 'Orchard Steward', strategy: 'WARD+FIG', deadline: 21, targetCrop: 'fig', targetCount: 2, rewardGold: 220, desc: 'Harvest 2 Crimson Figs by Day 21.',progress: 0,claimed: false },
	];
}
export function recordContractHarvest(contracts,cropId,currentDay) {
	const done = [];
	for (const c of contracts) {
		if (!c.claimed && c.targetCrop === cropId && currentDay <= c.deadline) {
			c.progress = Math.min(c.targetCount,c.progress + 1);
			if (c.progress >= c.targetCount) done.push(c);
		}
	}
	return done;
}
export function claimSeasonContract(state,contractId) {
	const c = state.contracts.find((x) => x.id === contractId);
	if (!c || c.claimed || c.progress < c.targetCount) return null;
	c.claimed = true;
	state.gold += c.rewardGold;
	state.dayGoldEarned += c.rewardGold;
	state.totalGoldEarned += c.rewardGold;
	return c;
}
