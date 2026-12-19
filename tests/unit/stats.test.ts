import { describe, expect, it } from "vitest";
import {
  BenchmarkResultSchema,
  DEFAULT_DEMO_SEED,
  SCHEMA_VERSION,
  aggregateSuite,
  checkUnderpowered,
  classifyPareto,
  generateSyntheticSuite,
  mcnemarTest,
  mulberry32,
  pairedBootstrap,
  passAtK,
  passPowK,
  wilcoxonPratt,
  wilsonInterval,
} from "@swarmbench/core";

describe("mulberry32 PRNG", () => {
  it("produces deterministic values in [0, 1) for identical seeds", () => {
    const a = mulberry32(DEFAULT_DEMO_SEED);
    const b = mulberry32(DEFAULT_DEMO_SEED);
    const seqA = Array.from({ length: 16 }, () => a());
    const seqB = Array.from({ length: 16 }, () => b());

    expect(seqA).toEqual(seqB);
    for (const value of seqA) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("diverges for different seeds", () => {
    const a = mulberry32(1);
    const b = mulberry32(2);
    const seqA = Array.from({ length: 8 }, () => a());
    const seqB = Array.from({ length: 8 }, () => b());
    expect(seqA).not.toEqual(seqB);
  });
});

describe("wilsonInterval (95% Wilson score CI)", () => {
  it("returns null when n === 0", () => {
    expect(wilsonInterval(0, 0)).toBeNull();
  });

  it("matches exact formula for k=0, n=10", () => {
    const ci = wilsonInterval(0, 10);
    expect(ci).not.toBeNull();
    // z^2 / (10 + z^2) = 3.841458820694124 / 13.841458820694124
    expect(ci!.estimate).toBe(0);
    expect(ci!.lower).toBe(0);
    expect(ci!.upper).toBeCloseTo(0.2775328, 5);
    expect(ci!.confidence).toBe(0.95);
    expect(ci!.n).toBe(10);
    expect(ci!.k).toBe(0);
  });

  it("matches exact formula for k=10, n=10", () => {
    const ci = wilsonInterval(10, 10);
    expect(ci).not.toBeNull();
    // 10 / (10 + z^2)
    expect(ci!.estimate).toBe(1);
    expect(ci!.lower).toBeCloseTo(0.7224672, 5);
    expect(ci!.upper).toBe(1);
  });

  it("is symmetric around 0.5 for k=5, n=10", () => {
    const ci = wilsonInterval(5, 10);
    expect(ci).not.toBeNull();
    expect(ci!.estimate).toBe(0.5);
    expect(ci!.lower).toBeCloseTo(0.2365931, 4);
    expect(ci!.upper).toBeCloseTo(0.7634069, 4);
    expect(0.5 - ci!.lower).toBeCloseTo(ci!.upper - 0.5, 10);
  });

  it("matches textbook values for k=32, n=45", () => {
    const ci = wilsonInterval(32, 45);
    expect(ci).not.toBeNull();
    expect(ci!.estimate).toBeCloseTo(32 / 45, 10);
    expect(ci!.lower).toBeCloseTo(0.5663, 3);
    expect(ci!.upper).toBeCloseTo(0.8227, 3);
  });

  it("throws RangeError for unsupported custom z when confidence is literal 0.95", () => {
    expect(() => wilsonInterval(5, 10, 1.645)).toThrow(RangeError);
  });
});

describe("mcnemarTest (exact binomial & Lancaster mid-p)", () => {
  it("returns exactP=1 and midP=1 when b=0, c=0", () => {
    const res = mcnemarTest(10, 0, 0, 5);
    expect(res.concordantPass).toBe(10);
    expect(res.singleOnlyPass).toBe(0);
    expect(res.multiOnlyPass).toBe(0);
    expect(res.concordantFail).toBe(5);
    expect(res.discordantPairs).toBe(0);
    expect(res.exactP).toBe(1);
    expect(res.midP).toBe(1);
    expect(res.method).toBe("exact-binomial");
  });

  it("matches Fagerland et al. (2013) hand calculation for b=1, c=5", () => {
    // 2 * (C(6,0) + C(6,1)) / 64 = 14/64 = 0.21875; midP = 14/64 - 6/64 = 8/64 = 0.125
    const res = mcnemarTest(4, 1, 5, 3);
    expect(res.discordantPairs).toBe(6);
    expect(res.exactP).toBeCloseTo(14 / 64, 10);
    expect(res.midP).toBeCloseTo(8 / 64, 10);
  });

  it("matches Fagerland et al. (2013) hand calculation for b=0, c=10", () => {
    const res = mcnemarTest(2, 0, 10, 1);
    expect(res.discordantPairs).toBe(10);
    expect(res.exactP).toBeCloseTo(2 / 1024, 12);
    expect(res.midP).toBeCloseTo(1 / 1024, 12);
  });

  it("handles tie b=3, c=3 using midP = 1 - 0.5 * pmf(b)", () => {
    // C(6,3)/64 = 20/64; exactP = 1; midP = 1 - 0.5*(20/64) = 54/64 = 0.84375
    const res = mcnemarTest(0, 3, 3, 0);
    expect(res.discordantPairs).toBe(6);
    expect(res.exactP).toBe(1);
    expect(res.midP).toBeCloseTo(1 - 0.5 * (20 / 64), 10);
  });

  it("is symmetric when swapping b and c", () => {
    const ab = mcnemarTest(5, 1, 5, 2);
    const ba = mcnemarTest(5, 5, 1, 2);
    expect(ab.exactP).toBeCloseTo(ba.exactP, 12);
    expect(ab.midP).toBeCloseTo(ba.midP, 12);
    expect(ab.discordantPairs).toBe(ba.discordantPairs);
  });

  it("computes large discordant counts b=100, c=140 without overflow or NaN", () => {
    const res = mcnemarTest(50, 100, 140, 30);
    expect(res.discordantPairs).toBe(240);
    expect(Number.isFinite(res.exactP)).toBe(true);
    expect(Number.isFinite(res.midP)).toBe(true);
    expect(Number.isNaN(res.exactP)).toBe(false);
    expect(Number.isNaN(res.midP)).toBe(false);
    expect(res.midP).toBeGreaterThan(0.005);
    expect(res.midP).toBeLessThanOrEqual(res.exactP);
    expect(res.exactP).toBeLessThan(0.02);
  });
});

describe("wilcoxonPratt (Pratt zero handling)", () => {
  it("returns null for an empty array", () => {
    expect(wilcoxonPratt([])).toBeNull();
  });

  it("handles all-zero differences cleanly", () => {
    const res = wilcoxonPratt([0, 0, 0]);
    expect(res).not.toBeNull();
    expect(res!.nTotal).toBe(3);
    expect(res!.nEffective).toBe(0);
    expect(res!.wPlus).toBe(0);
    expect(res!.wMinus).toBe(0);
    expect(res!.statistic).toBe(0);
    expect(res!.pValue).toBe(1);
    expect(res!.zeroHandling).toBe("pratt");
  });

  it("ranks zeros together before dropping them under Pratt method: [0, 0, 1, 2, 3]", () => {
    // Ranks of |d|: [1.5, 1.5, 3, 4, 5]; dropping zeros leaves W+ = 3+4+5 = 12, W- = 0
    const res = wilcoxonPratt([0, 0, 1, 2, 3]);
    expect(res).not.toBeNull();
    expect(res!.nTotal).toBe(5);
    expect(res!.nEffective).toBe(3);
    expect(res!.wPlus).toBe(12);
    expect(res!.wMinus).toBe(0);
    expect(res!.statistic).toBe(0);
    expect(res!.method).toBe("exact-permutation");
    expect(res!.zeroHandling).toBe("pratt");
    expect(res!.pValue).toBeGreaterThan(0);
    expect(res!.pValue).toBeLessThanOrEqual(1);
  });

  it("uses average ranks for ties: [1, 1, 2, 2]", () => {
    // Ranks: [1.5, 1.5, 3.5, 3.5]; W+ = 10, W- = 0; two-sided exact p = 2/16 = 0.125
    const res = wilcoxonPratt([1, 1, 2, 2]);
    expect(res).not.toBeNull();
    expect(res!.nTotal).toBe(4);
    expect(res!.nEffective).toBe(4);
    expect(res!.wPlus).toBe(10);
    expect(res!.wMinus).toBe(0);
    expect(res!.statistic).toBe(0);
    expect(res!.pValue).toBeCloseTo(0.125, 10);
    expect(res!.method).toBe("exact-permutation");
  });

  it("switches to tie-corrected normal approximation for nEffective = 25", () => {
    const diffs = Array.from({ length: 25 }, (_, i) => i + 1);
    const res = wilcoxonPratt(diffs);
    expect(res).not.toBeNull();
    expect(res!.nEffective).toBe(25);
    expect(res!.method).toBe("normal-approx");
    expect(Number.isFinite(res!.pValue)).toBe(true);
    expect(res!.pValue).toBeGreaterThan(0);
    expect(res!.pValue).toBeLessThan(0.001);
  });

  it("keeps exact permutation at boundary nEffective = 20", () => {
    const diffs = Array.from({ length: 20 }, (_, i) => (i % 2 === 0 ? i + 1 : -(i + 1)));
    const res = wilcoxonPratt(diffs);
    expect(res).not.toBeNull();
    expect(res!.nEffective).toBe(20);
    expect(res!.method).toBe("exact-permutation");
    expect(Number.isFinite(res!.pValue)).toBe(true);
    expect(res!.pValue).toBeGreaterThan(0);
    expect(res!.pValue).toBeLessThanOrEqual(1);
  });
});

describe("pairedBootstrap (task vs repo-cluster)", () => {
  const uniqueRepoPairs = Array.from({ length: 12 }, (_, i) => ({
    repoId: `repo-${i}`,
    baseline: 0,
    comparator: Number((((i * 37) % 19) / 10 - 0.9).toFixed(3)),
  }));

  const clusteredPairs = Array.from({ length: 12 }, (_, i) => ({
    repoId: `repo-${i % 3}`,
    baseline: 0,
    comparator: i < 4 ? 1 : i < 8 ? -0.5 : 0.25,
  }));

  it("returns bit-identical intervals for identical seeds and differs for distinct seeds", () => {
    const a = pairedBootstrap(uniqueRepoPairs, { seed: 42, iterations: 2000 });
    const b = pairedBootstrap(uniqueRepoPairs, { seed: 42, iterations: 2000 });
    const c = pairedBootstrap(uniqueRepoPairs, { seed: 99, iterations: 2000 });

    expect(a).toEqual(b);
    expect(a.lower).toBeLessThanOrEqual(a.estimate);
    expect(a.estimate).toBeLessThanOrEqual(a.upper);
    expect(a.confidence).toBe(0.95);
    expect(c.lower !== a.lower || c.upper !== a.upper).toBe(true);
  });

  it("detects task-level bootstrap when all repoIds are unique", () => {
    const res = pairedBootstrap(uniqueRepoPairs, { seed: 123, iterations: 1000 });
    expect(res.bootstrapUnit).toBe("task");
    expect(res.clusterCount).toBe(12);
  });

  it("detects repo-cluster bootstrap when duplicate repoIds exist", () => {
    const res = pairedBootstrap(clusteredPairs, { seed: 123, iterations: 1000 });
    expect(res.bootstrapUnit).toBe("repo-cluster");
    expect(res.clusterCount).toBe(3);
    expect(res.lower).toBeLessThanOrEqual(res.estimate);
    expect(res.estimate).toBeLessThanOrEqual(res.upper);
  });
});

describe("passAtK and passPowK", () => {
  it("matches exact combinatorial formulas for n=5, c=3, k=2", () => {
    // pass@2 = 1 - C(2,2)/C(5,2) = 1 - 1/10 = 0.9
    // pass^2 = C(3,2)/C(5,2) = 3/10 = 0.3
    expect(passAtK(5, 3, 2)).toBeCloseTo(0.9, 12);
    expect(passPowK(5, 3, 2)).toBeCloseTo(0.3, 12);
  });

  it("returns null when n < k", () => {
    expect(passAtK(2, 1, 3)).toBeNull();
    expect(passPowK(2, 1, 3)).toBeNull();
  });

  it("handles boundary counts c=0 and c=n", () => {
    expect(passAtK(5, 0, 2)).toBe(0);
    expect(passPowK(5, 0, 2)).toBe(0);
    expect(passAtK(5, 5, 2)).toBe(1);
    expect(passPowK(5, 5, 2)).toBe(1);
  });

  it("avoids factorial overflow for large n=1000, c=500, k=50", () => {
    const atK = passAtK(1000, 500, 50);
    const powK = passPowK(1000, 500, 50);
    expect(atK).not.toBeNull();
    expect(powK).not.toBeNull();
    expect(Number.isFinite(atK!)).toBe(true);
    expect(Number.isFinite(powK!)).toBe(true);
    expect(atK!).toBeGreaterThan(0.999999);
    expect(atK!).toBeLessThanOrEqual(1);
    expect(powK!).toBeGreaterThanOrEqual(0);
    expect(powK!).toBeLessThan(1e-12);
  });
});

describe("checkUnderpowered and classifyPareto", () => {
  it("flags n_lt_20 and discordant_lt_10 accurately", () => {
    const both = checkUnderpowered(15, 9);
    expect(both.underpowered).toBe(true);
    expect(both.reasons).toContain("n_lt_20");
    expect(both.reasons).toContain("discordant_lt_10");

    const nOnly = checkUnderpowered(19, 10);
    expect(nOnly.underpowered).toBe(true);
    expect(nOnly.reasons).toEqual(["n_lt_20"]);

    const dOnly = checkUnderpowered(20, 9);
    expect(dOnly.underpowered).toBe(true);
    expect(dOnly.reasons).toEqual(["discordant_lt_10"]);

    const adequate = checkUnderpowered(20, 10);
    expect(adequate.underpowered).toBe(false);
    expect(adequate.reasons).toEqual([]);
  });

  it("classifies all five Pareto dominance tags", () => {
    const ciClearPositive = {
      estimate: 0.15,
      lower: 0.05,
      upper: 0.25,
      confidence: 0.95 as const,
      iterations: 1000,
      seed: 1,
      bootstrapUnit: "task" as const,
      clusterCount: 25,
    };
    const ciClearNegative = { ...ciClearPositive, estimate: -0.2, lower: -0.35, upper: -0.05 };
    const ciCrossing = { ...ciClearPositive, estimate: 0.04, lower: -0.08, upper: 0.16 };

    expect(
      classifyPareto({
        passRateDelta: 0.15,
        passRateDeltaCI: ciClearPositive,
        costMultiplier: 0.9,
        wallClockSpeedup: 1 / 0.75,
        underpowered: false,
      }),
    ).toBe("multi-dominates");

    expect(
      classifyPareto({
        passRateDelta: -0.2,
        passRateDeltaCI: ciClearNegative,
        costMultiplier: 1.8,
        wallClockSpeedup: 1 / 1.4,
        underpowered: false,
      }),
    ).toBe("single-dominates");

    expect(
      classifyPareto({
        passRateDelta: 0.12,
        passRateDeltaCI: ciClearPositive,
        costMultiplier: 2.1,
        wallClockSpeedup: 1 / 0.65,
        underpowered: false,
      }),
    ).toBe("trade-off");

    expect(
      classifyPareto({
        passRateDelta: 0.002,
        passRateDeltaCI: ciCrossing,
        costMultiplier: 1.02,
        wallClockSpeedup: 1 / 1.01,
        underpowered: false,
      }),
    ).toBe("tied");

    expect(
      classifyPareto({
        passRateDelta: 0.04,
        passRateDeltaCI: ciCrossing,
        costMultiplier: 1.15,
        wallClockSpeedup: 0.95,
        underpowered: true,
      }),
    ).toBe("inconclusive");
  });
});

describe("generateSyntheticSuite invariants", () => {
  it("validates against BenchmarkResultSchema and is deterministic", () => {
    const runA = generateSyntheticSuite({ seed: DEFAULT_DEMO_SEED });
    const runB = generateSyntheticSuite({ seed: DEFAULT_DEMO_SEED });

    const parsed = BenchmarkResultSchema.parse(runA);
    expect(parsed.schemaVersion).toBe(SCHEMA_VERSION);
    expect(runA).toEqual(runB);
  });

  it("produces exact target pass counts, provenance flags, and underpowered warning", () => {
    const suite = generateSyntheticSuite({ seed: DEFAULT_DEMO_SEED });
    expect(suite.provenance).toBe("synthetic");
    expect(suite.syntheticNotice).not.toBeNull();
    expect(suite.syntheticNotice!.isSynthetic).toBe(true);
    expect(suite.aggregates.underpowered).toBe(true);
    expect(suite.aggregates.totalTasks).toBe(15);
    expect(suite.aggregates.repoClusterCount).toBe(4);
    expect(suite.trials).toHaveLength(135);

    const byId = new Map(suite.aggregates.byConfig.map((c) => [c.configId, c]));
    expect(byId.get("single-agent")?.resolvedTrials).toBe(32);
    expect(byId.get("single-agent")?.totalTrials).toBe(45);
    expect(byId.get("multi-agent-2")?.resolvedTrials).toBe(29);
    expect(byId.get("multi-agent-2")?.totalTrials).toBe(45);
    expect(byId.get("multi-agent-3")?.resolvedTrials).toBe(23);
    expect(byId.get("multi-agent-3")?.totalTrials).toBe(45);
  });

  it("excludes all synthetic trials when aggregateSuite runs with empiricalOnly: true", () => {
    const suite = generateSyntheticSuite({ seed: DEFAULT_DEMO_SEED });
    const empirical = aggregateSuite(
      {
        configs: suite.configs,
        tasks: suite.tasks,
        trials: suite.trials,
        baselineConfigId: suite.suite.baselineConfigId,
        seed: suite.manifest.seed,
        bootstrapIterations: suite.manifest.bootstrapIterations,
      },
      { empiricalOnly: true },
    );

    expect(empirical.empiricalOnly).toBe(true);
    expect(empirical.includesSynthetic).toBe(false);
    expect(empirical.totalTasks).toBe(0);
    for (const cfg of empirical.byConfig) {
      expect(cfg.resolvedTrials).toBe(0);
      expect(cfg.totalTrials).toBe(0);
    }
  });
});
