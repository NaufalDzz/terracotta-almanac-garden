// Deterministic Screenshot Staging (?shot=cover|dawn_choice|almanac|debrief)
import { getWagerForDay } from './almanac-wager.js';

function setBeds(state, rows) {
	for (const [r, c, crop, age, m, f, fl = ''] of rows) {
		const b = state.beds[r * 6 + c]; if (!b) continue;
		b.moisture = m; b.fertility = f; b.mulchDays = fl.includes('M') ? 2 : 0; b.composted = fl.includes('C');
		b.hasOlla = crop === 'olla'; b.pollinated = fl.includes('P'); b.blighted = fl.includes('B'); b.wateredToday = m >= 65;
		b.crop = crop && crop !== 'olla' ? { id: crop, age, regrown: false, wateredDays: age } : null;
	}
}
const fillCrate = (list) => list.flatMap(([cropId, value, n]) => Array.from({ length: n }, () => ({ cropId, value, fairApplied: false })));

export function applyShotStage(state, shotName) {
	if (!shotName) return false;
	if (shotName === 'cover') {
		Object.assign(state, { day: 13, mood: 'golden', gold: 415, canWater: 6, cisternWater: 82, kilnReady: true, beeSwarmReady: true, selectedTool: 'water', selectedSeed: 'saffron', selectedBedId: 3 });
		state.sluices = { west: true, east: false, cascade: true };
		state.upgrades = { pressureWheel: false, cisternSpillway: true, pollinatorHive: true, roseSpout: true };
		state.contracts[0].progress = 4; state.contracts[0].claimed = true; state.contracts[1].progress = 1; state.contracts[2].progress = 1;
		setBeds(state, [
			[0, 0, 'radish',2,84,86],[0,1,'basil',4,88,88],[0,2,'tomato',4,90,90,'CP'],[0,3,'saffron',6,54,92,'M'],[0,4,'saffron',8,48,90],[0,5,'rosemary',4,46,86],[1,0,'marigold',3,52,86,'P'],[1,1,'tomato',4,86,88],[1,2,'pea',2,84,92],[1,3,'fig',6,78,86],[1,4,'pepper',5,50,86],[1,5,'olla',0,100,80],[2,0,'cress',2,86,84],[2,1,'fennel',3,80,84],[2,2,'citrus',5,82,84],[2,3,'melon',8,94,92,'C'],[2,4,'artichoke',7,52,88],[2,5,'pumpkin',10,92,94,'M'], 
		]);
		state.seeds = { radish: 5, marigold: 3, tomato: 2, basil: 3, fig: 2, saffron: 2, pumpkin: 2 };
		state.crate = fillCrate([['tomato',80,3],['basil',55,2],['fig',120,2],['saffron', 290, 2]]);
		state.gardener = { x: 740, y: 248, tx: 740, ty: 248, facing: 1, action: 'water', actionTimer: 99, targetBedId: 3 };
		return true;
	}
	if (shotName === 'dawn_choice') {
		Object.assign(state, { day: 11, mood: 'storm', gold: 265, canWater: 8, cisternWater: 100, kilnReady: true, beeSwarmReady: true, selectedTool: 'seed', selectedSeed: 'marigold', selectedBedId: 2 });
		state.sluices = { west: true, east: false, cascade: true };
		state.contracts[0].progress = 4; state.contracts[0].claimed = true; state.contracts[1].progress = 1;
		setBeds(state, [
			[0, 0, 'radish',2,92,86],[0,1,'cress',2,90,84],[0,2,'tomato',3,88,88,'B'],[0,3,'saffron',4,54,84,'M'],[0,4,'rosemary',3,50,82],[0,5,'artichoke',5,48,82],[1,0,'marigold',3,86,86],[1,1,'basil',3,88,86],[1,2,'pea',2,84,88],[1,3,'fig',4,82,84],[1,4,'eggplant',3,78,82],[1,5,'olla',0,100,80],[2,0,'fennel',2,92,82],[2,1,'citrus',3,90,80],[2,2,'',0,88,82],[2,3,'melon',5,96,88],[2,4,'pumpkin',4,94,86],[2,5,'pepper', 3, 80, 84], 
		]);
		state.seeds = { radish: 4, marigold: 3, tomato: 2, basil: 2, fig: 2, saffron: 2 };
		state.crate = fillCrate([['radish',34,3],['marigold', 56, 2]]);
		state.activeWager = getWagerForDay(11, []);
		state.gardener = { x: 740, y: 248, tx: 740, ty: 248, facing: -1, action: 'idle', actionTimer: 0, targetBedId: -1 };
		return true;
	}
	if (shotName === 'almanac') {
		applyShotStage(state, 'cover'); state.day = 14; state.gold = 465;
		state.crate = fillCrate([['saffron',290,2],['tomato',80,3],['basil',55,2],['melon',300,1],['fig', 120, 2]]);
		state.modal = 'almanac'; return true;
	}
	if (shotName === 'debrief') {
		applyShotStage(state, 'cover'); Object.assign(state, { day: 15, mood: 'twilight', gold: 2785, cisternWater: 92, modal: 'debrief' });
		for (const b of state.beds) if (!b.hasOlla) b.moisture = b.row === 0 ? (b.col < 3 ? 76 : 52) : b.row === 1 ? 93 : 96;
		state.crate = fillCrate([['fig',120,1],['basil', 55, 1]]);
		state.scheduleEarnings = { quick: 345, steady: 690, orchard: 390, jackpot: 1360 };
		state.dayHistory = [[8, 310, 145], [9, 455, 145], [10, 610, 195], [11, 735, 165], [12, 840, 150], [13, 965, 210], [14, 2785, 1820]].map(([day, gold, earned]) => ({ day, gold, earned, moist: 76, soil: 82 }));
		state.lastDebrief = { prevDay: 14, nextDay: 15, grownCount: 12, newlyRipeCount: 7, newlyRipeNames: ['Clockwork Pumpkin','Moonlight Melon','Crimson Fig','Saffron Crocus'],stalledDryCount: 0,aqueductBeds: 12,ollaIrrigated: 4,pollinatedCount: 5,blightBlocked: 2,moistBefore: 74,moistAfter: 84,soilBefore: 82,soilAfter: 90,cisternBefore: 56,cisternAfter: 92,earned: 1820,nextWeather: state.forecast[14] };
		return true;
	}
	return false;
}
