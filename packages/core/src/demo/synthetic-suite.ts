import {
  SCHEMA_VERSION,
  SYNTHETIC_LABEL,
  type BenchmarkResult,
  type ConflictCategory,
  type CouplingTag,
  type MergeConflictFile,
  type MergeConflictReport,
  type ResultConfigSummary,
  type ResultTaskSummary,
  type SubAgentRun,
  type TokenUsage,
  type TrialOutcome,
  type TrialStatus,
} from "../schema/index.js";
import { isManifestOrLockfile } from "../git/conflict-parser.js";
import { sumTokenUsage } from "../pricing/normalize.js";
import { aggregateSuite, buildPairedTasks } from "../stats/aggregate.js";
import { mulberry32 } from "../stats/prng.js";

export const DEFAULT_DEMO_SEED = 20261219;
export { SYNTHETIC_LABEL };

/**
 * Pure-TS FIPS 180-4 SHA-256 (UTF-8 input -> lowercase 64-char hex)
 * so the synthetic suite generator stays 100% browser-safe with zero `node:*` imports.
 */
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

function sha256HexPure(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x1_0000_0000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const w15 = w[i - 15] ?? 0;
      const w2 = w[i - 2] ?? 0;
      const s0 = rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3);
      const s1 = rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10);
      w[i] = ((w[i - 16] ?? 0) + s0 + (w[i - 7] ?? 0) + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + (SHA256_K[i] ?? 0) + (w[i] ?? 0)) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, "0"))
    .join("");
}

/** Minimal recursive sorted-key JSON serializer matching JCS for standard JSON payloads. */
function stableJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(stableJson).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableJson(v)}`).join(",")}}`;
}

const DEMO_CONFIGS: ResultConfigSummary[] = [
  {
    id: "single-agent",
    label: "Single Agent",
    strategy: "single",
    agentCount: 1,
    adapter: "fixture",
    model: "synthetic-demo-model",
    provider: "synthetic",
  },
  {
    id: "multi-agent-2",
    label: "Multi-Agent (2)",
    strategy: "parallel-worktrees",
    agentCount: 2,
    adapter: "fixture",
    model: "synthetic-demo-model",
    provider: "synthetic",
  },
  {
    id: "multi-agent-3",
    label: "Multi-Agent (3)",
    strategy: "parallel-worktrees",
    agentCount: 3,
    adapter: "fixture",
    model: "synthetic-demo-model",
    provider: "synthetic",
  },
];

const DEMO_TASKS: ResultTaskSummary[] = [
  // disjoint (3)
  {
    id: "dj-web-icons",
    title: "Add monochrome empty-state components for three settings panels",
    repoId: "repo-web",
    coupling: "disjoint",
    difficulty: "easy",
    language: "typescript",
  },
  {
    id: "dj-api-validators",
    title: "Add independent query validators for billing, audit, and export routes",
    repoId: "repo-api",
    coupling: "disjoint",
    difficulty: "easy",
    language: "typescript",
  },
  {
    id: "dj-cli-formatters",
    title: "Implement CSV, TSV, and plain-table formatters in separate modules",
    repoId: "repo-cli",
    coupling: "disjoint",
    difficulty: "medium",
    language: "typescript",
  },
  // read-heavy-audit (3)
  {
    id: "au-core-perms",
    title: "Audit path traversal guards and add missing edge-case tests",
    repoId: "repo-core",
    coupling: "read-heavy-audit",
    difficulty: "medium",
    language: "typescript",
  },
  {
    id: "au-api-ratelimit",
    title: "Trace rate-limit bypass paths across auth middleware handlers",
    repoId: "repo-api",
    coupling: "read-heavy-audit",
    difficulty: "hard",
    language: "go",
  },
  {
    id: "au-web-a11y",
    title: "Audit keyboard focus traps and ARIA sorting labels across tables",
    repoId: "repo-web",
    coupling: "read-heavy-audit",
    difficulty: "easy",
    language: "typescript",
  },
  // refactor (3)
  {
    id: "rf-core-config",
    title: "Split monolithic config loader into typed env and file readers",
    repoId: "repo-core",
    coupling: "refactor",
    difficulty: "medium",
    language: "typescript",
  },
  {
    id: "rf-cli-errors",
    title: "Migrate ad-hoc stderr strings to structured exit-code error types",
    repoId: "repo-cli",
    coupling: "refactor",
    difficulty: "medium",
    language: "typescript",
  },
  {
    id: "rf-api-logger",
    title: "Rename legacy logger module and relocate structured field helpers",
    repoId: "repo-api",
    coupling: "refactor",
    difficulty: "hard",
    language: "go",
  },
  // shared-interface (3)
  {
    id: "si-core-adapter",
    title: "Extend AgentAdapter contract with cancellation and output byte caps",
    repoId: "repo-core",
    coupling: "shared-interface",
    difficulty: "hard",
    language: "typescript",
  },
  {
    id: "si-api-pagination",
    title: "Switch list endpoint interface from offset tokens to cursor pagination",
    repoId: "repo-api",
    coupling: "shared-interface",
    difficulty: "medium",
    language: "go",
  },
  {
    id: "si-web-store",
    title: "Add empirical-only filter flag across shared state store and selectors",
    repoId: "repo-web",
    coupling: "shared-interface",
    difficulty: "medium",
    language: "typescript",
  },
  // hotspot (3)
  {
    id: "hs-api-router",
    title: "Register six new webhook routes and middleware inside central router.go",
    repoId: "repo-api",
    coupling: "hotspot",
    difficulty: "hard",
    language: "go",
  },
  {
    id: "hs-core-index",
    title: "Update core schema barrel, parser switch, and validator dispatch table",
    repoId: "repo-core",
    coupling: "hotspot",
    difficulty: "hard",
    language: "typescript",
  },
  {
    id: "hs-cli-main",
    title: "Wire subcommand flags, error mapper, and help table inside cli main",
    repoId: "repo-cli",
    coupling: "hotspot",
    difficulty: "medium",
    language: "typescript",
  },
];

