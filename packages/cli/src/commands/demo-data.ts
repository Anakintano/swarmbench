import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_DEMO_SEED, generateSyntheticSuite } from "@swarmbench/core";
import { CliError, EXIT_FAILURE, EXIT_INFRA, EXIT_USAGE } from "../util/exit-codes.js";

export interface DemoDataOptions {
  out?: string;
  seed?: string | number;
  check?: boolean;
}

function parseSeed(raw: string | number | undefined): number {
  if (raw === undefined) {
    return DEFAULT_DEMO_SEED;
  }
  if (typeof raw === "number") {
    if (!Number.isInteger(raw) || raw < 0 || raw > 0xffff_ffff) {
      throw new CliError(`Invalid --seed value '${raw}'. Expected unsigned 32-bit integer (0..4294967295).`, EXIT_USAGE);
    }
    return raw;
  }
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new CliError(`Invalid --seed value '${raw}'. Expected unsigned 32-bit integer (0..4294967295).`, EXIT_USAGE);
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 0xffff_ffff) {
    throw new CliError(`Invalid --seed value '${raw}'. Expected unsigned 32-bit integer (0..4294967295).`, EXIT_USAGE);
  }
  return parsed;
}

export async function runDemoDataCommand(options: DemoDataOptions): Promise<void> {
  const outArg = options.out ?? "data/demo/synthetic-suite.json";
  if (outArg.includes("\0") || /^\\\\[.?]\\/.test(outArg)) {
    throw new CliError(`Invalid output path '${outArg}'.`, EXIT_USAGE);
  }
  const outFile = path.resolve(process.cwd(), outArg);
  const seed = parseSeed(options.seed);
  const suite = generateSyntheticSuite({ seed });
  const serialized = `${JSON.stringify(suite, null, 2)}\n`;

  if (options.check) {
    let existing: string;
    try {
      existing = await readFile(outFile, "utf8");
    } catch (err) {
      if (err && typeof err === "object" && (err as { code?: unknown }).code === "ENOENT") {
        throw new CliError(
          `Synthetic demo file missing at '${outFile}'. Run 'swarmbench demo-data --out ${outArg} --seed ${seed}' to generate it.`,
          EXIT_FAILURE,
        );
      }
      throw new CliError(
        `Failed to read '${outFile}': ${err instanceof Error ? err.message : String(err)}`,
        EXIT_INFRA,
      );
    }

    if (existing !== serialized) {
      throw new CliError(
        `Synthetic demo data drift detected in '${outFile}' (seed ${seed}). Run 'swarmbench demo-data --out ${outArg} --seed ${seed}' to regenerate.`,
        EXIT_FAILURE,
      );
    }

    process.stdout.write(
      `Synthetic demo data matches deterministic output at ${outFile} (seed ${seed}, ${suite.tasks.length} tasks, ${suite.trials.length} trials).\n`,
    );
    return;
  }

  try {
    await mkdir(path.dirname(outFile), { recursive: true });
    await writeFile(outFile, serialized, "utf8");
  } catch (err) {
    throw new CliError(
      `Failed to write '${outFile}': ${err instanceof Error ? err.message : String(err)}`,
      EXIT_INFRA,
    );
  }

  process.stdout.write(
    `Wrote synthetic demo suite to ${outFile}\n` +
      `  Provenance: ${suite.provenance} (${suite.syntheticNotice?.syntheticLabel ?? "SYNTHETIC"})\n` +
      `  Seed: ${seed}\n` +
      `  Tasks: ${suite.tasks.length} | Configs: ${suite.configs.length} | Trials: ${suite.trials.length}\n`,
  );
}
