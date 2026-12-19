import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  DEFAULT_DEMO_SEED,
  escapeHtml,
  escapeJsonForScript,
  escapeMarkdownCell,
  escapeXml,
  generateSyntheticSuite,
  renderHtmlReport,
  renderJUnitXml,
  renderMarkdownReport,
  sanitizeControlChars,
  type BenchmarkResult,
} from "@swarmbench/core";
import {
  assertSafeRelativePath,
  createCommandAdapter,
  isSensitiveEnvName,
  isWindowsDeviceName,
  parseYamlSafe,
  resolveSafePath,
  scrubEnv,
} from "@swarmbench/core/node";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function walkFiles(dir: string, exts: string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "dist") continue;
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("XSS and injection escaping", () => {
  const xssPayloads = [
    `<script>alert(1)</script>`,
    `" onmouseover="alert(1)`,
    `</script><script>evil()</script>`,
    "line\u2028sep\u2029par",
    `& < > " '`,
  ];

  it("escapes HTML, XML, JSON-for-script, Markdown cells, and control chars", () => {
    for (const payload of xssPayloads) {
      const html = escapeHtml(payload);
      expect(html).not.toContain("<script>");
      expect(html).not.toContain("</script>");
      if (payload.includes(`"`)) expect(html).not.toContain(`"`);

      const xml = escapeXml(payload);
      expect(xml).not.toContain("<script>");
      expect(xml).not.toContain("</script>");

      const jsonScript = escapeJsonForScript({ payload });
      expect(jsonScript).not.toContain("</script>");
      expect(jsonScript).not.toContain("<script>");
      expect(jsonScript).not.toContain("\u2028");
      expect(jsonScript).not.toContain("\u2029");
    }

    expect(escapeMarkdownCell("a | b\n<script>x</script>")).not.toMatch(/\|(?<!\\\|)/);
    expect(sanitizeControlChars("ok\u0000\u0007\u001b[31mred")).not.toContain("\u0000");
    expect(sanitizeControlChars("ok\u0000\u0007\u001b[31mred")).not.toContain("\u0007");
  });

  it("neutralizes XSS payloads injected into task titles and error messages in all renderers", () => {
    const base = generateSyntheticSuite({ seed: DEFAULT_DEMO_SEED });
    const malicious: BenchmarkResult = {
      ...base,
      tasks: base.tasks.map((t, i) =>
        i === 0
          ? { ...t, title: `<script>alert(1)</script> " onmouseover="alert(1) </script><script>evil()</script> \u2028\u2029 & < >` }
          : t,
      ),
      trials: base.trials.map((tr, i) =>
        i === 0
          ? {
              ...tr,
              status: "fail" as const,
              passed: false,
              errorMessage: `<script>alert(1)</script> " onmouseover="alert(1) </script><script>evil()</script> \u2028\u2029 & < >`,
            }
          : tr,
      ),
    };

    const html = renderHtmlReport(malicious);
    expect(html).not.toContain(`<script>alert(1)</script>`);
    expect(html).not.toContain(`</script><script>evil()</script>`);
    expect(html).not.toContain(`" onmouseover="alert(1)`);
    expect(html).not.toContain("\u2028");
    expect(html).not.toContain("\u2029");

    const xml = renderJUnitXml(malicious);
    expect(xml).not.toContain(`<script>alert(1)</script>`);
    expect(xml).not.toContain(`</script><script>evil()</script>`);

    const md = renderMarkdownReport(malicious);
    expect(md).not.toContain(`<script>alert(1)</script>`);
    expect(md).not.toContain(`</script><script>evil()</script>`);
  });
});

describe("path traversal, Windows device names, and symlink escape", () => {
  it("identifies Windows reserved device names regardless of case or extension", () => {
    for (const name of ["CON", "con", "NUL", "PRN", "AUX", "COM1.yaml", "LPT9", "lpt1.json"]) {
      expect(isWindowsDeviceName(name)).toBe(true);
    }
    for (const safe of ["config.yaml", "console.ts", "null-check.ts", "common.yaml"]) {
      expect(isWindowsDeviceName(safe)).toBe(false);
    }
  });

  it("rejects traversal, UNC paths, cross-drive jumps, and reserved device names", () => {
    const allowedRoot = makeTempDir("sb-root-");
    const badPaths = [
      "../../etc/passwd",
      "..\\..\\Windows\\System32",
      "\\\\server\\share\\file",
      "CON",
      "NUL",
      "COM1.yaml",
      "LPT9",
      "D:\\evil\\payload.yaml",
    ];

    for (const bad of badPaths) {
      expect(() => assertSafeRelativePath(bad)).toThrow();
      expect(() => resolveSafePath(allowedRoot, bad)).toThrow();
    }

    expect(() => assertSafeRelativePath("tasks/examples/disjoint-utils.yaml")).not.toThrow();
  });

  it("rejects a real symlink or directory junction escaping the allowed root", () => {
    const allowedRoot = makeTempDir("sb-allowed-");
    const outsideDir = makeTempDir("sb-outside-");
    fs.writeFileSync(path.join(outsideDir, "secret.txt"), "top-secret", "utf8");

    const linkPath = path.join(allowedRoot, "escape");
    const linkType = process.platform === "win32" ? "junction" : "dir";
    fs.symlinkSync(outsideDir, linkPath, linkType);

    expect(() => resolveSafePath(allowedRoot, "escape/secret.txt")).toThrow();
  });
});

