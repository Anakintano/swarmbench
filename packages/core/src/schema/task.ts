import { z } from "zod";
import {
  CouplingTagSchema,
  DifficultySchema,
  SCHEMA_VERSION,
  type CouplingTag,
  type Difficulty,
} from "./enums.js";

export interface VerifierSpec {
  command: string;
  args: string[];
  timeoutSec: number;
  envAllowlist: string[];
  expectedExitCode: number;
}

export const VerifierSpecSchema = z.object({
  command: z.string().min(1).max(512),
  args: z.array(z.string().max(4096)).default([]),
  timeoutSec: z.number().finite().positive().max(3600).default(300),
  envAllowlist: z.array(z.string().min(1).max(128)).default([]),
  expectedExitCode: z.number().int().min(0).max(255).default(0),
});

export interface SubtaskDecomposition {
  id: string;
  title: string;
  prompt: string;
  targetPaths: string[];
  branchCheck?: VerifierSpec | undefined;
}

export const SubtaskDecompositionSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,63}$/),
  title: z.string().min(1).max(200),
  prompt: z.string().min(1).max(65536),
  targetPaths: z.array(z.string().min(1).max(512)).default([]),
  branchCheck: VerifierSpecSchema.optional(),
});

export interface TaskMetadata {
  expectedTouchFiles?: number | undefined;
  description?: string | undefined;
  sourceUrl?: string | undefined;
}

export const TaskMetadataSchema = z.object({
  expectedTouchFiles: z.number().int().nonnegative().optional(),
  description: z.string().max(2000).optional(),
  sourceUrl: z.string().max(1000).optional(),
}) satisfies z.ZodType<TaskMetadata>;

export interface TaskSpec {
  schemaVersion: typeof SCHEMA_VERSION;
  id: string;
  title: string;
  repoId: string;
  repoPath: string;
  baseCommit: string;
  coupling: CouplingTag;
  difficulty: Difficulty;
  language: string;
  prompt: string;
  subtasks?: SubtaskDecomposition[] | undefined;
  verifier: VerifierSpec;
  metadata?: TaskMetadata | undefined;
}

export const TaskSpecSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  id: z.string().regex(/^[a-z0-9][a-z0-9._-]{1,63}$/),
  title: z.string().min(1).max(200),
  repoId: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,63}$/),
  repoPath: z.string().min(1).max(512),
  baseCommit: z.string().regex(/^[0-9a-fA-F]{7,40}$/),
  coupling: CouplingTagSchema,
  difficulty: DifficultySchema,
  language: z.string().min(1).max(64),
  prompt: z.string().min(1).max(65536),
  subtasks: z.array(SubtaskDecompositionSchema).optional(),
  verifier: VerifierSpecSchema,
  metadata: TaskMetadataSchema.optional(),
});
