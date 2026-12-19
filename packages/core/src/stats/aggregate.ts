import {
  CouplingTagValues,
  type ConfigAggregateStats,
  type CouplingSliceStats,
  type CouplingTag,
  type PairedComparisonStats,
  type PairedTaskComparison,
  type PassAtKResult,
  type ResultConfigSummary,
  type ResultTaskSummary,
  type SuiteAggregateStats,
  type TrialOutcome,
  type TrialStatus,
} from "../schema/index.js";
import { computeTotalTokens, sumTokenUsage } from "../pricing/normalize.js";
import { pairedBootstrap } from "./bootstrap.js";
import { mean, median } from "./math.js";
import { mcnemarTest } from "./mcnemar.js";
import { checkUnderpowered, classifyPareto } from "./pareto.js";
import { passAtK, passPowK } from "./pass-k.js";
import { wilcoxonPratt } from "./wilcoxon.js";
import { wilsonInterval } from "./wilson.js";

function emptyStatusBreakdown(): Record<TrialStatus, number> {
  return {
    pass: 0,
    fail: 0,
    conflict: 0,
    "semantic-conflict": 0,
    timeout: 0,
    error: 0,
  };
}

function isMajorityPass(trials: readonly TrialOutcome[]): boolean {
  if (trials.length === 0) {
    return false;
  }
  const passes = trials.filter((t) => t.passed).length;
  return passes > trials.length / 2;
}

function isTextConflict(trial: TrialOutcome): boolean {
  if (!trial.conflict) {
    return false;
  }
  return trial.conflict.hasConflicts && !trial.conflict.manifestLockfileOnly;
}

function isLockfileConflict(trial: TrialOutcome): boolean {
  if (!trial.conflict) {
    return false;
  }
  return trial.conflict.hasConflicts && trial.conflict.manifestLockfileOnly;
}

