import test from 'node:test';
import assert from 'node:assert/strict';
import { matAdd, matDet, matInverse, matMul, matTranspose } from '../engine/matrices';
import { CalculatorError } from '../engine/errors';

test('TEST 17 & TEST 18: Matrix determinant and inverse [[1,2],[3,4]]', () => {
  const A = { rows: 2, cols: 2, values: [[1, 2], [3, 4]] };
  assert.equal(matDet(A), -2);
  const inv = matInverse(A);
  assert.deepEqual(inv.values, [[-2, 1], [1.5, -0.5]]);

  // Verify A * A^-1 = I
  const prod = matMul(A, inv);
  assert.ok(Math.abs(prod.values[0][0] - 1) < 1e-12);
  assert.ok(Math.abs(prod.values[0][1]) < 1e-12);
  assert.ok(Math.abs(prod.values[1][0]) < 1e-12);
  assert.ok(Math.abs(prod.values[1][1] - 1) < 1e-12);
});

test('Matrix transpose and dimension error detection', () => {
  const M = { rows: 2, cols: 3, values: [[1, 2, 3], [4, 5, 6]] };
  const T = matTranspose(M);
  assert.equal(T.rows, 3);
  assert.equal(T.cols, 2);
  assert.throws(
    () => matAdd(M, T),
    (err: unknown) => err instanceof CalculatorError && err.code === 'Dimension ERROR',
  );
});
