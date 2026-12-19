import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  FixtureStepSchema,
  SCHEMA_VERSION,
  type AgentConfig,
  type BenchmarkResult,
  type MergeConflictReport,
  type ResultConfigSummary,
  type ResultTaskSummary,
  type RunConfig,
  type SubAgentRun,
  type TaskSpec,
  type TrialOutcome,
  type TrialStatus,
  type VerifierSpec,
} from "../schema/index.js";
import { CommandAdapterSecurityError, createCommandAdapter } from "../adapters/command.js";
import { createFixtureAdapter } from "../adapters/fixture.js";
import type { AgentAdapter } from "../adapters/types.js";
import { detectAutoCrlf, execGit, getGitVersion, GitInfraError, resolveGitBinary } from "../git/exec.js";
import { analyzeMergeConflicts } from "../git/merge-tree.js";
import {
  commitWorktreeChanges,
  createWorktree,
  getWorktreeDiff,
  getWorktreeRoot,
  removeWorktree,
} from "../git/worktree.js";
import { calculateCost } from "../pricing/calculate.js";
import { sumTokenUsage } from "../pricing/normalize.js";
import { sanitizeControlChars } from "../report/escape.js";
import { scrubEnv } from "../security/env.js";
import { assertSafeRelativePath, resolveSafePath } from "../security/paths.js";
import { parseYamlSafe } from "../security/yaml.js";
import { aggregateSuite, buildPairedTasks } from "../stats/aggregate.js";
import {
  loadDefaultPricingTable,
  loadPricingTable,
  loadSuiteSpec,
  loadTaskSpec,
} from "./loader.js";
import { buildRunManifest } from "./manifest.js";

const FixtureScriptSchema = z.array(FixtureStepSchema);

export class RunConfigUsageError extends Error {
  readonly exitCode = 2;

  constructor(message: string) {
    super(message);
    this.name = "RunConfigUsageError";
  }
}

interface VerifierOutcome {
  exitCode: number | null;
  passed: boolean;
  timedOut: boolean;
  wallClockMs: number;
  stdout: string;
  stderr: string;
}

async function runVerifier(
  verifier: VerifierSpec,
  cwd: string,
  maxOutputBytes = 16_777_216,
): Promise<VerifierOutcome> {
  const started = performance.now();
  const timeoutMs = verifier.timeoutSec * 1000;

  return new Promise<VerifierOutcome>((resolve) => {
    const child = spawn(verifier.command, verifier.args, {
      shell: false,
      cwd,
      env: scrubEnv(process.env, verifier.envAllowlist),
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });

    const outChunks: Buffer[] = [];
    const errChunks: Buffer[] = [];
    let outLen = 0;
    let errLen = 0;
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);

    child.stdout?.on("data", (chunk: Buffer) => {
      if (outLen < maxOutputBytes) {
        const take = Math.min(chunk.length, maxOutputBytes - outLen);
        outChunks.push(take === chunk.length ? chunk : chunk.subarray(0, take));
        outLen += take;
      }
    });

    child.stderr?.on("data", (chunk: Buffer) => {
      if (errLen < maxOutputBytes) {
        const take = Math.min(chunk.length, maxOutputBytes - errLen);
        errChunks.push(take === chunk.length ? chunk : chunk.subarray(0, take));
        errLen += take;
      }
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({
        exitCode: null,
        passed: false,
        timedOut: false,
        wallClockMs: Math.round(performance.now() - started),
        stdout: "",
        stderr: err.message.slice(0, 1000),
      });
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({
        exitCode: timedOut ? null : code,
        passed: !timedOut && code === verifier.expectedExitCode,
        timedOut,
        wallClockMs: Math.round(performance.now() - started),
        stdout: Buffer.concat(outChunks).toString("utf8"),
        stderr: Buffer.concat(errChunks).toString("utf8"),
      });
    });
  });
}

function makeShortId(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 8);
}

function toConfigSummary(cfg: AgentConfig): ResultConfigSummary {
  return {
    id: cfg.id,
    label: cfg.label,
    strategy: cfg.strategy,
    agentCount: cfg.agentCount,
    adapter: cfg.adapter,
    model: cfg.model,
    provider: cfg.provider,
  };
}

function toTaskSummary(task: TaskSpec): ResultTaskSummary {
  return {
    id: task.id,
    title: task.title,
    repoId: task.repoId,
    coupling: task.coupling,
    difficulty: task.difficulty,
    language: task.language,
  };
}

