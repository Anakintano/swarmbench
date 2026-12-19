# swarmbench v0.1 Launch Content Pack

Repository: `https://github.com/vitronium/swarmbench`
Pages dashboard: `https://vitronium.github.io/swarmbench/`
License: Apache-2.0
Synthetic demo dataset verified against: `data/demo/synthetic-suite.json` (`seed: 20261219`, `15` tasks, `4` repos, `135` trials, `provenance: "synthetic"`)

> **Important editorial note before posting:** Several developer subreddits (`r/LocalLLaMA`, `r/programming`) explicitly prohibit posting LLM-generated text. Treat every draft below as a structural starting point that the maintainer reads, edits into their own voice, verifies against the live repo state, and posts manually. Do not automate submissions or ask friends to upvote.

> **Synthetic data disclosure rule:** All 15-task benchmark numbers cited in this document (`32/45` single-agent vs `29/45` multi-agent-2 vs `23/45` multi-agent-3, and all per-coupling slices) come from the procedurally generated **synthetic/simulated demo dataset** (`data/demo/synthetic-suite.json`, `seed: 20261219`). They are **not** empirical measurements of any live LLM or coding agent CLI. Never drop that qualifier when pasting or trimming copy.

> **CLI publish status:** `@swarmbench/cli` is not yet confirmed published to npm. All ready-to-run commands below use `node packages/cli/dist/index.js ...` from a local build; `[once published: npx @swarmbench/cli ...]` is marked explicitly wherever a shorter invocation applies.

---

## 1. Verified Platform Rules Snapshot

Guidelines verified on 2026-12-19 via web search:

| Platform | Key Constraints & Limits | Source / Reference |
| :--- | :--- | :--- |
| **Hacker News (`Show HN`)** | Must be something readers can try, run, or inspect (no landing/signup pages). Title must start with `Show HN:` and stay within **80 chars**. Use plain, factual language (no hype, ALL CAPS, or exclamation marks). Link directly to the working repo or live demo. Post a maker first comment explaining how it works and stay around to answer questions. Do not solicit upvotes. | https://news.ycombinator.com/showhn.html |
| **Product Hunt** | Product Name: **<= 40 chars**. Tagline: **<= 60 chars** (plain statement of what it does; no "#1" / "best"). Description: **<= 500 chars** (feed surfaces roughly the first **250–260 chars**, so front-load the core value in `<= 260` chars). Thumbnail/logo: **240×240 px** (JPG/PNG/GIF, <= 2–3 MB). Gallery images: **1270×760 px** recommended (~1.67:1 / 5:3 landscape; minimum 2 images for carousel). Optional video via public YouTube link. | https://www.producthunt.com/ (launch guide); secondary spec guides cited during check: `phlaunchkit.com`, `ultramock.io` |
| **X (Twitter)** | Standard post limit: **280 chars** (URLs count as **23 chars** via `t.co`). Single in-stream landscape image: **1200×675 px** (16:9). Alt text limit: **1,000 chars** per image. Include alt text on every data graphic for accessibility and readability. Avoid spammy reply-chain link hiding; put the direct repo link where readers expect it. | X developer / publishing norms (`recurpost.com`, `postfa.st`) |
| **Reddit (`r/LocalLLaMA`, `r/typescript`, `r/opensource`, `r/programming`)** | Follow sitewide 90/10 self-promotion guideline and always disclose authorship. Check each subreddit's sidebar flair rules and weekly showcase threads before submitting. `r/LocalLLaMA` requires core relevance to locally run models, enforces karma/account-age thresholds, and bans AI-written posts. `r/typescript` removes drop-and-run promo links lacking deep TS technical substance. `r/programming` rejects product launches ("I made X") and bans AI-written content; only deep technical articles fit. | Subreddit rules / Reddit self-promotion guidelines (`reddit.com/r/LocalLLaMA`, `reddit.com/r/opensource`, `reddit.com/wiki/selfpromotion`) |

---

## 2. Hacker News `Show HN` Package

### Target URL Recommendation

- **Recommended submission URL:** `https://github.com/vitronium/swarmbench`
- **Why GitHub over the Pages URL:** HN readers evaluating a developer benchmark tool check the code, stats formulas, security model, license, and quickstart before opening a dashboard. Submitting the Pages SPA alone risks looking like a static chart site with fabricated numbers, especially since v0.1 ships with synthetic demo data. Put `https://vitronium.github.io/swarmbench/` in the very first paragraph of the maker comment (and near the top of `README.md`) so readers can inspect the interactive UI in one click without login.

### Title Options (dry, factual, <= 80 chars)

1. `Show HN: swarmbench – Paired 1 vs N coding-agent benchmarks on git worktrees` (76 chars)
2. `Show HN: swarmbench – Git merge-tree conflict taxonomy for coding agents` (72 chars)
3. `Show HN: swarmbench – Compare 1-agent vs N-agent coding runs locally` (68 chars)

*Recommendation:* Option 1 communicates the exact scope (paired 1-vs-N, coding agents, git worktrees) in 76 chars without hype or jargon.

### Maker First Comment

Copy-paste ready (zero marketing fluff; note the synthetic demo disclosure up front):

