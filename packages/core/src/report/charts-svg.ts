import { CouplingTagValues, type BenchmarkResult, type CouplingTag } from "../schema/index.js";
import { escapeHtml } from "./escape.js";

const COUPLING_COLORS: Record<CouplingTag, string> = {
  disjoint: "var(--coupling-disjoint, #0d6166)",
  "shared-interface": "var(--coupling-shared-interface, #2f5597)",
  hotspot: "var(--coupling-hotspot, #9e2329)",
  refactor: "var(--coupling-refactor, #6b4c1e)",
  "read-heavy-audit": "var(--coupling-read-heavy-audit, #4a5568)",
};

const COUPLING_SHORT: Record<CouplingTag, string> = {
  disjoint: "disjoint",
  "shared-interface": "shared-iface",
  hotspot: "hotspot",
  refactor: "refactor",
  "read-heavy-audit": "read-audit",
};

function fmtSignedPp(delta: number): string {
  const rawPp = delta * 100;
  const pp = Math.abs(rawPp) < 0.05 ? 0 : rawPp;
  const sign = pp > 0 ? "+" : pp < 0 ? "\u2212" : "";
  return `${sign}${Math.abs(pp).toFixed(1)} pp`;
}

/**
 * Figure 1 — Cost Multiplier vs. Pass-Rate Delta Pareto scatter SVG.
 * Uses colorblind-safe hue per coupling tag + marker shape per comparator config.
 */
