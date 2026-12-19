# swarmbench Technical Architecture

> **Status:** Locked v0.1 specification (`https://github.com/vitronium/swarmbench`)  
> **Thesis:** Paired, reproducible `1-agent vs N-agent` software-engineering benchmarks on real git worktrees — answering *"Are multiple AI coding agents actually better than one?"*

---

## 1. Identity, Differentiation & v0.1 Anti-Goals

### Name Disambiguation (Must appear above the fold in `README.md`, `<title>`, and HTML reports)
- **`swarmbench` (`vitronium/swarmbench`)**: Open-source TypeScript benchmark platform for paired single-agent vs multi-agent coding evaluations on real git worktrees with merge-conflict taxonomy, semantic conflict detection, and Cost/Time Pareto analysis.
- **Not** `ying1973/SwarmBench` (`arXiv:2608.30661`, Python general LLM orchestrator benchmark).
- **Not** `x66ccff/swarmbench` (`arXiv:2505.04364`, Python 2D-grid swarm dynamics benchmark).

### Research Context
- **Closest neighbor:** `CooperBench` (`arXiv:2601.13295` — multi-agent coding collaboration).
- **Adjacent tooling:** SWE-bench family, Terminal-Bench / Harbor, Aider Polyglot, Inspect AI, Promptfoo.
- **Unique wedge:** Paired `1-agent vs N-agent` comparisons on shared base commits, non-destructive `git merge-tree` conflict taxonomy + semantic conflict detection, cache-aware normalized token/cost ledger, zero-dep rigorous paired statistics, Cost/Time Pareto tags, YAML task specs, CI-ready CLI, and offline self-contained HTML/Markdown/JUnit/SWE-bench/OTel reports.

### v0.1 Anti-Goals (Explicitly Out of Scope)
- No public crowd leaderboard backend, database, cloud SaaS, or auth.
- No proprietary multi-agent orchestration framework (agents run via external CLIs or fixtures).
- No LLM-as-a-judge primary grader (primary outcome is deterministic verifier exit code + git merge check).
- No built-in direct-HTTP coding agent loop.
- No unattributed synthetic data mixed into empirical aggregates.

---

## 2. Verified Runtime & Dependencies

Verified on the target Windows host and npm registry (2026-12-19):

| Component | Verified Version | Purpose |
| :--- | :--- | :--- |
| Node.js | `v26.13.1` (`engines: ">=22.0.0"`) | Runtime |
| npm | `11.20.0` | Workspaces monorepo |
| Git | `2.56.1.windows.2` | Worktrees & `merge-tree --write-tree -z` |
| `zod` | `^4.6.7` | Runtime validation & native Draft 2020-12 JSON Schema export |
| `yaml` | `^2.9.1` | Safe YAML 1.2 parsing (`schema: "core"`) |
| `canonicalize` | `^5.1.0` | RFC 8785 JCS canonicalization (Apache-2.0) |
| `commander` | `^15.1.0` | CLI subcommands & flag parsing |
| `react` / `react-dom` | `^19.3.1` | Static web dashboard (`apps/web`) |
| `lucide-react` | `^1.94.0` | Minimal crisp monochrome UI icons |
| `vite` | `^8.4.4` | Frontend build & dev server |
| `@vitejs/plugin-react` | `^6.3.1` | React Vite plugin |
| `typescript` | `^7.1.2` | Strict compilation across workspaces |
| `vitest` | `^5.1.2` | Unit, statistical, security & integration tests |
| `tsx` | `^4.23.16` | Direct TypeScript execution for build/utility scripts |
| `@types/node` | `^26.6.12` | Node type definitions |
| `@types/react` / `@types/react-dom` | `^19.3.4` / `^19.3.0` | React type definitions |

> **Windows Git path note:** In some Windows PowerShell sessions `git` is installed at `C:\Program Files\Git\cmd\git.exe` without being on `PATH`. The Node git wrapper MUST resolve `SWARMBENCH_GIT_BIN` / `--git-bin` first, then `git` on `PATH`, and fail with exit code `3` and an actionable message if unavailable.

> **Zero extra deps:** The statistics engine, Pareto classifier, PRNG, SVG charts, HTML/Markdown/JUnit/SWE-bench/OTel exporters, and RFC-compliant env scrubber are implemented with **zero additional npm dependencies**.

---

## 3. Repository Layout & Dependency DAG

Clean **npm workspaces** monorepo (`"private": true`, `"type": "module"`):

