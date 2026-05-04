/* ═══════════════════════════════════════════════════════════════
   IntraDay Pro — app.js  (NSE & BSE Indian Market Edition)
   Covers: 35 NSE + 20 BSE stocks · ₹ prices · IST clock
           Exchange filter (All/NSE/BSE) · Yahoo Finance live data
   ═══════════════════════════════════════════════════════════════ */
'use strict';

// ── State ──────────────────────────────────────────────────────
let lists = {
  CapALL: {buy:[], sell:[]},
  CapLargeCap: {buy:[], sell:[]},
  CapMidCap: {buy:[], sell:[]},
  CapSmallCap: {buy:[], sell:[]}
};
let activeChart = null;
let refreshTimer = null;
let currentFilter = 'ALL'; // Exchange filter
let currentTF = 'intraday';
let currentCap = 'ALL';

const NSE_OPEN_H = 9,  NSE_OPEN_M = 15;
const NSE_CLOSE_H = 15, NSE_CLOSE_M = 30;

// ── Full Stock Name Map ────────────────────────────────────────
const NAMES = {
  RELIANCE:'Reliance Industries', TCS:'Tata Consultancy Svcs',
  HDFCBANK:'HDFC Bank', INFY:'Infosys', ICICIBANK:'ICICI Bank',
  SBIN:'State Bank of India', WIPRO:'Wipro', BAJFINANCE:'Bajaj Finance',
  AXISBANK:'Axis Bank', TATAMOTORS:'Tata Motors', HINDUNILVR:'Hindustan Unilever',
  KOTAKBANK:'Kotak Mahindra Bank', LT:'Larsen & Toubro', MARUTI:'Maruti Suzuki',
  SUNPHARMA:'Sun Pharmaceutical', TITAN:'Titan Company', NTPC:'NTPC',
  POWERGRID:'Power Grid Corp', ASIANPAINT:'Asian Paints', ADANIENT:'Adani Enterprises',
  HCLTECH:'HCL Technologies', TECHM:'Tech Mahindra', BAJAJFINSV:'Bajaj Finserv',
  INDUSINDBK:'IndusInd Bank', TATASTEEL:'Tata Steel', ONGC:'ONGC',
  COALINDIA:'Coal India', CIPLA:'Cipla', DRREDDY:"Dr. Reddy's Labs",
  GRASIM:'Grasim Industries', NESTLEIND:'Nestle India',
  ULTRACEMCO:'UltraTech Cement', BRITANNIA:'Britannia Industries',
  APOLLOHOSP:'Apollo Hospitals', JSWSTEEL:'JSW Steel',
  ADANIGREEN:'Adani Green Energy', ADANIPOWER:'Adani Power',
  OLAELECTRIC:'Ola Electric', THANGAMAYL:'Thangamayil Jewellery',
};

const SECTORS = {
  RELIANCE:'Energy & Retail', TCS:'IT Services', HDFCBANK:'Private Banking',
  INFY:'IT Services', ICICIBANK:'Private Banking', SBIN:'PSU Banking',
  WIPRO:'IT Services', BAJFINANCE:'NBFC', AXISBANK:'Private Banking',
  TATAMOTORS:'Automobile', HINDUNILVR:'FMCG', KOTAKBANK:'Private Banking',
  LT:'Infrastructure', MARUTI:'Automobile', SUNPHARMA:'Pharma',
  TITAN:'Consumer Goods', NTPC:'Power / PSU', POWERGRID:'Power / PSU',
  ASIANPAINT:'Paints', ADANIENT:'Conglomerate', HCLTECH:'IT Services',
  TECHM:'IT Services', BAJAJFINSV:'Insurance / NBFC', INDUSINDBK:'Private Banking',
  TATASTEEL:'Metals & Mining', ONGC:'Oil & Gas / PSU', COALINDIA:'Mining / PSU',
  CIPLA:'Pharma', DRREDDY:'Pharma', GRASIM:'Diversified',
  NESTLEIND:'FMCG', ULTRACEMCO:'Cement', BRITANNIA:'FMCG',
  APOLLOHOSP:'Healthcare', JSWSTEEL:'Metals & Mining',
  ADANIGREEN:'Renewable Energy', ADANIPOWER:'Power / Adani',
  OLAELECTRIC:'Electric Vehicles', THANGAMAYL:'Jewellery',
};

// ── Init ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  startISTClock();
  updateMarketStatus();
  loadDashboard();
  loadWatchlist();
  scheduleAutoRefresh();
  setInterval(updateMarketStatus, 60_000);
});

// ── IST helpers ─────────────────────────────────────────────
function getIST() {
  // Use Intl to correctly convert to Asia/Kolkata regardless of system timezone
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const p = {};
  parts.forEach(x => { p[x.type] = x.value; });
  return {
    h:   parseInt(p.hour,   10),
    m:   parseInt(p.minute, 10),
    s:   parseInt(p.second, 10),
    day: new Date(`${p.year}-${p.month}-${p.day}T12:00:00+05:30`).getDay(),
  };
}

// ── IST Clock ─────────────────────────────────────────────
function startISTClock() {
  const el = document.getElementById('liveTime');
  const tick = () => {
    const { h, m, s } = getIST();
    const ap  = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    el.textContent = `${String(h12).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')} ${ap} IST`;
  };
  tick(); setInterval(tick, 1000);
}

