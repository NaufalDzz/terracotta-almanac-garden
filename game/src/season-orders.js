// TERRACOTTA ALMANAC — Season Orders & Courtyard Aqueduct Workshop Upgrades

export const UPGRADES = [
  { id: 'pressureWheel', name: 'Brass Pressure Wheel', cost: 90, tag: 'AQUEDUCT', desc: 'Run all 3 Sluice Gates simultaneously at 100% flow with zero pressure drop.' },
  { id: 'roseSpout', name: 'Copper Rose Spout', cost: 95, tag: 'WATERING', desc: 'Brass Can waters target bed + left & right terrace neighbors at once.' },
  { id: 'pollinatorHive', name: 'Courtyard Bee Hive', cost: 120, tag: 'YIELD', desc: 'Pollinating honeybees boost every harvest value by +18% across all 3 tiers.' },
  { id: 'shadePergola', name: 'Cedar Shade Pergola', cost: 110, tag: 'CLIMATE', desc: 'Cuts Sirocco Heatwave evaporation by 42% on every terraced bed.' },
];

export function createSeasonContracts() {
  return [
    { id: 'early-cash', title: 'Quick Market Cart', strategy: 'QUICK 2d', deadline: 10, targetCrop: 'radish', targetCount: 4, rewardGold: 115, desc: 'Harvest 4 Crimson Radishes by Day 10.', progress: 0, claimed: false },
    { id: 'fair-saffron', title: 'Midspring Saffron', strategy: 'JACKPOT 8d', deadline: 14, targetCrop: 'saffron', targetCount: 2, rewardGold: 270, desc: 'Harvest 2 Saffron Crocus by Day 14.', progress: 0, claimed: false },
    { id: 'soil-steward', title: 'Living Loam Charter', strategy: 'SOIL ROTATION', deadline: 21, targetCrop: 'pea', targetCount: 3, rewardGold: 195, desc: 'Rotate 3 Nitrogen Snap Peas by Day 21.', progress: 0, claimed: false },
  ];
}

export function recordContractHarvest(contracts, cropId, currentDay) {
  const done = [];
  for (const c of contracts) {
    if (!c.claimed && c.targetCrop === cropId && currentDay <= c.deadline) {
      c.progress = Math.min(c.targetCount, c.progress + 1);
      if (c.progress >= c.targetCount) done.push(c);
    }
  }
  return done;
}

export function claimSeasonContract(state, contractId) {
  const c = state.contracts.find((x) => x.id === contractId);
  if (!c || c.claimed || c.progress < c.targetCount) return null;
  c.claimed = true;
  state.gold += c.rewardGold;
  state.dayGoldEarned += c.rewardGold;
  state.totalGoldEarned += c.rewardGold;
  return c;
}