```text
Hi HN — I built swarmbench (TypeScript, Apache-2.0) to answer a specific question on my own repos: when do parallel coding agents actually beat a single agent, once merge conflicts, broken combined builds, wall-clock time, and token bills are counted honestly?

Interactive dashboard (GitHub Pages, loads a simulated demo dataset by default):
https://vitronium.github.io/swarmbench/

First, name disambiguation: this is vitronium/swarmbench (TypeScript CLI + browser-safe core + static report explorer). It is unrelated to ying1973/SwarmBench (arXiv:2608.30661, Python LLM orchestrator benchmark) and x66ccff/swarmbench (arXiv:2505.04364, Python 2D-grid swarm dynamics).

Second, an upfront caveat on data: v0.1 ships the runner, git engine, stats module, CLI, exporters, and dashboard — NOT published empirical scores of live commercial models. The bundled 15-task, 135-trial dataset (data/demo/synthetic-suite.json, seed 20261219) is synthetic/simulated demo data. It exists solely to verify the schema, statistical code, reports, and UI — for example, showing how Simpson's paradox looks when overall pass rates drop (single 32/45, 2-agent 29/45, 3-agent 23/45 in the simulation) while disjoint tasks improve and hotspot tasks collapse. It also keeps N=15 intentionally below 20 so the `underpowered` warnings render by default.

Design decisions I care about:

1. No LLM-as-a-judge for the primary outcome. Every config starts from the exact same `baseCommit` in detached git worktrees (hooks disabled via `-c core.hooksPath=/dev/null`, or `NUL` on Windows). A trial passes only if the merge is clean and the deterministic post-merge verifier exits with the expected code.

2. Non-destructive conflict taxonomy via `git merge-tree --write-tree -z --name-only --messages --merge-base=<baseSha> <branchA> <branchB>`. It runs both pairwise (for exact branch-pair attribution) and chained across N>=2 workers, parses NUL-delimited output, classifies `content`, `modify/delete`, `add/add`, `rename/delete`, `rename/rename`, and `directory/file` conflicts, and separates lockfile/manifest-only noise (package.json, package-lock.json, Cargo.lock, uv.lock, go.sum, etc.) from source conflicts.

3. Semantic conflicts. If `git merge-tree` exits 0 cleanly, yet the post-merge verifier fails after a worker passed its local branch check or claimed success, the trial is recorded as `semantic-conflict` rather than silently blended into generic failures.

4. Token/cost normalization guards. Anthropic-style `input_tokens` excludes cache reads and creations; OpenAI/Codex-style `input_tokens` includes cached tokens and `output_tokens` includes reasoning tokens. `TokenUsage` splits those fields explicitly so costs are not double-counted. Unlisted models remain `costUsd: null` (`costProvenance: "unknown"`), and client-reported estimates like Claude Code's `total_cost_usd` stay marked `"estimated"`.

5. Small-N stats with zero extra npm deps: Wilson 95% CIs (never Wald), exact conditional and Lancaster mid-p McNemar tests, Pratt Wilcoxon signed-rank (exact permutation for n_eff <= 20), deterministic mulberry32 percentile bootstrap (10,000 iterations, repo-cluster resampling when multiple tasks share a `repoId`), overflow-safe pass@k and pass^k, and Cost/Time Pareto tags. Any slice with paired tasks < 20 or discordant pairs < 10 gets flagged `underpowered`.

To try it locally (Node >= 22, Git >= 2.38):

  npm install && npm run build && npm run verify
  node packages/cli/dist/index.js demo-data --out result.json
  node packages/cli/dist/index.js report result.json --out reports --format all --include-synthetic

[Once published to npm, the CLI commands can run via `npx @swarmbench/cli`.]

The offline fixture adapter replays local `.patch` files with zero network access. Running external agent CLIs via the `command` adapter executes host binaries and is disabled unless you pass `--allow-command-adapter`. Even with shell disabled and default-deny env scrubbing, it is not an OS sandbox or container.

Happy to take criticism on the statistical choices, conflict parsing edge cases, or what a small reproducible public task suite should include first.
```

### Pre-Drafted Honest Q&A Replies

#### Q1: "Why not just use CooperBench, Promptfoo, or Inspect AI?"
```text
Different layers. CooperBench (arXiv:2601.13295) is a strong research benchmark focused specifically on multi-agent coding collaboration; swarmbench draws on that motivation, plus MAST (arXiv:2503.13657) and arXiv:2512.08296, but gives you a local runner to test your own repo and CLI agents with paired 1-vs-N git worktrees.

Promptfoo and Inspect AI are much broader eval frameworks with rich provider integrations, prompt grading, and task ecosystems. If you need general LLM evals, model-graded rubrics, or hosted dashboards, use them. swarmbench is intentionally narrow: shared baseCommit, git merge-tree conflict taxonomy, semantic post-merge conflict detection, cache-aware token ledgers, paired small-N statistics, and static CI artifacts (HTML, Markdown under 950 KiB for GitHub Step Summary, JUnit XML, SWE-bench JSONL, and OTel gen_ai.* JSONL).
```

