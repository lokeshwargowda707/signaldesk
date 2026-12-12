export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too Weak" | "Weak" | "Fair" | "Strong" | "Very Strong";
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
  isAcceptable: boolean;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 10,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  let score: 0 | 1 | 2 | 3 | 4 = 0;
  let label: PasswordStrengthResult["label"] = "Too Weak";

  if (password.length >= 8 && passedCount >= 5) {
    score = 4;
    label = "Very Strong";
  } else if (password.length >= 8 && passedCount >= 4) {
    score = 3;
    label = "Strong";
  } else if (password.length >= 6 && passedCount >= 3) {
    score = 2;
    label = "Fair";
  } else if (password.length > 0) {
    score = 1;
    label = "Weak";
  }

  const isAcceptable =
    password.length >= 8 &&
    checks.hasUpper &&
    checks.hasLower &&
    checks.hasNumber &&
    checks.hasSymbol;

  return { score, label, checks, isAcceptable };
}

export function generateStrongPassword(length = 14): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const nums = "23456789";
  const syms = "!@#$%^&*";
  const all = upper + lower + nums + syms;

  const pick = (pool: string) => pool[Math.floor(Math.random() * pool.length)];
  const chars = [pick(upper), pick(lower), pick(nums), pick(syms)];
  while (chars.length < length) {
    chars.push(pick(all));
  }

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export function generateSixDigitOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}