export function aggregateConfig(
  config: ResultConfigSummary,
  allTrials: readonly TrialOutcome[],
  taskIds: readonly string[],
): ConfigAggregateStats {
  const taskIdSet = new Set(taskIds);
  const trials = allTrials.filter((t) => t.configId === config.id && taskIdSet.has(t.taskId));
  const totalTrials = trials.length;
  const resolvedTrials = trials.filter((t) => t.passed).length;

  const byTask = new Map<string, TrialOutcome[]>();
  for (const trial of trials) {
    const arr = byTask.get(trial.taskId);
    if (arr) {
      arr.push(trial);
    } else {
      byTask.set(trial.taskId, [trial]);
    }
  }

  let taskMajorityPassCount = 0;
  let minTrialsPerTask = Number.POSITIVE_INFINITY;
  for (const group of byTask.values()) {
    if (isMajorityPass(group)) {
      taskMajorityPassCount += 1;
    }
    if (group.length < minTrialsPerTask) {
      minTrialsPerTask = group.length;
    }
  }
  const taskCount = byTask.size;
  const maxK = taskCount > 0 && Number.isFinite(minTrialsPerTask) ? Math.max(1, minTrialsPerTask) : 1;

  const passK: PassAtKResult[] = [];
  for (let k = 1; k <= maxK; k += 1) {
    if (taskCount === 0) {
      passK.push({ k, n: 0, passAtK: null, passPowK: null });
      continue;
    }
    let sumAtK = 0;
    let sumPowK = 0;
    let validTasks = 0;
    for (const group of byTask.values()) {
      const n = group.length;
      const c = group.filter((t) => t.passed).length;
      const at = passAtK(n, c, k);
      const pow = passPowK(n, c, k);
      if (at !== null && pow !== null) {
        sumAtK += at;
        sumPowK += pow;
        validTasks += 1;
      }
    }
    passK.push({
      k,
      n: validTasks,
      passAtK: validTasks > 0 ? sumAtK / validTasks : null,
      passPowK: validTasks > 0 ? sumPowK / validTasks : null,
    });
  }

  const wallClocks = trials.map((t) => t.wallClockMs);
  const totalUsage = sumTokenUsage(trials.map((t) => t.totalUsage));
  const totalTokens = trials.reduce((acc, t) => acc + computeTotalTokens(t.totalUsage), 0);

  let knownCostUsd = 0;
  let costUnknownTrialCount = 0;
  for (const t of trials) {
    if (t.totalUsage.costUsd === null || t.totalUsage.costProvenance === "unknown") {
      costUnknownTrialCount += 1;
    } else {
      knownCostUsd += t.totalUsage.costUsd;
    }
  }
  const costComplete = costUnknownTrialCount === 0 && (totalTrials === 0 || totalUsage.costUsd !== null);
  const costPerResolvedTaskUsd =
    resolvedTrials === 0 || !costComplete ? null : knownCostUsd / resolvedTrials;

  const statusBreakdown = emptyStatusBreakdown();
  let textConflictCount = 0;
  let lockfileConflictCount = 0;
  let semanticConflictCount = 0;
  let timeoutErrorCount = 0;
  for (const t of trials) {
    statusBreakdown[t.status] += 1;
    if (isTextConflict(t)) {
      textConflictCount += 1;
    }
    if (isLockfileConflict(t)) {
      lockfileConflictCount += 1;
    }
    if (t.conflict?.semanticConflict || t.status === "semantic-conflict") {
      semanticConflictCount += 1;
    }
    if (t.status === "timeout" || t.status === "error") {
      timeoutErrorCount += 1;
    }
  }

  return {
    configId: config.id,
    label: config.label,
    agentCount: config.agentCount,
    strategy: config.strategy,
    totalTrials,
    taskCount,
    resolvedTrials,
    taskMajorityPassCount,
    passRate: wilsonInterval(resolvedTrials, totalTrials),
    taskPassRate: wilsonInterval(taskMajorityPassCount, taskCount),
    medianWallClockMs: median(wallClocks),
    meanWallClockMs: mean(wallClocks),
    totalTokens,
    totalUsage,
    costComplete,
    knownCostUsd,
    costUnknownTrialCount,
    costPerResolvedTaskUsd,
    textConflictRate: totalTrials > 0 ? textConflictCount / totalTrials : 0,
    lockfileConflictRate: totalTrials > 0 ? lockfileConflictCount / totalTrials : 0,
    semanticConflictRate: totalTrials > 0 ? semanticConflictCount / totalTrials : 0,
    timeoutErrorRate: totalTrials > 0 ? timeoutErrorCount / totalTrials : 0,
    statusBreakdown,
    passK,
  };
}

export interface CompareConfigsOptions {
  coupling?: CouplingTag | "all" | undefined;
  seed?: number | undefined;
  bootstrapIterations?: number | undefined;
}

