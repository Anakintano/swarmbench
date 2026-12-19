# `vitronium/swarmbench` — Developer Relations & Outreach Plan

> **Scope:** Actionable, non-spam DevRel plan grounded in verified community rules, active repositories, and public contact paths (verified via web search on 2026-12-19). No external messages have been sent.
>
> **Canonical repo:** `https://github.com/vitronium/swarmbench` (Apache-2.0, `CITATION.cff` included, Contributor Covenant v3.0)
>
> **Above-the-fold disambiguation (preserve in every post, PR, and issue):** `vitronium/swarmbench` is a TypeScript benchmark harness for paired `1-agent vs N-agent` software-engineering evaluations on real git worktrees. It is **not** `ying1973/SwarmBench` (`arXiv:2608.30661`, Python LLM orchestrator benchmark) and **not** `x66ccff/swarmbench` (`arXiv:2505.04364`, Python 2D-grid swarm dynamics benchmark).

---

## 0. Positioning Facts & Empirical Gate

Every external claim MUST match [`README.md`](../README.md) and [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) Section 1:

- **Core wedge:** Paired `1-agent vs N-agent` runs from the exact same `baseCommit` on isolated git worktrees (hooks disabled), evaluated by a deterministic post-merge verifier exit code (not LLM-as-a-judge).
- **Technical hooks that earn developer attention (lead with these, never "please star"):**
  1. Non-destructive `git merge-tree --write-tree -z` conflict taxonomy (`content`, `modify/delete`, `add/add`, `rename/delete`, `rename/rename`, `directory/file`) separating source conflicts from lockfile-only noise.
  2. **Semantic conflict detection** — catching silent breakage when `git merge-tree` exits `0` cleanly, workers pass local checks, and the combined tree still fails verification.
  3. **Cache-aware `TokenUsage` normalization** — preventing double-counting between Anthropic-style logs (cache excluded from `input_tokens`) and OpenAI/Codex-style logs (cache included in `input_tokens`, reasoning included in `output_tokens`).
  4. **Small-N statistical rigor (zero extra npm deps)** — Wilson 95% CIs, McNemar exact conditional + mid-p, Pratt Wilcoxon signed-rank, repo-cluster `mulberry32` percentile bootstrap (`10,000` iterations), overflow-safe `pass@k` / `pass^k`, and explicit `underpowered` flags when `N < 20` or discordant pairs `< 10`.
  5. **Browser-safe `@swarmbench/core` DAG & RFC 8785 manifests** — Zod v4 → Draft 2020-12 JSON Schemas, `manifestHash` / timestamp-independent `contentHash`, JUnit XML, SWE-bench JSONL, OpenTelemetry `gen_ai.*` JSONL, and single-file offline HTML/Markdown reports.
- **Explicit honesty / anti-goals:** Not a crowd leaderboard/SaaS, not an orchestrator framework, not an LLM-as-a-judge, not a direct-HTTP agent loop, and **not an OS sandbox/container** (`--allow-command-adapter` executes arbitrary host binaries with `shell: false`, default-deny env scrubbing, and hooks disabled, so untrusted repos/agents require containers/VMs).
- **Empirical Gate:** Today's bundled dataset is **deterministic synthetic demo data** (`provenance: "synthetic"`, `syntheticNotice` embedded). Do **not** pitch podcasts, `Import AI`, `The Batch`, `r/MachineLearning`, or `r/programming` headline benchmarks until you have at least one reproducible `local-run` or `ci-verified` empirical suite (real repos, real git worktrees, real verifier runs, disclosed `N` and `underpowered` status).

---

## 1. Verified Channel Matrix

### 1.1 Subreddits

> **Global Reddit note:** Account age, subreddit karma, and sidebar rules change frequently. Always re-read the live sidebar and pinned threads immediately before posting.

