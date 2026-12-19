import {
  TokenUsageSchema,
  type TokenUsage,
  type UsageParserKind,
} from "../schema/index.js";
import { normalizeUsage, UNKNOWN_USAGE } from "../pricing/normalize.js";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function asNum(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function tryParseJsonObjects(raw: string): Record<string, unknown>[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return [];
  }
  const results: Record<string, unknown>[] = [];
  try {
    const parsed: unknown = JSON.parse(trimmed);
    const rec = asRecord(parsed);
    if (rec) {
      results.push(rec);
      return results;
    }
  } catch {
    // Fallback to JSONL scanning.
  }
  for (const line of trimmed.split(/\r?\n/)) {
    const l = line.trim();
    if (!l.startsWith("{") || !l.endsWith("}")) {
      continue;
    }
    try {
      const parsed: unknown = JSON.parse(l);
      const rec = asRecord(parsed);
      if (rec) {
        results.push(rec);
      }
    } catch {
      // Ignore non-JSON lines.
    }
  }
  return results;
}

function parseClaude(raw: string): TokenUsage {
  const objects = tryParseJsonObjects(raw);
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const obj = objects[i];
    if (!obj) {
      continue;
    }
    const usage = asRecord(obj.usage) ?? obj;
    const input = asNum(usage.input_tokens);
    const output = asNum(usage.output_tokens);
    if (input === undefined && output === undefined) {
      continue;
    }
    const totalCost = asNum(obj.total_cost_usd) ?? asNum(usage.total_cost_usd);
    // Claude input_tokens EXCLUDES cache_read_input_tokens and cache_creation_input_tokens.
    return normalizeUsage({
      uncachedInputTokens: input ?? 0,
      cacheReadInputTokens: asNum(usage.cache_read_input_tokens) ?? 0,
      cacheCreationInputTokens: asNum(usage.cache_creation_input_tokens) ?? 0,
      outputTokens: output ?? 0,
      reasoningOutputTokens: 0,
      reasoningIncludedInOutput: false,
      costUsd: totalCost ?? null,
      costProvenance: totalCost !== undefined ? "estimated" : "unknown",
      costNote:
        totalCost !== undefined
          ? "Claude Code total_cost_usd is client-side estimated."
          : undefined,
    });
  }
  return { ...UNKNOWN_USAGE };
}

function parseCodex(raw: string): TokenUsage {
  const objects = tryParseJsonObjects(raw);
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const obj = objects[i];
    if (!obj) {
      continue;
    }
    const usage = asRecord(obj.usage) ?? asRecord(asRecord(obj.info)?.last_token_usage) ?? obj;
    const totalInput = asNum(usage.input_tokens);
    const output = asNum(usage.output_tokens);
    if (totalInput === undefined && output === undefined) {
      continue;
    }
    const cached = asNum(usage.cached_input_tokens) ?? 0;
    const reasoning = asNum(usage.reasoning_output_tokens) ?? 0;
    // OpenAI/Codex input_tokens INCLUDES cached_input_tokens; output_tokens INCLUDES reasoning.
    return normalizeUsage({
      uncachedInputTokens: Math.max(0, (totalInput ?? 0) - cached),
      cacheReadInputTokens: cached,
      cacheCreationInputTokens: 0,
      outputTokens: output ?? 0,
      reasoningOutputTokens: reasoning,
      reasoningIncludedInOutput: true,
      costUsd: null,
      costProvenance: "unknown",
    });
  }
  return { ...UNKNOWN_USAGE };
}

function parseGemini(raw: string): TokenUsage {
  const objects = tryParseJsonObjects(raw);
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const obj = objects[i];
    if (!obj) {
      continue;
    }
    const meta = asRecord(obj.usageMetadata) ?? asRecord(obj.usage) ?? obj;
    const prompt = asNum(meta.promptTokenCount);
    const candidates = asNum(meta.candidatesTokenCount);
    if (prompt === undefined && candidates === undefined) {
      continue;
    }
    const cached = asNum(meta.cachedContentTokenCount) ?? 0;
    const thoughts = asNum(meta.thoughtsTokenCount) ?? 0;
    const total = asNum(meta.totalTokenCount);
    const uncached = Math.max(0, (prompt ?? 0) - cached);
    const out = candidates ?? 0;
    // Infer whether thoughts are included in candidatesTokenCount via totalTokenCount sum check.
    const included =
      total !== undefined && thoughts > 0 ? Math.abs(total - ((prompt ?? 0) + out)) <= 1 : false;

    return normalizeUsage({
      uncachedInputTokens: uncached,
      cacheReadInputTokens: cached,
      cacheCreationInputTokens: 0,
      outputTokens: out,
      reasoningOutputTokens: thoughts,
      reasoningIncludedInOutput: included,
      costUsd: null,
      costProvenance: "unknown",
    });
  }
  return { ...UNKNOWN_USAGE };
}

function parseAider(raw: string): TokenUsage {
  const objects = tryParseJsonObjects(raw);
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const obj = objects[i];
    if (!obj) {
      continue;
    }
    const prompt = asNum(obj.prompt_tokens) ?? asNum(obj.input_tokens);
    const completion = asNum(obj.completion_tokens) ?? asNum(obj.output_tokens);
    const cost = asNum(obj.total_cost) ?? asNum(obj.cost_usd) ?? asNum(obj.cost);
    if (prompt === undefined && completion === undefined && cost === undefined) {
      continue;
    }
    return normalizeUsage({
      uncachedInputTokens: prompt ?? 0,
      cacheReadInputTokens: asNum(obj.cache_read_tokens) ?? 0,
      cacheCreationInputTokens: asNum(obj.cache_write_tokens) ?? 0,
      outputTokens: completion ?? 0,
      reasoningOutputTokens: 0,
      reasoningIncludedInOutput: false,
      costUsd: cost ?? null,
      costProvenance: cost !== undefined ? "estimated" : "unknown",
      costNote: cost !== undefined ? "Self-reported aider cost estimate." : undefined,
    });
  }
  return { ...UNKNOWN_USAGE };
}

function parseGeneric(raw: string): TokenUsage {
  const objects = tryParseJsonObjects(raw);
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const obj = objects[i];
    if (!obj) {
      continue;
    }
    const parsed = TokenUsageSchema.safeParse(obj);
    if (parsed.success) {
      return parsed.data;
    }
    const nested = asRecord(obj.usage);
    if (nested) {
      const nestedParsed = TokenUsageSchema.safeParse(nested);
      if (nestedParsed.success) {
        return nestedParsed.data;
      }
    }
  }
  return { ...UNKNOWN_USAGE };
}

export function parseUsageOutput(kind: UsageParserKind, rawOutput: string): TokenUsage {
  switch (kind) {
    case "claude":
      return parseClaude(rawOutput);
    case "codex":
      return parseCodex(rawOutput);
    case "gemini":
      return parseGemini(rawOutput);
    case "aider":
      return parseAider(rawOutput);
    case "generic":
      return parseGeneric(rawOutput);
    case "none":
      return { ...UNKNOWN_USAGE };
  }
}
