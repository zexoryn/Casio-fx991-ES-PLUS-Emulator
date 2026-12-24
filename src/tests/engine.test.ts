import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpression } from '../engine/evaluator';
import { DEFAULT_SETUP } from '../engine/setup';
import { createInitialMemory } from '../engine/memory';
import { formatCalculationResult, formatRealNumber } from '../engine/displayFormatter';
import { CalculatorError } from '../engine/errors';

const mem = createInitialMemory();

test('TEST 01: Basic arithmetic 2+3×4 = 14', () => {
  const res = evaluateExpression('2+3×4', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(res.kind, 'scalar');
  assert.equal(res.value.re, 14);
});

test('TEST 02: Parentheses (2+3)×4 = 20', () => {
  const res = evaluateExpression('(2+3)×4', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(res.kind, 'scalar');
  assert.equal(res.value.re, 20);
});

test('TEST 05: Trigonometry sin(30°) = 1/2', () => {
  const res = evaluateExpression('sin(30)', {
    mode: 'COMP',
    setup: { ...DEFAULT_SETUP, angleUnit: 'Deg' },
    memory: mem,
  });
  assert.equal(res.kind, 'scalar');
  assert.equal(res.value.re, 0.5);
  const fmt = formatCalculationResult(res.value, res.exact, DEFAULT_SETUP);
  assert.equal(fmt.text, '1/2');
  assert.equal(fmt.decimalText, '0.5');
});

test('TEST 06: Radians sin(π/6) = 1/2', () => {
  const res = evaluateExpression('sin(π÷6)', {
    mode: 'COMP',
    setup: { ...DEFAULT_SETUP, angleUnit: 'Rad' },
    memory: mem,
  });
  assert.equal(res.kind, 'scalar');
  assert.ok(Math.abs(res.value.re - 0.5) < 1e-12);
  const fmt = formatCalculationResult(res.value, res.exact, { ...DEFAULT_SETUP, angleUnit: 'Rad' });
  assert.equal(fmt.text, '1/2');
});

test('TEST 07: Logarithm log(1000) = 3', () => {
  const res = evaluateExpression('log(1000)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(res.kind, 'scalar');
  assert.equal(res.value.re, 3);
});

test('TEST 08: Natural logarithm ln(e) = 1', () => {
  const res = evaluateExpression('ln(e)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(res.kind, 'scalar');
  assert.ok(Math.abs(res.value.re - 1) < 1e-12);
});

test('TEST 09: Factorial 5! = 120', () => {
  const res = evaluateExpression('5!', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(res.kind, 'scalar');
  assert.equal(res.value.re, 120);
});

test('TEST 10: Permutation 5 nPr 2 = 20', () => {
  const res = evaluateExpression('5nPr2', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(res.kind, 'scalar');
  assert.equal(res.value.re, 20);
});

test('TEST 11: Combination 5 nCr 2 = 10', () => {
  const res = evaluateExpression('5nCr2', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(res.kind, 'scalar');
  assert.equal(res.value.re, 10);
});

test('Implicit multiplication rules (Casio fx-991ES PLUS)', () => {
  const a = evaluateExpression('2π', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(a.kind, 'scalar');
  assert.ok(Math.abs(a.value.re - 2 * Math.PI) < 1e-12);

  const b = evaluateExpression('2sin(30)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(b.kind, 'scalar');
  assert.ok(Math.abs(b.value.re - 1) < 1e-12);

  const c = evaluateExpression('2(3+4)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(c.kind, 'scalar');
  assert.equal(c.value.re, 14);

  const d = evaluateExpression('(2+3)(4+5)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(d.kind, 'scalar');
  assert.equal(d.value.re, 45);

  // fx-991ES PLUS implicit multiplication binds tighter than ÷: 6÷2(1+2) = 1
  const e = evaluateExpression('6÷2(1+2)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(e.kind, 'scalar');
  assert.equal(e.value.re, 1);

  // Explicit multiplication has equal precedence left-to-right: 6÷2×(1+2) = 9
  const f = evaluateExpression('6÷2×(1+2)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem });
  assert.equal(f.kind, 'scalar');
  assert.equal(f.value.re, 9);
});

test('Display formatter: Norm 1, Norm 2, Fix, Sci', () => {
  const norm1 = formatRealNumber(0.005, { ...DEFAULT_SETUP, displayFormat: 'Norm', normType: 1 });
  assert.equal(norm1.exponent, -3);
  const norm2 = formatRealNumber(0.005, { ...DEFAULT_SETUP, displayFormat: 'Norm', normType: 2 });
  assert.equal(norm2.text, '0.005');
  const fix = formatRealNumber(3.14159, { ...DEFAULT_SETUP, displayFormat: 'Fix', fixDigits: 2 });
  assert.equal(fix.text, '3.14');
  const sci = formatRealNumber(12345, { ...DEFAULT_SETUP, displayFormat: 'Sci', sciDigits: 3 });
  assert.equal(sci.mantissa, '1.23');
  assert.equal(sci.exponent, 4);
});

test('Error handling: division by zero and invalid logarithm', () => {
  assert.throws(
    () => evaluateExpression('5÷0', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem }),
    (err: unknown) => err instanceof CalculatorError && err.code === 'Math ERROR',
  );
  assert.throws(
    () => evaluateExpression('log(0)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem }),
    (err: unknown) => err instanceof CalculatorError && err.code === 'Math ERROR',
  );
  assert.throws(
    () => evaluateExpression('ln(-1)', { mode: 'COMP', setup: DEFAULT_SETUP, memory: mem }),
    (err: unknown) => err instanceof CalculatorError && err.code === 'Math ERROR',
  );
});
