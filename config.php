<?php
// ─────────────────────────────────────────────────────────────────────────────
//  IntraDay Pro — Indian Market (NSE + BSE) Configuration
//  Data Source : Yahoo Finance (FREE — No API key required!)
//  NSE symbols : SYMBOL.NS  (Nifty 50 / NSE listed)
//  BSE symbols : SYMBOL.BO  (Sensex 30 / BSE listed)
//  Currency    : INR (₹)
//  Market Hours: 9:15 AM — 3:30 PM IST (Mon–Fri)
// ─────────────────────────────────────────────────────────────────────────────

define('YAHOO_BASE', 'https://query1.finance.yahoo.com/v8/finance/chart/');
define('YAHOO_BASE2','https://query2.finance.yahoo.com/v8/finance/chart/');

// ─── NSE Stocks (Nifty 50 components) ────────────────────────────────────────
define('NSE_STOCKS', [
    'RELIANCE.NS',    // Reliance Industries
    'TCS.NS',         // Tata Consultancy Services
    'HDFCBANK.NS',    // HDFC Bank
    'INFY.NS',        // Infosys
    'ICICIBANK.NS',   // ICICI Bank
    'SBIN.NS',        // State Bank of India
    'WIPRO.NS',       // Wipro
    'BAJFINANCE.NS',  // Bajaj Finance
    'AXISBANK.NS',    // Axis Bank
    'TATAMOTORS.NS',  // Tata Motors
    'HINDUNILVR.NS',  // Hindustan Unilever
    'KOTAKBANK.NS',   // Kotak Mahindra Bank
    'LT.NS',          // Larsen & Toubro
    'MARUTI.NS',      // Maruti Suzuki
    'SUNPHARMA.NS',   // Sun Pharmaceutical
    'TITAN.NS',       // Titan Company
    'NTPC.NS',        // NTPC Ltd
    'POWERGRID.NS',   // Power Grid Corp
    'ASIANPAINT.NS',  // Asian Paints
    'ADANIENT.NS',    // Adani Enterprises
    'HCLTECH.NS',     // HCL Technologies
    'TECHM.NS',       // Tech Mahindra
    'BAJAJFINSV.NS',  // Bajaj Finserv
    'INDUSINDBK.NS',  // IndusInd Bank
    'TATASTEEL.NS',   // Tata Steel
    'ONGC.NS',        // ONGC
    'COALINDIA.NS',   // Coal India
    'CIPLA.NS',       // Cipla
    'DRREDDY.NS',     // Dr. Reddy's Laboratories
    'GRASIM.NS',      // Grasim Industries
    'NESTLEIND.NS',   // Nestle India
    'ULTRACEMCO.NS',  // UltraTech Cement
    'BRITANNIA.NS',   // Britannia Industries
    'APOLLOHOSP.NS',  // Apollo Hospitals
    'JSWSTEEL.NS',    // JSW Steel
    'ADANIGREEN.NS',  // Adani Green Energy
    'ADANIPOWER.NS',  // Adani Power
]);

// ─── BSE Stocks (Sensex 30 + other major BSE stocks) ─────────────────────────
define('BSE_STOCKS', [
    'RELIANCE.BO',    // Reliance Industries
    'TCS.BO',         // TCS
    'HDFCBANK.BO',    // HDFC Bank
    'INFY.BO',        // Infosys
    'ICICIBANK.BO',   // ICICI Bank
    'SBIN.BO',        // SBI
    'KOTAKBANK.BO',   // Kotak Mahindra Bank
    'LT.BO',          // L&T
    'BAJFINANCE.BO',  // Bajaj Finance
    'AXISBANK.BO',    // Axis Bank
    'HINDUNILVR.BO',  // Hindustan Unilever
    'MARUTI.BO',      // Maruti Suzuki
    'TITAN.BO',       // Titan
    'ASIANPAINT.BO',  // Asian Paints
    'SUNPHARMA.BO',   // Sun Pharma
    'NTPC.BO',        // NTPC
    'TATAMOTORS.BO',  // Tata Motors
    'TECHM.BO',       // Tech Mahindra
    'WIPRO.BO',       // Wipro
    'ONGC.BO',        // ONGC
]);

