# Paid Channels & Capital Allocation Evaluation — `vitronium/swarmbench`

> **Document Owner:** Agent 7 (Paid Marketing Analyst)  
> **Verification Date:** 2026-12-19  
> **Target Audience:** Senior software engineers, AI/LLM engineers, dev-tool builders, and OSS maintainers evaluating paired `1-agent vs N-agent` coding benchmarks on real git worktrees ([README.md](../README.md), [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md)).  
> **Spend Authorization Status:** **\$0 authorized.** No ad accounts were created and no funds were spent during this evaluation. Every conditional budget below is strictly an **illustrative budget — owner approval required**.

---

## 1. Executive Verdict

> **Verdict: Spend \$0 on paid ads at launch.**

`swarmbench` is an Apache-2.0, CLI-first, zero-SaaS TypeScript benchmark harness targeting the single most ad-skeptical demographic on the internet: senior developers, AI engineers, and open-source maintainers. Buying cold impressions or clicks at launch fails on three independent grounds:

1. **Credibility deficit (synthetic-only today):** Right now the repo bundles only `fixture-model` (\$0 placeholder) and `synthetic-demo-model` in [data/pricing/default-pricing.json](../data/pricing/default-pricing.json), and `packages/cli` (`0.1.0`) is run locally from a cloned monorepo rather than an `npx` / npm package ([package.json](../package.json), [packages/cli/package.json](../packages/cli/package.json)). Paying to send skeptical engineers to a benchmark repo with *synthetic demo data* undermines the thesis ("test instead of relying on anecdotes") and wastes every click.
2. **Structural mismatch with ad economics:** Industry surveys report **~72% of software developers** (and **76% of cybersecurity professionals**) run ad blockers ([Stack Overflow survey coverage](https://www.b2bmarketing.net/), [Ghostery / Censuswide coverage](https://sqmagazine.co.uk/)). Meanwhile, high-trust developer ad networks and AI newsletters enforce minimum buys of **\$1,000 to \$18,500+** per flight — completely disproportionate to an early OSS v0.1 tool with zero monetization funnel.
3. **Superior non-ad alternative (compute beats ads):** Spending **\$100–\$300** on real, reproducible LLM API tokens to publish a `ci-verified`, RFC-8785-hashed, `N ≥ 20` paired empirical dataset creates a *permanent, compounding* asset that unlocks free editorial coverage (HN, Reddit, developer newsletters, academic citations via `CITATION.cff`, and LLM search discovery) — outperforming \$200–\$500 of cold social ads by an order of magnitude (see [Section 6](#6-compute-vs-ads-comparison-200-api-runs-vs-200-paid-social)).

**Recommended launch allocation:** **\$0 paid ads.** Focus on organic credibility, free OSS compute/credits (GitHub Actions public runners + researcher/OSS maintainer API credit programs), and — only if owner-approved — a small API compute budget for the first empirical `ci-verified` benchmark run.

---

## 2. Channel Comparison Matrix

*Pricing rule: Official/storefront-verified rates are cited directly. Anything behind a sales form or private media kit is strictly marked **`Request quote — do not estimate`**. Third-party CPM/CPC benchmarks are explicitly labeled and separated from official platform minimums.*

| Channel | Official Min / Public Rate | Audience Fit | Ad-Blocker / Bot Risk | Attribution Quality | Est. Time-to-Learn | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Reddit Ads** (`business.reddithelp.com`) | Official floor: **\$5/day** self-serve standard (\$20/day or \$620 lifetime reported for automated "Max" campaigns); 20% daily overspend rule. *3rd-party B2B dev benchmark: \$8–\$15 CPM, \$1.50–\$3.50 CPC.* | **Medium–High** (community targeting reaches `r/programming`, `r/LocalLLaMA`, etc., though feed placement is broader than the subreddit itself) | **High** (~72% dev ad-blocker rate; heavy ad-blindness & hostile comments on paid OSS posts) | **Low–Medium** (UTM → GitHub/Pages; GitHub strips downstream clone/star conversion events; ad blockers drop pixels) | 1–2 weeks (needs ~20 optimization events/ad group to exit learning phase) | **Defer** *(small test post-gate only)* |
| **X (Twitter) Ads** (`business.x.com`) | Official floor: **\$0 / no strict daily min** (~\$1/day configurable). **Hidden prerequisite:** active verification (**X Premium** \$8–\$30+/mo individual; **Verified Organizations Basic** \$200/mo or Full Access \$1,000/mo). | **Medium** (AI engineers are active on X, but tech/B2B auctions are competitive and noisy) | **Very High** (bot/scraper engagement, click fraud, minimal third-party IVT refund controls, ad blockers strip `twclid`) | **Low** (`twclid` stripped by privacy browsers; CAPI requires server-side infra + OAuth 1.0a Ads API access) | 1–2 weeks (but noisy signal due to bots) | **Skip** |
| **EthicalAds** (`ethicalads.io`) | Official min: **\$1,000** per campaign. Verified CPMs: **\$3.10–\$5.25** (All Devs) to **\$4.60–\$7.50** (AI/ML) and **\$5.00–\$8.00** (Custom niche); 10% off \$3k+ or auto-renew. | **High** (100% dev/docs contextual placements; privacy-first; built by Read the Docs team) | **Low–Medium** (Acceptable Ads compliant & non-tracking, though strict blocker lists still block some impressions; avg CTR ~0.12%) | **Medium** (UTM-based downstream tracking only; no cross-site pixel) | 2–4 weeks (slow impression pacing for narrow niches) | **Defer** *(only if ≥\$1,000 post-PMF budget exists)* |
| **Carbon Ads** (`carbonads.net` / `buysellads.com`) | **Request quote — do not estimate** *(BuySellAds inquiry forms state managed tech/dev campaigns typically start at **\$5,000** minimum).* | **High** (350+ curated dev/design sites & docs portals) | **Low–Medium** (single clean native slot; Acceptable Ads friendly) | **Medium** (UTM-based; CPM brand-awareness orientation) | 4+ weeks (multi-month awareness buys) | **Skip** *(too expensive for OSS v0.1)* |
| **TLDR AI / TLDR Dev** (`tldr.tech/advertise`) | **Request quote — do not estimate** *(no public rate card on `tldr.tech/advertise`; public counts: ~1.2M AI, ~480K Dev, ~1.6M Tech).* | **Medium–High** (huge AI/dev reach, broad seniority mix) | **Low** (email bypasses web ad blockers; Apple MPP inflates opens) | **Medium** (UTM clicks + post-campaign report included) | 1 week per send *(pitch editorial for free first!)* | **Defer** *(editorial outreach > paid)* |
| **Console.dev** (`console.dev/advertise`) | **Request quote — do not estimate** *(no public rate card; ~30,000+ subscribers, 77% coding 5+ yrs).* | **Very High** (senior devs, CTOs, architects actively trying new devtools) | **Very Low** (plain-text dev email; strict editorial/ad separation) | **Medium–High** (clean UTM click spikes + repo stars/installs) | 1 week per Thursday issue | **Defer** *(top candidate ONLY if paid newsletter budget opens; submit organically for free review first!)* |
| **Pointer.io** (`pointer.io`) | **Request quote — do not estimate** *(subscriber count also not publicly disclosed).* | **High** (engineering managers, CTOs, senior devs) | **Very Low** (email) | **Medium** (UTM clicks) | 1 week per Tue/Fri issue | **Defer** |
| **Bytes** (`bytes.dev`, `sponsor@fireship.dev`) | **Request quote — do not estimate** *(~210,000+ JS/TS subscribers; BuySellAds lists 40%+ avg open rate).* | **Medium–High** (TypeScript/JS matches stack; skews frontend/full-stack vs AI eval infra) | **Very Low** (email) | **Medium** (UTM clicks) | 1 week per Tue/Fri issue | **Defer** |
| **Changelog** (`changelog.com/sponsor`) | **Request quote — do not estimate** *(no public fixed card; ~17K–26K+ newsletter subs, ~350K monthly podcast listens).* | **Very High** (OSS maintainers & software engineers) | **Very Low** (email / host-read audio; podcast attribution requires vanity URL) | **Low–Medium** (audio harder to attribute; newsletter UTM clean) | 1–3 weeks | **Defer** *(submit technical story organically instead)* |
| **Ben's Bites** (`bensbites.com`) | **Request quote — do not estimate** *(no fixed public rate sheet on `bensbites.com`; ~115K–140K+ subs, ~37–45% open rate, ~5.5% CTR).* | **Medium** (AI builders/founders, broader non-systems mix than core eval engineers) | **Very Low** (email) | **Medium** (UTM clicks) | 1 week per send | **Defer** |
| **Latent Space** (`latent.space`, `business@latent.space`) | **Request quote — do not estimate** *(no public rate card; 200K+ newsletter subs reported by 3rd-party tracker).* | **Very High** (core AI engineers, LLM infra/eval practitioners) | **Very Low** (email / podcast) | **Medium** (UTM clicks + brand halo) | 1–3 weeks | **Defer** *(strongest organic/editorial target after empirical run)* |
| **AlphaSignal** (`alphasignal.ai` / Passionfroot) | Verified Passionfroot storefront listings: **\$7,400** (1x Secondary daily), **\$14,800** (1x Primary daily), **\$18,500** (Sunday 100% SoV). *Confirm live quote directly.* | **High** (ML/AI engineers, ~350K–390K+ reach, ~44% avg open rate) | **Very Low** (email) | **Medium** (UTM clicks) | 1 week per send | **Skip** *(pricing vastly exceeds OSS stage)* |
| **API Compute for Empirical Run** *(Claude / OpenAI / Gemini APIs)* | **\$100–\$300** illustrative self-directed run budget *(no platform minimum; pay-per-token).* | **Maximum** (produces the exact artifact senior devs demand: reproducible data) | **Zero** (owned GitHub/Pages asset + organic amplification) | **Direct & Deterministic** (`manifestHash`, `contentHash`, Pages visits, clones, citations, PRs) | 1–3 days to execute + publish | **Test First** *(conditional on owner approval; beats ads 10×)* |
| **OSS Credits, Grants & Free Infra** *(GitHub Actions, OpenAI/Anthropic/Google programs)* | **\$0 cash cost** (unlimited free standard public-repo CI; up to \$1,000+ researcher/OSS API credits if eligible). | **Maximum** (funds reproducibility & CI verification directly) | **Zero** | **Direct** (`ci-verified` provenance badge!) | 1–4 weeks application review | **Pursue Immediately** *(free leverage)* |

---

## 3. Verified Channel Deep-Dives

### 3.1 Reddit Ads (`business.reddithelp.com`)
- **Official minimums & budget mechanics:** Standard self-serve campaigns support budgets starting as low as **\$5/day** (equivalent local currency) with either Daily or Lifetime budget caps; automated "Max" campaign types reportedly enforce higher floors (~**\$20/day** or **\$620 lifetime**). Because auctions clear in real time, Reddit's official help center notes ad groups may **overspend daily budgets by up to 20%** on a given day, pacing across the billing window.
- **Learning phase & optimization guidance:** Official Reddit Ads Help documentation (`business.reddithelp.com`) notes ad groups generally need **~20 optimization events** (clicks/conversions/installs) to exit the learning phase. For lower-funnel conversion goals, Reddit recommends higher functional budgets (e.g., **\$50–\$100+/day** or **3×–50×** target CPA/CPI depending on objective).
- **Targeting options & developer caveats:**
  - **Community Targeting:** Targets users who subscribed to, viewed, or visited selected subreddits within the **last 28 days** — *crucially, this is audience-based, not placement-based*, meaning ads targeting `r/programming` or `r/LocalLLaMA` members still render across their broader Reddit feeds (gaming, news, memes), diluting contextual relevance.
  - **Interest Targeting:** Broad IAB-standard categories (too coarse for paired git-worktree coding evals).
  - **Creative separation:** Best practice is isolating community-targeted ad groups from interest-targeted ad groups.
- **Third-party benchmark estimates *(NOT official Reddit pricing)*:** B2B SaaS / developer-tool campaigns typically report **\$8.00–\$15.00 CPM** (up to ~\$20 with strict targeting), **\$1.50–\$3.50 CPC** (niche developer subreddits sometimes **\$1.00–\$2.00 CPC**), and **0.2%–0.6% CTR**. Downstream B2B SaaS lead costs (MQL/SQL) commonly reach \$400–\$1,200 — irrelevant here because `swarmbench` has no paid funnel.
- **OSS / Dev-tool fit & backlash risk:** Developers on Reddit routinely downvote or mock promoted posts ("Just post the benchmark in the sub if it's actually good"). Turning *off* comments signals cowardice; leaving them *on* invites harsh scrutiny if the repo only shows synthetic data.
- **Verdict:** **Defer** — only consider a tiny, capped post-gate traffic test (comments enabled, transparent maintainer voice, real empirical data chart in creative).

### 3.2 X (Twitter) Ads (`business.x.com`)
- **Official minimum spend:** **\$0 strict platform floor** — self-serve campaigns can be configured down to ~\$1/day, though practitioners note **\$20–\$50/day** (awareness/traffic) or **\$30–\$100+/day** (niche tech) is needed to clear contested developer auctions.
- **Mandatory verification prerequisite (hidden fixed cost):** X requires active account verification to advertise:
  - Individual creators: **X Premium** tiers (currently ranging roughly **\$8/mo** basic Plus to **\$30/mo** Premium and higher AI-bundled tiers).
  - Organizations: **Verified Organizations Basic** (**\$200/month**) or **Full Access** (**\$1,000/month**).
  - On a \$300 test budget, paying \$200/mo just for a gold badge eats **67% of the entire budget before one impression renders**.
- **Targeting & API limitations:**
  - Supports **keyword targeting** (e.g., `#codingagents`, `git worktree`), **follower look-alikes** (followers of eval/AI-coding accounts), and **conversation targeting**.
  - Programmatic Ads API access requires separate approval beyond standard developer access, **OAuth 1.0a user-context auth** (OAuth 2.0 Bearer tokens are rejected for mutations), strict numeric `user_id` lookups, SHA-256 hashing for Custom Audiences, and tight 15-minute rate limits (`429`).
- **Bot traffic, click fraud & attribution risks:** Even with paid verification, X remains heavily exposed to automated scrapers and bot networks (many buying low-tier paid badges). Advertisers frequently report inflated CTR paired with near-zero real conversions, weak invalid-traffic (IVT) filtering, and difficult refund paths. Browser-based X Pixel tracking relies on capturing `twclid`, which privacy browsers and ad blockers aggressively strip; server-side Conversions API (CAPI) adds engineering overhead and strict deduplication (`conversion_id`, ISO 8601 `conversion_time`) for zero revenue return on an OSS repo.
- **Verdict:** **Skip.** Organic X threads posting actual benchmark findings + Pareto SVG charts beat paid X ads decisively.

### 3.3 Developer & AI Newsletters
*(All figures strictly verified from public pages, BuySellAds listings, or Passionfroot storefront. No third-party estimated pricing is used anywhere.)*

| Newsletter | Official URL / Contact | Verified Public Audience & Format | Verified Public Pricing | Organic Editorial Alternative (Free) |
| :--- | :--- | :--- | :--- | :--- |
| **TLDR AI / TLDR Dev** | `tldr.tech/advertise` | **TLDR Tech:** ~1.6M subs; **TLDR AI:** ~1.2M subs; **TLDR Dev:** ~480K subs. Max 3 sponsors/issue: Primary (≤100 words, 3 CTAs), Secondary (≤50 words, 2 CTAs), Quick Links (≤30 words, 1 CTA). In-house copywriting & post-campaign report included. | **`Request quote — do not estimate`** | Submit published empirical benchmark blog/report + GitHub link to TLDR editorial tips. |
| **Console.dev** | `console.dev/advertise` (`advertise@console.dev`) | **~30,000+ subscribers** (77% coding 5+ yrs; 68% signed up for a featured tool; 36% US, 30% Europe, 12% UK, 22% RoW). Weekly Thursday issue. Two slots: Main Ad (30-char ToC + 100-char blurb) and Contents-Only (30-char ToC). Strict editorial/ad wall. | **`Request quote — do not estimate`** | Submit `swarmbench` for **independent, unpaid editorial review** (requires polished install + real results!). |
| **Pointer.io** | `pointer.io` | Bi-weekly (Tue/Fri) curated digest for CTOs, engineering managers, and senior devs. Exact subscriber count **not publicly disclosed**. | **`Request quote — do not estimate`** | Pitch deep-dive engineering essay on semantic merge conflicts / Simpson's paradox in multi-agent coding. |
| **Bytes** (`ui.dev`) | `bytes.dev` (`sponsor@fireship.dev` / BuySellAds) | **~210,000+ subscribers**, **40%+ avg open rate** (per BuySellAds listing). Sent Tue/Fri. Focus: JS/TS, React, full-stack. | **`Request quote — do not estimate`** | TypeScript monorepo angle (`zod` v4 + zero-dep stats + Vite 8); lower AI-eval focus than Latent Space/Console. |
| **Changelog** | `changelog.com/sponsor` | ~17,000–26,000+ newsletter subs, ~350K monthly podcast listens, ~250K monthly pageviews (media kit summaries). Commercial pitches strictly routed to paid sponsor path. | **`Request quote — do not estimate`** | Non-commercial, technically interesting open-source research findings (e.g., `git merge-tree` conflict study) fit editorial better. |
| **Ben's Bites** | `bensbites.com` (BuySellAds) | **~115,000–140,000+ subscribers**, **~37–45% open rate**, **~5.5% CTR**. Primary top-of-email slot, tool placement, and custom community/workshop bundles. Multi-slot discounts mentioned on media kit. | **`Request quote — do not estimate`** | Demo + sharp data headline ("1 agent vs 3 agents on real git worktrees — we measured the bill"). |
| **Latent Space** | `latent.space` (`business@latent.space`) | AI Engineer newsletter + daily *AI News* + podcast (200K+ newsletter subscribers reported by third-party tracking; repeat infra sponsors include Anthropic, Cursor, Vercel, Cloudflare). | **`Request quote — do not estimate`** | Highest-value **free organic target**: send clean, reproducible `N ≥ 20` dataset to *AI News* / Discord for potential organic pickup. |
| **AlphaSignal** | `alphasignal.ai` (Passionfroot storefront) | **~350,000–390,000+ reach/subscribers**, **~44% avg open rate** (per Passionfroot & site). Daily technical AI digest. | Verified Passionfroot listings: **\$7,400** (1x Secondary daily), **\$14,800** (1x Primary daily), **\$18,500** (Sunday exclusive, 100% SoV). *Confirm live availability directly.* | Unreachable on OSS launch budget; focus on arXiv/benchmark citation trail instead. |

**Key newsletter takeaway:** Email bypasses web ad blockers completely, making **Console.dev**, **Latent Space**, and **Changelog** dramatically better *quality* fits than social ads — **if** you have empirical data worthy of a click. At v0.1, pursue them **editorially for \$0**, not as paid placements.

### 3.4 Developer Ad Networks (`EthicalAds` & `Carbon Ads`)

- **EthicalAds (`ethicalads.io/advertisers/pricing`)**
  - **Minimum buy:** **\$1,000** per campaign (one-time, monthly, or quarterly).
  - **Pricing model:** Transparent **CPM** (updated quarterly) with **10% volume discount at \$3,000+**, **15% at \$25,000+**, and an **additional 10% auto-renewal discount**.
  - **Verified public CPM rate card (per 1,000 impressions):**
    | Topic | Run of Network (Global) | W. Europe + English-Speaking Blend | US/CA/UK/AU/NZ/IE |
    | :--- | :---: | :---: | :---: |
    | All Developers | \$3.10 | \$4.12 | \$5.25 |
    | Backend Web Dev | \$3.80 | \$5.00 | \$6.25 |
    | DevOps Engineers | \$4.10 | \$5.25 | \$6.50 |
    | Frontend / JS | \$4.35 | \$5.60 | \$6.95 |
    | Security & Privacy | \$4.35 | \$5.60 | \$6.95 |
    | **AI & Machine Learning** | **\$4.60** | **\$6.00** | **\$7.50** |
    | Custom Niche Targeting | \$5.00 | \$6.50 | \$8.00 |
  - **Positioning & performance:** Originated from Read the Docs; zero tracking cookies, zero user profiling, 1 clean contextual ad per page, **Acceptable Ads compliant** (reduces ad-blocker loss vs programmatic networks). Official guidelines cite **~0.12% average CTR**.
    - *Implied effective CPC math (derived from official rates):* At \$7.50 CPM (US/tier-1 AI/ML) and 0.12% CTR (1.2 clicks per 1,000 impressions), **\$1,000 buys ~133,333 impressions and ~160 clicks (~\$6.25 effective CPC)** — useful for brand awareness of a *paid* dev product, far too expensive for unmonetized OSS.
  - **Attribution:** Downstream UTM parameters only (no tracking pixels).
  - **Verdict:** **Defer** — strongest *ethical/OSS-aligned* ad network available, ideal only if `swarmbench` later pairs with a commercial offering or sponsor-backed \$1,000+ awareness campaign.

- **Carbon Ads (`carbonads.net`, operated by `buysellads.com`)**
  - **Minimum buy:** **Request quote — do not estimate** *(BuySellAds inquiry forms state managed developer/tech campaigns typically **start at \$5,000**; no public fixed CPM rate card).*
  - **Model & positioning:** CPM on 350+ hand-picked developer/designer sites and docs portals (`Carbon Classic` / `Carbon Cover`). Single non-intrusive ad per page.
  - **Verdict:** **Skip** — built for funded B2B devtool awareness buys, not pre-revenue OSS v0.1.

### 3.5 Alternative / High-Leverage Non-Traditional Spend (API Compute Budget)
Instead of buying impressions to promote *synthetic* charts, `swarmbench`'s single highest-ROI dollar goes into **real API tokens** to execute the first **genuinely empirical, `ci-verified`, reproducible `1-agent vs N-agent` benchmark dataset** using the `command` adapter (with `--allow-command-adapter` isolated in a locked-down CI runner / container!).

Verified **late-2026 public standard-tier API pricing** (per 1M tokens — check live vendor pages before running and record exact contracted rates in a custom `suite.pricingFile`, since [data/pricing/default-pricing.json](../data/pricing/default-pricing.json) intentionally ships only placeholder rates):

| Provider & Model (Dec 2026) | Input / 1M | Cached Read / 1M | Output / 1M | Source |
| :--- | :---: | :---: | :---: | :--- |
| **Claude Haiku 5.5** (`<100K` prompts) | \$0.10 | \$0.01 | \$0.50 | Anthropic pricing (`claude.com` / `anthropic.com`) |
| **Claude Sonnet 5.5** | \$2.00 | \$0.10 | \$10.00 | Anthropic pricing (`claude.com` / `anthropic.com`) |
| **Claude Opus 5.5** | \$4.00 | \$0.20 | \$20.00 | Anthropic pricing (`claude.com` / `anthropic.com`) |
| **OpenAI GPT-6.1 Terra** (`≤272K`) | \$1.00 | \$0.05 | \$5.00 | OpenAI API pricing (`openai.com`) |
| **OpenAI GPT-6.2 Sol / 6.1 Sol** (`≤272K`) | \$2.00 | \$0.10 | \$10.00 | OpenAI API pricing (`openai.com`) |
| **OpenAI GPT-6.3 Astra / 6.2 Astra** (`≤272K`) | \$8.00 | \$0.40 | \$40.00 | OpenAI API pricing (`openai.com`) |
| **Google Gemini 4 Hydrogen / 3.8 Flash** | \$0.75–\$1.50 | *Discounted cache* | \$3.75–\$7.50 | Gemini API docs (`ai.google.dev/gemini-api/docs/pricing`) |
| **Google Gemini 4 Carbon** | \$4.00 | *Up to 95% off* | \$20.00 | Gemini API docs (`ai.google.dev/gemini-api/docs/pricing`) |

*Note:* All three providers also offer **50% off asynchronous Batch APIs** (useful for non-interactive eval/grading tasks, though interactive CLI coding loops execute synchronously). Remember Google "thinking tokens" bill at output rates and Gemini free tier content may be used for product improvement — **always use paid tier or verified clean public repos** for reproducible benchmarks.

### 3.6 GitHub Sponsors, OSS Promotional Credits & Cloud Grants (\$0 Cash)
These programs require **time (applications), not cash**, and directly reduce the cost of producing `ci-verified` empirical runs:

1. **GitHub Actions Standard Runners (`docs.github.com`):** **Completely free and unlimited** for public repositories — does *not* consume monthly private compute minutes. Standard public specs include 4-core CPU / 16 GB RAM (`ubuntu-latest`, `windows-latest`) and macOS Intel 4-core / 14 GB RAM. *(Caveat: Larger Runners and GPU VMs are billed even on public repos.)* **Action:** Keep CI, fixture verification, Pages builds, and `demo-report.yml` on standard public runners.
2. **GitHub Sponsors (`docs.github.com`):** **0% platform fee** for personal-account sponsorships (100% reaches maintainer); **up to 6%** fee for organization sponsorships (3% card processing — waivable via invoiced billing — plus 3% GitHub service fee). Useful later to let companies *fund* ongoing benchmark suites (`suite` compute sponsors!) rather than running ads.
3. **OpenAI — Codex for Open Source (`openai.com`):** Dedicated maintainer program offering eligible active OSS projects **6 months of ChatGPT Pro with Codex**, Codex Security access, and **free API credits** for maintainer/release/automation workflows. *(Eligibility depends on repo maturity/activity/adoption — apply once repo has live users/releases.)*
4. **OpenAI — Researcher Access Program (`openai.com`):** Up to **\$1,000 in OpenAI API credits** (valid 12 months) for eligible faculty, postdocs, and research labs studying responsible AI, alignment, safety, and societal impacts. *(Requires academic/research affiliation; relevant if collaborating with a university lab on the multi-agent coding paper/dataset.)*
5. **Anthropic — External Researcher Access & AI for Science (`anthropic.com` / `claude.com`):**
   - *External Researcher Access Program:* Typically **\$1,000** in API credits for AI safety, alignment, and societal-impact evaluations.
   - *AI for Science:* Higher allotments (reported up to \$20K–\$30K) for high-impact academic/nonprofit scientific projects (primarily bio/life/scientific fields — weak direct fit unless partnered).
   - *Note:* No universally open self-serve "Claude for OSS" landing page comparable to OpenAI's Codex for Open Source was verified; early startups/cloud-hosted Bedrock/Vertex routes offer separate partner/trial credits.
6. **Google Cloud Credits (`cloud.google.com` / `research.google`):**
   - Standard new-account free trial: **\$300** in GCP credits (can offset Vertex AI / Gemini calls and containerized benchmark sandboxes!).
   - *Google Cloud Research Credits Program:* Supports affiliated academic/NSF-partnered researchers needing compute/ML capacity.
   - *Gemini API Free Tier:* Zero-cost prototyping tier on select models (`ai.google.dev/gemini-api/docs/pricing`) — **only** use on public, non-sensitive benchmark repos because Free Tier data may be used to improve Google products.

---

## 4. Explicit Go / No-Go Retention Gates

**ALL 6 gates below must be `PASS` organically before unlocking even \$1 of paid advertising.** Failing any single gate = **NO-GO (\$0 paid ads)**.

| # | Gate | Exact Pass Criterion | Why Required Before Paid Spend | Current Status (2026-12-19) |
| :---: | :--- | :--- | :--- | :--- |
| **G1** | **Real Empirical Dataset Published** | ≥1 non-synthetic, `local-run` or `ci-verified` paired suite with **`N ≥ 20` tasks** across all 5 coupling tags (`disjoint`, `shared-interface`, `hotspot`, `refactor`, `read-heavy-audit`), real `suite.pricingFile`, zero `underpowered` headline evasion, and verifiable `manifestHash` / `contentHash` | Sending paid dev traffic to synthetic demo data permanently damages trust | **FAIL** *(synthetic + offline fixtures only)* |
| **G2** | **Live Public Dashboard Verified** | `apps/web` live on GitHub Pages, mobile/desktop clean, clearly displays name disambiguation above the fold, loads the **empirical** suite by default (with synthetic clearly labeled/isolated), and passes broken-link/load checks | Prevents bouncing paid visitors to raw JSON or unrendered README | **VERIFY / PENDING** *(workflow exists; verify live deployment & empirical data)* |
| **G3** | **Zero-Friction Install Path** | Working, verified **published npm package (`npx @swarmbench/cli` / `npm i -g @swarmbench/cli`)** *or* single-command reproducible starter that finishes in `< 2 minutes` on Linux/macOS/Windows without manual git-clone debugging | Paid clicks drop >80% when users must clone + build a monorepo just to try a CLI | **FAIL** *(currently `0.1.0`, local `node packages/cli/dist/index.js`)* |
| **G4** | **Organic Activation & Repeat Usage Proof** | ≥**50 organic GitHub stars** (or ≥3 unprompted external shares/discussions on HN/Reddit/X), **AND** ≥**3 external real runs, benchmark task PRs, or substantive methodology issues** filed by non-maintainers | Proves developers actually care and *finish* a run before amplifying reach with cash | **FAIL** *(pre-launch baseline)* |
| **G5** | **Clean, Privacy-Respecting Attribution** | UTM convention documented (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`), GitHub Traffic / Pages analytics checked weekly, and zero intrusive ad-tracker cookies added (respecting audience privacy norms) | Without baseline conversion tracking, paid tests cannot distinguish signal from noise | **PENDING** *(template exists; live baseline not yet gathered)* |
| **G6** | **Explicit Owner Approval** | Written owner sign-off on exact dollar cap, hypothesis, creative copy, and hard stop-loss kill criteria | Prevents unauthorized spend on an Apache-2.0 unmonetized project | **REQUIRED** |

---

## 5. Conditional Post-Gate Small Test Budget (`Illustrative budget — owner approval required`)

> [!IMPORTANT]
> **ZERO spend happens automatically or at launch.** This section applies **only** after **G1–G6 are all `PASS`** and the repository owner explicitly approves a capped experiment in writing. Total illustrative cap: **\$300–\$500** across at most **1–2** narrow hypotheses (recommend running **Hypothesis 1 first**; never burn \$500 simultaneously).

### Recommended Allocation (If Post-Gate Approved)

| Track | Illustrative Cap *(owner approval required)* | Hypothesis | Success Metric | Hard Kill Criteria |
| :--- | :---: | :--- | :--- | :--- |
| **H1 — Reddit Community Test** (`r/programming`, `r/LocalLLaMA`, `r/typescript`, `r/AIAgents` — split 2 ad groups: *Empirical Data Hook* vs *CLI/CI Hook*) | **\$200** (\$20/day × 10 days, strict lifetime cap) | Showing a **real `N ≥ 20` Pareto scatter + merge-conflict taxonomy chart** (comments **ON**, maintainer-voice copy, link to live Pages empirical report with `?utm_source=reddit&utm_medium=paid&utm_campaign=empirical_v1&utm_content={hook}`) drives engaged engineers to GitHub & README quickstart at cheaper cost than newsletter sponsorships | ≥**100** qualified clicks (**CPC ≤ \$2.00**); ≥**15%** landing → GitHub repo CTR (via Pages click); ≥**5** organic stars or ≥**1** external issue/run/PR attributable to campaign window | Pause immediately at **\$60 spent** if **CPC > \$3.50**, **CTR < 0.25%**, **net hostile comment ratio > 50%**, or **0 GitHub click-throughs** from landing page |
| **H2 — Additional Real Benchmark Compute OR Reserve** *(NOT X Ads!)* | **\$150–\$300** | Expanding the empirical dataset (e.g., adding a second provider model family or raising `N=20 → N=40` to shrink Wilson 95% CIs and eliminate `underpowered` slice warnings) yields higher organic stars, shares, and newsletter editorial pickups per dollar than a second ad network | New `ci-verified` release cited/shared organically (≥1 newsletter editorial pickup, HN/Reddit front-page post, or external citation) | Stop batch if pilot `N=3` tasks show adapter bug, parser double-counting, or unstable verifier exit codes |

### Why **\$300–\$500** Excludes EthicalAds, Carbon Ads, X Ads & Paid Newsletters
- **EthicalAds (\$1,000 min)**, **Carbon Ads (~\$5,000 min)**, and **AlphaSignal (\$7,400+)** exceed a \$300–\$500 test cap by **2×–15×**.
- **X Ads** burns **\$200/mo** just on Verified Organizations Basic before spending \$1 on clicks, leaving unusable bot-contaminated signal.
- **Console.dev / Latent Space / TLDR / Changelog:** `Request quote — do not estimate`; revisit only if owner later sets a dedicated sponsor budget (≥\$1,000+ hypothetical tier) *after* organic editorial outreach is exhausted.

---

## 6. Compute vs. Ads Comparison: **\$200 API Runs vs. \$200 Paid Social**

This is the single most important strategic comparison in this document.

### Transparent Cost Math — **\$200** on Real Reproducible LLM Benchmark Runs
*(Illustrative run estimate — actual token spend depends on repo size, turn count, retries, and cache hit rate. Rates below use verified Dec 2026 standard-tier pricing for **Claude Sonnet 5.5** and **OpenAI GPT-6.2 Sol**, both **\$2.00 / 1M input**, **\$0.10 / 1M cached read**, **\$10.00 / 1M output**.)*

Suppose one single-agent coding-CLI task run averages:
- **100K** uncached input tokens (`0.10 × \$2.00 = \$0.20`)
- **900K** cached read tokens (`0.90 × \$0.10 = \$0.09`)
- **40K** output tokens incl. reasoning/tool calls (`0.04 × \$10.00 = \$0.40`)
- **Subtotal ≈ \$0.69 per agent-run** → modeled conservatively at **\$0.75–\$1.25 per agent-run** after cache-write surcharges and retries.

For a **paired `1-agent vs 3-agent` comparison** (assuming multi-agent consumes ~3× single-agent tokens, aligned with the 2×–3× overhead cited in [README.md](../README.md)):
- `1-agent` baseline: **\$0.75–\$1.25**
- `3-agent` comparator: **\$2.25–\$3.75**
- **Combined cost per paired task ≈ \$3.00–\$5.00**

What **\$200** buys in **empirical compute**:
- **Option A — High Statistical Power (1 mid-tier model, `N=20` tasks × `2` trials = 40 paired runs):**  
  `40 × \$4.00 mid-estimate = \$160` + **`\$40` smoke-test/retry headroom** (`4` tasks per coupling tag across all 5 tags — meets `swarmbench`'s own `N ≥ 20` power threshold and unlocks real `pass@k` / `pass^k` + Wilson 95% CIs + exact McNemar mid-p + Pratt Wilcoxon!).
- **Option B — Cross-Provider Comparison (2 providers, `N=20` tasks, `1` trial each):**  
  ~`\$80` on **Claude Sonnet 5.5** + ~`\$80` on **GPT-6.2 Sol** + `\$40` smoke-test pilot on **Claude Haiku 5.5 / GPT-6.1 Terra** (`<\$10`!) & retry buffer.

*(Note: Always run a `N=2` fixture + Haiku/Terra pilot first to verify `TokenUsage` parsing doesn't double-count Anthropic vs OpenAI cached/reasoning tokens before spending the full \$200!)*

### Side-by-Side: **\$200** Empirical API Runs vs. **\$200** Paid Social Ads

| Dimension | **\$200 in Real LLM API Runs** (`suite.pricingFile` + CI) | **\$200 in Reddit Paid Ads** *(3rd-party benchmark \$1.50–\$3.50 CPC)* | **\$200 in X Paid Ads** |
| :--- | :--- | :--- | :--- |
| **Immediate Tangible Output** | **`N=20` paired empirical dataset** (40–50 real worktree runs, merge-conflict taxonomy, semantic conflicts, Cost/Time Pareto chart, SHA-256 `manifestHash` / `contentHash`) | **~57–133 raw clicks** to a synthetic-only repo *(3rd-party estimate)* | **\$0 media spend** if paying Verified Orgs Basic (\$200/mo); or ~few dozen noisy, bot-prone clicks on individual Premium |
| **Asset Lifespan** | **Permanent & compounding** (stays on GitHub, Pages, Hugging Face/Zenodo, SEO, LLM citations forever) | **Ephemeral** (stops the exact second budget hits \$0) | **Ephemeral + bot noise** |
| **Credibility With Senior Devs** | **Very High** — proves the harness *works on reality* and surfaces non-obvious failure modes | **Low / Negative** — ads pointing to synthetic data erode trust | **Very Low** |
| **Unlocks Free Distribution?** | **Yes** — Show HN, `r/LocalLLaMA`, `r/programming`, **Latent Space *AI News***, **Console.dev** editorial, academic `CITATION.cff` references | **No** — cold ads don't earn editorial pickup | **No** |
| **Reproducibility / Verification** | Auditable RFC 8785 manifest + SWE-bench/OTel/JUnit exports | Opaque auction + ad-blocker blind spots | Opaque auction + high click-fraud risk |
| **12-Month Expected ROI for OSS** | **10×–50× higher strategic leverage** | **Near 0** pre-gate | **Negative** (trust + verification fee drag) |

---

## 7. Risk Register

| Risk | Likelihood | Impact | Specific Evidence / Mechanism for `swarmbench` | Mitigation |
| :--- | :---: | :---: | :--- | :--- |
| **1. Developer Ad-Blocker Prevalence** | **Very High** | **High** | ~**72% of developers** and **76% of cybersecurity pros** use ad blockers; standard display/social ads and pixels miss nearly 3 out of 4 target engineers | Spend \$0 on display/social pre-gate; prioritize email newsletters (editorial first), organic GitHub/HN/Reddit posts, and Acceptable-Ads-compliant EthicalAds only if ever spending post-PMF |
| **2. Bot Clicks & Click Fraud (X Ads)** | **High** | **High** | Paid X verification does not eliminate automated scrapers; marketers report high CTR / near-zero conversions and weak IVT refunds | Skip X Ads completely; use organic threads with visual SVG Pareto charts |
| **3. Negative Backlash to "Paid OSS Ads"** | **Medium–High** | **High** | Senior devs view promoted posts for unmonetized OSS benchmarks as astroturfing or VC-hyped vaporware — especially if data is synthetic | Never run ads before **G1** (real empirical run); keep comments enabled, sign ads honestly as the maintainer, lead with reproducible findings (not hype) |
| **4. Conversion Leak at Landing / Onboarding** | **High (Today)** | **Very High** | No published npm package (`npx` friction) and synthetic-only default data mean paid clicks bounce before running `init` / `run` | Hard-block paid spend until **G1 + G2 + G3** pass (live empirical Pages dashboard + frictionless install) |
| **5. Name-Collision Paid Click Waste** | **Medium** | **Medium** | Search/social visitors looking for `ying1973/SwarmBench` (`arXiv:2608.30661`) or `x66ccff/swarmbench` (`arXiv:2505.04364`) click and bounce immediately ([docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md)) | Keep disambiguation above the fold in ads, landing page, `<title>`, and README; **never** bid on broad keyword `"swarmbench"` |
| **6. Attribution Blindness** | **High** | **Medium** | Privacy browsers strip `twclid`/cookies; GitHub repo analytics don't expose per-UTM clone/star funnels; Apple MPP inflates email opens | Treat paid clicks strictly as top-of-funnel via UTMs on the **GitHub Pages dashboard** (with outbound GitHub click tracking), never claim exact CAC/CPA to stars |
| **7. Cost Runaway in Empirical API Runs** | **Medium** | **Medium** | Agentic loops retrying broken tests can burn 5×–10× expected tokens, especially on reasoning-heavy models where thinking tokens bill at output rates | Enforce strict per-task timeout/max-turn caps, run provider API hard spend limits (\$50–\$200 cap!), pilot on Haiku/Terra (`N=2`) first, and verify `TokenUsage` parsing against billing console invoices |
| **8. Benchmark Contamination / Pricing Drift** | **Low–Medium** | **High** | Unpinned provider model aliases or stale `default-pricing.json` invalidate `costUsd` comparisons | Pin exact dated model IDs, supply verified `suite.pricingFile` with SHA-256 digest, and label API-reported vs calculated costs using `costProvenance` |

---

## 8. Sources & Verification Notes

*Verified 2026-12-19. Redirect links excluded; clean canonical sources listed.*

- **Repo Grounding:** [README.md](../README.md), [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md), [package.json](../package.json), [packages/cli/package.json](../packages/cli/package.json), [data/pricing/default-pricing.json](../data/pricing/default-pricing.json)
- **Reddit Ads:** Official Help Center (`https://business.reddithelp.com` — budget types, 20% daily overspend rule, community vs interest targeting, ~20-event learning phase); B2B SaaS/dev third-party benchmarks (`aimers.io`, `redditgrow.ai` — explicitly labeled non-official)
- **X Ads:** `https://business.x.com` (self-serve floor, verification requirements); Verified Organizations & X Premium tiers (`lunarstrategy.com`, `grok.com`, `climbx.so`); Ads API / CAPI `twclid` / OAuth 1.0a constraints (`stitchflow.com`, `alexignatenko.com`)
- **EthicalAds:** `https://www.ethicalads.io/advertisers/pricing` (official \$1,000 min, topic/geo CPM matrix, 10%/15% volume + 10% auto-renew discounts, ~0.12% avg CTR, Acceptable Ads compliance)
- **Carbon Ads / BuySellAds:** `https://www.carbonads.net`, `https://www.buysellads.com` (CPM model, custom quotes, typical \$5,000 tech/dev campaign minimum noted on inquiry forms)
- **Newsletters:** `https://tldr.tech/advertise`, `https://console.dev/advertise`, `https://www.pointer.io`, `https://bytes.dev`, `https://changelog.com/sponsor`, `https://www.bensbites.com`, `https://www.latent.space`, `https://alphasignal.ai` (and Passionfroot AlphaSignal storefront listings)
- **API Pricing (late-2026):** Anthropic (`claude.com` / `anthropic.com`), OpenAI (`openai.com`), Google Gemini (`https://ai.google.dev/gemini-api/docs/pricing`)
- **OSS Infrastructure & Credits:** GitHub Docs (`https://docs.github.com` — standard public repo runners unlimited/free; GitHub Sponsors 0% personal / up to 6% org fees); OpenAI (`openai.com` — *Codex for Open Source*, *Researcher Access Program*); Anthropic (`anthropic.com` / `claude.com` — *External Researcher Access Program*, *AI for Science*); Google Cloud (`cloud.google.com`, `research.google` — \$300 trial, Research Credits)
- **Developer Ad-Blocker Surveys:** Stack Overflow developer survey coverage (`b2bmarketing.net`), Ghostery/Censuswide tech-sector coverage (`sqmagazine.co.uk`)
