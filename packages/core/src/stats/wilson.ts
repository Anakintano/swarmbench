import type { WilsonInterval } from "../schema/index.js";

const DEFAULT_Z_95 = 1.959963984540054;

/** Wilson score confidence interval (never Wald). Returns null when n === 0. */
export function wilsonInterval(
  k: number,
  n: number,
  z: number = DEFAULT_Z_95,
): WilsonInterval | null {
  if (z !== DEFAULT_Z_95) {
    throw new RangeError(
      `wilsonInterval only supports 95% confidence (z=${DEFAULT_Z_95}); received z=${z}`,
    );
  }
  if (!Number.isFinite(n) || n <= 0) {
    return null;
  }
  const clampedK = Math.min(Math.max(0, k), n);
  const pHat = clampedK / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (pHat + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((pHat * (1 - pHat)) / n + z2 / (4 * n * n))) / denom;
  return {
    estimate: pHat,
    lower: clampedK === 0 ? 0 : Math.max(0, Math.min(1, center - half)),
    upper: clampedK === n ? 1 : Math.max(0, Math.min(1, center + half)),
    confidence: 0.95,
    n,
    k: clampedK,
  };
}
