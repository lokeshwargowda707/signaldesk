import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Clock, Search } from "lucide-react";
import type { Company } from "../types/signaldesk";
import { SymbolAvatar } from "./ui";

interface CompanySwitcherProps {
  companies: Company[];
  selectedSymbol: string;
  recentSymbols: string[];
  onSelect: (symbol: string) => void;
}

export default function CompanySwitcher({
  companies,
  selectedSymbol,
  recentSymbols,
  onSelect,
}: CompanySwitcherProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedCompany = useMemo(
    () => companies.find((c) => c.symbol === selectedSymbol),
    [companies, selectedSymbol]
  );

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      setQuery("");
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (c) =>
        c.symbol.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q)
    );
  }, [companies, query]);

  const recentCompanies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recentSymbols
      .map((sym) => companies.find((c) => c.symbol === sym))
      .filter((c): c is Company => {
        if (!c) return false;
        if (!q) return true;
        return (
          c.symbol.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q)
        );
      });
  }, [companies, recentSymbols, query]);

  const sectorGroups = useMemo(() => {
    const groups = new Map<string, Company[]>();
    for (const company of filtered) {
      const sector = company.sector || "Other";
      const existing = groups.get(sector) || [];
      existing.push(company);
      groups.set(sector, existing);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  const handleChoose = (symbol: string) => {
    onSelect(symbol);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="sd-btn px-3 py-1.5 flex items-center gap-2.5 text-left min-w-[195px] justify-between rounded-full"
        style={{ borderRadius: "var(--radius-pill)" }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <SymbolAvatar symbol={selectedSymbol} size="sm" />
          <div className="min-w-0">
            <div className="tabular-num text-xs font-bold text-[var(--text-primary)] truncate">
              {selectedSymbol}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] truncate max-w-[125px]">
              {selectedCompany?.sector || "NSE Equity"}
            </div>
          </div>
        </div>
        <ChevronDown
          size={15}
          className={`text-[var(--text-muted)] shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select NSE Company"
          className="sd-card absolute right-0 mt-2 w-[320px] max-w-[calc(100vw-2rem)] z-50 p-3 flex flex-col gap-3 shadow-xl border-[#DCE4F0]"
        >
          <div className="sd-inset-sm flex items-center gap-2 px-3 py-2">
            <Search size={15} className="text-[var(--text-muted)] shrink-0" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search symbol, name, sector..."
              aria-label="Search companies"
              className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <div className="max-h-72 overflow-y-auto flex flex-col gap-3 pr-1">
            {recentCompanies.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <Clock size={11} aria-hidden="true" />
                  <span>Recent</span>
                </div>
                <div className="flex flex-col gap-1">
                  {recentCompanies.map((c) => {
                    const isSelected = c.symbol === selectedSymbol;
                    return (
                      <button
                        key={`recent-${c.symbol}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleChoose(c.symbol)}
                        className={`min-h-[42px] w-full rounded-[12px] px-2.5 py-2 flex items-center justify-between text-left ${
                          isSelected
                            ? "bg-[#ECFCCB] text-[#3F6212]"
                            : "text-[var(--text-primary)] hover:bg-white/80"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SymbolAvatar symbol={c.symbol} size="sm" />
                          <div className="min-w-0">
                            <div className="tabular-num text-xs font-bold">{c.symbol}</div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {c.name}
                            </div>
                          </div>
                        </div>
                        {isSelected && <Check size={14} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {sectorGroups.map(([sector, items]) => (
              <div key={sector}>
                <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {sector}
                </div>
                <div className="flex flex-col gap-1">
                  {items.map((c) => {
                    const isSelected = c.symbol === selectedSymbol;
                    return (
                      <button
                        key={c.symbol}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleChoose(c.symbol)}
                        className={`min-h-[42px] w-full rounded-[12px] px-2.5 py-2 flex items-center justify-between text-left ${
                          isSelected
                            ? "bg-[#ECFCCB] text-[#3F6212]"
                            : "text-[var(--text-primary)] hover:bg-white/80"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SymbolAvatar symbol={c.symbol} size="sm" />
                          <div className="min-w-0">
                            <div className="tabular-num text-xs font-bold">{c.symbol}</div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {c.name}
                            </div>
                          </div>
                        </div>
                        {isSelected && <Check size={14} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <p className="px-2 py-4 text-center text-xs text-[var(--text-muted)]">
                No NSE companies match "{query}".
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
