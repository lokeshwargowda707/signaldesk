import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  FileText,
  GitCompareArrows,
  Minus,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { api, type ApiRequestError } from "../api/signaldeskApi";
import { useSignalDesk } from "../context/SignalDeskContext";
import type {
  HorizonId,
  MarketRecord,
  MarketSnapshot,
  PaperPortfolioSnapshot,
  ResearchRun,
} from "../types/signaldesk";
import { formatINR, formatSignedPct } from "../utils/formatters";
import { computeWindowMetrics, formatShortDate } from "../utils/weeklyAggregator";
import PriceChart, { type PriceChartPoint } from "../components/PriceChart";
import { Card, ErrorBox, PillBadge, Spinner, Stat, SymbolAvatar } from "../components/ui";

const HORIZONS: { id: HorizonId; label: string; range: string; bars: number; taskText: string }[] = [
  { id: "1w", label: "1w", range: "1mo", bars: 5, taskText: "1-week outlook vs NIFTY 50" },
  { id: "2w", label: "2w", range: "1mo", bars: 10, taskText: "2-week outlook vs NIFTY 50" },
  { id: "4w", label: "4w", range: "1mo", bars: 20, taskText: "4-week outlook vs NIFTY 50" },
  { id: "8w", label: "8w", range: "3mo", bars: 40, taskText: "8-week outlook vs NIFTY 50" },
  { id: "12w", label: "12w", range: "3mo", bars: 60, taskText: "12-week outlook vs NIFTY 50" },
];