// ─── Mid Cap Stocks ────────────────────────────────────────────────────────────
define('MID_CAP_STOCKS', [
    'YESBANK.NS', 'IREDA.NS', 'RVNL.NS', 'IRFC.NS', 'IDEA.NS',
    'SUZLON.NS', 'NHPC.NS', 'IDFCFIRSTB.NS', 'BHEL.NS', 'TATACHEM.NS',
    'OLAELECTRIC.NS', // Ola Electric
]);

// ─── Small Cap Stocks ────────────────────────────────────────────────────────
define('SMALL_CAP_STOCKS', [
    'NBCC.NS', 'GMRINFRA.NS', 'EASYTRIP.NS', 'IOB.NS', 'UCOBANK.NS',
    'BANKINDIA.NS', 'CENTRALBK.NS', 'MOTHERSON.NS', 'RELINFRA.NS', 'TTML.NS',
    'THANGAMAYL.NS', // Thangamayil Jewellery
]);

// ─── Combined list (NSE, BSE, Mid, Small) ──────────────────────────────────
define('ALL_STOCKS', array_merge(NSE_STOCKS, BSE_STOCKS, MID_CAP_STOCKS, SMALL_CAP_STOCKS));

// ─── Watchlist Stocks (Gap-Up tracker) ───────────────────────────────────────
// Note: Yahoo Finance uses OLAELEC.NS (not OLAELECTRIC.NS)
define('WATCHLIST_STOCKS', [
    'OLAELEC.NS',      // Ola Electric Mobility
    'THANGAMAYL.NS',   // Thangamayil Jewellery
    'ADANIGREEN.NS',   // Adani Green Energy
    'ADANIPOWER.NS',   // Adani Power
]);

// ─── Stock Full Names ─────────────────────────────────────────────────────────
define('STOCK_NAMES', [
    'RELIANCE'    => 'Reliance Industries',
    'TCS'         => 'Tata Consultancy Svcs',
    'HDFCBANK'    => 'HDFC Bank',
    'INFY'        => 'Infosys',
    'ICICIBANK'   => 'ICICI Bank',
    'SBIN'        => 'State Bank of India',
    'WIPRO'       => 'Wipro',
    'BAJFINANCE'  => 'Bajaj Finance',
    'AXISBANK'    => 'Axis Bank',
    'TATAMOTORS'  => 'Tata Motors',
    'HINDUNILVR'  => 'Hindustan Unilever',
    'KOTAKBANK'   => 'Kotak Mahindra Bank',
    'LT'          => 'Larsen & Toubro',
    'MARUTI'      => 'Maruti Suzuki',
    'SUNPHARMA'   => 'Sun Pharmaceutical',
    'TITAN'       => 'Titan Company',
    'NTPC'        => 'NTPC',
    'POWERGRID'   => 'Power Grid Corp',
    'ASIANPAINT'  => 'Asian Paints',
    'ADANIENT'    => 'Adani Enterprises',
    'HCLTECH'     => 'HCL Technologies',
    'TECHM'       => 'Tech Mahindra',
    'BAJAJFINSV'  => 'Bajaj Finserv',
    'INDUSINDBK'  => 'IndusInd Bank',
    'TATASTEEL'   => 'Tata Steel',
    'ONGC'        => 'ONGC',
    'COALINDIA'   => 'Coal India',
    'CIPLA'       => 'Cipla',
    'DRREDDY'     => "Dr. Reddy's Labs",
    'GRASIM'      => 'Grasim Industries',
    'NESTLEIND'   => 'Nestle India',
    'ULTRACEMCO'  => 'UltraTech Cement',
    'BRITANNIA'   => 'Britannia Industries',
    'APOLLOHOSP'  => 'Apollo Hospitals',
    'JSWSTEEL'    => 'JSW Steel',
    'ADANIGREEN'  => 'Adani Green Energy',
    'ADANIPOWER'  => 'Adani Power',
    // Mid Caps
    'YESBANK'=>'Yes Bank', 'IREDA'=>'IREDA', 'RVNL'=>'Rail Vikas Nigam', 'IRFC'=>'IRFC', 'IDEA'=>'Vodafone Idea',
    'SUZLON'=>'Suzlon Energy', 'NHPC'=>'NHPC', 'IDFCFIRSTB'=>'IDFC First Bank', 'BHEL'=>'BHEL', 'TATACHEM'=>'Tata Chemicals',
    'OLAELECTRIC'=>'Ola Electric', 'OLAELEC'=>'Ola Electric Mobility',
    // Small Caps
    'NBCC'=>'NBCC', 'GMRINFRA'=>'GMR Infra', 'EASYTRIP'=>'Easy Trip Planners', 'IOB'=>'Indian Overseas Bank', 'UCOBANK'=>'UCO Bank',
    'BANKINDIA'=>'Bank of India', 'CENTRALBK'=>'Central Bank of India', 'MOTHERSON'=>'Motherson Sumi', 'RELINFRA'=>'Reliance Infra', 'TTML'=>'Tata Teleservices',
    'THANGAMAYL'=>'Thangamayil Jewellery',
]);

