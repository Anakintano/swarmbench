import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  BenchmarkResultSchema,
  PricingTableSchema,
  SuiteSpecSchema,
  TaskSpecSchema,
} from "@swarmbench/core";
import {
  assertSafeRelativePath,
  canonicalizeJson,
  loadTaskSpec,
  loadYamlFile,
  resolveSafePath,
  sha256Hex,
} from "@swarmbench/core/node";
import { CliError, EXIT_FAILURE, EXIT_INFRA, EXIT_USAGE } from "../util/exit-codes.js";
import { formatZodIssues, hasSyntheticData, shortHash } from "../util/format.js";

export type ValidateKind = "task" | "suite" | "result" | "pricing";

export interface ValidateOptions {
  kind?: string;
}

const VALID_KINDS = new Set<ValidateKind>(["task", "suite", "result", "pricing"]);

function inferKindFromContent(raw: unknown, filePath: string): ValidateKind {
  const base = path.basename(filePath).toLowerCase();
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    if ("trials" in obj && "manifest" in obj && "aggregates" in obj) {
      return "result";
    }
    if ("models" in obj && "currency" in obj && "asOf" in obj) {
      return "pricing";
    }
    if ("tasks" in obj && "configs" in obj && "baselineConfigId" in obj) {
      return "suite";
    }
    if ("verifier" in obj && "coupling" in obj && "baseCommit" in obj) {
      return "task";
    }
  }
  if (base.includes("pricing")) {
    return "pricing";
  }
  if (base.includes("result") || base.includes("synthetic-suite")) {
    return "result";
  }
  if (base.includes("suite")) {
    return "suite";
  }
  return "task";
}

function parseExplicitKind(raw: string): ValidateKind {
  const normalized = raw.trim().toLowerCase() as ValidateKind;
  if (!VALID_KINDS.has(normalized)) {
    throw new CliError(
      `Invalid --kind '${raw}'. Expected one of: task, suite, result, pricing.`,
      EXIT_USAGE,
    );
  }
  return normalized;
}

async function readStructuredFile(filePath: string): Promise<unknown> {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".yaml" || ext === ".yml") {
    return loadYamlFile(filePath);
  }
  let text: string;
  try {
    text = await readFile(filePath, "utf8");
  } catch (err) {
    throw new CliError(
      `Failed to read '${filePath}': ${err instanceof Error ? err.message : String(err)}`,
      EXIT_INFRA,
    );
  }
  try {
    return JSON.parse(text) as unknown;
  } catch (err) {
    throw new CliError(
      `Invalid JSON in '${filePath}': ${err instanceof Error ? err.message : String(err)}`,
      EXIT_FAILURE,
    );
  }
}

function assertLexicalSafeRepoPath(baseDir: string, repoPath: string): void {
  assertSafeRelativePath(repoPath);
  const rootResolved = path.resolve(baseDir);
  const candidate = path.resolve(rootResolved, repoPath);
  const rootCmp = process.platform === "win32" ? rootResolved.toLowerCase() : rootResolved;
  const candCmp = process.platform === "win32" ? candidate.toLowerCase() : candidate;
  const prefix = rootCmp.endsWith(path.sep) ? rootCmp : rootCmp + path.sep;
  if (candCmp !== rootCmp && !candCmp.startsWith(prefix)) {
    throw new CliError(`Path '${repoPath}' escapes allowed root '${baseDir}'.`, EXIT_FAILURE);
  }
}

