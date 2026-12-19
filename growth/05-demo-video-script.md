# `swarmbench` — 30-Second Demo Video Production Package

Target channels: X (silent autoplay), GitHub `README.md` GIF (`< 5 MB`), Hacker News / Reddit comment replies, and Product Hunt gallery.

- **Runtime:** `0:30` exact (6 beats, 16:9 `1920×1080` @ 60 fps master)
- **Theme:** Light mode (`data-theme="light"`, `#f6f8fa` drafting ground, `#ffffff` paper cards, `#fdf6e4` amber provenance banner)
- **Voiceover pacing:** **66 whitespace words / 69 spoken words** (`132–138 wpm` — natural breath room, zero rushing)
- **Dataset shown:** Built-in deterministic synthetic demo suite (`seed 20261219`, 15 tasks, 3 configs, 135 trials, `manifestHash=fb19454d7018`, `contentHash=35718df4b7bf`). **Not empirical measurements.**

---

## 1. Second-by-Second Storyboard Table

| Timecode | Visual Action | Exact Screen / CLI Shot | On-Screen Caption (≤6 words) | Voiceover Line (66 words total) | Audio / SFX Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0:00–0:04` | Cold open on crisp paper-light hero title; gentle cursor settle (no fade-in black). | Browser (`apps/web`, `1280×720` or `1920×1080`, light mode): `TopNav` (`swarmbench v0.1.0`), amber `ProvenanceBanner` reading `SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS. Displaying synthetic paired runs (seed 20261219).`, `HeroSection` heading `Are multiple AI coding agents actually better than one?`, KPIs (`15` Paired Tasks, `4` Repo Clusters, `3` Configs, `71.1%` Baseline Pass), `Figure 0 — Coupling Slice Preview`. | `1 agent vs N agents` | "Are multiple coding agents actually better than one?" *(8 words)* | Faint dry room tone (`-42 dBFS`). No music. Single soft key click at `0:00.2`. |
| `0:04–0:09` | Hard cut to split-free full terminal; commands type at readable speed (or pre-staged macro), printing real stdout instantly. | Monospace terminal running `demo-data`, `compare` (refusal exit `1` omitted or 0.6 s flash), `compare --include-synthetic`, and `report --format all --include-synthetic`. Highlighted lines: `NOTICE: SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS (seed 20261219)`, `multi-agent-2: 64.4%`, `multi-agent-3: 51.1% (single-dominates)`, `Warning: Underpowered comparison`. | `Simulated demo. Compare. Offline reports.` | "Generate the simulated demo suite, render reports, and compare paired runs." *(11 words)* | Soft mechanical keystrokes (low-passed, `-26 dBFS`), subtle terminal enter thump. |
| `0:09–0:15` | Cut back to browser at top of page; hover once over a `Figure 0` dot (`hotspot`), then smooth scroll down to `Configuration Leaderboard`. Persistent corner pill turns on the instant `.provenance-banner` scrolls above the viewport. | `ProvenanceBanner` clearly visible at `0:09.0–0:11.5`. Scroll lands on `FilterBar` + `UnderpoweredNotice` (`N = 15 tasks < 20 threshold; max discordant pairs = 4 < 10 threshold`) + `LeaderboardTable` showing `Single Agent` `71.1% [56.6, 82.3]`, `Multi-Agent (2)` `64.4% [49.8, 76.8]` (`−6.7 pp`, `inconclusive`), `Multi-Agent (3)` `51.1% [37.0, 65.0]` (`−20.0 pp`, `single-dominates`). | `Paired baseline. Explicit synthetic banner.` | "The dashboard flags synthetic data up front and scores every config against baseline." *(13 words)* | Subtle scroll-wheel tick or quiet room tone only. Zero whoosh SFX. |
| `0:15–0:21` | Cursor moves straight to `Coupling` chip row in `FilterBar`, clicks `hotspot` (`#9e2329` swatch). Pause 1.8 s so the drop registers cleanly, then slight cursor underline on `Multi-Agent (2)` row. | `FilterBar` shows `hotspot` pressed (`aria-pressed="true"`). `UnderpoweredNotice` updates to `coupling: hotspot` (`N = 3 tasks < 20 threshold; max discordant pairs = 3 < 10 threshold`). `LeaderboardTable` updates live: `Single Agent` `77.8% [45.3, 93.7]` (`7/9`, `0.0% / 0.0%`), `Multi-Agent (2)` drops to **`33.3% [12.1, 64.6]`** (`3/9`, **`−44.4 pp`**, `0.75×`, `2.58×`, `55.6% / 11.1%`, **`single-dominates`**), `Multi-Agent (3)` drops to `22.2% [6.3, 54.7]` (`2/9`, `−55.6 pp`, `0.67×`, `3.44×`, `66.7% / 11.1%`, `single-dominates`). | `hotspot: N=2 drops to 33.3%` | "Click hotspot. Two agents drop from sixty-four to thirty-three percent; single wins." *(12 words / 14 spoken)* | Crisp single mouse-click transient (`-20 dBFS`) on `hotspot` at `0:15.8`. |
| `0:21–0:26` | Quick smooth scroll to `Paired Task Matrix` (3 rows: `hs-api-router`, `hs-core-index`, `hs-cli-main`). Click `hs-core-index` row; right-hand `TaskDrilldownDrawer` slides open immediately. Hold steady for 3.2 s on `Merge Conflict Breakdown`. | `TaskDrilldownDrawer` header: `hs-core-index — Update core schema barrel, parser switch, and validator dispatch table` (`hotspot`, `repo-core`, `hard`, `typescript`). Trial `0` active: `Single Agent` `PASS` (exit `0`, `2m 48s`, `Sub-agents: 1`) vs `Multi-Agent (2)` `CONF` (exit `N/A`, `3m 36s`, `Sub-agents: 2`). `Merge Conflict Breakdown` displays **`mergeTreeExitCode: 1`**, `src/schema/index.ts`, tag `content`, `sb/demo/hs-core-index/multi-agent-2/t0/w0 ↔ sb/demo/hs-core-index/multi-agent-2/t0/w1`, `CONFLICT (content): Merge conflict in src/schema/index.ts`. | `hs-core-index · mergeTreeExitCode: 1` | "Open the task drawer to inspect the merge-tree exit code one conflict." *(12 words / 13 spoken)* | Single mouse click at `0:21.9`. Quiet room tone during 3.2 s inspection hold. |
| `0:26–0:30` | Tap `Esc` at `0:26.2` (drawer closes cleanly, focus ring returns to `hs-core-index` row). Hard cut at `0:27.0` to clean light-paper end card; hold 3.0 s. | Minimal `#f6f8fa` end card with 4-square `swarmbench` mark, monospace `github.com/vitronium/swarmbench`, `Apache-2.0 · Node >= 22 · Git >= 2.38`, and micro-line: `Not ying1973/SwarmBench (LLM orchestrator) or x66ccff/swarmbench (2D grid dynamics).` | `github.com/vitronium/swarmbench · Apache-2.0` | "Hit Escape. Benchmark your own repo with swarmbench on GitHub." *(10 words)* | Soft `Esc` keycap click at `0:26.2`. Room tone fades out over final `0:29.4–0:30.0`. |

