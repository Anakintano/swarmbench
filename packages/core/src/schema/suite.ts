import { z } from "zod";
import {
  AdapterKindSchema,
  AgentRoleSchema,
  ExecutionStrategySchema,
  FairnessModeSchema,
  ProvenanceSchema,
  SCHEMA_VERSION,
  UsageParserKindSchema,
  type AdapterKind,
  type AgentRole,
  type ExecutionStrategy,
  type FairnessMode,
  type Provenance,
  type UsageParserKind,
} from "./enums.js";
import { TokenUsageSchema, type TokenUsage } from "./usage.js";

export interface FixtureStep {
  taskId: string;
  role: AgentRole;
  workerIndex?: number | undefined;
  patchFile?: string | undefined;
  usage?: TokenUsage | undefined;
  wallClockMs: number;
  branchCheckPassed?: boolean | undefined;
  claimedSuccess?: boolean | undefined;
  simulateTimeout?: boolean | undefined;
  simulateError?: string | undefined;
}

export const FixtureStepSchema = z.object({
  taskId: z.string().min(1).max(64),
  role: AgentRoleSchema,
  workerIndex: z.number().int().nonnegative().optional(),
  patchFile: z.string().min(1).max(512).optional(),
  usage: TokenUsageSchema.optional(),
  wallClockMs: z.number().finite().nonnegative(),
  branchCheckPassed: z.boolean().optional(),
  claimedSuccess: z.boolean().optional(),
  simulateTimeout: z.boolean().optional(),
  simulateError: z.string().max(1000).optional(),
}) satisfies z.ZodType<FixtureStep>;

export interface CommandAdapterConfig {
  bin: string;
  args: string[];
  timeoutSec: number;
  usageParser: UsageParserKind;
  envAllowlist: string[];
  maxOutputBytes: number;
}

export const CommandAdapterConfigSchema = z.object({
  bin: z.string().min(1).max(512),
  args: z.array(z.string().max(4096)).default([]),
  timeoutSec: z.number().finite().positive().max(3600).default(300),
  usageParser: UsageParserKindSchema.default("none"),
  envAllowlist: z.array(z.string().min(1).max(128)).default([]),
  maxOutputBytes: z.number().int().positive().max(134_217_728).default(16_777_216),
});

export interface FixtureAdapterConfig {
  scriptFile: string;
}

export const FixtureAdapterConfigSchema = z.object({
  scriptFile: z.string().min(1).max(512),
}) satisfies z.ZodType<FixtureAdapterConfig>;

export interface AgentConfig {
  id: string;
  label: string;
  strategy: ExecutionStrategy;
  agentCount: number;
  adapter: AdapterKind;
  model: string;
  provider: string;
  command?: CommandAdapterConfig | undefined;
  fixture?: FixtureAdapterConfig | undefined;
  tokenBudget?: number | null | undefined;
  wallClockBudgetSec?: number | null | undefined;
}

export const AgentConfigSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,63}$/),
    label: z.string().min(1).max(120),
    strategy: ExecutionStrategySchema,
    agentCount: z.number().int().min(1).max(32),
    adapter: AdapterKindSchema,
    model: z.string().min(1).max(128),
    provider: z.string().min(1).max(128),
    command: CommandAdapterConfigSchema.optional(),
    fixture: FixtureAdapterConfigSchema.optional(),
    tokenBudget: z.number().int().positive().nullable().optional(),
    wallClockBudgetSec: z.number().finite().positive().nullable().optional(),
  })
  .superRefine((cfg, ctx) => {
    if (cfg.strategy === "single" && cfg.agentCount !== 1) {
      ctx.addIssue({
        code: "custom",
        path: ["agentCount"],
        message: "strategy 'single' requires agentCount === 1",
      });
    }
    if (cfg.strategy !== "single" && cfg.agentCount < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["agentCount"],
        message: `strategy '${cfg.strategy}' requires agentCount >= 2`,
      });
    }
    if (cfg.adapter === "command" && !cfg.command) {
      ctx.addIssue({
        code: "custom",
        path: ["command"],
        message: "adapter 'command' requires 'command' configuration",
      });
    }
    if (cfg.adapter === "fixture" && !cfg.fixture) {
      ctx.addIssue({
        code: "custom",
        path: ["fixture"],
        message: "adapter 'fixture' requires 'fixture' configuration",
      });
    }
  });

export interface SuiteSpec {
  schemaVersion: typeof SCHEMA_VERSION;
  id: string;
  name: string;
  description: string;
  fairnessMode: FairnessMode;
  baselineConfigId: string;
  trialsPerTask: number;
  seed: number;
  tasks: string[];
  configs: AgentConfig[];
  pricingFile?: string | undefined;
}

export const SuiteSpecSchema = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    id: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,63}$/),
    name: z.string().min(1).max(200),
    description: z.string().max(4000).default(""),
    fairnessMode: FairnessModeSchema,
    baselineConfigId: z.string().min(1).max(64),
    trialsPerTask: z.number().int().min(1).max(100).default(3),
    seed: z.number().int().min(0).max(0xffff_ffff).default(20261219),
    tasks: z.array(z.string().min(1).max(512)).min(1),
    configs: z.array(AgentConfigSchema).min(2),
    pricingFile: z.string().min(1).max(512).optional(),
  })
  .superRefine((suite, ctx) => {
    const ids = new Set<string>();
    for (const [idx, cfg] of suite.configs.entries()) {
      if (ids.has(cfg.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["configs", idx, "id"],
          message: `Duplicate config id '${cfg.id}'`,
        });
      }
      ids.add(cfg.id);
    }
    const baseline = suite.configs.find((c) => c.id === suite.baselineConfigId);
    if (!baseline) {
      ctx.addIssue({
        code: "custom",
        path: ["baselineConfigId"],
        message: `baselineConfigId '${suite.baselineConfigId}' does not match any config`,
      });
    } else if (baseline.agentCount !== 1) {
      ctx.addIssue({
        code: "custom",
        path: ["baselineConfigId"],
        message: `baselineConfigId '${suite.baselineConfigId}' must have agentCount === 1`,
      });
    }
  });

export interface RunConfig {
  suitePath: string;
  outDir: string;
  worktreeRoot?: string | undefined;
  gitBin?: string | undefined;
  allowCommandAdapter: boolean;
  bootstrapIterations: number;
  keepWorktreesOnError: boolean;
  provenance: Exclude<Provenance, "synthetic">;
  concurrency: number;
  onlyTasks?: string[] | undefined;
  onlyConfigs?: string[] | undefined;
  pricingPath?: string | undefined;
}

export const RunConfigSchema = z.object({
  suitePath: z.string().min(1),
  outDir: z.string().min(1),
  worktreeRoot: z.string().min(1).optional(),
  gitBin: z.string().min(1).optional(),
  allowCommandAdapter: z.boolean().default(false),
  bootstrapIterations: z.number().int().min(100).max(200_000).default(10_000),
  keepWorktreesOnError: z.boolean().default(false),
  provenance: ProvenanceSchema.exclude(["synthetic"]).default("local-run"),
  concurrency: z.number().int().min(1).max(32).default(1),
  onlyTasks: z.array(z.string().min(1)).optional(),
  onlyConfigs: z.array(z.string().min(1)).optional(),
  pricingPath: z.string().min(1).optional(),
});
