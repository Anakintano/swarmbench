import { z } from "zod";
import {
  AdapterKindSchema,
  AgentRoleSchema,
  CouplingTagSchema,
  DifficultySchema,
  ExecutionStrategySchema,
  FairnessModeSchema,
  ProvenanceSchema,
  SCHEMA_VERSION,
  TrialStatusSchema,
  type AgentRole,
  type CouplingTag,
  type FairnessMode,
  type Provenance,
  type TrialStatus,
} from "./enums.js";
import { MergeConflictReportSchema, type MergeConflictReport } from "./conflict.js";
import { SuiteAggregateStatsSchema, type SuiteAggregateStats } from "./stats.js";
import type { AgentConfig } from "./suite.js";
import type { TaskSpec } from "./task.js";
import { TokenUsageSchema, type TokenUsage } from "./usage.js";

export const SYNTHETIC_LABEL = "SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS" as const;

export interface SubAgentRun {
  role: AgentRole;
  workerIndex: number;
  branchName: string;
  wallClockMs: number;
  exitCode: number | null;
  branchCheckPassed: boolean | null;
  claimedSuccess: boolean | null;
  usage: TokenUsage;
  patchBytes: number;
  logRef?: string | undefined;
}

export const SubAgentRunSchema = z.object({
  role: AgentRoleSchema,
  workerIndex: z.number().int().nonnegative(),
  branchName: z.string().min(1).max(256),
  wallClockMs: z.number().finite().nonnegative(),
  exitCode: z.number().int().nullable(),
  branchCheckPassed: z.boolean().nullable(),
  claimedSuccess: z.boolean().nullable(),
  usage: TokenUsageSchema,
  patchBytes: z.number().int().nonnegative(),
  logRef: z.string().max(512).optional(),
}) satisfies z.ZodType<SubAgentRun>;

export interface TrialOutcome {
  trialId: string;
  taskId: string;
  repoId: string;
  coupling: CouplingTag;
  configId: string;
  trialIndex: number;
  status: TrialStatus;
  passed: boolean;
  verifierExitCode: number | null;
  verifierPassed: boolean;
  wallClockMs: number;
  totalUsage: TokenUsage;
  subAgents: SubAgentRun[];
  conflict: MergeConflictReport | null;
  patchRef?: string | undefined;
  errorMessage?: string | undefined;
  provenance: Provenance;
}

export const TrialOutcomeSchema = z.object({
  trialId: z.string().min(1).max(256),
  taskId: z.string().min(1).max(64),
  repoId: z.string().min(1).max(64),
  coupling: CouplingTagSchema,
  configId: z.string().min(1).max(64),
  trialIndex: z.number().int().nonnegative(),
  status: TrialStatusSchema,
  passed: z.boolean(),
  verifierExitCode: z.number().int().nullable(),
  verifierPassed: z.boolean(),
  wallClockMs: z.number().finite().nonnegative(),
  totalUsage: TokenUsageSchema,
  subAgents: z.array(SubAgentRunSchema),
  conflict: MergeConflictReportSchema.nullable(),
  patchRef: z.string().max(512).optional(),
  errorMessage: z.string().max(1000).optional(),
  provenance: ProvenanceSchema,
}) satisfies z.ZodType<TrialOutcome>;

export interface PairedTaskComparison {
  taskId: string;
  repoId: string;
  coupling: CouplingTag;
  baselineConfigId: string;
  comparatorConfigId: string;
  baselinePassRate: number;
  comparatorPassRate: number;
  passDelta: number;
  baselineMajorityPass: boolean;
  comparatorMajorityPass: boolean;
  baselineMedianMs: number;
  comparatorMedianMs: number;
  wallClockSpeedup: number | null;
  tokenMultiplier: number | null;
  costMultiplier: number | null;
  comparatorTextConflicts: number;
  comparatorLockfileConflicts: number;
  comparatorSemanticConflicts: number;
}

export const PairedTaskComparisonSchema = z.object({
  taskId: z.string().min(1).max(64),
  repoId: z.string().min(1).max(64),
  coupling: CouplingTagSchema,
  baselineConfigId: z.string().min(1).max(64),
  comparatorConfigId: z.string().min(1).max(64),
  baselinePassRate: z.number().finite().min(0).max(1),
  comparatorPassRate: z.number().finite().min(0).max(1),
  passDelta: z.number().finite().min(-1).max(1),
  baselineMajorityPass: z.boolean(),
  comparatorMajorityPass: z.boolean(),
  baselineMedianMs: z.number().finite().nonnegative(),
  comparatorMedianMs: z.number().finite().nonnegative(),
  wallClockSpeedup: z.number().finite().nonnegative().nullable(),
  tokenMultiplier: z.number().finite().nonnegative().nullable(),
  costMultiplier: z.number().finite().nonnegative().nullable(),
  comparatorTextConflicts: z.number().int().nonnegative(),
  comparatorLockfileConflicts: z.number().int().nonnegative(),
  comparatorSemanticConflicts: z.number().int().nonnegative(),
}) satisfies z.ZodType<PairedTaskComparison>;

