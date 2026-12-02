// TERRACOTTA ALMANAC — Full-Viewport High-Contrast 28-Day Season Almanac, 6 Synergies & Fair Ledger

import { SEASON_DAYS } from './terrace-layout.js';
import { CROPS, SCHEDULES } from './crop-catalog.js';
import { WEATHERS, getActiveMarketEvent } from './weather-fronts.js';
import { SYNERGY_RULES } from './companion-synergy.js';
import { UPGRADES } from './season-orders.js';
import { getCropIconDataUrl } from './botanical-blooms.js';
import { wxIconSvg } from './hud-bar.js';

export function renderAlmanacModal(state, container, handlers) {
  const activeEv = getActiveMarketEvent(state.day);
  const bd = state.getCrateBreakdown();
  const fairGain = Math.max(0, bd.total - bd.baseTotal);

  const calCells = state.forecast.map((f) => {
    const wx = WEATHERS[f.weather];
    const cls = `alm-day${f.day === state.day ? ' today' : ''}${f.event ? ' fair' : ''}`;
    return `<div class="${cls}"><div class="alm-day-top"><strong>D${f.day}</strong>${wxIconSvg(f.weather, 14)}</div><div class="alm-day-wx" style="color:${wx.color}">${wx.short}</div>${f.event ? `<div class="alm-fair-pill">${f.event.mult}x ${f.event.short.split(' ')[0]}</div>` : ''}</div>`;
  }).join('');

  const scheduleRows = [
    { key: 'quick', sample: 'radish', pay: '28g–46g', rate: '2–3d cashflow', tip: 'Funds early mulch & sluices' },
    { key: 'steady', sample: 'tomato', pay: '38g–68g / 2d', rate: '4d + Regrow', tip: 'Basil +25% nightshade link' },
    { key: 'jackpot', sample: 'saffron', pay: '225g–875g', rate: '8–10d Fair', tip: '2.2x–2.5x Fair multipliers!' },
  ].map((r) => {
    const sc = SCHEDULES[r.key];
    return `<div class="sched-row"><img src="${getCropIconDataUrl(r.sample)}" alt="" /><div class="sched-info"><div class="sched-name" style="color:${sc.color}">${sc.label} · <span>${r.rate}</span></div><div class="sched-tip">${r.tip}</div></div><div class="sched-pay">${r.pay}</div></div>`;
  }).join('');

  const upgradeCards = UPGRADES.map((u) => {
    const owned = !!state.upgrades[u.id], canBuy = !owned && state.gold >= u.cost;
    return `<div class="upg-card${owned ? ' owned' : ''}"><div class="upg-top"><span class="upg-tag">${u.tag}</span><strong>${u.name}</strong></div><div class="upg-desc">${u.desc}</div><button class="ink-btn ${owned ? 'owned-btn' : 'gold-btn'} upg-btn" data-upg="${u.id}" ${!canBuy ? 'disabled' : ''}>${owned ? 'INSTALLED' : `BUY ${u.cost}g`}</button></div>`;
  }).join('');

  container.className = 'ink-panel modal-card almanac-full';
  container.innerHTML = `
    <div class="modal-banner">
      <div>
        <div class="modal-h1">SPRING ALMANAC · DAY ${state.day} OF ${SEASON_DAYS}${activeEv ? ` — ${activeEv.name.toUpperCase()}` : ''}</div>
        <div class="depth-strip">12 HEIRLOOM CROPS · 3 STEPPED TERRACES · 3 BRASS SLUICES · 6 SYNERGIES · 28-DAY SEASON · 4 WEATHERS</div>
      </div>
      <div class="banner-right">
        <div class="purse-badge">GOLD ${state.gold.toLocaleString()}g</div>
        <button class="ink-btn cream-btn" id="btn-close-modal" type="button">BACK TO GARDEN [ESC]</button>
      </div>
    </div>

    <div class="alm-grid">
      <div class="alm-col-left">
        <div class="alm-panel">
          <div class="alm-sec-head"><span>28-DAY WEATHER &amp; FAIR CALENDAR</span><span class="alm-accent">PLAN SLUICES AROUND SIROCCO HEAT</span></div>
          <div class="alm-cal-grid">${calCells}</div>
        </div>

        <div class="alm-panel market-panel">
          <div class="alm-sec-head">
            <span>FAIR MARKET CRATE ${activeEv ? `(${activeEv.mult}x LIVE!)` : ''}</span>
            <button class="ink-btn gold-btn" id="btn-modal-sell" ${bd.total === 0 ? 'disabled' : ''}>SELL CRATE (+${bd.total.toLocaleString()}g)</button>
          </div>
          <div class="crate-col-hdr"><span>HARVESTED PRODUCE</span><span>FAIR RATE · VALUE</span></div>
          <div class="crate-ledger-rows">
            ${bd.rows.length ? bd.rows.map((r) => {
              const def = CROPS[r.cropId];
              return `<div class="ledger-line"><span class="ledger-crop"><img src="${getCropIconDataUrl(r.cropId)}" alt="" />${def.name} ×${r.count}</span><span class="ledger-val">${r.fair ? `<em class="fair-pill-sm">${activeEv.mult}x FAIR</em> ` : ''}${r.total.toLocaleString()}g</span></div>`;
            }).join('') : `<div class="ledger-empty">Harvest ripe terrace crops to sell at the Season Fair!</div>`}
          </div>
          ${bd.total > 0 ? `<div class="fair-summary-bar"><span>Base Produce: ${bd.baseTotal.toLocaleString()}g</span><strong>${fairGain > 0 ? `FAIR MULTIPLIER BONUS: +${fairGain.toLocaleString()}g` : `TOTAL CRATE: ${bd.total.toLocaleString()}g`}</strong></div>` : ''}
        </div>
      </div>

      <div class="alm-col-right">
        <div class="alm-panel">
          <div class="alm-sec-head"><span>3 PAYOUT SCHEDULES · RISK VS REWARD</span><span class="alm-accent">REAL SEASON CHOICE</span></div>
          <div class="sched-list">${scheduleRows}</div>
        </div>

        <div class="alm-panel">
          <div class="alm-sec-head"><span>COMPANION &amp; SLUICE SYNERGIES (6 RULES)</span><span class="alm-accent">4 HERB + 2 SLUICE</span></div>
          <div class="syn-grid">
            ${SYNERGY_RULES.map((s) => `<div class="syn-item"><strong>${s.pair}</strong><span class="syn-bonus">${s.bonus}</span></div>`).join('')}
          </div>
        </div>

        <div class="alm-panel">
          <div class="alm-sec-head"><span>COURTYARD AQUEDUCT WORKSHOP</span><span class="alm-accent">PERSIST ALL SEASON</span></div>
          <div class="upg-grid">${upgradeCards}</div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btn-close-modal')?.addEventListener('click', handlers.onClose);
  container.querySelector('#btn-modal-sell')?.addEventListener('click', handlers.onSellCrate);
  container.querySelectorAll('[data-upg]').forEach((b) => b.addEventListener('click', () => handlers.onBuyUpgrade(b.dataset.upg)));
}