export function compareConfigs(
  baselineConfigId: string,
  comparatorConfigId: string,
  baselineTrials: readonly TrialOutcome[],
  comparatorTrials: readonly TrialOutcome[],
  tasks: readonly ResultTaskSummary[],
  opts: CompareConfigsOptions = {},
): PairedComparisonStats {
  const coupling = opts.coupling ?? "all";
  const seed = (opts.seed ?? 20261219) >>> 0;
  const iterations = opts.bootstrapIterations ?? 10_000;

  const baseByTask = new Map<string, TrialOutcome[]>();
  const compByTask = new Map<string, TrialOutcome[]>();
  for (const t of baselineTrials) {
    const arr = baseByTask.get(t.taskId);
    if (arr) {
      arr.push(t);
    } else {
      baseByTask.set(t.taskId, [t]);
    }
  }
  for (const t of comparatorTrials) {
    const arr = compByTask.get(t.taskId);
    if (arr) {
      arr.push(t);
    } else {
      compByTask.set(t.taskId, [t]);
    }
  }

  let a = 0;
  let b = 0;
  let c = 0;
  let d = 0;
  const bootstrapPairs: Array<{ repoId: string; baseline: number; comparator: number }> = [];
  const wallDiffs: number[] = [];
  const baseAllMedians: number[] = [];
  const compAllMedians: number[] = [];
  const baseTaskTokens: number[] = [];
  const compTaskTokens: number[] = [];
  let baseCostComplete = true;
  let compCostComplete = true;
  let baseKnownCost = 0;
  let compKnownCost = 0;
  const repoSet = new Set<string>();

  for (const task of tasks) {
    const bt = baseByTask.get(task.id);
    const ct = compByTask.get(task.id);
    if (!bt || bt.length === 0 || !ct || ct.length === 0) {
      continue;
    }
    repoSet.add(task.repoId);
    const baseRate = bt.filter((t) => t.passed).length / bt.length;
    const compRate = ct.filter((t) => t.passed).length / ct.length;
    bootstrapPairs.push({ repoId: task.repoId, baseline: baseRate, comparator: compRate });

    const bMaj = isMajorityPass(bt);
    const cMaj = isMajorityPass(ct);
    if (bMaj && cMaj) {
      a += 1;
    } else if (bMaj && !cMaj) {
      b += 1;
    } else if (!bMaj && cMaj) {
      c += 1;
    } else {
      d += 1;
    }

    const bMedMs = median(bt.map((t) => t.wallClockMs)) ?? 0;
    const cMedMs = median(ct.map((t) => t.wallClockMs)) ?? 0;
    wallDiffs.push(cMedMs - bMedMs);
    baseAllMedians.push(...bt.map((t) => t.wallClockMs));
    compAllMedians.push(...ct.map((t) => t.wallClockMs));

    const bMeanTok = mean(bt.map((t) => computeTotalTokens(t.totalUsage))) ?? 0;
    const cMeanTok = mean(ct.map((t) => computeTotalTokens(t.totalUsage))) ?? 0;
    baseTaskTokens.push(bMeanTok);
    compTaskTokens.push(cMeanTok);

    for (const t of bt) {
      if (t.totalUsage.costUsd === null || t.totalUsage.costProvenance === "unknown") {
        baseCostComplete = false;
      } else {
        baseKnownCost += t.totalUsage.costUsd;
      }
    }
    for (const t of ct) {
      if (t.totalUsage.costUsd === null || t.totalUsage.costProvenance === "unknown") {
        compCostComplete = false;
      } else {
        compKnownCost += t.totalUsage.costUsd;
      }
    }
  }

  const pairedTaskCount = bootstrapPairs.length;
  const passRateDeltaCI = pairedBootstrap(bootstrapPairs, { iterations, seed });
  const passRateDelta = passRateDeltaCI ? passRateDeltaCI.estimate : 0;
  const mcnemar = mcnemarTest(a, b, c, d);

  const baseOverallMedMs = median(baseAllMedians);
  const compOverallMedMs = median(compAllMedians);
  const wallClockSpeedup =
    baseOverallMedMs !== null && compOverallMedMs !== null && compOverallMedMs > 0
      ? baseOverallMedMs / compOverallMedMs
      : null;

  const baseMeanTokOverall = mean(baseTaskTokens);
  const compMeanTokOverall = mean(compTaskTokens);
  const tokenMultiplier =
    baseMeanTokOverall !== null && compMeanTokOverall !== null && baseMeanTokOverall > 0
      ? compMeanTokOverall / baseMeanTokOverall
      : null;

  const costMultiplier =
    pairedTaskCount > 0 && baseCostComplete && compCostComplete && baseKnownCost > 0
      ? compKnownCost / baseKnownCost
      : null;

  const { underpowered, reasons } = checkUnderpowered(pairedTaskCount, mcnemar.discordantPairs);
  const paretoTag = classifyPareto({
    passRateDelta,
    passRateDeltaCI,
    costMultiplier,
    wallClockSpeedup,
    underpowered,
  });

  return {
    baselineConfigId,
    comparatorConfigId,
    coupling,
    pairedTaskCount,
    repoClusterCount: repoSet.size,
    passRateDelta,
    passRateDeltaCI,
    mcnemar,
    wallClockSpeedup,
    wallClockDeltaWilcoxon: wilcoxonPratt(wallDiffs),
    tokenMultiplier,
    costMultiplier,
    underpowered,
    underpoweredReasons: reasons,
    paretoTag,
  };
}

