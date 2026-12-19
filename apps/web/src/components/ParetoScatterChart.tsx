import { useState } from "react";
import type {
  ConfigAggregateStats,
  CouplingTag,
  PairedComparisonStats,
  SuiteAggregateStats,
} from "@swarmbench/core";
import {
  computeNiceTicks,
  formatAxisMultiplier,
  formatDeltaPp,
  formatDeltaSignedInt,
  formatMultiplier,
} from "../utils/format";
import { COUPLING_META, COUPLING_ORDER } from "../utils/labels";

interface ParetoScatterChartProps {
  aggregates: SuiteAggregateStats;
  configs: ConfigAggregateStats[];
  baselineConfigId: string;
  activeCoupling: CouplingTag | "all";
  selectedConfigId: string | null;
  onSelectCoupling: (tag: CouplingTag) => void;
}

interface ScatterPoint {
  id: string;
  coupling: CouplingTag;
  configId: string;
  configLabel: string;
  agentCount: number;
  x: number;
  y: number;
  usesTokenFallback: boolean;
  comp: PairedComparisonStats;
}

export function ParetoScatterChart({
  aggregates,
  configs,
  baselineConfigId,
  activeCoupling,
  selectedConfigId,
  onSelectCoupling,
}: ParetoScatterChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const multiConfigs = configs.filter((c) => c.configId !== baselineConfigId);
  const points: ScatterPoint[] = [];

  for (const tag of COUPLING_ORDER) {
    if (activeCoupling !== "all" && tag !== activeCoupling) continue;
    const slice = aggregates.byCoupling[tag];
    for (const cfg of multiConfigs) {
      const comp = slice.comparisonsVsBaseline.find((c) => c.comparatorConfigId === cfg.configId);
      if (!comp || comp.pairedTaskCount === 0) continue;
      const usesTokenFallback = comp.costMultiplier === null;
      const x = comp.costMultiplier ?? comp.tokenMultiplier;
      if (x === null) continue;
      points.push({
        id: `${tag}__${cfg.configId}`,
        coupling: tag,
        configId: cfg.configId,
        configLabel: cfg.label,
        agentCount: cfg.agentCount,
        x,
        y: comp.passRateDelta,
        usesTokenFallback,
        comp,
      });
    }
  }

  const anyTokenFallback = points.some((p) => p.usesTokenFallback);
  const W = 820;
  const H = 310;
  const pad = { top: 28, right: 28, bottom: 44, left: 60 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const xMin = Math.min(0.5, ...points.map((p) => Math.max(0.1, p.x * 0.9)));
  const xMax = Math.max(3.6, ...points.map((p) => p.x * 1.1));
  const yMin = Math.min(-0.65, ...points.map((p) => p.y - 0.08));
  const yMax = Math.max(0.35, ...points.map((p) => p.y + 0.08));

  const xScale = (v: number) => pad.left + ((v - xMin) / (xMax - xMin)) * plotW;
  const yScale = (v: number) => pad.top + ((yMax - v) / (yMax - yMin)) * plotH;

  const xTicks = computeNiceTicks(xMin, xMax, 6);
  const yTicks = [-0.6, -0.4, -0.2, 0, 0.2, 0.4].filter((t) => t >= yMin - 0.01 && t <= yMax + 0.01);

  const refX = xScale(1);
  const leftQuadW = refX - pad.left;
  const rightQuadW = W - pad.right - refX;
  const showLeftQuadLabels = leftQuadW >= 104;
  const showRightQuadLabels = rightQuadW >= 132;

  const hovered = hoveredId ? points.find((p) => p.id === hoveredId) ?? null : null;

  const renderMarker = (pt: ScatterPoint, cx: number, cy: number, isActive: boolean) => {
    const color = COUPLING_META[pt.coupling].colorVar;
    const isDimmed =
      selectedConfigId !== null &&
      selectedConfigId !== baselineConfigId &&
      pt.configId !== selectedConfigId;
    const fillOpacity = isDimmed ? 0.58 : 1;
    const strokeOpacity = isDimmed ? 0.85 : 1;

    if (pt.agentCount >= 3) {
      const r = isActive ? 8.5 : 7;
      const d = `M ${cx} ${cy - r} L ${cx + r} ${cy} L ${cx} ${cy + r} L ${cx - r} ${cy} Z`;
      return (
        <path
          d={d}
          fill={color}
          fillOpacity={fillOpacity}
          stroke={isActive ? "var(--border-strong)" : "var(--bg-paper)"}
          strokeOpacity={strokeOpacity}
          strokeWidth={isActive ? 2 : 1.5}
        />
      );
    }
    return (
      <circle
        cx={cx}
        cy={cy}
        r={isActive ? 7.5 : 6}
        fill={color}
        fillOpacity={fillOpacity}
        stroke={isActive ? "var(--border-strong)" : "var(--bg-paper)"}
        strokeOpacity={strokeOpacity}
        strokeWidth={isActive ? 2 : 1.5}
      />
    );
  };

  return (
    <figure className="figure-card" style={{ margin: 0 }}>
      <div className="figure-header">
        <div>
          <h3 className="figure-title">
            Figure 1 — Cost Multiplier vs. Pass-Rate Δ (Pareto Scatter)
          </h3>
          <p className="figure-subtitle">
            Each point compares one multi-agent configuration against <span className="mono">{baselineConfigId}</span> on a single coupling slice.
          </p>
        </div>
        <span className="section-meta mono">
          circle: N=2 · diamond: N&ge;3
        </span>
      </div>

      <div className="figure-body">
        {points.length === 0 ? (
          <div style={{ padding: "36px 12px", textAlign: "center", color: "var(--ink-muted)", fontSize: 13 }}>
            No paired comparator cost/token ratios available for the active filter.
          </div>
        ) : (
          <div style={{ position: "relative" }}>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="svg-chart"
              role="img"
              aria-labelledby="fig1-title fig1-desc"
            >
              <title id="fig1-title">Figure 1 Pareto scatter plot</title>
              <desc id="fig1-desc">
                Horizontal axis shows cost or token multiplier versus single-agent baseline (dashed line at 1.0x). Vertical axis shows paired pass-rate delta in percentage points (dashed line at 0 pp).
              </desc>

              {/* Subtle grid */}
              {yTicks.map((tick) => (
                <g key={`y-${tick}`}>
                  <line
                    x1={pad.left}
                    x2={W - pad.right}
                    y1={yScale(tick)}
                    y2={yScale(tick)}
                    stroke={tick === 0 ? "var(--border-strong)" : "var(--border-subtle)"}
                    strokeWidth={1}
                    strokeDasharray={tick === 0 ? "5 3" : undefined}
                  />
                  <text
                    x={pad.left - 8}
                    y={yScale(tick) + 3.5}
                    textAnchor="end"
                    fill="var(--ink-muted)"
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                  >
                    {tick > 0 ? `+${Math.round(tick * 100)}` : tick < 0 ? `\u2212${Math.abs(Math.round(tick * 100))}` : "0"}
                  </text>
                </g>
              ))}

              {xTicks.map((tick) => (
                <g key={`x-${tick}`}>
                  <line
                    x1={xScale(tick)}
                    x2={xScale(tick)}
                    y1={pad.top}
                    y2={H - pad.bottom}
                    stroke={Math.abs(tick - 1) < 0.001 ? "var(--border-strong)" : "var(--border-subtle)"}
                    strokeWidth={1}
                    strokeDasharray={Math.abs(tick - 1) < 0.001 ? "5 3" : undefined}
                  />
                  <text
                    x={xScale(tick)}
                    y={H - pad.bottom + 16}
                    textAnchor="middle"
                    fill="var(--ink-muted)"
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                  >
                    {formatAxisMultiplier(tick)}
                  </text>
                </g>
              ))}

              {/* Frame */}
              <rect
                x={pad.left}
                y={pad.top}
                width={plotW}
                height={plotH}
                fill="none"
                stroke="var(--border-default)"
                strokeWidth={1}
              />

              {/* Quadrant captions — cleanly inset away from 1.0x and 0 pp crosshairs */}
              {showLeftQuadLabels && (
                <>
                  <text
                    x={pad.left + 10}
                    y={pad.top + 15}
                    textAnchor="start"
                    fill="var(--ink-faint)"
                    fontSize="10.5"
                  >
                    Better &amp; Cheaper
                  </text>
                  <text
                    x={pad.left + 10}
                    y={H - pad.bottom - 9}
                    textAnchor="start"
                    fill="var(--ink-faint)"
                    fontSize="10.5"
                  >
                    Worse &amp; Cheaper
                  </text>
                </>
              )}
              {showRightQuadLabels && (
                <>
                  <text
                    x={W - pad.right - 10}
                    y={pad.top + 15}
                    textAnchor="end"
                    fill="var(--ink-faint)"
                    fontSize="10.5"
                  >
                    Better at Higher Cost
                  </text>
                  <text
                    x={W - pad.right - 10}
                    y={H - pad.bottom - 9}
                    textAnchor="end"
                    fill="var(--ink-faint)"
                    fontSize="10.5"
                  >
                    Worse at Higher Cost
                  </text>
                </>
              )}

              {/* Axis titles */}
              <text
                x={pad.left + plotW / 2}
                y={H - 8}
                textAnchor="middle"
                fill="var(--ink-secondary)"
                fontSize="11.5"
              >
                {anyTokenFallback
                  ? "Cost / Token Multiplier vs. Single-Agent Baseline (1.0× = parity)"
                  : "Cost Multiplier vs. Single-Agent Baseline (1.0× = parity)"}
              </text>
              <text
                x={16}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 16 ${pad.top + plotH / 2})`}
                fill="var(--ink-secondary)"
                fontSize="11.5"
              >
                Pass-Rate Δ (pp)
              </text>

              {/* Data points */}
              {points.map((pt) => {
                const cx = xScale(pt.x);
                const cy = yScale(pt.y);
                const isActive = hoveredId === pt.id;
                return (
                  <g
                    key={pt.id}
                    className="chart-point"
                    role="button"
                    tabIndex={0}
                    aria-label={`${pt.configLabel} on ${pt.coupling}: pass delta ${formatDeltaPp(pt.y)}, multiplier ${formatMultiplier(pt.x)}, pareto ${pt.comp.paretoTag}`}
                    onClick={() => onSelectCoupling(pt.coupling)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectCoupling(pt.coupling);
                      }
                    }}
                    onMouseEnter={() => setHoveredId(pt.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(pt.id)}
                    onBlur={() => setHoveredId(null)}
                  >
                    {renderMarker(pt, cx, cy, isActive)}
                  </g>
                );
              })}
            </svg>

            {hovered && (
              <div
                className="chart-tooltip"
                style={{
                  left: `${Math.min(72, Math.max(8, (xScale(hovered.x) / W) * 100 + 2))}%`,
                  top: `${Math.min(62, Math.max(4, (yScale(hovered.y) / H) * 100 - 4))}%`,
                }}
                role="status"
                aria-live="polite"
              >
                <div className="chart-tooltip-title">
                  {hovered.configLabel} · {hovered.coupling}
                </div>
                <div className="chart-tooltip-row">
                  <span>Pass Δ</span>
                  <span>{formatDeltaPp(hovered.comp.passRateDelta)}</span>
                </div>
                <div className="chart-tooltip-row">
                  <span>{hovered.usesTokenFallback ? "Token mult" : "Cost mult"}</span>
                  <span>{formatMultiplier(hovered.x)}</span>
                </div>
                <div className="chart-tooltip-row">
                  <span>Speedup</span>
                  <span>{formatMultiplier(hovered.comp.wallClockSpeedup)}</span>
                </div>
                <div className="chart-tooltip-row">
                  <span>Discordant</span>
                  <span>
                    {formatDeltaSignedInt(
                      hovered.comp.mcnemar.singleOnlyPass,
                      hovered.comp.mcnemar.multiOnlyPass,
                    )}
                  </span>
                </div>
                <div className="chart-tooltip-row">
                  <span>Pareto</span>
                  <span>{hovered.comp.paretoTag}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="chart-legend" aria-label="Pareto scatter legend">
          {COUPLING_ORDER.map((tag) => (
            <span key={tag} className="legend-item">
              <span
                className="swatch"
                style={{ backgroundColor: COUPLING_META[tag].colorVar }}
                aria-hidden="true"
              />
              <span>{COUPLING_META[tag].label}</span>
            </span>
          ))}
          <span className="legend-item" style={{ marginLeft: "auto" }}>
            <span className="mono" style={{ color: "var(--ink-muted)" }}>
              &#9679; N=2 &nbsp; &#9670; N&ge;3
            </span>
          </span>
        </div>
      </div>
    </figure>
  );
}
