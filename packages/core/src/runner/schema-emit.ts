import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  BenchmarkResultSchema,
  PricingTableSchema,
  SuiteSpecSchema,
  TaskSpecSchema,
} from "../schema/index.js";

export interface EmittedSchemas {
  "task.schema.json": Record<string, unknown>;
  "suite.schema.json": Record<string, unknown>;
  "result.schema.json": Record<string, unknown>;
  "pricing.schema.json": Record<string, unknown>;
}

const SCHEMA_BASE_URL = "https://vitronium.github.io/swarmbench/schemas";

export function buildJsonSchemas(): EmittedSchemas {
  const wrap = (schema: z.ZodType, filename: string, title: string): Record<string, unknown> => {
    const jsonSchema = z.toJSONSchema(schema, {
      target: "draft-2020-12",
      io: "output",
    }) as Record<string, unknown>;
    return {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id: `${SCHEMA_BASE_URL}/${filename}`,
      title,
      ...jsonSchema,
    };
  };

  return {
    "task.schema.json": wrap(TaskSpecSchema, "task.schema.json", "swarmbench TaskSpec"),
    "suite.schema.json": wrap(SuiteSpecSchema, "suite.schema.json", "swarmbench SuiteSpec"),
    "result.schema.json": wrap(
      BenchmarkResultSchema,
      "result.schema.json",
      "swarmbench BenchmarkResult",
    ),
    "pricing.schema.json": wrap(
      PricingTableSchema,
      "pricing.schema.json",
      "swarmbench PricingTable",
    ),
  };
}

export interface EmitSchemasResult {
  written: string[];
  drifted: string[];
}

export function emitJsonSchemas(
  outDir: string,
  opts: { check?: boolean | undefined } = {},
): EmitSchemasResult {
  const schemas = buildJsonSchemas();
  const resolved = path.resolve(outDir);
  const written: string[] = [];
  const drifted: string[] = [];

  if (!opts.check) {
    fs.mkdirSync(resolved, { recursive: true });
  }

  for (const [filename, content] of Object.entries(schemas)) {
    const target = path.join(resolved, filename);
    const serialized = JSON.stringify(content, null, 2) + "\n";

    if (opts.check) {
      if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== serialized) {
        drifted.push(target);
      }
    } else {
      fs.writeFileSync(target, serialized, "utf8");
      written.push(target);
    }
  }

  return { written, drifted };
}
