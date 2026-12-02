// TERRACOTTA ALMANAC — Central Playable Garden State & Tactile Action Controller

import { WORLD, getBedRect } from './terrace-layout.js';
import { CROPS, CROP_ORDER, getCropStage } from './crop-catalog.js';
import { SLUICE_GATES, createInitialSluices, applySluiceFlush } from './terrace-aqueduct.js';
import { getOrthogonalNeighbors } from './companion-synergy.js';
import { createInitialBeds, computeHarvestValue } from './soil-microbiome.js';
import { buildSeasonForecast, getCropMarketMultiplier } from './weather-fronts.js';
import { getWagerForDay, applyWagerChoice } from './almanac-wager.js';
import { createSeasonContracts, recordContractHarvest } from './season-orders.js';
import { getCrateBreakdown, sellHarvestCrate, buyCourtyardUpgrade, claimOrderReward, advanceGardenDay } from './harvest-fair.js';
import { audio } from './audio-foley.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class GardenState {
  constructor(seed = 1) {
    Object.assign(this, {
      seed, rng: mulberry32(seed * 7919 + 41), day: 1, gold: 165, totalGoldEarned: 165,
      dayGoldEarned: 0, totalHarvests: 0, canWater: 8, canMax: 8, selectedTool: 'water',
      selectedSeed: 'radish', seedFilter: 'mix', selectedBedId: 4, hoverBedId: -1, hoverSluiceId: null,
      mood: 'golden', modal: null, activeWager: null, resolvedWagers: [], saffronWagerBonus: 0,
      forecast: buildSeasonForecast(seed), sluices: createInitialSluices(),
      upgrades: { pressureWheel: false, roseSpout: false, pollinatorHive: false, shadePergola: false },
      contracts: createSeasonContracts(), seeds: { radish: 4, cress: 2, fennel: 2, pea: 2, tomato: 2, basil: 2, saffron: 1 },
      crate: [], scheduleEarnings: { quick: 185, steady: 240, jackpot: 0 },
      dayHistory: [{ day: 1, gold: 165, earned: 0, moist: 56, soil: 82 }], lastDebrief: null,
      gardener: { x: 740, y: 248, tx: 740, ty: 248, facing: 1, action: 'idle', actionTimer: 0, targetBedId: -1 },
      particles: [], floats: [], onChange: null,
    });
    this.beds = createInitialBeds(this.rng);
  }

  emit() { if (this.onChange) this.onChange(); }
  getTodayForecast() { return this.forecast[Math.min(this.day - 1, this.forecast.length - 1)]; }
  getTomorrowForecast() { return this.forecast[Math.min(this.day, this.forecast.length - 1)]; }
  getCrateBreakdown() { return getCrateBreakdown(this); }
  sellCrate() { return sellHarvestCrate(this); }
  buyUpgrade(id) { return buyCourtyardUpgrade(this, id); }
  claimContract(id) { return claimOrderReward(this, id); }
  endDay() { return advanceGardenDay(this); }
  spawnFloat(x, y, text, color = '#FFF6D6') { this.floats.push({ x, y, text, color, life: 1.5, maxLife: 1.5 }); }

  spawnBurst(x, y, kind, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.9 + (Math.PI * 0.8 * i) / Math.max(1, count - 1) + (this.rng() - 0.5) * 0.3;
      const spd = 45 + this.rng() * 85;
      this.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 35, kind, life: 0.45 + this.rng() * 0.35, maxLife: 0.8, size: 3 + this.rng() * 3.5 });
    }
  }

  moveGardener(tx, ty, action = 'idle', targetBedId = -1, duration = 0.65) {
    Object.assign(this.gardener, { tx, ty, facing: tx >= this.gardener.x ? 1 : -1, action, actionTimer: duration, targetBedId });
  }

  toggleSluice(gateId) {
    const gate = SLUICE_GATES.find((g) => g.id === gateId);
    if (!gate) return false;
    const next = !this.sluices[gateId];
    this.sluices[gateId] = next;
    this.moveGardener(gate.x, gate.y + 24, 'sluice', -1, 0.55);
    const affected = applySluiceFlush(this.beds, gateId, next, this.upgrades);
    audio.playSluice(next);
    this.spawnBurst(gate.x, gate.y + 8, 'water', next ? 16 : 6);
    this.spawnFloat(gate.x, gate.y - 20, next ? `${gate.short} OPEN! +MOIST` : `${gate.short} SHUT`, next ? '#7CEBFF' : '#FFE499');
    for (const a of affected.slice(0, 3)) { const r = getBedRect(a.bed.col, a.bed.row); this.spawnBurst(r.cx, r.cy, 'water', 6); }
    this.emit();
    return true;
  }

  refillCan() {
    this.canWater = this.canMax;
    const f = WORLD.fountain;
    this.moveGardener(f.x - 42, f.y + 22, 'refill', -1, 0.55);
    audio.playRefill();
    this.spawnBurst(f.x, f.y, 'water', 14);
    this.spawnFloat(f.x, f.y - 24, `CAN FULL ${this.canMax}/${this.canMax}`, '#8CEBFF');
    this.emit();
  }

  interactWithBed(bedId) {
    const bed = this.beds[bedId];
    if (!bed) return;
    this.selectedBedId = bedId;
    const rect = getBedRect(bed.col, bed.row);
    const gx = bed.col < 3 ? rect.x + rect.w + 18 : rect.x - 18, gy = rect.cy + 8;
    if (bed.crop && getCropStage(bed.crop.id, bed.crop.age) === 4 && ['water', 'seed', 'harvest'].includes(this.selectedTool)) return this.harvestBed(bed, rect, gx, gy);
    const acts = { water: () => this.waterBed(bed, rect, gx, gy), seed: () => this.plantBed(bed, rect, gx, gy), harvest: () => this.harvestBed(bed, rect, gx, gy), compost: () => this.applySoilTool(bed, rect, gx, gy, 'compost', 14), mulch: () => this.applySoilTool(bed, rect, gx, gy, 'mulch', 12), olla: () => this.placeOlla(bed, rect, gx, gy) };
    if (acts[this.selectedTool]) acts[this.selectedTool]();
  }

  waterBed(bed, rect, gx, gy) {
    if (bed.hasOlla) return this.emit();
    if (this.canWater <= 0) { audio.playError(); this.spawnFloat(rect.cx, rect.y - 8, 'REFILL AT FOUNTAIN [F]', '#FFAE88'); return this.emit(); }
    this.canWater--;
    const targets = [bed];
    if (this.upgrades.roseSpout) for (const nb of getOrthogonalNeighbors(this.beds, bed.col, bed.row)) if (nb.row === bed.row && !nb.hasOlla) targets.push(nb);
    for (const t of targets) { t.moisture = Math.min(100, t.moisture + 60); t.wateredToday = true; const tr = getBedRect(t.col, t.row); this.spawnBurst(tr.cx, tr.cy, 'water', 10); }
    this.moveGardener(gx, gy, 'water', bed.id, 0.85);
    audio.playWater();
    this.spawnFloat(rect.cx, rect.y - 8, `+60% MOIST (${bed.moisture}%)`, '#8CEBFF');
    this.emit();
  }

  plantBed(bed, rect, gx, gy) {
    if (bed.hasOlla || bed.crop) { audio.playError(); return this.emit(); }
    const def = CROPS[this.selectedSeed];
    if (!def) return;
    if ((this.seeds[def.id] || 0) <= 0) {
      if (this.gold < def.seedCost) { audio.playError(); this.spawnFloat(rect.cx, rect.y - 8, `NEED ${def.seedCost}g`, '#FFAE88'); return this.emit(); }
      this.gold -= def.seedCost;
    } else this.seeds[def.id]--;
    bed.fatigued = bed.lastFamily === def.family && def.family !== 'legume';
    if (bed.fatigued) bed.fertility = Math.max(18, bed.fertility - 12);
    bed.crop = { id: def.id, age: 0, regrown: false, wateredDays: 0 };
    this.moveGardener(gx, gy, 'plant', bed.id, 0.5);
    audio.playPlant();
    this.spawnBurst(rect.cx, rect.cy, 'soil', 9);
    this.spawnFloat(rect.cx, rect.y - 8, `SOWED ${def.short.toUpperCase()}`, '#D9F7B0');
    this.emit();
  }

  harvestBed(bed, rect, gx, gy) {
    if (!bed.crop || getCropStage(bed.crop.id, bed.crop.age) < 4) { audio.playError(); return this.emit(); }
    const def = CROPS[bed.crop.id], mMult = getCropMarketMultiplier(this.day, def.id);
    const val = computeHarvestValue(this.beds, bed, mMult, this.upgrades.pollinatorHive, this.saffronWagerBonus);
    this.crate.push({ cropId: def.id, value: val, fairApplied: mMult > 1 });
    this.totalHarvests++;
    bed.lastFamily = def.family;
    bed.fertility = Math.max(15, Math.min(100, bed.fertility - def.fertilityDrain));
    if (def.regrowDays > 0) { bed.crop.age = Math.max(1, def.days - def.regrowDays); bed.crop.regrown = true; }
    else bed.crop = null;
    recordContractHarvest(this.contracts, def.id, this.day);
    this.moveGardener(gx, gy, 'harvest', bed.id, 0.55);
    audio.playHarvest();
    this.spawnBurst(rect.cx, rect.cy, 'gold', 14);
    this.spawnFloat(rect.cx, rect.y - 10, `+${def.short.toUpperCase()} (${val}g)`, '#FFE87A');
    this.emit();
  }

  applySoilTool(bed, rect, gx, gy, kind, cost) {
    if (bed.hasOlla || this.gold < cost) { audio.playError(); return this.emit(); }
    this.gold -= cost;
    if (kind === 'compost') { bed.fertility = Math.min(100, bed.fertility + 35); bed.fatigued = false; bed.composted = true; this.spawnFloat(rect.cx, rect.y - 8, 'COMPOST +35% SOIL', '#B8F29B'); }
    else { bed.mulchDays = 4; this.spawnFloat(rect.cx, rect.y - 8, 'STRAW MULCH (4d)', '#FFE58A'); }
    this.moveGardener(gx, gy, 'soil', bed.id, 0.5); audio.playSoilWork(); this.spawnBurst(rect.cx, rect.cy, 'soil', 10); this.emit();
  }

  placeOlla(bed, rect, gx, gy) {
    if (bed.hasOlla || bed.crop || this.gold < 65) { audio.playError(); return this.emit(); }
    this.gold -= 65; bed.hasOlla = true;
    this.moveGardener(gx, gy, 'soil', bed.id, 0.55); audio.playSoilWork(); this.spawnBurst(rect.cx, rect.cy, 'water', 12);
    this.spawnFloat(rect.cx, rect.y - 8, 'DRIP OLLA PLACED', '#8CEBFF'); this.emit();
  }

  resolveWager(optionId) {
    if (!this.activeWager) return;
    const msg = applyWagerChoice(this, this.activeWager.id, optionId);
    audio.playDawn(); this.spawnFloat(WORLD.spineX, 260, msg, '#FFE88A'); this.emit();
  }

  closeModalAndCheckWager() {
    this.modal = null; this.mood = this.day <= 5 ? 'dawn' : 'golden';
    this.activeWager = getWagerForDay(this.day, this.resolvedWagers); this.emit();
  }

  step(dt) {
    const g = this.gardener, dist = Math.hypot(g.tx - g.x, g.ty - g.y);
    if (dist > 2) { const s = Math.min(dist, 270 * dt); g.x += ((g.tx - g.x) / dist) * s; g.y += ((g.ty - g.y) / dist) * s; }
    if (g.actionTimer > 0 && (g.actionTimer = Math.max(0, g.actionTimer - dt)) === 0) g.action = 'idle';
    for (let i = this.particles.length - 1; i >= 0; i--) { const p = this.particles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 210 * dt; if (p.life <= 0) this.particles.splice(i, 1); }
    for (let i = this.floats.length - 1; i >= 0; i--) { const f = this.floats[i]; f.life -= dt; f.y -= 26 * dt; if (f.life <= 0) this.floats.splice(i, 1); }
  }
}

export { CROP_ORDER };
