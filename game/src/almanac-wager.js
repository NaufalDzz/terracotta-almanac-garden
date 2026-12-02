// TERRACOTTA ALMANAC — High-Stakes Almanac Weather Gamble / Planting Dilemma Cards (PICK 1 OF 3)

export const WAGER_DECK = {
  4: {
    id: 'd4-sirocco', day: 4,
    kicker: 'ALMANAC FORECAST · DAY 5 SIROCCO HEATWAVE (-48% MOIST)',
    title: 'CHOOSE YOUR TERRACE GAMBLE — PICK 1 OF 3',
    subtitle: 'Day 7 Root Fair is 3 days away, while Day 14 Saffron must be sown NOW.',
    options: [
      { id: 'flood-west', key: 'A', badge: 'SLUICE SURGE', title: 'Flood West & Basin Sluices', costText: '-25g Valve Fee', pros: '+42% Moist across West & Basin terraces now', cons: 'Dry East beds stay at 26% — hand-water Saffron', tone: 'aqua' },
      { id: 'straw-shield', key: 'B', badge: 'SOIL STEWARD', title: 'Straw Mulch Shield (6 Beds)', costText: '-36g Bale Cart', pros: 'Halves Heatwave drying for 4d +12% Humus', cons: 'Delays early Drip Olla until after Day 7 Fair', tone: 'gold' },
      { id: 'saffron-bet', key: 'C', badge: 'FAIR JACKPOT', title: 'Early Saffron Crocus Gamble', costText: '0g · High Risk', pros: '+2 Saffron Bulbs & +30% Day 14 Fair Spice Bonus', cons: 'All sluices shut tonight — hand-water seedlings!', tone: 'violet' },
    ],
  },
  11: {
    id: 'd11-midfair', day: 11,
    kicker: 'MIDSPRING HARVEST FAIR IN 3 DAYS · DAY 12 SIROCCO',
    title: 'FAIR EVE IRRIGATION GAMBLE — PICK 1 OF 3',
    subtitle: 'Lock your terrace plan before Day 12 Heatwave & Day 14 2.2x Harvest Fair.',
    options: [
      { id: 'flush-all', key: 'A', badge: 'AQUEDUCT', title: 'Open All 3 Sluices Overnight', costText: '-30g Pressure Seal', pros: '+38% Moist everywhere; Basin Melons surge +15%', cons: 'East Saffron loses dry-aroma if flooded >92%', tone: 'aqua' },
      { id: 'compost-tea', key: 'B', badge: 'MICROBIOME', title: 'Brew Terracotta Compost Tea', costText: '-40g Humus', pros: '+22% Soil Fertility across all 18 beds (+25% Rich)', cons: 'No extra water buffer for Day 12 Sirocco', tone: 'gold' },
      { id: 'fair-futures', key: 'C', badge: 'MARKET BET', title: 'Reserve Fair Spice Stall', costText: '-45g Deposit', pros: '+30% Saffron & +15% Tomato value on Day 14', cons: 'Tight cash until Day 14 crate payout', tone: 'violet' },
    ],
  },
};

export function getWagerForDay(day, resolvedIds) {
  const card = WAGER_DECK[day];
  return card && !resolvedIds.includes(card.id) ? card : null;
}

export function applyWagerChoice(state, cardId, optionId) {
  state.resolvedWagers.push(cardId);
  state.activeWager = null;
  if (optionId === 'flood-west' || optionId === 'flush-all') {
    state.gold = Math.max(0, state.gold - (optionId === 'flood-west' ? 25 : 30));
    state.sluices.west = true; state.sluices.cascade = true;
    if (optionId === 'flush-all') state.sluices.east = true;
    for (const b of state.beds) if (optionId === 'flush-all' || b.col < 3 || b.row === 2) { b.moisture = Math.min(100, b.moisture + 42); b.wateredToday = true; }
    return 'Sluices flooded! Aqueduct channels surging (+42% moist).';
  }
  if (optionId === 'straw-shield' || optionId === 'compost-tea') {
    state.gold = Math.max(0, state.gold - (optionId === 'straw-shield' ? 36 : 40));
    if (optionId === 'straw-shield') {
      let n = 0;
      for (const b of state.beds) if (b.crop && n < 6) { b.mulchDays = Math.max(b.mulchDays, 4); b.fertility = Math.min(100, b.fertility + 12); n++; }
      return 'Straw Mulch laid on 6 beds (4d heat shield, +12% humus)!';
    }
    for (const b of state.beds) { b.fertility = Math.min(100, b.fertility + 22); b.composted = true; }
    return 'Compost Tea brewed — +22% humus fertility across all 3 terraces!';
  }
  if (optionId === 'saffron-bet') {
    state.seeds.saffron = (state.seeds.saffron || 0) + 2;
    state.saffronWagerBonus = 0.3;
    state.sluices = { west: false, east: false, cascade: false };
    return 'Saffron Gamble locked: +2 Bulbs & +30% Fair Bonus (sluices shut)!';
  }
  state.gold = Math.max(0, state.gold - 45);
  state.saffronWagerBonus = 0.3;
  return 'Fair Spice Stall reserved (+30% Saffron harvest value)!';
}
