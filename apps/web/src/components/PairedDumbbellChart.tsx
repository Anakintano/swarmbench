import { useState } from "react";
import type { CouplingTag, SuiteAggregateStats } from "@swarmbench/core";
import { formatDeltaPp, formatDeltaSignedInt, formatPct } from "../utils/format";
import { COUPLING_META, COUPLING_ORDER } from "../utils/labels";

interface PairedDumbbellChartProps {
  aggregates: SuiteAggregateStats;
  baselineConfigId: string;
  comparatorConfigId: string | null;
  activeCoupling: CouplingTag | "all";
}

interface DumbbellRow {
  id: string;
  label: string;
  isOverall: boolean;
  baseEst: number;
  baseLo: number;
  baseHi: number;
  compEst: number;
  compLo: number;
  compHi: number;
  delta: number;
  singleOnly: number;
  multiOnly: number;
}

export function PairedDumbbellChart({
  aggregates,
  baselineConfigId,
  comparatorConfigId,
  activeCoupling,
}: PairedDumbbellChartProps) {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const effectiveCompId =
    comparatorConfigId && comparatorConfigId !== baselineConfigId
      ? comparatorConfigId
      : aggregates.comparisonsVsBaseline[0]?.comparatorConfigId ?? null;

  const rows: DumbbellRow[] = [];

  if (effectiveCompId) {
    for (const tag of COUPLING_ORDER) {
      if (activeCoupling !== "all" && tag !== activeCoupling) continue;
      const slice = aggregates.byCoupling[tag];
      const baseCfg = slice.byConfig.find((c) => c.configId === baselineConfigId);
      const compCfg = slice.byConfig.find((c) => c.configId === effectiveCompId);
      const comp = slice.comparisonsVsBaseline.find((c) => c.comparatorConfigId === effectiveCompId);
      if (!baseCfg?.passRate || !compCfg?.passRate || !comp) continue;
      rows.push({
        id: tag,
        label: COUPLING_META[tag].shortLabel,
        isOverall: false,
        baseEst: baseCfg.passRate.estimate,
        baseLo: baseCfg.passRate.lower,
        baseHi: baseCfg.passRate.upper,
        compEst: compCfg.passRate.estimate,
        compLo: compCfg.passRate.lower,
        compHi: compCfg.passRate.upper,
        delta: comp.passRateDelta,
        singleOnly: comp.mcnemar.singleOnlyPass,
        multiOnly: comp.mcnemar.multiOnlyPass,
      });
    }

    const baseAll = aggregates.byConfig.find((c) => c.configId === baselineConfigId);
    const compAll = aggregates.byConfig.find((c) => c.configId === effectiveCompId);
    const overallComp = aggregates.comparisonsVsBaseline.find(
      (c) => c.comparatorConfigId === effectiveCompId,
    );
    if (baseAll?.passRate && compAll?.passRate && overallComp) {
      rows.push({
        id: "overall",
        label: "Overall",
        isOverall: true,
        baseEst: baseAll.passRate.estimate,
        baseLo: baseAll.passRate.lower,
        baseHi: baseAll.passRate.upper,
        compEst: compAll.passRate.estimate,
        compLo: compAll.passRate.lower,
        compHi: compAll.passRate.upper,
        delta: overallComp.passRateDelta,
        singleOnly: overallComp.mcnemar.singleOnlyPass,
        multiOnly: overallComp.mcnemar.multiOnlyPass,
      });
    }
  }

  const rowH = 38;
  const pad = { top: 20, right: 122, bottom: 32, left: 96 };
  const W = 560;
  const H = pad.top + pad.bottom + Math.max(1, rows.length) * rowH;
  const plotW = W - pad.left - pad.right;
  const xScale = (v: number) => pad.left + Math.max(0, Math.min(1, v)) * plotW;

  const compLabel =
    aggregates.byConfig.find((c) => c.configId === effectiveCompId)?.label ?? effectiveCompId ?? "Comparator";
  const compColor =
    (aggregates.byConfig.find((c) => c.configId === effectiveCompId)?.agentCount ?? 2) >= 3
      ? "var(--series-multi-3)"
      : "var(--series-multi-2)";

  const hovered = hoveredRow ? rows.find((r) => r.id === hoveredRow) ?? null : null;

  return (
    <figure className="figure-card" style={{ margin: 0 }}>
      <div className="figure-header">
        <div>
          <h3 className="figure-title">Figure 2 — Single vs. Multi Paired Dumbbell</h3>
          <p className="figure-subtitle">
            Pass rate with 95% Wilson CI whiskers: {baselineConfigId} vs {compLabel}.
          </p>
        </div>
      </div>

      <div className="figure-body">
        {rows.length === 0 ? (
          <div style={{ padding: "36px 12px", textAlign: "center", color: "var(--ink-muted)", fontSize: 13 }}>
            No paired configuration comparison available.
          </div>
        ) : (
          <div style={{ position: "relative" }}>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="svg-chart"
              role="img"
              aria-labelledby="fig2-title fig2-desc"
            >
              <title id="fig2-title">Figure 2 paired dumbbell plot</title>
              <desc id="fig2-desc">
                Horizontal dumbbell plot comparing baseline single-agent and selected multi-agent pass rates with 95% Wilson score intervals by coupling slice.
              </desc>

              {/* Vertical grid ticks */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <g key={t}>
                  <line
                    x1={xScale(t)}
                    x2={xScale(t)}
                    y1={pad.top}
                    y2={H - pad.bottom}
                    stroke="var(--border-subtle)"
                    strokeWidth={1}
                  />
                  <text
                    x={xScale(t)}
                    y={H - pad.bottom + 16}
                    textAnchor="middle"
                    fill="var(--ink-muted)"
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                  >
                    {Math.round(t * 100)}%
                  </text>
                </g>
              ))}

              {/* Column headers right */}
              <text
                x={W - 64}
                y={pad.top - 6}
                textAnchor="end"
                fill="var(--ink-muted)"
                fontSize="10.5"
                fontWeight="600"
              >
                Δ pp
              </text>
              <text
                x={W - 4}
                y={pad.top - 6}
                textAnchor="end"
                fill="var(--ink-muted)"
                fontSize="10.5"
                fontWeight="600"
              >
                +/−
              </text>

              {rows.map((r, i) => {
                const cy = pad.top + i * rowH + rowH / 2;
                const isActive = hoveredRow === r.id;
                const deltaColor =
                  r.delta > 0.005
                    ? "var(--color-pass)"
                    : r.delta < -0.005
                      ? "var(--color-fail)"
                      : "var(--ink-muted)";

                return (
                  <g
                    key={r.id}
                    className="chart-point"
                    tabIndex={0}
                    role="group"
                    aria-label={`${r.label}: baseline ${formatPct(r.baseEst)}, comparator ${formatPct(r.compEst)}, delta ${formatDeltaPp(r.delta)}`}
                    onMouseEnter={() => setHoveredRow(r.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    onFocus={() => setHoveredRow(r.id)}
                    onBlur={() => setHoveredRow(null)}
                  >
                    {r.isOverall && (
                      <line
                        x1={0}
                        x2={W}
                        y1={cy - rowH / 2}
                        y2={cy - rowH / 2}
                        stroke="var(--border-default)"
                        strokeWidth={1}
                      />
                    )}
                    {isActive && (
                      <rect
                        x={0}
                        y={cy - rowH / 2 + 2}
                        width={W}
                        height={rowH - 4}
                        fill="var(--bg-subtle)"
                      />
                    )}

                    {/* Row label */}
                    <text
                      x={pad.left - 10}
                      y={cy + 3.5}
                      textAnchor="end"
                      fill={r.isOverall ? "var(--ink-primary)" : "var(--ink-secondary)"}
                      fontSize="11.5"
                      fontWeight={r.isOverall ? "600" : "400"}
                    >
                      {r.label}
                    </text>

                    {/* Baseline CI whisker */}
                    <line
                      x1={xScale(r.baseLo)}
                      x2={xScale(r.baseHi)}
                      y1={cy - 4}
                      y2={cy - 4}
                      stroke="var(--series-single)"
                      strokeWidth={1.25}
                      strokeOpacity={0.6}
                    />
                    {/* Comparator CI whisker */}
                    <line
                      x1={xScale(r.compLo)}
                      x2={xScale(r.compHi)}
                      y1={cy + 4}
                      y2={cy + 4}
                      stroke={compColor}
                      strokeWidth={1.25}
                      strokeOpacity={0.6}
                    />

                    {/* Connecting delta segment */}
                    <line
                      x1={xScale(r.baseEst)}
                      x2={xScale(r.compEst)}
                      y1={cy}
                      y2={cy}
                      stroke={deltaColor}
                      strokeWidth={2}
                    />

                    {/* Dots */}
                    <circle
                      cx={xScale(r.baseEst)}
                      cy={cy}
                      r={4.5}
                      fill="var(--series-single)"
                      stroke="var(--bg-paper)"
                      strokeWidth={1.25}
                    />
                    <circle
                      cx={xScale(r.compEst)}
                      cy={cy}
                      r={4.5}
                      fill={compColor}
                      stroke="var(--bg-paper)"
                      strokeWidth={1.25}
                    />

                    {/* Right-aligned monospace summary */}
                    <text
                      x={W - 64}
                      y={cy + 3.5}
                      textAnchor="end"
                      fill={deltaColor}
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                      fontWeight="600"
                    >
                      {formatDeltaPp(r.delta)}
                    </text>
                    <text
                      x={W - 4}
                      y={cy + 3.5}
                      textAnchor="end"
                      fill="var(--ink-muted)"
                      fontSize="10.5"
                      fontFamily="var(--font-mono)"
                    >
                      {formatDeltaSignedInt(r.singleOnly, r.multiOnly)}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hovered && (
              <div className="chart-tooltip" style={{ top: 8, left: 12 }} role="status" aria-live="polite">
                <div className="chart-tooltip-title">{hovered.label}</div>
                <div className="chart-tooltip-row">
                  <span>Single</span>
                  <span>
                    {formatPct(hovered.baseEst)} [{(hovered.baseLo * 100).toFixed(1)},{" "}
                    {(hovered.baseHi * 100).toFixed(1)}]
                  </span>
                </div>
                <div className="chart-tooltip-row">
                  <span>{compLabel}</span>
                  <span>
                    {formatPct(hovered.compEst)} [{(hovered.compLo * 100).toFixed(1)},{" "}
                    {(hovered.compHi * 100).toFixed(1)}]
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="chart-legend" aria-label="Dumbbell legend">
          <span className="legend-item">
            <span
              className="swatch"
              style={{ backgroundColor: "var(--series-single)" }}
              aria-hidden="true"
            />
            <span>{baselineConfigId}</span>
          </span>
          <span className="legend-item">
            <span className="swatch" style={{ backgroundColor: compColor }} aria-hidden="true" />
            <span>{compLabel}</span>
          </span>
          <span className="legend-item" style={{ marginLeft: "auto", color: "var(--ink-muted)" }}>
            Thin lines: 95% Wilson CI
          </span>
        </div>
      </div>
    </figure>
  );
}
