import { DEFAULT_DEMO_SEED, generateSyntheticSuite, type BenchmarkResult } from "@swarmbench/core";

export function loadDemoSuite(): BenchmarkResult {
  return generateSyntheticSuite({ seed: DEFAULT_DEMO_SEED });
}
