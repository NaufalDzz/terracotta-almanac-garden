// TERRACOTTA ALMANAC — Core garden state, deterministic PRNG, player actions, particles & day progression

import {
  BED_COLS,
  BED_ROWS,
  SEASON_DAYS,
  TOOLS,
  UPGRADES,
  WORLD,
  getBedRect,
} from './constants.js';
import { CROPS, CROP_ORDER, getCropStage } from './crops.js';
import {
  computeHarvestValue,
  createInitialBeds,
  evaluateCompanionBonuses,
  simulateOvernightSoilAndGrowth,
} from './soil.js';
import {
  buildSeasonForecast,
  createSeasonContracts,
  getActiveMarketEvent,
  getCropMarketMultiplier,
  getNextMarketEvent,
} from './calendar.js';
import { audio } from './audio.js';

export function makeRng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class GardenGame {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset(seed);
  }

  reset(seed = this.seed) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.day = 1;
    this.gold = 140;
    this.totalEarned = 0;
    this.dayGoldEarned = 0;
    this.dayHarvestCount = 0;
    this.started = false;
    this.seasonComplete = false;

    this.forecast = buildSeasonForecast(seed);
    this.beds = createInitialBeds(this.rng);
    this.contracts = createSeasonContracts();

    this.upgrades = {
      roseSpout: false,
      deepTank: false,
      pollinatorHive: false,
      shadePergola: false,
    };

    this.canWater = 8;
    this.canMax = 8;
    this.activeTool = 'water';
    this.selectedSeed = 'radish';
    this.hoveredBedId = -1;
    this.selectedBedId = 7;

    // Seed satchel stock (starter packet bundle + buy-on-demand when stock is 0)
    this.seedStock = {};
    for (const id of CROP_ORDER) this.seedStock[id] = 0;
    this.seedStock.radish = 4;
    this.seedStock.cress = 2;
    this.seedStock.pea = 2;
    this.seedStock.tomato = 2;
    this.seedStock.basil = 2;
    this.seedStock.saffron = 1;

    // Harvest crate (cropId -> { count, storedValue })
    this.harvestCrate = {};

    // Modal state: null | 'almanac' | 'dawn' | 'seasonEnd'
    this.modal = null;
    this.dawnSummary = null;

    // Tactile gardener character + pouring state
    this.gardener = {
      x: 612,
      y: 326,
      targetX: 612,
      targetY: 326,
      facing: 1, // 1 right, -1 left
      pourTimer: 0,
      pourBedId: -1,
      actionPulse: 0,
      bobPhase: 0,
    };

    this.particles = [];
    this.toasts = [];
    this.time = 0;
    this.lastStatusNote = 'Click any bed to sow, water, or harvest. Refill your brass can at the fountain.';
  }

  getTodayForecast() {
    return this.forecast[Math.min(this.day - 1, this.forecast.length - 1)];
  }

  getTodayWeather() {
    return this.getTodayForecast().weather;
  }

  getActiveEvent() {
    return getActiveMarketEvent(this.day);
  }

  getNextEvent() {
    return getNextMarketEvent(this.day);
  }

  setTool(toolId) {
    if (!TOOLS.some((t) => t.id === toolId)) return;
    this.activeTool = toolId;
    this.gardener.actionPulse = 0.25;
  }

  selectSeed(cropId) {
    if (!CROPS[cropId]) return;
    this.selectedSeed = cropId;
    this.activeTool = 'seed';
  }

  getCrateSummary() {
    const items = [];
    let totalCount = 0;
    let totalValue = 0;
    for (const cropId of CROP_ORDER) {
      const slot = this.harvestCrate[cropId];
      if (!slot || slot.count <= 0) continue;
      const mult = getCropMarketMultiplier(this.day, cropId);
      const unitValue = Math.round(slot.avgQualityValue * mult);
      const lineTotal = unitValue * slot.count;
      items.push({
        cropId,
        count: slot.count,
        unitValue,
        lineTotal,
        mult,
      });
      totalCount += slot.count;
      totalValue += lineTotal;
    }
    return { items, totalCount, totalValue };
  }

  moveGardenerNearBed(bed) {
    const rect = getBedRect(bed.col, bed.row);
    const preferLeft = bed.col <= 2 ? rect.x - 24 : rect.x - 26;
    const tx = Math.max(216, Math.min(WORLD.width - 216, preferLeft));
    const ty = rect.cy + 10;
    this.gardener.targetX = tx;
    this.gardener.targetY = ty;
    this.gardener.facing = rect.cx >= tx ? 1 : -1;
  }

  addToast(x, y, text, color = '#231A14', bg = '#F7F0DF') {
    this.toasts.push({ x, y, vy: -26, text, color, bg, life: 1.55, maxLife: 1.55 });
  }

  spawnBurst(x, y, kind, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (this.rng() - 0.5) * 0.5;
      const spd = 28 + this.rng() * 68;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (kind === 'water' ? 35 : 22),
        g: kind === 'sparkle' ? -15 : 155,
        r: kind === 'water' ? 3.2 : 3.6,
        kind,
        life: 0.45 + this.rng() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  refillCan(silent = false) {
    this.canWater = this.canMax;
    this.gardener.targetX = WORLD.fountain.x - 74;
    this.gardener.targetY = WORLD.fountain.y + 18;
    this.gardener.facing = 1;
    this.gardener.actionPulse = 0.4;
    this.spawnBurst(WORLD.fountain.x, WORLD.fountain.y - 6, 'water', 16);
    this.addToast(
      WORLD.fountain.x,
      WORLD.fountain.y - 34,
      `CAN FULL · ${this.canWater}/${this.canMax}`,
      '#1C587A',
      '#DEF1FA',
    );
    this.lastStatusNote = `Refilled Brass Watering Can (${this.canWater}/${this.canMax}) at the limestone fountain.`;
    if (!silent) audio.playRefill();
    return true;
  }

  interactBed(bedId, { silent = false } = {}) {
    const bed = this.beds[bedId];
    if (!bed) return false;
    this.selectedBedId = bedId;
    this.moveGardenerNearBed(bed);

    // Smart convenience: clicking a ripe crop with water/seed/harvest harvests it immediately if sickle or smart-harvest!
    const isRipe = bed.crop && getCropStage(bed.crop.id, bed.crop.age) === 4;
    if (this.activeTool === 'harvest' || (isRipe && this.activeTool === 'seed')) {
      return this.harvestBed(bed, silent);
    }

    switch (this.activeTool) {
      case 'water':
        return this.waterBed(bed, silent);
      case 'seed':
        return this.plantBed(bed, this.selectedSeed, silent);
      case 'compost':
        return this.applyCompost(bed, silent);
      case 'mulch':
        return this.applyMulch(bed, silent);
      case 'olla':
        return this.placeOlla(bed, silent);
      default:
        return false;
    }
  }

  waterBed(bed, silent = false) {
    const rect = getBedRect(bed.col, bed.row);
    if (bed.hasOlla) {
      this.addToast(rect.cx, rect.y - 8, 'Olla auto-waters neighbors!', '#8E4A24', '#FFF2DF');
      return false;
    }
    if (this.canWater <= 0) {
      this.addToast(rect.cx, rect.y - 8, 'Can empty! Click Fountain [F]', '#9E2A1E', '#FDE3D9');
      this.lastStatusNote = 'Brass Can is empty — click the stone fountain or press [F] to refill.';
      if (!silent) audio.playError();
      return false;
    }

    this.canWater = Math.max(0, this.canWater - 1);
    const targets = [bed];
    if (this.upgrades.roseSpout) {
      // Water left & right neighbors on same terrace
      const leftCol = bed.col - 1;
      const rightCol = bed.col + 1;
      const sameTerrace = (c) => (bed.col <= 2 ? c >= 0 && c <= 2 : c >= 3 && c <= 5);
      if (sameTerrace(leftCol)) {
        const lb = this.beds[bed.row * BED_COLS + leftCol];
        if (lb && !lb.hasOlla) targets.push(lb);
      }
      if (sameTerrace(rightCol)) {
        const rb = this.beds[bed.row * BED_COLS + rightCol];
        if (rb && !rb.hasOlla) targets.push(rb);
      }
    }

    for (const tb of targets) {
      tb.moisture = Math.min(100, tb.moisture + 65);
      tb.wateredToday = true;
      const tr = getBedRect(tb.col, tb.row);
      this.spawnBurst(tr.cx, tr.cy, 'water', 12);
    }

    this.gardener.pourTimer = 0.72;
    this.gardener.pourBedId = bed.id;
    this.gardener.actionPulse = 0.35;

    const note = this.upgrades.roseSpout
      ? `WATERED ${targets.length} BEDS · ${bed.moisture}% MOIST`
      : `WATERED · ${bed.moisture}% MOIST`;
    this.addToast(rect.cx, rect.y - 10, note, '#155478', '#DEF1FA');
    this.lastStatusNote = `Watered bed ${bed.label} to ${bed.moisture}% moisture (carries to Day ${this.day + 1}).`;
    if (!silent) audio.playWater();
    return true;
  }

  plantBed(bed, cropId, silent = false) {
    const def = CROPS[cropId];
    const rect = getBedRect(bed.col, bed.row);
    if (!def) return false;
    if (bed.hasOlla || bed.crop) {
      this.addToast(rect.cx, rect.y - 8, 'Bed occupied!', '#8C351E', '#FDE3D9');
      if (!silent) audio.playError();
      return false;
    }

    // Use satchel stock first, else buy seed packet directly with gold
    let spent = 0;
    if ((this.seedStock[cropId] || 0) > 0) {
      this.seedStock[cropId] -= 1;
    } else if (this.gold >= def.seedCost) {
      this.gold -= def.seedCost;
      spent = def.seedCost;
    } else {
      this.addToast(rect.cx, rect.y - 8, `Need ${def.seedCost}g for ${def.short}`, '#9E2A1E', '#FDE3D9');
      if (!silent) audio.playError();
      return false;
    }

    // Monoculture fatigue check when replanting exact same family back-to-back
    if (bed.lastFamily && bed.lastFamily === def.family && def.family !== 'legume') {
      bed.fertility = Math.max(15, bed.fertility - 14);
      bed.fatigued = true;
    } else {
      bed.fatigued = false;
    }

    bed.crop = { id: cropId, age: 0, regrown: false, wateredDays: 0 };
    this.gardener.actionPulse = 0.3;
    this.spawnBurst(rect.cx, rect.cy, 'soil', 10);

    const comp = evaluateCompanionBonuses(this.beds, bed);
    const compTag = comp.labels.length ? ` · ${comp.labels[0]}` : '';
    const costTag = spent ? ` (-${spent}g)` : '';
    this.addToast(rect.cx, rect.y - 10, `Sowed ${def.short}${costTag}${compTag}`, '#2D5930', '#E8F4E3');
    this.lastStatusNote = `Planted ${def.name} (${def.days}d) in bed ${bed.label}${compTag}.`;
    if (!silent) audio.playPlant();
    return true;
  }

  harvestBed(bed, silent = false) {
    const rect = getBedRect(bed.col, bed.row);
    if (!bed.crop) {
      this.addToast(rect.cx, rect.y - 8, 'Nothing to harvest', '#6E5540', '#F7F0DF');
      return false;
    }
    const def = CROPS[bed.crop.id];
    const stage = getCropStage(bed.crop.id, bed.crop.age);
    if (stage < 4) {
      const left = def.days - bed.crop.age;
      this.addToast(rect.cx, rect.y - 8, `${def.short}: ${left}d until ripe`, '#6E5540', '#F7F0DF');
      return false;
    }

    // Base quality value (excluding festival multiplier, which applies when selling at market!)
    const qualityValue = computeHarvestValue(this.beds, bed, 1.0, this.upgrades.pollinatorHive);
    const liveVal = Math.round(qualityValue * getCropMarketMultiplier(this.day, def.id));

    if (!this.harvestCrate[def.id]) {
      this.harvestCrate[def.id] = { count: 0, avgQualityValue: qualityValue };
    }
    const slot = this.harvestCrate[def.id];
    const prevTotal = slot.count * slot.avgQualityValue;
    slot.count += 1;
    slot.avgQualityValue = Math.round((prevTotal + qualityValue) / slot.count);

    // Update soil fertility carryover (or nitrogen restoration for Snap Peas!)
    bed.fertility = Math.max(12, Math.min(100, bed.fertility - def.fertilityDrain));
    bed.lastFamily = def.family;
    this.dayHarvestCount += 1;

    // Progress matching season contracts
    for (const c of this.contracts) {
      if (!c.claimed && c.targetCrop === def.id && this.day <= c.deadline) {
        c.progress = Math.min(c.targetCount, c.progress + 1);
      }
    }

    // Multi-harvest crops regrow cleanly; single-cycle crops clear the bed
    if (def.regrowDays > 0) {
      bed.crop.age = Math.max(1, def.days - def.regrowDays);
      bed.crop.regrown = true;
    } else {
      bed.crop = null;
    }

    this.gardener.actionPulse = 0.4;
    this.spawnBurst(rect.cx, rect.cy - 8, 'sparkle', 14);
    const fertNote = def.fertilityDrain < 0 ? ' · +18% SOIL!' : '';
    this.addToast(rect.cx, rect.y - 12, `+1 ${def.short} (~${liveVal}g)${fertNote}`, '#7A3D10', '#FFF3CC');
    this.lastStatusNote = `Harvested ${def.name} into Harvest Crate (worth ~${liveVal}g today).`;
    if (!silent) audio.playHarvest();
    return true;
  }

  applyCompost(bed, silent = false) {
    const rect = getBedRect(bed.col, bed.row);
    const cost = TOOLS.find((t) => t.id === 'compost').cost;
    if (bed.hasOlla) return false;
    if (this.gold < cost) {
      this.addToast(rect.cx, rect.y - 8, `Need ${cost}g for Compost`, '#9E2A1E', '#FDE3D9');
      if (!silent) audio.playError();
      return false;
    }
    this.gold -= cost;
    bed.fertility = Math.min(100, bed.fertility + 34);
    bed.fatigued = false;
    bed.lastFamily = null;
    this.spawnBurst(rect.cx, rect.cy, 'soil', 14);
    this.addToast(rect.cx, rect.y - 10, `COMPOSTED · SOIL ${bed.fertility}%`, '#3E5E24', '#EAF4DF');
    this.lastStatusNote = `Composted bed ${bed.label}: Soil fertility restored to ${bed.fertility}%.`;
    if (!silent) audio.playSoilWork();
    return true;
  }

  applyMulch(bed, silent = false) {
    const rect = getBedRect(bed.col, bed.row);
    const cost = TOOLS.find((t) => t.id === 'mulch').cost;
    if (bed.hasOlla) return false;
    if (this.gold < cost) {
      this.addToast(rect.cx, rect.y - 8, `Need ${cost}g for Mulch`, '#9E2A1E', '#FDE3D9');
      if (!silent) audio.playError();
      return false;
    }
    this.gold -= cost;
    bed.mulchDays = 4;
    this.spawnBurst(rect.cx, rect.cy, 'straw', 12);
    this.addToast(rect.cx, rect.y - 10, 'MULCHED · 0.5x EVAP (4d)', '#7D5516', '#FFF3D4');
    this.lastStatusNote = `Laid Straw Mulch on bed ${bed.label} — halves evaporation for 4 days.`;
    if (!silent) audio.playSoilWork();
    return true;
  }

  placeOlla(bed, silent = false) {
    const rect = getBedRect(bed.col, bed.row);
    const cost = TOOLS.find((t) => t.id === 'olla').cost;
    if (bed.hasOlla || bed.crop) {
      this.addToast(rect.cx, rect.y - 8, 'Needs an empty bed!', '#9E2A1E', '#FDE3D9');
      if (!silent) audio.playError();
      return false;
    }
    if (this.gold < cost) {
      this.addToast(rect.cx, rect.y - 8, `Need ${cost}g for Drip Olla`, '#9E2A1E', '#FDE3D9');
      if (!silent) audio.playError();
      return false;
    }
    this.gold -= cost;
    bed.hasOlla = true;
    this.spawnBurst(rect.cx, rect.cy, 'water', 14);
    this.addToast(rect.cx, rect.y - 10, 'DRIP OLLA · AUTO-WATERS 4 BEDS', '#8E3E1E', '#FDECD8');
    this.lastStatusNote = `Buried a Terracotta Drip Olla in bed ${bed.label} — auto-irrigates 4 neighbors each dawn.`;
    if (!silent) audio.playSoilWork();
    return true;
  }

  sellHarvestCrate(silent = false) {
    const summary = this.getCrateSummary();
    if (summary.totalCount <= 0) {
      if (!silent) audio.playError();
      return 0;
    }
    this.gold += summary.totalValue;
    this.totalEarned += summary.totalValue;
    this.dayGoldEarned += summary.totalValue;
    this.harvestCrate = {};
    this.addToast(
      WORLD.width * 0.5,
      238,
      `CRATE SOLD · +${summary.totalValue}g (${summary.totalCount} crops)`,
      '#6E3E0B',
      '#FFF1C2',
    );
    this.lastStatusNote = `Sold ${summary.totalCount} harvested crops at market for +${summary.totalValue}g!`;
    if (!silent) audio.playSell();
    return summary.totalValue;
  }

  claimContract(contractId, silent = false) {
    const c = this.contracts.find((x) => x.id === contractId);
    if (!c || c.claimed || c.progress < c.targetCount) return false;
    c.claimed = true;
    this.gold += c.rewardGold;
    this.totalEarned += c.rewardGold;
    this.dayGoldEarned += c.rewardGold;
    this.addToast(WORLD.width * 0.5, 224, `ORDER COMPLETE · +${c.rewardGold}g!`, '#2B5929', '#E6F5E1');
    if (!silent) audio.playSell();
    return true;
  }

  buyUpgrade(upgradeId, silent = false) {
    const up = UPGRADES.find((u) => u.id === upgradeId);
    if (!up || this.upgrades[upgradeId] || this.gold < up.cost) {
      if (!silent) audio.playError();
      return false;
    }
    this.gold -= up.cost;
    this.upgrades[upgradeId] = true;
    if (upgradeId === 'deepTank') {
      this.canMax = 14;
      this.canWater = 14;
    }
    this.addToast(WORLD.width * 0.5, 232, `UPGRADED · ${up.name.toUpperCase()}!`, '#6E3E0B', '#FFF1C2');
    this.lastStatusNote = `Installed ${up.name} in the terrace garden!`;
    if (!silent) audio.playSell();
    return true;
  }

  buySeedPack(cropId, qty = 1, silent = false) {
    const def = CROPS[cropId];
    if (!def) return false;
    const cost = def.seedCost * qty;
    if (this.gold < cost) {
      if (!silent) audio.playError();
      return false;
    }
    this.gold -= cost;
    this.seedStock[cropId] = (this.seedStock[cropId] || 0) + qty;
    this.selectedSeed = cropId;
    this.activeTool = 'seed';
    if (!silent) audio.playPlant();
    return true;
  }

  endDay({ openModal = true, silent = false } = {}) {
    if (this.day >= SEASON_DAYS) {
      // Sell remaining crate automatically for final season tally
      const finalSell = this.sellHarvestCrate(true);
      this.seasonComplete = true;
      this.modal = openModal ? 'seasonEnd' : null;
      this.dawnSummary = {
        fromDay: this.day,
        toDay: this.day,
        dayGold: this.dayGoldEarned,
        finalSell,
        totalEarned: this.totalEarned,
        gold: this.gold,
      };
      if (!silent) audio.playDawn();
      return this.dawnSummary;
    }

    const fromDay = this.day;
    const todayWeather = this.getTodayWeather();
    this.day += 1;
    const nextWeather = this.getTodayWeather();

    const sim = simulateOvernightSoilAndGrowth(this.beds, todayWeather, nextWeather, this.upgrades);
    const nextEvent = getActiveMarketEvent(this.day);

    this.dawnSummary = {
      fromDay,
      toDay: this.day,
      prevWeather: todayWeather,
      nextWeather,
      nextEvent,
      dayGoldEarned: this.dayGoldEarned,
      dayHarvestCount: this.dayHarvestCount,
      ...sim,
    };

    this.dayGoldEarned = 0;
    this.dayHarvestCount = 0;
    this.toasts = [];
    this.particles = [];
    this.gardener.pourTimer = 0;
    this.gardener.pourBedId = -1;
    if (openModal) this.modal = 'dawn';
    this.lastStatusNote = `Dawn of Day ${this.day}: ${sim.grownCount} crops grew, ${sim.newlyRipeCount} newly ripe.`;
    if (!silent) audio.playDawn();
    return this.dawnSummary;
  }

  step(dt) {
    this.time += dt;
    this.gardener.bobPhase += dt * 4.2;

    // Smooth gardener movement
    const dx = this.gardener.targetX - this.gardener.x;
    const dy = this.gardener.targetY - this.gardener.y;
    const stepLerp = Math.min(1, dt * 9);
    this.gardener.x += dx * stepLerp;
    this.gardener.y += dy * stepLerp;

    if (this.gardener.pourTimer > 0) {
      this.gardener.pourTimer = Math.max(0, this.gardener.pourTimer - dt);
    }
    if (this.gardener.actionPulse > 0) {
      this.gardener.actionPulse = Math.max(0, this.gardener.actionPulse - dt);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Update floating toasts
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      const t = this.toasts[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.toasts.splice(i, 1);
        continue;
      }
      t.y += t.vy * dt;
      t.vy *= 0.94;
    }
  }
}
