import path from "node:path";
import { renderJUnitXml, renderOtelJsonl, renderSweBenchJsonl } from "@swarmbench/core";
import { loadBenchmarkResult, writeExportFile } from "@swarmbench/core/node";
import { CliError, EXIT_USAGE } from "../util/exit-codes.js";
import { formatWarn, hasSyntheticData, shortHash } from "../util/format.js";

export type ExportFormat = "junit" | "swebench" | "otel" | "json";

export interface ExportOptions {
  format?: string;
  out?: string;
}

const VALID_FORMATS = new Set<ExportFormat>(["junit", "swebench", "otel", "json"]);

const DEFAULT_FILENAMES: Record<ExportFormat, string> = {
  junit: "junit.xml",
  swebench: "predictions.jsonl",
  otel: "otel.jsonl",
  json: "result.export.json",
};

function parseExportFormat(raw: string | undefined): ExportFormat {
  if (!raw) {
    return "json";
  }
  const normalized = raw.trim().toLowerCase() as ExportFormat;
  if (!VALID_FORMATS.has(normalized)) {
    throw new CliError(
      `Invalid --format '${raw}'. Expected one of: junit, swebench, otel, json.`,
      EXIT_USAGE,
    );
  }
  return normalized;
}

export async function runExportCommand(resultArg: string, options: ExportOptions): Promise<void> {
  if (!resultArg || resultArg.includes("\0") || /^\\\\[.?]\\/.test(resultArg)) {
    throw new CliError(`Invalid result path '${resultArg}'.`, EXIT_USAGE);
  }
  const format = parseExportFormat(options.format);
  const outArg = options.out ?? DEFAULT_FILENAMES[format];
  if (outArg.includes("\0") || /^\\\\[.?]\\/.test(outArg)) {
    throw new CliError(`Invalid output path '${outArg}'.`, EXIT_USAGE);
  }

  const resultPath = path.resolve(process.cwd(), resultArg);
  const outFile = path.resolve(process.cwd(), outArg);
  const result = loadBenchmarkResult(resultPath);
  if (hasSyntheticData(result)) {
    const label =
      result.syntheticNotice?.syntheticLabel ?? "SIMULATED DEMO DATA / MIXED SYNTHETIC TRIALS";
    process.stderr.write(
      formatWarn(
        `Notice: '${resultArg}' contains synthetic data (${label}). Exported ${format} artifact includes simulated records.\n`,
      ),
    );
  }
  let content: string;
  switch (format) {
    case "junit":
      content = renderJUnitXml(result);
      break;
    case "swebench":
      content = renderSweBenchJsonl(result);
      break;
    case "otel":
      content = renderOtelJsonl(result);
      break;
    case "json":
      content = `${JSON.stringify(result, null, 2)}\n`;
      break;
  }

  writeExportFile(outFile, content);

  process.stdout.write(
    `Exported ${format} artifact to ${outFile} (suiteId=${result.suite.id}, trials=${result.trials.length}, manifestHash=${shortHash(result.manifest.manifestHash, 12)})\n`,
  );
}
