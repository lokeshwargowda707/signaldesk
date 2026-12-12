export type HorizonId = "1w" | "2w" | "4w" | "8w" | "12w";

export interface HealthStatus {
  success?: boolean;
  message: string;
  llmConfigured: boolean;
  timestamp: string;
}

export interface Company {
  _id?: string;
  symbol: string;
  name: string;
  sector: string;
  exchange: string;
  benchmark?: string;
  description?: string;
}

export interface MarketRecord {
  symbol: string;
  date: string;
  open?: number;
  high?: number;
  low?: number;
  close: number;
  volume?: number;
}

export interface MarketMetrics {
  latestClose: number;
  latestDate: string;
  dayChangePct: number;
  fiveDayReturnPct: number;
  periodReturnPct: number;
  annualizedVolatilityPct: number;
  maxDrawdownPct: number;
  barsCount: number;
  benchmarkReturnPct: number | null;
  relativePerformanceVsNiftyPct: number | null;
}

export interface MarketSnapshot {
  symbol: string;
  yahooTicker: string;
  benchmark: string;
  sourceName: string;
  sourceUrl?: string;
  liveSourceUsed: boolean;
  syncWarning?: string | null;
  metrics: MarketMetrics | null;
  records: MarketRecord[];
}

export interface WeeklyBucket {
  weekStart: string;
  label: string;
  fullLabel: string;
  firstDate: string;
  lastDate: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  tradingDays: number;
  weeklyReturnPct: number;
  intraWeekRangePct: number;
  dailyRecords: MarketRecord[];
}

export interface DebateTurn {
  agentName: string;
  role: string;
  stance: "bullish" | "bearish" | "neutral" | "cautious";
  argument: string;
  confidence: number;
  citedEvidenceIds: string[];
}

export interface JudgeVerdict {
  thesis: string;
  rationale: string;
  rejectedClaims: string[];
}

export interface Forecast {
  direction: "outperform" | "underperform" | "neutral";
  probability: number;
  horizon: string;
  benchmark: string;
  statement: string;
  confidenceIntervalPct?: [number, number];
  createdAt?: string;
}

export interface Citation {
  claim: string;
  evidenceId: string;
  sourceName: string;
  sourceUrl?: string;
  excerpt?: string;
}

export interface BlockedItem {
  feedItemId?: string;
  title: string;
  sourceName: string;
  status: string;
  reason: string;
  flags: string[];
}

export interface PlainSummary {
  headline: string;
  simpleExplanation: string;
  localizedExplanation?: string;
  keyRisks: string[];
  whatNoiseWasIgnored?: string[];
  disclaimer: string;
}

export interface RiskAssessment {
  approved: boolean;
  recommendedAction: string;
  suggestedAllocationPct: number;
  sector?: string;
  warnings?: string[];
  stressTest?: {
    shockMinus5PctImpact: number;
    shockMinus10PctImpact: number;
  };
}

export interface ResearchRun {
  _id: string;
  companySymbol: string;
  status: string;
  task: string;
  summary?: string;
  debate: DebateTurn[];
  judgeVerdict?: JudgeVerdict;
  forecast?: Forecast;
  citations?: Citation[];
  blockedItems?: BlockedItem[];
  plainSummary?: PlainSummary;
  riskAssessment?: RiskAssessment;
  createdAt: string;
}

export interface EvidenceItem {
  _id: string;
  claim: string;
  sourceName: string;
  sourceUrl?: string;
  excerpt?: string;
  sourceType: "filing" | "news" | "market_data" | "document" | string;
  publishedAt?: string;
}

export interface ResearchExecutionResult {
  run: ResearchRun;
  evidence: EvidenceItem[];
  marketSnapshot?: MarketSnapshot;
}

export interface ShockPreset {
  shockType: string;
  label: string;
  payload: {
    companySymbol: string;
    title: string;
    content: string;
    sourceName: string;
    sourceUrl?: string;
    sourceType: string;
    isVerifiedSource: boolean;
    isJudgeInjected: boolean;
  };
}

export interface ShockComparison {
  shockItem: {
    title: string;
    manipulationAnalysis?: {
      status: string;
      reason: string;
      flags?: string[];
      riskScore?: number;
    };
  };
  before: {
    runId: string;
    forecast?: Forecast;
    summary?: string;
    blockedItemsCount: number;
  };
  after: ResearchExecutionResult;
}

export interface TickerQuote {
  symbol: string;
  price?: number;
  changePct?: number;
}

export interface FeedItem {
  _id: string;
  companySymbol: string;
  title: string;
  content: string;
  sourceName: string;
  sourceUrl?: string;
  sourceType: string;
  publishedAt?: string;
  isVerifiedSource?: boolean;
  isJudgeInjected?: boolean;
  manipulationAnalysis?: {
    status: "clean" | "unverified" | "flagged_manipulation" | string;
    riskScore?: number;
    flags?: string[];
    sanitizedExcerpt?: string;
    reason?: string;
  };
  createdAt?: string;
}

export interface PortfolioPosition {
  symbol: string;
  sector: string;
  shares: number;
  avgPrice: number;
  currentPrice: number;
  marketValue: number;
  costBasis: number;
  unrealizedPnl: number;
  weightPct: number;
}

export interface PortfolioTrade {
  _id?: string;
  action: "BUY" | "SELL" | string;
  symbol: string;
  shares: number;
  price: number;
  orderValue?: number;
  reason?: string;
  researchRunId?: string;
  executedAt?: string;
  createdAt?: string;
}

export interface PaperPortfolioSnapshot {
  name: string;
  paperTradingOnly: boolean;
  initialCapital: number;
  cash: number;
  cashPct: number;
  investedValue: number;
  totalEquity: number;
  peakEquity: number;
  totalReturnPct: number;
  currentDrawdownPct: number;
  riskLimits: {
    maxPositionPct: number;
    maxSectorPct: number;
    maxDrawdownPct: number;
    minCashPct: number;
  };
  sectorExposurePct: Record<string, number>;
  positions: PortfolioPosition[];
  tradesCount: number;
  recentTrades: PortfolioTrade[];
  stressTest: {
    shockMinus5PctEquity: number;
    shockMinus5PctLoss: number;
    shockMinus10PctEquity: number;
    shockMinus10PctLoss: number;
  };
}
