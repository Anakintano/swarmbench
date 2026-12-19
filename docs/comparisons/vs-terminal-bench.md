# swarmbench vs Terminal-Bench & Harbor

> Comparing `vitronium/swarmbench` (paired `1-agent vs N-agent` local git-worktree harness) with **Terminal-Bench** and the **Harbor** orchestration framework.
>
> *Scope note: Facts about Terminal-Bench and Harbor reflect [tbench.ai](https://www.tbench.ai/), [harbor-framework/harbor](https://github.com/harbor-framework/harbor), and [harbor-framework/terminal-bench](https://github.com/harbor-framework/terminal-bench) as of 2026-12-19. No leaderboard scores are fabricated or restated.*

## What Terminal-Bench & Harbor Do Best

Terminal-Bench and Harbor form a well-engineered, Apache-2.0 ecosystem for frontier terminal-agent evaluation and optimization:

- **End-to-end terminal task suite (`Terminal-Bench`):** Tests autonomous agents on complex, realistic command-line engineering tasks — debugging asynchronous systems, compiling code, training models, server configuration, and security challenges — inside containerized environments.
- **Public leaderboard rigor:** `tbench.ai` reports resolution rates with 95% confidence intervals alongside cost and token usage, and iterations such as Terminal-Bench 2.0 emphasize manual and automated verification against brittle setups or reward hacking.
- **Cloud-scale orchestration (`Harbor`):** Built by the Terminal-Bench authors to run arbitrary agents (e.g., Claude Code, OpenHands, Codex CLI, custom harnesses) across thousands of parallel containers using local Docker or cloud sandbox providers (such as Daytona and Modal).
- **Training & optimization support:** Goes beyond evaluation to support SFT, RL rollouts, and prompt optimization loops via a uniform container-based CLI (`uv tool install harbor`, `harbor run --dataset terminal-bench@2.0 ...`).

## Where `swarmbench` Differs

Terminal-Bench & Harbor shine at **general terminal capabilities and massively parallel containerized execution**. `swarmbench` is intentionally smaller and more specialized: **local, paired `1-agent vs N-agent` git-worktree comparisons** focused on merge conflicts, semantic breaks, coupling slices, and Cost/Time Pareto trade-offs.

| Dimension | Terminal-Bench & Harbor | `swarmbench` (`vitronium/swarmbench`) |
| :--- | :--- | :--- |
| **Core focus** | Autonomous agent capability on end-to-end terminal tasks; cloud eval & RL/SFT rollouts | Paired `1-agent vs N-agent` coding evaluations on shared git commits |
| **Runtime & language** | Python (`uv tool install harbor`) + containers | TypeScript / Node.js `>= 22.0.0`, Git `>= 2.38` |
| **License** | Apache-2.0 (`harbor-framework/harbor` & `terminal-bench`) | Apache-2.0 |
| **Execution isolation** | Local Docker or cloud sandboxes (Daytona, Modal) — strong OS isolation | Detached local git worktrees with hooks disabled (not a container/OS sandbox) |
| **Horizontal scaling** | Thousands of parallel cloud containers | Local multi-worktree execution (deliberately no cloud orchestrator in v0.1) |
| **Multi-agent merge conflicts** | General terminal/agent task harness (not centered on git `merge-tree` conflict taxonomy) | Non-destructive `git merge-tree --write-tree -z` taxonomy (`content`, `modify/delete`, `add/add`, etc.) separated from lockfile noise |
| **Semantic conflict checks** | Final container task verification | Distinct `semantic-conflict` status when `git merge-tree` exits cleanly (`0`) but post-merge verifier fails |
| **Paired statistics & Pareto tags** | Leaderboard resolution rate with 95% CIs, cost, and tokens | Built-in Wilson 95% CIs, exact/mid-p McNemar, Pratt Wilcoxon, repo-cluster bootstrap, `pass@k` / `pass^k`, `underpowered` flags, and Cost/Time Pareto tags |
| **Token normalization** | Agent/harness telemetry | Explicit cache-aware `TokenUsage` schema preventing Anthropic/OpenAI double-counting; unlisted prices stay `null` |
| **Offline fixture replay** | Oracle solutions inside task containers | Local `.patch` `fixture` adapter with zero network access and zero external agent execution |

## When to Use Terminal-Bench & Harbor Instead of `swarmbench`

- You want to evaluate broad systems/CLI engineering skills beyond git code-editing tasks (compilation, server ops, ML pipelines, security).
- You need container/sandbox isolation to safely evaluate untrusted agent actions at scale or run hundreds/thousands of parallel trials in the cloud.
- You are generating SFT/RL rollout trajectories or optimizing agent harnesses against curated public datasets (`terminal-bench@2.0`).

## When to Use `swarmbench`

- You specifically want to measure whether **parallel multi-agent coding beats a single coding agent** on your own repository without spinning up Docker or cloud sandboxes.
- You care about git-level failure modes: textual merge conflicts vs lockfile noise vs silent clean-merge semantic failures.
- You want a TypeScript CLI that runs inside an existing Node/Git repository and produces auditable SHA-256 manifests, self-contained HTML/Markdown reports, JUnit XML, SWE-bench JSONL, and OpenTelemetry `gen_ai.*` JSONL.
- Your workflow runs on trusted internal repos and benefits from zero-dependency paired statistics (`McNemar`, `Wilcoxon`, repo-cluster bootstrap) with explicit small-N uncertainty flags.

## How They Can Complement Each Other

Both ecosystems share the **Apache-2.0** license and an emphasis on verifiable, CI-friendly execution rather than subjective LLM grading. A practical workflow is to use **Terminal-Bench & Harbor** for broad, sandboxed evaluation of single-agent CLI competence and cloud-scale sweeps, and use **`swarmbench`** locally (or inside a Harbor/Docker container when untrusted execution requires OS sandboxing!) to run controlled `1-agent vs N-agent` git-worktree experiments on your own codebase.

## Verified Links

- Website: [tbench.ai](https://www.tbench.ai/)
- Harbor GitHub: [harbor-framework/harbor](https://github.com/harbor-framework/harbor)
- Terminal-Bench GitHub: [harbor-framework/terminal-bench](https://github.com/harbor-framework/terminal-bench)
- `swarmbench` overview: [README.md](../../README.md) · [Architecture](../ARCHITECTURE.md) · [Static Dashboard](https://vitronium.github.io/swarmbench/)