**Verified Voiceover Word Count:**
- Whitespace-delimited words: `8 + 11 + 13 + 12 + 12 + 10` = **66 words** (`132 wpm` across 30.0 s)
- Hyphen-split spoken words (`sixty-four`, `thirty-three`, `merge-tree`): `8 + 11 + 13 + 14 + 13 + 10` = **69 words** (`138 wpm` across 30.0 s)

> [!TIP]
> For a **40-second extended cut** (YouTube / Product Hunt video slot), stay inside `TaskDrilldownDrawer` for 6 extra seconds and click Trial pill `1` to reveal the second failure mode: `SEM`, `mergeTreeExitCode: 0`, `semanticConflict` — `"Clean git merge-tree exit 0, worker branch checks passed independently, post-merge verifier failed."` Keep the 30-second master cut focused strictly on Trial `0` (`mergeTreeExitCode: 1`) so viewers never have to parse two conflict states in 5 seconds.

---

## 2. Exact Rehearsable Terminal Script

> **Provenance Notice (Required On Screen):** Every command below operates on **deterministic synthetic data** generated by `demo-data` (`seed 20261219`). All outputs carry `SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS`. Do **not** present these numbers as real LLM benchmark results.

Prerequisite (run once before recording, off-camera):

```powershell
# PowerShell 5.1+
npm install; npm run build
```

