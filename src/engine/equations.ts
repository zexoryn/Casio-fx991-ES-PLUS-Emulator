import { ComplexValue } from './memory';
import { cMake } from './complex';
import { mathError } from './errors';
import { sanitizeZero } from '../utils/validation';

export interface EqnSolutionItem {
  label: string;
  value: ComplexValue;
}

/** 2x2 simultaneous linear equations: a1*x + b1*y = c1, a2*x + b2*y = c2 */
export function solveLinear2(
  a1: number,
  b1: number,
  c1: number,
  a2: number,
  b2: number,
  c2: number,
): [number, number] {
  const det = a1 * b2 - a2 * b1;
  if (Math.abs(det) < 1e-13) {
    throw mathError('No unique solution (singular system)');
  }
  const x = (c1 * b2 - c2 * b1) / det;
  const y = (a1 * c2 - a2 * c1) / det;
  return [sanitizeZero(x), sanitizeZero(y)];
}

/** 3x3 simultaneous linear equations via Gaussian elimination with partial pivoting */
export function solveLinear3(
  A: [[number, number, number], [number, number, number], [number, number, number]],
  b: [number, number, number],
): [number, number, number] {
  const m = [
    [A[0][0], A[0][1], A[0][2], b[0]],
    [A[1][0], A[1][1], A[1][2], b[1]],
    [A[2][0], A[2][1], A[2][2], b[2]],
  ];

  for (let col = 0; col < 3; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(m[col][col]);
    for (let r = col + 1; r < 3; r++) {
      if (Math.abs(m[r][col]) > maxVal) {
        maxVal = Math.abs(m[r][col]);
        pivotRow = r;
      }
    }
    if (maxVal < 1e-13) {
      throw mathError('No unique solution (singular system)');
    }
    if (pivotRow !== col) {
      const tmp = m[col];
      m[col] = m[pivotRow];
      m[pivotRow] = tmp;
    }
    for (let r = col + 1; r < 3; r++) {
      const factor = m[r][col] / m[col][col];
      for (let c = col; c < 4; c++) {
        m[r][c] -= factor * m[col][c];
      }
    }
  }

  const x = [0, 0, 0];
  for (let r = 2; r >= 0; r--) {
    let sum = m[r][3];
    for (let c = r + 1; c < 3; c++) sum -= m[r][c] * x[c];
    x[r] = sanitizeZero(sum / m[r][r]);
  }
  return [x[0], x[1], x[2]];
}

/** Quadratic equation ax² + bx + c = 0 (supports complex & repeated roots) */
export function solveQuadratic(a: number, b: number, c: number): EqnSolutionItem[] {
  if (Math.abs(a) < 1e-15) {
    if (Math.abs(b) < 1e-15) throw mathError('Not a valid equation');
    return [{ label: 'X', value: cMake(-c / b, 0) }];
  }
  const disc = sanitizeZero(b * b - 4 * a * c);
  if (Math.abs(disc) < 1e-13 * Math.max(1, b * b)) {
    return [{ label: 'X', value: cMake(-b / (2 * a), 0) }];
  }
  if (disc > 0) {
    const sq = Math.sqrt(disc);
    const x1 = (-b + sq) / (2 * a);
    const x2 = (-b - sq) / (2 * a);
    return [
      { label: 'X1', value: cMake(x1, 0) },
      { label: 'X2', value: cMake(x2, 0) },
    ];
  }
  const re = -b / (2 * a);
  const im = Math.sqrt(-disc) / (2 * Math.abs(a));
  return [
    { label: 'X1', value: cMake(re, im) },
    { label: 'X2', value: cMake(re, -im) },
  ];
}

/** Cubic equation ax³ + bx² + cx + d = 0 using Cardano/trigonometric formula */
export function solveCubic(a: number, b: number, c: number, d: number): EqnSolutionItem[] {
  if (Math.abs(a) < 1e-15) {
    return solveQuadratic(b, c, d);
  }
  // Normalize to t³ + p*t + q = 0 where x = t - b/(3a)
  const b1 = b / a;
  const c1 = c / a;
  const d1 = d / a;
  const shift = -b1 / 3;

  const p = c1 - (b1 * b1) / 3;
  const q = (2 * b1 * b1 * b1) / 27 - (b1 * c1) / 3 + d1;
  const disc = sanitizeZero((q * q) / 4 + (p * p * p) / 27);

  if (Math.abs(disc) < 1e-12) {
    if (Math.abs(q) < 1e-12) {
      return [{ label: 'X', value: cMake(shift, 0) }];
    }
    const u = Math.cbrt(-q / 2);
    return [
      { label: 'X1', value: cMake(2 * u + shift, 0) },
      { label: 'X2', value: cMake(-u + shift, 0) },
    ];
  }

  if (disc > 0) {
    const sq = Math.sqrt(disc);
    const u = Math.cbrt(-q / 2 + sq);
    const v = Math.cbrt(-q / 2 - sq);
    const x1 = u + v + shift;
    const re = -(u + v) / 2 + shift;
    const im = ((u - v) * Math.sqrt(3)) / 2;
    return [
      { label: 'X1', value: cMake(x1, 0) },
      { label: 'X2', value: cMake(re, Math.abs(im)) },
      { label: 'X3', value: cMake(re, -Math.abs(im)) },
    ];
  }

  // Three distinct real roots (casus irreducibilis -> trigonometric)
  const r = Math.sqrt(-(p * p * p) / 27);
  const phi = Math.acos(Math.max(-1, Math.min(1, -q / (2 * r))));
  const m = 2 * Math.cbrt(r);
  const roots = [
    m * Math.cos(phi / 3) + shift,
    m * Math.cos((phi + 2 * Math.PI) / 3) + shift,
    m * Math.cos((phi + 4 * Math.PI) / 3) + shift,
  ].sort((u, v) => v - u);

  return [
    { label: 'X1', value: cMake(roots[0], 0) },
    { label: 'X2', value: cMake(roots[1], 0) },
    { label: 'X3', value: cMake(roots[2], 0) },
  ];
}
