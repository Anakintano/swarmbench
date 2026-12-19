# swarmbench Design System & UX Specification

> **Aesthetic:** Light-first engineering-paper / research publication (inspired by *SWE-bench*, *Distill*, *GitHub Primer*, *TigerBeetle*, and *Artificial Analysis*), with a crisp flat dark-mode toggle (`[data-theme="dark"]`).  
> **Parity rule:** The standalone offline HTML report (`packages/core/src/report/html.ts`) and the interactive web app (`apps/web`) share the exact same CSS custom properties, typography rules, and inline SVG chart geometry.

---

## 1. Anti-AI-Slop Rules (Explicitly Banned)

**Never use any of the following anywhere in `apps/web` or HTML reports:**
- Purple, indigo, cyan, or pink neon gradients (or hero gradient blobs / mesh backgrounds).
- Glassmorphism (`backdrop-filter: blur(...)`), frosted overlays, or glowing orbs/drop-shadows.
- Pulsing "live" indicator dots or decorative animations on static UI.
- Emoji icons (`🚀`, `🔥`, `🤖`, `✨`, etc.) — use crisp monochrome `lucide-react` icons or clean SVG geometry only.
- Oversized bubbly radii (`border-radius: 16px–24px` or pill-shaped cards/buttons). Max UI radius is `6px`.
- Drop shadows on static cards or tables (use `1px` crisp hairlines for depth).
- Marketing buzzwords: `"revolutionize"`, `"supercharge"`, `"unleash"`, `"seamless"`, `"empower"`, `"next-gen"`, `"cutting-edge"`, `"delve"`, `"game-changing"`, `"effortless"`.
- Fake "verified" badges or trust seals on non-CI-verified data.
- A single composite "Swarm Score" (hides cost, time, conflict, and coupling trade-offs).
- Burying `synthetic` runs inside empirical averages without explicit labeling and default-off empirical aggregation.

---

## 2. Design Tokens (`apps/web/src/styles/tokens.css`)

All text/background pairings below were mathematically checked for **WCAG 2.1 AA+** contrast (≥ 4.55:1 minimum, ≥ 6.0:1 for almost all inks).

