// TERRACOTTA ALMANAC — Soil moisture & fertility carryover, companion adjacency, olla irrigation

import { BED_COLS, BED_ROWS, WEATHERS } from './constants.js';
import { CROPS } from './crops.js';

export function createInitialBeds(rng) {
  const beds = [];
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      beds.push({
        id: row * BED_COLS + col,
        col,
        row,
        label: `${String.fromCharCode(65 + row)}${col + 1}`,
        moisture: Math.round(48 + rng() * 18),
        fertility: Math.round(74 + rng() * 14),
        mulchDays: 0,
        hasOlla: false,
        lastFamily: null,
        fatigued: false,
        wateredToday: false,
        crop: null, // { id, age, regrown, wateredDays }
      });
    }
  }
  return beds;
}

export function getOrthogonalNeighbors(beds, col, row) {
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const out = [];
  for (const [dc, dr] of dirs) {
    const nc = col + dc;
    const nr = row + dr;
    // Do not cross the central flagstone aisle (between col 2 and col 3)
    if ((col <= 2 && nc >= 3) || (col >= 3 && nc <= 2)) continue;
    if (nc >= 0 && nc < BED_COLS && nr >= 0 && nr < BED_ROWS) {
      out.push(beds[nr * BED_COLS + nc]);
    }
  }
  return out;
}

export function evaluateCompanionBonuses(beds, bed) {
  if (!bed.crop) return { bonus: 0, labels: [] };
  const def = CROPS[bed.crop.id];
  const neighbors = getOrthogonalNeighbors(beds, bed.col, bed.row);
  let bonus = 0;
  const labels = [];
  let hasBasil = false;
  let hasFennel = false;
  let hasPea = false;

  for (const nb of neighbors) {
    if (!nb.crop) continue;
    const nDef = CROPS[nb.crop.id];
    if (nDef.companionRole === 'basil' && def.family === 'nightshade' && !hasBasil) {
      hasBasil = true;
      bonus += 0.25;
      labels.push('+25% Basil');
    }
    if (nDef.companionRole === 'aromatic' && nb.crop.id !== bed.crop.id && !hasFennel) {
      hasFennel = true;
      bonus += 0.15;
      labels.push('+15% Fennel');
    }
    if (nDef.family === 'legume' && def.family !== 'legume' && !hasPea) {
      hasPea = true;
      bonus += 0.10;
      labels.push('+10% Pea');
    }
  }
  return { bonus, labels };
}

export function computeHarvestValue(beds, bed, marketMult, hasHive) {
  if (!bed.crop) return 0;
  const def = CROPS[bed.crop.id];
  let mult = marketMult || 1.0;

  // Soil fertility quality modifier
  if (bed.fertility >= 75) mult *= 1.25;
  else if (bed.fertility < 35) mult *= 0.8;

  // Companion adjacency
  const { bonus } = evaluateCompanionBonuses(beds, bed);
  mult *= 1 + bonus;

  // Courtyard Bee Hive upgrade
  if (hasHive) mult *= 1.18;

  return Math.round(def.sellBase * mult);
}

export function simulateOvernightSoilAndGrowth(beds, todayWeatherId, nextWeatherId, upgrades) {
  const todayW = WEATHERS[todayWeatherId] || WEATHERS.sun;
  const nextW = WEATHERS[nextWeatherId] || WEATHERS.sun;

  let grownCount = 0;
  let newlyRipeCount = 0;
  let stalledDryCount = 0;
  let ollaIrrigated = 0;
  const newlyRipeNames = [];

  // Step 1: Grow crops based on moisture carried at the end of today
  for (const bed of beds) {
    if (bed.crop) {
      const def = CROPS[bed.crop.id];
      const wasRipe = bed.crop.age >= def.days;
      const effectiveNeed = Math.max(12, def.waterNeed - (bed.crop.id === 'artichoke' ? 6 : 0));
      if (!wasRipe) {
        if (bed.moisture >= effectiveNeed) {
          // Fertile soil (>85) occasionally accelerates slow crops slightly via moisture efficiency
          bed.crop.age = Math.min(def.days, bed.crop.age + 1);
          bed.crop.wateredDays = (bed.crop.wateredDays || 0) + 1;
          grownCount++;
          if (bed.crop.age >= def.days) {
            newlyRipeCount++;
            newlyRipeNames.push(def.short);
          }
        } else {
          stalledDryCount++;
        }
      }
    }
  }

  // Step 2: Carry moisture into the new dawn (evaporation + mulch + shade pergola + dawn rain)
  for (const bed of beds) {
    let evap = todayW.evap;
    if (todayWeatherId === 'heatwave' && upgrades.shadePergola) {
      evap = Math.round(evap * 0.6);
    }
    if (bed.mulchDays > 0) {
      evap = Math.round(evap * 0.5);
      bed.mulchDays = Math.max(0, bed.mulchDays - 1);
    }
    if (bed.crop) {
      evap += 6; // Plant transpiration
    }
    bed.moisture = Math.max(0, Math.min(100, bed.moisture - evap));

    // Dawn weather moisture gain (Rain or Mist)
    if (nextW.rainGain > 0) {
      bed.moisture = Math.min(100, bed.moisture + nextW.rainGain);
    }

    // Slight natural soil rest recovery on fallow beds
    if (!bed.crop && !bed.hasOlla) {
      bed.fertility = Math.min(100, bed.fertility + 4);
      bed.fatigued = false;
    }

    bed.wateredToday = nextW.rainGain >= 30;
  }

  // Step 3: Terracotta Drip Ollas irrigate orthogonal neighbors at dawn!
  const irrigatedSet = new Set();
  for (const bed of beds) {
    if (!bed.hasOlla) continue;
    const neighbors = getOrthogonalNeighbors(beds, bed.col, bed.row);
    for (const nb of neighbors) {
      if (nb.hasOlla) continue;
      nb.moisture = Math.min(100, nb.moisture + 46);
      nb.wateredToday = true;
      irrigatedSet.add(nb.id);
    }
  }
  ollaIrrigated = irrigatedSet.size;

  const activeBeds = beds.filter((b) => !b.hasOlla);
  const avgMoisture = Math.round(
    activeBeds.reduce((s, b) => s + b.moisture, 0) / Math.max(1, activeBeds.length),
  );
  const avgFertility = Math.round(
    activeBeds.reduce((s, b) => s + b.fertility, 0) / Math.max(1, activeBeds.length),
  );

  return {
    grownCount,
    newlyRipeCount,
    newlyRipeNames: [...new Set(newlyRipeNames)],
    stalledDryCount,
    ollaIrrigated,
    avgMoisture,
    avgFertility,
  };
}
