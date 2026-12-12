import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { evaluatePasswordStrength, generateSixDigitOtp } from "../utils/passwordUtils";

export type UserRole = "Retail Investor" | "Equity Analyst" | "Competition Judge";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  bio: string;
  riskAppetite: "Conservative" | "Moderate" | "Aggressive";
  createdAt: string;
  loggedInAt: string;
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  emailVerified: boolean;
  bio: string;
  riskAppetite: "Conservative" | "Moderate" | "Aggressive";
  createdAt: string;
}

interface PendingOtpRecord {
  email: string;
  code: string;
  expiresAt: number;
}

interface AuthContextValue {
  user: AuthUser | null;
  pendingOtp: PendingOtpRecord | null;
  sendEmailOtp: (email: string) => { ok: boolean; code?: string; error?: string };
  verifyEmailOtp: (email: string, code: string) => { ok: boolean; error?: string };
  signIn: (payload: { email: string; password: string }) => { ok: boolean; error?: string };
  signUp: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    otpCode: string;
  }) => { ok: boolean; error?: string };
  updateProfile: (payload: {
    name: string;
    email: string;
    role: UserRole;
    bio: string;
    riskAppetite: "Conservative" | "Moderate" | "Aggressive";
  }) => { ok: boolean; emailChanged?: boolean; error?: string };
  changePassword: (payload: {
    currentPassword: string;
    newPassword: string;
  }) => { ok: boolean; error?: string };
  demoSignIn: () => void;
  signOut: () => void;
}

const SESSION_KEY = "signaldesk_auth_session_v1";
const ACCOUNTS_KEY = "signaldesk_auth_accounts_v1";

const DEFAULT_ACCOUNTS: StoredAccount[] = [
  {
    id: "judge-demo",
    name: "Competition Judge",
    email: "judge@signaldesk.in",
    password: "SignalDesk@2026",
    role: "Competition Judge",
    emailVerified: true,
    bio: "Evaluating NSE multi-agent equity research, risk guardrails, and market shock resilience.",
    riskAppetite: "Moderate",
    createdAt: "2026-12-01T09:15:00.000Z",
  },
  {
    id: "analyst-demo",
    name: "Aarav Mehta",
    email: "analyst@signaldesk.in",
    password: "Analyst#2026",
    role: "Equity Analyst",
    emailVerified: true,
    bio: "Tracking NIFTY 50 large-cap momentum and sectoral alpha.",
    riskAppetite: "Moderate",
    createdAt: "2026-12-01T09:15:00.000Z",
  },
];