```text
swarmbench/
├── package.json                  # Root workspaces, scripts, shared devDeps
├── tsconfig.base.json            # Strict shared compiler options (ES2023)
├── LICENSE                       # Apache-2.0
├── CITATION.cff                  # cff-version: 1.2.0
├── CODE_OF_CONDUCT.md            # Contributor Covenant v3.0
├── CONTRIBUTING.md
├── README.md                     # Disambiguates above the fold + quickstart
├── .github/
│   ├── CODEOWNERS
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── SECURITY.md
│   ├── dependabot.yml            # cooldown.default-days configured
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml
│   │   ├── benchmark_task.yml
│   │   ├── feature_request.yml
│   │   └── config.yml
│   └── workflows/
│       ├── ci.yml                # Build, typecheck, test, schema drift, security check
│       ├── demo-report.yml       # Generates demo HTML/MD report artifact & step summary
│       ├── pages.yml             # Builds & deploys apps/web/dist to GitHub Pages
│       └── release.yml           # Tag-triggered verification & tarball artifact
├── packages/
│   ├── core/                     # @swarmbench/core
│   │   ├── package.json          # Exports "." (browser-safe) & "./node" (Node engine)
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts          # Browser-safe barrel (ZERO node:* imports!)
│   │       ├── node.ts           # Node-only barrel (git, fs, crypto, spawn, exporters)
│   │       ├── schema/           # Zod v4 schemas + exported TS types + JSON Schema map
│   │       │   ├── enums.ts
│   │       │   ├── usage.ts
│   │       │   ├── task.ts
│   │       │   ├── suite.ts
│   │       │   ├── conflict.ts
│   │       │   ├── stats.ts
│   │       │   ├── result.ts
│   │       │   └── index.ts
│   │       ├── stats/            # Zero-dep statistical engine (browser-safe)
│   │       │   ├── prng.ts       # Deterministic mulberry32 PRNG
│   │       │   ├── math.ts       # lnGamma, regularized incomplete beta, normal CDF
│   │       │   ├── wilson.ts
│   │       │   ├── mcnemar.ts
│   │       │   ├── bootstrap.ts  # Paired & repo-cluster bootstrap
│   │       │   ├── wilcoxon.ts   # Pratt zero handling + exact small-N / normal fallback
│   │       │   ├── pass-k.ts     # Overflow-safe pass@k and pass^k
│   │       │   ├── pareto.ts     # Pareto dominance & underpowered flags
│   │       │   ├── aggregate.ts  # Suite & coupling-slice aggregation
│   │       │   └── index.ts
│   │       ├── pricing/          # Token normalization & pricing calculator (browser-safe)
│   │       │   ├── normalize.ts  # Anthropic/OpenAI/Gemini/Aider/generic normalization
│   │       │   ├── calculate.ts  # Cost calculation w/ unknown-price guards
│   │       │   └── index.ts
│   │       ├── demo/             # Deterministic synthetic suite generator (browser-safe)
│   │       │   └── synthetic-suite.ts
│   │       ├── report/           # Pure string builders (browser-safe!)
│   │       │   ├── escape.ts     # HTML, XML, JSON-script, Markdown escaping
│   │       │   ├── charts-svg.ts # Shared precision inline SVG chart strings
│   │       │   ├── html.ts       # Single-file offline HTML report generator
│   │       │   ├── markdown.ts   # GFM report w/ <950 KiB step-summary guard
│   │       │   ├── junit.ts      # JUnit XML exporter
│   │       │   ├── swebench.ts   # SWE-bench JSONL predictions exporter
│   │       │   ├── otel.ts       # OpenTelemetry gen_ai.* JSONL exporter
│   │       │   └── index.ts
│   │       ├── security/         # Node-only security guards
│   │       │   ├── paths.ts      # Traversal, symlink realpath, Windows device checks
│   │       │   ├── env.ts        # Default-deny secret scrubbing
│   │       │   └── yaml.ts       # YAML 1.2 safe parser wrapper
│   │       ├── git/              # Node-only git worktree & conflict engine
│   │       │   ├── exec.ts       # Shell-free git runner w/ retries & longpaths
│   │       │   ├── worktree.ts   # Short-path worktree lifecycle & safe teardown
│   │       │   ├── merge-tree.ts # NUL-delimited merge-tree parser & taxonomy
│   │       │   └── index.ts
│   │       ├── adapters/         # Node-only agent execution adapters
│   │       │   ├── types.ts
│   │       │   ├── fixture.ts    # Deterministic patch/usage/conflict replay
│   │       │   ├── command.ts    # Shell-free subprocess wrapper + usage parsers
│   │       │   ├── usage-parsers.ts
│   │       │   └── index.ts
│   │       ├── runner/           # Node-only benchmark orchestrator & manifest
│   │       │   ├── manifest.ts   # RFC 8785 JCS + SHA-256 manifestHash/contentHash
│   │       │   ├── loader.ts     # Load/validate YAML tasks, suites & pricing JSON
│   │       │   ├── execute.ts    # Paired trial runner + verifier + semantic check
│   │       │   └── schema-emit.ts# Emits schemas/*.schema.json via z.toJSONSchema
│   │       └── exporters/        # Node-only file writers wrapping report/*
│   │           └── write.ts
│   ├── cli/                      # @swarmbench/cli (bin: swarmbench)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts          # Commander entrypoint
│   │       ├── commands/
│   │       │   ├── init.ts
│   │       │   ├── validate.ts
│   │       │   ├── run.ts
│   │       │   ├── compare.ts
│   │       │   ├── report.ts
│   │       │   ├── schema.ts
│   │       │   ├── export.ts
│   │       │   └── demo-data.ts
│   │       └── util/
│   │           ├── exit-codes.ts
│   │           └── format.ts
│   └── ...
├── apps/
│   └── web/                      # @swarmbench/web (static SPA -> apps/web/dist)
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts        # Configurable base path for GitHub Pages
│       ├── index.html            # Disambiguated <title>, meta, no external CDN fonts
│       └── src/
│           ├── main.tsx
│           ├── App.tsx
│           ├── styles/
│           │   ├── tokens.css    # Exact tokens from DESIGN_SYSTEM.md
│           │   └── app.css
│           ├── state/
│           │   └── useBenchmarkState.ts
│           ├── components/
│           │   ├── TopNav.tsx
│           │   ├── ProvenanceBanner.tsx
│           │   ├── HeroSection.tsx
│           │   ├── FilterBar.tsx
│           │   ├── UnderpoweredNotice.tsx
│           │   ├── LeaderboardTable.tsx
│           │   ├── ParetoScatterChart.tsx
│           │   ├── PairedDumbbellChart.tsx
│           │   ├── ConflictStackedChart.tsx
│           │   ├── TaskDrilldownDrawer.tsx
│           │   ├── MethodologyView.tsx
│           │   ├── ExportMenu.tsx
│           │   └── ErrorBoundary.tsx
│           └── data/
│               └── loadDemo.ts   # Static import / fallback to generateSyntheticSuite()
├── data/
│   ├── pricing/
│   │   └── default-pricing.json  # Versioned pricing table (asOf, source, sha256)
│   └── demo/
│       └── synthetic-suite.json  # Generated deterministically (NEVER hand-edited)
├── schemas/
│   ├── task.schema.json          # Draft 2020-12 generated by `swarmbench schema`
│   ├── suite.schema.json
│   ├── result.schema.json
│   └── pricing.schema.json
├── tasks/
│   └── examples/                 # Valid example YAML tasks (one per coupling tag)
│       ├── disjoint-utils.yaml
│       ├── shared-interface-api.yaml
│       ├── hotspot-router.yaml
│       ├── refactor-config.yaml
│       └── audit-permissions.yaml
├── fixtures/
│   ├── demo-suite.yaml           # Runnable offline fixture suite using local git repo
│   └── patches/                  # Deterministic `.patch` samples (clean, conflict, semantic)
├── tests/
│   ├── unit/                     # Stats, pricing, conflict parser, escaping, paths
│   ├── security/                 # Injection, traversal, YAML bomb, XSS, env scrub tests
│   ├── integration/              # End-to-end fixture runs w/ real temp git repos & CLI
│   └── fixtures/
└── docs/
    ├── ARCHITECTURE.md           # This document
    └── DESIGN_SYSTEM.md          # Visual & UX specification
```

### Workspace Dependency Graph (Strictly Acyclic)
```text
@swarmbench/core (browser-safe ".")  <── apps/web
@swarmbench/core (".", "./node")     <── @swarmbench/cli
tests/**                             ──> @swarmbench/core, @swarmbench/cli
```
`packages/core` **never** imports from `packages/cli` or `apps/web`.  
`packages/core/src/index.ts` (and everything reachable from it) **never** imports `node:*` modules so Vite bundles `apps/web` with zero polyfills.

### Root `package.json` Scripts
```json
{
  "scripts": {
    "build": "npm run build -w @swarmbench/core && npm run build -w @swarmbench/cli && npm run build -w @swarmbench/web",
    "typecheck": "npm run typecheck -w @swarmbench/core && npm run typecheck -w @swarmbench/cli && npm run typecheck -w @swarmbench/web",
    "test": "vitest run",
    "test:security": "vitest run tests/security",
    "schema:emit": "node packages/cli/dist/index.js schema --out schemas",
    "schema:check": "node packages/cli/dist/index.js schema --out schemas --check",
    "demo:emit": "node packages/cli/dist/index.js demo-data --out data/demo/synthetic-suite.json",
    "demo:check": "node packages/cli/dist/index.js demo-data --out data/demo/synthetic-suite.json --check",
    "verify": "npm run build && npm run typecheck && npm run schema:check && npm run demo:check && npm test"
  }
}
```
Notice `build` runs `@swarmbench/core` first so `dist/` types and JS exist before `@swarmbench/cli` and `@swarmbench/web` consume them.

---

## 4. Shared Contract Types & Zod v4 Schemas (`packages/core/src/schema/*`)

