import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  CalendarRange,
  ExternalLink,
  Layers,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../api/signaldeskApi";
import { useSignalDesk } from "../context/SignalDeskContext";
import type { HorizonId, MarketRecord, ResearchRun, WeeklyBucket } from "../types/signaldesk";
import { formatINR, formatSignedPct } from "../utils/formatters";
import { groupRecordsByWeek, groupRunsByWeek } from "../utils/weeklyAggregator";
import { Card, ErrorBox, PillBadge, Spinner, Stat } from "../components/ui";

const HORIZONS: { id: HorizonId; label: string; weeks: number; syncRange: string }[] = [
  { id: "1w", label: "1w", weeks: 1, syncRange: "1mo" },
  { id: "2w", label: "2w", weeks: 2, syncRange: "1mo" },
  { id: "4w", label: "4w", weeks: 4, syncRange: "1mo" },
  { id: "8w", label: "8w", weeks: 8, syncRange: "3mo" },
  { id: "12w", label: "12w", weeks: 12, syncRange: "3mo" },
];

function WeeklyBarTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: WeeklyBucket }>;
}) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) return null;
  const w = payload[0].payload;
  return (
    <div className="bg-[#042E43] text-white rounded-[14px] px-3.5 py-2.5 text-xs shadow-xl border border-[#A3E635]/35">
      <div className="text-sky-200 text-[11px] font-medium mb-1">{w.fullLabel}</div>
      <div
        className={`tabular-num text-sm font-extrabold ${
          w.weeklyReturnPct > 0
            ? "text-[#A3E635]"
            : w.weeklyReturnPct < 0
            ? "text-[#FB7185]"
            : "text-slate-300"
        }`}
      >
        Return: {formatSignedPct(w.weeklyReturnPct)}
      </div>
      <div className="tabular-num text-sky-100 mt-0.5">
        Close: {formatINR(w.close)} • Range: {w.intraWeekRangePct}%
      </div>
    </div>
  );
}

