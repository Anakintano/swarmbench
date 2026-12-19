import type { BenchmarkResult } from "../schema/index.js";
import { escapeXml, sanitizeControlChars } from "./escape.js";

export function renderJUnitXml(result: BenchmarkResult): string {
  const suites: string[] = [];

  for (const cfg of result.configs) {
    const trials = result.trials.filter((t) => t.configId === cfg.id);
    const failures = trials.filter((t) => t.status === "fail" || t.status === "conflict" || t.status === "semantic-conflict").length;
    const errors = trials.filter((t) => t.status === "timeout" || t.status === "error").length;
    const totalSec = trials.reduce((acc, t) => acc + t.wallClockMs, 0) / 1000;

    const cases = trials
      .map((t) => {
        const timeSec = (t.wallClockMs / 1000).toFixed(3);
        const name = escapeXml(`${t.taskId} [t${t.trialIndex}]`);
        const classname = escapeXml(`swarmbench.${cfg.id}.${t.coupling}`);
        if (t.passed) {
          return `    <testcase classname="${classname}" name="${name}" time="${timeSec}"/>`;
        }
        const rawMsg =
          t.errorMessage ??
          t.conflict?.semanticConflictDetail ??
          t.conflict?.files.map((f) => f.message).join("; ") ??
          `Trial status: ${t.status}`;
        const msg = escapeXml(sanitizeControlChars(rawMsg, 1000));
        if (t.status === "timeout" || t.status === "error") {
          return `    <testcase classname="${classname}" name="${name}" time="${timeSec}">\n      <error type="${escapeXml(t.status)}" message="${msg}">${msg}</error>\n    </testcase>`;
        }
        return `    <testcase classname="${classname}" name="${name}" time="${timeSec}">\n      <failure type="${escapeXml(t.status)}" message="${msg}">${msg}</failure>\n    </testcase>`;
      })
      .join("\n");

    suites.push(
      `  <testsuite name="${escapeXml(cfg.id)}" tests="${trials.length}" failures="${failures}" errors="${errors}" time="${totalSec.toFixed(3)}">\n${cases}\n  </testsuite>`,
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites name="${escapeXml(result.suite.id)}" tests="${result.trials.length}">\n${suites.join("\n")}\n</testsuites>\n`;
}
