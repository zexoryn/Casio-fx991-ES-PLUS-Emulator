import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpression } from '../engine/evaluator';
import { DEFAULT_SETUP } from '../engine/setup';
import { createInitialMemory } from '../engine/memory';
import { formatCalculationResult } from '../engine/displayFormatter';
import { formatExactLinear, makeRational, ratAdd } from '../engine/exactMath';

const mem = createInitialMemory();

test('TEST 03: Exact fraction 1/2 + 1/3 = 5/6', () => {
  const sum = ratAdd(makeRational(1n, 2n), makeRational(1n, 3n));
  assert.equal(sum.numerator, 5n);
  assert.equal(sum.denominator, 6n);

  const res = evaluateExpression('#FRAC(1|2)#+#FRAC(1|3)#', {
    mode: 'COMP',
    setup: DEFAULT_SETUP,
    memory: mem,
  });
  assert.equal(res.kind, 'scalar');
  const fmt = formatCalculationResult(res.value, res.exact, DEFAULT_SETUP);
  assert.equal(fmt.isExact, true);
  assert.equal(fmt.text, '5/6');
  assert.equal(fmt.decimalText, '0.8333333333');
});

test('TEST 04: Exact square root √8 = 2√2', () => {
  const res = evaluateExpression('√(8)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(res.kind, 'scalar');
  assert.ok(res.exact);
  assert.equal(formatExactLinear(res.exact), '2√(2)');
  const fmt = formatCalculationResult(res.value, res.exact, DEFAULT_SETUP);
  assert.equal(fmt.decimalText, '2.828427125');
});

test('Exact trig & π multiples', () => {
  const cos60 = evaluateExpression('cos(60)', {
    mode: 'COMP',
    setup: { ...DEFAULT_SETUP, angleUnit: 'Deg' },
    memory: mem,
  });
  assert.equal(cos60.kind, 'scalar');
  assert.equal(formatCalculationResult(cos60.value, cos60.exact, DEFAULT_SETUP).text, '1/2');

  const tan45 = evaluateExpression('tan(45)', {
    mode: 'COMP',
    setup: { ...DEFAULT_SETUP, angleUnit: 'Deg' },
    memory: mem,
  });
  assert.equal(tan45.kind, 'scalar');
  assert.equal(formatCalculationResult(tan45.value, tan45.exact, DEFAULT_SETUP).text, '1');

  const piSum = evaluateExpression('#FRAC(π|6)#+#FRAC(π|3)#', {
    mode: 'COMP',
    setup: DEFAULT_SETUP,
    memory: mem,
  });
  assert.equal(piSum.kind, 'scalar');
  assert.equal(formatCalculationResult(piSum.value, piSum.exact, DEFAULT_SETUP).text, 'π/2');
});
