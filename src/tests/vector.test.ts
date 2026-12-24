import test from 'node:test';
import assert from 'node:assert/strict';
import { vecAngle, vecCross, vecDot, vecMag } from '../engine/vectors';
import { CalculatorError } from '../engine/errors';

test('TEST 19: Vector dot product (1,2,3)·(4,5,6) = 32', () => {
  const a = { dims: 3 as const, values: [1, 2, 3] };
  const b = { dims: 3 as const, values: [4, 5, 6] };
  assert.equal(vecDot(a, b), 32);
});

test('Vector cross product, magnitude, angle, and dimension error', () => {
  const i = { dims: 3 as const, values: [1, 0, 0] };
  const j = { dims: 3 as const, values: [0, 1, 0] };
  assert.deepEqual(vecCross(i, j).values, [0, 0, 1]);
  assert.equal(vecMag({ dims: 2, values: [3, 4] }), 5);
  assert.ok(Math.abs(vecAngle(i, j, 'Deg') - 90) < 1e-10);
  assert.throws(
    () => vecDot(i, { dims: 2, values: [1, 0] }),
    (err: unknown) => err instanceof CalculatorError && err.code === 'Dimension ERROR',
  );
});