export interface ExecuteSuiteResult {
  result: BenchmarkResult;
  outDir: string;
  resultPath: string;
  manifestPath: string;
}

/**
 * Executes a full paired benchmark suite on isolated git worktrees, performs non-destructive
 * `git merge-tree` conflict analysis and semantic conflict detection, and writes
 * `result.json`, `manifest.json`, `patches/`, and `logs/`.
 */
export async function executeSuite(runConfig: RunConfig): Promise<ExecuteSuiteResult> {
  if (runConfig.concurrency > 1) {
    throw new RunConfigUsageError(
      `concurrency > 1 is not implemented in v0.1 (received ${runConfig.concurrency}); use --concurrency 1`,
    );
  }
  const startedAt = new Date().toISOString();
  const suitePath = path.resolve(runConfig.suitePath);
  const suiteDir = path.dirname(suitePath);
  const suite = loadSuiteSpec(suitePath);

  const selectedConfigs = runConfig.onlyConfigs?.length
    ? suite.configs.filter((c) => runConfig.onlyConfigs?.includes(c.id))
    : suite.configs;
  if (selectedConfigs.length === 0) {
    throw new RunConfigUsageError("No agent configurations matched --only-configs");
  }
  if (!selectedConfigs.some((c) => c.id === suite.baselineConfigId)) {
    throw new RunConfigUsageError(
      `--only-configs must include baselineConfigId '${suite.baselineConfigId}'`,
    );
  }

  for (const cfg of selectedConfigs) {
    if (cfg.adapter === "command" && !runConfig.allowCommandAdapter) {
      throw new CommandAdapterSecurityError(
        `Config '${cfg.id}' uses adapter 'command', which requires explicit allowCommandAdapter: true`,
      );
    }
  }

  const gitBin = resolveGitBinary(runConfig.gitBin);
  const gitVersion = getGitVersion(gitBin);

  const pricing = runConfig.pricingPath
    ? loadPricingTable(path.resolve(runConfig.pricingPath))
    : suite.pricingFile
      ? loadPricingTable(resolveSafePath(suiteDir, suite.pricingFile))
      : loadDefaultPricingTable();

  const tasks: TaskSpec[] = [];
  for (const relTaskPath of suite.tasks) {
    const task = loadTaskSpec(relTaskPath, suiteDir);
    if (runConfig.onlyTasks?.length && !runConfig.onlyTasks.includes(task.id)) {
      continue;
    }
    tasks.push(task);
  }
  if (tasks.length === 0) {
    throw new RunConfigUsageError("No tasks matched the suite / --only-tasks filter");
  }

  // Build adapters per config.
  const adapters = new Map<string, AgentAdapter>();
  for (const cfg of selectedConfigs) {
    if (cfg.adapter === "command") {
      adapters.set(cfg.id, createCommandAdapter({ allowCommandAdapter: runConfig.allowCommandAdapter }));
    } else if (cfg.fixture) {
      const scriptPath = resolveSafePath(suiteDir, cfg.fixture.scriptFile);
      const rawText = fs.readFileSync(scriptPath, "utf8");
      const rawParsed: unknown = scriptPath.endsWith(".json")
        ? JSON.parse(rawText)
        : parseYamlSafe(rawText);
      const steps = FixtureScriptSchema.parse(rawParsed);
      adapters.set(
        cfg.id,
        createFixtureAdapter({
          steps,
          fixturesRoot: path.dirname(scriptPath),
          gitBin,
        }),
      );
    }
  }

  const runId = `run-${startedAt.replace(/[:.]/g, "-")}-${makeShortId(suite.id + startedAt)}`;
  const shortRun = makeShortId(runId);
  const outDir = path.resolve(runConfig.outDir);
  const patchesDir = path.join(outDir, "patches");
  const logsDir = path.join(outDir, "logs");
  fs.mkdirSync(patchesDir, { recursive: true });
  fs.mkdirSync(logsDir, { recursive: true });

  const crlfRepos: string[] = [];
  const checkedRepos = new Set<string>();
  const trials: TrialOutcome[] = [];

  for (const task of tasks) {
    const repoPath = resolveSafePath(suiteDir, task.repoPath);
    if (!checkedRepos.has(repoPath)) {
      checkedRepos.add(repoPath);
      const autocrlf = await detectAutoCrlf(repoPath, gitBin);
      if (autocrlf === "true") {
        crlfRepos.push(task.repoId);
      }
    }

    const revRes = await execGit(["rev-parse", `${task.baseCommit}^{commit}`], {
      cwd: repoPath,
      gitBin,
    });
    if (revRes.exitCode !== 0) {
      throw new GitInfraError(
        `Cannot resolve baseCommit '${task.baseCommit}' in repo '${repoPath}': ${revRes.stderr.trim()}`,
        { gitExitCode: revRes.exitCode, stderr: revRes.stderr },
      );
    }
    const baseSha = revRes.stdout.trim();
    const wtRoot = getWorktreeRoot(repoPath, runConfig.worktreeRoot);
    fs.mkdirSync(wtRoot, { recursive: true });

    for (let trialIndex = 0; trialIndex < suite.trialsPerTask; trialIndex += 1) {
      for (const cfg of selectedConfigs) {
        const trialId = `${task.id}__${cfg.id}__t${trialIndex}`;
        const safeTrialKey = assertSafeRelativePath(trialId);
        const adapter = adapters.get(cfg.id);
        if (!adapter) {
          throw new Error(`No adapter initialized for config '${cfg.id}'`);
        }

        const createdWorktrees: string[] = [];
        const createdBranches: string[] = [];
        let hadError = false;
        const trialStart = performance.now();

        try {
          const subAgents: SubAgentRun[] = [];
          const branchNames: string[] = [];
          let conflict: MergeConflictReport | null = null;
          let status: TrialStatus = "fail";
          let passed = false;
          let verifierExitCode: number | null = null;
          let verifierPassed = false;
          let errorMessage: string | undefined;
          let combinedPatch = "";
          const logParts: string[] = [];

          if (cfg.strategy === "single" || cfg.agentCount === 1) {
            const wtPath = path.join(wtRoot, `${shortRun}-${makeShortId(trialId)}-w0`);
            await createWorktree(repoPath, wtPath, baseSha, gitBin);
            createdWorktrees.push(wtPath);

            const controller = new AbortController();
            const out = await adapter.execute({
              task,
              agent: cfg,
              role: "solo",
              workerIndex: 0,
              worktreePath: wtPath,
              prompt: task.prompt,
              baseSha,
              timeoutMs: (cfg.wallClockBudgetSec ?? 300) * 1000,
              signal: controller.signal,
            });
            const pricedUsage =
              cfg.adapter === "fixture" || out.usage.costUsd !== null
                ? out.usage
                : calculateCost(out.usage, cfg.model, pricing);
            const branchName = `sb/${shortRun}/${makeShortId(trialId)}/w0`;
            createdBranches.push(branchName);
            await commitWorktreeChanges(wtPath, branchName, `swarmbench ${trialId} w0`, gitBin);
            combinedPatch = await getWorktreeDiff(wtPath, baseSha, gitBin);
            logParts.push(`[solo]\n${out.rawStdout}\n${out.rawStderr}`);

            subAgents.push({
              role: "solo",
              workerIndex: 0,
              branchName,
              wallClockMs: out.wallClockMs,
              exitCode: out.exitCode,
              branchCheckPassed: out.branchCheckPassed,
              claimedSuccess: out.claimedSuccess,
              usage: pricedUsage,
              patchBytes: Buffer.byteLength(combinedPatch, "utf8"),
              logRef: `logs/${safeTrialKey}.log`,
            });

            if (out.timedOut) {
              status = "timeout";
              errorMessage = sanitizeControlChars(out.errorMessage ?? "Agent timed out", 1000);
            } else if (out.exitCode !== 0) {
              status = "error";
              hadError = true;
              errorMessage = sanitizeControlChars(
                out.errorMessage ?? `Agent exited with code ${out.exitCode}`,
                1000,
              );
            } else {
              const ver = await runVerifier(task.verifier, wtPath);
              verifierExitCode = ver.exitCode;
              verifierPassed = ver.passed;
              logParts.push(`[verifier exit=${ver.exitCode}]\n${ver.stdout}\n${ver.stderr}`);
              if (ver.timedOut) {
                status = "timeout";
                errorMessage = "Verifier timed out";
              } else if (ver.passed) {
                status = "pass";
                passed = true;
              } else {
                status = "fail";
              }
            }
          } else if (cfg.strategy === "sequential-handoff") {
            let parentSha = baseSha;
            let anyTimeout = false;
            let anyErr = false;
            let lastWtPath = "";

            for (let w = 0; w < cfg.agentCount; w += 1) {
              const wtPath = path.join(wtRoot, `${shortRun}-${makeShortId(trialId)}-w${w}`);
              await createWorktree(repoPath, wtPath, parentSha, gitBin);
              createdWorktrees.push(wtPath);
              lastWtPath = wtPath;

              const subtask =
                suite.fairnessMode === "oracle-decomposition" ? task.subtasks?.[w] : undefined;
              const role = w === 0 ? "coordinator" : "worker";
              const controller = new AbortController();
              const out = await adapter.execute({
                task,
                agent: cfg,
                role,
                workerIndex: w,
                worktreePath: wtPath,
                prompt: w === 0 ? task.prompt : (subtask?.prompt ?? task.prompt),
                baseSha: parentSha,
                timeoutMs: (cfg.wallClockBudgetSec ?? 300) * 1000,
                signal: controller.signal,
              });
              const pricedUsage =
                cfg.adapter === "fixture" || out.usage.costUsd !== null
                  ? out.usage
                  : calculateCost(out.usage, cfg.model, pricing);
              const branchName = `sb/${shortRun}/${makeShortId(trialId)}/w${w}`;
              createdBranches.push(branchName);
              branchNames.push(branchName);
              parentSha = await commitWorktreeChanges(wtPath, branchName, `swarmbench ${trialId} w${w}`, gitBin);
              const patch = await getWorktreeDiff(wtPath, baseSha, gitBin);
              combinedPatch = patch;
              logParts.push(`[w${w} ${role}]\n${out.rawStdout}\n${out.rawStderr}`);

              subAgents.push({
                role,
                workerIndex: w,
                branchName,
                wallClockMs: out.wallClockMs,
                exitCode: out.exitCode,
                branchCheckPassed: out.branchCheckPassed,
                claimedSuccess: out.claimedSuccess,
                usage: pricedUsage,
                patchBytes: Buffer.byteLength(patch, "utf8"),
                logRef: `logs/${safeTrialKey}.log`,
              });

              if (out.timedOut) {
                anyTimeout = true;
                errorMessage = sanitizeControlChars(out.errorMessage ?? "Worker timed out", 1000);
                break;
              }
              if (out.exitCode !== 0) {
                anyErr = true;
                hadError = true;
                errorMessage = sanitizeControlChars(
                  out.errorMessage ?? `Worker ${w} exited with code ${out.exitCode}`,
                  1000,
                );
                break;
              }
            }

            conflict = {
              hasConflicts: false,
              mergeTreeExitCode: 0,
              baseSha,
              branchOrder: branchNames,
              mergedTreeOid: null,
              files: [],
              categories: {
                content: 0,
                "modify/delete": 0,
                "add/add": 0,
                "rename/delete": 0,
                "rename/rename": 0,
                "directory/file": 0,
                other: 0,
              },
              manifestLockfileOnly: false,
              pairwiseSummary: [],
              semanticConflict: false,
            };

            if (anyTimeout) {
              status = "timeout";
            } else if (anyErr) {
              status = "error";
            } else if (lastWtPath) {
              const ver = await runVerifier(task.verifier, lastWtPath);
              verifierExitCode = ver.exitCode;
              verifierPassed = ver.passed;
              logParts.push(`[verifier exit=${ver.exitCode}]\n${ver.stdout}\n${ver.stderr}`);
              if (ver.timedOut) {
                status = "timeout";
                errorMessage = "Verifier timed out";
              } else if (ver.passed) {
                status = "pass";
                passed = true;
              } else {
                status = "fail";
              }
            }
          } else {
            // parallel-worktrees
            let anyTimeout = false;
            let anyErr = false;

            const settled = await Promise.allSettled(
              Array.from({ length: cfg.agentCount }, async (_unused, w) => {
                const wtPath = path.join(wtRoot, `${shortRun}-${makeShortId(trialId)}-w${w}`);
                createdWorktrees.push(wtPath);
                await createWorktree(repoPath, wtPath, baseSha, gitBin);

                const subtask =
                  suite.fairnessMode === "oracle-decomposition" ? task.subtasks?.[w] : undefined;
                const controller = new AbortController();
                const out = await adapter.execute({
                  task,
                  agent: cfg,
                  role: "worker",
                  workerIndex: w,
                  worktreePath: wtPath,
                  prompt: subtask?.prompt ?? task.prompt,
                  baseSha,
                  timeoutMs: (cfg.wallClockBudgetSec ?? 300) * 1000,
                  signal: controller.signal,
                });

                let branchCheckPassed = out.branchCheckPassed;
                if (branchCheckPassed === null && subtask?.branchCheck && out.exitCode === 0 && !out.timedOut) {
                  const localCheck = await runVerifier(subtask.branchCheck, wtPath);
                  branchCheckPassed = localCheck.passed;
                }

                const branchName = `sb/${shortRun}/${makeShortId(trialId)}/w${w}`;
                createdBranches.push(branchName);
                await commitWorktreeChanges(wtPath, branchName, `swarmbench ${trialId} w${w}`, gitBin);
                const workerPatch = await getWorktreeDiff(wtPath, baseSha, gitBin);
                const pricedUsage =
                  cfg.adapter === "fixture" || out.usage.costUsd !== null
                    ? out.usage
                    : calculateCost(out.usage, cfg.model, pricing);

                return { w, branchName, out, branchCheckPassed, workerPatch, pricedUsage };
              }),
            );

            const firstRejected = settled.find((r) => r.status === "rejected");
            if (firstRejected && firstRejected.status === "rejected") {
              hadError = true;
              throw firstRejected.reason;
            }
            const workerResults = settled
              .filter(
                (r): r is PromiseFulfilledResult<{
                  w: number;
                  branchName: string;
                  out: Awaited<ReturnType<AgentAdapter["execute"]>>;
                  branchCheckPassed: boolean | null;
                  workerPatch: string;
                  pricedUsage: ReturnType<typeof calculateCost>;
                }> => r.status === "fulfilled",
              )
              .map((r) => r.value);

            workerResults.sort((a, b) => a.w - b.w);
            for (const wr of workerResults) {
              branchNames.push(wr.branchName);
              logParts.push(`[w${wr.w}]\n${wr.out.rawStdout}\n${wr.out.rawStderr}`);
              subAgents.push({
                role: "worker",
                workerIndex: wr.w,
                branchName: wr.branchName,
                wallClockMs: wr.out.wallClockMs,
                exitCode: wr.out.exitCode,
                branchCheckPassed: wr.branchCheckPassed,
                claimedSuccess: wr.out.claimedSuccess,
                usage: wr.pricedUsage,
                patchBytes: Buffer.byteLength(wr.workerPatch, "utf8"),
                logRef: `logs/${safeTrialKey}.log`,
              });
              if (wr.out.timedOut) {
                anyTimeout = true;
                errorMessage = sanitizeControlChars(
                  wr.out.errorMessage ?? `Worker ${wr.w} timed out`,
                  1000,
                );
              } else if (wr.out.exitCode !== 0) {
                anyErr = true;
                hadError = true;
                errorMessage = sanitizeControlChars(
                  wr.out.errorMessage ?? `Worker ${wr.w} exited with code ${wr.out.exitCode}`,
                  1000,
                );
              }
            }

            if (anyTimeout) {
              status = "timeout";
            } else if (anyErr) {
              status = "error";
            } else {
              conflict = await analyzeMergeConflicts(repoPath, baseSha, branchNames, gitBin);
              if (conflict.mergeTreeExitCode !== 0 || conflict.hasConflicts) {
                status = "conflict";
                passed = false;
              } else if (!conflict.mergedTreeOid) {
                status = "error";
                hadError = true;
                errorMessage = "git merge-tree exited 0 without returning a mergedTreeOid";
              } else {
                const commitTreeRes = await execGit(
                  [
                    "-c",
                    "user.name=swarmbench",
                    "-c",
                    "user.email=swarmbench@local",
                    "commit-tree",
                    conflict.mergedTreeOid,
                    "-p",
                    baseSha,
                    "-m",
                    `swarmbench merged ${trialId}`,
                  ],
                  { cwd: repoPath, gitBin },
                );
                if (commitTreeRes.exitCode !== 0) {
                  throw new GitInfraError(
                    `git commit-tree failed for ${trialId}: ${commitTreeRes.stderr.trim()}`,
                    { gitExitCode: commitTreeRes.exitCode, stderr: commitTreeRes.stderr },
                  );
                }
                const mergedCommitSha = commitTreeRes.stdout.trim();
                const verifyWtPath = path.join(wtRoot, `${shortRun}-${makeShortId(trialId)}-ver`);
                await createWorktree(repoPath, verifyWtPath, mergedCommitSha, gitBin);
                createdWorktrees.push(verifyWtPath);

                combinedPatch = await getWorktreeDiff(verifyWtPath, baseSha, gitBin);
                const ver = await runVerifier(task.verifier, verifyWtPath);
                verifierExitCode = ver.exitCode;
                verifierPassed = ver.passed;
                logParts.push(`[verifier exit=${ver.exitCode}]\n${ver.stdout}\n${ver.stderr}`);

                if (ver.timedOut) {
                  status = "timeout";
                  errorMessage = "Post-merge verifier timed out";
                } else if (ver.passed) {
                  status = "pass";
                  passed = true;
                } else {
                  const anyWorkerPassed = subAgents.some(
                    (s) => s.branchCheckPassed === true || s.claimedSuccess === true,
                  );
                  if (anyWorkerPassed) {
                    conflict.semanticConflict = true;
                    conflict.semanticConflictDetail =
                      "git merge-tree succeeded cleanly (exit 0) and at least one worker branch check/claim passed, but post-merge verifier failed.";
                    status = "semantic-conflict";
                  } else {
                    status = "fail";
                  }
                }
              }
            }
          }

          const patchRel = `patches/${safeTrialKey}.patch`;
          const logRel = `logs/${safeTrialKey}.log`;
          fs.writeFileSync(path.join(outDir, patchRel), combinedPatch, "utf8");
          fs.writeFileSync(
            path.join(outDir, logRel),
            sanitizeControlChars(logParts.join("\n---\n"), 262_144),
            "utf8",
          );

          const totalUsage = sumTokenUsage(subAgents.map((s) => s.usage));
          const outcome: TrialOutcome = {
            trialId,
            taskId: task.id,
            repoId: task.repoId,
            coupling: task.coupling,
            configId: cfg.id,
            trialIndex,
            status,
            passed,
            verifierExitCode,
            verifierPassed,
            wallClockMs: Math.round(performance.now() - trialStart),
            totalUsage,
            subAgents,
            conflict,
            patchRef: patchRel,
            provenance: runConfig.provenance,
          };
          if (errorMessage !== undefined) {
            outcome.errorMessage = errorMessage;
          }
          trials.push(outcome);
        } finally {
          if (!(hadError && runConfig.keepWorktreesOnError)) {
            for (const wtPath of createdWorktrees) {
              await removeWorktree(repoPath, wtPath, gitBin);
            }
            for (const branch of createdBranches) {
              await execGit(["branch", "-D", branch], { cwd: repoPath, gitBin });
            }
          }
        }
      }
    }
  }

  const configSummaries = selectedConfigs.map(toConfigSummary);
  const taskSummaries = tasks.map(toTaskSummary);
  const baselineId = suite.baselineConfigId;

  const pairedTasks = configSummaries
    .filter((c) => c.id !== baselineId)
    .flatMap((c) => buildPairedTasks(baselineId, c.id, trials, taskSummaries));

  const aggregates = aggregateSuite(
    {
      configs: configSummaries,
      tasks: taskSummaries,
      trials,
      baselineConfigId: baselineId,
    },
    {
      empiricalOnly: false,
      couplingFilter: "all",
      seed: suite.seed,
      bootstrapIterations: runConfig.bootstrapIterations,
    },
  );

  const finishedAt = new Date().toISOString();
  const manifest = buildRunManifest({
    runId,
    startedAt,
    finishedAt,
    suiteId: suite.id,
    fairnessMode: suite.fairnessMode,
    provenance: runConfig.provenance,
    seed: suite.seed,
    bootstrapIterations: runConfig.bootstrapIterations,
    toolVersion: "0.1.0",
    gitVersion,
    pricingAsOf: pricing.asOf,
    pricingSha256: pricing.sha256,
    tasks,
    configs: selectedConfigs,
    trials,
    crlfWarning:
      crlfRepos.length > 0
        ? `core.autocrlf=true detected in repos: ${crlfRepos.join(", ")}. Line endings may cause noisy diffs/conflicts.`
        : undefined,
  });

  const result: BenchmarkResult = {
    schemaVersion: SCHEMA_VERSION,
    suite: {
      id: suite.id,
      name: suite.name,
      description: suite.description,
      fairnessMode: suite.fairnessMode,
      baselineConfigId: baselineId,
      trialsPerTask: suite.trialsPerTask,
    },
    provenance: runConfig.provenance,
    syntheticNotice: null,
    manifest,
    configs: configSummaries,
    tasks: taskSummaries,
    trials,
    pairedTasks,
    aggregates,
  };

  const resultPath = path.join(outDir, "result.json");
  const manifestPath = path.join(outDir, "manifest.json");
  fs.writeFileSync(resultPath, JSON.stringify(result, null, 2) + "\n", "utf8");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  return { result, outDir, resultPath, manifestPath };
}
