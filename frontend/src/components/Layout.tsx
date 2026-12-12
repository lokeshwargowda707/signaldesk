import { useMemo, useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CalendarRange,
  Flame,
  GitCompareArrows,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useSignalDesk } from "../context/SignalDeskContext";
import CompanySwitcher from "./CompanySwitcher";
import { formatINR, formatSignedPct, getNseMarketStatus } from "../utils/formatters";
import { ErrorBox, SymbolAvatar } from "./ui";

export default function Layout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const {
    health,
    healthError,
    companies,
    selectedSymbol,
    selectedCompany,
    recentSymbols,
    tickerQuotes,
    latestRunId,
    autoSyncState,
    selectSymbol,
    syncAllCompanies,
  } = useSignalDesk();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const marketStatus = getNseMarketStatus();
  const debatePath = latestRunId ? `/debate/${latestRunId}` : "/debate/latest";

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return companies
      .filter(
        (c) =>
          c.symbol.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.sector.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [companies, searchQuery]);

  const tickerItems = companies.map((c) => {
    const q = tickerQuotes[c.symbol];
    return {
      symbol: c.symbol,
      price: q?.price,
      changePct: q?.changePct,
    };
  });

  const renderTickerItem = (item: (typeof tickerItems)[number], keyPrefix: string) => {
    const hasPrice = item.price !== undefined && Number.isFinite(item.price);
    const hasChange = item.changePct !== undefined && Number.isFinite(item.changePct);
    const isUp = (item.changePct ?? 0) > 0;
    const isDown = (item.changePct ?? 0) < 0;
    const isSelected = item.symbol === selectedSymbol;

    const pillTone = isUp
      ? "bg-[#DCFCE7] text-[#15803D]"
      : isDown
      ? "bg-[#FFE4E6] text-[#BE123C]"
      : "bg-white/70 text-[#3B5568]";

    return (
      <button
        key={`${keyPrefix}-${item.symbol}`}
        type="button"
        onClick={() => selectSymbol(item.symbol)}
        className={`inline-flex items-center gap-2 px-3 py-1 mx-1 rounded-full text-xs cursor-pointer transition-colors ${
          isSelected
            ? "bg-[#042E43] text-[#A3E635] font-bold shadow-sm"
            : "hover:bg-white/80 text-[var(--text-primary)]"
        }`}
      >
        <span className="tabular-num font-bold">{item.symbol}</span>
        {hasPrice && (
          <span
            className={`tabular-num font-medium ${
              isSelected ? "text-sky-100" : "text-[var(--text-secondary)]"
            }`}
          >
            {formatINR(item.price)}
          </span>
        )}
        {hasChange && (
          <span
            className={`tabular-num inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[11px] font-bold ${pillTone}`}
          >
            {isUp && <ArrowUpRight size={11} aria-hidden="true" />}
            {isDown && <ArrowDownRight size={11} aria-hidden="true" />}
            <span>{formatSignedPct(item.changePct)}</span>
          </span>
        )}
      </button>
    );
  };

  const navItems = [
    {
      to: "/",
      end: true,
      label: "Dashboard",
      icon: LayoutDashboard,
      badge: "LIVE",
    },
    {
      to: "/compare",
      end: false,
      label: "Stock Comparison",
      icon: GitCompareArrows,
      badge: "PAIR",
    },
    {
      to: "/weekly",
      end: false,
      label: "Weekly Results",
      icon: CalendarRange,
    },
    {
      to: debatePath,
      end: false,
      label: "Agent Debate",
      icon: MessageSquareText,
      badge: "3 AI",
    },
    {
      to: "/portfolio",
      end: false,
      label: "Portfolio & Feed",
      icon: Briefcase,
      badge: "RISK",
    },
    {
      to: "/guide",
      end: false,
      label: "Market Guide",
      icon: BookOpen,
      badge: "DOCS",
    },
    {
      to: "/profile",
      end: false,
      label: "My Profile",
      icon: UserCircle2,
      badge: user?.emailVerified ? "OTP" : "VERIFY",
    },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between gap-5">
      <div className="flex flex-col gap-5">
        {/* Orvio Brand Header */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[14px] bg-[#042E43] border border-[#A3E635]/40 flex items-center justify-center text-[#A3E635] shadow-[0_8px_20px_-4px_rgba(4,46,67,0.45)]">
              <Activity size={20} aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
                SignalDesk
              </h1>
              <p className="text-[11px] font-semibold text-[#0E7490] mt-1">
                Glass Lime Terminal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-2 rounded-xl text-[var(--text-muted)] hover:bg-white/70"
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Active Equity Glass Card */}
        <div className="rounded-[16px] bg-white/75 backdrop-blur-md border border-white/90 p-3 flex items-center gap-3 shadow-sm">
          <SymbolAvatar symbol={selectedSymbol} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="tabular-num text-sm font-extrabold text-[var(--text-primary)] truncate">
                {selectedSymbol}
              </span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFCCB] text-[#3F6212] border border-[#BEF264]">
                {selectedCompany?.exchange || "NSE"}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] truncate">
              {selectedCompany?.name || "NIFTY 50 Benchmark"}
            </p>
          </div>
        </div>

        {/* Main Menu Navigation */}
        <div className="flex flex-col gap-1">
          <span className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
            Main Menu
          </span>
          <nav aria-label="Primary Console Navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `relative min-h-[42px] px-3.5 py-2.5 rounded-[14px] flex items-center justify-between text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-[#A3E635] to-[#84CC16] text-[#062111] font-extrabold shadow-[0_10px_22px_-6px_rgba(132,204,22,0.55)]"
                        : "text-[var(--text-secondary)] hover:bg-white/80 hover:text-[var(--text-primary)]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon
                          size={18}
                          className={isActive ? "text-[#062111]" : "text-[#0E7490]"}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide ${
                            isActive
                              ? "bg-[#042E43] text-[#A3E635]"
                              : "bg-white/85 text-[#042E43] border border-[#CBD5E1]/70"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Quick NSE Watchlist Chips */}
        <div className="flex flex-col gap-2 px-1">
          <div className="flex items-center justify-between px-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Quick Switch
            </span>
            <span className="text-[10px] font-bold text-[#0E7490]">
              {companies.length} NSE
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 px-1 max-h-[118px] overflow-y-auto">
            {companies.map((c) => {
              const active = c.symbol === selectedSymbol;
              return (
                <button
                  key={c.symbol}
                  type="button"
                  onClick={() => {
                    selectSymbol(c.symbol);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    active
                      ? "bg-[#042E43] text-[#A3E635] border-[#042E43] shadow-sm"
                      : "bg-white/80 text-[var(--text-secondary)] border-white/90 hover:border-[#84CC16] hover:text-[#042E43]"
                  }`}
                >
                  {c.symbol}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Orvio Dark Obsidian-Teal Card with Lime CTA */}
      <div className="sd-dark-card p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="w-8 h-8 rounded-[10px] bg-[#A3E635] flex items-center justify-center text-[#062111]">
            <ShieldCheck size={17} aria-hidden="true" />
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-[#A3E635] border border-[#A3E635]/25">
            <Sparkles size={10} aria-hidden="true" />
            <span>Guard Active</span>
          </span>
        </div>
        <div>
          <div className="text-sm font-bold text-white">Manipulation Guard</div>
          <p className="text-[11px] text-sky-100/80 leading-relaxed mt-0.5">
            Run a live Market Shock or inspect 3-agent forensic debate citations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            navigate(debatePath);
            setMobileMenuOpen(false);
          }}
          className="w-full py-2.5 px-3 rounded-[12px] bg-[#A3E635] hover:bg-[#BEF264] text-[#062111] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_8px_18px_-6px_rgba(163,230,53,0.45)]"
        >
          <Flame size={14} aria-hidden="true" />
          <span>Open Judge Console</span>
        </button>
      </div>

      {/* Signed-In User Profile & Sign Out */}
      {user && (
        <div className="rounded-[14px] bg-white/85 border border-white px-3 py-2.5 flex items-center justify-between gap-2 shadow-sm">
          <button
            type="button"
            onClick={() => {
              navigate("/profile");
              setMobileMenuOpen(false);
            }}
            className="min-w-0 text-left cursor-pointer hover:opacity-80"
          >
            <div className="text-xs font-extrabold text-[var(--text-primary)] truncate">
              {user.name}
            </div>
            <div className="text-[10px] font-semibold text-[#0E7490] truncate">
              {user.email}
            </div>
          </button>
          <button
            type="button"
            onClick={signOut}
            title="Sign Out"
            aria-label="Sign out of SignalDesk"
            className="sd-btn px-2.5 py-1.5 text-[11px] font-bold text-[#BE123C] inline-flex items-center gap-1 shrink-0 min-h-[30px]"
          >
            <LogOut size={12} aria-hidden="true" />
            <span>Exit</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen app-backdrop text-[var(--text-primary)] p-2 sm:p-4 lg:p-6">
      <div className="sd-shell max-w-[1480px] mx-auto min-h-[calc(100vh-3rem)] flex overflow-clip">
        {/* Desktop Sticky Frosted Glass Sidebar */}
        <aside className="hidden lg:block w-[268px] shrink-0 bg-white/55 backdrop-blur-xl border-r border-white/80">
          <div className="sticky top-6 max-h-[calc(100vh-3rem)] p-5 overflow-y-auto flex flex-col">
            {SidebarContent}
          </div>
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#042E43]/45 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-[280px] max-w-[85vw] bg-[#F2F8FC]/95 backdrop-blur-xl h-full p-5 shadow-2xl overflow-y-auto">
              {SidebarContent}
            </aside>
          </div>
        )}

        {/* Main Workspace Area */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Glass Utility Header */}
          <header className="bg-white/65 backdrop-blur-xl border-b border-white/80 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-[220px]">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden sd-btn w-10 h-10 flex items-center justify-center"
                aria-label="Open navigation menu"
              >
                <Menu size={18} />
              </button>

              {/* Pill Search Bar */}
              <div className="relative flex-1 max-w-[360px]">
                <div className="flex items-center gap-2.5 bg-white/85 border border-white/95 focus-within:border-[#84CC16] focus-within:bg-white rounded-full px-4 py-2 shadow-sm transition-colors">
                  <Search size={15} className="text-[#0E7490] shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchMatches.length > 0) {
                        selectSymbol(searchMatches[0].symbol);
                        setSearchQuery("");
                      }
                    }}
                    placeholder="Search NSE stock or sector..."
                    aria-label="Quick search NSE stocks"
                    className="w-full bg-transparent text-xs font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </div>

                {searchFocused && searchMatches.length > 0 && (
                  <div className="sd-card absolute left-0 right-0 mt-2 p-2 z-40 shadow-xl">
                    {searchMatches.map((c) => (
                      <button
                        key={c.symbol}
                        type="button"
                        onMouseDown={() => {
                          selectSymbol(c.symbol);
                          setSearchQuery("");
                        }}
                        className="w-full px-3 py-2 rounded-[12px] flex items-center justify-between text-left hover:bg-[#ECFCCB]/50"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SymbolAvatar symbol={c.symbol} size="sm" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[var(--text-primary)]">
                              {c.symbol}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {c.name}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-[#3F6212] bg-[#ECFCCB] px-2 py-0.5 rounded-full shrink-0">
                          {c.sector}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Orvio Dark-Teal Pill Status Cluster & Company Switcher */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <div className="rounded-full bg-[#042E43] text-white px-3.5 py-1.5 inline-flex items-center gap-3 text-xs font-semibold shadow-sm">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      marketStatus.isOpen ? "bg-[#A3E635] animate-pulse" : "bg-sky-300/70"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{marketStatus.label}</span>
                </span>
                <span className="text-white/25">|</span>
                <span
                  className="inline-flex items-center gap-1.5"
                  title={health?.message || healthError || "Checking backend status"}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      health && !healthError
                        ? health.llmConfigured
                          ? "bg-[#A3E635]"
                          : "bg-[#FBBF24]"
                        : "bg-[#FB7185]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-sky-100">
                    {health && !healthError
                      ? health.llmConfigured
                        ? "AI & DB Online"
                        : "DB Ready"
                      : "Offline"}
                  </span>
                </span>
                <span className="text-white/25">|</span>
                <button
                  type="button"
                  onClick={() => syncAllCompanies()}
                  disabled={autoSyncState.syncingAll}
                  title={
                    autoSyncState.lastSyncedAllAt
                      ? `All companies synced at ${autoSyncState.lastSyncedAllAt}. Click to re-sync.`
                      : "Auto-syncing all NSE companies"
                  }
                  className="inline-flex items-center gap-1.5 text-lime-200 hover:text-[#A3E635] cursor-pointer disabled:cursor-default"
                >
                  <RefreshCw
                    size={12}
                    className={
                      autoSyncState.syncingAll ? "animate-spin text-[#A3E635]" : "text-[#A3E635]"
                    }
                    aria-hidden="true"
                  />
                  <span>
                    {autoSyncState.syncingAll
                      ? `Syncing ${autoSyncState.syncedCount}/${autoSyncState.totalCount}`
                      : `Synced ${Object.keys(tickerQuotes).length}/${companies.length}`}
                  </span>
                </button>
              </div>

              <CompanySwitcher
                companies={companies}
                selectedSymbol={selectedSymbol}
                recentSymbols={recentSymbols}
                onSelect={selectSymbol}
              />

              {user && (
                <button
                  type="button"
                  onClick={signOut}
                  title={`Signed in as ${user.name} (${user.role}). Click to Sign Out.`}
                  aria-label="Sign out"
                  className="sd-btn px-3 py-1.5 rounded-full text-xs font-bold text-[#BE123C] inline-flex items-center gap-1.5"
                  style={{ borderRadius: "var(--radius-pill)" }}
                >
                  <LogOut size={13} aria-hidden="true" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              )}
            </div>
          </header>

          {/* Frosted Ticker Strip */}
          <div
            aria-label="NSE Equity Ticker Tape"
            className="bg-white/45 backdrop-blur-md border-b border-white/75 ticker-container overflow-hidden px-3 py-1.5"
          >
            <div className="ticker-track">
              <div className="flex items-center shrink-0">
                {tickerItems.map((item) => renderTickerItem(item, "a"))}
              </div>
              <div className="flex items-center shrink-0" aria-hidden="true">
                {tickerItems.map((item) => renderTickerItem(item, "b"))}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <main className="flex-1 p-4 sm:p-6 pb-24 flex flex-col gap-5">
            {healthError && (
              <ErrorBox
                message={`Cannot reach the backend (${healthError}). Check that the SignalDesk server and MongoDB are running.`}
              />
            )}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
