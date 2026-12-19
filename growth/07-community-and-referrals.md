# Community, Onboarding & Ethical Referrals

Scope: operational community playbook for `vitronium/swarmbench` (`https://github.com/vitronium/swarmbench`).
Tone standard: terse, empirical, zero emojis, zero star-begging, zero synthetic-as-empirical claims.

---

## 1. Community Onboarding Audit

Audit conducted against repository files at `v0.1.0`.

| File | Working | Gap / Risk | Status |
| :--- | :--- | :--- | :--- |
| `CONTRIBUTING.md` | Clear local setup, command table, schema/demo drift checks, core security rules, basic 6-point task checklist. | Lacked contributor ladder, `good first issue` map, no-oracle-leakage check, Apache/MIT upstream license rule, contamination disclosure, CRLF/Windows `--worktree-root` notes, usage-parser contract, pricing SHA-256 note, and weekly prompt pointer. | Fixed in `CONTRIBUTING.md`. |
| `.github/DISCUSSION_TEMPLATE/` | Did not exist. | Zero structured intake for Discussion proposals or empirical result submissions; no schema enforcement for `manifestHash`, `provenance`, `costProvenance`, or contamination. | Added `task-proposal.yml` and `benchmark-results.yml`. |
| `CODE_OF_CONDUCT.md` | Contributor Covenant v3.0 adaptation; explicitly forbids misrepresenting synthetic/fabricated data as empirical results; links Security tab and Discussions. | None blocking. Keep unmodified. | Healthy. |
| `.github/SECURITY.md` | Clear Private Vulnerability Reporting path and explicit non-sandbox threat model for `--allow-command-adapter`. | None blocking. | Healthy. |
| `.github/ISSUE_TEMPLATE/config.yml` | Disables blank issues; links Discussions and Security Policy. | None blocking. | Healthy. |
| `.github/ISSUE_TEMPLATE/benchmark_task.yml` | Captures `task_id`, `repo_commit`, `coupling`, `fairness_mode`, `verifier`, deterministic checklist. | Missing `upstream_license`, `metadata.sourceUrl`, no-oracle-leakage checkbox, and contamination disclosure. | Tracked below as Good First Issue #8 (out of current edit scope). |
| `.github/ISSUE_TEMPLATE/bug_report.yml` | Captures reproduction, Node/Git/OS versions, component dropdown. | None blocking. | Healthy. |
| `.github/ISSUE_TEMPLATE/feature_request.yml` | Includes v0.1 offline/local-first anti-goals check. | None blocking. | Healthy. |
| `.github/PULL_REQUEST_TEMPLATE.md` | Checkboxes for `npm run verify`, synthetic guard, zero `node:*`, no `shell: true`, basic task fields. | Does not mention license/oracle-leakage/contamination checks or linking an approved Discussion thread for tasks/results. | Follow-up PR recommended (out of current edit scope). |
| `.github/CODEOWNERS` | Protects `/.github/workflows/`, `/tasks/`, and `/packages/core/src/stats/`. | Good baseline. Consider adding `/data/pricing/` once external pricing PRs arrive. | Healthy. |
| `tasks/examples/*.yaml` | Clean templates across all 5 coupling tags (`disjoint`, `shared-interface`, `hotspot`, `refactor`, `read-heavy-audit`). | Placeholder `baseCommit` (`0000...`) and uncloned `./repos/...` are noted in comments, not called out in `CONTRIBUTING.md`. | Documented in `CONTRIBUTING.md`. |
| `fixtures/README.md` | Clearly documents all 3 fixture outcomes and local git setup. | Commands are PowerShell-only; POSIX `bash` snippet is missing (unlike `init.ts`). | Tracked below as Good First Issue #6. |
| `CITATION.cff` | Valid CFF 1.2.0 with license, URL, release date, keywords. | Report footers (`html.ts`, `markdown.ts`) do not link to `CITATION.cff` or `https://github.com/vitronium/swarmbench`. | Tracked below as Good First Issue #2. |
| `packages/core/src/report/markdown.ts` | Enforces 950 KiB cap, truncation notice, Wilson CIs, McNemar p, disambiguation, manifest hashes. | Omits `manifest.crlfWarning` (present in `html.ts:266-268`) and repo/citation footer. | Tracked below as Good First Issues #1 and #2. |
| `apps/web/src/components/HeroSection.tsx` | Clean inline Figure 0 preview + copyable quickstart command. | `CLI_CMD` uses `&&` (`HeroSection.tsx:20-21`), which fails on Windows PowerShell 5.1. | Tracked below as Good First Issue #3. |

