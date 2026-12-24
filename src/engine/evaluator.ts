import { Expr, parseExpression } from './parser';
import { CalculatorMode, SetupConfig, StatType } from './modes';
import { ComplexValue, MatrixData, MatrixName, MemoryState, VectorData, VectorName } from './memory';
import {
  ExactValue,
  exactAdd,
  exactCos,
  exactDiv,
  exactFromPi,
  exactFromRational,
  exactMul,
  exactNeg,
  exactSin,
  exactSqrtRational,
  exactSub,
  exactTan,
  exactToNumber,
  isReasonableExact,
  makeRational,
  ONE_RAT,
  ratFromDecimalString,
  ratIsInteger,
  ratIsZero,
  ratPowInt,
  ratToNumber,
  ZERO_RAT,
} from './exactMath';
import {
  cAbs,
  cAdd,
  cArg,
  cConj,
  cCos,
  cCosh,
  cDiv,
  cExp,
  cFromPolar,
  cIsReal,
  cLn,
  cLog10,
  cMake,
  cMul,
  cNeg,
  cPow,
  cSin,
  cSinh,
  cSqrt,
  cSub,
  cTan,
  cTanh,
} from './complex';
import {
  applyRnd,
  checkOverflow,
  combination,
  convertPol,
  convertRec,
  dmsToDecimal,
  factorial,
  nthRoot,
  permutation,
  randomFloat,
  randomInt,
  realLn,
  realLog10,
  realLogBase,
  realPow,
  toRadians,
  trigAcos,
  trigAsin,
  trigAtan,
  trigCos,
  trigSin,
  trigTan,
} from './numerical';
import { differentiate, integrateGK15, solveEquation, summation } from './calculus';
import { matAbs, matAdd, matDet, matInverse, matMul, matPowInt, matScale, matSub, matTranspose } from './matrices';
import { vecAdd, vecCross, vecDot, vecMag, vecScale, vecSub } from './vectors';
import { computeStatSummary, StatRow } from './statistics';
import { computeRegression } from './regression';
import { normalP, normalQ, normalR, standardizedT } from './distributions';
import { lookupConstant } from '../data/constants';
import { applyMetricConversion } from '../data/conversions';
import {
  argumentError,
  dimensionError,
  mathError,
  stackError,
  syntaxError,
  variableError,
} from './errors';

export type EvalPayload =
  | { kind: 'scalar'; value: ComplexValue; exact: ExactValue | null }
  | { kind: 'matrix'; value: MatrixData }
  | { kind: 'vector'; value: VectorData };

export interface EvalContext {
  mode: CalculatorMode;
  setup: SetupConfig;
  memory: MemoryState;
  statRows?: readonly StatRow[];
  statType?: StatType;
  overrides?: Record<string, number>;
  /** Allow complex outputs in COMP mode (e.g. EQN roots), default false */
  allowComplex?: boolean;
}

const MAX_EVAL_DEPTH = 48;

function scalar(re: number, im = 0, exact: ExactValue | null = null): EvalPayload {
  return { kind: 'scalar', value: cMake(re, im), exact };
}

function exactScalar(ev: ExactValue): EvalPayload {
  const num = exactToNumber(ev);
  return {
    kind: 'scalar',
    value: cMake(checkOverflow(num), 0),
    exact: isReasonableExact(ev) ? ev : null,
  };
}

function expectReal(p: EvalPayload, ctx: EvalContext): number {
  if (p.kind !== 'scalar') throw dimensionError('Expected scalar value');
  if (!cIsReal(p.value) && ctx.mode !== 'CMPLX' && !ctx.allowComplex) {
    throw mathError('Complex result in real mode');
  }
  return p.value.re;
}

function expectScalar(p: EvalPayload): ComplexValue {
  if (p.kind !== 'scalar') throw dimensionError('Expected scalar value');
  return p.value;
}

function getMatrix(name: MatrixName, ctx: EvalContext): MatrixData {
  const mat = ctx.memory.matrices[name];
  if (!mat) throw dimensionError(`${name} is undefined`);
  return mat;
}

