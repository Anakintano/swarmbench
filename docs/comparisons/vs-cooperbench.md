# swarmbench vs CooperBench

> Comparing `vitronium/swarmbench` (paired `1-agent vs N-agent` local git-worktree harness) with **CooperBench** (academic collaborative-coding benchmark suite).
>
> *Scope note: Facts about CooperBench reflect its public paper ([arXiv:2601.13295](https://arxiv.org/abs/2601.13295)), website ([cooperbench.com](https://cooperbench.com)), and GitHub repository as of 2026-12-19. No `swarmbench` empirical scores are claimed here.*

## What CooperBench Does Best

CooperBench (*"CooperBench: Why Coding Agents Cannot be Your Teammates Yet"*, Khatua, Zhu, Tran, Prabhudesai, Sadrieh, Lieberwirth, Yu, Fu, Ryan, Pei, Yang; Stanford / SAP Labs) established the clearest empirical foundation for studying multi-agent software engineering collaboration:

- **Curated, PR-grounded task corpus:** **652 collaborative coding tasks** extracted from real pull requests across **12 open-source libraries** in **4 programming languages** (Python, TypeScript, Go, and Rust), each backed by expert-written unit tests.
- **Controlled "solo vs duo" protocol:** Assigns two agents separate features on the same repository state that can be implemented independently but risk conflicting without coordination, directly exposing the paper's headline finding: roughly a **~30% average drop in success rate** ("curse of coordination") compared to a single agent executing both features sequentially.
- **Social-intelligence failure analysis:** Documents communication breakdowns, commitment deviation, and version-control friction during live multi-agent interaction.
- **Research accessibility:** Ships via Python (`pip install cooperbench`) with interactive visualizations at `cooperbench.com`.

If your goal is to publish comparable research numbers against a standardized, peer-reviewed multi-agent coding dataset, CooperBench is the benchmark to run.

## Where `swarmbench` Differs

`swarmbench` is not a competing 652-task academic dataset; it is a lightweight **TypeScript harness and statistical reporting toolkit** for testing `1-agent vs N-agent` configurations on **your own repositories** using real git worktrees.

| Dimension | CooperBench | `swarmbench` (`vitronium/swarmbench`) |
| :--- | :--- | :--- |
| **Primary artifact** | Curated 652-task research benchmark + paper | Bring-your-own-repo CLI harness, schemas, and static report explorer |
| **Runtime & language** | Python (`pip install cooperbench`) | TypeScript / Node.js `>= 22.0.0`, Git `>= 2.38` |
| **License** | MIT (`CooperBench/CooperBench`; companion `cooperator-plugin` is Apache-2.0) | Apache-2.0 |
| **Isolation mechanism** | Collaborative multi-agent evaluation environment | Detached local git worktrees with hooks disabled |
| **Merge-conflict analysis** | Evaluates coordination, communication, and version-control friction across paired feature PRs | Non-destructive `git merge-tree --write-tree -z` taxonomy (`content`, `modify/delete`, `add/add`, `rename/delete`, `rename/rename`, `directory/file`) separated from lockfile-only noise |
| **Semantic conflict checks** | Final combined feature test execution | Explicit status separating clean-merge verifier failures (`semantic-conflict`) from textual git conflicts |
| **Task stratification** | Real PR feature pairs across 12 repos / 4 languages | User-declared coupling taxonomy (`disjoint`, `shared-interface`, `hotspot`, `refactor`, `read-heavy-audit`) to surface Simpson's paradox |
| **Cost & token accounting** | Research evaluation logs | Cache-aware canonical `TokenUsage` ledger separating Anthropic/OpenAI billing semantics; unknown prices stay `costUsd: null` |
| **Statistical inference** | Research paper reporting | Built-in zero-dep Wilson 95% CIs, exact/mid-p McNemar, Pratt Wilcoxon, repo-cluster bootstrap, `pass@k` / `pass^k`, and explicit `underpowered` warnings |
| **Decision framing** | Collaboration success vs sequential baseline | Cost/Time Pareto tags (`multi-dominates`, `trade-off`, `single-dominates`, `tied`, `inconclusive`) |
| **Output formats** | Web results & Python evaluation outputs | RFC 8785 SHA-256 manifests, Draft 2020-12 JSON Schemas, offline HTML/Markdown, JUnit XML, SWE-bench JSONL, OpenTelemetry `gen_ai.*` JSONL |

## When to Use CooperBench Instead of `swarmbench`

- You want standardized, externally comparable scores on a peer-reviewed 652-task multi-language corpus.
- You are specifically studying inter-agent **communication protocols**, message passing, negotiation, or commitment deviation between peer agents.
- Your workflow is already centered on Python evaluation stacks.

## When to Use `swarmbench`

- You want to answer *"Does running 2 or 3 coding agents actually beat 1 agent on **our** repository?"* before paying 2x–3x token bills.
- You need granular git merge-tree conflict taxonomy (separating lockfile churn from real source conflicts) and explicit semantic-conflict detection.
- You run evaluations over a small internal task set (`N < 20`) and want guardrails against overclaiming (Wilson CIs, McNemar mid-p, repo-cluster bootstrap, and `underpowered` flags).
- You want a zero-container, local-first TypeScript CLI emitting CI artifacts (JUnit XML, self-contained HTML, Markdown summaries, SHA-256 manifests).

## How They Can Complement Each Other

CooperBench answers the broad scientific question of how well frontier coding agents collaborate across shared public libraries; `swarmbench` operationalizes paired `1 vs N` measurement for private repos, CI pipelines, and internal agent-CLI comparisons. Teams studying multi-agent reliability can benchmark agent architectures on CooperBench for external comparability, then author a small YAML suite reflecting their own codebase's coupling distribution (`disjoint` vs `hotspot` vs `refactor`) in `swarmbench` to verify whether multi-agent gains hold locally and stay on the Cost/Time Pareto frontier.

## Verified Links

- Paper: [*CooperBench: Why Coding Agents Cannot be Your Teammates Yet* — arXiv:2601.13295](https://arxiv.org/abs/2601.13295)
- Website: [cooperbench.com](https://cooperbench.com)
- GitHub: [CooperBench/CooperBench](https://github.com/CooperBench/CooperBench)
- `swarmbench` overview: [README.md](../../README.md) · [Architecture](../ARCHITECTURE.md) · [Static Dashboard](https://vitronium.github.io/swarmbench/)