```bash
# bash (macOS / Linux / Git Bash)
npm install && npm run build
```

### Copy-Pasteable Demo Commands (PowerShell 5.1)

No `&&` chaining — safe in Windows PowerShell 5.1:

```powershell
$demoOut = "swarmbench-demo"
node packages/cli/dist/index.js demo-data --out "$demoOut\result.json"
node packages/cli/dist/index.js compare "$demoOut\result.json"
# Expected exit 1: refuses synthetic data unless --include-synthetic is passed
node packages/cli/dist/index.js compare "$demoOut\result.json" --include-synthetic
node packages/cli/dist/index.js report "$demoOut\result.json" --out "$demoOut\reports" --format all --include-synthetic
```

Cleanup after recording:

```powershell
Remove-Item -Recurse -Force "swarmbench-demo"
```

### Copy-Pasteable Demo Commands (bash)

```bash
DEMO_OUT="swarmbench-demo"
node packages/cli/dist/index.js demo-data --out "$DEMO_OUT/result.json"
node packages/cli/dist/index.js compare "$DEMO_OUT/result.json" || true
# Expected exit 1: refuses synthetic data unless --include-synthetic is passed
node packages/cli/dist/index.js compare "$DEMO_OUT/result.json" --include-synthetic
node packages/cli/dist/index.js report "$DEMO_OUT/result.json" --out "$DEMO_OUT/reports" --format all --include-synthetic
```

Cleanup after recording:

```bash
rm -rf swarmbench-demo
```

### Verified Real Output (Captured from `packages/cli/dist/index.js`)

```text
$ node packages/cli/dist/index.js demo-data --out swarmbench-demo/result.json
Wrote synthetic demo suite to .../swarmbench-demo/result.json
  Provenance: synthetic (SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS)
  Seed: 20261219
  Tasks: 15 | Configs: 3 | Trials: 135

$ node packages/cli/dist/index.js compare swarmbench-demo/result.json
error: Refusing to include synthetic data in empirical comparison (swarmbench-demo/result.json).
Synthetic records are simulated demo outputs, not empirical measurements.
Re-run with --include-synthetic to acknowledge and compare them explicitly.
# exit code: 1

$ node packages/cli/dist/index.js compare swarmbench-demo/result.json --include-synthetic
NOTICE: SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS (seed 20261219)
Comparison: swarmbench Synthetic Paired Demo Suite (swarmbench-synthetic-demo)  baseline=single-agent  provenance=synthetic
Tasks: 15  Repos: 4  manifestHash=fb19454d7018  contentHash=35718df4b7bf

Config         Pass (95% Wilson CI)     Delta  Disc +/-  McNemar p  Wilcoxon p  Speedup  Token Mult  Cost Mult      Conflicts  Pareto
-------------  --------------------  --------  --------  ---------  ----------  -------  ----------  ---------  -------------  ----------------
single-agent     71.1% [56.6, 82.3]         —         —          —           —    1.00×       1.00×      1.00×    0.0% / 0.0%  baseline
multi-agent-2    64.4% [49.8, 76.8]   −6.7 pp   +0 / −4  p = 0.125   p = 0.303    1.14×       2.06×      2.07×   17.8% / 8.9%  inconclusive
multi-agent-3    51.1% [37.0, 65.0]  −20.0 pp   +0 / −8  p = 0.008   p = 0.561    0.86×       2.79×      2.81×  24.4% / 13.3%  single-dominates
Conflicts column: Text Conflict % / Semantic Break %
Warning: Underpowered comparison (N < 20 tasks; discordant pairs < 10). Do not treat point estimates as conclusive.

$ node packages/cli/dist/index.js report swarmbench-demo/result.json --out swarmbench-demo/reports --format all --include-synthetic
Generated report bundle in .../swarmbench-demo/reports (manifestHash=fb19454d7018):
  - .../swarmbench-demo/reports/report.html
  - .../swarmbench-demo/reports/report.md
```

