import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Copy, X } from "lucide-react";
import {
  computeTotalTokens,
  passAtK,
  passPowK,
  type BenchmarkResult,
  type TokenUsage,
  type TrialOutcome,
} from "@swarmbench/core";
import { formatDurationMs, formatPct, formatTokens, formatUsd } from "../utils/format";
import { COUPLING_META, statusShortLabel, statusTagClass } from "../utils/labels";

interface TaskDrilldownDrawerProps {
  result: BenchmarkResult;
  taskId: string;
  baselineConfigId: string;
  selectedComparatorId: string | null;
  onChangeComparator: (configId: string) => void;
  onClose: () => void;
}

function CopyHashButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      className="btn btn-icon btn-sm btn-ghost"
      onClick={handleCopy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      title={copied ? "Copied" : `Copy ${label}`}
      style={{ width: 24, height: 24 }}
    >
      {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
    </button>
  );
}

function renderUsageTable(label: string, usage: TokenUsage) {
  const total = computeTotalTokens(usage);
  return (
    <div>
      <h4 className="drawer-section-title" style={{ marginBottom: 6 }}>
        {label} — Token &amp; Cost Ledger
      </h4>
      <div className="table-frame">
        <table className="data-table">
          <tbody>
            <tr>
              <td>Uncached Input</td>
              <td className="align-right num">{formatTokens(usage.uncachedInputTokens)}</td>
            </tr>
            <tr>
              <td>Cache Read Input</td>
              <td className="align-right num">{formatTokens(usage.cacheReadInputTokens)}</td>
            </tr>
            <tr>
              <td>Cache Creation Input</td>
              <td className="align-right num">{formatTokens(usage.cacheCreationInputTokens)}</td>
            </tr>
            <tr>
              <td>Output</td>
              <td className="align-right num">{formatTokens(usage.outputTokens)}</td>
            </tr>
            <tr>
              <td>
                Reasoning Output{" "}
                <span style={{ color: "var(--ink-muted)", fontSize: 11 }}>
                  ({usage.reasoningIncludedInOutput ? "included in output" : "billed separately"})
                </span>
              </td>
              <td className="align-right num">{formatTokens(usage.reasoningOutputTokens)}</td>
            </tr>
            <tr>
              <td>
                <strong>Canonical Total Tokens</strong>
              </td>
              <td className="align-right num">
                <strong>{formatTokens(total)}</strong>
              </td>
            </tr>
            <tr>
              <td>Total Cost USD</td>
              <td className="align-right num">
                {usage.costUsd === null ? (
                  <span title="N/A (pricing unknown)">N/A (pricing unknown)</span>
                ) : (
                  formatUsd(usage.costUsd, 4)
                )}
              </td>
            </tr>
            <tr>
              <td>Cost Provenance</td>
              <td className="align-right">
                <span className="tag">{usage.costProvenance}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      {usage.costNote && (
        <p style={{ margin: "6px 0 0", fontSize: 11.5, color: "var(--ink-muted)" }}>
          Note: {usage.costNote}
        </p>
      )}
    </div>
  );
}

function summarizePassK(trials: TrialOutcome[], maxK: number) {
  const n = trials.length;
  const c = trials.filter((t) => t.passed).length;
  const limit = Math.max(1, maxK);
  return Array.from({ length: limit }, (_, idx) => {
    const k = idx + 1;
    return {
      k,
      passAt: passAtK(n, c, k),
      passPow: passPowK(n, c, k),
    };
  });
}