> **JSON Schema compatibility invariant:** Public schemas passed to `z.toJSONSchema(schema, { target: "draft-2020-12" })` MUST avoid unrepresentable Zod types (`z.date()`, `z.map()`, `z.set()`, `z.bigint()`, `z.transform()`). Represent timestamps as ISO-8601 `z.string().datetime({ offset: true })` (or `z.iso.datetime({ offset: true })` in Zod v4), key-value maps as `z.record(z.string(), ...)`, and nullable numeric metrics as `z.number().nullable()`.

### 4.1 `enums.ts`
```ts
export const SCHEMA_VERSION = "1.0.0" as const;

export const CouplingTagValues = [
  "disjoint",
  "shared-interface",
  "hotspot",
  "refactor",
  "read-heavy-audit",
] as const;
export type CouplingTag = (typeof CouplingTagValues)[number];

export const FairnessModeValues = [
  "budget-matched",
  "unconstrained",
  "oracle-decomposition",
] as const;
export type FairnessMode = (typeof FairnessModeValues)[number];

export const ProvenanceValues = [
  "synthetic",
  "local-run",
  "ci-verified",
  "imported",
] as const;
export type Provenance = (typeof ProvenanceValues)[number];

export const CostProvenanceValues = ["reported", "estimated", "unknown"] as const;
export type CostProvenance = (typeof CostProvenanceValues)[number];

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

export const ParetoTagValues = [
  "multi-dominates",
  "trade-off",
  "single-dominates",
  "tied",
  "inconclusive",
] as const;
export type ParetoTag = (typeof ParetoTagValues)[number];

export const TrialStatusValues = [
  "pass",
  "fail",
  "conflict",
  "semantic-conflict",
  "timeout",
  "error",
] as const;
export type TrialStatus = (typeof TrialStatusValues)[number];

export const AdapterKindValues = ["fixture", "command"] as const;
export type AdapterKind = (typeof AdapterKindValues)[number];

export const UsageParserKindValues = [
  "claude",
  "codex",
  "gemini",
  "aider",
  "generic",
  "none",
] as const;
export type UsageParserKind = (typeof UsageParserKindValues)[number];

export const AgentRoleValues = ["solo", "coordinator", "worker"] as const;
export type AgentRole = (typeof AgentRoleValues)[number];

export const ExecutionStrategyValues = [
  "single",
  "parallel-worktrees",
  "sequential-handoff",
] as const;
export type ExecutionStrategy = (typeof ExecutionStrategyValues)[number];
```
Export corresponding Zod schemas: `CouplingTagSchema`, `FairnessModeSchema`, `ProvenanceSchema`, `CostProvenanceSchema`, `ConflictCategorySchema`, `ParetoTagSchema`, `TrialStatusSchema`, `AdapterKindSchema`, `UsageParserKindSchema`, `AgentRoleSchema`, `ExecutionStrategySchema`.

### 4.2 `usage.ts`
```ts
/** Canonical billing-safe token & cost record. */
export interface TokenUsage {
  uncachedInputTokens: number;      // Non-negative integer; EXCLUDES cache read/creation
  cacheReadInputTokens: number;     // Non-negative integer
  cacheCreationInputTokens: number; // Non-negative integer
  outputTokens: number;             // Non-negative integer; total billed output tokens
  reasoningOutputTokens: number;    // Non-negative integer
  reasoningIncludedInOutput: boolean; // True for OpenAI/OTel (prevents double counting)
  costUsd: number | null;           // Null when pricing unknown — NEVER invented or coerced to 0
  costProvenance: CostProvenance;   // "reported" | "estimated" | "unknown"
  costNote?: string;                // e.g. "Claude Code total_cost_usd is client-side estimated"
}

export interface ModelPricingEntry {
  provider: string;
  inputPer1MTokensUsd: number;
  cacheReadPer1MTokensUsd: number | null;
  cacheCreationPer1MTokensUsd: number | null;
  outputPer1MTokensUsd: number;
  reasoningPer1MTokensUsd: number | null; // Used ONLY when reasoningIncludedInOutput === false
  notes?: string;
}

export interface PricingTable {
  schemaVersion: "1.0.0";
  asOf: string;                     // ISO-8601 date "YYYY-MM-DD"
  source: string;                   // Human/URL provenance
  sha256: string;                   // SHA-256 hex of JCS payload WITHOUT `sha256` field
  currency: "USD";
  models: Record<string, ModelPricingEntry>;
}
```
Export: `TokenUsageSchema`, `ModelPricingEntrySchema`, `PricingTableSchema`.

### 4.3 `task.ts`
```ts
export interface VerifierSpec {
  command: string;                  // Executable name/path (NO shell string)
  args: string[];                   // Explicit argv array
  timeoutSec: number;               // Default 300
  envAllowlist: string[];           // Default []
  expectedExitCode: number;         // Default 0
}

export interface SubtaskDecomposition {
  id: string;
  title: string;
  prompt: string;
  targetPaths: string[];            // Advisory hints for oracle-decomposition only
  branchCheck?: VerifierSpec;       // Optional worker-local check for semantic conflict detection
}

export interface TaskSpec {
  schemaVersion: "1.0.0";
  id: string;                       // ^[a-z0-9][a-z0-9._-]{1,63}$
  title: string;
  repoId: string;                   // Grouping key for repo-cluster bootstrap
  repoPath: string;                 // Relative to suite/task dir or allowed root
  baseCommit: string;               // 7..40 hex SHA
  coupling: CouplingTag;
  difficulty: "easy" | "medium" | "hard";
  language: string;                 // e.g. "typescript", "python", "go", "rust"
  prompt: string;
  subtasks?: SubtaskDecomposition[]; // Optional; used when fairnessMode === "oracle-decomposition"
  verifier: VerifierSpec;
  metadata?: {
    expectedTouchFiles?: number;
    description?: string;
    sourceUrl?: string;
  };
}
```
Export: `VerifierSpecSchema`, `SubtaskDecompositionSchema`, `TaskSpecSchema`.

