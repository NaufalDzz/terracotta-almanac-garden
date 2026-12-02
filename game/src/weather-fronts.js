// TERRACOTTA ALMANAC — 28-Day Weather Fronts, Season Fairs & Atmospheric Lighting Moods

import { SEASON_DAYS } from './terrace-layout.js';

export const WEATHERS = {
  sun: { id: 'sun', label: 'Warm Sun', short: 'SUN', evap: 24, rainGain: 0, color: '#D68918', hint: 'Normal drying (-24% moist)' },
  rain: { id: 'rain', label: 'Spring Rain', short: 'RAIN', evap: 0, rainGain: 56, color: '#1F7FB5', hint: 'Soaks all terraces (+56% moist)' },
  heatwave: { id: 'heatwave', label: 'Sirocco Heat', short: 'HEAT', evap: 48, rainGain: 0, color: '#C93D22', hint: '2x drying (-48% moist) — sluice or mulch!' },
  mist: { id: 'mist', label: 'Coastal Mist', short: 'MIST', evap: 11, rainGain: 16, color: '#39787B', hint: 'Cool sea dew (+16% moist)' },
};

export const MARKET_EVENTS = [
  { day: 7, name: 'Herb & Root Market', short: 'ROOT FAIR', mult: 1.8, crops: ['radish', 'cress', 'fennel', 'basil'], banner: '1.8x Radish, Cress, Fennel & Basil' },
  { day: 14, name: 'Midspring Harvest Fair', short: 'HARVEST FAIR', mult: 2.2, crops: ['saffron', 'tomato', 'basil'], banner: '2.2x Saffron Crocus, Sun-Tomato & Basil' },
  { day: 21, name: 'Sun-King Feast', short: 'SUN FEAST', mult: 2.1, crops: ['melon', 'pepper', 'artichoke'], banner: '2.1x Moonlight Melon, Pepper & Artichoke' },
  { day: 28, name: 'Grand Frost Auction', short: 'FROST EVE', mult: 2.5, crops: ['pumpkin', 'saffron', 'artichoke'], banner: '2.5x Clockwork Pumpkin & Saffron — Final Day!' },
];

const BASE_WEATHER = [
  'sun', 'sun', 'rain', 'sun', 'heatwave', 'mist', 'sun',
  'sun', 'rain', 'sun', 'rain', 'heatwave', 'sun', 'sun',
  'mist', 'sun', 'sun', 'heatwave', 'sun', 'rain', 'sun',
  'sun', 'mist', 'rain', 'heatwave', 'sun', 'mist', 'sun',
];

export function buildSeasonForecast(seed = 1) {
  const list = [];
  for (let d = 1; d <= SEASON_DAYS; d++) {
    let weather = BASE_WEATHER[d - 1];
    if (seed > 1 && ![4, 5, 7, 12, 13, 14, 21, 28].includes(d)) {
      const h = (d * 31 + seed * 17) % 11;
      if (h === 0) weather = 'rain';
      else if (h === 1) weather = 'mist';
    }
    list.push({ day: d, weather, event: MARKET_EVENTS.find((e) => e.day === d) || null });
  }
  return list;
}

export function getActiveMarketEvent(day) { return MARKET_EVENTS.find((e) => e.day === day) || null; }
export function getNextMarketEvent(day) { return MARKET_EVENTS.find((e) => e.day >= day) || MARKET_EVENTS[MARKET_EVENTS.length - 1]; }
export function getCropMarketMultiplier(day, cropId) { const ev = getActiveMarketEvent(day); return ev && ev.crops.includes(cropId) ? ev.mult : 1.0; }

export const MOOD_THEMES = {
  golden: { id: 'golden', skyTop: '#7EC4EA', skyBot: '#F7DFAC', tint: 'rgba(255,194,88,0.13)', sunbeams: 'rgba(255,232,148,0.14)', dawnMist: false, lanterns: false },
  dawn: { id: 'dawn', skyTop: '#4A6CA4', skyBot: '#E8A99B', tint: 'rgba(72,108,176,0.22)', sunbeams: 'rgba(244,186,170,0.12)', dawnMist: true, lanterns: false },
  twilight: { id: 'twilight', skyTop: '#1E2748', skyBot: '#8D4958', tint: 'rgba(22,18,52,0.36)', sunbeams: null, dawnMist: false, lanterns: true },
};