describe("YAML 1.2 safety", () => {
  it("rejects billion-laughs alias bombs", () => {
    const bomb = [
      "a: &a [\"lol\", \"lol\", \"lol\", \"lol\", \"lol\"]",
      "b: &b [*a, *a, *a, *a, *a]",
      "c: &c [*b, *b, *b, *b, *b]",
      "d: &d [*c, *c, *c, *c, *c]",
      "e: &e [*d, *d, *d, *d, *d]",
    ].join("\n");
    expect(() => parseYamlSafe(bomb)).toThrow();
  });

  it("does not coerce YAML 1.1 implicit booleans (yes/no/on/off) under schema: core", () => {
    const doc = parseYamlSafe("a: yes\nb: no\nc: on\nd: off\ne: true\n") as Record<string, unknown>;
    expect(doc.a).toBe("yes");
    expect(doc.b).toBe("no");
    expect(doc.c).toBe("on");
    expect(doc.d).toBe("off");
    expect(doc.e).toBe(true);
  });

  it("rejects or disables YAML 1.1 merge keys (<<:)", () => {
    const yamlWithMerge = "base: &base\n  x: 1\nderived:\n  <<: *base\n  y: 2\n";
    let mergedValue: unknown;
    try {
      const parsed = parseYamlSafe(yamlWithMerge) as { derived?: Record<string, unknown> };
      mergedValue = parsed.derived?.x;
    } catch {
      // Throwing on merge keys is also strictly safe
      return;
    }
    expect(mergedValue).toBeUndefined();
  });
});

describe("environment secret scrubbing", () => {
  const sensitiveNames = [
    "OPENAI_API_KEY",
    "ANTHROPIC_API_KEY",
    "GEMINI_API_KEY",
    "GITHUB_TOKEN",
    "AWS_SECRET_ACCESS_KEY",
    "MY_CUSTOM_TOKEN",
    "DB_PASSWORD",
    "HF_TOKEN",
    "NPM_TOKEN",
  ];

  it("identifies and strips sensitive env vars by default while preserving PATH/HOME/TEMP", () => {
    const env: Record<string, string | undefined> = {
      PATH: "/usr/bin",
      HOME: "/home/tester",
      TEMP: "/tmp",
    };
    for (const key of sensitiveNames) {
      expect(isSensitiveEnvName(key)).toBe(true);
      env[key] = `secret-${key}`;
    }

    const scrubbed = scrubEnv(env);
    for (const key of sensitiveNames) {
      expect(scrubbed[key]).toBeUndefined();
    }
    expect(scrubbed.PATH).toBe("/usr/bin");
    expect(scrubbed.HOME).toBe("/home/tester");
    expect(scrubbed.TEMP).toBe("/tmp");
  });

  it("permits only explicitly allowlisted sensitive variables", () => {
    const env: Record<string, string | undefined> = {
      OPENAI_API_KEY: "sk-openai",
      ANTHROPIC_API_KEY: "sk-anthropic",
      GITHUB_TOKEN: "ghp-secret",
      PATH: "/usr/bin",
    };
    const scrubbed = scrubEnv(env, ["OPENAI_API_KEY"]);
    expect(scrubbed.OPENAI_API_KEY).toBe("sk-openai");
    expect(scrubbed.ANTHROPIC_API_KEY).toBeUndefined();
    expect(scrubbed.GITHUB_TOKEN).toBeUndefined();
    expect(scrubbed.PATH).toBe("/usr/bin");
  });
});