interface PlannedOutcome {
  status: TrialStatus;
  conflictCategory?: ConflictCategory;
  conflictPath?: string;
  lockfileOnly?: boolean;
  message?: string;
}

const SLICE_PROFILES: Record<
  CouplingTag,
  {
    baseMs: number;
    baseUncached: number;
    baseCacheRead: number;
    baseCacheCreate: number;
    baseOutput: number;
    timeMult: Record<string, number>;
    tokMult: Record<string, number>;
    outcomes: Record<string, PlannedOutcome[]>; // exactly 9 slots per config (3 tasks * 3 trials)
  }
> = {
  disjoint: {
    baseMs: 92_000,
    baseUncached: 18_000,
    baseCacheRead: 42_000,
    baseCacheCreate: 12_000,
    baseOutput: 6_500,
    timeMult: { "single-agent": 1.0, "multi-agent-2": 0.58, "multi-agent-3": 0.48 },
    tokMult: { "single-agent": 1.0, "multi-agent-2": 1.55, "multi-agent-3": 2.25 },
    outcomes: {
      "single-agent": [
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
        { status: "pass" },
        { status: "timeout" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
      ],
      "multi-agent-2": [
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "package-lock.json",
          lockfileOnly: true,
          message: "CONFLICT (content): Merge conflict in package-lock.json",
        },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
      ],
      "multi-agent-3": [
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "pnpm-lock.yaml",
          lockfileOnly: true,
          message: "CONFLICT (content): Merge conflict in pnpm-lock.yaml",
        },
        { status: "pass" },
      ],
    },
  },
  "read-heavy-audit": {
    baseMs: 118_000,
    baseUncached: 26_000,
    baseCacheRead: 78_000,
    baseCacheCreate: 18_000,
    baseOutput: 7_200,
    timeMult: { "single-agent": 1.0, "multi-agent-2": 0.65, "multi-agent-3": 0.62 },
    tokMult: { "single-agent": 1.0, "multi-agent-2": 1.7, "multi-agent-3": 2.4 },
    outcomes: {
      "single-agent": [
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
      ],
      "multi-agent-2": [
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
      ],
      "multi-agent-3": [
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
        { status: "pass" },
        { status: "timeout" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
      ],
    },
  },
  refactor: {
    baseMs: 145_000,
    baseUncached: 24_000,
    baseCacheRead: 66_000,
    baseCacheCreate: 15_000,
    baseOutput: 9_800,
    timeMult: { "single-agent": 1.0, "multi-agent-2": 0.85, "multi-agent-3": 1.1 },
    tokMult: { "single-agent": 1.0, "multi-agent-2": 2.0, "multi-agent-3": 2.8 },
    outcomes: {
      "single-agent": [
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
      ],
      "multi-agent-2": [
        { status: "pass" },
        { status: "semantic-conflict" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "rename/delete",
          conflictPath: "src/config-loader.ts",
          message:
            "CONFLICT (rename/delete): src/config-loader.ts renamed to src/config/loader.ts in worker-0, deleted in worker-1",
        },
        { status: "pass" },
        { status: "semantic-conflict" },
        { status: "pass" },
      ],
      "multi-agent-3": [
        { status: "pass" },
        { status: "semantic-conflict" },
        {
          status: "conflict",
          conflictCategory: "directory/file",
          conflictPath: "src/errors",
          message: "CONFLICT (file/directory): directory in the way of src/errors from worker-2",
        },
        { status: "pass" },
        { status: "semantic-conflict" },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "rename/rename",
          conflictPath: "pkg/logger/old.go",
          message:
            "CONFLICT (rename/rename): pkg/logger/old.go renamed to pkg/log/core.go in worker-0 and pkg/telemetry/log.go in worker-1",
        },
        { status: "semantic-conflict" },
        { status: "pass" },
      ],
    },
  },
  "shared-interface": {
    baseMs: 136_000,
    baseUncached: 22_000,
    baseCacheRead: 58_000,
    baseCacheCreate: 14_000,
    baseOutput: 8_900,
    timeMult: { "single-agent": 1.0, "multi-agent-2": 1.08, "multi-agent-3": 1.3 },
    tokMult: { "single-agent": 1.0, "multi-agent-2": 2.3, "multi-agent-3": 3.05 },
    outcomes: {
      "single-agent": [
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
      ],
      "multi-agent-2": [
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "src/adapters/types.ts",
          message: "CONFLICT (content): Merge conflict in src/adapters/types.ts",
        },
        { status: "pass" },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "add/add",
          conflictPath: "pkg/api/cursor.go",
          message: "CONFLICT (add/add): Merge conflict in pkg/api/cursor.go",
        },
        { status: "semantic-conflict" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
      ],
      "multi-agent-3": [
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "src/adapters/types.ts",
          message: "CONFLICT (content): Merge conflict in src/adapters/types.ts",
        },
        { status: "semantic-conflict" },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "add/add",
          conflictPath: "pkg/api/cursor.go",
          message: "CONFLICT (add/add): Merge conflict in pkg/api/cursor.go",
        },
        { status: "timeout" },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "src/state/store.ts",
          message: "CONFLICT (content): Merge conflict in src/state/store.ts",
        },
        { status: "semantic-conflict" },
        { status: "pass" },
      ],
    },
  },
  hotspot: {
    baseMs: 158_000,
    baseUncached: 28_000,
    baseCacheRead: 72_000,
    baseCacheCreate: 16_000,
    baseOutput: 10_400,
    timeMult: { "single-agent": 1.0, "multi-agent-2": 1.35, "multi-agent-3": 1.55 },
    tokMult: { "single-agent": 1.0, "multi-agent-2": 2.6, "multi-agent-3": 3.4 },
    outcomes: {
      "single-agent": [
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "pass" },
        { status: "fail" },
        { status: "pass" },
        { status: "pass" },
        { status: "timeout" },
        { status: "pass" },
      ],
      "multi-agent-2": [
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "internal/router.go",
          message: "CONFLICT (content): Merge conflict in internal/router.go",
        },
        {
          status: "conflict",
          conflictCategory: "modify/delete",
          conflictPath: "internal/router_legacy.go",
          message:
            "CONFLICT (modify/delete): internal/router_legacy.go deleted in worker-1 and modified in worker-0",
        },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "src/schema/index.ts",
          message: "CONFLICT (content): Merge conflict in src/schema/index.ts",
        },
        { status: "semantic-conflict" },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "src/cli/main.ts",
          message: "CONFLICT (content): Merge conflict in src/cli/main.ts",
        },
        {
          status: "conflict",
          conflictCategory: "modify/delete",
          conflictPath: "src/cli/help-table.ts",
          message:
            "CONFLICT (modify/delete): src/cli/help-table.ts deleted in worker-0 and modified in worker-1",
        },
        { status: "pass" },
      ],
      "multi-agent-3": [
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "internal/router.go",
          message: "CONFLICT (content): Merge conflict in internal/router.go",
        },
        {
          status: "conflict",
          conflictCategory: "modify/delete",
          conflictPath: "internal/router_legacy.go",
          message:
            "CONFLICT (modify/delete): internal/router_legacy.go deleted in worker-2 and modified in worker-0",
        },
        {
          status: "conflict",
          conflictCategory: "rename/delete",
          conflictPath: "internal/middleware.go",
          message:
            "CONFLICT (rename/delete): internal/middleware.go renamed to internal/mw.go in worker-1, deleted in worker-2",
        },
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "src/schema/index.ts",
          message: "CONFLICT (content): Merge conflict in src/schema/index.ts",
        },
        { status: "semantic-conflict" },
        { status: "pass" },
        {
          status: "conflict",
          conflictCategory: "content",
          conflictPath: "src/cli/main.ts",
          message: "CONFLICT (content): Merge conflict in src/cli/main.ts",
        },
        {
          status: "conflict",
          conflictCategory: "modify/delete",
          conflictPath: "src/cli/help-table.ts",
          message:
            "CONFLICT (modify/delete): src/cli/help-table.ts deleted in worker-1 and modified in worker-2",
        },
        { status: "pass" },
      ],
    },
  },
};