| Community | URL | Current Rule Summary (verified 2026-12-19) | Best Format | Risk of Backlash | Timing | Owner Approval Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `r/LocalLLaMA` | `https://www.reddit.com/r/LocalLLaMA/` | **Rule 4: Limit Self-Promotion** (~10% / 1:10 rule). Mandatory affiliation disclosure (no "I found this cool tool"). No sensationalized titles or affiliate links; direct repo link only. Use **`Resources`** flair (**never** `News`). Minimum account/sub karma enforced via AutoMod. Community strongly rejects closed-cloud-only wrappers and "vibe slop"; expects local/open-weight relevance + hardware/model/tps context if reporting runs. | Text post + direct GitHub link explaining offline fixture replay, git `merge-tree` conflict detection, and local CLI adapter support for open-weight agents. | **High** (if framed around closed cloud APIs or missing technical depth). | Week 3 (after genuine comment participation + local open-weight run if available). | **Yes** (repo owner + technical angle review). |
| `r/MachineLearning` | `https://www.reddit.com/r/MachineLearning/` | **`[P]` (Project)** tag for open-source ML tools/repos offering substantial technical value. Pure marketing/SEO spam and commercial ads are banned (permanent ban risk). Commercial/blog/newsletter/collab links belong in AutoMod-managed **`[D] Self-Promotion Threads`** (state pricing; no link shorteners/aggregators/auto-subscribe links). | `[P]` detailed text post focusing on statistical methodology (Wilson/McNemar mid-p/Pratt Wilcoxon/repo-cluster bootstrap) + semantic conflict evaluation protocol, **or** `[D] Self-Promotion Thread` comment for v0.1 announcement. | **High** (low-N or synthetic-only claims will be torn apart). | Week 4+ (**gated on real non-synthetic empirical run**; otherwise skip `[P]` and use `[D]` thread only). | **Yes** (verify non-synthetic dataset + stats claims). |
| `r/programming` | `https://www.reddit.com/r/programming/` | Strict anti-product-pitch norm; **90/10** Reddit rule (`<= 10%` self-promo across activity). Commercial launches/SaaS links are removed. Link posts require deep engineering value (architecture, post-mortems, CS substance), factual non-clickbait titles, and active author participation in comments. | **Link to a standalone technical essay** (not the repo root) — e.g., parsing `git merge-tree --write-tree -z` safely + catching semantic merge conflicts or cross-provider token double-counting bugs. | **High** (bare GitHub repo drop reads as self-promo spam). | Week 4 (once a deep engineering write-up exists). | **Yes** (approve essay & title neutrality). |
| `r/typescript` | `https://www.reddit.com/r/typescript/` | Direct TypeScript utility required; no excessive self-promotion; strong OSS preference (commercial ads restricted); no recruiting. No recurring pinned showcase megathread; community convention uses **`[Showcase]`** title tag focusing on TS implementation details. | Text post titled `[Showcase] ...` diving into TS architecture: zero-dep stats engine, browser-safe `@swarmbench/core` vs `./node` dual export DAG, Zod v4 → Draft 2020-12 JSON Schema generation, strict ESM monorepo. | **Low–Medium** (if genuinely TS-centric and open-source). | Week 2 (after 5–7 days of genuine TS comments). | **Yes** (title & code snippets review). |
| `r/ClaudeAI` | `https://www.reddit.com/r/ClaudeAI/` | **Rule 7 / Showcase Guidelines:** pinned **Project Showcase Discussion Hubs** are the default venue for project shares. Standalone main-feed showcase posts face karma gates (reported `>= 50` karma) and AutoMod redirection into the megathread. | Short, transparent comment inside the pinned **Project Showcase Discussion Hub** (disclose authorship + synthetic demo status). | **Medium** (main-feed post likely removed by AutoMod if low karma or off-hub). | Week 2 (megathread only). | **Yes** (confirm account karma + copy). |
| `r/ClaudeCode` | `https://www.reddit.com/r/ClaudeCode/` | Weekly showcase megathreads for quick project shares. Standalone `"Built with Claude Code"` posts must explain: (1) what was built, (2) how Claude Code was used, (3) key learnings/takeaways. | Megathread comment **only** if actually built or benchmarked with Claude Code; **never fabricate workflow claims.** | **Medium** (low if strictly factual in megathread). | Optional — Week 3+ (only if genuinely relevant). | **Yes** (verify factual Claude Code usage). |
| `r/OpenAI` | `https://www.reddit.com/r/OpenAI/` | **Rule 3: Limit Self-Promotion** (`<= 10%` rule; active member first). **Direct self-promotional link posts are banned** — must be a **Text/Self post** with full technical context, value, and use cases. **Rule 4:** no selling/account exchanges/aggressive paid marketing. | Text/Self post (e.g., how Codex/OpenAI reasoning + cached token accounting causes silent double-counting in multi-agent cost comparisons, plus how `swarmbench` normalizes `TokenUsage`). | **Medium** (strict removal for link posts or promo phrasing). | Week 3 (after comment participation; verify OpenAI/Codex relevance). | **Yes**. |
| `r/opensource` | `https://www.reddit.com/r/opensource/` | Transparent self-promotion allowed with **`Promotional`** flair. Recognizes Reddit's **90/10** guideline; drive-by repo dumps ("link farm" behavior) are removed. Requires context and comment engagement. | Text post flaired **`Promotional`** explaining problem, Apache-2.0 design, v0.1 anti-goals, synthetic demo honesty, and asking for review on task YAML specs / Windows git paths. | **Low** (most receptive Reddit venue for Apache-2.0 OSS). | Week 2 (mid-week, after light community engagement). | **Yes**. |
| `r/AI_Agents` | `https://www.reddit.com/r/AI_Agents/` | Builder-first ethos (~10% self-promo norm). Prefers text-based engineering notes, lessons learned, and troubleshooting over bare links. Direct project links belong in weekly project/demo threads or comments. Zero tolerance for `"DM me"` teasers or drop-and-run links. *Check live sidebar/pinned rules before posting.* | Technical text post asking a real engineering question (e.g., semantic merge failures in parallel agent worktrees) with repo link in the designated weekly thread or clearly disclosed reference. | **Medium** (high spam fatigue in this sub). | Week 2 (after verifying pinned megathread schedule). | **Yes**. |
| `r/CodingAgents` | `https://www.reddit.com/r/CodingAgents/` | Verified active subreddit covering coding agent models, harnesses, orchestrators, IDE/CLI tools. Exact sidebar rule text was **not publicly indexed** — inspect live rules/pins before posting. | Builder-first text post: paired `1-agent vs N-agent` worktree harness design, conflict taxonomy, and request for feedback on CLI adapter interfaces. | **Medium** (unknown AutoMod gates until checked live). | Week 3 (after live sidebar inspection). | **Yes** (after confirming live rules). |

---

### 1.2 Awesome Lists & Benchmark Directories (GitHub PRs)

> **Global PR rule:** Read each repo's live `CONTRIBUTING.md`, check recent merged PRs (confirm the repo is actively maintained and not stalled), match exact formatting/sort order, keep **one item per PR**, verify CI scripts if present, and disclose authorship.