function getVector(name: VectorName, ctx: EvalContext): VectorData {
  const v = ctx.memory.vectors[name];
  if (!v) throw dimensionError(`${name} is undefined`);
  return v;
}

function evalNode(node: Expr, ctx: EvalContext, depth: number): EvalPayload {
  if (depth > MAX_EVAL_DEPTH) throw stackError('Evaluation depth exceeded');

  switch (node.kind) {
    case 'num': {
      const n = Number(node.raw);
      if (!Number.isFinite(n)) throw mathError('Numeric overflow');
      const r = ratFromDecimalString(node.raw);
      return scalar(n, 0, r ? exactFromRational(r) : null);
    }

    case 'constCode': {
      const c = lookupConstant(node.code);
      if (!c) throw syntaxError(`Invalid constant code ${node.code}`);
      const n = Number(c.value);
      if (!Number.isFinite(n)) throw mathError('Constant overflow');
      return scalar(n, 0, null);
    }

    case 'ident': {
      const name = node.name;
      if (ctx.overrides && name in ctx.overrides) {
        const v = ctx.overrides[name];
        const r = Number.isInteger(v) ? makeRational(BigInt(v), 1n) : null;
        return scalar(v, 0, r ? exactFromRational(r) : null);
      }
      if (name === 'π') {
        return exactScalar(exactFromPi(ONE_RAT));
      }
      if (name === 'e') {
        return scalar(Math.E, 0, null);
      }
      if (name === 'i') {
        if (ctx.mode !== 'CMPLX' && !ctx.allowComplex) {
          throw syntaxError('i is only valid in CMPLX mode');
        }
        return scalar(0, 1, null);
      }
      if (name === 'Ans') {
        const a = ctx.memory.ans;
        if (!cIsReal(a) && ctx.mode !== 'CMPLX' && !ctx.allowComplex) {
          throw mathError('Complex Ans in real mode');
        }
        return scalar(a.re, a.im, null);
      }
      if (name === 'MatA' || name === 'MatB' || name === 'MatC' || name === 'MatAns') {
        return { kind: 'matrix', value: getMatrix(name, ctx) };
      }
      if (name === 'VctA' || name === 'VctB' || name === 'VctC' || name === 'VctAns') {
        return { kind: 'vector', value: getVector(name, ctx) };
      }
      if (name in ctx.memory.variables) {
        const v = ctx.memory.variables[name as keyof MemoryState['variables']];
        if (!cIsReal(v) && ctx.mode !== 'CMPLX' && !ctx.allowComplex) {
          throw mathError('Complex variable in real mode');
        }
        return scalar(v.re, v.im, null);
      }
      // STAT variables
      if (ctx.mode === 'STAT' && ctx.statRows && ctx.statRows.length > 0) {
        const s = computeStatSummary(ctx.statRows, ctx.setup.statFreq);
        const statMap: Record<string, number> = {
          n: s.n,
          Σx: s.sumX,
          'Σx²': s.sumX2,
          Σy: s.sumY,
          'Σy²': s.sumY2,
          Σxy: s.sumXY,
          'Σx³': s.sumX3,
          'Σx²y': s.sumX2Y,
          'Σx⁴': s.sumX4,
          x̄: s.meanX,
          ȳ: s.meanY,
          σx: s.popStdX,
          sx: s.sampStdX,
          σy: s.popStdY,
          sy: s.sampStdY,
          minX: s.minX,
          maxX: s.maxX,
          minY: s.minY,
          maxY: s.maxY,
        };
        if (name in statMap) return scalar(statMap[name], 0, null);
        if (ctx.statType && ctx.statType !== '1-VAR') {
          const reg = computeRegression(ctx.statRows, ctx.statType, ctx.setup.statFreq);
          if (name === 'a') return scalar(reg.A, 0, null);
          if (name === 'b') return scalar(reg.B, 0, null);
          if (name === 'c' && reg.C !== undefined) return scalar(reg.C, 0, null);
          if (name === 'r') return scalar(reg.r, 0, null);
        }
      }
      throw variableError(`Undefined '${name}'`);
    }

    case 'unary': {
      const val = evalNode(node.operand, ctx, depth + 1);
      if (node.op === '+') return val;
      if (node.op === '-' || node.op === 'neg') {
        if (val.kind === 'matrix') return { kind: 'matrix', value: matScale(val.value, -1) };
        if (val.kind === 'vector') return { kind: 'vector', value: vecScale(val.value, -1) };
        const ex = val.exact ? exactNeg(val.exact) : null;
        return scalar(-val.value.re, -val.value.im, ex && isReasonableExact(ex) ? ex : null);
      }
      throw syntaxError(`Unsupported unary operator '${node.op}'`);
    }

    case 'postfix': {
      const val = evalNode(node.operand, ctx, depth + 1);
      if (val.kind === 'matrix') {
        if (node.op === '⁻¹') return { kind: 'matrix', value: matInverse(val.value) };
        if (node.op === '²') return { kind: 'matrix', value: matPowInt(val.value, 2) };
        if (node.op === '³') return { kind: 'matrix', value: matPowInt(val.value, 3) };
        throw dimensionError(`Cannot apply ${node.op} to matrix`);
      }
      if (val.kind === 'vector') {
        throw dimensionError(`Cannot apply ${node.op} to vector`);
      }
      const z = val.value;
      switch (node.op) {
        case '!': {
          if (!cIsReal(z)) throw mathError('Factorial of complex number');
          const res = factorial(z.re);
          const r = res <= 1e15 && Number.isInteger(res) ? makeRational(BigInt(Math.round(res)), 1n) : null;
          return scalar(res, 0, r ? exactFromRational(r) : null);
        }
        case '%': {
          if (val.exact && val.exact.kind === 'rational') {
            return exactScalar(
              exactMul(val.exact, exactFromRational(makeRational(1n, 100n))) ??
                exactFromRational(ZERO_RAT),
            );
          }
          return scalar(z.re / 100, z.im / 100, null);
        }
        case '⁻¹': {
          if (ctx.mode === 'CMPLX' && !cIsReal(z)) {
            const res = cDiv(cMake(1, 0), z);
            return scalar(res.re, res.im, null);
          }
          if (z.re === 0) throw mathError('Division by zero');
          if (val.exact) {
            const d = exactDiv(exactFromRational(ONE_RAT), val.exact);
            if (d) return exactScalar(d);
          }
          return scalar(checkOverflow(1 / z.re), 0, null);
        }
        case '²': {
          if (ctx.mode === 'CMPLX' && !cIsReal(z)) {
            const res = cMul(z, z);
            return scalar(res.re, res.im, null);
          }
          if (val.exact) {
            const p = exactMul(val.exact, val.exact);
            if (p) return exactScalar(p);
          }
          return scalar(checkOverflow(z.re * z.re), 0, null);
        }
        case '³': {
          if (ctx.mode === 'CMPLX' && !cIsReal(z)) {
            const res = cMul(cMul(z, z), z);
            return scalar(res.re, res.im, null);
          }
          if (val.exact && val.exact.kind === 'rational') {
            const p = ratPowInt(val.exact.rational, 3);
            if (p) return exactScalar(exactFromRational(p));
          }
          return scalar(checkOverflow(z.re * z.re * z.re), 0, null);
        }
        case '°': {
          return scalar(z.re, 0, val.exact);
        }
      }
    }

    case 'dms': {
      const deg = expectReal(evalNode(node.deg, ctx, depth + 1), ctx);
      const min = expectReal(evalNode(node.min, ctx, depth + 1), ctx);
      const sec = node.sec ? expectReal(evalNode(node.sec, ctx, depth + 1), ctx) : 0;
      return scalar(dmsToDecimal(deg, min, sec), 0, null);
    }

    case 'conversion': {
      const x = expectReal(evalNode(node.operand, ctx, depth + 1), ctx);
      try {
        const res = applyMetricConversion(node.code, x);
        return scalar(checkOverflow(res), 0, null);
      } catch {
        throw syntaxError(`Invalid conversion code ${node.code}`);
      }
    }

    case 'fraction': {
      const numP = evalNode(node.num, ctx, depth + 1);
      const denP = evalNode(node.den, ctx, depth + 1);
      return evalDivision(numP, denP, ctx);
    }

    case 'mixedFraction': {
      const wP = evalNode(node.whole, ctx, depth + 1);
      const nP = evalNode(node.num, ctx, depth + 1);
      const dP = evalNode(node.den, ctx, depth + 1);
      const w = expectReal(wP, ctx);
      const frac = evalDivision(nP, dP, ctx);
      const fracVal = expectReal(frac, ctx);
      const sign = w < 0 ? -1 : 1;
      if (wP.kind === 'scalar' && wP.exact && frac.kind === 'scalar' && frac.exact) {
        const ex = sign < 0 ? exactSub(wP.exact, frac.exact) : exactAdd(wP.exact, frac.exact);
        if (ex) return exactScalar(ex);
      }
      return scalar(checkOverflow(w + sign * Math.abs(fracVal)), 0, null);
    }

    case 'binary': {
      const l = evalNode(node.left, ctx, depth + 1);
      const r = evalNode(node.right, ctx, depth + 1);
      return evalBinary(node.op, l, r, ctx);
    }

    case 'nthRoot': {
      const n = expectReal(evalNode(node.index, ctx, depth + 1), ctx);
      const x = expectReal(evalNode(node.radicand, ctx, depth + 1), ctx);
      if (Math.abs(n - 2) < 1e-12 && x >= 0) {
        const rNode = evalNode(node.radicand, ctx, depth + 1);
        if (rNode.kind === 'scalar' && rNode.exact?.kind === 'rational') {
          const ex = exactSqrtRational(rNode.exact.rational);
          if (ex) return exactScalar(ex);
        }
      }
      return scalar(nthRoot(n, x), 0, null);
    }

    case 'logBase': {
      const base = expectReal(evalNode(node.base, ctx, depth + 1), ctx);
      const arg = expectReal(evalNode(node.arg, ctx, depth + 1), ctx);
      const res = realLogBase(base, arg);
      if (Math.abs(res - Math.round(res)) < 1e-12 && Math.abs(res) <= 1e9) {
        const ri = Math.round(res);
        return scalar(ri, 0, exactFromRational(makeRational(BigInt(ri), 1n)));
      }
      return scalar(res, 0, null);
    }

    case 'integral': {
      const lo = expectReal(evalNode(node.lower, ctx, depth + 1), ctx);
      const hi = expectReal(evalNode(node.upper, ctx, depth + 1), ctx);
      const f = (x: number) =>
        expectReal(
          evalNode(node.integrand, { ...ctx, overrides: { ...ctx.overrides, X: x } }, depth + 1),
          ctx,
        );
      const res = integrateGK15(f, lo, hi);
      return scalar(checkOverflow(res), 0, null);
    }

    case 'derivative': {
      const pt = expectReal(evalNode(node.point, ctx, depth + 1), ctx);
      const f = (x: number) =>
        expectReal(
          evalNode(node.expr, { ...ctx, overrides: { ...ctx.overrides, X: x } }, depth + 1),
          ctx,
        );
      const res = differentiate(f, pt);
      return scalar(checkOverflow(res), 0, null);
    }

    case 'summation': {
      const lo = expectReal(evalNode(node.lower, ctx, depth + 1), ctx);
      const hi = expectReal(evalNode(node.upper, ctx, depth + 1), ctx);
      const f = (x: number) =>
        expectReal(
          evalNode(node.expr, { ...ctx, overrides: { ...ctx.overrides, X: x } }, depth + 1),
          ctx,
        );
      const res = summation(f, lo, hi);
      return scalar(checkOverflow(res), 0, null);
    }

    case 'call':
      return evalFunctionCall(node.name, node.args, ctx, depth + 1);
  }
}

