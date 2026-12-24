import { StatType } from './modes';
import { StatRow, computeStatSummary } from './statistics';
import { solveLinear3 } from './equations';
import { mathError } from './errors';
import { sanitizeZero } from '../utils/validation';

export interface RegressionResult {
  type: StatType;
  A: number;
  B: number;
  C?: number;
  r: number;
  estimateY: (x: number) => number;
  estimateX: (y: number) => number[];
}

function linearFit(xs: StatRow[]): { A: number; B: number; r: number } {
  const s = computeStatSummary(xs, true);
  if (s.n < 2) throw mathError('Need at least 2 data points');
  const sxx = s.sumX2 - (s.sumX * s.sumX) / s.n;
  const syy = s.sumY2 - (s.sumY * s.sumY) / s.n;
  const sxy = s.sumXY - (s.sumX * s.sumY) / s.n;
  if (Math.abs(sxx) < 1e-15) throw mathError('Zero variance in X');
  const B = sxy / sxx;
  const A = s.meanY - B * s.meanX;
  const denom = Math.sqrt(Math.max(0, sxx * syy));
  const r = denom < 1e-15 ? 0 : sxy / denom;
  return { A: sanitizeZero(A), B: sanitizeZero(B), r: sanitizeZero(Math.max(-1, Math.min(1, r))) };
}

export function computeRegression(
  rows: readonly StatRow[],
  type: StatType,
  useFreq: boolean,
): RegressionResult {
  const weighted = rows
    .map((r) => ({ x: r.x, y: r.y, freq: useFreq ? r.freq : 1 }))
    .filter((r) => r.freq > 0);
  if (weighted.length === 0) throw mathError('No statistical data');

  switch (type) {
    case 'A+BX': {
      const { A, B, r } = linearFit(weighted);
      return {
        type,
        A,
        B,
        r,
        estimateY: (x) => sanitizeZero(A + B * x),
        estimateX: (y) => {
          if (Math.abs(B) < 1e-15) throw mathError('Slope is zero');
          return [sanitizeZero((y - A) / B)];
        },
      };
    }

    case '_+CX2': {
      const s = computeStatSummary(weighted, true);
      if (s.n < 3) throw mathError('Need at least 3 data points');
      const [A, B, C] = solveLinear3(
        [
          [s.n, s.sumX, s.sumX2],
          [s.sumX, s.sumX2, s.sumX3],
          [s.sumX2, s.sumX3, s.sumX4],
        ],
        [s.sumY, s.sumXY, s.sumX2Y],
      );
      const meanY = s.meanY;
      let ssTot = 0;
      let ssRes = 0;
      for (const row of weighted) {
        const pred = A + B * row.x + C * row.x * row.x;
        ssRes += row.freq * (row.y - pred) * (row.y - pred);
        ssTot += row.freq * (row.y - meanY) * (row.y - meanY);
      }
      const r = ssTot < 1e-15 ? 1 : Math.sqrt(Math.max(0, 1 - ssRes / ssTot));
      return {
        type,
        A: sanitizeZero(A),
        B: sanitizeZero(B),
        C: sanitizeZero(C),
        r: sanitizeZero(r),
        estimateY: (x) => sanitizeZero(A + B * x + C * x * x),
        estimateX: (y) => {
          if (Math.abs(C) < 1e-15) {
            if (Math.abs(B) < 1e-15) throw mathError('No solution');
            return [sanitizeZero((y - A) / B)];
          }
          const disc = B * B - 4 * C * (A - y);
          if (disc < 0) throw mathError('No real solution');
          const sq = Math.sqrt(disc);
          return [sanitizeZero((-B + sq) / (2 * C)), sanitizeZero((-B - sq) / (2 * C))];
        },
      };
    }

    case 'ln X': {
      const t = weighted.map((row) => {
        if (row.x <= 0) throw mathError('ln X requires x > 0');
        return { x: Math.log(row.x), y: row.y, freq: row.freq };
      });
      const { A, B, r } = linearFit(t);
      return {
        type,
        A,
        B,
        r,
        estimateY: (x) => {
          if (x <= 0) throw mathError('Domain error');
          return sanitizeZero(A + B * Math.log(x));
        },
        estimateX: (y) => {
          if (Math.abs(B) < 1e-15) throw mathError('Slope is zero');
          return [sanitizeZero(Math.exp((y - A) / B))];
        },
      };
    }

    case 'e^X': {
      const t = weighted.map((row) => {
        if (row.y <= 0) throw mathError('e^X requires y > 0');
        return { x: row.x, y: Math.log(row.y), freq: row.freq };
      });
      const { A: lnA, B, r } = linearFit(t);
      const A = sanitizeZero(Math.exp(lnA));
      return {
        type,
        A,
        B,
        r,
        estimateY: (x) => sanitizeZero(A * Math.exp(B * x)),
        estimateX: (y) => {
          if (y / A <= 0 || Math.abs(B) < 1e-15) throw mathError('Domain error');
          return [sanitizeZero(Math.log(y / A) / B)];
        },
      };
    }

    case 'A·B^X': {
      const t = weighted.map((row) => {
        if (row.y <= 0) throw mathError('A·B^X requires y > 0');
        return { x: row.x, y: Math.log(row.y), freq: row.freq };
      });
      const { A: lnA, B: lnB, r } = linearFit(t);
      const A = sanitizeZero(Math.exp(lnA));
      const B = sanitizeZero(Math.exp(lnB));
      return {
        type,
        A,
        B,
        r,
        estimateY: (x) => sanitizeZero(A * Math.pow(B, x)),
        estimateX: (y) => {
          if (y / A <= 0 || B <= 0 || B === 1) throw mathError('Domain error');
          return [sanitizeZero(Math.log(y / A) / Math.log(B))];
        },
      };
    }

    case 'A·X^B': {
      const t = weighted.map((row) => {
        if (row.x <= 0 || row.y <= 0) throw mathError('A·X^B requires x > 0, y > 0');
        return { x: Math.log(row.x), y: Math.log(row.y), freq: row.freq };
      });
      const { A: lnA, B, r } = linearFit(t);
      const A = sanitizeZero(Math.exp(lnA));
      return {
        type,
        A,
        B,
        r,
        estimateY: (x) => {
          if (x <= 0) throw mathError('Domain error');
          return sanitizeZero(A * Math.pow(x, B));
        },
        estimateX: (y) => {
          if (y / A <= 0 || Math.abs(B) < 1e-15) throw mathError('Domain error');
          return [sanitizeZero(Math.pow(y / A, 1 / B))];
        },
      };
    }

    case '1/X': {
      const t = weighted.map((row) => {
        if (row.x === 0) throw mathError('1/X requires x != 0');
        return { x: 1 / row.x, y: row.y, freq: row.freq };
      });
      const { A, B, r } = linearFit(t);
      return {
        type,
        A,
        B,
        r,
        estimateY: (x) => {
          if (x === 0) throw mathError('Division by zero');
          return sanitizeZero(A + B / x);
        },
        estimateX: (y) => {
          if (Math.abs(y - A) < 1e-15 || Math.abs(B) < 1e-15) throw mathError('No solution');
          return [sanitizeZero(B / (y - A))];
        },
      };
    }

    default:
      throw mathError('Regression not available in 1-VAR mode');
  }
}