#### Q2: "Where are the real LLM runs? Why ship synthetic data?"
```text
Fair question — there are no live LLM runs in v0.1 yet, and every synthetic view carries a hard provenance label ("SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS"). I built and verified the statistical engine, git merge-tree parser, manifest hashing (RFC 8785 + SHA-256), security guards, and report pipeline first using deterministic offline fixtures and a synthetic generator (`seed: 20261219`).

Publishing unverified API runs from a single laptop without locked commits, pinned CLI versions, and budget-matched prompts would be weaker than admitting v0.1 is the evaluation tool itself. The next step is running a small, pinned real-repo suite (with full manifest hashes, patches, and logs) and keeping provenance strictly separated so `synthetic` data is excluded from `compare` unless `--include-synthetic` is passed.
```

#### Q3: "Isn't git worktree isolation insecure for running coding agents?"
```text
Yes — git worktrees are filesystem isolation for branches, not a security boundary. The README says this directly. Even with `shell: false`, default-deny secret env scrubbing (stripping `*_KEY`, `*_TOKEN`, `*_SECRET`, `ANTHROPIC_*`, `OPENAI_*`, `GEMINI_*`, `GITHUB_*`, etc. unless allowlisted), disabled git hooks (`core.hooksPath=/dev/null` or `NUL`), and `command` adapter locked behind `--allow-command-adapter`, a coding agent can still read/write files or hit the network as your OS user.

If you are evaluating untrusted repos or untrusted agent CLIs, run swarmbench inside a container or microVM. v0.1 explicitly lists OS sandboxing as an anti-goal rather than overclaiming security.
```

#### Q4: "Why Apache-2.0 instead of MIT?"
```text
Explicit patent grant and clear NOTICE/attribution handling for a benchmark tool that teams might embed in internal CI pipelines. It also aligns with `canonicalize` (the RFC 8785 JCS dependency we use for manifest hashing).
```

#### Q5: "Why TypeScript instead of Python?"
```text
Two practical reasons:
1. A single browser-safe package (`@swarmbench/core` `"."` entrypoint with zero `node:*` imports) powers both the Node CLI and the static GitHub Pages explorer/HTML report generator — same Zod v4 schemas, same stats code, same token normalizer, no Python-to-JS drift.
2. Many web/full-stack repos already have Node >= 22 in CI. Python has a stronger research eval ecosystem (Inspect AI, CooperBench, Harbor), which is why swarmbench exports SWE-bench JSONL and OpenTelemetry `gen_ai.*` JSONL so results can flow into Python notebooks or existing observability stacks.
```

#### Q6: "How do you avoid bias against multi-agent setups?"
```text
A few concrete guardrails:
- Every suite must declare `fairnessMode` explicitly: `budget-matched`, `unconstrained`, or `oracle-decomposition` (so you cannot quietly compare a single agent against an oracle-split multi-agent run without labeling it).
- Coupling tags (`disjoint`, `shared-interface`, `hotspot`, `refactor`, `read-heavy-audit`) prevent hiding multi-agent wins inside an unfavorable average — or vice versa.
- Lockfile-only conflicts (`package-lock.json`, `Cargo.lock`, `uv.lock`, etc.) are counted separately from source text conflicts so trivial dependency-file collisions do not make parallel agents look worse at coding than they are.
- `ParetoTag` uses explicit tolerances (0.5 pp pass rate, 5% cost/time ratio) and returns `inconclusive` when underpowered and the bootstrap CI crosses zero instead of declaring a false winner.
- Finally, the baseline config is validated to have `agentCount: 1`, and you can pass `wallClockBudgetSec` / `tokenBudget` explicitly.
```

---

## 3. Reddit Package (3 Tailored Posts)

Do not cross-post the same text across subreddits. Stagger submissions by at least a day or two and read each subreddit's sidebar rules immediately before posting.

### Post 1: `r/LocalLLaMA` — Methodology & Small-N Rigor Angle

- **Eligibility check before posting:** `r/LocalLLaMA` enforces strict local-model relevance (wrapping cloud APIs alone does not qualify) plus minimum account age/karma and a ban on AI-generated posts. Because `swarmbench` is CLI-agnostic (its `command` adapter works with any local coding agent CLI, and its `fixture` adapter runs 100% offline with zero network), **frame this as a local-eval methodology discussion**, or wait until you have run one paired evaluation against a local model backend (e.g., llama.cpp/Ollama-backed coding CLI) so it is unambiguously on-topic.
- **Suggested flair:** Check current sidebar selector (`Discussion`, `Resources`, or `Evaluation` — pick whichever matches local tooling/evals).
- **Post type:** Text post (link inside body with full authorship disclosure).

**Title:**
`How we avoid fooling ourselves on small-N (N < 20) coding-agent evals (and a local TS tool I built for paired 1 vs N runs)`

**Body:**
```text
Disclosure up front: I am the author of swarmbench (`https://github.com/vitronium/swarmbench`, Apache-2.0), a local TypeScript CLI for paired 1-agent vs N-agent coding evaluations on git worktrees. It works with any external coding CLI (including local-model CLIs) via a shell-free command adapter, or completely offline via local `.patch` fixtures.

Also upfront: v0.1 does NOT ship empirical scores from real models yet. The bundled 15-task, 135-trial dataset (`data/demo/synthetic-suite.json`, seed 20261219) is synthetic/simulated demo data used to test the math, conflict parser, and report UI.

Posting here mainly to share the small-N statistical choices and ask what local-model eval pain points we missed:

