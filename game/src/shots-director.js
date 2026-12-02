// TERRACOTTA ALMANAC — Deterministic Screenshot Staging Hooks (?shot=cover|dawn_choice|almanac|debrief)

import { getBedRect } from './terrace-layout.js';
import { getWagerForDay } from './almanac-wager.js';

function setBed(state, row, col, opts) {
  const b = state.beds[row * 6 + col];
  if (!b) return;
  b.moisture = opts.m ?? b.moisture;
  b.fertility = opts.f ?? b.fertility;
  b.mulchDays = opts.mulch ?? 0;
  b.composted = !!opts.compost;
  b.hasOlla = !!opts.olla;
  b.wateredToday = opts.m >= 65;
  b.crop = opts.crop ? { id: opts.crop, age: opts.age ?? 0, regrown: false, wateredDays: opts.age ?? 0 } : null;
}

function fillCrate(list) {
  const out = [];
  for (const [cropId, value, count] of list) for (let i = 0; i < count; i++) out.push({ cropId, value, fairApplied: false });
  return out;
}

export function applyShotStage(state, shotName) {
  if (!shotName) return false;

  if (shotName === 'cover') {
    Object.assign(state, { day: 13, mood: 'golden', gold: 385, canWater: 6, selectedTool: 'water', selectedSeed: 'saffron', selectedBedId: 3 });
    state.sluices = { west: true, east: false, cascade: true };
    state.upgrades.roseSpout = true;
    state.contracts[0].progress = 4; state.contracts[0].claimed = true;
    state.contracts[1].progress = 1; state.contracts[2].progress = 2;

    const layout = [
      [0, 0, { crop: 'radish', age: 2, m: 84, f: 86 }], [0, 1, { crop: 'basil', age: 4, m: 88, f: 88 }],
      [0, 2, { crop: 'tomato', age: 4, m: 90, f: 90, compost: true }], [0, 3, { crop: 'saffron', age: 6, m: 64, f: 92, mulch: 2 }],
      [0, 4, { crop: 'saffron', age: 8, m: 54, f: 90 }], [0, 5, { crop: 'artichoke', age: 9, m: 48, f: 86 }],
      [1, 0, { crop: 'fennel', age: 3, m: 82, f: 84 }], [1, 1, { crop: 'tomato', age: 4, m: 86, f: 88 }],
      [1, 2, { crop: 'pea', age: 2, m: 84, f: 92 }], [1, 3, { crop: 'eggplant', age: 5, m: 78, f: 84 }],
      [1, 4, { crop: 'pepper', age: 5, m: 60, f: 86 }], [1, 5, { olla: true, m: 100, f: 80 }],
      [2, 0, { crop: 'cress', age: 2, m: 86, f: 84 }], [2, 1, { crop: 'radish', age: 1, m: 80, f: 80 }],
      [2, 2, { crop: 'pea', age: 0, m: 44, f: 78 }], [2, 3, { crop: 'melon', age: 8, m: 94, f: 92, compost: true }],
      [2, 4, { crop: 'pumpkin', age: 7, m: 90, f: 88 }], [2, 5, { crop: 'pumpkin', age: 10, m: 92, f: 94, mulch: 2 }],
    ];
    for (const [r, c, o] of layout) setBed(state, r, c, o);
    state.seeds = { radish: 5, pea: 3, tomato: 2, basil: 3, saffron: 2, pumpkin: 2 };
    state.crate = fillCrate([['tomato', 84, 3], ['basil', 58, 2], ['saffron', 360, 2], ['radish', 38, 4]]);
    const tRect = getBedRect(3, 0);
    // Position gardener squarely on the central arched stone footbridge over the aqueduct!
    state.gardener = { x: 740, y: 248, tx: 740, ty: 248, facing: 1, action: 'water', actionTimer: 99, targetBedId: 3 };
    return true;
  }

  if (shotName === 'dawn_choice') {
    Object.assign(state, { day: 4, mood: 'dawn', gold: 215, canWater: 7, selectedTool: 'seed', selectedSeed: 'saffron', selectedBedId: 2 });
    state.sluices = { west: true, east: false, cascade: false };
    state.contracts[0].progress = 1;
    const layout = [
      [0, 0, { crop: 'radish', age: 1, m: 82, f: 86 }], [0, 1, { crop: 'cress', age: 1, m: 84, f: 84 }],
      [0, 2, { crop: 'tomato', age: 1, m: 86, f: 88, mulch: 3 }], [0, 3, { crop: 'saffron', age: 0, m: 24, f: 82 }],
      [0, 4, { m: 22, f: 80 }], [0, 5, { m: 19, f: 78 }],
      [1, 0, { crop: 'basil', age: 2, m: 80, f: 84 }], [1, 1, { crop: 'pea', age: 1, m: 78, f: 86 }],
      [1, 2, { crop: 'fennel', age: 0, m: 68, f: 82 }], [1, 3, { crop: 'saffron', age: 1, m: 26, f: 84 }],
      [1, 4, { crop: 'artichoke', age: 0, m: 23, f: 80 }], [1, 5, { m: 20, f: 76 }],
      [2, 0, { crop: 'radish', age: 0, m: 30, f: 78 }], [2, 1, { m: 25, f: 76 }],
      [2, 2, { m: 22, f: 78 }], [2, 3, { m: 21, f: 80 }], [2, 4, { m: 18, f: 76 }], [2, 5, { m: 20, f: 78 }],
    ];
    for (const [r, c, o] of layout) setBed(state, r, c, o);
    state.seeds = { radish: 4, pea: 3, tomato: 2, basil: 2, saffron: 2, pumpkin: 1 };
    state.crate = fillCrate([['radish', 32, 2]]);
    state.activeWager = getWagerForDay(4, []);
    // Stand squarely on the arched footbridge facing West T1-3
    state.gardener = { x: 740, y: 248, tx: 740, ty: 248, facing: -1, action: 'water', actionTimer: 99, targetBedId: 2 };
    return true;
  }

  if (shotName === 'almanac') {
    applyShotStage(state, 'cover');
    state.day = 14;
    state.gold = 430;
    state.crate = fillCrate([['saffron', 290, 2], ['tomato', 78, 3], ['basil', 52, 2], ['artichoke', 310, 1]]);
    state.modal = 'almanac';
    return true;
  }

  if (shotName === 'debrief') {
    applyShotStage(state, 'cover');
    Object.assign(state, { day: 15, mood: 'twilight', gold: 2485, modal: 'debrief' });
    // Align tier moistures with dry-aroma physics: T1=64% (West 76%, East 52% Dry-Aroma), T2=93%, T3=96% -> 84% avg
    for (const b of state.beds) {
      if (b.hasOlla) continue;
      if (b.row === 0) b.moisture = b.col < 3 ? 76 : 52;
      else if (b.row === 1) b.moisture = 93;
      else b.moisture = 96;
    }
    // Fresh Day 15 morning crate (Day 14 Fair haul already sold into 2,485g purse!)
    state.crate = fillCrate([['tomato', 82, 1], ['basil', 58, 1]]);
    state.scheduleEarnings = { quick: 345, steady: 680, jackpot: 1460 };
    state.dayHistory = [
      { day: 8, gold: 320, earned: 140, moist: 68, soil: 76 }, { day: 9, gold: 445, earned: 125, moist: 76, soil: 78 },
      { day: 10, gold: 590, earned: 195, moist: 74, soil: 79 }, { day: 11, gold: 710, earned: 165, moist: 71, soil: 80 },
      { day: 12, gold: 820, earned: 150, moist: 64, soil: 79 }, { day: 13, gold: 965, earned: 210, moist: 72, soil: 81 },
      { day: 14, gold: 2485, earned: 1690, moist: 84, soil: 88 },
    ];
    state.lastDebrief = {
      prevDay: 14, nextDay: 15, grownCount: 11, newlyRipeCount: 6,
      newlyRipeNames: ['Clockwork Pumpkin', 'Moonlight Melon', 'Saffron Crocus', 'Sun-Tomato'],
      stalledDryCount: 0, aqueductBeds: 12, ollaIrrigated: 4,
      moistBefore: 72, moistAfter: 84, soilBefore: 81, soilAfter: 88, earned: 1690, nextWeather: state.forecast[14],
    };
    return true;
  }
  return false;
}
