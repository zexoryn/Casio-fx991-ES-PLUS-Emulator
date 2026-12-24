import { mathError } from './errors';
import { sanitizeZero } from '../utils/validation';

export interface StatRow {
  x: number;
  y: number;
  freq: number;
}

export interface StatSummary {
  n: number;
  sumX: number;
  sumX2: number;
  sumY: number;
  sumY2: number;
  sumXY: number;
  sumX3: number;
  sumX2Y: number;
  sumX4: number;
  meanX: number;
  meanY: number;
  popStdX: number;
  sampStdX: number;
  popStdY: number;
  sampStdY: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export function computeStatSummary(rows: readonly StatRow[], useFreq: boolean): StatSummary {
  if (rows.length === 0) throw mathError('No statistical data');

  let n = 0;
  let sumX = 0;
  let sumX2 = 0;
  let sumY = 0;
  let sumY2 = 0;
  let sumXY = 0;
  let sumX3 = 0;
  let sumX2Y = 0;
  let sumX4 = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  // Compute weighted mean first for numerical stability in variance
  for (const row of rows) {
    const w = useFreq ? row.freq : 1;
    if (!Number.isFinite(w) || w < 0) throw mathError('Invalid frequency');
    if (w === 0) continue;
    n += w;
    sumX += w * row.x;
    sumY += w * row.y;
    const x2 = row.x * row.x;
    sumX2 += w * x2;
    sumY2 += w * row.y * row.y;
    sumXY += w * row.x * row.y;
    sumX3 += w * x2 * row.x;
    sumX2Y += w * x2 * row.y;
    sumX4 += w * x2 * x2;
    if (row.x < minX) minX = row.x;
    if (row.x > maxX) maxX = row.x;
    if (row.y < minY) minY = row.y;
    if (row.y > maxY) maxY = row.y;
  }

  if (n <= 0) throw mathError('No statistical data');

  const meanX = sumX / n;
  const meanY = sumY / n;

  // Two-pass shifted variance eliminates catastrophic cancellation
  let m2X = 0;
  let m2Y = 0;
  for (const row of rows) {
    const w = useFreq ? row.freq : 1;
    if (w === 0) continue;
    const dx = row.x - meanX;
    const dy = row.y - meanY;
    m2X += w * dx * dx;
    m2Y += w * dy * dy;
  }

  const popStdX = sanitizeZero(Math.sqrt(Math.max(0, m2X / n)));
  const sampStdX = n > 1 ? sanitizeZero(Math.sqrt(Math.max(0, m2X / (n - 1)))) : NaN;
  const popStdY = sanitizeZero(Math.sqrt(Math.max(0, m2Y / n)));
  const sampStdY = n > 1 ? sanitizeZero(Math.sqrt(Math.max(0, m2Y / (n - 1)))) : NaN;

  return {
    n: sanitizeZero(n),
    sumX: sanitizeZero(sumX),
    sumX2: sanitizeZero(sumX2),
    sumY: sanitizeZero(sumY),
    sumY2: sanitizeZero(sumY2),
    sumXY: sanitizeZero(sumXY),
    sumX3: sanitizeZero(sumX3),
    sumX2Y: sanitizeZero(sumX2Y),
    sumX4: sanitizeZero(sumX4),
    meanX: sanitizeZero(meanX),
    meanY: sanitizeZero(meanY),
    popStdX,
    sampStdX,
    popStdY,
    sampStdY,
    minX: sanitizeZero(minX),
    maxX: sanitizeZero(maxX),
    minY: sanitizeZero(minY),
    maxY: sanitizeZero(maxY),
  };
}