### 4.4 `suite.ts`
```ts
export interface FixtureStep {
  taskId: string;
  role: AgentRole;
  workerIndex?: number;
  patchFile?: string;               // Relative to fixtures dir (path-checked)
  usage?: TokenUsage;
  wallClockMs: number;
  branchCheckPassed?: boolean;
  claimedSuccess?: boolean;
  simulateTimeout?: boolean;
  simulateError?: string;
}

export interface AgentConfig {
  id: string;                       // Unique config ID e.g. "single-agent", "multi-agent-2"
  label: string;                    // Display name
  strategy: ExecutionStrategy;      // "single" | "parallel-worktrees" | "sequential-handoff"
  agentCount: number;               // Integer >= 1 (1 for single, >=2 for multi)
  adapter: AdapterKind;             // "fixture" | "command"
  model: string;                    // Key into PricingTable.models (or "fixture-model")
  provider: string;                 // e.g. "anthropic", "openai", "google", "fixture"
  command?: {
    bin: string;
    args: string[];                 // Token substitution: {{worktree}}, {{promptFile}}, etc.
    timeoutSec: number;
    usageParser: UsageParserKind;
    envAllowlist: string[];
    maxOutputBytes: number;         // Default 16_777_216 (16 MiB)
  };
  fixture?: {
    scriptFile: string;             // JSON/YAML list of FixtureStep
  };
  tokenBudget?: number | null;      // Optional total budget cap for budget-matched mode
  wallClockBudgetSec?: number | null;
}

export interface SuiteSpec {
  schemaVersion: "1.0.0";
  id: string;
  name: string;
  description: string;
  fairnessMode: FairnessMode;
  baselineConfigId: string;         // Must match an AgentConfig.id with agentCount === 1
  trialsPerTask: number;            // Integer k >= 1 (default 3)
  seed: number;                     // Unsigned 32-bit int for deterministic bootstrap
  tasks: string[];                  // Relative paths to TaskSpec YAML files
  configs: AgentConfig[];           // >= 2 configs (baseline + >=1 comparator)
  pricingFile?: string;             // Optional override path to PricingTable JSON
}

export interface RunConfig {
  suitePath: string;
  outDir: string;
  worktreeRoot?: string;
  gitBin?: string;
  allowCommandAdapter: boolean;     // Explicit safety opt-in (default false)
  bootstrapIterations: number;      // Default 10000
  keepWorktreesOnError: boolean;    // Default false
  provenance: Exclude<Provenance, "synthetic">; // "local-run" | "ci-verified" | "imported"
  concurrency: number;              // Default 1
  onlyTasks?: string[];
  onlyConfigs?: string[];
}
```
Export: `FixtureStepSchema`, `AgentConfigSchema`, `SuiteSpecSchema`, `RunConfigSchema`.

### 4.5 `conflict.ts`
```ts
export interface MergeConflictFile {
  path: string;                     // POSIX normalized relative path
  category: ConflictCategory;
  isManifestOrLockfile: boolean;
  message: string;                  // Raw git merge-tree message (sanitized control chars)
  betweenBranches: [string, string];
}

export interface PairwiseMergeSummary {
  branchA: string;
  branchB: string;
  exitCode: number;                 // 0 = clean, 1 = conflict, >1 = error
  conflictCount: number;
  manifestLockfileOnly: boolean;
}

export interface MergeConflictReport {
  hasConflicts: boolean;
  mergeTreeExitCode: number;        // Overall chained merge exit code
  baseSha: string;
  branchOrder: string[];
  mergedTreeOid: string | null;     // Non-null when exitCode === 0
  files: MergeConflictFile[];
  categories: Record<ConflictCategory, number>;
  manifestLockfileOnly: boolean;    // true iff files.length > 0 && all files are manifest/lockfile
  pairwiseSummary: PairwiseMergeSummary[];
  semanticConflict: boolean;
  semanticConflictDetail?: string;
}
```
Export: `MergeConflictFileSchema`, `PairwiseMergeSummarySchema`, `MergeConflictReportSchema`.

### 4.6 `stats.ts`
```ts
export interface WilsonInterval {
  estimate: number;                 // 0..1
  lower: number;                    // 0..1
  upper: number;                    // 0..1
  confidence: 0.95;
  n: number;
  k: number;
}

export interface BootstrapInterval {
  estimate: number;
  lower: number;
  upper: number;
  confidence: 0.95;
  iterations: number;
  seed: number;
  bootstrapUnit: "task" | "repo-cluster";
  clusterCount: number;
}

export interface McNemarResult {
  concordantPass: number;           // a: both pass
  singleOnlyPass: number;           // b: baseline pass, multi fail
  multiOnlyPass: number;            // c: baseline fail, multi pass
  concordantFail: number;           // d: both fail
  discordantPairs: number;          // b + c
  exactP: number;                   // Two-sided exact conditional binomial p-value
  midP: number;                     // Two-sided Lancaster mid-p value
  method: "exact-binomial";
}

export interface WilcoxonResult {
  nTotal: number;
  nEffective: number;               // Non-zero paired differences
  wPlus: number;
  wMinus: number;
  statistic: number;                // min(wPlus, wMinus)
  pValue: number;                   // Two-sided
  method: "exact-permutation" | "normal-approx";
  zeroHandling: "pratt";
}

export interface PassAtKResult {
  k: number;
  n: number;
  passAtK: number | null;           // null when n < k
  passPowK: number | null;          // null when n < k
}

export interface ConfigAggregateStats {
  configId: string;
  label: string;
  agentCount: number;
  strategy: ExecutionStrategy;
  totalTrials: number;
  taskCount: number;
  resolvedTrials: number;
  taskMajorityPassCount: number;    // For paired task-level binary stats
  passRate: WilsonInterval | null;  // Across trials
  taskPassRate: WilsonInterval | null;// Across task majority outcome
  medianWallClockMs: number | null;
  meanWallClockMs: number | null;
  totalTokens: number;              // uncached + cacheRead + cacheCreation + output (+ separate reasoning if excluded)
  totalUsage: TokenUsage;
  costComplete: boolean;            // false if any trial has costProvenance === "unknown"
  knownCostUsd: number;
  costUnknownTrialCount: number;
  costPerResolvedTaskUsd: number | null; // null if resolvedTrials === 0 or !costComplete
  textConflictRate: number;         // Non-lockfile-only git conflicts / totalTrials
  lockfileConflictRate: number;     // manifestLockfileOnly / totalTrials
  semanticConflictRate: number;     // semanticConflict / totalTrials
  timeoutErrorRate: number;         // (timeout + error) / totalTrials
  statusBreakdown: Record<TrialStatus, number>;
  passK: PassAtKResult[];           // Evaluated at k = 1..max(1, minTrialsPerTask)
}

export interface PairedComparisonStats {
  baselineConfigId: string;
  comparatorConfigId: string;
  coupling: CouplingTag | "all";
  pairedTaskCount: number;
  repoClusterCount: number;
  passRateDelta: number;            // comparator - baseline (-1..1)
  passRateDeltaCI: BootstrapInterval | null;
  mcnemar: McNemarResult;
  wallClockSpeedup: number | null;  // baselineMedian / comparatorMedian (>1 means multi faster)
  wallClockDeltaWilcoxon: WilcoxonResult | null;
  tokenMultiplier: number | null;   // comparatorMeanTokens / baselineMeanTokens
  costMultiplier: number | null;    // null when either side lacks complete cost
  underpowered: boolean;
  underpoweredReasons: ("n_lt_20" | "discordant_lt_10")[];
  paretoTag: ParetoTag;
}

export interface SuiteAggregateStats {
  empiricalOnly: boolean;
  includesSynthetic: boolean;
  totalTasks: number;
  repoClusterCount: number;
  underpowered: boolean;
  underpoweredReasons: ("n_lt_20" | "discordant_lt_10")[];
  byConfig: ConfigAggregateStats[];
  comparisonsVsBaseline: PairedComparisonStats[];
  byCoupling: Record<
    CouplingTag,
    {
      taskCount: number;
      byConfig: ConfigAggregateStats[];
      comparisonsVsBaseline: PairedComparisonStats[];
    }
  >;
}
```
Export: `WilsonIntervalSchema`, `BootstrapIntervalSchema`, `McNemarResultSchema`, `WilcoxonResultSchema`, `PassAtKResultSchema`, `ConfigAggregateStatsSchema`, `PairedComparisonStatsSchema`, `SuiteAggregateStatsSchema`.

