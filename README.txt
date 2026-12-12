================================================================================
SIGNALDESK — NSE AI EQUITY RESEARCH & PAPER PORTFOLIO CONSOLE
================================================================================

SignalDesk is a full-stack Indian equity (NSE / NIFTY 50) research console
combining live market data synchronization, a 3-agent AI debate & Chief Judge
synthesis engine, prompt-injection & manipulation defense, peer stock
comparison, risk-managed paper trading, an interactive 32-term market guide
(with Markdown & PDF export), an integrated AI chatbot, and OTP-verified user
accounts.

DISCLAIMER:
SignalDesk is built strictly for educational research and paper-portfolio
simulation. It is NOT SEBI-registered investment advice, does not guarantee
returns, and does not connect to live real-money brokerages.

--------------------------------------------------------------------------------
1. KEY FEATURES
--------------------------------------------------------------------------------

A. AUTHENTICATION, OTP VERIFICATION & INVESTOR PROFILE
   - Glass Lime & Deep Ocean-Teal Login Portal supporting Sign In, Create
     Account, and 1-click Instant Judge Demo Login
     (judge@signaldesk.in / SignalDesk@2026).
   - 6-digit Email OTP Verification (with Demo Mail Inbox code preview &
     auto-fill) on account creation and profile email updates.
   - Live Password Strength Meter & 14-character Strong Password Recommender.
   - Dedicated My Profile (/profile) page displaying investor details, OTP
     verification status, password security updater, Recent Stocks Invested,
     and recent simulated trade activity.

B. AUTO-SYNCED LIVE NSE DASHBOARD (/)
   - Automatically syncs all 12 NSE NIFTY 50 equities on startup (in batches
     of 3) and refreshes quotes in the background every 60 seconds.
   - Top 5 KPI cards: Live Market Price, 5-Day Momentum, Period Return
     (1w/2w/4w/8w/12w), Alpha vs NIFTY 50, and Annualized Volatility / Max DD.
   - Motion-flow area chart with pulsing live price endpoint indicator.
   - NSE Watchlist Universe (12 stocks), Quick AI Research Desk launcher
     (English or English + Hindi), Quick Paper Balance & BUY/SELL order desk,
     and a copyable Detailed Dashboard Executive Report.

C. INVESTOR STOCK COMPARISON (/compare)
   - Head-to-head comparison of any two NSE stocks over 1w–12w horizons.
   - 1-click Sector Pairs presets (e.g., RELIANCE vs BHARTIARTL, TCS vs INFY,
     HDFCBANK vs ICICIBANK, BAJFINANCE vs SBIN, MARUTI vs LT, SUNPHARMA vs ITC).
   - Base-0% Indexed Cumulative Return Flow dual-line chart, 5-row metric
     matrix (Period Return, vs NIFTY 50, Ann. Volatility, Max Drawdown,
     Return / Vol Ratio), and Investor Edge Verdict badges.

D. WEEKLY RESULTS (/weekly)
   - Weekly Win Rate, Best Week, Worst Week, and Archived AI Runs KPIs.
   - Animated Weekly Return Distribution bar chart, Weekly OHLC Performance
     Table with close-position range bars, and Forecast Runs grouped by week.

E. MULTI-AGENT AI DEBATE & MARKET SHOCK SIMULATOR (/debate)
   - Parallel 3-agent debate (BullAnalyst, BearAnalyst, MacroForensicAnalyst)
     synthesized by Chief Judge into a calibrated Outperform / Underperform /
     Neutral probability, uncertainty range, thesis, rejected claims,
     plain-language summary (EN / HI), and verified clickable citations.
   - Manipulation Guard screens live Google News RSS headlines and documents
     for fake rumours, guaranteed-return hype, and hidden prompt injections.
   - Live Judge Market Shock Simulator with 3 presets (RBI Repo Rate Hike,
     Fake Fraud Rumour, Poisoned Prompt-Injection Document) + Custom Shock form
     comparing Before vs. After verdicts.

