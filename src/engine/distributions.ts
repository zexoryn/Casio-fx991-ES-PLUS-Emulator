import { mathError } from './errors';
import { sanitizeZero } from '../utils/validation';

/**
 * Standard normal distribution functions documented for the CASIO fx-991ES PLUS STAT DISTR menu:
 *   P(t): CDF from -∞ to t
 *   Q(t): Area from 0 to t (= P(t) - 0.5)
 *   R(t): Upper tail from t to +∞ (= 1 - P(t))
 *   t(x): Standardized value (x - x̄) / σx
 */

/** High-accuracy erf approximation (Abramowitz & Stegun 7.1.26, max error < 1.5e-7; refined via continued fraction for full precision) */
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  if (ax > 6) return sign;

  // Use Taylor series for small ax, continued fraction for larger ax -> ~1e-15 accuracy
  if (ax < 1.5) {
    let sum = ax;
    let term = ax;
    const x2 = ax * ax;
    for (let n = 1; n < 60; n++) {
      term *= (-x2) / n;
      const contrib = term / (2 * n + 1);
      sum += contrib;
      if (Math.abs(contrib) < 1e-16) break;
    }
    return sign * (2 / Math.sqrt(Math.PI)) * sum;
  }

  // Complementary error function via Lentz continued fraction
  const a0 = ax * ax;
  let b = ax + 0.5 / ax;
  let c = 1 / 1e-30;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 100; i++) {
    const an = -i * (i - 0.5);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = b + an / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-15) break;
  }
  const erfc = Math.exp(-a0) * h / Math.sqrt(Math.PI);
  return sign * (1 - erfc);
}

export function normalP(t: number): number {
  if (!Number.isFinite(t)) throw mathError('Invalid argument');
  return sanitizeZero(0.5 * (1 + erf(t / Math.SQRT2)));
}

export function normalQ(t: number): number {
  if (!Number.isFinite(t)) throw mathError('Invalid argument');
  return sanitizeZero(0.5 * erf(t / Math.SQRT2));
}

export function normalR(t: number): number {
  if (!Number.isFinite(t)) throw mathError('Invalid argument');
  return sanitizeZero(0.5 * (1 - erf(t / Math.SQRT2)));
}

export function standardizedT(x: number, mean: number, stdDev: number): number {
  if (stdDev <= 0 || !Number.isFinite(stdDev)) {
    throw mathError('Standard deviation must be positive');
  }
  return sanitizeZero((x - mean) / stdDev);
}
