import crypto from "node:crypto";
import canonicalize from "canonicalize";
import {
  SCHEMA_VERSION,
  type AgentConfig,
  type FairnessMode,
  type PricingTable,
  type Provenance,
  type ResultConfigSummary,
  type ResultTaskSummary,
  type RunManifest,
  type TaskSpec,
  type TrialOutcome,
} from "../schema/index.js";

/** RFC 8785 JSON Canonicalization Scheme (JCS) serializer via `canonicalize`. */
export function canonicalizeJson(value: unknown): string {
  const result = canonicalize(value);
  if (result === undefined) {
    throw new Error("Failed to canonicalize value: input is not JSON-serializable");
  }
  return result;
}

export function sha256Hex(input: string | Buffer): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

/**
 * Computes SHA-256 hex over RFC 8785 JCS payload of a PricingTable omitting the `sha256` field.
 */
export function computePricingSha256(table: Omit<PricingTable, "sha256">): string {
  const copy: Record<string, unknown> = { ...(table as Record<string, unknown>) };
  delete copy.sha256;
  return sha256Hex(canonicalizeJson(copy));
}

export interface BuildRunManifestInput {
  runId: string;
  startedAt: string;
  finishedAt: string;
  suiteId: string;
  fairnessMode: FairnessMode;
  provenance: Provenance;
  seed: number;
  bootstrapIterations: number;
  toolVersion: string;
  nodeVersion?: string | undefined;
  gitVersion: string | null;
  osPlatform?: string | undefined;
  pricingAsOf: string;
  pricingSha256: string;
  tasks: readonly (TaskSpec | ResultTaskSummary)[];
  configs: readonly (AgentConfig | ResultConfigSummary)[];
  trials: readonly TrialOutcome[];
  crlfWarning?: string | undefined;
}

export function buildRunManifest(input: BuildRunManifestInput): RunManifest {
  const tasksDigest = sha256Hex(canonicalizeJson(input.tasks));
  const configsDigest = sha256Hex(canonicalizeJson(input.configs));
  const trialsDigest = sha256Hex(canonicalizeJson(input.trials));

  const contentPayload = {
    schemaVersion: SCHEMA_VERSION,
    suiteId: input.suiteId,
    fairnessMode: input.fairnessMode,
    provenance: input.provenance,
    seed: input.seed,
    bootstrapIterations: input.bootstrapIterations,
    pricingSha256: input.pricingSha256,
    tasksDigest,
    configsDigest,
    trialsDigest,
  };
  const contentHash = sha256Hex(canonicalizeJson(contentPayload));

  const manifestWithoutHash: Omit<RunManifest, "manifestHash"> = {
    schemaVersion: SCHEMA_VERSION,
    runId: input.runId,
    startedAt: input.startedAt,
    finishedAt: input.finishedAt,
    suiteId: input.suiteId,
    fairnessMode: input.fairnessMode,
    provenance: input.provenance,
    seed: input.seed,
    bootstrapIterations: input.bootstrapIterations,
    toolVersion: input.toolVersion,
    nodeVersion: input.nodeVersion ?? process.version,
    gitVersion: input.gitVersion,
    osPlatform: input.osPlatform ?? `${process.platform}-${process.arch}`,
    pricingAsOf: input.pricingAsOf,
    pricingSha256: input.pricingSha256,
    tasksDigest,
    configsDigest,
    trialsDigest,
    contentHash,
  };
  if (input.crlfWarning !== undefined) {
    manifestWithoutHash.crlfWarning = input.crlfWarning;
  }

  const manifestHash = sha256Hex(canonicalizeJson(manifestWithoutHash));
  return {
    ...manifestWithoutHash,
    manifestHash,
  };
}
