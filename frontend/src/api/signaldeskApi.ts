import type {
  Company,
  EvidenceItem,
  FeedItem,
  HealthStatus,
  MarketRecord,
  MarketSnapshot,
  PaperPortfolioSnapshot,
  ResearchExecutionResult,
  ResearchRun,
  ShockComparison,
  ShockPreset,
} from "../types/signaldesk";

const API_BASE =
  (import.meta as { env?: Record<string, string> }).env?.VITE_API_BASE_URL ||
  "http://localhost:8080/api";

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  details?: unknown;
  data?: T;
}

export interface ApiRequestError extends Error {
  status?: number;
  details?: {
    blockingReasons?: string[];
    warnings?: string[];
    orderValue?: number;
    [key: string]: unknown;
  };
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  let json: ApiEnvelope<T>;
  try {
    json = (await res.json()) as ApiEnvelope<T>;
  } catch {
    throw new Error(`Invalid response from server (HTTP ${res.status})`);
  }

  if (!res.ok || json.success === false) {
    const err = new Error(json.message || `Request failed (${res.status})`) as ApiRequestError;
    err.status = res.status;
    err.details = json.details as ApiRequestError["details"];
    throw err;
  }

  return (json.data !== undefined ? json.data : json) as T;
}

export const api = {
  getBaseUrl: (): string => API_BASE,
  getHealth: (): Promise<HealthStatus> => request<HealthStatus>("/health"),
  getCompanies: (): Promise<Company[]> => request<Company[]>("/companies"),
  syncMarketData: (symbol: string, range = "3mo", bars = 60): Promise<MarketSnapshot> =>
    request<MarketSnapshot>(
      `/market-data/sync/${encodeURIComponent(symbol)}?range=${encodeURIComponent(range)}&bars=${bars}`,
      { method: "POST" }
    ),
  getMarketHistory: (symbol: string, limit = 365): Promise<MarketRecord[]> =>
    request<MarketRecord[]>(
      `/market-data/${encodeURIComponent(symbol)}?limit=${limit}`
    ),
  getShockPresets: (symbol: string): Promise<ShockPreset[]> =>
    request<ShockPreset[]>(`/feed/shock-presets?symbol=${encodeURIComponent(symbol)}`),
  getFeed: (symbol?: string): Promise<FeedItem[]> =>
    request<FeedItem[]>(
      symbol ? `/feed?symbol=${encodeURIComponent(symbol)}` : "/feed"
    ),
  syncLiveFeed: (symbol: string, limit = 5): Promise<FeedItem[]> =>
    request<FeedItem[]>(
      `/feed/sync/${encodeURIComponent(symbol)}?limit=${limit}`,
      { method: "POST" }
    ),
  postFeedItem: (payload: {
    companySymbol: string;
    title: string;
    content: string;
    sourceName: string;
    sourceUrl?: string;
    sourceType?: string;
    isVerifiedSource?: boolean;
  }): Promise<FeedItem> =>
    request<FeedItem>("/feed", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  executeResearch: (payload: {
    companySymbol: string;
    task?: string;
    language?: string;
  }): Promise<ResearchExecutionResult> =>
    request<ResearchExecutionResult>("/research/execute", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  listResearchRuns: (symbol: string, limit = 30): Promise<ResearchRun[]> =>
    request<ResearchRun[]>(
      `/research?symbol=${encodeURIComponent(symbol)}&limit=${limit}`
    ),
  getResearchRun: (
    runId: string
  ): Promise<{ run: ResearchRun; evidence: EvidenceItem[] }> =>
    request<{ run: ResearchRun; evidence: EvidenceItem[] }>(
      `/research/${encodeURIComponent(runId)}`
    ),
  runShock: (
    runId: string,
    payload: Record<string, unknown>
  ): Promise<ShockComparison> =>
    request<ShockComparison>(`/research/${encodeURIComponent(runId)}/shock`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getPortfolio: (name = "default"): Promise<PaperPortfolioSnapshot> =>
    request<PaperPortfolioSnapshot>(`/portfolio?name=${encodeURIComponent(name)}`),
  executePaperTrade: (payload: {
    action: "BUY" | "SELL";
    symbol: string;
    shares: number;
    price?: number;
    reason?: string;
    researchRunId?: string;
  }): Promise<unknown> =>
    request<unknown>("/portfolio/trade", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resetPortfolio: (initialCapital = 1000000): Promise<PaperPortfolioSnapshot> =>
    request<PaperPortfolioSnapshot>("/portfolio/reset", {
      method: "POST",
      body: JSON.stringify({ name: "default", initialCapital }),
    }),
};