```css
:root {
  color-scheme: light;

  /* Surfaces (light-first paper aesthetic) */
  --bg-canvas: #f6f8fa;          /* Subtle drafting-desk ground */
  --bg-paper: #ffffff;           /* Primary card / table / article surface */
  --bg-subtle: #f0f3f6;          /* Table header, inset panels, code header */
  --bg-inset: #e8edf2;           /* Active filter / hover row fill */
  --bg-overlay: #ffffff;         /* Drawer / tooltip surface */

  /* Hairlines */
  --border-subtle: #e1e6ec;      /* Row dividers, chart gridlines */
  --border-default: #c8d1da;     /* Card frames, inputs, buttons */
  --border-strong: #8c97a4;      /* Focus rings, active tab underlines, table rule */

  /* Ink hierarchy (verified on --bg-paper / --bg-canvas) */
  --ink-primary: #111418;        /* 18.47:1 on paper */
  --ink-secondary: #3d4752;      /* 9.45:1 on paper */
  --ink-muted: #57606a;          /* 6.39:1 on paper, 6.00:1 on canvas */
  --ink-faint: #6e7781;          /* 4.55:1 on paper — micro-captions only */
  --ink-link: #0b5394;           /* 7.84:1 on paper */
  --ink-inverse: #ffffff;

  /* Primary solid control */
  --control-primary-bg: #111418;
  --control-primary-ink: #ffffff; /* 18.47:1 */

  /* Semantic & outcome palette (colorblind-safe editorial inks) */
  --color-pass: #145c39;         /* 8.02:1 on paper */
  --color-pass-soft: #e6f2ec;
  --color-fail: #9e2329;         /* 7.70:1 on paper */
  --color-fail-soft: #f9e8e9;
  --color-conflict: #8f4700;     /* 6.84:1 on paper — git text conflict */
  --color-conflict-soft: #fbf0e3;
  --color-semantic: #7d1d34;     /* 10.01:1 on paper — semantic break */
  --color-semantic-soft: #f6e6ea;
  --color-lockfile: #4a5568;     /* 7.53:1 on paper — manifest/lockfile conflict */
  --color-lockfile-soft: #edf0f4;
  --color-timeout: #6b4c1e;      /* 7.84:1 on paper — timeout / error */
  --color-timeout-soft: #f4efe6;

  /* Synthetic / Demo provenance banner (unmissable, restrained amber paper) */
  --synth-bg: #fdf6e4;
  --synth-border: #c9922b;
  --synth-ink: #7a4500;          /* 7.27:1 on --synth-bg */

  /* Agent configuration series */
  --series-single: #334155;      /* 10.35:1 on paper (baseline slate) */
  --series-multi-2: #0d6166;     /* 7.19:1 on paper (steel teal) */
  --series-multi-3: #8a3f12;     /* 7.50:1 on paper (burnt sienna) */

  /* Coupling category colors (muted, print-friendly) */
  --coupling-disjoint: #0d6166;        /* 7.19:1 */
  --coupling-shared-interface: #2f5597;/* 7.32:1 */
  --coupling-hotspot: #9e2329;         /* 7.70:1 */
  --coupling-refactor: #6b4c1e;        /* 7.84:1 */
  --coupling-read-heavy-audit: #4a5568;/* 7.53:1 */

  /* Typography */
  --font-sans: "IBM Plex Sans", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-mono: "IBM Plex Mono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  /* Spacing scale (4px grid) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* Crisp engineering radii (NO 24px pills!) */
  --radius-sm: 2px;
  --radius-md: 4px;
  --radius-lg: 6px;

  /* Flat elevation */
  --shadow-none: none;
  --shadow-drawer: -4px 0 24px rgba(17, 20, 24, 0.08);
  --shadow-tooltip: 0 2px 8px rgba(17, 20, 24, 0.12);

  /* Layout */
  --max-width: 1240px;
  --header-height: 52px;
  --drawer-width: 640px;
  --z-header: 20;
  --z-banner: 25;
  --z-drawer: 40;
  --z-tooltip: 50;
}

[data-theme="dark"] {
  color-scheme: dark;

  --bg-canvas: #0c0f13;
  --bg-paper: #11151a;
  --bg-subtle: #171c23;
  --bg-inset: #1f262f;
  --bg-overlay: #161b22;

  --border-subtle: #212832;
  --border-default: #303945;
  --border-strong: #5c6877;

  --ink-primary: #e6edf3;        /* 15.51:1 on paper */
  --ink-secondary: #b1bac4;      /* 9.33:1 on paper */
  --ink-muted: #8b949e;          /* 5.96:1 on paper, 6.24:1 on canvas */
  --ink-faint: #7d8590;          /* 4.91:1 on paper */
  --ink-link: #79b8ff;           /* 8.82:1 on paper */
  --ink-inverse: #11151a;

  --control-primary-bg: #e6edf3;
  --control-primary-ink: #11151a;/* 15.51:1 */

  --color-pass: #5ec28b;         /* 8.35:1 */
  --color-pass-soft: #13281d;
  --color-fail: #f07a7e;         /* 6.80:1 */
  --color-fail-soft: #2c1518;
  --color-conflict: #f0b35e;     /* 9.87:1 */
  --color-conflict-soft: #2a2011;
  --color-semantic: #e58296;     /* 6.95:1 */
  --color-semantic-soft: #29161c;
  --color-lockfile: #a3b1c2;     /* 8.40:1 */
  --color-lockfile-soft: #1d232b;
  --color-timeout: #d6b370;      /* 9.20:1 */
  --color-timeout-soft: #251f13;

  --synth-bg: #261e10;
  --synth-border: #87631d;
  --synth-ink: #f2c66d;          /* 10.25:1 on --synth-bg */

  --series-single: #a8b5c5;      /* 8.80:1 */
  --series-multi-2: #5cc9c4;     /* 9.26:1 */
  --series-multi-3: #eb9b63;     /* 8.20:1 */

  --coupling-disjoint: #5cc9c4;
  --coupling-shared-interface: #7ba4e0; /* 7.18:1 */
  --coupling-hotspot: #f07a7e;          /* 6.80:1 */
  --coupling-refactor: #d6b370;         /* 9.20:1 */
  --coupling-read-heavy-audit: #a3b1c2; /* 8.40:1 */

  --shadow-drawer: -4px 0 24px rgba(0, 0, 0, 0.45);
  --shadow-tooltip: 0 2px 10px rgba(0, 0, 0, 0.55);
}
```

