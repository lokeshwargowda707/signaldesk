import { Check, KeyRound, Wand2, X } from "lucide-react";
import {
  evaluatePasswordStrength,
  generateStrongPassword,
} from "../utils/passwordUtils";

interface PasswordStrengthBoxProps {
  password: string;
  onApplySuggested: (pwd: string) => void;
}

export default function PasswordStrengthBox({
  password,
  onApplySuggested,
}: PasswordStrengthBoxProps) {
  const strength = evaluatePasswordStrength(password);

  const barColors = [
    "bg-slate-200",
    "bg-[#FB7185]",
    "bg-[#F59E0B]",
    "bg-[#0EA5E9]",
    "bg-[#65A30D]",
  ];

  const labelTone =
    strength.score === 4
      ? "text-[#15803D]"
      : strength.score === 3
      ? "text-[#0369A1]"
      : strength.score === 2
      ? "text-[#B45309]"
      : "text-[#BE123C]";

  const rules = [
    { ok: strength.checks.minLength, text: "10+ chars" },
    { ok: strength.checks.hasUpper, text: "Uppercase" },
    { ok: strength.checks.hasLower, text: "Lowercase" },
    { ok: strength.checks.hasNumber, text: "Number" },
    { ok: strength.checks.hasSymbol, text: "Symbol" },
  ];

  return (
    <div className="sd-inset-sm p-3 flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold">
          <KeyRound size={13} className="text-[#0E7490]" aria-hidden="true" />
          <span className="text-[var(--text-muted)]">Strength:</span>
          <span className={labelTone}>{strength.label}</span>
        </div>

        <button
          type="button"
          onClick={() => onApplySuggested(generateStrongPassword(14))}
          className="px-2.5 py-1 rounded-full bg-[#ECFCCB] hover:bg-[#D9F99D] border border-[#BEF264] text-[#3F6212] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
        >
          <Wand2 size={11} aria-hidden="true" />
          <span>Suggest Strong Password</span>
        </button>
      </div>

      {/* 4-segment strength meter */}
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((seg) => (
          <div
            key={seg}
            className={`h-1.5 rounded-full transition-colors ${
              strength.score >= seg ? barColors[strength.score] : "bg-slate-200/80"
            }`}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {rules.map((r) => (
          <span
            key={r.text}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
              r.ok
                ? "bg-[#DCFCE7] text-[#15803D]"
                : "bg-white/80 text-[var(--text-muted)] border border-slate-200"
            }`}
          >
            {r.ok ? <Check size={10} /> : <X size={10} />}
            <span>{r.text}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
