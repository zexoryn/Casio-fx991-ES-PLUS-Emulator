import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpression, solveExpressionForX } from '../engine/evaluator';
import { DEFAULT_SETUP } from '../engine/setup';
import { createInitialMemory } from '../engine/memory';
import { differentiate, summation } from '../engine/calculus';

const mem = createInitialMemory();

test('TEST 20: Integration ∫₀^(π/2) cos(X) dX = 1 within 1e-9', () => {
  const res = evaluateExpression('#INT(cos(X)|0|π÷2)#', {
    mode: 'COMP',
    setup: { ...DEFAULT_SETUP, angleUnit: 'Rad' },
    memory: mem,
  });
  assert.equal(res.kind, 'scalar');
  assert.ok(Math.abs(res.value.re - 1) < 1e-9, `Expected 1, got ${res.value.re}`);
});

test('Numerical differentiation d/dx(X²)|x=3 = 6', () => {
  const d = differentiate((x) => x * x, 3);
  assert.ok(Math.abs(d - 6) < 1e-7);
});

test('Summation Σ(X, 1, 100) = 5050', () => {
  const s = summation((x) => x, 1, 100);
  assert.equal(s, 5050);
});

test('SOLVE X²-9=0 finds root ±3', () => {
  const sol = solveExpressionForX('X^2-9=0', 2, {
    mode: 'COMP',
    setup: DEFAULT_SETUP,
    memory: mem,
  });
  assert.ok(Math.abs(Math.abs(sol.root) - 3) < 1e-8);
});