F. RISK-MANAGED PAPER PORTFOLIO & LIVE NEWS FEED (/portfolio)
   - Starts with Rs. 10,00,000 simulated capital and enforces 4 risk limits
     (returning HTTP 422 with blocking reasons when violated):
       * Max Single-Position Weight: 20%
       * Max Sector Exposure:         35%
       * Minimum Cash Reserve:        10%
       * Portfolio Drawdown Halt:     10% (halts new BUY orders)
   - Includes -5% and -10% shock stress tests, sector exposure bars, and live
     news manipulation screening.

G. NSE MARKET GUIDE & PDF EXPORT (/guide) & AI CHATBOT
   - Searchable 32-term reference covering Market Terms, Valuation & Flows,
     Trading & Orders, Risk & Alpha, NSE Working Hours (IST) & T+1 Settlement
     Norms, Portfolio Rules, and AI & Guard concepts.
   - Downloadable as a multi-page styled PDF (NSE-Stock-Market-Guide.pdf) or
     raw Markdown (/NSE-Stock-Market-Guide.md).
   - Floating SignalDesk AI Assistant chatbot answering questions about the
     website, live synced NSE prices, top gainers/losers, risk guardrails,
     and stock market terminology.

--------------------------------------------------------------------------------
2. TRACKED NSE UNIVERSE (12 NIFTY 50 STOCKS)
--------------------------------------------------------------------------------

   Symbol       Company                                 Sector
   -----------  --------------------------------------  ---------------------------
   BAJFINANCE   Bajaj Finance Limited                   NBFC & Lending
   BHARTIARTL   Bharti Airtel Limited                   Telecom
   HDFCBANK     HDFC Bank Limited                       Banking & Finance
   ICICIBANK    ICICI Bank Limited                      Banking & Finance
   INFY         Infosys Limited                         IT Services
   ITC          ITC Limited                             FMCG
   LT           Larsen & Toubro Limited                 Infrastructure & Engineering
   MARUTI       Maruti Suzuki India Limited             Automobile
   RELIANCE     Reliance Industries Limited             Energy & Telecom
   SBIN         State Bank of India                     Public Sector Banking
   SUNPHARMA    Sun Pharmaceutical Industries Limited   Pharma & Healthcare
   TCS          Tata Consultancy Services Limited       IT Services

--------------------------------------------------------------------------------
3. REPOSITORY STRUCTURE
--------------------------------------------------------------------------------

   1234final/
   ├── README.txt
   ├── signaldesk-backend/
   │   ├── src/
   │   │   ├── config/          (MongoDB connection)
   │   │   ├── middleware/      (Error handling)
   │   │   ├── models/          (Company, Evidence, FeedItem, MarketData,
   │   │   │                     PaperPortfolio, ResearchRun)
   │   │   ├── routes/          (health, companies, marketData, feed,
   │   │   │                     research, portfolio)
   │   │   └── services/        (agentOrchestrator, llmClient,
   │   │                         manipulationGuard, marketDataProvider,
   │   │                         newsProvider, portfolioRisk, researchRun, seed)
   │   ├── tests/               (Backend unit & API route tests)
   │   ├── .env.example
   │   └── package.json
   └── signaldesk-frontend/
       ├── public/
       │   └── NSE-Stock-Market-Guide.md
       ├── src/
       │   ├── api/             (signaldeskApi.ts)
       │   ├── components/      (AiChatbot, CompanySwitcher, DebateTranscript,
       │   │                     Layout, PasswordStrengthBox, PriceChart,
       │   │                     StockComparisonCard, ui)
       │   ├── context/         (AuthContext, SignalDeskContext)
       │   ├── data/            (marketGuideData.ts)
       │   ├── pages/           (ComparisonPage, DashboardPage, DebatePage,
       │   │                     LoginPage, MarketGuidePage, PortfolioPage,
       │   │                     ProfilePage, WeeklyPage)
       │   ├── types/           (signaldesk.ts)
       │   └── utils/           (formatters, passwordUtils, pdfExporter,
       │                         weeklyAggregator)
       ├── tests/               (passwordUtils.test.ts, weeklyAggregator.test.ts)
       └── package.json

