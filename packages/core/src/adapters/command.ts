import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { scrubEnv } from "../security/env.js";
import type { AdapterContext, AdapterOutput, AgentAdapter } from "./types.js";
import { parseUsageOutput } from "./usage-parsers.js";

const ALLOWED_PLACEHOLDERS: ReadonlySet<string> = new Set([
  "worktree",
  "promptFile",
  "outputFile",
  "taskId",
  "role",
  "baseSha",
]);

export class CommandAdapterSecurityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CommandAdapterSecurityError";
  }
}

export interface CommandAdapterOptions {
  allowCommandAdapter: boolean;
}

function substituteArg(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{([^}]+)\}\}/g, (_match, rawKey: string) => {
    const key = rawKey.trim();
    if (!ALLOWED_PLACEHOLDERS.has(key)) {
      throw new CommandAdapterSecurityError(
        `Unsupported placeholder '{{${key}}}' in command adapter args. Allowed: ${Array.from(ALLOWED_PLACEHOLDERS).join(", ")}`,
      );
    }
    return values[key] ?? "";
  });
}

export function createCommandAdapter(opts: CommandAdapterOptions): AgentAdapter {
  if (!opts.allowCommandAdapter) {
    throw new CommandAdapterSecurityError(
      "Command adapter is disabled by default. Pass --allow-command-adapter to enable external command execution.",
    );
  }

  return {
    kind: "command",
    async execute(ctx: AdapterContext): Promise<AdapterOutput> {
      const cmd = ctx.agent.command;
      if (!cmd) {
        throw new CommandAdapterSecurityError(`Agent '${ctx.agent.id}' is missing 'command' config`);
      }

      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sb-cmd-"));
      const promptFile = path.join(tmpDir, "prompt.txt");
      const outputFile = path.join(tmpDir, "output.txt");
      fs.writeFileSync(promptFile, ctx.prompt, "utf8");

      const placeholders: Record<string, string> = {
        worktree: ctx.worktreePath,
        promptFile,
        outputFile,
        taskId: ctx.task.id,
        role: ctx.role,
        baseSha: ctx.baseSha,
      };
      const resolvedArgs = cmd.args.map((a) => substituteArg(a, placeholders));
      const maxBytes = cmd.maxOutputBytes || 16_777_216;
      const timeoutMs = Math.min(ctx.timeoutMs, cmd.timeoutSec * 1000);
      const started = performance.now();

      try {
        return await new Promise<AdapterOutput>((resolve) => {
          const child = spawn(cmd.bin, resolvedArgs, {
            shell: false,
            cwd: ctx.worktreePath,
            env: scrubEnv(process.env, cmd.envAllowlist),
            stdio: ["ignore", "pipe", "pipe"],
            windowsHide: true,
          });

          const outChunks: Buffer[] = [];
          const errChunks: Buffer[] = [];
          let outLen = 0;
          let errLen = 0;
          let timedOut = false;

          const abortHandler = (): void => {
            child.kill("SIGKILL");
          };
          ctx.signal.addEventListener("abort", abortHandler, { once: true });

          const timer = setTimeout(() => {
            timedOut = true;
            child.kill("SIGKILL");
          }, timeoutMs);

          child.stdout?.on("data", (chunk: Buffer) => {
            if (outLen < maxBytes) {
              const take = Math.min(chunk.length, maxBytes - outLen);
              outChunks.push(take === chunk.length ? chunk : chunk.subarray(0, take));
              outLen += take;
            }
          });

          child.stderr?.on("data", (chunk: Buffer) => {
            if (errLen < maxBytes) {
              const take = Math.min(chunk.length, maxBytes - errLen);
              errChunks.push(take === chunk.length ? chunk : chunk.subarray(0, take));
              errLen += take;
            }
          });

          child.on("error", (err) => {
            clearTimeout(timer);
            ctx.signal.removeEventListener("abort", abortHandler);
            resolve({
              exitCode: null,
              timedOut: false,
              wallClockMs: Math.round(performance.now() - started),
              usage: parseUsageOutput("none", ""),
              branchCheckPassed: null,
              claimedSuccess: null,
              rawStdout: "",
              rawStderr: err.message.slice(0, 1000),
              errorMessage: `Failed to spawn command '${cmd.bin}': ${err.message}`.slice(0, 1000),
            });
          });

          child.on("close", (code) => {
            clearTimeout(timer);
            ctx.signal.removeEventListener("abort", abortHandler);
            const rawStdout = Buffer.concat(outChunks).toString("utf8");
            const rawStderr = Buffer.concat(errChunks).toString("utf8");
            let usageSource = rawStdout;
            try {
              if (fs.existsSync(outputFile)) {
                const stat = fs.statSync(outputFile);
                if (stat.size > 0 && stat.size <= maxBytes) {
                  const fileText = fs.readFileSync(outputFile, "utf8");
                  if (fileText.trim().length > 0) {
                    usageSource = fileText;
                  }
                }
              }
            } catch {
              // Ignore unreadable/removed outputFile and fall back to stdout.
            }
            const usage = parseUsageOutput(cmd.usageParser, usageSource);
            resolve({
              exitCode: timedOut ? null : code,
              timedOut,
              wallClockMs: Math.round(performance.now() - started),
              usage,
              branchCheckPassed: null,
              claimedSuccess: null,
              rawStdout,
              rawStderr,
              errorMessage: timedOut
                ? `Command timed out after ${timeoutMs}ms`
                : code !== 0 && code !== null
                  ? `Command exited with status ${code}: ${rawStderr.trim()}`.slice(0, 1000)
                  : undefined,
            });
          });
        });
      } finally {
        try {
          fs.rmSync(tmpDir, { recursive: true, force: true });
        } catch {
          // Best-effort cleanup of temp prompt/output files.
        }
      }
    },
  };
}