export interface RunManifest {
  schemaVersion: typeof SCHEMA_VERSION;
  runId: string;
  startedAt: string;
  finishedAt: string;
  suiteId: string;
  fairnessMode: FairnessMode;
  provenance: Provenance;
  seed: number;
  bootstrapIterations: number;
  toolVersion: string;
  nodeVersion: string;
  gitVersion: string | null;
  osPlatform: string;
  pricingAsOf: string;
  pricingSha256: string;
  tasksDigest: string;
  configsDigest: string;
  trialsDigest: string;
  contentHash: string;
  manifestHash: string;
  crlfWarning?: string | undefined;
}

const Sha256HexSchema = z.string().regex(/^[0-9a-f]{64}$/);

export const RunManifestSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  runId: z.string().min(1).max(128),
  startedAt: z.iso.datetime({ offset: true }),
  finishedAt: z.iso.datetime({ offset: true }),
  suiteId: z.string().min(1).max(64),
  fairnessMode: FairnessModeSchema,
  provenance: ProvenanceSchema,
  seed: z.number().int().min(0).max(0xffff_ffff),
  bootstrapIterations: z.number().int().positive(),
  toolVersion: z.string().min(1).max(64),
  nodeVersion: z.string().min(1).max(64),
  gitVersion: z.string().max(128).nullable(),
  osPlatform: z.string().min(1).max(64),
  pricingAsOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pricingSha256: Sha256HexSchema,
  tasksDigest: Sha256HexSchema,
  configsDigest: Sha256HexSchema,
  trialsDigest: Sha256HexSchema,
  contentHash: Sha256HexSchema,
  manifestHash: Sha256HexSchema,
  crlfWarning: z.string().max(1000).optional(),
}) satisfies z.ZodType<RunManifest>;

export interface SyntheticNotice {
  isSynthetic: true;
  syntheticLabel: typeof SYNTHETIC_LABEL;
  generatorVersion: string;
  seed: number;
  assumptions: string[];
}

export const SyntheticNoticeSchema = z.object({
  isSynthetic: z.literal(true),
  syntheticLabel: z.literal(SYNTHETIC_LABEL),
  generatorVersion: z.string().min(1).max(64),
  seed: z.number().int().min(0).max(0xffff_ffff),
  assumptions: z.array(z.string().min(1).max(1000)).min(1),
}) satisfies z.ZodType<SyntheticNotice>;

export type ResultConfigSummary = Pick<
  AgentConfig,
  "id" | "label" | "strategy" | "agentCount" | "adapter" | "model" | "provider"
>;

export type ResultTaskSummary = Pick<
  TaskSpec,
  "id" | "title" | "repoId" | "coupling" | "difficulty" | "language"
>;

export interface BenchmarkResultSuiteInfo {
  id: string;
  name: string;
  description: string;
  fairnessMode: FairnessMode;
  baselineConfigId: string;
  trialsPerTask: number;
}

export interface BenchmarkResult {
  schemaVersion: typeof SCHEMA_VERSION;
  suite: BenchmarkResultSuiteInfo;
  provenance: Provenance;
  syntheticNotice: SyntheticNotice | null;
  manifest: RunManifest;
  configs: ResultConfigSummary[];
  tasks: ResultTaskSummary[];
  trials: TrialOutcome[];
  pairedTasks: PairedTaskComparison[];
  aggregates: SuiteAggregateStats;
}

export function hasSyntheticData(
  result: Pick<BenchmarkResult, "provenance" | "aggregates" | "trials">,
): boolean {
  return (
    result.provenance === "synthetic" ||
    result.aggregates.includesSynthetic ||
    result.trials.some((t) => t.provenance === "synthetic")
  );
}

export const ResultConfigSummarySchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().min(1).max(120),
  strategy: ExecutionStrategySchema,
  agentCount: z.number().int().positive(),
  adapter: AdapterKindSchema,
  model: z.string().min(1).max(128),
  provider: z.string().min(1).max(128),
}) satisfies z.ZodType<ResultConfigSummary>;

export const ResultTaskSummarySchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(200),
  repoId: z.string().min(1).max(64),
  coupling: CouplingTagSchema,
  difficulty: DifficultySchema,
  language: z.string().min(1).max(64),
}) satisfies z.ZodType<ResultTaskSummary>;

export const BenchmarkResultSchema = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    suite: z.object({
      id: z.string().min(1).max(64),
      name: z.string().min(1).max(200),
      description: z.string().max(4000),
      fairnessMode: FairnessModeSchema,
      baselineConfigId: z.string().min(1).max(64),
      trialsPerTask: z.number().int().positive(),
    }),
    provenance: ProvenanceSchema,
    syntheticNotice: SyntheticNoticeSchema.nullable(),
    manifest: RunManifestSchema,
    configs: z.array(ResultConfigSummarySchema).min(1),
    tasks: z.array(ResultTaskSummarySchema),
    trials: z.array(TrialOutcomeSchema),
    pairedTasks: z.array(PairedTaskComparisonSchema),
    aggregates: SuiteAggregateStatsSchema,
  })
  .superRefine((res, ctx) => {
    const hasSyntheticTrial = res.trials.some((t) => t.provenance === "synthetic");
    if ((res.provenance === "synthetic" || hasSyntheticTrial) && res.syntheticNotice === null) {
      ctx.addIssue({
        code: "custom",
        path: ["syntheticNotice"],
        message: "syntheticNotice must be non-null when provenance or any trial is synthetic",
      });
    }
  }) satisfies z.ZodType<BenchmarkResult>;
