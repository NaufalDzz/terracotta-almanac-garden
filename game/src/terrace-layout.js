// TERRACOTTA ALMANAC — 3-Tier Stepped Courtyard Geometry, Distinct Tier Palettes & Tools

export const SEASON_DAYS = 28;
export const BED_COLS = 6;
export const BED_ROWS = 3;

export const TIER_META = [
  { row: 0, id: 'crest', name: 'Sun Crest Terrace', short: 'T1 CREST', elev: 'HIGH · DRY AROMA', evapMult: 1.12, color: '#EAD8B2', tile: '#DFC798' },
  { row: 1, id: 'aqueduct', name: 'Aqueduct Terrace', short: 'T2 AQUEDUCT', elev: 'MID · TERRACOTTA', evapMult: 1.0, color: '#D6AF84', tile: '#C79B6E' },
  { row: 2, id: 'basin', name: 'Basin Loam Terrace', short: 'T3 BASIN', elev: 'LOW · MOSSY BASIN', evapMult: 0.84, color: '#B7BE9D', tile: '#A5AE8B' },
];

export const PALETTE = {
  ink: '#221812', inkSoft: '#4E3B2E', parchment: '#F9F2E2', parchmentDeep: '#EADBC0',
  limestone: '#E8D8B8', limestoneShade: '#BAA47E', terracotta: '#C8562F', terracottaDark: '#96381A',
  terracottaLight: '#E37A50', cedar: '#7A4628', cedarLight: '#A8673E', soilDry: '#C9A06C',
  soilMid: '#855635', soilWet: '#4B2D1B', soilRich: '#361E11', soilMulch: '#D9AE56',
  aquaDeep: '#1A86B0', aquaBright: '#3EC4E3', aquaFoam: '#DCFCFF', brass: '#DFA234',
  brassHi: '#FDE89A', brassDark: '#875714', gold: '#E3A01E', cypress: '#2A4F36',
  cypressLight: '#497852', bougainvillea: '#C9385E', bougainvilleaLight: '#EE7190',
  leaf: '#488A3F', leafLight: '#82C258',
};

export const TOOLS = [
  { id: 'water', key: '1', name: 'Brass Can', desc: 'Water bed (+60% moist). Click Fountain [F] to refill.' },
  { id: 'seed', key: '2', name: 'Dibber', desc: 'Sow selected heirloom seed into an empty bed.' },
  { id: 'harvest', key: '3', name: 'Sickle', desc: 'Reap ripe crops into the Harvest Crate.' },
  { id: 'compost', key: '4', name: 'Compost', cost: 14, desc: 'Rich humus (+35% soil fertility, clears fatigue).' },
  { id: 'mulch', key: '5', name: 'Mulch', cost: 12, desc: 'Golden straw: halves evaporation for 4 days.' },
  { id: 'olla', key: '6', name: 'Drip Olla', cost: 65, desc: 'Clay pot: seeps +42% moist to neighbor beds each dawn.' },
];

export const WORLD = {
  width: 1280, height: 800, wallBottom: 116, spineX: 740,
  fountain: { x: 740, y: 144, rx: 60, ry: 23 }, trenchY: 176,
  walls: [{ yTop: 308, yBot: 344, rillY: 316 }, { yTop: 470, yBot: 506, rillY: 478 }],
  tiers: [
    { row: 0, floorTop: 182, floorBot: 308, bedY: 200 },
    { row: 1, floorTop: 344, floorBot: 470, bedY: 362 },
    { row: 2, floorTop: 506, floorBot: 702, bedY: 524 },
  ],
  grid: { leftX: 224, rightX: 794, bedW: 144, bedH: 96, gapX: 14 },
};

export function getBedRect(col, row) {
  const { leftX, rightX, bedW, bedH, gapX } = WORLD.grid;
  const isRight = col >= 3;
  const x = (isRight ? rightX : leftX) + (isRight ? col - 3 : col) * (bedW + gapX);
  const y = WORLD.tiers[row].bedY;
  return { x, y, w: bedW, h: bedH, cx: x + bedW * 0.5, cy: y + bedH * 0.5, wing: isRight ? 'east' : 'west' };
}

export function getBedAtPoint(px, py) {
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      const r = getBedRect(col, row);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return row * BED_COLS + col;
    }
  }
  return -1;
}

export function isPointInFountain(px, py) {
  const f = WORLD.fountain;
  const dx = (px - f.x) / (f.rx + 18);
  const dy = (py - f.y) / (f.ry + 18);
  return dx * dx + dy * dy <= 1;
}
