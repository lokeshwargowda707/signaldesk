import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { api } from "../api/signaldeskApi";
import type { Company, HealthStatus, TickerQuote } from "../types/signaldesk";

export interface AutoSyncState {
  syncingAll: boolean;
  syncedCount: number;
  totalCount: number;
  lastSyncedAllAt: string | null;
}

interface SignalDeskContextValue {
  health: HealthStatus | null;
  healthError: string;
  companies: Company[];
  selectedSymbol: string;
  selectedCompany: Company | null;
  recentSymbols: string[];
  tickerQuotes: Record<string, TickerQuote>;
  latestRunId: string | null;
  autoSyncState: AutoSyncState;
  selectSymbol: (symbol: string) => void;
  updateTickerQuote: (symbol: string, price?: number, changePct?: number) => void;
  setLatestRunId: (runId: string | null) => void;
  syncAllCompanies: () => Promise<void>;
}

const SignalDeskContext = createContext<SignalDeskContextValue | null>(null);

const DEFAULT_SYMBOLS: Company[] = [
  { symbol: "RELIANCE", name: "Reliance Industries Limited", sector: "Energy & Telecom", exchange: "NSE" },
  { symbol: "TCS", name: "Tata Consultancy Services Limited", sector: "IT Services", exchange: "NSE" },
  { symbol: "HDFCBANK", name: "HDFC Bank Limited", sector: "Banking & Finance", exchange: "NSE" },
  { symbol: "INFY", name: "Infosys Limited", sector: "IT Services", exchange: "NSE" },
  { symbol: "ICICIBANK", name: "ICICI Bank Limited", sector: "Banking & Finance", exchange: "NSE" },
  { symbol: "ITC", name: "ITC Limited", sector: "FMCG", exchange: "NSE" },
  { symbol: "BAJFINANCE", name: "Bajaj Finance Limited", sector: "NBFC & Lending", exchange: "NSE" },
  { symbol: "SUNPHARMA", name: "Sun Pharmaceutical Industries Limited", sector: "Pharma & Healthcare", exchange: "NSE" },
  { symbol: "LT", name: "Larsen & Toubro Limited", sector: "Infrastructure & Engineering", exchange: "NSE" },
  { symbol: "BHARTIARTL", name: "Bharti Airtel Limited", sector: "Telecom", exchange: "NSE" },
  { symbol: "MARUTI", name: "Maruti Suzuki India Limited", sector: "Automobile", exchange: "NSE" },
  { symbol: "SBIN", name: "State Bank of India", sector: "Public Sector Banking", exchange: "NSE" },
];

