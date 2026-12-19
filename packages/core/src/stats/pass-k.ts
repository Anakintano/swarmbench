/**
 * Overflow-safe pass@k (Chen et al., 2021): 1 - prod_{i=0..k-1} (n - c - i) / (n - i).
 * Returns null when n < k or k <= 0.
 */
export function passAtK(n: number, c: number, k: number): number | null {
  if (!Number.isInteger(n) || !Number.isInteger(c) || !Number.isInteger(k) || k <= 0 || n < k) {
    return null;
  }
  const clampedC = Math.min(Math.max(0, c), n);
  if (clampedC === 0) {
    return 0;
  }
  if (n - clampedC < k) {
    return 1;
  }
  let failProd = 1;
  for (let i = 0; i < k; i += 1) {
    failProd *= (n - clampedC - i) / (n - i);
  }
  return Math.min(1, Math.max(0, 1 - failProd));
}

/**
 * Overflow-safe pass^k (Yao et al., 2024, tau-bench): prod_{i=0..k-1} (c - i) / (n - i).
 * Returns null when n < k or k <= 0.
 */
export function passPowK(n: number, c: number, k: number): number | null {
  if (!Number.isInteger(n) || !Number.isInteger(c) || !Number.isInteger(k) || k <= 0 || n < k) {
    return null;
  }
  const clampedC = Math.min(Math.max(0, c), n);
  if (clampedC < k) {
    return 0;
  }
  if (clampedC === n) {
    return 1;
  }
  let passProd = 1;
  for (let i = 0; i < k; i += 1) {
    passProd *= (clampedC - i) / (n - i);
  }
  return Math.min(1, Math.max(0, passProd));
}
