import type { WilcoxonResult } from "../schema/index.js";
import { normalCdf } from "./math.js";

interface RankedDiff {
  diff: number;
  absDiff: number;
  rank: number;
}

/**
 * Wilcoxon signed-rank test with Pratt zero handling.
 * - Ranks ALL |d_i| including zeros (average ranks for ties), then excludes zero ranks from W+/W-.
 * - nEffective <= 16: exact 2^n sign-permutation enumeration.
 * - 17 <= nEffective <= 20: exact integer DP table on doubled ranks.
 * - nEffective > 20: tie-corrected normal approximation with 0.5 continuity correction.
 */
export function wilcoxonPratt(diffs: readonly number[]): WilcoxonResult | null {
  const nTotal = diffs.length;
  if (nTotal === 0) {
    return null;
  }

  const items: RankedDiff[] = diffs.map((d) => ({
    diff: d,
    absDiff: Math.abs(d),
    rank: 0,
  }));
  items.sort((a, b) => a.absDiff - b.absDiff);

  // Average 1-based ranks across tied |d_i| groups (including zeros per Pratt).
  let i = 0;
  while (i < items.length) {
    let j = i + 1;
    const baseAbs = items[i]?.absDiff ?? 0;
    while (j < items.length && (items[j]?.absDiff ?? 0) === baseAbs) {
      j += 1;
    }
    const avgRank = (i + 1 + j) / 2;
    for (let k = i; k < j; k += 1) {
      const target = items[k];
      if (target) {
        target.rank = avgRank;
      }
    }
    i = j;
  }

  const nonZero = items.filter((item) => item.diff !== 0);
  const nEffective = nonZero.length;

  let wPlus = 0;
  let wMinus = 0;
  for (const item of nonZero) {
    if (item.diff > 0) {
      wPlus += item.rank;
    } else {
      wMinus += item.rank;
    }
  }
  const statistic = Math.min(wPlus, wMinus);

  if (nEffective === 0) {
    return {
      nTotal,
      nEffective: 0,
      wPlus: 0,
      wMinus: 0,
      statistic: 0,
      pValue: 1,
      method: "exact-permutation",
      zeroHandling: "pratt",
    };
  }

  if (nEffective <= 16) {
    const ranks2 = nonZero.map((item) => Math.round(item.rank * 2));
    const total2 = ranks2.reduce((acc, r) => acc + r, 0);
    const stat2 = Math.round(statistic * 2);
    const upper2 = total2 - stat2;
    const totalPerms = 1 << nEffective;
    let extreme = 0;

    for (let mask = 0; mask < totalPerms; mask += 1) {
      let sum2 = 0;
      for (let bit = 0; bit < nEffective; bit += 1) {
        if ((mask & (1 << bit)) !== 0) {
          sum2 += ranks2[bit] ?? 0;
        }
      }
      if (sum2 <= stat2 || sum2 >= upper2) {
        extreme += 1;
      }
    }
    return {
      nTotal,
      nEffective,
      wPlus,
      wMinus,
      statistic,
      pValue: Math.min(1, extreme / totalPerms),
      method: "exact-permutation",
      zeroHandling: "pratt",
    };
  }

  if (nEffective <= 20) {
    const ranks2 = nonZero.map((item) => Math.round(item.rank * 2));
    const total2 = ranks2.reduce((acc, r) => acc + r, 0);
    const stat2 = Math.round(statistic * 2);
    const upper2 = total2 - stat2;
    const dp = new Float64Array(total2 + 1);
    dp[0] = 1;
    let currentMax = 0;
    for (const r2 of ranks2) {
      for (let s = currentMax; s >= 0; s -= 1) {
        const count = dp[s] ?? 0;
        if (count > 0) {
          dp[s + r2] = (dp[s + r2] ?? 0) + count;
        }
      }
      currentMax += r2;
    }
    let extreme = 0;
    for (let s = 0; s <= total2; s += 1) {
      if (s <= stat2 || s >= upper2) {
        extreme += dp[s] ?? 0;
      }
    }
    return {
      nTotal,
      nEffective,
      wPlus,
      wMinus,
      statistic,
      pValue: Math.min(1, extreme / 2 ** nEffective),
      method: "exact-permutation",
      zeroHandling: "pratt",
    };
  }

  // Exact conditional sign-permutation mean & variance under H0:
  // Equals Pratt's tie-corrected formula n(n+1)(2n+1)/24 - n0(n0+1)(2n0+1)/24 - sum(t^3 - t)/48.
  let sumR = 0;
  let sumR2 = 0;
  for (const item of nonZero) {
    sumR += item.rank;
    sumR2 += item.rank * item.rank;
  }
  const mu = 0.5 * sumR;
  const variance = 0.25 * sumR2;
  if (variance <= 0) {
    return {
      nTotal,
      nEffective,
      wPlus,
      wMinus,
      statistic,
      pValue: 1,
      method: "normal-approx",
      zeroHandling: "pratt",
    };
  }
  const absDev = Math.abs(wPlus - mu);
  const z = (absDev - 0.5) / Math.sqrt(variance);
  const pValue = z <= 0 ? 1 : Math.min(1, Math.max(0, 2 * (1 - normalCdf(z))));
  return {
    nTotal,
    nEffective,
    wPlus,
    wMinus,
    statistic,
    pValue,
    method: "normal-approx",
    zeroHandling: "pratt",
  };
}
