import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  BenchmarkResultSchema,
  PricingTableSchema,
  SuiteSpecSchema,
  TaskSpecSchema,
  type BenchmarkResult,
  type PricingTable,
  type SuiteSpec,
  type TaskSpec,
} from "../schema/index.js";
import { resolveSafePath } from "../security/paths.js";
import { parseYamlSafe } from "../security/yaml.js";
import { computePricingSha256 } from "./manifest.js";

function readFileChecked(filePath: string, allowedRoot?: string): string {
  const target = allowedRoot ? resolveSafePath(allowedRoot, filePath) : path.resolve(filePath);
  return fs.readFileSync(target, "utf8");
}

export function loadYamlFile(filePath: string, allowedRoot?: string): unknown {
  const text = readFileChecked(filePath, allowedRoot);
  return parseYamlSafe(text);
}

export function loadTaskSpec(filePath: string, allowedRoot?: string): TaskSpec {
  const raw = loadYamlFile(filePath, allowedRoot);
  return TaskSpecSchema.parse(raw);
}

export function loadSuiteSpec(filePath: string, allowedRoot?: string): SuiteSpec {
  const raw = loadYamlFile(filePath, allowedRoot);
  return SuiteSpecSchema.parse(raw);
}

export function loadPricingTable(filePath: string, allowedRoot?: string): PricingTable {
  const text = readFileChecked(filePath, allowedRoot);
  const raw: unknown = JSON.parse(text);
  const table = PricingTableSchema.parse(raw);
  const expected = computePricingSha256(table);
  if (table.sha256 !== expected) {
    throw new Error(
      `Pricing table sha256 mismatch in '${filePath}': recorded ${table.sha256}, computed ${expected}`,
    );
  }
  return table;
}

export function loadDefaultPricingTable(): PricingTable {
  const here = path.dirname(fileURLToPath(import.meta.url));
  // packages/core/dist/runner -> ../../../../data/pricing/default-pricing.json
  const candidates = [
    path.resolve(here, "../../../../data/pricing/default-pricing.json"),
    path.resolve(process.cwd(), "data/pricing/default-pricing.json"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return loadPricingTable(candidate);
    }
  }
  throw new Error("Could not locate bundled data/pricing/default-pricing.json");
}

export function loadBenchmarkResult(filePath: string, allowedRoot?: string): BenchmarkResult {
  const text = readFileChecked(filePath, allowedRoot);
  const raw: unknown = JSON.parse(text);
  return BenchmarkResultSchema.parse(raw);
}
