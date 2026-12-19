import { z } from "zod";
import {
  CouplingTagSchema,
  ExecutionStrategySchema,
  ParetoTagSchema,
  UnderpoweredReasonSchema,
  type CouplingTag,
  type ExecutionStrategy,
  type ParetoTag,
  type TrialStatus,
  type UnderpoweredReason,
} from "./enums.js";
import { TokenUsageSchema, type TokenUsage } from "./usage.js";

export interface WilsonInterval {
  estimate: number;
  lower: number;
  upper: number;
  confidence: 0.95;
  n: number;
  k: number;
}

export const WilsonIntervalSchema = z.object({
  estimate: z.number().finite().min(0).max(1),
  lower: z.number().finite().min(0).max(1),
  upper: z.number().finite().min(0).max(1),
  confidence: z.literal(0.95),
  n: z.number().int().nonnegative(),
  k: z.number().int().nonnegative(),
}) satisfies z.ZodType<WilsonInterval>;

export interface BootstrapInterval {
  estimate: number;
  lower: number;
  upper: number;
  confidence: 0.95;
  iterations: number;
  seed: number;
  bootstrapUnit: "task" | "repo-cluster";
  clusterCount: number;
}

export const BootstrapIntervalSchema = z.object({
  estimate: z.number().finite(),
  lower: z.number().finite(),
  upper: z.number().finite(),
  confidence: z.literal(0.95),
  iterations: z.number().int().positive(),
  seed: z.number().int().min(0).max(0xffff_ffff),
  bootstrapUnit: z.enum(["task", "repo-cluster"]),
  clusterCount: z.number().int().nonnegative(),
}) satisfies z.ZodType<BootstrapInterval>;

export interface McNemarResult {
  concordantPass: number;
  singleOnlyPass: number;
  multiOnlyPass: number;
  concordantFail: number;
  discordantPairs: number;
  exactP: number;
  midP: number;
  method: "exact-binomial";
}

export const McNemarResultSchema = z.object({
  concordantPass: z.number().int().nonnegative(),
  singleOnlyPass: z.number().int().nonnegative(),
  multiOnlyPass: z.number().int().nonnegative(),
  concordantFail: z.number().int().nonnegative(),
  discordantPairs: z.number().int().nonnegative(),
  exactP: z.number().finite().min(0).max(1),
  midP: z.number().finite().min(0).max(1),
  method: z.literal("exact-binomial"),
}) satisfies z.ZodType<McNemarResult>;

export interface WilcoxonResult {
  nTotal: number;
  nEffective: number;
  wPlus: number;
  wMinus: number;
  statistic: number;
  pValue: number;
  method: "exact-permutation" | "normal-approx";
  zeroHandling: "pratt";
}

export const WilcoxonResultSchema = z.object({
  nTotal: z.number().int().nonnegative(),
  nEffective: z.number().int().nonnegative(),
  wPlus: z.number().finite().nonnegative(),
  wMinus: z.number().finite().nonnegative(),
  statistic: z.number().finite().nonnegative(),
  pValue: z.number().finite().min(0).max(1),
  method: z.enum(["exact-permutation", "normal-approx"]),
  zeroHandling: z.literal("pratt"),
}) satisfies z.ZodType<WilcoxonResult>;

export interface PassAtKResult {
  k: number;
  n: number;
  passAtK: number | null;
  passPowK: number | null;
}

export const PassAtKResultSchema = z.object({
  k: z.number().int().positive(),
  n: z.number().int().nonnegative(),
  passAtK: z.number().finite().min(0).max(1).nullable(),
  passPowK: z.number().finite().min(0).max(1).nullable(),
}) satisfies z.ZodType<PassAtKResult>;

export const StatusBreakdownSchema = z.object({
  pass: z.number().int().nonnegative(),
  fail: z.number().int().nonnegative(),
  conflict: z.number().int().nonnegative(),
  "semantic-conflict": z.number().int().nonnegative(),
  timeout: z.number().int().nonnegative(),
  error: z.number().int().nonnegative(),
}) satisfies z.ZodType<Record<TrialStatus, number>>;

export interface ConfigAggregateStats {
  configId: string;
  label: string;
  agentCount: number;
  strategy: ExecutionStrategy;
  totalTrials: number;
  taskCount: number;
  resolvedTrials: number;
  taskMajorityPassCount: number;
  passRate: WilsonInterval | null;
  taskPassRate: WilsonInterval | null;
  medianWallClockMs: number | null;
  meanWallClockMs: number | null;
  totalTokens: number;
  totalUsage: TokenUsage;
  costComplete: boolean;
  knownCostUsd: number;
  costUnknownTrialCount: number;
  costPerResolvedTaskUsd: number | null;
  textConflictRate: number;
  lockfileConflictRate: number;
  semanticConflictRate: number;
  timeoutErrorRate: number;
  statusBreakdown: Record<TrialStatus, number>;
  passK: PassAtKResult[];
}