> **Offline rule:** Do **not** load Google Fonts via `<link>` or `@import`. System fallback fonts keep `apps/web` and standalone HTML reports 100% offline, fast, and tracker-free while still rendering crisp IBM Plex / JetBrains Mono when installed locally.

---

## 3. Typography & Numeric Precision

| Role | Size / Line Height | Weight | Tracking | Font |
| :--- | :--- | :--- | :--- | :--- |
| Display Headline (Hero `<h1>`) | `36px / 1.15` (mobile `28px`) | `600` | `-0.025em` | `--font-sans` |
| Section Heading (`<h2>`) | `20px / 1.3` | `600` | `-0.015em` | `--font-sans` |
| Card / Chart Title (`<h3>`) | `14px / 1.4` | `600` | `-0.005em` | `--font-sans` |
| Body Prose | `14px / 1.55` | `400` | `0` | `--font-sans` |
| Table Cell / Metric | `12.5px / 1.4` | `400` / `500` | `0` | `--font-mono` |
| Table Header / Micro Label | `11px / 1.3` | `600` | `0.04em` (uppercase) | `--font-sans` |
| KPI Figure | `22px / 1.15` | `600` | `-0.02em` | `--font-mono` |
| CLI Code Block | `12.5px / 1.55` | `400` | `0` | `--font-mono` |

**Mandatory numeric rule:** Every figure in KPIs, tables, drawers, badges, tooltips, and SVG chart axes MUST apply:
```css
font-variant-numeric: tabular-nums lining-nums;
```

### Exact Number Formatting Conventions
- Pass rates: `71.1%` (1 decimal place; Wilson CI `±` or bracket `[56.6, 82.3]`).
- Paired delta: signed percentage points with `+`/`−` (Unicode minus `−`, `\u2212`), e.g. `−6.7 pp`, `+22.2 pp`.
- Exact McNemar / Wilcoxon p-values: `p < 0.001` when `< 0.001`, otherwise 3 decimals (`p = 0.042`, `p = 0.453`).
- Multipliers (wall-clock speedup, token mult): `2` decimals + `×` (`0.58×`, `1.55×`, `2.30×`).
- USD costs: `$0.42` (or `N/A` when `costUsd === null` — **never** `$0.00` for unknown or zero-resolved cost!).

---

## 4. Information Architecture & Page Flow

Single-page editorial research app with top-bar view tabs (`Results` | `Methodology`), no bloated sidebar navigation:

1. **Sticky Top Navigation Bar (`52px`):**
   - Left: minimal geometric wordmark (`swarmbench` in monospace semibold + tiny 2×2 square hairline mark SVG — no mascot!) + version pill (`v0.1.0`, `2px` radius).
   - Center/Left nav tabs: `Results`, `Methodology`.
   - Right: `Export` menu trigger (`Download HTML`, `Download Markdown`, `Download JSON`), GitHub link icon (`vitronium/swarmbench`), Flat Theme Toggle (`Sun`/`Moon` Lucide icon).
