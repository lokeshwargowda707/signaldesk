import { useMemo, useState } from "react";
import { GitCompareArrows, Sparkles } from "lucide-react";
import { useSignalDesk } from "../context/SignalDeskContext";
import type { HorizonId } from "../types/signaldesk";
import StockComparisonCard from "../components/StockComparisonCard";
import { Card } from "../components/ui";

const HORIZONS: { id: HorizonId; label: string; range: string; bars: number }[] = [
  { id: "1w", label: "1w", range: "1mo", bars: 5 },
  { id: "2w", label: "2w", range: "1mo", bars: 10 },
  { id: "4w", label: "4w", range: "1mo", bars: 20 },
  { id: "8w", label: "8w", range: "3mo", bars: 40 },
  { id: "12w", label: "12w", range: "3mo", bars: 60 },
];

const PEER_PRESETS: { label: string; a: string; b: string }[] = [
  { label: "RELIANCE vs BHARTIARTL", a: "RELIANCE", b: "BHARTIARTL" },
  { label: "TCS vs INFY", a: "TCS", b: "INFY" },
  { label: "HDFCBANK vs ICICIBANK", a: "HDFCBANK", b: "ICICIBANK" },
  { label: "BAJFINANCE vs SBIN", a: "BAJFINANCE", b: "SBIN" },
  { label: "MARUTI vs LT", a: "MARUTI", b: "LT" },
  { label: "SUNPHARMA vs ITC", a: "SUNPHARMA", b: "ITC" },
];

export default function ComparisonPage() {
  const { companies, selectedSymbol, selectSymbol, updateTickerQuote } = useSignalDesk();
  const [horizon, setHorizon] = useState<HorizonId>("4w");
  const [peerSymbol, setPeerSymbol] = useState<string>("BAJFINANCE");

  const activeHorizon = useMemo(
    () => HORIZONS.find((h) => h.id === horizon) || HORIZONS[2],
    [horizon]
  );

  const applyPreset = (a: string, b: string) => {
    selectSymbol(a);
    setPeerSymbol(b);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Orvio Deep Ocean-Teal Hero Header */}
      <Card variant="hero">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-[16px] bg-[#A3E635] text-[#062111] flex items-center justify-center shadow-md shrink-0">
              <GitCompareArrows size={22} aria-hidden="true" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[#A3E635] text-[10px] font-bold uppercase tracking-wider mb-1">
                <Sparkles size={11} aria-hidden="true" />
                <span>Investor Equity Pair Lab</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                Investor Stock Comparison
              </h2>
              <p className="text-xs sm:text-sm text-sky-100/85 mt-0.5">
                Benchmark any two NSE stocks on cumulative return flow, NIFTY 50 alpha, volatility, and drawdown
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Comparison horizon"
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

        {/* Sector Rivalry Quick Presets */}
        <div className="mt-4 pt-4 border-t border-white/15 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-200 mr-1">
            Sector Pairs:
          </span>
          {PEER_PRESETS.map((preset) => {
            const isActive =
              (selectedSymbol === preset.a && peerSymbol === preset.b) ||
              (selectedSymbol === preset.b && peerSymbol === preset.a);
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.a, preset.b)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                  isActive
                    ? "bg-[#A3E635] text-[#062111] shadow-sm"
                    : "bg-white/10 text-white hover:bg-white/20 border border-white/15"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </Card>

      <StockComparisonCard
        companies={companies}
        primarySymbol={selectedSymbol}
        peerSymbol={peerSymbol}
        horizon={horizon}
        range={activeHorizon.range}
        bars={activeHorizon.bars}
        onSelectPrimary={selectSymbol}
        onSelectPeer={setPeerSymbol}
        onQuoteUpdate={updateTickerQuote}
      />
    </div>
  );
}
