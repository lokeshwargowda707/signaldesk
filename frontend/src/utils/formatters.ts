/**
 * Format a numeric value in INR with Indian digit grouping (e.g., ₹1,24,500.50).
 */
export function formatINR(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(value));
  return `₹${formatted}`;
}

/**
 * Format a percentage with explicit +/- sign so direction is never color-only.
 */
export function formatSignedPct(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }
  const num = Number(value);
  const sign = num > 0 ? "+" : num < 0 ? "-" : "";
  return `${sign}${Math.abs(num).toFixed(decimals)}%`;
}

/**
 * Check whether NSE regular equity session (Mon-Fri, 09:15 - 15:30 IST) is currently open.
 */
export function getNseMarketStatus(now: Date = new Date()): {
  isOpen: boolean;
  label: "NSE open" | "NSE closed";
} {
  const istParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekday = istParts.find((p) => p.type === "weekday")?.value || "";
  const hour = Number(istParts.find((p) => p.type === "hour")?.value || 0);
  const minute = Number(istParts.find((p) => p.type === "minute")?.value || 0);
  const totalMinutes = hour * 60 + minute;

  const isWeekday = !["Sat", "Sun"].includes(weekday);
  const inHours = totalMinutes >= 9 * 60 + 15 && totalMinutes <= 15 * 60 + 30;
  const isOpen = isWeekday && inHours;

  return {
    isOpen,
    label: isOpen ? "NSE open" : "NSE closed",
  };
}
