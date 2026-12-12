import { useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Gavel,
  Minus,
  Shield,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { EvidenceItem, ResearchRun } from "../types/signaldesk";
import { formatINR } from "../utils/formatters";
import { Card, PillBadge } from "./ui";

interface DebateTranscriptProps {
  run: ResearchRun;
  evidence: EvidenceItem[];
}

function getDirectionMeta(direction?: string) {
  if (direction === "outperform") {
    return {
      label: "Outperform",
      tone: "gain" as const,
      colorClass: "text-[#059669]",
      barGradient: "from-[#10B981] to-[#059669]",
      Icon: ArrowUpRight,
    };
  }
  if (direction === "underperform") {
    return {
      label: "Underperform",
      tone: "loss" as const,
      colorClass: "text-[#E11D48]",
      barGradient: "from-[#FB7185] to-[#E11D48]",
      Icon: ArrowDownRight,
    };
  }
  return {
    label: "Neutral",
    tone: "neutral" as const,
    colorClass: "text-[#475569]",
    barGradient: "from-[#94A3B8] to-[#64748B]",
    Icon: Minus,
  };
}

function getAgentStyle(agentName: string, stance: string) {
  const lower = agentName.toLowerCase();
  if (lower.includes("bull") || stance === "bullish") {
    return {
      topBar: "bg-gradient-to-r from-[#10B981] to-[#34D399]",
      iconBox: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]",
      badgeTone: "gain" as const,
      barColor: "bg-[#10B981]",
      Icon: TrendingUp,
    };
  }
  if (lower.includes("bear") || stance === "bearish") {
    return {
      topBar: "bg-gradient-to-r from-[#E11D48] to-[#FB7185]",
      iconBox: "bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3]",
      badgeTone: "loss" as const,
      barColor: "bg-[#F43F5E]",
      Icon: TrendingDown,
    };
  }
  return {
    topBar: "bg-gradient-to-r from-[#F59E0B] to-[#FBBF24]",
    iconBox: "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]",
    badgeTone: "warn" as const,
    barColor: "bg-[#F59E0B]",
    Icon: Shield,
  };
}