export function renderParetoSvg(result: BenchmarkResult): string {
  const width = 680;
  const height = 320;
  const pad = { top: 28, right: 140, bottom: 48, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  interface Point {
    x: number;
    y: number;
    coupling: CouplingTag;
    configId: string;
    configIdx: number;
    label: string;
  }

  const comparators = result.configs.filter((c) => c.id !== result.suite.baselineConfigId);
  const points: Point[] = [];
  for (const tag of CouplingTagValues) {
    const slice = result.aggregates.byCoupling[tag];
    if (slice.taskCount === 0) {
      continue;
    }
    comparators.forEach((cfg, idx) => {
      const cmp = slice.comparisonsVsBaseline.find((c) => c.comparatorConfigId === cfg.id);
      if (!cmp || cmp.costMultiplier === null) {
        return;
      }
      points.push({
        x: cmp.costMultiplier,
        y: cmp.passRateDelta * 100,
        coupling: tag,
        configId: cfg.id,
        configIdx: idx,
        label: `${cfg.label} · ${tag}: ${fmtSignedPp(cmp.passRateDelta)}, ${cmp.costMultiplier.toFixed(2)}× cost`,
      });
    });
  }

  const xMin = 0.8;
  const xMax = Math.max(3.6, ...points.map((p) => p.x + 0.25));
  const yMaxAbs = Math.max(40, ...points.map((p) => Math.abs(p.y) + 8));
  const yMin = -yMaxAbs;
  const yMax = yMaxAbs;

  const sx = (v: number): number => pad.left + ((v - xMin) / (xMax - xMin)) * plotW;
  const sy = (v: number): number => pad.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const zeroY = sy(0);
  const oneX = sx(1.0);

  const xTicks = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5].filter((t) => t <= xMax + 0.01);
  const yTicks = [-60, -40, -20, 0, 20, 40, 60].filter((t) => t >= yMin && t <= yMax);

  const gridLines = [
    ...xTicks.map(
      (t) =>
        `<line x1="${sx(t).toFixed(1)}" y1="${pad.top}" x2="${sx(t).toFixed(1)}" y2="${pad.top + plotH}" stroke="var(--border-subtle, #e1e6ec)" stroke-width="1"/>` +
        `<text x="${sx(t).toFixed(1)}" y="${pad.top + plotH + 18}" text-anchor="middle" fill="var(--ink-muted, #57606a)" font-size="11" font-family="var(--font-mono, monospace)">${t.toFixed(1)}×</text>`,
    ),
    ...yTicks.map(
      (t) =>
        `<line x1="${pad.left}" y1="${sy(t).toFixed(1)}" x2="${pad.left + plotW}" y2="${sy(t).toFixed(1)}" stroke="var(--border-subtle, #e1e6ec)" stroke-width="1"/>` +
        `<text x="${pad.left - 8}" y="${(sy(t) + 4).toFixed(1)}" text-anchor="end" fill="var(--ink-muted, #57606a)" font-size="11" font-family="var(--font-mono, monospace)">${t > 0 ? "+" : t < 0 ? "\u2212" : ""}${Math.abs(t)}</text>`,
    ),
  ].join("");

  const shapes = points
    .map((p) => {
      const cx = sx(p.x);
      const cy = sy(p.y);
      const color = COUPLING_COLORS[p.coupling];
      const title = `<title>${escapeHtml(p.label)}</title>`;
      if (p.configIdx === 0) {
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="${color}" stroke="var(--bg-paper, #ffffff)" stroke-width="1.5">${title}</circle>`;
      }
      if (p.configIdx === 1) {
        const d = `M ${cx.toFixed(1)} ${(cy - 6.5).toFixed(1)} L ${(cx + 6.5).toFixed(1)} ${cy.toFixed(1)} L ${cx.toFixed(1)} ${(cy + 6.5).toFixed(1)} L ${(cx - 6.5).toFixed(1)} ${cy.toFixed(1)} Z`;
        return `<path d="${d}" fill="${color}" stroke="var(--bg-paper, #ffffff)" stroke-width="1.5">${title}</path>`;
      }
      const tri = `M ${cx.toFixed(1)} ${(cy - 6.5).toFixed(1)} L ${(cx + 6.5).toFixed(1)} ${(cy + 5.0).toFixed(1)} L ${(cx - 6.5).toFixed(1)} ${(cy + 5.0).toFixed(1)} Z`;
      return `<path d="${tri}" fill="${color}" stroke="var(--bg-paper, #ffffff)" stroke-width="1.5">${title}</path>`;
    })
    .join("");

  const legendCoupling = CouplingTagValues.map((tag, i) => {
    const ly = pad.top + 14 + i * 18;
    return (
      `<rect x="${pad.left + plotW + 16}" y="${ly - 8}" width="9" height="9" rx="1" fill="${COUPLING_COLORS[tag]}"/>` +
      `<text x="${pad.left + plotW + 30}" y="${ly}" fill="var(--ink-secondary, #3d4752)" font-size="11" font-family="var(--font-sans, sans-serif)">${escapeHtml(COUPLING_SHORT[tag])}</text>`
    );
  }).join("");

  const legendShapes = comparators
    .map((cfg, idx) => {
      const ly = pad.top + 128 + idx * 18;
      const lx = pad.left + plotW + 20;
      const mark =
        idx === 0
          ? `<circle cx="${lx}" cy="${ly - 4}" r="4.5" fill="var(--ink-secondary, #3d4752)"/>`
          : idx === 1
            ? `<path d="M ${lx} ${ly - 9} L ${lx + 5} ${ly - 4} L ${lx} ${ly + 1} L ${lx - 5} ${ly - 4} Z" fill="var(--ink-secondary, #3d4752)"/>`
            : `<path d="M ${lx} ${ly - 9} L ${lx + 5} ${ly + 0.5} L ${lx - 5} ${ly + 0.5} Z" fill="var(--ink-secondary, #3d4752)"/>`;
      return `${mark}<text x="${lx + 10}" y="${ly}" fill="var(--ink-secondary, #3d4752)" font-size="11" font-family="var(--font-sans, sans-serif)">${escapeHtml(cfg.label)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-labelledby="pareto-title pareto-desc" style="display:block;max-width:${width}px;">
  <title id="pareto-title">Cost multiplier versus pass-rate delta across coupling slices</title>
  <desc id="pareto-desc">Scatter plot comparing multi-agent configurations against the single-agent baseline. Crosshairs mark 1.0x cost parity and 0 percentage point pass-rate delta.</desc>
  <rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="var(--bg-paper, #ffffff)" stroke="var(--border-default, #c8d1da)" stroke-width="1"/>
  ${gridLines}
  <line x1="${pad.left}" y1="${zeroY.toFixed(1)}" x2="${pad.left + plotW}" y2="${zeroY.toFixed(1)}" stroke="var(--border-strong, #8c97a4)" stroke-width="1" stroke-dasharray="4 3"/>
  <line x1="${oneX.toFixed(1)}" y1="${pad.top}" x2="${oneX.toFixed(1)}" y2="${pad.top + plotH}" stroke="var(--border-strong, #8c97a4)" stroke-width="1" stroke-dasharray="4 3"/>
  <text x="${pad.left + plotW - 6}" y="${pad.top + 14}" text-anchor="end" fill="var(--ink-faint, #6e7781)" font-size="10.5" font-family="var(--font-sans, sans-serif)">Better at higher cost</text>
  <text x="${pad.left + plotW - 6}" y="${pad.top + plotH - 8}" text-anchor="end" fill="var(--ink-faint, #6e7781)" font-size="10.5" font-family="var(--font-sans, sans-serif)">Worse at higher cost</text>
  ${shapes}
  ${legendCoupling}
  ${legendShapes}
  <text x="${pad.left + plotW / 2}" y="${height - 10}" text-anchor="middle" fill="var(--ink-secondary, #3d4752)" font-size="11.5" font-family="var(--font-sans, sans-serif)">Cost Multiplier vs. Single-Agent Baseline (×)</text>
  <text x="16" y="${pad.top + plotH / 2}" text-anchor="middle" fill="var(--ink-secondary, #3d4752)" font-size="11.5" font-family="var(--font-sans, sans-serif)" transform="rotate(-90 16 ${pad.top + plotH / 2})">Pass-Rate Δ (pp)</text>
</svg>`;
}

/**
 * Figure 2 — Paired Dumbbell / Forest Plot comparing baseline vs primary multi-agent config per coupling tag.
 */
export function renderDumbbellSvg(result: BenchmarkResult): string {
  const width = 640;
  const rowH = 38;
  const pad = { top: 34, right: 130, bottom: 42, left: 136 };
  const rows: Array<{ label: string; tag: CouplingTag | "all" }> = [
    ...CouplingTagValues.map((tag) => ({ label: tag, tag })),
    { label: "Overall", tag: "all" as const },
  ];
  const height = pad.top + rows.length * rowH + pad.bottom;
  const plotW = width - pad.left - pad.right;
  const plotH = rows.length * rowH;

  const baseId = result.suite.baselineConfigId;
  const allComparators = result.configs.filter((c) => c.id !== baseId);
  const comparator = allComparators[0];
  const compId = comparator?.id ?? baseId;
  const compLabel = comparator?.label ?? compId;
  const scopeNote =
    allComparators.length > 1
      ? ` (showing primary comparator ${compLabel} of ${allComparators.length})`
      : "";

  const sx = (p: number): number => pad.left + Math.min(1, Math.max(0, p)) * plotW;

  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const grid = ticks
    .map(
      (t) =>
        `<line x1="${sx(t).toFixed(1)}" y1="${pad.top}" x2="${sx(t).toFixed(1)}" y2="${pad.top + plotH}" stroke="var(--border-subtle, #e1e6ec)" stroke-width="1"/>` +
        `<text x="${sx(t).toFixed(1)}" y="${pad.top + plotH + 18}" text-anchor="middle" fill="var(--ink-muted, #57606a)" font-size="11" font-family="var(--font-mono, monospace)">${Math.round(t * 100)}%</text>`,
    )
    .join("");

  const rowMarkup = rows
    .map((row, i) => {
      const cy = pad.top + i * rowH + rowH / 2;
      const byConfig =
        row.tag === "all"
          ? result.aggregates.byConfig
          : result.aggregates.byCoupling[row.tag].byConfig;
      const baseAgg = byConfig.find((c) => c.configId === baseId);
      const compAgg = byConfig.find((c) => c.configId === compId);
      const bp = baseAgg?.passRate;
      const cp = compAgg?.passRate;
      const divider =
        row.tag === "all"
          ? `<line x1="${pad.left}" y1="${pad.top + i * rowH}" x2="${width - 12}" y2="${pad.top + i * rowH}" stroke="var(--border-strong, #8c97a4)" stroke-width="1"/>`
          : "";
      const labelWeight = row.tag === "all" ? "600" : "400";
      let data = "";
      let deltaText = "—";
      if (bp && cp) {
        const bx = sx(bp.estimate);
        const cx = sx(cp.estimate);
        const connColor =
          cp.estimate >= bp.estimate
            ? "var(--color-pass, #145c39)"
            : "var(--color-fail, #9e2329)";
        data =
          `<line x1="${sx(bp.lower).toFixed(1)}" y1="${(cy - 6).toFixed(1)}" x2="${sx(bp.upper).toFixed(1)}" y2="${(cy - 6).toFixed(1)}" stroke="var(--series-single, #334155)" stroke-width="1.25" opacity="0.65"/>` +
          `<line x1="${sx(cp.lower).toFixed(1)}" y1="${(cy + 6).toFixed(1)}" x2="${sx(cp.upper).toFixed(1)}" y2="${(cy + 6).toFixed(1)}" stroke="var(--series-multi-2, #0d6166)" stroke-width="1.25" opacity="0.65"/>` +
          `<line x1="${bx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${connColor}" stroke-width="2"/>` +
          `<circle cx="${bx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="var(--series-single, #334155)"><title>${escapeHtml(row.label)} baseline: ${(bp.estimate * 100).toFixed(1)}%</title></circle>` +
          `<rect x="${(cx - 4.5).toFixed(1)}" y="${(cy - 4.5).toFixed(1)}" width="9" height="9" fill="var(--series-multi-2, #0d6166)"><title>${escapeHtml(row.label)} ${escapeHtml(comparator?.label ?? compId)}: ${(cp.estimate * 100).toFixed(1)}%</title></rect>`;
        deltaText = fmtSignedPp(cp.estimate - bp.estimate);
      }
      return `${divider}<text x="${pad.left - 10}" y="${(cy + 4).toFixed(1)}" text-anchor="end" fill="var(--ink-primary, #111418)" font-size="11.5" font-weight="${labelWeight}" font-family="var(--font-sans, sans-serif)">${escapeHtml(row.label)}</text>${data}<text x="${pad.left + plotW + 14}" y="${(cy + 4).toFixed(1)}" fill="var(--ink-secondary, #3d4752)" font-size="11" font-family="var(--font-mono, monospace)">${escapeHtml(deltaText)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-labelledby="dumbbell-title dumbbell-desc" style="display:block;max-width:${width}px;">
  <title id="dumbbell-title">Single versus ${escapeHtml(compLabel)} pass rate by coupling class</title>
  <desc id="dumbbell-desc">Paired dumbbell plot with 95 percent Wilson confidence interval whiskers comparing baseline and ${escapeHtml(compLabel)}${escapeHtml(scopeNote)}.</desc>
  <circle cx="${pad.left + 4}" cy="14" r="4" fill="var(--series-single, #334155)"/>
  <text x="${pad.left + 13}" y="18" fill="var(--ink-secondary, #3d4752)" font-size="11" font-family="var(--font-sans, sans-serif)">Baseline (95% Wilson CI)</text>
  <rect x="${pad.left + 170}" y="10" width="8" height="8" fill="var(--series-multi-2, #0d6166)"/>
  <text x="${pad.left + 183}" y="18" fill="var(--ink-secondary, #3d4752)" font-size="11" font-family="var(--font-sans, sans-serif)">${escapeHtml(comparator?.label ?? compId)}</text>
  <text x="${pad.left + plotW + 14}" y="18" fill="var(--ink-muted, #57606a)" font-size="10.5" font-weight="600" font-family="var(--font-sans, sans-serif)">Δ vs. Single</text>
  <rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="var(--bg-paper, #ffffff)" stroke="var(--border-default, #c8d1da)" stroke-width="1"/>
  ${grid}
  ${rowMarkup}
  <text x="${pad.left + plotW / 2}" y="${height - 8}" text-anchor="middle" fill="var(--ink-secondary, #3d4752)" font-size="11.5" font-family="var(--font-sans, sans-serif)">Trial Pass Rate (%)</text>
</svg>`;
}

/**
 * Figure 3 — 100% normalized Failure & Conflict Taxonomy Stacked Bar SVG
 * with grayscale-distinct `<pattern>` hatches for CVD / print accessibility.
 */
export function renderConflictStackedSvg(result: BenchmarkResult): string {
  const width = 640;
  const barH = 30;
  const rowGap = 18;
  const pad = { top: 20, right: 20, bottom: 72, left: 136 };
  const configs = result.aggregates.byConfig;
  const plotW = width - pad.left - pad.right;
  const plotH = configs.length * barH + Math.max(0, configs.length - 1) * rowGap;
  const height = pad.top + plotH + pad.bottom;

  const defs = `<defs>
    <pattern id="pat-semantic" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill="var(--color-semantic, #7d1d34)"/>
      <line x1="0" y1="0" x2="0" y2="6" stroke="var(--bg-paper, #ffffff)" stroke-width="1.4" opacity="0.45"/>
    </pattern>
    <pattern id="pat-conflict" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="var(--color-conflict, #8f4700)"/>
      <path d="M 0 0 L 6 6 M 6 0 L 0 6" stroke="var(--bg-paper, #ffffff)" stroke-width="0.9" opacity="0.42"/>
    </pattern>
    <pattern id="pat-lockfile" width="5" height="5" patternUnits="userSpaceOnUse">
      <rect width="5" height="5" fill="var(--color-lockfile, #4a5568)"/>
      <line x1="0" y1="0" x2="0" y2="5" stroke="var(--bg-paper, #ffffff)" stroke-width="1.2" opacity="0.4"/>
    </pattern>
    <pattern id="pat-timeout" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="var(--color-timeout, #6b4c1e)"/>
      <circle cx="3" cy="3" r="1.1" fill="var(--bg-paper, #ffffff)" opacity="0.5"/>
    </pattern>
  </defs>`;

  const buckets = [
    { key: "pass", label: "Clean Pass", fill: "var(--color-pass, #145c39)" },
    { key: "semantic", label: "Semantic Break", fill: "url(#pat-semantic)" },
    { key: "conflict", label: "Git Text Conflict", fill: "url(#pat-conflict)" },
    { key: "lockfile", label: "Lockfile Conflict", fill: "url(#pat-lockfile)" },
    { key: "timeout", label: "Timeout / Error", fill: "url(#pat-timeout)" },
    { key: "fail", label: "Task Fail", fill: "var(--color-fail, #9e2329)" },
  ] as const;

  const bars = configs
    .map((cfg, rowIdx) => {
      const y = pad.top + rowIdx * (barH + rowGap);
      const trials = result.trials.filter((t) => t.configId === cfg.configId);
      const counts = {
        pass: 0,
        semantic: 0,
        conflict: 0,
        lockfile: 0,
        timeout: 0,
        fail: 0,
      };
      for (const t of trials) {
        if (t.status === "pass") {
          counts.pass += 1;
        } else if (t.status === "semantic-conflict") {
          counts.semantic += 1;
        } else if (t.status === "conflict") {
          if (t.conflict?.manifestLockfileOnly) {
            counts.lockfile += 1;
          } else {
            counts.conflict += 1;
          }
        } else if (t.status === "timeout" || t.status === "error") {
          counts.timeout += 1;
        } else {
          counts.fail += 1;
        }
      }
      const total = trials.length;
      let cursorX = pad.left;
      const segments = buckets
        .map((b) => {
          const count = counts[b.key];
          if (count === 0 || total === 0) {
            return "";
          }
          const frac = count / total;
          const segW = frac * plotW;
          const label =
            frac >= 0.1
              ? `<text x="${(cursorX + segW / 2).toFixed(1)}" y="${(y + barH / 2 + 4).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="600" font-family="var(--font-mono, monospace)">${Math.round(frac * 100)}%</text>`
              : "";
          const rect = `<rect x="${cursorX.toFixed(1)}" y="${y}" width="${segW.toFixed(1)}" height="${barH}" fill="${b.fill}" stroke="var(--bg-paper, #ffffff)" stroke-width="0.75"><title>${escapeHtml(cfg.label)} · ${b.label}: ${count}/${total} (${(frac * 100).toFixed(1)}%)</title></rect>${label}`;
          cursorX += segW;
          return rect;
        })
        .join("");

      return `<text x="${pad.left - 10}" y="${(y + barH / 2 + 4).toFixed(1)}" text-anchor="end" fill="var(--ink-primary, #111418)" font-size="11.5" font-family="var(--font-sans, sans-serif)">${escapeHtml(cfg.label)}</text>${segments}`;
    })
    .join("");

  const legend = buckets
    .map((b, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const lx = pad.left + col * 162;
      const ly = pad.top + plotH + 26 + row * 20;
      return `<rect x="${lx}" y="${ly - 9}" width="11" height="11" rx="1" fill="${b.fill}" stroke="var(--border-default, #c8d1da)" stroke-width="0.5"/><text x="${lx + 16}" y="${ly}" fill="var(--ink-secondary, #3d4752)" font-size="11" font-family="var(--font-sans, sans-serif)">${escapeHtml(b.label)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-labelledby="stack-title stack-desc" style="display:block;max-width:${width}px;">
  <title id="stack-title">Outcome and conflict taxonomy by configuration</title>
  <desc id="stack-desc">100 percent normalized horizontal stacked bar chart showing clean pass, semantic break, git text conflict, lockfile conflict, timeout or error, and task fail counts.</desc>
  ${defs}
  <rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="var(--bg-subtle, #f0f3f6)" stroke="var(--border-default, #c8d1da)" stroke-width="1"/>
  ${bars}
  ${legend}
</svg>`;
}
