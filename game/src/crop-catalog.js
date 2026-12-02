// TERRACOTTA ALMANAC — 12 Heirloom Crops across 3 Payout Schedules + Moisture Affinity

export const SCHEDULES = {
  quick: { id: 'quick', label: 'Quick Cash', badge: '2-3d', color: '#2F8242' },
  steady: { id: 'steady', label: 'Multi-Harvest', badge: '4d Regrow', color: '#C8562F' },
  jackpot: { id: 'jackpot', label: 'Fair Jackpot', badge: '8-10d', color: '#7A3BA1' },
};

export const CROPS = {
  radish: { id: 'radish', name: 'Crimson Radish', short: 'Radish', schedule: 'quick', family: 'root', seedCost: 10, sellBase: 28, days: 2, regrowDays: 0, waterNeed: 22, fertilityDrain: 11, affinity: 'balanced', color: '#D93B4E', accent: '#F7EFE2', leaf: '#488A3F', note: '2d cash turnaround for early tools.' },
  cress: { id: 'cress', name: 'Lemon Cress', short: 'Cress', schedule: 'quick', family: 'herb', seedCost: 12, sellBase: 32, days: 2, regrowDays: 0, waterNeed: 20, fertilityDrain: 7, affinity: 'balanced', companionRole: 'pollinator', color: '#E8C434', accent: '#9CD45B', leaf: '#5B9D47', note: '+12% pollinator boost to neighbor blooms.' },
  fennel: { id: 'fennel', name: 'Baby Fennel', short: 'Fennel', schedule: 'quick', family: 'aromatic', seedCost: 16, sellBase: 42, days: 3, regrowDays: 0, waterNeed: 22, fertilityDrain: 9, affinity: 'dry', companionRole: 'aromatic', color: '#8FC275', accent: '#F4E89F', leaf: '#50894D', note: 'Aromatic ward: +15% value to neighbors.' },
  pea: { id: 'pea', name: 'Snap Pea', short: 'Snap Pea', schedule: 'quick', family: 'legume', seedCost: 18, sellBase: 46, days: 3, regrowDays: 0, waterNeed: 25, fertilityDrain: -20, affinity: 'lush', companionRole: 'nitrogen', color: '#69BF4D', accent: '#DFF5A6', leaf: '#3A7C42', note: 'Restores +20% soil & +10% to neighbors.' },
  tomato: { id: 'tomato', name: 'Sun-Tomato', short: 'Tomato', schedule: 'steady', family: 'nightshade', seedCost: 30, sellBase: 52, days: 4, regrowDays: 2, waterNeed: 28, fertilityDrain: 13, affinity: 'lush', color: '#DF4029', accent: '#F79D26', leaf: '#3B783B', note: 'Regrows every 2d. Loves Basil (+25%).' },
  basil: { id: 'basil', name: 'Sweet Basil', short: 'Basil', schedule: 'steady', family: 'herb', seedCost: 24, sellBase: 38, days: 4, regrowDays: 2, waterNeed: 24, fertilityDrain: 9, affinity: 'lush', companionRole: 'basil', color: '#429447', accent: '#AEE079', leaf: '#2E7638', note: 'Regrows every 2d. +25% to Nightshades.' },
  eggplant: { id: 'eggplant', name: 'Violet Eggplant', short: 'Eggplant', schedule: 'steady', family: 'nightshade', seedCost: 36, sellBase: 62, days: 5, regrowDays: 2, waterNeed: 28, fertilityDrain: 15, affinity: 'lush', color: '#6A3280', accent: '#BA84D6', leaf: '#3D6D46', note: 'High-margin T2 regrowing nightshade.' },
  pepper: { id: 'pepper', name: 'Golden Pepper', short: 'Pepper', schedule: 'steady', family: 'nightshade', seedCost: 40, sellBase: 68, days: 5, regrowDays: 2, waterNeed: 24, fertilityDrain: 14, affinity: 'dry', color: '#F2A922', accent: '#FFE680', leaf: '#41803F', note: 'Sun-loving regrower; +20% dry aroma.' },
  saffron: { id: 'saffron', name: 'Saffron Crocus', short: 'Saffron', schedule: 'jackpot', family: 'bulb', seedCost: 65, sellBase: 225, days: 8, regrowDays: 0, waterNeed: 20, fertilityDrain: 18, affinity: 'dry', companionRole: 'saffron', color: '#9150C9', accent: '#EA3B20', leaf: '#4B7B4C', note: 'Shut East Sluice for +20% Dry Aroma!' },
  melon: { id: 'melon', name: 'Moonlight Melon', short: 'Melon', schedule: 'jackpot', family: 'vine', seedCost: 75, sellBase: 260, days: 8, regrowDays: 0, waterNeed: 34, fertilityDrain: 22, affinity: 'lush', color: '#E3D598', accent: '#7FB46B', leaf: '#3B7847', note: 'Floods T3 Basin for +15% Lush Bonus.' },
  artichoke: { id: 'artichoke', name: 'Royal Artichoke', short: 'Artichoke', schedule: 'jackpot', family: 'thistle', seedCost: 85, sellBase: 295, days: 9, regrowDays: 0, waterNeed: 18, fertilityDrain: 20, affinity: 'dry', color: '#61935E', accent: '#9E5AA8', leaf: '#466C48', note: 'Drought-hardy Sun Crest crown.' },
  pumpkin: { id: 'pumpkin', name: 'Clockwork Pumpkin', short: 'Pumpkin', schedule: 'jackpot', family: 'gourd', seedCost: 95, sellBase: 360, days: 10, regrowDays: 0, waterNeed: 32, fertilityDrain: 24, affinity: 'lush', color: '#E57020', accent: '#F7B748', leaf: '#396C39', note: 'Day 28 Frost Auction 2.5x crown jewel!' },
};

export const CROP_ORDER = Object.keys(CROPS);
export const STAGE_NAMES = ['Sown Seed', 'Sprout', 'Leafy', 'Budding', 'Ripe!'];

export function getCropStage(cropId, ageDays) {
  const def = CROPS[cropId];
  if (!def) return 0;
  if (ageDays >= def.days) return 4;
  if (ageDays <= 0) return 0;
  const r = ageDays / def.days;
  return r < 0.34 ? 1 : r < 0.67 ? 2 : 3;
}

export function getAffinityBonus(cropId, moisture) {
  const def = CROPS[cropId];
  if (!def) return { mult: 1, tag: null };
  if (def.affinity === 'dry') {
    if (moisture >= 34 && moisture <= 68) return { mult: 1.2, tag: 'Dry Aroma +20%' };
    if (moisture >= 92) return { mult: 0.88, tag: 'Over-Flooded -12%' };
  }
  if (def.affinity === 'lush' && moisture >= 72) return { mult: 1.15, tag: 'Aqueduct Lush +15%' };
  return { mult: 1, tag: null };
}
