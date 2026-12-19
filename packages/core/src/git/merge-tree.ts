import type {
  ConflictCategory,
  MergeConflictFile,
  MergeConflictReport,
  PairwiseMergeSummary,
} from "../schema/index.js";
import { parseMergeTreeOutput } from "./conflict-parser.js";
import { execGit, GitInfraError } from "./exec.js";

function emptyCategoryCounts(): Record<ConflictCategory, number> {
  return {
    content: 0,
    "modify/delete": 0,
    "add/add": 0,
    "rename/delete": 0,
    "rename/rename": 0,
    "directory/file": 0,
    other: 0,
  };
}

/**
 * Performs non-destructive pairwise + sequential chained `git merge-tree --write-tree -z`
 * analysis across N >= 2 branch refs sharing `baseSha`.
 */
export async function analyzeMergeConflicts(
  repoPath: string,
  baseSha: string,
  branchOrder: readonly string[],
  gitBin?: string,
): Promise<MergeConflictReport> {
  const categories = emptyCategoryCounts();
  const files: MergeConflictFile[] = [];
  const pairwiseSummary: PairwiseMergeSummary[] = [];

  if (branchOrder.length < 2) {
    return {
      hasConflicts: false,
      mergeTreeExitCode: 0,
      baseSha,
      branchOrder: [...branchOrder],
      mergedTreeOid: null,
      files,
      categories,
      manifestLockfileOnly: false,
      pairwiseSummary,
      semanticConflict: false,
    };
  }

  // 1. Pairwise merge-tree for exact branch-pair attribution.
  const seenFileKeys = new Set<string>();
  for (let i = 0; i < branchOrder.length; i += 1) {
    for (let j = i + 1; j < branchOrder.length; j += 1) {
      const branchA = branchOrder[i] ?? "";
      const branchB = branchOrder[j] ?? "";
      const res = await execGit(
        [
          "merge-tree",
          "--write-tree",
          "-z",
          "--name-only",
          "--messages",
          `--merge-base=${baseSha}`,
          branchA,
          branchB,
        ],
        { cwd: repoPath, gitBin },
      );
      if (res.exitCode > 1) {
        throw new GitInfraError(
          `git merge-tree failed (${res.exitCode}) for ${branchA} x ${branchB}: ${res.stderr.trim()}`,
          { gitExitCode: res.exitCode, stderr: res.stderr },
        );
      }
      const parsed = parseMergeTreeOutput(res.stdout, res.exitCode, baseSha, [branchA, branchB]);
      const pairLockfileOnly =
        parsed.files.length > 0 && parsed.files.every((f) => f.isManifestOrLockfile);
      pairwiseSummary.push({
        branchA,
        branchB,
        exitCode: res.exitCode,
        conflictCount: parsed.files.length,
        manifestLockfileOnly: pairLockfileOnly,
      });

      for (const f of parsed.files) {
        const key = `${f.path}\0${f.betweenBranches[0]}\0${f.betweenBranches[1]}\0${f.category}`;
        if (!seenFileKeys.has(key)) {
          seenFileKeys.add(key);
          files.push(f);
          categories[f.category] += 1;
        }
      }
    }
  }

  // 2. Sequential chained merge-tree across branchOrder to detect N-way interactions.
  let current = branchOrder[0] ?? baseSha;
  let overallExit = 0;
  let mergedTreeOid: string | null = null;
  for (let i = 1; i < branchOrder.length; i += 1) {
    const nextBranch = branchOrder[i] ?? "";
    const res = await execGit(
      [
        "merge-tree",
        "--write-tree",
        "-z",
        "--name-only",
        "--messages",
        `--merge-base=${baseSha}`,
        current,
        nextBranch,
      ],
      { cwd: repoPath, gitBin },
    );
    if (res.exitCode > 1) {
      throw new GitInfraError(
        `Chained git merge-tree failed (${res.exitCode}) on ${nextBranch}: ${res.stderr.trim()}`,
        { gitExitCode: res.exitCode, stderr: res.stderr },
      );
    }
    const labelA = i === 1 ? current : `merged(0..${i - 1})`;
    const parsed = parseMergeTreeOutput(res.stdout, res.exitCode, baseSha, [labelA, nextBranch]);
    if (res.exitCode === 0 && parsed.mergedTreeOid) {
      current = parsed.mergedTreeOid;
      mergedTreeOid = parsed.mergedTreeOid;
    } else {
      overallExit = 1;
      mergedTreeOid = null;
      // Add any 3-way-only conflict files not already seen pairwise.
      for (const f of parsed.files) {
        const alreadyReported = files.some((existing) => existing.path === f.path);
        if (!alreadyReported) {
          files.push(f);
          categories[f.category] += 1;
        }
      }
      break;
    }
  }

  const hasConflicts = overallExit !== 0 || files.length > 0;
  const manifestLockfileOnly =
    files.length > 0 && files.every((f) => f.isManifestOrLockfile);

  return {
    hasConflicts,
    mergeTreeExitCode: hasConflicts ? 1 : 0,
    baseSha,
    branchOrder: [...branchOrder],
    mergedTreeOid: hasConflicts ? null : mergedTreeOid,
    files,
    categories,
    manifestLockfileOnly,
    pairwiseSummary,
    semanticConflict: false,
  };
}