2. **Persistent Provenance Banner** (shown directly below header whenever any synthetic record is active in the view — **non-dismissible** while synthetic data is displayed):
   - Surface: `--synth-bg`, border bottom `1px solid --synth-border`, ink `--synth-ink`.
   - Copy: `SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS. Displaying synthetic paired runs (seed 20261219). Switch to Empirical Only to exclude synthetic runs.`
   - Inline quick-action button: `Switch to Empirical Only`.
3. **Asymmetric Editorial Hero (Landing Section — compact, ~260px desktop):**
   - Two-column grid (`minmax(0, 1.15fr) minmax(0, 0.85fr)`, gap `32px`).
   - **Left column:**
     - Eyebrow label: `PAIRED MULTI-AGENT CODING BENCHMARK`
     - `<h1>`: `Are multiple AI coding agents actually better than one?`
     - Concise 2-line thesis: compares `1-agent vs N-agent` on identical base commits with isolated git worktrees, non-destructive `git merge-tree` conflict taxonomy, semantic break checks, and Cost/Time Pareto intervals.
     - One-line disambiguation note with plain links: `Not ying1973/SwarmBench (LLM orchestrator) or x66ccff/swarmbench (2D grid dynamics).`
     - Copyable CLI quickstart block (`--bg-subtle`, `1px` border, `Copy` icon button with `Copied` feedback):
       ```bash
       npx swarmbench demo-data --out result.json && npx swarmbench report result.json --out reports
       ```
   - **Right column:** Live interactive **Pareto Preview Card** (flat `--bg-paper`, `1px` border, figure caption `Figure 0 — Cost multiplier vs. pass-rate delta across coupling slices (synthetic preview)`). Clicking a slice filters and scrolls smoothly to the leaderboard.
4. **Filter Toolbar:**
   - Coupling tag filter group (`All`, `disjoint`, `shared-interface`, `hotspot`, `refactor`, `read-heavy-audit`) — crisp `4px` radius buttons with small color square swatch (shape + color).
   - Fairness Mode select (`budget-matched`, `unconstrained`, `oracle-decomposition`).
   - Provenance toggle segmented control: `Include Synthetic Demo` (default on when no empirical file loaded, with amber banner) | `Empirical Only` (clean honest empty-state explaining how to run `swarmbench run` and load a local `result.json` file!).
   - `Load result.json` client-side file input (parsed strictly in-memory via `BenchmarkResultSchema.safeParse` — zero upload to any server!).
   - Search / Reset button.
5. **Underpowered Warning Strip** (renders automatically whenever `aggregates.underpowered === true`):
   - Neutral hairline box with amber left accent bar (`3px solid --color-conflict`).
   - Exact copy cites reason: e.g. `Underpowered slice (N = 15 tasks < 20 threshold; discordant pairs = 9 < 10 threshold). Do not treat point estimates as conclusive.`
6. **Sortable Leaderboard Table** (primary focal table, `--bg-paper`, `1px solid --border-default`, horizontal scroll container on narrow screens):
   - **Exact 12 columns (left-aligned labels, right-aligned monospace numerics):**
     1. `Configuration` (label + strategy + `N` agents badge + subtle series swatch)
     2. `Pass Rate ± 95% CI` (Wilson score interval, e.g. `71.1% [56.6, 82.3]`)
     3. `Fraction` (`32/45`)
     4. `Paired Δ vs Single` (`—` for baseline, signed `pp`)
     5. `Discordant +/−` (`+3 / −6`)
     6. `Exact McNemar p` (`p = 0.508`, plus subtle `mid-p` on title tooltip)
     7. `Speedup` (`0.91×` wall-clock median ratio)
     8. `Token Mult` (`1.94×`)
     9. `Cost / Pass` (`$1.84` or `N/A`)
     10. `Text Conflict %` (non-lockfile-only git conflicts)
     11. `Semantic Break %` (clean merge, verifier failed)
     12. `Pareto Tag` (crisp flat `2px` hairline tag: `multi-dominates`, `trade-off`, `single-dominates`, `tied`, `inconclusive`)
   - Sorting: every numeric column header is a keyboard-focusable `<button>` setting `aria-sort="ascending" | "descending" | "none"` with monochrome Lucide chevron.
   - Row click opens the **Drill-Down** summary (and a companion **Task Matrix** directly below lists all 15 tasks so clicking any task row opens the **Task & Pair Drill-Down Drawer**!).
