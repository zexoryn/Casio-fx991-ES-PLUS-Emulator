import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatorReducer, createInitialState } from '../app/calculatorReducer';
import { runSelfTests } from '../data/tests';

test('Integration: AST nested fraction cursor navigation & evaluation', () => {
  let state = createInitialState();
  // Press fraction, enter 1, down to denominator, enter 2, right out, +, fraction, 1, down, 3, =
  const seq = ['FRAC', '1', 'NAV_DOWN', '2', 'NAV_RIGHT', 'ADD', 'FRAC', '1', 'NAV_DOWN', '3', 'EQ'];
  for (const keyId of seq) {
    state = calculatorReducer(state, { type: 'PRESS_KEY', keyId });
  }
  assert.equal(state.lastResult?.isExact, true);
  assert.equal(state.lastResult?.text, '5/6');
  assert.equal(state.lastResult?.decimalText, '0.8333333333');

  // Toggle S⇔D
  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: 'SD' });
  assert.equal(state.lastResult?.isExact, false);
  assert.equal(state.lastResult?.text, '0.8333333333');
});

test('Integration: SHIFT, ALPHA, STO, RCL, and History replay', () => {
  let state = createInitialState();
  // Compute 2 + 3 = 5, store into A (SHIFT RCL NEG), clear, recall A (ALPHA NEG), × 4 = 20
  for (const k of ['2', 'ADD', '3', 'EQ']) {
    state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: k });
  }
  assert.equal(state.lastResult?.text, '5');
  assert.ok(state.history.length >= 1);

  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: 'SHIFT' });
  assert.equal(state.modifier, 'SHIFT');
  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: 'RCL' });
  assert.equal(state.modifier, 'STO');
  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: 'NEG' });
  assert.equal(state.memory.variables.A.re, 5);

  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: 'AC' });
  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: 'ALPHA' });
  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: 'NEG' });
  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: 'MUL' });
  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: '4' });
  state = calculatorReducer(state, { type: 'PRESS_KEY', keyId: 'EQ' });
  assert.equal(state.lastResult?.text, '20');
});

test('Built-in self-test runner passes all checks', () => {
  const results = runSelfTests();
  assert.ok(results.length >= 5);
  for (const r of results) {
    assert.equal(r.passed, true, `Self-test failed: ${r.name} -> ${r.actual}`);
  }
});
