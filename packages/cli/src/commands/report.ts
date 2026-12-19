import path from "node:path";
import { loadBenchmarkResult, writeReportBundle } from "@swarmbench/core/node";
import { CliError, EXIT_USAGE } from "../util/exit-codes.js";
import { formatWarn, hasSyntheticData, shortHash } from "../util/format.js";

export type ReportFormat = "html" | "markdown" | "all";

export interface ReportOptions {
  out?: string;
  format?: string;
  includeSynthetic?: boolean;
}

const VALID_FORMATS = new Set<ReportFormat>(["html", "markdown", "all"]);

function parseReportFormat(raw: string | undefined): ReportFormat {
  if (!raw) {
    return "all";
  }
  const normalized = raw.trim().toLowerCase() as ReportFormat;
  if (!VALID_FORMATS.has(normalized)) {
    throw new CliError(
      `Invalid --format '${raw}'. Expected one of: html, markdown, all.`,
      EXIT_USAGE,
    );
  }
  return normalized;
}

export async function runReportCommand(resultArg: string, options: ReportOptions): Promise<void> {
  if (!resultArg || resultArg.includes("\0") || /^\\\\[.?]\\/.test(resultArg)) {
    throw new CliError(`Invalid result path '${resultArg}'.`, EXIT_USAGE);
  }
  const format = parseReportFormat(options.format);
  const outArg = options.out ?? "reports";
  if (outArg.includes("\0") || /^\\\\[.?]\\/.test(outArg)) {
    throw new CliError(`Invalid output directory '${outArg}'.`, EXIT_USAGE);
  }

  const resultPath = path.resolve(process.cwd(), resultArg);
  const outDir = path.resolve(process.cwd(), outArg);
  const result = loadBenchmarkResult(resultPath);

  if (hasSyntheticData(result) && !options.includeSynthetic) {
    const label =
      result.syntheticNotice?.syntheticLabel ?? "SIMULATED DEMO DATA / MIXED SYNTHETIC TRIALS";
    process.stderr.write(
      formatWarn(
        `Warning: '${resultArg}' contains synthetic data (${label}). ` +
          `Generated reports unconditionally retain the synthetic provenance banner.\n`,
      ),
    );
  }

  const paths = writeReportBundle(result, outDir, { format });
  process.stdout.write(
    `Generated report bundle in ${outDir} (manifestHash=${shortHash(result.manifest.manifestHash, 12)}):\n` +
      paths.map((p) => `  - ${p}`).join("\n") +
      "\n",
  );
}
