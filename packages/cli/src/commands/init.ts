import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { resolveSafePath } from "@swarmbench/core/node";
import { CliError, EXIT_FAILURE, EXIT_INFRA, EXIT_USAGE } from "../util/exit-codes.js";

export interface InitOptions {
  force?: boolean;
}

interface ScaffoldFile {
  relPath: string;
  content: string;
}

function buildStarterFiles(): ScaffoldFile[] {
  return [
    {
      relPath: "suite.yaml",
      content: `# Minimal runnable swarmbench fixture suite.
# Initialize the local sample git repo first (see README-local.md).
schemaVersion: "1.0.0"
id: "starter-suite"
name: "Starter Fixture Suite"
description: "Paired single-agent vs 2-worker parallel worktree fixture comparison."
fairnessMode: "budget-matched"
baselineConfigId: "single-agent"
trialsPerTask: 1
seed: 20261219
tasks:
  - "tasks/sample-disjoint.yaml"
configs:
  - id: "single-agent"
    label: "Single Agent (Fixture)"
    strategy: "single"
    agentCount: 1
    adapter: "fixture"
    model: "fixture-model"
    provider: "fixture"
    fixture:
      scriptFile: "fixtures/steps.json"
  - id: "multi-agent-2"
    label: "Multi-Agent 2x (Fixture)"
    strategy: "parallel-worktrees"
    agentCount: 2
    adapter: "fixture"
    model: "fixture-model"
    provider: "fixture"
    fixture:
      scriptFile: "fixtures/steps.json"
`,
    },
    {
      relPath: "tasks/sample-disjoint.yaml",
      content: `# Replace baseCommit with the HEAD SHA after initializing fixtures/repo.
schemaVersion: "1.0.0"
id: "sample-disjoint"
title: "Add formatBytes and clamp helpers in disjoint files"
repoId: "starter-repo"
repoPath: "fixtures/repo"
baseCommit: "0000000000000000000000000000000000000000"
coupling: "disjoint"
difficulty: "easy"
language: "javascript"
prompt: |
  Implement \`formatBytes(bytes)\` in \`src/format.js\` and \`clamp(value, min, max)\` in \`src/math.js\`.
verifier:
  command: "node"
  args: ["verify.mjs"]
  timeoutSec: 30
  envAllowlist: []
  expectedExitCode: 0
metadata:
  expectedTouchFiles: 2
  description: "Starter offline fixture task. Replace repoPath and baseCommit to evaluate your repo."
`,
    },
    {
      relPath: "fixtures/steps.json",
      content: `${JSON.stringify(
        [
          {
            taskId: "sample-disjoint",
            role: "solo",
            workerIndex: 0,
            patchFile: "patches/single-clean.patch",
            usage: {
              uncachedInputTokens: 4200,
              cacheReadInputTokens: 1200,
              cacheCreationInputTokens: 800,
              outputTokens: 650,
              reasoningOutputTokens: 0,
              reasoningIncludedInOutput: true,
              costUsd: null,
              costProvenance: "unknown",
              costNote: "Fixture simulated token usage (not empirical measurements)",
            },
            wallClockMs: 1800,
            branchCheckPassed: true,
            claimedSuccess: true,
          },
          {
            taskId: "sample-disjoint",
            role: "worker",
            workerIndex: 0,
            patchFile: "patches/worker0-disjoint.patch",
            usage: {
              uncachedInputTokens: 3100,
              cacheReadInputTokens: 900,
              cacheCreationInputTokens: 500,
              outputTokens: 410,
              reasoningOutputTokens: 0,
              reasoningIncludedInOutput: true,
              costUsd: null,
              costProvenance: "unknown",
              costNote: "Fixture simulated token usage (not empirical measurements)",
            },
            wallClockMs: 1050,
            branchCheckPassed: true,
            claimedSuccess: true,
          },
          {
            taskId: "sample-disjoint",
            role: "worker",
            workerIndex: 1,
            patchFile: "patches/worker1-disjoint.patch",
            usage: {
              uncachedInputTokens: 2950,
              cacheReadInputTokens: 850,
              cacheCreationInputTokens: 450,
              outputTokens: 390,
              reasoningOutputTokens: 0,
              reasoningIncludedInOutput: true,
              costUsd: null,
              costProvenance: "unknown",
              costNote: "Fixture simulated token usage (not empirical measurements)",
            },
            wallClockMs: 980,
            branchCheckPassed: true,
            claimedSuccess: true,
          },
        ],
        null,
        2,
      )}\n`,
    },
    {
      relPath: "fixtures/patches/single-clean.patch",
      content: `diff --git a/src/format.js b/src/format.js
--- a/src/format.js
+++ b/src/format.js
@@ -1,3 +1,8 @@
 export function trimLabel(label) {
   return String(label).trim();
 }
+
+export function formatBytes(bytes) {
+  if (bytes < 1024) return \`\${bytes} B\`;
+  return \`\${(bytes / 1024).toFixed(1)} KiB\`;
+}
diff --git a/src/math.js b/src/math.js
--- a/src/math.js
+++ b/src/math.js
@@ -1,3 +1,7 @@
 export function add(a, b) {
   return a + b;
 }
+
+export function clamp(value, min, max) {
+  return Math.min(Math.max(value, min), max);
+}
`,
    },
    {
      relPath: "fixtures/patches/worker0-disjoint.patch",
      content: `diff --git a/src/format.js b/src/format.js
--- a/src/format.js
+++ b/src/format.js
@@ -1,3 +1,8 @@
 export function trimLabel(label) {
   return String(label).trim();
 }
+
+export function formatBytes(bytes) {
+  if (bytes < 1024) return \`\${bytes} B\`;
+  return \`\${(bytes / 1024).toFixed(1)} KiB\`;
+}
`,
    },
    {
      relPath: "fixtures/patches/worker1-disjoint.patch",
      content: `diff --git a/src/math.js b/src/math.js
--- a/src/math.js
+++ b/src/math.js
@@ -1,3 +1,7 @@
 export function add(a, b) {
   return a + b;
 }
+
+export function clamp(value, min, max) {
+  return Math.min(Math.max(value, min), max);
+}
`,
    },
    {
      relPath: "fixtures/base-repo/package.json",
      content: `{\n  "name": "swarmbench-starter-repo",\n  "private": true,\n  "type": "module"\n}\n`,
    },
    {
      relPath: "fixtures/base-repo/src/format.js",
      content: `export function trimLabel(label) {\n  return String(label).trim();\n}\n`,
    },
    {
      relPath: "fixtures/base-repo/src/math.js",
      content: `export function add(a, b) {\n  return a + b;\n}\n`,
    },
    {
      relPath: "fixtures/base-repo/verify.mjs",
      content: `import assert from "node:assert/strict";
import * as format from "./src/format.js";
import * as math from "./src/math.js";

assert.equal(typeof format.formatBytes, "function", "missing formatBytes");
assert.equal(format.formatBytes(512), "512 B");
assert.equal(format.formatBytes(2048), "2.0 KiB");
assert.equal(typeof math.clamp, "function", "missing clamp");
assert.equal(math.clamp(12, 0, 10), 10);
assert.equal(math.clamp(-2, 0, 10), 0);
`,
    },
    {
      relPath: "README-local.md",
      content: `# Local swarmbench Starter Workspace

This directory was scaffolded by \`swarmbench init\`.

## Quickstart (Offline Fixture)

1. Copy \`fixtures/base-repo\` to \`fixtures/repo\` and create a git base commit:
   - POSIX:
     \`\`\`bash
     cp -r fixtures/base-repo fixtures/repo
     git -C fixtures/repo init -b main
     git -C fixtures/repo config user.email "starter@example.invalid"
     git -C fixtures/repo config user.name "Starter"
     git -C fixtures/repo add .
     git -C fixtures/repo commit -m "chore: base commit"
     git -C fixtures/repo rev-parse HEAD
     \`\`\`
   - PowerShell:
     \`\`\`powershell
     Copy-Item -Recurse fixtures/base-repo fixtures/repo
     git -C fixtures/repo init -b main
     git -C fixtures/repo config user.email "starter@example.invalid"
     git -C fixtures/repo config user.name "Starter"
     git -C fixtures/repo add .
     git -C fixtures/repo commit -m "chore: base commit"
     git -C fixtures/repo rev-parse HEAD
     \`\`\`

2. Replace \`baseCommit\` in \`tasks/sample-disjoint.yaml\` with the printed SHA.

3. Validate and run:
   \`\`\`bash
   swarmbench validate suite.yaml
   swarmbench run suite.yaml --out .swarmbench/runs/starter --report
   \`\`\`

Note: Update \`tasks/sample-disjoint.yaml\` to point \`repoPath\` at a relative path inside the
suite root when evaluating your own repository.
`,
    },
  ];
}

