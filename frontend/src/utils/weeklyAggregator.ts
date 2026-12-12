import type { MarketRecord, ResearchRun, WeeklyBucket } from "../types/signaldesk";

export function getWeekStartKey(dateInput: string | Date): string {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "unknown";
  const day = d.getUTCDay();
  const diffToMonday = (day + 6) % 7;
  d.setUTCDate(d.getUTCDate() - diffToMonday);
  return d.toISOString().slice(0, 10);
}

export function formatShortDate(dateInput: string | Date): string {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput || "");
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

export function groupRecordsByWeek(records: MarketRecord[] = []): WeeklyBucket[] {
  const sorted = [...records].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  const buckets = new Map<string, Omit<WeeklyBucket, "weeklyReturnPct" | "intraWeekRangePct">>();

  for (const r of sorted) {
    const weekStart = getWeekStartKey(r.date);
    const close = Number(r.close);
    if (!Number.isFinite(close)) continue;

    const open = Number.isFinite(Number(r.open)) ? Number(r.open) : close;
    const high = Number.isFinite(Number(r.high)) ? Number(r.high) : close;
    const low = Number.isFinite(Number(r.low)) ? Number(r.low) : close;
    const volume = Number.isFinite(Number(r.volume)) ? Number(r.volume) : 0;
    const isoDay = new Date(r.date).toISOString().slice(0, 10);

    const existing = buckets.get(weekStart);
    if (!existing) {
      buckets.set(weekStart, {
        weekStart,
        label: `Wk ${formatShortDate(weekStart)}`,
        fullLabel: `Week of ${weekStart}`,
        firstDate: isoDay,
        lastDate: isoDay,
        open: Number(open.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        close: Number(close.toFixed(2)),
        volume,
        tradingDays: 1,
        dailyRecords: [r],
      });
    } else {
      existing.lastDate = isoDay;
      existing.high = Number(Math.max(existing.high, high).toFixed(2));
      existing.low = Number(Math.min(existing.low, low).toFixed(2));
      existing.close = Number(close.toFixed(2));
      existing.volume += volume;
      existing.tradingDays += 1;
      existing.dailyRecords.push(r);
    }
  }

  const weeks = Array.from(buckets.values());
  return weeks.map((week, idx) => {
    const referencePrice = idx > 0 ? weeks[idx - 1].close : week.open;
    const weeklyReturnPct =
      referencePrice > 0
        ? Number((((week.close - referencePrice) / referencePrice) * 100).toFixed(2))
        : 0;
    const intraWeekRangePct =
      week.low > 0
        ? Number((((week.high - week.low) / week.low) * 100).toFixed(2))
        : 0;

    return {
      ...week,
      weeklyReturnPct,
      intraWeekRangePct,
    };
  });
}

export interface WeeklyRunGroup {
  weekStart: string;
  label: string;
  runs: ResearchRun[];
}

export function groupRunsByWeek(runs: ResearchRun[] = []): WeeklyRunGroup[] {
  const buckets = new Map<string, WeeklyRunGroup>();
  const sorted = [...runs].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  for (const run of sorted) {
    const weekStart = getWeekStartKey(run.createdAt || new Date());
    if (!buckets.has(weekStart)) {
      buckets.set(weekStart, {
        weekStart,
        label: `Week of ${formatShortDate(weekStart)} (${weekStart})`,
        runs: [],
      });
    }
    buckets.get(weekStart)!.runs.push(run);
  }

  return Array.from(buckets.values());
}

export interface WindowMetrics {
  periodReturnPct: number;
  annualizedVolatilityPct: number;
  maxDrawdownPct: number;
  barsCount: number;
}

/**
 * Compute deterministic return, volatility, and max drawdown over the last N bars.
 */
export function computeWindowMetrics(
  records: MarketRecord[] = [],
  barsCount: number
): WindowMetrics | null {
  const sorted = [...records]
    .filter((r) => Number.isFinite(Number(r.close)))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const slice = sorted.slice(-barsCount);
  if (slice.length === 0) return null;

  const firstClose = Number(slice[0].close);
  const lastClose = Number(slice[slice.length - 1].close);
  const periodReturnPct =
    firstClose > 0
      ? Number((((lastClose - firstClose) / firstClose) * 100).toFixed(2))
      : 0;

  const dailyReturns: number[] = [];
  for (let i = 1; i < slice.length; i += 1) {
    const prev = Number(slice[i - 1].close);
    const curr = Number(slice[i].close);
    if (prev > 0) {
      dailyReturns.push((curr - prev) / prev);
    }
  }

  let annualizedVolatilityPct = 0;
  if (dailyReturns.length > 1) {
    const mean = dailyReturns.reduce((sum, v) => sum + v, 0) / dailyReturns.length;
    const variance =
      dailyReturns.reduce((sum, v) => sum + (v - mean) ** 2, 0) /
      (dailyReturns.length - 1);
    annualizedVolatilityPct = Number(
      (Math.sqrt(variance) * Math.sqrt(252) * 100).toFixed(2)
    );
  }

  let peak = Number(slice[0].close);
  let maxDrawdownPct = 0;
  for (const bar of slice) {
    const close = Number(bar.close);
    if (close > peak) peak = close;
    if (peak > 0) {
      const dd = ((peak - close) / peak) * 100;
      if (dd > maxDrawdownPct) maxDrawdownPct = dd;
    }
  }

  return {
    periodReturnPct,
    annualizedVolatilityPct,
    maxDrawdownPct: Number(maxDrawdownPct.toFixed(2)),
    barsCount: slice.length,
  };
}