export function TaskDrilldownDrawer({
  result,
  taskId,
  baselineConfigId,
  selectedComparatorId,
  onChangeComparator,
  onClose,
}: TaskDrilldownDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [selectedTrialIdx, setSelectedTrialIdx] = useState(0);

  const task = result.tasks.find((t) => t.id === taskId) ?? null;
  const multiConfigs = result.configs.filter((c) => c.id !== baselineConfigId);
  const activeCompId =
    selectedComparatorId && selectedComparatorId !== baselineConfigId
      ? selectedComparatorId
      : multiConfigs[0]?.id ?? null;

  useEffect(() => {
    setSelectedTrialIdx(0);
  }, [taskId, activeCompId]);

  useEffect(() => {
    closeBtnRef.current?.focus();
  }, [taskId]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], select, input, [tabindex]:not([tabindex="-1"])',
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  if (!task) return null;

  const baseTrials = result.trials
    .filter((t) => t.taskId === taskId && t.configId === baselineConfigId)
    .sort((a, b) => a.trialIndex - b.trialIndex);
  const compTrials = activeCompId
    ? result.trials
        .filter((t) => t.taskId === taskId && t.configId === activeCompId)
        .sort((a, b) => a.trialIndex - b.trialIndex)
    : [];

  const maxTrials = Math.max(baseTrials.length, compTrials.length);
  const clampedIdx = Math.min(selectedTrialIdx, Math.max(0, maxTrials - 1));
  const baseTrial = baseTrials[clampedIdx] ?? null;
  const compTrial = compTrials[clampedIdx] ?? null;

  const basePassK = summarizePassK(baseTrials, maxTrials);
  const compPassK = summarizePassK(compTrials, maxTrials);

  const compCfg = result.configs.find((c) => c.id === activeCompId) ?? null;
  const baseCfg = result.configs.find((c) => c.id === baselineConfigId) ?? null;

  return (
    <div
      className="drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-task-title"
      >
        <div className="drawer-header">
          <div>
            <h2 id="drawer-task-title" className="drawer-title">
              <span className="mono">{task.id}</span> — {task.title}
            </h2>
            <div className="drawer-meta">
              <span className="tag">
                <span
                  className="swatch"
                  style={{ backgroundColor: COUPLING_META[task.coupling].colorVar }}
                  aria-hidden="true"
                />
                {task.coupling}
              </span>
              <span className="tag">{task.repoId}</span>
              <span className="tag">{task.difficulty}</span>
              <span className="tag">{task.language}</span>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-icon btn-sm"
            onClick={onClose}
            aria-label="Close task drill-down drawer"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="drawer-body">
          {/* Comparator & trial selector */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <label htmlFor="drawer-comparator-select" className="filter-label" style={{ margin: 0 }}>
                Comparator
              </label>
              <select
                id="drawer-comparator-select"
                className="select-input"
                value={activeCompId ?? ""}
                onChange={(e) => onChangeComparator(e.target.value)}
              >
                {multiConfigs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label} (N={c.agentCount})
                  </option>
                ))}
              </select>
            </div>

            {maxTrials > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span className="filter-label" style={{ margin: 0 }}>Trial</span>
                <div className="trial-pills" role="group" aria-label="Select trial index">
                  {Array.from({ length: maxTrials }, (_, idx) => {
                    const t = compTrials[idx] ?? baseTrials[idx];
                    return (
                      <button
                        key={idx}
                        type="button"
                        className="trial-dot-btn"
                        aria-pressed={clampedIdx === idx}
                        onClick={() => setSelectedTrialIdx(idx)}
                        title={t ? `Trial ${idx}: ${t.status}` : `Trial ${idx}`}
                      >
                        {idx}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Side-by-side comparison cards */}
          <section aria-label="Side-by-side trial comparison">
            <h3 className="drawer-section-title">Trial {clampedIdx} Comparison</h3>
            <div className="compare-cards">
              <div className="compare-card">
                <div className="compare-card-head">
                  <strong>{baseCfg?.label ?? baselineConfigId}</strong>
                  {baseTrial ? (
                    <span className={statusTagClass(baseTrial.status)}>
                      {statusShortLabel(baseTrial.status)}
                    </span>
                  ) : (
                    <span className="tag">N/A</span>
                  )}
                </div>
                {baseTrial ? (
                  <dl className="kv-list">
                    <dt>Verifier exit</dt>
                    <dd>{baseTrial.verifierExitCode ?? "N/A"}</dd>
                    <dt>Wall clock</dt>
                    <dd>{formatDurationMs(baseTrial.wallClockMs)}</dd>
                    <dt>Sub-agents</dt>
                    <dd>{baseTrial.subAgents.length}</dd>
                    {basePassK.map((row) => (
                      <span key={`b-${row.k}`} style={{ display: "contents" }}>
                        <dt>pass@{row.k} / pass^{row.k}</dt>
                        <dd>
                          {formatPct(row.passAt, 0)} / {formatPct(row.passPow, 0)}
                        </dd>
                      </span>
                    ))}
                  </dl>
                ) : (
                  <p style={{ margin: 0, fontSize: 12, color: "var(--ink-muted)" }}>No baseline trial.</p>
                )}
              </div>

              <div className="compare-card">
                <div className="compare-card-head">
                  <strong>{compCfg?.label ?? activeCompId ?? "Multi"}</strong>
                  {compTrial ? (
                    <span className={statusTagClass(compTrial.status)}>
                      {statusShortLabel(compTrial.status)}
                    </span>
                  ) : (
                    <span className="tag">N/A</span>
                  )}
                </div>
                {compTrial ? (
                  <dl className="kv-list">
                    <dt>Verifier exit</dt>
                    <dd>{compTrial.verifierExitCode ?? "N/A"}</dd>
                    <dt>Wall clock</dt>
                    <dd>{formatDurationMs(compTrial.wallClockMs)}</dd>
                    <dt>Sub-agents</dt>
                    <dd>{compTrial.subAgents.length}</dd>
                    {compPassK.map((row) => (
                      <span key={`c-${row.k}`} style={{ display: "contents" }}>
                        <dt>pass@{row.k} / pass^{row.k}</dt>
                        <dd>
                          {formatPct(row.passAt, 0)} / {formatPct(row.passPow, 0)}
                        </dd>
                      </span>
                    ))}
                  </dl>
                ) : (
                  <p style={{ margin: 0, fontSize: 12, color: "var(--ink-muted)" }}>No comparator trial.</p>
                )}
              </div>
            </div>
          </section>

          {/* Merge Conflict Breakdown */}
          {compTrial && (
            <section aria-label="Merge conflict breakdown">
              <h3 className="drawer-section-title">Merge Conflict Breakdown</h3>
              {compTrial.conflict ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                    <span className="tag mono">
                      mergeTreeExitCode: {compTrial.conflict.mergeTreeExitCode}
                    </span>
                    {compTrial.conflict.manifestLockfileOnly && (
                      <span className="tag tag-lockfile">manifestLockfileOnly</span>
                    )}
                    {compTrial.conflict.semanticConflict && (
                      <span className="tag tag-semantic">semanticConflict</span>
                    )}
                    {!compTrial.conflict.hasConflicts && !compTrial.conflict.semanticConflict && (
                      <span className="tag tag-pass">clean merge</span>
                    )}
                  </div>

                  {compTrial.conflict.semanticConflict && (
                    <div className="underpowered-strip" style={{ marginBottom: 0, borderLeftColor: "var(--color-semantic)" }}>
                      <AlertTriangle size={15} style={{ color: "var(--color-semantic)", flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                      <div>
                        <strong>Semantic break detected:</strong> git merge succeeded cleanly, but post-merge verification failed after worker checks passed.
                        {compTrial.conflict.semanticConflictDetail && (
                          <div className="mono" style={{ marginTop: 4, fontSize: 11.5 }}>
                            {compTrial.conflict.semanticConflictDetail}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {compTrial.conflict.files.length > 0 && (
                    <div>
                      {compTrial.conflict.files.map((file, i) => (
                        <div key={`${file.path}-${i}`} className="conflict-item">
                          <div className="conflict-item-header">
                            <span
                              className="mono"
                              style={{ fontWeight: 600, overflowWrap: "anywhere", minWidth: 0 }}
                            >
                              {file.path}
                            </span>
                            <div className="conflict-branch-tags">
                              <span className={file.isManifestOrLockfile ? "tag tag-lockfile" : "tag tag-conflict"}>
                                {file.category}
                              </span>
                              <span className="tag conflict-branch-tag">
                                {file.betweenBranches[0]} &harr; {file.betweenBranches[1]}
                              </span>
                            </div>
                          </div>
                          {file.message && <pre className="conflict-msg">{file.message}</pre>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-muted)" }}>
                  No merge conflict report recorded for this trial.
                </p>
              )}

              {compTrial.errorMessage && (
                <pre
                  className="conflict-msg"
                  style={{
                    marginTop: 8,
                    padding: 8,
                    border: "1px solid var(--color-timeout)",
                    background: "var(--color-timeout-soft)",
                    borderRadius: "var(--radius-sm)",
                    color: "var(--color-timeout)",
                  }}
                >
                  {compTrial.errorMessage}
                </pre>
              )}
            </section>
          )}

          {/* Canonical Token & Cost Ledgers */}
          <section aria-label="Canonical token and cost breakdown" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {baseTrial && renderUsageTable(baseCfg?.label ?? baselineConfigId, baseTrial.totalUsage)}
            {compTrial && renderUsageTable(compCfg?.label ?? activeCompId ?? "Comparator", compTrial.totalUsage)}
          </section>

          {/* Reproducibility Footer */}
          <section aria-label="Reproducibility metadata" style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 16 }}>
            <h3 className="drawer-section-title">Reproducibility Footer</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div className="hash-row">
                <span className="hash-value">
                  contentHash: {result.manifest.contentHash}
                </span>
                <CopyHashButton value={result.manifest.contentHash} label="contentHash" />
              </div>
              <div className="hash-row">
                <span className="hash-value">
                  manifestHash: {result.manifest.manifestHash}
                </span>
                <CopyHashButton value={result.manifest.manifestHash} label="manifestHash" />
              </div>
              <div className="hash-row">
                <span className="hash-value">
                  pricingSha256: {result.manifest.pricingSha256}
                </span>
                <CopyHashButton value={result.manifest.pricingSha256} label="pricingSha256" />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 11.5, color: "var(--ink-muted)", marginTop: 4 }}>
                <span className="mono">pricingAsOf: {result.manifest.pricingAsOf}</span>
                <span className="mono">seed: {result.manifest.seed}</span>
                <span className="mono">bootstrap: {result.manifest.bootstrapIterations}</span>
                <span className="mono">provenance: {result.provenance}</span>
              </div>
              {result.manifest.crlfWarning && (
                <div className="inline-note" style={{ marginTop: 4 }}>
                  <strong>CRLF warning:</strong> {result.manifest.crlfWarning}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
