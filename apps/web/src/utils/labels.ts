import type { CouplingTag, ParetoTag, TrialOutcome, TrialStatus } from "@swarmbench/core";

export interface CouplingMeta {
  tag: CouplingTag;
  label: string;
  shortLabel: string;
  colorVar: string;
  description: string;
}

export const COUPLING_META: Record<CouplingTag, CouplingMeta> = {
  disjoint: {
    tag: "disjoint",
    label: "disjoint",
    shortLabel: "Disjoint",
    colorVar: "var(--coupling-disjoint)",
    description: "Independent files with minimal shared contracts.",
  },
  "read-heavy-audit": {
    tag: "read-heavy-audit",
    label: "read-heavy-audit",
    shortLabel: "Read Audit",
    colorVar: "var(--coupling-read-heavy-audit)",
    description: "Broad codebase inspection with small localized edits.",
  },
  refactor: {
    tag: "refactor",
    label: "refactor",
    shortLabel: "Refactor",
    colorVar: "var(--coupling-refactor)",
    description: "Structural changes spanning callers and helpers.",
  },
  "shared-interface": {
    tag: "shared-interface",
    label: "shared-interface",
    shortLabel: "Shared API",
    colorVar: "var(--coupling-shared-interface)",
    description: "Coordinated edits across exported types and consumers.",
  },
  hotspot: {
    tag: "hotspot",
    label: "hotspot",
    shortLabel: "Hotspot",
    colorVar: "var(--coupling-hotspot)",
    description: "Concentrated edits in the same central module.",
  },
};

export const COUPLING_ORDER: CouplingTag[] = [
  "disjoint",
  "read-heavy-audit",
  "refactor",
  "shared-interface",
  "hotspot",
];

export const SERIES_COLOR_BY_AGENTS = (agentCount: number, index: number): string => {
  if (agentCount <= 1) return "var(--series-single)";
  if (agentCount === 2) return "var(--series-multi-2)";
  if (agentCount === 3) return "var(--series-multi-3)";
  return index % 2 === 0 ? "var(--series-multi-2)" : "var(--series-multi-3)";
};

export function paretoTagClass(tag: ParetoTag): string {
  switch (tag) {
    case "multi-dominates":
      return "tag tag-pass";
    case "single-dominates":
      return "tag tag-fail";
    case "trade-off":
      return "tag tag-conflict";
    case "inconclusive":
      return "tag tag-timeout";
    case "tied":
      return "tag tag-baseline";
  }
}

export function statusTagClass(status: TrialStatus): string {
  switch (status) {
    case "pass":
      return "tag tag-pass";
    case "fail":
      return "tag tag-fail";
    case "conflict":
      return "tag tag-conflict";
    case "semantic-conflict":
      return "tag tag-semantic";
    case "timeout":
    case "error":
      return "tag tag-timeout";
  }
}

export function statusShortLabel(status: TrialStatus): string {
  switch (status) {
    case "pass":
      return "PASS";
    case "fail":
      return "FAIL";
    case "conflict":
      return "CONF";
    case "semantic-conflict":
      return "SEM";
    case "timeout":
      return "TIME";
    case "error":
      return "ERR";
  }
}

export type TaxonomyBucketKey =
  | "cleanPass"
  | "semanticBreak"
  | "gitTextConflict"
  | "lockfileConflict"
  | "timeoutError"
  | "taskFail";

export function classifyTrialBucket(trial: TrialOutcome): TaxonomyBucketKey {
  if (trial.status === "pass") return "cleanPass";
  if (trial.status === "semantic-conflict") return "semanticBreak";
  if (trial.status === "conflict") {
    return trial.conflict?.manifestLockfileOnly ? "lockfileConflict" : "gitTextConflict";
  }
  if (trial.status === "timeout" || trial.status === "error") return "timeoutError";
  return "taskFail";
}

export const TAXONOMY_BUCKETS: {
  key: TaxonomyBucketKey;
  label: string;
  fill: string;
  patternId: string | null;
}[] = [
  { key: "cleanPass", label: "Clean Pass", fill: "var(--color-pass)", patternId: null },
  {
    key: "semanticBreak",
    label: "Semantic Break",
    fill: "var(--color-semantic)",
    patternId: "sb-pat-semantic",
  },
  {
    key: "gitTextConflict",
    label: "Git Text Conflict",
    fill: "var(--color-conflict)",
    patternId: "sb-pat-conflict",
  },
  {
    key: "lockfileConflict",
    label: "Manifest/Lockfile Conflict",
    fill: "var(--color-lockfile)",
    patternId: "sb-pat-lockfile",
  },
  {
    key: "timeoutError",
    label: "Timeout / Error",
    fill: "var(--color-timeout)",
    patternId: "sb-pat-timeout",
  },
  { key: "taskFail", label: "Task Fail", fill: "var(--color-fail)", patternId: null },
];
