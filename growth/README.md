# swarmbench Growth, DevRel & Launch Kit

> **Approval status:** Everything in this directory is prepared locally for owner review. **Zero external posts, emails, PRs, ad campaigns, or payments have been sent or triggered.**

## Index of Deliverables

| File | Owner | Summary |
| :--- | :--- | :--- |
| [`01-30-day-launch-plan.md`](./01-30-day-launch-plan.md) | Growth Strategist | Repo audit, North-Star funnel, day-by-day 30-day plan, 10 verified awesome-list targets, planning hypotheses, and approval gates (`C1`–`C10`). |
| [`02-analytics-and-tracking.md`](./02-analytics-and-tracking.md) | Growth Strategist | Zero-telemetry CLI policy, GitHub Traffic API 14-day snapshot blueprint, cookie-free Pages analytics options, UTM schema, and CSV schema. |
| [`03-devrel-outreach-plan.md`](./03-devrel-outreach-plan.md) | Developer Relations | Verified rules/channels across 10 subreddits, 11 awesome lists, 8 Discord/Slack groups, 11 newsletters/podcasts, 8 peer OSS/research targets, 9 CFPs, and 6 non-spam templates. |
| [`04-launch-content.md`](./04-launch-content.md) | Content Creator | Ready-to-publish copy for Hacker News `Show HN`, 3 tailored Reddit posts, 6-post X thread + 4 standalone posts, and Product Hunt (length-checked, zero buzzwords/emojis). |
| [`05-demo-video-script.md`](./05-demo-video-script.md) | Video Producer | 30-second storyboard, 66-word voiceover script, live-verified PowerShell/bash terminal commands, browser choreography, `.srt` captions, and `< 5 MB` GIF export commands. |
| [`06-seo-audit-and-strategy.md`](./06-seo-audit-and-strategy.md) | SEO Specialist | Before/after SEO audit, keyword map, GitHub description/topics, technical SEO checklist, plus [`../docs/comparisons/`](../docs/comparisons/) pages. |
| [`07-community-and-referrals.md`](./07-community-and-referrals.md) | Community Manager | 12 source-verified `good first issue` specs, 4-week benchmark challenge series, ethical referral/citation loop, Welcome Discussion draft, and moderation playbook. |
| [`08-paid-channels-evaluation.md`](./08-paid-channels-evaluation.md) | Paid Marketing Analyst | Verdict: **$0 on paid ads at launch.** Verified Reddit/X/EthicalAds/Carbon/AlphaSignal rates, `Request quote` discipline for unpublished newsletters, OSS credit programs, and `$200` compute-vs-ads analysis. |
| [`weekly-dashboard.html`](./weekly-dashboard.html) | Coordinator | Offline zero-fake-data weekly growth tracker with CSV import/export, `localStorage` persistence, funnel ratios, SVG trends, and the Paid-Test Go/No-Go Gate. |

### Companion Repository Assets
- Shareable graphics (rendered deterministically from `data/demo/synthetic-suite.json`, labeled `SIMULATED DEMO DATA`):
  - `../assets/social/github-social-preview.png` (`1280×640`) + `../apps/web/public/social/og-preview.png`
  - `../assets/social/simpsons-paradox-card.png` (`1200×675`)
  - `../assets/social/conflict-taxonomy-card.png` (`1200×675`)
  - `../assets/social/pareto-scatter-card.png` (`1200×675`)
- Comparison pages: `../docs/comparisons/vs-{cooperbench,swebench,promptfoo,terminal-bench}.md`
- Discussion templates: `../.github/DISCUSSION_TEMPLATE/{task-proposal,benchmark-results}.yml`
- Technical SEO: `../apps/web/index.html` (canonical, OG, Twitter Card, Schema.org `SoftwareSourceCode`), `../apps/web/public/{robots.txt,sitemap.xml}`

## Prioritized Approval-Gated Action Plan

### P0 — Repository Setup (Owner UI Toggles, ~10 min, `$0`)
1. **Settings → Pages:** Set Source to **GitHub Actions** so `pages.yml` publishes `https://vitronium.github.io/swarmbench/` with `schemas/`, `robots.txt`, `sitemap.xml`, and `social/og-preview.png`.
2. **Settings → General:** Apply the description (`308` chars), Website URL, and 12 lowercase topics from [`06-seo-audit-and-strategy.md`](./06-seo-audit-and-strategy.md), and upload `assets/social/github-social-preview.png` (`1280×640`).
3. **Settings → General → Features:** Enable **Discussions**, create categories `Task Proposal` and `Benchmark Results` (plus labels `task`, `benchmark`, `results`), and post the Welcome Discussion draft from [`07-community-and-referrals.md`](./07-community-and-referrals.md).
4. **Settings → Code security & Rulesets:** Enable Private Vulnerability Reporting, Dependabot alerts/security updates, and a `main` branch ruleset requiring PR + CI checks.

### P1 — Pre-Launch Credibility (Days 1–7, `$0` ads)
5. **Open initial `good first issue` backlog** from [`07-community-and-referrals.md`](./07-community-and-referrals.md) (12 verified starter tasks).
6. **Optional high-leverage spend (requires owner approval):** Consider publishing **one real, non-synthetic `N=20` empirical benchmark run** (using existing API credits, OSS grant applications listed in [`08-paid-channels-evaluation.md`](./08-paid-channels-evaluation.md), or ~$200 in API compute) **before** Show HN/Product Hunt. Real empirical data beats cold ads significantly.
7. **Publish `@swarmbench/cli` & `@swarmbench/core` to npm** (manual first publish + OIDC Trusted Publishing binding) only if you want `npx @swarmbench/cli` instead of `git clone`.
8. **Record the 30-second demo video & README GIF** following [`05-demo-video-script.md`](./05-demo-video-script.md).

### P2 — Organic Launch (Days 8–30, Owner Approval Required per Post)
9. Post **Show HN** + **X launch thread** + tailored **Reddit posts** (`r/LocalLLaMA`, `r/typescript`, `r/opensource`) from [`04-launch-content.md`](./04-launch-content.md) — staggered cleanly, never cross-posted simultaneously, always disclosing synthetic demo data if no real run is published yet.
10. Open respectful disambiguation / interop threads and selective Awesome-list PRs per [`03-devrel-outreach-plan.md`](./03-devrel-outreach-plan.md) (respecting `<= 2–3` promo touchpoints/week).
11. Log weekly GitHub Traffic API snapshots in [`weekly-dashboard.html`](./weekly-dashboard.html) (remembering GitHub's 14-day Traffic API retention window).

### P3 — Day 30 Paid-Test Gate (Default: `$0`)
12. Revisit paid channels only when all retention gates in [`weekly-dashboard.html`](./weekly-dashboard.html) and [`08-paid-channels-evaluation.md`](./08-paid-channels-evaluation.md) are met. Never spend money or launch ads without explicit owner sign-off.