1. Stopping Wald CIs and naive p-values on tiny suites. Local runs take real GPU time, so teams often end up with N = 10 to 20 tasks. For single-config pass rates, we compute Wilson 95% intervals instead of Wald. For paired binary outcomes (single vs multi on the exact same `baseCommit`), we compute McNemar's test with both exact conditional binomial and Lancaster mid-p (Fagerland et al., 2013), and for paired wall-clock deltas we use Wilcoxon signed-rank with Pratt zero handling (exact sign-permutation for n_eff <= 20, tie-corrected normal approx above 20).

2. Repo-cluster bootstrap instead of task-level resampling. If 15 tasks come from only 4 repos, treating all 15 as independent narrows CIs artificially. Following Evan Miller (arXiv:2411.00640), when unique `repoId` count < task count, bootstrap resampling (mulberry32, 10,000 iterations) happens at the repo-cluster level.

3. Explicit `underpowered` flags. Whenever paired tasks < 20 or discordant pairs < 10, every comparison flags `underpowered: true` with reasons (`n_lt_20`, `discordant_lt_10`). In the simulated 15-task demo (overall: single 32/45, 2-agent 29/45, 3-agent 23/45), 2-agent vs single gets tagged `inconclusive` instead of claiming a winner because the repo-cluster CI crosses zero (`-16.7 pp` to `+5.6 pp`) and discordant pairs = 4.

4. Separating task coupling. In the same simulated dataset, disjoint tasks look faster and stronger for 2-agent/3-agent (8/9 vs 6/9), while hotspot tasks flip sharply (3/9 and 2/9 vs 7/9). Averaging them hides Simpson's paradox.

5. No LLM-as-a-judge for pass/fail. Deterministic post-merge verifier exit code plus `git merge-tree --write-tree -z` status only, with separate `semantic-conflict` tracking when the merge succeeds cleanly but tests fail.

If you benchmark local coding models (single vs multi-agent or prompt/quant comparisons), do you run repeated trials per task for `pass@k` / `pass^k`, or stick to k=1 with larger N? And what local CLI usage log format is most useful to parse next? (Currently we have `claude`, `codex`, `gemini`, `aider`, `generic`, and `none`.)
```

---

### Post 2: `r/typescript` — Architecture & Zero-Dep Core Angle

- **Eligibility check before posting:** `r/typescript` dislikes promotional drop-and-run links. Keep the post focused on the TypeScript architecture tradeoffs (workspace split, Zod v4 JSON Schema generation, browser-safe barrel invariant, custom SVG charts, strict security boundaries).
- **Suggested flair:** Check current sidebar (`Showcase`, `Project`, or `Discussion`).
- **Post type:** Text post.

**Title:**
`Sharing the architecture of an npm-workspaces TS benchmark CLI + browser-safe core (Zod v4 Draft 2020-12, zero-dep stats, React 19 + inline SVG)`

**Body:**
```text
I built swarmbench (`https://github.com/vitronium/swarmbench`, Apache-2.0) — a TypeScript monorepo for paired 1-agent vs N-agent coding benchmarks on real git worktrees. Sharing it here primarily for feedback on the workspace/type architecture rather than pitching the benchmark itself.

Note: v0.1 ships with a deterministic synthetic/simulated demo dataset (`data/demo/synthetic-suite.json`, seed 20261219) for verifying schemas, stats, reports, and the UI — not live LLM results.

Interesting TS/Node pieces if you build dual Node+browser tooling:

- **Strict browser-safe entrypoint split (`@swarmbench/core`).** `packages/core/package.json` exposes `"."` (zero `node:*` imports reachable) and `"./node"` (git worktree runner, env scrubber, YAML loader, file exporters). `apps/web` imports only `"."`, so Vite 8 bundles React 19 with zero Node polyfills. The pure string report builders (self-contained HTML, GFM Markdown, JUnit XML, SWE-bench JSONL, OTel `gen_ai.*` JSONL) and inline SVG chart builders live in the browser-safe barrel too.

- **Zod v4 as the single contract for runtime validation + Draft 2020-12 JSON Schema.** Public schemas are emitted via `z.toJSONSchema(schema, { target: "draft-2020-12" })` into `schemas/*.schema.json`. To keep schemas 100% representable without transform surprises, we avoid `z.date()`, `z.map()`, `z.set()`, `z.bigint()`, and `z.transform()` in public contracts (ISO-8601 strings, `z.record(z.string(), ...)`, nullable numbers). CI runs `schema:check` and `demo:check` on Node 24 to catch drift automatically.

- **Minimal dependency footprint.** `@swarmbench/core` depends only on `zod`, `yaml` (YAML 1.2 with `schema: "core"`, `merge: false`, `maxAliasCount: 50`, `strict: true`), and `canonicalize` (RFC 8785 JCS for SHA-256 content/manifest hashes). The stats engine (`wilson`, `mcnemar`, `wilcoxon` with Pratt zero handling, `mulberry32` repo-cluster `bootstrap`, overflow-safe `pass@k`/`pass^k`, `pareto`), HTML/XML escaping, and chart SVGs have zero extra npm dependencies.

- **Strict shell-free Node boundary.** Subprocesses (`git` and optional external agent CLIs) always go through `spawn(bin, args, { shell: false })`. On Windows, `core.longpaths=true` and short temp worktree roots avoid MAX_PATH issues, and transient `index.lock`/`EBUSY`/`EPERM`/`ENOTEMPTY` errors get bounded backoff retries.

