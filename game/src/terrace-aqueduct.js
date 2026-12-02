// Gravity-Fed 3-Tier Aqueduct Water Routing & Brass Sluice Gates
import { WORLD } from './terrace-layout.js';
export const SLUICE_GATES = [
	{ id: 'west',key: 'Z',short: 'WEST',x: 640,y: WORLD.trenchY,r: 22 },{ id: 'east',key: 'X',short: 'EAST',x: 840,y: WORLD.trenchY,r: 22 },{ id: 'cascade',key: 'V',short: 'BASIN',x: WORLD.spineX,y: WORLD.walls[0].yTop + 18,r: 22 },
];
export function createInitialSluices() { return { west: true,east: false,cascade: true }; }
export function getSluiceAtPoint(px,py) { return SLUICE_GATES.find((g) => (px - g.x) ** 2 + (py - g.y) ** 2 <= (g.r + 14) ** 2) || null; }
export function getSluiceByKey(k) { return SLUICE_GATES.find((g) => g.key === k.toUpperCase()) || null; }
export function getSluiceBadgeText(g,open) { return `${g.short} [${g.key}] · ${open ? 'OPEN' : 'SHUT'}`; }
export function computeAqueductFlow(sluices,upgrades = {}) {
	const openCount = (sluices.west ? 1 : 0) + (sluices.east ? 1 : 0) + (sluices.cascade ? 1 : 0);
	const fullPressure = upgrades.pressureWheel || openCount <= 2;
	const pressure = openCount === 0 ? 0 : fullPressure ? 1 : 0.72;
	const westFlow = sluices.west ? pressure : 0,eastFlow = sluices.east ? pressure : 0,cascadeFlow = sluices.cascade ? pressure : 0;
	return {
		openCount,fullPressure,pressure,westFlow,eastFlow,cascadeFlow,bedGain(b) {
			if (b.hasOlla) return 0;
			const w = b.col < 3 ? westFlow : eastFlow;
			return b.row === 0 ? Math.round(34 * w) : b.row === 1 ? Math.round(30 * w + 14 * cascadeFlow) : Math.round(40 * cascadeFlow + 10 * w);
		},
	};
}
export function applySluiceFlush(beds,gateId,opened,upgrades) {
	if (!opened) return [];
	const aff = [],pulse = upgrades.pressureWheel ? 28 : 22;
	for (const b of beds) {
		if (b.hasOlla) continue;
		const hit = (gateId === 'west' && b.col < 3 && b.row <= 1) || (gateId === 'east' && b.col >= 3 && b.row <= 1) || (gateId === 'cascade' && b.row === 2);
		if (hit) { const prev = b.moisture; b.moisture = Math.min(100,b.moisture + pulse); if (b.moisture > prev) { b.wateredToday = true; aff.push({ bed: b,delta: b.moisture - prev }); } }
	}
	return aff;
}
export function getAqueductSummary(sluices,upgrades) {
	const f = computeAqueductFlow(sluices,upgrades),a = [];
	if (sluices.west) a.push('WEST'); if (sluices.east) a.push('EAST'); if (sluices.cascade) a.push('BASIN');
	return { activeText: a.length ? a.join(' + ') : 'ALL SHUT',pressurePct: Math.round(f.pressure * 100),splitPenalty: !f.fullPressure && f.openCount === 3 };
}