### GitHub Discussions Post-Push Setup Checklist (Owner Action)

GitHub Discussion YAML forms follow the Issue Form schema with **three strict differences**:
1. Allowed top-level keys are ONLY `title`, `labels`, and `body` (`name`, `description`, `assignees`, and `projects` are invalid/ignored).
2. Each filename in `.github/DISCUSSION_TEMPLATE/` must match the lowercase hyphenated **slug** of an enabled Discussion category, otherwise GitHub ignores the form.
3. Labels listed in `labels:` auto-apply only if those labels already exist in repository Settings -> Labels.

Post-push checklist:
- Enable **Discussions** in repository Settings -> Features.
- Create Discussion category `Task Proposal` (slug: `task-proposal`) -> binds `.github/DISCUSSION_TEMPLATE/task-proposal.yml`.
- Create Discussion category `Benchmark Results` (slug: `benchmark-results`) -> binds `.github/DISCUSSION_TEMPLATE/benchmark-results.yml`.
- Keep `Announcements` (for the pinned welcome post and weekly challenge prompt) and `General` / `Q&A`.
- Ensure labels exist: `task`, `benchmark`, `results`, `good first issue`, `help wanted`, `docs`, `testing`, `security`, `needs-repro`.
- Pin the Welcome Discussion (draft in Section 5).

---

## 2. 12 Concrete `good first issue` Specs

All 12 specs are verified against the current codebase and ready to open on GitHub immediately after push.

### Issue 1: Render `manifest.crlfWarning` in Markdown reports
- **Labels:** `good first issue`, `bug`
- **Files:** `packages/core/src/report/markdown.ts` (footer lines 109–118), `tests/unit/reports-and-schemas.test.ts`
- **Context:** `renderHtmlReport` (`packages/core/src/report/html.ts:266-268`) renders `result.manifest.crlfWarning`, whereas `renderMarkdownReport` drops it silently.
- **Acceptance criteria:**
  - When `result.manifest.crlfWarning` is defined, render it in the `## Reproducibility Manifest` section escaped with `escapeMarkdownCell`.
  - When undefined, output bytes remain unchanged.
  - Add a unit test covering both defined and undefined cases, and verify the 950 KiB byte cap still counts the warning line.

### Issue 2: Add repository and `CITATION.cff` attribution footer to HTML and Markdown reports
- **Labels:** `good first issue`, `enhancement`
- **Files:** `packages/core/src/report/markdown.ts`, `packages/core/src/report/html.ts` (line 354), `tests/unit/reports-and-schemas.test.ts`
- **Context:** Generated reports name `@swarmbench/core v0.1.0` without a clickable repository URL or `CITATION.cff` pointer, so shared artifacts lose source attribution.
- **Acceptance criteria:**
  - Add a plain-text single-line footer with `https://github.com/vitronium/swarmbench` and `https://github.com/vitronium/swarmbench/blob/main/CITATION.cff` (no external `<script>`, `<link>`, `<img>`, or `@import` fetches).
  - Keep existing offline security assertions in `tests/unit/reports-and-schemas.test.ts` green.
  - Escape all dynamic values and verify `npm run verify` passes.

### Issue 3: Make `HeroSection.tsx` quickstart command work in Windows PowerShell 5.1
- **Labels:** `good first issue`, `docs`, `web`
- **Files:** `apps/web/src/components/HeroSection.tsx` (lines 20–21, 114–141)
- **Context:** `CLI_CMD` joins two invocations with `&&`, which raises a syntax error in Windows PowerShell 5.1.
- **Acceptance criteria:**
  - Provide either a two-line command block (valid in POSIX `bash`/`zsh` and PowerShell 5.1) or a minimal `POSIX` / `PowerShell` toggle using existing `.segmented` styles.
  - Preserve `Copy` button accessibility (`aria-label`) and clipboard copy behavior.
  - Build `@swarmbench/web` cleanly with zero new dependencies.

