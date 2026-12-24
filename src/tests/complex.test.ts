import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpression } from '../engine/evaluator';
import { DEFAULT_SETUP } from '../engine/setup';
import { createInitialMemory } from '../engine/memory';
import { cAbs, cArg, cConj, cMake } from '../engine/complex';

const mem = createInitialMemory();

test('TEST 12: Complex addition (2+3i)+(4+5i) = 6+8i', () => {
  const res = evaluateExpression('(2+3i)+(4+5i)', {
    mode: 'CMPLX',
    setup: DEFAULT_SETUP,
    memory: mem,
  });
  assert.equal(res.kind, 'scalar');
  assert.equal(res.value.re, 6);
  assert.equal(res.value.im, 8);
});

test('TEST 13: Complex multiplication (1+2i)(3+4i) = -5+10i', () => {
  const res = evaluateExpression('(1+2i)(3+4i)', {
    mode: 'CMPLX',
    setup: DEFAULT_SETUP,
    memory: mem,
  });
  assert.equal(res.kind, 'scalar');
  assert.equal(res.value.re, -5);
  assert.equal(res.value.im, 10);
});

test('Complex polar, conjugate, abs, arg', () => {
  const z = cMake(3, 4);
  assert.equal(cAbs(z), 5);
  assert.deepEqual(cConj(z), { re: 3, im: -4 });
  assert.equal(cArg(cMake(0, 1), 'Deg'), 90);
});