function normalizeAccount(acc: Partial<StoredAccount>): StoredAccount {
  return {
    id: acc.id || `usr-${Date.now()}`,
    name: acc.name || "SignalDesk User",
    email: acc.email || "user@signaldesk.in",
    password: acc.password || "SignalDesk@2026",
    role: acc.role || "Retail Investor",
    emailVerified: acc.emailVerified ?? true,
    bio:
      acc.bio ||
      "NSE equity researcher exploring NIFTY 50 fundamentals and risk-managed paper trading.",
    riskAppetite: acc.riskAppetite || "Moderate",
    createdAt: acc.createdAt || new Date().toISOString(),
  };
}

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    const parsed = JSON.parse(raw) as Partial<StoredAccount>[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ACCOUNTS;
    return parsed.map(normalizeAccount);
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

function readSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (!parsed?.email) return null;
    return {
      id: parsed.id || "usr-session",
      name: parsed.name || "SignalDesk User",
      email: parsed.email,
      role: parsed.role || "Retail Investor",
      emailVerified: parsed.emailVerified ?? true,
      bio:
        parsed.bio ||
        "NSE equity researcher exploring NIFTY 50 fundamentals and risk-managed paper trading.",
      riskAppetite: parsed.riskAppetite || "Moderate",
      createdAt: parsed.createdAt || new Date().toISOString(),
      loggedInAt: parsed.loggedInAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readSession());
  const [pendingOtp, setPendingOtp] = useState<PendingOtpRecord | null>(null);

  useEffect(() => {
    readAccounts();
  }, []);

  const persistSession = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const sendEmailOtp = useCallback((email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: "Enter a valid email address before requesting an OTP." };
    }
    const code = generateSixDigitOtp();
    setPendingOtp({
      email: cleanEmail,
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });
    return { ok: true, code };
  }, []);

  const verifyEmailOtp = useCallback(
    (email: string, code: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanCode = code.trim();
      if (!pendingOtp || pendingOtp.email !== cleanEmail) {
        return { ok: false, error: "Request a fresh OTP for this email address first." };
      }
      if (Date.now() > pendingOtp.expiresAt) {
        return { ok: false, error: "OTP expired. Click Send OTP to generate a new 6-digit code." };
      }
      if (pendingOtp.code !== cleanCode) {
        return { ok: false, error: "Incorrect 6-digit OTP code. Please check and retry." };
      }

      setPendingOtp(null);

      if (user && user.email.toLowerCase() === cleanEmail) {
        const accounts = readAccounts().map((acc) =>
          acc.id === user.id || acc.email.toLowerCase() === cleanEmail
            ? { ...acc, emailVerified: true }
            : acc
        );
        writeAccounts(accounts);
        persistSession({ ...user, emailVerified: true });
      }
      return { ok: true };
    },
    [pendingOtp, user, persistSession]
  );

  const signIn = useCallback(
    ({ email, password }: { email: string; password: string }) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, error: "Please enter both email and password." };
      }

      const accounts = readAccounts();
      const matched = accounts.find(
        (acc) =>
          acc.email.toLowerCase() === cleanEmail &&
          (acc.password === password ||
            (cleanEmail === "judge@signaldesk.in" && password === "signaldesk2026"))
      );

      if (!matched) {
        return {
          ok: false,
          error:
            "Invalid email or password. Use judge@signaldesk.in or create a verified account.",
        };
      }

      persistSession({
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role,
        emailVerified: matched.emailVerified,
        bio: matched.bio,
        riskAppetite: matched.riskAppetite,
        createdAt: matched.createdAt,
        loggedInAt: new Date().toISOString(),
      });
      return { ok: true };
    },
    [persistSession]
  );

  const signUp = useCallback(
    ({
      name,
      email,
      password,
      role,
      otpCode,
    }: {
      name: string;
      email: string;
      password: string;
      role: UserRole;
      otpCode: string;
    }) => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName || !cleanEmail) {
        return { ok: false, error: "Full name and email address are required." };
      }

      const strength = evaluatePasswordStrength(password);
      if (!strength.isAcceptable) {
        return {
          ok: false,
          error:
            "Please choose a stronger password (8+ chars with uppercase, lowercase, number, and symbol) or use Suggest Strong Password.",
        };
      }

      const accounts = readAccounts();
      if (accounts.some((acc) => acc.email.toLowerCase() === cleanEmail)) {
        return {
          ok: false,
          error: "An account with this email already exists. Please sign in instead.",
        };
      }

      if (!pendingOtp || pendingOtp.email !== cleanEmail) {
        return { ok: false, error: "Please click Send OTP to verify your email address first." };
      }
      if (Date.now() > pendingOtp.expiresAt) {
        return { ok: false, error: "OTP expired. Request a new 6-digit code." };
      }
      if (pendingOtp.code !== otpCode.trim()) {
        return { ok: false, error: "Invalid 6-digit email OTP code." };
      }

      const nowIso = new Date().toISOString();
      const created: StoredAccount = {
        id: `usr-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        password,
        role,
        emailVerified: true,
        bio: "NSE equity investor using SignalDesk AI forecasts and portfolio risk controls.",
        riskAppetite: "Moderate",
        createdAt: nowIso,
      };
      writeAccounts([...accounts, created]);
      setPendingOtp(null);

      persistSession({
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role,
        emailVerified: true,
        bio: created.bio,
        riskAppetite: created.riskAppetite,
        createdAt: created.createdAt,
        loggedInAt: nowIso,
      });
      return { ok: true };
    },
    [pendingOtp, persistSession]
  );

  const updateProfile = useCallback(
    ({
      name,
      email,
      role,
      bio,
      riskAppetite,
    }: {
      name: string;
      email: string;
      role: UserRole;
      bio: string;
      riskAppetite: "Conservative" | "Moderate" | "Aggressive";
    }) => {
      if (!user) return { ok: false, error: "Not signed in." };
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "Provide a valid full name and email address." };
      }

      const emailChanged = cleanEmail !== user.email.toLowerCase();
      const nextVerified = emailChanged ? false : user.emailVerified;

      const accounts = readAccounts().map((acc) =>
        acc.id === user.id || acc.email.toLowerCase() === user.email.toLowerCase()
          ? {
              ...acc,
              name: cleanName,
              email: cleanEmail,
              role,
              bio: bio.trim(),
              riskAppetite,
              emailVerified: nextVerified,
            }
          : acc
      );
      writeAccounts(accounts);
      persistSession({
        ...user,
        name: cleanName,
        email: cleanEmail,
        role,
        bio: bio.trim(),
        riskAppetite,
        emailVerified: nextVerified,
      });
      return { ok: true, emailChanged };
    },
    [user, persistSession]
  );

  const changePassword = useCallback(
    ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => {
      if (!user) return { ok: false, error: "Not signed in." };
      const accounts = readAccounts();
      const target = accounts.find(
        (a) => a.id === user.id || a.email.toLowerCase() === user.email.toLowerCase()
      );
      if (!target) {
        return { ok: false, error: "Account record not found." };
      }
      if (target.password !== currentPassword) {
        return { ok: false, error: "Current password is incorrect." };
      }
      const strength = evaluatePasswordStrength(newPassword);
      if (!strength.isAcceptable) {
        return {
          ok: false,
          error:
            "New password is too weak. Use 8+ chars with uppercase, lowercase, number, and symbol.",
        };
      }
      const updated = accounts.map((a) =>
        a.id === target.id ? { ...a, password: newPassword } : a
      );
      writeAccounts(updated);
      return { ok: true };
    },
    [user]
  );

  const demoSignIn = useCallback(() => {
    const judge = DEFAULT_ACCOUNTS[0];
    persistSession({
      id: judge.id,
      name: judge.name,
      email: judge.email,
      role: judge.role,
      emailVerified: true,
      bio: judge.bio,
      riskAppetite: judge.riskAppetite,
      createdAt: judge.createdAt,
      loggedInAt: new Date().toISOString(),
    });
  }, [persistSession]);

  const signOut = useCallback(() => {
    setPendingOtp(null);
    persistSession(null);
  }, [persistSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      pendingOtp,
      sendEmailOtp,
      verifyEmailOtp,
      signIn,
      signUp,
      updateProfile,
      changePassword,
      demoSignIn,
      signOut,
    }),
    [
      user,
      pendingOtp,
      sendEmailOtp,
      verifyEmailOtp,
      signIn,
      signUp,
      updateProfile,
      changePassword,
      demoSignIn,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
