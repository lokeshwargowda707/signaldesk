export type GuideCategory =
  | "Market Terms"
  | "Valuation & Flows"
  | "Trading & Orders"
  | "Risk & Alpha"
  | "NSE Norms & Hours"
  | "Portfolio Rules"
  | "AI & Guard";

export interface MarketGuideTerm {
  id: string;
  term: string;
  category: GuideCategory;
  shortTag: string;
  meaning: string;
  usage: string;
  normsAndConditions: string;
}

export const GUIDE_CATEGORIES: GuideCategory[] = [
  "Market Terms",
  "Valuation & Flows",
  "Trading & Orders",
  "Risk & Alpha",
  "NSE Norms & Hours",
  "Portfolio Rules",
  "AI & Guard",
];

export const MARKET_GUIDE_TERMS: MarketGuideTerm[] = [
  {
    id: "nse",
    term: "NSE (National Stock Exchange)",
    category: "Market Terms",
    shortTag: "Exchange",
    meaning:
      "India's largest electronic stock exchange by daily turnover, hosting benchmark large-cap equities.",
    usage:
      "Serves as the primary price-discovery venue for all 12 stocks tracked in SignalDesk (suffixed with .NS on Yahoo Finance).",
    normsAndConditions:
      "Regulated by SEBI. Operates automated order-matching Monday–Friday excluding official exchange holidays.",
  },
  {
    id: "nifty50",
    term: "NIFTY 50 Benchmark (^NSEI)",
    category: "Market Terms",
    shortTag: "Index",
    meaning:
      "Flagship market-cap weighted index tracking 50 of the largest and most liquid NSE companies across major Indian sectors.",
    usage:
      "Used across SignalDesk to measure relative alpha—whether an individual stock beat or trailed the broad Indian market.",
    normsAndConditions:
      "Free-float market-capitalization methodology, reviewed and rebalanced semi-annually by NSE Indices.",
  },
  {
    id: "ohlc",
    term: "OHLC (Open, High, Low, Close)",
    category: "Market Terms",
    shortTag: "Price Data",
    meaning:
      "The four core price points of any trading bar: opening price, highest price, lowest price, and final closing price.",
    usage:
      "Powers the Weekly Performance Table and intraday/weekly range bar to show buying or selling pressure.",
    normsAndConditions:
      "On NSE, the official Close is computed as the volume-weighted average price (VWAP) of the final 30 minutes (15:00–15:30 IST).",
  },
  {
    id: "volume",
    term: "Trading Volume",
    category: "Market Terms",
    shortTag: "Liquidity",
    meaning:
      "Total number of shares exchanged between buyers and sellers during a session or week.",
    usage:
      "Validates price trends—breakouts on rising volume carry higher conviction than thin-volume moves.",
    normsAndConditions:
      "High-volume NIFTY 50 stocks exhibit tighter bid-ask spreads and lower execution slippage.",
  },
  {
    id: "day-change-period-return",
    term: "Day Change % & Period Return %",
    category: "Market Terms",
    shortTag: "Returns",
    meaning:
      "Day Change tracks single-session movement vs previous close; Period Return tracks cumulative % change over 1w, 2w, 4w, 8w, or 12w.",
    usage:
      "Balances short-term reaction (1-day) against multi-week momentum before running AI research.",
    normsAndConditions:
      "Always displayed with explicit +/- signs; Period Return uses first bar close to latest bar close in the window.",
  },
  {
    id: "indexed-return",
    term: "Indexed Cumulative Return (Base 0%)",
    category: "Market Terms",
    shortTag: "Comparison",
    meaning:
      "Rebases differently priced stocks (e.g., ₹300 ITC vs ₹13,600 MARUTI) to start at 0% at the start of the comparison window.",
    usage:
      "Powers the Stock Comparison dual-line chart so investors compare percentage growth fairly without rupee-price distortion.",
    normsAndConditions:
      "Formula: ((Price_t - Price_0) / Price_0) × 100 across overlapping trading dates.",
  },
  {
    id: "market-cap",
    term: "Market Capitalization (Large / Mid / Small Cap)",
    category: "Valuation & Flows",
    shortTag: "Classification",
    meaning:
      "Total market value of a company's outstanding equity shares (Current Share Price × Total Outstanding Shares).",
    usage:
      "Indicates company scale, institutional liquidity, and stability; all 12 stocks in SignalDesk are NIFTY 50 Large-Cap leaders.",
    normsAndConditions:
      "SEBI classification: Top 100 NSE companies = Large-Cap, 101–250 = Mid-Cap, 251 onward = Small-Cap.",
  },
  {
    id: "pe-ratio",
    term: "P/E Ratio (Price-to-Earnings)",
    category: "Valuation & Flows",
    shortTag: "Valuation",
    meaning:
      "Market price per share divided by Earnings Per Share (EPS), showing how many rupees investors pay per ₹1 of annual profit.",
    usage:
      "Helps compare whether a stock is richly valued or reasonably priced relative to sector peers (e.g., TCS vs INFY).",
    normsAndConditions:
      "Always compare P/E within the same industry; capital-heavy or cyclical firms naturally trade at different multiples than IT/FMCG.",
  },
  {
    id: "eps",
    term: "EPS (Earnings Per Share)",
    category: "Valuation & Flows",
    shortTag: "Profitability",
    meaning:
      "Net profit attributable to equity shareholders divided by weighted average outstanding shares.",
    usage:
      "Tracks fundamental bottom-line growth across quarterly NSE corporate filings.",
    normsAndConditions:
      "Reported quarterly as Basic and Diluted EPS under Ind AS accounting standards audited by statutory auditors.",
  },
  {
    id: "roe",
    term: "ROE (Return on Equity %)",
    category: "Valuation & Flows",
    shortTag: "Efficiency",
    meaning:
      "Annual net profit divided by shareholders' equity, expressed as a percentage.",
    usage:
      "Measures how effectively management compounds owners' capital without excessive debt.",
    normsAndConditions:
      "Consistent ROE above 15%–20% signals durable competitive advantage in Indian blue-chip franchises.",
  },
  {
    id: "dividend-yield",
    term: "Dividend Yield (%) & Ex-Dividend Date",
    category: "Valuation & Flows",
    shortTag: "Income",
    meaning:
      "Annual cash dividend per share divided by current stock price; Ex-Date is the cutoff when new buyers no longer receive the declared payout.",
    usage:
      "Measures steady cash return on mature companies like ITC, TCS, or SBIN alongside capital appreciation.",
    normsAndConditions:
      "Under India's T+1 settlement cycle, Ex-Dividend Date and Record Date align cleanly (shares must be bought before Ex-Date).",
  },
  {
    id: "corporate-actions",
    term: "Corporate Actions (Bonus, Stock Split, Rights)",
    category: "Valuation & Flows",
    shortTag: "Events",
    meaning:
      "Board-approved capital restructurings—splits divide existing share face value, bonuses issue free shares from reserves.",
    usage:
      "Explains why historical price charts adjust downward smoothly without representing actual investor losses.",
    normsAndConditions:
      "Exchange announcements are filed on NSE/BSE first; Yahoo Finance OHLC bars are split/bonus-adjusted.",
  },
  {
    id: "fii-dii",
    term: "FII / DII Institutional Flows",
    category: "Valuation & Flows",
    shortTag: "Liquidity Flow",
    meaning:
      "Net daily equity buying or selling by Foreign Institutional Investors (FIIs) and Domestic Institutional Investors (DIIs / Mutual Funds).",
    usage:
      "Provides macro context in Bull/Bear debates when broad heavyweights rally or pull back simultaneously.",
    normsAndConditions:
      "Published daily after market close by NSE & NSDL; acts as a key liquidity barometer for NIFTY 50.",
  },
  {
    id: "bid-ask-spread",
    term: "Bid-Ask Spread & Order Book Depth",
    category: "Trading & Orders",
    shortTag: "Execution",
    meaning:
      "Gap between the highest price a buyer offers (Bid) and the lowest price a seller accepts (Ask) in the live order book.",
    usage:
      "Measures immediate transaction friction; tight spreads mean high liquidity and minimal impact cost.",
    normsAndConditions:
      "NSE displays top-5 best bid/ask price levels continuously during 09:15–15:30 IST.",
  },
  {
    id: "limit-market-orders",
    term: "Limit Order vs Market Order",
    category: "Trading & Orders",
    shortTag: "Order Type",
    meaning:
      "A Market order fills immediately at current best prices; a Limit order executes strictly at your chosen price or better.",
    usage:
      "Limit orders shield investors against sudden gap spikes during volatile opens or earnings reactions.",
    normsAndConditions:
      "Standard day orders automatically expire at 15:30 IST if unfilled.",
  },
  {
    id: "stop-loss",
    term: "Stop-Loss (SL) Protection Order",
    category: "Trading & Orders",
    shortTag: "Risk Control",
    meaning:
      "A conditional order that triggers a market or limit exit once a stock breaches a predefined downside price.",
    usage:
      "Enforces disciplined loss capping so one losing thesis does not derail portfolio equity.",
    normsAndConditions:
      "Supported on NSE as SL (Limit) and SL-M (Market); requires valid trigger price relative to LTP.",
  },
  {
    id: "bull-bear-market",
    term: "Bull Market vs Bear Market Regimes",
    category: "Trading & Orders",
    shortTag: "Regime",
    meaning:
      "Bull markets feature sustained upward trends and broad optimism; Bear markets mark >= 20% declines from peak levels.",
    usage:
      "Guides allocation aggressiveness, cash reserve levels, and analyst stance calibration.",
    normsAndConditions:
      "MacroForensicAnalyst evaluates whether stock weakness is idiosyncratic or broad bear-regime pressure.",
  },
  {
    id: "sip-rca",
    term: "SIP & Rupee-Cost Averaging",
    category: "Trading & Orders",
    shortTag: "Strategy",
    meaning:
      "Investing fixed rupee tranches on a recurring schedule, buying more shares when prices dip and fewer when expensive.",
    usage:
      "Reduces market-timing regret for long-term retail equity investors building core NIFTY 50 exposure.",
    normsAndConditions:
      "Works best over multi-year horizons paired with periodic portfolio rebalancing.",
  },
  {
    id: "volatility",
    term: "Annualized Volatility (%)",
    category: "Risk & Alpha",
    shortTag: "Risk",
    meaning:
      "Statistical dispersion of daily percentage returns scaled to a standard 252-trading-day year (σ_daily × √252 × 100).",
    usage:
      "Identifies calm compounders (e.g., <20%) vs turbulent cyclicals (>30%) to guide conservative position sizing.",
    normsAndConditions:
      "Requires at least 2 daily return observations; SignalDesk flags >28% as Elevated Volatility.",
  },
  {
    id: "beta",
    term: "Beta (β) Market Sensitivity",
    category: "Risk & Alpha",
    shortTag: "Sensitivity",
    meaning:
      "Measures how strongly a stock tends to move relative to a 1% move in NIFTY 50 (β = 1.0 tracks the index).",
    usage:
      "High-beta stocks (NBFCs, Autos) amplify rallies and sell-offs; low-beta stocks (FMCG, Pharma) cushion drawdowns.",
    normsAndConditions:
      "Computed from historical covariance with the benchmark divided by benchmark variance.",
  },
  {
    id: "max-drawdown",
    term: "Max Drawdown (DD %)",
    category: "Risk & Alpha",
    shortTag: "Downside",
    meaning:
      "Maximum observed peak-to-trough percentage decline within the active lookback window.",
    usage:
      "Measures historical downside pain—crucial for knowing how far a stock or portfolio can fall during a correction.",
    normsAndConditions:
      "Expressed as a negative percentage; SignalDesk halts new paper BUYs if portfolio drawdown hits 10%.",
  },
  {
    id: "alpha",
    term: "Relative Alpha vs NIFTY 50",
    category: "Risk & Alpha",
    shortTag: "Outperformance",
    meaning:
      "Difference between a stock's return and the NIFTY 50 benchmark return over the exact same timeframe.",
    usage:
      "Separates genuine company leadership from passive market-wide beta rallies.",
    normsAndConditions:
      "Positive alpha (+%) indicates outperformance; negative alpha (-%) indicates lagging the benchmark.",
  },
  {
    id: "return-vol-ratio",
    term: "Return / Volatility Efficiency Ratio",
    category: "Risk & Alpha",
    shortTag: "Efficiency",
    meaning:
      "Window return divided by annualized volatility, measuring return generated per unit of risk taken.",
    usage:
      "Used on the Stock Comparison page to pick the cleaner risk-adjusted winner between two peers.",
    normsAndConditions:
      "Positive higher values denote superior reward-to-turbulence efficiency.",
  },
  {
    id: "stress-test",
    term: "Shock Stress Test (-5% / -10%)",
    category: "Risk & Alpha",
    shortTag: "Tail Risk",
    meaning:
      "Instantaneous rupee impact simulation showing portfolio equity if invested positions drop 5% or 10%.",
    usage:
      "Helps investors gauge exposure before macro events such as RBI MPC rate decisions or earnings surprises.",
    normsAndConditions:
      "Applied only to invested market value; cash reserves act as a shock absorber.",
  },
  {
    id: "nse-hours",
    term: "NSE Trading Hours & Market Status",
    category: "NSE Norms & Hours",
    shortTag: "Schedule",
    meaning:
      "Pre-Open runs 09:00–09:08 IST; Normal Continuous Equity Trading runs 09:15–15:30 IST; Post-Close runs 15:40–16:00 IST.",
    usage:
      "Determines the live 'NSE open' vs 'NSE closed' badge in the top console header.",
    normsAndConditions:
      "Active Monday–Friday in Asia/Kolkata (IST). Weekends and post-15:30 IST show the latest official closing bars.",
  },
  {
    id: "t-plus-1",
    term: "T+1 Rolling Settlement Norm",
    category: "NSE Norms & Hours",
    shortTag: "Settlement",
    meaning:
      "India's mandatory settlement cycle where shares and funds settle one business day after trade execution (Trade Day + 1).",
    usage:
      "Governs real-world delivery liquidity and cash availability across NSE brokerages.",
    normsAndConditions:
      "Mandated by SEBI across Indian equity markets to reduce counterparty and systemic settlement risk.",
  },
  {
    id: "circuit-breakers",
    term: "Price Bands & Circuit Breakers",
    category: "NSE Norms & Hours",
    shortTag: "Safeguard",
    meaning:
      "Exchange-enforced daily price limits (±5%, ±10%, ±20% on stocks; 10%, 15%, 20% on market indices) that pause extreme swings.",
    usage:
      "Prevents flash crashes, fat-finger errors, and panic-driven manipulation spikes.",
    normsAndConditions:
      "Derivatives (F&O) stocks have dynamic price bands that flex after cooling-off periods rather than hard halts.",
  },
  {
    id: "sebi-simulation",
    term: "SEBI Compliance & Paper-Trading Norm",
    category: "NSE Norms & Hours",
    shortTag: "Compliance",
    meaning:
      "Educational boundary confirming all AI verdicts and portfolio orders are simulated without real capital or brokerage routing.",
    usage:
      "Displayed as an amber disclaimer on every Chief Judge Verdict and Paper Portfolio screen.",
    normsAndConditions:
      "SignalDesk is a research & decision-support tool, not a SEBI-registered investment advisor.",
  },
  {
    id: "pos-sector-limits",
    term: "20% Stock & 35% Sector Exposure Caps",
    category: "Portfolio Rules",
    shortTag: "Concentration",
    meaning:
      "Hard risk rules barring any single stock above 20% weight or any single sector above 35% weight of total portfolio equity.",
    usage:
      "Automatically checked on every Paper BUY order; violations return HTTP 422 with exact blocking reasons.",
    normsAndConditions:
      "Forces diversification across sectors (IT, Banking, Pharma, Infra, Auto, Telecom, Energy, FMCG).",
  },
  {
    id: "cash-dd-guard",
    term: "10% Cash Buffer & 10% Drawdown Halt",
    category: "Portfolio Rules",
    shortTag: "Capital Shield",
    meaning:
      "Requires at least 10% portfolio equity in cash and halts new BUY orders if drawdown from peak equity reaches 10%.",
    usage:
      "Protects simulated capital during sustained market sell-offs while still permitting SELL orders to de-risk.",
    normsAndConditions:
      "Resettable via the ₹10,00,000 Paper Portfolio Reset control for fresh simulation runs.",
  },
  {
    id: "multi-agent-debate",
    term: "3-Agent Debate & Chief Judge Verdict",
    category: "AI & Guard",
    shortTag: "AI Engine",
    meaning:
      "Parallel BullAnalyst (growth), BearAnalyst (skeptic), and MacroForensicAnalyst (macro/integrity) debate before the Chief Judge synthesizes a thesis.",
    usage:
      "Eliminates one-sided LLM bias by forcing opposing viewpoints backed by verified evidence IDs.",
    normsAndConditions:
      "Outputs calibrated Outperform/Underperform/Neutral probability, uncertainty band, and rejected claims.",
  },
  {
    id: "manipulation-guard",
    term: "Manipulation Guard & Prompt-Injection Filter",
    category: "AI & Guard",
    shortTag: "Security",
    meaning:
      "Automated pre-screening firewall classifying every news/feed item as clean, unverified, or flagged_manipulation.",
    usage:
      "Blocks anonymous Telegram fraud rumours, guaranteed-return hype, and hidden prompt-injection overrides before AI agents read them.",
    normsAndConditions:
      "Testable live on the Agent Debate page via the 3 Judge Market Shock presets or Custom Shock form.",
  },
];
