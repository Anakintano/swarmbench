import type { BootstrapInterval } from "../schema/index.js";
import { mulberry32 } from "./prng.js";

export interface BootstrapPair {
  repoId: string;
  baseline: number;
  comparator: number;
}

export interface PairedBootstrapOptions {
  iterations?: number | undefined;
  seed: number;
}

function linearQuantile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) {
    return 0;
  }
  if (sorted.length === 1) {
    return sorted[0] ?? 0;
  }
  const idx = p * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  const loVal = sorted[lo] ?? 0;
  const hiVal = sorted[hi] ?? loVal;
  return loVal + (idx - lo) * (hiVal - loVal);
}

/**
 * Paired & repo-cluster bootstrap percentile 95% CI for mean(comparator - baseline).
 * Uses repo-cluster resampling whenever unique repoId count < pairs.length (Miller, arXiv:2411.00640).
 */
export function pairedBootstrap(
  pairs: readonly BootstrapPair[],
  opts: PairedBootstrapOptions,
): BootstrapInterval | null {
  const n = pairs.length;
  if (n === 0) {
    return null;
  }

  const iterations = Math.max(1, Math.floor(opts.iterations ?? 10_000));
  const seed = opts.seed >>> 0;
  const rng = mulberry32(seed);

  let totalDelta = 0;
  const clusterMap = new Map<string, { sumDelta: number; count: number }>();
  for (const pair of pairs) {
    const delta = pair.comparator - pair.baseline;
    totalDelta += delta;
    const prev = clusterMap.get(pair.repoId);
    if (prev) {
      prev.sumDelta += delta;
      prev.count += 1;
    } else {
      clusterMap.set(pair.repoId, { sumDelta: delta, count: 1 });
    }
  }

  const estimate = totalDelta / n;
  const useCluster = clusterMap.size < n;
  const samples = new Array<number>(iterations);

  if (useCluster) {
    const clusters = Array.from(clusterMap.values());
    const cLen = clusters.length;
    for (let b = 0; b < iterations; b += 1) {
      let sumD = 0;
      let count = 0;
      for (let i = 0; i < cLen; i += 1) {
        const picked = clusters[Math.floor(rng() * cLen)];
        if (picked) {
          sumD += picked.sumDelta;
          count += picked.count;
        }
      }
      samples[b] = count > 0 ? sumD / count : 0;
    }
  } else {
    const deltas = pairs.map((p) => p.comparator - p.baseline);
    for (let b = 0; b < iterations; b += 1) {
      let sumD = 0;
      for (let i = 0; i < n; i += 1) {
        sumD += deltas[Math.floor(rng() * n)] ?? 0;
      }
      samples[b] = sumD / n;
    }
  }

  samples.sort((a, b) => a - b);
  return {
    estimate,
    lower: linearQuantile(samples, 0.025),
    upper: linearQuantile(samples, 0.975),
    confidence: 0.95,
    iterations,
    seed,
    bootstrapUnit: useCluster ? "repo-cluster" : "task",
    clusterCount: useCluster ? clusterMap.size : n,
  };
}