// ─── Sector Mapping ───────────────────────────────────────────────────────────
define('STOCK_SECTORS', [
    'RELIANCE'   => 'Energy & Retail',
    'TCS'        => 'IT Services',
    'HDFCBANK'   => 'Private Banking',
    'INFY'       => 'IT Services',
    'ICICIBANK'  => 'Private Banking',
    'SBIN'       => 'PSU Banking',
    'WIPRO'      => 'IT Services',
    'BAJFINANCE' => 'NBFC',
    'AXISBANK'   => 'Private Banking',
    'TATAMOTORS' => 'Automobile',
    'HINDUNILVR' => 'FMCG',
    'KOTAKBANK'  => 'Private Banking',
    'LT'         => 'Infrastructure',
    'MARUTI'     => 'Automobile',
    'SUNPHARMA'  => 'Pharma',
    'TITAN'      => 'Consumer Goods',
    'NTPC'       => 'Power / PSU',
    'POWERGRID'  => 'Power / PSU',
    'ASIANPAINT' => 'Paints',
    'ADANIENT'   => 'Conglomerate',
    'HCLTECH'    => 'IT Services',
    'TECHM'      => 'IT Services',
    'BAJAJFINSV' => 'Insurance / NBFC',
    'INDUSINDBK' => 'Private Banking',
    'TATASTEEL'  => 'Metals & Mining',
    'ONGC'       => 'Oil & Gas / PSU',
    'COALINDIA'  => 'Mining / PSU',
    'CIPLA'      => 'Pharma',
    'DRREDDY'    => 'Pharma',
    'GRASIM'     => 'Diversified',
    'NESTLEIND'  => 'FMCG',
    'ULTRACEMCO' => 'Cement',
    'BRITANNIA'  => 'FMCG',
    'APOLLOHOSP' => 'Healthcare',
    'JSWSTEEL'   => 'Metals & Mining',
    'ADANIGREEN' => 'Renewable Energy',
    'ADANIPOWER' => 'Power / Adani',
    // Mid/Small
    'YESBANK'=>'Banking', 'IREDA'=>'Finance', 'RVNL'=>'Infrastructure', 'IRFC'=>'Finance', 'IDEA'=>'Telecom',
    'SUZLON'=>'Energy', 'NHPC'=>'Power', 'IDFCFIRSTB'=>'Banking', 'BHEL'=>'Capital Goods', 'TATACHEM'=>'Chemicals',
    'OLAELECTRIC'=>'Electric Vehicles', 'OLAELEC'=>'Electric Vehicles',
    'NBCC'=>'Infrastructure', 'GMRINFRA'=>'Infrastructure', 'EASYTRIP'=>'Travel', 'IOB'=>'Banking', 'UCOBANK'=>'Banking',
    'BANKINDIA'=>'Banking', 'CENTRALBK'=>'Banking', 'MOTHERSON'=>'Auto Ancillary', 'RELINFRA'=>'Infrastructure', 'TTML'=>'Telecom',
    'THANGAMAYL'=>'Jewellery',
]);

