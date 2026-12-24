import { mathError } from './errors';
import { isInteger } from '../utils/validation';

/** Gauss-Kronrod G7-K15 nodes & weights on [-1, 1] (symmetric positive halves + 0) */
const XGK: readonly number[] = [
  0.9914553711208126,
  0.9491079123427585,
  0.8648644233597691,
  0.7415311855993945,
  0.5860872354376911,
  0.4058451513773972,
  0.2077849550078985,
  0.0,
];

const WGK: readonly number[] = [
  0.02293532201052922,
  0.06309209262997856,
  0.1047900103222502,
  0.1406532597155259,
  0.1690047266392679,
  0.1903505780647854,
  0.2044329400752989,
  0.2094821410847278,
];

/** Embedded Gauss-7 weights mapped onto the odd indices (1,3,5,7) of XGK */
const WG: readonly number[] = [
  0.1294849661688697,
  0.2797053914892766,
  0.3818300505051189,
  0.4179591836734694,
];

function kronrod15(
  f: (x: number) => number,
  a: number,
  b: number,
): { result: number; error: number } {
  const half = (b - a) * 0.5;
  const mid = (a + b) * 0.5;
  const fc = f(mid);
  if (!Number.isFinite(fc)) throw mathError('Non-finite integrand');

  let resG = WG[3] * fc;
  let resK = WGK[7] * fc;

  for (let i = 0; i < 7; i++) {
    const dx = half * XGK[i];
    const f1 = f(mid - dx);
    const f2 = f(mid + dx);
    if (!Number.isFinite(f1) || !Number.isFinite(f2)) {
      throw mathError('Non-finite integrand');
    }
    const fSum = f1 + f2;
    resK += WGK[i] * fSum;
    if (i % 2 === 1) {
      resG += WG[(i - 1) >> 1] * fSum;
    }
  }

  const result = resK * half;
  const gResult = resG * half;
  const error = Math.abs(result - gResult);
  return { result, error };
}

export interface IntegralOptions {
  absTol?: number;
  relTol?: number;
  maxSubdivisions?: number;
}

/** Adaptive Gauss-Kronrod G7-K15 integration */
export function integrateGK15(
  f: (x: number) => number,
  a: number,
  b: number,
  options: IntegralOptions = {},
): number {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw mathError('Invalid integration bounds');
  }
  if (a === b) return 0;

  const sign = a > b ? -1 : 1;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const absTol = options.absTol ?? 1e-11;
  const relTol = options.relTol ?? 1e-10;
  const maxSubdivisions = options.maxSubdivisions ?? 200;

  interface Segment {
    a: number;
    b: number;
    val: number;
    err: number;
  }

  const initial = kronrod15(f, lo, hi);
  const segments: Segment[] = [{ a: lo, b: hi, val: initial.result, err: initial.error }];
  let totalVal = initial.result;
  let totalErr = initial.error;

  for (let iter = 0; iter < maxSubdivisions; iter++) {
    const tol = Math.max(absTol, relTol * Math.abs(totalVal));
    if (totalErr <= tol) {
      return sign * (Math.abs(totalVal) < 1e-14 ? 0 : totalVal);
    }
    // Find segment with largest error
    let worstIdx = 0;
    for (let i = 1; i < segments.length; i++) {
      if (segments[i].err > segments[worstIdx].err) worstIdx = i;
    }
    const seg = segments[worstIdx];
    const mid = (seg.a + seg.b) * 0.5;
    if (mid === seg.a || mid === seg.b) break;

    const left = kronrod15(f, seg.a, mid);
    const right = kronrod15(f, mid, seg.b);

    totalVal += left.result + right.result - seg.val;
    totalErr += left.error + right.error - seg.err;

    segments[worstIdx] = { a: seg.a, b: mid, val: left.result, err: left.error };
    segments.push({ a: mid, b: seg.b, val: right.result, err: right.error });
  }

  const finalTol = Math.max(absTol * 100, relTol * 100 * Math.abs(totalVal));
  if (!Number.isFinite(totalVal) || totalErr > Math.max(finalTol, 1e-5 * Math.max(1, Math.abs(totalVal)))) {
    throw mathError('Integration failed to converge');
  }
  return sign * (Math.abs(totalVal) < 1e-14 ? 0 : totalVal);
}