describe("command adapter safety and injection resistance", () => {
  it("refuses execution when allowCommandAdapter is false", () => {
    expect(() => createCommandAdapter({ allowCommandAdapter: false })).toThrow(
      /allow-command-adapter|disabled/i,
    );
  });

  it("passes shell metacharacters literally via argv without executing injected commands", async () => {
    const worktreePath = makeTempDir("sb-cmd-inj-");
    const markerFile = path.join(worktreePath, "PWNED");
    const payload = `; echo PWNED > "${markerFile}" && whoami $(id)`;

    const adapter = createCommandAdapter({ allowCommandAdapter: true });
    const out = await adapter.execute({
      task: {
        schemaVersion: "1.0.0",
        id: "cmd-inj",
        title: "Injection test",
        repoId: "repo",
        repoPath: ".",
        baseCommit: "0000000",
        coupling: "disjoint",
        difficulty: "easy",
        language: "typescript",
        prompt: payload,
        verifier: {
          command: process.execPath,
          args: ["-e", "process.exit(0)"],
          timeoutSec: 10,
          envAllowlist: [],
          expectedExitCode: 0,
        },
      },
      agent: {
        id: "cmd-agent",
        label: "Command",
        strategy: "single",
        agentCount: 1,
        adapter: "command",
        model: "test-model",
        provider: "test",
        command: {
          bin: process.execPath,
          args: [
            "-e",
            "const fs=require('node:fs'); process.stdout.write(fs.readFileSync(process.argv[1],'utf8'));",
            "{{promptFile}}",
          ],
          timeoutSec: 10,
          usageParser: "none",
          envAllowlist: [],
          maxOutputBytes: 1024 * 1024,
        },
      },
      role: "solo",
      workerIndex: 0,
      worktreePath,
      prompt: payload,
      baseSha: "0".repeat(40),
      timeoutMs: 10_000,
      signal: new AbortController().signal,
    });

    expect(out.exitCode).toBe(0);
    expect(out.rawStdout).toBe(payload);
    expect(fs.existsSync(markerFile)).toBe(false);
  });
});

describe("static repository anti-slop, security, and boundary audits", () => {
  it("enforces anti-AI-slop and XSS rules across apps/web", () => {
    const webSrcFiles = walkFiles(path.join(ROOT_DIR, "apps/web/src"), [
      ".ts",
      ".tsx",
      ".css",
      ".html",
    ]);
    const indexHtml = path.join(ROOT_DIR, "apps/web/index.html");
    const files = fs.existsSync(indexHtml) ? [...webSrcFiles, indexHtml] : webSrcFiles;

    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      expect(content, `dangerouslySetInnerHTML in ${file}`).not.toContain(
        "dangerouslySetInnerHTML",
      );
      expect(content, `backdrop-filter in ${file}`).not.toMatch(/backdrop-filter\s*:/i);
      expect(content, `Google Fonts CDN in ${file}`).not.toMatch(
        /fonts\.(googleapis|gstatic)\.com/i,
      );
    }
  });

  it("forbids shell: true and child_process.exec across packages/**", () => {
    const pkgFiles = walkFiles(path.join(ROOT_DIR, "packages"), [".ts", ".tsx", ".js", ".mjs"]);
    expect(pkgFiles.length).toBeGreaterThan(0);

    for (const file of pkgFiles) {
      const content = fs.readFileSync(file, "utf8");
      expect(content, `shell: true in ${file}`).not.toMatch(/\bshell\s*:\s*true\b/);
      expect(content, `child_process.exec in ${file}`).not.toMatch(
        /child_process\s*\.\s*exec\s*\(/,
      );
      expect(content, `execSync in ${file}`).not.toMatch(/\bexecSync\s*\(/);
    }
  });

  it("enforces GitHub Actions workflow hardening across .github/workflows/**", () => {
    const workflowFiles = walkFiles(path.join(ROOT_DIR, ".github/workflows"), [".yml", ".yaml"]);
    expect(workflowFiles.length).toBeGreaterThan(0);

    for (const file of workflowFiles) {
      const content = fs.readFileSync(file, "utf8");
      expect(content, `pull_request_target in ${file}`).not.toContain("pull_request_target");
      expect(content, `top-level permissions: {} missing in ${file}`).toMatch(
        /^permissions:\s*\{\s*\}\s*$/m,
      );
    }
  });

  it("prevents node:* imports anywhere reachable from browser-safe packages/core/src/index.ts", () => {
    const entry = path.join(ROOT_DIR, "packages/core/src/index.ts");
    expect(fs.existsSync(entry)).toBe(true);

    const visited = new Set<string>();
    const queue: string[] = [entry];
    const importRegex =
      /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']/g;

    while (queue.length > 0) {
      const current = queue.pop()!;
      if (visited.has(current)) continue;
      visited.add(current);

      const source = fs.readFileSync(current, "utf8");
      let match: RegExpExecArray | null;
      while ((match = importRegex.exec(source)) !== null) {
        const spec = match[1];
        if (!spec) continue;
        expect(spec, `node:* import '${spec}' reachable from ${current}`).not.toMatch(/^node:/);

        if (spec.startsWith(".")) {
          const base = path.resolve(path.dirname(current), spec);
          const candidates = [
            base,
            base.replace(/\.js$/, ".ts"),
            `${base}.ts`,
            path.join(base, "index.ts"),
          ];
          const resolved = candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
          if (resolved) queue.push(resolved);
        }
      }
    }
  });
});
