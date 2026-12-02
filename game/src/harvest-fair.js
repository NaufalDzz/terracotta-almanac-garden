// TERRACOTTA ALMANAC — Harvest Crate Ledger, Fair Multipliers, Contracts & Day-End Telemetry

import { SEASON_DAYS, WORLD } from './terrace-layout.js';
import { CROPS } from './crop-catalog.js';
import { simulateOvernightTerrace } from './soil-microbiome.js';
import { getCropMarketMultiplier } from './weather-fronts.js';
import { UPGRADES, claimSeasonContract } from './season-orders.js';
import { audio } from './audio-foley.js';

export function getCrateBreakdown(state) {
  const map = new Map();
  let baseTotal = 0;
  let total = 0;
  for (const item of state.crate) {
    const mMult = getCropMarketMultiplier(state.day, item.cropId);
    const val = item.fairApplied ? item.value : Math.round(item.value * mMult);
    baseTotal += item.fairApplied ? Math.round(item.value / Math.max(1, mMult)) : item.value;
    total += val;
    const cur = map.get(item.cropId) || { cropId: item.cropId, count: 0, total: 0, fair: mMult > 1 };
    cur.count++;
    cur.total += val;
    cur.fair = cur.fair || mMult > 1;
    map.set(item.cropId, cur);
  }
  return { rows: [...map.values()], total, baseTotal };
}

export function sellHarvestCrate(state) {
  if (!state.crate.length) return 0;
  const bd = getCrateBreakdown(state);
  for (const row of bd.rows) {
    const sch = CROPS[row.cropId]?.schedule || 'quick';
    state.scheduleEarnings[sch] = (state.scheduleEarnings[sch] || 0) + row.total;
  }
  state.gold += bd.total;
  state.dayGoldEarned += bd.total;
  state.totalGoldEarned += bd.total;
  state.crate = [];
  audio.playSell();
  state.spawnFloat(WORLD.spineX, 580, `CRATE SOLD +${bd.total}g!`, '#FFE87A');
  state.emit();
  return bd.total;
}

export function buyCourtyardUpgrade(state, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || state.upgrades[id] || state.gold < up.cost) return false;
  state.gold -= up.cost;
  state.upgrades[id] = true;
  audio.playSell();
  state.emit();
  return true;
}

export function claimOrderReward(state, id) {
  const c = claimSeasonContract(state, id);
  if (c) audio.playSell();
  state.emit();
  return !!c;
}

export function advanceGardenDay(state) {
  if (state.crate.length > 0) sellHarvestCrate(state);
  const todayW = state.getTodayForecast();
  const nextW = state.getTomorrowForecast();
  const sim = simulateOvernightTerrace(state.beds, state.sluices, todayW.weather, nextW.weather, state.upgrades);
  const prevDay = state.day;
  const earned = state.dayGoldEarned;
  state.dayGoldEarned = 0;

  if (state.day >= SEASON_DAYS) {
    state.lastDebrief = { ...sim, prevDay, nextDay: SEASON_DAYS, earned, nextWeather: nextW };
    state.mood = 'twilight';
    state.modal = 'seasonEnd';
    audio.playDawn();
    state.emit();
    return;
  }

  state.day++;
  state.canWater = state.canMax;
  state.dayHistory.push({ day: state.day, gold: state.gold, earned, moist: sim.moistAfter, soil: sim.soilAfter });
  state.lastDebrief = { ...sim, prevDay, nextDay: state.day, earned, nextWeather: state.getTodayForecast() };
  state.mood = [7, 14, 21].includes(prevDay) ? 'twilight' : 'golden';
  state.modal = 'debrief';
  audio.playDawn();
  state.emit();
}
