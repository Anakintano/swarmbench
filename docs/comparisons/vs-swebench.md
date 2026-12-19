# swarmbench vs SWE-bench

> Comparing `vitronium/swarmbench` (paired `1-agent vs N-agent` local git-worktree harness) with **SWE-bench** (the standard issue-resolution benchmark ecosystem).
>
> *Scope note: Facts about SWE-bench reflect [swebench.com](https://www.swebench.com/) and [SWE-bench/SWE-bench](https://github.com/SWE-bench/SWE-bench) as of 2026-12-19. No benchmark leaderboard rankings are fabricated or restated as current.*

## What SWE-bench Does Best

SWE-bench set the industry standard for realistic, execution-based software engineering evaluation:

- **Real GitHub issues:** Tasks come from genuine issues and pull requests across widely used open-source repositories, replacing toy function-synthesis prompts with full-repository bug fixes.
- **Reproducible Docker grading:** Agent-generated patches are evaluated inside containerized Docker environments by running the repository's actual test suite (failing tests must pass without breaking existing tests).
- **Mature, purpose-built variants:**
  - **SWE-bench Lite** — 300-task subset for faster, lower-cost iteration.
  - **SWE-bench Verified** — 500 human-vetted problem instances screened for solvability and test quality.
  - **SWE-bench Multimodal** — tasks involving visual context (UI screenshots, mockups, diagrams), primarily across JavaScript/frontend repositories.
  - Additional multilingual and harder long-horizon extensions across the ecosystem.
- **Broad ecosystem adoption:** Almost every major model lab and coding-agent scaffold publishes SWE-bench-compatible predictions JSONL, enabling wide cross-model comparability.

## Where `swarmbench` Differs

SWE-bench evaluates **how well a single system resolves an issue** on standardized datasets. `swarmbench` evaluates **whether `N` parallel agents outperform `1` agent** from the same `baseCommit`, explicitly measuring merge contention, silent semantic breakage, token bills, and wall-clock speedups.

| Dimension | SWE-bench | `swarmbench` (`vitronium/swarmbench`) |
| :--- | :--- | :--- |
| **Core question** | Can an agent resolve real GitHub issues? | Does `N` agents beat `1` agent on the same base commit (quality, cost, latency)? |
| **Runtime & language** | Python harness + Docker containers | TypeScript / Node.js `>= 22.0.0`, Git `>= 2.38` |
| **License** | MIT (`SWE-bench/SWE-bench`) | Apache-2.0 |
| **Execution isolation** | Containerized Docker environments (strong OS isolation) | Detached local git worktrees with hooks disabled (not an OS sandbox) |
| **Primary datasets** | Curated public datasets (Full, Lite 300, Verified 500, Multimodal, etc.) | User-authored YAML task specs pinned to `baseCommit` + bundled offline fixture suite |
| **Multi-agent merge conflicts** | Out of scope (single unified patch per instance) | Non-destructive `git merge-tree --write-tree -z` conflict taxonomy vs lockfile noise |
| **Semantic conflict detection** | Not modeled (no parallel worker branches to merge) | Flags clean-merge runs whose post-merge verifier fails (`semantic-conflict`) |
| **Coupling taxonomy** | Not stratified by parallel edit contention | Tags tasks `disjoint`, `shared-interface`, `hotspot`, `refactor`, or `read-heavy-audit` |
| **Cost & latency Pareto stats** | Leaderboard resolution rate (harness tracks execution outcomes) | Built-in cache-aware token/cost ledger, Wilson 95% CIs, McNemar, Pratt Wilcoxon, repo-cluster bootstrap, and Cost/Time Pareto tags |
| **Interop export** | Defines the predictions JSONL convention | Exports SWE-bench-style predictions JSONL via `swarmbench export --format swebench` |

## When to Use SWE-bench Instead of `swarmbench`

- You want an industry-standard, publicly comparable resolution score for a new model or single coding-agent harness.
- You need Docker-isolated execution of untrusted open-source test suites across hundreds of Python or frontend repositories.
- Your benchmark specifically requires human-vetted public tasks (SWE-bench Verified) or visual bug reports (SWE-bench Multimodal).

## When to Use `swarmbench`

- You are comparing `1` agent against `2`, `3`, or `N` parallel agents working in separate git worktrees from the exact same `baseCommit`.
- You want to detect git merge conflicts and clean-merge semantic failures rather than grading a single merged patch after the fact.
- You need paired statistical tests, cache-aware token normalization across Anthropic/OpenAI/Gemini billing formats, and Cost/Time Pareto classification on internal or custom YAML tasks.
- You want to run fast local evaluations on Node/TypeScript without maintaining per-issue Docker images (for trusted repositories; use a VM/container if running untrusted code).

## How They Can Complement Each Other

Use SWE-bench to screen candidate models and single-agent scaffolds on real-world bug-fixing capability. Once you have shortlisted strong coding agents, use `swarmbench` to run paired `1 vs N` experiments on multi-file tasks across your own coupling categories (`disjoint` through `hotspot`). When downstream tooling expects the SWE-bench predictions format, export directly from a `swarmbench` result file:

```bash
node packages/cli/dist/index.js export result.json --format swebench --out predictions.jsonl
```

*(Note: For empirical SWE-bench runs, ensure `result.json` contains real runs rather than synthetic demo data; `swarmbench` emits a warning whenever exported records include synthetic trials.)*

## Verified Links

- Website: [swebench.com](https://www.swebench.com/)
- GitHub: [SWE-bench/SWE-bench](https://github.com/SWE-bench/SWE-bench)
- `swarmbench` overview: [README.md](../../README.md) · [Architecture](../ARCHITECTURE.md) · [Static Dashboard](https://vitronium.github.io/swarmbench/)
