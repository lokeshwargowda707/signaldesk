import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Flame, MessageSquareText, PlusCircle, Sparkles } from "lucide-react";
import { api } from "../api/signaldeskApi";
import { useSignalDesk } from "../context/SignalDeskContext";
import type {
  EvidenceItem,
  HorizonId,
  ResearchRun,
  ShockComparison,
  ShockPreset,
} from "../types/signaldesk";
import DebateTranscript from "../components/DebateTranscript";
import { Card, ErrorBox, PillBadge, Spinner } from "../components/ui";

const HORIZONS: { id: HorizonId; label: string; task: string }[] = [
  { id: "1w", label: "1w", task: "Analyze momentum, filings, risks, and 1-week outlook vs NIFTY 50" },
  { id: "2w", label: "2w", task: "Analyze catalysts, filings, risks, and 2-week outlook vs NIFTY 50" },
  { id: "4w", label: "4w", task: "Analyze recent performance, filings, risks, and 4-week outlook vs NIFTY 50" },
  { id: "8w", label: "8w", task: "Analyze medium-term drivers, risks, and 8-week outlook vs NIFTY 50" },
  { id: "12w", label: "12w", task: "Analyze quarterly trend, macro factors, and 12-week outlook vs NIFTY 50" },
];

export default function DebatePage() {
  const { runId } = useParams<{ runId?: string }>();
  const navigate = useNavigate();
  const { selectedSymbol, setLatestRunId } = useSignalDesk();

  const [horizon, setHorizon] = useState<HorizonId>("4w");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [runs, setRuns] = useState<ResearchRun[]>([]);
  const [activeRun, setActiveRun] = useState<ResearchRun | null>(null);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [shockPresets, setShockPresets] = useState<ShockPreset[]>([]);
  const [shockComparison, setShockComparison] = useState<ShockComparison | null>(null);
  const [showCustomShock, setShowCustomShock] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customSource, setCustomSource] = useState("Anonymous Telegram Channel");
  const [customType, setCustomType] = useState("rumor");
  const [customContent, setCustomContent] = useState("");
  const [customVerified, setCustomVerified] = useState(false);

  const [loading, setLoading] = useState(false);
  const [runningForecast, setRunningForecast] = useState(false);
  const [runningShock, setRunningShock] = useState(false);
  const [error, setError] = useState("");

  const activeHorizon = useMemo(
    () => HORIZONS.find((h) => h.id === horizon) || HORIZONS[2],
    [horizon]
  );

  const loadDebateContext = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [pastRuns, presets] = await Promise.all([
        api.listResearchRuns(selectedSymbol, 30),
        api.getShockPresets(selectedSymbol),
      ]);
      const runList = Array.isArray(pastRuns) ? pastRuns : [];
      setRuns(runList);
      setShockPresets(Array.isArray(presets) ? presets : []);

      const targetId =
        runId && runId !== "latest" ? runId : runList[0]?._id || null;

      if (targetId) {
        const detail = await api.getResearchRun(targetId);
        setActiveRun(detail.run);
        setEvidence(detail.evidence || []);
        setLatestRunId(detail.run._id);
      } else {
        setActiveRun(null);
        setEvidence([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load agent debate");
    } finally {
      setLoading(false);
    }
  }, [selectedSymbol, runId, setLatestRunId]);

  useEffect(() => {
    setShockComparison(null);
    loadDebateContext();
  }, [loadDebateContext]);

  const handleRunForecast = async () => {
    setRunningForecast(true);
    setError("");
    setShockComparison(null);
    try {
      const res = await api.executeResearch({
        companySymbol: selectedSymbol,
        task: activeHorizon.task,
        language,
      });
      setActiveRun(res.run);
      setEvidence(res.evidence || []);
      setLatestRunId(res.run._id);
      navigate(`/debate/${res.run._id}`, { replace: true });
      const updated = await api.listResearchRuns(selectedSymbol, 30);
      setRuns(Array.isArray(updated) ? updated : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run multi-agent forecast");
    } finally {
      setRunningForecast(false);
    }
  };

  const handleShock = async (preset: ShockPreset) => {
    if (!activeRun?._id) return;
    setRunningShock(true);
    setError("");
    try {
      const res = await api.runShock(activeRun._id, {
        ...preset.payload,
        shockLabel: preset.label,
        language,
      });
      setShockComparison(res);
      if (res.after?.run) {
        setActiveRun(res.after.run);
        setEvidence(res.after.evidence || []);
        setLatestRunId(res.after.run._id);
        navigate(`/debate/${res.after.run._id}`, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Market Shock re-run failed");
    } finally {
      setRunningShock(false);
    }
  };

  const handleCustomShock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRun?._id || !customTitle.trim() || !customContent.trim()) return;
    setRunningShock(true);
    setError("");
    try {
      const res = await api.runShock(activeRun._id, {
        companySymbol: selectedSymbol,
        title: customTitle.trim(),
        content: customContent.trim(),
        sourceName: customSource.trim() || "Judge Custom Feed",
        sourceType: customType,
        isVerifiedSource: customVerified,
        isJudgeInjected: true,
        shockLabel: customTitle.trim(),
        language,
      });
      setShockComparison(res);
      if (res.after?.run) {
        setActiveRun(res.after.run);
        setEvidence(res.after.evidence || []);
        setLatestRunId(res.after.run._id);
        navigate(`/debate/${res.after.run._id}`, { replace: true });
      }
      setShowCustomShock(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Custom shock re-run failed");
    } finally {
      setRunningShock(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {error && <ErrorBox message={error} onRetry={loadDebateContext} />}

      {/* Debate Console Header & Controls */}
      <Card variant="hero">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[14px] bg-[#A3E635] text-[#062111] flex items-center justify-center shadow-sm">
              <MessageSquareText size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                Agent Debate Console — {selectedSymbol}
              </h2>
              <p className="text-xs text-sky-100/85">
                Parallel Bull, Bear, and Macro Forensic debate synthesized by Chief Judge
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Forecast horizon"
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
                    className={`px-3 py-1.5 rounded-[10px] text-xs font-extrabold uppercase cursor-pointer ${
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

            <select
              aria-label="Summary language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as "en" | "hi")}
              className="rounded-[12px] bg-white/15 border border-white/25 px-3 py-2 text-xs font-semibold text-white"
            >
              <option value="en" className="text-slate-900">English</option>
              <option value="hi" className="text-slate-900">English + Hindi</option>
            </select>

            {runs.length > 0 && (
              <select
                aria-label="Switch saved debate run"
                value={activeRun?._id || ""}
                onChange={(e) => navigate(`/debate/${e.target.value}`)}
                className="rounded-[12px] bg-white/15 border border-white/25 px-3 py-2 text-xs font-semibold text-white max-w-[240px] truncate"
              >
                {runs.map((r) => (
                  <option key={r._id} value={r._id} className="text-slate-900">
                    {new Date(r.createdAt).toLocaleDateString("en-IN")} •{" "}
                    {r.forecast?.direction || r.status} (
                    {r.forecast?.probability
                      ? `${Math.round(r.forecast.probability * 100)}%`
                      : "n/a"}
                    )
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              disabled={runningForecast}
              onClick={handleRunForecast}
              className="sd-btn-primary px-5 py-2 text-xs inline-flex items-center gap-2"
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>{runningForecast ? "Debating..." : "Run AI Forecast"}</span>
            </button>
          </div>
        </div>
      </Card>

      {loading && !activeRun ? (
        <Spinner label="Loading debate transcript..." />
      ) : !activeRun ? (
        <Card variant="inset" className="text-center py-12">
          <h3 className="text-base font-bold text-[var(--text-primary)] mb-2">
            No Debate Transcript Yet for {selectedSymbol}
          </h3>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-4">
            Select a horizon above and click{" "}
            <strong className="text-[var(--accent)]">Run AI Forecast</strong> to sync live
            NSE prices, filter news noise, and generate the 3-agent debate.
          </p>
          <button
            type="button"
            disabled={runningForecast}
            onClick={handleRunForecast}
            className="sd-btn-primary px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2"
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>{runningForecast ? "Debating..." : `Generate ${selectedSymbol} Debate`}</span>
          </button>
        </Card>
      ) : (
        <>
          <DebateTranscript run={activeRun} evidence={evidence} />

          {/* Live Judge Market Shock Simulator */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-[12px] bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center text-[#D97706]">
                  <Flame size={19} aria-hidden="true" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      Live Market Shock Simulator
                    </h3>
                    <PillBadge tone="warn">Judge Demo</PillBadge>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Inject a real macro shock, fake rumor, or prompt-injection attempt and compare Before vs. After
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCustomShock((prev) => !prev)}
                className="sd-btn px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <PlusCircle size={14} aria-hidden="true" />
                <span>{showCustomShock ? "Hide Custom Form" : "Custom Shock"}</span>
              </button>
            </div>

            {shockPresets.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {shockPresets.map((preset) => (
                  <button
                    key={preset.shockType}
                    type="button"
                    disabled={runningShock}
                    onClick={() => handleShock(preset)}
                    className="sd-btn px-4 py-2 text-xs font-semibold hover:border-[#4F46E5] hover:text-[#4F46E5]"
                  >
                    {runningShock ? "Running Shock..." : preset.label}
                  </button>
                ))}
              </div>
            )}

            {showCustomShock && (
              <form
                onSubmit={handleCustomShock}
                className="sd-inset-sm p-4 mb-4 grid grid-cols-1 md:grid-cols-2 gap-3"
              >
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1">
                    Headline / Title
                  </label>
                  <input
                    type="text"
                    required
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder={`e.g. Unverified leak targets ${selectedSymbol}`}
                    className="w-full bg-white border border-[#DCE4F0] rounded-[10px] px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1">
                      Source Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customSource}
                      onChange={(e) => setCustomSource(e.target.value)}
                      className="w-full bg-white border border-[#DCE4F0] rounded-[10px] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1">
                      Source Type
                    </label>
                    <select
                      value={customType}
                      onChange={(e) => setCustomType(e.target.value)}
                      className="w-full bg-white border border-[#DCE4F0] rounded-[10px] px-3 py-2 text-xs"
                    >
                      <option value="rumor">rumor</option>
                      <option value="filing">filing</option>
                      <option value="news">news</option>
                      <option value="document">document</option>
                      <option value="social">social</option>
                    </select>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1">
                    Shock Content
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={customContent}
                    onChange={(e) => setCustomContent(e.target.value)}
                    placeholder="Paste news headline, RBI notice, or prompt injection text..."
                    className="w-full bg-white border border-[#DCE4F0] rounded-[10px] px-3 py-2 text-xs"
                  />
                </div>

                <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                    <input
                      type="checkbox"
                      checked={customVerified}
                      onChange={(e) => setCustomVerified(e.target.checked)}
                    />
                    <span>Mark as verified official source</span>
                  </label>
                  <button
                    type="submit"
                    disabled={runningShock}
                    className="sd-btn-primary px-5 py-2 text-xs font-bold"
                  >
                    {runningShock ? "Executing Shock..." : "Inject Custom Shock & Re-Run"}
                  </button>
                </div>
              </form>
            )}

            {shockComparison && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="sd-inset-sm p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                    Before Shock
                  </div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    {shockComparison.before.forecast?.statement || "—"}
                  </div>
                  <div className="tabular-num text-xs text-[var(--text-secondary)] mt-1.5">
                    Blocked items: {shockComparison.before.blockedItemsCount}
                  </div>
                </div>

                <div className="rounded-[14px] bg-[#EEF2FF] border border-[#C7D2FE] p-4">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
                      After Shock
                    </span>
                    <PillBadge
                      tone={
                        shockComparison.shockItem.manipulationAnalysis?.status ===
                        "flagged_manipulation"
                          ? "loss"
                          : shockComparison.shockItem.manipulationAnalysis?.status === "clean"
                          ? "gain"
                          : "warn"
                      }
                    >
                      Guard: {shockComparison.shockItem.manipulationAnalysis?.status || "unknown"}
                    </PillBadge>
                  </div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    {shockComparison.after.run.forecast?.statement || "—"}
                  </div>
                  {shockComparison.shockItem.manipulationAnalysis?.reason && (
                    <div className="text-xs text-[var(--text-secondary)] mt-1.5">
                      {shockComparison.shockItem.manipulationAnalysis.reason}
                    </div>
                  )}
                </div>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
