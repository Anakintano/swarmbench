import { useState } from "react";
import type { ConfigAggregateStats, TrialOutcome } from "@swarmbench/core";
import { classifyTrialBucket, TAXONOMY_BUCKETS, type TaxonomyBucketKey } from "../utils/labels";

interface ConflictStackedChartProps {
  configs: ConfigAggregateStats[];
  trials: TrialOutcome[];
}

export function ConflictStackedChart({ configs, trials }: ConflictStackedChartProps) {
  const [hoveredSeg, setHoveredSeg] = useState<{
    configLabel: string;
    bucketLabel: string;
    count: number;
    total: number;
  } | null>(null);

  const countsByConfig = new Map<string, Record<TaxonomyBucketKey, number>>();
  const totalByBucket: Record<TaxonomyBucketKey, number> = {
    cleanPass: 0,
    semanticBreak: 0,
    gitTextConflict: 0,
    lockfileConflict: 0,
    timeoutError: 0,
    taskFail: 0,
  };

  for (const cfg of configs) {
    countsByConfig.set(cfg.configId, {
      cleanPass: 0,
      semanticBreak: 0,
      gitTextConflict: 0,
      lockfileConflict: 0,
      timeoutError: 0,
      taskFail: 0,
    });
  }

  for (const trial of trials) {
    const bucket = classifyTrialBucket(trial);
    const map = countsByConfig.get(trial.configId);
    if (map) {
      map[bucket] += 1;
      totalByBucket[bucket] += 1;
    }
  }

  const rowH = 54;
  const barH = 26;
  const pad = { top: 18, right: 20, bottom: 32, left: 120 };
  const W = 560;
  const H = pad.top + pad.bottom + Math.max(1, configs.length) * rowH;
  const plotW = W - pad.left - pad.right;

  return (
    <figure className="figure-card" style={{ margin: 0 }}>
      <div className="figure-header">
        <div>
          <h3 className="figure-title">Figure 3 — Outcome &amp; Conflict Taxonomy</h3>
          <p className="figure-subtitle">
            100% normalized mutually exclusive trial outcomes with CVD-safe hatch patterns.
          </p>
        </div>
      </div>

      <div className="figure-body">
        <div style={{ position: "relative" }}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="svg-chart"
            role="img"
            aria-labelledby="fig3-title fig3-desc"
          >
            <title id="fig3-title">Figure 3 outcome and conflict taxonomy stacked bars</title>
            <desc id="fig3-desc">
              Horizontal 100 percent stacked bars per configuration across Clean Pass, Semantic Break, Git Text Conflict, Manifest or Lockfile Conflict, Timeout or Error, and Task Fail.
            </desc>

            <defs>
              {/* Diagonal hatch for Semantic Break */}
              <pattern id="sb-pat-semantic" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="var(--color-semantic)" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="var(--bg-paper)" strokeOpacity="0.45" strokeWidth="2" />
              </pattern>
              {/* Crosshatch for Git Text Conflict */}
              <pattern id="sb-pat-conflict" width="7" height="7" patternUnits="userSpaceOnUse">
                <rect width="7" height="7" fill="var(--color-conflict)" />
                <path d="M0 0L7 7M7 0L0 7" stroke="var(--bg-paper)" strokeOpacity="0.4" strokeWidth="1.2" />
              </pattern>
              {/* Vertical hatch for Manifest/Lockfile Conflict */}
              <pattern id="sb-pat-lockfile" width="6" height="6" patternUnits="userSpaceOnUse">
                <rect width="6" height="6" fill="var(--color-lockfile)" />
                <line x1="3" y1="0" x2="3" y2="6" stroke="var(--bg-paper)" strokeOpacity="0.48" strokeWidth="1.5" />
              </pattern>
              {/* Dotted overlay for Timeout / Error */}
              <pattern id="sb-pat-timeout" width="6" height="6" patternUnits="userSpaceOnUse">
                <rect width="6" height="6" fill="var(--color-timeout)" />
                <circle cx="3" cy="3" r="1.2" fill="var(--bg-paper)" fillOpacity="0.55" />
              </pattern>
            </defs>

            {/* Percentage ticks */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const x = pad.left + t * plotW;
              return (
                <g key={t}>
                  <line
                    x1={x}
                    x2={x}
                    y1={pad.top}
                    y2={H - pad.bottom}
                    stroke="var(--border-subtle)"
                    strokeWidth={1}
                  />
                  <text
                    x={x}
                    y={H - pad.bottom + 16}
                    textAnchor="middle"
                    fill="var(--ink-muted)"
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                  >
                    {Math.round(t * 100)}%
                  </text>
                </g>
              );
            })}

            {configs.map((cfg, i) => {
              const counts = countsByConfig.get(cfg.configId) ?? {
                cleanPass: 0,
                semanticBreak: 0,
                gitTextConflict: 0,
                lockfileConflict: 0,
                timeoutError: 0,
                taskFail: 0,
              };
              const total = Math.max(
                0,
                TAXONOMY_BUCKETS.reduce((acc, b) => acc + counts[b.key], 0),
              );
              const cy = pad.top + i * rowH + rowH / 2;
              const y = cy - barH / 2;
              let cursorX = pad.left;

              return (
                <g key={cfg.configId}>
                  <text
                    x={pad.left - 10}
                    y={cy - 1}
                    textAnchor="end"
                    fill="var(--ink-primary)"
                    fontSize="11.5"
                    fontWeight="600"
                  >
                    {cfg.label}
                  </text>
                  <text
                    x={pad.left - 10}
                    y={cy + 13}
                    textAnchor="end"
                    fill="var(--ink-muted)"
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                  >
                    n={total}
                  </text>

                  {total === 0 ? (
                    <rect
                      x={pad.left}
                      y={y}
                      width={plotW}
                      height={barH}
                      fill="var(--bg-subtle)"
                      stroke="var(--border-default)"
                    />
                  ) : (
                    TAXONOMY_BUCKETS.map((b) => {
                      const count = counts[b.key];
                      if (count === 0) return null;
                      const frac = count / total;
                      const segW = frac * plotW;
                      const x = cursorX;
                      cursorX += segW;
                      const fill = b.patternId ? `url(#${b.patternId})` : b.fill;
                      const showLabel = frac >= 0.1;

                      return (
                        <g
                          key={b.key}
                          className="chart-point"
                          tabIndex={0}
                          role="img"
                          aria-label={`${cfg.label}, ${b.label}: ${count} of ${total} (${(frac * 100).toFixed(1)}%)`}
                          onMouseEnter={() =>
                            setHoveredSeg({
                              configLabel: cfg.label,
                              bucketLabel: b.label,
                              count,
                              total,
                            })
                          }
                          onMouseLeave={() => setHoveredSeg(null)}
                          onFocus={() =>
                            setHoveredSeg({
                              configLabel: cfg.label,
                              bucketLabel: b.label,
                              count,
                              total,
                            })
                          }
                          onBlur={() => setHoveredSeg(null)}
                        >
                          <rect
                            x={x}
                            y={y}
                            width={segW}
                            height={barH}
                            fill={fill}
                            stroke="var(--bg-paper)"
                            strokeWidth={1}
                          />
                          {showLabel && (
                            <g pointerEvents="none">
                              <rect
                                x={x + segW / 2 - 17}
                                y={cy - 8}
                                width={34}
                                height={16}
                                rx={2}
                                fill={b.fill}
                              />
                              <text
                                x={x + segW / 2}
                                y={cy + 3.5}
                                textAnchor="middle"
                                fill="var(--ink-inverse)"
                                fontSize="10.5"
                                fontWeight="600"
                                fontFamily="var(--font-mono)"
                              >
                                {Math.round(frac * 100)}%
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })
                  )}
                </g>
              );
            })}
          </svg>

          {hoveredSeg && (
            <div className="chart-tooltip" style={{ top: 8, right: 12 }} role="status" aria-live="polite">
              <div className="chart-tooltip-title">{hoveredSeg.configLabel}</div>
              <div className="chart-tooltip-row">
                <span>{hoveredSeg.bucketLabel}</span>
                <span>
                  {hoveredSeg.count}/{hoveredSeg.total} (
                  {((hoveredSeg.count / hoveredSeg.total) * 100).toFixed(1)}%)
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="chart-legend" aria-label="Conflict taxonomy legend">
          {TAXONOMY_BUCKETS.map((b) => (
            <span key={b.key} className="legend-item">
              <svg width="12" height="12" aria-hidden="true" style={{ flexShrink: 0 }}>
                <rect
                  x="0.5"
                  y="0.5"
                  width="11"
                  height="11"
                  rx="1"
                  fill={b.patternId ? `url(#${b.patternId})` : b.fill}
                  stroke="var(--border-default)"
                  strokeWidth="1"
                />
              </svg>
              <span>{b.label}</span>
              <span className="mono" style={{ color: "var(--ink-muted)" }}>
                ({totalByBucket[b.key]})
              </span>
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