### Issue 4: Add `--patches-dir` flag to `swarmbench export --format swebench`
- **Labels:** `good first issue`, `enhancement`
- **Files:** `packages/cli/src/commands/export.ts` (line 65), `packages/cli/src/index.ts` (lines 92–99), `packages/core/src/report/swebench.ts`, `tests/integration/cli-e2e.test.ts`
- **Context:** `runExportCommand` calls `renderSweBenchJsonl(result)` with no `patches` map, so `model_patch` is always `""`.
- **Acceptance criteria:**
  - Add optional `--patches-dir <dir>` validated via `resolveSafePath` / safe path checks (no traversal or symlink escape).
  - Read `<trialId>.patch` (or `trial.patchRef` basename inside the directory) when present and pass the map into `renderSweBenchJsonl`.
  - Keep default behavior (no `--patches-dir`) unchanged.
  - Add an integration test verifying non-empty `model_patch` values and path-traversal rejection.

### Issue 5: Add unit tests for uncovered `parseUsageOutput` branches
- **Labels:** `good first issue`, `testing`
- **Files:** `tests/unit/pricing-and-conflicts.test.ts` (around lines 252–351), referencing `packages/core/src/adapters/usage-parsers.ts`
- **Context:** Current tests omit three real branches: Codex nested `info.last_token_usage` (`usage-parsers.ts:93`), Gemini `reasoningIncludedInOutput: true` (`usage-parsers.ts:136`), and Aider `cache_read_tokens` / `cache_write_tokens` / `total_cost` (`usage-parsers.ts:161-168`).
- **Acceptance criteria:**
  - Add targeted unit tests for all three branches plus multi-event JSONL where the last object lacks usage fields (fallback scan backwards).
  - Assert `costProvenance` and `reasoningIncludedInOutput` explicitly.
  - Do not modify `usage-parsers.ts` unless a verified bug is surfaced; if so, document it in the PR.

### Issue 6: Add POSIX `bash` setup snippet to `fixtures/README.md`
- **Labels:** `good first issue`, `docs`
- **Files:** `fixtures/README.md` (lines 11–33)
- **Context:** `fixtures/README.md` currently shows only PowerShell commands to initialize `fixtures/repo`, whereas `packages/cli/src/commands/init.ts` documents both POSIX and PowerShell.
- **Acceptance criteria:**
  - Add a copy-paste POSIX `bash` block matching the PowerShell steps (`cp -r`, `git init -b main`, local git identity, initial commit, `rev-parse HEAD`, CLI run command).
  - Note Windows `SWARMBENCH_GIT_BIN` / `--git-bin` and `core.autocrlf=false`.
  - Leave `fixtures/base-repo` and `fixtures/tasks/*.yaml` unchanged.

### Issue 7: Extend `MANIFEST_LOCKFILE_NAMES` for additional ecosystem lockfiles
- **Labels:** `good first issue`, `enhancement`
- **Files:** `packages/core/src/git/conflict-parser.ts` (lines 4–21), `tests/unit/pricing-and-conflicts.test.ts`
- **Context:** `MANIFEST_LOCKFILE_NAMES` covers JS/TS, Rust, Python (`uv`/`poetry`/`pipfile.lock`), Go, Composer (`composer.lock`), and Ruby, but omits `flake.lock`, `mix.lock`, `pubspec.lock`, `gradle.lockfile`, `pdm.lock`, `pyproject.toml`, and `composer.json`.
- **Acceptance criteria:**
  - Add lowercase exact basenames for confirmed lockfiles/manifests (avoid overly broad wildcard patterns).
  - Keep `packages/core/src/git/conflict-parser.ts` free of `node:*` imports.
  - Add unit test assertions for newly added names and negative assertions confirming source files (e.g., `src/flake.lock.ts`) stay `false`.