function getDirection(val: number | null | undefined): "up" | "down" | "neutral" {
  if (val === null || val === undefined || val === 0) return "neutral";
  return val > 0 ? "up" : "down";
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    companies,
    selectedSymbol,
    selectedCompany,
    tickerQuotes,
    latestRunId,
    autoSyncState,
    selectSymbol,
    updateTickerQuote,
    setLatestRunId,
    syncAllCompanies,
  } = useSignalDesk();

  const [horizon, setHorizon] = useState<HorizonId>("4w");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [pollMs, setPollMs] = useState<number>(15000);
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null);
  const [history, setHistory] = useState<MarketRecord[]>([]);
  const [portfolio, setPortfolio] = useState<PaperPortfolioSnapshot | null>(null);
  const [latestSymbolRun, setLatestSymbolRun] = useState<ResearchRun | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);

  const [tradeAction, setTradeAction] = useState<"BUY" | "SELL">("BUY");
  const [tradeShares, setTradeShares] = useState<string>("10");
  const [tradeBusy, setTradeBusy] = useState(false);
  const [tradeFeedback, setTradeFeedback] = useState<{
    type: "success" | "error";
    message: string;
    reasons?: string[];
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [forecasting, setForecasting] = useState(false);
  const [error, setError] = useState("");
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const activeHorizon = useMemo(
    () => HORIZONS.find((h) => h.id === horizon) || HORIZONS[2],
    [horizon]
  );

  const loadPortfolioAndRun = useCallback(async () => {
    try {
      const [p, runs] = await Promise.all([
        api.getPortfolio("default"),
        api.listResearchRuns(selectedSymbol, 1),
      ]);
      setPortfolio(p);
      setLatestSymbolRun(Array.isArray(runs) && runs.length > 0 ? runs[0] : null);
    } catch {
      // Optional enrichment when backend is offline
    }
  }, [selectedSymbol]);

  const syncData = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      if (!selectedSymbol) return;
      if (silent) {
        setSyncing(true);
      } else {
        setLoading(true);
      }
      setError("");

      try {
        const snap = await api.syncMarketData(
          selectedSymbol,
          activeHorizon.range,
          activeHorizon.bars
        );
        const fullHistory = await api.getMarketHistory(selectedSymbol, 365);
        setSnapshot(snap);
        setHistory(Array.isArray(fullHistory) ? fullHistory : snap.records || []);
        setLastSyncedAt(new Date());
        if (snap.metrics) {
          updateTickerQuote(
            selectedSymbol,
            snap.metrics.latestClose,
            snap.metrics.dayChangePct
          );
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch live NSE prices");
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [selectedSymbol, activeHorizon.range, activeHorizon.bars, updateTickerQuote]
  );

  useEffect(() => {
    syncData({ silent: false });
    loadPortfolioAndRun();
  }, [syncData, loadPortfolioAndRun]);

  useEffect(() => {
    if (!pollMs) return undefined;
    const id = setInterval(() => {
      syncData({ silent: true });
    }, pollMs);
    return () => clearInterval(id);
  }, [pollMs, syncData]);

  const handleRunForecast = async () => {
    setForecasting(true);
    setError("");
    try {
      const res = await api.executeResearch({
        companySymbol: selectedSymbol,
        task: `Analyze recent performance, filings, risks, and ${activeHorizon.taskText}`,
        language,
      });
      setLatestRunId(res.run._id);
      navigate(`/debate/${res.run._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not run AI forecast");
    } finally {
      setForecasting(false);
    }
  };

  const handlePaperTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(tradeShares);
    if (!Number.isFinite(qty) || qty <= 0) {
      setTradeFeedback({ type: "error", message: "Enter a valid positive share quantity." });
      return;
    }

    setTradeBusy(true);
    setTradeFeedback(null);
    try {
      await api.executePaperTrade({
        action: tradeAction,
        symbol: selectedSymbol,
        shares: Math.floor(qty),
        price: snapshot?.metrics?.latestClose,
        reason: `Paper ${tradeAction} from Live Dashboard`,
        researchRunId: latestRunId || undefined,
      });
      setTradeFeedback({
        type: "success",
        message: `Executed paper ${tradeAction} for ${Math.floor(qty)} ${selectedSymbol}.`,
      });
      await loadPortfolioAndRun();
    } catch (err) {
      const apiErr = err as ApiRequestError;
      setTradeFeedback({
        type: "error",
        message: apiErr.message || "Paper trade blocked by risk limits.",
        reasons: apiErr.details?.blockingReasons,
      });
    } finally {
      setTradeBusy(false);
    }
  };

  const chartData = useMemo<PriceChartPoint[]>(() => {
    const sliced = history.slice(-activeHorizon.bars);
    return sliced.map((r) => ({
      label: formatShortDate(r.date),
      close: Number(r.close),
      high: r.high,
      low: r.low,
    }));
  }, [history, activeHorizon.bars]);

  const windowMetrics = useMemo(
    () => computeWindowMetrics(history, activeHorizon.bars),
    [history, activeHorizon.bars]
  );

  const metrics = snapshot?.metrics;
  const periodReturnPct = windowMetrics?.periodReturnPct ?? metrics?.periodReturnPct;
  const volatilityPct = windowMetrics?.annualizedVolatilityPct ?? metrics?.annualizedVolatilityPct;
  const maxDrawdownPct = windowMetrics?.maxDrawdownPct ?? metrics?.maxDrawdownPct;
  const barsCount = windowMetrics?.barsCount ?? metrics?.barsCount;
  const tickDirection = getDirection(metrics?.dayChangePct);
  const estOrderValue = (Number(tradeShares) || 0) * (metrics?.latestClose ?? 0);

  const activeHolding = portfolio?.positions.find((p) => p.symbol === selectedSymbol);
  const riskGrade =
    volatilityPct === undefined
      ? "Pending"
      : volatilityPct < 18
      ? "Low Volatility"
      : volatilityPct < 28
      ? "Moderate Volatility"
      : "Elevated Volatility";

  const handleCopyReport = async () => {
    const text = [
      `SignalDesk Dashboard Report — ${selectedSymbol} (${selectedCompany?.name || "NSE"})`,
      `Date: ${metrics?.latestDate || "N/A"} | Horizon: ${activeHorizon.label.toUpperCase()}`,
      `Price: ${formatINR(metrics?.latestClose)} (${formatSignedPct(metrics?.dayChangePct)} day)`,
      `5D Momentum: ${formatSignedPct(metrics?.fiveDayReturnPct)} | Period Return: ${formatSignedPct(periodReturnPct)}`,
      `Alpha vs NIFTY 50: ${formatSignedPct(metrics?.relativePerformanceVsNiftyPct)} | Ann. Vol: ${volatilityPct?.toFixed(2) ?? "—"}% | Max DD: -${Math.abs(maxDrawdownPct ?? 0).toFixed(2)}%`,
      `AI Judge Verdict: ${latestSymbolRun?.forecast?.statement || "No research run yet"}`,
      `Paper Portfolio Equity: ${portfolio ? formatINR(portfolio.totalEquity) : "₹10,00,000.00"} (Cash: ${portfolio ? `${portfolio.cashPct.toFixed(1)}%` : "100%"})`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {error && <ErrorBox message={error} onRetry={() => syncData()} />}

      {/* Orvio Atmospheric Ocean-Teal Hero Header */}
      <Card variant="hero">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#A3E635] text-[#062111] text-[11px] font-extrabold">
                {selectedCompany?.sector || "NSE Equity"}
              </span>
              <span className="text-xs font-semibold text-sky-200">
                {snapshot?.sourceName || "Yahoo Finance NSE (.NS)"}
                {lastSyncedAt ? ` • Synced ${lastSyncedAt.toLocaleTimeString("en-IN")}` : ""}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {selectedSymbol} Live Market Console
            </h2>
            <p className="text-xs sm:text-sm text-sky-100/85 mt-0.5">
              {selectedCompany?.name || "NIFTY 50 Equity Research"} — Real-time prices, motion-flow trajectory, and multi-agent verdict
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Live refresh interval"
              value={pollMs}
              onChange={(e) => setPollMs(Number(e.target.value))}
              className="rounded-[12px] bg-white/10 backdrop-blur-md border border-white/20 px-3 py-2 text-xs font-semibold text-white focus:outline-none"
            >
              <option value={15000} className="text-slate-900">Auto-sync: 15s</option>
              <option value={30000} className="text-slate-900">Auto-sync: 30s</option>
              <option value={0} className="text-slate-900">Auto-sync: Off</option>
            </select>

            <button
              type="button"
              disabled={loading || syncing}
              onClick={() => syncData({ silent: true })}
              className="rounded-[12px] bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loading || syncing ? "animate-spin text-[#A3E635]" : "text-[#A3E635]"}
                aria-hidden="true"
              />
              <span>{syncing ? "Syncing..." : "Sync Live"}</span>
            </button>

            <Link
              to="/compare"
              className="rounded-[12px] bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2 text-xs font-bold text-white inline-flex items-center gap-1.5"
            >
              <GitCompareArrows size={14} className="text-[#A3E635]" aria-hidden="true" />
              <span>Compare Peers</span>
            </Link>

            <button
              type="button"
              disabled={forecasting}
              onClick={handleRunForecast}
              className="sd-btn-primary px-5 py-2 text-xs inline-flex items-center gap-2"
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>{forecasting ? "Running Debate..." : "Run AI Forecast"}</span>
            </button>
          </div>
        </div>
      </Card>

      {/* Top 5 KPI Cards (1st Deep Ocean-Teal Featured Card + 4 Glass Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <Stat
          featured
          label="Live Market Price"
          value={formatINR(metrics?.latestClose)}
          sublabel={metrics?.latestDate || "NSE Close"}
          direction={tickDirection}
          showDirectionIcon
          deltaText={formatSignedPct(metrics?.dayChangePct)}
          tone="lime"
          icon={<Activity size={19} aria-hidden="true" />}
        />
        <Stat
          label="5-Day Momentum"
          value={formatSignedPct(metrics?.fiveDayReturnPct)}
          sublabel="Trailing 5 sessions"
          direction={getDirection(metrics?.fiveDayReturnPct)}
          showDirectionIcon
          tone="lime"
          icon={<TrendingUp size={19} aria-hidden="true" />}
        />
        <Stat
          label={`Period Return (${activeHorizon.label.toUpperCase()})`}
          value={formatSignedPct(periodReturnPct)}
          sublabel={barsCount !== undefined ? `${barsCount} trading bars` : "Window"}
          direction={getDirection(periodReturnPct)}
          showDirectionIcon
          tone="teal"
          icon={<BarChart3 size={19} aria-hidden="true" />}
        />
        <Stat
          label="Alpha vs NIFTY 50"
          value={formatSignedPct(metrics?.relativePerformanceVsNiftyPct)}
          sublabel={
            metrics?.benchmarkReturnPct !== null && metrics?.benchmarkReturnPct !== undefined
              ? `NIFTY: ${formatSignedPct(metrics.benchmarkReturnPct)}`
              : "Benchmark"
          }
          direction={getDirection(metrics?.relativePerformanceVsNiftyPct)}
          showDirectionIcon
          tone="accent"
          icon={<Compass size={19} aria-hidden="true" />}
        />
        <Stat
          label="Ann. Volatility"
          value={volatilityPct !== undefined ? `${volatilityPct.toFixed(2)}%` : "—"}
          sublabel={
            maxDrawdownPct !== undefined
              ? `Max DD: -${Math.abs(maxDrawdownPct).toFixed(2)}%`
              : "Risk window"
          }
          direction={maxDrawdownPct ? "down" : "neutral"}
          tone="warn"
          icon={<ShieldAlert size={19} aria-hidden="true" />}
        />
      </div>

      {/* Main 12-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 8 Columns: Price Trajectory + Watchlist Universe */}
        <div className="xl:col-span-8 flex flex-col gap-5">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                    Price Trajectory ({activeHorizon.label.toUpperCase()})
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ECFCCB] border border-[#BEF264] text-[#3F6212] text-[10px] font-extrabold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#65A30D] animate-ping" />
                    Motion Flow
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Daily NSE closing trajectory in ₹ over selected research window
                </p>
              </div>

              <div
                role="group"
                aria-label="Forecast and chart horizon"
                className="bg-white/75 border border-white/95 p-1 rounded-[14px] inline-flex flex-wrap items-center gap-1 shadow-sm"
              >
                {HORIZONS.map((h) => {
                  const selected = h.id === horizon;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setHorizon(h.id)}
                      className={`px-3 py-1.5 rounded-[10px] text-xs font-extrabold uppercase cursor-pointer ${
                        selected
                          ? "bg-[#A3E635] text-[#062111] shadow-sm"
                          : "text-[var(--text-secondary)] hover:text-[#042E43]"
                      }`}
                    >
                      {h.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {loading && chartData.length === 0 ? (
              <Spinner label={`Loading ${selectedSymbol} market bars...`} />
            ) : (
              <PriceChart
                data={chartData}
                trendDirection={tickDirection}
                chartKey={`${selectedSymbol}-${horizon}`}
              />
            )}
          </Card>

          {/* NSE Watchlist Universe (12 Stocks) */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                  NSE Watchlist Universe
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Auto-synced on startup across {companies.length} NIFTY 50 equities
                  {autoSyncState.lastSyncedAllAt
                    ? ` • Last full sync ${autoSyncState.lastSyncedAllAt}`
                    : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <PillBadge tone="lime">
                  {autoSyncState.syncingAll
                    ? `Syncing ${autoSyncState.syncedCount}/${autoSyncState.totalCount}`
                    : `${Object.keys(tickerQuotes).length}/${companies.length} Synced`}
                </PillBadge>
                <button
                  type="button"
                  disabled={autoSyncState.syncingAll}
                  onClick={() => syncAllCompanies()}
                  className="sd-btn px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <RefreshCw
                    size={12}
                    className={autoSyncState.syncingAll ? "animate-spin" : ""}
                    aria-hidden="true"
                  />
                  <span>Sync All</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {companies.map((c) => {
                const quote = tickerQuotes[c.symbol];
                const isSelected = c.symbol === selectedSymbol;
                const qDir = getDirection(quote?.changePct);
                const QIcon =
                  qDir === "up" ? ArrowUpRight : qDir === "down" ? ArrowDownRight : Minus;
                const badgeCls =
                  qDir === "up"
                    ? "bg-[#DCFCE7] text-[#15803D]"
                    : qDir === "down"
                    ? "bg-[#FFE4E6] text-[#BE123C]"
                    : "bg-slate-100 text-slate-600";

                return (
                  <button
                    key={c.symbol}
                    type="button"
                    onClick={() => selectSymbol(c.symbol)}
                    className={`p-3.5 rounded-[18px] border text-left flex flex-col gap-3 cursor-pointer transition-all ${
                      isSelected
                        ? "bg-[#042E43] text-white border-[#A3E635] shadow-[0_12px_26px_-10px_rgba(4,46,67,0.45)]"
                        : "bg-white/80 border-white/95 hover:border-[#84CC16] hover:bg-white shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <SymbolAvatar symbol={c.symbol} size="sm" />
                        <div className="min-w-0">
                          <div
                            className={`tabular-num text-sm font-extrabold ${
                              isSelected ? "text-white" : "text-[var(--text-primary)]"
                            }`}
                          >
                            {c.symbol}
                          </div>
                          <div
                            className={`text-[11px] truncate ${
                              isSelected ? "text-sky-200" : "text-[var(--text-muted)]"
                            }`}
                          >
                            {c.sector}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#A3E635] text-[#062111] shrink-0">
                          Active
                        </span>
                      )}
                    </div>

                    <div
                      className={`flex items-center justify-between gap-2 pt-2 border-t ${
                        isSelected ? "border-white/15" : "border-slate-100"
                      }`}
                    >
                      <span
                        className={`tabular-num text-sm font-extrabold ${
                          isSelected ? "text-[#A3E635]" : "text-[var(--text-primary)]"
                        }`}
                      >
                        {quote?.price ? formatINR(quote.price) : "Click to sync"}
                      </span>
                      {quote?.changePct !== undefined && (
                        <span
                          className={`tabular-num inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeCls}`}
                        >
                          <QIcon size={12} aria-hidden="true" />
                          <span>{formatSignedPct(quote.changePct)}</span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right 4 Columns: AI Research Desk + Paper Portfolio Quick Desk */}
        <div className="xl:col-span-4 flex flex-col gap-5">
          <Card>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[11px] bg-[#042E43] text-[#A3E635] flex items-center justify-center">
                  <Bot size={18} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                    AI Research Desk
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    3 Parallel Analysts + Chief Judge
                  </p>
                </div>
              </div>
              <PillBadge tone="teal">Live RSS</PillBadge>
            </div>

            <div className="sd-inset-sm p-3.5 mb-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)] font-semibold">Target Equity</span>
                <span className="font-extrabold text-[var(--text-primary)]">{selectedSymbol}.NS</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)] font-semibold">Forecast Window</span>
                <span className="font-bold text-[#0E7490]">{activeHorizon.taskText}</span>
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <label htmlFor="dash-lang" className="text-[var(--text-muted)] font-semibold">
                  Output Language
                </label>
                <select
                  id="dash-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as "en" | "hi")}
                  className="bg-white border border-white/95 rounded-[10px] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)] shadow-sm"
                >
                  <option value="en">English</option>
                  <option value="hi">English + Hindi</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={forecasting}
              onClick={handleRunForecast}
              className="sd-btn-primary w-full py-2.5 px-4 text-xs flex items-center justify-center gap-2"
            >
              <Play size={14} aria-hidden="true" />
              <span>{forecasting ? "Synthesizing 3-Agent Debate..." : "Execute AI Research"}</span>
            </button>

            {latestRunId && (
              <Link
                to={`/debate/${latestRunId}`}
                className="mt-2.5 w-full py-2 px-3 rounded-[12px] bg-white/80 border border-white/95 text-xs font-bold text-[#042E43] hover:bg-[#ECFCCB]/60 flex items-center justify-center gap-1.5"
              >
                <span>View Latest Judge Verdict →</span>
              </Link>
            )}
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-[10px] bg-[#ECFCCB] border border-[#BEF264] text-[#3F6212] flex items-center justify-center">
                  <Wallet size={16} aria-hidden="true" />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  My Paper Balance
                </span>
              </div>
              <Link
                to="/portfolio"
                className="text-xs font-bold text-[#0E7490] hover:underline"
              >
                Full Desk →
              </Link>
            </div>

            <div className="tabular-num text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {portfolio ? formatINR(portfolio.totalEquity) : "₹10,00,000.00"}
            </div>
            <div className="text-[11px] font-semibold text-[var(--text-muted)] mt-0.5 mb-3.5">
              Paper Simulation •{" "}
              {portfolio
                ? `Return: ${formatSignedPct(portfolio.totalReturnPct)} • DD: ${portfolio.currentDrawdownPct.toFixed(2)}%`
                : "Max 20% single position • Max 35% sector"}
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              <div className="rounded-[14px] bg-[#ECFCCB]/80 border border-[#BEF264] p-3">
                <div className="text-[11px] font-bold text-[#3F6212]">Available Cash</div>
                <div className="tabular-num text-sm font-extrabold text-[#1A2E05] mt-0.5">
                  {portfolio ? formatINR(portfolio.cash, 0) : "₹10,00,000"}
                </div>
              </div>
              <div className="rounded-[14px] bg-[#E0F2FE]/80 border border-[#BAE6FD] p-3">
                <div className="text-[11px] font-bold text-[#0369A1]">Invested Equity</div>
                <div className="tabular-num text-sm font-extrabold text-[#042E43] mt-0.5">
                  {portfolio ? formatINR(portfolio.investedValue, 0) : "₹0"}
                </div>
              </div>
            </div>

            <form onSubmit={handlePaperTrade} className="flex flex-col gap-3 pt-3 border-t border-slate-200/70">
              <div className="grid grid-cols-2 border-b border-slate-200/80">
                {(["BUY", "SELL"] as const).map((side) => {
                  const active = tradeAction === side;
                  return (
                    <button
                      key={side}
                      type="button"
                      onClick={() => {
                        setTradeAction(side);
                        setTradeFeedback(null);
                      }}
                      className={`pb-2 text-xs font-extrabold border-b-2 cursor-pointer ${
                        active
                          ? side === "BUY"
                            ? "border-[#65A30D] text-[#3F6212]"
                            : "border-[#BE123C] text-[#BE123C]"
                          : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      Paper {side}
                    </button>
                  );
                })}
              </div>

              <div className="sd-inset-sm p-3 flex items-center justify-between gap-2">
                <div>
                  <label
                    htmlFor="dash-trade-shares"
                    className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    Shares ({selectedSymbol})
                  </label>
                  <input
                    id="dash-trade-shares"
                    type="number"
                    min={1}
                    step={1}
                    value={tradeShares}
                    onChange={(e) => setTradeShares(e.target.value)}
                    className="tabular-num w-28 bg-transparent text-base font-extrabold text-[var(--text-primary)] focus:outline-none mt-0.5"
                  />
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Est. Order
                  </div>
                  <div className="tabular-num text-xs font-extrabold text-[var(--text-secondary)] mt-1">
                    {estOrderValue > 0 ? formatINR(estOrderValue, 0) : "—"}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={tradeBusy || !metrics?.latestClose}
                className={`w-full py-2.5 px-4 rounded-[12px] text-xs font-extrabold cursor-pointer transition-all disabled:opacity-50 ${
                  tradeAction === "BUY"
                    ? "sd-btn-primary"
                    : "bg-gradient-to-r from-[#BE123C] to-[#F43F5E] text-white shadow-[0_8px_18px_-6px_rgba(190,18,60,0.45)]"
                }`}
              >
                {tradeBusy
                  ? "Checking Risk Limits..."
                  : `Execute Paper ${tradeAction} (${selectedSymbol})`}
              </button>

              {tradeFeedback && (
                <div
                  className={`rounded-[12px] p-2.5 text-xs ${
                    tradeFeedback.type === "success"
                      ? "bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D]"
                      : "bg-[#FFE4E6] border border-[#FECDD3] text-[#9F1239]"
                  }`}
                >
                  <div className="flex items-start gap-1.5 font-semibold">
                    {tradeFeedback.type === "success" ? (
                      <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert size={14} className="shrink-0 mt-0.5" />
                    )}
                    <span>{tradeFeedback.message}</span>
                  </div>
                  {tradeFeedback.reasons && tradeFeedback.reasons.length > 0 && (
                    <ul className="list-disc list-inside mt-1 text-[11px] space-y-0.5">
                      {tradeFeedback.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </form>
          </Card>
        </div>
      </div>

      {/* Detailed Dashboard Executive Report Card */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[12px] bg-[#042E43] text-[#A3E635] flex items-center justify-center">
              <FileText size={19} aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                  Detailed Dashboard Executive Report — {selectedSymbol}
                </h3>
                <PillBadge tone="teal">{riskGrade}</PillBadge>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Consolidated live market, risk, AI consensus, and portfolio allocation brief
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyReport}
            className="sd-btn px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5"
          >
            {copiedReport ? (
              <>
                <Check size={14} className="text-[#15803D]" />
                <span className="text-[#15803D]">Copied Brief</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy Report</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          <div className="sd-inset-sm p-4 flex flex-col gap-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E7490]">
              1. Price &amp; Momentum
            </div>
            <div className="tabular-num text-sm font-extrabold text-[var(--text-primary)]">
              {formatINR(metrics?.latestClose)} ({formatSignedPct(metrics?.dayChangePct)} day)
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              5-day trend is{" "}
              <strong className="text-[var(--text-primary)]">
                {formatSignedPct(metrics?.fiveDayReturnPct)}
              </strong>{" "}
              with {activeHorizon.label.toUpperCase()} window return at{" "}
              <strong className="text-[var(--text-primary)]">
                {formatSignedPct(periodReturnPct)}
              </strong>
              .
            </p>
          </div>

          <div className="sd-inset-sm p-4 flex flex-col gap-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E7490]">
              2. NIFTY 50 Relative Alpha
            </div>
            <div className="tabular-num text-sm font-extrabold text-[var(--text-primary)]">
              {formatSignedPct(metrics?.relativePerformanceVsNiftyPct)} vs Benchmark
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              NIFTY 50 moved{" "}
              <strong className="text-[var(--text-primary)]">
                {formatSignedPct(metrics?.benchmarkReturnPct)}
              </strong>
              . Annualized volatility stands at{" "}
              <strong className="text-[var(--text-primary)]">
                {volatilityPct !== undefined ? `${volatilityPct.toFixed(2)}%` : "—"}
              </strong>{" "}
              (Max DD: -{Math.abs(maxDrawdownPct ?? 0).toFixed(2)}%).
            </p>
          </div>

          <div className="sd-inset-sm p-4 flex flex-col gap-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E7490]">
              3. Latest AI Judge Verdict
            </div>
            <div className="text-sm font-extrabold text-[var(--text-primary)] capitalize">
              {latestSymbolRun?.forecast
                ? `${latestSymbolRun.forecast.direction} (${Math.round(
                    latestSymbolRun.forecast.probability * 100
                  )}%)`
                : "Not yet evaluated"}
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">
              {latestSymbolRun?.judgeVerdict?.thesis ||
                `Click Run AI Forecast to synthesize 3-agent Bull/Bear/Macro consensus for ${selectedSymbol}.`}
            </p>
          </div>

          <div className="sd-inset-sm p-4 flex flex-col gap-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E7490]">
              4. Portfolio Risk Check
            </div>
            <div className="tabular-num text-sm font-extrabold text-[var(--text-primary)]">
              {activeHolding
                ? `${activeHolding.shares} shares (${activeHolding.weightPct.toFixed(1)}%)`
                : "0% Position Weight"}
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Cash reserve at{" "}
              <strong className="text-[var(--text-primary)]">
                {portfolio ? `${portfolio.cashPct.toFixed(1)}%` : "100%"}
              </strong>{" "}
              (min 10%). Max single-stock limit 20% and sector cap 35%.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