export async function runValidateCommand(fileArg: string, options: ValidateOptions): Promise<void> {
  if (!fileArg || fileArg.includes("\0") || /^\\\\[.?]\\/.test(fileArg)) {
    throw new CliError(`Invalid file path '${fileArg}'.`, EXIT_USAGE);
  }

  const absPath = path.resolve(process.cwd(), fileArg);
  const raw = await readStructuredFile(absPath);
  const kind = options.kind ? parseExplicitKind(options.kind) : inferKindFromContent(raw, absPath);
  const baseDir = path.dirname(absPath);

  if (kind === "task") {
    const parsed = TaskSpecSchema.safeParse(raw);
    if (!parsed.success) {
      throw new CliError(
        `Validation failed (task) for '${fileArg}':\n${formatZodIssues(parsed.error.issues)}`,
        EXIT_FAILURE,
      );
    }
    const task = parsed.data;
    // Standalone template tasks may reference repos that are not yet cloned locally.
    assertLexicalSafeRepoPath(baseDir, task.repoPath);
    process.stdout.write(
      `OK [task] ${fileArg}\n` +
        `  id=${task.id}  coupling=${task.coupling}  difficulty=${task.difficulty}  language=${task.language}\n` +
        `  repoId=${task.repoId}  baseCommit=${shortHash(task.baseCommit, 12)}\n`,
    );
    return;
  }

  if (kind === "suite") {
    const parsed = SuiteSpecSchema.safeParse(raw);
    if (!parsed.success) {
      throw new CliError(
        `Validation failed (suite) for '${fileArg}':\n${formatZodIssues(parsed.error.issues)}`,
        EXIT_FAILURE,
      );
    }
    const suite = parsed.data;
    for (const taskRel of suite.tasks) {
      assertSafeRelativePath(taskRel);
      const taskAbs = resolveSafePath(baseDir, taskRel);
      if (existsSync(taskAbs)) {
        const task = loadTaskSpec(taskAbs);
        assertSafeRelativePath(task.repoPath);
        resolveSafePath(baseDir, task.repoPath);
      }
    }
    for (const cfg of suite.configs) {
      if (cfg.fixture?.scriptFile) {
        assertSafeRelativePath(cfg.fixture.scriptFile);
        resolveSafePath(baseDir, cfg.fixture.scriptFile);
      }
    }
    if (suite.pricingFile) {
      assertSafeRelativePath(suite.pricingFile);
      resolveSafePath(baseDir, suite.pricingFile);
    }
    process.stdout.write(
      `OK [suite] ${fileArg}\n` +
        `  id=${suite.id}  fairnessMode=${suite.fairnessMode}  baseline=${suite.baselineConfigId}\n` +
        `  tasks=${suite.tasks.length}  configs=${suite.configs.length}  trialsPerTask=${suite.trialsPerTask}  seed=${suite.seed}\n`,
    );
    return;
  }

  if (kind === "pricing") {
    const parsed = PricingTableSchema.safeParse(raw);
    if (!parsed.success) {
      throw new CliError(
        `Validation failed (pricing) for '${fileArg}':\n${formatZodIssues(parsed.error.issues)}`,
        EXIT_FAILURE,
      );
    }
    const table = parsed.data;
    const copy: Record<string, unknown> = { ...(table as Record<string, unknown>) };
    delete copy.sha256;
    const expectedSha = sha256Hex(canonicalizeJson(copy));
    if (table.sha256 !== expectedSha) {
      throw new CliError(
        `Pricing table sha256 mismatch in '${fileArg}': recorded ${table.sha256}, computed ${expectedSha}`,
        EXIT_FAILURE,
      );
    }
    const modelCount = Object.keys(table.models).length;
    process.stdout.write(
      `OK [pricing] ${fileArg}\n` +
        `  asOf=${table.asOf}  currency=${table.currency}  models=${modelCount}  sha256=${shortHash(table.sha256, 12)}\n`,
    );
    return;
  }

  const parsed = BenchmarkResultSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CliError(
      `Validation failed (result) for '${fileArg}':\n${formatZodIssues(parsed.error.issues)}`,
      EXIT_FAILURE,
    );
  }
  const result = parsed.data;
  const synthNote = hasSyntheticData(result)
    ? `  notice=${result.syntheticNotice?.syntheticLabel ?? "MIXED SYNTHETIC TRIALS (not purely empirical)"}\n`
    : "";
  process.stdout.write(
    `OK [result] ${fileArg}\n` +
      `  suiteId=${result.suite.id}  provenance=${result.provenance}  fairnessMode=${result.suite.fairnessMode}\n` +
      `  tasks=${result.tasks.length}  configs=${result.configs.length}  trials=${result.trials.length}  manifestHash=${shortHash(result.manifest.manifestHash, 12)}\n` +
      synthNote,
  );
}
