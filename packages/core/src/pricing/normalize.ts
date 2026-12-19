import type { CostProvenance, TokenUsage } from "../schema/index.js";

export const UNKNOWN_USAGE: Readonly<TokenUsage> = Object.freeze({
  uncachedInputTokens: 0,
  cacheReadInputTokens: 0,
  cacheCreationInputTokens: 0,
  outputTokens: 0,
  reasoningOutputTokens: 0,
  reasoningIncludedInOutput: false,
  costUsd: null,
  costProvenance: "unknown",
});

export interface NormalizeUsageInput {
  uncachedInputTokens?: number | undefined;
  cacheReadInputTokens?: number | undefined;
  cacheCreationInputTokens?: number | undefined;
  outputTokens?: number | undefined;
  reasoningOutputTokens?: number | undefined;
  reasoningIncludedInOutput?: boolean | undefined;
  costUsd?: number | null | undefined;
  costProvenance?: CostProvenance | undefined;
  costNote?: string | undefined;
}

function toNonNegInt(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.floor(value);
}

export function normalizeUsage(input: NormalizeUsageInput): TokenUsage {
  const costUsd =
    typeof input.costUsd === "number" && Number.isFinite(input.costUsd) && input.costUsd >= 0
      ? input.costUsd
      : null;
  const costProvenance: CostProvenance =
    costUsd === null ? "unknown" : (input.costProvenance ?? "estimated");

  const usage: TokenUsage = {
    uncachedInputTokens: toNonNegInt(input.uncachedInputTokens),
    cacheReadInputTokens: toNonNegInt(input.cacheReadInputTokens),
    cacheCreationInputTokens: toNonNegInt(input.cacheCreationInputTokens),
    outputTokens: toNonNegInt(input.outputTokens),
    reasoningOutputTokens: toNonNegInt(input.reasoningOutputTokens),
    reasoningIncludedInOutput: input.reasoningIncludedInOutput ?? false,
    costUsd,
    costProvenance,
  };
  if (input.costNote !== undefined) {
    usage.costNote = input.costNote;
  }
  return usage;
}

export function computeTotalTokens(usage: TokenUsage): number {
  const base =
    usage.uncachedInputTokens +
    usage.cacheReadInputTokens +
    usage.cacheCreationInputTokens +
    usage.outputTokens;
  return usage.reasoningIncludedInOutput ? base : base + usage.reasoningOutputTokens;
}

export function sumTokenUsage(items: readonly TokenUsage[]): TokenUsage {
  if (items.length === 0) {
    return { ...UNKNOWN_USAGE };
  }

  let uncachedInputTokens = 0;
  let cacheReadInputTokens = 0;
  let cacheCreationInputTokens = 0;
  let outputTokens = 0;
  let reasoningOutputTokens = 0;
  let separateReasoning = 0;
  let knownCost = 0;
  let anyUnknown = false;
  let anyEstimated = false;
  let allIncluded = true;

  for (const item of items) {
    uncachedInputTokens += item.uncachedInputTokens;
    cacheReadInputTokens += item.cacheReadInputTokens;
    cacheCreationInputTokens += item.cacheCreationInputTokens;
    outputTokens += item.outputTokens;
    reasoningOutputTokens += item.reasoningOutputTokens;
    if (!item.reasoningIncludedInOutput) {
      allIncluded = false;
      separateReasoning += item.reasoningOutputTokens;
    }
    if (item.costUsd === null || item.costProvenance === "unknown") {
      anyUnknown = true;
    } else {
      knownCost += item.costUsd;
      if (item.costProvenance === "estimated") {
        anyEstimated = true;
      }
    }
  }

  // If mixing included and non-included records, fold non-included reasoning into outputTokens
  // so total billed output stays consistent and reasoningIncludedInOutput is accurate.
  const mixedReasoning = !allIncluded && items.some((i) => i.reasoningIncludedInOutput);
  if (mixedReasoning) {
    outputTokens += separateReasoning;
  }

  const costProvenance: CostProvenance = anyUnknown
    ? "unknown"
    : anyEstimated
      ? "estimated"
      : "reported";

  return {
    uncachedInputTokens,
    cacheReadInputTokens,
    cacheCreationInputTokens,
    outputTokens,
    reasoningOutputTokens,
    reasoningIncludedInOutput: mixedReasoning ? true : allIncluded,
    costUsd: anyUnknown ? null : knownCost,
    costProvenance,
  };
}
