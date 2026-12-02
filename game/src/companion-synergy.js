// 8 Companion & Ecological Synergies, Marigold Blight-Ward & Rosemary Frost-Shield
import { BED_COLS,BED_ROWS } from './terrace-layout.js';
import { CROPS } from './crop-catalog.js';
export const SYNERGY_RULES = [
	{ id: 'basil-nightshade',pair: 'Basil + Nightshade',bonus: '+25%' },{ id: 'marigold-ward',pair: 'Marigold Ward',bonus: '+18% Anti-Blight' },{ id: 'rosemary-frost',pair: 'Rosemary Frost-Shield',bonus: '+15% Frost Safe' },{ id: 'beehive-poll',pair: 'Beehive Pollination',bonus: '+25% Pollinated' },{ id: 'fennel-aromatic',pair: 'Fennel + Neighbor',bonus: '+15%' },{ id: 'pea-nitrogen',pair: 'Snap Pea + Feeder',bonus: '+10% & +Soil' },{ id: 'dry-aroma',pair: 'Shut Sluice + Dry Crop',bonus: '+20%' },{ id: 'basin-lush',pair: 'Cascade + Lush Vine',bonus: '+15%' },
];
export function getOrthogonalNeighbors(beds,col,row) {
	const out = [];
	for (const [dc,dr] of [[-1,0],[1,0],[0,-1],[0,1]]) {
		const nc = col + dc,nr = row + dr;
		if ((col <= 2 && nc >= 3) || (col >= 3 && nc <= 2)) continue;
		if (nc >= 0 && nc < BED_COLS && nr >= 0 && nr < BED_ROWS) out.push(beds[nr * BED_COLS + nc]);
	}
	return out;
}
export function isBedWardedByMarigold(beds,bed) { return bed.crop?.id === 'marigold' || getOrthogonalNeighbors(beds,bed.col,bed.row).some((n) => n.crop?.id === 'marigold'); }
export function isBedFrostShielded(beds,bed) { return bed.mulchDays > 0 || !!CROPS[bed.crop?.id]?.frostHardy || getOrthogonalNeighbors(beds,bed.col,bed.row).some((n) => n.crop?.id === 'rosemary'); }
export function evaluateCompanionBonuses(beds,bed) {
	if (!bed.crop) return { bonus: 0,labels: [] };
	const def = CROPS[bed.crop.id],labels = [],seen = new Set(); let bonus = 0;
	for (const nb of getOrthogonalNeighbors(beds,bed.col,bed.row)) {
		if (!nb.crop) continue;
		const role = CROPS[nb.crop.id].companionRole;
		if (role === 'basil' && def.family === 'nightshade' && !seen.has('b')) { seen.add('b'); bonus += 0.25; labels.push('+25% Basil'); }
		if (role === 'marigold' && nb.crop.id !== bed.crop.id && !seen.has('m')) { seen.add('m'); bonus += 0.18; labels.push('Marigold Ward +18%'); }
		if (role === 'rosemary' && nb.crop.id !== bed.crop.id && !seen.has('r')) { seen.add('r'); bonus += 0.15; labels.push('Frost-Shield +15%'); }
		if (role === 'aromatic' && nb.crop.id !== bed.crop.id && !seen.has('f')) { seen.add('f'); bonus += 0.15; labels.push('+15% Fennel'); }
		if (role === 'nitrogen' && def.family !== 'legume' && !seen.has('p')) { seen.add('p'); bonus += 0.1; labels.push('+10% Pea'); }
		if (role === 'pollinator' && def.schedule === 'jackpot' && !seen.has('c')) { seen.add('c'); bonus += 0.12; labels.push('+12% Cress'); }
	}
	return { bonus,labels };
}
export function collectActiveSynergyArcs(beds) {
	const arcs = [],keys = new Set();
	for (const bed of beds) {
		if (!bed.crop) continue;
		const role = CROPS[bed.crop.id].companionRole;
		for (const nb of getOrthogonalNeighbors(beds,bed.col,bed.row)) {
			if (!nb.crop) continue;
			const pk = bed.id < nb.id ? `${bed.id}-${nb.id}` : `${nb.id}-${bed.id}`; if (keys.has(pk)) continue;
			const nDef = CROPS[nb.crop.id];
			if (role === 'basil' && nDef.family === 'nightshade') { keys.add(pk); arcs.push({ from: bed,to: nb,tag: 'BASIL+TOMATO +25%',color: '#F7C948',p: 4 }); }
			else if (role === 'marigold' && nb.crop.id !== bed.crop.id) { keys.add(pk); arcs.push({ from: bed,to: nb,tag: 'MARIGOLD WARD +18%',color: '#FFA438',p: 3 }); }
			else if (role === 'rosemary' && nb.crop.id !== bed.crop.id) { keys.add(pk); arcs.push({ from: bed,to: nb,tag: 'FROST SHIELD +15%',color: '#9CC4FF',p: 2 }); }
			else if (role === 'aromatic' && nb.crop.id !== bed.crop.id) { keys.add(pk); arcs.push({ from: bed,to: nb,tag: 'FENNEL WARD +15%',color: '#A9E86B',p: 2 }); }
			else if (role === 'nitrogen' && nDef.family !== 'legume') { keys.add(pk); arcs.push({ from: bed,to: nb,tag: 'PEA +SOIL',color: '#7EE88B',p: 1 }); }
		}
	}
	const uniq = [],seen = new Set();
	for (const a of arcs.sort((x,y) => y.p - x.p)) if (!seen.has(a.tag)) { seen.add(a.tag); uniq.push(a); }
	return uniq;
}