### Issue 8: Align `.github/ISSUE_TEMPLATE/benchmark_task.yml` with `CONTRIBUTING.md` task checklist
- **Labels:** `good first issue`, `docs`
- **Files:** `.github/ISSUE_TEMPLATE/benchmark_task.yml`
- **Context:** `benchmark_task.yml` lacks upstream license selection, `metadata.sourceUrl`, contamination disclosure, and an anti-oracle-leakage checkbox now required in `CONTRIBUTING.md` and `task-proposal.yml`.
- **Acceptance criteria:**
  - Add `upstream_license` dropdown, `contamination` textarea, and checkboxes for no oracle leakage and LF/Windows verification.
  - Validate with `yaml` `parseDocument(..., { schema: "core", strict: true, uniqueKeys: true })`.
  - Do not break existing field IDs without noting it in the PR.

### Issue 9: Add "Copy Markdown summary" and "Copy citation" actions to `ExportMenu.tsx`
- **Labels:** `good first issue`, `enhancement`, `web`
- **Files:** `apps/web/src/components/ExportMenu.tsx`
- **Context:** Users can download `.html`, `.md`, and `.json`, but sharing a result slice in GitHub Discussions or PRs requires opening the downloaded Markdown file manually.
- **Acceptance criteria:**
  - Add menu items to copy `renderMarkdownReport(activeResult)` and a compact citation string referencing `vitronium/swarmbench` (`CITATION.cff`) + `manifestHash` / `contentHash`.
  - Show transient accessible confirmation (`role="status"` or `aria-live="polite"`) and handle clipboard denial gracefully.
  - Retain synthetic notice metadata when `isSyntheticActive` is true.

### Issue 10: Add `swarmbench.fairness_mode`, `content_hash`, and `manifest_hash` to OTel JSONL spans
- **Labels:** `good first issue`, `enhancement`
- **Files:** `packages/core/src/report/otel.ts` (lines 15–45), `tests/unit/reports-and-schemas.test.ts`
- **Context:** `renderOtelJsonl` emits `swarmbench.trial_id`, `task_id`, `coupling`, and `provenance`, but omits `fairness_mode`, `content_hash`, and `manifest_hash`, preventing downstream telemetry tools from joining spans back to a verified manifest.
- **Acceptance criteria:**
  - Add `swarmbench.fairness_mode`, `swarmbench.content_hash`, and `swarmbench.manifest_hash` to `swarmbench.trial` records.
  - Preserve existing attribute names and JSONL validity.
  - Extend `tests/unit/reports-and-schemas.test.ts` to assert all three attributes match `result.suite.fairnessMode`, `result.manifest.contentHash`, and `result.manifest.manifestHash`.

### Issue 11: Add attribution footer and `underpowered` caveat to `compare --format markdown`
- **Labels:** `good first issue`, `enhancement`
- **Files:** `packages/cli/src/commands/compare.ts` (lines 195–213, 347–360), `tests/integration/cli-e2e.test.ts`
- **Context:** `compareTwoResults` Markdown output omits `underpowered` notes (even when either run is underpowered) and neither Markdown branch links back to `vitronium/swarmbench`.
- **Acceptance criteria:**
  - In `compareTwoResults` Markdown mode, emit an explicit warning quote when `resultA.aggregates.underpowered` or `resultB.aggregates.underpowered` is true.
  - Append a single-line footer referencing `vitronium/swarmbench` (`https://github.com/vitronium/swarmbench`).
  - Add assertions in `tests/integration/cli-e2e.test.ts` verifying both warnings and footer appear.

### Issue 12: Add CLI integration tests for `validate --kind pricing` SHA-256 verification
- **Labels:** `good first issue`, `testing`
- **Files:** `tests/integration/cli-e2e.test.ts`, referencing `packages/cli/src/commands/validate.ts` (lines 170–194)
- **Context:** `tests/integration/cli-e2e.test.ts` tests `validate` on tasks and suites, but never exercises `validate --kind pricing` for valid digests or tampered-price SHA-256 mismatches.
- **Acceptance criteria:**
  - Test `validate data/pricing/default-pricing.json --kind pricing` exits `0`.
  - Copy the pricing table to a temp dir, mutate one rate without recomputing `sha256`, and assert `validate --kind pricing` exits non-zero and prints the mismatch diagnostic.
  - Verify `npm test` and `npm run verify` pass on both POSIX and Windows paths.