export const ConfigAggregateStatsSchema = z.object({
  configId: z.string().min(1),
  label: z.string().min(1),
  agentCount: z.number().int().positive(),
  strategy: ExecutionStrategySchema,
  totalTrials: z.number().int().nonnegative(),
  taskCount: z.number().int().nonnegative(),
  resolvedTrials: z.number().int().nonnegative(),
  taskMajorityPassCount: z.number().int().nonnegative(),
  passRate: WilsonIntervalSchema.nullable(),
  taskPassRate: WilsonIntervalSchema.nullable(),
  medianWallClockMs: z.number().finite().nonnegative().nullable(),
  meanWallClockMs: z.number().finite().nonnegative().nullable(),
  totalTokens: z.number().int().nonnegative(),
  totalUsage: TokenUsageSchema,
  costComplete: z.boolean(),
  knownCostUsd: z.number().finite().nonnegative(),
  costUnknownTrialCount: z.number().int().nonnegative(),
  costPerResolvedTaskUsd: z.number().finite().nonnegative().nullable(),
  textConflictRate: z.number().finite().min(0).max(1),
  lockfileConflictRate: z.number().finite().min(0).max(1),
  semanticConflictRate: z.number().finite().min(0).max(1),
  timeoutErrorRate: z.number().finite().min(0).max(1),
  statusBreakdown: StatusBreakdownSchema,
  passK: z.array(PassAtKResultSchema),
}) satisfies z.ZodType<ConfigAggregateStats>;

export interface PairedComparisonStats {
  baselineConfigId: string;
  comparatorConfigId: string;
  coupling: CouplingTag | "all";
  pairedTaskCount: number;
  repoClusterCount: number;
  passRateDelta: number;
  passRateDeltaCI: BootstrapInterval | null;
  mcnemar: McNemarResult;
  wallClockSpeedup: number | null;
  wallClockDeltaWilcoxon: WilcoxonResult | null;
  tokenMultiplier: number | null;
  costMultiplier: number | null;
  underpowered: boolean;
  underpoweredReasons: UnderpoweredReason[];
  paretoTag: ParetoTag;
}

export const PairedComparisonStatsSchema = z.object({
  baselineConfigId: z.string().min(1),
  comparatorConfigId: z.string().min(1),
  coupling: z.union([CouplingTagSchema, z.literal("all")]),
  pairedTaskCount: z.number().int().nonnegative(),
  repoClusterCount: z.number().int().nonnegative(),
  passRateDelta: z.number().finite().min(-1).max(1),
  passRateDeltaCI: BootstrapIntervalSchema.nullable(),
  mcnemar: McNemarResultSchema,
  wallClockSpeedup: z.number().finite().nonnegative().nullable(),
  wallClockDeltaWilcoxon: WilcoxonResultSchema.nullable(),
  tokenMultiplier: z.number().finite().nonnegative().nullable(),
  costMultiplier: z.number().finite().nonnegative().nullable(),
  underpowered: z.boolean(),
  underpoweredReasons: z.array(UnderpoweredReasonSchema),
  paretoTag: ParetoTagSchema,
}) satisfies z.ZodType<PairedComparisonStats>;

export interface CouplingSliceStats {
  taskCount: number;
  byConfig: ConfigAggregateStats[];
  comparisonsVsBaseline: PairedComparisonStats[];
}

export const CouplingSliceStatsSchema = z.object({
  taskCount: z.number().int().nonnegative(),
  byConfig: z.array(ConfigAggregateStatsSchema),
  comparisonsVsBaseline: z.array(PairedComparisonStatsSchema),
}) satisfies z.ZodType<CouplingSliceStats>;

export interface SuiteAggregateStats {
  empiricalOnly: boolean;
  includesSynthetic: boolean;
  totalTasks: number;
  repoClusterCount: number;
  underpowered: boolean;
  underpoweredReasons: UnderpoweredReason[];
  byConfig: ConfigAggregateStats[];
  comparisonsVsBaseline: PairedComparisonStats[];
  byCoupling: Record<CouplingTag, CouplingSliceStats>;
}

export const SuiteAggregateStatsSchema = z.object({
  empiricalOnly: z.boolean(),
  includesSynthetic: z.boolean(),
  totalTasks: z.number().int().nonnegative(),
  repoClusterCount: z.number().int().nonnegative(),
  underpowered: z.boolean(),
  underpoweredReasons: z.array(UnderpoweredReasonSchema),
  byConfig: z.array(ConfigAggregateStatsSchema),
  comparisonsVsBaseline: z.array(PairedComparisonStatsSchema),
  byCoupling: z.object({
    disjoint: CouplingSliceStatsSchema,
    "shared-interface": CouplingSliceStatsSchema,
    hotspot: CouplingSliceStatsSchema,
    refactor: CouplingSliceStatsSchema,
    "read-heavy-audit": CouplingSliceStatsSchema,
  }),
}) satisfies z.ZodType<SuiteAggregateStats>;
