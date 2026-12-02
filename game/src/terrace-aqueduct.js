// TERRACOTTA ALMANAC — Gravity-Fed 3-Tier Aqueduct Water Routing & Interactive Brass Sluice Gates

import { WORLD } from './terrace-layout.js';

export const SLUICE_GATES = [
  { id: 'west', key: 'Z', label: 'WEST SLUICE', short: 'WEST', x: 640, y: WORLD.trenchY, r: 22, openHint: '+34% West Moist', shutHint: 'Dry Loam' },
  { id: 'east', key: 'X', label: 'EAST SLUICE', short: 'EAST', x: 840, y: WORLD.trenchY, r: 22, openHint: '+34% East Moist', shutHint: 'Dry Aroma Zone' },
  { id: 'cascade', key: 'V', label: 'CASCADE VALVE', short: 'BASIN', x: WORLD.spineX, y: WORLD.walls[0].yTop + 18, r: 22, openHint: '+40% T3 Basin', shutHint: 'Basin Conserved' },
];

export function createInitialSluices() {
  return { west: true, east: false, cascade: true };
}

export function getSluiceAtPoint(px, py) {
  for (const g of SLUICE_GATES) {
    const dx = px - g.x, dy = py - g.y;
    if (dx * dx + dy * dy <= (g.r + 14) * (g.r + 14)) return g;
  }
  return null;
}

export function getSluiceByKey(key) {
  const up = key.toUpperCase();
  return SLUICE_GATES.find((g) => g.key === up) || null;
}

export function getSluiceBadgeText(gate, isOpen) {
  return `${gate.short} [${gate.key}] · ${isOpen ? 'OPEN' : 'SHUT'}`;
}

export function computeAqueductFlow(sluices, upgrades = {}) {
  const openCount = (sluices.west ? 1 : 0) + (sluices.east ? 1 : 0) + (sluices.cascade ? 1 : 0);
  const fullPressure = upgrades.pressureWheel || openCount <= 2;
  const pressure = openCount === 0 ? 0 : fullPressure ? 1.0 : 0.72;
  const westFlow = sluices.west ? pressure : 0;
  const eastFlow = sluices.east ? pressure : 0;
  const cascadeFlow = sluices.cascade ? pressure : 0;

  return {
    openCount, fullPressure, pressure, westFlow, eastFlow, cascadeFlow,
    bedGain(bed) {
      if (bed.hasOlla) return 0;
      const isWest = bed.col < 3;
      if (bed.row === 0) return Math.round(34 * (isWest ? westFlow : eastFlow));
      if (bed.row === 1) return Math.round(30 * (isWest ? westFlow : eastFlow) + 14 * cascadeFlow);
      return Math.round(40 * cascadeFlow + 10 * (isWest ? westFlow : eastFlow));
    },
  };
}

export function applySluiceFlush(beds, gateId, opened, upgrades) {
  if (!opened) return [];
  const affected = [];
  const pulse = upgrades.pressureWheel ? 28 : 22;
  for (const bed of beds) {
    if (bed.hasOlla) continue;
    const isWest = bed.col < 3;
    const hit = (gateId === 'west' && isWest && bed.row <= 1) || (gateId === 'east' && !isWest && bed.row <= 1) || (gateId === 'cascade' && bed.row === 2);
    if (hit) {
      const before = bed.moisture;
      bed.moisture = Math.min(100, bed.moisture + pulse);
      if (bed.moisture > before) {
        bed.wateredToday = true;
        affected.push({ bed, delta: bed.moisture - before });
      }
    }
  }
  return affected;
}

export function getAqueductSummary(sluices, upgrades) {
  const flow = computeAqueductFlow(sluices, upgrades);
  const active = [];
  if (sluices.west) active.push('WEST');
  if (sluices.east) active.push('EAST');
  if (sluices.cascade) active.push('BASIN');
  return { activeText: active.length ? active.join(' + ') : 'ALL SHUT', pressurePct: Math.round(flow.pressure * 100), splitPenalty: !flow.fullPressure && flow.openCount === 3 };
}
