import { spawn, spawnSync } from "node:child_process";
import { scrubEnv } from "../security/env.js";

export class GitInfraError extends Error {
  readonly exitCode = 3;
  readonly gitExitCode: number | null;
  readonly stderr: string;

  constructor(message: string, opts?: { gitExitCode?: number | null; stderr?: string }) {
    super(message);
    this.name = "GitInfraError";
    this.gitExitCode = opts?.gitExitCode ?? null;
    this.stderr = opts?.stderr ?? "";
  }
}

export interface GitExecResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export interface GitExecOptions {
  cwd?: string | undefined;
  gitBin?: string | undefined;
  timeoutMs?: number | undefined;
  maxOutputBytes?: number | undefined;
  retries?: number | undefined;
}

const LOCK_RETRY_DELAYS_MS = [100, 250, 500, 1000, 2000] as const;

function isTransientLockError(stderr: string, errCode?: string): boolean {
  if (errCode === "EBUSY" || errCode === "EPERM" || errCode === "ENOTEMPTY") {
    return true;
  }
  const lower = stderr.toLowerCase();
  return (
    lower.includes("index.lock") ||
    lower.includes("unable to create") && lower.includes(".lock") ||
    lower.includes("ebusy") ||
    lower.includes("eperm") ||
    lower.includes("enotempty") ||
    lower.includes("permission denied")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function probeGit(candidate: string): string | null {
  try {
    const res = spawnSync(candidate, ["--version"], {
      shell: false,
      env: scrubEnv(process.env, []),
      encoding: "utf8",
      timeout: 5000,
      windowsHide: true,
    });
    if (res.status === 0 && typeof res.stdout === "string" && res.stdout.includes("git version")) {
      return res.stdout.trim();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Resolves git binary strictly in order:
 * explicit arg -> `SWARMBENCH_GIT_BIN` -> `"git"` on `PATH`.
 * Throws `GitInfraError` (exitCode 3) with actionable setup instructions if unavailable.
 */
export function resolveGitBinary(explicit?: string): string {
  const candidates: string[] = [];
  if (explicit && explicit.trim().length > 0) {
    candidates.push(explicit.trim());
  }
  const envBin = process.env.SWARMBENCH_GIT_BIN;
  if (envBin && envBin.trim().length > 0) {
    candidates.push(envBin.trim());
  }
  candidates.push("git");

  for (const candidate of candidates) {
    if (probeGit(candidate) !== null) {
      return candidate;
    }
  }

  const hint =
    process.platform === "win32"
      ? "Set SWARMBENCH_GIT_BIN or pass --git-bin (e.g. \"C:\\Program Files\\Git\\cmd\\git.exe\")."
      : "Ensure git is installed on PATH, or set SWARMBENCH_GIT_BIN / pass --git-bin.";
  throw new GitInfraError(`Unable to locate usable git binary. ${hint}`);
}

export function getGitVersion(gitBin: string): string | null {
  return probeGit(gitBin);
}

function runGitOnce(
  gitBin: string,
  args: readonly string[],
  opts: GitExecOptions,
): Promise<GitExecResult & { spawnErrCode?: string | undefined }> {
  const nullDev = process.platform === "win32" ? "NUL" : "/dev/null";
  const maxBytes = opts.maxOutputBytes ?? 16_777_216;
  const fullArgs = [
    "-c",
    "core.longpaths=true",
    "-c",
    "gc.auto=0",
    "-c",
    `core.hooksPath=${nullDev}`,
    ...args,
  ];

  return new Promise((resolve, reject) => {
    const child = spawn(gitBin, fullArgs, {
      shell: false,
      cwd: opts.cwd,
      env: scrubEnv(process.env, []),
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });

    const outChunks: Buffer[] = [];
    const errChunks: Buffer[] = [];
    let outLen = 0;
    let errLen = 0;
    let killedByTimeout = false;

    const timer =
      opts.timeoutMs && opts.timeoutMs > 0
        ? setTimeout(() => {
            killedByTimeout = true;
            child.kill("SIGKILL");
          }, opts.timeoutMs)
        : null;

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

    child.on("error", (err: NodeJS.ErrnoException) => {
      if (timer) {
        clearTimeout(timer);
      }
      if (err.code === "EBUSY" || err.code === "EPERM" || err.code === "ENOTEMPTY") {
        resolve({
          exitCode: 127,
          stdout: "",
          stderr: err.message,
          spawnErrCode: err.code,
        });
        return;
      }
      reject(new GitInfraError(`Failed to spawn git (${gitBin}): ${err.message}`));
    });

    child.on("close", (code) => {
      if (timer) {
        clearTimeout(timer);
      }
      if (killedByTimeout) {
        reject(new GitInfraError(`Git command timed out after ${opts.timeoutMs}ms: git ${args.join(" ")}`));
        return;
      }
      resolve({
        exitCode: code ?? 1,
        stdout: Buffer.concat(outChunks).toString("utf8"),
        stderr: Buffer.concat(errChunks).toString("utf8"),
      });
    });
  });
}

/**
 * Executes git with `shell: false`, disabled hooks, longpaths enabled, scrubbed env,
 * and bounded exponential retry on transient Windows file-lock errors.
 */
export async function execGit(args: readonly string[], opts: GitExecOptions = {}): Promise<GitExecResult> {
  const gitBin = opts.gitBin ?? resolveGitBinary();
  const maxRetries = opts.retries ?? LOCK_RETRY_DELAYS_MS.length;

  let last: GitExecResult = { exitCode: 1, stdout: "", stderr: "" };
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const res = await runGitOnce(gitBin, args, opts);
    last = { exitCode: res.exitCode, stdout: res.stdout, stderr: res.stderr };
    if (res.exitCode === 0 || !isTransientLockError(res.stderr, res.spawnErrCode)) {
      return last;
    }
    const delay = LOCK_RETRY_DELAYS_MS[Math.min(attempt, LOCK_RETRY_DELAYS_MS.length - 1)] ?? 2000;
    if (attempt < maxRetries) {
      await sleep(delay);
    }
  }
  return last;
}

export async function detectAutoCrlf(repoPath: string, gitBin?: string): Promise<string | null> {
  const res = await execGit(["config", "--get", "core.autocrlf"], { cwd: repoPath, gitBin });
  if (res.exitCode !== 0) {
    return null;
  }
  const value = res.stdout.trim().toLowerCase();
  return value.length > 0 ? value : null;
}
