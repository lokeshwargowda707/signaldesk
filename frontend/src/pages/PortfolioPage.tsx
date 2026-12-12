import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Newspaper,
  PieChart,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { api, type ApiRequestError } from "../api/signaldeskApi";
import { useSignalDesk } from "../context/SignalDeskContext";
import type { FeedItem, PaperPortfolioSnapshot } from "../types/signaldesk";
import { formatINR, formatSignedPct } from "../utils/formatters";
import { Card, ErrorBox, PillBadge, Spinner, Stat, SymbolAvatar } from "../components/ui";

export default function PortfolioPage() {
  const { companies, selectedSymbol, tickerQuotes, selectSymbol } = useSignalDesk();

  const [portfolio, setPortfolio] = useState<PaperPortfolioSnapshot | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncingNews, setSyncingNews] = useState(false);
  const [error, setError] = useState("");

  const [tradeSide, setTradeSide] = useState<"BUY" | "SELL">("BUY");
  const [tradeSymbol, setTradeSymbol] = useState(selectedSymbol);
  const [shares, setShares] = useState("25");
  const [customPrice, setCustomPrice] = useState("");
  const [tradeBusy, setTradeBusy] = useState(false);
  const [tradeFeedback, setTradeFeedback] = useState<{
    type: "success" | "error";
    message: string;
    reasons?: string[];
  } | null>(null);

  useEffect(() => {
    setTradeSymbol(selectedSymbol);
  }, [selectedSymbol]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [p, f] = await Promise.all([
        api.getPortfolio("default"),
        api.getFeed(selectedSymbol),
      ]);
      setPortfolio(p);
      setFeed(Array.isArray(f) ? f : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load portfolio & feed");
    } finally {
      setLoading(false);
    }
  }, [selectedSymbol]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSyncNews = async () => {
    setSyncingNews(true);
    setError("");
    try {
      await api.syncLiveFeed(selectedSymbol, 6);
      const updated = await api.getFeed(selectedSymbol);
      setFeed(Array.isArray(updated) ? updated : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sync live news feed");
    } finally {
      setSyncingNews(false);
    }
  };

  const handleExecuteTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(shares);
    if (!Number.isFinite(qty) || qty <= 0) {
      setTradeFeedback({ type: "error", message: "Enter a valid positive share quantity." });
      return;
    }

    const quotedPrice = tickerQuotes[tradeSymbol]?.price;
    const parsedCustom = customPrice.trim() ? Number(customPrice) : undefined;
    const priceToUse =
      parsedCustom && Number.isFinite(parsedCustom) && parsedCustom > 0
        ? parsedCustom
        : quotedPrice;

    setTradeBusy(true);
    setTradeFeedback(null);
    try {
      await api.executePaperTrade({
        action: tradeSide,
        symbol: tradeSymbol,
        shares: Math.floor(qty),
        price: priceToUse,
        reason: `Manual ${tradeSide} via Paper Portfolio Desk`,
      });
      setTradeFeedback({
        type: "success",
        message: `Paper ${tradeSide} executed: ${Math.floor(qty)} ${tradeSymbol}.`,
      });
      const updated = await api.getPortfolio("default");
      setPortfolio(updated);
    } catch (err) {
      const apiErr = err as ApiRequestError;
      setTradeFeedback({
        type: "error",
        message: apiErr.message || "Paper trade blocked by risk guardrails.",
        reasons: apiErr.details?.blockingReasons,
      });
    } finally {
      setTradeBusy(false);
    }
  };

  const handleReset = async () => {
    setTradeBusy(true);
    setTradeFeedback(null);
    try {
      const reset = await api.resetPortfolio(1000000);
      setPortfolio(reset);
      setTradeFeedback({
        type: "success",
        message: "Paper portfolio reset to ₹10,00,000 initial capital.",
      });
    } catch (err) {
      setTradeFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to reset portfolio",
      });
    } finally {
      setTradeBusy(false);
    }
  };

  const sectorEntries = portfolio ? Object.entries(portfolio.sectorExposurePct || {}) : [];

  return (
    <div className="flex flex-col gap-5">
      {error && <ErrorBox message={error} onRetry={loadAll} />}

      {/* Header */}
      <Card variant="hero">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[14px] bg-[#A3E635] text-[#062111] flex items-center justify-center shadow-sm">
              <Briefcase size={20} aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  Risk-Managed Paper Portfolio &amp; Feed
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#A3E635] text-[11px] font-bold">
                  Simulation Only
                </span>
              </div>
              <p className="text-xs sm:text-sm text-sky-100/85">
                Enforces max 20% single-stock, 35% sector cap, 10% cash buffer &amp; 10% drawdown halt
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              disabled={tradeBusy}
              className="rounded-[12px] bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset ₹10L</span>
            </button>
            <button
              type="button"
              onClick={handleSyncNews}
              disabled={syncingNews}
              className="sd-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <RefreshCw size={14} className={syncingNews ? "animate-spin" : ""} aria-hidden="true" />
              <span>{syncingNews ? "Scanning News..." : `Scan ${selectedSymbol} News`}</span>
            </button>
          </div>
        </div>
      </Card>

      {loading && !portfolio ? (
        <Spinner label="Loading paper portfolio & live feed..." />
      ) : (
        <>
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat
              featured
              label="Total Equity"
              value={portfolio ? formatINR(portfolio.totalEquity) : "₹10,00,000.00"}
              sublabel={
                portfolio
                  ? `Initial: ${formatINR(portfolio.initialCapital, 0)}`
                  : "Paper capital"
              }
              direction={
                portfolio && portfolio.totalReturnPct > 0
                  ? "up"
                  : portfolio && portfolio.totalReturnPct < 0
                  ? "down"
                  : "neutral"
              }
              showDirectionIcon
              deltaText={portfolio ? formatSignedPct(portfolio.totalReturnPct) : "0.00%"}
              tone="cyan"
              icon={<Wallet size={19} aria-hidden="true" />}
            />
            <Stat
              label="Available Cash"
              value={portfolio ? formatINR(portfolio.cash, 0) : "₹10,00,000"}
              sublabel={
                portfolio
                  ? `${portfolio.cashPct.toFixed(1)}% (Min ${portfolio.riskLimits.minCashPct}%)`
                  : "Cash buffer"
              }
              tone="gain"
              icon={<ShieldCheck size={19} aria-hidden="true" />}
            />
            <Stat
              label="Invested Value"
              value={portfolio ? formatINR(portfolio.investedValue, 0) : "₹0"}
              sublabel={
                portfolio
                  ? `${portfolio.positions.length} active positions`
                  : "0 positions"
              }
              tone="accent"
              icon={<PieChart size={19} aria-hidden="true" />}
            />
            <Stat
              label="-10% Shock Stress Test"
              value={
                portfolio
                  ? formatINR(portfolio.stressTest.shockMinus10PctEquity, 0)
                  : "₹10,00,000"
              }
              sublabel={
                portfolio
                  ? `Impact: -${formatINR(portfolio.stressTest.shockMinus10PctLoss, 0)}`
                  : "Drawdown buffer"
              }
              direction={portfolio && portfolio.stressTest.shockMinus10PctLoss > 0 ? "down" : "neutral"}
              tone="warn"
              icon={<TrendingDown size={19} aria-hidden="true" />}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left 7 Columns: Holdings + Sector Exposure + Trade History */}
            <div className="xl:col-span-7 flex flex-col gap-5">
              <Card>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    Active Paper Positions
                  </h3>
                  <PillBadge tone="neutral">
                    Max Weight: {portfolio?.riskLimits.maxPositionPct ?? 20}%
                  </PillBadge>
                </div>

                {!portfolio || portfolio.positions.length === 0 ? (
                  <div className="sd-inset-sm p-6 text-center text-sm text-[var(--text-secondary)]">
                    No open paper equity positions yet. Use the Paper Order Desk on the right to simulate a risk-checked trade.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[#EEF2F6]">
                          <th className="py-2.5 pr-3 text-left">Symbol</th>
                          <th className="py-2.5 px-2 text-right">Shares</th>
                          <th className="py-2.5 px-2 text-right">Avg / Last</th>
                          <th className="py-2.5 px-2 text-right">Value</th>
                          <th className="py-2.5 px-2 text-right">Weight</th>
                          <th className="py-2.5 pl-2 text-right">Unrealized P&amp;L</th>
                        </tr>
                      </thead>
                      <tbody>
                        {portfolio.positions.map((pos) => {
                          const pnlUp = pos.unrealizedPnl > 0;
                          const pnlDown = pos.unrealizedPnl < 0;
                          return (
                            <tr
                              key={pos.symbol}
                              className="border-b border-[#F1F5F9] last:border-b-0 hover:bg-[#F8FAFF]"
                            >
                              <td className="py-3 pr-3">
                                <button
                                  type="button"
                                  onClick={() => selectSymbol(pos.symbol)}
                                  className="flex items-center gap-2.5 text-left cursor-pointer"
                                >
                                  <SymbolAvatar symbol={pos.symbol} size="sm" />
                                  <div>
                                    <div className="font-bold text-[var(--text-primary)]">
                                      {pos.symbol}
                                    </div>
                                    <div className="text-[11px] text-[var(--text-muted)]">
                                      {pos.sector}
                                    </div>
                                  </div>
                                </button>
                              </td>
                              <td className="tabular-num py-3 px-2 text-right font-semibold">
                                {pos.shares}
                              </td>
                              <td className="tabular-num py-3 px-2 text-right text-xs text-[var(--text-secondary)]">
                                <div>{formatINR(pos.avgPrice)}</div>
                                <div className="text-[var(--text-muted)]">
                                  {formatINR(pos.currentPrice)}
                                </div>
                              </td>
                              <td className="tabular-num py-3 px-2 text-right font-bold text-[var(--text-primary)]">
                                {formatINR(pos.marketValue, 0)}
                              </td>
                              <td className="tabular-num py-3 px-2 text-right">
                                <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-xs font-bold">
                                  {pos.weightPct.toFixed(1)}%
                                </span>
                              </td>
                              <td className="tabular-num py-3 pl-2 text-right font-bold">
                                <span
                                  className={
                                    pnlUp
                                      ? "text-[#059669]"
                                      : pnlDown
                                      ? "text-[#E11D48]"
                                      : "text-[var(--text-secondary)]"
                                  }
                                >
                                  {pnlUp ? "+" : ""}
                                  {formatINR(pos.unrealizedPnl)}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {sectorEntries.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-[#F1F5F9]">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2.5">
                      <span>Sector Exposure</span>
                      <span>Cap: {portfolio?.riskLimits.maxSectorPct ?? 35}%</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {sectorEntries.map(([sector, pct]) => (
                        <div key={sector} className="sd-inset-sm p-3">
                          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                            <span className="text-[var(--text-primary)]">{sector}</span>
                            <span className="tabular-num text-[#4F46E5]">{pct.toFixed(1)}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-white border border-[#E6ECF5] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#06B6D4]"
                              style={{ width: `${Math.min(100, (pct / 35) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>

              {/* Live News & Manipulation Scanner Feed */}
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Newspaper size={18} className="text-[#4F46E5]" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      Live News &amp; Manipulation Scanner ({selectedSymbol})
                    </h3>
                  </div>
                  <PillBadge tone="accent">{feed.length} Items</PillBadge>
                </div>

                {feed.length === 0 ? (
                  <div className="sd-inset-sm p-5 text-center text-sm text-[var(--text-secondary)]">
                    No news items cached yet for {selectedSymbol}. Click{" "}
                    <strong className="text-[var(--accent)]">Scan {selectedSymbol} News</strong>{" "}
                    above to fetch live RSS headlines and screen them.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {feed.slice(0, 8).map((item) => {
                      const status = item.manipulationAnalysis?.status || "clean";
                      const badgeTone =
                        status === "flagged_manipulation"
                          ? "loss"
                          : status === "unverified"
                          ? "warn"
                          : "gain";
                      return (
                        <div
                          key={item._id}
                          className="rounded-[14px] bg-[#FAFBFD] border border-[#E6ECF5] p-3.5 flex flex-col gap-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--text-muted)]">
                              {item.sourceName} • {item.sourceType.toUpperCase()}
                            </span>
                            <PillBadge tone={badgeTone} className="text-[10px] uppercase py-0.5">
                              {status.replace("_", " ")}
                            </PillBadge>
                          </div>
                          <div className="text-sm font-bold text-[var(--text-primary)]">
                            {item.title}
                          </div>
                          {item.manipulationAnalysis?.reason && (
                            <p className="text-xs text-[var(--text-secondary)]">
                              {item.manipulationAnalysis.reason}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>

            {/* Right 5 Columns: Paper Order Execution & Recent Trades */}
            <div className="xl:col-span-5 flex flex-col gap-5">
              <Card>
                <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">
                  Risk-Checked Paper Order
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mb-4">
                  Orders violating 20% single-position, 35% sector, or 10% cash limits are blocked with 422 explanations
                </p>

                <form onSubmit={handleExecuteTrade} className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 bg-white/75 p-1 rounded-[12px] border border-white/95">
                    {(["BUY", "SELL"] as const).map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => {
                          setTradeSide(side);
                          setTradeFeedback(null);
                        }}
                        className={`py-2 rounded-[9px] text-xs font-extrabold cursor-pointer ${
                          tradeSide === side
                            ? side === "BUY"
                              ? "bg-[#A3E635] text-[#062111] shadow-sm"
                              : "bg-[#BE123C] text-white shadow-sm"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        Paper {side}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1">
                        NSE Symbol
                      </label>
                      <select
                        value={tradeSymbol}
                        onChange={(e) => setTradeSymbol(e.target.value)}
                        className="w-full bg-[#F8FAFC] border border-[#DCE4F0] rounded-[12px] px-3 py-2.5 text-xs font-bold"
                      >
                        {companies.map((c) => (
                          <option key={c.symbol} value={c.symbol}>
                            {c.symbol}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1">
                        Shares
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={shares}
                        onChange={(e) => setShares(e.target.value)}
                        className="tabular-num w-full bg-[#F8FAFC] border border-[#DCE4F0] rounded-[12px] px-3 py-2.5 text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1">
                      Execution Price (₹, optional override)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={customPrice}
                      onChange={(e) => setCustomPrice(e.target.value)}
                      placeholder={
                        tickerQuotes[tradeSymbol]?.price
                          ? `Live: ₹${tickerQuotes[tradeSymbol].price}`
                          : "Uses latest synced NSE price"
                      }
                      className="tabular-num w-full bg-[#F8FAFC] border border-[#DCE4F0] rounded-[12px] px-3 py-2.5 text-xs font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={tradeBusy}
                    className={`w-full py-2.5 px-4 rounded-[12px] text-xs font-extrabold cursor-pointer ${
                      tradeSide === "BUY"
                        ? "sd-btn-primary"
                        : "bg-gradient-to-r from-[#BE123C] to-[#F43F5E] text-white shadow-[0_8px_18px_-6px_rgba(190,18,60,0.45)]"
                    }`}
                  >
                    {tradeBusy ? "Evaluating Risk..." : `Submit Paper ${tradeSide}`}
                  </button>

                  {tradeFeedback && (
                    <div
                      className={`rounded-[14px] p-3 text-xs ${
                        tradeFeedback.type === "success"
                          ? "bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]"
                          : "bg-[#FFF1F2] border border-[#FECDD3] text-[#9F1239]"
                      }`}
                    >
                      <div className="flex items-start gap-2 font-semibold">
                        {tradeFeedback.type === "success" ? (
                          <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                        ) : (
                          <ShieldAlert size={15} className="shrink-0 mt-0.5" />
                        )}
                        <span>{tradeFeedback.message}</span>
                      </div>
                      {tradeFeedback.reasons && tradeFeedback.reasons.length > 0 && (
                        <ul className="list-disc list-inside mt-1.5 space-y-0.5 text-[11px]">
                          {tradeFeedback.reasons.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </form>
              </Card>

              <Card>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    Recent Paper Trades
                  </h3>
                  <PillBadge tone="neutral">{portfolio?.tradesCount ?? 0} Total</PillBadge>
                </div>

                {!portfolio || portfolio.recentTrades.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    No paper trades recorded yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {portfolio.recentTrades.slice(0, 8).map((tr, idx) => (
                      <div
                        key={tr._id || idx}
                        className="rounded-[12px] bg-[#FAFBFD] border border-[#E6ECF5] px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <PillBadge
                            tone={tr.action === "BUY" ? "gain" : "loss"}
                            className="text-[10px] py-0.5"
                          >
                            {tr.action}
                          </PillBadge>
                          <div>
                            <div className="font-bold text-[var(--text-primary)]">
                              {tr.shares} × {tr.symbol}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              @ {formatINR(tr.price)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right tabular-num font-bold text-[var(--text-primary)]">
                          {formatINR(tr.shares * tr.price, 0)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <div className="rounded-[14px] bg-[#FFFBEB] border border-[#FDE68A] p-3.5 flex items-start gap-2.5 text-xs text-[#92400E]">
                <AlertTriangle size={16} className="shrink-0 mt-0.5 text-[#D97706]" aria-hidden="true" />
                <span className="font-medium leading-relaxed">
                  Paper portfolio simulation for educational equity research only — no real capital or brokerage orders are executed.
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