- **Current toolchain:** `engines: ">=22.0.0"`, CI on Node 24, `typescript ^7.1.2`, `zod ^4.6.7`, `commander ^15.1.0`, `react ^19.3.1`, `vite ^8.4.4`, `vitest ^5.1.2`.

Live static dashboard (loads the synthetic demo dataset): https://vitronium.github.io/swarmbench/

Curious how other TS monorepo authors enforce the "no `node:*` imports in browser entrypoint" invariant — currently we rely on the Vite build + tests rather than a custom ESLint/dependency-cruiser rule. Any minimal checks you like?
```

---

### Post 3: `r/opensource` (plus note on `r/programming`) — Git Merge-Tree & Semantic Conflicts Angle

- **Eligibility check before posting:** `r/opensource` welcomes open-source project sharing when accompanied by context, license, and real technical depth (check current flair, e.g. `Project` / `I Made This` / `Showcase`, and verify whether a weekly megathread applies).
- **Why NOT `r/programming` for a launch post:** `r/programming` strictly rejects product launches and "I made X" repo links. If you later want to reach `r/programming`, write a standalone, tool-agnostic technical essay on parsing `git merge-tree --write-tree -z` NUL-delimited output and measuring semantic merge conflicts (with no sales framing, mentioning the Apache-2.0 repo only briefly as the reference implementation — and human-authored, since `r/programming` bans AI-written posts).
- **Post type for `r/opensource`:** Text post.

**Title:**
`swarmbench (Apache-2.0): using git merge-tree --write-tree -z to separate text conflicts, lockfile noise, and silent semantic breaks across parallel coding agents`

**Body:**
```text
I recently open-sourced swarmbench (`https://github.com/vitronium/swarmbench`, Apache-2.0), a TypeScript tool for running paired 1-agent vs N-agent software engineering benchmarks on detached git worktrees.

Upfront note on status: v0.1 ships the runner, conflict analyzer, statistical engine, CLI, exporters, and static GitHub Pages explorer (`https://vitronium.github.io/swarmbench/`). The bundled 15-task dataset (overall simulated scores: single 32/45, 2-agent 29/45, 3-agent 23/45 across 4 simulated repos) is synthetic demo data — not live LLM runs. Also unrelated to ying1973/SwarmBench (arXiv:2608.30661) and x66ccff/swarmbench (arXiv:2505.04364).

The part I think is most reusable for other open-source dev tools is the non-destructive conflict analysis:

1. Calling `git merge-tree --write-tree -z --name-only --messages --merge-base=<baseSha> <branchA> <branchB>` (requires Git >= 2.38, hooks disabled via `-c core.hooksPath=/dev/null` or `NUL` on Windows). It never mutates the working tree or index. Exit code 0 yields the merged tree OID; exit code 1 yields NUL-delimited conflicted filenames followed by conflict messages; exit code >1 flags git infrastructure errors.

2. Pairwise + sequential chained merging for N >= 2 branches. Pairwise checks attribute every colliding file to an exact `[branchA, branchB]` pair; chained merging passes each clean `<tree-oid>` forward to catch N-way interactions.

