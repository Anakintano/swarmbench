const SENSITIVE_NAME_PATTERNS: readonly RegExp[] = [
  /_KEY$/i,
  /_TOKEN$/i,
  /_SECRET$/i,
  /_PASSWORD$/i,
  /_PASSWD$/i,
  /_CREDENTIAL(S)?$/i,
  /^AWS_/i,
  /^ANTHROPIC_/i,
  /^OPENAI_/i,
  /^GEMINI_/i,
  /^GOOGLE_/i,
  /^GITHUB_/i,
  /^GH_/i,
  /^NPM_TOKEN$/i,
  /^AZURE_/i,
  /^HF_TOKEN$/i,
  /^API_KEY$/i,
  /^PRIVATE_KEY$/i,
  /^ACCESS_TOKEN$/i,
  /^AUTH_TOKEN$/i,
];

const SAFE_RUNTIME_ENV_KEYS: ReadonlySet<string> = new Set([
  "PATH",
  "PATHEXT",
  "SYSTEMROOT",
  "COMSPEC",
  "WINDIR",
  "SYSTEMDRIVE",
  "TEMP",
  "TMP",
  "TMPDIR",
  "HOME",
  "USERPROFILE",
  "HOMEDRIVE",
  "HOMEPATH",
  "APPDATA",
  "LOCALAPPDATA",
  "PROGRAMFILES",
  "PROGRAMFILES(X86)",
  "COMMONPROGRAMFILES",
  "LANG",
  "LC_ALL",
  "LC_CTYPE",
  "TERM",
  "TZ",
  "NO_COLOR",
  "FORCE_COLOR",
  "NODE_ENV",
  "CI",
]);

export function isSensitiveEnvName(name: string): boolean {
  return SENSITIVE_NAME_PATTERNS.some((re) => re.test(name));
}

/**
 * Default-deny environment scrubber.
 * Retains only minimal safe OS/runtime variables (never sensitive patterns) plus
 * exact variable names listed in `allowlist`.
 */
export function scrubEnv(
  sourceEnv: NodeJS.ProcessEnv,
  allowlist: readonly string[] = [],
): Record<string, string> {
  const allowedExact = new Set(allowlist);
  const out: Record<string, string> = {};

  for (const [key, value] of Object.entries(sourceEnv)) {
    if (value === undefined) {
      continue;
    }
    if (allowedExact.has(key)) {
      out[key] = value;
      continue;
    }
    if (isSensitiveEnvName(key)) {
      continue;
    }
    if (SAFE_RUNTIME_ENV_KEYS.has(key.toUpperCase())) {
      out[key] = value;
    }
  }

  out.GIT_TERMINAL_PROMPT = "0";
  out.GIT_CONFIG_NOSYSTEM = "1";
  return out;
}
