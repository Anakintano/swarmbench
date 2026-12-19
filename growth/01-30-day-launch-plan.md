# swarmbench — 30-Day Launch & Organic Growth Plan

> **Repository:** [`vitronium/swarmbench`](https://github.com/vitronium/swarmbench) (Apache-2.0, TypeScript monorepo)  
> **Target Pages URL:** `https://vitronium.github.io/swarmbench/` *(not yet live; see Audit §1)*  
> **Bundled demo data disclosure:** `data/demo/synthetic-suite.json` (`seed: 20261219`, 15 tasks, 4 repos, 3 configs, 3 trials/task = 135 trials) is **100% synthetic** (`SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS`). It must never be presented, tweeted, or charted as empirical evidence about any real LLM or coding agent.  
> **Zero-gaming policy:** No fake stars, bots, engagement pods, comment spam, or fabricated benchmarks. Every milestone below is a **planning hypothesis, not a guarantee**.

---

## 1. Repository Growth Audit (Grounded in Actual Repo Files)

Inspected directly on 2026-12-19: `README.md`, `CONTRIBUTING.md`, `package.json`, `packages/{core,cli}/package.json`, `apps/web/{package.json,index.html}`, `docs/ARCHITECTURE.md` (§1 & §10), `data/pricing/default-pricing.json`, `data/demo/synthetic-suite.json`, `fixtures/README.md`, `CITATION.cff`, and `.github/workflows/{pages,release,demo-report}.yml`.

### What Already Works (Real Strengths)
- **Sharp, falsifiable thesis:** *"Are multiple AI coding agents actually better than one?"* — paired `1-agent vs N-agent` evaluation from identical `baseCommit` on isolated git worktrees, catching both `git merge-tree --write-tree -z` conflicts and silent `semantic-conflict` breaks.
- **Unusual technical rigor:** Zero-dep statistical engine (Wilson 95% CIs, exact conditional + Lancaster mid-p McNemar, Pratt Wilcoxon, repo-cluster bootstrap, overflow-safe `pass@k` / `pass^k`, explicit `underpowered` warning when `N < 20` or discordant pairs `< 10`), billing-safe cache/reasoning token ledger, RFC 8785 JCS SHA-256 manifests (`manifestHash` / `contentHash`), and strict security invariants (`shell: false`, default-deny env scrubbing, YAML 1.2 safe parse).
- **Solid governance foundation:** Apache-2.0 `LICENSE`, `CITATION.cff` (`cff-version: 1.2.0`), `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, structured issue templates (including `benchmark_task.yml`), and GitHub Actions with `permissions: {}` top-level hardening.
- **Disambiguation already started:** `README.md` line 9 and `apps/web/index.html` `<meta name="description">` explicitly disambiguate `vitronium/swarmbench` from `ying1973/SwarmBench` (`arXiv:2608.30661`) and `x66ccff/swarmbench` (`arXiv:2505.04364`).
- **CI/Pages scaffolding exists:** `pages.yml` builds `apps/web/dist` with `VITE_BASE_PATH: "/swarmbench/"` and copies `schemas/*.schema.json`; `demo-report.yml` produces HTML/MD reports + JUnit/SWE-bench/OTel exports.

### Concrete Growth Blockers Holding Back Adoption Right Now

| # | Blocker (Observed in Repo) | Impact on Adoption | Fix Owner / Priority |
| :- | :--- | :--- | :--- |
| 1 | **No commits or push on `main` yet** (`git log`: *"your current branch 'main' does not have any commits yet"*; remote `origin` points to `vitronium/swarmbench.git`). | Zero public surface, CI badge in `README.md` will not resolve, Pages cannot deploy. | **P0** (Pre-launch, owner push) |
| 2 | **GitHub Pages not yet enabled/live & unlinked.** `pages.yml` exists, but neither `README.md` nor `package.json` `homepage` links to `https://vitronium.github.io/swarmbench/`. | Visitors cannot inspect interactive charts without cloning and running `npm run dev:web`. | **P0** (Pre-launch) |
| 3 | **Unpublished npm packages.** Root `package.json` is `"private": true`; `@swarmbench/cli` (`0.1.0`) and `@swarmbench/core` (`0.1.0`) are not on npm yet; `release.yml` only packs `.tgz` artifacts (comment explicitly notes manual first publish + npm OIDC Trusted Publishing are pending). | Huge trial friction: requires `git clone`, `npm install`, `npm run build`, and `node packages/cli/dist/index.js ...` instead of `npx @swarmbench/cli`. | **P1** (Week 1) |
| 4 | **Zero empirical (non-synthetic) baseline run exists.** Only `data/demo/synthetic-suite.json` (`seed: 20261219`, `N = 15`, `underpowered: true`) is committed. | Skeptical engineers on HN/Reddit bounce immediately when a benchmark repo has only simulated data. | **P0** (Week 1 — prerequisite for public launch!) |
| 5 | **No real model rates in `data/pricing/default-pricing.json`.** Only `fixture-model` (zero rates) and `synthetic-demo-model` (illustrative rates) exist. | Real empirical runs emit `costUsd: null` (`costProvenance: "unknown"`) unless users author a custom `pricingFile`. | **P1** (Week 1 — add verified provider rates w/ source URLs & `asOf`, or ship optional preset files) |
| 6 | **Fixture quickstart is not one-command runnable.** `fixtures/README.md` requires manually copying `fixtures/base-repo` → `fixtures/repo`, running `git init`, committing, and editing `baseCommit` in `fixtures/tasks/*.yaml`. | First-run drop-off on Day 1: engineers hit setup friction before seeing a real `git merge-tree` conflict. | **P1** (Pre-launch / Week 1) |
| 7 | **No visual preview in `README.md` & no social meta tags in `apps/web/index.html`.** `README.md` is text + 3 badges; no screenshots, SVG preview card, GIF/asciinema, or sample HTML report link. `index.html` lacks `og:title`, `og:description`, `og:image`, `twitter:card`. | Flat link unfurls on HN/X/Slack/Discord and poor above-the-fold comprehension for scanners. | **P0** (Pre-launch) |
| 8 | **No comparison docs/pages.** Nothing explains where `swarmbench` sits vs CooperBench, SWE-bench, Terminal-Bench/Harbor, Aider Polyglot, Inspect AI, or Promptfoo. | Misses high-intent search queries and leaves evaluators guessing *"why not just use X?"* | **P2** (Week 3) |
| 9 | **Academic name collision (`SwarmBench`).** Search engines rank [`ying1973/SwarmBench`](https://github.com/ying1973/SwarmBench) ([arXiv:2608.30661](https://arxiv.org/abs/2608.30661), LLM orchestrator benchmark) and `x66ccff/swarmbench` ([arXiv:2505.04364](https://arxiv.org/abs/2505.04364), 2D-grid swarm intelligence) above a brand-new repo. `CITATION.cff` and `package.json` descriptions do not yet include disambiguation hints. | Wrong-audience clicks and confusion when cited or googled. | **P1** (Pre-launch metadata + Week 3 citations) |
| 10 | **Windows `git` PATH friction.** Observed on this Windows host (`git` required `C:\Program Files\Git\cmd\git.exe` via `SWARMBENCH_GIT_BIN`). Documented in `README.md`, good — keep a crisp troubleshooting snippet when promoting CLI usage. | Silent onboarding friction for Windows developers. | **P2** (Docs polish) |

---

## 2. North-Star Metric & Supporting Funnel

### North-Star Metric
**Weekly Active Real Evaluations & Verified Community Artifacts**  
*(Operational definition: count of unique real-repo task PRs, published benchmark result/case-study submissions in Discussions or external repos, and repeat benchmark users — tracked honestly via observable public proxies because `swarmbench` ships **zero** CLI telemetry; see [`02-analytics-and-tracking.md`](02-analytics-and-tracking.md).)*

### Why Not Stars?
- GitHub stars are a **trailing discovery signal**, not adoption. People star benchmark repos to bookmark them for *"maybe later"* and never run a single task.
- An empirical benchmark tool succeeds only when engineers **run it on their own repo**, **run it more than once** (e.g., comparing models, prompts, or `1 vs 2 vs 3` agents), and **share or submit reproducible tasks/results**.
- Stars matter indirectly as a social-proof threshold for curious scanners and awesome-list reviewers, and because sudden star velocity correlates with GitHub Trending visibility (though GitHub publishes no official Trending formula — only broad statements about time-boxed daily/weekly/monthly windows and multiple signals; see [GitHub Explore announcement](https://github.blog/news-insights/product-news/explore-github-trending/) and community analysis). Optimize the *product and empirical case study*; treat stars as a side effect.

### Supporting Funnel Hierarchy
1. **Discovery (Leading):** Qualified impressions, repo unique visitors, search/referral mix, Pages unique visitors.
2. **Evaluation (Leading):** `README` → Pages dashboard visits, comparison/methodology doc reads, `fixtures` / `demo-data` / `npx` installs (`clones` + npm downloads once published).
3. **Activation (Core):** First local run (fixture or real repo), validated task YAML, generated HTML/MD report. *(Offline — measured via proxy signals: Discussions Q&A, bug reports citing real CLI output, starter issues.)*
4. **Retention & Contribution (North-Star):** Repeat runs across D7/D30, submitted task PRs (`tasks/**`), shared empirical run reports (with `manifest.json` + `contentHash`), external citations (`CITATION.cff` / blog links), new contributors.

---

## 3. 30-Day Execution Plan

> **Rule of sequencing:** Do **not** launch on Hacker News or Reddit while the repo has only synthetic demo data. A single rigorous, honest real-repo empirical run beats ten polished launch tweets.

### Pre-Launch: Days -3 to 0 (Make the Repo Shareable)
- **Day -3:** `[Approval Checkpoint C1]` Make initial commit & push `main` to `vitronium/swarmbench`; verify `ci.yml` passes green on Node 24. Confirm GitHub Pages source = GitHub Actions and verify `https://vitronium.github.io/swarmbench/` loads with the synthetic banner clearly visible.
- **Day -2:** Close visual & metadata gaps (via appropriate repo owners, not this growth agent):
  - Set GitHub repo "About" description (including `TypeScript` + `git worktrees` + distinct from academic `SwarmBench`), Website URL (`https://vitronium.github.io/swarmbench/`), and Topics (§4.1).
  - Enable **GitHub Discussions** (categories: `Show & Tell (Real Runs)`, `Task Proposals`, `Q&A`, `Methodology`).
  - Add Open Graph (`og:image`, `og:title`, `og:description`, `twitter:card`) tags to `apps/web/index.html` and add a static screenshot/preview card + Pages link + single-file synthetic report download note to `README.md`.
  - Add a helper script (`npm run fixture:setup` or CLI `init --fixture`) so the offline `git merge-tree` fixture suite runs in one command instead of manual SHA substitution.
- **Day -1:** Set up analytics baseline (`02-analytics-and-tracking.md`): snapshot Day 0 GitHub Traffic (14-day window starts clean), decide whether to add cookie-free Pages beacon (`[Approval Checkpoint C2]`), confirm zero CLI telemetry policy in `README`/docs.
- **Day 0:** Dry-run the entire clone-to-report flow on a clean machine (Windows + Linux/WSL if available) and confirm every link, badge, JSON Schema URL (`https://vitronium.github.io/swarmbench/schemas/*.schema.json`), and `SIMULATED DEMO DATA` label renders honestly.

### Week 1 (Days 1–7): Seed Credibility & First Real Empirical Run
- **Days 1–2 (Publish CLI & pricing baseline):**
  - `[Approval Checkpoint C3]` Add verified current provider pricing (exact official API docs URLs + `asOf` date, leaving unlisted models `costUsd: null`!) and perform first manual npm publish of `@swarmbench/core` and `@swarmbench/cli` (`0.1.0`), then wire npm OIDC Trusted Publishing as noted in `.github/workflows/release.yml` (no long-lived `NPM_TOKEN`).
  - Update `README` quickstart to lead with `npx @swarmbench/cli` once verified live.
- **Days 3–5 (Flagship Real Empirical Case Study — pre-registered!):**
  - `[Approval Checkpoint C4]` Approve API spend cap before executing any live coding-agent runs (recommend capping initial pilot strictly — e.g., small self-funded budget ceiling decided by owner).
  - Select **12–20 real commits** across 2–3 public MIT/Apache-2.0 repos spanning at least `disjoint`, `shared-interface`, and `hotspot` coupling tags. (If `N < 20`, explicitly highlight `underpowered: true` — turning statistical honesty into a differentiator!)
  - Pre-register task list, `baseCommit` SHAs, deterministic verifiers, `fairnessMode` (`budget-matched` or clearly labeled `unconstrained`), exact CLI versions, and pricing SHA *before* looking at results.
  - Run `1-agent vs 2-agent` (and `3-agent` on a subset if budget permits) via the `command` adapter (`--allow-command-adapter`) on an isolated container/VM where feasible. Keep failed runs, timeouts, semantic conflicts, and places where single-agent won.
- **Days 6–7 (Package & Peer-Check):**
  - Commit the reproducible artifact pack (task YAMLs, `result.json` with `provenance: "local-run"` or `"ci-verified"`, `manifest.json` + `contentHash`, generated `report.html` + `report.md`) in a dedicated case-study folder/release/branch (clearly separate from `data/demo/synthetic-suite.json`).
  - Draft the technical write-up: *"We ran 1 vs 2 vs 3 coding agents on N real commits — here is where multi-agent helped, broke semantically, and lost to single-agent."* Zero hype, full Wilson/McNemar/Wilcoxon intervals, raw link to verify the manifest hash.
  - Quietly invite 3–5 trusted engineering peers or maintainers (not mass DMs) to try `npx @swarmbench/cli` on 1–2 real tasks and file honest friction issues.

### Week 2 (Days 8–14): Organic Launch (HN, Targeted Reddit, X/Bluesky)
- **Day 8 (Pre-launch check):** Fix any showstopper onboarding bugs surfaced by Week 1 peer testers. Double-check every launch link uses the attribution convention in `02-analytics-and-tracking.md`.
- **Day 9 (Primary Launch — Show HN):**
  - `[Approval Checkpoint C5]` Publish **Show HN** linking to either the repo or the empirical case-study post (Tuesday–Thursday morning US Eastern, ~08:30–10:30 ET; avoid holidays and competing mega-launches).
  - Lead with the empirical finding + tool angle + *"no telemetry, Apache-2.0, demo data clearly marked synthetic, empirical run is separate with SHA-256 manifest."* Be present for the first 6 hours to answer statistical/security/adapter questions directly and concede limitations honestly.
- **Day 10–11 (Targeted Technical Communities — staggered, not cross-post spam):**
  - `[Approval Checkpoint C6]` Post tailored, native write-ups (not identical link dumps) to 1–2 highest-fit subreddits where rules explicitly allow open-source benchmarks (check mod rules before posting — e.g., `r/LocalLLaMA`, `r/ClaudeAI`, `r/MachineLearning` `[P]`/`[D]`, or `r/typescript` for the zero-dep stats/git-merge-tree engineering angle).
  - Post a crisp technical thread on **X / Bluesky / Mastodon** featuring one real chart from the empirical run (with CI error bars + `N` disclosed) and a link to the live Pages explorer.
- **Day 12–13 (Fast Feedback Loop):**
  - Triage every issue, PR, and comment within 24 hours. Convert repeated friction points (e.g., missing usage parser edge cases, Windows path bugs, agent CLI flag templates for Claude Code / Codex / Gemini / Aider) into crisp `good first issue` tickets.
  - Post a brief Day 13 follow-up comment/note summarizing lessons learned or a quick bugfix release (`v0.1.1`).
- **Day 14 (Week 2 Review):** Record Week 2 snapshot in the canonical weekly table (`02-analytics-and-tracking.md`). Separate HN spike traffic from sustained baseline visitors & real clone/npm intent.

### Week 3 (Days 15–21): Ecosystem Integrations, Comparisons & Discoverability
- **Days 15–16 (Honest Comparison Docs):**
  - Add concise, factual comparison pages under `docs/comparisons/` (linking back from `README.md`):
    - `swarmbench` vs **CooperBench** (`arXiv:2601.13295`) — complementary; how to export/reason about paired 1vN runs.
    - `swarmbench` vs **SWE-bench** (plus note built-in SWE-bench JSONL exporter!)
    - `swarmbench` vs **Inspect AI / Promptfoo / Terminal-Bench / Harbor / Aider Polyglot** — when to use each (e.g., use Promptfoo/Inspect AI for general evals; use `swarmbench` specifically for paired git-worktree multi-agent conflict & Pareto cost/time analysis).
- **Days 17–18 (Curated Awesome-Lists — selective, rule-compliant PRs):**
  - `[Approval Checkpoint C7]` Submit concise, single-line PRs only to awesome-lists where `swarmbench` strictly fits the inclusion criteria and after empirical results + Pages are live (§4.3).
- **Day 19 (Agent-CLI Adapter Recipes):**
  - Publish copy-paste verified recipes (e.g., `claude`, `codex`, `gemini`, `aider` command templates + env allowlists + usage-parser validation tests) because engineers arrive looking for *"how do I benchmark Claude Code solo vs 2 parallel worktrees?"*
- **Days 20–21 (Newsletter / Research Outreach):**
  - `[Approval Checkpoint C8]` Send brief, factual, zero-hype tips to 2–3 relevant developer/AI-engineering newsletters or podcasts (focus on the *empirical finding* + semantic-conflict taxonomy, not "please feature my repo") and politely check whether any academic survey maintainers track coding-agent benchmarks alongside CooperBench.

### Week 4 (Days 22–30): Community Challenge, Retention & Paid-Test Go/No-Go Gate
- **Days 22–25 ("Reproduce or Falsify" Community Task Drive):**
  - Open a low-pressure GitHub Discussion thread inviting teams to contribute **1 anonymized, reproducible coupling task** (using `tasks/examples/*.yaml` and `benchmark_task.yml`) *or* run the empirical suite against their preferred CLI/model and share the `manifest.json` `contentHash` + `result.json`. Label clearly which submissions are `local-run` (self-reported) vs `ci-verified`.
  - Feature any honest negative result (*"Multi-agent lost on our hotfix repo by 22pp and cost 2.8x"*) right alongside positive results.
- **Days 26–28 (Retention & DX Sprint):**
  - Ship `v0.2.0` (or `v0.1.2`) addressing the top 3 repeat-run blockers reported during Weeks 2–3 (e.g., `swarmbench compare` ergonomics, regression exit-code docs in GitHub Actions, additional pricing entries).
- **Days 29–30 (30-Day Audit & Paid-Test Go/No-Go Gate):**
  - Compile the 4-week metrics log (`02-analytics-and-tracking.md`). Evaluate §5 Go/No-Go criteria for whether *any* small paid experiment (e.g., sponsored newsletter slot or compute grants for community empirical runs — **never** paid stars/ads buying vanity clicks) is justified. Default recommendation: **$0 paid marketing** until organic repeat usage + task PR conversion are validated.

---

## 4. Organic Discovery Channels

### 4.1 GitHub Topics, Metadata & SEO
Configure once pushed (`[Approval Checkpoint C1]`):
- **About Description:**  
  `Paired 1-agent vs N-agent coding benchmarks on real git worktrees (TypeScript CLI). Merge-conflict taxonomy, semantic breaks, Pareto cost/time stats. Not ying1973/SwarmBench or x66ccff/swarmbench.`
- **Website:** `https://vitronium.github.io/swarmbench/`
- **Topics (12 crisp tags):** `benchmark`, `multi-agent`, `coding-agents`, `ai-coding`, `llm-evaluation`, `evals`, `git-worktree`, `merge-conflicts`, `typescript`, `statistics`, `pareto-analysis`, `reproducibility`

### 4.2 High-Intent Search Comparison & Recipe Queries
Target real engineer search intent via concise markdown docs (indexed by Google and readable right on GitHub):
- *"single agent vs multi agent coding benchmark"*
- *"claude code parallel worktrees benchmark"*
- *"git merge-tree semantic conflict detection"*
- *"cooperbench vs swarmbench"* / *"swe-bench multi agent"*
- *"mcnemar wilson confidence interval llm eval"*

### 4.3 Verified Awesome-List Targets (Checked via Web Search, 2026-12-19)
Submit **only after** live Pages + npm publish + Week 1 empirical run exist, and **verify each repo's `CONTRIBUTING.md` and freshness** before opening any PR (max 2–3 highest-fit PRs first; observe acceptance before expanding):

| Repository | Fit / Section | Rationale |
| :--- | :--- | :--- |
| [`benchflow-ai/awesome-evals`](https://github.com/benchflow-ai/awesome-evals) | Coding / Agent Evals | Direct eval tooling audience. |
| [`onejune2018/Awesome-LLM-Eval`](https://github.com/onejune2018/Awesome-LLM-Eval) | Evaluation Frameworks / Code | Curated LLM evaluation frameworks & benchmarks. |
| [`Awesome-Code-Benchmark/Awesome-Code-Benchmark`](https://github.com/Awesome-Code-Benchmark/Awesome-Code-Benchmark) | Software Engineering Benchmarks | Tracks SWE-bench, Terminal-Bench, repo-level coding benchmarks. |
| [`tatn/awesome-ai-benchmarks`](https://github.com/tatn/awesome-ai-benchmarks) | Agentic / Coding Benchmarks | General + coding benchmark index. |
| [`collabnix/awesome-ai-coding-agents`](https://github.com/collabnix/awesome-ai-coding-agents) | Tooling / Evaluation | Focuses on terminal/autonomous coding agents. |
| [`sorrycc/awesome-code-agents`](https://github.com/sorrycc/awesome-code-agents) | Git-integrated / Eval Tooling | Terminal & git-integrated coding agents. |
| [`hesreallyhim/awesome-claude-code`](https://github.com/hesreallyhim/awesome-claude-code) | Evaluation / Tooling *(only after verified Claude Code recipe!)* | High-intent parallel-worktree practitioner audience. |
| [`kaushikb11/awesome-llm-agents`](https://github.com/kaushikb11/awesome-llm-agents) | Agent Evaluation | Multi-agent tooling & evals. |
| [`e2b-dev/awesome-ai-agents`](https://github.com/e2b-dev/awesome-ai-agents) | Dev Tools / Evaluation | Broad developer-tools audience. |
| [`kyegomez/awesome-multi-agent-papers`](https://github.com/kyegomez/awesome-multi-agent-papers) | Only if publishing a technical report / arXiv note later | Paper-focused list — skip for pure tooling PRs. |

*(Never blast identical PRs across 10 repos on the same day; maintainers treat sudden cross-repo PR bursts as spam.)*

### 4.4 Academic Disambiguation & Research Context
- Keep `CITATION.cff` (`cff-version: 1.2.0`) accurate and add a one-line disambiguation note in `README.md` (already present), `package.json`, and release notes differentiating `vitronium/swarmbench` from:
  - `ying1973/SwarmBench` ([`arXiv:2608.30661`](https://arxiv.org/abs/2608.30661) — LLM agent-swarm orchestrator benchmark, Python)
  - `x66ccff/swarmbench` ([`arXiv:2505.04364`](https://arxiv.org/abs/2505.04364) — decentralized 2D-grid swarm intelligence, Python)
- Reference adjacent literature accurately (already listed in `README.md`): CooperBench (`arXiv:2601.13295`), MAST (`arXiv:2503.13657`), *Towards a Science of Scaling Agent Systems* (`arXiv:2512.08296`), *What Do Additional Agents Buy?* (`arXiv:2612.28759`), Evan Miller error bars (`arXiv:2411.00640`), Fagerland et al. (2013) McNemar mid-p, `pass@k` (`arXiv:2107.03374`), and `pass^k` (`arXiv:2406.12045`).
- If the Week 1 empirical case study scales to `N >= 30` across multiple repos later, publishing a short open methods note / Zenodo archive (DOI linked to `CITATION.cff`) naturally resolves Google Scholar / arXiv name confusion.

### 4.5 Flagship Empirical Content Thesis
**"We ran 1 vs 2 vs 3 agents on N real commits — here is the honest result (including where single-agent won)."**  
Must include:
- Exact pre-registered task list & coupling tags before execution.
- Complete table showing *every* coupling class (`disjoint`, `shared-interface`, `hotspot`, etc.), including `conflict` and `semantic-conflict` counts — never drop failed or timed-out runs.
- Exact `underpowered` status if `N < 20` or discordant pairs `< 10`.
- Verified pricing SHA / `costProvenance` + warning that client-reported totals (e.g., Claude Code `total_cost_usd`) are `estimated`.
- Reproducible artifact link + `contentHash` so readers can inspect and rerun without trusting screenshots.

---

## 5. Realistic Milestones & Hypotheses (Days 1–30)

> **Explicit disclaimer:** All numbers below are **planning hypotheses for a brand-new, zero-budget developer tool — NOT forecasts or guarantees.** Open-source launch outcomes are heavily heavy-tailed (one HN front-page hit vs staying quietly niche produce 10x–50x different traffic). Judge success primarily on **activation quality and repeat signal**, not Day 9 spikes.

| Horizon | Metric *(Planning Hypothesis)* | Leading Indicator | Kill / Pivot Trigger |
| :--- | :--- | :--- | :--- |
| **Day 7 (Pre-Launch)** | 1 real empirical run (`>= 12` paired tasks, reproducible manifest), npm `0.1.0` published, Pages live, 3–5 peer runs completed | >= 2 peers complete `init`/fixture or real run without hand-holding | If > 50% of peers stall during setup → **halt public launch** and fix DX first. |
| **Day 14 (Post-Launch)** | 800–3,000 unique repo visitors *(spike-dependent)*; 100–400 unique git clones + npm downloads; 3–8 technical issues/Discussions referencing real usage | Referrer diversity beyond HN; readers asking about adapter config, custom tasks, or pricing tables | If traffic spikes but clones/npm < 3% AND zero real-run questions → thesis/positioning or README clarity is broken; rewrite hook around empirical finding. |
| **Day 21 (Ecosystem)** | 2–3 accepted awesome-list PRs; 1–2 published comparison docs; 1–3 community-submitted task specs or Discussions reports | Organic search/GitHub Topic/awesome-list visits holding >= 100 unique/week post-spike | If zero post-spike organic traffic persists (< 30 unique/week) → double down on concrete agent-CLI guides (`claude`/`codex`/`aider` recipes) before more promotion. |
| **Day 30 (Decision Gate)** | 3–10 cumulative real-repo task/result PRs or Discussion run reports; 2–5 external contributors/issue reporters; >= 1 independent blog/post/citation | Non-owner users running **repeat comparisons** across weeks (visible via Discussion follow-ups, multi-commit forks, repeat version-upgrade npm pulls) | **Paid-Test No-Go** if < 3 real-repo external runs exist by Day 30 (do not buy paid distribution for an unactivated tool). |

### Week 4 Paid-Test Go/No-Go Gate
Only consider allocating a tiny paid test (e.g., $200–$500 for **compute credits** sponsoring community empirical runs or **one** niche engineering newsletter sponsorship — **never** generic ads or star-promotion services) if **all three** hold at Day 30:
1. At least **3 independent users** ran `swarmbench` on real repositories and posted reproducible output or actionable bug reports.
2. Setup-to-first-run friction is solved (`npx` live, fixture runs in one command, real pricing presets documented).
3. You have a single validated empirical finding that earns replies/bookmarks organically on technical forums.

---

## 6. Approval Checkpoints (Owner Sign-Off Required Before Execution)

No external action, spend, or public post happens without explicit owner approval at the gate below:

| Gate | Action | Risk / Side Effect | Required Sign-Off |
| :--- | :--- | :--- | :--- |
| **C1** | Initial `git commit` + push to `vitronium/swarmbench`, enable GitHub Pages, set repo About/Topics/Discussions | Publicly exposes repo & triggers CI/Pages workflows | Owner confirms repo is ready to go public |
| **C2** | Enable optional cookie-free GitHub Pages beacon (Cloudflare Web Analytics / Umami / GoatCounter) | Adds 1 third-party `<script>` tag to otherwise offline-first `apps/web` (note: keep exported HTML reports 100% beacon-free!) | Owner chooses provider or decides GitHub-only |
| **C3** | First manual `npm publish` of `@swarmbench/core` & `@swarmbench/cli` + configure npm OIDC Trusted Publishing; add verified pricing table | Public immutable package name & version numbers | Owner confirms npm org/scope + verifies API rates |
| **C4** | Execute live Week 1 empirical benchmark suite via `--allow-command-adapter` | Real LLM API spend + executing external CLI binaries on host/VM | Owner approves exact spend cap, repo list & sandbox host |
| **C5** | Publish **Show HN** submission + flagship empirical post | High-visibility, one-shot launch impression (cannot redo first impression) | Owner approves title, URL, copy & time window |
| **C6** | Post to Reddit subreddits / X / Bluesky / Mastodon | Community reputation; strict self-promo mod policies | Owner verifies subreddit rules & approves posts |
| **C7** | Open PRs to curated awesome-lists | Public footprint under maintainer's GitHub handle | Owner approves exact target list & diff copy |
| **C8** | Send outreach emails/DMs to newsletters or researchers | External correspondence representing the project | Owner approves recipients & message text |
| **C9** | Add scheduled Traffic API archival workflow + fine-grained PAT (`Administration: read`) | Stores token secret in GitHub Actions; pushes snapshot data | Owner provisions PAT & approves target branch/private repo |
| **C10** | Any paid spend (newsletter sponsorship or community compute grant) | Direct financial cost | Owner passes Day 30 Go/No-Go Gate |