export function buildPairedTasks(
  baselineConfigId: string,
  comparatorConfigId: string,
  trials: readonly TrialOutcome[],
  tasks: readonly ResultTaskSummary[],
): PairedTaskComparison[] {
  const out: PairedTaskComparison[] = [];
  for (const task of tasks) {
    const bt = trials.filter((t) => t.taskId === task.id && t.configId === baselineConfigId);
    const ct = trials.filter((t) => t.taskId === task.id && t.configId === comparatorConfigId);
    if (bt.length === 0 || ct.length === 0) {
      continue;
    }
    const baseRate = bt.filter((t) => t.passed).length / bt.length;
    const compRate = ct.filter((t) => t.passed).length / ct.length;
    const baseMedMs = median(bt.map((t) => t.wallClockMs)) ?? 0;
    const compMedMs = median(ct.map((t) => t.wallClockMs)) ?? 0;

    const baseMeanTok = mean(bt.map((t) => computeTotalTokens(t.totalUsage))) ?? 0;
    const compMeanTok = mean(ct.map((t) => computeTotalTokens(t.totalUsage))) ?? 0;

    const baseCostComplete = bt.every(
      (t) => t.totalUsage.costUsd !== null && t.totalUsage.costProvenance !== "unknown",
    );
    const compCostComplete = ct.every(
      (t) => t.totalUsage.costUsd !== null && t.totalUsage.costProvenance !== "unknown",
    );
    const baseCostSum = bt.reduce((acc, t) => acc + (t.totalUsage.costUsd ?? 0), 0);
    const compCostSum = ct.reduce((acc, t) => acc + (t.totalUsage.costUsd ?? 0), 0);

    out.push({
      taskId: task.id,
      repoId: task.repoId,
      coupling: task.coupling,
      baselineConfigId,
      comparatorConfigId,
      baselinePassRate: baseRate,
      comparatorPassRate: compRate,
      passDelta: compRate - baseRate,
      baselineMajorityPass: isMajorityPass(bt),
      comparatorMajorityPass: isMajorityPass(ct),
      baselineMedianMs: baseMedMs,
      comparatorMedianMs: compMedMs,
      wallClockSpeedup: compMedMs > 0 ? baseMedMs / compMedMs : null,
      tokenMultiplier: baseMeanTok > 0 ? compMeanTok / baseMeanTok : null,
      costMultiplier:
        baseCostComplete && compCostComplete && baseCostSum > 0 ? compCostSum / baseCostSum : null,
      comparatorTextConflicts: ct.filter(isTextConflict).length,
      comparatorLockfileConflicts: ct.filter(isLockfileConflict).length,
      comparatorSemanticConflicts: ct.filter(
        (t) => t.conflict?.semanticConflict || t.status === "semantic-conflict",
      ).length,
    });
  }
  return out;
}

export interface AggregateSuiteInput {
  configs: readonly ResultConfigSummary[];
  tasks: readonly ResultTaskSummary[];
  trials: readonly TrialOutcome[];
  baselineConfigId: string;
}

export interface AggregateSuiteOptions {
  empiricalOnly?: boolean | undefined;
  couplingFilter?: CouplingTag | "all" | undefined;
  seed?: number | undefined;
  bootstrapIterations?: number | undefined;
}