---

## 3. 4-Week Recurring Benchmark Challenge Series

Purpose: produce comparable, falsifiable community runs across coupling modes and billing realities without turning `swarmbench` into an unverified leaderboard.

### Schedule

| Week | Title | Primary Coupling / Focus | Fairness Mode | Question Tested |
| :--- | :--- | :--- | :--- | :--- |
| Week 1 | `disjoint` vs `hotspot` single-file race | `disjoint` + `hotspot` (same repo, >= 4 paired tasks) | `budget-matched` | Does parallel worktree gain on disjoint files reverse into text conflicts and slower net pass rate on a single central file? |
| Week 2 | Cost-per-resolved-task incl. prompt-cache misses | Any coupling, >= 6 tasks, `trialsPerTask: 3` | `unconstrained` | When `cacheReadInputTokens`, `cacheCreationInputTokens`, and `reasoningOutputTokens` are normalized properly, what is the true `costMultiplier` vs `wallClockSpeedup`? |
| Week 3 | Semantic break hunt (clean `git merge`, broken tests) | `shared-interface` + `refactor` | `budget-matched` or `oracle-decomposition` | How often does `git merge-tree` exit `0` while the merged tree fails the post-merge deterministic verifier (`status: "semantic-conflict"`)? |
| Week 4 | Bring-your-own CLI adapter test | Any coupling, custom `command` adapter + parser | Any (disclosed) | Can a third-party coding CLI emit clean canonical `TokenUsage` (no double-counting, unknown pricing left `null`) and reproduce paired runs? |

### Standard Execution Commands

```bash
# 1. Validate your suite and tasks first
node packages/cli/dist/index.js validate suite.yaml --kind suite

# 2. Run paired trials (note: --concurrency supports only 1 in v0.1)
#    Add --allow-command-adapter only for trusted local agent CLIs.
node packages/cli/dist/index.js run suite.yaml \
  --out .swarmbench/runs/weekN \
  --provenance local-run \
  --allow-command-adapter \
  --report

# 3. Validate result.json and inspect Markdown summary
node packages/cli/dist/index.js validate .swarmbench/runs/weekN/result.json --kind result
node packages/cli/dist/index.js compare .swarmbench/runs/weekN/result.json --format markdown
```

On Windows PowerShell 5.1, pass `--worktree-root C:\sbw` if repo paths are deep and `--git-bin` if `git` is outside `PATH`.

### Submission Template (Post in `Benchmark Results` Category)

Use `.github/DISCUSSION_TEMPLATE/benchmark-results.yml` with title format `[Results][Week N]: <short-repo-or-suite-summary>`. Summary payload expected inside the form:

```markdown
- **Challenge:** Week N (<challenge title>)
- **Suite / Sample:** `<suiteId>`, N=<tasks> across <repos> repo cluster(s), trialsPerTask=<k>
- **Coupling tags:** `<disjoint | shared-interface | hotspot | refactor | read-heavy-audit>`
- **Fairness mode:** `<budget-matched | unconstrained | oracle-decomposition>`
- **Provenance:** `<local-run | ci-verified | imported>`
- **Manifest:** `manifestHash=<64-hex>`, `contentHash=<64-hex>`
- **Cost completeness:** `<reported | estimated | partial-unknown | all-unknown>` (`pricingAsOf=<YYYY-MM-DD>`, `pricingSha256=<64-hex>`)
- **Contamination & selection:** baseCommit date(s), public vs private repo, any prompt tuning, confirmation zero runs dropped
- **Environment:** Node, Git, OS, `crlfWarning`, CLI binary versions, `seed`, `bootstrapIterations`

<!-- Paste output of `swarmbench report result.json --format markdown` here -->
```

### Fair-Play Rules

