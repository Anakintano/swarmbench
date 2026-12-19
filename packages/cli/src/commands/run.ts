import path from "node:path";
import type { Provenance } from "@swarmbench/core";
import { executeSuite, writeReportBundle } from "@swarmbench/core/node";
import { CliError, EXIT_FAILURE, EXIT_USAGE } from "../util/exit-codes.js";
import {
  formatDeltaPp,
  formatMultiplier,
  formatPValue,
  formatPercent,
  formatWarn,
  renderTable,
  sanitizeCliText,
  shortHash,
} from "../util/format.js";

export interface RunCliOptions {
  out?: string;
  worktreeRoot?: string;
  gitBin?: string;
  allowCommandAdapter?: boolean;
  provenance?: string;
  bootstrap?: string | number;
  keepWorktreesOnError?: boolean;
  onlyTasks?: string;
  onlyConfigs?: string;
  concurrency?: string | number;
  pricing?: string;
  report?: boolean;
  failOnRegression?: boolean;
}

type RunProvenance = Exclude<Provenance, "synthetic">;

const VALID_PROVENANCE = new Set<RunProvenance>(["local-run", "ci-verified", "imported"]);

function parseProvenance(raw: string | undefined): RunProvenance {
  if (!raw) {
    return "local-run";
  }
  const normalized = raw.trim().toLowerCase() as RunProvenance;
  if (!VALID_PROVENANCE.has(normalized)) {
    throw new CliError(
      `Invalid --provenance '${raw}'. Expected one of: local-run, ci-verified, imported.`,
      EXIT_USAGE,
    );
  }
  return normalized;
}

function parseIntFlag(
  raw: string | number | undefined,
  flagName: string,
  defaultValue: number,
  min: number,
  max: number,
): number {
  if (raw === undefined) {
    return defaultValue;
  }
  const num = typeof raw === "number" ? raw : /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : Number.NaN;
  if (!Number.isInteger(num) || num < min || num > max) {
    throw new CliError(
      `Invalid ${flagName} value '${raw}'. Expected integer in [${min}, ${max}].`,
      EXIT_USAGE,
    );
  }
  return num;
}

function parseCsvIds(raw: string | undefined, flagName: string): string[] | undefined {
  if (raw === undefined) {
    return undefined;
  }
  const items = raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (items.length === 0) {
    throw new CliError(`Flag ${flagName} requires at least one comma-separated ID.`, EXIT_USAGE);
  }
  return items;
}

function defaultRunDir(): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  return path.resolve(process.cwd(), ".swarmbench", "runs", `run-${stamp}`);
}

function validatePathArg(value: string, label: string): void {
  if (!value || value.includes("\0") || /^\\\\[.?]\\/.test(value)) {
    throw new CliError(`Invalid ${label} path '${value}'.`, EXIT_USAGE);
  }
}

