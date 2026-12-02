// TERRACOTTA ALMANAC — Soil Moisture & Humus Microbiome Carry-Over Simulation

import { BED_COLS, BED_ROWS, TIER_META } from './terrace-layout.js';
import { CROPS, getAffinityBonus } from './crop-catalog.js';
import { evaluateCompanionBonuses, getOrthogonalNeighbors } from './companion-synergy.js';
import { computeAqueductFlow } from './terrace-aqueduct.js';
import { WEATHERS } from './weather-fronts.js';

export function createInitialBeds(rng) {
  const beds = [];
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      const base = row === 2 ? 62 : row === 1 ? 52 : 38;
      beds.push({ id: row * BED_COLS + col, col, row, label: `T${row + 1}-${col + 1}`, moisture: Math.round(base + rng() * 16), fertility: Math.round(74 + rng() * 14), mulchDays: 0, composted: false, hasOlla: false, lastFamily: null, fatigued: false, wateredToday: false, crop: null });
    }
  }
  return beds;
}

export function classifySoilState(bed) {
  if (bed.hasOlla) return { label: 'Drip Olla', tone: 'olla' };
  if (bed.mulchDays > 0) return { label: `Straw Mulch (${bed.mulchDays}d)`, tone: 'mulch' };
  if (bed.moisture >= 72 && bed.fertility >= 78) return { label: 'Rich Moist Humus', tone: 'rich' };
  if (bed.moisture >= 60) return { label: 'Dark Moist Loam', tone: 'wet' };
  return bed.moisture >= 34 ? { label: 'Warm Dry Loam', tone: 'mid' } : { label: 'Parched Sandy Loam', tone: 'dry' };
}

export function computeHarvestValue(beds, bed, marketMult, hasHive, wagerBonus = 0) {
  if (!bed.crop) return 0;
  const def = CROPS[bed.crop.id];
  let mult = marketMult || 1.0;
  if (bed.fertility >= 78) mult *= 1.25;
  else if (bed.fertility < 35) mult *= 0.8;
  mult *= 1 + evaluateCompanionBonuses(beds, bed).bonus;
  mult *= getAffinityBonus(bed.crop.id, bed.moisture).mult;
  if (hasHive) mult *= 1.18;
  if (wagerBonus && bed.crop.id === 'saffron') mult *= 1 + wagerBonus;
  return Math.round(def.sellBase * mult);
}

export function computeTerraceAverages(beds) {
  const act = beds.filter((b) => !b.hasOlla);
  const n = Math.max(1, act.length);
  return { moisture: Math.round(act.reduce((s, b) => s + b.moisture, 0) / n), fertility: Math.round(act.reduce((s, b) => s + b.fertility, 0) / n) };
}

export function simulateOvernightTerrace(beds, sluices, todayWxId, nextWxId, upgrades) {
  const before = computeTerraceAverages(beds);
  const todayW = WEATHERS[todayWxId] || WEATHERS.sun, nextW = WEATHERS[nextWxId] || WEATHERS.sun;
  const flow = computeAqueductFlow(sluices, upgrades);
  let grownCount = 0, newlyRipeCount = 0, stalledDryCount = 0, aqueductBeds = 0;
  const newlyRipeNames = [];

  for (const bed of beds) {
    if (!bed.crop) continue;
    const def = CROPS[bed.crop.id];
    const need = Math.max(12, def.waterNeed - (bed.crop.id === 'artichoke' ? 5 : 0));
    if (bed.crop.age < def.days) {
      if (bed.moisture >= need) {
        bed.crop.age = Math.min(def.days, bed.crop.age + 1);
        bed.crop.wateredDays = (bed.crop.wateredDays || 0) + 1;
        grownCount++;
        if (bed.crop.age >= def.days) { newlyRipeCount++; newlyRipeNames.push(def.short); }
      } else stalledDryCount++;
    }
  }

  for (const bed of beds) {
    let evap = Math.round(todayW.evap * (TIER_META[bed.row]?.evapMult || 1));
    if (todayWxId === 'heatwave' && upgrades.shadePergola) evap = Math.round(evap * 0.58);
    if (bed.mulchDays > 0) { evap = Math.round(evap * 0.5); bed.mulchDays--; }
    if (bed.crop) evap += 5;
    bed.moisture = Math.max(0, Math.min(100, bed.moisture - evap + nextW.rainGain));
    const aquaGain = flow.bedGain(bed);
    if (aquaGain > 0) { bed.moisture = Math.min(100, bed.moisture + aquaGain); aqueductBeds++; }
    if (!bed.crop && !bed.hasOlla) { bed.fertility = Math.min(100, bed.fertility + 5); bed.fatigued = false; }
    bed.wateredToday = nextW.rainGain >= 30 || aquaGain >= 25;
  }

  const ollaSet = new Set();
  for (const bed of beds) {
    if (!bed.hasOlla) continue;
    for (const nb of getOrthogonalNeighbors(beds, bed.col, bed.row)) {
      if (nb.hasOlla) continue;
      nb.moisture = Math.min(100, nb.moisture + 42);
      nb.wateredToday = true;
      ollaSet.add(nb.id);
    }
  }

  const after = computeTerraceAverages(beds);
  return { grownCount, newlyRipeCount, newlyRipeNames: [...new Set(newlyRipeNames)], stalledDryCount, aqueductBeds, ollaIrrigated: ollaSet.size, moistBefore: before.moisture, moistAfter: after.moisture, soilBefore: before.fertility, soilAfter: after.fertility };
}
