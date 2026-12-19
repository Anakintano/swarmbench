# swarmbench

[![CI](https://github.com/vitronium/swarmbench/actions/workflows/ci.yml/badge.svg)](https://github.com/vitronium/swarmbench/actions/workflows/ci.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![GitHub Stars](https://img.shields.io/github/stars/vitronium/swarmbench?style=flat)](https://github.com/vitronium/swarmbench/stargazers)

**Paired, reproducible `1-agent vs N-agent` software-engineering benchmarks on real git worktrees.**

> **Disambiguation:** This repository (`vitronium/swarmbench`) is an open-source TypeScript benchmark platform for paired single-agent vs multi-agent coding evaluations on real git worktrees, with merge-conflict taxonomy, semantic conflict checks, and Cost/Time Pareto analysis. It is **not** `ying1973/SwarmBench` ([arXiv:2608.30661](https://arxiv.org/abs/2608.30661), Python general LLM orchestrator benchmark) and **not** `x66ccff/swarmbench` ([arXiv:2505.04364](https://arxiv.org/abs/2505.04364), Python 2D-grid swarm dynamics benchmark).

## Thesis

Are multiple AI coding agents actually better than one?

Recent empirical studies find that multi-agent coding setups frequently trade coordination overhead, merge conflicts, and 2x-3x higher token bills for mixed or negative pass-rate gains on shared codebases. `swarmbench` gives teams and researchers a small, auditable harness to test that question on their own repositories and tasks instead of relying on anecdotes.

## Why This Exists

- **Paired `1-agent vs N-agent` design:** Every configuration runs from the exact same `baseCommit` and is evaluated by the same deterministic post-merge verifier.
- **Isolated git worktrees + non-destructive merge checks:** Workers execute in detached worktrees with hooks disabled. Conflicts are detected via `git merge-tree --write-tree -z`, separating real source conflicts (`content`, `modify/delete`, `add/add`, `rename/delete`, `rename/rename`, `directory/file`) from lockfile-only noise.
- **Semantic conflict detection:** Catches silent breakage when `git merge-tree` exits `0` cleanly but the combined tree fails the post-merge verifier after workers claimed success or passed local branch checks.
- **Cost/Time Pareto tags:** Classifies each comparator as `multi-dominates`, `trade-off`, `single-dominates`, `tied`, or `inconclusive` using explicit pass-rate, cost, and wall-clock tolerances.
- **Small-N statistical rigor:** Computes Wilson 95% CIs, exact conditional and mid-p McNemar tests, Pratt Wilcoxon signed-rank tests, repo-cluster bootstrap intervals, and `pass@k` / `pass^k`, with explicit `underpowered` warnings whenever `N < 20` or discordant pairs `< 10`.
- **Offline, verifiable artifacts:** Emits RFC 8785 canonicalized SHA-256 manifests (`manifestHash` and timestamp-independent `contentHash`), Draft 2020-12 JSON Schemas, self-contained HTML/Markdown reports, JUnit XML, SWE-bench JSONL, and OpenTelemetry `gen_ai.*` JSONL.

## Quickstart

Requirements: Node.js `>= 22.0.0`, Git `>= 2.38`.

```bash
npm install
npm run build
npm run verify
```

Generate the deterministic synthetic demo dataset and render offline reports immediately:

```bash
node packages/cli/dist/index.js demo-data --out result.json
node packages/cli/dist/index.js report result.json \
  --out reports \
  --format all \
  --include-synthetic
```

Scaffold a starter evaluation workspace:

```bash
node packages/cli/dist/index.js init my-eval
```

To run the bundled offline fixture suite on real temporary git worktrees, initialize the local fixture repository first by following [fixtures/README.md](fixtures/README.md), then run `node packages/cli/dist/index.js run fixtures/demo-suite.yaml --out .swarmbench/runs/fixture-demo`.

Preview the static dashboard locally:

```bash
npm run dev:web
```

> **Safety note (`--allow-command-adapter`):** The `fixture` adapter replays local `.patch` files with zero network access and zero external agent execution. Running external coding-agent CLIs via the `command` adapter executes arbitrary host binaries and is disabled by default unless you explicitly pass `--allow-command-adapter`. Even when enabled, `swarmbench` spawns executables without a shell (`shell: false`), scrubs secrets with a default-deny env allowlist, and disables git hooks per command, but it is **not** a container or OS sandbox.

On Windows, if `git` is installed outside `PATH` (for example `C:\Program Files\Git\cmd\git.exe`), set `SWARMBENCH_GIT_BIN` or pass `--git-bin`.

## Architecture Overview

Monorepo managed via npm workspaces (`"type": "module"`):

```text
swarmbench/
├── packages/
│   ├── core/          # @swarmbench/core
│   │                  #   "."      browser-safe schemas, stats, pricing, demo, report builders
│   │                  #   "./node" git worktrees, merge-tree parser, security, adapters, runner
│   └── cli/           # @swarmbench/cli (bin: swarmbench)
│                      #   init, validate, run, compare, report, schema, export, demo-data
├── apps/
│   └── web/           # @swarmbench/web (static React SPA for GitHub Pages)
├── data/
│   ├── pricing/       # Versioned PricingTable JSON with SHA-256 digest
│   └── demo/          # Deterministically generated synthetic-suite.json
├── schemas/           # Generated Draft 2020-12 JSON Schemas
├── tasks/examples/    # Example YAML task specs across all five coupling tags
├── fixtures/          # Fixture suite template, setup guide, and .patch samples
├── tests/             # Unit, security, and git integration test suites
└── docs/              # ARCHITECTURE.md and DESIGN_SYSTEM.md
```

Dependency flow is strictly acyclic: `apps/web` consumes only the browser-safe `@swarmbench/core` entrypoint (zero `node:*` imports), and `@swarmbench/cli` consumes `@swarmbench/core` and `@swarmbench/core/node`. The statistics engine, PRNG, SVG chart builders, env scrubber, and exporters use zero extra npm dependencies.

## Methodology Summary

- **Fairness modes:** Every suite declares `budget-matched`, `unconstrained`, or `oracle-decomposition` explicitly. Baseline configs must have `agentCount: 1`.
- **Coupling taxonomy:** Tasks are tagged `disjoint`, `shared-interface`, `hotspot`, `refactor`, or `read-heavy-audit` to surface Simpson's paradox where multi-agent gains on disjoint edits can reverse on coupled files.
- **Intervals and paired tests:**
  - Single-config pass rates use **Wilson 95% confidence intervals** (never Wald).
  - Paired binary outcomes use **McNemar's test** with exact conditional binomial and Lancaster mid-p values.
  - Paired wall-clock deltas use **Wilcoxon signed-rank with Pratt zero handling** (exact permutation for `n_eff <= 20`, tie-corrected normal approximation otherwise).
  - Pass-rate deltas use deterministic `mulberry32` percentile bootstrap (`10,000` iterations); when multiple tasks share a `repoId`, resampling happens at the **repo-cluster** level.
  - Repeated-trial metrics report overflow-safe **`pass@k`** and **`pass^k`**.
- **Provenance labeling:** Results carry `synthetic`, `local-run`, `ci-verified`, or `imported`. Demo data always embeds `syntheticNotice` and is excluded from empirical comparisons unless `--include-synthetic` is passed.
- **Token and cache billing guard:** Canonical `TokenUsage` separates `uncachedInputTokens`, `cacheReadInputTokens`, `cacheCreationInputTokens`, `outputTokens`, and `reasoningOutputTokens` with `reasoningIncludedInOutput` so Anthropic-style (cache excluded from `input_tokens`) and OpenAI/Codex-style (cache included in `input_tokens`, reasoning included in `output_tokens`) logs are never double-counted. Client-reported costs (for example Claude Code `total_cost_usd`) are marked `costProvenance: "estimated"`, and unlisted models stay `costUsd: null` with `costProvenance: "unknown"`.

## What swarmbench Is Not (v0.1 Anti-Goals)

- Not a public crowd leaderboard, hosted SaaS, database, or auth system.
- Not a multi-agent orchestration framework (agents run via external CLIs or offline fixtures).
- Not an LLM-as-a-judge evaluator (primary outcome is deterministic verifier exit code plus git merge status).
- Not a direct-HTTP coding agent loop.
- Not a sandbox for untrusted code execution (use containers/VMs when running untrusted repos or agents).
- Never mixes unattributed synthetic data into empirical aggregates.

## References

- **CooperBench:** Khatua, Zhu, Yang et al., *CooperBench: Why Coding Agents Cannot be Your Teammates Yet* — [arXiv:2601.13295](https://arxiv.org/abs/2601.13295)
- **MAST:** Cemri, Zaharia, Gonzalez, Stoica et al., *Why Do Multi-Agent LLM Systems Fail?* — [arXiv:2503.13657](https://arxiv.org/abs/2503.13657)
- **Scaling Agent Systems:** *Towards a Science of Scaling Agent Systems* — [arXiv:2512.08296](https://arxiv.org/abs/2512.08296)
- **What Do Additional Agents Buy?:** Luyten, Duggal, Pfister, van der Schaar, Yoon, *What Do Additional Agents Buy? A Controlled Comparison of Single- & Multi-Agent Systems* — [arXiv:2612.28759](https://arxiv.org/abs/2612.28759)
- **Statistical Error Bars:** Evan Miller, *Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations* — [arXiv:2411.00640](https://arxiv.org/abs/2411.00640)
- **McNemar mid-p:** Fagerland, Lydersen, Laake (2013), *The McNemar test for binary matched-pairs data: mid-p and asymptotic are better than exact conditional*, BMC Medical Research Methodology — [doi:10.1186/1471-2288-13-91](https://doi.org/10.1186/1471-2288-13-91)
- **`pass@k`:** Chen et al. (2021), *Evaluating Large Language Models Trained on Code* — [arXiv:2107.03374](https://arxiv.org/abs/2107.03374)
- **`pass^k`:** Yao et al. (2024), *tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains* — [arXiv:2406.12045](https://arxiv.org/abs/2406.12045)

## License

Licensed under the [Apache License 2.0](LICENSE). See [CITATION.cff](CITATION.cff) for citation metadata.