1. **No fabricated or synthetic mixing:** Never pass `synthetic-suite.json`, edited numbers, or hand-constructed `result.json` files as empirical challenge entries.
2. **No cherry-picking:** Commit to the task list and `seed` before running. Include every attempted trial — passes, failures, text conflicts, lockfile conflicts, semantic breaks, and timeouts.
3. **Power honesty:** Challenge runs with `N < 20` tasks or discordant pairs `< 10` are exploratory by definition; keep `underpowered: true` warnings visible in your post.
4. **Honest pricing:** Never substitute `$0` for unlisted models or omit `cacheCreationInputTokens` / `reasoningOutputTokens`. Leave unknown costs as `null` (`costProvenance: "unknown"`) and compare using `tokenMultiplier`.
5. **Reproducible configs:** Record exact CLI versions, model IDs, `fairnessMode`, `baseCommit` SHAs, and whether `subtasks` were provided (`oracle-decomposition`).
6. **Contamination disclosure:** Disclose commit dates relative to model cutoffs and whether tasks originate from public PRs/issues.
7. **Safety and licensing:** Redact API keys, tokens, and private source code before posting. Never publish tasks derived from incompatible-license repos under `tasks/`. Remember `--allow-command-adapter` executes host binaries without container isolation.

---

## 4. Ethical Referral & Citation Loop

Distribution happens through verifiable engineering artifacts, not star-begging or referral rewards.

### Forbidden Mechanics
- No "star this repo to unlock / submit" gates.
- No automated comment bots on unrelated repos or spammy PR/issue pitches.
- No fake urgency badges, inflated "community leaderboard" claims, or undisclosed synthetic charts used as promo graphics.

### Built-In Artifact Loops
1. **`CITATION.cff`:** Maintain accurate version, release date, license, and contributor entries in `CITATION.cff` so GitHub's native "Cite this repository" widget stays ready for papers and blog posts. Cite format:
   ```bibtex
   @software{vitronium_swarmbench,
     title   = {swarmbench: Paired 1-Agent vs N-Agent Coding Benchmarks on Git Worktrees},
     author  = {vitronium and {swarmbench contributors}},
     version = {0.1.0},
     year    = {2026},
     license = {Apache-2.0},
     url     = {https://github.com/vitronium/swarmbench}
   }
   ```
