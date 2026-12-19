import path from "node:path";
import { emitJsonSchemas } from "@swarmbench/core/node";
import { CliError, EXIT_FAILURE, EXIT_USAGE } from "../util/exit-codes.js";

export interface SchemaOptions {
  out?: string;
  check?: boolean;
}

export async function runSchemaCommand(options: SchemaOptions): Promise<void> {
  const outArg = options.out ?? "schemas";
  if (outArg.includes("\0") || /^\\\\[.?]\\/.test(outArg)) {
    throw new CliError(`Invalid output directory '${outArg}'.`, EXIT_USAGE);
  }
  const outDir = path.resolve(process.cwd(), outArg);
  const check = Boolean(options.check);

  const report = emitJsonSchemas(outDir, { check });
  const drifted = report.drifted;
  const written = report.written;

  if (check) {
    if (drifted.length > 0) {
      throw new CliError(
        `JSON Schema drift detected in '${outDir}':\n${drifted
          .map((name) => `  - ${name}`)
          .join("\n")}\nRun 'swarmbench schema --out ${outArg}' to regenerate.`,
        EXIT_FAILURE,
      );
    }
    process.stdout.write(`JSON Schemas are up to date in ${outDir} (all schemas match).\n`);
    return;
  }

  process.stdout.write(
    `Wrote ${written.length} Draft 2020-12 JSON Schema file(s) to ${outDir}:\n` +
      written.map((name) => `  - ${name}`).join("\n") +
      "\n",
  );
}
