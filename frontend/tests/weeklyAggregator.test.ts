import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeWindowMetrics,
  getWeekStartKey,
  groupRecordsByWeek,
  groupRunsByWeek,
} from "../src/utils/weeklyAggregator.ts";

describe("weeklyAggregator", () => {
  it("normalizes dates to ISO Monday week start key", () => {
    assert.equal(getWeekStartKey("2026-12-09T00:00:00.000Z"), "2026-12-07");
    assert.equal(getWeekStartKey("2026-12-13T00:00:00.000Z"), "2026-12-07");
  });

  it("aggregates daily bars into weekly OHLC and weekly return percentages", () => {
    const records = [
      { symbol: "RELIANCE", date: "2026-11-30", open: 100, high: 105, low: 98, close: 100, volume: 1000 },
      { symbol: "RELIANCE", date: "2026-12-02", open: 101, high: 112, low: 100, close: 110, volume: 2000 },
      { symbol: "RELIANCE", date: "2026-12-08", open: 110, high: 125, low: 108, close: 121, volume: 1500 },
    ];

    const weeks = groupRecordsByWeek(records);
    assert.equal(weeks.length, 2);
    assert.equal(weeks[0].weekStart, "2026-11-30");
    assert.equal(weeks[0].weeklyReturnPct, 10);
    assert.equal(weeks[1].weekStart, "2026-12-07");
    assert.equal(weeks[1].weeklyReturnPct, 10);
  });

  it("groups research runs by week sorted newest first", () => {
    const runs = [
      { _id: "1", companySymbol: "RELIANCE", status: "completed", task: "t", debate: [], createdAt: "2026-12-01T10:00:00Z" },
      { _id: "2", companySymbol: "RELIANCE", status: "completed", task: "t", debate: [], createdAt: "2026-12-09T10:00:00Z" },
      { _id: "3", companySymbol: "RELIANCE", status: "completed", task: "t", debate: [], createdAt: "2026-12-10T10:00:00Z" },
    ];
    const groups = groupRunsByWeek(runs);
    assert.equal(groups.length, 2);
    assert.equal(groups[0].weekStart, "2026-12-07");
    assert.equal(groups[0].runs.length, 2);
  });

  it("recomputes period return, drawdown, and bar count for the selected week window", () => {
    const records = [
      { symbol: "RELIANCE", date: "2026-12-01", close: 100 },
      { symbol: "RELIANCE", date: "2026-12-02", close: 120 },
      { symbol: "RELIANCE", date: "2026-12-03", close: 108 },
      { symbol: "RELIANCE", date: "2026-12-04", close: 110 },
      { symbol: "RELIANCE", date: "2026-12-07", close: 121 },
    ];
    const twoBar = computeWindowMetrics(records, 2);
    assert.equal(twoBar?.barsCount, 2);
    assert.equal(twoBar?.periodReturnPct, 10);
    assert.equal(twoBar?.maxDrawdownPct, 0);

    const fourBar = computeWindowMetrics(records, 4);
    assert.equal(fourBar?.barsCount, 4);
    assert.equal(fourBar?.maxDrawdownPct, 10);
  });
});
