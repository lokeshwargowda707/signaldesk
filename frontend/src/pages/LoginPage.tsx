import { useState } from "react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
  UserCheck,
} from "lucide-react";
import { useAuth, type UserRole } from "../context/AuthContext";
import { getNseMarketStatus } from "../utils/formatters";
import PasswordStrengthBox from "../components/PasswordStrengthBox";
import { ErrorBox } from "../components/ui";

export default function LoginPage() {
  const { signIn, signUp, sendEmailOtp, demoSignIn } = useAuth();
  const marketStatus = getNseMarketStatus();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("judge@signaldesk.in");
  const [password, setPassword] = useState("SignalDesk@2026");
  const [role, setRole] = useState<UserRole>("Competition Judge");
  const [otpCode, setOtpCode] = useState("");
  const [sentOtpPreview, setSentOtpPreview] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSendOtp = () => {
    setError("");
    const res = sendEmailOtp(email);
    if (!res.ok) {
      setError(res.error || "Could not send OTP.");
      setSentOtpPreview(null);
      return;
    }
    setSentOtpPreview(res.code || null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "signin") {
      const res = signIn({ email, password });
      if (!res.ok) setError(res.error || "Sign in failed.");
    } else {
      const res = signUp({ name, email, password, role, otpCode });
      if (!res.ok) setError(res.error || "Sign up failed.");
    }
  };

  return (
    <div className="min-h-screen app-backdrop flex items-center justify-center p-3 sm:p-6">
      <div className="sd-shell max-w-[1160px] w-full overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Deep Ocean-Teal Atmospheric Brand Panel */}
        <section className="lg:col-span-5 sd-hero-glass rounded-none lg:rounded-l-[28px] p-7 sm:p-10 flex flex-col justify-between gap-8 border-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-[14px] bg-[#A3E635] text-[#062111] flex items-center justify-center shadow-lg">
                <Activity size={22} aria-hidden="true" />
              </div>
              <div>
                <div className="text-lg font-extrabold tracking-tight text-white">
                  SignalDesk
                </div>
                <div className="text-xs font-semibold text-lime-200">
                  Glass Lime NSE Terminal
                </div>
              </div>
            </div>

            <div className="rounded-full bg-white/10 border border-white/20 px-3 py-1.5 inline-flex items-center gap-2 text-xs font-semibold text-white">
              <span
                className={`w-2 h-2 rounded-full ${
                  marketStatus.isOpen ? "bg-[#A3E635] animate-pulse" : "bg-sky-300"
                }`}
                aria-hidden="true"
              />
              <span>{marketStatus.label}</span>
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#A3E635]/30 text-[#A3E635] text-[11px] font-bold uppercase tracking-wider mb-4">
              <Sparkles size={12} aria-hidden="true" />
              <span>AI-Powered NSE Equity Console</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Institutional Equity Research.{" "}
              <span className="text-[#A3E635]">Protected by Multi-Agent AI.</span>
            </h1>
            <p className="text-sm text-sky-100/85 leading-relaxed mt-3 max-w-md">
              OTP-verified accounts, strong password guidance, auto-synced NIFTY 50 prices, AI debate verdicts, and an integrated Market AI Assistant.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-[16px] bg-white/10 backdrop-blur-md border border-white/15 p-3.5">
              <TrendingUp size={17} className="text-[#A3E635] mb-1.5" aria-hidden="true" />
              <div className="text-sm font-extrabold text-white">12 NIFTY 50</div>
              <div className="text-[11px] text-sky-100/80">Auto-synced on login</div>
            </div>
            <div className="rounded-[16px] bg-white/10 backdrop-blur-md border border-white/15 p-3.5">
              <ShieldCheck size={17} className="text-[#A3E635] mb-1.5" aria-hidden="true" />
              <div className="text-sm font-extrabold text-white">Email OTP</div>
              <div className="text-[11px] text-sky-100/80">Verified investor ID</div>
            </div>
            <div className="rounded-[16px] bg-white/10 backdrop-blur-md border border-white/15 p-3.5">
              <UserCheck size={17} className="text-[#A3E635] mb-1.5" aria-hidden="true" />
              <div className="text-sm font-extrabold text-white">AI Chatbot</div>
              <div className="text-[11px] text-sky-100/80">24/7 market helper</div>
            </div>
          </div>
        </section>

        {/* Right Frosted Glass Auth Card */}
        <section className="lg:col-span-7 bg-white/80 backdrop-blur-xl p-6 sm:p-9 flex flex-col justify-center gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {mode === "signin" ? "Sign In to SignalDesk" : "Create Verified Account"}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              {mode === "signin"
                ? "Access live NSE analytics, investor profile, and AI stock assistant."
                : "Register with Email OTP verification and a strong password."}
            </p>
          </div>

          <div className="grid grid-cols-2 bg-[#E5F0F8]/70 border border-white p-1 rounded-[14px]">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError("");
              }}
              className={`py-2 rounded-[10px] text-xs font-extrabold cursor-pointer ${
                mode === "signin"
                  ? "bg-gradient-to-r from-[#A3E635] to-[#84CC16] text-[#062111] shadow-sm"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
                if (email === "judge@signaldesk.in") {
                  setEmail("");
                  setPassword("");
                }
              }}
              className={`py-2 rounded-[10px] text-xs font-extrabold cursor-pointer ${
                mode === "signup"
                  ? "bg-gradient-to-r from-[#A3E635] to-[#84CC16] text-[#062111] shadow-sm"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              Create Account (OTP)
            </button>
          </div>

          {error && <ErrorBox message={error} />}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {mode === "signup" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1"
                  >
                    Full Name
                  </label>
                  <div className="flex items-center gap-2 bg-white border border-[#CBD5E1] focus-within:border-[#65A30D] rounded-[12px] px-3 py-2">
                    <User size={15} className="text-[#0E7490] shrink-0" aria-hidden="true" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="w-full bg-transparent text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-role"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1"
                  >
                    Profile Role
                  </label>
                  <select
                    id="auth-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-white border border-[#CBD5E1] focus:border-[#65A30D] rounded-[12px] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="Retail Investor">Retail Investor</option>
                    <option value="Equity Analyst">Equity Analyst</option>
                    <option value="Competition Judge">Competition Judge</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1"
              >
                Email Address
              </label>
              <div className="flex gap-2">
                <div className="flex-1 flex items-center gap-2 bg-white border border-[#CBD5E1] focus-within:border-[#65A30D] rounded-[12px] px-3 py-2">
                  <Mail size={15} className="text-[#0E7490] shrink-0" aria-hidden="true" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSentOtpPreview(null);
                    }}
                    placeholder="you@signaldesk.in"
                    className="w-full bg-transparent text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                {mode === "signup" && (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="sd-btn px-3.5 py-2 text-xs font-extrabold text-[#042E43] inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Send size={13} className="text-[#65A30D]" aria-hidden="true" />
                    <span>{sentOtpPreview ? "Resend OTP" : "Send OTP"}</span>
                  </button>
                )}
              </div>
            </div>

            {mode === "signup" && (
              <div className="flex flex-col gap-2">
                {sentOtpPreview && (
                  <div className="rounded-[12px] bg-[#ECFCCB] border border-[#BEF264] px-3 py-2 flex items-center justify-between gap-2 text-xs text-[#1A2E05]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 size={14} className="text-[#3F6212]" />
                      Demo Mail Inbox — Your 6-digit OTP is{" "}
                      <strong className="tabular-num font-extrabold text-sm">
                        {sentOtpPreview}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpCode(sentOtpPreview)}
                      className="px-2 py-0.5 rounded-full bg-[#042E43] text-[#A3E635] text-[10px] font-extrabold cursor-pointer"
                    >
                      Auto-Fill
                    </button>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-otp"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1"
                  >
                    6-Digit Email Verification OTP
                  </label>
                  <div className="flex items-center gap-2 bg-white border border-[#CBD5E1] focus-within:border-[#65A30D] rounded-[12px] px-3 py-2">
                    <KeyRound size={15} className="text-[#0E7490] shrink-0" aria-hidden="true" />
                    <input
                      id="auth-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter 6-digit OTP from email"
                      className="tabular-num w-full bg-transparent text-sm font-bold tracking-widest text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-password"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1"
              >
                Password
              </label>
              <div className="flex items-center gap-2 bg-white border border-[#CBD5E1] focus-within:border-[#65A30D] rounded-[12px] px-3 py-2">
                <Lock size={15} className="text-[#0E7490] shrink-0" aria-hidden="true" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === "signup"
                      ? "Use 10+ chars or click Suggest Strong Password"
                      : "Enter your password"
                  }
                  className="w-full bg-transparent text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <PasswordStrengthBox
                password={password}
                onApplySuggested={(pwd) => {
                  setPassword(pwd);
                  setShowPassword(true);
                }}
              />
            )}

            <button
              type="submit"
              className="sd-btn-primary w-full py-3 px-4 text-sm flex items-center justify-center gap-2 mt-1"
            >
              <span>
                {mode === "signin" ? "Sign In to Terminal" : "Verify OTP & Create Account"}
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink mx-3 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Quick Demo Access
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            type="button"
            onClick={demoSignIn}
            className="w-full py-2.5 px-4 rounded-[12px] bg-[#042E43] hover:bg-[#063B54] text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Sparkles size={14} className="text-[#A3E635]" aria-hidden="true" />
            <span>Instant Judge Demo Login (judge@signaldesk.in)</span>
          </button>
        </section>
      </div>
    </div>
  );
}