2. **HTML & Markdown report footers (Issue #2):** Every offline `report.html` and `report.md` artifact already includes `contentHash`, `manifestHash`, `pricingSha256`, and disambiguation. Adding plain links to `vitronium/swarmbench` and `CITATION.cff` gives every forwarded report direct provenance back to source without tracking pixels or external fetches.
3. **Shareable PR diff comments (`swarmbench compare --format markdown`):** Teams running `swarmbench compare before.json after.json --format markdown` in CI paste self-contained GFM tables into their own PRs. Adding the attribution footer (Issue #11) turns normal regression gating into organic discovery.
4. **GitHub Pages dashboard links:** Link viewers to the static methodology view and downloadable synthetic preview (clearly badged `synthetic`) so skeptics can inspect formulas (`Wilson`, `McNemar`, `Wilcoxon`, `pass@k`, `pass^k`) before cloning.
5. **CI / OTel interoperability artifacts:** JUnit XML (`swarmbench.<configId>.<coupling>`) and OpenTelemetry JSONL (`swarmbench.manifest_hash`, `swarmbench.fairness_mode` per Issue #10) carry structured provenance into existing observability dashboards.
6. **Contributor and co-author credit:** Credit benchmark authors and task submitters via `Co-authored-by:` commit trailers on merged task PRs and attribute external Discussion runs explicitly by GitHub handle + `manifestHash` when citing findings in release notes or summary write-ups.
7. **Consistent disambiguation:** Always specify `vitronium/swarmbench` (TypeScript git-worktree benchmark) rather than bare "SwarmBench" when linking externally, keeping search traffic separate from `ying1973/SwarmBench` (`arXiv:2608.30661`) and `x66ccff/swarmbench` (`arXiv:2505.04364`).

---

## 5. Pinned Welcome Discussion Draft

Copy into a pinned discussion in **Announcements** (or **General**):

```markdown
Title: Welcome to vitronium/swarmbench — methodology, quickstart, and how to participate

`swarmbench` (`vitronium/swarmbench`) is an Apache-2.0 TypeScript harness for paired `1-agent vs N-agent` coding evaluations on isolated git worktrees. It measures pass rates with Wilson 95% CIs, exact McNemar p-values, git merge-tree conflict taxonomy, semantic breaks (clean merge, failing post-merge verifier), and Cost/Time Pareto tags.

Disambiguation: this project is not `ying1973/SwarmBench` (`arXiv:2608.30661`, Python LLM orchestrator benchmark) or `x66ccff/swarmbench` (`arXiv:2505.04364`, Python 2D-grid swarm dynamics benchmark).

### Run the offline preview (no API keys, no external agents)

Requires Node.js >= 22 and Git >= 2.38.

POSIX (`bash`/`zsh`):
git clone https://github.com/vitronium/swarmbench.git
cd swarmbench
npm install
npm run build
npm run verify
node packages/cli/dist/index.js demo-data --out result.json
node packages/cli/dist/index.js report result.json --out reports --format all --include-synthetic

Windows PowerShell 5.1:
Run the same commands on separate lines (or join with `;` instead of `&&`). If `git` is outside `PATH`, set `$env:SWARMBENCH_GIT_BIN` or pass `--git-bin`.

Note: `demo-data` produces clearly labeled synthetic records for verifying tooling and charts. Do not cite it as empirical model performance.

### Where to post

- **Task Proposal:** propose a new YAML benchmark task using the structured form (base commit SHA, coupling tag, fairness mode, deterministic verifier, upstream license, contamination disclosure).
- **Benchmark Results:** share empirical runs (`local-run`, `ci-verified`, or `imported`) with `manifestHash`, cost completeness, and full trial counts.
- **General / Q&A:** methodology critiques, statistical questions, adapter discussions, and weekly challenge coordination.
- **Issues:** reproducible bugs, scoped feature requests, and `good first issue` tasks.
- **Security:** report vulnerabilities privately via the Security tab (`https://github.com/vitronium/swarmbench/security/advisories/new`), never in public issues.

See `CONTRIBUTING.md` for local workflow, task quality rules, and Windows/CRLF guidance, and `CODE_OF_CONDUCT.md` for participation standards.
```

---

## 6. Response SLA & Moderation Playbook

### Response SLAs (Target Windows)

| Channel | Initial Triage / Ack | Substantive Review / Action | Notes |
| :--- | :--- | :--- | :--- |
| Security advisories (Private Vulnerability Reporting) | <= 48 hours | <= 7 days (patch plan or disposition) | Never ask reporters to post details publicly. |
| Bug reports (with minimal repro) | <= 2 business days | <= 7 business days | Apply `needs-repro` and close after 14 days idle if no repro arrives. |
| `good first issue` PRs | <= 2 business days | <= 5 business days | Prioritize unblocking first-time contributors; explain why if changes are requested. |
| Task YAML PRs / Task Proposals | <= 3 business days | <= 7 business days | Verify license, `baseCommit`, deterministic verifier, anti-leakage, coupling tag. |
| `Benchmark Results` Discussions | <= 3 business days | <= 7 business days | Check `provenance`, `manifestHash`, `costProvenance`, `underpowered` flag, contamination disclosure. |
| General / Q&A Discussions | <= 3 business days | Best effort (<= 7 days) | Redirect off-topic requests for unrelated `SwarmBench` repos politely with links. |

Note: targets are best-effort maintainer SLAs for an OSS v0.1 repository; adjust honestly in release notes if capacity changes.

### Moderation Scenarios & Response Playbook

#### A. Hostile Benchmark Critiques
- **Triage:** Separate tone from technical validity. Check whether the critique identifies a real statistical, billing, git, or fairness flaw.
- **Action:**
  - If technically valid: acknowledge the flaw plainly, open a tracking issue, fix or document the limitation in `MethodologyView.tsx` / `docs/ARCHITECTURE.md`, and thank the critic for the concrete catch.
  - If hostile/ad hominem without specifics: respond once asking for a reproducible case, leave personal jabs unreturned. If repeated harassment continues, issue a Code of Conduct warning or lock/remove per `CODE_OF_CONDUCT.md`.
- **Response script:**
  > We want to check this empirically. Which specific metric, task slice, or assumption in `packages/core/src/stats/` or `docs/ARCHITECTURE.md` looks wrong, and do you have a minimal input where the output diverges? If there is a real error, we will open an issue and fix it.

#### B. Questionable or Incomplete Result Submissions
- **Red flags:** missing `manifestHash`/`contentHash`, missing failed/conflicted trials, `$0` cost for paid models, unflagged `N < 20` point estimates framed as definitive, missing `fairnessMode`, or mismatched `coupling` tag.
- **Action:** Request the missing fields in-thread before referencing the post anywhere. Do not delete good-faith incomplete runs immediately; label or reply noting `incomplete-metadata` until updated. Close/hide after 14 days only if misleading claims remain uncorrected.
- **Response script:**
  > Thanks for running this. Before treating the table as comparable, could you add: (1) `manifestHash` and `contentHash` from `result.json`, (2) confirmation that timed-out/conflicted trials are included, and (3) `costProvenance` (leave unlisted models as `null` / `unknown` rather than `$0`)? Because `N < 20` (or discordant pairs `< 10`), please keep the `underpowered` note visible.

#### C. Synthetic-vs-Empirical Disputes
- **Red flags:** screenshots of `synthetic-suite.json` shared without the synthetic banner, blog posts citing demo data as real Claude/Codex scores, or deliberate falsification of `provenance` fields.
- **Action:**
  - Accidental confusion: reply neutrally pointing to `provenance: "synthetic"`, `SYNTHETIC_LABEL`, and `syntheticNotice`, and ask the poster to relabel or retract the claim.
  - Deliberate misrepresentation: falls under `CODE_OF_CONDUCT.md` unacceptable behavior ("Deliberately misrepresenting synthetic or fabricated data as empirical benchmark results"). Remove/lock the post, preserve an internal note, and escalate to suspension/ban if repeated.
- **Response script:**
  > This dataset matches the bundled synthetic generator (`data/demo/synthetic-suite.json`), which sets `provenance: "synthetic"` and exists solely to exercise charts and statistical code paths — it does not measure real models. Please update the post to label it clearly as simulated demo data, or rerun on a real suite with `--provenance local-run` and include the new `manifestHash`.

#### D. AI-Generated PR Spam (Slop / Low-Effort Automated PRs)
- **Red flags:** unsolicited large diffs touching unrelated files, fabricated test claims (`npm run verify` claimed without output), invented npm dependencies, `shell: true` / `node:*` imports in `packages/core/src/index.ts`, hand-edited `schemas/*.schema.json` or `data/demo/synthetic-suite.json`, or identical template descriptions unrelated to an issue.
- **Action:**
  - Close politely on first offense with concrete failing criteria (missing issue scope, failing `npm run verify`, unrequested edits). Require contributors to explain their change in their own words and paste real verification output before reopening.
  - For repeat automated accounts submitting spam PRs, block at the repository/org level and report abuse to GitHub if persistent.
- **Response script:**
  > Closing this PR because it does not meet our review baseline: [list 1–2 concrete reasons, e.g., modifies unrelated files / lacks `npm run verify` output / hand-edits generated schema files]. If you would like to address a scoped issue, please comment on one of the `good first issue` threads first and reopen with a minimal diff plus actual verification output.

#### E. Related-Project Confusion (`ying1973/SwarmBench` / `x66ccff/swarmbench`)
- **Action:** Keep a courteous canned redirect ready for issues/discussions clearly aimed at either Python project. Close issues as `not planned` after linking the matching repo.
- **Response script:**
  > This repository is `vitronium/swarmbench` (TypeScript git-worktree coding benchmark). Your question appears to target `ying1973/SwarmBench` (`https://github.com/ying1973/SwarmBench`, `arXiv:2608.30661`) or `x66ccff/swarmbench` (`https://github.com/x66ccff/swarmbench`, `arXiv:2505.04364`). Closing here so you can reopen on the right repository.