export default function DebateTranscript({ run, evidence }: DebateTranscriptProps) {
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const forecast = run.forecast;
  const probPct = Math.round((forecast?.probability ?? 0.5) * 100);
  const dirMeta = getDirectionMeta(forecast?.direction);
  const DirIcon = dirMeta.Icon;

  const focusEvidence = (evidenceId: string) => {
    setHighlightedId(evidenceId);
    const el = document.getElementById(`evidence-item-${evidenceId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Chief Judge Verdict & Probability Gauge */}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[14px] bg-[#EEF2FF] border border-[#E0E7FF] flex items-center justify-center text-[#4F46E5]">
              <Gavel size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                Chief Judge Verdict
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {run.companySymbol} • {run.task}
              </p>
            </div>
          </div>

          <PillBadge tone={dirMeta.tone} className="text-xs px-3 py-1.5">
            <DirIcon size={15} aria-hidden="true" />
            <span>
              {dirMeta.label} vs {forecast?.benchmark || "NIFTY 50"}
            </span>
          </PillBadge>
        </div>

        {/* Featured Deep Ocean-Teal & Lime Forecast Gauge */}
        <div className="sd-card-featured p-4 sm:p-5 mb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span
                className={`tabular-num text-3xl sm:text-4xl font-extrabold ${
                  forecast?.direction === "underperform"
                    ? "text-[#FDA4AF]"
                    : "text-[#A3E635]"
                }`}
              >
                {probPct}%
              </span>
              <span className="text-sm font-semibold text-white">
                probability to {forecast?.direction || "neutral"}{" "}
                {forecast?.benchmark || "NIFTY 50"} over {forecast?.horizon || "4 weeks"}
              </span>
            </div>
            {forecast?.confidenceIntervalPct && (
              <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold text-lime-200">
                Uncertainty: {forecast.confidenceIntervalPct[0]}%–
                {forecast.confidenceIntervalPct[1]}%
              </span>
            )}
          </div>

          <div
            className="h-3.5 w-full overflow-hidden rounded-full bg-white/15 border border-white/20 p-0.5"
            role="progressbar"
            aria-valuenow={probPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Forecast probability"
          >
            <div
              className={`h-full rounded-full ${
                forecast?.direction === "underperform"
                  ? "bg-gradient-to-r from-[#FB7185] to-[#F43F5E]"
                  : "bg-gradient-to-r from-[#A3E635] to-[#65A30D]"
              }`}
              style={{ width: `${probPct}%` }}
            />
          </div>
        </div>

        {/* Judge Thesis, Rejected Claims & Risk Assessment */}
        {run.judgeVerdict && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <div className="sd-inset-sm p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Judge Thesis
              </div>
              <p className="text-base sm:text-lg font-bold leading-snug text-[var(--text-primary)] mb-2">
                {run.judgeVerdict.thesis}
              </p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {run.judgeVerdict.rationale}
              </p>
            </div>

            <div className="sd-inset-sm p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Rejected Claims &amp; Key Risks
                </div>
                <ul className="flex flex-col gap-2 text-sm">
                  {(run.judgeVerdict.rejectedClaims || []).map((claim, idx) => (
                    <li
                      key={`rej-${idx}`}
                      className="rounded-[10px] bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-1.5 text-xs text-[#92400E] flex items-start gap-2"
                    >
                      <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#B45309] font-bold uppercase text-[10px] shrink-0">
                        Rejected
                      </span>
                      <span className="leading-relaxed">{claim}</span>
                    </li>
                  ))}
                  {(run.plainSummary?.keyRisks || []).map((risk, idx) => (
                    <li key={`risk-${idx}`} className="text-[var(--text-secondary)]">
                      • {risk}
                    </li>
                  ))}
                </ul>
              </div>

              {run.riskAssessment && (
                <div className="rounded-[12px] bg-white border border-[#E6ECF5] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      size={15}
                      className={
                        run.riskAssessment.approved ? "text-[#059669]" : "text-[#E11D48]"
                      }
                    />
                    <span className="font-bold text-[var(--text-primary)]">
                      {run.riskAssessment.recommendedAction}
                    </span>
                    <span className="text-[var(--text-muted)]">
                      • Suggested Allocation: {run.riskAssessment.suggestedAllocationPct}%
                    </span>
                  </div>
                  {run.riskAssessment.stressTest && (
                    <span className="tabular-num text-[var(--text-secondary)] font-medium">
                      -5%: {formatINR(run.riskAssessment.stressTest.shockMinus5PctImpact, 0)} | -10%:{" "}
                      {formatINR(run.riskAssessment.stressTest.shockMinus10PctImpact, 0)}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Plain Language Explanation */}
        {run.plainSummary && (
          <div className="rounded-[16px] bg-[#F8FAFF] border border-[#E0E7FF] p-4 mb-4">
            <div className="text-sm font-bold text-[var(--text-primary)] mb-1">
              {run.plainSummary.headline}
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {run.plainSummary.simpleExplanation}
            </p>
            {run.plainSummary.localizedExplanation && (
              <p className="text-sm font-medium text-[#4F46E5] leading-relaxed mt-2 pt-2 border-t border-[#E0E7FF]">
                {run.plainSummary.localizedExplanation}
              </p>
            )}
          </div>
        )}

        {/* Visible Amber Disclaimer */}
        <div
          role="note"
          className="rounded-[14px] bg-[#FFFBEB] border border-[#FDE68A] p-3.5 flex items-start gap-2.5 text-xs text-[#92400E]"
        >
          <AlertTriangle size={16} className="shrink-0 mt-0.5 text-[#D97706]" aria-hidden="true" />
          <span className="leading-relaxed font-medium">
            {run.plainSummary?.disclaimer ||
              "Educational research and paper-portfolio simulation only — not SEBI-registered investment advice."}
          </span>
        </div>
      </Card>

      {/* 3-Agent Debate Cards (Bull, Bear, Macro Forensic) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {(run.debate || []).map((turn) => {
          const style = getAgentStyle(turn.agentName, turn.stance);
          const AgentIcon = style.Icon;
          const confPct = Math.round((turn.confidence ?? 0.5) * 100);

          return (
            <article
              key={turn.agentName}
              className="sd-card overflow-hidden flex flex-col"
            >
              <div className={`h-1.5 w-full ${style.topBar}`} />
              <div className="p-5 flex flex-col gap-3.5 flex-1">
                <div className="flex items-start justify-between gap-2 min-h-[48px]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-[12px] border flex items-center justify-center shrink-0 ${style.iconBox}`}
                    >
                      <AgentIcon size={18} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {turn.agentName}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] line-clamp-1" title={turn.role}>
                        {turn.role}
                      </p>
                    </div>
                  </div>
                  <PillBadge tone={style.badgeTone} className="uppercase text-[10px] shrink-0">
                    {turn.stance}
                  </PillBadge>
                </div>

                {/* Confidence Bar */}
                <div className="sd-inset-sm p-3">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[var(--text-muted)]">Confidence</span>
                    <span className="tabular-num font-bold text-[var(--text-primary)]">
                      {confPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white border border-[#E6ECF5] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${style.barColor}`}
                      style={{ width: `${confPct}%` }}
                    />
                  </div>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed flex-1">
                  {turn.argument}
                </p>

                {turn.citedEvidenceIds && turn.citedEvidenceIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#F1F5F9]">
                    {turn.citedEvidenceIds.map((evId) => {
                      const matched = evidence.find((e) => e._id === evId);
                      return (
                        <button
                          key={evId}
                          type="button"
                          onClick={() => focusEvidence(evId)}
                          className="px-2.5 py-1 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4F46E5] inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                        >
                          <span>{matched ? matched.sourceName : `Evidence ${evId.slice(-6)}`}</span>
                          <span className="text-[#6366F1]">
                            ({matched?.sourceType || "data"})
                          </span>
                          <ExternalLink size={11} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Citations & Manipulation Blocked Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Verified Evidence &amp; Citations
            </h3>
            <PillBadge tone="accent">{evidence.length} Sources</PillBadge>
          </div>

          {evidence.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              No evidence records attached to this run.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {evidence.map((ev) => (
                <div
                  key={ev._id}
                  id={`evidence-item-${ev._id}`}
                  className={`rounded-[14px] p-3.5 border flex flex-col gap-1.5 transition-all ${
                    highlightedId === ev._id
                      ? "bg-[#EEF2FF] border-[#4F46E5] ring-2 ring-[#4F46E5]/20"
                      : "bg-[#F8FAFC] border-[#E6ECF5]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                      <span>{ev.sourceName}</span>
                      <PillBadge tone="accent" className="text-[10px] uppercase py-0.5">
                        {ev.sourceType}
                      </PillBadge>
                    </div>
                    {ev.sourceUrl && (
                      <a
                        href={ev.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline"
                      >
                        <span>Source</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {ev.claim}
                  </div>
                  {ev.excerpt && (
                    <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {ev.excerpt}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <ShieldAlert size={17} className="text-[#D97706]" aria-hidden="true" />
              <span>Noise &amp; Manipulation Blocked</span>
            </h3>
            <PillBadge tone={(run.blockedItems || []).length > 0 ? "loss" : "gain"}>
              {(run.blockedItems || []).length} Blocked
            </PillBadge>
          </div>

          {(run.blockedItems || []).length === 0 ? (
            <div className="rounded-[14px] bg-[#ECFDF5] border border-[#A7F3D0] p-4 flex items-center gap-2.5 text-sm font-medium text-[#065F46]">
              <Shield size={17} className="text-[#059669] shrink-0" aria-hidden="true" />
              <span>All incoming news and filings passed the Manipulation Guard.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {run.blockedItems!.map((item, idx) => (
                <div
                  key={`${item.feedItemId || idx}`}
                  className="rounded-[14px] bg-[#FFF1F2] border border-[#FECDD3] p-3.5 flex flex-col gap-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#881337]">
                      <Shield size={15} className="text-[#E11D48] shrink-0" aria-hidden="true" />
                      <span>{item.title}</span>
                    </div>
                    <PillBadge tone="loss" className="uppercase text-[10px] py-0.5">
                      {item.status}
                    </PillBadge>
                  </div>
                  <p className="text-xs text-[#9F1239] leading-relaxed">{item.reason}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