**Terminal framing tip:** Use a `120–132` column terminal width so the 11-column `compare` table never wraps mid-row. For the `0:04–0:09` shot, keep the `NOTICE: SIMULATED DEMO DATA` line and the `Config` table cleanly framed; if recording at 1080p, set terminal font size to `20–22 px` (`IBM Plex Mono` / `JetBrains Mono` / `Cascadia Mono`), light background `#f6f8fa` or `#ffffff` matching the dashboard, and zero desktop wallpaper behind the window.

---

## 3. Browser Recording Choreography

Start the static dashboard locally off-camera:

```powershell
npm run dev:web
```

### Pre-Roll Setup Checklist
- Viewport: **`1280×720` @ 100% zoom** (for crisp GIF/compact capture) OR **`1920×1080` @ 125% browser zoom** (recommended for 1080p master so `tabular-nums` remain sharp on mobile feeds).
- Theme: **Light mode** (`data-theme="light"`). Toggle the `TopNav` moon/sun button if OS dark mode activated automatically.
- Browser chrome: Hide bookmarks bar, extensions, tab strip (use app mode or fullscreen window capture), and disable smooth-scroll extensions.
- Initial state: Fresh page load defaults to `includeSynthetic = true`, `couplingFilter = "all"`, and `selectedComparatorId = "multi-agent-2"`.
- **Critical layout note:** In `apps/web/src/styles/app.css`, `.provenance-banner` uses `position: relative` (not `sticky`). When scrolling down to the Leaderboard and Task Matrix, the native amber bar scrolls above the viewport — **enable a persistent amber corner overlay pill in post-production** (see Section 6) so `SIMULATED DEMO DATA` never disappears from view.

### Shot-by-Shot Actions

1. **`0:00–0:04` — Hero & Provenance Banner (Top of page, `scrollY = 0`)**
   - Hold still so viewers immediately read:
     - Amber `ProvenanceBanner`: `SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS. Displaying synthetic paired runs (seed 20261219).`
     - `HeroSection` headline: `Are multiple AI coding agents actually better than one?`
     - KPI strip: `15` Paired Tasks · `4` Repo Clusters · `3` Configs · `71.1%` Baseline Pass
     - Right-hand `Figure 0 — Coupling Slice Preview` scatter (`multi-agent-2 vs single-agent`, `synthetic` tag).
2. **`0:09–0:15` — Hover Preview & Scroll to Leaderboard**
   - Optional 0.8 s hover over the red `hotspot` dot on `Figure 0` (`Pass Δ −44.4 pp`, `Cost mult 2.58×`, `Click to filter`).
   - Smooth scroll down until `FilterBar` sits just beneath sticky `TopNav` (`52px`), keeping `UnderpoweredNotice`, `Configuration Leaderboard`, and all 3 config rows in frame.
   - Verify overall numbers on screen before clicking:
     - `Single Agent` (`N=1`): `71.1% [56.6, 82.3]` · `baseline`
     - `Multi-Agent (2)` (`N=2`): `64.4% [49.8, 76.8]` · `−6.7 pp` · `1.14×` · `2.06×` · `17.8% / 8.9%` · `inconclusive`
     - `Multi-Agent (3)` (`N=3`): `51.1% [37.0, 65.0]` · `−20.0 pp` · `0.86×` · `2.79×` · `24.4% / 13.3%` · `single-dominates`
3. **`0:15–0:21` — Click `hotspot` Filter Chip**
   - Click the `hotspot` button inside `FilterBar` (`Coupling` group, `#9e2329` swatch).
   - **Do not scroll** for 2.0 s — let the viewer watch the table mutate live:
     - `UnderpoweredNotice` updates to `Underpowered slice (coupling: hotspot): N = 3 tasks < 20 threshold; max discordant pairs = 3 < 10 threshold.`
     - `Single Agent`: `77.8% [45.3, 93.7]` · `7/9` · `0.0% / 0.0%` · `baseline`
     - `Multi-Agent (2)`: **`33.3% [12.1, 64.6]`** · `3/9` · **`−44.4 pp`** · `+0 / −3` · `p = 0.250` · `0.75×` · `2.58×` · `55.6% / 11.1%` · **`single-dominates`**
     - `Multi-Agent (3)`: `22.2% [6.3, 54.7]` · `2/9` · `−55.6 pp` · `+0 / −3` · `p = 0.250` · `0.67×` · `3.44×` · `66.7% / 11.1%` · `single-dominates`