// ── Market Status (IST) ────────────────────────────────────────
function updateMarketStatus() {
  const { h, m, day } = getIST();
  const mins  = h * 60 + m;
  const open  = NSE_OPEN_H  * 60 + NSE_OPEN_M;
  const close = NSE_CLOSE_H * 60 + NSE_CLOSE_M;
  const isOpen = (day >= 1 && day <= 5) && (mins >= open && mins <= close);

  const dot   = document.getElementById('statusDot');
  const txt   = document.getElementById('statusText');
  const badge = document.getElementById('marketBadge');

  if (isOpen) {
    badge.style.cssText = 'background:rgba(5,150,105,0.1);border-color:rgba(5,150,105,0.25)';
    dot.style.cssText   = 'background:#059669;box-shadow:0 0 8px #059669;animation:blink 2s infinite';
    txt.style.color     = '#059669';
    txt.textContent     = 'NSE · BSE LIVE';
  } else {
    const isWeekend = day === 0 || day === 6;
    badge.style.cssText = 'background:rgba(202,138,4,0.08);border-color:rgba(202,138,4,0.2)';
    dot.style.cssText   = 'background:#ca8a04;box-shadow:0 0 6px #ca8a04;animation:none';
    txt.style.color     = '#ca8a04';
    txt.textContent     = isWeekend ? 'MARKET CLOSED (Weekend)' : 'NSE · BSE CLOSED';
  }
  return isOpen;
}

// ── Auto Refresh ───────────────────────────────────────────────
function scheduleAutoRefresh() {
  clearInterval(refreshTimer);
  refreshTimer = setInterval(() => {
    if (updateMarketStatus()) {
      showToast('⟳  Auto-refreshing NSE & BSE data…');
      loadDashboard(true);
    }
  }, 5 * 60_000);
}

function refreshAll() {
  const btn = document.getElementById('refreshBtn');
  btn.disabled = true;
  showToast('📡 Fetching live NSE & BSE data…');
  loadDashboard(true).finally(() => { btn.disabled = false; });
}