7. **Precision Custom SVG Chart Grid** (zero chart libraries! Clean editorial figure frames with `Figure 1`, `Figure 2`, `Figure 3` captions):
   - **Figure 1 — Cost Multiplier vs. Pass-Rate Δ (Pareto Scatter):** Full width or 2-col lead. Dashed crosshairs at `x = 1.0×` (same cost) and `y = 0 pp` (tie). Subtle quadrant labels (`Faster/Better & Cheaper`, `Better at Higher Cost`, `Worse at Higher Cost`). Points encode **coupling tag by hue** and **config (`multi-agent-2` circle, `multi-agent-3` diamond)** by marker shape for colorblind redundancy.
   - **Figure 2 — Single vs. Multi Paired Dumbbell / Forest Plot:** One horizontal row per coupling tag + `Overall` summary rule. Shows baseline vs comparator pass rates with `95% Wilson CI` thin whiskers (`1.25px` stroke), connecting line showing direction/magnitude, and right-aligned monospace column with `Δ pp` and `discordant +/−`.
   - **Figure 3 — Failure & Conflict Taxonomy Stacked Bar:** 100% normalized horizontal stacked bars per configuration across **6 mutually exclusive buckets**:
     1. `Clean Pass` (`--color-pass`, solid)
     2. `Semantic Break` (`--color-semantic`, diagonal hatch overlay)
     3. `Git Text Conflict` (`--color-conflict`, crosshatch overlay)
     4. `Manifest/Lockfile Conflict` (`--color-lockfile`, vertical hatch)
     5. `Timeout / Error` (`--color-timeout`, dotted overlay)
     6. `Task Fail` (`--color-fail`, solid muted)
     Inline count/percentage label inside segments ≥ `10%` wide; complete accessible legend below with exact counts.
8. **Task Matrix Table** (below charts): paired task rows (`Task`, `Repo`, `Coupling`, `Single`, `Multi-2`, `Multi-3`, `Speedup`, `Conflicts`). Clicking any row opens the **Task & Pair Drill-Down Drawer**.
9. **Task & Pair Drill-Down Drawer (`640px` right slide-over, `100%` width on mobile):**
   - Header: Task ID, title, repo ID, coupling badge, difficulty, language, close button (`Esc` closes, focus trapped & returned to trigger row).
   - **Side-by-side comparison cards:** Single-agent vs selected Multi-agent config (status badge, verifier exit code, wall-clock duration, `pass@k` vs `pass^k` for `k = 1..3`).
   - **Token & Cost Split Table** (exact canonical fields):
     - `Uncached Input`, `Cache Read`, `Cache Creation`, `Output`, `Reasoning Output` (with explicit note whether `reasoningIncludedInOutput` is `true` or `false`), `Total Cost USD`, `Cost Provenance` (`reported` | `estimated` | `unknown`).
   - **Merge Conflict Breakdown:** Shows `mergeTreeExitCode`, `manifestLockfileOnly` pill, `semanticConflict` notice if triggered, and itemized file list with `ConflictCategory` pill, `[branchA, branchB]`, and sanitized git message.
   - **Reproducibility Footer:** `contentHash` and `manifestHash` SHA-256 values in monospace with one-click copy buttons, `pricingAsOf`, `pricingSha256`, and `crlfWarning` if present.
