import { evaluateExpression } from '../engine/evaluator';
import { DEFAULT_SETUP } from '../engine/setup';
import { createInitialMemory } from '../engine/memory';
import { formatCalculationResult } from '../engine/displayFormatter';
import { evaluateBaseNExpression, formatBaseN } from '../engine/baseN';
import { solveQuadratic } from '../engine/equations';
import { matDet, matInverse } from '../engine/matrices';
import { vecDot } from '../engine/vectors';
import { computeRegression } from '../engine/regression';
import { cToString } from '../engine/complex';

export interface SelfTestResult {
  id: string;
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string;
}

/**
 * Built-in Self-Test Runner executed directly against the real calculation engine.
 * Covers the 5 required core diagnostics requested in Specification §19.
 */
export function runSelfTests(): SelfTestResult[] {
  const results: SelfTestResult[] = [];
  const mem = createInitialMemory();

  // 1. Integration test: ∫₀^(π/2) cos(X) dX = 1
  try {
    const res = evaluateExpression('#INT(cos(X)|0|π÷2)#', {
      mode: 'COMP',
      setup: { ...DEFAULT_SETUP, angleUnit: 'Rad' },
      memory: mem,
    });
    const actual = res.kind === 'scalar' ? res.value.re : NaN;
    const passed = Math.abs(actual - 1) < 1e-9;
    results.push({
      id: 'int-cos',
      name: 'Gauss-Kronrod Integration ∫₀^(π/2) cos(X) dX',
      passed,
      expected: '1 (tol 1e-9)',
      actual: Number.isFinite(actual) ? actual.toFixed(10) : String(actual),
    });
  } catch (err) {
    results.push({
      id: 'int-cos',
      name: 'Gauss-Kronrod Integration ∫₀^(π/2) cos(X) dX',
      passed: false,
      expected: '1',
      actual: 'ERROR',
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 2. Complex roots test: x² + 1 = 0 -> i, -i
  try {
    const roots = solveQuadratic(1, 0, 1);
    const actual = roots.map((r) => cToString(r.value)).join(', ');
    const passed =
      roots.length === 2 &&
      Math.abs(roots[0].value.re) < 1e-12 &&
      Math.abs(roots[0].value.im - 1) < 1e-12 &&
      Math.abs(roots[1].value.im + 1) < 1e-12;
    results.push({
      id: 'complex-roots',
      name: 'Quadratic Complex Roots (x²+1=0)',
      passed,
      expected: 'i, -i',
      actual,
    });
  } catch (err) {
    results.push({
      id: 'complex-roots',
      name: 'Quadratic Complex Roots (x²+1=0)',
      passed: false,
      expected: 'i, -i',
      actual: 'ERROR',
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 3. Matrix inverse & determinant test: [[1,2],[3,4]]
  try {
    const matA = { rows: 2, cols: 2, values: [[1, 2], [3, 4]] };
    const det = matDet(matA);
    const inv = matInverse(matA);
    const passed =
      Math.abs(det - -2) < 1e-12 &&
      Math.abs(inv.values[0][0] - -2) < 1e-12 &&
      Math.abs(inv.values[0][1] - 1) < 1e-12 &&
      Math.abs(inv.values[1][0] - 1.5) < 1e-12 &&
      Math.abs(inv.values[1][1] - -0.5) < 1e-12;
    results.push({
      id: 'mat-inv',
      name: 'Matrix Det & Inverse [[1,2],[3,4]]',
      passed,
      expected: 'det=-2, [[-2,1],[1.5,-0.5]]',
      actual: `det=${det}, [[${inv.values[0].join(',')}],[${inv.values[1].join(',')}]]`,
    });
  } catch (err) {
    results.push({
      id: 'mat-inv',
      name: 'Matrix Det & Inverse [[1,2],[3,4]]',
      passed: false,
      expected: 'det=-2, [[-2,1],[1.5,-0.5]]',
      actual: 'ERROR',
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 4. Statistical linear regression test: y = 2 + 3x
  try {
    const reg = computeRegression(
      [
        { x: 1, y: 5, freq: 1 },
        { x: 2, y: 8, freq: 1 },
        { x: 3, y: 11, freq: 1 },
        { x: 4, y: 14, freq: 1 },
      ],
      'A+BX',
      false,
    );
    const passed =
      Math.abs(reg.A - 2) < 1e-10 &&
      Math.abs(reg.B - 3) < 1e-10 &&
      Math.abs(reg.r - 1) < 1e-10;
    results.push({
      id: 'stat-reg',
      name: 'Linear Regression (y = 2 + 3x)',
      passed,
      expected: 'A=2, B=3, r=1',
      actual: `A=${reg.A}, B=${reg.B}, r=${reg.r}`,
    });
  } catch (err) {
    results.push({
      id: 'stat-reg',
      name: 'Linear Regression (y = 2 + 3x)',
      passed: false,
      expected: 'A=2, B=3, r=1',
      actual: 'ERROR',
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 5. BASE-N Binary/Hex conversion test
  try {
    const binSum = evaluateBaseNExpression('1010 + 0011', 'BIN');
    const binStr = formatBaseN(binSum, 'BIN');
    const hexStr = formatBaseN(255, 'HEX');
    const passed = binStr === '1101' && hexStr === 'FF';
    results.push({
      id: 'basen-conv',
      name: 'BASE-N Binary Add & DEC→HEX',
      passed,
      expected: 'BIN 1101, HEX FF',
      actual: `BIN ${binStr}, HEX ${hexStr}`,
    });
  } catch (err) {
    results.push({
      id: 'basen-conv',
      name: 'BASE-N Binary Add & DEC→HEX',
      passed: false,
      expected: 'BIN 1101, HEX FF',
      actual: 'ERROR',
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 6. Exact fraction & radical sanity
  try {
    const frac = evaluateExpression('#FRAC(1|2)#+#FRAC(1|3)#', {
      mode: 'COMP',
      setup: DEFAULT_SETUP,
      memory: mem,
    });
    const fracFmt =
      frac.kind === 'scalar'
        ? formatCalculationResult(frac.value, frac.exact, DEFAULT_SETUP)
        : null;
    const sqrt8 = evaluateExpression('√(8)', {
      mode: 'COMP',
      setup: DEFAULT_SETUP,
      memory: mem,
    });
    const sqrtFmt =
      sqrt8.kind === 'scalar'
        ? formatCalculationResult(sqrt8.value, sqrt8.exact, DEFAULT_SETUP)
        : null;
    const dot = vecDot({ dims: 3, values: [1, 2, 3] }, { dims: 3, values: [4, 5, 6] });
    const passed =
      fracFmt?.text === '5/6' && sqrtFmt?.text === '2√(2)' && dot === 32;
    results.push({
      id: 'exact-vec',
      name: 'Exact 1/2+1/3, √8 & Vector Dot',
      passed,
      expected: '5/6, 2√(2), 32',
      actual: `${fracFmt?.text}, ${sqrtFmt?.text}, ${dot}`,
    });
  } catch (err) {
    results.push({
      id: 'exact-vec',
      name: 'Exact 1/2+1/3, √8 & Vector Dot',
      passed: false,
      expected: '5/6, 2√(2), 32',
      actual: 'ERROR',
      error: err instanceof Error ? err.message : String(err),
    });
  }

  return results;
}
