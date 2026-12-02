// TERRACOTTA ALMANAC — Bottom Tools, 12-Crop Seed Satchel & Harvest Crate Dock

import { TOOLS } from './terrace-layout.js';
import { CROPS, CROP_ORDER } from './crop-catalog.js';
import { getCropIconDataUrl } from './botanical-blooms.js';

function toolIconSvg(id) {
  if (id === 'water') return '<svg viewBox="0 0 28 28"><rect x="6" y="10" width="12" height="11" rx="2.5" fill="#DFA234" stroke="#221812" stroke-width="2"/><path d="M18 14l6-4v4l-6 3" fill="#DFA234" stroke="#221812" stroke-width="1.8"/><path d="M6 12c-3 0-3 6 0 6" fill="none" stroke="#875714" stroke-width="2.2"/></svg>';
  if (id === 'seed') return '<svg viewBox="0 0 28 28"><path d="M9 21l10-13" stroke="#7A4628" stroke-width="3" stroke-linecap="round"/><path d="M15 8c5-4 8 0 4 5-3-1-4-2-4-5Z" fill="#64AE44" stroke="#221812" stroke-width="1.6"/></svg>';
  if (id === 'harvest') return '<svg viewBox="0 0 28 28"><path d="M8 21l4-5" stroke="#7A4628" stroke-width="3" stroke-linecap="round"/><path d="M11 16c-2-7 5-12 11-8-4 2-6 5-6 9" fill="#DCE5EC" stroke="#221812" stroke-width="1.8"/></svg>';
  if (id === 'compost') return '<svg viewBox="0 0 28 28"><path d="M5 20c2-7 7-11 9-11s7 4 9 11Z" fill="#59351E" stroke="#221812" stroke-width="2"/><circle cx="11" cy="16" r="1.5" fill="#8CD45A"/><circle cx="17" cy="17" r="1.5" fill="#8CD45A"/></svg>';
  if (id === 'mulch') return '<svg viewBox="0 0 28 28"><rect x="5" y="10" width="18" height="11" rx="2.5" fill="#E3B954" stroke="#221812" stroke-width="2"/><path d="M8 14h12M8 17h12" stroke="#8F6018" stroke-width="1.6"/></svg>';
  return '<svg viewBox="0 0 28 28"><ellipse cx="14" cy="16" rx="8" ry="7" fill="#C8562F" stroke="#221812" stroke-width="2"/><ellipse cx="14" cy="9" rx="5" ry="2.6" fill="#3EC4E3" stroke="#221812" stroke-width="1.8"/></svg>';
}

const FILTER_TABS = [
  { id: 'mix', label: 'MIX' },
  { id: 'quick', label: 'QUICK' },
  { id: 'steady', label: 'REGROW' },
  { id: 'jackpot', label: 'JACKPOT' },
];

export function getVisibleSeeds(filter) {
  if (filter === 'mix') return ['radish', 'pea', 'tomato', 'basil', 'saffron', 'pumpkin'];
  return CROP_ORDER.filter((id) => CROPS[id].schedule === filter);
}

export function renderBottomDock(state, dom, handlers) {
  // 1. Tools [1-6]
  dom.toolSlots.innerHTML = TOOLS.map((t) => {
    const active = state.selectedTool === t.id ? ' active' : '';
    const badge = t.id === 'water' ? `${state.canWater}/${state.canMax}` : t.cost ? `${t.cost}g` : '';
    return `
      <button class="slot-btn${active}" data-tool="${t.id}" type="button" title="${t.name} [${t.key}]: ${t.desc}">
        <span class="slot-key">${t.key}</span>
        ${badge ? `<span class="slot-badge">${badge}</span>` : ''}
        <span class="tool-ico">${toolIconSvg(t.id)}</span>
        <span class="slot-name">${t.name.split(' ').pop()}</span>
      </button>
    `;
  }).join('');

  dom.toolSlots.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onSelectTool(btn.dataset.tool));
  });

  // 2. Seed Satchel Tabs & 6 Visible Heirloom Seeds
  dom.seedTierTabs.innerHTML = FILTER_TABS.map(
    (tab) => `<button class="tier-tab${state.seedFilter === tab.id ? ' active' : ''}" data-filter="${tab.id}" type="button">${tab.label}</button>`,
  ).join('');

  dom.seedTierTabs.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onSelectFilter(btn.dataset.filter));
  });

  const shown = getVisibleSeeds(state.seedFilter);
  dom.seedSlots.innerHTML = shown.map((id) => {
    const def = CROPS[id];
    const owned = state.seeds[id] || 0;
    const active = state.selectedSeed === id && state.selectedTool === 'seed' ? ' active' : '';
    const meta = def.regrowDays ? `${def.days}d·Reg` : `${def.days}d·${def.sellBase}g`;
    return `
      <button class="slot-btn seed-slot${active}" data-seed="${id}" type="button" title="${def.name}: ${def.note}">
        <span class="slot-badge ${owned > 0 ? 'owned' : ''}">${owned > 0 ? `x${owned}` : `${def.seedCost}g`}</span>
        <img src="${getCropIconDataUrl(id)}" alt="${def.short}" />
        <span class="slot-name">${def.short}</span>
        <span class="slot-sub">${meta}</span>
      </button>
    `;
  }).join('');

  dom.seedSlots.querySelectorAll('[data-seed]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onSelectSeed(btn.dataset.seed));
  });

  // 3. Harvest Crate & Sell Button
  const bd = state.getCrateBreakdown();
  if (bd.rows.length === 0) {
    dom.crateSlots.innerHTML = `<div class="crate-empty">Harvest ripe crops to fill crate</div>`;
  } else {
    dom.crateSlots.innerHTML = bd.rows
      .slice(0, 4)
      .map(
        (r) => `
        <div class="crate-chip${r.fair ? ' fair' : ''}">
          <img src="${getCropIconDataUrl(r.cropId)}" alt="${r.cropId}" />
          <span>x${r.count}</span>
        </div>`,
      )
      .join('');
  }

  dom.crateBonusTag.textContent = bd.total > bd.baseTotal ? `FAIR BONUS +${bd.total - bd.baseTotal}g!` : `${state.crate.length} ITEMS`;
  dom.btnSellCrate.textContent = bd.total > 0 ? `SELL +${bd.total.toLocaleString()}g` : 'SELL 0g';
  dom.btnSellCrate.disabled = bd.total === 0;
}
