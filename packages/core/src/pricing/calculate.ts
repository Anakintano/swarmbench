import type { PricingTable, TokenUsage } from "../schema/index.js";

/**
 * Computes USD cost for canonical TokenUsage against a versioned PricingTable.
 * - Unknown model -> costUsd: null, costProvenance: "unknown" (never guesses).
 * - Respects `reasoningIncludedInOutput` to prevent double-counting reasoning tokens.
 * - If non-zero cache or reasoning tokens lack an explicit price rate in the entry,
 *   returns costUsd: null, costProvenance: "unknown" rather than silently treating them as $0.
 */
export function calculateCost(
  usage: TokenUsage,
  model: string,
  pricing: PricingTable,
): TokenUsage {
  const entry = pricing.models[model];
  if (!entry) {
    return {
      ...usage,
      costUsd: null,
      costProvenance: "unknown",
      costNote: `Model '${model}' is absent from pricing table (asOf ${pricing.asOf})`,
    };
  }

  let total =
    (usage.uncachedInputTokens / 1_000_000) * entry.inputPer1MTokensUsd +
    (usage.outputTokens / 1_000_000) * entry.outputPer1MTokensUsd;

  if (usage.cacheReadInputTokens > 0) {
    if (entry.cacheReadPer1MTokensUsd === null) {
      return {
        ...usage,
        costUsd: null,
        costProvenance: "unknown",
        costNote: `Missing cacheReadPer1MTokensUsd rate for '${model}'`,
      };
    }
    total += (usage.cacheReadInputTokens / 1_000_000) * entry.cacheReadPer1MTokensUsd;
  }

  if (usage.cacheCreationInputTokens > 0) {
    if (entry.cacheCreationPer1MTokensUsd === null) {
      return {
        ...usage,
        costUsd: null,
        costProvenance: "unknown",
        costNote: `Missing cacheCreationPer1MTokensUsd rate for '${model}'`,
      };
    }
    total += (usage.cacheCreationInputTokens / 1_000_000) * entry.cacheCreationPer1MTokensUsd;
  }

  if (!usage.reasoningIncludedInOutput && usage.reasoningOutputTokens > 0) {
    const rate = entry.reasoningPer1MTokensUsd;
    if (rate === null) {
      return {
        ...usage,
        costUsd: null,
        costProvenance: "unknown",
        costNote: `Missing reasoningPer1MTokensUsd rate for '${model}'`,
      };
    }
    total += (usage.reasoningOutputTokens / 1_000_000) * rate;
  }

  const noteParts: string[] = [];
  if (usage.costNote) {
    noteParts.push(usage.costNote);
  }
  noteParts.push(`Computed from pricing table asOf ${pricing.asOf}`);

  return {
    ...usage,
    costUsd: Number(total.toFixed(8)),
    costProvenance: "estimated",
    costNote: noteParts.join("; "),
  };
}
