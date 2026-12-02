// 4-Season Storm-Front,Sirocco & Frost Gamble Cards (PICK 1 OF 3)
export const WAGER_DECK = {
	4: {
		id: 'd4-sirocco', day: 4, kicker: 'SPRING ALMANAC · DAY 5 SIROCCO HEATWAVE (-48% MOIST)', title: 'SPRING TERRACE GAMBLE — PICK 1 OF 3', subtitle: 'Day 7 Spring Fair is 3 days away; prep your Rain-Cistern & beds now.', options: [
			{ id: 'cistern-surge', key: 'A', badge: 'RAIN CISTERN', title: 'Release Stored Cistern Surge', costText: '-20g Valve Seal', pros: '+40% Moist across West & Basin + Cistern refill', cons: 'East Saffron stays dry — check tomorrow', tone: 'aqua' }, { id: 'straw-shield', key: 'B', badge: 'SOIL STEWARD', title: 'Straw Mulch & Kiln Humus', costText: '-32g Cart', pros: 'Halves Heat drying 4d on 6 beds +14% Humus', cons: 'Tight gold before Day 7 Spring Fair', tone: 'gold' }, { id: 'saffron-bet', key: 'C', badge: 'FAIR JACKPOT', title: 'Early Saffron Bulb Gambit', costText: '0g · High Risk', pros: '+2 Saffron Bulbs & +30% Summer Fair Bonus', cons: 'All sluices shut tonight — hand-water!', tone: 'violet' }, 
		], 
	}, 11: {
		id: 'd11-monsoon', day: 11, kicker: 'SUMMER MONSOON STORM-FRONT · RAIN CISTERN 100% FULL · APHID-BLIGHT ALERT', title: 'STORM-FRONT ALMANAC GAMBLE — PICK 1 OF 3', subtitle: 'Day 12 Sirocco Heat & Day 14 2.2x Summer Fair are next — harness the storm!', options: [
			{ id: 'cistern-surge', key: 'A', badge: 'CISTERN SURGE', title: 'Store 100% Rain & Flush Basin', costText: '-25g Spillway', pros: 'Locks 100% Rain-Cistern +42% Basin Melon moisture', cons: 'East Saffron loses Dry Aroma if >92% wet', tone: 'aqua' }, { id: 'marigold-ward', key: 'B', badge: 'BLIGHT WARD', title: 'Sow Sun Marigold Anti-Blight', costText: '-30g Ward Pack', pros: 'Purges Aphid-Blight now +2 Marigold Seeds +18% Ward', cons: 'Skips tonight’s Kiln Compost humus surge', tone: 'gold' }, { id: 'saffron-bet', key: 'C', badge: '2.2x FAIR BET', title: 'Reserve Summer Fair Spice Stall', costText: '-40g Deposit', pros: '+30% Saffron Fair Bonus & +25% Beehive Pollination', cons: 'Shuts East Sluice & trims Fair Eve purse', tone: 'violet' }, 
		], 
	}, 22: {
		id: 'd22-frost', day: 22, kicker: 'WINTER FROST FRONT · DAY 23 FREEZE · DAY 28 2.5x GRAND AUCTION', title: 'WINTER FROST GAMBLE — PICK 1 OF 3', subtitle: 'Unshielded crops stall in Frost — fortify with Rosemary,Mulch & Blood-Orange!', options: [
			{ id: 'rosemary-ward', key: 'A', badge: 'FROST SHIELD', title: 'Tuscan Rosemary Frost-Guard', costText: '-35g Nursery', pros: '+2 Rosemary & +1 Blood-Orange + Mulch 4 beds', cons: 'Needs open Crest beds to shield neighbors', tone: 'aqua' }, { id: 'straw-shield', key: 'B', badge: 'KILN WARMTH', title: 'Compost Kiln Mulch Blanket', costText: '-40g Blanket', pros: '4d Frost-safe Mulch on 6 beds +18% Humus', cons: 'No extra Winter Citrus for Day 28 Auction', tone: 'gold' }, { id: 'saffron-bet', key: 'C', badge: 'AUCTION BET', title: 'Grand Frost Auction Futures', costText: '-45g Charter', pros: '+30% Saffron & Pumpkin value on Day 28', cons: 'Must manually shield delicate beds from Frost!', tone: 'violet' }, 
		], 
	}, 
};
export function getWagerForDay(day, resolved) { const c = WAGER_DECK[day]; return c && !resolved.includes(c.id) ? c : null; }
export function applyWagerChoice(state, cardId, optId) {
	state.resolvedWagers.push(cardId); state.activeWager = null;
	if (optId === 'cistern-surge') {
		state.gold = Math.max(0, state.gold - 25); state.cisternWater = 100; state.sluices.west = true; state.sluices.cascade = true;
		for (const b of state.beds) if (b.col < 3 || b.row === 2) { b.moisture = Math.min(100, b.moisture + 42); b.wateredToday = true; }
		return 'Cistern locked at 100% & Basin flooded (+42% moist)!';
	}
	if (optId === 'marigold-ward') { state.gold = Math.max(0, state.gold - 30); state.seeds.marigold = (state.seeds.marigold || 0) + 2; for (const b of state.beds) b.blighted = false; return 'Aphid-Blight purged & +2 Sun Marigold ward seeds added!'; }
	if (optId === 'rosemary-ward') {
		state.gold = Math.max(0, state.gold - 35); state.seeds.rosemary = (state.seeds.rosemary || 0) + 2; state.seeds.citrus = (state.seeds.citrus || 0) + 1;
		let n = 0; for (const b of state.beds) if (b.crop && n < 4) { b.mulchDays = Math.max(b.mulchDays, 4); n++; }
		return 'Frost-Guard active: +2 Rosemary, +1 Citrus & 4 mulched beds!';
	}
	if (optId === 'straw-shield') {
		state.gold = Math.max(0, state.gold - 36); let n = 0;
		for (const b of state.beds) if (b.crop && n < 6) { b.mulchDays = Math.max(b.mulchDays, 4); b.fertility = Math.min(100, b.fertility + 14); n++; }
		return 'Kiln Mulch laid on 6 beds (4d shield, +14% humus)!';
	}
	state.gold = Math.max(0, state.gold - (cardId === 'd4-sirocco' ? 0 : 40));
	if (cardId === 'd4-sirocco') { state.seeds.saffron = (state.seeds.saffron || 0) + 2; state.sluices = { west: false, east: false, cascade: false }; }
	else { state.sluices.east = false; for (const b of state.beds) if (b.crop) b.pollinated = true; }
	state.saffronWagerBonus = 0.3; return 'Fair Spice Gambit locked: +30% Saffron Bonus & Bee Surge!';
}