export async function runRunCommand(suiteArg: string, options: RunCliOptions): Promise<void> {
  validatePathArg(suiteArg, "suite");
  if (options.out) {
    validatePathArg(options.out, "--out");
  }
  if (options.worktreeRoot) {
    validatePathArg(options.worktreeRoot, "--worktree-root");
  }
  if (options.gitBin && options.gitBin.includes("\0")) {
    throw new CliError(`Invalid --git-bin value.`, EXIT_USAGE);
  }
  if (options.pricing) {
    validatePathArg(options.pricing, "--pricing");
  }

  const suitePath = path.resolve(process.cwd(), suiteArg);
  const outDir = options.out ? path.resolve(process.cwd(), options.out) : defaultRunDir();

  const provenance = parseProvenance(options.provenance);
  const bootstrapIterations = parseIntFlag(options.bootstrap, "--bootstrap", 10_000, 100, 200_000);
  const concurrency = parseIntFlag(options.concurrency, "--concurrency", 1, 1, 32);
  if (concurrency > 1) {
    throw new CliError(
      `--concurrency ${concurrency} is not supported in v0.1 (sequential execution only). Omit --concurrency or pass --concurrency 1.`,
      EXIT_USAGE,
    );
  }
  const onlyTasks = parseCsvIds(options.onlyTasks, "--only-tasks");
  const onlyConfigs = parseCsvIds(options.onlyConfigs, "--only-configs");

  const runConfig = {
    suitePath,
    outDir,
    ...(options.worktreeRoot ? { worktreeRoot: path.resolve(process.cwd(), options.worktreeRoot) } : {}),
    ...(options.gitBin ? { gitBin: options.gitBin } : {}),
    allowCommandAdapter: Boolean(options.allowCommandAdapter),
    bootstrapIterations,
    keepWorktreesOnError: Boolean(options.keepWorktreesOnError),
    provenance,
    concurrency,
    ...(onlyTasks ? { onlyTasks } : {}),
    ...(onlyConfigs ? { onlyConfigs } : {}),
    ...(options.pricing ? { pricingPath: path.resolve(process.cwd(), options.pricing) } : {}),
  };

  const { result, resultPath: savedResultPath } = await executeSuite(runConfig);

  const cmpById = new Map(
    result.aggregates.comparisonsVsBaseline.map((c) => [c.comparatorConfigId, c]),
  );

  const headers = [
    "Config",
    "Pass",
    "Delta",
    "McNemar p",
    "Speedup",
    "Token Mult",
    "Conflicts",
    "Pareto",
  ];
  const alignments = [
    "left",
    "right",
    "right",
    "right",
    "right",
    "right",
    "right",
    "left",
  ] as const;

  const rows = result.aggregates.byConfig.map((cfg) => {
    const cmp = cmpById.get(cfg.configId);
    const passStr = cfg.passRate
      ? `${formatPercent(cfg.passRate.estimate)} (${cfg.resolvedTrials}/${cfg.totalTrials})`
      : "N/A";
    const conflictStr = `${formatPercent(cfg.textConflictRate)} / ${formatPercent(cfg.semanticConflictRate)}`;
    if (!cmp) {
      return [cfg.configId, passStr, "\u2014", "\u2014", "1.00\u00d7", "1.00\u00d7", conflictStr, "baseline"];
    }
    return [
      cfg.configId,
      passStr,
      formatDeltaPp(cmp.passRateDelta),
      formatPValue(cmp.mcnemar.exactP),
      formatMultiplier(cmp.wallClockSpeedup),
      formatMultiplier(cmp.tokenMultiplier),
      conflictStr,
      cmp.paretoTag,
    ];
  });

  process.stdout.write(
    `Suite: ${result.suite.name} (${result.suite.id})  fairness=${result.suite.fairnessMode}  provenance=${result.provenance}\n` +
      `Tasks: ${result.aggregates.totalTasks}  Trials: ${result.trials.length}  Repos: ${result.aggregates.repoClusterCount}\n\n` +
      renderTable(headers, rows, alignments) +
      "\nConflicts column: Text Conflict % / Semantic Break %\n",
  );

  if (result.aggregates.underpowered) {
    const reasons = result.aggregates.underpoweredReasons
      .map((r) => (r === "n_lt_20" ? "N < 20 tasks" : "discordant pairs < 10"))
      .join("; ");
    process.stdout.write(
      formatWarn(
        `Warning: Underpowered (${reasons}). Do not treat point estimates as conclusive.\n`,
        process.stdout,
      ),
    );
  }

  if (result.manifest.crlfWarning) {
    process.stdout.write(
      formatWarn(`CRLF warning: ${sanitizeCliText(result.manifest.crlfWarning, 240)}\n`, process.stdout),
    );
  }

  process.stdout.write(
    `manifestHash: ${shortHash(result.manifest.manifestHash, 16)}\n` +
      `contentHash:  ${shortHash(result.manifest.contentHash, 16)}\n` +
      `Saved result: ${savedResultPath}\n`,
  );

  if (options.report) {
    const reportDir = path.join(outDir, "reports");
    const reportPaths = writeReportBundle(result, reportDir, { format: "all" });
    process.stdout.write(
      `Generated reports:\n${reportPaths.map((p) => `  - ${p}`).join("\n")}\n`,
    );
  }

  if (options.failOnRegression) {
    const regressed = result.aggregates.comparisonsVsBaseline.filter(
      (c) => c.paretoTag === "single-dominates",
    );
    if (regressed.length > 0) {
      throw new CliError(
        `Regression detected (--fail-on-regression): baseline '${result.suite.baselineConfigId}' dominates comparator(s): ${regressed
          .map((c) => c.comparatorConfigId)
          .join(", ")}.`,
        EXIT_FAILURE,
      );
    }
  }
}