### 4.7 `result.ts`
```ts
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
  logRef?: string;                  // Relative path inside run dir (never absolute host secret path)
}

export interface TrialOutcome {
  trialId: string;                  // Deterministic ID: `${taskId}__${configId}__t${trialIndex}`
  taskId: string;
  repoId: string;
  coupling: CouplingTag;
  configId: string;
  trialIndex: number;               // 0-based
  status: TrialStatus;
  passed: boolean;                  // True ONLY when merge clean AND post-merge verifier passed
  verifierExitCode: number | null;
  verifierPassed: boolean;
  wallClockMs: number;              // End-to-end wall clock (includes merge + verify)
  totalUsage: TokenUsage;           // Rolled-up canonical sum across sub-agents
  subAgents: SubAgentRun[];
  conflict: MergeConflictReport | null; // null for single-agent runs
  patchRef?: string;                // Relative path to combined patch (for SWE-bench export)
  errorMessage?: string;            // Sanitized, capped <= 1000 chars
  provenance: Provenance;
}

export interface PairedTaskComparison {
  taskId: string;
  repoId: string;
  coupling: CouplingTag;
  baselineConfigId: string;
  comparatorConfigId: string;
  baselinePassRate: number;
  comparatorPassRate: number;
  passDelta: number;                // comparator - baseline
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

export interface RunManifest {
  schemaVersion: "1.0.0";
  runId: string;
  startedAt: string;                // ISO-8601 UTC
  finishedAt: string;               // ISO-8601 UTC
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
  tasksDigest: string;              // SHA-256 of canonicalized TaskSpec[]
  configsDigest: string;            // SHA-256 of canonicalized AgentConfig[]
  trialsDigest: string;             // SHA-256 of canonicalized TrialOutcome[]
  contentHash: string;              // SHA-256 excluding startedAt/finishedAt/runId/osPlatform
  manifestHash: string;             // SHA-256 of full canonicalized manifest (excluding manifestHash)
  crlfWarning?: string;
}

export interface SyntheticNotice {
  isSynthetic: true;
  syntheticLabel: "SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS";
  generatorVersion: string;
  seed: number;
  assumptions: string[];
}

export interface BenchmarkResult {
  schemaVersion: "1.0.0";
  suite: {
    id: string;
    name: string;
    description: string;
    fairnessMode: FairnessMode;
    baselineConfigId: string;
    trialsPerTask: number;
  };
  provenance: Provenance;
  syntheticNotice: SyntheticNotice | null; // Required non-null when provenance === "synthetic"
  manifest: RunManifest;
  configs: Pick<AgentConfig, "id" | "label" | "strategy" | "agentCount" | "adapter" | "model" | "provider">[];
  tasks: Pick<TaskSpec, "id" | "title" | "repoId" | "coupling" | "difficulty" | "language">[];
  trials: TrialOutcome[];
  pairedTasks: PairedTaskComparison[];
  aggregates: SuiteAggregateStats;
}
```
Export: `SubAgentRunSchema`, `TrialOutcomeSchema`, `PairedTaskComparisonSchema`, `RunManifestSchema`, `SyntheticNoticeSchema`, `BenchmarkResultSchema`.  
Both real CLI runs AND `data/demo/synthetic-suite.json` validate strictly against `BenchmarkResultSchema`.

---

## 5. Git Worktree Isolation & Conflict Engine (`packages/core/src/git/*`)

### 5.1 Windows-Safe Worktree Lifecycle
1. Resolve git binary via `SWARMBENCH_GIT_BIN` → `git` on `PATH`. Detect version via `git --version`.
2. Short worktree root: `--worktree-root` if provided, else `path.join(os.tmpdir(), "sb-" + shortHash)` on Windows (keeps paths well under `MAX_PATH = 260`).
3. Always pass `-c core.longpaths=true -c gc.auto=0` per git command (never mutates global or user git config).
4. Inspect `core.autocrlf` once per repo; if `true`, record non-fatal `crlfWarning` in `RunManifest` and report footer so line-ending noise is transparent.
5. Create detached worktrees per `(trialId, workerIndex)` from `baseCommit`:
   `git worktree add --detach <wtPath> <baseSha>`
6. Commit worker changes onto a trial branch `sb/<shortRun>/<trialId>/w<idx>` (disabling hooks via `-c core.hooksPath=/dev/null` or `NUL` on Windows so untrusted hooks never execute!).
7. Retry transient Windows file-lock errors (`index.lock`, `EBUSY`, `EPERM`, `ENOTEMPTY`) with bounded exponential backoff (5 attempts: 100, 250, 500, 1000, 2000 ms).
8. Teardown in `finally`: always run `git worktree remove --force <wtPath>` then `git worktree prune`. **Never** delete worktree directories with raw `rm -rf`.

### 5.2 Non-Destructive Conflict Detection (`git merge-tree`)
Exact command invoked via `spawn` with `shell: false`:
```text
git -c core.longpaths=true merge-tree --write-tree -z --name-only --messages --merge-base=<baseSha> <branchA> <branchB>
```
- **Exit codes:** `0` = clean merge (first NUL token is merged tree OID); `1` = merge conflict(s); `> 1` = git infrastructure error (exit CLI code `3`).
- **`-z` output parsing:**
  1. Split stdout on `\0`. Token `0` is `<tree-oid>`.
  2. Tokens before the first empty string `""` are conflicted file paths (`name-only`).
  3. Tokens after `""` alternate/stream informational conflict messages; strip control chars before storing.
- **`N >= 2` branch aggregation:**
  - Run **pairwise** `merge-tree` for every pair `(i, j)` (`i < j`) to populate `pairwiseSummary` and attribute every conflicting file to its exact `[branchA, branchB]`.
  - Run **sequential chained** merge starting with `current = branch_0`; for `i = 1..N-1`, merge `current` and `branch_i` against `baseSha`. If a step returns exit code `0`, pass the returned `<tree-oid>` as `current` to the next step; otherwise record failure (`mergeTreeExitCode = 1`).
- **Conflict category mapping** (parsed case-insensitively from informational messages):
  | Pattern in message | `ConflictCategory` |
  | :--- | :--- |
  | `CONFLICT (content)` | `"content"` |
  | `CONFLICT (modify/delete)` | `"modify/delete"` |
  | `CONFLICT (add/add)` | `"add/add"` |
  | `CONFLICT (rename/delete)` | `"rename/delete"` |
  | `CONFLICT (rename/rename)` | `"rename/rename"` |
  | `CONFLICT (file/directory)` or `directory/file` | `"directory/file"` |
  | Anything else matching `CONFLICT` | `"other"` |
- **Manifest/lockfile classification (`isManifestOrLockfile`):** exact lowercase basename match against:
  `package.json`, `package-lock.json`, `npm-shrinkwrap.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lock`, `bun.lockb`, `cargo.lock`, `cargo.toml`, `uv.lock`, `poetry.lock`, `pipfile.lock`, `go.sum`, `go.mod`, `composer.lock`, `gemfile.lock`.
  `manifestLockfileOnly = files.length > 0 && files.every((f) => f.isManifestOrLockfile)`.