/** Controlled central-difference numerical derivative using Richardson extrapolation */
export function differentiate(f: (x: number) => number, x: number): number {
  if (!Number.isFinite(x)) throw mathError('Invalid differentiation point');
  const scale = Math.max(1, Math.abs(x));
  const h = 1e-5 * scale;
  const h2 = h * 0.5;

  const d1 = (f(x + h) - f(x - h)) / (2 * h);
  const d2 = (f(x + h2) - f(x - h2)) / (2 * h2);
  if (!Number.isFinite(d1) || !Number.isFinite(d2)) {
    throw mathError('Derivative undefined at point');
  }
  // Richardson extrapolation cancels O(h^2) term
  const result = (4 * d2 - d1) / 3;
  if (!Number.isFinite(result)) throw mathError('Derivative overflow');
  return Math.abs(result) < 1e-12 ? 0 : result;
}

/** Finite discrete summation Σ(f(X), a, b) */
export function summation(f: (x: number) => number, a: number, b: number, maxIter = 100000): number {
  if (!isInteger(a) || !isInteger(b)) {
    throw mathError('Summation bounds must be integers');
  }
  const lo = Math.round(a);
  const hi = Math.round(b);
  if (hi < lo) return 0;
  if (hi - lo + 1 > maxIter) {
    throw mathError('Summation range exceeds limit');
  }
  let sum = 0;
  let c = 0; // Kahan compensation for accuracy
  for (let x = lo; x <= hi; x++) {
    const val = f(x);
    if (!Number.isFinite(val)) throw mathError('Non-finite term in summation');
    const y = val - c;
    const t = sum + y;
    c = t - sum - y;
    sum = t;
  }
  return Math.abs(sum) < 1e-14 ? 0 : sum;
}

export interface SolveResult {
  root: number;
  residual: number;
  iterations: number;
}

/** Newton-Raphson with secant fallback and convergence verification */
export function solveEquation(
  f: (x: number) => number,
  initialGuess = 0,
  maxIter = 120,
  tol = 1e-11,
): SolveResult {
  let x = Number.isFinite(initialGuess) ? initialGuess : 0;

  const tryNewton = (start: number): SolveResult | null => {
    let curr = start;
    let prev = start + 1e-4;
    let fPrev = NaN;
    try {
      fPrev = f(prev);
    } catch {
      fPrev = NaN;
    }

    for (let i = 1; i <= maxIter; i++) {
      let fx: number;
      try {
        fx = f(curr);
      } catch {
        return null;
      }
      if (!Number.isFinite(fx)) return null;
      if (Math.abs(fx) <= tol) {
        return { root: Math.abs(curr) < 1e-14 ? 0 : curr, residual: fx, iterations: i };
      }

      let df: number;
      try {
        df = differentiate(f, curr);
      } catch {
        df = NaN;
      }

      let next: number;
      if (Number.isFinite(df) && Math.abs(df) > 1e-12) {
        next = curr - fx / df;
      } else if (Number.isFinite(fPrev) && Math.abs(fx - fPrev) > 1e-14) {
        // Secant fallback
        next = curr - (fx * (curr - prev)) / (fx - fPrev);
      } else {
        next = curr + (i % 2 === 0 ? 0.1 * i : -0.1 * i);
      }

      if (!Number.isFinite(next) || Math.abs(next) > 1e50) return null;

      // Damping if step blows up residual
      const step = next - curr;
      if (Math.abs(step) <= tol * Math.max(1, Math.abs(curr))) {
        let fNext = NaN;
        try {
          fNext = f(next);
        } catch {
          fNext = NaN;
        }
        if (Number.isFinite(fNext) && Math.abs(fNext) <= 1e-7) {
          return { root: Math.abs(next) < 1e-14 ? 0 : next, residual: fNext, iterations: i };
        }
      }

      prev = curr;
      fPrev = fx;
      curr = next;
    }
    return null;
  };

  // Try user guess first, then fallback seeds
  const seeds = [x, x + 0.5, x - 0.5, 1, -1, 0.1, 2, -2, 10, -10];
  for (const s of seeds) {
    const res = tryNewton(s);
    if (res && Math.abs(res.residual) <= 1e-7) {
      return res;
    }
  }
  throw mathError("Can't Solve");
}