4. **`0:21–0:26` — Click `hs-core-index` in Paired Task Matrix**
   - Scroll down directly to `Paired Task Matrix` (shows 3 filtered rows: `hs-api-router`, `hs-core-index`, `hs-cli-main`).
   - Click the `hs-core-index` row (`Update core schema barrel, parser switch, and validator dispatch table`, `repo-core`, `Single Agent` `2/3`, `Multi-Agent (2)` `1/3`, `Multi-Agent (3)` `1/3`).
   - `TaskDrilldownDrawer` slides in from the right (`width: 640px`, `Multi-Agent (2) (N=2)` pre-selected, Trial `0` active).
   - Make sure the drawer scroll position cleanly shows **both** the Trial `0` comparison cards (`PASS` exit `0`, `2m 48s` vs `CONF` exit `N/A`, `3m 36s`) **and** `Merge Conflict Breakdown`:
     - `mergeTreeExitCode: 1`
     - `src/schema/index.ts` (`content`)
     - `sb/demo/hs-core-index/multi-agent-2/t0/w0 ↔ sb/demo/hs-core-index/multi-agent-2/t0/w1`
     - `CONFLICT (content): Merge conflict in src/schema/index.ts`
   - Hold completely still for `3.0+` seconds so silent-autoplay viewers can read the exact conflict tag and path.
5. **`0:26–0:30` — Press `Esc` & End Card**
   - Press `Escape` on the keyboard (`TaskDrilldownDrawer` closes and restores focus ring to `hs-core-index`).
   - Wait `0.6 s`, then cut to the static end card (`0:27–0:30`):
     - `swarmbench` mark + **`github.com/vitronium/swarmbench`**
     - `Apache-2.0 · Offline HTML / Markdown / JUnit / SWE-bench / OTel exports`
     - `Not ying1973/SwarmBench or x66ccff/swarmbench.`

---

## 4. Recording & Export Specs

### Typography & Legibility (Mobile-First)
- **Terminal monospace:** `IBM Plex Mono`, `JetBrains Mono`, or `Cascadia Mono`, **`22 px`** at `1920×1080` (`16–18 px` at `1280×720`), line-height `1.35`, **light background** (`#ffffff` or `#f6f8fa`, ink `#111418`), zero transparency or blur.
- **Browser zoom:** `125%` at `1920×1080` (makes `12px` table cells render at `15px` physical pixels — crisp on a 390 px phone feed!).
- **Cursor:** `1.5×` scale with subtle smoothing (`Screen Studio` default or OBS high-visibility dark cursor); zero neon click rings or confetti.
- **Overlay caption bar:** Bottom-center safe margin (`>= 96 px` from bottom on 16:9 so X/YouTube player scrubbers never cover captions), dark ink `#111418` on crisp paper pill `#ffffff` with `1px solid #c8d1da` (or inverse `#111418` pill with `#ffffff` text), `44 px` semibold `IBM Plex Sans` / `Inter`.

### Capture Settings

| Tool | Recommended Settings |
| :--- | :--- |
| **OBS Studio** | Canvas & Output `1920×1080`, `60 fps`, Color Format `NV12` / Rec. 709, Encoder `x264` or `NVENC`, Rate Control `CQP 16` / `CRF 16`, Keyframe `2 s`, Format `MKV` (remux to `MP4` post-capture), Audio `48 kHz` mono mic (`-16 LUFS` target normalized in post). |
| **Screen Studio** | `16:9` `4K` or `1080p` @ `60 fps`, **disable** aggressive auto-zoom on CLI output (cuts `NOTICE` line!), gentle `1.15×` max zoom on `hotspot` chip & `mergeTreeExitCode: 1` tag only, Cursor Smoothing `Medium`, Background `#f6f8fa` flat paper (no macOS wallpaper), Padding `0–16 px`. |
| **ffmpeg direct capture** | Windows: `gdigrab` · macOS: `avfoundation` · Linux: `x11grab` (`-framerate 60 -video_size 1920x1080 -c:v libx264 -preset ultrafast -crf 14 raw.mkv`). |