export default function WeeklyPage() {
  const { selectedSymbol, updateTickerQuote } = useSignalDesk();

  const [horizon, setHorizon] = useState<HorizonId>("12w");
  const [history, setHistory] = useState<MarketRecord[]>([]);
  const [runs, setRuns] = useState<ResearchRun[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeHorizon = useMemo(
    () => HORIZONS.find((h) => h.id === horizon) || HORIZONS[4],
    [horizon]
  );

  const loadWeeklyData = useCallback(async () => {
    if (!selectedSymbol) return;
    setLoading(true);
    setError("");
    try {
      const [snap, fullHistory, pastRuns] = await Promise.all([
        api.syncMarketData(selectedSymbol, activeHorizon.syncRange),
        api.getMarketHistory(selectedSymbol, 365),
        api.listResearchRuns(selectedSymbol, 30),
      ]);
      setHistory(Array.isArray(fullHistory) ? fullHistory : snap.records || []);
      setRuns(Array.isArray(pastRuns) ? pastRuns : []);
      if (snap.metrics) {
        updateTickerQuote(
          selectedSymbol,
          snap.metrics.latestClose,
          snap.metrics.dayChangePct
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load weekly breakdown");
    } finally {
      setLoading(false);
    }
  }, [selectedSymbol, activeHorizon.syncRange, updateTickerQuote]);

  useEffect(() => {
    loadWeeklyData();
  }, [loadWeeklyData]);

  const weeklyBuckets = useMemo(() => {
    const all = groupRecordsByWeek(history);
    return all.slice(-activeHorizon.weeks);
  }, [history, activeHorizon.weeks]);

  const latestFirstWeeks = useMemo(
    () => [...weeklyBuckets].reverse(),
    [weeklyBuckets]
  );

  const weeklySummary = useMemo(() => {
    if (weeklyBuckets.length === 0) {
      return { best: null, worst: null, winRate: null };
    }
    let best = weeklyBuckets[0];
    let worst = weeklyBuckets[0];
    let positiveCount = 0;
    for (const w of weeklyBuckets) {
      if (w.weeklyReturnPct > best.weeklyReturnPct) best = w;
      if (w.weeklyReturnPct < worst.weeklyReturnPct) worst = w;
      if (w.weeklyReturnPct > 0) positiveCount += 1;
    }
    return {
      best,
      worst,
      winRate: Math.round((positiveCount / weeklyBuckets.length) * 100),
    };
  }, [weeklyBuckets]);

  const weeklyRunGroups = useMemo(() => groupRunsByWeek(runs), [runs]);

  return (
    <div className="flex flex-col gap-5">
      {error && <ErrorBox message={error} onRetry={loadWeeklyData} />}

      {/* Header & Horizon Segmented Control */}
      <Card variant="hero">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[14px] bg-[#A3E635] text-[#062111] flex items-center justify-center shadow-sm">
              <CalendarRange size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                Weekly Results — {selectedSymbol}
              </h2>
              <p className="text-xs sm:text-sm text-sky-100/85">
                Week-by-week return bars, OHLC range analysis, and archived AI forecasts
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Weekly lookback horizon"
            className="bg-white/10 backdrop-blur-md border border-white/20 p-1 rounded-[14px] inline-flex flex-wrap items-center gap-1"
          >
            {HORIZONS.map((h) => {
              const selected = h.id === horizon;
              return (
                <button
                  key={h.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setHorizon(h.id)}
                  className={`px-3.5 py-2 rounded-[10px] text-xs font-extrabold uppercase cursor-pointer ${
                    selected
                      ? "bg-[#A3E635] text-[#062111] shadow-sm"
                      : "text-sky-100 hover:bg-white/10"
                  }`}
                >
                  {h.label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Weekly KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat
          featured
          label="Weekly Win Rate"
          value={weeklySummary.winRate !== null ? `${weeklySummary.winRate}%` : "—"}
          sublabel={`${weeklyBuckets.length} weeks sampled`}
          tone="cyan"
          icon={<Award size={19} aria-hidden="true" />}
        />
        <Stat
          label="Best Week"
          value={
            weeklySummary.best
              ? formatSignedPct(weeklySummary.best.weeklyReturnPct)
              : "—"
          }
          sublabel={weeklySummary.best?.label || "No data"}
          direction={weeklySummary.best && weeklySummary.best.weeklyReturnPct > 0 ? "up" : "neutral"}
          showDirectionIcon
          tone="gain"
          icon={<TrendingUp size={19} aria-hidden="true" />}
        />
        <Stat
          label="Worst Week"
          value={
            weeklySummary.worst
              ? formatSignedPct(weeklySummary.worst.weeklyReturnPct)
              : "—"
          }
          sublabel={weeklySummary.worst?.label || "No data"}
          direction={weeklySummary.worst && weeklySummary.worst.weeklyReturnPct < 0 ? "down" : "neutral"}
          showDirectionIcon
          tone="loss"
          icon={<TrendingDown size={19} aria-hidden="true" />}
        />
        <Stat
          label="Archived AI Runs"
          value={String(runs.length)}
          sublabel={`For ${selectedSymbol}`}
          tone="violet"
          icon={<Layers size={19} aria-hidden="true" />}
        />
      </div>

      {/* Weekly Returns Bar Chart (Image 1 Dividend Bar Chart Aesthetic) */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Weekly Return Distribution ({activeHorizon.label.toUpperCase()})
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Positive weeks highlighted in emerald, drawdowns in coral red
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <PillBadge tone="gain">Gain Week</PillBadge>
            <PillBadge tone="loss">Loss Week</PillBadge>
          </div>
        </div>

        {loading && weeklyBuckets.length === 0 ? (
          <Spinner label="Aggregating weekly return bars..." />
        ) : (
          <div className="rounded-[16px] bg-[#FAFBFD] border border-[#EDF1F7] p-3 sm:p-4 overflow-x-auto">
            <div className="min-w-[300px] w-full h-[280px]">
              {weeklyBuckets.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)]">
                  No weekly bars available yet for {selectedSymbol}.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    key={`${selectedSymbol}-${horizon}`}
                    data={weeklyBuckets}
                    margin={{ top: 12, right: 12, left: 4, bottom: 0 }}
                    barCategoryGap="24%"
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="#E8EEF6"
                      strokeDasharray="4 4"
                    />
                    <ReferenceLine y={0} stroke="#CBD5E1" />
                    <XAxis
                      dataKey="label"
                      stroke="#94A3B8"
                      fontSize={11}
                      fontWeight={500}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#94A3B8"
                      fontSize={11}
                      fontWeight={500}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) => `${v}%`}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(79, 70, 229, 0.05)" }}
                      content={<WeeklyBarTooltip />}
                    />
                    <Bar
                      dataKey="weeklyReturnPct"
                      radius={[8, 8, 8, 8]}
                      isAnimationActive={true}
                      animationDuration={850}
                      animationEasing="ease-out"
                    >
                      {weeklyBuckets.map((entry) => (
                        <Cell
                          key={entry.weekStart}
                          fill={
                            entry.weeklyReturnPct > 0
                              ? "#65A30D"
                              : entry.weeklyReturnPct < 0
                              ? "#E11D48"
                              : "#64748B"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Weekly Breakdown Table */}
      <Card>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Weekly Performance Table (Latest Week First)
          </h3>
          <span className="text-xs font-medium text-[var(--text-muted)]">
            OHLC &amp; Close Position
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[#EEF2F6]">
                <th className="py-3 pr-4 text-left">Week</th>
                <th className="py-3 px-3 text-right">Open</th>
                <th className="py-3 px-3 text-right">High</th>
                <th className="py-3 px-3 text-right">Low</th>
                <th className="py-3 px-3 text-right">Close</th>
                <th className="py-3 px-3 text-center hidden md:table-cell">Range Bar</th>
                <th className="py-3 pl-3 text-right">Return</th>
              </tr>
            </thead>
            <tbody>
              {latestFirstWeeks.map((w) => {
                const isUp = w.weeklyReturnPct > 0;
                const isDown = w.weeklyReturnPct < 0;
                const pillCls = isUp
                  ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                  : isDown
                  ? "bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3]"
                  : "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]";
                const RetIcon = isUp
                  ? ArrowUpRight
                  : isDown
                  ? ArrowDownRight
                  : Minus;

                const span = w.high - w.low;
                const closeRatio =
                  span > 0 ? Math.min(100, Math.max(0, ((w.close - w.low) / span) * 100)) : 50;

                return (
                  <tr
                    key={w.weekStart}
                    className="border-b border-[#F1F5F9] last:border-b-0 hover:bg-[#F8FAFF] transition-colors"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-[var(--text-primary)]">
                        {w.fullLabel}
                      </div>
                      <div className="tabular-num text-xs text-[var(--text-muted)]">
                        {w.firstDate} to {w.lastDate} ({w.tradingDays}d)
                      </div>
                    </td>
                    <td className="tabular-num py-3.5 px-3 text-right text-[var(--text-secondary)]">
                      {formatINR(w.open)}
                    </td>
                    <td className="tabular-num py-3.5 px-3 text-right text-[var(--text-secondary)]">
                      {formatINR(w.high)}
                    </td>
                    <td className="tabular-num py-3.5 px-3 text-right text-[var(--text-secondary)]">
                      {formatINR(w.low)}
                    </td>
                    <td className="tabular-num py-3.5 px-3 text-right font-bold text-[var(--text-primary)]">
                      {formatINR(w.close)}
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell w-36">
                      <div className="relative h-2 rounded-full bg-[#DCE8F2]">
                        <div
                          className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#042E43] border-2 border-[#A3E635] shadow"
                          style={{ left: `calc(${closeRatio}% - 5px)` }}
                          title={`Close at ${closeRatio.toFixed(0)}% of weekly range`}
                        />
                      </div>
                    </td>
                    <td className="tabular-num py-3.5 pl-3 text-right">
                      <span
                        className={`inline-flex items-center justify-end gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${pillCls}`}
                      >
                        <RetIcon size={13} aria-hidden="true" />
                        <span>{formatSignedPct(w.weeklyReturnPct)}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
              {latestFirstWeeks.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-[var(--text-muted)]">
                    No weekly records found. Return to Dashboard and click Sync Live.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Weekly Saved AI Debate Runs */}
      <Card>
        <h3 className="text-base font-bold text-[var(--text-primary)] mb-3">
          Forecast Runs by Week ({runs.length})
        </h3>
        {weeklyRunGroups.length === 0 ? (
          <div className="sd-inset-sm p-4 text-sm text-[var(--text-secondary)]">
            No AI debate runs recorded yet for {selectedSymbol}. Click{" "}
            <strong className="text-[var(--accent)]">Run AI Forecast</strong> on the
            Dashboard or Agent Debate tab to generate one.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {weeklyRunGroups.map((group) => (
              <div key={group.weekStart} className="sd-inset-sm p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  {group.label}
                </div>
                <div className="flex flex-col gap-2">
                  {group.runs.map((run) => {
                    const prob = Math.round((run.forecast?.probability ?? 0.5) * 100);
                    const dir = run.forecast?.direction || "neutral";
                    const tone =
                      dir === "outperform"
                        ? "gain"
                        : dir === "underperform"
                        ? "loss"
                        : "neutral";
                    return (
                      <Link
                        key={run._id}
                        to={`/debate/${run._id}`}
                        className="bg-white border border-[#E6ECF5] hover:border-[#4F46E5] px-3.5 py-2.5 rounded-[14px] flex flex-wrap items-center justify-between gap-2 transition-all hover:shadow-sm"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[var(--text-primary)]">
                            {run.forecast?.statement || run.task}
                          </div>
                          <div className="tabular-num text-xs text-[var(--text-muted)] mt-0.5">
                            {new Date(run.createdAt).toLocaleString("en-IN")}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <PillBadge tone={tone}>{dir}</PillBadge>
                          <span className="tabular-num inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-xs font-bold">
                            <span>{prob}%</span>
                            <ExternalLink size={12} aria-hidden="true" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