- **Semantic conflict rule:**
  `semanticConflict = (mergeTreeExitCode === 0) && !postMergeVerifierPassed && (anyWorkerBranchCheckPassed || anyWorkerClaimedSuccess)`.
  When `semanticConflict === true`, `TrialOutcome.status = "semantic-conflict"` and `passed = false`.

---

## 6. Zero-Dependency Statistical Engine (`packages/core/src/stats/*`)

All functions are pure, deterministic, browser-safe, and unit-tested against known textbook reference values.

| Metric | Formula & Edge-Case Rules |
| :--- | :--- |
| **Wilson 95% CI** (`wilson.ts`) | $z = 1.959963984540054$, $\hat{p} = k/n$. Center $= \frac{\hat{p} + z^2/(2n)}{1 + z^2/n}$, half $= \frac{z\sqrt{\hat{p}(1-\hat{p})/n + z^2/(4n^2)}}{1 + z^2/n}$. Clamp `[0, 1]`. Returns `null` if `n === 0`. Never uses Wald. |
| **McNemar exact & mid-p** (`mcnemar.ts`) | Let $b =$ single-only pass, $c =$ multi-only pass, $n_d = b + c$. If $n_d = 0$, return `exactP = 1, midP = 1`. Log-space binomial PMF $\exp(\ln \Gamma(n_d+1) - \ln\Gamma(i+1) - \ln\Gamma(n_d-i+1) - n_d \ln 2)$ prevents overflow. When $b = c$, `exactP = 1`, `midP = 1 - 0.5 * pmf(b)`; otherwise `exactP = min(1, 2 * sum_{i=0..min(b,c)} pmf(i))`, `midP = min(1, exactP - pmf(min(b,c)))` (Fagerland et al., 2013). |
| **Paired / Cluster Bootstrap** (`bootstrap.ts`) | PRNG: `mulberry32(seed)`. Default `B = 10000`. If unique `repoId` count `< taskCount`, resample **repo clusters** with replacement (Miller `arXiv:2411.00640`), reporting `bootstrapUnit: "repo-cluster"`; else resample tasks (`bootstrapUnit: "task"`). Percentile 95% CI uses `[2.5%, 97.5%]` linear-interpolated quantiles. |
| **Wilcoxon signed-rank (Pratt)** (`wilcoxon.ts`) | Differences $d_i = \text{comparator}_i - \text{baseline}_i$ (wall-clock ms). Rank all $|d_i|$ **including zeros** (average ranks for ties), then exclude zero ranks from $W^+$ and $W^-$ sums. For $n_{\text{eff}} \le 20$: exact sign-permutation distribution (`2^n_eff` enumeration when `n_eff <= 16` or exact DP table for `n_eff <= 20`) tagged `method: "exact-permutation"`. For $n_{\text{eff}} > 20$: tie-corrected normal approximation with continuity correction `0.5`, tagged `method: "normal-approx"`. |
| **`pass@k`** (`pass-k.ts`) | Chen et al., 2021: $1 - \prod_{i=0}^{k-1} \frac{n - c - i}{n - i}$. Returns `null` if $n < k$, `1` if $n - c < k$, `0` if $c = 0$. Product form avoids factorial overflow. |
| **`pass^k`** (`pass-k.ts`) | Yao et al., 2024 (τ-bench): $\prod_{i=0}^{k-1} \frac{c - i}{n - i}$. Returns `null` if $n < k$, `0` if $c < k$, `1` if $c = n$. |
| **`underpowered`** (`pareto.ts`) | `true` iff `pairedTaskCount < 20` OR `discordantPairs < 10`. Populates `underpoweredReasons` with `"n_lt_20"` and/or `"discordant_lt_10"`. |
| **Pareto Dominance Tag** (`pareto.ts`) | Compare `(delta = passRateDelta, costRatio, timeRatio)` with tolerance $\varepsilon = 0.005$ (0.5 pp) and ratio tolerance $0.05$ (5%).<br>• If `underpowered` AND `passRateDeltaCI` crosses `0` AND neither unambiguously dominates on all measured dimensions → `"inconclusive"`.<br>• If `delta >= -eps` AND (`costRatio === null` \|\| `costRatio <= 1.05`) AND (`timeRatio === null` \|\| `timeRatio <= 1.05`) AND strictly better on at least one → `"multi-dominates"`.<br>• Mirror for baseline strictly dominating → `"single-dominates"`.<br>• If better on ≥1 axis and worse on ≥1 axis (e.g. faster/higher pass rate at higher cost) → `"trade-off"`.<br>• If all axes within tolerance → `"tied"`. |
| **Cost-per-Resolved-Task** (`aggregate.ts`) | `resolvedTrials === 0 \|\| !costComplete ? null : knownCostUsd / resolvedTrials`. Never returns `0` when unresolved or incomplete. |

---

## 7. Normalized Token & Pricing Ledger (`packages/core/src/pricing/*`)

### Provider Billing Trap Guard
| Parser | Raw Input Semantics | Normalization Rule |
| :--- | :--- | :--- |
| `claude` | `input_tokens` **excludes** cache read & creation | `uncachedInputTokens = input_tokens`, `cacheReadInputTokens = cache_read_input_tokens`, `cacheCreationInputTokens = cache_creation_input_tokens`. If `total_cost_usd` present, store `costProvenance: "estimated"` with note: *"Claude Code total_cost_usd is client-side estimated."* |
| `codex` | `input_tokens` **includes** cached tokens; `output_tokens` **includes** reasoning | `uncachedInputTokens = max(0, input_tokens - cached_input_tokens)`, `reasoningIncludedInOutput = true` |
| `gemini` | `promptTokenCount` may include `cachedContentTokenCount`; thoughts separate or included per schema | Inspect `thoughtsTokenCount` vs `candidatesTokenCount` and `totalTokenCount`; set `reasoningIncludedInOutput` accurately based on sum check |
| `aider` | Scrapes structured JSON summary if emitted | Maps prompt/completion/cost fields; marks `costProvenance: "estimated"` when self-reported |
| `generic` | Reads canonical `TokenUsage` JSON directly | Validated strictly via `TokenUsageSchema` |

### Pricing File (`data/pricing/default-pricing.json`)
- Versioned JSON validated by `PricingTableSchema` with `asOf`, `source`, and `sha256` (SHA-256 of JCS canonicalized object omitting `sha256`).
- **Rule:** Never invent or fallback-guess prices for unlisted models. Unknown model → `costUsd: null`, `costProvenance: "unknown"`.

---

## 8. Adapters, Manifest Hashing & Exporters

