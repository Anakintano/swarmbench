# swarmbench vs Promptfoo

> Comparing `vitronium/swarmbench` (paired `1-agent vs N-agent` git-worktree coding benchmarks) with **Promptfoo** (general-purpose LLM evaluation, testing, and red-teaming CLI).
>
> *Scope note: Facts about Promptfoo reflect [promptfoo.dev](https://www.promptfoo.dev/) and [promptfoo/promptfoo](https://github.com/promptfoo/promptfoo) as of 2026-12-19.*

## What Promptfoo Does Best

Promptfoo is one of the most capable, developer-friendly open-source TypeScript CLIs for testing LLM-powered applications end to end:

- **Breadth of evaluation targets:** Tests prompts, RAG pipelines, chat apps, tool-calling agents, and model outputs across a wide matrix of providers (OpenAI, Anthropic, Azure, Google Gemini, AWS Bedrock, Ollama, HuggingFace, and custom APIs).
- **Rich assertion library:** Supports deterministic checks (JSON validity, regex, exact/contains) alongside semantic similarity and LLM-as-a-judge rubric grading.
- **Security & red teaming:** Includes automated vulnerability scanning, prompt-injection tests, PII/jailbreak checks (`promptfoo redteam run`), and repository code scans (`promptfoo code-scans run`).
- **Polished local UX:** Declarative YAML/JSON configs, side-by-side matrix diffing, local web viewer (`promptfoo view`), easy installation via npm/Homebrew/pip, and instant `npx promptfoo@latest` execution.

If you are iterating on prompts, choosing between LLM providers for an app, or running automated red-team scans in CI, Promptfoo is the stronger, purpose-built tool.

## Where `swarmbench` Differs

Both tools are open-source TypeScript CLIs configured with YAML that run locally — but they solve very different engineering problems. `swarmbench` deliberately skips prompt templating, LLM-as-a-judge grading, and red-teaming to focus solely on **paired `1-agent vs N-agent` coding evaluations on real git worktrees**.

| Dimension | Promptfoo | `swarmbench` (`vitronium/swarmbench`) |
| :--- | :--- | :--- |
| **Primary use case** | Prompt/RAG/model/agent evals, red teaming, LLM code scanning | Paired `1-agent vs N-agent` coding-agent benchmarks on shared git commits |
| **Runtime & language** | TypeScript / Node.js (npm, Homebrew, pip, `npx`) | TypeScript / Node.js `>= 22.0.0`, Git `>= 2.38` |
| **License** | MIT (`promptfoo/promptfoo`) | Apache-2.0 |
| **Execution substrate** | Provider API calls & custom JS/Python/exec providers | Detached local git worktrees with hooks disabled, pinned to `baseCommit` |
| **Grading philosophy** | Deterministic assertions, semantic similarity, LLM-as-a-judge rubrics | Deterministic post-merge verifier exit code + git merge status (no LLM judge) |
| **Conflict taxonomy** | Not applicable | Non-destructive `git merge-tree --write-tree -z` taxonomy + lockfile noise separation + `semantic-conflict` status |
| **Token & cache billing** | Provider-reported usage & cost tracking | Canonical `TokenUsage` ledger guarding against Anthropic/OpenAI cache & reasoning double-counting; unknown prices remain `null` |
| **Statistical inference** | Side-by-side comparison matrices & assertion pass rates | Wilson 95% CIs, exact/mid-p McNemar, Pratt Wilcoxon, repo-cluster bootstrap, `pass@k` / `pass^k`, `underpowered` flags, Cost/Time Pareto tags |
| **Artifact integrity** | Local DB / JSON / web viewer / share links | RFC 8785 JCS SHA-256 manifests (`manifestHash` / `contentHash`), Draft 2020-12 JSON Schemas, offline HTML/MD, JUnit XML, SWE-bench JSONL, OTel `gen_ai.*` JSONL |
| **Red teaming / security scans** | Built-in automated red teaming & code scans | Out of scope (v0.1 anti-goal) |

## When to Use Promptfoo Instead of `swarmbench`

- You are evaluating prompts, system instructions, RAG retrieval quality, structured JSON outputs, or conversational agents.
- You need automated red-teaming, jailbreak/prompt-injection testing, or PR LLM security scans.
- You want flexible LLM-as-a-judge rubrics or side-by-side comparison matrices across dozens of LLM API providers.

## When to Use `swarmbench`

- Your evaluation unit is a **git repository patch (or set of parallel worker patches)** verified by an executable test suite after merging onto a pinned `baseCommit`.
- You want to quantify git merge conflicts, lockfile-only conflicts, and silent semantic breakage across `disjoint`, `shared-interface`, `hotspot`, `refactor`, and `read-heavy-audit` tasks.
- You need paired statistical tests (`McNemar`, `Wilcoxon`, repo-cluster bootstrap) and explicit `underpowered` warnings so small-N evaluations are not misinterpreted.
- You prefer zero-judge, offline, SHA-256-manifested reports that can run cleanly in CI without API calls (using the `fixture` adapter) or wrap local coding-agent CLIs explicitly (`--allow-command-adapter`).

## How They Can Complement Each Other

Many TypeScript teams use both in separate layers of their stack: Promptfoo guards the prompts, model routing, and safety/red-team surface of LLM features inside their application, while `swarmbench` evaluates the **developer-facing coding agents** (and single- vs multi-agent workflows) operating on the codebase itself via git worktrees. If an evaluation exports OpenTelemetry spans, `swarmbench`'s `export --format otel` output can feed into the same observability tooling that collects traces from Promptfoo-tested apps.

## Verified Links

- Website: [promptfoo.dev](https://www.promptfoo.dev/)
- GitHub: [promptfoo/promptfoo](https://github.com/promptfoo/promptfoo)
- `swarmbench` overview: [README.md](../../README.md) · [Architecture](../ARCHITECTURE.md) · [Static Dashboard](https://vitronium.github.io/swarmbench/)
