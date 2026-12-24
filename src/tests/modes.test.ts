import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBaseNExpression, formatBaseN } from '../engine/baseN';
import { solveCubic, solveLinear2, solveLinear3, solveQuadratic } from '../engine/equations';
import { SCIENTIFIC_CONSTANTS, lookupConstant } from '../data/constants';
import { METRIC_CONVERSIONS, applyMetricConversion } from '../data/conversions';
import { CalculatorError } from '../engine/errors';
import { evaluateExpression } from '../engine/evaluator';
import { formatCalculationResult } from '../engine/displayFormatter';
import { DEFAULT_SETUP } from '../engine/setup';
import { createInitialMemory } from '../engine/memory';

test('TEST 14 & TEST 15: BASE-N binary arithmetic and DEC->HEX conversion', () => {
  const sum = evaluateBaseNExpression('1010 + 0011', 'BIN');
  assert.equal(formatBaseN(sum, 'BIN'), '1101');
  assert.equal(formatBaseN(255, 'HEX'), 'FF');
  assert.equal(evaluateBaseNExpression('1010 AND 1100', 'BIN'), 8);
  assert.throws(
    () => evaluateBaseNExpression('102', 'BIN'),
    (err: unknown) => err instanceof CalculatorError && err.code === 'Syntax ERROR',
  );
});

test('TEST 16: Quadratic equation x²+1=0 -> i and -i', () => {
  const roots = solveQuadratic(1, 0, 1);
  assert.equal(roots.length, 2);
  assert.equal(roots[0].value.re, 0);
  assert.equal(roots[0].value.im, 1);
  assert.equal(roots[1].value.im, -1);
});

test('Linear 2x2, 3x3, and Cubic solvers', () => {
  const [x, y] = solveLinear2(2, 1, 5, 1, -1, 1);
  assert.equal(x, 2);
  assert.equal(y, 1);

  const [a, b, c] = solveLinear3(
    [[1, 0, 0], [0, 2, 0], [0, 0, 3]],
    [4, 10, 18],
  );
  assert.deepEqual([a, b, c], [4, 5, 6]);

  const cubicRoots = solveCubic(1, -6, 11, -6);
  assert.equal(cubicRoots.length, 3);
  assert.ok(Math.abs(cubicRoots[0].value.re - 3) < 1e-8);
  assert.ok(Math.abs(cubicRoots[1].value.re - 2) < 1e-8);
  assert.ok(Math.abs(cubicRoots[2].value.re - 1) < 1e-8);
});

test('All 40 constants & 40 conversions verified', () => {
  assert.equal(SCIENTIFIC_CONSTANTS.length, 40);
  assert.equal(METRIC_CONVERSIONS.length, 40);
  assert.equal(lookupConstant('01')?.symbol, 'mp');
  assert.equal(lookupConstant('40')?.symbol, 'atm');
  assert.ok(Math.abs(applyMetricConversion('01', 10) - 25.4) < 1e-12);
  assert.ok(Math.abs(applyMetricConversion('37', 212) - 100) < 1e-12);
  assert.ok(Math.abs(applyMetricConversion('38', 100) - 212) < 1e-12);
  assert.ok(Math.abs(applyMetricConversion('40', 1) - 4.184) < 1e-12);
});

test('All 40 scientific constants evaluate and display non-zero values', () => {
  const ctx = { mode: 'COMP' as const, setup: DEFAULT_SETUP, memory: createInitialMemory() };
  for (const c of SCIENTIFIC_CONSTANTS) {
    const res = evaluateExpression(`#CONST_${c.code}#`, ctx);
    assert.equal(res.kind, 'scalar');
    const expected = Number(c.value);
    assert.equal(res.value.re, expected, `Constant ${c.code} (${c.symbol}) numeric value mismatch`);
    const formatted = formatCalculationResult(res.value, res.exact, DEFAULT_SETUP);
    assert.notEqual(formatted.text, '0', `Constant ${c.code} (${c.symbol}) formatted as 0`);
  }
  const h = evaluateExpression('#CONST_06#', ctx);
  assert.equal(h.kind, 'scalar');
  const hFmt = formatCalculationResult(h.value, h.exact, DEFAULT_SETUP);
  assert.equal(hFmt.mantissa, '6.62606896');
  assert.equal(hFmt.exponent, -34);

  const hc = evaluateExpression('#CONST_06#×#CONST_28#', ctx);
  assert.equal(hc.kind, 'scalar');
  assert.ok(Math.abs(hc.value.re - 6.62606896e-34 * 299792458) < 1e-39);
  assert.notEqual(formatCalculationResult(hc.value, hc.exact, DEFAULT_SETUP).text, '0');

  const sqrtH = evaluateExpression('√(#CONST_06#)', ctx);
  assert.equal(sqrtH.kind, 'scalar');
  assert.ok(Math.abs(sqrtH.value.re - Math.sqrt(6.62606896e-34)) < 1e-30);
});