export function aggregateSuite(
  input: AggregateSuiteInput,
  opts: AggregateSuiteOptions = {},
): SuiteAggregateStats {
  const empiricalOnly = opts.empiricalOnly ?? false;
  const couplingFilter = opts.couplingFilter ?? "all";
  const baseSeed = (opts.seed ?? 20261219) >>> 0;
  const bootstrapIterations = opts.bootstrapIterations ?? 10_000;

  const filteredTrialsByProv = empiricalOnly
    ? input.trials.filter((t) => t.provenance !== "synthetic")
    : input.trials;

  const includesSynthetic = filteredTrialsByProv.some((t) => t.provenance === "synthetic");

  const activeTasks =
    couplingFilter === "all"
      ? input.tasks
      : input.tasks.filter((t) => t.coupling === couplingFilter);
  const activeTaskIdSet = new Set(activeTasks.map((t) => t.id));
  const activeTrials = filteredTrialsByProv.filter((t) => activeTaskIdSet.has(t.taskId));

  const populatedTaskIds = new Set(activeTrials.map((t) => t.taskId));
  const populatedTasks = activeTasks.filter((t) => populatedTaskIds.has(t.id));
  const repoSet = new Set(populatedTasks.map((t) => t.repoId));

  const byConfig = input.configs.map((cfg) =>
    aggregateConfig(
      cfg,
      activeTrials,
      populatedTasks.map((t) => t.id),
    ),
  );

  const baselineTrials = activeTrials.filter((t) => t.configId === input.baselineConfigId);
  const comparators = input.configs.filter((c) => c.id !== input.baselineConfigId);
  const comparisonsVsBaseline = comparators.map((cfg, idx) =>
    compareConfigs(
      input.baselineConfigId,
      cfg.id,
      baselineTrials,
      activeTrials.filter((t) => t.configId === cfg.id),
      populatedTasks,
      {
        coupling: couplingFilter,
        seed: (baseSeed + idx * 97) >>> 0,
        bootstrapIterations,
      },
    ),
  );

  let maxDiscordant = 0;
  for (const cmp of comparisonsVsBaseline) {
    if (cmp.mcnemar.discordantPairs > maxDiscordant) {
      maxDiscordant = cmp.mcnemar.discordantPairs;
    }
  }
  const overallPower = checkUnderpowered(populatedTasks.length, maxDiscordant);

  const byCoupling = {} as Record<CouplingTag, CouplingSliceStats>;
  for (const [cIdx, tag] of CouplingTagValues.entries()) {
    const sliceTasks = populatedTasks.filter((t) => t.coupling === tag);
    const sliceTaskIds = sliceTasks.map((t) => t.id);
    const sliceTaskIdSet = new Set(sliceTaskIds);
    const sliceTrials = activeTrials.filter((t) => sliceTaskIdSet.has(t.taskId));
    const sliceBaseTrials = sliceTrials.filter((t) => t.configId === input.baselineConfigId);

    byCoupling[tag] = {
      taskCount: sliceTasks.length,
      byConfig: input.configs.map((cfg) => aggregateConfig(cfg, sliceTrials, sliceTaskIds)),
      comparisonsVsBaseline: comparators.map((cfg, cmpIdx) =>
        compareConfigs(
          input.baselineConfigId,
          cfg.id,
          sliceBaseTrials,
          sliceTrials.filter((t) => t.configId === cfg.id),
          sliceTasks,
          {
            coupling: tag,
            seed: (baseSeed + 1000 + cIdx * 313 + cmpIdx * 97) >>> 0,
            bootstrapIterations,
          },
        ),
      ),
    };
  }

  return {
    empiricalOnly,
    includesSynthetic,
    totalTasks: populatedTasks.length,
    repoClusterCount: repoSet.size,
    underpowered: overallPower.underpowered,
    underpoweredReasons: overallPower.reasons,
    byConfig,
    comparisonsVsBaseline,
    byCoupling,
  };
}
