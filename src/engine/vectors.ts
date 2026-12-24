import { VectorData } from './memory';
import { AngleUnit } from './modes';
import { dimensionError, mathError } from './errors';
import { fromRadians } from './numerical';
import { sanitizeZero } from '../utils/validation';

export function createVector(dims: 2 | 3, values?: number[]): VectorData {
  const arr = values ? values.slice(0, dims) : [];
  while (arr.length < dims) arr.push(0);
  return { dims, values: arr };
}

export function vecAdd(a: VectorData, b: VectorData): VectorData {
  if (a.dims !== b.dims) throw dimensionError('Vector dimensions must match');
  return {
    dims: a.dims,
    values: a.values.map((v, i) => sanitizeZero(v + b.values[i])),
  };
}

export function vecSub(a: VectorData, b: VectorData): VectorData {
  if (a.dims !== b.dims) throw dimensionError('Vector dimensions must match');
  return {
    dims: a.dims,
    values: a.values.map((v, i) => sanitizeZero(v - b.values[i])),
  };
}

export function vecScale(a: VectorData, s: number): VectorData {
  return {
    dims: a.dims,
    values: a.values.map((v) => sanitizeZero(v * s)),
  };
}

export function vecDot(a: VectorData, b: VectorData): number {
  if (a.dims !== b.dims) throw dimensionError('Vector dimensions must match for dot product');
  let sum = 0;
  for (let i = 0; i < a.dims; i++) sum += a.values[i] * b.values[i];
  return sanitizeZero(sum);
}

export function vecCross(a: VectorData, b: VectorData): VectorData {
  if (a.dims === 3 && b.dims === 3) {
    return {
      dims: 3,
      values: [
        sanitizeZero(a.values[1] * b.values[2] - a.values[2] * b.values[1]),
        sanitizeZero(a.values[2] * b.values[0] - a.values[0] * b.values[2]),
        sanitizeZero(a.values[0] * b.values[1] - a.values[1] * b.values[0]),
      ],
    };
  }
  if (a.dims === 2 && b.dims === 2) {
    // 2D cross product promoted to 3D z-component (matches Casio fx-991ES PLUS!)
    return {
      dims: 3,
      values: [0, 0, sanitizeZero(a.values[0] * b.values[1] - a.values[1] * b.values[0])],
    };
  }
  throw dimensionError('Incompatible vector dimensions for cross product');
}

export function vecMag(a: VectorData): number {
  return sanitizeZero(Math.hypot(...a.values));
}

export function vecAngle(a: VectorData, b: VectorData, unit: AngleUnit): number {
  if (a.dims !== b.dims) throw dimensionError('Vector dimensions must match');
  const ma = vecMag(a);
  const mb = vecMag(b);
  if (ma === 0 || mb === 0) throw mathError('Zero vector angle undefined');
  const cosT = Math.max(-1, Math.min(1, vecDot(a, b) / (ma * mb)));
  return sanitizeZero(fromRadians(Math.acos(cosT), unit));
}

export function vecNormalize(a: VectorData): VectorData {
  const m = vecMag(a);
  if (m === 0) throw mathError('Cannot normalize zero vector');
  return vecScale(a, 1 / m);
}
