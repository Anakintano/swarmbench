import type { BenchmarkResult } from "../schema/index.js";

/**
 * Exports SWE-bench compatible JSONL predictions:
 * `{"instance_id","model_name_or_path","model_patch"}`
 */
export function renderSweBenchJsonl(
  result: BenchmarkResult,
  patches: Record<string, string> = {},
): string {
  const cfgById = new Map(result.configs.map((c) => [c.id, c]));
  return (
    result.trials
      .map((trial) => {
        const cfg = cfgById.get(trial.configId);
        const modelName = cfg ? `${cfg.id}:${cfg.model}` : trial.configId;
        const patch = patches[trial.trialId] ?? (trial.patchRef ? patches[trial.patchRef] : undefined) ?? "";
        return JSON.stringify({
          instance_id: `${trial.taskId}__t${trial.trialIndex}`,
          model_name_or_path: modelName,
          model_patch: patch,
        });
      })
      .join("\n") + (result.trials.length > 0 ? "\n" : "")
  );
}