| Community / Repo | URL | Current Rule Summary (verified 2026-12-19) | Best Format | Risk of Backlash | Timing | Owner Approval Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `weiwei966/awesome-agent-eval` | `https://github.com/weiwei966/awesome-agent-eval` | Dedicated to AI agent evaluation (trajectory eval, benchmark pathologies, verifier design, observability). Verify live `CONTRIBUTING.md` & sort order before PR. | Single-line PR under verifier/benchmark tooling or evaluation harnesses; neutral factual description. | **Low** (highest thematic fit). | Week 1 (draft PR review) → Week 2 submit. | **Yes** (approve PR text & category). |
| `benchflow-ai/awesome-evals` | `https://github.com/benchflow-ai/awesome-evals` | Curated library of agent/LLM eval tools, papers, benchmarks, and CI/CD patterns. Verify live `CONTRIBUTING.md` & category structure. | Single-line PR matching list style (`- [Name](url) — Description.`). | **Low** (strong fit for OSS eval harnesses). | Week 2. | **Yes**. |
| `bradAGI/awesome-cli-coding-agents` | `https://github.com/bradAGI/awesome-cli-coding-agents` | Terminal-native AI coding agents, harnesses, parallel runners, orchestrators, agent infra. Check live `CONTRIBUTING.md`. | PR in harnesses / evaluation / parallel-runner infra section (clarify it *evaluates* CLI coding agents, is not an agent itself). | **Low** (very relevant audience). | Week 2. | **Yes**. |
| `sorrycc/awesome-code-agents` | `https://github.com/sorrycc/awesome-code-agents` | Curated terminal-based AI coding agents & tooling. Check live `CONTRIBUTING.md` and whether eval harnesses are in scope before opening a PR. | Short PR in tooling/evals subsection (or open an issue asking scope fit if no eval section exists). | **Low**. | Week 2–3. | **Yes**. |
| `jordimas/awesome-agentic-engineering` | `https://github.com/jordimas/awesome-agentic-engineering` | Production-focused agentic engineering harnesses, MCP, workflows, case studies. Check live `CONTRIBUTING.md` and formatting checks. | PR under eval/testing harnesses or agentic workflows. | **Low**. | Week 2–3. | **Yes**. |
| `ishandutta2007/Awesome-LLM-Evaluation-Testing` | `https://github.com/ishandutta2007/Awesome-LLM-Evaluation-Testing` | LLM evaluation frameworks, testing, CI/CD quality gates (OSS + commercial, clearly labeled). Verify live `CONTRIBUTING.md`. | Single-line PR clearly labeled OSS / Apache-2.0. | **Low**. | Week 3. | **Yes**. |
| `BenchGecko/awesome-llm-benchmarks` | `https://github.com/BenchGecko/awesome-llm-benchmarks` | Tracks LLM benchmarks, datasets, and leaderboards (code, agents, reasoning). Check live `CONTRIBUTING.md` — wait if repo requires published empirical scores/leaderboards. | **Hold until non-synthetic task suite / results exist**; otherwise submit under evaluation harness/tooling only if scope permits. | **Low–Medium** (if submitted without empirical dataset). | Week 4+ (post-empirical run). | **Yes**. |
| `richardblythman/awesome-multi-agent-systems` | `https://github.com/richardblythman/awesome-multi-agent-systems` | Curated multi-agent systems libraries, frameworks, and papers. Check live `CONTRIBUTING.md` & recent merge activity. | Short PR under evaluation/benchmarking tools. | **Low**. | Week 3. | **Yes**. |
| `e2b-dev/awesome-ai-agents` | `https://github.com/e2b-dev/awesome-ai-agents` | Popular directory of autonomous AI agents & frameworks. Verify live `CONTRIBUTING.md` and whether eval harnesses qualify (vs standalone agents). | Only submit if an eval/testing/benchmark category exists; otherwise skip to avoid an off-topic PR. | **Medium** (off-scope PRs annoy maintainers). | Week 3 (only if scope confirmed). | **Yes**. |
| `dzharii/awesome-typescript` | `https://github.com/dzharii/awesome-typescript` | Strict TS-specific utility, active maintenance, and community traction expectations. Check live `CONTRIBUTING.md` before submitting. | **Defer** until repo has meaningful stars/adoption/npm release (avoid premature brand-new repo PR). | **Medium** (new zero-star repos get rejected). | Post-v0.1 traction (Month 2+). | **Yes**. |
| `evaleval` GitHub Org (`Every Eval Ever` / `Evaluation Cards`) | `https://github.com/evaleval` | Open reporting infrastructure co-hosted by Hugging Face, Univ. of Edinburgh, and EleutherAI (`https://evalevalai.com/`). | **Not** an awesome-list PR — check schema compatibility and open a substantive technical issue/PR only if proposing actual metadata alignment. | **Low** (if technical & concise). | Week 3–4. | **Yes**. |

---

### 1.3 Discord, Slack & Developer Forums

> **Verification note:** Internal Discord channel rules are rarely indexed by search engines. Every server marked *"verify live on join"* MUST be read (`#rules`, pinned messages, slowmode/role gates) before posting anything.

| Community | URL | Current Rule Summary (verified 2026-12-19) | Best Format | Risk of Backlash | Timing | Owner Approval Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| MLOps Community Slack | `https://go.mlops.community/slack` | Dedicated **`#be-shameless`** channel explicitly permits self-promotion; community guideline asks for a **native write-up with context**, not raw link drops. | Short native summary in **`#be-shameless`** explaining the thesis, synthetic-demo disclaimer, and technical hook. | **Low** (inside `#be-shameless`). | Week 2. | **Yes**. |
| Latent Space Discord | `https://www.latent.space/` (grab live Discord invite from site; verify exact `#share-your-work` / `#projects` channel) | Internal rules not publicly indexed; check live server guidelines on join and post only in designated showcase/project channels. | Concise engineering note + link (never cross-post into `#general`). | **Medium** (high-signal audience; hype backfires). | Week 2–3 (after joining & reading recent posts). | **Yes**. |
| AI Engineer Community | `https://ai.engineer` (check official invite / channels) | Internal channel names/rules not publicly indexed; inspect live rules before sharing. | Showcase channel only, technical bullet summary, zero hype. | **Medium**. | Week 3. | **Yes**. |
| EleutherAI Discord | `https://eleuther.ai/` (join via site) | Internal `#rules`, `#eval`, and promo policies **not publicly indexed** — read `#rules` immediately on join. Research-first collective (co-hosts EvalEval, maintains `lm-evaluation-harness`). | Participate in eval discussions first; share only where eval tooling/methodology feedback is explicitly invited. | **High** (if treated as a promo board). | Week 3–4 (participation-first). | **Yes**. |
| Harbor / Terminal-Bench Discord | `https://harborframework.com/` / `https://tbench.ai/` (links via repos) | Terminal-Bench uses `#tb-task-proposals` specifically for **new Terminal-Bench task proposals** (NOT external tool ads). Harbor uses Discord + GitHub for architecture/ATIF specs. | Discuss trajectory/manifest interop in the appropriate dev/spec channel — **never** post repo promo in `#tb-task-proposals`. | **High** (if posted in task-proposal channel). | Week 3 (interop angle only). | **Yes**. |
| TypeScript Community Discord | Search/join official TypeScript Community Discord | Internal channel names, role/activity gates, slowmode, and no-unsolicited-DM rules require live verification on join. Typically restricts links to `#showcase` / `#projects` with strict TS relevance. | Share only once eligible under live role/activity rules; lead with dual-export browser-safe core + Zod v4 JSON Schema. | **Medium**. | Week 3 (after genuine TS help participation). | **Yes**. |
| Aider Discord | `https://discord.gg/Y7X7bhMQFV` (from `Aider-AI/aider`) | Check live rules on join. Dedicated to Aider usage/development — **not** general benchmark promotion. | Only post a targeted technical question/bug check about Aider structured log/token fields if building or testing the adapter. | **High** (if promotional). | Only when adapter testing triggers a real question. | **Yes**. |
| Promptfoo Discord | `https://discord.gg/gHPS9jjfbs` (from `promptfoo/promptfoo`) | Check live rules on join. Dedicated to Promptfoo evals/red-teaming. | Only engage on concrete interop (e.g., OTel `gen_ai.*` / JUnit XML / CI eval patterns) — no unsolicited promo. | **High** (if promotional). | Week 4 (if interop note warranted). | **Yes**. |

