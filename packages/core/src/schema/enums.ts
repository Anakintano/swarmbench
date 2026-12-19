import { z } from "zod";

export const SCHEMA_VERSION = "1.0.0" as const;

export const CouplingTagValues = [
  "disjoint",
  "shared-interface",
  "hotspot",
  "refactor",
  "read-heavy-audit",
] as const;
export type CouplingTag = (typeof CouplingTagValues)[number];
export const CouplingTagSchema = z.enum(CouplingTagValues);

export const FairnessModeValues = [
  "budget-matched",
  "unconstrained",
  "oracle-decomposition",
] as const;
export type FairnessMode = (typeof FairnessModeValues)[number];
export const FairnessModeSchema = z.enum(FairnessModeValues);

export const ProvenanceValues = [
  "synthetic",
  "local-run",
  "ci-verified",
  "imported",
] as const;
export type Provenance = (typeof ProvenanceValues)[number];
export const ProvenanceSchema = z.enum(ProvenanceValues);

export const CostProvenanceValues = ["reported", "estimated", "unknown"] as const;
export type CostProvenance = (typeof CostProvenanceValues)[number];
export const CostProvenanceSchema = z.enum(CostProvenanceValues);

export const ConflictCategoryValues = [
  "content",
  "modify/delete",
  "add/add",
  "rename/delete",
  "rename/rename",
  "directory/file",
  "other",
] as const;
export type ConflictCategory = (typeof ConflictCategoryValues)[number];
export const ConflictCategorySchema = z.enum(ConflictCategoryValues);

export const ParetoTagValues = [
  "multi-dominates",
  "trade-off",
  "single-dominates",
  "tied",
  "inconclusive",
] as const;
export type ParetoTag = (typeof ParetoTagValues)[number];
export const ParetoTagSchema = z.enum(ParetoTagValues);

export const TrialStatusValues = [
  "pass",
  "fail",
  "conflict",
  "semantic-conflict",
  "timeout",
  "error",
] as const;
export type TrialStatus = (typeof TrialStatusValues)[number];
export const TrialStatusSchema = z.enum(TrialStatusValues);

export const AdapterKindValues = ["fixture", "command"] as const;
export type AdapterKind = (typeof AdapterKindValues)[number];
export const AdapterKindSchema = z.enum(AdapterKindValues);

export const UsageParserKindValues = [
  "claude",
  "codex",
  "gemini",
  "aider",
  "generic",
  "none",
] as const;
export type UsageParserKind = (typeof UsageParserKindValues)[number];
export const UsageParserKindSchema = z.enum(UsageParserKindValues);

export const AgentRoleValues = ["solo", "coordinator", "worker"] as const;
export type AgentRole = (typeof AgentRoleValues)[number];
export const AgentRoleSchema = z.enum(AgentRoleValues);

export const ExecutionStrategyValues = [
  "single",
  "parallel-worktrees",
  "sequential-handoff",
] as const;
export type ExecutionStrategy = (typeof ExecutionStrategyValues)[number];
export const ExecutionStrategySchema = z.enum(ExecutionStrategyValues);

export const DifficultyValues = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DifficultyValues)[number];
export const DifficultySchema = z.enum(DifficultyValues);

export const UnderpoweredReasonValues = ["n_lt_20", "discordant_lt_10"] as const;
export type UnderpoweredReason = (typeof UnderpoweredReasonValues)[number];
export const UnderpoweredReasonSchema = z.enum(UnderpoweredReasonValues);
