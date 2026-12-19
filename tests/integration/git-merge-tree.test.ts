import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  analyzeMergeConflicts,
  commitWorktreeChanges,
  createWorktree,
  execGit,
  removeWorktree,
  resolveGitBinary,
} from "@swarmbench/core/node";

const FALLBACK_WIN_GIT = "C:\\Program Files\\Git\\cmd\\git.exe";

function getGitBin(): string {
  if (process.env.SWARMBENCH_GIT_BIN) return process.env.SWARMBENCH_GIT_BIN;
  try {
    return resolveGitBinary();
  } catch {
    if (process.platform === "win32" && fs.existsSync(FALLBACK_WIN_GIT)) {
      return FALLBACK_WIN_GIT;
    }
    throw new Error("Git binary not found; set SWARMBENCH_GIT_BIN");
  }
}

const HOOKS_NULL = process.platform === "win32" ? "NUL" : "/dev/null";
const tempDirs: string[] = [];
const activeWorktrees: Array<{ repoDir: string; worktreePath: string }> = [];

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

async function git(cwd: string, args: string[]): Promise<string> {
  const res = await execGit(
    [
      "-c",
      `core.hooksPath=${HOOKS_NULL}`,
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.com",
      ...args,
    ],
    { cwd, gitBin: getGitBin() },
  );
  if (res.exitCode !== 0) {
    throw new Error(`git ${args.join(" ")} failed (${res.exitCode}): ${res.stderr}`);
  }
  return res.stdout.trim();
}

async function initTempRepo(initialFiles: Record<string, string>): Promise<{
  repoDir: string;
  baseSha: string;
}> {
  const repoDir = makeTempDir("sb-repo-");
  await git(repoDir, ["init", "-b", "main"]);
  for (const [rel, content] of Object.entries(initialFiles)) {
    const full = path.join(repoDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, "utf8");
  }
  await git(repoDir, ["add", "."]);
  await git(repoDir, ["commit", "-m", "initial commit"]);
  const baseSha = await git(repoDir, ["rev-parse", "HEAD"]);
  return { repoDir, baseSha };
}

async function createAndCommitBranch(
  repoDir: string,
  baseSha: string,
  branchName: string,
  mutate: (worktreePath: string) => Promise<void> | void,
): Promise<string> {
  const wtRoot = makeTempDir("sb-wt-");
  const wtPath = path.join(wtRoot, "w");
  await createWorktree(repoDir, wtPath, baseSha, getGitBin());
  activeWorktrees.push({ repoDir, worktreePath: wtPath });

  await mutate(wtPath);
  const sha = await commitWorktreeChanges(wtPath, branchName, `commit ${branchName}`, getGitBin());
  return sha;
}