### 8.1 Agent Adapters (`packages/core/src/adapters/*`)
```ts
export interface AdapterContext {
  task: TaskSpec;
  agent: AgentConfig;
  role: AgentRole;
  workerIndex: number;
  worktreePath: string;
  prompt: string;
  baseSha: string;
  timeoutMs: number;
  signal: AbortSignal;
}

export interface AdapterOutput {
  exitCode: number | null;
  timedOut: boolean;
  wallClockMs: number;
  usage: TokenUsage;
  branchCheckPassed: boolean | null;
  claimedSuccess: boolean | null;
  rawStdout: string;                // Bounded by maxOutputBytes
  rawStderr: string;
  errorMessage?: string;
}

export interface AgentAdapter {
  readonly kind: AdapterKind;
  execute(ctx: AdapterContext): Promise<AdapterOutput>;
}
```
- **`fixture` adapter:** Replays scripted `.patch` files via `git apply --check` + `git apply`, returns canned `TokenUsage`, wall clock, timeout, error, or semantic-conflict states. Zero network, zero external CLI.
- **`command` adapter:** Disabled unless `--allow-command-adapter` is explicitly passed. Uses `spawn(bin, resolvedArgs, { shell: false, cwd: worktreePath, env: scrubbedEnv, signal })`. Supports only exact safe placeholders (`{{worktree}}`, `{{promptFile}}`, `{{outputFile}}`, `{{taskId}}`, `{{role}}`, `{{baseSha}}`). Output capped at `maxOutputBytes` (default 16 MiB).

### 8.2 Reproducibility Manifest (`packages/core/src/runner/manifest.ts`)
Uses `canonicalize` (`^5.1.0`, RFC 8785 JCS) + `node:crypto` `createHash("sha256")`.
- `contentHash`: SHA-256 over `{ schemaVersion, suiteId, fairnessMode, provenance, seed, bootstrapIterations, pricingSha256, tasksDigest, configsDigest, trialsDigest }` (machine- & timestamp-independent).
- `manifestHash`: SHA-256 over the full `RunManifest` object excluding `manifestHash`.

