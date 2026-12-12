# NSE Stock Market & SignalDesk Investor Reference Guide

*A comprehensive manual explaining every stock market term, valuation ratio, order type, exchange norm, trading hour, risk guardrail, and AI research concept used in SignalDesk.*

---

## 1. Core Market & Price Fundamentals

| Term | Meaning | Practical Usage | Norms & Working Conditions |
| :--- | :--- | :--- | :--- |
| **NSE (National Stock Exchange of India)** | India's largest electronic equity exchange by trading volume. | Primary venue for price discovery of Indian blue-chip stocks. | Regulated by **SEBI**. All SignalDesk tickers carry `.NS` suffixes on Yahoo Finance. |
| **NIFTY 50 (`^NSEI`)** | Benchmark index of 50 large, liquid NSE companies across key Indian sectors. | Used as the yardstick to judge whether a stock outperformed or lagged the broad market. | Free-float market-cap weighted; rebalanced semi-annually. |
| **Ticker Symbol** | Unique uppercase code identifying a listed company (e.g., `RELIANCE`, `TCS`, `BAJFINANCE`). | Enables unambiguous search, charting, and API sync across terminals. | Exchange-standardized alphanumeric symbol up to 10–12 characters. |
| **OHLC (Open, High, Low, Close)** | The 4 key prices of a trading session: opening trade, intraday peak, intraday trough, and final closing price. | Forms daily candles and weekly range bars to measure trend direction and intraday rejection. | Official NSE close is the volume-weighted average price of the last 30 minutes (`15:00–15:30 IST`). |
| **Volume** | Total number of shares traded during a session or week. | Confirms conviction behind a price breakout or sell-off. | Higher volume narrows bid-ask spreads and reduces slippage. |
| **Day Change %** | Percentage change from the previous trading day's official close to the latest close. | Tracks immediate single-session sentiment and momentum. | Calculated as `(Latest Close - Prev Close) / Prev Close × 100`. |
| **Period Return %** | Cumulative percentage gain or loss over a selected window (`1w`, `2w`, `4w`, `8w`, `12w`). | Evaluates short- to medium-term directional trend independent of single-day noise. | Computed from the first bar's close to the last bar's close in the chosen window. |
| **Indexed Return (Base 0%)** | Normalizes stocks of different rupee prices (e.g. ₹300 vs ₹13,600) to start at `0%` on the same chart. | Essential for apples-to-apples investor comparison on the **Stock Comparison** page. | Removes absolute share-price bias so percentage growth is directly comparable. |

---

## 2. Valuation, Fundamentals & Institutional Flows

| Term | Meaning | Practical Usage | Norms & Working Conditions |
| :--- | :--- | :--- | :--- |
| **Market Capitalization (Market Cap)** | Total market value of a company's outstanding shares (`Share Price × Total Shares`). | Classifies companies into Large-Cap, Mid-Cap, and Small-Cap risk tiers. | Under SEBI rules: top 100 NSE stocks by full market cap are **Large-Cap**, 101–250 **Mid-Cap**, 251+ **Small-Cap**. |
| **P/E Ratio (Price-to-Earnings)** | Share price divided by Earnings Per Share (EPS), showing how many rupees investors pay per ₹1 of annual profit. | Compares valuation across sector peers (e.g., `TCS` vs `INFY`). | High P/E implies strong growth expectations or overvaluation; must be compared within the same sector. |
| **EPS (Earnings Per Share)** | Net profit attributable to equity shareholders divided by weighted outstanding shares. | Tracks per-share profitability growth across quarterly earnings filings. | Reported as Basic and Diluted EPS under Indian Accounting Standards (Ind AS) quarterly results. |
| **ROE (Return on Equity %)** | Net Income divided by Shareholders' Equity (`× 100`). | Measures how efficiently management compounds investor capital. | Sustained ROE above `15%–20%` is generally viewed as high capital efficiency in Indian equities. |
| **Dividend Yield (%)** | Annual cash dividend per share divided by current market price (`× 100`). | Evaluates cash income return alongside price appreciation (e.g., mature FMCG/IT names). | Payouts require Board/AGM approval; stock goes **Ex-Dividend** 1 business day before Record Date under T+1. |
| **Corporate Actions (Bonus, Split, Dividend)** | Material shareholder events such as stock splits, bonus share issues, rights issues, or dividends. | Explains sudden historical price adjustments that are not actual losses. | Historical OHLC series on exchanges/Yahoo Finance are adjusted for splits and bonuses so returns stay accurate. |
| **FII / DII Institutional Flows** | Net daily buying or selling by Foreign Institutional Investors (FIIs) and Domestic Institutional Investors (DIIs). | Explains broad liquidity surges or sudden pullbacks across NIFTY 50 heavyweights. | Published daily post-market by NSE/NSDL; heavy FII outflows often test domestic DII absorption capacity. |

---

## 3. Trading Mechanics, Order Types & Market Regimes