// ── Load Dashboard ─────────────────────────────────────────────
async function loadDashboard(force = false) {
  showLoader(true);
  try {
    const url  = `api.php?action=dashboard&tf=${currentTF}${force ? '&_=' + Date.now() : ''}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    if (!json.success) throw new Error(json.error || 'API error');

    // Store pre-computed lists
    lists.CapALL      = { buy: json.top5BuyALL || [],      sell: json.top5SellALL || [] };
    lists.CapLargeCap = { buy: json.top5BuyLargeCap || [], sell: json.top5SellLargeCap || [] };
    lists.CapMidCap   = { buy: json.top5BuyMidCap || [],   sell: json.top5SellMidCap || [] };
    lists.CapSmallCap = { buy: json.top5BuySmallCap || [], sell: json.top5SellSmallCap || [] };

    // Stats
    const bAll = lists.CapALL.buy, sAll = lists.CapALL.sell;
    document.getElementById('statScanned').textContent = json.totalScanned || '—';
    document.getElementById('statBuy').textContent     = bAll.filter(s => s.score >= 4).length;
    document.getElementById('statSell').textContent    = sAll.filter(s => s.score <= -4).length;

    const ist = toIST(json.timestamp);
    document.getElementById('statTime').textContent = ist;
    document.getElementById('scanCount').textContent =
      `Scanned ${json.totalScanned || '—'} ${currentCap} stocks in ${currentTF} mode`;

    renderLists();
  } catch (err) {
    showToast('⚠  ' + err.message, 'error');
    console.error(err);
  } finally {
    showLoader(false);
  }
}

function toIST(ts) {
  if (!ts) return '—';
  const d = new Date(ts.replace(' ', 'T') + '+05:30');
  return d.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit', minute: '2-digit',
    hour12: true,
  }).toUpperCase();
}

// ── Exchange Filter ────────────────────────────────────────────
function filterExchange(exch) {
  currentFilter = exch;

  // Update nav buttons
  ['ALL','NSE','BSE'].forEach(e => {
    const btn = document.getElementById('nav' + (e === 'ALL' ? 'All' : e));
    if (btn) btn.classList.toggle('active-nav', e === exch);
  });

  // Filter bar
  const bar   = document.getElementById('filterBar');
  const label = document.getElementById('filterLabel');
  if (exch === 'ALL') {
    bar.style.display = 'none';
  } else {
    bar.style.display = 'flex';
    label.textContent = `Showing: ${exch} stocks only`;
    label.style.color = exch === 'NSE' ? 'var(--nse-color)' : 'var(--bse-color)';
    bar.style.background    = exch === 'NSE' ? 'var(--nse-dim)' : 'var(--bse-dim)';
    bar.style.borderColor   = exch === 'NSE' ? 'rgba(59,130,246,0.2)' : 'rgba(249,115,22,0.2)';
  }

  renderLists();
}

// ── Timeframe & Cap Filters ──────────────────────────────────────
function setTF(tf) {
  if (currentTF === tf) return;
  currentTF = tf;
  document.querySelectorAll('.tf-tabs .btn-ghost').forEach(b => b.classList.remove('active-tf'));
  document.getElementById(`tf-${tf}`).classList.add('active-tf');
  const btn = document.getElementById(`tf-${tf}`);
  btn.style.color = "var(--accent)"; btn.style.borderColor = "var(--accent)";
  document.querySelectorAll('.tf-tabs .btn-ghost:not(.active-tf)').forEach(b => {
      b.style.color = "var(--text-2)"; b.style.borderColor = "transparent";
  });
  loadDashboard(false);
}

function setCap(cap) {
  if (currentCap === cap) return;
  currentCap = cap;
  const idCap = cap === 'ALL' ? 'all' : (cap === 'Large Cap' ? 'large' : (cap === 'Mid Cap' ? 'mid' : 'small'));
  document.querySelectorAll('.cap-tabs .btn-ghost').forEach(b => b.classList.remove('active-cap'));
  document.getElementById(`cap-${idCap}`).classList.add('active-cap');
  const btn = document.getElementById(`cap-${idCap}`);
  btn.style.color = "var(--accent)"; btn.style.borderColor = "var(--accent)";
  document.querySelectorAll('.cap-tabs .btn-ghost:not(.active-cap)').forEach(b => {
      b.style.color = "var(--text-2)"; b.style.borderColor = "transparent";
  });
  renderLists();
}

// ── Render Buy/Sell Lists ──────────────────────────────────────
function renderLists() {
  const capKey = 'Cap' + currentCap.replace(' ', '');
  const sourceList = lists[capKey] || lists.CapALL;
  
  let buyList  = sourceList.buy;
  let sellList = sourceList.sell;

  if (currentFilter !== 'ALL') {
    buyList  = buyList.filter(s => s.exchange === currentFilter);
    sellList = sellList.filter(s => s.exchange === currentFilter);
  }
  
  renderList('buyList',  buyList.slice(0,5),  'buy');
  renderList('sellList', sellList.slice(0,5), 'sell');
}

function renderList(id, stocks, type) {
  const el = document.getElementById(id);
  el.innerHTML = '';
  if (!stocks.length) {
    el.innerHTML = `<div style="padding:28px;text-align:center;color:var(--text-3);font-size:.82rem">No ${currentFilter} stocks in this list</div>`;
    return;
  }
  stocks.forEach((s, i) => el.appendChild(buildRow(s, i + 1, type)));
}

function buildRow(s, rank, type) {
  const isBuy  = type === 'buy';
  const isPos  = s.changePct >= 0;
  const ticker = s.ticker || s.symbol.replace('.NS','').replace('.BO','');
  const name   = s.fullName || NAMES[ticker] || ticker;
  const sect   = s.sector   || SECTORS[ticker] || 'NSE Equity';
  const exch   = s.exchange || (s.symbol.endsWith('.NS') ? 'NSE' : 'BSE');

  const exchCls = exch === 'NSE' ? 'exch-nse' : 'exch-bse';
  const scoreC  = s.score > 0 ? 'score-bull' : (s.score < 0 ? 'score-bear' : 'score-neut');

  const dots = ['EMA9','EMA21','RSI','VWAP','MACD','STOCH','BB','ATR'].map(k => {
    const sig = s.indicators?.[k]?.signal || 'NEUT';
    return `<div class="ind-dot ind-${sig.toLowerCase()}" title="${k}: ${sig}"></div>`;
  }).join('');

  const div = document.createElement('div');
  div.className = `stock-row ${isBuy ? 'buy-row' : 'sell-row'}`;
  div.innerHTML = `
    <div class="row-rank">${rank}</div>
    <div class="row-info">
      <div class="row-sym">
        ${ticker}
        <span class="exch-badge ${exchCls}">${exch}</span>
      </div>
      <div class="row-name">${name}</div>
    </div>
    <div class="row-indicators">${dots}</div>
    <div class="row-score ${scoreC}">${s.score >= 0 ? '+' + s.score : s.score}</div>
    <div class="row-price">
      <div class="row-price-val">₹${s.price.toFixed(2)}</div>
      <div class="row-change ${isPos ? 'change-pos' : 'change-neg'}">
        ${isPos ? '▲' : '▼'} ₹${Math.abs(s.change).toFixed(2)} (${Math.abs(s.changePct).toFixed(2)}%)
      </div>
    </div>
    <div class="row-arrow"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg></div>
  `;
  div.onclick = () => openModal(s.symbol);
  return div;
}

// ── Search Stock ───────────────────────────────────────────────
function searchStock() {
  const q = document.getElementById('searchInput').value.trim().toUpperCase();
  if (!q) return;
  openModal(q);
}

// ── Format ₹ (Indian system) ───────────────────────────────────
function fmtINR(p) {
  if (p == null) return '—';
  const v = parseFloat(p);
  return '₹' + v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtVol(v) {
  if (!v) return '—';
  if (v >= 1e7) return (v / 1e7).toFixed(2) + ' Cr';
  if (v >= 1e5) return (v / 1e5).toFixed(2) + ' L';
  if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
  return String(v);
}

// ── Stock Modal ────────────────────────────────────────────────
async function openModal(symbol) {
  const ticker = symbol.replace('.NS','').replace('.BO','');
  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById('modalInner').innerHTML =
    `<div class="modal-loading"><div class="spin-ring"></div><p>Analysing ${NAMES[ticker] || ticker}…</p></div>`;
  try {
    const resp = await fetch(`api.php?action=stock&symbol=${encodeURIComponent(symbol)}&tf=${currentTF}&_=${Date.now()}`);
    const json = await resp.json();
    if (!json.success) throw new Error(json.error);
    renderDetail(json.data);
  } catch (e) {
    document.getElementById('modalInner').innerHTML =
      `<div class="modal-loading"><p style="color:var(--bear)">Error: ${e.message}</p></div>`;
  }
}

function closeStockModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  if (activeChart) { activeChart.destroy(); activeChart = null; }
}

function closeModal(e) {
  if (e.target === document.getElementById('modalOverlay')) closeStockModal();
}

// ── Render Detail Modal ────────────────────────────────────────
function renderDetail(d) {
  const isPos  = d.changePct >= 0;
  const plan   = d.tradePlan;
  const ctx    = d.context;
  const ticker = d.ticker || d.symbol.replace('.NS','').replace('.BO','');
  const name   = d.fullName || NAMES[ticker] || ticker;
  const sect   = d.sector || SECTORS[ticker] || 'Indian Equity';
  const exch   = d.exchange || (d.symbol.endsWith('.NS') ? 'NSE' : 'BSE');
  const dir    = plan.direction;
  const dirCls = dir === 'BUY' ? 'dir-buy' : (dir === 'SELL' ? 'dir-sell' : 'dir-neut');
  const exchCls = exch === 'NSE' ? 'exch-nse' : 'exch-bse';

  const srcHtml = d.source === 'yahoo_live'
    ? `<span class="src-live">● Live data · Yahoo Finance · ${exch} · ${d.exchangeFull || exch}</span>`
    : `<span class="src-sim">⚡ Simulated data (market closed or unavailable)</span>`;

  document.getElementById('modalInner').innerHTML = `
    <!-- Header -->
    <div class="detail-header">
      <div class="detail-left">
        <div class="detail-sym">
          ${name}
          <span class="exch-badge ${exchCls}" style="font-size:.7rem;padding:3px 10px">${exch}</span>
        </div>
        <div class="detail-sector">${sect} · ${d.symbol}</div>
        <div class="detail-ohlc">
          <div class="ohlc-item"><div class="ohlc-label">Prev Close</div><div class="ohlc-val">${fmtINR(d.prevClose)}</div></div>
          <div class="ohlc-item"><div class="ohlc-label">Open</div><div class="ohlc-val">${fmtINR(d.open)}</div></div>
          <div class="ohlc-item"><div class="ohlc-label">High</div><div class="ohlc-val" style="color:var(--bull)">${fmtINR(d.high)}</div></div>
          <div class="ohlc-item"><div class="ohlc-label">Low</div><div class="ohlc-val" style="color:var(--bear)">${fmtINR(d.low)}</div></div>
          <div class="ohlc-item"><div class="ohlc-label">Volume</div><div class="ohlc-val">${fmtVol(d.volume)}</div></div>
        </div>
      </div>
      <div class="detail-price-block">
        <div class="detail-price">${fmtINR(d.price)}</div>
        <div class="detail-chg ${isPos?'change-pos':'change-neg'}">
          ${isPos?'▲':'▼'} ${fmtINR(Math.abs(d.change))} (${Math.abs(d.changePct||0).toFixed(2)}%)
        </div>
      </div>
    </div>

    <!-- Direction -->
    <div class="dir-badge ${dirCls}">
      ${ dir==='BUY'  ? '▲ INTRADAY BUY SIGNAL · '+exch
       : dir==='SELL' ? '▼ INTRADAY SELL SIGNAL · '+exch
       :                '● NEUTRAL — WAIT FOR CLEARER SIGNAL' }
    </div>

    <!-- Signal strength bar -->
    ${buildScoreBar(d.score)}

    <!-- Chart -->
    <div class="chart-wrap">
      <div class="chart-title">
        ${currentTF === 'intraday' ? '5-MIN' : (currentTF === 'tomorrow' ? 'DAILY' : 'WEEKLY')} CANDLES — PRICE · EMA 9 · EMA 21 · VWAP · ${exch}
      </div>
      <div class="chart-legend">
        <div class="legend-item"><div class="legend-line" style="background:#4facfe;height:3px"></div> Price</div>
        <div class="legend-item"><div class="legend-line" style="background:#00e676"></div> EMA 9</div>
        <div class="legend-item"><div class="legend-line" style="background:#a78bfa"></div> EMA 21</div>
        <div class="legend-item"><div class="legend-line" style="background:#f59e0b;border-top:2px dashed #f59e0b;height:0;width:18px"></div> VWAP</div>
      </div>
      <div class="chart-canvas-wrap">
        <canvas id="mainChart"></canvas>
      </div>
    </div>

    <!-- 8 Indicators -->
    ${buildIndicators(d.indicators)}

    <!-- Trade Plan -->
    ${buildTradePlan(plan, dir)}

    <!-- Context -->
    ${buildCtx(ctx)}

    <!-- Source -->
    <div class="source-tag">${srcHtml}</div>
  `;

  setTimeout(() => renderChart(d), 50);
}

// ── Score Bar ──────────────────────────────────────────────────
function buildScoreBar(score) {
  const max  = 8;
  const bull = Math.max(0, score);
  const bear = Math.max(0, -score);
  const neut = max - bull - bear;
  const segs =
    Array(bull).fill('<div class="signal-seg" style="background:var(--bull)"></div>').join('') +
    Array(neut).fill('<div class="signal-seg" style="background:var(--neut)"></div>').join('') +
    Array(bear).fill('<div class="signal-seg" style="background:var(--bear)"></div>').join('');
  const col = score > 0 ? 'var(--bull)' : score < 0 ? 'var(--bear)' : 'var(--neut)';
  return `<div class="signal-bar">
    <span class="signal-bar-label">SIGNAL STRENGTH</span>
    ${segs}
    <span class="signal-score" style="color:${col}">${score>0?'+':''}${score}/${max}</span>
  </div>`;
}

// ── Indicators ─────────────────────────────────────────────────
function buildIndicators(inds) {
  if (!inds) return '';
  const defs = [
    { k:'EMA9',  label:'EMA 9',      fmt: v => fmtINR(parseFloat(v)) },
    { k:'EMA21', label:'EMA 21',     fmt: v => fmtINR(parseFloat(v)) },
    { k:'RSI',   label:'RSI 14',     fmt: v => parseFloat(v).toFixed(1) },
    { k:'VWAP',  label:'VWAP',       fmt: v => fmtINR(parseFloat(v)) },
    { k:'MACD',  label:'MACD',       fmt: v => parseFloat(v).toFixed(3) },
    { k:'STOCH', label:'Stoch %K',   fmt: v => parseFloat(v).toFixed(1) + '%' },
    { k:'BB',    label:'BB Width',   fmt: v => { try { const b=JSON.parse(v); return fmtINR(b.upper-b.lower); } catch { return '—'; } } },
    { k:'ATR',   label:'ATR 14 (₹)', fmt: v => '₹' + parseFloat(v).toFixed(2) },
  ];
  const cards = defs.map(({ k, label, fmt }) => {
    const ind = inds[k]; if (!ind) return '';
    return `<div class="ind-card">
      <div class="ind-name">${label}</div>
      <div class="ind-val">${fmt(ind.value)}</div>
      <span class="ind-sig sig-${ind.signal}">${ind.signal}</span>
    </div>`;
  }).join('');
  return `<div class="indicators-grid">${cards}</div>`;
}

// ── Trade Plan ─────────────────────────────────────────────────
function buildTradePlan(plan, dir) {
  const tCol = dir === 'SELL' ? 'var(--bear)' : 'var(--bull)';
  const risk = Math.abs(plan.entry - plan.stopLoss);
  const rew  = Math.abs(plan.entry - plan.target2);
  return `<div class="trade-plan">
    <div class="plan-card">
      <div class="plan-title">
        <div class="plan-icon">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
        </div>
        ENTRY &amp; TARGETS (₹)
      </div>
      <div class="entry-row">
        <span class="entry-label">Entry Price</span>
        <span class="entry-val">${fmtINR(plan.entry)}</span>
      </div>
      <div class="target-row">
        <span class="target-label">🎯 Target 1</span>
        <span class="target-val" style="color:${tCol}">${fmtINR(plan.target1)}</span>
        <span class="target-rr">${plan.rr1}</span>
      </div>
      <div class="target-row">
        <span class="target-label">🎯 Target 2</span>
        <span class="target-val" style="color:${tCol}">${fmtINR(plan.target2)}</span>
        <span class="target-rr">${plan.rr2}</span>
      </div>
      <div class="target-row">
        <span class="target-label">🎯 Target 3</span>
        <span class="target-val" style="color:${tCol}">${fmtINR(plan.target3)}</span>
        <span class="target-rr">${plan.rr3}</span>
      </div>
    </div>
    <div class="plan-card">
      <div class="plan-title">
        <div class="plan-icon" style="background:var(--bear-dim);color:var(--bear)">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        </div>
        RISK MANAGEMENT (₹)
      </div>
      <div class="stop-row">
        <span class="stop-label">⛔ Stop Loss</span>
        <span class="stop-val">${fmtINR(plan.stopLoss)}</span>
      </div>
      <div class="atr-note">ATR-based · 1.5× ATR = ₹${parseFloat(plan.atr).toFixed(2)}</div>
      <div style="margin-top:12px">
        <div class="target-row">
          <span class="target-label">Risk (SL distance)</span>
          <span class="target-val" style="color:var(--bear)">${fmtINR(risk)}</span>
        </div>
        <div class="target-row">
          <span class="target-label">Reward @ T2</span>
          <span class="target-val" style="color:${tCol}">${fmtINR(rew)}</span>
        </div>
        <div class="target-row">
          <span class="target-label">Direction</span>
          <span class="target-val" style="font-weight:900;color:${dir==='BUY'?'var(--bull)':'var(--bear)'}">${dir}</span>
        </div>
      </div>
    </div>
  </div>`;
}

// ── Context cards ──────────────────────────────────────────────
function buildCtx(ctx) {
  if (!ctx) return '';
  return `<div class="ctx-grid">
    <div class="ctx-card">
      <div class="ctx-label">📊 MARKET CONTEXT</div>
      <div class="ctx-text">${ctx.market_context}</div>
    </div>
    <div class="ctx-card">
      <div class="ctx-label">⏰ BEST WINDOW (IST)</div>
      <div class="ctx-text">${ctx.best_window}</div>
    </div>
    <div class="ctx-card ctx-full">
      <div class="ctx-label">📍 ENTRY LOGIC</div>
      <div class="ctx-text">${ctx.entry_logic}</div>
    </div>
    <div class="ctx-card">
      <div class="ctx-label">✅ EXIT RULE</div>
      <div class="ctx-text">${ctx.exit_rule}</div>
    </div>
    <div class="ctx-card">
      <div class="ctx-label">⚠ KEY RISK</div>
      <div class="ctx-text">${ctx.key_risk}</div>
    </div>
  </div>`;
}

// ── Chart: Price + EMA9 + EMA21 + VWAP ────────────────────────
function renderChart(d) {
  const canvas = document.getElementById('mainChart');
  if (!canvas) return;
  if (activeChart) { activeChart.destroy(); activeChart = null; }

  const candles = d.candles || [];
  const closes  = candles.map(c => parseFloat(c.close));
  const ema9    = (d.ema9  || []).map(Number);
  const ema21   = (d.ema21 || []).map(Number);
  const vwap    = (d.vwap  || []).map(Number);
  const labels  = candles.map((_,i) => i);

  const ctx  = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0,0,0,250);
  grad.addColorStop(0, 'rgba(79,172,254,0.22)');
  grad.addColorStop(1, 'rgba(79,172,254,0)');

  activeChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label:'Price', data:closes,   borderColor:'#4facfe', backgroundColor:grad, borderWidth:2,   fill:true,  pointRadius:0, tension:.2,  order:1 },
        { label:'EMA9',  data:ema9,     borderColor:'#00e676',                        borderWidth:1.5, fill:false, pointRadius:0, tension:.1,  order:2 },
        { label:'EMA21', data:ema21,    borderColor:'#a78bfa',                        borderWidth:1.5, fill:false, pointRadius:0, tension:.1,  order:3 },
        { label:'VWAP',  data:vwap,     borderColor:'#f59e0b',                        borderWidth:1.5, fill:false, pointRadius:0, borderDash:[5,3], order:4 },
      ],
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      animation:{ duration:650, easing:'easeOutQuart' },
      plugins:{
        legend:{ display:false },
        tooltip:{
          mode:'index', intersect:false,
          backgroundColor:'rgba(12,20,34,0.96)',
          borderColor:'rgba(255,255,255,0.08)', borderWidth:1,
          padding:12, titleColor:'#7c8ea8', bodyColor:'#e8edf5',
          callbacks:{
            title: items => {
              const c = candles[items[0].dataIndex];
              return c ? c.datetime.slice(11,16) + ' IST' : '';
            },
            label: item => {
              if (item.dataset.label === 'Price') {
                const c = candles[item.dataIndex];
                return c ? `  O:${fmtINR(c.open)} H:${fmtINR(c.high)} L:${fmtINR(c.low)} C:${fmtINR(c.close)}` : '';
              }
              return `  ${item.dataset.label}: ${fmtINR(item.raw)}`;
            },
          },
        },
      },
      scales:{
        x:{
          grid:{ color:'rgba(255,255,255,0.035)' },
          ticks:{ color:'#4a5568', maxTicksLimit:9,
            callback:(_,i) => candles[i] ? candles[i].datetime.slice(11,16) : '' },
        },
        y:{
          position:'right',
          grid:{ color:'rgba(255,255,255,0.035)' },
          ticks:{ color:'#4a5568',
            callback: v => '₹' + parseFloat(v).toLocaleString('en-IN',{maximumFractionDigits:2}) },
        },
      },
      interaction:{ mode:'index', intersect:false },
    },
  });
}

// ── Loader / Toast ─────────────────────────────────────────────
function showLoader(show) {
  const el = document.getElementById('pageLoader');
  if (show) el.classList.remove('hidden');
  else setTimeout(() => el.classList.add('hidden'), 400);
}

function showToast(msg, type = 'info') {
  const c = document.getElementById('toastContainer');
  const t = document.createElement('div');
  t.className = 'toast';
  t.style.borderColor = type === 'error' ? 'rgba(255,61,90,.3)' : 'rgba(79,172,254,.2)';
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => {
    t.style.cssText += ';opacity:0;transform:translateX(36px);transition:all .3s';
    setTimeout(() => t.remove(), 300);
  }, 3500);
}

// ── Watchlist: Full Intraday Intelligence ─────────────────────
async function loadWatchlist(force = false) {
  const grid = document.getElementById('watchlistGrid');
  const btn  = document.getElementById('wlRefreshBtn');
  if (btn) btn.disabled = true;
  grid.innerHTML = '<div class="wl-skeleton"></div>'.repeat(4);
  try {
    const url  = `api.php?action=watchlist${force ? '&_=' + Date.now() : ''}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    if (!json.success) throw new Error(json.error || 'Watchlist API error');
    renderWatchlist(json.data);
  } catch (err) {
    grid.innerHTML = `<div style="grid-column:1/-1;padding:30px;text-align:center;color:var(--bear);font-size:.85rem">⚠ ${err.message}</div>`;
    showToast('⚠ Watchlist: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function renderWatchlist(stocks) {
  const grid = document.getElementById('watchlistGrid');
  grid.innerHTML = '';
  if (!stocks || !stocks.length) {
    grid.innerHTML = '<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--text-3)">No watchlist data.</div>';
    return;
  }

  stocks.forEach(s => {
    const plan     = s.tradePlan || {};
    const dir      = plan.direction || 'NEUTRAL';
    const isPos    = s.changePct >= 0;
    const exch     = s.exchange || 'NSE';
    const exchCls  = exch === 'NSE' ? 'exch-nse' : 'exch-bse';
    const gapDays  = s.gapDays || [];
    const isLive   = s.source === 'yahoo_live';
    const gapSrc   = s.gapSource === 'yahoo_live';
    const fund     = s.fundamentals || {};
    const factors  = s.fundFactors || [];

    // Technical signal
    const techScore = s.score || 0;
    const dirCls    = dir === 'BUY' ? 'wl-dir-buy' : dir === 'SELL' ? 'wl-dir-sell' : 'wl-dir-neut';
    const dirIcon   = dir === 'BUY' ? '▲' : dir === 'SELL' ? '▼' : '●';
    const tScoreSgn = techScore >= 0 ? '+' : '';

    // Fundamental signal
    const fScore    = s.fundScore || 0;
    const fLabel    = s.fundLabel || 'HOLD';
    const fCls      = fScore >= 2 ? 'wl-dir-buy' : fScore <= -2 ? 'wl-dir-sell' : 'wl-dir-neut';
    const fScoreSgn = fScore >= 0 ? '+' : '';

    // Combined
    const cScore = s.combinedScore || 0;
    const cDir   = s.combinedDir  || 'NEUTRAL';
    const cCls   = cScore >= 4 ? 'wl-dir-buy' : cScore <= -4 ? 'wl-dir-sell' : 'wl-dir-neut';

    // Trade plan
    const entry = plan.entry    || 0;
    const sl    = plan.stopLoss || 0;
    const t1    = plan.target1  || 0;
    const t2    = plan.target2  || 0;

    // Pre/Post market
    const preGap  = (s.preMarketGap  || 0).toFixed(2);
    const postMov = (s.postMarketMove || 0).toFixed(2);
    const prePos  = (s.preMarketGap  || 0) >= 0;
    const postPos = (s.postMarketMove || 0) >= 0;

    // Gap history rows
    const upCount   = gapDays.filter(d => d.isGapUp).length;
    const downCount = gapDays.filter(d => d.isGapDown).length;
    const gapRows = gapDays.map(d => {
      const gCls  = d.isGapUp ? 'gap-up' : d.isGapDown ? 'gap-down' : 'gap-flat';
      const sCls  = d.isBullDay ? 'ses-bull' : 'ses-bear';
      const gSign = d.gapPct >= 0 ? '+' : '';
      const sSign = d.sessionPct >= 0 ? '+' : '';
      const lbl   = d.date.slice(5).replace('-', '/');
      return `<div class="wl-gd-row" title="${d.date} | Open ₹${d.open.toFixed(2)} | Close ₹${d.close.toFixed(2)} | Prev ₹${d.prevClose.toFixed(2)}">
        <span class="wl-gd-date">${lbl}</span>
        <span class="wl-gd-pill ${gCls}">${gSign}${d.gapPct}%</span>
        <span class="wl-gd-arrow">${d.isBullDay ? '↑' : '↓'}</span>
        <span class="wl-gd-pill ${sCls}">${sSign}${d.sessionPct.toFixed(2)}%</span>
      </div>`;
    }).join('');

    // Fundamental key metrics
    const pe     = fund.peRatio  != null ? fund.peRatio.toFixed(1)  : '—';
    const pb     = fund.pbRatio  != null ? fund.pbRatio.toFixed(2)  : '—';
    const roe    = fund.roe      != null ? (fund.roe * 100).toFixed(1) + '%' : '—';
    const de     = fund.debtToEquity != null ? (fund.debtToEquity > 5 ? (fund.debtToEquity/100).toFixed(2) : fund.debtToEquity.toFixed(2)) : '—';
    const mcap   = fund.marketCapFmt || '—';
    const hi52   = fund.high52w  != null ? '₹' + fund.high52w.toFixed(2)  : '—';
    const lo52   = fund.low52w   != null ? '₹' + fund.low52w.toFixed(2)   : '—';
    const atgt   = s.analystTarget != null ? '₹' + s.analystTarget.toFixed(2) : '—';
    const range  = s.rangePct != null ? s.rangePct : null;

    // 52-week range bar
    const rangeBar = range != null ? `
      <div class="wl-52w-bar-wrap">
        <span class="wl-52w-lo">${lo52}</span>
        <div class="wl-52w-bar"><div class="wl-52w-fill" style="left:${Math.min(range,100)}%"></div></div>
        <span class="wl-52w-hi">${hi52}</span>
      </div>` : '';

    // Fundamental factor tags (max 4)
    const facTags = factors.slice(0, 4).map(f =>
      `<span class="wl-fac-tag wl-fac-${f.t}">${f.l}</span>`
    ).join('');

    const card = document.createElement('div');
    card.className = 'wl-card';
    card.innerHTML = `
      <!-- Stock header -->
      <div class="wl-stock-header">
        <div class="wl-stock-info">
          <div class="wl-ticker">${s.ticker}
            <span class="exch-badge ${exchCls}" style="font-size:.52rem;padding:1px 5px;">${exch}</span>
          </div>
          <div class="wl-name">${s.fullName}</div>
          <div class="wl-sector">${s.sector} · ${isLive ? '<span style="color:var(--bull)">● Live</span>' : '<span style="color:var(--neut)">⚡ Sim</span>'}</div>
        </div>
        <div class="wl-price-block">
          <div class="wl-price">₹${s.price > 0 ? s.price.toFixed(2) : '—'}</div>
          <div class="wl-change ${isPos ? 'change-pos' : 'change-neg'}">${isPos ? '▲' : '▼'} ${Math.abs(s.changePct || 0).toFixed(2)}%</div>
          <div class="wl-mktcap">Mkt Cap: ${mcap}</div>
        </div>
      </div>

      <!-- Combined Signal -->
      <div class="wl-combined-signal ${cCls}">
        <div>
          <span style="font-size:.6rem;opacity:.7;text-transform:uppercase;letter-spacing:.5px">Combined Signal</span>
          <div style="font-size:.85rem;font-weight:900;letter-spacing:.5px">${cDir}</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:.6rem;opacity:.7">Tech ${tScoreSgn}${techScore} | Fund ${fScoreSgn}${fScore}</div>
          <div style="font-size:.7rem;font-weight:700">${cScore >= 0 ? '+' : ''}${cScore} / 16</div>
        </div>
      </div>

      <!-- Tech + Fund Signals side by side -->
      <div class="wl-sig-row">
        <div class="wl-signal ${dirCls}" style="flex:1">
          <span class="wl-sig-icon">${dirIcon}</span>
          <div>
            <div class="wl-sig-text" style="font-size:.65rem">⚡ INTRADAY ${dir}</div>
            <div style="font-size:.6rem;opacity:.7">Tech Score: ${tScoreSgn}${techScore}/8</div>
          </div>
        </div>
        <div class="wl-signal ${fCls}" style="flex:1;margin-left:6px">
          <span class="wl-sig-icon">${fScore >= 0 ? '📈' : '📉'}</span>
          <div>
            <div class="wl-sig-text" style="font-size:.65rem">📊 FUND ${fLabel}</div>
            <div style="font-size:.6rem;opacity:.7">Fund Score: ${fScoreSgn}${fScore}/8</div>
          </div>
        </div>
      </div>

      <!-- Trade Plan (Fundamental-Adjusted) -->
      <div style="font-size:.6rem;color:var(--text-3);margin-bottom:5px;font-weight:700;text-transform:uppercase;letter-spacing:.5px">📋 Trade Plan (Fundamental Adjusted)</div>
      <div class="wl-plan-grid">
        <div class="wl-plan-cell wl-entry">
          <div class="wl-pl-label">Entry</div>
          <div class="wl-pl-val">₹${entry > 0 ? entry.toFixed(2) : '—'}</div>
          <div class="wl-pl-sub" style="color:var(--accent)">~CMP</div>
        </div>
        <div class="wl-plan-cell wl-sl">
          <div class="wl-pl-label">⛔ Stop Loss</div>
          <div class="wl-pl-val">₹${sl > 0 ? sl.toFixed(2) : '—'}</div>
          <div class="wl-pl-sub risk">Risk ${(s.riskPct||0).toFixed(2)}%</div>
        </div>
        <div class="wl-plan-cell wl-t1">
          <div class="wl-pl-label">🎯 Target 1</div>
          <div class="wl-pl-val">₹${t1 > 0 ? t1.toFixed(2) : '—'}</div>
          <div class="wl-pl-sub profit">+${(s.profitT1Pct||0).toFixed(2)}%</div>
        </div>
        <div class="wl-plan-cell wl-t2">
          <div class="wl-pl-label">🎯 Target 2</div>
          <div class="wl-pl-val">₹${t2 > 0 ? t2.toFixed(2) : '—'}</div>
          <div class="wl-pl-sub profit">+${(s.profitT2Pct||0).toFixed(2)}%</div>
        </div>
      </div>

      <!-- Fundamental Metrics -->
      <div class="wl-fund-section">
        <div class="wl-fund-header">📊 Fundamental Metrics</div>
        <div class="wl-fund-grid">
          <div class="wl-fm"><span class="wl-fm-l">P/E</span><span class="wl-fm-v">${pe}</span></div>
          <div class="wl-fm"><span class="wl-fm-l">P/B</span><span class="wl-fm-v">${pb}</span></div>
          <div class="wl-fm"><span class="wl-fm-l">ROE</span><span class="wl-fm-v" style="color:${fund.roe>0?'var(--bull)':'var(--bear)'}">${roe}</span></div>
          <div class="wl-fm"><span class="wl-fm-l">D/E</span><span class="wl-fm-v">${de}</span></div>
        </div>
        ${rangeBar}
        <div class="wl-fund-tgt">
          Analyst Target: <strong>${atgt}</strong>
          ${s.analystCount > 0 ? `<span style="opacity:.6">(${s.analystCount} analysts)</span>` : ''}
        </div>
        <div class="wl-fac-wrap">${facTags}</div>
      </div>

      <!-- Long-Term Investment Suggestion -->
      ${s.longTerm ? `
      <div class="wl-lt-section">
        <div class="wl-lt-header">
          <span class="wl-lt-title">🏦 Long-Term Suggestion</span>
          <span class="wl-lt-action ${s.longTerm.action.includes('BUY') ? 'buy' : s.longTerm.action.includes('SELL') || s.longTerm.action.includes('AVOID') ? 'sell' : 'hold'}">${s.longTerm.action}</span>
        </div>
        <div class="wl-lt-grid">
          <div><span class="wl-lt-lbl">Target (1yr)</span><span class="wl-lt-val">₹${s.longTerm.ltTarget > 0 ? s.longTerm.ltTarget.toFixed(2) : '—'}</span></div>
          <div><span class="wl-lt-lbl">Upside</span><span class="wl-lt-val ${s.longTerm.upside > 0 ? 'upside' : ''}">${s.longTerm.upside != null ? '+' + s.longTerm.upside + '%' : '—'}</span></div>
          <div style="grid-column:1/-1"><span class="wl-lt-lbl">Horizon</span><span class="wl-lt-val">${s.longTerm.horizon}</span></div>
        </div>
        <div class="wl-lt-sip">💡 ${s.longTerm.sipSugg}</div>
        <div class="wl-lt-bullets">
          ${(s.longTerm.pros || []).map(p => `<div><span class="wl-lt-bull-txt">${p}</span></div>`).join('')}
          ${(s.longTerm.cons || []).map(c => `<div><span class="wl-lt-bear-txt">${c}</span></div>`).join('')}
        </div>
      </div>
      ` : ''}

      <!-- Pre/Post Market Timing -->
      <div class="wl-timing-row">

        <div class="wl-timing-box wl-pre">
          <div class="wl-timing-label">⏰ Before 9:15 AM</div>
          <div class="wl-timing-gap ${prePos ? 'change-pos' : 'change-neg'}">${prePos?'▲':'▼'} Gap ${prePos?'+':''}${preGap}%</div>
          <div class="wl-timing-sugg">${s.preMarketSugg || '—'}</div>
        </div>
        <div class="wl-timing-box wl-post">
          <div class="wl-timing-label">🔔 After 3:30 PM</div>
          <div class="wl-timing-gap ${postPos ? 'change-pos' : 'change-neg'}">${postPos?'▲':'▼'} ${postPos?'+':''}${postMov}%</div>
          <div class="wl-timing-sugg">${s.postMarketSugg || '—'}</div>
        </div>
      </div>

      <!-- 5-Day Gap History -->
      <div class="wl-gap-section">
        <div class="wl-gap-header">
          <span class="gap-label" style="margin-bottom:0">📈 5-Day Gap Open | Session</span>
          <span class="gap-count-up">▲ ${upCount}d gap-up</span>
          <span class="gap-count-down">▼ ${downCount}d gap-down</span>
          <span class="gap-src">${gapSrc ? '● Live' : '⚡ Sim'}</span>
        </div>
        <div class="wl-gd-table">${gapRows || '<span style="color:var(--text-3);font-size:.75rem">No data</span>'}</div>
      </div>

      <div class="wl-click-hint" onclick="openModal('${s.symbol}')">Open full analysis →</div>
    `;
    card.querySelector('.wl-stock-header').onclick = () => openModal(s.symbol);
    card.querySelector('.wl-stock-header').style.cursor = 'pointer';
    grid.appendChild(card);
  });
}