async function fileExists(targetPath: string): Promise<boolean> {
  try {
    await stat(targetPath);
    return true;
  } catch (err) {
    if (err && typeof err === "object" && (err as { code?: unknown }).code === "ENOENT") {
      return false;
    }
    throw new CliError(
      `Unable to inspect target path '${targetPath}': ${err instanceof Error ? err.message : String(err)}`,
      EXIT_INFRA,
    );
  }
}

export async function runInitCommand(dirArg: string | undefined, options: InitOptions): Promise<void> {
  const targetDir = path.resolve(process.cwd(), dirArg ?? ".");
  if (targetDir.includes("\0") || /^\\\\[.?]\\/.test(targetDir)) {
    throw new CliError(`Invalid target directory '${dirArg ?? "."}'.`, EXIT_USAGE);
  }

  try {
    await mkdir(targetDir, { recursive: true });
  } catch (err) {
    throw new CliError(
      `Failed to create directory '${targetDir}': ${err instanceof Error ? err.message : String(err)}`,
      EXIT_INFRA,
    );
  }

  const files = buildStarterFiles();
  const resolvedTargets: { relPath: string; absPath: string; content: string }[] = [];
  const existing: string[] = [];

  for (const file of files) {
    const absPath = resolveSafePath(targetDir, file.relPath);
    resolvedTargets.push({ relPath: file.relPath, absPath, content: file.content });
    if (await fileExists(absPath)) {
      existing.push(file.relPath);
    }
  }

  if (existing.length > 0 && !options.force) {
    throw new CliError(
      `Refusing to overwrite existing file(s) in '${targetDir}':\n${existing
        .map((p) => `  - ${p}`)
        .join("\n")}\nRe-run with --force to overwrite.`,
      EXIT_FAILURE,
    );
  }

  for (const target of resolvedTargets) {
    await mkdir(path.dirname(target.absPath), { recursive: true });
    await writeFile(target.absPath, target.content, "utf8");
  }

  process.stdout.write(
    `Initialized swarmbench starter workspace in ${targetDir}\n` +
      `Created ${resolvedTargets.length} files:\n` +
      resolvedTargets.map((t) => `  - ${t.relPath}`).join("\n") +
      `\nNext: follow README-local.md to initialize fixtures/repo and run the suite.\n`,
  );
}
