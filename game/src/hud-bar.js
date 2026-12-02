// TERRACOTTA ALMANAC — Top Season Calendar Bar & Sleek Left Terrace Inspector

import { SEASON_DAYS, TIER_META } from './terrace-layout.js';
import { CROPS, STAGE_NAMES, getCropStage, getAffinityBonus } from './crop-catalog.js';
import { WEATHERS, getActiveMarketEvent, getNextMarketEvent } from './weather-fronts.js';
import { evaluateCompanionBonuses } from './companion-synergy.js';
import { classifySoilState } from './soil-microbiome.js';
import { getAqueductSummary } from './terrace-aqueduct.js';

export function wxIconSvg(wxId, size = 14) {
  if (wxId === 'rain') return `<svg width="${size}" height="${size}" viewBox="0 0 16 16"><path d="M4 9a3.5 3.5 0 0 1 1-6.8A4 4 0 0 1 12.5 4a2.8 2.8 0 0 1-.5 5H4Z" fill="#5CBCE0" stroke="#221812" stroke-width="1.4"/><path d="M5.5 11.5l-1 2.5M9 11.5l-1 2.5M12 11.5l-1 2.5" stroke="#186E9E" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  if (wxId === 'heatwave') return `<svg width="${size}" height="${size}" viewBox="0 0 16 16"><circle cx="8" cy="8" r="4.5" fill="#E34B26" stroke="#221812" stroke-width="1.4"/><circle cx="8" cy="8" r="2" fill="#FFE066"/></svg>`;
  if (wxId === 'mist') return `<svg width="${size}" height="${size}" viewBox="0 0 16 16"><path d="M2.5 5.5h11M1.5 8.5h13M3 11.5h10" stroke="#2D6E72" stroke-width="1.9" stroke-linecap="round"/></svg>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.6" fill="#F2B422" stroke="#221812" stroke-width="1.4"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4" stroke="#221812" stroke-width="1.3" stroke-linecap="round"/></svg>`;
}

export function renderTopBar(state, dom) {
  dom.dayReadout.textContent = `SPRING · DAY ${state.day} / ${SEASON_DAYS}`;
  dom.goldVal.textContent = `${state.gold}g`;
  dom.canVal.textContent = `${state.canWater}/${state.canMax}`;
  dom.sluiceVal.textContent = getAqueductSummary(state.sluices, state.upgrades).activeText;

  const start = Math.max(1, Math.min(SEASON_DAYS - 7, state.day - 1));
  const tiles = [];
  for (let d = start; d < start + 8; d++) {
    const f = state.forecast[d - 1], wx = WEATHERS[f.weather], isToday = d === state.day;
    tiles.push(`<div class="cal-day-tile${isToday ? ' today' : ''}${f.event ? ' has-fair' : ''}"><span class="cal-dnum">D${d}${isToday ? '·NOW' : ''}</span><span class="cal-wx" style="color:${wx.color}">${wxIconSvg(f.weather, 12)}${wx.short}</span>${f.event ? `<span class="cal-fair-tag">${f.event.mult}x FAIR</span>` : ''}</div>`);
  }
  dom.calendarStrip.innerHTML = tiles.join('');
}

export function renderLeftInspector(state, dom) {
  const activeEv = getActiveMarketEvent(state.day), nextEv = activeEv || getNextMarketEvent(state.day);
  const daysLeft = Math.max(0, nextEv.day - state.day), todayW = WEATHERS[state.getTodayForecast().weather];

  dom.fairCard.innerHTML = `<div class="sec-kicker"><span>${activeEv ? 'TODAY · FAIR LIVE' : 'SEASON FAIR'}</span><span class="pill-mini ${activeEv ? 'fair-live' : ''}">${activeEv ? `${activeEv.mult}x` : `IN ${daysLeft}D`}</span></div><div class="sec-title">${nextEv.short} · Day ${nextEv.day}</div><div class="sec-body">${nextEv.banner}</div><div class="sec-wx-line" style="color:${todayW.color}">${wxIconSvg(todayW.id, 12)} Today: ${todayW.label}</div>`;

  const bed = state.beds[state.selectedBedId] || state.beds[0], tier = TIER_META[bed.row], soilState = classifySoilState(bed);
  let title = 'Empty Loam Bed', sub = `${tier.short} · ${soilState.label}`;
  const chips = [];
  if (bed.hasOlla) { title = 'Terracotta Drip Olla'; sub = `${tier.short} · Auto-irrigates neighbors`; }
  else if (bed.crop) {
    const def = CROPS[bed.crop.id], stage = getCropStage(bed.crop.id, bed.crop.age);
    title = def.name; sub = `${STAGE_NAMES[stage]} · ${bed.crop.age}/${def.days}d · ${tier.short}`;
    for (const l of evaluateCompanionBonuses(state.beds, bed).labels.slice(0, 2)) chips.push(`<span class="tag-chip">${l}</span>`);
    const aff = getAffinityBonus(bed.crop.id, bed.moisture);
    if (aff.tag) chips.push(`<span class="tag-chip warm">${aff.tag}</span>`);
  }
  if (bed.mulchDays > 0) chips.push(`<span class="tag-chip warm">Mulch ${bed.mulchDays}d</span>`);
  if (bed.fertility >= 78 && !bed.hasOlla) chips.push('<span class="tag-chip">Rich +25%</span>');

  dom.bedCard.innerHTML = `<div class="sec-kicker"><span>BED ${bed.label}</span><span>CARRIES OVER</span></div><div class="sec-title">${title}</div><div class="sec-body">${sub}</div><div class="mini-bars"><div class="mini-bar-row"><span class="bar-lbl">Moist</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:${bed.moisture}%;background:#26A7D8"></div></div><span class="bar-pct">${bed.moisture}%</span></div><div class="mini-bar-row"><span class="bar-lbl">Soil</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:${bed.fertility}%;background:#56A844"></div></div><span class="bar-pct">${bed.fertility}%</span></div></div>${chips.length ? `<div class="chip-wrap">${chips.join('')}</div>` : ''}`;

  dom.contractCard.innerHTML = `<div class="sec-kicker"><span>SEASON ORDERS</span><span>[C]</span></div>${state.contracts.map((c) => {
    const done = c.claimed || c.progress >= c.targetCount;
    return `<div class="contract-mini"><span class="ord-name">${c.title}</span><span class="ord-val ${done ? 'ord-done' : ''}">${c.claimed ? 'DONE' : `${c.progress}/${c.targetCount}`} · ${c.rewardGold}g</span></div>`;
  }).join('')}`;
}
