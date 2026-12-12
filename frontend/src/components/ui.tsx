import type { ReactNode } from "react";
import { AlertCircle, ArrowDownRight, ArrowUpRight, Loader2, Minus } from "lucide-react";

interface CardProps {
  children: ReactNode;
  variant?:
    | "default"
    | "raised"
    | "raised-sm"
    | "inset"
    | "inset-sm"
    | "featured"
    | "hero"
    | "seafoam"
    | "dark";
  className?: string;
}

export function Card({ children, variant = "default", className = "" }: CardProps) {
  const surfaceClass =
    variant === "hero"
      ? "sd-hero-glass"
      : variant === "featured"
      ? "sd-card-featured"
      : variant === "seafoam"
      ? "sd-seafoam-glass"
      : variant === "dark"
      ? "sd-dark-card"
      : variant === "inset"
      ? "sd-inset"
      : variant === "inset-sm"
      ? "sd-inset-sm"
      : "sd-card";

  return <section className={`${surfaceClass} p-4 sm:p-5 ${className}`}>{children}</section>;
}

export type Tone = "accent" | "gain" | "loss" | "warn" | "neutral" | "violet" | "cyan" | "lime" | "teal";

const ICON_BADGE_MAP: Record<Tone, string> = {
  lime: "bg-[#ECFCCB] text-[#3F6212] border-[#BEF264]",
  teal: "bg-[#CCFBF1] text-[#0F766E] border-[#99F6E4]",
  accent: "bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]",
  gain: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]",
  loss: "bg-[#FFE4E6] text-[#BE123C] border-[#FECDD3]",
  warn: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]",
  violet: "bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]",
  cyan: "bg-[#CFFAFE] text-[#0E7490] border-[#A5F3FC]",
  neutral: "bg-[#E2E8F0]/70 text-[#334155] border-[#CBD5E1]",
};

interface StatProps {
  label: string;
  value: string;
  sublabel?: string;
  direction?: "up" | "down" | "neutral";
  showDirectionIcon?: boolean;
  icon?: ReactNode;
  tone?: Tone;
  featured?: boolean;
  deltaText?: string;
}

export function Stat({
  label,
  value,
  sublabel,
  direction = "neutral",
  showDirectionIcon = false,
  icon,
  tone = "teal",
  featured = false,
  deltaText,
}: StatProps) {
  const pillClass = featured
    ? direction === "up"
      ? "bg-[#A3E635] text-[#062111] border border-[#BEF264]"
      : direction === "down"
      ? "bg-[#FFE4E6] text-[#9F1239] border border-[#FECDD3]"
      : "bg-white/15 text-white border border-white/25"
    : direction === "up"
    ? "bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]"
    : direction === "down"
    ? "bg-[#FFE4E6] text-[#BE123C] border border-[#FECDD3]"
    : "bg-white/80 text-[#3B5568] border border-[#CBD5E1]/70";

  const valueColor = featured
    ? "text-white"
    : direction === "up"
    ? "text-[#15803D]"
    : direction === "down"
    ? "text-[#BE123C]"
    : "text-[var(--text-primary)]";

  return (
    <div
      className={`${
        featured ? "sd-card-featured" : "sd-card"
      } p-4 sm:p-5 flex flex-col justify-between gap-3 transition-all hover:shadow-[var(--shadow-card-hover)]`}
    >
      <div className="flex items-center justify-between gap-2">
        {icon ? (
          <div
            className={`w-10 h-10 rounded-[12px] border flex items-center justify-center shrink-0 ${
              featured
                ? "bg-[#A3E635] text-[#062111] border-[#BEF264] shadow-sm"
                : ICON_BADGE_MAP[tone]
            }`}
          >
            {icon}
          </div>
        ) : (
          <span
            className={`text-xs font-semibold uppercase tracking-wider ${
              featured ? "text-sky-100" : "text-[var(--text-muted)]"
            }`}
          >
            {label}
          </span>
        )}

        {(showDirectionIcon || deltaText) && (
          <span
            className={`tabular-num inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${pillClass}`}
          >
            {direction === "up" && <ArrowUpRight size={13} aria-hidden="true" />}
            {direction === "down" && <ArrowDownRight size={13} aria-hidden="true" />}
            {direction === "neutral" && <Minus size={12} aria-hidden="true" />}
            {deltaText && <span>{deltaText}</span>}
          </span>
        )}
      </div>

      <div>
        <div className={`tabular-num text-xl sm:text-2xl font-extrabold tracking-tight ${valueColor}`}>
          {value}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1 mt-1">
          <span
            className={`text-xs font-semibold ${
              featured ? "text-sky-100/90" : "text-[var(--text-secondary)]"
            }`}
          >
            {label}
          </span>
          {sublabel && (
            <span
              className={`tabular-num text-[11px] font-medium ${
                featured ? "text-lime-200" : "text-[var(--text-muted)]"
              }`}
            >
              {sublabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

interface PillBadgeProps {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}

export function PillBadge({ children, tone = "neutral", className = "" }: PillBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${ICON_BADGE_MAP[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

interface SpinnerProps {
  label?: string;
}

export function Spinner({ label = "Loading..." }: SpinnerProps) {
  return (
    <div
      role="status"
      className="sd-inset flex items-center justify-center gap-3 p-8 text-sm font-semibold text-[var(--text-secondary)]"
    >
      <Loader2 size={19} className="animate-spin text-[#0284C7]" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

interface ErrorBoxProps {
  message: string;
  details?: string[];
  onRetry?: () => void;
}

export function ErrorBox({ message, details, onRetry }: ErrorBoxProps) {
  return (
    <div
      role="alert"
      className="rounded-[16px] bg-[#FFF1F2]/90 backdrop-blur-md border border-[#FECDD3] p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-[10px] bg-white border border-[#FECDD3] flex items-center justify-center text-[#BE123C] shrink-0 mt-0.5">
          <AlertCircle size={17} aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-semibold text-[#881337]">{message}</span>
          {details && details.length > 0 && (
            <ul className="list-disc list-inside text-xs text-[#9F1239] space-y-0.5">
              {details.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="sd-btn px-4 py-2 text-xs font-bold text-[#BE123C] border-[#FECDD3]"
        >
          Retry
        </button>
      )}
    </div>
  );
}

const SYMBOL_PALETTES = [
  "from-[#042E43] to-[#0E7490]",
  "from-[#0F766E] to-[#14B8A6]",
  "from-[#3F6212] to-[#65A30D]",
  "from-[#0369A1] to-[#0284C7]",
  "from-[#083344] to-[#155E75]",
  "from-[#1E293B] to-[#0F172A]",
];

export function SymbolAvatar({
  symbol,
  size = "md",
}: {
  symbol: string;
  size?: "sm" | "md" | "lg";
}) {
  const hash = symbol
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const gradient = SYMBOL_PALETTES[hash % SYMBOL_PALETTES.length];
  const dims =
    size === "sm"
      ? "w-8 h-8 text-[11px] rounded-[10px]"
      : size === "lg"
      ? "w-11 h-11 text-sm rounded-[14px]"
      : "w-9 h-9 text-xs rounded-[11px]";

  return (
    <div
      className={`bg-gradient-to-br ${gradient} text-white font-extrabold flex items-center justify-center shrink-0 shadow-sm border border-white/25 ${dims}`}
      aria-hidden="true"
    >
      {symbol.slice(0, 2)}
    </div>
  );
}