---

### 1.4 Newsletters & Podcasts

| Channel | URL / Verified Public Contact | Current Rule / Editorial Summary (verified 2026-12-19) | Best Format | Risk of Backlash | Timing | Owner Approval Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Changelog News** (newsletter + weekly OSS) | `https://changelog.com/news` | Accepts open-source releases, developer tools, and engineering write-ups via submission portal. | Terse factual tip (what it solves, Apache-2.0, unique git `merge-tree` + stats hook). | **Low**. | Week 2–3 (ideally paired with technical essay). | **Yes**. |
| **Latent Space / AINews** | `https://www.latent.space/` — verified public emails: `tips@latent.space`, `business@latent.space` | Deep AI engineering focus (evals, agents, architecture). Zero tolerance for marketing fluff; wants repos, evals, benchmarks, architectural insights. | Short technical tip email to `tips@latent.space` (for editorial note; separate from podcast pitch). | **Low–Medium** (skip if no novel finding/essay yet). | Week 3–4 (stronger with real empirical run). | **Yes**. |
| **Smol AI / AINews** | `https://smol.ai` (integrated into Latent Space AINews) | **No manual submission form** — aggregates/summarizes public Discord, Reddit, GitHub, and X/Twitter technical discussions automatically. | Do **not** cold-pitch; earn organic pickup via substantive public discussions and docs. | N/A (don't spam). | Passive / ongoing. | No (no outreach action). |
| **Ben's Bites** | `https://www.bensbites.com/` (search surfaced `ben@bensbites.com`, `shanice@bensbites.com`, `k@bensbites.com` — verify current editorial form/address on site first) | Focuses on AI products, developer tools, and notable builder stories. Lower fit for dry statistical harness unless paired with a crisp finding. | 3–4 sentence builder tip + live static GitHub Pages demo screenshot (clearly labeled synthetic if used). | **Low**. | Week 3 (optional). | **Yes**. |
| **TLDR AI** | `https://tldr.tech` (`https://tldr.tech/advertise` is **paid only**) | Primarily algorithmic/editorial scanning of high-signal tech news/repos. Do **not** use the paid advertising portal for free pitches. | Earn organic pickup via HN / Reddit / GitHub traction or technical essay (paid ad only if budget is later approved). | **Medium** (abusing ad/editorial inbox). | Passive (unless budget approved). | **Yes** (if paid ad ever considered). |
| **Import AI** | `https://jack-clark.net/` | Research/arXiv/policy curation by Jack Clark; heavily driven by published papers and empirical breakthroughs. | **Hold** until a non-synthetic empirical benchmark report or preprint exists. | **Medium** (off-bar for v0.1 empty harness). | Month 2+ (post-empirical report). | **Yes**. |
| **The Batch** (DeepLearning.AI) | `https://www.deeplearning.ai/the-batch/` | Covers major academic breakthroughs and industry shifts; editorial focus rarely features early solo OSS CLI tools. | **Skip for v0.1**; revisit only if major empirical finding emerges. | **Low**. | Deferred. | **Yes**. |
| **Latent Space Podcast** | `https://www.latent.space/` (`tips@latent.space`) | Highly selective, dev-to-dev, deep on evals/agent architectures/failure modes. No open generic guest form. | Pitch **only** with real `local-run`/`ci-verified` findings + public write-up. | **Medium** (pitching too early burns goodwill). | Month 2+ (**empirical-gated**). | **Yes**. |
| **Practical AI** (Changelog Media) | `https://changelog.com` | Real-world production AI implementation, observability, evaluation lessons. Check current pitch path on `changelog.com`. | Practical angle: *"Testing whether multi-agent coding actually beats 1 agent — cost, conflicts, and statistical traps."* | **Low**. | Month 2+ (**empirical-gated**). | **Yes**. |
| **Software Engineering Daily** | `https://softwareengineeringdaily.com/` | No open guest form; deep architectural dives / post-mortems pitched to rotating hosts/producers with technical write-up links. | Architecture + empirical case study pitch. | **Low**. | Month 2+ (**empirical-gated**). | **Yes**. |
| **The Changelog (Main Show)** | `https://changelog.com` | Open-source tooling, DX, community adoption/major milestones (e.g., v1.0). | Wait for adoption traction or standout technical essay. | **Low**. | Month 3+. | **Yes**. |

---

### 1.5 Peer OSS Maintainers & Researchers (Zero-Spam Collaboration)

> **Privacy rule:** Use **public GitHub Issues / Discussions / org addresses only**. Never scrape or guess personal emails.

| Target | Public Channel (verified 2026-12-19) | Relationship / Context | Best Format | Risk of Backlash | Timing | Owner Approval Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`ying1973/SwarmBench`** (Gao et al., EMNLP 2026 Findings, `arXiv:2608.30661`) | `https://github.com/ying1973/SwarmBench/issues` | Shares name `SwarmBench` (Python dynamic LLM orchestrator benchmark). We already disambiguate them above the fold in `README.md`, `<title>`, and reports. | Polite, zero-pressure **disambiguation GitHub Issue** (Template 1A). | **Low** (helpful to both repos' users). | Week 1. | **Yes** (mandatory before any GitHub Issue). |
| **`x66ccff/swarmbench`** (`arXiv:2505.04364`, *Benchmarking LLMs' Swarm Intelligence*) | `https://github.com/x66ccff/swarmbench/issues` | Shares name `swarmbench` (Python 2D-grid swarm dynamics benchmark). Already disambiguated above the fold. | Polite, zero-pressure **disambiguation GitHub Issue** (Template 1B). | **Low**. | Week 1. | **Yes**. |
| **CooperBench** (Khatua, Zhu, Yang et al., `arXiv:2601.13295`) | `https://github.com/cooperbench/CooperBench/issues` (`https://cooperbench.com`) | Closest research neighbor (multi-agent coding collaboration). | Technical **interop/citation GitHub Issue** (Template 2A) — NOT a promo ask. | **Low** (if genuinely technical and concise). | Week 2. | **Yes**. |
| **Harbor / Terminal-Bench** | `https://github.com/harbor-framework/harbor` & `https://github.com/harbor-framework/terminal-bench` (`https://harborframework.com/`) | Evaluation harness & ATIF trajectory format ecosystem (`CONTRIBUTING.md` + Discord for proposals). | Respectful **GitHub Discussion/Issue** on trajectory/token-ledger interop (Template 2B). | **Low–Medium** (respect repo issue templates & norms). | Week 2–3. | **Yes**. |
| **Inspect AI** (UK AISI) | `https://github.com/UKGovernmentBEIS/inspect_ai` & `https://github.com/UKGovernmentBEIS/inspect_evals` | Primary hub is GitHub Issues/PRs (no official public Discord verified). | Technical note only if proposing concrete artifact compatibility (SWE-bench JSONL / OTel `gen_ai.*` / statistical CI helpers). | **Medium** (busy institutional repo — skip unless concrete spec). | Week 4+. | **Yes**. |
| **Aider** | `https://github.com/Aider-AI/aider/issues` | CLI coding agent; relevant only if verifying structured usage/cache log fields for our Aider parser. | Bug report / factual parser question **only if reproduced locally** — never promo. | **Medium** (maintainers dislike unsolicited promo issues). | Only if a real parser bug/gap is found. | **Yes**. |
| **Promptfoo** | `https://github.com/promptfoo/promptfoo/issues` | Adjacent prompt/LLM eval & red-teaming CLI. | Skip cold issue unless proposing an actual OTel/JUnit XML integration or docs cross-ref PR. | **Medium**. | Week 4+ (optional). | **Yes**. |
| **EvalEval Coalition** | `https://github.com/evaleval` / `core@evalevalai.com` (`https://evalevalai.com/`) | Open eval reporting coalition (*Every Eval Ever*, *Evaluation Cards*) aligned with reproducibility, hashes, and statistical error bars. | Terse technical inquiry referencing RFC 8785 `contentHash`, `provenance`, Wilson CIs, and `underpowered` flags. | **Low**. | Week 3–4 (stronger with real run artifact). | **Yes**. |

---

### 1.6 High-Signal Conferences, Workshops, CFPs & Meetups

> **Date warning:** Check live CFP deadlines directly on each organizer portal before planning submissions; recurring seasonal windows below are historical patterns, **not** guaranteed active deadlines.

| Event / Venue | URL | Focus & Fit | Best Format | Risk of Backlash | Timing / CFP Check | Owner Approval Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Local JS/TS & AI Engineering Meetups** | Search local Luma (`https://lu.ma`) / Meetup chapters | Fastest real feedback loop, low barrier. | 10–15 min lightning talk + live offline `fixture` demo (worktree conflict taxonomy + token double-counting trap). | **Very Low**. | Start Week 3–4 (**check current local meetup schedules**). | **Yes**. |
| **AI Engineer World's Fair** | `https://ai.engineer` | Flagship AI engineering event (Moscone West, SF: **June 29 – July 1, 2027** verified on site; regional events also exist). | Technical talk / workshop proposal (*"Paired 1-vs-N Coding Agent Evals: Merge Conflicts, Semantic Breakage & Cost Pareto"*). | **Low**. | **Check current CFP dates** via `ai.engineer` mailing list. | **Yes**. |
| **ACL — EvalEval Workshop** | `https://evalevalai.com/` / `https://aclanthology.org/` | Dedicated to *Evaluating Evaluations* (benchmark quality, contamination, standardized reporting, *Every Eval Ever*). | Short workshop paper / artifact track submission (requires real empirical suite!). | **Low**. | **Check current CFP dates** (historical pattern: Nov/Dec workshop proposals, Mar/Apr paper deadlines, summer conf). | **Yes**. |
| **NeurIPS — Evaluations & Datasets (E&D) Track** | `https://neurips.cc/` | Permanent main-conference track (formerly Datasets & Benchmarks) treating evaluation methodology, protocols, and auditing tools as scientific contributions. | Full paper + reproducible benchmark suite (requires strong non-synthetic multi-repo empirical study). | **Low** (peer-reviewed). | **Check current CFP dates** on `neurips.cc` / OpenReview (Dec conference). | **Yes**. |
| **NeurIPS Eval Workshops** (e.g., *LLM-Eval*, *JUDGe*) | `https://neurips.cc/` | LLM evaluation lifecycle, failure modes (*JUDGe* examines LLM-as-a-judge weaknesses — contrast directly with deterministic verifier + merge-tree checks). | Workshop paper (4–8 pages) with empirical results. | **Low**. | **Check current CFP dates** (historical pattern: May workshop proposals, Aug/Sep workshop papers). | **Yes**. |
| **ICML Agent / Eval Workshops** | `https://icml.cc/` | Agentic failure diagnostics, evaluation standards, offline-to-online benchmarks. | Workshop paper (requires empirical findings). | **Low**. | **Check current CFP dates** (historical pattern: Jan/Feb workshop proposals, Apr/May paper deadlines, July conf). | **Yes**. |
| **SquiggleConf** | `https://squiggleconf.com/` | Web/TS developer tooling, compilers, type systems, DX. | Talk on TypeScript tooling architecture (dual-export browser-safe `@swarmbench/core`, zero-dep stats, safe subprocess/git wrappers). | **Low**. | **Check current CFP dates** on `squiggleconf.com`. | **Yes**. |
| **TypeScript AI Conf** | `https://lu.ma` (event series hosted on Luma — *"Python trains, TypeScript ships"*) | Production AI tooling & agents in TypeScript. | Talk on running reproducible coding-agent evals from a strict TypeScript monorepo. | **Low**. | **Check current CFP dates** / upcoming edition. | **Yes**. |
| **JSNation (`AI.js`) / CityJS (`CityAI`)** | `https://jsnation.com/` / `https://confs.tech/` | JS/TS ecosystems with dedicated AI tooling tracks. | Technical talk / lightning talk. | **Low**. | **Check current CFP dates**. | **Yes**. |

---

## 2. Non-Spam Outreach Templates

> Every template is intentionally terse, factual, and zero-flattery. Replace `[bracketed]` fields before sending; **owner approval required** for every external send.

### Template 1A — Disambiguation Note to `ying1973/SwarmBench` (`GitHub Issue`)

- **Target:** `https://github.com/ying1973/SwarmBench/issues`
- **Title:** `Heads-up: name overlap with vitronium/swarmbench (we added disambiguation)`

```markdown
Quick heads-up on naming overlap (no action needed unless useful):

We recently published a separate open-source TypeScript project at https://github.com/vitronium/swarmbench — a paired `1-agent vs N-agent` coding-agent harness using git worktrees and deterministic post-merge verifiers.

To avoid sending researchers looking for your EMNLP 2026 Findings paper (`arXiv:2608.30661`, Python LLM orchestrator benchmark) to the wrong place, we placed an explicit disambiguation note with a link to `ying1973/SwarmBench` above the fold in our `README.md`, dashboard `<title>`, and HTML reports.

If a one-line note pointing coding-worktree harness visitors our way would ever help your issue triage, feel free to add one — otherwise feel free to close this issue. Thanks.
```

### Template 1B — Disambiguation Note to `x66ccff/swarmbench` (`GitHub Issue`)

- **Target:** `https://github.com/x66ccff/swarmbench/issues`
- **Title:** `Heads-up: name overlap with vitronium/swarmbench (we added disambiguation)`

```markdown
Quick heads-up on naming overlap (no action needed unless useful):

We published an unrelated open-source TypeScript project at https://github.com/vitronium/swarmbench — a paired `1-agent vs N-agent` coding-agent benchmark harness using real git worktrees and post-merge verifiers.

To avoid confusion with your *Benchmarking LLMs' Swarm Intelligence* repository (`arXiv:2505.04364`, Python 2D-grid swarm dynamics), we added an explicit disambiguation note and link to `x66ccff/swarmbench` above the fold in our `README.md`, `<title>`, and generated HTML reports.

If a one-line disambiguation note in your README would help prevent misdirected issues, feel free to use it; otherwise please close this. Thanks.
```

### Template 2A — CooperBench Interop Suggestion (`GitHub Issue`)

- **Target:** `https://github.com/cooperbench/CooperBench/issues`
- **Title:** `Question: minimal task/result mapping for paired 1-vs-N git worktree exports?`

```markdown
We cite CooperBench (`arXiv:2601.13295`) in `vitronium/swarmbench` (Apache-2.0 TypeScript CLI harness for paired `1-agent vs N-agent` runs on shared `baseCommit` git worktrees: https://github.com/vitronium/swarmbench).

Scope check: `swarmbench` is intentionally a local harness/stats/reporting layer, not a competing benchmark dataset (our bundled v0.1 demo dataset is synthetic and explicitly flagged as such).

Two narrow interop questions if you have a minute:
1. Is there interest in an import/export mapping between CooperBench task metadata (repo + `baseCommit` + verifier) and external JSONL/SWE-bench-style result records?
2. Our merge analyzer splits `git merge-tree --write-tree -z` conflicts (`content`, `modify/delete`, `add/add`, `rename/delete`, `rename/rename`, `directory/file`) from lockfile-only noise and tracks "semantic conflicts" (clean `git merge-tree` exit `0`, failed post-merge verifier). Does that match how CooperBench classifies silent integration failures, or are there edge cases we missed?

No ask to promote or cross-link — just aligning terminology and formats before we lock v0.2 schemas.
```

### Template 2B — Harbor / Terminal-Bench Interop Suggestion (`GitHub Discussion / Issue`)

- **Target:** `https://github.com/harbor-framework/harbor` (read `CONTRIBUTING.md` first; use Discussions if enabled)
- **Title:** `Interop check: mapping Harbor trajectory/usage metadata to cache-aware TokenUsage`

```markdown
We built an Apache-2.0 TypeScript harness (`vitronium/swarmbench`: https://github.com/vitronium/swarmbench) focused specifically on paired `1-agent vs N-agent` comparisons on shared git worktrees (`git merge-tree` conflict taxonomy, semantic conflict checks, Wilson/McNemar/Wilcoxon/cluster-bootstrap stats, OTel `gen_ai.*` JSONL export).

While reviewing Harbor's trajectory interchange / ATIF schema docs, we noticed a recurring billing pitfall when comparing CLI coding agents across providers:
- Anthropic-style logs exclude cache tokens from `input_tokens`
- OpenAI/Codex-style logs include cache tokens inside `input_tokens` and reasoning tokens inside `output_tokens`

Our canonical `TokenUsage` schema separates `uncachedInputTokens`, `cacheReadInputTokens`, `cacheCreationInputTokens`, `outputTokens`, `reasoningOutputTokens`, plus `reasoningIncludedInOutput` so costs aren't double-counted and unknown models stay `costUsd: null` (`costProvenance: "unknown"`).

Question: would a small field-mapping note (or converter) between ATIF usage records and this normalized schema be useful to Harbor users running multi-provider comparisons? Happy to leave a PR or drop it if out of scope.
```

### Template 3 — Awesome-List PR Description

- **Note:** Confirm repo's exact `CONTRIBUTING.md`, alphabetical/category placement, and lint script first. Use **one item per PR**.

```markdown
Adds [`vitronium/swarmbench`](https://github.com/vitronium/swarmbench) to **[Exact Category Name]**.

- **Disclosure:** I am a maintainer/author of this repository.
- **What it is:** Apache-2.0 TypeScript CLI/harness for paired `1-agent vs N-agent` coding-agent benchmarks on isolated git worktrees, with `git merge-tree --write-tree -z` conflict taxonomy, semantic conflict detection, cache-aware token normalization, zero-dep paired statistics (Wilson, McNemar mid-p, Pratt Wilcoxon, repo-cluster bootstrap), and offline HTML/Markdown/JUnit/SWE-bench/OTel reports.
- **Note:** Not `ying1973/SwarmBench` (`arXiv:2608.30661`) or `x66ccff/swarmbench` (`arXiv:2505.04364`). Current bundled demo data is explicitly tagged synthetic; no external agent execution happens without `--allow-command-adapter`.
- **Entry diff:** Single line matching existing formatting and sort order.
```

Suggested single-line entry (trim to match target repo's sentence cap):
```markdown
- [swarmbench](https://github.com/vitronium/swarmbench) - TypeScript harness for paired `1-agent vs N-agent` coding benchmarks on git worktrees with merge-conflict taxonomy, semantic conflict checks, cache-aware cost accounting, and paired statistics (Apache-2.0).
```

### Template 4 — Newsletter Tip Submission (`changelog.com/news`, `tips@latent.space`)

- **Subject (email):** `OSS tip: swarmbench — paired 1-vs-N coding agent evals on git worktrees`
- **Body:**

```text
Tip for [Changelog News / Latent Space]:

vitronium/swarmbench (Apache-2.0, TypeScript) is a CLI/report harness for testing whether N coding agents actually beat 1 on the same `baseCommit` using isolated git worktrees.

Three technical details that might interest readers:
1. Uses `git merge-tree --write-tree -z` (hooks disabled) to separate real source conflicts from lockfile noise, plus flags semantic conflicts (clean exit 0, failed post-merge verifier).
2. Normalizes Anthropic vs OpenAI/Codex cache and reasoning token fields so multi-agent cost comparisons don't double-count tokens; unknown model prices stay `null`.
3. Zero-dependency paired stats (Wilson 95% CI, McNemar exact + mid-p, Pratt Wilcoxon, repo-cluster bootstrap) with mandatory `underpowered` flags when N < 20 or discordant pairs < 10.

Note: bundled demo data is synthetic and visibly labeled as such; [replace with link to real empirical run or technical essay once published].

Repo: https://github.com/vitronium/swarmbench
(Disambiguated from ying1973/SwarmBench and x66ccff/swarmbench.)
[Your Name / GitHub handle — author/maintainer]
```

### Template 5 — Podcast Pitch (**EMPIRICAL-GATED — DO NOT SEND YET**)

> **Gate:** Hold until you have (a) a real `local-run` or `ci-verified` empirical dataset across `N >= 20` tasks (or honestly report why smaller N is underpowered), and (b) a published technical post/report URL.

- **Target:** `tips@latent.space`, `Practical AI` (via `changelog.com`), or `Software Engineering Daily` host/producer
- **Subject:** `Pitch: Why multi-agent coding evals break — merge conflicts, token bugs, and N<20 stats`
- **Body:**

```text
I maintain vitronium/swarmbench (https://github.com/vitronium/swarmbench), an Apache-2.0 TypeScript harness for paired 1-agent vs N-agent coding benchmarks on real git worktrees.

We recently ran [N] paired tasks across [K] repos comparing [config A] vs [config B] under [budget-matched / unconstrained] fairness mode. Concrete finding: [1-sentence factual result — positive, null, or negative — including Cost/Time Pareto tag and CI/p-value].

Three practical engineering topics for a [30-45] min conversation (zero product pitch — Apache-2.0 OSS, no SaaS):
- Semantic merge conflicts: when `git merge-tree` exits 0 cleanly and local worker tests pass, yet the combined tree fails verification.
- Cross-provider token accounting traps (Anthropic cache-excluded vs OpenAI/Codex cache/reasoning-included logs).
- Why most informal coding-agent comparisons are statistically underpowered (N < 20, discordant pairs < 10, repo-cluster correlation).

Write-up & reproducible manifest (`contentHash: [sha256]`): [URL]
Happy to send the HTML report or raw JSON artifacts if relevant to an upcoming episode.
[Your Name / GitHub handle]
```

### Template 6 — Reddit Technical Post Skeleton (`r/opensource` `[Promotional]`, `r/typescript` `[Showcase]`, `r/LocalLLaMA` `Resources`)

```markdown
**Disclosure:** I built/maintain this (Apache-2.0, no SaaS/paid tier).

**Problem:** [1–2 sentences on the specific engineering failure mode relevant to THIS subreddit — e.g., TypeScript dual-export DAG for `r/typescript`, local CLI harness + offline replay for `r/LocalLLaMA`, token double-counting for `r/OpenAI`.]

**Technical details:**
- [Concrete detail 1 tied to code/methodology]
- [Concrete detail 2 — e.g., `git merge-tree --write-tree -z`, semantic conflict check, or cache-aware `TokenUsage`]
- [Concrete detail 3 — zero-dep stats + `underpowered` warning when `N < 20`]

**Caveats / honest limits:**
- Bundled demo data is **synthetic** (`provenance: "synthetic"`, excluded from empirical comparisons unless `--include-synthetic`). [Swap in real `local-run` details if available.]
- External agent execution is off by default (`--allow-command-adapter`) and is **not** an OS sandbox — use containers/VMs for untrusted repos or agents.
- Name note: this is `vitronium/swarmbench` (TS, git worktrees), not `ying1973/SwarmBench` (`arXiv:2608.30661`) or `x66ccff/swarmbench` (`arXiv:2505.04364`).

Repo: https://github.com/vitronium/swarmbench

**Feedback I'd actually like:** [1–2 specific technical questions — e.g., edge cases in `git merge-tree` rename/directory conflicts, Windows git path quirks, or CLI adapter log formats.]
```

---

## 3. "What NOT to Do" Guardrails

1. **No unsolicited DM blasts.** Never cold-DM Discord members, Redditors, or maintainers to pitch the repo, ask for stars, or invite them to "try it." Unsolicited DMs are a bannable offense in major Discords (including TypeScript Community) and destroy trust permanently.
2. **No duplicate cross-posting within 1 hour.** Do not blast Reddit, HN, Discord, and X simultaneously with copy-pasted text. Space posts by **at least 24–72 hours** across distinct venues, and rewrite every post natively for that community's audience and rules.
3. **No hiding authorship or stealth framing.** Never write *"I stumbled on this cool benchmark..."*, *"Has anyone tried swarmbench?"*, or use sock-puppet accounts. Always disclose creator/maintainer affiliation on line 1.
4. **Always disclose synthetic demo data.** Never screenshot or quote `data/demo/synthetic-suite.json` results as empirical proof that multi-agent setups win or lose. Every mention of demo charts/HTML reports MUST explicitly state `synthetic` provenance.
5. **Lead with a finding, bug, or mechanism — never "please star my repo."** Open with an interesting technical problem (semantic conflicts passing `git merge-tree`, Anthropic vs OpenAI/Codex token double-counting, `N < 20` underpowered comparisons, Windows `git` resolution/worktree edge cases), not a feature checklist or star plea.
6. **Never drop raw links into wrong channels.** Do not post repo launches in `#tb-task-proposals` (Terminal-Bench), `#general` channels, `r/programming` (without a deep essay), `r/OpenAI` (bans direct self-promo link posts), or `tldr.tech/advertise` (paid ads only).
7. **Respect open-weight / repo culture.** On `r/LocalLLaMA`, do not pitch a closed-API cloud workflow; emphasize offline fixture replay and local CLI agent compatibility (and report hardware/model/quant details if showing real runs). On `r/ClaudeCode`, do not invent Claude Code usage if it wasn't actually used.
8. **Respect participation ratios & zero automation.** Maintain Reddit's `<= 10%` self-promotion ratio through genuine technical comments. Do **not** automate, schedule-spam, or bot Reddit/Discord/GitHub posts or comments.
9. **Never overstate safety or sandbox isolation.** When discussing `--allow-command-adapter`, state clearly that `shell: false` + default-deny env scrubbing + disabled hooks is **not** a container/OS sandbox.
10. **Never fabricate contacts, citations, or stats.** Only use public GitHub/org channels verified above; preserve `underpowered` caveats and `costProvenance: "unknown"` honesty in every summary.

---

## 4. Week 1–4 Outreach Cadence

> **Hard prerequisite before every single external action:** Owner approval sign-off + live sidebar/`CONTRIBUTING.md` check. Keep total self-promo submissions to **<= 2–3 per week** so you can respond thoughtfully to every technical comment.

| Week | Objective | Scheduled Actions (spaced, low-rate) | Participation / Ratio Work | Exit Gate to Next Week |
| :--- | :--- | :--- | :--- | :--- |
| **Week 1: Hygiene & Peer Disambiguation** | Eliminate confusion, verify live rules, warm up accounts. | • **Day 1–2:** Open polite disambiguation Issues on `ying1973/SwarmBench` and `x66ccff/swarmbench` (Templates 1A & 1B).<br>• **Day 3:** Join MLOps Community Slack, Latent Space Discord, EleutherAI Discord, and TypeScript Community Discord; **read live `#rules` & record exact promo channel names** (do not post links yet!).<br>• **Day 4–5:** Read live `CONTRIBUTING.md` + recent merged PRs for top 5 Awesome Lists; confirm exact placement & CI checks. | Post **5–10 genuine, link-free technical comments** across `r/typescript`, `r/LocalLLaMA`, `r/opensource`, `r/AI_Agents`, `r/OpenAI`, and Discord help/eval channels. | Disambiguation issues filed; live channel rules verified; zero cold link drops. |
| **Week 2: High-Fit OSS & Awesome Lists** | First low-risk OSS announcements + tightly scoped PRs. | • **Mon:** Submit PR #1 (`weiwei966/awesome-agent-eval`) & PR #2 (`benchflow-ai/awesome-evals`) — max 2 PRs/day.<br>• **Tue:** Post `r/opensource` (`Promotional` flair, Template 6) — engage in every comment same day.<br>• **Wed:** Post native write-up in MLOps Community Slack `#be-shameless`.<br>• **Thu:** Open CooperBench interop Issue (Template 2A).<br>• **Fri:** Submit `r/typescript` `[Showcase]` post (TS architecture angle) OR `r/ClaudeAI` pinned Showcase Hub comment (pick **one**; push the other to Week 3 to keep pace calm). | Continue 10+ link-free comments across target subs/Discords so every Reddit promo post stays well under 10%. Answer every issue/PR review within 24h. | At least 2–3 substantive external critiques collected (API/YAML/Windows/stats feedback). |
| **Week 3: Ecosystem Harnesses & Builders** | Reach coding-agent builders + newsletter editors. | • **Mon:** Submit PR #3 (`bradAGI/awesome-cli-coding-agents`) + check scope/PR on `sorrycc/awesome-code-agents` and `jordimas/awesome-agentic-engineering`.<br>• **Tue:** Open Harbor interop Discussion/Issue (Template 2B, ATIF ↔ `TokenUsage`).<br>• **Wed:** Post remaining Reddit item (`r/ClaudeAI` Hub, `r/AI_Agents` weekly thread, or `r/CodingAgents` after verifying live sidebar).<br>• **Thu:** Submit `changelog.com/news` tip (Template 4).<br>• **Fri:** Post `r/LocalLLaMA` (`Resources` flair) **only** if framed around offline/local CLI open-weight agents (otherwise defer to Week 4 after real local run). | Log all feedback as GitHub Issues; ship 1 small real fix (e.g., Windows git or parser edge case) so community sees responsive maintenance. | Feedback triaged; draft technical essay (e.g., `git merge-tree` + semantic conflicts OR token double-counting) ready for owner review. |
| **Week 4: Technical Essay & Empirical Readiness** | Convert engineering depth into durable discovery; evaluate empirical gate. | • **Mon:** Submit PR #4 (`ishandutta2007/Awesome-LLM-Evaluation-Testing` / `richardblythman/awesome-multi-agent-systems`; check `e2b-dev` scope first).<br>• **Tue:** Publish standalone technical deep-dive essay → submit link to `r/programming` (strictly factual title, zero promo).<br>• **Wed:** Post `r/OpenAI` Text/Self post (Codex/OpenAI token-accounting pitfall) + Latent Space Discord `#share-your-work` (if essay/run is live).<br>• **Thu:** If a **non-synthetic empirical run** is complete: send `tips@latent.space` + reach out to `EvalEval` (`core@evalevalai.com` / `github.com/evaleval`) + draft `r/MachineLearning` `[P]` post (otherwise use `[D] Self-Promotion Thread` only and hold podcasts/`Import AI`/`BenchGecko`).<br>• **Fri:** Shortlist 2 local JS/TS or AI meetups for next month's lightning talk; check active CFP dates for `ai.engineer`, `EvalEval`, `NeurIPS E&D`, `SquiggleConf`. | Audit 30-day participation ratio on Reddit/Discord; reply to open PR/issue threads; zero follow-up nagging on unanswered cold pitches. | Written retro: which channel produced real bug reports, PRs, or empirical task contributions (not vanity clicks). |

---

## 5. Pre-Flight Checklist (Run Before Every Send)

- [ ] Above-the-fold disambiguation included (`vitronium/swarmbench` ≠ `ying1973/SwarmBench` ≠ `x66ccff/swarmbench`).
- [ ] Authorship/affiliation disclosed in the first 2 lines.
- [ ] Synthetic data explicitly labeled `synthetic` (no demo numbers presented as empirical evidence).
- [ ] `--allow-command-adapter` safety caveat accurate (not claimed to be a container/OS sandbox).
- [ ] Live subreddit sidebar / pinned megathread / Discord `#rules` / repo `CONTRIBUTING.md` checked *today*.
- [ ] No duplicate cross-post sent within the last hour (ideally 24–72h gap).
- [ ] Repo owner explicitly approved the draft and target URL.
