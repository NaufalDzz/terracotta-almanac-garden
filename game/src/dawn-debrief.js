// TERRACOTTA ALMANAC — High-Contrast Weather Gamble Card (PICK 1 OF 3) & Twilight Fair Debrief

import { WEATHERS } from './weather-fronts.js';

export function renderWagerDock(state, el, onPick) {
  const card = state.activeWager;
  if (!card || state.modal) { el.classList.add('hidden'); el.innerHTML = ''; return; }
  el.classList.remove('hidden');
  el.innerHTML = `
    <div class="wager-banner">
      <div>
        <div class="wager-kicker">${card.kicker}</div>
        <div class="wager-title">${card.title}</div>
      </div>
      <div class="wager-sub">${card.subtitle}</div>
    </div>
    <div class="wager-grid">
      ${card.options.map((o) => `
        <button class="wager-opt tone-${o.tone}" data-wager="${o.id}" type="button">
          <div class="wager-opt-top"><span class="wager-key">[${o.key}] ${o.badge}</span><span class="wager-cost">${o.costText}</span></div>
          <div class="wager-opt-title">${o.title}</div>
          <div class="wager-pro">${o.pros.startsWith('+') ? o.pros : `+ ${o.pros}`}</div>
          <div class="wager-con">- ${o.cons}</div>
        </button>`).join('')}
    </div>`;
  el.querySelectorAll('[data-wager]').forEach((b) => b.addEventListener('click', () => onPick(b.dataset.wager)));
}

function buildGoldCurveSvg(history) {
  const pts = history.slice(-7);
  if (pts.length < 2) return '';
  const w = 440, h = 132, padL = 34, padR = 24, padT = 22, padB = 26;
  const maxVal = Math.max(400, ...pts.map((p) => p.gold));
  const minVal = Math.min(100, ...pts.map((p) => p.gold));
  const span = Math.max(100, maxVal - minVal);
  const coords = pts.map((p, i) => ({
    x: padL + ((w - padL - padR) * i) / Math.max(1, pts.length - 1),
    y: h - padB - ((h - padT - padB) * (p.gold - minVal)) / span, ...p,
  }));
  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const area = `${line} L${coords[coords.length - 1].x.toFixed(1)},${h - padB} L${coords[0].x.toFixed(1)},${h - padB} Z`;

  return `<svg class="curve-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="#221812" stroke-width="2"/>
    <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="rgba(34,24,18,0.16)" stroke-dasharray="4 4"/>
    <path d="${area}" fill="rgba(200,86,47,0.22)"/>
    <path d="${line}" fill="none" stroke="#B53E1D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    ${coords.map((c, idx) => `
      <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${idx === coords.length - 1 ? 6.5 : 4.8}" fill="${idx === coords.length - 1 ? '#F2B422' : '#C8562F'}" stroke="#221812" stroke-width="2"/>
      <text x="${c.x.toFixed(1)}" y="${h - 7}" text-anchor="middle" font-size="12" font-weight="800" fill="#221812">D${c.day}</text>
      ${idx === 0 || idx === coords.length - 1 ? `<text x="${c.x.toFixed(1)}" y="${Math.max(14, c.y - 11).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="#8A2D12">${c.gold}g</text>` : ''}
    `).join('')}
  </svg>`;
}

