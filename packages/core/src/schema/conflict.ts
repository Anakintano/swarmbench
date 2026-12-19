import { z } from "zod";
import { ConflictCategorySchema, type ConflictCategory } from "./enums.js";

export interface MergeConflictFile {
  path: string;
  category: ConflictCategory;
  isManifestOrLockfile: boolean;
  message: string;
  betweenBranches: [string, string];
}

export const MergeConflictFileSchema = z.object({
  path: z.string().min(1).max(1024),
  category: ConflictCategorySchema,
  isManifestOrLockfile: z.boolean(),
  message: z.string().max(1000),
  betweenBranches: z.tuple([z.string().min(1), z.string().min(1)]),
}) satisfies z.ZodType<MergeConflictFile>;

export interface PairwiseMergeSummary {
  branchA: string;
  branchB: string;
  exitCode: number;
  conflictCount: number;
  manifestLockfileOnly: boolean;
}

export const PairwiseMergeSummarySchema = z.object({
  branchA: z.string().min(1),
  branchB: z.string().min(1),
  exitCode: z.number().int().nonnegative(),
  conflictCount: z.number().int().nonnegative(),
  manifestLockfileOnly: z.boolean(),
}) satisfies z.ZodType<PairwiseMergeSummary>;

export interface MergeConflictReport {
  hasConflicts: boolean;
  mergeTreeExitCode: number;
  baseSha: string;
  branchOrder: string[];
  mergedTreeOid: string | null;
  files: MergeConflictFile[];
  categories: Record<ConflictCategory, number>;
  manifestLockfileOnly: boolean;
  pairwiseSummary: PairwiseMergeSummary[];
  semanticConflict: boolean;
  semanticConflictDetail?: string | undefined;
}

export const ConflictCategoryCountsSchema = z.object({
  content: z.number().int().nonnegative(),
  "modify/delete": z.number().int().nonnegative(),
  "add/add": z.number().int().nonnegative(),
  "rename/delete": z.number().int().nonnegative(),
  "rename/rename": z.number().int().nonnegative(),
  "directory/file": z.number().int().nonnegative(),
  other: z.number().int().nonnegative(),
}) satisfies z.ZodType<Record<ConflictCategory, number>>;

export const MergeConflictReportSchema = z.object({
  hasConflicts: z.boolean(),
  mergeTreeExitCode: z.number().int().nonnegative(),
  baseSha: z.string().min(7).max(40),
  branchOrder: z.array(z.string().min(1)),
  mergedTreeOid: z.string().regex(/^[0-9a-f]{40,64}$/).nullable(),
  files: z.array(MergeConflictFileSchema),
  categories: ConflictCategoryCountsSchema,
  manifestLockfileOnly: z.boolean(),
  pairwiseSummary: z.array(PairwiseMergeSummarySchema),
  semanticConflict: z.boolean(),
  semanticConflictDetail: z.string().max(1000).optional(),
}) satisfies z.ZodType<MergeConflictReport>;
