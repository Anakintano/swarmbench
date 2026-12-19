import { useState } from "react";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import type { ConfigAggregateStats, PairedComparisonStats, ParetoTag } from "@swarmbench/core";
import {
  formatDeltaPp,
  formatDeltaSignedInt,
  formatMultiplier,
  formatPct,
  formatPValue,
  formatUsd,
  formatWilsonBracket,
} from "../utils/format";
import { paretoTagClass, SERIES_COLOR_BY_AGENTS } from "../utils/labels";

type SortKey =
  | "label"
  | "passRate"
  | "fraction"
  | "delta"
  | "discordant"
  | "pValue"
  | "speedup"
  | "tokenMult"
  | "costPerPass"
  | "textConflict"
  | "semanticBreak"
  | "pareto";

type SortDir = "asc" | "desc";

interface LeaderboardTableProps {
  configs: ConfigAggregateStats[];
  comparisons: PairedComparisonStats[];
  baselineConfigId: string;
  selectedConfigId: string | null;
  onSelectConfig: (configId: string) => void;
}

const PARETO_RANK: Record<ParetoTag, number> = {
  "multi-dominates": 5,
  "trade-off": 4,
  tied: 3,
  inconclusive: 2,
  "single-dominates": 1,
};

export function LeaderboardTable({
  configs,
  comparisons,
  baselineConfigId,
  selectedConfigId,
  onSelectConfig,
}: LeaderboardTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("passRate");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const compMap = new Map<string, PairedComparisonStats>();
  for (const c of comparisons) {
    compMap.set(c.comparatorConfigId, c);
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "label" || key === "pValue" || key === "costPerPass" || key === "textConflict" || key === "semanticBreak" || key === "tokenMult" ? "asc" : "desc");
    }
  };

  const rows = configs
    .map((cfg, idx) => ({
      cfg,
      idx,
      comp: cfg.configId === baselineConfigId ? null : compMap.get(cfg.configId) ?? null,
    }))
    .sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      const valNum = (av: number | null, bv: number | null): number => {
        if (av === null && bv === null) return 0;
        if (av === null) return 1;
        if (bv === null) return -1;
        return (av - bv) * dir;
      };

      switch (sortKey) {
        case "label":
          return a.cfg.label.localeCompare(b.cfg.label) * dir;
        case "passRate":
          return valNum(a.cfg.passRate?.estimate ?? null, b.cfg.passRate?.estimate ?? null);
        case "fraction":
          return valNum(a.cfg.resolvedTrials, b.cfg.resolvedTrials);
        case "delta":
          return valNum(a.comp?.passRateDelta ?? (a.cfg.configId === baselineConfigId ? 0 : null), b.comp?.passRateDelta ?? (b.cfg.configId === baselineConfigId ? 0 : null));
        case "discordant":
          return valNum(a.comp?.mcnemar.discordantPairs ?? null, b.comp?.mcnemar.discordantPairs ?? null);
        case "pValue":
          return valNum(a.comp?.mcnemar.exactP ?? null, b.comp?.mcnemar.exactP ?? null);
        case "speedup":
          return valNum(a.comp?.wallClockSpeedup ?? (a.cfg.configId === baselineConfigId ? 1 : null), b.comp?.wallClockSpeedup ?? (b.cfg.configId === baselineConfigId ? 1 : null));
        case "tokenMult":
          return valNum(a.comp?.tokenMultiplier ?? (a.cfg.configId === baselineConfigId ? 1 : null), b.comp?.tokenMultiplier ?? (b.cfg.configId === baselineConfigId ? 1 : null));
        case "costPerPass":
          return valNum(a.cfg.costPerResolvedTaskUsd, b.cfg.costPerResolvedTaskUsd);
        case "textConflict":
          return valNum(a.cfg.textConflictRate, b.cfg.textConflictRate);
        case "semanticBreak":
          return valNum(a.cfg.semanticConflictRate, b.cfg.semanticConflictRate);
        case "pareto": {
          const ar = a.comp ? (PARETO_RANK[a.comp.paretoTag] ?? 0) : 0;
          const br = b.comp ? (PARETO_RANK[b.comp.paretoTag] ?? 0) : 0;
          return (ar - br) * dir;
        }
      }
    });

  const renderSortHeader = (
    key: SortKey,
    line1: string,
    line2?: string,
    align: "left" | "right" | "center" = "right",
    sticky = false,
  ) => {
    const active = sortKey === key;
    const ariaSort: "ascending" | "descending" | "none" = active
      ? sortDir === "asc"
        ? "ascending"
        : "descending"
      : "none";
    const alignClass = align === "right" ? "align-right" : align === "center" ? "align-center" : "";
    return (
      <th scope="col" aria-sort={ariaSort} className={`${alignClass}${sticky ? " sticky-col" : ""}`}>
        <button type="button" className="sort-btn" onClick={() => handleSort(key)}>
          <span className="sort-btn-lines">
            <span>{line1}</span>
            {line2 && <span>{line2}</span>}
          </span>
          {active ? (
            sortDir === "asc" ? (
              <ChevronUp size={13} className="sort-icon sort-icon-active" aria-hidden="true" />
            ) : (
              <ChevronDown size={13} className="sort-icon sort-icon-active" aria-hidden="true" />
            )
          ) : (
            <ArrowUpDown size={12} className="sort-icon" aria-hidden="true" />
          )}
        </button>
      </th>
    );
  };

  return (
    <section className="section-block" aria-labelledby="leaderboard-heading">
      <div className="section-header">
        <h2 id="leaderboard-heading" className="section-title">
          Configuration Leaderboard
        </h2>
        <span className="section-meta">
          Exact paired comparisons vs baseline <span className="mono">{baselineConfigId}</span>. Click a row to highlight comparator in figures and drill-down drawer.
        </span>
      </div>

      <div className="table-frame">
        <div className="table-scroll">
          <table className="data-table leaderboard-table">
            <caption className="sr-only">
              Paired benchmark leaderboard comparing single-agent baseline against multi-agent configurations
            </caption>
            <thead>
              <tr>
                {renderSortHeader("label", "Configuration", undefined, "left", true)}
                {renderSortHeader("passRate", "Pass Rate", "[95% CI]", "right")}
                {renderSortHeader("fraction", "Fraction", undefined, "right")}
                {renderSortHeader("delta", "Paired Δ", "vs Single", "right")}
                {renderSortHeader("discordant", "Discordant", "+/−", "right")}
                {renderSortHeader("pValue", "Exact", "McNemar p", "right")}
                {renderSortHeader("speedup", "Speedup", undefined, "right")}
                {renderSortHeader("tokenMult", "Token", "Mult", "right")}
                {renderSortHeader("costPerPass", "Cost", "/ Pass", "right")}
                {renderSortHeader("textConflict", "Text", "Conflict %", "right")}
                {renderSortHeader("semanticBreak", "Semantic", "Break %", "right")}
                {renderSortHeader("pareto", "Pareto", "Tag", "left")}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ cfg, idx, comp }) => {
                const isBaseline = cfg.configId === baselineConfigId;
                const isSelected = selectedConfigId === cfg.configId;
                const color = SERIES_COLOR_BY_AGENTS(cfg.agentCount, idx);
                const delta = comp?.passRateDelta ?? null;
                const deltaClass =
                  delta === null
                    ? "delta-neutral"
                    : delta > 0.005
                      ? "delta-pos"
                      : delta < -0.005
                        ? "delta-neg"
                        : "delta-neutral";

                const costTitle =
                  cfg.costPerResolvedTaskUsd !== null
                    ? `Known cost $${cfg.knownCostUsd.toFixed(4)} across ${cfg.resolvedTrials} resolved trials`
                    : cfg.resolvedTrials === 0
                      ? "N/A (0 resolved)"
                      : "N/A (pricing unknown)";

                return (
                  <tr
                    key={cfg.configId}
                    className={`clickable-row${isSelected ? " selected-row" : ""}`}
                    onClick={() => onSelectConfig(cfg.configId)}
                    title={isBaseline ? "Baseline configuration" : "Click to set as active comparator"}
                  >
                    <td className="sticky-col">
                      <div className="config-cell">
                        <div className="config-cell-top">
                          <span
                            className={`swatch${cfg.agentCount >= 3 ? " swatch-diamond" : ""}`}
                            style={{ backgroundColor: color }}
                            aria-hidden="true"
                          />
                          <span className="config-label">{cfg.label}</span>
                          <span className="tag">N={cfg.agentCount}</span>
                        </div>
                        <span className="config-sub">{cfg.strategy}</span>
                      </div>
                    </td>

                    <td className="align-right num">
                      {cfg.passRate ? (
                        <>
                          <strong>{formatPct(cfg.passRate.estimate)}</strong>
                          <span className="ci-sub">
                            {formatWilsonBracket(cfg.passRate.lower, cfg.passRate.upper)}
                          </span>
                        </>
                      ) : (
                        "N/A"
                      )}
                    </td>

                    <td className="align-right num">
                      {cfg.resolvedTrials}/{cfg.totalTrials}
                    </td>

                    <td className={`align-right num ${deltaClass}`}>
                      {isBaseline ? "—" : formatDeltaPp(delta)}
                    </td>

                    <td className="align-right num">
                      {comp
                        ? formatDeltaSignedInt(
                            comp.mcnemar.singleOnlyPass,
                            comp.mcnemar.multiOnlyPass,
                          )
                        : "—"}
                    </td>

                    <td
                      className="align-right num"
                      title={
                        comp
                          ? `Exact two-sided binomial p = ${comp.mcnemar.exactP.toFixed(6)}; Lancaster mid-p = ${comp.mcnemar.midP.toFixed(6)}`
                          : "Baseline reference"
                      }
                    >
                      {comp ? formatPValue(comp.mcnemar.exactP) : "—"}
                    </td>

                    <td className="align-right num">
                      {isBaseline ? "1.00×" : formatMultiplier(comp?.wallClockSpeedup ?? null)}
                    </td>

                    <td className="align-right num">
                      {isBaseline ? "1.00×" : formatMultiplier(comp?.tokenMultiplier ?? null)}
                    </td>

                    <td className="align-right num" title={costTitle}>
                      {formatUsd(cfg.costPerResolvedTaskUsd)}
                    </td>

                    <td className="align-right num">{formatPct(cfg.textConflictRate)}</td>

                    <td className="align-right num">{formatPct(cfg.semanticConflictRate)}</td>

                    <td>
                      {isBaseline ? (
                        <span className="tag tag-baseline">baseline</span>
                      ) : comp ? (
                        <span className={paretoTagClass(comp.paretoTag)}>{comp.paretoTag}</span>
                      ) : (
                        <span className="tag">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