export function renderDebriefModal(state, container, handlers) {
  const d = state.lastDebrief || {
    prevDay: state.day - 1, nextDay: state.day, grownCount: 9, newlyRipeCount: 4,
    newlyRipeNames: ['Saffron', 'Tomato', 'Melon'], moistBefore: 78, moistAfter: 91,
    soilBefore: 81, soilAfter: 88, aqueductBeds: 12, ollaIrrigated: 4, earned: 1420, nextWeather: state.getTodayForecast(),
  };
  const nextWx = WEATHERS[d.nextWeather.weather] || WEATHERS.sun;
  const isEnd = state.modal === 'seasonEnd';
  const mDelta = d.moistAfter - d.moistBefore, sDelta = d.soilAfter - d.soilBefore;
  const sch = state.scheduleEarnings;
  const schTot = Math.max(1, sch.quick + sch.steady + sch.jackpot);

  // Per-tier carry-over averages
  const tierAvg = [0, 1, 2].map((row) => {
    const tb = state.beds.filter((b) => b.row === row && !b.hasOlla);
    return Math.round(tb.reduce((s, b) => s + b.moisture, 0) / Math.max(1, tb.length));
  });

  container.className = 'ink-panel modal-card debrief-full';
  container.innerHTML = `
    <div class="modal-banner twilight-banner">
      <div>
        <div class="modal-h1">${isEnd ? 'SEASON FINALE · DAY 28 FROST LEDGER' : `HARVEST FAIR DEBRIEF · DAY ${d.prevDay} → DAY ${d.nextDay}`}</div>
        <div class="depth-strip">OVERNIGHT AQUEDUCT IRRIGATION · SOIL MICROBIOME CARRY-OVER · 7-DAY YIELD TELEMETRY</div>
      </div>
      <div class="purse-badge big-purse">PURSE ${state.gold.toLocaleString()}g</div>
    </div>

    <div class="debrief-kpis">
      <div class="kpi-box"><div class="kpi-num terra">+${d.grownCount}</div><div class="kpi-lbl">CROPS GREW</div></div>
      <div class="kpi-box"><div class="kpi-num leaf">${d.newlyRipeCount}</div><div class="kpi-lbl">NEWLY RIPE</div></div>
      <div class="kpi-box"><div class="kpi-num aqua">${d.moistAfter}%</div><div class="kpi-lbl">MOIST CARRIED</div></div>
      <div class="kpi-box"><div class="kpi-num gold">+${d.earned.toLocaleString()}g</div><div class="kpi-lbl">DAY ${d.prevDay} EARNED</div></div>
    </div>

    <div class="debrief-mid">
      <div class="debrief-panel">
        <div class="alm-sec-head"><span>SOIL &amp; WATER CARRY-OVER</span><span class="alm-accent">AQUEDUCT: ${d.aqueductBeds} BEDS · OLLA: +${d.ollaIrrigated}</span></div>
        <div class="carry-row">
          <div class="carry-head"><span>Terrace Moisture</span><strong>${d.moistBefore}% → ${d.moistAfter}% (${mDelta >= 0 ? '+' : ''}${mDelta}%)</strong></div>
          <div class="carry-track"><div class="carry-prev" style="width:${d.moistBefore}%"></div><div class="carry-now aqua-fill" style="width:${d.moistAfter}%"></div></div>
        </div>
        <div class="carry-row">
          <div class="carry-head"><span>Humus Fertility</span><strong>${d.soilBefore}% → ${d.soilAfter}% (${sDelta >= 0 ? '+' : ''}${sDelta}%)</strong></div>
          <div class="carry-track"><div class="carry-prev" style="width:${d.soilBefore}%"></div><div class="carry-now leaf-fill" style="width:${d.soilAfter}%"></div></div>
        </div>
        <div class="tier-strip">
          <span>T1 CREST: <b>${tierAvg[0]}% DRY-AROMA</b></span>
          <span>T2 AQUEDUCT: <b>${tierAvg[1]}%</b></span>
          <span>T3 BASIN: <b>${tierAvg[2]}%</b></span>
        </div>

        <div class="roi-block">
          <div class="roi-head">SEASON SCHEDULE ROI (${schTot.toLocaleString()}g TOTAL)</div>
          <div class="roi-bars">
            <div class="roi-chip quick">2–3d Quick <strong>${sch.quick}g</strong> (${Math.round((sch.quick * 100) / schTot)}%)</div>
            <div class="roi-chip steady">4d Regrow <strong>${sch.steady}g</strong> (${Math.round((sch.steady * 100) / schTot)}%)</div>
            <div class="roi-chip jackpot">8–10d Jackpot <strong>${sch.jackpot}g</strong> (${Math.round((sch.jackpot * 100) / schTot)}%)</div>
          </div>
        </div>
      </div>

      <div class="debrief-panel">
        <div class="alm-sec-head"><span>7-DAY PURSE &amp; FAIR YIELD CURVE</span><span class="alm-accent">DAY 14 HARVEST FAIR 2.2x PEAK</span></div>
        ${buildGoldCurveSvg(state.dayHistory)}
        <div class="debrief-ripe-line"><strong>Freshly Ripe This Dawn:</strong> ${d.newlyRipeNames.join(', ') || 'Terrace steady'}</div>
        <div class="debrief-wx-line" style="color:${nextWx.color}"><strong>Day ${d.nextDay} Forecast:</strong> ${nextWx.label} — ${nextWx.hint}</div>
      </div>
    </div>

    <div class="debrief-actions">
      <button class="ink-btn cream-btn lg-btn" id="btn-open-almanac" type="button">OPEN 28-DAY ALMANAC [C]</button>
      <button class="ink-btn terra-btn lg-btn" id="btn-start-next-day" type="button">${isEnd ? 'PLAY NEW SPRING SEASON' : `START DAY ${d.nextDay} [SPACE]`}</button>
    </div>
  `;

  container.querySelector('#btn-open-almanac')?.addEventListener('click', handlers.onOpenAlmanac);
  container.querySelector('#btn-start-next-day')?.addEventListener('click', isEnd ? handlers.onNewSeason : handlers.onContinue);
}