3. Conflict categorization + lockfile filtering. Messages map into `content`, `modify/delete`, `add/add`, `rename/delete`, `rename/rename`, `directory/file`, or `other`. We separate lockfile/manifest-only collisions (`package.json`, `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `Cargo.lock`, `uv.lock`, `go.sum`, etc.) from source conflicts so dependency-file churn does not masquerade as logic conflicts.

4. Semantic conflicts. When `git merge-tree` exits 0 cleanly, yet the post-merge deterministic verifier fails after at least one worker passed its local branch check or claimed success, the trial is labeled `semantic-conflict` instead of a generic failure.

Offline local quickstart (zero API keys, zero network):

  npm install && npm run build && npm run verify
  node packages/cli/dist/index.js demo-data --out result.json
  node packages/cli/dist/index.js report result.json --out reports --format all --include-synthetic

If anyone maintains open-source repos and wants to test whether parallel agents actually help or hurt on real tasks (especially `disjoint` vs `shared-interface` vs `hotspot` tasks), PRs for task specs under `tasks/examples/` or usage parsers are welcome. Feedback on git merge-tree edge cases (especially rename/directory conflicts or Windows `core.autocrlf`) is also very useful.
```

---

## 4. X (Twitter) Package

All character counts verified programmatically (including X's `t.co` rule where every URL counts as 23 chars). Every data image uses `1200×675` (16:9) with alt text strictly under 1,000 chars.

### Launch Thread (6 Posts)

#### Tweet 1/6 — Hook + Problem + Repo Link
```text
Are multiple AI coding agents better than one?

Anecdotes and average pass rates miss half the story. swarmbench (Apache-2.0, TS) runs paired 1-vs-N coding evals on real git worktrees, with conflict taxonomy and Pareto tags.

https://github.com/vitronium/swarmbench
```
- **Chars:** 265 (raw) / 249 (X weighted, URL = 23)
- **Attach:** `assets/social/github-social-preview.png` (1280×640 — note: X accepts 1280×640/2:1 cleanly in feed, though 16:9 `1200×675` is ideal for cards; alternatively pair Tweet 1 with `simpsons-paradox-card.png` and reserve `github-social-preview.png` for GitHub Social Preview).
- **Alt text (200 chars):**
  `Title card for swarmbench by vitronium, an open-source Apache-2.0 TypeScript tool for paired 1-agent versus N-agent coding benchmarks on isolated git worktrees with merge conflict and Pareto analysis.`

#### Tweet 2/6 — Synthetic Simpson's Paradox Card (explicitly labeled simulated)
```text
Overall averages hide where parallel agents help vs break.

In our simulated 15-task demo dataset (NOT live LLM runs; seed 20261219), overall pass rates fall from 32/45 (1 agent) to 29/45 (2) and 23/45 (3) — yet disjoint tasks rise 6/9 to 8/9 while hotspot drops 7/9 to 2/9.
```
- **Chars:** 274 (raw) / 274 (X weighted)
- **Attach:** `assets/social/simpsons-paradox-card.png` (1200×675)
- **Alt text (362 chars):**
  `Grouped chart from simulated demo data (not empirical LLM measurements, seed 20261219) showing Simpson's paradox across 15 tasks: overall pass rates drop from 32/45 single-agent to 29/45 multi-2 and 23/45 multi-3, while disjoint tasks rise from 6/9 to 8/9 and hotspot tasks fall from 7/9 to 3/9 (2-agent) and 2/9 (3-agent). Underpowered warning visible for N=15.`

#### Tweet 3/6 — Conflict Taxonomy + Semantic Conflicts
```text
A clean git merge does not guarantee working code.

swarmbench runs git merge-tree --write-tree -z pairwise and chained across N>=2 workers, splits lockfile noise from 6 source conflict types, and flags clean merges that fail post-merge tests as semantic-conflict.
```
- **Chars:** 264 (raw) / 264 (X weighted)
- **Attach:** `assets/social/conflict-taxonomy-card.png` (1200×675)
- **Alt text (299 chars):**
  `Stacked bar chart of simulated demo merge outcomes (not live LLM runs) breaking down trial statuses into clean pass, fail, timeout, semantic-conflict (clean git merge-tree exit 0 but failed post-merge verifier), lockfile-only collisions, and source conflict categories parsed from git merge-tree -z.`

#### Tweet 4/6 — Pareto Trade-Offs + Token/Cost Guard
```text
Pass rate without cost and time is incomplete.

Each comparator gets a Pareto tag (multi-dominates, trade-off, single-dominates, tied, inconclusive). Token logs normalize Anthropic vs OpenAI cache semantics so cached input and reasoning tokens are never double-counted.
```
- **Chars:** 269 (raw) / 269 (X weighted)
- **Attach:** `assets/social/pareto-scatter-card.png` (1200×675)
- **Alt text (306 chars):**
  `Scatter plot from simulated demo data (not empirical LLM measurements) plotting pass rate against estimated cost and wall-clock time for single-agent, multi-agent-2, and multi-agent-3 across 15 tasks, with Pareto dominance labels marking multi-agent-3 as single-dominates and multi-agent-2 as inconclusive.`

#### Tweet 5/6 — Small-N Rigor + Disambiguation
```text
Small evals need honest uncertainty: Wilson 95% CIs, exact and mid-p McNemar, Pratt Wilcoxon, repo-cluster bootstrap (10k), and automatic underpowered flags when N<20 or discordant<10.

Note: vitronium/swarmbench (TS) is unrelated to ying1973/SwarmBench and x66ccff/swarmbench.
```
- **Chars:** 277 (raw) / 277 (X weighted)
- **Attach:** None (keeps thread scannable).

#### Tweet 6/6 — Try Locally + Honest v0.1 Scope + Dashboard Link
```text
v0.1 is the evaluation tool + synthetic demo — no live LLM runs bundled yet. No LLM judge, no cloud backend; exports HTML, MD, JUnit, SWE-bench JSONL, and OTel JSONL.

Dashboard (simulated demo data):
https://vitronium.github.io/swarmbench/
```
- **Chars:** 240 (raw) / 224 (X weighted, URL = 23)
- **Attach:** None (link preview card renders the GitHub Pages metadata).

---

### 4 Standalone Evergreen / Follow-Up Posts

#### Standalone 1 — Anthropic vs OpenAI Cache Token Billing Trap
```text
Subtle coding-agent eval bug:

Anthropic `input_tokens` excludes cache read and creation tokens. OpenAI/Codex `input_tokens` includes cached tokens, and `output_tokens` includes reasoning.

Mixing them raw silently skews cost multipliers. Normalize first or mark cost unknown.
```
- **Chars:** 276 (raw) / 276 (X weighted)
- **Optional attach:** None (clean text post) or code snippet screenshot of `packages/core/src/adapters/usage-parsers.ts`.

#### Standalone 2 — McNemar Mid-p + `underpowered` Rule
```text
On N=15 coding tasks, claiming "multi-agent won" without checking discordant pairs is noise.

swarmbench flags any comparison `underpowered` when paired tasks < 20 or discordant pairs < 10, reports exact and mid-p McNemar, and resamples by repo cluster when tasks share a repo.
```
- **Chars:** 277 (raw) / 277 (X weighted)
- **Optional attach:** `assets/social/simpsons-paradox-card.png` (1200×675)

#### Standalone 3 — Semantic Conflicts vs Clean `git merge`
```text
Two coding agents edit different files. `git merge-tree --write-tree -z` exits 0 cleanly. Both workers reported passing local checks. Then the combined test suite breaks.

That failure mode is a `semantic-conflict` — invisible if you only count git conflict markers.
```
- **Chars:** 266 (raw) / 266 (X weighted)
- **Optional attach:** `assets/social/conflict-taxonomy-card.png` (1200×675)

#### Standalone 4 — Call for First Real-Repo PR Runs
```text
v0.1 of swarmbench only ships a synthetic demo dataset so far. Looking for the first small, reproducible real-repo paired 1-vs-N runs (with pinned baseCommit, verifier, and manifests).

Example specs across all 5 coupling tags:
https://github.com/vitronium/swarmbench
```
- **Chars:** 267 (raw) / 251 (X weighted, URL = 23)
- **Optional attach:** `assets/social/pareto-scatter-card.png` (1200×675)

---

## 5. Product Hunt Package

> **Timing note:** Product Hunt audiences expect either a polished working product or a clearly framed open-source developer tool with strong screenshots. Launching on PH *after* adding at least one small real empirical run (and updating the gallery with real dashboard captures) will land much better than launching with synthetic demo data alone.

### Basic Listing Fields

- **Product Name (<= 40 chars):** `swarmbench` (10 chars)
- **Tagline Option 1 (<= 60 chars):** `Paired 1-vs-N coding agent benchmarks on git worktrees` (54 chars)
- **Tagline Option 2 (<= 60 chars):** `Benchmark single vs multi-agent coding on real git repos` (56 chars)
- **Short Description (<= 260 chars; front-loaded for feed):**
  `Open-source TypeScript CLI and static report explorer for paired 1-agent vs N-agent coding benchmarks on detached git worktrees. Measures pass rate, git merge-tree conflict types, semantic conflicts, normalized token costs, and small-N confidence intervals.` (257 chars)
- **Suggested Topics (pick 3):** `Developer Tools`, `Open Source`, `Artificial Intelligence`
- **Pricing:** Free / Open Source (Apache-2.0)
- **Links:**
  - Website: `https://vitronium.github.io/swarmbench/`
  - GitHub: `https://github.com/vitronium/swarmbench`

### Gallery Slide Plan

Product Hunt recommends **1270×760 px** (~1.67:1 / 5:3 landscape) for gallery slides and **240×240 px** for the thumbnail/logo. Export or letterbox the 1200×675 social cards cleanly to **1270×760** before uploading so text is not cropped.

| Slide | Dimensions | Asset / Capture | Caption Goal |
| :--- | :--- | :--- | :--- |
| Thumbnail / Logo | `240×240` | Crisp monochrome mark on solid background | Legible at leaderboard scale; static first frame |
| Slide 1 | `1270×760` | Full desktop screenshot of `vitronium.github.io/swarmbench/` overview (provenance banner + leaderboard + filters visible) | Show the working interactive UI immediately |
| Slide 2 | `1270×760` | `simpsons-paradox-card.png` re-framed to `1270×760` | Simulated demo: overall vs per-coupling breakdown (`disjoint` vs `hotspot`) |
| Slide 3 | `1270×760` | `conflict-taxonomy-card.png` re-framed to `1270×760` | Merge-tree conflict taxonomy + lockfile noise vs semantic conflicts |
| Slide 4 | `1270×760` | `pareto-scatter-card.png` re-framed to `1270×760` | Cost/Time Pareto dominance tags + `underpowered` warning |
| Slide 5 | `1270×760` | Task drill-down drawer + CLI terminal snippet (`demo-data` + `report` + `export`) | Prove offline reproducibility and CI export formats |

### Maker First Comment

```text
Hi Product Hunt — I'm the maintainer of swarmbench, an Apache-2.0 TypeScript tool for testing a simple question on your own repositories: do multiple AI coding agents actually beat a single agent once you account for merge conflicts, broken builds, wall-clock time, and token cost?

An upfront transparency note: v0.1 is the evaluation runner, statistical engine, CLI, exporters, and static report dashboard. It does not ship empirical benchmarks of live commercial models yet. The default 15-task, 135-trial dataset shown on the live Pages site is simulated demo data (seed 20261219), clearly labeled in the UI and excluded from empirical comparisons unless you pass `--include-synthetic`.

What it does today:
- Runs paired 1-agent vs N-agent trials from the exact same `baseCommit` on detached git worktrees (git hooks disabled).
- Grades primary pass/fail deterministically from merge status + verifier exit code (no LLM-as-a-judge).
- Runs non-destructive `git merge-tree --write-tree -z` checks pairwise and chained, separating lockfile-only collisions from 6 source conflict types, and flags clean merges that fail post-merge checks as `semantic-conflict`.
- Normalizes Anthropic, OpenAI/Codex, Gemini, and Aider token usage so cached input and reasoning tokens are not double-counted. Unknown models stay `costUsd: null`.
- Computes Wilson 95% CIs, exact and mid-p McNemar, Pratt Wilcoxon, mulberry32 repo-cluster bootstrap (10,000 iterations), `pass@k`/`pass^k`, Cost/Time Pareto tags, and `underpowered` warnings when N < 20 or discordant pairs < 10.
- Exports self-contained HTML, GFM Markdown (< 950 KiB), JUnit XML, SWE-bench JSONL, and OpenTelemetry `gen_ai.*` JSONL, plus RFC 8785 SHA-256 manifests.

Try it offline with Node >= 22 and Git >= 2.38:
`npm install && npm run build && npm run verify`
`node packages/cli/dist/index.js demo-data --out result.json`
`node packages/cli/dist/index.js report result.json --out reports --format all --include-synthetic`
[once published: `npx @swarmbench/cli`]

Happy to answer technical questions about the methodology, CLI adapters, or contributing example tasks.
```

### Product Hunt FAQ

- **Are the charts on the live site real model scores?**
  No. The default dataset (`data/demo/synthetic-suite.json`, `seed: 20261219`) is procedurally generated simulated data used to verify schemas, statistical intervals, conflict charts, and UI states. Every view carries a visible provenance notice.
- **Which coding agents does it support?**
  Any external coding-agent CLI can run through the shell-free `command` adapter once you explicitly opt in with `--allow-command-adapter`. Built-in usage parsers cover `claude`, `codex`, `gemini`, `aider`, `generic`, and `none`. An offline `fixture` adapter replays local `.patch` files with zero network access.
- **Does it replace Docker or a VM for sandboxing?**
  No. Detached git worktrees isolate git branches, not OS permissions or network access. Use a container or microVM when evaluating untrusted repositories or agent binaries.
- **Do I need an account or API key to inspect reports?**
  No. There is no cloud backend, login, or database. Generated HTML reports and the GitHub Pages dashboard run strictly client-side with zero external CDN requests.
- **Is this related to SwarmBench on arXiv?**
  No. `vitronium/swarmbench` is an independent TypeScript software-engineering benchmark tool, distinct from `ying1973/SwarmBench` (`arXiv:2608.30661`) and `x66ccff/swarmbench` (`arXiv:2505.04364`).

---

## 6. GitHub Launch Checklist

Run through these prerequisites strictly in order before submitting to any external platform:

- [ ] **1. Commit and push to `main`:** Confirm all intended v0.1 files and generated social graphics (`assets/social/*.png`) are pushed cleanly to `https://github.com/vitronium/swarmbench`.
- [ ] **2. Verify CI passes on `main`:** Confirm `.github/workflows/ci.yml` is green (`build`, `typecheck`, `schema:check`, `demo:check`, `npm test`, `npm audit --audit-level=high`).
- [ ] **3. Enable GitHub Pages & verify live URL:** Enable Pages via GitHub Actions (`pages.yml`), wait for deployment, and load `https://vitronium.github.io/swarmbench/` in a clean browser window (verify zero console errors, disambiguated `<title>`, and visible synthetic demo banner).
- [ ] **4. Upload GitHub social preview:** In GitHub repo Settings -> General -> Social preview, upload `assets/social/github-social-preview.png` (`1280×640`). Verify the Open Graph card preview renders cleanly on X/HN/Slack link scrapers.
- [ ] **5. Configure repository metadata:** Add concise GitHub About description (`Paired 1-agent vs N-agent coding benchmarks on real git worktrees`), Website URL (`https://vitronium.github.io/swarmbench/`), and relevant topics (`benchmark`, `coding-agents`, `multi-agent`, `git-worktree`, `evaluation`, `typescript`, `zod`).
- [ ] **6. Confirm npm publish status before quoting `npx`:** Either publish `@swarmbench/core` and `@swarmbench/cli` via your release workflow (and replace `[once published: npx @swarmbench/cli]` references) OR keep all launch copy pointing to `node packages/cli/dist/index.js ...` from a local clone.
- [ ] **7. Decision gate — empirical run vs tool-only v0.1 launch:**
  - *Option A (strongest reception):* Run one small, pinned empirical suite (e.g., 10–20 real tasks from a public MIT/Apache repo, budget-matched, pinned CLI + model versions, uploaded `result.json` + `manifest.json` + `patches/`), keep it strictly marked `local-run` (separate from `synthetic`), and add a short Empirical First Run section to `README.md`.
  - *Option B (fastest honest launch):* Launch explicitly as **"evaluation tool v0.1 + synthetic demo"** using the exact disclaimers already embedded in the HN, Reddit, X, and Product Hunt drafts above.
- [ ] **8. Verify graphics exist at exact paths before posting:**
  - `assets/social/github-social-preview.png` (`1280×640`)
  - `assets/social/simpsons-paradox-card.png` (`1200×675`)
  - `assets/social/conflict-taxonomy-card.png` (`1200×675`)
  - `assets/social/pareto-scatter-card.png` (`1200×675`)
  - Re-exported `1270×760` gallery slides + `240×240` thumbnail if launching on Product Hunt.
- [ ] **9. Cut optional `v0.1.0` GitHub Release:** Tag `v0.1.0` so `release.yml` runs and attaches a clean verification snapshot; link `CITATION.cff` and `LICENSE` (Apache-2.0).
- [ ] **10. Launch cadence & moderation readiness:**
  - Post `Show HN` only when you can stay available for 4–6 hours to answer technical critiques candidly.
  - Stagger Reddit posts across separate days (`r/opensource`, `r/typescript`, `r/LocalLLaMA`) after reviewing each draft in your own words and checking sidebar flair rules.
  - Do not ask friends/communities to upvote, and respond calmly to skepticism about missing live runs or worktree security boundaries.
