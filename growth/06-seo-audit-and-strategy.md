# SEO Audit & Discovery Strategy — `vitronium/swarmbench`

> **Scope:** Technical SEO, GitHub repository presentation, disambiguation, keyword targeting, and comparative landing pages for `https://github.com/vitronium/swarmbench` and `https://vitronium.github.io/swarmbench/`.
> **Audit date:** 2026-12-19

---

## 1. Before / After Audit

### 1.1 Files Audited Prior to Editing

- `README.md` (125 lines)
- `apps/web/index.html` (22 lines)
- `docs/ARCHITECTURE.md` (Section 1 — Identity, Differentiation & v0.1 Anti-Goals)
- `.github/workflows/pages.yml` (66 lines)
- `apps/web/vite.config.ts` (29 lines)
- `tests/security/security.test.ts` (static security/anti-slop checks on `apps/web/index.html`)

### 1.2 Findings & Changes

| Surface | Before Audit | After Audit |
| :--- | :--- | :--- |
| **`apps/web/index.html` canonical URL** | Missing `<link rel="canonical">`. | Added `<link rel="canonical" href="https://vitronium.github.io/swarmbench/" />` and explicit `<meta name="robots" content="index, follow" />`. |
| **`apps/web/index.html` Open Graph & Twitter Cards** | Missing all `og:*` and `twitter:*` meta tags; links shared on X, Slack, Discord, LinkedIn, or HN lacked a card image and description. | Added full Open Graph (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:type`, `og:image:width: 1280`, `og:image:height: 640`, `og:image:alt`) and `summary_large_image` Twitter Card tags pointing to `https://vitronium.github.io/swarmbench/social/og-preview.png`. |
| **`apps/web/index.html` structured data** | No JSON-LD schema markup. | Added non-executable `<script type="application/ld+json">` using Schema.org `SoftwareSourceCode` with `license`, `codeRepository`, `programmingLanguage`, `runtimePlatform`, `softwareVersion`, `keywords`, `author`, and `disambiguatingDescription`. |
| **`apps/web/index.html` encoding & favicon** | Clean UTF-8 `U+2014` em-dash (`—`), inline SVG favicon, zero CDN fonts, zero `dangerouslySetInnerHTML`. | Preserved cleanly; verified UTF-8 encoding (no `U+FFFD` replacement characters) and compatibility with `tests/security/security.test.ts`. |
| **`apps/web/public/robots.txt`** | Absent (`apps/web/public/` did not exist). | Created `apps/web/public/robots.txt` allowing crawling and declaring `Sitemap: https://vitronium.github.io/swarmbench/sitemap.xml`. |
| **`apps/web/public/sitemap.xml`** | Absent. | Created valid XML sitemap listing only the canonical same-origin URL `https://vitronium.github.io/swarmbench/` (cross-origin GitHub URLs intentionally excluded). |
| **`.github/workflows/pages.yml`** | Builds with `VITE_BASE_PATH: "/swarmbench/"`, copies `schemas/*.schema.json` into `apps/web/dist/schemas/`, deploys `apps/web/dist`. | Unchanged (Vite automatically copies `apps/web/public/**` into `apps/web/dist/`). Note: pages serve once GitHub Pages is enabled in repository Settings (`Source: GitHub Actions`). |
| **`README.md` visuals & scannability** | Accurate text, clean disambiguation, and runnable CLI commands, but zero images, no live dashboard link, no numeric snapshot table, no comparison matrix, and no direct link to task submission templates. | Added `assets/social/github-social-preview.png` hero banner, `assets/social/simpsons-paradox-card.png` chart (both captioned explicitly as synthetic demo data, seed `20261219`), Live Dashboard link (`https://vitronium.github.io/swarmbench/`), Synthetic Demo Snapshot Table (derived directly from `data/demo/synthetic-suite.json`), Comparison Matrix Table linking to `docs/comparisons/vs-*.md`, and concise Contributing / Submit a Task section. Preserved CI/License/Stars badges only, out-of-the-box `node packages/cli/dist/index.js` commands, `--allow-command-adapter` safety warning, anti-goals, and academic references. |
| **`docs/comparisons/`** | Absent; competitors mentioned only briefly in `docs/ARCHITECTURE.md`. | Created four fair, fact-checked comparison pages: `vs-cooperbench.md`, `vs-swebench.md`, `vs-promptfoo.md`, and `vs-terminal-bench.md`. |

### 1.3 Key Structural Strength Observed

- `apps/web/src` uses zero external CDN fonts and zero `backdrop-filter`, producing a fast static bundle with minimal Core Web Vitals overhead.
- Name disambiguation was already well-placed above the fold in `README.md` and `apps/web/index.html`; it is now reinforced in JSON-LD (`disambiguatingDescription`), `og:image:alt`, and README anchor copy.

### 1.4 Known Limitations / Remaining Actions Outside Git

- **GitHub Pages activation:** Must be turned on in repository Settings → Pages → Source: *GitHub Actions* before `https://vitronium.github.io/swarmbench/`, `robots.txt`, `sitemap.xml`, `social/og-preview.png`, and `schemas/*.schema.json` return HTTP 200.
- **GitHub social preview image:** `assets/social/github-social-preview.png` (`1280×640`) must be uploaded manually in repository Settings → General → Social preview.
- **npm package publishing:** Until `@swarmbench/cli` is published on npm, docs intentionally avoid advertising `npx swarmbench` and stick to runnable local builds.
- **SPA route indexing:** The static dashboard currently serves a single canonical route (`/`). If multi-route documentation pages are later added to `apps/web`, expand `sitemap.xml` with same-origin routes only.

---

## 2. Target Keyword Map

### 2.1 High-Intent Problem & Tooling Queries

| Keyword / Query | Searcher Intent | Primary Landing Surface | Priority |
| :--- | :--- | :--- | :--- |
| `multi-agent vs single-agent coding benchmark` | Practitioners deciding whether agent swarms beat one coding agent on shared repos | `README.md`, `apps/web/index.html` (`<title>`, `og:*`, JSON-LD) | P0 |
| `are multiple ai coding agents better than one` | Skeptical engineering leads searching after blog claims / research papers | `README.md` (Thesis), `docs/comparisons/vs-cooperbench.md` | P0 |
| `git worktree merge conflict benchmark` | Engineers testing parallel coding agents using git worktrees | `README.md` (What You Get), `apps/web/index.html` description | P0 |
| `coding agent evaluation cli typescript` | JS/TS teams wanting a local, npm-based eval CLI without Python infrastructure | `README.md` (Quickstart, Architecture), JSON-LD `programmingLanguage` | P1 |
| `semantic merge conflict detection ai agents` | Teams experiencing clean merges that silently fail tests | `README.md`, `docs/comparisons/vs-cooperbench.md` | P1 |
| `coding agent cost pareto analysis` | Engineering managers weighing 2x–3x token bills vs wall-clock speedups | `README.md` (Snapshot Table), `apps/web/index.html` | P1 |
| `mcnemar wilson bootstrap llm eval` | Researchers looking for small-N paired statistical rigor | `README.md` (Methodology Summary), `docs/comparisons/vs-promptfoo.md` | P2 |
| `swebench jsonl exporter typescript` | Teams exporting local agent results into SWE-bench compatible pipelines | `docs/comparisons/vs-swebench.md`, `README.md` | P2 |

### 2.2 Comparison & Evaluation-Alternative Queries

| Keyword / Query | Target Page | Positioning Angle |
| :--- | :--- | :--- |
| `cooperbench alternative` / `swarmbench vs cooperbench` | `docs/comparisons/vs-cooperbench.md` | CooperBench is the curated 652-task Python research benchmark; `swarmbench` is the local TypeScript harness for paired `1 vs N` runs on your own repos with `merge-tree` taxonomy and Pareto reporting. |
| `swe-bench multi-agent` / `swarmbench vs swe-bench` | `docs/comparisons/vs-swebench.md` | SWE-bench grades single-issue patches in Docker on curated datasets; `swarmbench` measures parallel `1 vs N` contention, merge conflicts, and cost/time trade-offs, and exports SWE-bench JSONL. |
| `promptfoo vs coding agent benchmark` | `docs/comparisons/vs-promptfoo.md` | Promptfoo excels at prompt/RAG/LLM evals and red-teaming with flexible assertions; `swarmbench` focuses narrowly on deterministic git-worktree verifier runs and paired `1 vs N` statistics. |
| `terminal-bench harbor vs swarmbench` | `docs/comparisons/vs-terminal-bench.md` | Terminal-Bench & Harbor scale containerized agent benchmarks and RL rollouts across cloud sandboxes; `swarmbench` runs lightweight local git worktree `1 vs N` comparisons with zero container orchestration required. |

### 2.3 Brand & Academic Disambiguation

Searching `"swarmbench"` currently returns two unrelated Python academic repositories:

- `ying1973/SwarmBench` (`arXiv:2608.30661`) — Python general LLM orchestrator benchmark.
- `x66ccff/swarmbench` (`arXiv:2505.04364`) — Python 2D-grid swarm dynamics benchmark.

**Disambiguation strategy:**
1. Keep the explicit disambiguation callout **above the fold** in `README.md`, naming both repositories and arXiv IDs directly so both Google and LLM answer engines distinguish entities accurately.
2. Pair `"swarmbench"` with qualifiers (`"git worktree"`, `"1-agent vs N-agent"`, `"TypeScript"`, `"vitronium/swarmbench"`) in `<title>`, `<meta name="description">`, `og:title`, and `twitter:title`.
3. Declare `disambiguatingDescription` in Schema.org `SoftwareSourceCode` JSON-LD on `apps/web/index.html`.
4. Avoid competing for bare `"swarmbench grid"` or `"swarmbench orchestrator"` terms; target coding-agent + git-worktree intent instead.

---

## 3. Recommended GitHub Repository Metadata

Apply these manually in **GitHub → Settings → General** and the repository **About** sidebar:

### Description (≤ 350 characters)

```text
Paired 1-agent vs N-agent coding benchmarks on real git worktrees (TypeScript CLI + static dashboard). Merge-tree conflict taxonomy, semantic break detection, cache-aware token/cost ledger, Wilson/McNemar/bootstrap stats, and Cost/Time Pareto analysis. Distinct from ying1973/SwarmBench & x66ccff/swarmbench.
```

*(Length: 308 characters — fits under GitHub's 350-character limit and preserves disambiguation.)*

### Website URL

```text
https://vitronium.github.io/swarmbench/
```

### GitHub Topics (12 topics — lowercase, hyphenated)

```text
ai-agents
coding-agents
multi-agent
benchmark
evaluation
git-worktree
merge-conflicts
typescript
cli
pareto-analysis
reproducibility
llm-eval
```

### Social Preview Image

- Upload `assets/social/github-social-preview.png` (`1280×640` PNG) under **Settings → General → Social preview**.
- Keep GitHub Releases descriptions and Discussions pinned posts aligned with the same `"paired 1-agent vs N-agent coding benchmarks on real git worktrees"` phrasing.

---

## 4. Technical SEO & Post-Launch Checklist

### On-Page & Repository (Completed in This PR)

- [x] Canonical URL set to `https://vitronium.github.io/swarmbench/` in `apps/web/index.html`.
- [x] Explicit `<meta name="robots" content="index, follow" />`.
- [x] Complete Open Graph tags (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:type`, `og:image:width`, `og:image:height`, `og:image:alt`).
- [x] Complete Twitter / X Card tags (`summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`).
- [x] Valid non-executable JSON-LD `SoftwareSourceCode` schema (`license`, `codeRepository`, `programmingLanguage`, `runtimePlatform`, `keywords`, `author`, `disambiguatingDescription`).
- [x] Clean UTF-8 em-dash (`U+2014`) in `<title>` and inline SVG favicon preserved.
- [x] `apps/web/public/robots.txt` created and references `https://vitronium.github.io/swarmbench/sitemap.xml`.
- [x] `apps/web/public/sitemap.xml` created with same-origin canonical URL only.
- [x] Descriptive alt text and honest synthetic-data captions on both README visual assets (`assets/social/github-social-preview.png` and `assets/social/simpsons-paradox-card.png`).
- [x] Comparison Matrix Table in `README.md` linking directly to `docs/comparisons/vs-{cooperbench,swebench,promptfoo,terminal-bench}.md`.
- [x] No fabricated star counts, scores, or unverified `npx` instructions.

### Post-Pages Enablement (Manual Owner Steps)

- [ ] Enable GitHub Pages in **Settings → Pages → Source: GitHub Actions**, then trigger `Deploy Pages` workflow on `main`.
- [ ] Verify HTTP 200 on:
  - `https://vitronium.github.io/swarmbench/`
  - `https://vitronium.github.io/swarmbench/robots.txt`
  - `https://vitronium.github.io/swarmbench/sitemap.xml`
  - `https://vitronium.github.io/swarmbench/social/og-preview.png`
  - `https://vitronium.github.io/swarmbench/schemas/result.schema.json`
- [ ] Validate Open Graph / Twitter Card rendering with social debuggers (LinkedIn Post Inspector, X Card Validator / preview, OpenGraph preview tool).
- [ ] Validate JSON-LD `SoftwareSourceCode` markup using the Schema.org Validator or Google Rich Results Test.
- [ ] Verify `vitronium.github.io/swarmbench/` in **Google Search Console** (HTML tag or DNS TXT verification if using a custom domain; for `github.io` prefix property, HTML meta verification tag can be added later) and submit `https://vitronium.github.io/swarmbench/sitemap.xml`.
- [ ] Submit the same sitemap to **Bing Webmaster Tools** (which also feeds DuckDuckGo/Copilot indexing).
- [ ] Upload `assets/social/github-social-preview.png` in **GitHub → Settings → General → Social preview**.
- [ ] Set the GitHub About Description, Website URL, and 12 Topics from Section 3.