10. **Methodology, Reproducibility & Limitations View:**
    - Structured prose columns (`max-width: 74ch` for comfortable reading).
    - Fairness modes table (`budget-matched`, `unconstrained`, `oracle-decomposition`).
    - Exact statistical definitions (Wilson score, McNemar exact + mid-p, Pratt Wilcoxon, repo-cluster bootstrap, `pass@k` vs `pass^k`, `underpowered` rule).
    - Conflict taxonomy & `manifestLockfileOnly` / `semanticConflict` definitions.
    - Explicit name disambiguation table & references (`CooperBench arXiv:2601.13295`, `Fagerland et al. 2013`, `Miller arXiv:2411.00640`, `Chen et al. 2021`, `Yao et al. 2024 τ-bench`, `ying1973/SwarmBench arXiv:2608.30661`, `x66ccff/swarmbench arXiv:2505.04364`).
    - Known limitations (small-N warning, non-determinism across external CLIs, client-side estimated Claude Code cost).
11. **Export Actions (`ExportMenu`):**
    - Triggers browser Blob download using the **exact same** `@swarmbench/core` `renderHtmlReport()`, `renderMarkdownReport()`, and serialized JSON against the **currently active dataset / filtered view** (preserving `syntheticNotice` unconditionally so exported synthetic views can never strip their provenance banner!).

---

## 5. Custom SVG Chart Standards

- Every SVG declares explicit `viewBox`, `role="img"`, `aria-labelledby`, `<title>`, and `<desc>`.
- Stroke hierarchy: frame/axis `1px var(--border-default)`, gridlines `1px var(--border-subtle)`, reference crosshairs `1px dashed var(--border-strong)`, data strokes `1.5px–2px`.
- Interactive points/bars are keyboard-focusable (`tabIndex={0}`, `onFocus`, `onBlur`, `onMouseEnter`, `onMouseLeave`) and render a crisp positioned HTML tooltip (`--bg-overlay`, `1px solid var(--border-default)`, `--shadow-tooltip`, `pointer-events: none`, zero `backdrop-filter`).
- Pattern fills (`<pattern>` inside `<defs>`) ensure Stacked Bar charts remain distinguishable when printed in grayscale or viewed with CVD (color vision deficiency).
- Zero text labels under `10.5px` rendered height; truncate long task labels gracefully with full text inside tooltip & `aria-label`.

---

## 6. Accessibility, Responsive Breakpoints & Print

- **Keyboard:** Skip-to-content link, visible `2px solid var(--border-strong)` `:focus-visible` outline with `2px` offset, `Esc` closes drawer/menus, sortable table headers announce `aria-sort`.
- **Motion:** Respect `@media (prefers-reduced-motion: reduce)` (zero transitions). Default drawer transition is crisp `150ms ease-out` transform only.
- **Theme detection:** Respect `prefers-color-scheme` on first visit unless user manually toggled (persisted in `localStorage` inside `try/catch`).
- **Breakpoints:**
  - `>= 1200px`: full `1240px` container, 2-column hero, side-by-side Figure 2 & Figure 3.
  - `768px – 1199px`: fluid padding `20px`, charts stack full width, table scrolls horizontally with sticky first column (`Configuration`).
  - `< 768px`: single-column hero, stacked filters, full-width drawer (`100vw`), horizontal scroll table wrapper with subtle overflow edge rule.
- **Print stylesheet (`@media print`):** Forces light tokens, hides top nav buttons/export menu/filter inputs, expands tables without horizontal clipping, preserves the synthetic banner border and copy, breaks cleanly between figures (`break-inside: avoid`).

---

## 7. Microcopy & Voice Guide

- **Tone:** Neutral, empirical, terse — reads like a benchmark methods paper, never a SaaS landing page.
- **State uncertainty plainly:** Prefer `"Inconclusive under N = 15 (discordant = 9)"` over vague qualifiers.
- **Label gaps honestly:** Prefer `"N/A (pricing unknown)"` or `"N/A (0 resolved)"` over `$0.00` or blank cells.
- **Empty empirical state:** `"No empirical run loaded. Synthetic demo runs are excluded in Empirical Only mode. Load a result.json produced by swarmbench run or switch back to Include Synthetic Demo."`
