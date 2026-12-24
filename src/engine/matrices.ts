import { MatrixData } from './memory';
import { dimensionError, mathError } from './errors';
import { sanitizeZero } from '../utils/validation';

export function createMatrix(rows: number, cols: number, fill = 0): MatrixData {
  if (rows < 1 || rows > 3 || cols < 1 || cols > 3) {
    throw dimensionError('Matrix size must be 1x1 to 3x3');
  }
  return {
    rows,
    cols,
    values: Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill)),
  };
}

export function identityMatrix(size: number): MatrixData {
  const m = createMatrix(size, size, 0);
  for (let i = 0; i < size; i++) m.values[i][i] = 1;
  return m;
}

export function matAdd(a: MatrixData, b: MatrixData): MatrixData {
  if (a.rows !== b.rows || a.cols !== b.cols) {
    throw dimensionError('Matrix dimensions must match for addition');
  }
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((r, i) => r.map((v, j) => sanitizeZero(v + b.values[i][j]))),
  };
}

export function matSub(a: MatrixData, b: MatrixData): MatrixData {
  if (a.rows !== b.rows || a.cols !== b.cols) {
    throw dimensionError('Matrix dimensions must match for subtraction');
  }
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((r, i) => r.map((v, j) => sanitizeZero(v - b.values[i][j]))),
  };
}

export function matScale(a: MatrixData, s: number): MatrixData {
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((r) => r.map((v) => sanitizeZero(v * s))),
  };
}

export function matMul(a: MatrixData, b: MatrixData): MatrixData {
  if (a.cols !== b.rows) {
    throw dimensionError('Incompatible dimensions for matrix multiplication');
  }
  const out = createMatrix(a.rows, b.cols, 0);
  for (let i = 0; i < a.rows; i++) {
    for (let j = 0; j < b.cols; j++) {
      let sum = 0;
      for (let k = 0; k < a.cols; k++) {
        sum += a.values[i][k] * b.values[k][j];
      }
      out.values[i][j] = sanitizeZero(sum);
    }
  }
  return out;
}

export function matTranspose(a: MatrixData): MatrixData {
  const out = createMatrix(a.cols, a.rows, 0);
  for (let i = 0; i < a.rows; i++) {
    for (let j = 0; j < a.cols; j++) {
      out.values[j][i] = a.values[i][j];
    }
  }
  return out;
}

export function matDet(a: MatrixData): number {
  if (a.rows !== a.cols) {
    throw dimensionError('Determinant requires a square matrix');
  }
  const v = a.values;
  if (a.rows === 1) return sanitizeZero(v[0][0]);
  if (a.rows === 2) {
    return sanitizeZero(v[0][0] * v[1][1] - v[0][1] * v[1][0]);
  }
  // 3x3 cofactor expansion
  const det =
    v[0][0] * (v[1][1] * v[2][2] - v[1][2] * v[2][1]) -
    v[0][1] * (v[1][0] * v[2][2] - v[1][2] * v[2][0]) +
    v[0][2] * (v[1][0] * v[2][1] - v[1][1] * v[2][0]);
  return sanitizeZero(det);
}

export function matInverse(a: MatrixData): MatrixData {
  if (a.rows !== a.cols) {
    throw dimensionError('Inverse requires a square matrix');
  }
  const d = matDet(a);
  if (Math.abs(d) < 1e-13) {
    throw mathError('Singular matrix (det = 0)');
  }
  const v = a.values;
  if (a.rows === 1) {
    return { rows: 1, cols: 1, values: [[sanitizeZero(1 / v[0][0])]] };
  }
  if (a.rows === 2) {
    return {
      rows: 2,
      cols: 2,
      values: [
        [sanitizeZero(v[1][1] / d), sanitizeZero(-v[0][1] / d)],
        [sanitizeZero(-v[1][0] / d), sanitizeZero(v[0][0] / d)],
      ],
    };
  }
  // 3x3 adjugate / det
  const c00 = v[1][1] * v[2][2] - v[1][2] * v[2][1];
  const c01 = -(v[1][0] * v[2][2] - v[1][2] * v[2][0]);
  const c02 = v[1][0] * v[2][1] - v[1][1] * v[2][0];
  const c10 = -(v[0][1] * v[2][2] - v[0][2] * v[2][1]);
  const c11 = v[0][0] * v[2][2] - v[0][2] * v[2][0];
  const c12 = -(v[0][0] * v[2][1] - v[0][1] * v[2][0]);
  const c20 = v[0][1] * v[1][2] - v[0][2] * v[1][1];
  const c21 = -(v[0][0] * v[1][2] - v[0][2] * v[1][0]);
  const c22 = v[0][0] * v[1][1] - v[0][1] * v[1][0];
  return {
    rows: 3,
    cols: 3,
    values: [
      [sanitizeZero(c00 / d), sanitizeZero(c10 / d), sanitizeZero(c20 / d)],
      [sanitizeZero(c01 / d), sanitizeZero(c11 / d), sanitizeZero(c21 / d)],
      [sanitizeZero(c02 / d), sanitizeZero(c12 / d), sanitizeZero(c22 / d)],
    ],
  };
}

export function matPowInt(a: MatrixData, n: number): MatrixData {
  if (a.rows !== a.cols) throw dimensionError('Matrix power requires a square matrix');
  if (!Number.isInteger(n)) throw mathError('Matrix exponent must be integer');
  if (n === -1) return matInverse(a);
  if (n === 0) return identityMatrix(a.rows);
  if (n < 0) return matPowInt(matInverse(a), -n);
  let res = identityMatrix(a.rows);
  let base = a;
  let e = n;
  while (e > 0) {
    if (e & 1) res = matMul(res, base);
    base = matMul(base, base);
    e >>= 1;
  }
  return res;
}

export function matAbs(a: MatrixData): MatrixData {
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((r) => r.map((v) => Math.abs(v))),
  };
}
