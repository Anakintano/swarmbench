import { z } from "zod";
import { CostProvenanceSchema, SCHEMA_VERSION, type CostProvenance } from "./enums.js";

/** Canonical billing-safe token & cost record. */
export interface TokenUsage {
  uncachedInputTokens: number;
  cacheReadInputTokens: number;
  cacheCreationInputTokens: number;
  outputTokens: number;
  reasoningOutputTokens: number;
  reasoningIncludedInOutput: boolean;
  costUsd: number | null;
  costProvenance: CostProvenance;
  costNote?: string | undefined;
}

export const TokenUsageSchema = z.object({
  uncachedInputTokens: z.number().int().nonnegative(),
  cacheReadInputTokens: z.number().int().nonnegative(),
  cacheCreationInputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  reasoningOutputTokens: z.number().int().nonnegative(),
  reasoningIncludedInOutput: z.boolean(),
  costUsd: z.number().finite().nonnegative().nullable(),
  costProvenance: CostProvenanceSchema,
  costNote: z.string().max(500).optional(),
}) satisfies z.ZodType<TokenUsage>;

export interface ModelPricingEntry {
  provider: string;
  inputPer1MTokensUsd: number;
  cacheReadPer1MTokensUsd: number | null;
  cacheCreationPer1MTokensUsd: number | null;
  outputPer1MTokensUsd: number;
  reasoningPer1MTokensUsd: number | null;
  notes?: string | undefined;
}

export const ModelPricingEntrySchema = z.object({
  provider: z.string().min(1).max(128),
  inputPer1MTokensUsd: z.number().finite().nonnegative(),
  cacheReadPer1MTokensUsd: z.number().finite().nonnegative().nullable(),
  cacheCreationPer1MTokensUsd: z.number().finite().nonnegative().nullable(),
  outputPer1MTokensUsd: z.number().finite().nonnegative(),
  reasoningPer1MTokensUsd: z.number().finite().nonnegative().nullable(),
  notes: z.string().max(1000).optional(),
}) satisfies z.ZodType<ModelPricingEntry>;

export interface PricingTable {
  schemaVersion: typeof SCHEMA_VERSION;
  asOf: string;
  source: string;
  sha256: string;
  currency: "USD";
  models: Record<string, ModelPricingEntry>;
}

export const PricingTableSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD date string"),
  source: z.string().min(1).max(1000),
  sha256: z.string().regex(/^[0-9a-f]{64}$/, "Expected 64-char lowercase hex SHA-256"),
  currency: z.literal("USD"),
  models: z.record(z.string().min(1), ModelPricingEntrySchema),
}) satisfies z.ZodType<PricingTable>;
