# swarmbench — Privacy-First Analytics, Attribution & Weekly Tracking Spec

> **Design rule:** Measure adoption honestly with **zero invasive CLI telemetry**, zero cookies, zero cross-site tracking, and zero fabricated baselines. Every unmeasurable offline step is explicitly marked *unmeasurable*.  
> **Companion files:** [`01-30-day-launch-plan.md`](01-30-day-launch-plan.md) · [`weekly-dashboard.html`](weekly-dashboard.html) *(schema contract matched verbatim in §5 below)*.

---

## 1. Privacy-First, Cookie-Free OSS Analytics Stack

### Layer A — GitHub Repository Signals (Required, $0)
1. **GitHub REST Traffic API** ([official docs](https://docs.github.com/en/rest/metrics/traffic))  
   - `GET /repos/vitronium/swarmbench/traffic/views?per=day` — views & uniques (UTC midnight buckets).
   - `GET /repos/vitronium/swarmbench/traffic/clones?per=day` — git clones & uniques *(noisy: includes CI runners, bots, mirrors, re-clones)*.
   - `GET /repos/vitronium/swarmbench/traffic/popular/referrers` — top 10 referring hostnames *(strips paths & query strings — UTMs do NOT appear here!)*.
   - `GET /repos/vitronium/swarmbench/traffic/popular/paths` — top 10 viewed paths (e.g., `/README.md`, `/docs/comparisons/...`, `/tasks/examples`).
   - **Critical 14-day retention limit:** GitHub permanently purges traffic buckets older than **14 days** with no backfill. You *must* archive snapshots automatically (see §4) before day 14 expires.
   - **Auth requirement:** Push/write access on the repo; for fine-grained PATs or GitHub Apps, set repository permissions **`Administration: read`** + **`Metadata: read`** (classic PAT requires `repo` scope).
2. **Durable GitHub REST / GraphQL Engagement (Non-Expiring)**  
   - Repository metadata (`stargazers_count`, `forks_count`, `subscribers_count` watchers), Issues/PRs (distinguishing `tasks/**` PRs vs bug reports vs feature requests), Discussions (posts in `Show & Tell (Real Runs)`, `Task Proposals`, `Q&A`), unique external contributors, and Release tarball downloads (`assets[].download_count` on `v*` releases).

### Layer B — npm Registry Download Stats (Once Published, $0)
- **Official npm download counts API** (documented in [`npm/registry` download-counts.md](https://github.com/npm/registry/blob/main/docs/download-counts.md)):
  - Point totals: `GET https://api.npmjs.org/downloads/point/{period}/{package}` (`last-day`, `last-week`, `last-month`, or `YYYY-MM-DD:YYYY-MM-DD`).
  - Daily series: `GET https://api.npmjs.org/downloads/range/{period}/{package}`.
  - URL-encode scoped packages: `@swarmbench%2Fcli` and `@swarmbench%2Fcore`.
- **Mandatory caveat:** Raw counts reflect HTTP `200` tarball responses (including npm mirrors, security scanners, CI caches, and bots). Track `@swarmbench/cli` separately from `@swarmbench/core` and look at **trend/week-over-week shape**, never treat raw totals as unique humans.

### Layer C — GitHub Pages Web Analytics Options (Optional, Owner Choice — Approval Gate C2)
`apps/web` is a static SPA deployed to GitHub Pages, so you **cannot** host a server-side analytics backend directly inside GitHub Pages. Comparison of verified cookie-free options (checked 2026-12-19):

| Option | Pricing & Free Tier | Hosting Model | Cookie-Free / GDPR | Strengths & Trade-offs |
| :--- | :--- | :--- | :--- | :--- |
| **Cloudflare Web Analytics** ([docs](https://developers.cloudflare.com/web-analytics/)) | **$0 free** | Managed SaaS; single JS beacon snippet in `apps/web/index.html` | Yes (cookie-free, no consent banner) | Zero ops, fast Core Web Vitals. Closed-source; limited custom event/funnel depth. |
| **Umami** ([pricing](https://umami.is/pricing)) | **Self-host:** $0 MIT (pay own VPS + Postgres). **Cloud Hobby:** $0/mo (100k events/mo, 1 site, 6-mo retention, **no API access**). Pro: $20/mo (1M events, 20 sites, API). Business: $200/mo. | Self-hosted VPS/Docker or Umami Cloud | Yes (cookie-free by default) | Best open-source option for **UTM attribution + custom events** (e.g., tab switches, export clicks, schema links). Cloud Hobby lacks API access for automated pulls. |
| **Plausible Analytics** ([self-hosting](https://plausible.io/docs/self-hosting)) | **Community Edition (CE):** $0 AGPL self-host (unmetered, pay own VPS w/ Postgres + ClickHouse). **Cloud:** paid only (from ~$9/mo, 30-day free trial). | Self-hosted VPS/Docker or Plausible Cloud | Yes (cookie-free by default) | Cleanest UI & UTM reporting. Self-hosting ClickHouse is heavier than Umami; Cloud has no permanent free tier. |
| **GoatCounter** ([pricing](https://www.goatcounter.com/)) | **Hosted:** free for personal/non-commercial/small-business reasonable traffic (donation-supported). **Self-host:** $0 (EUPL-1.2, single Go binary w/ SQLite or Postgres). | Hosted or tiny VPS | Yes (cookie-free, no banner) | Minimalist, lightweight, ethical, open-source. Fewer SaaS-style funnel visualizations. |
| **Scarf** (`@scarf/scarf` / [Gateway](https://github.com/scarf-sh/gateway) / README pixel) | Starter tier free (limited Monthly Tracked Companies — e.g., up to 3 MTCs); Apache-2.0 Gateway; paid upgrades per seat/company. | Hosted SaaS + optional Gateway proxy | README pixel is cookie-free (no raw IP storage) | **Do NOT use `@scarf/scarf` post-install hook** (clashes with zero-telemetry credibility). **Defer README pixel** until B2B/COSS demand justifies it — many OSS devs block or criticize README pixels. |

**Recommendation for v0.1:**
- Keep **offline exported HTML reports (`swarmbench report`) 100% beacon-free** — zero external requests, always.
- For the hosted **GitHub Pages explorer** only, start with **either** *nothing* (pure GitHub Traffic + Discussions) **or** **Umami Cloud Hobby** ($0, 100k events/mo, tracks UTMs + optional lightweight UI events) / **Cloudflare Web Analytics** ($0, minimal footprint). Explicitly disclose it in the Pages footer/privacy note if enabled.

### Layer D — Explicit CLI Telemetry Policy: **Zero Phone-Home in v0.1**
`swarmbench` **MUST NOT** emit CLI telemetry, post-install hooks, update-check pings, or hidden analytics requests — not even opt-out.

**Why zero-telemetry beats opt-out here:**
1. **Product integrity:** `swarmbench`'s core promise includes *offline, network-free fixture execution*, *default-deny secret scrubbing*, and *reproducible manifests*. Any phone-home contradicts the architecture and triggers instant HN/Reddit trust loss.
2. **Low marginal value vs high backlash cost:** Early-stage benchmark adoption is understood far better from **5 honest GitHub Discussions** and **real submitted task YAMLs** than from 500 anonymized command-invocation pings.
3. **If revisited in v0.3+:** Only ever consider **strictly opt-in** (default `false`, explicit `SWARMBENCH_TELEMETRY=1` flag, public payload schema, documented endpoint, never includes repo names, paths, diffs, prompts, or env vars). Even then, prefer manual `swarmbench report` sharing over automated collection.

---

## 2. Complete Conversion Funnel Schema (Honest Proxy Mapping)

`Impression / Visit → Repo Read → Pages Dashboard Visit → Clone / CLI Install → First Local Run → Repeat Run (D7/D30) → Task/Result PR or Discussion Post → Contributor`

| Funnel Stage | Exact Measurable Proxy | Source | Known Noise / Caveats | Unmeasurable Without Phone-Home? |
| :--- | :--- | :--- | :--- | :--- |
| **1. Impression / Visit** | External post views (HN score/comments, Reddit views, X impressions); GitHub repo unique visitors | Platform stats + `/traffic/views` | Social impressions ≠ developer intent; bots hit GitHub URLs. | Exact cross-platform deduplicated reach. |
| **2. Repo Read** | `/traffic/popular/paths` views of `docs/*`, `CONTRIBUTING.md`, `tasks/examples/*`, `fixtures/README.md`; clicks on Pages link | GitHub Traffic API + Pages referrer | Top-10 path cap hides long-tail docs; no scroll-depth metric. | Exact dwell time / bounce rate on GitHub `README`. |
| **3. Pages Dashboard Visit** | Hosted SPA unique visitors, pageviews, UTM source/medium/campaign *(optional)*; export/schema link clicks | Umami / Cloudflare / GoatCounter *(if enabled)* | Ad-blockers & privacy extensions undercount ~15–40% *(rough dev-audience reality; unverified exact %)*. | Visits by users blocking analytics scripts or running `npm run dev:web` locally. |
| **4. Clone / CLI Install** | `/traffic/clones` uniques; `api.npmjs.org` downloads for `@swarmbench/cli` & `@swarmbench/core`; release `.tgz` downloads | GitHub Traffic API + npm API + Releases API | Heavily inflated by CI, mirrors, bots, Dependabot, and security scanners. | Exact count of distinct *human* installs. |
| **5. First Local Run** *(fixture or real)* | Issues/Discussions pasting CLI output (`swarmbench run`, `demo-data`, `validate`); bug reports mentioning Windows `SWARMBENCH_GIT_BIN`, adapter flags, or `manifestHash` | GitHub Issues & Discussions (manual tag: `signal:ran-locally`) | Severe selection bias: silent happy-path users never file issues! | **YES — cannot count total local fixture or real runs offline.** |
| **6. Repeat Run** *(D7 / D30)* | Users posting ≥ 2 separate run outputs/comparisons ≥ 7d or ≥ 30d apart; recurring forks pulling new releases; `swarmbench` referenced in public CI/blogs | GitHub Discussions, public code search, release subscribers, backlinks | Captures only the *public* tail of repeat users; private corporate CI runs are invisible. | **YES — private D7/D30 retention is strictly unmeasurable without CLI telemetry.** |
| **7. Task / Result PR or Discussion Post** *(North-Star Proxy)* | Merged or valid PRs under `tasks/**`; empirical run reports posted to `Show & Tell (Real Runs)` with `manifest.json` + `contentHash` | GitHub PRs / Discussions (labels: `task-submission`, `empirical-report`) | Low raw volume early on; verify provenance (`local-run` vs `ci-verified`) and never mix `synthetic`. | Internal team suites kept in private repos. |
| **8. Contributor** | Unique non-maintainer authors of merged code, docs, test, pricing, or task PRs | GitHub API (`pulls?state=closed`) | Exclude bots (`dependabot[bot]`, etc.). | Unmerged help / private internal patches. |

> **Operating principle:** Report **observed public counts** next to **noise caveats** — never multiply clone counts by a made-up activation rate to claim "X active users."

---

## 3. UTM & Referral Attribution Convention

### Where UTMs Actually Work (and Where They Don't)
- **GitHub repo URLs (`https://github.com/vitronium/swarmbench?...`):** GitHub's `/traffic/popular/referrers` API reports only the **referring hostname** (e.g., `news.ycombinator.com`, `t.co`, `reddit.com`) and **drops UTM query parameters**. Do **not** litter GitHub repo links in `README` or HN posts with ugly UTM strings — they look spammy and produce zero attribution in the GitHub Traffic API.
- **GitHub Pages URLs (`https://vitronium.github.io/swarmbench/?utm_source=...`):** UTMs work **only** if a cookie-free analytics script (Umami / Plausible / GoatCounter) is enabled on Pages. Place query params **before** any `#hash` fragment (e.g., `/?utm_source=hn&utm_medium=community&utm_campaign=v01_launch#methodology`). Never add UTMs to internal app navigation.

### Lowercase Schema (Strict)
- Characters: lowercase ASCII `a-z`, `0-9`, underscores `_` or hyphens `-` only. Zero spaces, zero uppercase, zero emails/PII.
- Required keys on external Pages links:
  - `utm_source` — platform/publication (`hn`, `reddit`, `x`, `bluesky`, `mastodon`, `readme`, `github_release`, `awesome_list`, `newsletter`, `blog`, `docs`)
  - `utm_medium` — channel class (`community`, `social`, `referral`, `newsletter`, `docs_internal`, `email`)
  - `utm_campaign` — initiative slug (`v01_launch`, `empirical_pilot_01`, `cli_recipes`, `task_challenge_m1`, `evergreen`)
  - `utm_content` *(optional)* — specific placement (`show_hn_post`, `r_localllama`, `r_claudeai`, `readme_hero`, `case_study_cta`, `claude_code_recipe`, `awesome_evals`)

### Canonical Examples
| Placement | URL |
| :--- | :--- |
| `README.md` hero link to Pages *(only if Pages beacon enabled)* | `https://vitronium.github.io/swarmbench/?utm_source=readme&utm_medium=referral&utm_campaign=evergreen&utm_content=readme_hero` |
| Show HN link *(if pointing to Pages case-study)* | `https://vitronium.github.io/swarmbench/?utm_source=hn&utm_medium=community&utm_campaign=v01_launch&utm_content=show_hn_post` |
| `r/LocalLLaMA` post | `https://vitronium.github.io/swarmbench/?utm_source=reddit&utm_medium=community&utm_campaign=v01_launch&utm_content=r_localllama` |
| X / Bluesky launch thread | `https://vitronium.github.io/swarmbench/?utm_source=x&utm_medium=social&utm_campaign=v01_launch&utm_content=pareto_chart_thread` |
| Empirical blog CTA | `https://vitronium.github.io/swarmbench/?utm_source=blog&utm_medium=referral&utm_campaign=empirical_pilot_01&utm_content=case_study_cta` |
| Newsletter tip | `https://vitronium.github.io/swarmbench/?utm_source=newsletter&utm_medium=newsletter&utm_campaign=v01_launch&utm_content=<slug>` |
| GitHub Repo links (`README`, awesome-lists, HN repo submission) | Clean canonical `https://github.com/vitronium/swarmbench` *(no UTM clutter; rely on `/traffic/popular/referrers`)* |

---

## 4. Weekly Data-Capture Automation Blueprint (Post-Approval — Gate C9)

> **Note:** Per file-ownership boundaries, this spec **proposes** the workflow below; do not commit `.github/workflows/analytics-snapshot.yml` until the owner approves Gate C9 and provisions the token.

### Why Automation Is Mandatory
GitHub's Traffic API retains only **14 UTC days**. A single missed two-week vacation permanently deletes historical views, clones, referrers, and popular paths.

### Recommended Architecture
- **Schedule:** Daily at `04:17 UTC` (plus `workflow_dispatch`) — pulls full 14-day window each run and **upserts/deduplicates by UTC date**, surviving transient GitHub outages.
- **Endpoints polled:**
  1. `GET /repos/vitronium/swarmbench` (`stargazers_count`, `forks_count`, `subscribers_count`, `open_issues_count`)
  2. `GET /repos/vitronium/swarmbench/traffic/views?per=day`
  3. `GET /repos/vitronium/swarmbench/traffic/clones?per=day`
  4. `GET /repos/vitronium/swarmbench/traffic/popular/referrers`
  5. `GET /repos/vitronium/swarmbench/traffic/popular/paths`
  6. `GET /repos/vitronium/swarmbench/releases` (sum `.assets[].download_count` for `v*` tarballs)
  7. *(Once published)* `GET https://api.npmjs.org/downloads/range/{start}:{end}/@swarmbench%2Fcli` and `@swarmbench%2Fcore`
- **Token & Permissions (Security-Hardened):**
  - Default `GITHUB_TOKEN` **cannot** access `/traffic/*` endpoints!
  - Create a **fine-grained PAT** scoped strictly to `vitronium/swarmbench` with **`Administration: read`** and **`Metadata: read`** (store as secret `TRAFFIC_READ_TOKEN`).
  - Keep top-level `permissions: {}` on the workflow.
  - **Storage target (recommended):** Store raw JSON/CSV snapshots in a **separate private repo** (e.g., `vitronium/swarmbench-metrics`) or upload as encrypted/90-day artifacts, OR push to an orphan `analytics-data` branch so daily snapshot commits never pollute `main` history. (Avoid granting `contents: write` on `main` to a cron job.)
  - Pin late-2026 Node 24 actions (`actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-artifact@v7`) with `persist-credentials: false` where appropriate, matching `docs/ARCHITECTURE.md` §11.
- **Weekly Rollup Script (Node, zero deps):** Every Monday, aggregate the deduplicated daily CSV into one ISO-week row matching §5 below. **Never sum daily `uniques` across 7 days and call it weekly uniques** — GitHub's daily uniques overlap across days! Store weekly `views_uniques_sum_daily` accurately or pull weekly `per=week` snapshots carefully with explicit documentation.

---

## 5. Exact CSV Schema Matching `growth/weekly-dashboard.html`

> **Verified verbatim against [`weekly-dashboard.html`](weekly-dashboard.html) (`CSV_COLS`):** UTF-8 CSV with the exact **12 camelCase headers** below. The dashboard reads/writes `localStorage` only, parses empty cells (`""`) as `null` (`N/A`), rejects non-numeric/negative entries, computes `Clone/Visit` (`uniqueClones / uniqueVisitors`) and `PR/Clone` (`resultOrTaskPrs / uniqueClones`) automatically, and exports `swarmbench-weekly-growth.csv`. **Leave unmeasured/offline fields blank — never fabricate or coerce missing metrics to `0`.**

### Exact Column Definitions (`CSV_COLS`)

| # | Column Header | Dashboard Label | Type | Aggregation Rule & Exact Source |
| :- | :--- | :--- | :--- | :--- |
| 1 | `weekStart` | Week Start | `YYYY-MM-DD` | ISO Monday (UTC), e.g., `2026-12-21`. |
| 2 | `channelNote` | Channel Note | string | Short note: launches, top referrer hostname, bot spikes, releases (e.g., `Show HN; top ref news.ycombinator.com`). |
| 3 | `uniqueVisitors` | Unique Visitors | int \| blank | Weekly unique visitors from GitHub `/traffic/views` *(note: use non-overlapping weekly count or note 14-day scope in `channelNote` — **never** sum overlapping daily uniques silently!)*. |
| 4 | `repoViews` | Repo Views | int \| blank | **Sum** of 7 daily `views.count` from `/traffic/views?per=day`. |
| 5 | `pagesVisits` | Pages Visits | int \| blank | Weekly hosted Pages visits from Umami / Cloudflare / GoatCounter. Leave **blank** if Gate C2 beacon is disabled. |
| 6 | `uniqueClones` | Unique Clones | int \| blank | Non-overlapping weekly clone uniques from `/traffic/clones` *(noisy: includes CI/bots/mirrors — note spikes)*. Leave **blank** if only overlapping daily buckets are available. |
| 7 | `npmDownloads` | npm Downloads | int \| blank | **Sum** of 7 daily hits for `@swarmbench/cli` (`api.npmjs.org/downloads/range/.../@swarmbench%2Fcli`). Track `@swarmbench/core` separately in raw archive so CLI vs lib aren't conflated. Leave **blank** until published (Gate C3). |
| 8 | `firstRuns` | First Runs | int \| blank | **Self-reported lower bound only:** distinct users posting first CLI output / `signal:ran-locally` issue or Discussion. Leave **blank** if not audited (never guess offline runs). |
| 9 | `repeatRuns` | Repeat Runs | int \| blank | **North-Star Proxy (lower bound):** distinct users showing ≥ 2 run outputs ≥ 7d apart or public CI refs. Leave **blank** if unmeasured. |
| 10 | `resultOrTaskPrs` | Result / Task PRs | int \| blank | **North-Star Proxy:** valid `tasks/**` PRs + `Show & Tell (Real Runs)` empirical reports (`local-run` / `ci-verified`, excluding `synthetic`). |
| 11 | `contributors` | Contributors | int \| blank | Distinct non-maintainer, non-bot authors of merged PRs this week. |
| 12 | `starsNet` | Stars (Net) | int \| blank | Net weekly change in `stargazers_count` (trailing discovery signal only — use `channelNote` for total cumulative stars). **Note:** dashboard numeric inputs use `min="0"`; if a week is net-negative, record `0` or blank and put the exact negative delta (e.g., `-2`) in `channelNote`. |

### Copy-Paste / Importable CSV Template (Matches `weekly-dashboard.html` Directly)

Save as `.csv` and click **Import CSV** in [`weekly-dashboard.html`](weekly-dashboard.html):

```csv
weekStart,channelNote,uniqueVisitors,repoViews,pagesVisits,uniqueClones,npmDownloads,firstRuns,repeatRuns,resultOrTaskPrs,contributors,starsNet
2026-12-21,W0 Pre-Launch baseline,,,,,,,,,,
2026-12-28,W1 Seed empirical run,,,,,,,,,,
2027-01-04,W2 Organic launch,,,,,,,,,,
2027-01-11,W3 Ecosystem & comparisons,,,,,,,,,,
2027-01-18,W4 Retention & Go/No-Go,,,,,,,,,,
```

### Matching Go/No-Go Retention Gates in `weekly-dashboard.html`
The dashboard checks all 5 prerequisite gates before changing `HOLD: $0 AD SPEND` to `GATES MET: ELIGIBLE FOR OWNER-APPROVED TEST`:
1. `empirical` — At least one real non-synthetic empirical benchmark run (`ci-verified` or `local-run`) published.
2. `pages` — GitHub Pages live dashboard and social preview verified with zero broken cards.
3. `install` — Low-friction install path live (published npm package or verified quickstart).
4. `organic` — Organic launch completed (Show HN / Reddit / X) with qualitative feedback logged.
5. `retention` — Confirmed repeat benchmark runs or external task/result PRs from unaffiliated developers.

### Extended Raw Archive Fields (Keep in Automation CSV/JSON Alongside the 12 Dashboard Columns)
When automating snapshots (§4), store these extra raw fields in the private archive so zero attribution fidelity is lost during rollup:
`top_referrer_1`, `top_referrer_2`, `top_path_1`, `npm_core_downloads`, `stars_total_eow`, `forks_total_eow`, `release_tarball_downloads`, `repo_clones_total_7d`, and `pages_uniques`.