function evalDivision(l: EvalPayload, r: EvalPayload, ctx: EvalContext): EvalPayload {
  if (l.kind === 'scalar' && r.kind === 'scalar') {
    if (ctx.mode === 'CMPLX' || !cIsReal(l.value) || !cIsReal(r.value)) {
      const res = cDiv(l.value, r.value);
      return scalar(res.re, res.im, null);
    }
    if (r.value.re === 0) throw mathError('Division by zero');
    if (l.exact && r.exact) {
      const d = exactDiv(l.exact, r.exact);
      if (d) return exactScalar(d);
    }
    return scalar(checkOverflow(l.value.re / r.value.re), 0, null);
  }
  if (l.kind === 'matrix' && r.kind === 'scalar') {
    if (r.value.re === 0) throw mathError('Division by zero');
    return { kind: 'matrix', value: matScale(l.value, 1 / r.value.re) };
  }
  if (l.kind === 'vector' && r.kind === 'scalar') {
    if (r.value.re === 0) throw mathError('Division by zero');
    return { kind: 'vector', value: vecScale(l.value, 1 / r.value.re) };
  }
  throw dimensionError('Invalid division operands');
}

function evalBinary(op: string, l: EvalPayload, r: EvalPayload, ctx: EvalContext): EvalPayload {
  if (op === '∠') {
    const mag = expectReal(l, ctx);
    const ang = expectReal(r, ctx);
    const z = cFromPolar(mag, ang, ctx.setup.angleUnit);
    return scalar(z.re, z.im, null);
  }

  if (op === 'Dot') {
    if (l.kind === 'vector' && r.kind === 'vector') {
      return scalar(vecDot(l.value, r.value), 0, null);
    }
    throw dimensionError('Dot product requires two vectors');
  }

  // Matrix operations
  if (l.kind === 'matrix' || r.kind === 'matrix') {
    if (op === '+' && l.kind === 'matrix' && r.kind === 'matrix') {
      return { kind: 'matrix', value: matAdd(l.value, r.value) };
    }
    if (op === '-' && l.kind === 'matrix' && r.kind === 'matrix') {
      return { kind: 'matrix', value: matSub(l.value, r.value) };
    }
    if (op === '×') {
      if (l.kind === 'matrix' && r.kind === 'matrix') {
        return { kind: 'matrix', value: matMul(l.value, r.value) };
      }
      if (l.kind === 'matrix' && r.kind === 'scalar') {
        return { kind: 'matrix', value: matScale(l.value, r.value.re) };
      }
      if (l.kind === 'scalar' && r.kind === 'matrix') {
        return { kind: 'matrix', value: matScale(r.value, l.value.re) };
      }
    }
    if (op === '÷' && l.kind === 'matrix' && r.kind === 'scalar') {
      return evalDivision(l, r, ctx);
    }
    if (op === '^' && l.kind === 'matrix' && r.kind === 'scalar') {
      return { kind: 'matrix', value: matPowInt(l.value, r.value.re) };
    }
    throw dimensionError(`Invalid matrix operation '${op}'`);
  }

  // Vector operations
  if (l.kind === 'vector' || r.kind === 'vector') {
    if (op === '+' && l.kind === 'vector' && r.kind === 'vector') {
      return { kind: 'vector', value: vecAdd(l.value, r.value) };
    }
    if (op === '-' && l.kind === 'vector' && r.kind === 'vector') {
      return { kind: 'vector', value: vecSub(l.value, r.value) };
    }
    if (op === '×') {
      if (l.kind === 'vector' && r.kind === 'vector') {
        return { kind: 'vector', value: vecCross(l.value, r.value) };
      }
      if (l.kind === 'vector' && r.kind === 'scalar') {
        return { kind: 'vector', value: vecScale(l.value, r.value.re) };
      }
      if (l.kind === 'scalar' && r.kind === 'vector') {
        return { kind: 'vector', value: vecScale(r.value, l.value.re) };
      }
    }
    if (op === '÷' && l.kind === 'vector' && r.kind === 'scalar') {
      return evalDivision(l, r, ctx);
    }
    throw dimensionError(`Invalid vector operation '${op}'`);
  }

  // Scalar operations
  const lz = expectScalar(l);
  const rz = expectScalar(r);
  const complexNeeded = ctx.mode === 'CMPLX' || ctx.allowComplex || !cIsReal(lz) || !cIsReal(rz);

  switch (op) {
    case '+':
      if (complexNeeded && (!cIsReal(lz) || !cIsReal(rz))) {
        const res = cAdd(lz, rz);
        return scalar(res.re, res.im, null);
      }
      if (l.exact && r.exact) {
        const ex = exactAdd(l.exact, r.exact);
        if (ex) return exactScalar(ex);
      }
      return scalar(checkOverflow(lz.re + rz.re), 0, null);

    case '-':
      if (complexNeeded && (!cIsReal(lz) || !cIsReal(rz))) {
        const res = cSub(lz, rz);
        return scalar(res.re, res.im, null);
      }
      if (l.exact && r.exact) {
        const ex = exactSub(l.exact, r.exact);
        if (ex) return exactScalar(ex);
      }
      return scalar(checkOverflow(lz.re - rz.re), 0, null);

    case '×':
      if (complexNeeded && (!cIsReal(lz) || !cIsReal(rz))) {
        const res = cMul(lz, rz);
        return scalar(res.re, res.im, null);
      }
      if (l.exact && r.exact) {
        const ex = exactMul(l.exact, r.exact);
        if (ex) return exactScalar(ex);
      }
      return scalar(checkOverflow(lz.re * rz.re), 0, null);

    case '÷':
      return evalDivision(l, r, ctx);

    case '^': {
      if (complexNeeded && (!cIsReal(lz) || !cIsReal(rz))) {
        const res = cPow(lz, rz);
        return scalar(res.re, res.im, null);
      }
      if (
        l.exact?.kind === 'rational' &&
        r.exact?.kind === 'rational' &&
        ratIsInteger(r.exact.rational)
      ) {
        const p = ratPowInt(l.exact.rational, Number(r.exact.rational.numerator));
        if (p) return exactScalar(exactFromRational(p));
      }
      return scalar(realPow(lz.re, rz.re), 0, null);
    }

    case '×10^': {
      if (complexNeeded && (!cIsReal(lz) || !cIsReal(rz))) {
        const pow = cPow(cMake(10, 0), rz);
        const res = cMul(lz, pow);
        return scalar(res.re, res.im, null);
      }
      const p = realPow(10, rz.re);
      return scalar(checkOverflow(lz.re * p), 0, null);
    }

    case 'nPr': {
      const val = permutation(expectReal(l, ctx), expectReal(r, ctx));
      return scalar(val, 0, exactFromRational(makeRational(BigInt(Math.round(val)), 1n)));
    }

    case 'nCr': {
      const val = combination(expectReal(l, ctx), expectReal(r, ctx));
      return scalar(val, 0, exactFromRational(makeRational(BigInt(Math.round(val)), 1n)));
    }

    case '=':
      return scalar(checkOverflow(lz.re - rz.re), 0, null);

    default:
      throw syntaxError(`Unknown operator '${op}'`);
  }
}