### 8.3 Exporters (`packages/core/src/report/*` + `exporters/write.ts`)
| Format | Spec |
| :--- | :--- |
| **HTML** | Single self-contained offline `.html` file. Zero external requests/CDNs. Inline CSS matching `DESIGN_SYSTEM.md`, inline SVG charts from `charts-svg.ts`, strict HTML & JSON-script escaping. |
| **Markdown** | GitHub-flavored Markdown summary tables + methodology footnote. Byte-size cap `950 KiB` (safely below `$GITHUB_STEP_SUMMARY`'s `1 MiB` limit); truncates task appendix cleanly with explicit truncation notice if exceeded. |
| **JUnit XML** | Standard `<testsuites>` / `<testsuite>` / `<testcase>` with `<failure>` / `<error>` XML-escaped messages for CI ingestion. |
| **SWE-bench JSONL** | One line per trial: `{"instance_id","model_name_or_path","model_patch"}`. |
| **OTel JSONL** | One span summary line per trial/sub-agent aligned with `gen_ai.*` semantic conventions (`gen_ai.operation.name`, `gen_ai.provider.name`, `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.usage.cache_read.input_tokens`, `gen_ai.usage.cache_creation.input_tokens`, plus `swarmbench.*` attributes). |

---

## 9. CLI Command Surface & Output Conventions (`@swarmbench/cli`)

### Exit Codes
- `0` — Success (or `--check` matched cleanly).
- `1` — Validation failure, schema/demo drift, or benchmark assertion failure (`--fail-on-regression`).
- `2` — Invalid CLI flags / usage error.
- `3` — Git / worktree / filesystem infrastructure error.

### Commands
| Command | Key Flags | Purpose |
| :--- | :--- | :--- |
| `swarmbench init [dir]` | `--force` | Scaffolds minimal `suite.yaml`, example task YAML, and fixture patch dir. |
| `swarmbench validate <path>` | `--kind <task\|suite\|result\|pricing>` | Strict Zod v4 + YAML 1.2 + path-safety validation. |
| `swarmbench run <suite.yaml>` | `--out <dir>`, `--worktree-root <dir>`, `--git-bin <path>`, `--allow-command-adapter`, `--provenance <local-run\|ci-verified\|imported>`, `--bootstrap <n>`, `--keep-worktrees-on-error`, `--only-tasks <ids>`, `--only-configs <ids>` | Runs paired trials on isolated git worktrees, detects conflicts, writes result + manifest. |
| `swarmbench compare <resultA.json> [resultB.json]` | `--baseline <id>`, `--format <text\|json\|markdown>`, `--include-synthetic` | Compares configs within one result (or diffs two runs) with McNemar, Wilcoxon & bootstrap CI. |
| `swarmbench report <result.json>` | `--out <dir>`, `--format <html\|markdown\|all>`, `--include-synthetic` | Generates self-contained HTML and/or GFM Markdown reports. |
| `swarmbench export <result.json>` | `--format <junit\|swebench\|otel\|json>`, `--out <file>` | Exports CI/interop artifacts. |
| `swarmbench schema` | `--out <dir>`, `--check` | Emits Draft 2020-12 JSON Schemas into `schemas/*.schema.json`; `--check` fails on drift. |
| `swarmbench demo-data` | `--out <file>`, `--seed <uint32>`, `--check` | Deterministically emits `data/demo/synthetic-suite.json`; `--check` verifies zero drift. |

### Output Directory Convention
```text
.swarmbench/runs/<runId>/
├── result.json         # Full BenchmarkResult (schemaVersion 1.0.0)
├── manifest.json       # RunManifest with RFC 8785 SHA-256 hashes
├── patches/            # Combined patches keyed by <trialId>.patch
├── logs/               # Sanitized bounded verifier & agent logs
└── reports/            # report.html, report.md, junit.xml, predictions.jsonl, otel.jsonl
```

---

## 10. Synthetic Demo Dataset Design (`data/demo/synthetic-suite.json`)

Generated deterministically by `generateSyntheticSuite({ seed: 20261219 })` inside `@swarmbench/core` (zero manual JSON editing). Every record carries:
- `provenance: "synthetic"`
- `syntheticNotice: { isSynthetic: true, syntheticLabel: "SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS", generatorVersion: "1.0.0", seed: 20261219, assumptions: [...] }`

### Dataset Shape
- **15 tasks** spanning **4 repositories** (`repo-web`, `repo-api`, `repo-cli`, `repo-core`) — triggers **repo-cluster bootstrap** automatically!
- **5 coupling tags × 3 tasks each:** `disjoint`, `shared-interface`, `hotspot`, `refactor`, `read-heavy-audit`.
- **3 configurations** under `fairnessMode: "budget-matched"`, `trialsPerTask: 3` (`135` total trials):
  - `single-agent` (baseline, `agentCount: 1`, `strategy: "single"`)
  - `multi-agent-2` (`agentCount: 2`, `strategy: "parallel-worktrees"`)
  - `multi-agent-3` (`agentCount: 3`, `strategy: "parallel-worktrees"`)

### Honest Nuanced Target Profile (Demonstrates Simpson's Paradox & Real Trade-offs)
| Coupling Tag (3 tasks × 3 trials = 9/config) | `single-agent` | `multi-agent-2` | `multi-agent-3` | Story Illustrated |
| :--- | :--- | :--- | :--- | :--- |
| `disjoint` | 6/9 (67%), 1.00× time, 1.00× tok | 8/9 (89%), ~0.58× time, ~1.55× tok | 8/9 (89%), ~0.48× time, ~2.25× tok | **Multi wins** (1 lockfile-only conflict) |
| `read-heavy-audit` | 6/9 (67%), 1.00× time, 1.00× tok | 7/9 (78%), ~0.65× time, ~1.70× tok | 6/9 (67%), ~0.62× time, ~2.40× tok | **Trade-off / slight edge** (0 text conflicts) |
| `refactor` | 6/9 (67%), 1.00× time, 1.00× tok | 6/9 (67%), ~0.85× time, ~2.00× tok | 4/9 (44%), ~1.10× time, ~2.80× tok | **Semantic breaks** appear as N grows |
| `shared-interface` | 7/9 (78%), 1.00× time, 1.00× tok | 5/9 (56%), ~1.08× time, ~2.30× tok | 3/9 (33%), ~1.30× time, ~3.05× tok | **Single wins** (content + semantic conflicts) |
| `hotspot` | 7/9 (78%), 1.00× time, 1.00× tok | 3/9 (33%), ~1.35× time, ~2.60× tok | 2/9 (22%), ~1.55× time, ~3.40× tok | **Single strongly wins** (`content`, `modify/delete`) |
| **Overall (15 tasks, 45 trials/config)** | **32/45 (71.1%)** | **29/45 (64.4%)** | **23/45 (51.1%)** | `underpowered: true` (`N=15 < 20`) — honest warning! |

Exact trial statuses MUST include at least one example of every `ConflictCategory` (`content`, `modify/delete`, `add/add`, `rename/delete`, `rename/rename`, `directory/file`) or the primary 4 + `manifestLockfileOnly` + `semantic-conflict` + `timeout` so every UI chart bucket and drill-down badge renders meaningfully. Pricing uses realistic published-style figures marked explicitly as `costProvenance: "estimated"` inside synthetic assumptions.

---

## 11. Security Invariants

| Threat | Invariant | Enforcement Module |
| :--- | :--- | :--- |
| Command injection | **Never** use `shell: true`, `exec`, or interpolated command strings. Pass binary + argv array directly to `spawn`. `command` adapter requires explicit `--allow-command-adapter`. | `git/exec.ts`, `adapters/command.ts`, `runner/execute.ts` |
| Path traversal / symlink escape | Resolve + normalize all task, fixture, patch, repo, pricing, and output paths; verify `realpath` remains strictly inside allowed root. Reject `..` escapes, cross-drive jumps, UNC/device names (`\\.\`, `CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`). | `security/paths.ts` |
| YAML DoS / coercion bugs | Parse all YAML with `yaml` `parse(text, { schema: "core", merge: false, maxAliasCount: 50, strict: true })`. Reject YAML 1.1 implicit booleans and alias bombs. | `security/yaml.ts` |
| Secret leakage | Default-deny env scrubber strips `*_KEY`, `*_TOKEN`, `*_SECRET`, `*_PASSWORD`, `*_CREDENTIAL`, `AWS_*`, `ANTHROPIC_*`, `OPENAI_*`, `GEMINI_*`, `GOOGLE_*`, `GITHUB_*`, `GH_*`, `NPM_TOKEN`, `AZURE_*`, `HF_TOKEN` unless explicitly listed in `envAllowlist`. Never emit env values in logs, manifests, or reports. | `security/env.ts` |
| XSS / HTML / JSON-script injection | Escape `& < > " '` in HTML/XML text & attributes. Escape `<` (`\u003c`), `>` (`\u003e`), `&` (`\u0026`), `\u2028`, `\u2029` when embedding JSON inside `<script>`. Never use `dangerouslySetInnerHTML`. | `report/escape.ts`, `apps/web/**` |
| Untrusted git hooks / config | Pass `-c core.hooksPath=/dev/null` (`NUL` on Windows) and `-c core.longpaths=true` per invocation; never alter user/global git config. | `git/exec.ts` |
| Fork PR CI hijack | Top-level `permissions: {}` on every workflow; job-scoped minimal permissions. Never use `pull_request_target` to check out PR code. `persist-credentials: false` on `actions/checkout@v7`. Late-2026 Node 24 actions only: `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-artifact@v7`, `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5`, `actions/github-script@v9`. | `.github/workflows/*.yml` |
| Output/memory exhaustion | Cap subprocess stdout/stderr at `maxOutputBytes` (16 MiB default); cap stored `errorMessage` at 1,000 chars; cap Markdown report at `950 KiB`. | `adapters/command.ts`, `report/markdown.ts` |

---

## 12. Governance & Community Files

- `LICENSE` — Apache-2.0
- `CITATION.cff` — `cff-version: 1.2.0`
- `CODE_OF_CONDUCT.md` — Contributor Covenant v3.0
- `CONTRIBUTING.md` — Task submission rules, fairness disclosure, offline test commands
- `.github/SECURITY.md`, `.github/CODEOWNERS`, `.github/PULL_REQUEST_TEMPLATE.md`
- `.github/dependabot.yml` — Uses `cooldown.default-days`
- `.github/ISSUE_TEMPLATE/{bug_report,benchmark_task,feature_request,config}.yml`
- GitHub Pages deploys `apps/web/dist` via `pages.yml` (`actions/configure-pages@v6`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5`).

---

## 13. Strict File Ownership Matrix

Every file/directory maps to **exactly one** owner:

| Path / Glob | Sole Owner |
| :--- | :--- |
| `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md` | **Architect** (locked) |
| `packages/core/**`, `data/pricing/**`, `schemas/**` | **Backend Engineer** |
| `packages/cli/**`, `tasks/**`, `fixtures/**`, `data/demo/**` *(generated via CLI)* | **CLI Engineer** |
| `apps/web/**` | **Frontend Engineer** |
| `tests/**` | **QA Engineer** |
| `package.json`, `package-lock.json`, `tsconfig.base.json`, `.gitignore`, `.github/**`, `README.md`, `LICENSE`, `CITATION.cff`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` | **Fullstack Developer** |

---

## 14. Build & Integration Order

1. **Phase 0 (Done):** Architect locks `docs/ARCHITECTURE.md` and `docs/DESIGN_SYSTEM.md`.
2. **Phase 1 (Bootstrap):** Fullstack Developer creates root `package.json`, `tsconfig.base.json`, `.gitignore`, workspace stubs (`packages/core/package.json`, `packages/cli/package.json`, `apps/web/package.json`) and runs `npm install`.
3. **Phase 2 (Parallel Implementation):**
   - **Backend Engineer** builds `packages/core/**` and `data/pricing/default-pricing.json`, runs `build` + unit self-check.
   - **CLI Engineer** builds `packages/cli/**`, `tasks/examples/**`, `fixtures/**` against the locked `@swarmbench/core` contract.
   - **Frontend Engineer** builds `apps/web/**` strictly following `docs/DESIGN_SYSTEM.md` and importing `@swarmbench/core` browser-safe types/generator.
   - **Fullstack Developer** authors `.github/**`, `README.md`, `LICENSE`, `CITATION.cff`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`.
   - **QA Engineer** authors `tests/unit/**`, `tests/security/**`, `tests/integration/**` against the locked interfaces and invariants.
4. **Phase 3 (Integration Gate):** Fullstack Developer runs `npm run build`, `npm run typecheck`, `npm run schema:emit`, `npm run demo:emit`, and `npm run verify` until 100% green, including verifying `apps/web/dist` builds cleanly for GitHub Pages and `tests/security` passes with zero skips.
