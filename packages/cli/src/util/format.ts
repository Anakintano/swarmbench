import type { BenchmarkResult } from "@swarmbench/core";

type WilsonInterval = NonNullable<
  BenchmarkResult["aggregates"]["byConfig"][number]["passRate"]
>;

export type ColumnAlign = "left" | "right";

export function supportsColor(stream: NodeJS.WriteStream = process.stdout): boolean {
  if (process.env.NO_COLOR !== undefined) {
    return false;
  }
  if (process.env.FORCE_COLOR === "0") {
    return false;
  }
  return Boolean(stream.isTTY);
}

export function styleText(
  text: string,
  ansiCode: string,
  stream: NodeJS.WriteStream = process.stdout,
): string {
  if (!supportsColor(stream)) {
    return text;
  }
  return `\u001b[${ansiCode}m${text}\u001b[0m`;
}

export function formatBold(text: string, stream?: NodeJS.WriteStream): string {
  return styleText(text, "1", stream);
}

export function formatDim(text: string, stream?: NodeJS.WriteStream): string {
  return styleText(text, "2", stream);
}

export function formatWarn(text: string, stream: NodeJS.WriteStream = process.stderr): string {
  return styleText(text, "33", stream);
}

export function formatError(text: string, stream: NodeJS.WriteStream = process.stderr): string {
  return styleText(text, "31", stream);
}

export function formatPass(text: string, stream?: NodeJS.WriteStream): string {
  return styleText(text, "32", stream);
}

/** Format a 0..1 rate as percentage with 1 decimal place, e.g. `71.1%`. */
export function formatPercent(rate: number | null | undefined): string {
  if (rate === null || rate === undefined || !Number.isFinite(rate)) {
    return "N/A";
  }
  return `${(rate * 100).toFixed(1)}%`;
}

/** Format a Wilson score interval as `71.1% [56.6, 82.3]`. */
export function formatWilson(interval: WilsonInterval | null | undefined): string {
  if (!interval) {
    return "N/A";
  }
  const est = (interval.estimate * 100).toFixed(1);
  const lo = (interval.lower * 100).toFixed(1);
  const hi = (interval.upper * 100).toFixed(1);
  return `${est}% [${lo}, ${hi}]`;
}

/** Format a paired delta (-1..1) as signed percentage points with Unicode minus `\u2212`. */
export function formatDeltaPp(delta: number | null | undefined): string {
  if (delta === null || delta === undefined || !Number.isFinite(delta)) {
    return "\u2014";
  }
  const pp = delta * 100;
  if (Math.abs(pp) < 0.05) {
    return "0.0 pp";
  }
  const absFormatted = Math.abs(pp).toFixed(1);
  return pp > 0 ? `+${absFormatted} pp` : `\u2212${absFormatted} pp`;
}

/** Format an exact p-value per DESIGN_SYSTEM.md: `p < 0.001` or `p = 0.042`. */
export function formatPValue(p: number | null | undefined): string {
  if (p === null || p === undefined || !Number.isFinite(p)) {
    return "N/A";
  }
  if (p < 0.001) {
    return "p < 0.001";
  }
  return `p = ${p.toFixed(3)}`;
}

/** Format a speedup / token / cost multiplier as `1.55×`. */
export function formatMultiplier(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }
  return `${value.toFixed(2)}\u00d7`;
}

/** Format USD cost as `$0.42`, returning `N/A` when unknown or missing. */
export function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }
  if (value < 0.01 && value > 0) {
    return `$${value.toFixed(4)}`;
  }
  return `$${value.toFixed(2)}`;
}

/** Format millisecond durations cleanly. */
export function formatDurationMs(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) {
    return "N/A";
  }
  if (ms < 1000) {
    return `${Math.round(ms)}ms`;
  }
  if (ms < 60_000) {
    return `${(ms / 1000).toFixed(2)}s`;
  }
  const mins = Math.floor(ms / 60_000);
  const secs = Math.round((ms % 60_000) / 1000);
  return `${mins}m ${secs}s`;
}

export function shortHash(hash: string | null | undefined, length = 12): string {
  if (!hash) {
    return "N/A";
  }
  return hash.slice(0, length);
}

/** Return true if a BenchmarkResult is synthetic or contains any synthetic trials. */
export function hasSyntheticData(result: BenchmarkResult): boolean {
  return (
    result.provenance === "synthetic" ||
    result.syntheticNotice !== null ||
    result.aggregates.includesSynthetic ||
    result.trials.some((t) => t.provenance === "synthetic")
  );
}

/** Strip ANSI CSI sequences for accurate visual column width calculation. */
function visibleLength(value: string): number {
  return value.replace(/\u001b\[[0-9;]*m/g, "").length;
}

function padCell(value: string, width: number, align: ColumnAlign): string {
  const len = visibleLength(value);
  const pad = Math.max(0, width - len);
  return align === "right" ? `${" ".repeat(pad)}${value}` : `${value}${" ".repeat(pad)}`;
}

/**
 * Render a crisp monospace table using clean hairline separators.
 * Emits zero ANSI escape codes when piped or when NO_COLOR is set.
 */
export function renderTable(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
  alignments?: readonly ColumnAlign[],
): string {
  const colCount = headers.length;
  const widths = headers.map((h, i) => {
    let max = visibleLength(h);
    for (const row of rows) {
      const cell = row[i] ?? "";
      const len = visibleLength(cell);
      if (len > max) {
        max = len;
      }
    }
    return max;
  });

  const alignAt = (idx: number): ColumnAlign => alignments?.[idx] ?? "left";
  const formatRow = (cells: readonly string[]): string => {
    const parts: string[] = [];
    for (let i = 0; i < colCount; i++) {
      parts.push(padCell(cells[i] ?? "", widths[i] ?? 0, alignAt(i)));
    }
    return parts.join("  ");
  };

  const rule = widths.map((w) => "-".repeat(w)).join("  ");
  const lines = [formatRow(headers), rule];
  for (const row of rows) {
    lines.push(formatRow(row));
  }
  return lines.join("\n");
}

export interface ZodIssueLike {
  path: readonly (PropertyKey)[];
  message: string;
}

export function formatZodIssues(issues: readonly ZodIssueLike[]): string {
  return issues
    .map((issue) => {
      const pathStr =
        issue.path.length > 0
          ? issue.path.map((segment) => String(segment)).join(".")
          : "<root>";
      return `  - ${pathStr}: ${issue.message}`;
    })
    .join("\n");
}

/** Sanitize control characters before printing untrusted file/git strings. */
export function sanitizeCliText(value: string, maxLen = 400): string {
  const cleaned = value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "");
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 3)}...` : cleaned;
}

/** Format a Markdown table cleanly with pipe escaping. */
export function renderMarkdownTable(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
  alignments?: readonly ColumnAlign[],
): string {
  const escapeCell = (cell: string): string =>
    cell.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
  const headerLine = `| ${headers.map(escapeCell).join(" | ")} |`;
  const sepLine = `| ${headers
    .map((_, i) => (alignments?.[i] === "right" ? "---:" : ":---"))
    .join(" | ")} |`;
  const bodyLines = rows.map(
    (row) => `| ${headers.map((_, i) => escapeCell(row[i] ?? "")).join(" | ")} |`,
  );
  return [headerLine, sepLine, ...bodyLines].join("\n");
}