function evalFunctionCall(name: string, args: Expr[], ctx: EvalContext, depth: number): EvalPayload {
  const requireArgs = (count: number) => {
    if (args.length !== count) throw argumentError(`${name} expects ${count} argument(s)`);
  };

  if (name === 'Ran#') {
    return scalar(randomFloat(), 0, null);
  }

  if (name === 'RanInt#') {
    requireArgs(2);
    const a = expectReal(evalNode(args[0], ctx, depth), ctx);
    const b = expectReal(evalNode(args[1], ctx, depth), ctx);
    const v = randomInt(a, b);
    return scalar(v, 0, exactFromRational(makeRational(BigInt(v), 1n)));
  }

  if (name === 'Pol') {
    requireArgs(2);
    const x = expectReal(evalNode(args[0], ctx, depth), ctx);
    const y = expectReal(evalNode(args[1], ctx, depth), ctx);
    const { r, theta } = convertPol(x, y, ctx.setup.angleUnit);
    ctx.memory.variables.X = cMake(r, 0);
    ctx.memory.variables.Y = cMake(theta, 0);
    return scalar(r, 0, null);
  }

  if (name === 'Rec') {
    requireArgs(2);
    const r = expectReal(evalNode(args[0], ctx, depth), ctx);
    const theta = expectReal(evalNode(args[1], ctx, depth), ctx);
    const { x, y } = convertRec(r, theta, ctx.setup.angleUnit);
    ctx.memory.variables.X = cMake(x, 0);
    ctx.memory.variables.Y = cMake(y, 0);
    return scalar(x, 0, null);
  }

  // Single-argument functions
  requireArgs(1);
  const arg = evalNode(args[0], ctx, depth);

  if (name === 'det') {
    if (arg.kind !== 'matrix') throw dimensionError('det requires a matrix');
    return scalar(matDet(arg.value), 0, null);
  }
  if (name === 'Trn') {
    if (arg.kind !== 'matrix') throw dimensionError('Trn requires a matrix');
    return { kind: 'matrix', value: matTranspose(arg.value) };
  }
  if (name === 'Abs' || name === 'abs') {
    if (arg.kind === 'matrix') return { kind: 'matrix', value: matAbs(arg.value) };
    if (arg.kind === 'vector') return scalar(vecMag(arg.value), 0, null);
    if (!cIsReal(arg.value)) return scalar(cAbs(arg.value), 0, null);
    if (arg.exact?.kind === 'rational') {
      const r = arg.exact.rational;
      return exactScalar(
        exactFromRational({
          numerator: r.numerator < 0n ? -r.numerator : r.numerator,
          denominator: r.denominator,
        }),
      );
    }
    return scalar(Math.abs(arg.value.re), 0, null);
  }

  if (name === 'Arg') {
    const z = expectScalar(arg);
    return scalar(cArg(z, ctx.setup.angleUnit), 0, null);
  }
  if (name === 'Conjg') {
    const z = expectScalar(arg);
    const c = cConj(z);
    return scalar(c.re, c.im, null);
  }
  if (name === 'ReP') {
    return scalar(expectScalar(arg).re, 0, null);
  }
  if (name === 'ImP') {
    return scalar(expectScalar(arg).im, 0, null);
  }

  const z = expectScalar(arg);
  const isComplex = !cIsReal(z);

  switch (name) {
    case '√': {
      if (isComplex || (z.re < 0 && (ctx.mode === 'CMPLX' || ctx.allowComplex))) {
        const res = cSqrt(z);
        return scalar(res.re, res.im, null);
      }
      if (z.re < 0) throw mathError('Square root of negative number');
      if (arg.kind === 'scalar' && arg.exact?.kind === 'rational') {
        const ex = exactSqrtRational(arg.exact.rational);
        if (ex) return exactScalar(ex);
      }
      return scalar(Math.sqrt(z.re), 0, null);
    }
    case '∛': {
      if (isComplex) throw mathError('Complex cube root unsupported');
      const r = Math.cbrt(z.re);
      return scalar(r === 0 ? 0 : r, 0, null);
    }
    case 'sin': {
      if (isComplex) {
        const res = cSin(z);
        return scalar(res.re, res.im, null);
      }
      const ex = exactSin(z.re, ctx.setup.angleUnit);
      if (ex) return exactScalar(ex);
      return scalar(trigSin(z.re, ctx.setup.angleUnit), 0, null);
    }
    case 'cos': {
      if (isComplex) {
        const res = cCos(z);
        return scalar(res.re, res.im, null);
      }
      const ex = exactCos(z.re, ctx.setup.angleUnit);
      if (ex) return exactScalar(ex);
      return scalar(trigCos(z.re, ctx.setup.angleUnit), 0, null);
    }
    case 'tan': {
      if (isComplex) {
        const res = cTan(z);
        return scalar(res.re, res.im, null);
      }
      const ex = exactTan(z.re, ctx.setup.angleUnit);
      if (ex) return exactScalar(ex);
      return scalar(trigTan(z.re, ctx.setup.angleUnit), 0, null);
    }
    case 'sin⁻¹':
    case 'asin':
      return scalar(trigAsin(expectReal(arg, ctx), ctx.setup.angleUnit), 0, null);
    case 'cos⁻¹':
    case 'acos':
      return scalar(trigAcos(expectReal(arg, ctx), ctx.setup.angleUnit), 0, null);
    case 'tan⁻¹':
    case 'atan':
      return scalar(trigAtan(expectReal(arg, ctx), ctx.setup.angleUnit), 0, null);
    case 'sinh':
      if (isComplex) {
        const r = cSinh(z);
        return scalar(r.re, r.im, null);
      }
      return scalar(checkOverflow(Math.sinh(z.re)), 0, null);
    case 'cosh':
      if (isComplex) {
        const r = cCosh(z);
        return scalar(r.re, r.im, null);
      }
      return scalar(checkOverflow(Math.cosh(z.re)), 0, null);
    case 'tanh':
      if (isComplex) {
        const r = cTanh(z);
        return scalar(r.re, r.im, null);
      }
      return scalar(checkOverflow(Math.tanh(z.re)), 0, null);
    case 'sinh⁻¹':
      return scalar(checkOverflow(Math.asinh(expectReal(arg, ctx))), 0, null);
    case 'cosh⁻¹': {
      const x = expectReal(arg, ctx);
      if (x < 1) throw mathError('acosh domain error');
      return scalar(checkOverflow(Math.acosh(x)), 0, null);
    }
    case 'tanh⁻¹': {
      const x = expectReal(arg, ctx);
      if (x <= -1 || x >= 1) throw mathError('atanh domain error');
      return scalar(checkOverflow(Math.atanh(x)), 0, null);
    }
    case 'log': {
      if (isComplex || (z.re < 0 && ctx.mode === 'CMPLX')) {
        const r = cLog10(z);
        return scalar(r.re, r.im, null);
      }
      const res = realLog10(z.re);
      if (Math.abs(res - Math.round(res)) < 1e-12 && Math.abs(res) <= 100) {
        const ri = Math.round(res);
        return scalar(ri, 0, exactFromRational(makeRational(BigInt(ri), 1n)));
      }
      return scalar(res, 0, null);
    }
    case 'ln': {
      if (isComplex || (z.re < 0 && ctx.mode === 'CMPLX')) {
        const r = cLn(z);
        return scalar(r.re, r.im, null);
      }
      const res = realLn(z.re);
      if (Math.abs(res - Math.round(res)) < 1e-12 && Math.abs(res) <= 100) {
        const ri = Math.round(res);
        return scalar(ri, 0, exactFromRational(makeRational(BigInt(ri), 1n)));
      }
      return scalar(res, 0, null);
    }
    case '10^':
      if (isComplex) {
        const r = cPow(cMake(10, 0), z);
        return scalar(r.re, r.im, null);
      }
      return scalar(realPow(10, z.re), 0, null);
    case 'e^':
      if (isComplex) {
        const r = cExp(z);
        return scalar(r.re, r.im, null);
      }
      return scalar(checkOverflow(Math.exp(z.re)), 0, null);
    case 'Rnd':
      return scalar(applyRnd(expectReal(arg, ctx), ctx.setup), 0, null);
    case 'P':
      return scalar(normalP(expectReal(arg, ctx)), 0, null);
    case 'Q':
      return scalar(normalQ(expectReal(arg, ctx)), 0, null);
    case 'R':
      return scalar(normalR(expectReal(arg, ctx)), 0, null);
    case 't': {
      if (!ctx.statRows || ctx.statRows.length === 0) throw mathError('No STAT data');
      const s = computeStatSummary(ctx.statRows, ctx.setup.statFreq);
      return scalar(standardizedT(expectReal(arg, ctx), s.meanX, s.popStdX), 0, null);
    }
    default:
      throw syntaxError(`Unknown function '${name}'`);
  }
}

export function evaluateExpression(input: string, ctx: EvalContext): EvalPayload {
  const expr = parseExpression(input);
  const res = evalNode(expr, ctx, 0);
  if (res.kind === 'scalar' && !cIsReal(res.value) && ctx.mode !== 'CMPLX' && !ctx.allowComplex) {
    throw mathError('Complex result in real mode');
  }
  return res;
}

export function solveExpressionForX(input: string, initialGuess: number, ctx: EvalContext) {
  const expr = parseExpression(input);
  const f = (x: number) => {
    const val = evalNode(expr, { ...ctx, overrides: { ...ctx.overrides, X: x } }, 0);
    return expectReal(val, ctx);
  };
  return solveEquation(f, initialGuess);
}

/** Suppress unused imports check while preserving angle-unit helper compatibility */
export { toRadians, ratIsZero, ratToNumber };
