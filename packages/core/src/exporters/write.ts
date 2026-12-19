import fs from "node:fs";
import path from "node:path";
import type { BenchmarkResult } from "../schema/index.js";
import { renderHtmlReport } from "../report/html.js";
import { renderJUnitXml } from "../report/junit.js";
import { renderMarkdownReport } from "../report/markdown.js";
import { renderOtelJsonl } from "../report/otel.js";
import { renderSweBenchJsonl } from "../report/swebench.js";

export function writeExportFile(outPath: string, content: string): string {
  const resolved = path.resolve(outPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, content, "utf8");
  return resolved;
}

export type ReportBundleFormat = "html" | "markdown" | "all";

export interface WriteReportBundleOptions {
  format?: ReportBundleFormat | undefined;
  includeExports?: boolean | undefined;
  patches?: Record<string, string> | undefined;
}

export function writeReportBundle(
  result: BenchmarkResult,
  outDir: string,
  opts: WriteReportBundleOptions = {},
): string[] {
  const format = opts.format ?? "all";
  const resolved = path.resolve(outDir);
  fs.mkdirSync(resolved, { recursive: true });
  const written: string[] = [];

  if (format === "html" || format === "all") {
    written.push(writeExportFile(path.join(resolved, "report.html"), renderHtmlReport(result)));
  }
  if (format === "markdown" || format === "all") {
    written.push(writeExportFile(path.join(resolved, "report.md"), renderMarkdownReport(result)));
  }
  if (opts.includeExports) {
    written.push(writeExportFile(path.join(resolved, "junit.xml"), renderJUnitXml(result)));
    written.push(
      writeExportFile(
        path.join(resolved, "predictions.jsonl"),
        renderSweBenchJsonl(result, opts.patches),
      ),
    );
    written.push(writeExportFile(path.join(resolved, "otel.jsonl"), renderOtelJsonl(result)));
  }
  return written;
}
