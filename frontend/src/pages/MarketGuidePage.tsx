import { useMemo, useState } from "react";
import {
  BookOpen,
  Clock,
  Download,
  ExternalLink,
  FileDown,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  GUIDE_CATEGORIES,
  MARKET_GUIDE_TERMS,
  type GuideCategory,
} from "../data/marketGuideData";
import { downloadMarketGuidePdf } from "../utils/pdfExporter";
import { Card, PillBadge } from "../components/ui";

export default function MarketGuidePage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<"All" | GuideCategory>("All");
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MARKET_GUIDE_TERMS.filter((item) => {
      const catMatch = activeCategory === "All" || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.shortTag.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.usage.toLowerCase().includes(q) ||
        item.normsAndConditions.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  const handleDownloadPdf = () => {
    setDownloadingPdf(true);
    try {
      downloadMarketGuidePdf();
    } finally {
      setTimeout(() => setDownloadingPdf(false), 400);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Orvio Deep Ocean-Teal Hero Header */}
      <Card variant="hero">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-[16px] bg-[#A3E635] text-[#062111] flex items-center justify-center shadow-md shrink-0">
              <BookOpen size={22} aria-hidden="true" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[#A3E635] text-[10px] font-bold uppercase tracking-wider mb-1">
                <Sparkles size={11} aria-hidden="true" />
                <span>Informative Market Reference • {MARKET_GUIDE_TERMS.length} Terms</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                NSE Stock Market Guide, Norms &amp; Working Conditions
              </h2>
              <p className="text-xs sm:text-sm text-sky-100/85 mt-0.5">
                Clear explanations of valuation ratios, order types, risk metrics, SEBI norms, and NSE session rules
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/NSE-Stock-Market-Guide.md"
              target="_blank"
              rel="noreferrer"
              className="rounded-[12px] bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white inline-flex items-center gap-1.5"
            >
              <ExternalLink size={14} className="text-[#A3E635]" aria-hidden="true" />
              <span>View .MD</span>
            </a>
            <a
              href="/NSE-Stock-Market-Guide.md"
              download="NSE-Stock-Market-Guide.md"
              className="rounded-[12px] bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white inline-flex items-center gap-1.5"
            >
              <Download size={14} className="text-[#A3E635]" aria-hidden="true" />
              <span>Download .MD</span>
            </a>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="sd-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <FileDown size={14} aria-hidden="true" />
              <span>{downloadingPdf ? "Preparing PDF..." : "Download PDF"}</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="mt-4 pt-4 border-t border-white/15 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 bg-white/10 border border-white/20 rounded-full px-4 py-2 w-full xl:max-w-[340px]">
            <Search size={15} className="text-[#A3E635] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search P/E, OHLC, Beta, Stop-Loss, T+1..."
              aria-label="Search stock market terms"
              className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-sky-200/75 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["All", ...GUIDE_CATEGORIES] as const).map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                    active
                      ? "bg-[#A3E635] text-[#062111] shadow-sm"
                      : "bg-white/10 text-sky-100 hover:bg-white/20 border border-white/15"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Quick NSE Working Conditions & Guardrail Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card variant="seafoam">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#042E43] text-[#A3E635] flex items-center justify-center shrink-0">
              <Clock size={18} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#042E43]">
                NSE Working Hours &amp; Settlement Cycle (IST)
              </h3>
              <ul className="mt-1.5 text-xs text-[#083344] space-y-1 font-medium">
                <li>• <strong>Pre-Open:</strong> 09:00 – 09:08 IST (equilibrium price discovery)</li>
                <li>• <strong>Normal Session:</strong> 09:15 – 15:30 IST, Mon–Fri (live matching)</li>
                <li>• <strong>Closing Session:</strong> 15:40 – 16:00 IST • <strong>Settlement:</strong> T+1 Business Day</li>
              </ul>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#ECFCCB] border border-[#BEF264] text-[#3F6212] flex items-center justify-center shrink-0">
              <ShieldCheck size={18} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                Active SignalDesk Risk &amp; Compliance Norms
              </h3>
              <ul className="mt-1.5 text-xs text-[var(--text-secondary)] space-y-1 font-medium">
                <li>• <strong>Position Caps:</strong> 20% max per stock • 35% max per sector</li>
                <li>• <strong>Capital Buffers:</strong> 10% min cash reserve • 10% drawdown BUY halt</li>
                <li>• <strong>SEBI Boundary:</strong> Educational research &amp; paper simulation only</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* Terms Grid */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Showing {filteredTerms.length} of {MARKET_GUIDE_TERMS.length} Market Concepts
        </span>
        <PillBadge tone="lime">PDF &amp; Markdown Ready</PillBadge>
      </div>

      {filteredTerms.length === 0 ? (
        <Card variant="inset" className="text-center py-10">
          <p className="text-sm font-semibold text-[var(--text-secondary)]">
            No stock market terms match "{query}". Try clearing the search filter.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTerms.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-3 hover:border-[#84CC16]">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <PillBadge tone="teal">{item.category}</PillBadge>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ECFCCB] border border-[#BEF264] text-[#3F6212] text-[10px] font-extrabold uppercase">
                    {item.shortTag}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                  {item.term}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mt-1">
                  {item.meaning}
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-slate-200/70">
                <div className="sd-inset-sm p-2.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0E7490] mb-0.5">
                    Practical Usage
                  </div>
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                    {item.usage}
                  </p>
                </div>

                <div className="rounded-[12px] bg-[#F0FDF4]/80 border border-[#BBF7D0] p-2.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#15803D] mb-0.5">
                    Norms &amp; Working Conditions
                  </div>
                  <p className="text-xs text-[#14532D] leading-relaxed">
                    {item.normsAndConditions}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
