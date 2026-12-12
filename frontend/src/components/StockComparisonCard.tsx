import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Award,
  GitCompareArrows,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../api/signaldeskApi";
import type { Company, HorizonId, MarketRecord, MarketSnapshot } from "../types/signaldesk";
import { formatINR, formatSignedPct } from "../utils/formatters";
import { computeWindowMetrics, formatShortDate } from "../utils/weeklyAggregator";
import { Card, ErrorBox, PillBadge, Spinner, SymbolAvatar } from "./ui";

interface StockComparisonCardProps {
  companies: Company[];
  primarySymbol: string;
  peerSymbol?: string;
  horizon: HorizonId;
  range: string;
  bars: number;
  onSelectPrimary: (symbol: string) => void;
  onSelectPeer?: (symbol: string) => void;
  onQuoteUpdate?: (symbol: string, price?: number, changePct?: number) => void;
}

interface ComparePoint {
  date: string;
  label: string;
  primaryIdx?: number;
  peerIdx?: number;
  primaryClose?: number;
  peerClose?: number;
}

function CompareTooltip({
  active,
  payload,
  label,
  primarySymbol,
  peerSymbol,
}: {
  active?: boolean;
  payload?: Array<{ dataKey?: string; value?: number; payload?: ComparePoint }>;
  label?: string;
  primarySymbol: string;
  peerSymbol: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0]?.payload;
  return (
    <div className="bg-[#042E43] text-white rounded-[14px] px-3.5 py-2.5 text-xs shadow-xl border border-[#A3E635]/30">
      <div className="text-sky-200 text-[11px] font-medium mb-1">{label}</div>
      {pt?.primaryIdx !== undefined && (
        <div className="flex items-center justify-between gap-4 tabular-num">
          <span className="font-bold text-[#A3E635]">{primarySymbol}</span>
          <span>
            {formatSignedPct(pt.primaryIdx)} ({formatINR(pt.primaryClose)})
          </span>
        </div>
      )}
      {pt?.peerIdx !== undefined && (
        <div className="flex items-center justify-between gap-4 tabular-num mt-0.5">
          <span className="font-bold text-[#38BDF8]">{peerSymbol}</span>
          <span>
            {formatSignedPct(pt.peerIdx)} ({formatINR(pt.peerClose)})
          </span>
        </div>
      )}
    </div>
  );
}

