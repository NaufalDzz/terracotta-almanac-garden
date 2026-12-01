// TERRACOTTA ALMANAC — Parchment Almanac HUD, 28-Day Calendar, Seed/Harvest Inventory & Modals

import { SEASON_DAYS, TOOLS, UPGRADES, WEATHERS } from './constants.js';
import { CROPS, CROP_ORDER, SCHEDULES, STAGE_NAMES, getCropStage } from './crops.js';
import { evaluateCompanionBonuses } from './soil.js';
import { getCropIconDataUrl, getToolIconDataUrl } from './botanicals.js';
import { audio } from './audio.js';

function weatherGlyph(id) {
  if (id === 'sun') return `<svg width="13" height="13" viewBox="0 0 16 16"><circle cx="8" cy="8" r="4" fill="#F2AE2E" stroke="#231A14" stroke-width="1.5"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.5 1.5M11.5 11.5L13 13M13 3l-1.5 1.5M4.5 11.5L3 13" stroke="#231A14" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  if (id === 'rain') return `<svg width="13" height="13" viewBox="0 0 16 16"><path d="M4 9h8a2.5 2.5 0 0 0 0-5 3.5 3.5 0 0 0-6.8-1A2.4 2.4 0 0 0 4 9z" fill="#82C2E3" stroke="#231A14" stroke-width="1.4"/><path d="M5 11l-1 3M8 11l-1 3M11 11l-1 3" stroke="#216E9C" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  if (id === 'heatwave') return `<svg width="13" height="13" viewBox="0 0 16 16"><circle cx="8" cy="7" r="4.5" fill="#E04E2B" stroke="#231A14" stroke-width="1.5"/><path d="M3 14c2-1.8 3.5 1.2 5 0s3 1.2 5 0" fill="none" stroke="#C94127" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  return `<svg width="13" height="13" viewBox="0 0 16 16"><path d="M2 6h12M3 9.5h10M4 13h8" stroke="#4D7E7E" stroke-width="2" stroke-linecap="round"/></svg>`;
}

export class GardenHud {
  constructor(game) {
    this.game = game;
    this.seedTier = 'all';
    this.el = {
      dayReadout: document.getElementById('day-readout'),
      calendarStrip: document.getElementById('calendar-strip'),
      goldVal: document.getElementById('gold-val'),
      canVal: document.getElementById('can-val'),
      canPill: document.getElementById('can-pill'),
      btnAlmanac: document.getElementById('btn-almanac'),
      btnMute: document.getElementById('btn-mute'),
      btnEndDay: document.getElementById('btn-end-day'),
      fairCard: document.getElementById('fair-card'),
      bedCard: document.getElementById('bed-card'),
      contractCard: document.getElementById('contract-card'),
      toolSlots: document.getElementById('tool-slots'),
      seedTierTabs: document.getElementById('seed-tier-tabs'),
      seedSlots: document.getElementById('seed-slots'),
      crateBonusTag: document.getElementById('crate-bonus-tag'),
      crateSlots: document.getElementById('crate-slots'),
      btnSellCrate: document.getElementById('btn-sell-crate'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalCard: document.getElementById('modal-card'),
      titleOverlay: document.getElementById('title-overlay'),
      btnStartGame: document.getElementById('btn-start-game'),
    };
    this.bindEvents();
  }

  bindEvents() {
    const toggleAlmanac = () => {
      this.game.modal = this.game.modal === 'almanac' ? null : 'almanac';
      this.sync();
    };
    this.el.calendarStrip.addEventListener('click', toggleAlmanac);
    this.el.btnAlmanac.addEventListener('click', toggleAlmanac);
    this.el.canPill.addEventListener('click', () => { this.game.refillCan(); this.sync(); });
    this.el.btnMute.addEventListener('click', () => { this.el.btnMute.textContent = audio.toggleMute() ? '✕' : '♪'; });
    this.el.btnEndDay.addEventListener('click', () => { this.game.endDay({ openModal: true }); this.sync(); });
    this.el.btnSellCrate.addEventListener('click', () => { this.game.sellHarvestCrate(); this.sync(); });
    this.el.btnStartGame.addEventListener('click', () => { this.game.started = true; audio.unlock(); this.sync(); });
    this.el.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.el.modalBackdrop && this.game.modal === 'almanac') {
        this.game.modal = null;
        this.sync();
      }
    });
  }

  sync() {
    const g = this.game;
    this.el.titleOverlay.classList.toggle('hidden', g.started);
    this.el.dayReadout.textContent = `SPRING · DAY ${g.day} / ${SEASON_DAYS}`;
    this.el.goldVal.textContent = `${g.gold}g`;
    this.el.canVal.textContent = `${g.canWater}/${g.canMax}`;
    this.el.btnEndDay.textContent = g.day >= SEASON_DAYS ? 'FINISH SEASON' : 'END DAY [SPACE]';

    this.renderCalendarStrip();
    this.renderSideLedger();
    this.renderToolSlots();
    this.renderSeedSatchel();
    this.renderHarvestCrate();
    this.renderModal();
  }

  renderCalendarStrip() {
    const g = this.game;
    const start = Math.max(1, Math.min(SEASON_DAYS - 7, g.day - 1));
    const end = Math.min(SEASON_DAYS, start + 7);
    let html = '';
    for (let d = start; d <= end; d++) {
      const f = g.forecast[d - 1];
      const wx = WEATHERS[f.weather];
      const cls = `cal-day-tile${d === g.day ? ' today' : ''}${f.event ? ' has-fair' : ''}`;
      const foot = f.event
        ? `<div class="cal-fair-tag">${f.event.mult}x FAIR</div>`
        : `<div class="cal-wx" style="color:${wx.color}">${wx.short}</div>`;
      html += `<div class="${cls}"><div class="cal-dnum">D${d}${d === g.day ? '·NOW' : ''}</div><div class="cal-wx">${weatherGlyph(f.weather)}</div>${foot}</div>`;
    }
    this.el.calendarStrip.innerHTML = html;
  }

  renderSideLedger() {
    const g = this.game;
    const activeEv = g.getActiveEvent();
    const nextEv = g.getNextEvent();
    const wx = WEATHERS[g.getTodayWeather()];

    this.el.fairCard.innerHTML = activeEv
      ? `<div class="sec-kicker"><span>TODAY'S FAIR</span><span style="color:#7B42A8">${activeEv.mult}x</span></div>
         <div class="sec-title">${activeEv.name}</div>
         <div class="sec-body"><b>${activeEv.banner}</b></div>
         <div class="sec-body"><b>Today:</b> ${wx.label}</div>`
      : `<div class="sec-kicker"><span>SEASON GOAL</span><span>IN ${nextEv.day - g.day}d</span></div>
         <div class="sec-title">${nextEv.short} · Day ${nextEv.day}</div>
         <div class="sec-body"><b>${nextEv.banner}</b></div>
         <div class="sec-body"><b>Today:</b> ${wx.label}</div>`;

    const bed = g.beds[g.selectedBedId] || g.beds[0];
    if (bed.hasOlla) {
      this.el.bedCard.innerHTML = `<div class="sec-kicker"><span>BED ${bed.label}</span><span>IRRIGATION</span></div>
        <div class="sec-title">Terracotta Drip Olla</div>
        <div class="sec-body">Auto-waters 4 adjacent beds (+46% moist) every dawn.</div>`;
    } else {
      const def = bed.crop ? CROPS[bed.crop.id] : null;
      const stage = def ? getCropStage(bed.crop.id, bed.crop.age) : -1;
      const comp = evaluateCompanionBonuses(g.beds, bed);
      const chips = [];
      if (bed.mulchDays > 0) chips.push(`<span class="tag-chip">Mulch ${bed.mulchDays}d</span>`);
      if (bed.fertility >= 75) chips.push(`<span class="tag-chip">Rich +25%</span>`);
      if (bed.fatigued) chips.push(`<span class="tag-chip" style="background:#FDE3D9;color:#8E2B1A">Fatigued</span>`);
      for (const lbl of comp.labels) chips.push(`<span class="tag-chip">${lbl}</span>`);

      this.el.bedCard.innerHTML = `
        <div class="sec-kicker"><span>BED ${bed.label}</span><span>CARRIES OVER</span></div>
        <div class="sec-title">${def ? `${def.name} (${STAGE_NAMES[stage]})` : 'Open Loam Bed'}</div>
        <div class="sec-body">${def ? `Growth ${bed.crop.age}/${def.days}d · ${SCHEDULES[def.schedule].label}` : 'Ready to sow or place Drip Olla.'}</div>
        <div class="mini-bars">
          <div class="mini-bar-row"><span style="width:34px">Moist</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:${bed.moisture}%;background:${bed.moisture < 30 ? '#D9542B' : '#2C8EC2'}"></div></div><span style="width:28px;text-align:right">${bed.moisture}%</span></div>
          <div class="mini-bar-row"><span style="width:34px">Soil</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:${bed.fertility}%;background:${bed.fertility >= 75 ? '#4E9946' : '#D49A2A'}"></div></div><span style="width:28px;text-align:right">${bed.fertility}%</span></div>
        </div>
        <div>${chips.join('')}</div>`;
    }

    const shortOrder = { 'early-cash': 'Quick Cart', 'fair-saffron': 'Fair Saffron', 'soil-steward': 'Living Loam' };
    this.el.contractCard.innerHTML = `
      <div class="sec-kicker"><span>SEASON ORDERS</span><span>[C]</span></div>
      ${g.contracts.map((c) => {
        const st = c.claimed ? '<span style="color:#2F7532">DONE</span>' : `${c.progress}/${c.targetCount}`;
        return `<div class="contract-mini"><span class="ord-name">${shortOrder[c.id] || c.title}</span><span class="ord-val">${st} · ${c.rewardGold}g</span></div>`;
      }).join('')}`;
  }

  renderToolSlots() {
    const g = this.game;
    this.el.toolSlots.innerHTML = TOOLS.map((t) => {
      const badge = t.id === 'water' ? `${g.canWater}/${g.canMax}` : t.cost ? `${t.cost}g` : '';
      return `<button class="slot-btn ${g.activeTool === t.id ? 'active' : ''}" data-tool="${t.id}" title="${t.name}: ${t.desc}">
        <span class="slot-key">${t.key}</span>${badge ? `<span class="slot-badge">${badge}</span>` : ''}
        <img src="${getToolIconDataUrl(t.id)}" alt="${t.name}" /><span class="slot-name">${t.name.split(' ').pop()}</span>
      </button>`;
    }).join('');
    this.el.toolSlots.querySelectorAll('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => { g.setTool(btn.dataset.tool); this.sync(); });
    });
  }

  renderSeedSatchel() {
    const g = this.game;
    const tiers = [['all', 'MIX'], ['quick', 'QUICK'], ['steady', 'REGROW'], ['jackpot', 'JACKPOT']];
    this.el.seedTierTabs.innerHTML = tiers
      .map(([id, lbl]) => `<button class="tier-tab ${this.seedTier === id ? 'active' : ''}" data-tier="${id}" type="button">${lbl}</button>`)
      .join('');
    this.el.seedTierTabs.querySelectorAll('[data-tier]').forEach((b) => {
      b.addEventListener('click', () => { this.seedTier = b.dataset.tier; this.renderSeedSatchel(); });
    });

    const list = this.seedTier === 'all'
      ? ['radish', 'pea', 'tomato', 'basil', 'saffron', 'pumpkin']
      : CROP_ORDER.filter((id) => CROPS[id].schedule === this.seedTier);

    this.el.seedSlots.innerHTML = list.map((id) => {
      const def = CROPS[id];
      const stock = g.seedStock[id] || 0;
      const active = g.activeTool === 'seed' && g.selectedSeed === id ? 'active' : '';
      const meta = def.regrowDays ? `${def.days}d·Reg` : `${def.days}d·${def.sellBase}g`;
      return `<button class="slot-btn seed-slot ${active}" data-seed="${id}" title="${def.name} (${def.seedCost}g -> ${def.sellBase}g, ${def.days}d): ${def.note}">
        <span class="slot-badge" style="background:${stock > 0 ? '#2E6B35' : '#231A14'}">${stock > 0 ? `x${stock}` : `${def.seedCost}g`}</span>
        <img src="${getCropIconDataUrl(id)}" alt="${def.name}" /><span class="slot-name">${def.short}</span><span class="slot-meta">${meta}</span>
      </button>`;
    }).join('');

    this.el.seedSlots.querySelectorAll('[data-seed]').forEach((btn) => {
      btn.addEventListener('click', () => { g.selectSeed(btn.dataset.seed); this.sync(); });
    });
  }

  renderHarvestCrate() {
    const g = this.game;
    const summary = g.getCrateSummary();
    const activeEv = g.getActiveEvent();
    this.el.crateBonusTag.textContent = activeEv ? `${activeEv.mult}x FAIR!` : '';
    this.el.crateSlots.innerHTML = summary.items.length === 0
      ? `<div class="crate-empty">Harvest ripe crops to fill crate</div>`
      : summary.items.slice(0, 4).map((it) => `
          <div class="crate-item" title="${CROPS[it.cropId].name}: ${it.count} x ${it.unitValue}g = ${it.lineTotal}g">
            <img src="${getCropIconDataUrl(it.cropId)}" alt="${CROPS[it.cropId].short}" /><span>x${it.count}</span>
          </div>`).join('');
    this.el.btnSellCrate.disabled = summary.totalCount === 0;
    this.el.btnSellCrate.textContent = summary.totalCount > 0 ? `SELL +${summary.totalValue}g` : 'SELL 0g';
  }

  renderModal() {
    const g = this.game;
    if (!g.modal) {
      this.el.modalBackdrop.classList.add('hidden');
      return;
    }
    this.el.modalBackdrop.classList.remove('hidden');
    this.el.modalCard.classList.toggle('dawn-card', g.modal === 'dawn' || g.modal === 'seasonEnd');
    if (g.modal === 'almanac') this.renderAlmanacModal();
    else if (g.modal === 'dawn') this.renderDawnModal();
    else if (g.modal === 'seasonEnd') this.renderSeasonEndModal();
  }

  renderAlmanacModal() {
    const g = this.game;
    const summary = g.getCrateSummary();
    const activeEv = g.getActiveEvent();
    const baseTotal = summary.items.reduce((s, it) => s + Math.round(it.lineTotal / (it.mult || 1)), 0);
    const fairGain = Math.max(0, summary.totalValue - baseTotal);

    const calCells = g.forecast.map((f) => {
      const wx = WEATHERS[f.weather];
      const cls = `cal-cell${f.day < g.day ? ' past' : ''}${f.day === g.day ? ' today' : ''}${f.event ? ' event' : ''}`;
      const evLabel = f.event ? `${f.day < g.day ? '✓ ' : ''}${f.event.mult}x ${f.event.short.split(' ')[0]}` : '';
      return `<div class="${cls}"><div class="cal-cell-top"><span>D${f.day}</span>${weatherGlyph(f.weather)}</div>
        <div style="font-size:9px;font-weight:800;color:${wx.color}">${wx.short}</div>
        ${evLabel ? `<div class="cal-cell-ev">${evLabel}</div>` : ''}</div>`;
    }).join('');

    const contractRows = g.contracts.map((c) => {
      const ready = !c.claimed && c.progress >= c.targetCount;
      const btn = c.claimed
        ? `<span class="tag-chip">CLAIMED</span>`
        : ready
        ? `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px"><span class="tag-chip" style="margin:0">${c.progress}/${c.targetCount} READY</span><button class="ink-btn gold-btn" data-claim="${c.id}" type="button">CLAIM +${c.rewardGold}g</button></div>`
        : `<span class="tag-chip" style="background:#FFF3D4;color:#6E3E0B">${c.progress}/${c.targetCount} · D${c.deadline}</span>`;
      return `<div class="contract-row"><div><div style="font-size:9.5px;font-weight:900;color:#7B42A8">${c.strategy}</div>
        <div style="font-weight:900;font-size:12.5px">${c.title} (+${c.rewardGold}g)</div>
        <div style="font-size:11px;color:#594637">${c.desc}</div></div><div>${btn}</div></div>`;
    }).join('');

    const upgradeHtml = UPGRADES.map((u) => {
      const owned = g.upgrades[u.id];
      return `<div class="upgrade-item ${owned ? 'owned' : ''}">
        <div><div style="font-weight:900;font-size:11.5px">${u.name}</div><div style="font-size:10.5px;color:#594637;line-height:1.25">${u.desc}</div></div>
        <div>${owned ? `<span class="tag-chip">INSTALLED</span>` : `<button class="ink-btn cream-btn" data-upgrade="${u.id}" ${g.gold >= u.cost ? '' : 'disabled'} type="button">BUY ${u.cost}g</button>`}</div>
      </div>`;
    }).join('');

    const crateItemsHtml = summary.totalCount > 0
      ? summary.items.map((it) => `
          <div class="ledger-line">
            <span class="ledger-crop"><img src="${getCropIconDataUrl(it.cropId)}" alt="" /><b>${CROPS[it.cropId].name}</b> ×${it.count}</span>
            <span>${it.mult > 1 ? `<span class="fair-pill">${it.mult}x FAIR</span> ` : ''}<b>${it.lineTotal}g</b></span>
          </div>`).join('')
      : `<div style="font-size:11px;color:#594637;padding:4px 0">Harvest ripe crops to fill the Market Crate.</div>`;

    const tradeoffBar = summary.totalCount > 0 && fairGain > 0
      ? `<div class="tradeoff-strip"><span>Base Day Sell: <b>${baseTotal}g</b></span><span>→</span><span>Day ${g.day} Fair: <b style="color:#7B42A8">${summary.totalValue}g</b></span><span class="fair-gain">+${fairGain}g BONUS!</span></div>`
      : '';

    this.el.modalCard.innerHTML = `
      <div class="modal-banner">
        <div>
          <div class="banner-title">SPRING ALMANAC · DAY ${g.day} OF ${SEASON_DAYS}${activeEv ? ` — ${activeEv.name.toUpperCase()}` : ''}</div>
          <div class="banner-sub">Compare quick cash vs 8–10d Fair jackpots, plan around Sirocco heatwaves, and upgrade your terrace tools.</div>
        </div>
        <button id="btn-close-modal" class="ink-btn cream-btn" type="button">BACK TO GARDEN [ESC]</button>
      </div>
      <div class="almanac-grid">
        <div>
          <div class="sub-box">
            <div class="sub-box-head"><span>28-DAY SEASON CALENDAR &amp; WEATHER FORECAST</span><span>GOLD: ${g.gold}g</span></div>
            <div class="cal-28-grid">${calCells}</div>
          </div>
          <div class="sub-box" style="margin-top:8px">
            <div class="sub-box-head">
              <span>MARKET CRATE LEDGER ${activeEv ? `(${activeEv.mult}x ACTIVE!)` : ''}</span>
              <button id="btn-modal-sell" class="ink-btn gold-btn" ${summary.totalCount === 0 ? 'disabled' : ''} type="button">SELL CRATE (+${summary.totalValue}g)</button>
            </div>
            ${tradeoffBar}
            <div class="ledger-lines">${crateItemsHtml}</div>
          </div>
        </div>
        <div class="card-stack">
          <div class="sub-box"><div class="sub-box-head"><span>PLANTING CHOICES &amp; SEASON ORDERS</span><span>RISK vs REWARD</span></div>${contractRows}</div>
          <div class="sub-box"><div class="sub-box-head"><span>COURTYARD WORKSHOP UPGRADES</span><span>PERSIST ALL SEASON</span></div><div class="upgrade-grid">${upgradeHtml}</div></div>
        </div>
      </div>`;

    this.el.modalCard.querySelector('#btn-close-modal').addEventListener('click', () => { g.modal = null; this.sync(); });
    const sellBtn = this.el.modalCard.querySelector('#btn-modal-sell');
    if (sellBtn) sellBtn.addEventListener('click', () => { g.sellHarvestCrate(); this.sync(); });
    this.el.modalCard.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', () => { g.claimContract(b.dataset.claim); this.sync(); }));
    this.el.modalCard.querySelectorAll('[data-upgrade]').forEach((b) => b.addEventListener('click', () => { g.buyUpgrade(b.dataset.upgrade); this.sync(); }));
  }

  renderDawnModal() {
    const g = this.game;
    const s = g.dawnSummary;
    const nextW = WEATHERS[s.nextWeather];
    const ripeTxt = s.newlyRipeNames?.length ? s.newlyRipeNames.join(', ') : 'Steady vegetative growth across watered beds';
    const prevM = s.prevMoisture ?? Math.min(100, s.avgMoisture + 10);
    const prevF = s.prevFertility ?? Math.min(100, s.avgFertility + 5);

    // Labelled 4-day harvest gold sparkline
    const hist = s.goldHistory || [120, 210, 290, Math.max(80, s.dayGoldEarned)];
    const maxV = Math.max(...hist, 100);
    const coords = hist.map((v, i) => [24 + i * 50, 44 - Math.round((v / maxV) * 23)]);
    const pts = coords.map(([x, y]) => `${x},${y}`).join(' ');
    const dots = coords.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#C85A32" stroke="#231A14" stroke-width="1.5"/>`).join('');
    const startLbl = `${hist[0]}g`;
    const peakLbl = `${hist[hist.length - 1].toLocaleString('en-US')}g`;

    this.el.modalCard.innerHTML = `
      <div class="modal-banner">
        <div>
          <div class="banner-title">DAWN ALMANAC · DAY ${s.fromDay} → DAY ${s.toDay}</div>
          <div class="banner-sub">Overnight crop growth, water &amp; soil fertility carryover ledger</div>
        </div>
        <div class="stat-pill gold-pill"><span class="stat-lbl">PURSE</span><strong>${g.gold}g</strong></div>
      </div>

      <div class="dawn-kpis">
        <div class="dawn-kpi"><div class="k-num">+${s.grownCount}</div><div class="k-lbl">CROPS GREW</div></div>
        <div class="dawn-kpi"><div class="k-num" style="color:#2E6E32">${s.newlyRipeCount}</div><div class="k-lbl">NEWLY RIPE</div></div>
        <div class="dawn-kpi"><div class="k-num" style="color:#1C6D9C">${s.avgMoisture}%</div><div class="k-lbl">MOIST CARRIED</div></div>
        <div class="dawn-kpi"><div class="k-num" style="color:#9E5E12">+${s.dayGoldEarned}g</div><div class="k-lbl">DAY ${s.fromDay} GOLD</div></div>
      </div>

      <div class="dawn-carry-grid">
        <div class="sub-box">
          <div class="sub-box-head"><span>SOIL &amp; WATER CARRYOVER</span><span>OLLA: +${s.ollaIrrigated} BEDS</span></div>
          <div class="mini-bar-row" style="margin-bottom:6px">
            <span style="width:52px">Moisture</span>
            <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${s.avgMoisture}%;background:#2C8EC2"></div></div>
            <span style="white-space:nowrap">${prevM}% → <b>${s.avgMoisture}%</b></span>
          </div>
          <div class="mini-bar-row">
            <span style="width:52px">Fertility</span>
            <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${s.avgFertility}%;background:#4E9946"></div></div>
            <span style="white-space:nowrap">${prevF}% → <b>${s.avgFertility}%</b></span>
          </div>
        </div>
        <div class="sub-box" style="display:flex;flex-direction:column;justify-content:space-between">
          <div class="sub-box-head"><span>4-DAY GOLD TREND</span><span>D${Math.max(1, s.fromDay - 3)}–D${s.fromDay}</span></div>
          <svg width="204" height="52" viewBox="0 0 204 52" style="display:block;margin:0 auto">
            <line x1="12" y1="45" x2="192" y2="45" stroke="rgba(35,26,20,0.22)" stroke-width="1"/>
            <polyline points="${pts}" fill="none" stroke="#C85A32" stroke-width="2.6" stroke-linejoin="round"/>
            ${dots}
            <text x="12" y="30" font-size="9.5" font-weight="800" fill="#594637">${startLbl}</text>
            <text x="192" y="11" text-anchor="end" font-size="10.5" font-weight="900" fill="#9E3F1D">${peakLbl}</text>
          </svg>
        </div>
      </div>

      <div class="dawn-list">
        <div class="dawn-row"><span>Freshly Ripe This Morning</span><span style="color:#2E6E32">${ripeTxt}</span></div>
        <div class="dawn-row"><span>Day ${s.toDay} Weather Forecast</span><span style="color:${nextW.color}">${nextW.label} — ${nextW.hint}</span></div>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button id="btn-dawn-almanac" class="ink-btn cream-btn" type="button">OPEN 28-DAY ALMANAC</button>
        <button id="btn-start-next-day" class="ink-btn terra-btn lg-btn" type="button">START DAY ${s.toDay} [SPACE]</button>
      </div>`;

    this.el.modalCard.querySelector('#btn-dawn-almanac').addEventListener('click', () => { g.modal = 'almanac'; this.sync(); });
    this.el.modalCard.querySelector('#btn-start-next-day').addEventListener('click', () => { g.modal = null; this.sync(); });
  }

  renderSeasonEndModal() {
    const g = this.game;
    const rank = g.totalEarned >= 2400 ? 'Master Botanist' : g.totalEarned >= 1400 ? 'Terrace Steward' : 'Apprentice Gardener';
    this.el.modalCard.innerHTML = `
      <div class="modal-banner">
        <div><div class="banner-title">SPRING HARVEST COMPLETE · DAY 28 FROST</div><div class="banner-sub">Final Terrace Almanac Tally — ${rank}</div></div>
      </div>
      <div class="dawn-kpis">
        <div class="dawn-kpi"><div class="k-num">${g.totalEarned}g</div><div class="k-lbl">SEASON EARNED</div></div>
        <div class="dawn-kpi"><div class="k-num">${g.gold}g</div><div class="k-lbl">FINAL PURSE</div></div>
        <div class="dawn-kpi"><div class="k-num">${g.contracts.filter((c) => c.claimed).length}/3</div><div class="k-lbl">ORDERS WON</div></div>
        <div class="dawn-kpi"><div class="k-num">${Object.values(g.upgrades).filter(Boolean).length}/4</div><div class="k-lbl">UPGRADES</div></div>
      </div>
      <div style="display:flex;justify-content:flex-end"><button id="btn-new-season" class="ink-btn terra-btn lg-btn" type="button">PLANT NEW SPRING [R]</button></div>`;
    this.el.modalCard.querySelector('#btn-new-season').addEventListener('click', () => { g.reset(g.seed + 1); g.started = true; this.sync(); });
  }
}