export function SignalDeskProvider({ children }: { children: ReactNode }) {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthError, setHealthError] = useState("");
  const [companies, setCompanies] = useState<Company[]>(DEFAULT_SYMBOLS);
  const [selectedSymbol, setSelectedSymbol] = useState("RELIANCE");
  const [recentSymbols, setRecentSymbols] = useState<string[]>(["RELIANCE", "TCS", "HDFCBANK"]);
  const [tickerQuotes, setTickerQuotes] = useState<Record<string, TickerQuote>>({});
  const [latestRunId, setLatestRunId] = useState<string | null>(null);
  const [autoSyncState, setAutoSyncState] = useState<AutoSyncState>({
    syncingAll: false,
    syncedCount: 0,
    totalCount: DEFAULT_SYMBOLS.length,
    lastSyncedAllAt: null,
  });

  const companiesRef = useRef<Company[]>(DEFAULT_SYMBOLS);
  const syncInFlightRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    companiesRef.current = companies;
  }, [companies]);

  const updateTickerQuote = useCallback(
    (symbol: string, price?: number, changePct?: number) => {
      const upper = symbol.trim().toUpperCase();
      setTickerQuotes((prev) => ({
        ...prev,
        [upper]: { symbol: upper, price, changePct },
      }));
    },
    []
  );

  const runBatchSync = useCallback(
    async (targetCompanies: Company[]) => {
      if (syncInFlightRef.current || targetCompanies.length === 0) return;
      syncInFlightRef.current = true;

      const total = targetCompanies.length;
      let completed = 0;

      if (mountedRef.current) {
        setAutoSyncState((prev) => ({
          ...prev,
          syncingAll: true,
          syncedCount: 0,
          totalCount: total,
        }));
      }

      try {
        const batchSize = 3;
        for (let i = 0; i < targetCompanies.length; i += batchSize) {
          if (!mountedRef.current) break;
          const batch = targetCompanies.slice(i, i + batchSize);

          await Promise.allSettled(
            batch.map(async (c) => {
              try {
                const snap = await api.syncMarketData(c.symbol, "1mo", 20);
                if (mountedRef.current && snap.metrics) {
                  updateTickerQuote(
                    c.symbol,
                    snap.metrics.latestClose,
                    snap.metrics.dayChangePct
                  );
                }
              } finally {
                completed += 1;
                if (mountedRef.current) {
                  setAutoSyncState((prev) => ({
                    ...prev,
                    syncedCount: completed,
                    totalCount: total,
                  }));
                }
              }
            })
          );
        }

        if (mountedRef.current) {
          setAutoSyncState({
            syncingAll: false,
            syncedCount: completed,
            totalCount: total,
            lastSyncedAllAt: new Date().toLocaleTimeString("en-IN"),
          });
        }
      } finally {
        syncInFlightRef.current = false;
      }
    },
    [updateTickerQuote]
  );

  const syncAllCompanies = useCallback(async () => {
    await runBatchSync(companiesRef.current);
  }, [runBatchSync]);

  useEffect(() => {
    mountedRef.current = true;

    async function loadInitial() {
      try {
        const h = await api.getHealth();
        if (mountedRef.current) {
          setHealth(h);
          setHealthError("");
        }
      } catch (err) {
        if (mountedRef.current) {
          setHealthError(err instanceof Error ? err.message : "Backend unavailable");
        }
      }

      let activeList = DEFAULT_SYMBOLS;
      try {
        const list = await api.getCompanies();
        if (mountedRef.current && Array.isArray(list) && list.length > 0) {
          activeList = list;
          companiesRef.current = list;
          setCompanies(list);
          setSelectedSymbol((prev) =>
            list.some((c) => c.symbol === prev) ? prev : list[0].symbol
          );
        }
      } catch {
        // Fallback defaults keep ticker and switcher populated when backend is offline
      }

      // Automatically sync all companies immediately after website opens
      if (mountedRef.current) {
        await runBatchSync(activeList);
      }
    }

    loadInitial();

    const healthTimer = setInterval(async () => {
      try {
        const h = await api.getHealth();
        if (mountedRef.current) {
          setHealth(h);
          setHealthError("");
        }
      } catch (err) {
        if (mountedRef.current) {
          setHealthError(err instanceof Error ? err.message : "Backend unavailable");
        }
      }
    }, 30000);

    // Periodic background refresh for all companies every 60 seconds
    const allSyncTimer = setInterval(() => {
      if (mountedRef.current) {
        runBatchSync(companiesRef.current);
      }
    }, 60000);

    return () => {
      mountedRef.current = false;
      clearInterval(healthTimer);
      clearInterval(allSyncTimer);
    };
  }, [runBatchSync]);

  const selectSymbol = useCallback((symbol: string) => {
    const upper = symbol.trim().toUpperCase();
    setSelectedSymbol(upper);
    setRecentSymbols((prev) => [upper, ...prev.filter((s) => s !== upper)].slice(0, 4));
  }, []);

  const selectedCompany = useMemo(
    () => companies.find((c) => c.symbol === selectedSymbol) || null,
    [companies, selectedSymbol]
  );

  const value = useMemo<SignalDeskContextValue>(
    () => ({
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
      updateTickerQuote,
      setLatestRunId,
      syncAllCompanies,
    }),
    [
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
      updateTickerQuote,
      syncAllCompanies,
    ]
  );

  return (
    <SignalDeskContext.Provider value={value}>{children}</SignalDeskContext.Provider>
  );
}

export function useSignalDesk(): SignalDeskContextValue {
  const ctx = useContext(SignalDeskContext);
  if (!ctx) {
    throw new Error("useSignalDesk must be used inside SignalDeskProvider");
  }
  return ctx;
}
