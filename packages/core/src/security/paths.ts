import fs from "node:fs";
import path from "node:path";

const WINDOWS_DEVICE_RE = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\..*)?$/i;
const WINDOWS_DRIVE_PREFIX_RE = /^[a-zA-Z]:/;
const UNC_OR_DEVICE_PREFIX_RE = /^(\\\\|\/\/)/;

export class PathSecurityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PathSecurityError";
  }
}

export function isWindowsDeviceName(segment: string): boolean {
  const trimmed = segment.trim().replace(/[. ]+$/, "");
  if (trimmed.length === 0) {
    return false;
  }
  return WINDOWS_DEVICE_RE.test(trimmed);
}

/**
 * Validates that `relPath` is a safe relative path without traversal, UNC/device prefixes,
 * absolute root markers, NUL bytes, or Windows reserved device names.
 */
export function assertSafeRelativePath(relPath: string): string {
  if (typeof relPath !== "string" || relPath.length === 0) {
    throw new PathSecurityError("Path must be a non-empty string");
  }
  if (relPath.includes("\0")) {
    throw new PathSecurityError("Path contains NUL byte");
  }
  if (UNC_OR_DEVICE_PREFIX_RE.test(relPath)) {
    throw new PathSecurityError(`UNC or device path rejected: '${relPath}'`);
  }
  if (WINDOWS_DRIVE_PREFIX_RE.test(relPath)) {
    throw new PathSecurityError(`Drive-prefixed absolute path rejected: '${relPath}'`);
  }
  if (relPath.startsWith("/") || relPath.startsWith("\\")) {
    throw new PathSecurityError(`Absolute path rejected: '${relPath}'`);
  }

  const segments = relPath.split(/[\\/]+/);
  for (const seg of segments) {
    if (seg === "..") {
      throw new PathSecurityError(`Path traversal '..' rejected: '${relPath}'`);
    }
    if (isWindowsDeviceName(seg)) {
      throw new PathSecurityError(`Windows reserved device name rejected: '${relPath}'`);
    }
  }
  return relPath;
}

function normalizeForComparison(p: string): string {
  const normalized = path.resolve(p);
  return process.platform === "win32" ? normalized.toLowerCase() : normalized;
}

function isInsideOrEqual(rootDir: string, candidate: string): boolean {
  const rootCmp = normalizeForComparison(rootDir);
  const candCmp = normalizeForComparison(candidate);
  if (candCmp === rootCmp) {
    return true;
  }
  const sep = path.sep;
  const prefix = rootCmp.endsWith(sep) ? rootCmp : rootCmp + sep;
  return candCmp.startsWith(prefix);
}

function realpathClosestExisting(targetPath: string): string {
  let current = path.resolve(targetPath);
  const tail: string[] = [];
  while (true) {
    if (fs.existsSync(current)) {
      const real = fs.realpathSync(current);
      return tail.length > 0 ? path.join(real, ...tail.reverse()) : real;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      return path.resolve(targetPath);
    }
    tail.push(path.basename(current));
    current = parent;
  }
}

/**
 * Safely resolves `targetPath` relative to `rootDir`, enforcing:
 * - No NUL bytes, UNC/device prefixes, Windows reserved device names, or cross-drive jumps.
 * - Symlink-safe containment check via `realpathSync` against `rootDir`.
 */
export function resolveSafePath(rootDir: string, targetPath: string): string {
  if (typeof targetPath !== "string" || targetPath.length === 0) {
    throw new PathSecurityError("Target path must be a non-empty string");
  }
  if (targetPath.includes("\0")) {
    throw new PathSecurityError("Target path contains NUL byte");
  }
  if (UNC_OR_DEVICE_PREFIX_RE.test(targetPath)) {
    throw new PathSecurityError(`UNC or device path rejected: '${targetPath}'`);
  }

  for (const seg of targetPath.split(/[\\/]+/)) {
    if (isWindowsDeviceName(seg)) {
      throw new PathSecurityError(`Windows reserved device name rejected: '${targetPath}'`);
    }
  }

  const rootResolved = path.resolve(rootDir);
  if (WINDOWS_DRIVE_PREFIX_RE.test(targetPath)) {
    if (process.platform !== "win32") {
      throw new PathSecurityError(
        `Windows drive-prefixed path rejected: '${targetPath}'`,
      );
    }
    const targetDrive = targetPath.slice(0, 2).toLowerCase();
    const rootDrive = rootResolved.slice(0, 2).toLowerCase();
    if (targetDrive !== rootDrive) {
      throw new PathSecurityError(
        `Cross-drive path jump rejected: '${targetPath}' outside '${rootDir}'`,
      );
    }
  }

  const normalizedInput = process.platform === "win32" ? targetPath : targetPath.replace(/\\/g, "/");
  const resolved = path.resolve(rootResolved, normalizedInput);
  if (!isInsideOrEqual(rootResolved, resolved)) {
    throw new PathSecurityError(`Path escapes allowed root '${rootDir}': '${targetPath}'`);
  }

  const realRoot = realpathClosestExisting(rootResolved);
  const realTarget = realpathClosestExisting(resolved);
  if (!isInsideOrEqual(realRoot, realTarget)) {
    throw new PathSecurityError(
      `Resolved symlink path escapes allowed root '${rootDir}': '${targetPath}'`,
    );
  }
  return realTarget;
}
