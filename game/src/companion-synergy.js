// TERRACOTTA ALMANAC — 6 Companion Planting Synergies & Spatial Golden Arc Pairs

import { BED_COLS, BED_ROWS } from './terrace-layout.js';
import { CROPS } from './crop-catalog.js';

export const SYNERGY_RULES = [
  { id: 'basil-nightshade', pair: 'Basil + Nightshade', bonus: '+25%', desc: 'Sweet Basil boosts adjacent Tomato, Eggplant & Pepper value.' },
  { id: 'fennel-aromatic', pair: 'Fennel + Neighbor', bonus: '+15%', desc: 'Aromatic Fennel wards pests on all orthogonal terrace neighbors.' },
  { id: 'pea-nitrogen', pair: 'Snap Pea + Feeder', bonus: '+10% & Soil', desc: 'Legume nodules boost neighbor vigor & restore +20% loam.' },
  { id: 'cress-pollinator', pair: 'Cress + Blossom', bonus: '+12%', desc: 'Lemon Cress flowers draw bees to Saffron, Melon & Pumpkin.' },
  { id: 'dry-aroma', pair: 'Shut Sluice + Dry Crop', bonus: '+20%', desc: 'Saffron, Artichoke & Pepper concentrate oils at 34-68% moist.' },
  { id: 'basin-lush', pair: 'Open Cascade + Vine', bonus: '+15%', desc: 'Melon, Pumpkin & Tomato swell in >72% irrigated Basin loam.' },
];

export function getOrthogonalNeighbors(beds, col, row) {
  const out = [];
  for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nc = col + dc;
    const nr = row + dr;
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
  const seen = new Set();

  for (const nb of neighbors) {
    if (!nb.crop) continue;
    const nDef = CROPS[nb.crop.id];
    if (nDef.companionRole === 'basil' && def.family === 'nightshade' && !seen.has('basil')) {
      seen.add('basil');
      bonus += 0.25;
      labels.push('+25% Basil');
    }
    if (nDef.companionRole === 'aromatic' && nb.crop.id !== bed.crop.id && !seen.has('fennel')) {
      seen.add('fennel');
      bonus += 0.15;
      labels.push('+15% Fennel');
    }
    if (nDef.companionRole === 'nitrogen' && def.family !== 'legume' && !seen.has('pea')) {
      seen.add('pea');
      bonus += 0.10;
      labels.push('+10% Pea');
    }
    if (nDef.companionRole === 'pollinator' && def.schedule === 'jackpot' && !seen.has('cress')) {
      seen.add('cress');
      bonus += 0.12;
      labels.push('+12% Cress');
    }
  }
  return { bonus, labels };
}

export function collectActiveSynergyArcs(beds) {
  const arcs = [];
  const keys = new Set();
  for (const bed of beds) {
    if (!bed.crop) continue;
    const def = CROPS[bed.crop.id];
    for (const nb of getOrthogonalNeighbors(beds, bed.col, bed.row)) {
      if (!nb.crop) continue;
      const nDef = CROPS[nb.crop.id];
      const pairKey = bed.id < nb.id ? `${bed.id}-${nb.id}` : `${nb.id}-${bed.id}`;
      if (keys.has(pairKey)) continue;

      if (def.companionRole === 'basil' && nDef.family === 'nightshade') {
        keys.add(pairKey);
        arcs.push({ from: bed, to: nb, tag: 'BASIL+TOMATO +25%', short: '+25%', color: '#F7C948', priority: 3 });
      } else if (def.companionRole === 'aromatic' && nb.crop.id !== bed.crop.id) {
        keys.add(pairKey);
        arcs.push({ from: bed, to: nb, tag: 'FENNEL WARD +15%', short: '+15%', color: '#A9E86B', priority: 2 });
      } else if (def.companionRole === 'nitrogen' && nDef.family !== 'legume') {
        keys.add(pairKey);
        arcs.push({ from: bed, to: nb, tag: 'PEA +SOIL', short: '+10%', color: '#7EE88B', priority: 1 });
      } else if (def.companionRole === 'pollinator' && nDef.schedule === 'jackpot') {
        keys.add(pairKey);
        arcs.push({ from: bed, to: nb, tag: 'POLLINATOR +12%', short: '+12%', color: '#FFD966', priority: 2 });
      }
    }
  }
  const unique = [];
  const seenTag = new Set();
  for (const a of arcs.sort((x, y) => y.priority - x.priority)) {
    const isHoriz = a.from.row === a.to.row;
    if (!isHoriz && seenTag.has(a.tag)) continue;
    seenTag.add(a.tag);
    unique.push(a);
  }
  return unique;
}