// ─── Realistic NSE base prices for simulation (INR) ──────────────────────────
define('BASE_PRICES', [
    'RELIANCE'   => 1285, 'TCS'         => 3280, 'HDFCBANK'   => 1640,
    'INFY'       => 1430, 'ICICIBANK'   => 1240, 'SBIN'       => 790,
    'WIPRO'      => 250,  'BAJFINANCE'  => 8650, 'AXISBANK'   => 1085,
    'TATAMOTORS' => 710,  'HINDUNILVR'  => 2270, 'KOTAKBANK'  => 2050,
    'LT'         => 3490, 'MARUTI'      => 11900,'SUNPHARMA'  => 1780,
    'TITAN'      => 3310, 'NTPC'        => 345,  'POWERGRID'  => 290,
    'ASIANPAINT' => 2240, 'ADANIENT'    => 2250, 'HCLTECH'    => 1540,
    'TECHM'      => 1390, 'BAJAJFINSV'  => 1680, 'INDUSINDBK' => 1010,
    'TATASTEEL'  => 145,  'ONGC'        => 245,  'COALINDIA'  => 395,
    'CIPLA'      => 1460, 'DRREDDY'     => 5550, 'GRASIM'     => 2620,
    'NESTLEIND'  => 2260, 'ULTRACEMCO'  => 10500,'BRITANNIA'  => 5460,
    'APOLLOHOSP' => 6800, 'JSWSTEEL'    => 900,
    'ADANIGREEN' => 880,  'ADANIPOWER'  => 495,
    // Mid Caps
    'YESBANK'=>24, 'IREDA'=>165, 'RVNL'=>265, 'IRFC'=>150, 'IDEA'=>13,
    'SUZLON'=>45, 'NHPC'=>92, 'IDFCFIRSTB'=>80, 'BHEL'=>265, 'TATACHEM'=>1150,
    'OLAELECTRIC'=>41, 'OLAELEC'=>41,  // Ola Electric — correct price ~₹41 (Apr 2026)
    // Small Caps
    'NBCC'=>145, 'GMRINFRA'=>85, 'EASYTRIP'=>45, 'IOB'=>65, 'UCOBANK'=>55,
    'BANKINDIA'=>145, 'CENTRALBK'=>65, 'MOTHERSON'=>115, 'RELINFRA'=>210, 'TTML'=>80,
    'THANGAMAYL'=>1770,  // Thangamayil Jewellery ~₹1770 (Apr 2026)
]);

// ─── Market config ────────────────────────────────────────────────────────────
define('MARKET_TZ',    'Asia/Kolkata');
define('MARKET_OPEN',  '09:15');
define('MARKET_CLOSE', '15:30');
define('CURRENCY',     '₹');

// ─── Market Cap Info ──────────────────────────────────────────────────────────
function getStockCap($ticker, $symbol) {
    if (in_array($symbol, MID_CAP_STOCKS)) return 'Mid Cap';
    if (in_array($symbol, SMALL_CAP_STOCKS)) return 'Small Cap';
    return 'Large Cap';
}

// ─── Cache config ─────────────────────────────────────────────────────────────
define('CACHE_DIR',      __DIR__ . '/cache/');
define('CACHE_DURATION', 300); // 5 minutes

if (!is_dir(CACHE_DIR)) {
    mkdir(CACHE_DIR, 0755, true);
}
?>
