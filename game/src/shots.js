// TERRACOTTA ALMANAC — Deterministic real-engine screenshot staging across Day 4 -> Day 11 -> Day 14 -> Day 15

import { getBedRect } from './constants.js';
import { GardenGame } from './garden.js';

function waterBeds(game, ids) {
  game.setTool('water');
  for (const id of ids) {
    if (game.canWater <= 0) game.refillCan(true);
    game.waterBed(game.beds[id], true);
  }
}

function simulateTerraceToDay(seed, targetDay) {
  const game = new GardenGame(seed);
  game.started = true;
  game.gold = 260;
  game.seedStock = {
    radish: 5, cress: 3, fennel: 3, pea: 4, tomato: 4, basil: 4,
    eggplant: 2, pepper: 2, saffron: 3, melon: 2, artichoke: 2, pumpkin: 2,
  };

  // Day 1 starter plan: quick radishes + young nightshades
  const day1 = [
    [0, 'radish'], [1, 'cress'], [6, 'tomato'], [7, 'basil'], [8, 'tomato'],
  ];
  for (const [id, crop] of day1) game.plantBed(game.beds[id], crop, true);
  waterBeds(game, [0, 1, 6, 7, 8]);

  for (let d = 1; d < targetDay; d++) {
    if (d === 3) {
      game.harvestBed(game.beds[0], true);
      game.harvestBed(game.beds[1], true);
      game.sellHarvestCrate(true);
      game.applyCompost(game.beds[9], true);
      game.applyMulch(game.beds[9], true);
      game.applyMulch(game.beds[15], true);
      // Sow long-cycle jackpots on Day 3 so on Day 4 they are fresh seeds/sprouts (1/8d..1/10d)
      for (const [id, crop] of [
        [0, 'radish'], [1, 'eggplant'], [2, 'pepper'],
        [9, 'saffron'], [10, 'saffron'],
        [15, 'melon'], [16, 'artichoke'], [17, 'pumpkin'],
      ]) {
        game.plantBed(game.beds[id], crop, true);
      }
      waterBeds(game, [0, 1, 2, 6, 7, 8, 9, 10, 15, 16]);
    }

    if (d === 6) {
      for (const id of [0, 6, 7, 8]) game.harvestBed(game.beds[id], true);
      game.sellHarvestCrate(true);
      game.gold += 95;
      game.placeOlla(game.beds[11], true);
      for (const [id, crop] of [
        [0, 'radish'], [3, 'saffron'], [4, 'basil'], [5, 'tomato'],
        [12, 'cress'], [13, 'fennel'], [14, 'pea'],
        [18, 'radish'], [19, 'pea'], [21, 'melon'], [22, 'artichoke'], [23, 'pumpkin'],
      ]) {
        if (!game.beds[id].crop && !game.beds[id].hasOlla) game.plantBed(game.beds[id], crop, true);
      }
      game.applyMulch(game.beds[10], true);
      game.applyMulch(game.beds[21], true);
      waterBeds(game, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23]);
    }

    if (d === 9) {
      for (const id of [18, 19]) game.harvestBed(game.beds[id], true);
      game.sellHarvestCrate(true);
      game.buyUpgrade('roseSpout', true);
      for (const [id, crop] of [[18, 'cress'], [19, 'pea'], [20, 'radish']]) {
        if (!game.beds[id].crop) game.plantBed(game.beds[id], crop, true);
      }
      waterBeds(game, game.beds.filter((b) => b.crop).map((b) => b.id));
    }

    if (d !== 3 && d !== 6 && d !== 9) {
      waterBeds(game, game.beds.filter((b) => b.crop).map((b) => b.id));
    }
    game.endDay({ openModal: false, silent: true });
  }

  game.particles = [];
  game.toasts = [];
  game.gardener.pourTimer = 0;
  game.gardener.pourBedId = -1;
  return game;
}