function emptyCategoryCounts(): Record<ConflictCategory, number> {
  return {
    content: 0,
    "modify/delete": 0,
    "add/add": 0,
    "rename/delete": 0,
    "rename/rename": 0,
    "directory/file": 0,
    other: 0,
  };
}

// Illustrative synthetic rates per 1M tokens (USD) matching default-pricing.json "synthetic-demo-model".
const SYNTH_RATES = {
  input: 3.0,
  cacheRead: 0.3,
  cacheCreate: 3.75,
  output: 15.0,
} as const;

function makeSyntheticUsage(
  uncachedInputTokens: number,
  cacheReadInputTokens: number,
  cacheCreationInputTokens: number,
  outputTokens: number,
): TokenUsage {
  const costUsd =
    (uncachedInputTokens / 1_000_000) * SYNTH_RATES.input +
    (cacheReadInputTokens / 1_000_000) * SYNTH_RATES.cacheRead +
    (cacheCreationInputTokens / 1_000_000) * SYNTH_RATES.cacheCreate +
    (outputTokens / 1_000_000) * SYNTH_RATES.output;
  return {
    uncachedInputTokens,
    cacheReadInputTokens,
    cacheCreationInputTokens,
    outputTokens,
    reasoningOutputTokens: 0,
    reasoningIncludedInOutput: false,
    costUsd: Number(costUsd.toFixed(6)),
    costProvenance: "estimated",
    costNote: "Illustrative synthetic demo pricing ($3/$0.30/$3.75/$15 per 1M tokens)",
  };
}

