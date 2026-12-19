import { median, type BenchmarkResult, type TrialOutcome } from "@swarmbench/core";
import { formatMultiplier } from "../utils/format";
import { COUPLING_META } from "../utils/labels";

interface TaskMatrixTableProps {
  tasks: BenchmarkResult["tasks"];
  configs: BenchmarkResult["configs"];
  trials: TrialOutcome[];
  baselineConfigId: string;
  selectedComparatorId: string | null;
  selectedTaskId: string | null;
  onSelectTask: (taskId: string, triggerEl: HTMLElement | null) => void;
}

export function TaskMatrixTable({
  tasks,
  configs,
  trials,
  baselineConfigId,
  selectedComparatorId,
  selectedTaskId,
  onSelectTask,
}: TaskMatrixTableProps) {
  const trialMap = new Map<string, TrialOutcome[]>();
  for (const trial of trials) {
    const key = `${trial.taskId}::${trial.configId}`;
    const list = trialMap.get(key);
    if (list) list.push(trial);
    else trialMap.set(key, [trial]);
  }

  const effectiveCompId =
    selectedComparatorId && selectedComparatorId !== baselineConfigId
      ? selectedComparatorId
      : configs.find((c) => c.id !== baselineConfigId)?.id ?? null;

  return (
    <section className="section-block" aria-labelledby="task-matrix-heading">
      <div className="section-header">
        <h2 id="task-matrix-heading" className="section-title">
          Paired Task Matrix
        </h2>
        <span className="section-meta">
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"} shown. Click any row to inspect trial-level tokens, costs, and merge conflicts.
        </span>
      </div>

      <div className="table-frame">
        <div className="table-scroll">
          <table className="data-table">
            <caption className="sr-only">
              Task-by-task matrix showing pass fractions, median speedup, and conflict counts per configuration
            </caption>
            <thead>
              <tr>
                <th scope="col" className="sticky-col">Task</th>
                <th scope="col">Repo</th>
                <th scope="col">Coupling</th>
                {configs.map((cfg) => (
                  <th key={cfg.id} scope="col" className="align-right">
                    {cfg.label}
                  </th>
                ))}
                <th scope="col" className="align-right">
                  Speedup
                </th>
                <th scope="col" className="align-right">
                  Conflicts
                </th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={configs.length + 5}
                    style={{ textAlign: "center", padding: "24px 12px", color: "var(--ink-muted)" }}
                  >
                    No tasks match the active filter or search query.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => {
                  const baseTrials = trialMap.get(`${task.id}::${baselineConfigId}`) ?? [];
                  const compTrials = effectiveCompId
                    ? trialMap.get(`${task.id}::${effectiveCompId}`) ?? []
                    : [];
                  const baseMed = median(baseTrials.map((t) => t.wallClockMs));
                  const compMed = median(compTrials.map((t) => t.wallClockMs));
                  const speedup =
                    baseMed !== null && compMed !== null && compMed > 0 ? baseMed / compMed : null;

                  let textConflicts = 0;
                  let lockfileConflicts = 0;
                  let semanticConflicts = 0;
                  for (const cfg of configs) {
                    const list = trialMap.get(`${task.id}::${cfg.id}`) ?? [];
                    for (const t of list) {
                      if (t.status === "semantic-conflict" || t.conflict?.semanticConflict) {
                        semanticConflicts += 1;
                      } else if (t.status === "conflict" || t.conflict?.hasConflicts) {
                        if (t.conflict?.manifestLockfileOnly) lockfileConflicts += 1;
                        else textConflicts += 1;
                      }
                    }
                  }

                  const meta = COUPLING_META[task.coupling];
                  const isSelected = selectedTaskId === task.id;

                  return (
                    <tr
                      key={task.id}
                      className={`clickable-row${isSelected ? " selected-row" : ""}`}
                      tabIndex={0}
                      onClick={(e) => onSelectTask(task.id, e.currentTarget)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectTask(task.id, e.currentTarget);
                        }
                      }}
                    >
                      <td className="sticky-col">
                        <div className="config-cell">
                          <span className="mono" style={{ fontWeight: 600, color: "var(--ink-primary)" }}>
                            {task.id}
                          </span>
                          <span style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                            {task.title}
                          </span>
                        </div>
                      </td>
                      <td className="mono" style={{ color: "var(--ink-secondary)" }}>
                        {task.repoId}
                      </td>
                      <td>
                        <span className="tag">
                          <span
                            className="swatch"
                            style={{ backgroundColor: meta.colorVar }}
                            aria-hidden="true"
                          />
                          {meta.label}
                        </span>
                      </td>
                      {configs.map((cfg) => {
                        const list = trialMap.get(`${task.id}::${cfg.id}`) ?? [];
                        const passed = list.filter((t) => t.passed).length;
                        const total = list.length;
                        const tagClass =
                          total === 0
                            ? "tag"
                            : passed === total
                              ? "tag tag-pass"
                              : passed === 0
                                ? "tag tag-fail"
                                : "tag tag-conflict";
                        return (
                          <td key={cfg.id} className="align-right num">
                            <span className={tagClass}>
                              {passed}/{total}
                            </span>
                          </td>
                        );
                      })}
                      <td
                        className="align-right num"
                        title={
                          effectiveCompId
                            ? `Median wall-clock speedup (${baselineConfigId} / ${effectiveCompId})`
                            : "No comparator"
                        }
                      >
                        {formatMultiplier(speedup)}
                      </td>
                      <td className="align-right">
                        <span style={{ display: "inline-flex", gap: 4, flexWrap: "wrap", justifyContent: "flex-end" }}>
                          {textConflicts > 0 && (
                            <span className="tag tag-conflict" title="Git text conflicts">
                              {textConflicts} text
                            </span>
                          )}
                          {lockfileConflicts > 0 && (
                            <span className="tag tag-lockfile" title="Manifest/lockfile-only conflicts">
                              {lockfileConflicts} lock
                            </span>
                          )}
                          {semanticConflicts > 0 && (
                            <span className="tag tag-semantic" title="Semantic breaks">
                              {semanticConflicts} sem
                            </span>
                          )}
                          {textConflicts === 0 && lockfileConflicts === 0 && semanticConflicts === 0 && (
                            <span className="mono" style={{ color: "var(--ink-faint)" }}>
                              0
                            </span>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