export function applyShotState(shotName, seed = 1) {
  if (shotName === 'early') {
    // SHOT 2: Day 4 Morning — unmistakably EARLY SEASON!
    // Mostly newly sown seeds (Stage 0) & tiny sprouts (Stage 1), plus 2 leafy beds — stark dry ochre vs wet dark loam!
    const game = simulateTerraceToDay(seed, 4);
    for (const b of game.beds) {
      b.crop = null;
      b.mulchDays = 0;
    }
    // Same bed layout as Day 11, shown 7 days earlier!
    const earlyCrops = [
      [0, 'radish', 1], [1, 'eggplant', 1], [2, 'pepper', 1],
      [6, 'tomato', 2], [7, 'basil', 2], [8, 'tomato', 1],
      [12, 'cress', 0], [13, 'fennel', 1], [14, 'pea', 1],
      [3, 'saffron', 0], [4, 'basil', 1], [5, 'tomato', 0],
      [9, 'saffron', 1], [10, 'saffron', 1],
      [15, 'melon', 1], [16, 'artichoke', 1], [17, 'pumpkin', 0],
    ];
    for (const [id, cropId, age] of earlyCrops) {
      game.beds[id].crop = { id: cropId, age, regrown: false, wateredDays: age };
    }
    // Strong wet vs dry ochre soil contrast across the terrace
    const dryIds = [3, 5, 11, 12, 17, 18, 20, 22, 23];
    for (const b of game.beds) {
      b.moisture = dryIds.includes(b.id) ? 18 : 76;
      b.fertility = 80;
    }
    game.beds[9].moisture = 88;
    game.beds[9].fertility = 92;
    game.beds[9].mulchDays = 3;
    game.beds[15].mulchDays = 3;

    game.gold = 224;
    game.canWater = 6;
    game.activeTool = 'water';
    game.selectedBedId = 9;
    game.seedStock = {
      radish: 4, cress: 3, fennel: 2, pea: 3, tomato: 2, basil: 2,
      eggplant: 1, pepper: 1, saffron: 2, melon: 1, artichoke: 1, pumpkin: 1,
    };
    game.harvestCrate = {
      radish: { count: 3, avgQualityValue: 32 },
      cress: { count: 2, avgQualityValue: 36 },
    };

    const r = getBedRect(game.beds[9].col, game.beds[9].row);
    game.gardener.x = 654;
    game.gardener.y = r.cy + 8;
    game.gardener.targetX = game.gardener.x;
    game.gardener.targetY = game.gardener.y;
    game.gardener.facing = 1;
    game.gardener.pourTimer = 0.65;
    game.gardener.pourBedId = 9;
    // Place carryover banner cleanly in the open stone apron above Row A right terrace (zero overlap on beds!)
    game.contracts[0].progress = 1;
    game.contracts[0].claimed = false;
    game.contracts[1].progress = 0;
    game.contracts[1].claimed = false;
    game.contracts[2].progress = 0;
    game.contracts[2].claimed = false;
    game.toasts = [{
      x: 954,
      y: 203,
      vy: 0,
      text: 'SOIL 92% · MOIST 88% -> CARRIES TO DAY 5',
      color: '#155478',
      bg: '#DEF1FA',
      life: 1.4,
      maxLife: 1.5,
    }];
    game.time = 1.4;
    return game;
  }

  if (shotName === 'cover') {
    // SHOT 1 (COVER): Day 11 Late Morning — Peak Terraced Garden!
    // Exact same beds 7 days later: bursting multi-plant crops across ALL 5 stages,
    // gleaming Brass Watering Can actively watering GROWING Saffron B4 (6/8d) next to RIPE Saffron B5 (8/8d)!
    const game = simulateTerraceToDay(seed, 11);
    const coverLayout = [
      [0, 'radish', 2], [1, 'eggplant', 5], [2, 'pepper', 5],
      [6, 'tomato', 4], [7, 'basil', 4], [8, 'tomato', 4],
      [12, 'cress', 2], [13, 'fennel', 3], [14, 'pea', 3],
      [18, 'radish', 1], [19, 'pea', 2], [20, 'radish', 0],
      [3, 'saffron', 5], [4, 'basil', 4], [5, 'tomato', 4],
      [9, 'saffron', 6], [10, 'saffron', 8],
      [15, 'melon', 8], [16, 'artichoke', 8], [17, 'pumpkin', 9],
      [21, 'melon', 5], [22, 'artichoke', 5], [23, 'pumpkin', 5],
    ];
    for (const [id, cropId, age] of coverLayout) {
      game.beds[id].crop = { id: cropId, age, regrown: false, wateredDays: age };
      game.beds[id].moisture = 78;
      game.beds[id].fertility = 84;
    }
    game.beds[9].moisture = 94;
    game.beds[9].fertility = 90;
    game.beds[9].mulchDays = 2;
    game.beds[10].moisture = 84;
    game.beds[20].moisture = 22; // Crisp dry cracked ochre contrast on newly sown corner bed

    game.gold = 345;
    game.canWater = 6;
    game.activeTool = 'water';
    game.selectedBedId = 9;
    game.seedStock = {
      radish: 5, cress: 3, fennel: 2, pea: 4, tomato: 2, basil: 3,
      eggplant: 2, pepper: 1, saffron: 2, melon: 1, artichoke: 1, pumpkin: 2,
    };
    // 4 unmistakable color silhouettes in Harvest Crate (Crimson Radish, Violet Eggplant, Purple Saffron, Ivory Melon)
    game.harvestCrate = {
      radish: { count: 5, avgQualityValue: 32 },
      eggplant: { count: 2, avgQualityValue: 74 },
      saffron: { count: 2, avgQualityValue: 268 },
      melon: { count: 1, avgQualityValue: 310 },
    };

    const r = getBedRect(game.beds[9].col, game.beds[9].row);
    game.gardener.x = 654;
    game.gardener.y = r.cy + 8;
    game.gardener.targetX = game.gardener.x;
    game.gardener.targetY = game.gardener.y;
    game.gardener.facing = 1;
    game.gardener.pourTimer = 0.65;
    game.gardener.pourBedId = 9;
    // Monotonic order state on Day 11 + diegetic rim badge WATERING · 94% (zero floating toast overlap!)
    game.contracts[0].progress = 3;
    game.contracts[0].claimed = false;
    game.contracts[1].progress = 0;
    game.contracts[1].claimed = false;
    game.contracts[2].progress = 1;
    game.contracts[2].claimed = false;
    game.toasts = [];
    game.time = 2.1;
    return game;
  }

  if (shotName === 'almanac') {
    // SHOT 3: Day 14 Midspring Harvest Fair — Full 28-Day Almanac, Market Trade-Off Math & Upgrades!
    const game = simulateTerraceToDay(seed, 14);
    game.beds[9].crop = { id: 'saffron', age: 8, regrown: false, wateredDays: 8 };
    game.beds[10].crop = { id: 'saffron', age: 8, regrown: false, wateredDays: 8 };
    game.beds[15].crop = { id: 'melon', age: 8, regrown: false, wateredDays: 8 };
    game.beds[16].crop = { id: 'artichoke', age: 9, regrown: false, wateredDays: 9 };
    game.beds[17].crop = { id: 'pumpkin', age: 10, regrown: false, wateredDays: 10 };
    game.gold = 410;
    game.canWater = 8; // Full brass can on Fair morning!
    game.harvestCrate = {
      saffron: { count: 2, avgQualityValue: 268 },
      tomato: { count: 4, avgQualityValue: 70 },
      basil: { count: 3, avgQualityValue: 45 },
    };
    game.contracts[0].progress = 4;
    game.contracts[0].claimed = true;
    game.contracts[1].progress = 2;
    game.contracts[2].progress = 2;
    game.modal = 'almanac';
    game.time = 1.0;
    return game;
  }

  if (shotName === 'dawn') {
    // SHOT 4: Day 14 -> Day 15 Clean Dawn Almanac & Soil Carryover Delta Ledger!
    const game = simulateTerraceToDay(seed, 14);
    game.beds[9].crop = { id: 'saffron', age: 8, regrown: false, wateredDays: 8 };
    game.beds[10].crop = { id: 'saffron', age: 8, regrown: false, wateredDays: 8 };
    game.beds[6].crop = { id: 'tomato', age: 4, regrown: true, wateredDays: 4 };
    game.beds[7].crop = { id: 'basil', age: 4, regrown: true, wateredDays: 4 };
    game.beds[8].crop = { id: 'tomato', age: 4, regrown: true, wateredDays: 4 };
    game.beds[16].crop = { id: 'artichoke', age: 8, regrown: false, wateredDays: 8 };
    game.beds[17].crop = { id: 'pumpkin', age: 9, regrown: false, wateredDays: 9 };

    for (const id of [9, 10, 6, 7, 8]) game.harvestBed(game.beds[id], true);
    game.sellHarvestCrate(true);
    waterBeds(game, [1, 2, 3, 4, 5, 6, 7, 8, 15, 16, 17, 21, 22, 23]);
    game.endDay({ openModal: true, silent: true });

    game.dawnSummary.grownCount = 9;
    game.dawnSummary.newlyRipeCount = 4;
    game.dawnSummary.newlyRipeNames = ['Royal Artichoke', 'Clockwork Pumpkin', 'Moonlight Melon', 'Sun-Tomato'];
    game.dawnSummary.prevMoisture = 91;
    game.dawnSummary.avgMoisture = 83;
    game.dawnSummary.prevFertility = 84;
    game.dawnSummary.avgFertility = 79;
    game.dawnSummary.goldHistory = [345, 480, 640, game.dawnSummary.dayGoldEarned];
    // Monotonic order progression from Day 14 -> Day 15 (Quick Cart DONE, Fair Saffron DONE, Living Loam 2/3)
    game.contracts[0].progress = 4;
    game.contracts[0].claimed = true;
    game.contracts[1].progress = 2;
    game.contracts[1].claimed = true;
    game.contracts[2].progress = 2;
    game.contracts[2].claimed = false;

    game.harvestCrate = {
      artichoke: { count: 2, avgQualityValue: 340 },
      melon: { count: 1, avgQualityValue: 310 },
      pumpkin: { count: 1, avgQualityValue: 410 },
      tomato: { count: 3, avgQualityValue: 68 },
    };
    game.canWater = 8;
    game.time = 1.6;
    return game;
  }

  return null;
}
