import type { McNemarResult } from "../schema/index.js";
import { binomPmfHalf } from "./math.js";

/**
 * Exact conditional McNemar test + Lancaster mid-p (Fagerland et al., 2013).
 * @param a concordant pass (both pass)
 * @param b single-only pass (baseline pass, comparator fail)
 * @param c multi-only pass (baseline fail, comparator pass)
 * @param d concordant fail (both fail)
 */
export function mcnemarTest(a: number, b: number, c: number, d: number): McNemarResult {
  const nd = b + c;
  if (nd === 0) {
    return {
      concordantPass: a,
      singleOnlyPass: b,
      multiOnlyPass: c,
      concordantFail: d,
      discordantPairs: 0,
      exactP: 1,
      midP: 1,
      method: "exact-binomial",
    };
  }

  const k = Math.min(b, c);
  const edgePmf = binomPmfHalf(k, nd);

  if (b === c) {
    return {
      concordantPass: a,
      singleOnlyPass: b,
      multiOnlyPass: c,
      concordantFail: d,
      discordantPairs: nd,
      exactP: 1,
      midP: Math.min(1, Math.max(0, 1 - 0.5 * edgePmf)),
      method: "exact-binomial",
    };
  }

  let tail = 0;
  for (let i = 0; i <= k; i += 1) {
    tail += binomPmfHalf(i, nd);
  }
  const exactP = Math.min(1, Math.max(0, 2 * tail));
  const midP = Math.min(1, Math.max(0, exactP - edgePmf));

  return {
    concordantPass: a,
    singleOnlyPass: b,
    multiOnlyPass: c,
    concordantFail: d,
    discordantPairs: nd,
    exactP,
    midP,
    method: "exact-binomial",
  };
}