--------------------------------------------------------------------------------
4. TECH STACK
--------------------------------------------------------------------------------

   Backend:   Node.js, Express 5, Mongoose / MongoDB, NVIDIA NIM Chat
              Completions API, Yahoo Finance Chart API (.NS & ^NSEI),
              Google News RSS
   Frontend:  React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7,
              Recharts 3, Lucide Icons, jsPDF

--------------------------------------------------------------------------------
5. SETUP & INSTALLATION
--------------------------------------------------------------------------------

PREREQUISITES:
   - Node.js 20+ and npm
   - Running MongoDB instance (local or Atlas URI)
   - NVIDIA NIM API key (for live AI multi-agent research generation)

STEP 1 — BACKEND SETUP:
   cd signaldesk-backend
   npm install
   cp .env.example .env

   Edit .env with your configuration:
     PORT=8080
     MONGODB_URI=mongodb://127.0.0.1:27017/signaldesk
     NVIDIA_API_KEY=your_nvidia_api_key_here
     NVIDIA_MODEL=your_nvidia_model_id_here

   Start the backend server:
     npm run dev          # Starts with nodemon (or: npm start)

   Verify backend health:
     GET http://localhost:8080/api/health

STEP 2 — FRONTEND SETUP:
   cd signaldesk-frontend
   npm install
   npm run dev          # Starts Vite dev server at http://localhost:5173

   Optional frontend environment variable (.env in signaldesk-frontend):
     VITE_API_BASE_URL=http://localhost:8080/api

   Production build:
     npm run build        # Runs tsc -b && vite build -> dist/

--------------------------------------------------------------------------------
6. RUNNING AUTOMATED TESTS
--------------------------------------------------------------------------------

   Backend tests (32 tests across 7 suites):
     cd signaldesk-backend
     npm test

   Frontend tests (7 tests across 2 suites):
     cd signaldesk-frontend
     npm test

--------------------------------------------------------------------------------
7. KEY API ENDPOINTS
--------------------------------------------------------------------------------

   GET  /api/health                      API, MongoDB, and LLM readiness status
   GET  /api/companies                   List seeded NSE companies (12 stocks)
   POST /api/companies                   Add a new NSE company
   POST /api/companies/seed              Upsert default NSE companies
   POST /api/market-data/sync/:symbol    Sync live .NS OHLCV + NIFTY 50 alpha
   GET  /api/market-data/:symbol         Fetch stored historical OHLCV bars
   POST /api/market-data/ingest          Bulk upsert OHLCV records (max 5000)
   GET  /api/feed?symbol=RELIANCE        Fetch screened company & macro feed
   POST /api/feed/sync/:symbol           Fetch & screen live Google News RSS
   POST /api/feed                        Submit feed item to Manipulation Guard
   GET  /api/feed/shock-presets          Fetch 3 pre-built Market Shock presets
   POST /api/research/execute            Run 3-agent debate + Judge verdict
   POST /api/research/:runId/shock       Inject shock item & compare Before/After
   GET  /api/research                    List research runs
   GET  /api/research/:runId             Get full run transcript & evidence
   GET  /api/portfolio                   Get Paper Portfolio snapshot & stress test
   POST /api/portfolio/trade             Execute risk-checked paper BUY / SELL
   POST /api/portfolio/reset             Reset paper portfolio to Rs. 10,00,000

--------------------------------------------------------------------------------
8. DATA SOURCES & ATTRIBUTION
--------------------------------------------------------------------------------

   - Market Data: Yahoo Finance public chart API (.NS NSE equities and ^NSEI
     NIFTY 50 benchmark), persisted in MongoDB.
   - News Headlines: Google News RSS search feeds screened through SignalDesk's
     Manipulation Guard before agent ingestion.
   - Auth & Profile Storage: Client-side session & OTP demo verification stored
     in browser localStorage for zero-setup demo access.
================================================================================
