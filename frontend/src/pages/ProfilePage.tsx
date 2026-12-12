import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Save,
  Send,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  UserCircle2,
} from "lucide-react";
import { api } from "../api/signaldeskApi";
import { useAuth, type UserRole } from "../context/AuthContext";
import { useSignalDesk } from "../context/SignalDeskContext";
import type { PaperPortfolioSnapshot } from "../types/signaldesk";
import { formatINR } from "../utils/formatters";
import PasswordStrengthBox from "../components/PasswordStrengthBox";
import { Card, PillBadge, Spinner, SymbolAvatar } from "../components/ui";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, sendEmailOtp, verifyEmailOtp, updateProfile, changePassword } = useAuth();
  const { selectSymbol } = useSignalDesk();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [role, setRole] = useState<UserRole>(user?.role || "Retail Investor");
  const [riskAppetite, setRiskAppetite] = useState<"Conservative" | "Moderate" | "Aggressive">(
    user?.riskAppetite || "Moderate"
  );
  const [bio, setBio] = useState(user?.bio || "");

  const [profileFeedback, setProfileFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [otpInput, setOtpInput] = useState("");
  const [sentOtpPreview, setSentOtpPreview] = useState<string | null>(null);
  const [otpFeedback, setOtpFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [portfolio, setPortfolio] = useState<PaperPortfolioSnapshot | null>(null);
  const [loadingPortfolio, setLoadingPortfolio] = useState(false);

  const loadPortfolio = useCallback(async () => {
    setLoadingPortfolio(true);
    try {
      const p = await api.getPortfolio("default");
      setPortfolio(p);
    } catch {
      // Optional when backend is offline
    } finally {
      setLoadingPortfolio(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);
    const res = updateProfile({ name, email, role, bio, riskAppetite });
    if (!res.ok) {
      setProfileFeedback({ type: "error", message: res.error || "Could not update profile." });
      return;
    }
    setProfileFeedback({
      type: "success",
      message: res.emailChanged
        ? "Profile saved! Email changed — please verify your new email with OTP below."
        : "Profile details updated successfully.",
    });
  };

  const handleSendOtp = () => {
    setOtpFeedback(null);
    const res = sendEmailOtp(user.email);
    if (!res.ok) {
      setOtpFeedback({ type: "error", message: res.error || "Failed to send OTP." });
      return;
    }
    setSentOtpPreview(res.code || null);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpFeedback(null);
    const res = verifyEmailOtp(user.email, otpInput);
    if (!res.ok) {
      setOtpFeedback({ type: "error", message: res.error || "Verification failed." });
      return;
    }
    setSentOtpPreview(null);
    setOtpInput("");
    setOtpFeedback({ type: "success", message: "Email address verified via 6-digit OTP." });
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);
    const res = changePassword({ currentPassword, newPassword });
    if (!res.ok) {
      setPasswordFeedback({ type: "error", message: res.error || "Could not update password." });
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPasswordFeedback({
      type: "success",
      message: "Password updated securely with strong complexity.",
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Orvio Deep Ocean-Teal Profile Hero */}
      <Card variant="hero">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-[18px] bg-[#A3E635] text-[#062111] font-extrabold text-xl flex items-center justify-center shadow-lg shrink-0">
              {initials || "SD"}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {user.name}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-sky-100 text-[11px] font-bold">
                  {user.role}
                </span>
                {user.emailVerified ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#A3E635] text-[#062111] text-[11px] font-extrabold">
                    <ShieldCheck size={12} />
                    OTP Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-extrabold">
                    <ShieldAlert size={12} />
                    Email Unverified
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-sky-100/85">
                {user.email} • Risk Profile: {user.riskAppetite} • Member since{" "}
                {new Date(user.createdAt).toLocaleDateString("en-IN")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-[14px] bg-white/10 border border-white/15 px-4 py-2 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
                Paper Equity
              </div>
              <div className="tabular-num text-sm font-extrabold text-[#A3E635]">
                {portfolio ? formatINR(portfolio.totalEquity, 0) : "₹10,00,000"}
              </div>
            </div>
            <div className="rounded-[14px] bg-white/10 border border-white/15 px-4 py-2 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
                Invested Stocks
              </div>
              <div className="tabular-num text-sm font-extrabold text-white">
                {portfolio ? portfolio.positions.length : 0} Active
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 6 Columns: Profile Details + Email OTP Verification + Password Security */}
        <div className="xl:col-span-6 flex flex-col gap-5">
          {/* Profile Details Form */}
          <Card>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-[11px] bg-[#042E43] text-[#A3E635] flex items-center justify-center">
                <UserCircle2 size={18} aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                  Investor Profile Details
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Manage your account identity, email address, and risk appetite
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-[#CBD5E1] rounded-[12px] px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-[#CBD5E1] rounded-[12px] px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-white border border-[#CBD5E1] rounded-[12px] px-3 py-2 text-xs font-semibold"
                  >
                    <option value="Retail Investor">Retail Investor</option>
                    <option value="Equity Analyst">Equity Analyst</option>
                    <option value="Competition Judge">Competition Judge</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Risk Appetite
                  </label>
                  <select
                    value={riskAppetite}
                    onChange={(e) =>
                      setRiskAppetite(
                        e.target.value as "Conservative" | "Moderate" | "Aggressive"
                      )
                    }
                    className="w-full bg-white border border-[#CBD5E1] rounded-[12px] px-3 py-2 text-xs font-semibold"
                  >
                    <option value="Conservative">Conservative</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Aggressive">Aggressive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  Investor Bio &amp; Strategy Notes
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-white border border-[#CBD5E1] rounded-[12px] px-3 py-2 text-xs font-medium"
                />
              </div>

              <button
                type="submit"
                className="sd-btn-primary px-4 py-2.5 text-xs inline-flex items-center justify-center gap-1.5"
              >
                <Save size={14} aria-hidden="true" />
                <span>Save Profile Details</span>
              </button>

              {profileFeedback && (
                <div
                  className={`rounded-[12px] p-2.5 text-xs font-semibold ${
                    profileFeedback.type === "success"
                      ? "bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D]"
                      : "bg-[#FFE4E6] border border-[#FECDD3] text-[#9F1239]"
                  }`}
                >
                  {profileFeedback.message}
                </div>
              )}
            </form>
          </Card>

          {/* Email OTP Verification Card */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[11px] bg-[#ECFCCB] border border-[#BEF264] text-[#3F6212] flex items-center justify-center">
                  <Mail size={17} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                    Email OTP Verification
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">{user.email}</p>
                </div>
              </div>
              <PillBadge tone={user.emailVerified ? "gain" : "warn"}>
                {user.emailVerified ? "Verified" : "Verification Needed"}
              </PillBadge>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 sd-inset-sm p-3">
                <span className="text-xs text-[var(--text-secondary)]">
                  {user.emailVerified
                    ? "Your email is verified. You can re-run OTP verification anytime."
                    : "Verify your updated email address using a 6-digit one-time code."}
                </span>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="sd-btn px-3 py-1.5 text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <Send size={12} className="text-[#65A30D]" />
                  <span>{sentOtpPreview ? "Resend OTP" : "Send OTP"}</span>
                </button>
              </div>

              {sentOtpPreview && (
                <div className="rounded-[12px] bg-[#ECFCCB] border border-[#BEF264] p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs text-[#1A2E05]">
                    <span className="font-semibold">
                      Demo Mail Inbox — OTP Code:{" "}
                      <strong className="tabular-num text-sm font-extrabold">
                        {sentOtpPreview}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpInput(sentOtpPreview)}
                      className="px-2.5 py-0.5 rounded-full bg-[#042E43] text-[#A3E635] text-[10px] font-extrabold cursor-pointer"
                    >
                      Fill Code
                    </button>
                  </div>
                  <form onSubmit={handleVerifyOtp} className="flex gap-2">
                    <div className="flex-1 flex items-center gap-2 bg-white border border-[#CBD5E1] rounded-[10px] px-3 py-1.5">
                      <KeyRound size={14} className="text-[#0E7490]" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                        placeholder="6-digit OTP"
                        className="tabular-num w-full bg-transparent text-xs font-bold tracking-widest focus:outline-none"
                      />
                    </div>
                    <button type="submit" className="sd-btn-primary px-4 py-1.5 text-xs">
                      Verify OTP
                    </button>
                  </form>
                </div>
              )}

              {otpFeedback && (
                <div
                  className={`rounded-[12px] p-2.5 text-xs font-semibold flex items-center gap-1.5 ${
                    otpFeedback.type === "success"
                      ? "bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D]"
                      : "bg-[#FFE4E6] border border-[#FECDD3] text-[#9F1239]"
                  }`}
                >
                  <CheckCircle2 size={14} />
                  <span>{otpFeedback.message}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Strong Password Update Card */}
          <Card>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-[11px] bg-[#E0F2FE] border border-[#BAE6FD] text-[#0369A1] flex items-center justify-center">
                <Lock size={17} aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                  Password Security &amp; Recommender
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Use 10+ characters with symbols, or generate a strong password
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="w-full bg-white border border-[#CBD5E1] rounded-[12px] px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    New Strong Password
                  </label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Click Suggest or type password"
                    className="w-full bg-white border border-[#CBD5E1] rounded-[12px] px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <PasswordStrengthBox
                password={newPassword}
                onApplySuggested={(pwd) => setNewPassword(pwd)}
              />

              <button type="submit" className="sd-btn px-4 py-2 text-xs font-extrabold">
                Update Password
              </button>

              {passwordFeedback && (
                <div
                  className={`rounded-[12px] p-2.5 text-xs font-semibold ${
                    passwordFeedback.type === "success"
                      ? "bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D]"
                      : "bg-[#FFE4E6] border border-[#FECDD3] text-[#9F1239]"
                  }`}
                >
                  {passwordFeedback.message}
                </div>
              )}
            </form>
          </Card>
        </div>

        {/* Right 6 Columns: Recent Stocks Invested & Trade History */}
        <div className="xl:col-span-6 flex flex-col gap-5">
          <Card>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-[11px] bg-[#042E43] text-[#A3E635] flex items-center justify-center shrink-0">
                  <TrendingUp size={18} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                    Recent Stocks Invested
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] truncate">
                    Active paper equity holdings and recent simulated orders
                  </p>
                </div>
              </div>
              <Link
                to="/portfolio"
                className="text-xs font-bold text-[#0E7490] hover:underline shrink-0"
              >
                Open Portfolio →
              </Link>
            </div>

            {loadingPortfolio && !portfolio ? (
              <Spinner label="Loading recent invested stocks..." />
            ) : !portfolio || portfolio.positions.length === 0 ? (
              <div className="sd-inset-sm p-6 text-center flex flex-col items-center gap-3">
                <Briefcase size={24} className="text-[#0E7490]" aria-hidden="true" />
                <p className="text-sm font-semibold text-[var(--text-secondary)]">
                  No stocks invested yet in your paper portfolio.
                </p>
                <Link to="/portfolio" className="sd-btn-primary px-4 py-2 text-xs">
                  Simulate Your First Paper Investment →
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {portfolio.positions.map((pos) => {
                  const pnlUp = pos.unrealizedPnl > 0;
                  const pnlDown = pos.unrealizedPnl < 0;
                  return (
                    <div
                      key={pos.symbol}
                      className="rounded-[16px] bg-white/85 border border-white p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          selectSymbol(pos.symbol);
                          navigate("/");
                        }}
                        className="flex items-center gap-3 text-left cursor-pointer"
                      >
                        <SymbolAvatar symbol={pos.symbol} size="md" />
                        <div>
                          <div className="text-sm font-extrabold text-[var(--text-primary)]">
                            {pos.symbol}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {pos.sector} • {pos.shares} shares @ {formatINR(pos.avgPrice)}
                          </div>
                        </div>
                      </button>

                      <div className="text-right tabular-num">
                        <div className="text-sm font-extrabold text-[var(--text-primary)]">
                          {formatINR(pos.marketValue, 0)}{" "}
                          <span className="text-xs font-bold text-[#0E7490]">
                            ({pos.weightPct.toFixed(1)}%)
                          </span>
                        </div>
                        <div
                          className={`text-xs font-bold ${
                            pnlUp
                              ? "text-[#15803D]"
                              : pnlDown
                              ? "text-[#BE123C]"
                              : "text-[var(--text-muted)]"
                          }`}
                        >
                          P&amp;L: {pnlUp ? "+" : ""}
                          {formatINR(pos.unrealizedPnl)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                Recent Investment Activity
              </h3>
              <PillBadge tone="lime">{portfolio?.tradesCount ?? 0} Orders</PillBadge>
            </div>

            {!portfolio || portfolio.recentTrades.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Executed BUY and SELL paper orders will appear here with timestamps and execution prices.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {portfolio.recentTrades.slice(0, 10).map((tr, idx) => (
                  <div
                    key={tr._id || idx}
                    className="sd-inset-sm px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <PillBadge
                        tone={tr.action === "BUY" ? "gain" : "loss"}
                        className="text-[10px] py-0.5"
                      >
                        {tr.action}
                      </PillBadge>
                      <div>
                        <div className="font-extrabold text-[var(--text-primary)]">
                          {tr.shares} × {tr.symbol}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {tr.reason || "Paper order"} • @ {formatINR(tr.price)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right tabular-num">
                      <div className="font-extrabold text-[var(--text-primary)]">
                        {formatINR(tr.shares * tr.price, 0)}
                      </div>
                      {tr.executedAt && (
                        <div className="text-[10px] text-[var(--text-muted)]">
                          {new Date(tr.executedAt).toLocaleDateString("en-IN")}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
