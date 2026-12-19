# Day-0 Social & Analytics Snapshot (`2026-12-19`)

Source: live GitHub REST API (`repos/vitronium/swarmbench`), `npm view`, and GitHub Actions check captured on `2026-12-19` (~50 minutes after repo creation at `2026-12-19T20:11:26Z`).

## Real Baseline Metrics

| Metric | Value | Source / Caveat |
| :--- | ---: | :--- |
| Stars (net) | `0` | `stargazers_count` (trailing metric) |
| Forks | `0` | `forks_count` |
| Watchers | `0` | `subscribers_count` |
| Open Issues | `12` | Seeded `good first issue` backlog (`#1`–`#12`) |
| Discussions | `1` | Welcome post in `Announcements` (`#13`) |
| Releases | `0` | Publishing `v0.1.0` next with video + report + tarballs |
| 14-day Unique Visitors / Views | `0` / `0` | GitHub Traffic API (updates on daily UTC lag) |
| 14-day Unique Clones / Clones | `0` / `0` | GitHub Traffic API (14-day rolling retention) |
| Top Referrers / Paths | none | Empty until external traffic arrives |
| `@swarmbench/cli` npm version | `404` (unpublished) | Live `registry.npmjs.org` check |
| `@swarmbench/core` npm version | `404` (unpublished) | Live `registry.npmjs.org` check |
| `CI` / `Deploy Pages` status | `success` | Verified green on `main` (`172434c`) |
| GitHub Pages endpoints | `5/5 HTTP 200` | `/`, `robots.txt`, `sitemap.xml`, `og-preview.png`, `schemas/result.schema.json` |

Import [`2026-12-19.csv`](./2026-12-19.csv) directly into [`../weekly-dashboard.html`](../weekly-dashboard.html).

## Bottleneck Analysis (What the Numbers Say)

1. **Zero external distribution yet (expected on Day 0).** Zero referrers and zero stars simply reflect that nothing has been announced outside GitHub.
2. **Primary activation friction: `@swarmbench/cli` returns `404` on npm.** Users currently must `git clone && npm install && npm run build`. Publishing `v0.1.0` tarballs to GitHub Releases bridges part of that gap immediately; publishing `@swarmbench/cli` to npm removes the main barrier before Show HN.
3. **Primary credibility gap: zero real non-synthetic empirical runs.** Launching purely on the `synthetic` demo suite works for a v0.1 harness preview, *but* publishing even one small reproducible `local-run` / `ci-verified` suite (e.g. `N = 20` tasks on a real repo) sharply raises Show HN/Reddit conversion and repeat runs.
4. **Paid spend decision: `$0`.** Zero retention gates are met yet (0/5 in `weekly-dashboard.html`). Do not run ads.

## Next Distribution Actions (Owner Approval Required Before External Posts)

1. **Verify `v0.1.0` GitHub Release assets** (MP4, GIF, SRT, HTML/MD reports, `.tgz` tarballs) — downloadable & counted automatically via GitHub Release asset `download_count`.
2. **Upload `assets/social/github-social-preview.png`** (`1280×640`) in GitHub Settings → General → Social preview, add `Task Proposal` + `Benchmark Results` Discussion categories, pin `#13`, and add a `main` branch ruleset.
3. **Publish your first external post (staggered — pick one first, never blast simultaneously):**
   - **Recommended first:** X launch thread (6 posts from [`../04-launch-content.md`](../04-launch-content.md)) attaching `swarmbench-demo-30s.mp4` + the 3 PNG charts, *or*
   - **Higher-signal once npm/real-run lands:** Hacker News `Show HN` linking `https://github.com/vitronium/swarmbench` with the prepared maker comment + honest synthetic disclaimer.
4. **Check stats again on `2026-12-26` (Day 7)** — snapshot `traffic/views`, `traffic/clones`, `popular/referrers`, and Release `download_count` before GitHub's 14-day Traffic API window rolls over.