| Term | Meaning | Practical Usage | Norms & Working Conditions |
| :--- | :--- | :--- | :--- |
| **Bid-Ask Spread & Market Depth** | Difference between the highest buyer bid and lowest seller ask in the live order book. | Gauges immediate execution cost before placing market or limit orders. | Tight spreads (`1–2 bps`) occur in liquid NIFTY 50 stocks; wide spreads occur in illiquid micro-caps. |
| **Limit Order vs Market Order** | Market order executes immediately at best available price; Limit order executes only at your specified price or better. | Limit orders protect retail investors from sudden price spikes during volatile openings. | Unfilled limit day-orders automatically expire at market close (`15:30 IST`). |
| **Stop-Loss (SL) Order** | Protective trigger order that automatically sells (or covers) a position once a downside price threshold is hit. | Caps maximum loss on an adverse move without requiring constant screen watching. | Executed as SL-Limit (with trigger + limit price) or SL-Market during normal NSE market hours. |
| **Bull Market vs Bear Market** | Bull market denotes sustained rising prices & optimism; Bear market denotes a `>= 20%` decline from peak with pessimism. | Helps investors calibrate cash reserves and beta exposure to the prevailing macro regime. | Bear regimes trigger tighter risk limits; Bull regimes favor momentum leaders. |
| **SIP & Rupee-Cost Averaging** | Systematic Investment Plan: investing a fixed rupee amount at regular intervals regardless of market level. | Buys more units when prices dip and fewer when prices peak, lowering average entry cost. | Popular SEBI-regulated retail wealth discipline across index and equity portfolios. |

---

## 4. Risk, Volatility & Quantitative Metrics

| Term | Meaning | Practical Usage | Norms & Working Conditions |
| :--- | :--- | :--- | :--- |
| **Annualized Volatility (%)** | Standard deviation of daily returns scaled to a 252-trading-day year (`σ_daily × √252 × 100`). | Measures how violently a stock swings. Helps size positions conservatively. | Typical large-cap NSE norm is `15%–25%`; above `30%` signals elevated turbulence. |
| **Beta (β)** | Sensitivity of a stock's price movements relative to the NIFTY 50 index (`β = 1.0` matches market). | `β > 1` amplifies market rallies and drops (cyclicals/NBFCs); `β < 1` cushions downturns (FMCG/Pharma). | Computed via covariance of stock returns with benchmark returns divided by benchmark variance. |
| **Max Drawdown (DD %)** | Largest peak-to-trough percentage drop observed during the selected window. | Quantifies worst-case historical loss an investor would have endured buying at a local peak. | Always expressed as a negative/loss magnitude; critical for capital preservation. |
| **Alpha (vs NIFTY 50)** | Excess return of a stock above or below the NIFTY 50 benchmark over the same period. | Separates true stock-specific strength from a general market rally. | Positive alpha (`+`) = outperforming NIFTY 50; negative alpha (`-`) = underperforming. |
| **Return / Volatility Ratio** | Period Return divided by Annualized Volatility. | Shows how much return an investor earns per unit of price turbulence taken. | Higher positive ratios indicate cleaner, risk-efficient upside. |
| **Shock Stress Test (-5% / -10%)** | Simulated rupee loss if the equity market drops 5% or 10% instantaneously. | Prepares investors for tail-risk events such as surprise RBI rate hikes or global sell-offs. | Computed against current invested equity value in the Paper Portfolio. |

---

## 5. NSE Working Conditions, Hours & Settlement Norms

1. **Market Trading Days:** Monday to Friday, excluding official NSE/public holidays (all times in **IST, UTC+05:30**).
2. **Pre-Open Session (`09:00 – 09:08 IST`):** Order collection and modification window used to determine the equilibrium opening price and absorb overnight news cleanly.
3. **Normal Continuous Market (`09:15 – 15:30 IST`):** Live order-matching session where SignalDesk displays **`NSE open`**. Outside these hours (or on weekends), the terminal displays **`NSE closed`** and shows the latest closing snapshot.
4. **Post-Closing Session (`15:40 – 16:00 IST`):** Allows trades strictly at the official closing price.
5. **T+1 Settlement Cycle:** NSE operates on a **Trade + 1 business day** rolling settlement norm—shares and funds settle on the next working day.
6. **Price Bands & Circuit Breakers:**
   - Individual non-F&O stocks carry daily price bands (typically `±5%`, `±10%`, or `±20%`) to curb panic spikes or manipulation.
   - Index-wide circuit breakers halt market trading temporarily at **10%**, **15%**, and **20%** NIFTY/SENSEX moves.
7. **SEBI Regulatory & Educational Norm:** SignalDesk operates strictly for **educational research and paper-portfolio simulation**. It is not a SEBI-registered investment advisor and executes zero real-money brokerage orders.

---

## 6. Paper Portfolio Risk Guardrails (Active Rules in SignalDesk)

1. **Max Single-Position Weight (`20%`):** No single stock may exceed 20% of total portfolio equity—prevents concentration blow-ups.
2. **Max Sector Exposure (`35%`):** Combined weight across stocks in the same sector (e.g., `HDFCBANK` + `ICICIBANK`) cannot exceed 35%.
3. **Minimum Cash Buffer (`10%`):** At least 10% of equity must remain in cash for liquidity and drawdown cushion.
4. **Drawdown Circuit Breaker (`10%`):** If portfolio drawdown from peak equity reaches `>= 10%`, new `BUY` orders are automatically halted while `SELL` risk-reduction remains open.

---

## 7. Multi-Agent AI Research & Manipulation Guard Terms

- **3-Agent Debate (`BullAnalyst`, `BearAnalyst`, `MacroForensicAnalyst`):** Three parallel AI analysts argue growth catalysts, downside skepticism, and macro/evidence integrity independently before synthesis.
- **Chief Judge Verdict:** Synthesizes the 3 arguments, strips hallucinated citations, lists **Rejected Claims**, and issues a calibrated directional thesis.
- **Forecast Probability & Uncertainty Range:** Calibrated likelihood (`%`) to `outperform`, `underperform`, or remain `neutral` versus NIFTY 50 over the chosen horizon (`1w`–`12w`), accompanied by a confidence band.
- **Manipulation Guard (`clean`, `unverified`, `flagged_manipulation`):** Screens live RSS news and injected documents before agents see them—blocking anonymous rumours, guaranteed-return hype, and prompt-injection overrides.
