export const EXIT_OK = 0 as const;
export const EXIT_FAILURE = 1 as const;
export const EXIT_USAGE = 2 as const;
export const EXIT_INFRA = 3 as const;

export type ExitCode =
  | typeof EXIT_OK
  | typeof EXIT_FAILURE
  | typeof EXIT_USAGE
  | typeof EXIT_INFRA;

export class CliError extends Error {
  readonly exitCode: ExitCode;

  constructor(message: string, exitCode: ExitCode = EXIT_FAILURE, options?: ErrorOptions) {
    super(message, options);
    this.name = "CliError";
    this.exitCode = exitCode;
  }
}

const INFRA_ERROR_CODES = new Set([
  "ENOENT",
  "EACCES",
  "EPERM",
  "EBUSY",
  "ENOTEMPTY",
  "EISDIR",
  "ENOTDIR",
  "ENOSPC",
  "EROFS",
  "EXDEV",
  "EMFILE",
  "ENFILE",
]);

const INFRA_MESSAGE_PATTERNS = [
  /\bgit\b.*\b(not found|unavailable|failed|exit code|spawn|worktree|merge-tree)\b/i,
  /\bSWARMBENCH_GIT_BIN\b/i,
  /\bworktree\b/i,
  /\bindex\.lock\b/i,
];

export function classifyErrorExitCode(err: unknown): ExitCode {
  if (err instanceof CliError) {
    return err.exitCode;
  }
  if (err && typeof err === "object") {
    const maybeCode = (err as { code?: unknown }).code;
    if (typeof maybeCode === "string" && INFRA_ERROR_CODES.has(maybeCode)) {
      return EXIT_INFRA;
    }
    const maybeExit = (err as { exitCode?: unknown }).exitCode;
    if (
      maybeExit === EXIT_OK ||
      maybeExit === EXIT_FAILURE ||
      maybeExit === EXIT_USAGE ||
      maybeExit === EXIT_INFRA
    ) {
      return maybeExit;
    }
    const maybeName = (err as { name?: unknown }).name;
    if (maybeName === "GitInfraError") {
      return EXIT_INFRA;
    }
  }
  if (err instanceof Error) {
    for (const pattern of INFRA_MESSAGE_PATTERNS) {
      if (pattern.test(err.message)) {
        return EXIT_INFRA;
      }
    }
  }
  return EXIT_FAILURE;
}
