const LANCZOS_COEFFS = [
  0.9999999999998099,
  676.5203681218851,
  -1259.1392167224028,
  771.3234287776531,
  -176.6150291621406,
  12.507343278686905,
  -0.13857109526572012,
  9.984369578019572e-6,
  1.5056327351493116e-7,
] as const;

const LN_SQRT_2PI = 0.9189385332046727;

/** Lanczos approximation of ln(Gamma(x)) accurate to ~1e-13 for x > 0. */
export function lnGamma(x: number): number {
  if (!Number.isFinite(x)) {
    return Number.NaN;
  }
  if (x <= 0) {
    if (Number.isInteger(x)) {
      return Number.POSITIVE_INFINITY;
    }
    // Reflection formula: Gamma(x)*Gamma(1-x) = pi / sin(pi*x)
    const sinVal = Math.abs(Math.sin(Math.PI * x));
    if (sinVal === 0) {
      return Number.POSITIVE_INFINITY;
    }
    return Math.log(Math.PI / sinVal) - lnGamma(1 - x);
  }
  if (x < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * x)) - lnGamma(1 - x);
  }

  const z = x - 1;
  let sum = LANCZOS_COEFFS[0];
  for (let i = 1; i < LANCZOS_COEFFS.length; i += 1) {
    sum += (LANCZOS_COEFFS[i] ?? 0) / (z + i);
  }
  const t = z + 7.5;
  return LN_SQRT_2PI + (z + 0.5) * Math.log(t) - t + Math.log(sum);
}

/** Overflow-safe binomial PMF P(X = k) for X ~ Binomial(n, 0.5) computed in log space. */
export function binomPmfHalf(k: number, n: number): number {
  if (!Number.isInteger(k) || !Number.isInteger(n) || n < 0 || k < 0 || k > n) {
    return 0;
  }
  if (n === 0) {
    return 1;
  }
  const logP = lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1) - n * Math.LN2;
  return Math.exp(logP);
}

/** Regularized lower incomplete gamma P(a, x) via series (x < a + 1) or continued fraction. */
function regularizedGammaP(a: number, x: number): number {
  if (x <= 0) {
    return 0;
  }
  const gln = lnGamma(a);
  if (x < a + 1) {
    let ap = a;
    let del = 1 / a;
    let sum = del;
    for (let n = 1; n <= 200; n += 1) {
      ap += 1;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) <= Math.abs(sum) * 1e-15) {
        break;
      }
    }
    return Math.min(1, Math.max(0, sum * Math.exp(-x + a * Math.log(x) - gln)));
  }

  // Lentz's algorithm for Q(a, x) = 1 - P(a, x)
  const fpMin = 1e-300;
  let b = x + 1 - a;
  let c = 1 / fpMin;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= 200; i += 1) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < fpMin) {
      d = fpMin;
    }
    c = b + an / c;
    if (Math.abs(c) < fpMin) {
      c = fpMin;
    }
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) <= 1e-15) {
      break;
    }
  }
  const q = Math.exp(-x + a * Math.log(x) - gln) * h;
  return Math.min(1, Math.max(0, 1 - q));
}

/** Standard normal CDF Phi(z) accurate to ~1e-13 using regularized incomplete gamma. */
export function normalCdf(z: number): number {
  if (Number.isNaN(z)) {
    return Number.NaN;
  }
  if (z === Number.POSITIVE_INFINITY) {
    return 1;
  }
  if (z === Number.NEGATIVE_INFINITY) {
    return 0;
  }
  if (z === 0) {
    return 0.5;
  }
  const erfAbs = regularizedGammaP(0.5, 0.5 * z * z);
  return z > 0 ? 0.5 * (1 + erfAbs) : 0.5 * (1 - erfAbs);
}

/** Regularized incomplete beta I_x(a, b) via Lentz continued fraction. */
export function regularizedBeta(x: number, a: number, b: number): number {
  if (x <= 0) {
    return 0;
  }
  if (x >= 1) {
    return 1;
  }
  const bt = Math.exp(
    lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x),
  );
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betaCf(x, a, b)) / a;
  }
  return 1 - (bt * betaCf(1 - x, b, a)) / b;
}

function betaCf(x: number, a: number, b: number): number {
  const fpMin = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < fpMin) {
    d = fpMin;
  }
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 200; m += 1) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < fpMin) {
      d = fpMin;
    }
    c = 1 + aa / c;
    if (Math.abs(c) < fpMin) {
      c = fpMin;
    }
    d = 1 / d;
    h *= d * c;

    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < fpMin) {
      d = fpMin;
    }
    c = 1 + aa / c;
    if (Math.abs(c) < fpMin) {
      c = fpMin;
    }
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) <= 1e-14) {
      break;
    }
  }
  return h;
}

export function mean(values: readonly number[]): number | null {
  if (values.length === 0) {
    return null;
  }
  let sum = 0;
  for (const v of values) {
    sum += v;
  }
  return sum / values.length;
}

export function median(values: readonly number[]): number | null {
  if (values.length === 0) {
    return null;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid] ?? null;
  }
  const lo = sorted[mid - 1] ?? 0;
  const hi = sorted[mid] ?? 0;
  return (lo + hi) / 2;
}