afterEach(async () => {
  const gitBin = getGitBin();
  while (activeWorktrees.length > 0) {
    const entry = activeWorktrees.pop()!;
    try {
      await removeWorktree(entry.repoDir, entry.worktreePath, gitBin);
    } catch {
      // Best-effort cleanup if test already removed it
    }
  }
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("git worktree lifecycle and real merge-tree conflict analysis", () => {
  it("creates, commits, and cleanly removes worktrees via git worktree remove", async () => {
    const { repoDir, baseSha } = await initTempRepo({ "a.txt": "hello\n" });
    const wtRoot = makeTempDir("sb-wt-life-");
    const wtPath = path.join(wtRoot, "worker-0");

    await createWorktree(repoDir, wtPath, baseSha, getGitBin());
    fs.writeFileSync(path.join(wtPath, "b.txt"), "world\n", "utf8");
    await commitWorktreeChanges(wtPath, "sb/test/t0/w0", "add b", getGitBin());

    await removeWorktree(repoDir, wtPath, getGitBin());

    expect(fs.existsSync(wtPath)).toBe(false);
    const worktreesMetaDir = path.join(repoDir, ".git", "worktrees");
    if (fs.existsSync(worktreesMetaDir)) {
      expect(fs.readdirSync(worktreesMetaDir)).toEqual([]);
    }
  });

  it("detects clean disjoint merge with non-null mergedTreeOid", async () => {
    const { repoDir, baseSha } = await initTempRepo({
      "a.ts": "export const a = 1;\n",
      "b.ts": "export const b = 2;\n",
    });
    const b0 = await createAndCommitBranch(repoDir, baseSha, "sb/clean/w0", (wt) => {
      fs.writeFileSync(path.join(wt, "a.ts"), "export const a = 10;\n", "utf8");
    });
    const b1 = await createAndCommitBranch(repoDir, baseSha, "sb/clean/w1", (wt) => {
      fs.writeFileSync(path.join(wt, "b.ts"), "export const b = 20;\n", "utf8");
    });

    const report = await analyzeMergeConflicts(repoDir, baseSha, [b0, b1], getGitBin());
    expect(report.hasConflicts).toBe(false);
    expect(report.mergeTreeExitCode).toBe(0);
    expect(report.mergedTreeOid).toMatch(/^[0-9a-f]{40}$/);
    expect(report.files).toEqual([]);
    expect(report.manifestLockfileOnly).toBe(false);
  });

  it("detects real content conflict on overlapping lines", async () => {
    const { repoDir, baseSha } = await initTempRepo({
      "src/router.ts": "export function route() {\n  return 'home';\n}\n",
    });
    const b0 = await createAndCommitBranch(repoDir, baseSha, "sb/content/w0", (wt) => {
      fs.writeFileSync(
        path.join(wt, "src/router.ts"),
        "export function route() {\n  return 'dashboard';\n}\n",
        "utf8",
      );
    });
    const b1 = await createAndCommitBranch(repoDir, baseSha, "sb/content/w1", (wt) => {
      fs.writeFileSync(
        path.join(wt, "src/router.ts"),
        "export function route() {\n  return 'settings';\n}\n",
        "utf8",
      );
    });

    const report = await analyzeMergeConflicts(repoDir, baseSha, [b0, b1], getGitBin());
    expect(report.hasConflicts).toBe(true);
    expect(report.mergeTreeExitCode).toBe(1);
    expect(report.mergedTreeOid).toBeNull();
    expect(report.categories.content).toBeGreaterThanOrEqual(1);
    expect(report.manifestLockfileOnly).toBe(false);
  });

  it("detects real add/add conflict", async () => {
    const { repoDir, baseSha } = await initTempRepo({ "README.md": "root\n" });
    const b0 = await createAndCommitBranch(repoDir, baseSha, "sb/addadd/w0", (wt) => {
      fs.writeFileSync(path.join(wt, "new-file.ts"), "export const x = 1;\n", "utf8");
    });
    const b1 = await createAndCommitBranch(repoDir, baseSha, "sb/addadd/w1", (wt) => {
      fs.writeFileSync(path.join(wt, "new-file.ts"), "export const x = 2;\n", "utf8");
    });

    const report = await analyzeMergeConflicts(repoDir, baseSha, [b0, b1], getGitBin());
    expect(report.hasConflicts).toBe(true);
    expect(report.mergeTreeExitCode).toBe(1);
    expect(report.mergedTreeOid).toBeNull();
    expect(report.categories["add/add"]).toBeGreaterThanOrEqual(1);
  });

  it("detects real modify/delete conflict", async () => {
    const { repoDir, baseSha } = await initTempRepo({
      "src/legacy.ts": "export const legacy = true;\n",
    });
    const b0 = await createAndCommitBranch(repoDir, baseSha, "sb/moddel/w0", (wt) => {
      fs.writeFileSync(path.join(wt, "src/legacy.ts"), "export const legacy = false;\n", "utf8");
    });
    const b1 = await createAndCommitBranch(repoDir, baseSha, "sb/moddel/w1", (wt) => {
      fs.rmSync(path.join(wt, "src/legacy.ts"));
    });

    const report = await analyzeMergeConflicts(repoDir, baseSha, [b0, b1], getGitBin());
    expect(report.hasConflicts).toBe(true);
    expect(report.mergeTreeExitCode).toBe(1);
    expect(report.mergedTreeOid).toBeNull();
    expect(report.categories["modify/delete"]).toBeGreaterThanOrEqual(1);
  });

  it("detects real rename/delete conflict", async () => {
    const { repoDir, baseSha } = await initTempRepo({
      "src/old.ts": Array.from({ length: 12 }, (_, i) => `export const v${i} = ${i};`).join("\n") + "\n",
    });
    const b0 = await createAndCommitBranch(repoDir, baseSha, "sb/rendel/w0", async (wt) => {
      await git(wt, ["mv", "src/old.ts", "src/renamed.ts"]);
    });
    const b1 = await createAndCommitBranch(repoDir, baseSha, "sb/rendel/w1", (wt) => {
      fs.rmSync(path.join(wt, "src/old.ts"));
    });

    const report = await analyzeMergeConflicts(repoDir, baseSha, [b0, b1], getGitBin());
    expect(report.hasConflicts).toBe(true);
    expect(report.mergeTreeExitCode).toBe(1);
    expect(report.mergedTreeOid).toBeNull();
    expect(report.categories["rename/delete"]).toBeGreaterThanOrEqual(1);
  });

  it("flags lockfile-only conflict when both branches only clash in package.json", async () => {
    const { repoDir, baseSha } = await initTempRepo({
      "package.json": JSON.stringify({ name: "demo", version: "1.0.0" }, null, 2) + "\n",
      "src/index.ts": "export const ok = true;\n",
    });
    const b0 = await createAndCommitBranch(repoDir, baseSha, "sb/lock/w0", (wt) => {
      fs.writeFileSync(
        path.join(wt, "package.json"),
        JSON.stringify({ name: "demo", version: "1.1.0" }, null, 2) + "\n",
        "utf8",
      );
    });
    const b1 = await createAndCommitBranch(repoDir, baseSha, "sb/lock/w1", (wt) => {
      fs.writeFileSync(
        path.join(wt, "package.json"),
        JSON.stringify({ name: "demo", version: "1.2.0" }, null, 2) + "\n",
        "utf8",
      );
    });

    const report = await analyzeMergeConflicts(repoDir, baseSha, [b0, b1], getGitBin());
    expect(report.hasConflicts).toBe(true);
    expect(report.mergeTreeExitCode).toBe(1);
    expect(report.mergedTreeOid).toBeNull();
    expect(report.manifestLockfileOnly).toBe(true);
  });

  it("performs 3-branch chained merge and populates pairwise summaries", async () => {
    const { repoDir, baseSha } = await initTempRepo({
      "a.ts": "export const a = 1;\n",
      "b.ts": "export const b = 2;\n",
      "c.ts": "export const c = 3;\n",
    });
    const b0 = await createAndCommitBranch(repoDir, baseSha, "sb/chain/w0", (wt) => {
      fs.writeFileSync(path.join(wt, "a.ts"), "export const a = 11;\n", "utf8");
    });
    const b1 = await createAndCommitBranch(repoDir, baseSha, "sb/chain/w1", (wt) => {
      fs.writeFileSync(path.join(wt, "b.ts"), "export const b = 22;\n", "utf8");
    });
    const b2 = await createAndCommitBranch(repoDir, baseSha, "sb/chain/w2", (wt) => {
      fs.writeFileSync(path.join(wt, "c.ts"), "export const c = 33;\n", "utf8");
    });

    const cleanReport = await analyzeMergeConflicts(repoDir, baseSha, [b0, b1, b2], getGitBin());
    expect(cleanReport.hasConflicts).toBe(false);
    expect(cleanReport.mergedTreeOid).toMatch(/^[0-9a-f]{40}$/);
    expect(cleanReport.pairwiseSummary).toHaveLength(3);

    // Chained conflict when the 3rd branch clashes with branch 0
    const b2Conflict = await createAndCommitBranch(repoDir, baseSha, "sb/chain/w2-conflict", (wt) => {
      fs.writeFileSync(path.join(wt, "a.ts"), "export const a = 99;\n", "utf8");
    });
    const conflictReport = await analyzeMergeConflicts(
      repoDir,
      baseSha,
      [b0, b1, b2Conflict],
      getGitBin(),
    );
    expect(conflictReport.hasConflicts).toBe(true);
    expect(conflictReport.mergeTreeExitCode).toBe(1);
    expect(conflictReport.mergedTreeOid).toBeNull();
    expect(conflictReport.pairwiseSummary).toHaveLength(3);
  });
});