export default function StockComparisonCard({
  companies,
  primarySymbol,
  peerSymbol: controlledPeer,
  horizon,
  range,
  bars,
  onSelectPrimary,
  onSelectPeer,
  onQuoteUpdate,
}: StockComparisonCardProps) {
  const defaultPeer = useMemo(() => {
    const candidate = companies.find((c) => c.symbol !== primarySymbol);
    return candidate?.symbol || "TCS";
  }, [companies, primarySymbol]);

  const [internalPeer, setInternalPeer] = useState<string>(defaultPeer);
  const peerSymbol = controlledPeer || internalPeer;

  const setPeer = useCallback(
    (sym: string) => {
      if (onSelectPeer) {
        onSelectPeer(sym);
      } else {
        setInternalPeer(sym);
      }
    },
    [onSelectPeer]
  );

  const [primarySnap, setPrimarySnap] = useState<MarketSnapshot | null>(null);
  const [peerSnap, setPeerSnap] = useState<MarketSnapshot | null>(null);
  const [primaryHistory, setPrimaryHistory] = useState<MarketRecord[]>([]);
  const [peerHistory, setPeerHistory] = useState<MarketRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (peerSymbol === primarySymbol) {
      setPeer(defaultPeer);
    }
  }, [primarySymbol, peerSymbol, defaultPeer, setPeer]);

  const loadComparison = useCallback(async () => {
    if (!primarySymbol || !peerSymbol) return;
    setLoading(true);
    setError("");
    try {
      const [s1, h1, s2, h2] = await Promise.all([
        api.syncMarketData(primarySymbol, range, bars),
        api.getMarketHistory(primarySymbol, 365),
        api.syncMarketData(peerSymbol, range, bars),
        api.getMarketHistory(peerSymbol, 365),
      ]);
      setPrimarySnap(s1);
      setPrimaryHistory(Array.isArray(h1) ? h1 : s1.records || []);
      setPeerSnap(s2);
      setPeerHistory(Array.isArray(h2) ? h2 : s2.records || []);
      if (s1.metrics && onQuoteUpdate) {
        onQuoteUpdate(primarySymbol, s1.metrics.latestClose, s1.metrics.dayChangePct);
      }
      if (s2.metrics && onQuoteUpdate) {
        onQuoteUpdate(peerSymbol, s2.metrics.latestClose, s2.metrics.dayChangePct);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load stock comparison");
    } finally {
      setLoading(false);
    }
  }, [primarySymbol, peerSymbol, range, bars, onQuoteUpdate]);

  useEffect(() => {
    loadComparison();
  }, [loadComparison]);

  const primarySlice = useMemo(() => primaryHistory.slice(-bars), [primaryHistory, bars]);
  const peerSlice = useMemo(() => peerHistory.slice(-bars), [peerHistory, bars]);

  const primaryWin = useMemo(() => computeWindowMetrics(primaryHistory, bars), [primaryHistory, bars]);
  const peerWin = useMemo(() => computeWindowMetrics(peerHistory, bars), [peerHistory, bars]);

  const chartSeries = useMemo<ComparePoint[]>(() => {
    if (primarySlice.length === 0 && peerSlice.length === 0) return [];
    const base1 = Number(primarySlice[0]?.close || 0);
    const base2 = Number(peerSlice[0]?.close || 0);

    const map = new Map<string, ComparePoint>();
    for (const r of primarySlice) {
      const day = new Date(r.date).toISOString().slice(0, 10);
      const close = Number(r.close);
      const pct = base1 > 0 ? Number((((close - base1) / base1) * 100).toFixed(2)) : 0;
      map.set(day, {
        date: day,
        label: formatShortDate(r.date),
        primaryIdx: pct,
        primaryClose: close,
      });
    }
    for (const r of peerSlice) {
      const day = new Date(r.date).toISOString().slice(0, 10);
      const close = Number(r.close);
      const pct = base2 > 0 ? Number((((close - base2) / base2) * 100).toFixed(2)) : 0;
      const existing = map.get(day) || { date: day, label: formatShortDate(r.date) };
      existing.peerIdx = pct;
      existing.peerClose = close;
      map.set(day, existing);
    }

    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [primarySlice, peerSlice]);

  const pMetrics = primarySnap?.metrics;
  const qMetrics = peerSnap?.metrics;

  const pRet = primaryWin?.periodReturnPct ?? pMetrics?.periodReturnPct ?? 0;
  const qRet = peerWin?.periodReturnPct ?? qMetrics?.periodReturnPct ?? 0;
  const pVol = primaryWin?.annualizedVolatilityPct ?? pMetrics?.annualizedVolatilityPct ?? 0;
  const qVol = peerWin?.annualizedVolatilityPct ?? qMetrics?.annualizedVolatilityPct ?? 0;
  const pDd = Math.abs(primaryWin?.maxDrawdownPct ?? pMetrics?.maxDrawdownPct ?? 0);
  const qDd = Math.abs(peerWin?.maxDrawdownPct ?? qMetrics?.maxDrawdownPct ?? 0);
  const pAlpha = pMetrics?.relativePerformanceVsNiftyPct ?? 0;
  const qAlpha = qMetrics?.relativePerformanceVsNiftyPct ?? 0;
  const pRatio = pVol > 0 ? (pRet / pVol).toFixed(2) : "—";
  const qRatio = qVol > 0 ? (qRet / qVol).toFixed(2) : "—";

  const returnLeader = pRet >= qRet ? primarySymbol : peerSymbol;
  const stabilityLeader = pVol <= qVol ? primarySymbol : peerSymbol;
  const alphaLeader = pAlpha >= qAlpha ? primarySymbol : peerSymbol;

  const handleSwap = () => {
    const oldPeer = peerSymbol;
    setPeer(primarySymbol);
    onSelectPrimary(oldPeer);
  };

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[12px] bg-[#ECFCCB] border border-[#BEF264] flex items-center justify-center text-[#3F6212]">
              <GitCompareArrows size={19} aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                  Head-to-Head Stock Comparison
                </h3>
                <PillBadge tone="lime">{horizon.toUpperCase()} Indexed</PillBadge>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Cumulative return flow, NIFTY 50 alpha, volatility, and drawdown matrix
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Primary comparison stock"
              value={primarySymbol}
              onChange={(e) => onSelectPrimary(e.target.value)}
              className="sd-btn px-3 py-1.5 text-xs font-extrabold text-[#3F6212]"
            >
              {companies.map((c) => (
                <option key={`a-${c.symbol}`} value={c.symbol}>
                  {c.symbol}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSwap}
              title="Swap stocks"
              aria-label="Swap primary and peer stock"
              className="sd-btn w-9 h-9 flex items-center justify-center text-[var(--text-secondary)] hover:text-[#042E43]"
            >
              <ArrowLeftRight size={14} />
            </button>

            <select
              aria-label="Peer comparison stock"
              value={peerSymbol}
              onChange={(e) => setPeer(e.target.value)}
              className="sd-btn px-3 py-1.5 text-xs font-extrabold text-[#0369A1]"
            >
              {companies
                .filter((c) => c.symbol !== primarySymbol)
                .map((c) => (
                  <option key={`b-${c.symbol}`} value={c.symbol}>
                    {c.symbol}
                  </option>
                ))}
            </select>

            <button
              type="button"
              onClick={loadComparison}
              disabled={loading}
              className="sd-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} aria-hidden="true" />
              <span>Compare</span>
            </button>
          </div>
        </div>

        {error && <ErrorBox message={error} onRetry={loadComparison} />}

        {loading && chartSeries.length === 0 ? (
          <Spinner label={`Comparing ${primarySymbol} vs ${peerSymbol}...`} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Dual Normalized Return Flow Chart */}
            <div className="lg:col-span-7 rounded-[18px] bg-white/75 border border-white/95 p-3 sm:p-4 flex flex-col shadow-sm">
              <div className="sd-flow-bar h-1 w-full rounded-full mb-2.5" aria-hidden="true" />
              <div className="flex items-center justify-between text-xs mb-2 px-1">
                <span className="font-bold text-[var(--text-primary)]">
                  Cumulative Return Flow (%)
                </span>
                <span className="text-[11px] font-semibold text-[#0E7490]">
                  Base 0% at window start
                </span>
              </div>

              <div className="w-full h-[280px] sd-flow-overlay">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    key={`${primarySymbol}-${peerSymbol}-${horizon}`}
                    data={chartSeries}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} stroke="#DCE8F2" strokeDasharray="4 4" />
                    <ReferenceLine y={0} stroke="#94A3B8" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="label"
                      stroke="#5D778B"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#5D778B"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      width={54}
                      tickFormatter={(v: number) => `${v}%`}
                    />
                    <Tooltip
                      content={
                        <CompareTooltip
                          primarySymbol={primarySymbol}
                          peerSymbol={peerSymbol}
                        />
                      }
                    />
                    <Legend wrapperStyle={{ fontSize: "12px", fontWeight: 700 }} />
                    <Line
                      name={primarySymbol}
                      type="monotone"
                      dataKey="primaryIdx"
                      stroke="#65A30D"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 5, fill: "#A3E635", stroke: "#042E43", strokeWidth: 2 }}
                      isAnimationActive={true}
                      animationDuration={950}
                      animationEasing="ease-out"
                    />
                    <Line
                      name={peerSymbol}
                      type="monotone"
                      dataKey="peerIdx"
                      stroke="#0284C7"
                      strokeWidth={2.75}
                      dot={false}
                      activeDot={{ r: 5, fill: "#38BDF8", stroke: "#042E43", strokeWidth: 2 }}
                      isAnimationActive={true}
                      animationDuration={1100}
                      animationEasing="ease-out"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Investor Metric Matrix & Verdict */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[16px] bg-[#ECFCCB]/80 border border-[#BEF264] p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <SymbolAvatar symbol={primarySymbol} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#1A2E05] truncate">
                        {primarySymbol}
                      </div>
                      <div className="tabular-num text-[11px] font-bold text-[#3F6212]">
                        {formatINR(pMetrics?.latestClose)}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#365314] font-semibold">
                    Day: {formatSignedPct(pMetrics?.dayChangePct)}
                  </div>
                </div>

                <div className="rounded-[16px] bg-[#E0F2FE]/85 border border-[#BAE6FD] p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <SymbolAvatar symbol={peerSymbol} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#042E43] truncate">
                        {peerSymbol}
                      </div>
                      <div className="tabular-num text-[11px] font-bold text-[#0369A1]">
                        {formatINR(qMetrics?.latestClose)}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#075985] font-semibold">
                    Day: {formatSignedPct(qMetrics?.dayChangePct)}
                  </div>
                </div>
              </div>

              <div className="sd-inset-sm p-3.5 overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[#CBD5E1]/70">
                      <th className="pb-2 text-left">Metric</th>
                      <th className="pb-2 text-right text-[#3F6212]">{primarySymbol}</th>
                      <th className="pb-2 text-right text-[#0369A1]">{peerSymbol}</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-num">
                    <tr className="border-b border-[#E2E8F0]/70">
                      <td className="py-2 font-semibold text-[var(--text-secondary)]">
                        {horizon.toUpperCase()} Return
                      </td>
                      <td className="py-2 text-right font-bold">{formatSignedPct(pRet)}</td>
                      <td className="py-2 text-right font-bold">{formatSignedPct(qRet)}</td>
                    </tr>
                    <tr className="border-b border-[#E2E8F0]/70">
                      <td className="py-2 font-semibold text-[var(--text-secondary)]">
                        vs NIFTY 50
                      </td>
                      <td className="py-2 text-right font-bold">{formatSignedPct(pAlpha)}</td>
                      <td className="py-2 text-right font-bold">{formatSignedPct(qAlpha)}</td>
                    </tr>
                    <tr className="border-b border-[#E2E8F0]/70">
                      <td className="py-2 font-semibold text-[var(--text-secondary)]">
                        Ann. Volatility
                      </td>
                      <td className="py-2 text-right font-semibold">{pVol.toFixed(2)}%</td>
                      <td className="py-2 text-right font-semibold">{qVol.toFixed(2)}%</td>
                    </tr>
                    <tr className="border-b border-[#E2E8F0]/70">
                      <td className="py-2 font-semibold text-[var(--text-secondary)]">
                        Max Drawdown
                      </td>
                      <td className="py-2 text-right font-semibold">-{pDd.toFixed(2)}%</td>
                      <td className="py-2 text-right font-semibold">-{qDd.toFixed(2)}%</td>
                    </tr>
                    <tr>
                      <td className="pt-2 font-semibold text-[var(--text-secondary)]">
                        Return / Vol Ratio
                      </td>
                      <td className="pt-2 text-right font-bold">{pRatio}</td>
                      <td className="pt-2 text-right font-bold">{qRatio}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-[16px] bg-[#042E43] text-white p-3.5 flex flex-col gap-2 text-xs shadow-md">
                <div className="font-bold flex items-center gap-1.5 text-[#A3E635]">
                  <Award size={15} aria-hidden="true" />
                  <span>Investor Edge Verdict</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#A3E635] text-[#062111] font-extrabold text-[11px]">
                    <TrendingUp size={11} aria-hidden="true" />
                    Return Lead: {returnLeader}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 text-sky-100 font-bold text-[11px]">
                    <ShieldCheck size={11} aria-hidden="true" />
                    Lower Risk: {stabilityLeader}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 text-lime-200 font-bold text-[11px]">
                    Alpha Lead: {alphaLeader}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Seafoam Glass Investor Takeaway Banner (Orvio Highlight Motif) */}
      <Card variant="seafoam">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
              Comparison Insight ({horizon.toUpperCase()} Window)
            </div>
            <p className="text-sm font-bold text-[#042E43] mt-0.5">
              {returnLeader} leads on cumulative performance ({formatSignedPct(Math.max(pRet, qRet))}), while{" "}
              {stabilityLeader} exhibits lower annualized volatility ({Math.min(pVol, qVol).toFixed(2)}%).
            </p>
          </div>
          <PillBadge tone="teal">Base-0% Indexed Flow</PillBadge>
        </div>
      </Card>
    </div>
  );
}
