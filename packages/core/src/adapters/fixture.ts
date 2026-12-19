import fs from "node:fs";
import type { FixtureStep } from "../schema/index.js";
import { execGit } from "../git/exec.js";
import { UNKNOWN_USAGE } from "../pricing/normalize.js";
import { resolveSafePath } from "../security/paths.js";
import type { AdapterContext, AdapterOutput, AgentAdapter } from "./types.js";

export interface FixtureAdapterOptions {
  steps: readonly FixtureStep[];
  fixturesRoot: string;
  gitBin?: string | undefined;
}

export function createFixtureAdapter(opts: FixtureAdapterOptions): AgentAdapter {
  return {
    kind: "fixture",
    async execute(ctx: AdapterContext): Promise<AdapterOutput> {
      const step =
        opts.steps.find(
          (s) =>
            s.taskId === ctx.task.id &&
            s.role === ctx.role &&
            (s.workerIndex === undefined || s.workerIndex === ctx.workerIndex),
        ) ?? null;

      if (!step) {
        return {
          exitCode: 1,
          timedOut: false,
          wallClockMs: 0,
          usage: { ...UNKNOWN_USAGE },
          branchCheckPassed: false,
          claimedSuccess: false,
          rawStdout: "",
          rawStderr: `No fixture step matched task='${ctx.task.id}' role='${ctx.role}' workerIndex=${ctx.workerIndex}`,
          errorMessage: `Missing fixture step for ${ctx.task.id}/${ctx.role}/${ctx.workerIndex}`,
        };
      }

      if (step.simulateTimeout) {
        return {
          exitCode: null,
          timedOut: true,
          wallClockMs: step.wallClockMs,
          usage: step.usage ?? { ...UNKNOWN_USAGE },
          branchCheckPassed: step.branchCheckPassed ?? false,
          claimedSuccess: step.claimedSuccess ?? false,
          rawStdout: "",
          rawStderr: "Simulated fixture timeout",
          errorMessage: "Fixture simulated timeout",
        };
      }

      if (step.simulateError) {
        return {
          exitCode: 1,
          timedOut: false,
          wallClockMs: step.wallClockMs,
          usage: step.usage ?? { ...UNKNOWN_USAGE },
          branchCheckPassed: step.branchCheckPassed ?? false,
          claimedSuccess: step.claimedSuccess ?? false,
          rawStdout: "",
          rawStderr: step.simulateError.slice(0, 1000),
          errorMessage: step.simulateError.slice(0, 1000),
        };
      }

      if (step.patchFile) {
        const patchPath = resolveSafePath(opts.fixturesRoot, step.patchFile);
        if (!fs.existsSync(patchPath)) {
          return {
            exitCode: 1,
            timedOut: false,
            wallClockMs: step.wallClockMs,
            usage: step.usage ?? { ...UNKNOWN_USAGE },
            branchCheckPassed: false,
            claimedSuccess: false,
            rawStdout: "",
            rawStderr: `Fixture patch file not found: ${step.patchFile}`,
            errorMessage: `Fixture patch file not found: ${step.patchFile}`,
          };
        }
        const checkRes = await execGit(["apply", "--check", patchPath], {
          cwd: ctx.worktreePath,
          gitBin: opts.gitBin,
        });
        if (checkRes.exitCode !== 0) {
          return {
            exitCode: checkRes.exitCode,
            timedOut: false,
            wallClockMs: step.wallClockMs,
            usage: step.usage ?? { ...UNKNOWN_USAGE },
            branchCheckPassed: false,
            claimedSuccess: false,
            rawStdout: checkRes.stdout,
            rawStderr: checkRes.stderr.slice(0, 1000),
            errorMessage: `git apply --check failed: ${checkRes.stderr.trim()}`.slice(0, 1000),
          };
        }
        const applyRes = await execGit(["apply", patchPath], {
          cwd: ctx.worktreePath,
          gitBin: opts.gitBin,
        });
        if (applyRes.exitCode !== 0) {
          return {
            exitCode: applyRes.exitCode,
            timedOut: false,
            wallClockMs: step.wallClockMs,
            usage: step.usage ?? { ...UNKNOWN_USAGE },
            branchCheckPassed: false,
            claimedSuccess: false,
            rawStdout: applyRes.stdout,
            rawStderr: applyRes.stderr.slice(0, 1000),
            errorMessage: `git apply failed: ${applyRes.stderr.trim()}`.slice(0, 1000),
          };
        }
      }

      return {
        exitCode: 0,
        timedOut: false,
        wallClockMs: step.wallClockMs,
        usage: step.usage ?? { ...UNKNOWN_USAGE },
        branchCheckPassed: step.branchCheckPassed ?? null,
        claimedSuccess: step.claimedSuccess ?? null,
        rawStdout: "",
        rawStderr: "",
      };
    },
  };
}
