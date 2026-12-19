/**
 * Exact number formatting helpers per docs/DESIGN_SYSTEM.md Section 3.
 * Uses Unicode minus (\u2212) for negative signs and NEVER formats unknown/null
 * costs as "$0.00".
 */

const MINUS = "\u2212";

export function formatPct(ratio: number | null, decimals = 1): string {
  if (ratio === null || !Number.isFinite(ratio)) return "N/A";
  const pct = ratio * 100;
  const fixed = Math.abs(pct).toFixed(decimals);
  return pct < 0 && fixed !== (0).toFixed(decimals) ? `${MINUS}${fixed}%` : `${fixed}%`;
}

export function formatWilsonBracket(lower: number, upper: number, decimals = 1): string {
  return `[${(lower * 100).toFixed(decimals)}, ${(upper * 100).toFixed(decimals)}]`;
}

export function formatDeltaPp(deltaRatio: number | null, decimals = 1): string {
  if (deltaRatio === null || !Number.isFinite(deltaRatio)) return "—";
  const pp = deltaRatio * 100;
  const abs = Math.abs(pp).toFixed(decimals);
  if (abs === (0).toFixed(decimals)) return `0.${"0".repeat(decimals)} pp`;
  return pp > 0 ? `+${abs} pp` : `${MINUS}${abs} pp`;
}

export function formatDeltaSignedInt(singleOnly: number, multiOnly: number): string {
  return `+${multiOnly} / ${MINUS}${singleOnly}`;
}

export function formatPValue(p: number | null): string {
  if (p === null || !Number.isFinite(p)) return "N/A";
  if (p < 0.001) return "p < 0.001";
  return `p = ${p.toFixed(3)}`;
}

export function formatPValueBare(p: number | null): string {
  if (p === null || !Number.isFinite(p)) return "N/A";
  if (p < 0.001) return "< 0.001";
  return p.toFixed(3);
}

export function formatMultiplier(mult: number | null, decimals = 2): string {
  if (mult === null || !Number.isFinite(mult)) return "N/A";
  return `${mult.toFixed(decimals)}×`;
}

export function formatUsd(usd: number | null, decimals = 2): string {
  if (usd === null || !Number.isFinite(usd)) return "N/A";
  if (usd > 0 && usd < 0.01) return `$${usd.toFixed(4)}`;
  return `$${usd.toFixed(decimals)}`;
}

export function formatDurationMs(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return "N/A";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const sec = ms / 1000;
  if (sec < 60) return `${sec.toFixed(1)} s`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}m ${rem.toFixed(0)}s`;
}

export function formatTokens(count: number | null): string {
  if (count === null || !Number.isFinite(count)) return "N/A";
  return Math.round(count).toLocaleString("en-US");
}

export function formatTokensCompact(count: number | null): string {
  if (count === null || !Number.isFinite(count)) return "N/A";
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(2)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(Math.round(count));
}

export function formatShortHash(hash: string | null | undefined, length = 12): string {
  if (!hash) return "N/A";
  return hash.length > length ? `${hash.slice(0, length)}…` : hash;
}

export function formatRatioPct(numerator: number, denominator: number, decimals = 1): string {
  if (denominator <= 0) return "0.0%";
  return formatPct(numerator / denominator, decimals);
}

/**
 * Generates clean, evenly spaced axis ticks (1 / 2 / 5 * 10^n) so large
 * multipliers never crowd SVG axes.
 */
export function computeNiceTicks(min: number, max: number, targetCount = 6): number[] {
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0) return [Number(min.toFixed(1))];
  const roughStep = span / Math.max(2, targetCount);
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = niceNorm * mag;
  const start = Math.ceil(min / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 1e-6; v += step) {
    ticks.push(Number(v.toFixed(4)));
  }
  // Always ensure 1.0 reference tick is included if inside range and not already near a tick
  if (min <= 1 && max >= 1 && !ticks.some((t) => Math.abs(t - 1) < step * 0.25)) {
    ticks.push(1);
    ticks.sort((a, b) => a - b);
  }
  return ticks;
}

export function formatAxisMultiplier(value: number): string {
  const rounded1 = Number(value.toFixed(1));
  if (Math.abs(value - rounded1) < 1e-4) {
    return `${rounded1.toFixed(1)}×`;
  }
  return `${Number(value.toFixed(2))}×`;
}
