import { parse } from "yaml";

export class YamlSecurityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "YamlSecurityError";
  }
}

/**
 * Parses YAML using YAML 1.2 core schema with strict DoS protections:
 * - Disables merge keys (`<<`) and YAML 1.1 implicit booleans (`yes`/`no`/`on`/`off`).
 * - Limits alias expansion (`maxAliasCount: 50`) to prevent alias bombs.
 * - Rejects duplicate mapping keys and syntax ambiguities (`strict: true`, `uniqueKeys: true`).
 */
export function parseYamlSafe(text: string): unknown {
  if (typeof text !== "string") {
    throw new YamlSecurityError("YAML input must be a string");
  }
  try {
    return parse(text, {
      schema: "core",
      merge: false,
      maxAliasCount: 50,
      strict: true,
      uniqueKeys: true,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new YamlSecurityError(`Safe YAML parse failed: ${msg}`);
  }
}
