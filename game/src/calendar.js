// TERRACOTTA ALMANAC — 28-day season calendar, deterministic forecast, market fairs & strategic contracts

import { SEASON_DAYS } from './constants.js';

export const MARKET_EVENTS = [
  {
    day: 7,
    name: 'Herb & Root Market',
    short: 'ROOT FAIR',
    mult: 1.8,
    crops: ['radish', 'cress', 'fennel', 'basil'],
    banner: '1.8x Radish, Cress, Fennel & Basil',
  },
  {
    day: 14,
    name: 'Midspring Harvest Fair',
    short: 'HARVEST FAIR',
    mult: 2.2,
    crops: ['saffron', 'tomato', 'basil'],
    banner: '2.2x Saffron Crocus, Sun-Tomato & Basil',
  },
  {
    day: 21,
    name: 'Sun-King Feast',
    short: 'SUN FEAST',
    mult: 2.1,
    crops: ['melon', 'pepper', 'artichoke'],
    banner: '2.1x Moonlight Melon, Pepper & Artichoke',
  },
  {
    day: 28,
    name: 'Grand Frost Auction',
    short: 'FROST EVE',
    mult: 2.5,
    crops: ['pumpkin', 'saffron', 'artichoke'],
    banner: '2.5x Clockwork Pumpkin & Saffron — Final Day!',
  },
];

// Curated 28-day Mediterranean spring weather pattern (varied by seed slightly while keeping dramatic beats)
const BASE_WEATHER = [
  'sun', 'sun', 'rain', 'sun', 'sun', 'mist', 'sun',        // D1-D7  (Root Market D7)
  'sun', 'rain', 'sun', 'sun', 'heatwave', 'rain', 'sun',   // D8-D14 (Heat D12 -> Rain D13 -> Fair D14)
  'mist', 'sun', 'sun', 'heatwave', 'sun', 'rain', 'sun',   // D15-D21 (Sun Feast D21)
  'sun', 'mist', 'rain', 'heatwave', 'sun', 'mist', 'sun',  // D22-D28 (Frost Auction D28)
];

export function buildSeasonForecast(seed = 1) {
  const forecast = [];
  for (let d = 1; d <= SEASON_DAYS; d++) {
    let weather = BASE_WEATHER[d - 1];
    // Deterministic subtle variation for non-1 seeds while preserving key events (D12 heatwave, D13 rain, D14 fair)
    if (seed > 1 && d !== 12 && d !== 13 && d !== 14 && d !== 7 && d !== 21 && d !== 28) {
      const h = (d * 31 + seed * 17) % 11;
      if (h === 0) weather = 'rain';
      else if (h === 1) weather = 'mist';
    }
    const event = MARKET_EVENTS.find((e) => e.day === d) || null;
    forecast.push({ day: d, weather, event });
  }
  return forecast;
}

export function getActiveMarketEvent(day) {
  // Fair bonuses apply on the event day (and previews show upcoming)
  return MARKET_EVENTS.find((e) => e.day === day) || null;
}

export function getNextMarketEvent(day) {
  return MARKET_EVENTS.find((e) => e.day >= day) || MARKET_EVENTS[MARKET_EVENTS.length - 1];
}

export function getCropMarketMultiplier(day, cropId) {
  const ev = getActiveMarketEvent(day);
  if (ev && ev.crops.includes(cropId)) return ev.mult;
  return 1.0;
}

// Strategic Season Orders / Planting Dilemmas — force real choices between quick cash, fair jackpots, and soil stewardship
export function createSeasonContracts() {
  return [
    {
      id: 'early-cash',
      title: 'Quick Market Cart',
      strategy: 'QUICK TURNAROUND',
      deadline: 10,
      targetCrop: 'radish',
      targetCount: 4,
      rewardGold: 110,
      desc: 'Harvest 4 Crimson Radishes by Day 10 to fund an early Drip Olla or Rose Spout.',
      progress: 0,
      claimed: false,
    },
    {
      id: 'fair-saffron',
      title: 'Midspring Fair Reserve',
      strategy: 'SEASON JACKPOT',
      deadline: 14,
      targetCrop: 'saffron',
      targetCount: 2,
      rewardGold: 260,
      desc: 'Commit beds early: harvest 2 Saffron Crocus (8d) by Day 14 for the 2.2x Fair.',
      progress: 0,
      claimed: false,
    },
    {
      id: 'soil-steward',
      title: 'Living Loam Charter',
      strategy: 'SOIL STEWARDSHIP',
      deadline: 21,
      targetCrop: 'pea',
      targetCount: 3,
      rewardGold: 185,
      desc: 'Rotate 3 Nitrogen-fixing Snap Peas by Day 21 to keep terrace fertility above 80%.',
      progress: 0,
      claimed: false,
    },
  ];
}