export interface GenerateSyntheticSuiteOptions {
  seed?: number | undefined;
  bootstrapIterations?: number | undefined;
}

export function generateSyntheticSuite(
  opts: GenerateSyntheticSuiteOptions = {},
): BenchmarkResult {
  const seed = (opts.seed ?? DEFAULT_DEMO_SEED) >>> 0;
  const bootstrapIterations = opts.bootstrapIterations ?? 10_000;
  const rng = mulberry32(seed);
  const trialsPerTask = 3;

  const baseSha = "deadbeef0123456789abcdef0123456789abcdef";
  const mergedOid = "0123456789abcdef0123456789abcdef01234567";

  const trials: TrialOutcome[] = [];
  const couplingSeenCount = new Map<CouplingTag, number>();

  for (const task of DEMO_TASKS) {
    const profile = SLICE_PROFILES[task.coupling];
    const taskSlotBase = (couplingSeenCount.get(task.coupling) ?? 0) * trialsPerTask;
    couplingSeenCount.set(task.coupling, (couplingSeenCount.get(task.coupling) ?? 0) + 1);

    for (let t = 0; t < trialsPerTask; t += 1) {
      const slotIdx = taskSlotBase + t;
      for (const cfg of DEMO_CONFIGS) {
        const plan = profile.outcomes[cfg.id]?.[slotIdx] ?? { status: "fail" };
        const jitterTime = 0.92 + rng() * 0.16;
        const jitterTok = 0.93 + rng() * 0.14;
        const wallClockMs = Math.round(
          profile.baseMs *
            (profile.timeMult[cfg.id] ?? 1) *
            jitterTime *
            (plan.status === "timeout" ? 1.85 : 1),
        );
        const tokMult = profile.tokMult[cfg.id] ?? 1;
        const perAgentScale = (tokMult / cfg.agentCount) * jitterTok;

        const branchNames: string[] = [];
        const subAgents: SubAgentRun[] = [];
        for (let w = 0; w < cfg.agentCount; w += 1) {
          const branchName = `sb/demo/${task.id}/${cfg.id}/t${t}/w${w}`;
          branchNames.push(branchName);
          const usage = makeSyntheticUsage(
            Math.round(profile.baseUncached * perAgentScale),
            Math.round(profile.baseCacheRead * perAgentScale),
            Math.round(profile.baseCacheCreate * perAgentScale),
            Math.round(profile.baseOutput * perAgentScale),
          );
          const branchCheckPassed =
            plan.status === "pass" || plan.status === "semantic-conflict"
              ? true
              : plan.status === "conflict"
                ? w === 0
                : false;
          subAgents.push({
            role: cfg.agentCount === 1 ? "solo" : "worker",
            workerIndex: w,
            branchName,
            wallClockMs: Math.round(wallClockMs * (0.78 + rng() * 0.2)),
            exitCode: plan.status === "timeout" ? null : 0,
            branchCheckPassed,
            claimedSuccess: plan.status === "pass" || plan.status === "semantic-conflict",
            usage,
            patchBytes: 600 + Math.floor(rng() * 3400),
          });
        }

        const totalUsage = sumTokenUsage(subAgents.map((s) => s.usage));
        let conflict: MergeConflictReport | null = null;
        if (cfg.agentCount >= 2) {
          const b0 = branchNames[0] ?? "w0";
          const b1 = branchNames[1] ?? "w1";
          const categories = emptyCategoryCounts();
          const files: MergeConflictFile[] = [];

          if (plan.status === "conflict") {
            const cat = plan.conflictCategory ?? "content";
            const filePath = plan.conflictPath ?? "src/index.ts";
            const isLock = plan.lockfileOnly ?? isManifestOrLockfile(filePath);
            categories[cat] += 1;
            files.push({
              path: filePath,
              category: cat,
              isManifestOrLockfile: isLock,
              message: plan.message ?? `CONFLICT (${cat}): Merge conflict in ${filePath}`,
              betweenBranches: [b0, b1],
            });
            conflict = {
              hasConflicts: true,
              mergeTreeExitCode: 1,
              baseSha,
              branchOrder: branchNames,
              mergedTreeOid: null,
              files,
              categories,
              manifestLockfileOnly: files.every((f) => f.isManifestOrLockfile),
              pairwiseSummary: [
                {
                  branchA: b0,
                  branchB: b1,
                  exitCode: 1,
                  conflictCount: 1,
                  manifestLockfileOnly: isLock,
                },
              ],
              semanticConflict: false,
            };
          } else if (plan.status === "semantic-conflict") {
            conflict = {
              hasConflicts: false,
              mergeTreeExitCode: 0,
              baseSha,
              branchOrder: branchNames,
              mergedTreeOid: mergedOid,
              files: [],
              categories,
              manifestLockfileOnly: false,
              pairwiseSummary: [
                {
                  branchA: b0,
                  branchB: b1,
                  exitCode: 0,
                  conflictCount: 0,
                  manifestLockfileOnly: false,
                },
              ],
              semanticConflict: true,
              semanticConflictDetail:
                "Clean git merge-tree exit 0, worker branch checks passed independently, post-merge verifier failed.",
            };
          } else {
            conflict = {
              hasConflicts: false,
              mergeTreeExitCode: 0,
              baseSha,
              branchOrder: branchNames,
              mergedTreeOid: mergedOid,
              files: [],
              categories,
              manifestLockfileOnly: false,
              pairwiseSummary: [
                {
                  branchA: b0,
                  branchB: b1,
                  exitCode: 0,
                  conflictCount: 0,
                  manifestLockfileOnly: false,
                },
              ],
              semanticConflict: false,
            };
          }
        }

        const passed = plan.status === "pass";
        const verifierPassed = passed;
        const verifierExitCode =
          plan.status === "conflict" || plan.status === "timeout"
            ? null
            : passed
              ? 0
              : 1;

        const outcome: TrialOutcome = {
          trialId: `${task.id}__${cfg.id}__t${t}`,
          taskId: task.id,
          repoId: task.repoId,
          coupling: task.coupling,
          configId: cfg.id,
          trialIndex: t,
          status: plan.status,
          passed,
          verifierExitCode,
          verifierPassed,
          wallClockMs,
          totalUsage,
          subAgents,
          conflict,
          provenance: "synthetic",
        };
        if (plan.status === "timeout") {
          outcome.errorMessage = "Simulated agent wall-clock timeout exceeded.";
        }
        trials.push(outcome);
      }
    }
  }

  const baselineConfigId = "single-agent";
  const pairedTasks = DEMO_CONFIGS.filter((c) => c.id !== baselineConfigId).flatMap((cfg) =>
    buildPairedTasks(baselineConfigId, cfg.id, trials, DEMO_TASKS),
  );

  const aggregates = aggregateSuite(
    {
      configs: DEMO_CONFIGS,
      tasks: DEMO_TASKS,
      trials,
      baselineConfigId,
    },
    {
      empiricalOnly: false,
      couplingFilter: "all",
      seed,
      bootstrapIterations,
    },
  );

  const pricingSha256 = sha256HexPure("swarmbench-synthetic-pricing-v1");
  const tasksDigest = sha256HexPure(stableJson(DEMO_TASKS));
  const configsDigest = sha256HexPure(stableJson(DEMO_CONFIGS));
  const trialsDigest = sha256HexPure(stableJson(trials));
  const contentPayload = {
    schemaVersion: SCHEMA_VERSION,
    suiteId: "swarmbench-synthetic-demo",
    fairnessMode: "budget-matched",
    provenance: "synthetic",
    seed,
    bootstrapIterations,
    pricingSha256,
    tasksDigest,
    configsDigest,
    trialsDigest,
  };
  const contentHash = sha256HexPure(stableJson(contentPayload));

  const manifestWithoutHash = {
    schemaVersion: SCHEMA_VERSION,
    runId: `synthetic-demo-${seed}`,
    startedAt: "2026-12-19T00:00:00.000Z",
    finishedAt: "2026-12-19T00:00:00.000Z",
    suiteId: "swarmbench-synthetic-demo",
    fairnessMode: "budget-matched" as const,
    provenance: "synthetic" as const,
    seed,
    bootstrapIterations,
    toolVersion: "0.1.0",
    nodeVersion: "browser-safe",
    gitVersion: null,
    osPlatform: "synthetic",
    pricingAsOf: "2026-12-19",
    pricingSha256,
    tasksDigest,
    configsDigest,
    trialsDigest,
    contentHash,
  };
  const manifestHash = sha256HexPure(stableJson(manifestWithoutHash));

  return {
    schemaVersion: SCHEMA_VERSION,
    suite: {
      id: "swarmbench-synthetic-demo",
      name: "swarmbench Synthetic Paired Demo Suite",
      description:
        "Deterministic simulated dataset illustrating Simpson's paradox across task coupling classes (15 tasks, 4 repos, 3 configs, 3 trials each = 135 trials). NOT empirical measurements.",
      fairnessMode: "budget-matched",
      baselineConfigId,
      trialsPerTask,
    },
    provenance: "synthetic",
    syntheticNotice: {
      isSynthetic: true,
      syntheticLabel: SYNTHETIC_LABEL,
      generatorVersion: "1.0.0",
      seed,
      assumptions: [
        "All pass/fail outcomes, durations, token counts, and merge conflicts are procedurally generated for UI, statistics, and report verification.",
        "Not empirical measurements of any live model or coding agent CLI.",
        "Pricing uses illustrative synthetic rates ($3.00/1M uncached input, $0.30/1M cache read, $3.75/1M cache creation, $15.00/1M output) marked costProvenance: 'estimated'.",
        "Sample size N = 15 tasks across 4 repos is intentionally underpowered (< 20 tasks) to exercise honest uncertainty warnings.",
      ],
    },
    manifest: {
      ...manifestWithoutHash,
      manifestHash,
    },
    configs: DEMO_CONFIGS,
    tasks: DEMO_TASKS,
    trials,
    pairedTasks,
    aggregates,
  };
}
