// 3-Tier Mediterranean Hillside Geometry, Stations & Palette
export const SEASON_DAYS = 28,BED_COLS = 6,BED_ROWS = 3;
export const TIER_META = [
	{ row: 0,id: 'crest',name: 'Sun Crest Terrace',short: 'T1 CREST',evapMult: 1.12,color: '#E8D5AE',tile: '#D9C192' },{ row: 1,id: 'aqueduct',name: 'Aqueduct Terrace',short: 'T2 AQUEDUCT',evapMult: 1.0,color: '#D7AE82',tile: '#C6996A' },{ row: 2,id: 'basin',name: 'Basin Loam Terrace',short: 'T3 BASIN',evapMult: 0.84,color: '#B4BC98',tile: '#A2AB84' },
];
export const PALETTE = {
	ink: '#241913',inkSoft: '#523D2E',parchment: '#FAF3E3',parchmentDeep: '#EADBC0',limestone: '#E8D8B8',limestoneShade: '#B69E76',terracotta: '#C8562F',terracottaDark: '#8F3417',terracottaLight: '#E58056',rimTop: '#D97246',rimSide: '#9B4020',rimHi: '#F0A47A',soilDry: '#C79B65',soilMid: '#8A5B37',soilWet: '#54331E',soilRich: '#3E2313',soilMulch: '#DFB352',aquaDeep: '#167FA8',aquaBright: '#3EC4E3',aquaFoam: '#DCFCFF',brass: '#DFA234',brassHi: '#FDE89A',brassDark: '#875714',gold: '#E3A01E',cypress: '#2A4F36',cypressLight: '#497852',bougainvillea: '#C9385E',bougainvilleaLight: '#EE7190',leaf: '#488A3F',leafLight: '#82C258',olive: '#5E7C4E',oliveLight: '#88A66E',
};
export const TOOLS = [
	{ id: 'water',key: '1',name: 'Brass Can',desc: 'Water bed (+60% moist). Refill at Fountain [F] or Cistern [R].' },{ id: 'seed',key: '2',name: 'Dibber',desc: 'Sow selected heirloom seed into empty bed.' },{ id: 'harvest',key: '3',name: 'Sickle',desc: 'Reap ripe crops or prune Aphid-Blight.' },{ id: 'compost',key: '4',name: 'Compost',cost: 14,desc: 'Humus (+35% soil, clears fatigue & Blight).' },{ id: 'mulch',key: '5',name: 'Mulch',cost: 12,desc: 'Straw mulch: halves heat drying & shields Winter Frost (4d).' },{ id: 'olla',key: '6',name: 'Drip Olla',cost: 65,desc: 'Clay pot: seeps +42% moist to neighbors each dawn.' },
];
export const STATIONS = {
	cistern: { id: 'cistern',key: 'R',x: 13,y: 374,w: 98,h: 112,cx: 62,cy: 430 },beehive: { id: 'beehive',key: 'B',x: 118,y: 374,w: 88,h: 112,cx: 162,cy: 430 },kiln: { id: 'kiln',key: 'K',x: 13,y: 494,w: 98,h: 98,cx: 62,cy: 543 },arbor: { id: 'arbor',key: '',x: 13,y: 600,w: 193,h: 102,cx: 110,cy: 651 },
};
export const WORLD = {
	width: 1280,height: 800,wallBottom: 116,spineX: 740,fountain: { x: 740,y: 144,rx: 60,ry: 23 },trenchY: 176,walls: [{ yTop: 308,yBot: 344,rillY: 316 },{ yTop: 470,yBot: 506,rillY: 478 }],tiers: [
		{ row: 0,floorTop: 182,floorBot: 308,bedY: 200 },{ row: 1,floorTop: 344,floorBot: 470,bedY: 362 },{ row: 2,floorTop: 506,floorBot: 702,bedY: 524 },
	],grid: { leftX: 224,rightX: 794,bedW: 144,bedH: 96,gapX: 14 },
};
export function getBedRect(col,row) {
	const { leftX,rightX,bedW,bedH,gapX } = WORLD.grid,isR = col >= 3;
	const x = (isR ? rightX : leftX) + (isR ? col - 3 : col) * (bedW + gapX),y = WORLD.tiers[row].bedY;
	return { x,y,w: bedW,h: bedH,cx: x + bedW * 0.5,cy: y + bedH * 0.5,wing: isR ? 'east' : 'west' };
}
export function getBedAtPoint(px,py) {
	for (let r = 0; r < BED_ROWS; r++) for (let c = 0; c < BED_COLS; c++) {
		const b = getBedRect(c,r);
		if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return r * BED_COLS + c;
	}
	return -1;
}
export function getStationAtPoint(px,py) {
	for (const id of ['cistern','beehive','kiln']) {
		const s = STATIONS[id];
		if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) return s;
	}
	return null;
}
export function isPointInFountain(px,py) {
	const f = WORLD.fountain,dx = (px - f.x) / (f.rx + 18),dy = (py - f.y) / (f.ry + 18);
	return dx * dx + dy * dy <= 1;
}