### Master 16:9 Export (`1920×1080` @ 60 fps MP4)

```bash
ffmpeg -y -i raw.mkv -t 30 \
  -vf "scale=1920:1080:flags=lanczos,fps=60" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
  -movflags +faststart \
  -c:a aac -b:a 192k -ar 48000 \
  -af "loudnorm=I=-16:TP=-1.5:LRA=7" \
  swarmbench-demo-1080p60.mp4
```

### `< 5 MB` GitHub README GIF (`palettegen` / `paletteuse`)

GitHub renders README media up to ~830–890 px wide, so `960 px` @ `10 fps` is crisp on standard displays and stays well under `5 MB` on flat light-mode UI frames:

```bash
# Pass 1: build optimal 128-color diff palette across the full 30s cut
ffmpeg -y -i swarmbench-demo-1080p60.mp4 \
  -vf "fps=10,scale=960:-1:flags=lanczos,palettegen=max_colors=128:stats_mode=diff" \
  palette.png

# Pass 2: render GIF using Bayer dithering + rectangle diff optimization
ffmpeg -y -i swarmbench-demo-1080p60.mp4 -i palette.png \
  -lavfi "fps=10,scale=960:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle" \
  -loop 0 swarmbench-demo-readme.gif
```

Verify file size (must be `< 5,242,880` bytes):

```powershell
# PowerShell
(Get-Item swarmbench-demo-readme.gif).Length / 1MB
```

```bash
# bash
ls -lh swarmbench-demo-readme.gif
```

**Fallback if GIF exceeds `5 MB`:** Reduce `scale=800:-1`, `fps=8`, and `max_colors=96` (or run `gifsicle -O3 --lossy=35 swarmbench-demo-readme.gif -o swarmbench-demo-readme.min.gif`). Do **not** cut the `0:00–0:04` banner or `0:21–0:26` `mergeTreeExitCode: 1` beat to save bytes.

### Square (`1:1`) & Portrait (`9:16`) Crop Notes

| Format | Dimensions | Safe Framing Rule |
| :--- | :--- | :--- |
| **Square (X / LinkedIn / Product Hunt)** | `1080×1080` | Do **not** blind center-crop `1920×1080` — that slices off the sticky `Configuration` column and the right-hand `TaskDrilldownDrawer`. Instead, place the `16:9` frame scaled to `1080×608` centered on `#f6f8fa` paper, put the persistent `SIMULATED DEMO DATA` bar directly above (`y=110`), and put the 5-word caption in crisp `42 px` type below (`y=820`). |
| **Portrait (Reels / Shorts / X mobile)** | `1080×1920` | Two-band editorial stack on `#f6f8fa`: top bar (`y=160`) carries `SIMULATED DEMO DATA · seed 20261219`; upper stage (`1080×608` or zoomed `1080×860` pan-and-scan between left table & right drawer) holds the active UI; lower band holds the live caption pill (`y=1340`) and subtle `github.com/vitronium/swarmbench` watermark (`y=1520`). Respect top `140 px` and bottom `280 px` platform UI occlusion zones. |

---

## 5. Silent-Autoplay Optimization

X, Reddit, LinkedIn, and GitHub autoplay muted by default. Verify the entire 30-second cut makes 100% sense with **audio completely off**:

- [ ] At `0:00`, the hero headline (`Are multiple AI coding agents actually better than one?`), amber `SIMULATED DEMO DATA` banner, and `1 agent vs N agents` caption establish the thesis instantly without narration.
- [ ] At `0:04`, the terminal outputs show the synthetic guard error + full paired table + `Underpowered comparison` line; the caption reads `Simulated demo. Compare. Offline reports.`
- [ ] At `0:15`, the visual jump on `Multi-Agent (2)` (`64.4%` → `33.3%`, `inconclusive` → `single-dominates`) is echoed word-for-number in the caption `hotspot: N=2 drops to 33.3%`.
- [ ] At `0:21`, `TaskDrilldownDrawer` reveals the literal cause (`mergeTreeExitCode: 1` · `src/schema/index.ts` · `content`) echoed by `hs-core-index · mergeTreeExitCode: 1`.
- [ ] At `0:27`, the end card displays the bare clickable URL text `github.com/vitronium/swarmbench` and `Apache-2.0` license.
- **Recommended poster / thumbnail frame:** `0:23.0` (drawer open showing `hs-core-index`, `CONF`, `mergeTreeExitCode: 1`, `src/schema/index.ts`, **and** the persistent amber `SIMULATED DEMO DATA` pill).

### `.srt` Subtitle Draft (`swarmbench-demo-30s.srt`)

Matches the voiceover (numerals formatted compactly for fast silent reading) while reinforcing `[SIMULATED DEMO DATA]` for muted viewers who upload sidecar captions:

```srt
1
00:00:00,000 --> 00:00:03,800
Are multiple coding agents actually better than one?

2
00:00:04,000 --> 00:00:08,800
Generate the simulated demo suite, render reports,
and compare paired runs. [SIMULATED DEMO DATA]

3
00:00:09,000 --> 00:00:14,800
The dashboard flags synthetic data up front
and scores every config against baseline.

4
00:00:15,000 --> 00:00:20,800
Click hotspot. Two agents drop from 64%
to 33%; single wins.

5
00:00:21,000 --> 00:00:25,800
Open the task drawer to inspect
the merge-tree exit code 1 conflict.

6
00:00:26,000 --> 00:00:29,800
Hit Escape. Benchmark your own repo
with swarmbench on GitHub.
```

Upload the `.srt` file natively on X, YouTube, and LinkedIn (avoid baking double captions over the burned-in 5-word pill — keep the burned-in pill minimalist and use `.srt` for accessibility / screen readers, OR export a clean captionless master when attaching `.srt` directly).

---

## 6. Honesty Check & Pre-Publish Gate

Every frame that shows `data/demo/synthetic-suite.json` or `demo-data` output **must** disclose its provenance honestly:

- [ ] **No cropping of the amber provenance banner:** In `0:00–0:04` and `0:09–0:11`, the full native `ProvenanceBanner` (`#fdf6e4` bg, `#c9922b` border, `#7a4500` ink: `SIMULATED DEMO DATA — NOT EMPIRICAL MEASUREMENTS. Displaying synthetic paired runs (seed 20261219).`) is completely uncropped inside the frame.
- [ ] **Persistent overlay pill during scrolled views:** Because `.provenance-banner` is `position: relative` in `apps/web/src/styles/app.css` and scrolls out of frame above the Leaderboard and Paired Task Matrix, composite a compact non-obscuring amber badge — **`SIMULATED DEMO DATA · seed 20261219`** (`#fdf6e4` fill, `1px solid #c9922b`, `#7a4500` mono text) — pinned top-right (or top-center below `TopNav`) across **`0:04–0:26`** (every terminal frame, every scrolled browser frame, and the `TaskDrilldownDrawer` frame).
- [ ] **No implied empirical results:** Voiceover and captions never claim "real Claude/Codex runs" or "we benchmarked 15 real repos." Both explicitly say **"simulated demo"** / **"synthetic data."**
- [ ] **Underpowered warning left intact:** Do **not** hide, blur, or crop the CLI `Warning: Underpowered comparison` line or the UI `UnderpoweredNotice` strip (`N = 3 tasks < 20 threshold; max discordant pairs = 3 < 10 threshold`).
- [ ] **Exact verified numbers only:** `71.1%` baseline, `64.4%` → `33.3%` (`−44.4 pp`) on `multi-agent-2` in `hotspot`, `mergeTreeExitCode: 1` on `hs-core-index` Trial `0` (`src/schema/index.ts`, `content`). All verified directly against `node packages/cli/dist/index.js demo-data` (`seed 20261219`).
- [ ] **Disambiguation present on end card:** `Not ying1973/SwarmBench or x66ccff/swarmbench.`
