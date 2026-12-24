import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStatSummary } from '../engine/statistics';
import { computeRegression } from '../engine/regression';
import { normalP, normalQ, normalR } from '../engine/distributions';

test('1-VAR statistics summary with frequency', () => {
  const s = computeStatSummary(
    [
      { x: 10, y: 0, freq: 1 },
      { x: 20, y: 0, freq: 2 },
      { x: 30, y: 0, freq: 1 },
    ],
    true,
  );
  assert.equal(s.n, 4);
  assert.equal(s.meanX, 20);
  assert.equal(s.minX, 10);
  assert.equal(s.maxX, 30);
});

test('Linear and quadratic regression', () => {
  const lin = computeRegression(
    [
      { x: 1, y: 5, freq: 1 },
      { x: 2, y: 8, freq: 1 },
      { x: 3, y: 11, freq: 1 },
    ],
    'A+BX',
    false,
  );
  assert.ok(Math.abs(lin.A - 2) < 1e-10);
  assert.ok(Math.abs(lin.B - 3) < 1e-10);
  assert.ok(Math.abs(lin.r - 1) < 1e-10);

  const quad = computeRegression(
    [
      { x: 0, y: 1, freq: 1 },
      { x: 1, y: 4, freq: 1 },
      { x: 2, y: 9, freq: 1 },
    ],
    '_+CX2',
    false,
  );
  assert.ok(Math.abs(quad.A - 1) < 1e-9);
  assert.ok(Math.abs(quad.B - 2) < 1e-9);
  assert.ok(Math.abs((quad.C ?? 0) - 1) < 1e-9);
});

test('Normal distribution identities P(0)=0.5, Q(0)=0, R(0)=0.5', () => {
  assert.ok(Math.abs(normalP(0) - 0.5) < 1e-12);
  assert.ok(Math.abs(normalQ(0)) < 1e-12);
  assert.ok(Math.abs(normalR(0) - 0.5) < 1e-12);
  assert.ok(Math.abs(normalP(1.96) + normalR(1.96) - 1) < 1e-12);
});
