import crypto from "node:crypto";
import os from "node:os";
import path from "node:path";
import { execGit, GitInfraError } from "./exec.js";

/** Computes a short temp-dir worktree root (safe against Windows MAX_PATH=260). */
export function getWorktreeRoot(repoPath: string, explicitRoot?: string): string {
  if (explicitRoot && explicitRoot.trim().length > 0) {
    return path.resolve(explicitRoot);
  }
  const shortHash = crypto
    .createHash("sha256")
    .update(path.resolve(repoPath))
    .digest("hex")
    .slice(0, 8);
  const prefix = process.platform === "win32" ? "sb-" : "swarmbench-";
  return path.join(os.tmpdir(), `${prefix}${shortHash}`);
}

export async function createWorktree(
  repoPath: string,
  wtPath: string,
  baseSha: string,
  gitBin?: string,
): Promise<void> {
  const res = await execGit(["worktree", "add", "--detach", wtPath, baseSha], {
    cwd: repoPath,
    gitBin,
  });
  if (res.exitCode !== 0) {
    throw new GitInfraError(
      `Failed to create worktree '${wtPath}' at ${baseSha}: ${res.stderr.trim()}`,
      { gitExitCode: res.exitCode, stderr: res.stderr },
    );
  }
}

export async function commitWorktreeChanges(
  wtPath: string,
  branchName: string,
  message: string,
  gitBin?: string,
): Promise<string> {
  const addRes = await execGit(["add", "-A"], { cwd: wtPath, gitBin });
  if (addRes.exitCode !== 0) {
    throw new GitInfraError(`git add -A failed in '${wtPath}': ${addRes.stderr.trim()}`, {
      gitExitCode: addRes.exitCode,
      stderr: addRes.stderr,
    });
  }

  const diffCheck = await execGit(["diff", "--cached", "--quiet"], { cwd: wtPath, gitBin });
  if (diffCheck.exitCode === 1) {
    const commitRes = await execGit(
      [
        "-c",
        "user.name=swarmbench",
        "-c",
        "user.email=swarmbench@local",
        "commit",
        "--no-verify",
        "-m",
        message,
      ],
      { cwd: wtPath, gitBin },
    );
    if (commitRes.exitCode !== 0) {
      throw new GitInfraError(`git commit failed in '${wtPath}': ${commitRes.stderr.trim()}`, {
        gitExitCode: commitRes.exitCode,
        stderr: commitRes.stderr,
      });
    }
  } else if (diffCheck.exitCode > 1) {
    throw new GitInfraError(`git diff --cached --quiet failed: ${diffCheck.stderr.trim()}`, {
      gitExitCode: diffCheck.exitCode,
      stderr: diffCheck.stderr,
    });
  }

  const headRes = await execGit(["rev-parse", "HEAD"], { cwd: wtPath, gitBin });
  if (headRes.exitCode !== 0) {
    throw new GitInfraError(`git rev-parse HEAD failed: ${headRes.stderr.trim()}`, {
      gitExitCode: headRes.exitCode,
      stderr: headRes.stderr,
    });
  }
  const headSha = headRes.stdout.trim();

  const branchRes = await execGit(["branch", "-f", branchName, headSha], {
    cwd: wtPath,
    gitBin,
  });
  if (branchRes.exitCode !== 0) {
    throw new GitInfraError(
      `Failed to point branch '${branchName}' at ${headSha}: ${branchRes.stderr.trim()}`,
      { gitExitCode: branchRes.exitCode, stderr: branchRes.stderr },
    );
  }
  return headSha;
}

export async function getWorktreeDiff(
  wtPath: string,
  baseSha: string,
  gitBin?: string,
): Promise<string> {
  const res = await execGit(["diff", "--binary", baseSha], { cwd: wtPath, gitBin });
  if (res.exitCode !== 0) {
    throw new GitInfraError(`git diff failed in '${wtPath}': ${res.stderr.trim()}`, {
      gitExitCode: res.exitCode,
      stderr: res.stderr,
    });
  }
  return res.stdout;
}

/**
 * Removes a git worktree strictly via `git worktree remove --force` + `git worktree prune`.
 * Never invokes raw `rm -rf`.
 */
export async function removeWorktree(
  repoPath: string,
  wtPath: string,
  gitBin?: string,
): Promise<void> {
  await execGit(["worktree", "remove", "--force", wtPath], { cwd: repoPath, gitBin });
  await execGit(["worktree", "prune"], { cwd: repoPath, gitBin });
}
