// TERRACOTTA ALMANAC — Core geometry, palette, tools, weather, and workshop upgrades

export const SEASON_DAYS = 28;
export const BED_COLS = 6;
export const BED_ROWS = 4;

export const PALETTE = {
  ink: '#231A14',
  inkSoft: '#4A3A2E',
  parchment: '#F7F0DF',
  parchmentDeep: '#EADDC2',
  limestone: '#E5D5B5',
  flagstone: '#D6BA8A',
  terracotta: '#C85A32',
  terracottaDark: '#993D1E',
  terracottaLight: '#E07B52',
  cedar: '#7E4A2D',
  cedarLight: '#A46640',
  soilDry: '#BA9060',
  soilMid: '#7A4E2F',
  soilWet: '#4D2F1C',
  soilRich: '#3D2314',
  water: '#36A3DC',
  waterLight: '#B6EBFF',
  brass: '#DFA43B',
  brassHighlight: '#FCE492',
  brassDark: '#8F6018',
  gold: '#D9961E',
  cypress: '#2D5238',
  cypressLight: '#497352',
  bougainvillea: '#C93B5F',
  bougainvilleaLight: '#EA6B8A',
  leaf: '#4E8C43',
  leafLight: '#82BD5C',
};

export const WEATHERS = {
  sun: { id: 'sun', label: 'Warm Sun', short: 'SUN', evap: 26, rainGain: 0, color: '#D98F1E', hint: 'Normal drying (-26% moist/night)' },
  rain: { id: 'rain', label: 'Spring Rain', short: 'RAIN', evap: 0, rainGain: 58, color: '#247EB3', hint: 'Auto-waters all beds (+58% moist)' },
  heatwave: { id: 'heatwave', label: 'Sirocco Heat', short: 'HEAT', evap: 50, rainGain: 0, color: '#C94127', hint: '2x drying (-50% moist) — mulch!' },
  mist: { id: 'mist', label: 'Coastal Mist', short: 'MIST', evap: 12, rainGain: 14, color: '#4B7D7D', hint: 'Gentle dew (+14% moist, low drying)' },
};

export const TOOLS = [
  { id: 'water', key: '1', name: 'Brass Can', desc: 'Water bed (+65% moist). Click fountain to refill.' },
  { id: 'seed', key: '2', name: 'Seed Dibber', desc: 'Sow selected heirloom seed into an empty bed.' },
  { id: 'harvest', key: '3', name: 'Harvest Sickle', desc: 'Reap ripe crops into the Harvest Crate.' },
  { id: 'compost', key: '4', name: 'Compost', cost: 14, desc: 'Rich humus (+34% soil fertility, clears fatigue).' },
  { id: 'mulch', key: '5', name: 'Straw Mulch', cost: 12, desc: 'Halves overnight moisture loss for 4 days.' },
  { id: 'olla', key: '6', name: 'Drip Olla', cost: 65, desc: 'Clay pot: auto-waters 4 neighbor beds each dawn.' },
];

export const UPGRADES = [
  { id: 'roseSpout', name: 'Copper Rose Spout', cost: 95, desc: 'Brass Can waters target bed + left & right neighbors at once.' },
  { id: 'deepTank', name: 'Hammered Can Tank', cost: 75, desc: 'Expands watering can capacity from 8 to 14 pours per refill.' },
  { id: 'pollinatorHive', name: 'Courtyard Bee Hive', cost: 120, desc: 'Bees boost all harvest sell values by +18% across the terrace.' },
  { id: 'shadePergola', name: 'Cedar Shade Pergola', cost: 110, desc: 'Cuts Heatwave moisture loss by 40% across every garden bed.' },
];

// Logical 1280x800 frame: beds shifted higher & larger so they dominate >72% of viewport with clean clearance above bottom dock
export const WORLD = {
  width: 1280,
  height: 800,
  wallBottom: 142,
  fountain: { x: 664, y: 176, rx: 64, ry: 31 },
  grid: {
    leftX: 230,
    rightX: 736,
    startY: 236,
    bedW: 124,
    bedH: 94,
    gapX: 16,
    gapY: 14,
  },
};

export function getBedRect(col, row) {
  const { leftX, rightX, startY, bedW, bedH, gapX, gapY } = WORLD.grid;
  const isRight = col >= 3;
  const localCol = isRight ? col - 3 : col;
  const x = (isRight ? rightX : leftX) + localCol * (bedW + gapX);
  const y = startY + row * (bedH + gapY);
  return { x, y, w: bedW, h: bedH, cx: x + bedW * 0.5, cy: y + bedH * 0.5 };
}
