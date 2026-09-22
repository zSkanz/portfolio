/**
 * Number formatting shared by the server render and the client counters.
 * Both sides must agree exactly or React will report a hydration mismatch, so
 * everything here is pure and locale-independent by default.
 */

const UNITS = [
  { value: 1e12, suffix: "T" },
  { value: 1e9, suffix: "B" },
  { value: 1e6, suffix: "M" },
  { value: 1e3, suffix: "K" },
] as const;

/** 73_586_846_374 -> "73.6B". Used for headline stats where space is tight. */
export function compact(n: number): string {
  if (!Number.isFinite(n)) return "0";
  const abs = Math.abs(n);
  for (const { value, suffix } of UNITS) {
    if (abs >= value) {
      const scaled = n / value;
      // One decimal below 100, none above - "9.4B" reads better than "9B",
      // but "155.7M" is noisier than "156M".
      const digits = Math.abs(scaled) >= 100 ? 0 : 1;
      return trimZero(scaled.toFixed(digits)) + suffix;
    }
  }
  return String(Math.round(n));
}

function trimZero(s: string): string {
  return s.endsWith(".0") ? s.slice(0, -2) : s;
}

/** 58_054 -> "58,054". Thousands separators, stable across server and client. */
export function grouped(n: number): string {
  if (!Number.isFinite(n)) return "0";
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Splits a compact string into its numeric and suffix halves for animation. */
export function splitCompact(n: number): { value: number; suffix: string; digits: number } {
  const abs = Math.abs(n);
  for (const { value, suffix } of UNITS) {
    if (abs >= value) {
      const scaled = n / value;
      return { value: scaled, suffix, digits: Math.abs(scaled) >= 100 ? 0 : 1 };
    }
  }
  return { value: n, suffix: "", digits: 0 };
}
